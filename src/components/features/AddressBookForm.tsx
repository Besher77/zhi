import { DELIVERY_CITIES } from "@/lib/delivery-cities";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

type Props = {
  isRtl: boolean;
  /** Pin must be inside Taif zone (same rule as checkout). */
  zoneOk: boolean;
  city: string;
  district: string;
  street: string;
  building: string;
  notes: string;
  label: string;
  makeDefault: boolean;
  saving: boolean;
  onCity: (v: string) => void;
  onDistrict: (v: string) => void;
  onStreet: (v: string) => void;
  onBuilding: (v: string) => void;
  onNotes: (v: string) => void;
  onLabel: (v: string) => void;
  onMakeDefault: (v: boolean) => void;
  onSubmit: () => void;
  t: (k: string) => string;
};

const p = "accountAddresses";

export function AddressBookForm({
  isRtl,
  zoneOk,
  city,
  district,
  street,
  building,
  notes,
  label,
  makeDefault,
  saving,
  onCity,
  onDistrict,
  onStreet,
  onBuilding,
  onNotes,
  onLabel,
  onMakeDefault,
  onSubmit,
  t,
}: Props) {
  return (
    <div className="space-y-3 border border-border rounded-sm p-4 bg-card/30">
      <p className="text-[11px] uppercase tracking-wider text-muted-foreground font-semibold">
        {t(`${p}.addNew`)}
      </p>
      <div>
        <Label className="text-[11px]">{t(`${p}.labelOptional`)}</Label>
        <Input
          value={label}
          onChange={(e) => onLabel(e.target.value)}
          className="mt-1 rounded-sm"
          placeholder={t(`${p}.labelPh`)}
        />
      </div>
      <div>
        <Label className="text-[11px]">{t(`${p}.city`)} *</Label>
        <select
          value={city}
          onChange={(e) => onCity(e.target.value)}
          className="mt-1 w-full px-3 py-2 border border-border rounded-sm text-sm bg-background"
        >
          <option value="">{t(`${p}.cityPick`)}</option>
          {DELIVERY_CITIES.map((c) => (
            <option key={c.en} value={c.en}>
              {isRtl ? c.ar : c.en}
            </option>
          ))}
        </select>
      </div>
      <div>
        <Label className="text-[11px]">{t(`${p}.district`)} *</Label>
        <Input value={district} onChange={(e) => onDistrict(e.target.value)} className="mt-1 rounded-sm" />
      </div>
      <div>
        <Label className="text-[11px]">{t(`${p}.street`)} *</Label>
        <Input value={street} onChange={(e) => onStreet(e.target.value)} className="mt-1 rounded-sm" />
      </div>
      <div>
        <Label className="text-[11px]">{t(`${p}.building`)}</Label>
        <Input value={building} onChange={(e) => onBuilding(e.target.value)} className="mt-1 rounded-sm" />
      </div>
      <div>
        <Label className="text-[11px]">{t(`${p}.notes`)}</Label>
        <Input value={notes} onChange={(e) => onNotes(e.target.value)} className="mt-1 rounded-sm" />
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
        disabled={saving || !city || !district || !street || !zoneOk}
        onClick={onSubmit}
      >
        {saving ? t(`${p}.saving`) : t(`${p}.save`)}
      </Button>
    </div>
  );
}
