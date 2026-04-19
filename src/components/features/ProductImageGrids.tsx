import { Button } from "@/components/ui/button";
import { formatFileSize } from "@/lib/utils";
import { X, ImageIcon } from "lucide-react";

interface RetainedGridProps {
  urls: string[];
  coverLabel: string;
  disabled?: boolean;
  onRemove: (url: string) => void;
  sectionTitle: string;
}

export function ProductImageRetainedGrid({
  urls,
  coverLabel,
  disabled,
  onRemove,
  sectionTitle,
}: RetainedGridProps) {
  if (!urls.length) return null;
  return (
    <div>
      <p className="text-xs font-medium mb-2">{sectionTitle}</p>
      <div className="flex flex-wrap gap-2">
        {urls.map((url, i) => (
          <div key={url} className="relative group w-[4.5rem] h-[4.5rem] rounded-sm border bg-muted/30">
            <img src={url} alt="" className="w-full h-full object-cover rounded-sm" />
            {i === 0 ? (
              <span className="absolute bottom-1 start-1 rounded-sm bg-primary/90 px-1 py-0.5 text-[9px] font-semibold uppercase text-primary-foreground">
                {coverLabel}
              </span>
            ) : null}
            <Button
              type="button"
              variant="destructive"
              size="icon"
              className="absolute -top-2 -end-2 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
              disabled={disabled}
              onClick={() => onRemove(url)}
            >
              <X className="h-3 w-3" />
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}

interface PendingGridProps {
  files: File[];
  previewUrls: string[];
  retainedCount: number;
  coverLabel: string;
  disabled?: boolean;
  sectionTitle: string;
  onRemove: (index: number) => void;
}

export function ProductImagePendingGrid({
  files,
  previewUrls,
  retainedCount,
  coverLabel,
  disabled,
  sectionTitle,
  onRemove,
}: PendingGridProps) {
  if (!files.length) return null;
  return (
    <div>
      <p className="text-xs font-medium mb-2">{sectionTitle}</p>
      <div className="flex flex-wrap gap-2">
        {files.map((f, i) => (
          <div
            key={`${f.name}-${i}-${f.size}`}
            className="relative group w-[4.5rem] h-[4.5rem] rounded-sm border bg-muted/30 overflow-hidden"
          >
            {previewUrls[i] ? (
              <img src={previewUrls[i]} alt="" className="w-full h-full object-cover" />
            ) : (
              <div className="flex h-full items-center justify-center">
                <ImageIcon className="h-6 w-6 text-muted-foreground" />
              </div>
            )}
            {retainedCount === 0 && i === 0 ? (
              <span className="absolute bottom-1 start-1 rounded-sm bg-accent/90 px-1 py-0.5 text-[9px] font-semibold uppercase text-white">
                {coverLabel}
              </span>
            ) : null}
            <Button
              type="button"
              variant="destructive"
              size="icon"
              className="absolute -top-2 -end-2 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
              disabled={disabled}
              onClick={() => onRemove(i)}
            >
              <X className="h-3 w-3" />
            </Button>
          </div>
        ))}
      </div>
      <ul className="mt-2 text-[11px] text-muted-foreground space-y-0.5 max-h-24 overflow-y-auto">
        {files.map((f, i) => (
          <li key={`${f.name}-${i}-${f.size}`} className="flex justify-between gap-2">
            <span className="truncate min-w-0">{f.name}</span>
            <span className="shrink-0 tabular-nums">{formatFileSize(f.size)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
