import { Link } from 'wouter';
import { CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { AppUser } from '@/types/user';

export interface CheckoutReceipt {
  orderNumber: string;
  orderId: string;
  total: number;
  subtotal: number;
  discount: number;
  netAfterCoupon: number;
  /** رسوم التوصيل قبل الضريبة */
  deliveryFee?: number;
  deliveryOptionLabel?: string | null;
  vatAmount: number;
  couponCode: string | null;
  lines: { name: string; qty: number; unit: number; lineTotal: number }[];
  branchLine: string;
  isDelivery: boolean;
}

interface Props {
  receipt: CheckoutReceipt;
  user: AppUser | null;
  onClose: () => void;
  t: (k: string) => string;
}

export function CheckoutSuccessReceipt({
  receipt,
  user,
  onClose,
  t,
}: Props) {
  const p = 'checkout.receipt';

  return (
    <div className="py-4 text-start max-h-[75vh] overflow-y-auto">
      <div className="text-center mb-6">
        <CheckCircle size={52} className="text-primary mx-auto mb-3" />
        <h3 className="font-serif text-xl text-primary mb-1">{t(`${p}.title`)}</h3>
        <p className="text-muted-foreground text-xs">{t(`${p}.subtitle`)}</p>
      </div>

      <div className="bg-primary/5 border border-primary/15 rounded-sm px-4 py-3 mb-4">
        <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">
          {t(`${p}.orderNumber`)}
        </p>
        <p className="font-mono text-lg font-bold text-primary tracking-wide">
          {receipt.orderNumber}
        </p>
      </div>

      <p className="text-xs text-muted-foreground mb-3 flex items-start gap-2">
        <span className="shrink-0">{receipt.isDelivery ? '📦' : '🏪'}</span>
        <span>{receipt.branchLine}</span>
      </p>

      <div className="border border-border rounded-sm divide-y divide-border/60 mb-4">
        {receipt.lines.map((line, i) => (
          <div
            key={`${line.name}-${i}`}
            className="flex justify-between gap-3 px-3 py-2.5 text-sm"
          >
            <span className="text-foreground min-w-0">
              {line.name}
              <span className="text-muted-foreground"> × {line.qty}</span>
            </span>
            <span className="text-primary font-medium shrink-0">
              {t('cart.sar')} {line.lineTotal.toFixed(0)}
            </span>
          </div>
        ))}
      </div>

      <div className="space-y-1.5 text-sm mb-4">
        <div className="flex justify-between">
          <span className="text-muted-foreground">{t('cart.subtotal')}</span>
          <span>{t('cart.sar')} {receipt.subtotal.toFixed(0)}</span>
        </div>
        {receipt.discount > 0 && (
          <div className="flex justify-between text-primary">
            <span>{t('checkout.receipt.discount')}</span>
            <span>- {t('cart.sar')} {receipt.discount.toFixed(0)}</span>
          </div>
        )}
        {(receipt.deliveryFee ?? 0) > 0 && (
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">{t('checkout.deliveryFeeLine')}</span>
            <span>
              {receipt.deliveryOptionLabel ? (
                <span className="text-muted-foreground/90 me-1">{receipt.deliveryOptionLabel} · </span>
              ) : null}
              {t('cart.sar')} {(receipt.deliveryFee ?? 0).toFixed(2)}
            </span>
          </div>
        )}
        <div className="flex justify-between">
          <span className="text-muted-foreground">{t('cart.vat')}</span>
          <span>{t('cart.sar')} {receipt.vatAmount.toFixed(2)}</span>
        </div>
        <div className="flex justify-between pt-2 border-t border-border font-semibold text-primary">
          <span>{t('cart.total')}</span>
          <span>{t('cart.sar')} {receipt.total.toFixed(2)}</span>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-2">
        <Button className="flex-1 rounded-sm" onClick={onClose} type="button">
          {t(`${p}.continue`)}
        </Button>
        {user && (
          <Button variant="outline" className="flex-1 rounded-sm" asChild type="button">
            <Link href={`/my-orders/${receipt.orderId}`} onClick={onClose}>
              {t(`${p}.myOrders`)}
            </Link>
          </Button>
        )}
      </div>
      {!user && (
        <p className="text-[11px] text-muted-foreground mt-3 text-center">
          {t(`${p}.guestHint`)}
        </p>
      )}
    </div>
  );
}
