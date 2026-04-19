import { useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAuth } from "@/contexts/AuthContext";
import {
  useAdminDeliveryOptions,
  useDeliveryOptionMutations,
} from "@/hooks/use-delivery-options";
import type { DeliveryOption, DeliveryOptionInput } from "@/types/delivery-option";
import { Button } from "@/components/ui/button";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Spinner } from "@/components/ui/spinner";

const emptyForm = (sort: number): DeliveryOptionInput => ({
  label_en: "",
  label_ar: "",
  fee_sar: 0,
  sort_order: sort,
  is_active: true,
});

function optionToForm(o: DeliveryOption): DeliveryOptionInput {
  return {
    label_en: o.labelEn,
    label_ar: o.labelAr,
    fee_sar: o.feeSar,
    sort_order: o.sortOrder,
    is_active: o.isActive,
  };
}

export function DeliveryOptionsAdminTab() {
  const { t } = useLanguage();
  const p = "admin.deliveryOptions";
  const { isAdmin, authReady } = useAuth();
  const enabled = authReady && isAdmin;
  const { data: rows = [], isLoading, error } = useAdminDeliveryOptions(enabled);
  const { createMut, updateMut, deleteMut } = useDeliveryOptionMutations();
  const [editing, setEditing] = useState<DeliveryOption | "new" | null>(null);
  const [form, setForm] = useState<DeliveryOptionInput>(emptyForm(0));

  const saving = createMut.isPending || updateMut.isPending;

  const openNew = () => {
    const nextSort = rows.length ? Math.max(...rows.map((r) => r.sortOrder)) + 1 : 0;
    setForm(emptyForm(nextSort));
    setEditing("new");
  };

  const openEdit = (o: DeliveryOption) => {
    setForm(optionToForm(o));
    setEditing(o);
  };

  const closeForm = () => {
    setEditing(null);
  };

  const handleSave = async () => {
    if (!form.label_en.trim() || !form.label_ar.trim()) {
      alert(t(`${p}.needLabels`));
      return;
    }
    if (form.fee_sar < 0 || Number.isNaN(form.fee_sar)) {
      alert(t(`${p}.needFee`));
      return;
    }
    if (editing === "new") {
      await createMut.mutateAsync(form);
    } else if (editing && editing !== "new") {
      await updateMut.mutateAsync({ id: editing.id, body: form });
    }
    closeForm();
  };

  const handleDelete = (o: DeliveryOption) => {
    if (!confirm(t(`${p}.deleteConfirm`))) return;
    void deleteMut.mutateAsync(o.id);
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
      <p className="text-sm text-muted-foreground mb-4 max-w-xl">{t(`${p}.intro`)}</p>

      <div className="flex flex-col gap-3 sm:flex-row sm:justify-between sm:items-center mb-4">
        <p className="text-sm text-muted-foreground">
          {t(`${p}.count`).replace("{count}", String(rows.length))}
        </p>
        <Button size="sm" onClick={openNew} disabled={editing !== null}>
          <Plus className="h-4 w-4 me-1" />
          {t(`${p}.add`)}
        </Button>
      </div>

      {editing !== null && (
        <div className="mb-6 p-4 border border-border rounded-sm bg-muted/30 space-y-3 max-w-xl">
          <p className="font-medium text-sm">{editing === "new" ? t(`${p}.formAdd`) : t(`${p}.formEdit`)}</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-[10px] uppercase text-muted-foreground block mb-1">{t(`${p}.labelEn`)}</label>
              <input
                value={form.label_en}
                onChange={(e) => setForm((f) => ({ ...f, label_en: e.target.value }))}
                className="w-full border border-border rounded-sm px-3 py-2 text-sm"
                placeholder={t(`${p}.labelEnPh`)}
              />
            </div>
            <div>
              <label className="text-[10px] uppercase text-muted-foreground block mb-1">{t(`${p}.labelAr`)}</label>
              <input
                value={form.label_ar}
                onChange={(e) => setForm((f) => ({ ...f, label_ar: e.target.value }))}
                className="w-full border border-border rounded-sm px-3 py-2 text-sm"
                dir="rtl"
                placeholder={t(`${p}.labelArPh`)}
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-[10px] uppercase text-muted-foreground block mb-1">{t(`${p}.fee`)}</label>
              <input
                type="number"
                min={0}
                step={0.01}
                value={form.fee_sar}
                onChange={(e) => setForm((f) => ({ ...f, fee_sar: parseFloat(e.target.value) || 0 }))}
                className="w-full border border-border rounded-sm px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-[10px] uppercase text-muted-foreground block mb-1">{t(`${p}.sort`)}</label>
              <input
                type="number"
                value={form.sort_order}
                onChange={(e) => setForm((f) => ({ ...f, sort_order: parseInt(e.target.value, 10) || 0 }))}
                className="w-full border border-border rounded-sm px-3 py-2 text-sm"
              />
            </div>
            <div className="flex items-end pb-1">
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.is_active}
                  onChange={(e) => setForm((f) => ({ ...f, is_active: e.target.checked }))}
                />
                {t(`${p}.active`)}
              </label>
            </div>
          </div>
          <div className="flex gap-2 justify-end">
            <Button type="button" variant="outline" size="sm" onClick={closeForm}>
              {t("admin.products.formCancel")}
            </Button>
            <Button type="button" size="sm" onClick={() => void handleSave()} disabled={saving}>
              {t(`${p}.save`)}
            </Button>
          </div>
        </div>
      )}

      <div className="bg-white rounded-sm border border-border overflow-x-auto min-w-0">
        <table className="w-full text-sm min-w-[640px]">
          <thead>
            <tr className="border-b text-start text-[10px] uppercase text-muted-foreground">
              <th className="py-3 px-3">{t(`${p}.colSort`)}</th>
              <th className="py-3 px-2">{t(`${p}.colLabelEn`)}</th>
              <th className="py-3 px-2">{t(`${p}.colLabelAr`)}</th>
              <th className="py-3 px-2">{t(`${p}.colFee`)}</th>
              <th className="py-3 px-2">{t(`${p}.colActive`)}</th>
              <th className="py-3 px-2 w-28" />
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-10 text-center text-muted-foreground">
                  {t(`${p}.empty`)}
                </td>
              </tr>
            ) : (
              rows.map((o) => (
                <tr key={o.id} className="border-b border-border/60">
                  <td className="py-2.5 px-3 font-mono text-xs">{o.sortOrder}</td>
                  <td className="py-2.5 px-2">{o.labelEn}</td>
                  <td className="py-2.5 px-2" dir="rtl">
                    {o.labelAr}
                  </td>
                  <td className="py-2.5 px-2">
                    {t("admin.common.sar")} {o.feeSar.toFixed(2)}
                  </td>
                  <td className="py-2.5 px-2">{o.isActive ? "✓" : "—"}</td>
                  <td className="py-2.5 px-2">
                    <div className="flex gap-1">
                      <button
                        type="button"
                        className="p-1.5 text-muted-foreground hover:text-primary"
                        onClick={() => openEdit(o)}
                        aria-label={t(`${p}.edit`)}
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        type="button"
                        className="p-1.5 text-muted-foreground hover:text-destructive"
                        onClick={() => handleDelete(o)}
                        aria-label={t(`${p}.delete`)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
