import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { HeroBannerInput } from "@/types/hero-banner";
import { HeroBannerMediaPicker } from "./HeroBannerMediaPicker";

type Props = {
  form: HeroBannerInput;
  setForm: (updater: (p: HeroBannerInput) => HeroBannerInput) => void;
  file: File | null;
  onFile: (f: File | null) => void;
  existingMediaUrl: string;
  t: (k: string) => string;
};

const p = "admin.heroBanners";

export function HeroBannerFormFields({
  form,
  setForm,
  file,
  onFile,
  existingMediaUrl,
  t,
}: Props) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 max-h-[70vh] overflow-y-auto pe-1">
      <div className="sm:col-span-2">
        <Label>{t(`${p}.mediaType`)}</Label>
        <select
          className="mt-1 w-full border border-border rounded-sm px-3 py-2 text-sm bg-background"
          value={form.media_type}
          onChange={(e) => {
            onFile(null);
            setForm((s) => ({
              ...s,
              media_type: e.target.value as HeroBannerInput["media_type"],
            }));
          }}
        >
          <option value="image">{t(`${p}.mediaTypeImage`)}</option>
          <option value="video">{t(`${p}.mediaTypeVideo`)}</option>
        </select>
      </div>
      {form.media_type === "video" && (
        <label className="sm:col-span-2 flex items-center gap-2 text-sm cursor-pointer">
          <input
            type="checkbox"
            checked={form.video_loop}
            onChange={(e) =>
              setForm((s) => ({ ...s, video_loop: e.target.checked }))
            }
            className="rounded border-border"
          />
          {t(`${p}.videoLoop`)}
          <span className="text-xs text-muted-foreground font-normal">
            ({t(`${p}.videoLoopHint`)})
          </span>
        </label>
      )}
      <HeroBannerMediaPicker
        form={form}
        setForm={setForm}
        file={file}
        onFile={onFile}
        existingMediaUrl={existingMediaUrl}
        t={t}
      />
      <div>
        <Label>{t(`${p}.titleEn`)}</Label>
        <Input
          className="mt-1"
          value={form.title_en}
          onChange={(e) =>
            setForm((s) => ({ ...s, title_en: e.target.value }))
          }
        />
      </div>
      <div>
        <Label>{t(`${p}.titleAr`)}</Label>
        <Input
          className="mt-1"
          value={form.title_ar}
          onChange={(e) =>
            setForm((s) => ({ ...s, title_ar: e.target.value }))
          }
        />
      </div>
      <div>
        <Label>{t(`${p}.descEn`)}</Label>
        <Textarea
          className="mt-1 min-h-[72px]"
          value={form.description_en}
          onChange={(e) =>
            setForm((s) => ({ ...s, description_en: e.target.value }))
          }
        />
      </div>
      <div>
        <Label>{t(`${p}.descAr`)}</Label>
        <Textarea
          className="mt-1 min-h-[72px]"
          value={form.description_ar}
          onChange={(e) =>
            setForm((s) => ({ ...s, description_ar: e.target.value }))
          }
        />
      </div>
      <div className="sm:col-span-2">
        <Label>{t(`${p}.linkUrl`)}</Label>
        <Input
          className="mt-1 font-mono text-xs"
          value={form.link_url}
          onChange={(e) =>
            setForm((s) => ({ ...s, link_url: e.target.value }))
          }
          placeholder="#best-selling"
        />
        <p className="text-[11px] text-muted-foreground mt-1">{t(`${p}.linkHint`)}</p>
      </div>
      <div>
        <Label>{t(`${p}.ctaEn`)}</Label>
        <Input
          className="mt-1"
          value={form.cta_label_en}
          onChange={(e) =>
            setForm((s) => ({ ...s, cta_label_en: e.target.value }))
          }
          placeholder={t(`${p}.ctaHint`)}
        />
      </div>
      <div>
        <Label>{t(`${p}.ctaAr`)}</Label>
        <Input
          className="mt-1"
          value={form.cta_label_ar}
          onChange={(e) =>
            setForm((s) => ({ ...s, cta_label_ar: e.target.value }))
          }
          placeholder={t(`${p}.ctaHint`)}
        />
      </div>
      <label className="sm:col-span-2 flex items-center gap-2 text-sm cursor-pointer">
        <input
          type="checkbox"
          checked={form.is_active}
          onChange={(e) =>
            setForm((s) => ({ ...s, is_active: e.target.checked }))
          }
          className="rounded border-border"
        />
        {t(`${p}.active`)}
      </label>
    </div>
  );
}
