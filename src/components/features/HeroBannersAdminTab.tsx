import { useState } from "react";
import { Pencil, Plus, Trash2, ChevronUp, ChevronDown, ImageIcon } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAdminHeroBanners, useHeroBannerMutations } from "@/hooks/use-hero-banners";
import type { HeroBanner } from "@/types/hero-banner";
import type { HeroBannerInput } from "@/types/hero-banner";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { HeroBannerFormDialog } from "./HeroBannerFormDialog";

const p = "admin.heroBanners";

export function HeroBannersAdminTab() {
  const { t } = useLanguage();
  const { data: rows = [], isLoading, error } = useAdminHeroBanners(true);
  const { createMut, updateMut, deleteMut, swapMut } = useHeroBannerMutations();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<HeroBanner | null>(null);

  const saving = createMut.isPending || updateMut.isPending;

  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= rows.length) return;
    const a = rows[i];
    const b = rows[j];
    void swapMut.mutateAsync({
      aId: a.id,
      aOrder: a.sortOrder,
      bId: b.id,
      bOrder: b.sortOrder,
    });
  };

  const handleSave = async (body: HeroBannerInput, id?: string) => {
    if (id) await updateMut.mutateAsync({ id, body });
    else await createMut.mutateAsync(body);
    setOpen(false);
    setEditing(null);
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

  const nextSort = rows.length ? Math.max(...rows.map((r) => r.sortOrder)) + 1 : 0;

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:justify-between sm:items-center mb-4">
        <p className="text-sm text-muted-foreground">
          {t(`${p}.count`).replace("{count}", String(rows.length))}
        </p>
        <Button
          size="sm"
          onClick={() => {
            setEditing(null);
            setOpen(true);
          }}
        >
          <Plus className="h-4 w-4 me-1" />
          {t(`${p}.add`)}
        </Button>
      </div>

      <div className="bg-white rounded-sm border border-border overflow-x-auto min-w-0">
        <table className="w-full text-sm min-w-[720px]">
          <thead>
            <tr className="border-b border-border text-start text-[10px] uppercase tracking-wider text-muted-foreground">
              <th className="py-3 px-2 w-24">{t(`${p}.colOrder`)}</th>
              <th className="py-3 px-2 w-28">{t(`${p}.colMedia`)}</th>
              <th className="py-3 px-2">{t(`${p}.colTitle`)}</th>
              <th className="py-3 px-2">{t(`${p}.colActive`)}</th>
              <th className="py-3 px-2 w-36" />
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={r.id} className="border-b border-border/60">
                <td className="py-2 px-2">
                  <div className="flex flex-col gap-0.5">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7"
                      disabled={i === 0 || swapMut.isPending}
                      title={t(`${p}.moveUp`)}
                      onClick={() => move(i, -1)}
                    >
                      <ChevronUp className="h-4 w-4" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7"
                      disabled={i === rows.length - 1 || swapMut.isPending}
                      title={t(`${p}.moveDown`)}
                      onClick={() => move(i, 1)}
                    >
                      <ChevronDown className="h-4 w-4" />
                    </Button>
                  </div>
                </td>
                <td className="py-2 px-2">
                  {r.mediaType === "video" ? (
                    <span className="text-[10px] uppercase text-muted-foreground">Video</span>
                  ) : (
                    <img
                      src={r.mediaUrl}
                      alt=""
                      className="w-16 h-10 object-cover rounded-sm bg-muted"
                    />
                  )}
                </td>
                <td className="py-2 px-2 max-w-[200px] truncate">{r.titleEn}</td>
                <td className="py-2 px-2">{r.isActive ? "✓" : "—"}</td>
                <td className="py-2 px-2">
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => {
                        setEditing(r);
                        setOpen(true);
                      }}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-destructive"
                      onClick={() => {
                        if (confirm(t(`${p}.deleteConfirm`)))
                          void deleteMut.mutateAsync(r.id);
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
        {rows.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-12 flex items-center justify-center gap-2 px-4">
            <ImageIcon className="h-5 w-5 opacity-50 shrink-0" />
            {t(`${p}.empty`)}
          </p>
        ) : null}
      </div>

      <HeroBannerFormDialog
        open={open}
        onOpenChange={(o) => {
          setOpen(o);
          if (!o) setEditing(null);
        }}
        editing={editing}
        nextSortOrder={nextSort}
        onSave={handleSave}
        isSaving={saving}
      />
    </div>
  );
}
