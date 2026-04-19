import { useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import type { AdminCoupon, CouponUpsertBody } from "@/services/coupons-admin";
import {
  useAdminCoupons,
  useCreateCouponAdmin,
  useUpdateCouponAdmin,
  useDeleteCouponAdmin,
} from "@/hooks/use-coupons-admin";
import { Button } from "@/components/ui/button";
import { CouponAdminDialog } from "@/components/features/CouponAdminDialog";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Spinner } from "@/components/ui/spinner";

export function CouponsAdminTab() {
  const { t } = useLanguage();
  const p = "admin.coupons";
  const { data: coupons = [], isLoading, error } = useAdminCoupons(true);
  const createMut = useCreateCouponAdmin();
  const updateMut = useUpdateCouponAdmin();
  const deleteMut = useDeleteCouponAdmin();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<AdminCoupon | null>(null);

  const saving = createMut.isPending || updateMut.isPending;

  const openNew = () => {
    setEditing(null);
    setDialogOpen(true);
  };

  const openEdit = (c: AdminCoupon) => {
    setEditing(c);
    setDialogOpen(true);
  };

  const handleSave = async (body: CouponUpsertBody) => {
    if (editing) {
      await updateMut.mutateAsync({ code: editing.code, body });
    } else {
      await createMut.mutateAsync(body);
    }
  };

  const handleDelete = (c: AdminCoupon) => {
    const msg = t(`${p}.deleteConfirm`).replace("{code}", c.code);
    if (!confirm(msg)) return;
    void deleteMut.mutateAsync(c.code);
  };

  if (isLoading) {
    return (
      <div className="flex items-center gap-2 text-muted-foreground">
        <Spinner className="h-5 w-5" />
        {t(`${p}.loading`)}
      </div>
    );
  }

  if (error) {
    return (
      <p className="text-sm text-red-600">
        {error instanceof Error ? error.message : t(`${p}.loadError`)}
      </p>
    );
  }

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:justify-between sm:items-center mb-4">
        <p className="text-sm text-muted-foreground">
          {t(`${p}.count`).replace("{count}", String(coupons.length))}
        </p>
        <Button size="sm" onClick={openNew}>
          <Plus className="h-4 w-4 me-1" />
          {t(`${p}.add`)}
        </Button>
      </div>

      <div className="bg-white rounded-sm border border-border overflow-x-auto min-w-0">
        <table className="w-full text-sm min-w-[720px]">
          <thead>
            <tr className="border-b text-start text-[10px] uppercase text-muted-foreground">
              <th className="py-3 px-3">{t(`${p}.colCode`)}</th>
              <th className="py-3 px-2">{t(`${p}.colType`)}</th>
              <th className="py-3 px-2">{t(`${p}.colValue`)}</th>
              <th className="py-3 px-2">{t(`${p}.colAudience`)}</th>
              <th className="py-3 px-2">{t(`${p}.colUses`)}</th>
              <th className="py-3 px-2">{t(`${p}.colActive`)}</th>
              <th className="py-3 px-2 w-24" />
            </tr>
          </thead>
          <tbody>
            {coupons.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-10 text-center text-muted-foreground">
                  {t(`${p}.empty`)}
                </td>
              </tr>
            ) : (
              coupons.map((c) => (
                <tr key={c.code} className="border-b border-border/60 last:border-0">
                  <td className="py-3 px-3 font-mono font-semibold">{c.code}</td>
                  <td className="py-3 px-2">
                    {c.discountType === "percent"
                      ? t(`${p}.typePercent`)
                      : t(`${p}.typeFixed`)}
                  </td>
                  <td className="py-3 px-2">
                    {c.discountType === "percent" ? `${c.discount}%` : c.discount}
                  </td>
                  <td className="py-3 px-2 text-xs">
                    {c.audience === "all"
                      ? t(`${p}.audienceAll`)
                      : t(`${p}.audienceUser`)}
                  </td>
                  <td className="py-3 px-2 text-xs">
                    {c.usesCount}
                    {c.maxUses != null ? ` / ${c.maxUses}` : ""}
                  </td>
                  <td className="py-3 px-2">{c.isActive ? t(`${p}.yes`) : t(`${p}.no`)}</td>
                  <td className="py-3 px-2">
                    <div className="flex gap-1 justify-end">
                      <button
                        type="button"
                        onClick={() => openEdit(c)}
                        className="p-1.5 text-muted-foreground hover:text-primary"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(c)}
                        className="p-1.5 text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <CouponAdminDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        initial={editing}
        saving={saving}
        onSave={handleSave}
        t={t}
      />
    </div>
  );
}
