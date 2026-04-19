import { Link, useLocation } from "wouter";
import { useLanguage } from "@/contexts/LanguageContext";
import { useMyOrderDetail } from "@/hooks/use-my-orders";
import { Spinner } from "@/components/ui/spinner";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { OrderFulfillmentProgress } from "@/components/features/OrderFulfillmentProgress";
import { parseDeliveryAddressSummary } from "@/lib/order-progress";
import { OrderRatingPanel } from "@/components/features/OrderRatingPanel";

function safeT(t: (k: string) => string, base: string, key: string): string {
  const path = `${base}.${key}`;
  const v = t(path);
  return v === path ? key : v;
}

interface Props {
  userId: string;
  orderId: string;
}

export function MyOrderDetailScreen({ userId, orderId }: Props) {
  const { t, lang } = useLanguage();
  const [, navigate] = useLocation();
  const dateLocale = lang === "ar" ? "ar-SA" : "en-GB";
  const p = "ordersPage";
  const { data: order, isLoading, error } = useMyOrderDetail(
    userId,
    orderId,
    true,
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center gap-2 py-20 text-muted-foreground">
        <Spinner className="h-6 w-6" />
      </div>
    );
  }
  if (error || !order) {
    return (
      <div className="py-16 text-center">
        <p className="text-muted-foreground">{t(`${p}.notFound`)}</p>
        <Button variant="outline" className="mt-4 rounded-sm" asChild>
          <Link href="/my-orders">{t(`${p}.back`)}</Link>
        </Button>
      </div>
    );
  }

  const deliveryLine = parseDeliveryAddressSummary(order.notes);

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <Button
        variant="ghost"
        className="gap-1 ps-0 text-muted-foreground hover:text-primary"
        onClick={() => navigate("/my-orders")}
        type="button"
      >
        <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
        {t(`${p}.back`)}
      </Button>

      <header className="space-y-1 border-b border-border/60 pb-6">
        <h1 className="font-serif text-2xl text-primary">{t(`${p}.detailTitle`)}</h1>
        <p className="font-mono text-sm font-semibold text-accent">{order.orderNumber}</p>
        <p className="text-xs text-muted-foreground">
          {new Date(order.createdAt).toLocaleString(dateLocale)}
        </p>
        <p className="pt-2 text-[11px] font-medium uppercase tracking-wider text-accent">
          {t(`ordersPage.progress.modeLabel.${order.fulfillmentMode}`)}
        </p>
        {order.fulfillmentMode === "delivery" && deliveryLine ? (
          <p className="text-sm leading-relaxed text-foreground/90">
            <span className="text-muted-foreground">
              {t(`${p}.deliveryAddressLabel`)}{" "}
            </span>
            {deliveryLine}
          </p>
        ) : null}
        {order.fulfillmentMode === "pickup" ? (
          <p className="text-sm leading-relaxed text-muted-foreground">
            {t(`${p}.pickupReassure`)}
          </p>
        ) : null}
      </header>

      <OrderFulfillmentProgress
        status={order.status}
        fulfillmentMode={order.fulfillmentMode}
        t={t}
      />

      <div className="grid gap-4 rounded-sm border border-border/70 bg-card/50 p-4 text-sm sm:grid-cols-2">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
            {safeT(t, p, "colPayment")}
          </p>
          <p className="mt-1 font-medium text-foreground">
            {safeT(t, `${p}.pay`, order.paymentStatus)}
          </p>
        </div>
        <div className="sm:text-end">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
            {t(`${p}.colTotal`)}
          </p>
          <p className="mt-1 font-serif text-lg font-semibold text-primary">
            {t("cart.sar")} {order.total.toFixed(2)}
          </p>
        </div>
      </div>

      <section>
        <h2 className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
          {t(`${p}.items`)}
        </h2>
        <div className="divide-y divide-border/60 overflow-hidden rounded-sm border border-border">
          {order.lines.map((li) => (
            <div
              key={li.id}
              className="flex justify-between gap-3 bg-background/80 px-4 py-3 text-sm"
            >
              <span className="min-w-0">
                {li.productName}
                <span className="text-muted-foreground"> × {li.qty}</span>
              </span>
              <span className="shrink-0 font-medium text-primary">
                {t("cart.sar")} {li.lineTotal}
              </span>
            </div>
          ))}
        </div>
      </section>

      <OrderRatingPanel
        orderId={order.id}
        userId={userId}
        isDelivered={order.status === "delivered"}
        lines={order.lines.map((l) => ({
          id: l.id,
          productName: l.productName,
          productId: l.productId,
        }))}
        t={t}
      />
    </div>
  );
}
