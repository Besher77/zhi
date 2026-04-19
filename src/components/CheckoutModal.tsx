import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, AlertCircle, Truck } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { useCart } from '@/hooks/useCart';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import { createOrderWithItems } from '@/services/orders';
import { myOrdersKeys } from '@/hooks/use-my-orders';
import { useSavedPaymentMethodsList } from '@/hooks/use-saved-payment-methods';
import {
  CheckoutSuccessReceipt,
  type CheckoutReceipt,
} from '@/components/CheckoutSuccessReceipt';
import { orderCustomerEmail } from '@/lib/user-order-contact';

const MOYASAR_KEY = import.meta.env.VITE_MOYASAR_PUBLISHABLE_KEY as string | undefined;
const RECEIPT_SESSION_KEY = 'zhi_order_receipt';

export function CheckoutModal() {
  const {
    items, totalPrice, netAfterCoupon, vatAmount, finalPrice, coupon,
    deliveryFee, deliveryOptions, deliveryOptionsLoading, deliveryOptionsError,
    selectedDeliveryOptionId, setSelectedDeliveryOptionId,
    isCheckoutOpen, closeCheckout, clearCart, totalItems,
    deliveryAddress, openDeliveryAddressModal,
  } = useCart();
  const { lang, t } = useLanguage();
  const { user } = useAuth();
  const qc = useQueryClient();
  const containerRef = useRef<HTMLDivElement>(null);
  const [paymentStatus, setPaymentStatus] = useState<'idle' | 'success' | 'failed'>('idle');
  const [receipt, setReceipt] = useState<CheckoutReceipt | null>(null);
  const { data: payMethods } = useSavedPaymentMethodsList(
    user?.id,
    Boolean(user && isCheckoutOpen && paymentStatus === 'idle'),
  );
  const preferredPay =
    payMethods?.find((m) => m.isDefault) ?? payMethods?.[0];
  const payTypeLabel = useCallback(
    (code: string) => {
      const key = `accountPayments.types.${code}`;
      const v = t(key);
      return v === key ? code : v;
    },
    [t],
  );
  const [moyasarLoaded, setMoyasarLoaded] = useState(false);
  const formInitialized = useRef(false);
  const prevCheckoutOpen = useRef(false);

  const discount = totalPrice - netAfterCoupon;

  const canPay = useMemo(
    () =>
      !deliveryOptionsLoading &&
      (deliveryOptionsError ||
        (deliveryOptions.length > 0 && Boolean(selectedDeliveryOptionId))),
    [
      deliveryOptionsLoading,
      deliveryOptionsError,
      deliveryOptions.length,
      selectedDeliveryOptionId,
    ],
  );

  const selectedDeliveryOption = useMemo(
    () => deliveryOptions.find((o) => o.id === selectedDeliveryOptionId) ?? null,
    [deliveryOptions, selectedDeliveryOptionId],
  );

  useEffect(() => {
    const checkMoyasar = () => {
      if (window.Moyasar) { setMoyasarLoaded(true); }
      else { setTimeout(checkMoyasar, 200); }
    };
    checkMoyasar();
  }, []);

  useEffect(() => {
    if (isCheckoutOpen) {
      if (!prevCheckoutOpen.current) {
        setPaymentStatus('idle');
        setReceipt(null);
        formInitialized.current = false;
      }
      prevCheckoutOpen.current = true;
    } else {
      prevCheckoutOpen.current = false;
    }
  }, [isCheckoutOpen]);

  useEffect(() => {
    if (!isCheckoutOpen) { formInitialized.current = false; return; }

    const params = new URLSearchParams(window.location.search);
    const status = params.get('payment_status') || params.get('status');
    if (status === 'paid') {
      const raw = sessionStorage.getItem(RECEIPT_SESSION_KEY);
      let restored: CheckoutReceipt | null = null;
      if (raw) {
        try {
          const data = JSON.parse(raw) as CheckoutReceipt & { savedAt?: number };
          const maxAge = 15 * 60 * 1000;
          if (data.savedAt != null && Date.now() - data.savedAt < maxAge) {
            const { savedAt: _s, ...rest } = data;
            restored = rest as CheckoutReceipt;
          }
        } catch { /* ignore */ }
        sessionStorage.removeItem(RECEIPT_SESSION_KEY);
      }
      if (restored) setReceipt(restored);
      setPaymentStatus('success');
      clearCart();
      return;
    }
    if (status === 'failed') { setPaymentStatus('failed'); return; }

    if (!canPay) {
      formInitialized.current = false;
      if (containerRef.current) containerRef.current.innerHTML = '';
      return;
    }

    if (!moyasarLoaded || !MOYASAR_KEY || formInitialized.current) return;

    const timer = setTimeout(() => {
      if (!canPay || !containerRef.current || formInitialized.current) return;
      const moyasar = window.Moyasar;
      if (typeof moyasar?.init !== 'function') {
        formInitialized.current = false;
        return;
      }
      const amountHalalas = Math.max(1, Math.round(finalPrice * 100));
      if (!Number.isFinite(amountHalalas) || amountHalalas < 1) {
        formInitialized.current = false;
        return;
      }
      containerRef.current.innerHTML = '';
      formInitialized.current = true;
      try {
        moyasar.init({
          element: containerRef.current,
          amount: amountHalalas,
          currency: 'SAR',
          description: `ZHI Coffee — ${totalItems} ${totalItems === 1 ? 'item' : 'items'} — ${selectedDeliveryOption ? `${lang === 'ar' ? selectedDeliveryOption.labelAr : selectedDeliveryOption.labelEn} — ` : ''}${deliveryAddress.city}`,
          publishable_api_key: MOYASAR_KEY,
          callback_url: window.location.href.split('?')[0] + '?payment_status=paid',
          methods: ['creditcard', 'stcpay'],
          on_completed: async (payment: { id?: string; status?: string }) => {
            const moyasarId =
              typeof payment?.id === 'string' ? payment.id : null;
            const st = (payment?.status ?? 'paid').toLowerCase();
            const payBlocked = st === 'failed' || st === 'voided';
            if (payBlocked) {
              console.warn('Moyasar on_completed blocked status', payment);
              setPaymentStatus('failed');
              return;
            }
            if (items.length === 0) {
              setPaymentStatus('success');
              clearCart();
              return;
            }
            const lineRows = items.map((item) => {
              const unit =
                item.product.discount != null && item.product.discount > 0
                  ? item.product.price * (1 - item.product.discount / 100)
                  : item.product.price;
              return {
                productId: item.product.id,
                productName:
                  lang === 'ar'
                    ? item.product.nameAr
                    : item.product.nameEn,
                qty: item.quantity,
                unitPrice: unit,
              };
            });
            const linesSnap = items.map((item) => {
              const unit =
                item.product.discount != null && item.product.discount > 0
                  ? item.product.price * (1 - item.product.discount / 100)
                  : item.product.price;
              const name = lang === 'ar' ? item.product.nameAr : item.product.nameEn;
              return {
                name,
                qty: item.quantity,
                unit,
                lineTotal: unit * item.quantity,
              };
            });
            const disc = totalPrice - netAfterCoupon;
            const branchLine = `${deliveryAddress.city}${deliveryAddress.district ? ` — ${deliveryAddress.district}` : ''}`;
            const opt = selectedDeliveryOption;
            const notesPayload = {
              type: 'delivery' as const,
              address: deliveryAddress,
              deliveryOption: opt
                ? {
                    id: opt.id,
                    labelEn: opt.labelEn,
                    labelAr: opt.labelAr,
                    feeSar: opt.feeSar,
                  }
                : null,
            };
            try {
              const created = await createOrderWithItems({
                branchId: null,
                lines: lineRows,
                total: finalPrice,
                userId: user?.id ?? null,
                customerName: user?.name ?? 'Guest',
                customerEmail: orderCustomerEmail(user),
                paymentMethod: 'moyasar',
                couponCode: coupon?.code ?? null,
                notes: JSON.stringify(notesPayload),
                orderStatus: 'processing',
                moyasarPaymentId: moyasarId,
                paymentStatus: 'paid',
              });
              const r: CheckoutReceipt = {
                orderNumber: created.orderNumber,
                orderId: created.id,
                total: finalPrice,
                subtotal: totalPrice,
                discount: disc,
                netAfterCoupon,
                deliveryFee,
                deliveryOptionLabel: opt
                  ? (lang === 'ar' ? opt.labelAr : opt.labelEn)
                  : null,
                vatAmount,
                couponCode: coupon?.code ?? null,
                lines: linesSnap,
                branchLine,
                isDelivery: true,
              };
              sessionStorage.setItem(
                RECEIPT_SESSION_KEY,
                JSON.stringify({ ...r, savedAt: Date.now() }),
              );
              setReceipt(r);
              if (user?.id) {
                void qc.invalidateQueries({ queryKey: myOrdersKeys.all });
              }
              setPaymentStatus('success');
              clearCart();
            } catch (e) {
              console.error(e);
              setPaymentStatus('failed');
            }
          },
          on_failed: () => { setPaymentStatus('failed'); },
        });
      } catch {
        formInitialized.current = false;
      }
    }, 200);

    return () => {
      clearTimeout(timer);
      formInitialized.current = false;
      if (containerRef.current) containerRef.current.innerHTML = '';
    };
  }, [
    isCheckoutOpen,
    moyasarLoaded,
    finalPrice,
    totalItems,
    clearCart,
    items,
    lang,
    deliveryAddress,
    user,
    coupon,
    netAfterCoupon,
    t,
    qc,
    totalPrice,
    canPay,
    deliveryFee,
    selectedDeliveryOptionId,
    deliveryOptionsError,
    selectedDeliveryOption,
  ]);

  const handleClose = () => {
    setPaymentStatus('idle');
    formInitialized.current = false;
    closeCheckout();
    const url = new URL(window.location.href);
    url.searchParams.delete('payment_status');
    url.searchParams.delete('status');
    window.history.replaceState({}, '', url.toString());
  };

  return (
    <AnimatePresence>
      {isCheckoutOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50 backdrop-blur-sm"
            onClick={paymentStatus === 'success' ? undefined : handleClose}
 data-testid="checkout-overlay"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 10 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 flex items-center justify-center z-50 p-4"
            onClick={e => e.stopPropagation()}
            data-testid="checkout-modal"
          >
            <div className="bg-background w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-sm shadow-2xl relative">
              <div className="flex items-center justify-between px-6 py-5 border-b border-border sticky top-0 bg-background z-10">
                <h2 className="font-serif text-xl text-primary tracking-wide">{t('checkout.title')}</h2>
                <button onClick={handleClose} className="text-muted-foreground hover:text-foreground transition-colors" data-testid="checkout-close-button">
                  <X size={20} />
                </button>
              </div>

              <div className="p-6">
                {paymentStatus === 'success' ? (
                  receipt ? (
                    <CheckoutSuccessReceipt
                      receipt={receipt}
                      user={user}
                      onClose={handleClose}
                      t={t}
                    />
                  ) : (
                    <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-12">
                      <h3 className="font-serif text-2xl text-primary mb-2">{t('checkout.successTitle')}</h3>
                      <p className="text-muted-foreground text-sm">{t('checkout.successMessage')}</p>
                      <button type="button" onClick={handleClose} className="mt-8 bg-primary text-primary-foreground px-8 py-3 text-[11px] tracking-[0.18em] uppercase rounded-sm hover:bg-primary/90 transition-all duration-300 hover:shadow-md">
                        {t('checkout.continueShopping')}
                      </button>
                    </motion.div>
                  )
                ) : paymentStatus === 'failed' ? (
                  <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-12">
                    <AlertCircle size={56} className="text-destructive mx-auto mb-4" />
                    <h3 className="font-serif text-2xl text-primary mb-2">{t('checkout.failedTitle')}</h3>
                    <p className="text-muted-foreground text-sm">{t('checkout.failedMessage')}</p>
                    <button onClick={() => { setPaymentStatus('idle'); formInitialized.current = false; }} className="mt-8 bg-primary text-primary-foreground px-8 py-3 text-[11px] tracking-[0.18em] uppercase rounded-sm hover:bg-primary/90 transition-all duration-300 hover:shadow-md">
                      {t('checkout.tryAgain')}
                    </button>
                  </motion.div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div>
                      <h3 className="text-xs font-semibold tracking-widest uppercase text-muted-foreground mb-4">{t('checkout.orderSummary')}</h3>

                      <div className="mb-4 flex items-start gap-2.5 bg-accent/5 border border-accent/20 rounded-sm px-3 py-2.5">
                        <Truck size={14} className="text-accent mt-0.5 flex-shrink-0" />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2 mb-1">
                            <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{t('checkout.fulfillmentDelivery')}</p>
                            <button
                              type="button"
                              onClick={() => openDeliveryAddressModal()}
                              className="text-[10px] uppercase tracking-wider text-accent hover:underline shrink-0"
                            >
                              {t('checkout.editFulfillment')}
                            </button>
                          </div>
                          <p className="text-sm font-medium text-foreground">
                            {deliveryAddress.city}{deliveryAddress.district ? `, ${deliveryAddress.district}` : ''}
                          </p>
                          <p className="text-xs text-muted-foreground">{deliveryAddress.street}{deliveryAddress.building ? `, ${deliveryAddress.building}` : ''}</p>
                          {deliveryAddress.notes && <p className="text-xs text-muted-foreground/70 italic mt-0.5">{deliveryAddress.notes}</p>}
                        </div>
                      </div>

                      <div className="flex flex-col gap-3">
                        {items.map(item => {
                          const name = lang === 'ar' ? item.product.nameAr : item.product.nameEn;
                          const effectivePrice = item.product.discount
                            ? item.product.price * (1 - item.product.discount / 100)
                            : item.product.price;
                          return (
                            <div key={item.product.id} className="flex gap-3 items-center">
                              <div className="w-12 h-14 bg-muted flex-shrink-0 overflow-hidden rounded-sm">
                                <img src={item.product.image} alt={name} className="w-full h-full object-cover" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-foreground truncate">{name}</p>
                                <p className="text-xs text-muted-foreground">{t('cart.sar')} {effectivePrice.toFixed(0)} × {item.quantity}</p>
                              </div>
                              <p className="text-sm font-medium text-primary flex-shrink-0">
                                {t('cart.sar')} {(effectivePrice * item.quantity).toFixed(0)}
                              </p>
                            </div>
                          );
                        })}
                      </div>

                      <div className="border-t border-border mt-4 pt-4 space-y-2">
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">{t('cart.subtotal')}</span>
                          <span>{t('cart.sar')} {totalPrice.toFixed(0)}</span>
                        </div>
                        {coupon && discount > 0 && (
                          <div className="flex justify-between text-sm">
                            <span className="text-primary">{lang === 'ar' ? 'الخصم' : 'Discount'} ({coupon.code})</span>
                            <span className="text-primary font-medium">- {t('cart.sar')} {discount.toFixed(0)}</span>
                          </div>
                        )}
                        {deliveryFee > 0 && (
                          <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">{t('checkout.deliveryFeeLine')}</span>
                            <span>{t('cart.sar')} {deliveryFee.toFixed(2)}</span>
                          </div>
                        )}
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">{t('cart.vat')}</span>
                          <span>{t('cart.sar')} {vatAmount.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between items-center pt-2 border-t border-border/60">
                          <span className="text-xs tracking-wider uppercase text-muted-foreground">{t('cart.total')}</span>
                          <span className="font-serif text-xl text-primary">{t('cart.sar')} {finalPrice.toFixed(2)}</span>
                        </div>
                      </div>
                    </div>

                    <div>
                      {user && preferredPay ? (
                        <p className="text-xs text-muted-foreground mb-3 leading-relaxed">
                          <span className="font-medium text-foreground/85">{t('checkout.preferredPayment')}</span>{' '}
                          {preferredPay.label}
                          <span className="text-muted-foreground/90"> · {payTypeLabel(preferredPay.methodType)}</span>
                          {preferredPay.lastFour ? (
                            <span className="font-mono"> · •••• {preferredPay.lastFour}</span>
                          ) : null}
                        </p>
                      ) : null}
                      <h3 className="text-xs font-semibold tracking-widest uppercase text-muted-foreground mb-2">{t('checkout.deliveryChoose')}</h3>
                      {deliveryOptionsLoading ? (
                        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4 py-2">
                          <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin shrink-0" />
                          {t('checkout.deliveryLoading')}
                        </div>
                      ) : deliveryOptionsError ? (
                        <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-100 text-sm px-3 py-2.5 rounded-sm mb-4">
                          {t('checkout.deliveryQueryError')}
                        </div>
                      ) : deliveryOptions.length === 0 ? (
                        <div className="bg-destructive/10 border border-destructive/25 text-destructive text-sm px-3 py-2.5 rounded-sm mb-4">
                          {t('checkout.deliveryNoOptions')}
                        </div>
                      ) : (
                        <ul className="space-y-2 mb-5" role="radiogroup" aria-label={t('checkout.deliveryChoose')}>
                          {deliveryOptions.map((o) => {
                            const label = lang === 'ar' ? o.labelAr : o.labelEn;
                            const sel = selectedDeliveryOptionId === o.id;
                            return (
                              <li key={o.id}>
                                <button
                                  type="button"
                                  role="radio"
                                  aria-checked={sel}
                                  onClick={() => setSelectedDeliveryOptionId(o.id)}
                                  className={`w-full text-start flex items-center justify-between gap-3 px-3 py-2.5 rounded-sm border text-sm transition-colors ${
                                    sel
                                      ? 'border-accent bg-accent/5 ring-1 ring-accent/30'
                                      : 'border-border hover:bg-muted/50'
                                  }`}
                                >
                                  <span className="font-medium text-foreground">{label}</span>
                                  <span className="text-primary shrink-0">{t('cart.sar')} {o.feeSar.toFixed(2)}</span>
                                </button>
                              </li>
                            );
                          })}
                        </ul>
                      )}

                      <h3 className="text-xs font-semibold tracking-widest uppercase text-muted-foreground mb-4">{t('checkout.paymentDetails')}</h3>
                      {!MOYASAR_KEY ? (
                        <div className="bg-muted border border-border p-4 text-sm text-center rounded-sm">
                          <AlertCircle size={20} className="mx-auto mb-2 text-muted-foreground" />
                          <p className="text-muted-foreground">{t('checkout.keyMissing')}</p>
                        </div>
                      ) : !moyasarLoaded ? (
                        <div className="flex items-center justify-center py-12">
                          <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                        </div>
                      ) : !canPay ? (
                        <div className="bg-muted border border-border p-4 text-sm text-center rounded-sm text-muted-foreground">
                          {t('checkout.deliveryWaitPay')}
                        </div>
                      ) : (
                        <div className="moyasar-form-container" ref={containerRef} data-testid="moyasar-container" />
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
