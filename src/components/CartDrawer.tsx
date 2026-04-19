import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Plus, Minus, ShoppingBag, Trash2, Tag, CheckCircle2, XCircle } from 'lucide-react';
import { useCart } from '@/hooks/useCart';
import { useLanguage } from '../contexts/LanguageContext';
import { isFulfillmentComplete } from '@/lib/cart-fulfillment';
import { Button } from './ui/button';

export function CartDrawer() {
  const {
    items, removeFromCart, updateQuantity, totalPrice, netAfterCoupon, vatAmount, finalPrice,
    deliveryFee, deliveryOptions, deliveryOptionsLoading, deliveryOptionsError, selectedDeliveryOptionId,
    isCartOpen, closeCart, openDeliveryAddressModal, openCheckout, totalItems,
    coupon, couponError, applyCoupon, removeCoupon,
    shoppingEntryDone, deliveryType, deliveryAddress,
  } = useCart();
  const { lang, t } = useLanguage();
  const isRtl = lang === 'ar';

  const deliveryReady =
    !deliveryOptionsLoading &&
    (deliveryOptionsError ||
      (deliveryOptions.length > 0 && Boolean(selectedDeliveryOptionId)));

  const fulfillmentReady = isFulfillmentComplete({
    shoppingEntryDone,
    deliveryType,
    deliveryAddress,
    deliveryReady,
  });

  const goToPayment = () => {
    if (!fulfillmentReady) {
      openDeliveryAddressModal();
      return;
    }
    openCheckout();
  };

  const [couponInput, setCouponInput] = useState('');
  const [couponApplying, setCouponApplying] = useState(false);

  const handleApplyCoupon = async () => {
    if (!couponInput.trim()) return;
    setCouponApplying(true);
    try {
      await applyCoupon(couponInput);
    } finally {
      setCouponApplying(false);
    }
  };

  const discount = totalPrice - netAfterCoupon;

  return (
    <AnimatePresence>
      {isCartOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/40 z-50 backdrop-blur-sm"
            onClick={closeCart}
            data-testid="cart-overlay"
          />
          <motion.div
            initial={{ x: isRtl ? '-100%' : '100%' }}
            animate={{ x: 0 }}
            exit={{ x: isRtl ? '-100%' : '100%' }}
            transition={{ type: 'tween', duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] }}
            className={`fixed top-0 ${isRtl ? 'left-0' : 'right-0'} h-full w-full sm:w-[420px] bg-background z-50 flex flex-col shadow-2xl`}
            data-testid="cart-drawer"
          >
            <div className="flex items-center justify-between px-6 py-5 border-b border-border">
              <div className="flex items-center gap-3">
                <ShoppingBag size={20} className="text-primary" />
                <h2 className="font-serif text-xl text-primary tracking-wide">
                  {t('cart.title')}
                </h2>
                {totalItems > 0 && (
                  <span className="bg-primary text-primary-foreground text-xs w-5 h-5 flex items-center justify-center rounded-full">
                    {totalItems}
                  </span>
                )}
              </div>
              <button
                onClick={closeCart}
                className="text-muted-foreground hover:text-foreground transition-colors"
                data-testid="cart-close-button"
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-4">
              {items.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full gap-4 text-center">
                  <ShoppingBag size={48} className="text-muted-foreground/30" />
                  <p className="text-muted-foreground text-sm tracking-wider uppercase">
                    {t('cart.empty')}
                  </p>
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  {items.map(item => {
                    const effectivePrice = item.product.discount
                      ? item.product.price * (1 - item.product.discount / 100)
                      : item.product.price;
                    const name = lang === 'ar' ? item.product.nameAr : item.product.nameEn;
                    return (
                      <motion.div
                        key={item.product.id}
                        layout
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: isRtl ? -20 : 20 }}
                        className="flex gap-4 py-4 border-b border-border last:border-0"
                        data-testid={`cart-item-${item.product.id}`}
                      >
                        <div className="w-20 h-24 bg-muted flex-shrink-0 overflow-hidden rounded-sm">
                          <img src={item.product.image} alt={name} className="w-full h-full object-cover" />
                        </div>
                        <div className="flex-1 flex flex-col justify-between">
                          <div className="flex justify-between items-start">
                            <div>
                              <h4 className="font-serif text-sm text-primary leading-snug">{name}</h4>
                              <p className="text-xs text-muted-foreground mt-0.5 tracking-wider uppercase">
                                {lang === "ar"
                                  ? item.product.category.nameAr
                                  : item.product.category.nameEn}
                              </p>
                            </div>
                            <button
                              onClick={() => removeFromCart(item.product.id)}
                              className="text-muted-foreground hover:text-destructive transition-colors ml-2"
                              data-testid={`remove-item-${item.product.id}`}
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                          <div className="flex items-center justify-between mt-2">
                            <div className="flex items-center gap-2 border border-border rounded-sm">
                              <button
                                onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                                className="w-7 h-7 flex items-center justify-center hover:bg-muted transition-colors"
                                data-testid={`decrease-qty-${item.product.id}`}
                              >
                                <Minus size={12} />
                              </button>
                              <span className="w-6 text-center text-sm font-medium" data-testid={`qty-${item.product.id}`}>{item.quantity}</span>
                              <button
                                onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                                className="w-7 h-7 flex items-center justify-center hover:bg-muted transition-colors"
                                data-testid={`increase-qty-${item.product.id}`}
                              >
                                <Plus size={12} />
                              </button>
                            </div>
                            <div className="text-right">
                              {item.product.discount && (
                                <p className="text-xs text-muted-foreground line-through">
                                  {t('cart.sar')} {(item.product.price * item.quantity).toFixed(0)}
                                </p>
                              )}
                              <p className="text-sm font-medium text-primary" data-testid={`item-total-${item.product.id}`}>
                                {t('cart.sar')} {(effectivePrice * item.quantity).toFixed(0)}
                              </p>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </div>

            {items.length > 0 && (
              <div className="px-6 py-5 border-t border-border bg-card space-y-4">
                <div className="space-y-2">
                  {coupon ? (
                    <motion.div
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex items-center justify-between bg-primary/5 border border-primary/20 rounded-sm px-3 py-2"
                    >
                      <div className="flex items-center gap-2">
                        <CheckCircle2 size={14} className="text-primary" />
                        <span className="text-xs font-semibold text-primary tracking-wider">{coupon.code}</span>
                        <span className="text-xs text-muted-foreground">{lang === 'ar' ? coupon.descAr : coupon.descEn}</span>
                      </div>
                      <button onClick={removeCoupon} className="text-muted-foreground hover:text-destructive transition-colors">
                        <XCircle size={14} />
                      </button>
                    </motion.div>
                  ) : (
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <Tag size={13} className="absolute left-3 rtl:right-3 rtl:left-auto top-1/2 -translate-y-1/2 text-muted-foreground" />
                        <input
                          value={couponInput}
                          onChange={e => setCouponInput(e.target.value)}
                          onKeyDown={e => e.key === 'Enter' && handleApplyCoupon()}
                          placeholder={isRtl ? 'رمز الكوبون' : 'Coupon code'}
                          className="w-full pl-9 rtl:pr-9 rtl:pl-3 pr-3 py-2.5 border border-border rounded-sm text-xs bg-background focus:outline-none focus:border-accent/60 transition-colors tracking-wider uppercase"
                          data-testid="coupon-input"
                        />
                      </div>
                      <button
                        onClick={handleApplyCoupon}
                        disabled={couponApplying || !couponInput.trim()}
                        className="px-4 py-2.5 bg-accent text-white text-[11px] uppercase tracking-[0.12em] font-semibold rounded-sm hover:bg-accent/90 transition-colors disabled:opacity-50"
                        data-testid="apply-coupon-button"
                      >
                        {isRtl ? 'تطبيق' : 'Apply'}
                      </button>
                    </div>
                  )}
                  {couponError && (
                    <motion.p
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="text-xs text-red-500 flex items-center gap-1.5"
                    >
                      <XCircle size={11} />
                      {couponError}
                    </motion.p>
                  )}
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-muted-foreground text-xs tracking-wider uppercase">{t('cart.subtotal')}</span>
                    <span className="font-medium text-foreground">{t('cart.sar')} {totalPrice.toFixed(0)}</span>
                  </div>
                  {coupon && discount > 0 && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="flex justify-between items-center text-sm"
                    >
                      <span className="text-primary text-xs tracking-wider uppercase">{isRtl ? 'الخصم' : 'Discount'}</span>
                      <span className="font-medium text-primary">- {t('cart.sar')} {discount.toFixed(0)}</span>
                    </motion.div>
                  )}
                  {deliveryFee > 0 && (
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-muted-foreground text-xs tracking-wider uppercase">
                        {isRtl ? 'التوصيل' : 'Delivery'}
                      </span>
                      <span className="font-medium text-foreground">{t('cart.sar')} {deliveryFee.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-muted-foreground text-xs tracking-wider uppercase">{t('cart.vat')}</span>
                    <span className="font-medium text-foreground">{t('cart.sar')} {vatAmount.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between items-center pt-2 border-t border-border/60">
                    <span className="text-xs text-muted-foreground tracking-wider uppercase">{t('cart.total')}</span>
                    <span className="font-serif text-xl text-primary" data-testid="cart-total">
                      {t('cart.sar')} {finalPrice.toFixed(2)}
                    </span>
                  </div>
                </div>

                <Button
                  onClick={goToPayment}
                  className="w-full bg-primary hover:bg-primary/90 text-primary-foreground rounded-sm py-5 tracking-[0.18em] uppercase text-[11px] font-semibold transition-all duration-300 hover:shadow-md"
                  data-testid="checkout-button"
                >
                  {t('cart.checkout')}
                </Button>
                <button
                  onClick={closeCart}
                  className="w-full text-xs text-muted-foreground hover:text-foreground tracking-wider uppercase transition-colors"
                  data-testid="continue-shopping-button"
                >
                  {t('cart.continueShopping')}
                </button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
