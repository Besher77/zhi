import { useLanguage } from "@/contexts/LanguageContext";
import { useObjectUrls } from "@/hooks/use-object-urls";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { ProductImageDropZone } from "./ProductImageDropZone";
import { ProductImagePendingGrid, ProductImageRetainedGrid } from "./ProductImageGrids";

export type ImageUploadProgress = {
  completed: number;
  total: number;
} | null;

interface ProductImagePickerProps {
  retainedUrls: string[];
  onRemoveUrl: (url: string) => void;
  newFiles: File[];
  onFilesSelected: (files: FileList | null) => void;
  onRemoveNewFile: (index: number) => void;
  uploadProgress?: ImageUploadProgress;
  disabled?: boolean;
}

export function ProductImagePicker({
  retainedUrls,
  onRemoveUrl,
  newFiles,
  onFilesSelected,
  onRemoveNewFile,
  uploadProgress,
  disabled = false,
}: ProductImagePickerProps) {
  const { t } = useLanguage();
  const previewUrls = useObjectUrls(newFiles);

  const pct =
    uploadProgress && uploadProgress.total > 0
      ? Math.round((uploadProgress.completed / uploadProgress.total) * 100)
      : 0;

  return (
    <div className="sm:col-span-2 space-y-4">
      <div>
        <Label>{t("admin.products.formImagesTitle")}</Label>
        <p className="text-[11px] text-muted-foreground mt-1 mb-2">
          {t("admin.products.formImagesHint")}
        </p>
        <ProductImageDropZone
          disabled={disabled}
          onFilesSelected={onFilesSelected}
          labelDrop={t("admin.products.formImagesDrop")}
          labelFormats={t("admin.products.formImagesFormats")}
          labelChoose={t("admin.products.formImagesChoose")}
        />
      </div>

      {uploadProgress && uploadProgress.total > 0 ? (
        <div className="space-y-2 rounded-sm border border-border bg-muted/20 px-3 py-2.5">
          <p className="text-xs font-medium text-foreground">
            {t("admin.products.uploadProgress")
              .replace("{current}", String(uploadProgress.completed))
              .replace("{total}", String(uploadProgress.total))}
          </p>
          <Progress value={pct} className="h-1.5" />
        </div>
      ) : null}

      <ProductImageRetainedGrid
        urls={retainedUrls}
        coverLabel={t("admin.products.formCoverBadge")}
        disabled={disabled}
        onRemove={onRemoveUrl}
        sectionTitle={t("admin.products.formCurrentImages")}
      />

      <ProductImagePendingGrid
        files={newFiles}
        previewUrls={previewUrls}
        retainedCount={retainedUrls.length}
        coverLabel={t("admin.products.formCoverBadge")}
        disabled={disabled}
        sectionTitle={t("admin.products.formPendingUpload")}
        onRemove={onRemoveNewFile}
      />
    </div>
  );
}
