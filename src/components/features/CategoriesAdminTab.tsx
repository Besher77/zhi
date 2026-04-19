import { useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import type { Category } from "@/services/categories";
import {
  useAdminCategories,
  useCreateCategory,
  useUpdateCategory,
  useDeleteCategory,
} from "@/hooks/use-categories";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Spinner } from "@/components/ui/spinner";

export function CategoriesAdminTab() {
  const { t } = useLanguage();
  const { data: categories = [], isLoading, error } = useAdminCategories(true);
  const createMut = useCreateCategory();
  const updateMut = useUpdateCategory();
  const deleteMut = useDeleteCategory();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [slug, setSlug] = useState("");
  const [nameEn, setNameEn] = useState("");
  const [nameAr, setNameAr] = useState("");
  const [sortOrder, setSortOrder] = useState(0);
  const [isActive, setIsActive] = useState(true);

  const saving = createMut.isPending || updateMut.isPending;

  const openNew = () => {
    setEditing(null);
    setSlug("");
    setNameEn("");
    setNameAr("");
    setSortOrder(categories.length);
    setIsActive(true);
    setDialogOpen(true);
  };

  const openEdit = (c: Category) => {
    setEditing(c);
    setSlug(c.slug);
    setNameEn(c.nameEn);
    setNameAr(c.nameAr);
    setSortOrder(c.sortOrder);
    setIsActive(c.isActive);
    setDialogOpen(true);
  };

  const save = async () => {
    if (!slug.trim() || !nameEn.trim() || !nameAr.trim()) {
      alert(t("admin.categories.requiredFields"));
      return;
    }
    if (editing) {
      await updateMut.mutateAsync({
        id: editing.id,
        patch: { slug, name_en: nameEn, name_ar: nameAr, sort_order: sortOrder, is_active: isActive },
      });
    } else {
      await createMut.mutateAsync({
        slug,
        name_en: nameEn,
        name_ar: nameAr,
        sort_order: sortOrder,
        is_active: isActive,
      });
    }
    setDialogOpen(false);
  };

  if (isLoading) {
    return (
      <div className="flex items-center gap-2 text-muted-foreground">
        <Spinner className="h-5 w-5" />
        {t("admin.categories.loading")}
      </div>
    );
  }

  if (error) {
    return (
      <p className="text-sm text-red-600">
        {error instanceof Error ? error.message : t("admin.categories.loadError")}
      </p>
    );
  }

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:justify-between sm:items-center mb-4">
        <p className="text-sm text-muted-foreground">
          {t("admin.categories.count").replace("{count}", String(categories.length))}
        </p>
        <Button size="sm" onClick={openNew}>
          <Plus className="h-4 w-4 me-1" />
          {t("admin.categories.add")}
        </Button>
      </div>

      <div className="bg-white rounded-sm border border-border overflow-x-auto min-w-0">
        <table className="w-full text-sm min-w-[520px]">
          <thead>
            <tr className="border-b text-start text-[10px] uppercase text-muted-foreground">
              <th className="py-3 px-3">{t("admin.categories.colSlug")}</th>
              <th className="py-3 px-2">{t("admin.categories.colEn")}</th>
              <th className="py-3 px-2">{t("admin.categories.colAr")}</th>
              <th className="py-3 px-2">{t("admin.categories.colSort")}</th>
              <th className="py-3 px-2">{t("admin.categories.colActive")}</th>
              <th className="py-3 px-2 w-24" />
            </tr>
          </thead>
          <tbody>
            {categories.map(c => (
              <tr key={c.id} className="border-b border-border/60">
                <td className="py-2 px-3 font-mono text-xs">{c.slug}</td>
                <td className="py-2 px-2">{c.nameEn}</td>
                <td className="py-2 px-2">{c.nameAr}</td>
                <td className="py-2 px-2">{c.sortOrder}</td>
                <td className="py-2 px-2">{c.isActive ? t("admin.products.yes") : t("admin.products.no")}</td>
                <td className="py-2 px-2">
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(c)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-destructive"
                      onClick={() => {
                        if (
                          confirm(
                            t("admin.categories.deleteConfirm").replace(
                              "{slug}",
                              c.slug,
                            ),
                          )
                        )
                          void deleteMut.mutateAsync(c.id).catch(e => alert(String(e)));
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-serif">
              {editing ? t("admin.categories.dialogEdit") : t("admin.categories.dialogNew")}
            </DialogTitle>
          </DialogHeader>
          <div className="grid gap-3">
            <div>
              <Label>{t("admin.categories.slugLabel")}</Label>
              <Input value={slug} onChange={e => setSlug(e.target.value)} placeholder={t("admin.categories.slugPh")} />
            </div>
            <div>
              <Label>{t("admin.categories.nameEn")}</Label>
              <Input value={nameEn} onChange={e => setNameEn(e.target.value)} />
            </div>
            <div>
              <Label>{t("admin.categories.nameAr")}</Label>
              <Input value={nameAr} onChange={e => setNameAr(e.target.value)} />
            </div>
            <div>
              <Label>{t("admin.categories.sortLabel")}</Label>
              <Input type="number" value={sortOrder} onChange={e => setSortOrder(parseInt(e.target.value, 10) || 0)} />
            </div>
            <div className="flex items-center gap-2">
              <input id="c-active" type="checkbox" checked={isActive} onChange={e => setIsActive(e.target.checked)} />
              <Label htmlFor="c-active" className="font-normal cursor-pointer">{t("admin.categories.activeLabel")}</Label>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setDialogOpen(false)}>{t("admin.categories.cancel")}</Button>
            <Button onClick={() => void save()} disabled={saving}>{t("admin.categories.save")}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
