import { useCallback, useEffect, useId, useRef, useState } from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Upload } from "lucide-react";
import type { HeroBannerInput } from "@/types/hero-banner";

type Props = {
  form: HeroBannerInput;
  setForm: (updater: (p: HeroBannerInput) => HeroBannerInput) => void;
  file: File | null;
  onFile: (f: File | null) => void;
  existingMediaUrl: string;
  t: (k: string) => string;
};

const p = "admin.heroBanners";

export function HeroBannerMediaPicker({
  form,
  setForm,
  file,
  onFile,
  existingMediaUrl,
  t,
}: Props) {
  const inputId = useId();
  const fileRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [objectUrl, setObjectUrl] = useState<string | null>(null);

  const accept =
    form.media_type === "video" ? "video/mp4,video/webm" : "image/*";

  useEffect(() => {
    if (!file) {
      setObjectUrl(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setObjectUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const pickFiles = useCallback(
    (list: FileList | null) => {
      const f = list?.[0] ?? null;
      onFile(f);
    },
    [onFile],
  );

  const previewSrc = objectUrl || form.media_url.trim() || existingMediaUrl;
  const showVideo =
    form.media_type === "video" &&
    (file?.type.startsWith("video/") ||
      /\.(mp4|webm)(\?|$)/i.test(previewSrc));

  return (
    <div className="sm:col-span-2 space-y-3 rounded-md border border-border bg-muted/30 p-4">
      <div className="flex flex-col gap-1">
        <Label>{t(`${p}.mediaUrlLabel`)}</Label>
        <Input
          className="font-mono text-xs"
          placeholder="https://…"
          value={form.media_url}
          onChange={(e) =>
            setForm((s) => ({ ...s, media_url: e.target.value }))
          }
        />
        <p className="text-[11px] text-muted-foreground">{t(`${p}.mediaUrlHint`)}</p>
      </div>

      <div>
        <Label htmlFor={inputId}>{t(`${p}.mediaFile`)}</Label>
        <input
          id={inputId}
          ref={fileRef}
          type="file"
          accept={accept}
          className="sr-only"
          onChange={(e) => pickFiles(e.target.files)}
        />
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            pickFiles(e.dataTransfer.files);
          }}
          className={`mt-2 flex w-full flex-col items-center justify-center gap-2 rounded-md border-2 border-dashed px-4 py-8 text-center text-sm transition-colors ${
            dragOver
              ? "border-accent bg-accent/10"
              : "border-border bg-background hover:border-accent/50"
          }`}
        >
          <Upload className="h-8 w-8 text-muted-foreground" aria-hidden />
          <span className="font-medium text-foreground">{t(`${p}.dropzoneHint`)}</span>
          <span className="text-xs text-muted-foreground">{t(`${p}.chooseFile`)}</span>
        </button>
        {!file && existingMediaUrl ? (
          <p className="text-xs text-muted-foreground mt-2">{t(`${p}.mediaKeep`)}</p>
        ) : null}
      </div>

      {previewSrc ? (
        <div>
          <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-2">
            {t(`${p}.preview`)}
          </p>
          <div className="relative overflow-hidden rounded-md border border-border bg-black/5 max-h-48">
            {showVideo ? (
              <video
                src={previewSrc}
                className="max-h-48 w-full object-contain"
                muted
                playsInline
                controls
                loop={form.video_loop}
              />
            ) : (
              <img
                src={previewSrc}
                alt=""
                className="max-h-48 w-full object-contain"
              />
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
