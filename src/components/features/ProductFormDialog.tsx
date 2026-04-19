import { useState, useEffect } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import type { Product } from "@/lib/products";
import type { Category } from "@/services/categories";
import { productToUpsertBody, type ProductUpsertBody } from "@/services/products";
import { uploadProductImageFiles } from "@/services/product-images";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { ProductAdminFormFields } from "./ProductAdminFormFields";
import { ProductImagePicker, type ImageUploadProgress } from "./ProductImagePicker";

const emptyBody = (categoryId: number): ProductUpsertBody => ({
  name_en: "",
  name_ar: "",
  desc_en: "",
  desc_ar: "",
  price: 0,
  image_url: "",
  images: [],
  discount_percent: null,
  category_id: categoryId,
  origin: "",
  weight: "",
  roast: "",
  is_active: true,
  sort_order: 0,
});

interface ProductFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editing: Product | null;
  categories: Category[];
  onSubmit: (body: ProductUpsertBody) => Promise<void>;
  isSaving: boolean;
}

export function ProductFormDialog({
  open,
  onOpenChange,
  editing,
  categories,
  onSubmit,
  isSaving,
}: ProductFormDialogProps) {
  const { t } = useLanguage();
  const [form, setForm] = useState<ProductUpsertBody>(emptyBody(0));
  const [retainedUrls, setRetainedUrls] = useState<string[]>([]);
  const [newFiles, setNewFiles] = useState<File[]>([]);
  const [uploadProgress, setUploadProgress] = useState<ImageUploadProgress>(null);

  useEffect(() => {
    if (!open || !editing) return;
    setForm(productToUpsertBody(editing));
    setRetainedUrls([...editing.images]);
    setNewFiles([]);
  }, [open, editing?.id]);

  useEffect(() => {
    if (!open || editing) return;
    setForm(emptyBody(categories[0]?.id ?? 0));
    setRetainedUrls([]);
    setNewFiles([]);
  }, [open, editing, categories[0]?.id]);

  const handleSave = async () => {
    if (!form.category_id) {
      alert(t("admin.products.formSelectCategory"));
      return;
    }
    const folderKey = editing ? String(editing.id) : crypto.randomUUID();
    const imageFiles = newFiles.filter((f) => f.type.startsWith("image/"));
    setUploadProgress(null);

    let uploaded: string[] = [];
    if (imageFiles.length > 0) {
      setUploadProgress({ completed: 0, total: imageFiles.length });
      try {
        uploaded = await uploadProductImageFiles(imageFiles, folderKey, {
          onProgress: ({ completed, total }) => {
            setUploadProgress({ completed, total });
          },
        });
      } catch {
        alert(t("admin.products.uploadFailed"));
        setUploadProgress(null);
        return;
      }
      setUploadProgress(null);
    }

    const merged = [...retainedUrls, ...uploaded].filter(Boolean);
    if (merged.length === 0) {
      alert(t("admin.products.formNeedImage"));
      return;
    }
    await onSubmit({
      ...form,
      image_url: merged[0],
      images: merged,
    });
  };

  const addFiles = (list: FileList | null) => {
    if (!list?.length) return;
    const next = Array.from(list).filter((f) => f.type.startsWith("image/"));
    if (!next.length) return;
    setNewFiles((prev: File[]) => [...prev, ...next]);
  };

  const busy = isSaving || uploadProgress !== null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-serif">
            {editing ? t("admin.products.formTitleEdit") : t("admin.products.formTitleNew")}
          </DialogTitle>
        </DialogHeader>
        <fieldset disabled={busy} className="space-y-4 min-w-0 border-0 p-0 m-0">
          <ProductAdminFormFields form={form} setForm={setForm} categories={categories} />
        </fieldset>
        <ProductImagePicker
          retainedUrls={retainedUrls}
          onRemoveUrl={(url) =>
            setRetainedUrls((prev) => prev.filter((u) => u !== url))
          }
          newFiles={newFiles}
          onFilesSelected={addFiles}
          onRemoveNewFile={(i) =>
            setNewFiles((prev) => prev.filter((_, j) => j !== i))
          }
          uploadProgress={uploadProgress}
          disabled={busy}
        />
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="outline" disabled={busy} onClick={() => onOpenChange(false)}>
            {t("admin.products.formCancel")}
          </Button>
          <Button onClick={() => void handleSave()} disabled={busy}>
            {(isSaving || uploadProgress) && (
              <Loader2 className="me-2 h-4 w-4 animate-spin" />
            )}
            {uploadProgress
              ? t("admin.products.uploadProgress")
                  .replace("{current}", String(uploadProgress.completed))
                  .replace("{total}", String(uploadProgress.total))
              : isSaving
                ? t("admin.products.uploadSaving")
                : t("admin.products.formSave")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
