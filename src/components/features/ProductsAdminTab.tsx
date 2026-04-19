import { useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import type { Product } from "@/lib/products";
import {
  useAdminProducts,
  useCreateProduct,
  useUpdateProduct,
  useDeleteProduct,
} from "@/hooks/use-products";
import { useAdminCategories } from "@/hooks/use-categories";
import { ProductFormDialog } from "./ProductFormDialog";
import { Button } from "@/components/ui/button";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Spinner } from "@/components/ui/spinner";

export function ProductsAdminTab() {
  const { t } = useLanguage();
  const { data: categories = [] } = useAdminCategories(true);
  const { data: products = [], isLoading, error } = useAdminProducts(true);
  const createMut = useCreateProduct();
  const updateMut = useUpdateProduct();
  const deleteMut = useDeleteProduct();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);

  const saving = createMut.isPending || updateMut.isPending;

  if (isLoading) {
    return (
      <div className="flex items-center gap-2 text-muted-foreground">
        <Spinner className="h-5 w-5" />
        {t("admin.products.loading")}
      </div>
    );
  }

  if (error) {
    return (
      <p className="text-sm text-red-600">
        {error instanceof Error ? error.message : t("admin.products.loadError")}
      </p>
    );
  }

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:justify-between sm:items-center mb-4">
        <p className="text-sm text-muted-foreground">
          {t("admin.products.count").replace("{count}", String(products.length))}
        </p>
        <Button
          size="sm"
          disabled={!categories.length}
          title={!categories.length ? t("admin.products.addDisabledHint") : undefined}
          onClick={() => {
            setEditing(null);
            setDialogOpen(true);
          }}
        >
          <Plus className="h-4 w-4 me-1" />
          {t("admin.products.add")}
        </Button>
      </div>

      <div className="bg-white rounded-sm border border-border overflow-x-auto min-w-0">
        <table className="w-full text-sm min-w-[640px]">
          <thead>
            <tr className="border-b border-border text-start text-[10px] uppercase tracking-wider text-muted-foreground">
              <th className="py-3 px-3 w-12">{t("admin.products.colImg")}</th>
              <th className="py-3 px-2">{t("admin.products.colId")}</th>
              <th className="py-3 px-2">{t("admin.products.colName")}</th>
              <th className="py-3 px-2">{t("admin.products.colCat")}</th>
              <th className="py-3 px-2">{t("admin.products.colPrice")}</th>
              <th className="py-3 px-2">{t("admin.products.colActive")}</th>
              <th className="py-3 px-2 w-24" />
            </tr>
          </thead>
          <tbody>
            {products.map(p => (
              <tr key={p.id} className="border-b border-border/60">
                <td className="py-2 px-3">
                  <img
                    src={p.image || "/favicon.svg"}
                    alt=""
                    className="w-10 h-10 object-cover rounded-sm bg-muted"
                  />
                </td>
                <td className="py-2 px-2 font-mono text-xs">{p.id}</td>
                <td className="py-2 px-2 max-w-[140px] truncate">{p.nameEn}</td>
                <td className="py-2 px-2 text-xs">{p.category.slug}</td>
                <td className="py-2 px-2">{p.price}</td>
                <td className="py-2 px-2">{p.isActive ? t("admin.products.yes") : t("admin.products.no")}</td>
                <td className="py-2 px-2">
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => {
                        setEditing(p);
                        setDialogOpen(true);
                      }}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-destructive"
                      onClick={() => {
                        if (
                          confirm(
                            t("admin.products.deleteConfirm").replace(
                              "{id}",
                              String(p.id),
                            ),
                          )
                        )
                          void deleteMut.mutateAsync(p.id);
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

      <ProductFormDialog
        open={dialogOpen}
        onOpenChange={open => {
          setDialogOpen(open);
          if (!open) setEditing(null);
        }}
        editing={editing}
        categories={categories}
        isSaving={saving}
        onSubmit={async body => {
          if (editing) {
            await updateMut.mutateAsync({ id: editing.id, body });
          } else {
            await createMut.mutateAsync(body);
          }
          setDialogOpen(false);
          setEditing(null);
        }}
      />
    </div>
  );
}
