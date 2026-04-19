import { useState } from "react";
import { Spinner } from "@/components/ui/spinner";
import type { SavedPaymentMethod } from "@/types/saved-prefs";
import { PAYMENT_METHOD_TYPES } from "@/types/saved-prefs";
import { useSavedPaymentMethodMutations } from "@/hooks/use-saved-payment-methods";
import { PaymentMethodRow } from "./PaymentMethodRow";
import { PaymentMethodFormCard } from "./PaymentMethodFormCard";

const p = "accountPayments";

type Props = {
  userId: string;
  list: SavedPaymentMethod[] | undefined;
  loading: boolean;
  t: (k: string) => string;
  typeLabel: (code: string) => string;
};

export function PaymentMethodsPanel({ userId, list, loading, t, typeLabel }: Props) {
  const { createMut, updateMut, deleteMut } = useSavedPaymentMethodMutations(userId);
  const [label, setLabel] = useState("");
  const [methodType, setMethodType] = useState<string>("mada");
  const [lastFour, setLastFour] = useState("");
  const [makeDefault, setMakeDefault] = useState(false);

  const reset = () => {
    setLabel("");
    setMethodType("mada");
    setLastFour("");
    setMakeDefault(false);
  };

  const handleAdd = () => {
    createMut.mutate(
      {
        label,
        methodType: methodType as (typeof PAYMENT_METHOD_TYPES)[number],
        lastFour: lastFour || null,
        isDefault: makeDefault,
      },
      { onSuccess: reset },
    );
  };

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <Spinner className="h-8 w-8 text-primary" />
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <div className="space-y-3">
        <p className="text-xs text-muted-foreground border border-border/80 rounded-sm p-3 bg-card/30">
          {t(`${p}.pciHint`)}
        </p>
        {!list?.length ? (
          <p className="text-sm text-muted-foreground py-4">{t(`${p}.empty`)}</p>
        ) : (
          list.map((m) => (
            <PaymentMethodRow
              key={m.id}
              method={m}
              typeLabel={typeLabel(m.methodType)}
              t={t}
              onSetDefault={(id) =>
                updateMut.mutate({ id, input: { isDefault: true } })
              }
              onDelete={(id) => {
                if (confirm(t(`${p}.deleteConfirm`))) deleteMut.mutate(id);
              }}
            />
          ))
        )}
      </div>
      <PaymentMethodFormCard
        label={label}
        methodType={methodType}
        lastFour={lastFour}
        makeDefault={makeDefault}
        saving={createMut.isPending}
        onLabel={setLabel}
        onMethodType={setMethodType}
        onLastFour={setLastFour}
        onMakeDefault={setMakeDefault}
        onSubmit={handleAdd}
        t={t}
        typeLabel={typeLabel}
      />
    </div>
  );
}
