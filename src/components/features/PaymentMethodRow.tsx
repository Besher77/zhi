import { Trash2, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { SavedPaymentMethod } from "@/types/saved-prefs";

const p = "accountPayments";

type Props = {
  method: SavedPaymentMethod;
  typeLabel: string;
  t: (k: string) => string;
  onSetDefault: (id: string) => void;
  onDelete: (id: string) => void;
};

export function PaymentMethodRow({
  method: m,
  typeLabel,
  t,
  onSetDefault,
  onDelete,
}: Props) {
  return (
    <div className="border border-border rounded-sm p-4 flex justify-between gap-3 items-start bg-card/20">
      <div>
        {m.isDefault && (
          <span className="text-[10px] uppercase tracking-wider text-accent font-semibold">
            {t(`${p}.defaultBadge`)}
          </span>
        )}
        <p className="font-medium text-sm text-foreground">{m.label}</p>
        <p className="text-xs text-muted-foreground mt-1">
          {typeLabel}
          {m.lastFour ? ` · •••• ${m.lastFour}` : ""}
        </p>
      </div>
      <div className="flex gap-1 shrink-0">
        {!m.isDefault && (
          <Button
            type="button"
            size="icon"
            variant="ghost"
            className="h-8 w-8"
            title={t(`${p}.setDefault`)}
            onClick={() => onSetDefault(m.id)}
          >
            <Star className="h-3.5 w-3.5" />
          </Button>
        )}
        <Button
          type="button"
          size="icon"
          variant="ghost"
          className="h-8 w-8 text-destructive"
          title={t(`${p}.delete`)}
          onClick={() => onDelete(m.id)}
        >
          <Trash2 className="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  );
}
