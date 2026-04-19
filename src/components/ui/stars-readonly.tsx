import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

export function StarsReadonly({ value }: { value: number }) {
  return (
    <div className="flex gap-0.5" aria-hidden>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          className={cn(
            "size-5",
            n <= value ? "fill-accent text-accent" : "fill-transparent text-border",
          )}
          strokeWidth={1.25}
        />
      ))}
    </div>
  );
}
