import type { OrderStatus } from "@/types/admin";
import type { FulfillmentMode } from "@/lib/order-progress";
import {
  FULFILLMENT_STEPS,
  fulfillmentStepIndex,
  normalizeFulfillmentStatus,
} from "@/lib/order-progress";
import { cn } from "@/lib/utils";
import { Check } from "lucide-react";

type TFn = (key: string) => string;

function stepLabel(t: TFn, mode: FulfillmentMode, step: OrderStatus): string {
  const k = `ordersPage.progress.${mode}.step.${step}`;
  const v = t(k);
  return v === k ? step : v;
}

function stepHint(t: TFn, mode: FulfillmentMode, status: OrderStatus): string {
  const k = `ordersPage.progress.${mode}.hint.${status}`;
  const v = t(k);
  return v === k ? "" : v;
}

interface Props {
  status: string;
  fulfillmentMode: FulfillmentMode;
  t: TFn;
}

export function OrderFulfillmentProgress({
  status,
  fulfillmentMode: mode,
  t,
}: Props) {
  const s = normalizeFulfillmentStatus(status);
  if (s === "cancelled") {
    return (
      <div
        className="rounded-sm border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive"
        role="status"
      >
        {t("ordersPage.progress.cancelled")}
      </div>
    );
  }

  const current = fulfillmentStepIndex(s);
  const activeHint = stepHint(t, mode, s);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
          {t("ordersPage.progress.title")}
        </h2>
        <span className="rounded-full border border-border/80 bg-muted/50 px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-primary">
          {t(`ordersPage.progress.modeLabel.${mode}`)}
        </span>
      </div>

      <ol className="space-y-0">
        {FULFILLMENT_STEPS.map((step, i) => {
          const done = i < current;
          const active = i === current;
          const last = i === FULFILLMENT_STEPS.length - 1;

          return (
            <li key={step} className="flex gap-4">
              <div className="flex w-9 shrink-0 flex-col items-center">
                <div
                  className={cn(
                    "flex size-9 items-center justify-center rounded-full border-2 text-xs font-semibold",
                    done &&
                      "border-primary bg-primary text-primary-foreground",
                    active &&
                      "border-accent bg-background text-primary shadow-sm ring-2 ring-accent/35 ring-offset-2 ring-offset-background",
                    !done &&
                      !active &&
                      "border-border bg-muted/80 text-muted-foreground",
                  )}
                  aria-current={active ? "step" : undefined}
                >
                  {done ? <Check className="size-4" strokeWidth={2.5} /> : i + 1}
                </div>
                {!last ? (
                  <div
                    className={cn(
                      "my-1 w-px min-h-[1.25rem] grow",
                      done ? "bg-primary/40" : "bg-border",
                    )}
                    aria-hidden
                  />
                ) : null}
              </div>
              <div className={cn("min-w-0 pb-6", last && "pb-0")}>
                <p
                  className={cn(
                    "text-sm font-medium leading-snug",
                    active ? "text-primary" : done ? "text-foreground" : "text-muted-foreground",
                  )}
                >
                  {stepLabel(t, mode, step)}
                </p>
              </div>
            </li>
          );
        })}
      </ol>

      {activeHint ? (
        <div className="rounded-sm border border-border/80 bg-muted/40 px-4 py-3 text-sm leading-relaxed text-foreground">
          {activeHint}
        </div>
      ) : null}
    </div>
  );
}
