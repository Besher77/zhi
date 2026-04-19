import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import type { HeroBanner } from "@/types/hero-banner";
import type { HeroBannerInput } from "@/types/hero-banner";
import { uploadHeroMediaFile } from "@/services/hero-media";
import { HeroBannerFormFields } from "./HeroBannerFormFields";

const p = "admin.heroBanners";

function emptyForm(sort: number): HeroBannerInput {
  return {
    sort_order: sort,
    is_active: true,
    media_type: "image",
    media_url: "",
    title_en: "",
    title_ar: "",
    description_en: "",
    description_ar: "",
    link_url: "#best-selling",
    cta_label_en: "",
    cta_label_ar: "",
    video_loop: true,
  };
}

function bannerToInput(b: HeroBanner): HeroBannerInput {
  return {
    sort_order: b.sortOrder,
    is_active: b.isActive,
    media_type: b.mediaType,
    media_url: b.mediaUrl,
    title_en: b.titleEn,
    title_ar: b.titleAr,
    description_en: b.descriptionEn,
    description_ar: b.descriptionAr,
    link_url: b.linkUrl,
    cta_label_en: b.ctaLabelEn,
    cta_label_ar: b.ctaLabelAr,
    video_loop: b.videoLoop,
  };
}

type Props = {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  editing: HeroBanner | null;
  nextSortOrder: number;
  onSave: (body: HeroBannerInput, id?: string) => Promise<void>;
  isSaving: boolean;
};

export function HeroBannerFormDialog({
  open,
  onOpenChange,
  editing,
  nextSortOrder,
  onSave,
  isSaving,
}: Props) {
  const { t } = useLanguage();
  const [form, setForm] = useState<HeroBannerInput>(emptyForm(nextSortOrder));
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (!open) return;
    setFile(null);
    if (editing) setForm(bannerToInput(editing));
    else setForm(emptyForm(nextSortOrder));
  }, [open, editing?.id, nextSortOrder, editing]);

  const patchForm = (fn: (p: HeroBannerInput) => HeroBannerInput) =>
    setForm(fn);

  const handleSave = async () => {
    if (!form.title_en.trim() || !form.title_ar.trim()) return;
    let mediaUrl = form.media_url.trim();
    if (file) {
      setUploading(true);
      try {
        const folder = editing?.id ?? crypto.randomUUID();
        mediaUrl = await uploadHeroMediaFile(file, folder);
      } catch {
        alert(t(`${p}.uploadFailed`));
        setUploading(false);
        return;
      }
      setUploading(false);
    }
    if (!mediaUrl) {
      alert(t(`${p}.needMedia`));
      return;
    }
    await onSave({ ...form, media_url: mediaUrl }, editing?.id);
  };

  const busy = isSaving || uploading;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {editing ? t(`${p}.formTitleEdit`) : t(`${p}.formTitleAdd`)}
          </DialogTitle>
        </DialogHeader>
        <HeroBannerFormFields
          form={form}
          setForm={patchForm}
          file={file}
          onFile={setFile}
          existingMediaUrl={editing?.mediaUrl ?? ""}
          t={t}
        />
        <div className="flex justify-end gap-2 pt-4">
          <Button variant="outline" type="button" onClick={() => onOpenChange(false)}>
            {t("admin.common.cancel")}
          </Button>
          <Button type="button" disabled={busy} onClick={() => void handleSave()}>
            {busy && <Loader2 className="h-4 w-4 animate-spin me-2" />}
            {t(`${p}.save`)}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
