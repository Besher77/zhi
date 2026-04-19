import type { MyOrderListItem } from "@/services/my-orders";
import {
  FULFILLMENT_STEPS,
  fulfillmentStepIndex,
  normalizeFulfillmentStatus,
} from "@/lib/order-progress";
import { cn } from "@/lib/utils";
import { ChevronRight } from "lucide-react";

type TFn = (key: string) => string;

function safeStatusLabel(t: TFn, status: string): string {
  const path = `ordersPage.status.${status}`;
  const v = t(path);
  return v === path ? status : v;
}

interface Props {
  order: MyOrderListItem;
  dateLocale: string;
  t: TFn;
  onOpen: () => void;
}

export function MyOrdersOrderCard({ order, dateLocale, t, onOpen }: Props) {
  const p = "ordersPage";
  const status = normalizeFulfillmentStatus(order.status);
  const cancelled = status === "cancelled";
  const stepIdx = cancelled ? -1 : fulfillmentStepIndex(status);

  return (
    <button
      type="button"
      onClick={onOpen}
      className="w-full rounded-sm border border-border/70 bg-card p-4 text-start shadow-sm transition-colors hover:border-primary/25 hover:bg-muted/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <span className="inline-block rounded-sm border border-secondary/40 bg-secondary/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-primary">
            {t(`ordersPage.progress.modeLabel.${order.fulfillmentMode}`)}
          </span>
          <p className="font-mono text-sm font-semibold text-accent">
            {order.orderNumber}
          </p>
          <p className="text-xs text-muted-foreground">
            {new Date(order.createdAt).toLocaleDateString(dateLocale, {
              day: "numeric",
              month: "short",
              year: "numeric",
            })}
          </p>
          <p className="pt-1 text-sm font-semibold text-primary">
            {t("cart.sar")} {order.total.toFixed(2)}
          </p>
        </div>
        <ChevronRight
          className="mt-1 size-5 shrink-0 text-muted-foreground rtl:rotate-180"
          aria-hidden
        />
      </div>

      <div
        className="mt-4 flex gap-1"
        aria-hidden
        title={safeStatusLabel(t, order.status)}
      >
        {FULFILLMENT_STEPS.map((_, i) => (
          <span
            key={i}
            className={cn(
              "h-1 min-w-0 flex-1 rounded-full",
              cancelled && "bg-muted",
              !cancelled &&
                i <= stepIdx &&
                "bg-primary",
              !cancelled && i > stepIdx && "bg-border",
            )}
          />
        ))}
      </div>

      <p className="mt-2 text-xs text-muted-foreground">
        {cancelled
          ? safeStatusLabel(t, "cancelled")
          : t(
              `ordersPage.progress.${order.fulfillmentMode}.hintCompact.${FULFILLMENT_STEPS[stepIdx]}`,
            )}
      </p>

      <span className="sr-only">{t(`${p}.open`)}</span>
    </button>
  );
}
