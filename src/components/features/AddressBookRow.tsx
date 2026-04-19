import { Trash2, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { SavedAddress } from "@/types/saved-prefs";

const p = "accountAddresses";

type Props = {
  addr: SavedAddress;
  t: (k: string) => string;
  onSetDefault: (id: string) => void;
  onDelete: (id: string) => void;
};

export function AddressBookRow({ addr: a, t, onSetDefault, onDelete }: Props) {
  return (
    <div className="border border-border rounded-sm p-4 flex justify-between gap-3 items-start bg-card/20">
      <div>
        {a.isDefault && (
          <span className="text-[10px] uppercase tracking-wider text-accent font-semibold">
            {t(`${p}.defaultBadge`)}
          </span>
        )}
        <p className="font-medium text-sm text-foreground">
          {a.label || `${a.city} — ${a.district}`}
        </p>
        <p className="text-xs text-muted-foreground mt-1">
          {a.street}
          {a.building ? `, ${a.building}` : ""}
        </p>
      </div>
      <div className="flex gap-1 shrink-0">
        {!a.isDefault && (
          <Button
            type="button"
            size="icon"
            variant="ghost"
            className="h-8 w-8"
            title={t(`${p}.setDefault`)}
            onClick={() => onSetDefault(a.id)}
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
          onClick={() => onDelete(a.id)}
        >
          <Trash2 className="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  );
}
