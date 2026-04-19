import { useRef, useState, type DragEvent } from "react";
import { cn } from "@/lib/utils";
import { Upload, ImageIcon } from "lucide-react";

interface ProductImageDropZoneProps {
  disabled?: boolean;
  onFilesSelected: (files: FileList | null) => void;
  labelDrop: string;
  labelFormats: string;
  labelChoose: string;
}

export function ProductImageDropZone({
  disabled,
  onFilesSelected,
  labelDrop,
  labelFormats,
  labelChoose,
}: ProductImageDropZoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (disabled) return;
    onFilesSelected(e.dataTransfer.files);
  };

  return (
    <>
      <button
        type="button"
        disabled={disabled}
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={onDrop}
        className={cn(
          "w-full rounded-sm border border-dashed px-4 py-8 transition-colors",
          "flex flex-col items-center justify-center gap-2 text-center",
          "hover:border-accent/50 hover:bg-muted/30",
          dragOver && "border-accent bg-accent/5",
          disabled && "pointer-events-none opacity-50",
        )}
      >
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted">
          {dragOver ? (
            <Upload className="h-5 w-5 text-accent" />
          ) : (
            <ImageIcon className="h-5 w-5 text-muted-foreground" />
          )}
        </div>
        <span className="text-sm font-medium text-foreground">{labelDrop}</span>
        <span className="text-[11px] text-muted-foreground">{labelFormats}</span>
        <span className="text-xs text-accent font-medium">{labelChoose}</span>
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        multiple
        className="sr-only"
        disabled={disabled}
        onChange={(e) => {
          onFilesSelected(e.target.files);
          e.target.value = "";
        }}
      />
    </>
  );
}
