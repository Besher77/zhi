import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  value: number;
  onChange: (n: number) => void;
  disabled?: boolean;
  id?: string;
}

export function StarRatingInput({
  value,
  onChange,
  disabled = false,
  id,
}: Props) {
  return (
    <div
      id={id}
      className="flex gap-0.5"
      role="group"
      aria-label={id ? undefined : "Rating"}
    >
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          disabled={disabled}
          onClick={() => onChange(n)}
          className={cn(
            "rounded p-0.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50",
            disabled && "cursor-default opacity-60",
            !disabled && "cursor-pointer hover:text-accent",
          )}
          aria-label={`${n} of 5`}
        >
          <Star
            className={cn(
              "size-6",
              n <= value
                ? "fill-accent text-accent"
                : "fill-transparent text-border",
            )}
            strokeWidth={1.25}
          />
        </button>
      ))}
    </div>
  );
}
