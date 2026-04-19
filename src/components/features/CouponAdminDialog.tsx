import { useEffect, useState } from "react";
import type { AdminCoupon, CouponUpsertBody } from "@/services/coupons-admin";
import { isoToDatetimeLocal, localToIso } from "@/lib/coupon-admin-datetime";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface Props {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  initial: AdminCoupon | null;
  saving: boolean;
  onSave: (body: CouponUpsertBody) => Promise<void>;
  t: (k: string) => string;
}

export function CouponAdminDialog({
  open,
  onOpenChange,
  initial,
  saving,
  onSave,
  t,
}: Props) {
  const prefix = "admin.coupons";
  const [code, setCode] = useState("");
  const [discountType, setDiscountType] = useState<"percent" | "fixed">("percent");
  const [discount, setDiscount] = useState(10);
  const [descEn, setDescEn] = useState("");
  const [descAr, setDescAr] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [maxUses, setMaxUses] = useState("");
  const [maxUsesPerUser, setMaxUsesPerUser] = useState("");
  const [validFrom, setValidFrom] = useState("");
  const [validUntil, setValidUntil] = useState("");
  const [minSubtotal, setMinSubtotal] = useState("");
  const [maxDiscountAmount, setMaxDiscountAmount] = useState("");
  const [audience, setAudience] = useState<"all" | "user">("all");
  const [allowedUserId, setAllowedUserId] = useState("");

  useEffect(() => {
    if (!open) return;
    if (initial) {
      setCode(initial.code);
      setDiscountType(initial.discountType);
      setDiscount(initial.discount);
      setDescEn(initial.descEn);
      setDescAr(initial.descAr);
      setIsActive(initial.isActive);
      setMaxUses(initial.maxUses != null ? String(initial.maxUses) : "");
      setMaxUsesPerUser(
        initial.maxUsesPerUser != null ? String(initial.maxUsesPerUser) : "",
      );
      setValidFrom(isoToDatetimeLocal(initial.validFrom));
      setValidUntil(isoToDatetimeLocal(initial.validUntil));
      setMinSubtotal(initial.minSubtotal != null ? String(initial.minSubtotal) : "");
      setMaxDiscountAmount(
        initial.maxDiscountAmount != null ? String(initial.maxDiscountAmount) : "",
      );
      setAudience(initial.audience);
      setAllowedUserId(initial.allowedUserId ?? "");
    } else {
      setCode("");
      setDiscountType("percent");
      setDiscount(10);
      setDescEn("");
      setDescAr("");
      setIsActive(true);
      setMaxUses("");
      setMaxUsesPerUser("");
      setValidFrom("");
      setValidUntil("");
      setMinSubtotal("");
      setMaxDiscountAmount("");
      setAudience("all");
      setAllowedUserId("");
    }
  }, [open, initial?.code, initial]);

  const handleSave = async () => {
    const c = code.trim().toUpperCase();
    if (!c) {
      alert(t(`${prefix}.requiredCode`));
      return;
    }
    if (discountType === "percent" && discount > 100) {
      alert(t(`${prefix}.invalidPercent`));
      return;
    }
    if (audience === "user") {
      const u = allowedUserId.trim();
      if (!u) {
        alert(t(`${prefix}.requiredUserId`));
        return;
      }
    }
    const minS = minSubtotal.trim() ? parseFloat(minSubtotal) : null;
    const maxCap = maxDiscountAmount.trim() ? parseFloat(maxDiscountAmount) : null;
    if (minS != null && Number.isNaN(minS)) {
      alert(t(`${prefix}.invalidNumber`));
      return;
    }
    if (maxCap != null && Number.isNaN(maxCap)) {
      alert(t(`${prefix}.invalidNumber`));
      return;
    }
    const body: CouponUpsertBody = {
      code: c,
      discount,
      discountType,
      descEn,
      descAr,
      isActive,
      maxUses: maxUses.trim() ? parseInt(maxUses, 10) : null,
      maxUsesPerUser: maxUsesPerUser.trim()
        ? parseInt(maxUsesPerUser, 10)
        : null,
      validFrom: localToIso(validFrom),
      validUntil: localToIso(validUntil),
      audience,
      allowedUserId: audience === "user" ? allowedUserId.trim() : null,
      minSubtotal: minS,
      maxDiscountAmount: maxCap,
    };
    if (body.maxUses != null && Number.isNaN(body.maxUses)) {
      alert(t(`${prefix}.invalidNumber`));
      return;
    }
    if (body.maxUsesPerUser != null && Number.isNaN(body.maxUsesPerUser)) {
      alert(t(`${prefix}.invalidNumber`));
      return;
    }
    try {
      await onSave(body);
      onOpenChange(false);
    } catch (err) {
      console.error(err);
      alert(err instanceof Error ? err.message : t(`${prefix}.saveFailed`));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {initial ? t(`${prefix}.dialogEdit`) : t(`${prefix}.dialogNew`)}
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-3 pt-1">
          <div>
            <Label>{t(`${prefix}.codeLabel`)}</Label>
            <Input
              value={code}
              onChange={(e) => setCode(e.target.value)}
              disabled={!!initial}
              placeholder={t(`${prefix}.codePh`)}
              className="mt-1 font-mono uppercase"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>{t(`${prefix}.discountType`)}</Label>
              <select
                value={discountType}
                onChange={(e) =>
                  setDiscountType(e.target.value as "percent" | "fixed")
                }
                className="mt-1 w-full border rounded-sm px-2 py-2 text-sm"
              >
                <option value="percent">{t(`${prefix}.typePercent`)}</option>
                <option value="fixed">{t(`${prefix}.typeFixed`)}</option>
              </select>
            </div>
            <div>
              <Label>{t(`${prefix}.discountValue`)}</Label>
              <Input
                type="number"
                min={0}
                step={discountType === "percent" ? 1 : 0.01}
                value={discount}
                onChange={(e) => setDiscount(parseFloat(e.target.value) || 0)}
                className="mt-1"
              />
            </div>
          </div>
          <div>
            <Label>{t(`${prefix}.descEn`)}</Label>
            <Input value={descEn} onChange={(e) => setDescEn(e.target.value)} className="mt-1" />
          </div>
          <div>
            <Label>{t(`${prefix}.descAr`)}</Label>
            <Input value={descAr} onChange={(e) => setDescAr(e.target.value)} className="mt-1" />
          </div>
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
            />
            {t(`${prefix}.activeLabel`)}
          </label>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>{t(`${prefix}.maxUses`)}</Label>
              <Input
                value={maxUses}
                onChange={(e) => setMaxUses(e.target.value)}
                placeholder="∞"
                className="mt-1"
              />
            </div>
            <div>
              <Label>{t(`${prefix}.maxUsesPerUser`)}</Label>
              <Input
                value={maxUsesPerUser}
                onChange={(e) => setMaxUsesPerUser(e.target.value)}
                className="mt-1"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>{t(`${prefix}.validFrom`)}</Label>
              <Input
                type="datetime-local"
                value={validFrom}
                onChange={(e) => setValidFrom(e.target.value)}
                className="mt-1"
              />
            </div>
            <div>
              <Label>{t(`${prefix}.validUntil`)}</Label>
              <Input
                type="datetime-local"
                value={validUntil}
                onChange={(e) => setValidUntil(e.target.value)}
                className="mt-1"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>{t(`${prefix}.minSubtotal`)}</Label>
              <Input
                value={minSubtotal}
                onChange={(e) => setMinSubtotal(e.target.value)}
                className="mt-1"
              />
            </div>
            <div>
              <Label>{t(`${prefix}.maxDiscountCap`)}</Label>
              <Input
                value={maxDiscountAmount}
                onChange={(e) => setMaxDiscountAmount(e.target.value)}
                className="mt-1"
              />
            </div>
          </div>
          <div>
            <Label>{t(`${prefix}.audienceLabel`)}</Label>
            <select
              value={audience}
              onChange={(e) => setAudience(e.target.value as "all" | "user")}
              className="mt-1 w-full border rounded-sm px-2 py-2 text-sm"
            >
              <option value="all">{t(`${prefix}.audienceAll`)}</option>
              <option value="user">{t(`${prefix}.audienceUser`)}</option>
            </select>
          </div>
          {audience === "user" && (
            <div>
              <Label>{t(`${prefix}.userIdLabel`)}</Label>
              <Input
                value={allowedUserId}
                onChange={(e) => setAllowedUserId(e.target.value)}
                placeholder={t(`${prefix}.userIdHint`)}
                className="mt-1 font-mono text-xs"
              />
            </div>
          )}
          {initial != null && (
            <p className="text-xs text-muted-foreground">
              {t(`${prefix}.usesCount`)}: {initial.usesCount}
            </p>
          )}
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              {t(`${prefix}.cancel`)}
            </Button>
            <Button type="button" onClick={() => void handleSave()} disabled={saving}>
              {t(`${prefix}.save`)}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
