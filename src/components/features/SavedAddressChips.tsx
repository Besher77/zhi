import { Link } from "wouter";
import type { SavedAddress } from "@/types/saved-prefs";
import { savedAddressToDelivery } from "@/types/saved-prefs";
import type { DeliveryAddress } from "@/contexts/CartContext";

type Props = {
  addresses: SavedAddress[];
  onPick: (a: DeliveryAddress) => void;
  t: (k: string) => string;
};

export function SavedAddressChips({ addresses, onPick, t }: Props) {
  if (!addresses.length) return null;

  const pb = "branch";

  return (
    <div className="space-y-2 pb-2 border-b border-border/60">
      <p className="text-[11px] uppercase tracking-wider text-muted-foreground font-semibold">
        {t(`${pb}.savedAddressesTitle`)}
      </p>
      <div className="flex flex-wrap gap-2">
        {addresses.map((a) => (
          <button
            key={a.id}
            type="button"
            onClick={() => onPick(savedAddressToDelivery(a))}
            className={`text-[11px] px-3 py-1.5 rounded-sm border transition-colors ${
              a.isDefault
                ? "border-primary bg-primary/10 text-primary font-medium"
                : "border-border hover:border-accent/60 text-foreground"
            }`}
          >
            {a.label || a.city}
          </button>
        ))}
      </div>
      <Link
        href="/my-addresses"
        className="text-[11px] text-accent hover:underline inline-block"
      >
        {t(`${pb}.manageAddressesLink`)}
      </Link>
    </div>
  );
}
