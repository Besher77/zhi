import { Star } from "lucide-react";

type Props = {
  /** 0–5 */
  value: number;
  size?: number;
  className?: string;
};

export function ProductStarsRow({ value, size = 14, className = "" }: Props) {
  const v = Math.max(0, Math.min(5, value));
  const label = `${v.toFixed(1)} / 5`;
  return (
    <div
      className={`flex gap-0.5 ${className}`}
      role="img"
      aria-label={label}
    >
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          size={size}
          className={
            i <= Math.round(v)
              ? "fill-amber-400 text-amber-500 shrink-0"
              : "fill-muted/40 text-muted-foreground/50 shrink-0"
          }
          strokeWidth={i <= Math.round(v) ? 0 : 1}
        />
      ))}
    </div>
  );
}
