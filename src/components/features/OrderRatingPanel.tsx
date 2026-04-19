import { useOrderRating, useSubmitOrderRating } from "@/hooks/use-order-rating";
import type { OrderRatingLine } from "@/types/order-rating-ui";
import { StarsReadonly } from "@/components/ui/stars-readonly";
import { OrderRatingForm } from "@/components/features/OrderRatingForm";
import { Spinner } from "@/components/ui/spinner";

export type { OrderRatingLine };

type TFn = (key: string) => string;

interface Props {
  orderId: string;
  userId: string;
  isDelivered: boolean;
  lines: OrderRatingLine[];
  t: TFn;
}

export function OrderRatingPanel({
  orderId,
  userId,
  isDelivered,
  lines,
  t,
}: Props) {
  const p = "ordersPage.rating";
  const { data: existing, isLoading } = useOrderRating(
    orderId,
    isDelivered && lines.length > 0,
  );
  const submit = useSubmitOrderRating(userId);

  if (!isDelivered || lines.length === 0) return null;

  if (isLoading) {
    return (
      <div className="flex items-center gap-2 py-6 text-muted-foreground">
        <Spinner className="size-5" />
      </div>
    );
  }

  if (existing) {
    const byItem = Object.fromEntries(
      existing.byProduct.map((x) => [x.orderItemId, x.stars]),
    );
    return (
      <section className="space-y-4 rounded-sm border border-primary/15 bg-primary/5 px-4 py-5">
        <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
          {t(`${p}.submittedTitle`)}
        </h2>
        <p className="text-sm text-muted-foreground">{t(`${p}.submittedThanks`)}</p>
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            {t(`${p}.overall`)}
          </p>
          <StarsReadonly value={existing.overallStars} />
        </div>
        <ul className="space-y-3 border-t border-border/50 pt-4">
          {lines.map((l) => (
            <li
              key={l.id}
              className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between"
            >
              <span className="text-sm font-medium text-foreground">{l.productName}</span>
              <StarsReadonly value={byItem[l.id] ?? 0} />
            </li>
          ))}
        </ul>
        {existing.comment ? (
          <p className="text-sm text-muted-foreground italic">
            &ldquo;{existing.comment}&rdquo;
          </p>
        ) : null}
      </section>
    );
  }

  return <OrderRatingForm orderId={orderId} lines={lines} t={t} submit={submit} />;
}
