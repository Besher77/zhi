import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { PAYMENT_METHOD_TYPES } from "@/types/saved-prefs";

const p = "accountPayments";

type Props = {
  label: string;
  methodType: string;
  lastFour: string;
  makeDefault: boolean;
  saving: boolean;
  onLabel: (v: string) => void;
  onMethodType: (v: string) => void;
  onLastFour: (v: string) => void;
  onMakeDefault: (v: boolean) => void;
  onSubmit: () => void;
  t: (k: string) => string;
  typeLabel: (code: string) => string;
};

export function PaymentMethodFormCard({
  label,
  methodType,
  lastFour,
  makeDefault,
  saving,
  onLabel,
  onMethodType,
  onLastFour,
  onMakeDefault,
  onSubmit,
  t,
  typeLabel,
}: Props) {
  return (
    <div className="space-y-3 border border-border rounded-sm p-4 bg-card/30">
      <p className="text-[11px] uppercase tracking-wider text-muted-foreground font-semibold">
        {t(`${p}.addNew`)}
      </p>
      <div>
        <Label className="text-[11px]">{t(`${p}.label`)} *</Label>
        <Input
          value={label}
          onChange={(e) => onLabel(e.target.value)}
          className="mt-1 rounded-sm"
          placeholder={t(`${p}.labelPh`)}
        />
      </div>
      <div>
        <Label className="text-[11px]">{t(`${p}.type`)}</Label>
        <select
          value={methodType}
          onChange={(e) => onMethodType(e.target.value)}
          className="mt-1 w-full px-3 py-2 border border-border rounded-sm text-sm bg-background"
        >
          {PAYMENT_METHOD_TYPES.map((code) => (
            <option key={code} value={code}>
              {typeLabel(code)}
            </option>
          ))}
        </select>
      </div>
      <div>
        <Label className="text-[11px]">{t(`${p}.lastFour`)}</Label>
        <Input
          value={lastFour}
          onChange={(e) => onLastFour(e.target.value.replace(/\D/g, "").slice(0, 4))}
          className="mt-1 rounded-sm font-mono"
          placeholder="4242"
          maxLength={4}
        />
      </div>
      <label className="flex items-center gap-2 text-sm cursor-pointer">
        <input
          type="checkbox"
          checked={makeDefault}
          onChange={(e) => onMakeDefault(e.target.checked)}
          className="rounded border-border"
        />
        {t(`${p}.makeDefault`)}
      </label>
      <Button
        type="button"
        className="rounded-sm w-full"
        disabled={saving || !label.trim()}
        onClick={onSubmit}
      >
        {saving ? t(`${p}.saving`) : t(`${p}.save`)}
      </Button>
    </div>
  );
}
