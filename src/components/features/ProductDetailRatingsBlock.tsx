import { useLanguage } from "@/contexts/LanguageContext";
import { useProductsRatingStats } from "@/hooks/use-products-rating-stats";
import { useProductRatingRecent } from "@/hooks/use-product-rating-detail";
import { ProductStarsRow } from "@/components/ui/product-stars-row";
import { Star } from "lucide-react";

type Props = { productId: number };

export function ProductDetailRatingsBlock({ productId }: Props) {
  const { lang, t } = useLanguage();
  const isRtl = lang === "ar";
  const { data: statsMap, isLoading: loadingStats } = useProductsRatingStats([
    productId,
  ]);
  const stat = statsMap?.get(productId);
  const count = stat?.ratingCount ?? 0;
  const avg = stat?.avgStars ?? 0;

  const { data: recent = [], isLoading: loadingRecent } =
    useProductRatingRecent(count > 0 ? productId : null);

  return (
    <div className="mt-6 border-t border-border pt-6" dir={isRtl ? "rtl" : "ltr"}>
      <h3 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3">
        {t("productReviews.title")}
      </h3>

      {loadingStats ? (
        <p className="text-sm text-muted-foreground animate-pulse">…</p>
      ) : count === 0 ? (
        <p className="text-sm text-muted-foreground">{t("productReviews.empty")}</p>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-3 mb-4">
            <ProductStarsRow value={avg} size={16} />
            <span className="font-serif text-lg text-primary tabular-nums">
              {avg.toFixed(1)}
            </span>
            <span className="text-sm text-muted-foreground">
              {t("productReviews.count").replace("{count}", String(count))}
            </span>
          </div>

          <div className="space-y-2 max-h-48 overflow-y-auto pe-1">
            {loadingRecent ? (
              <p className="text-xs text-muted-foreground">…</p>
            ) : (
              recent.map((r, i) => (
                <div
                  key={`${r.createdAt}-${i}`}
                  className="flex items-center justify-between gap-3 rounded-sm border border-border/60 bg-muted/20 px-3 py-2 text-xs"
                >
                  <div className="flex items-center gap-0.5 shrink-0">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        size={12}
                        className={
                          s <= r.stars
                            ? "fill-amber-400 text-amber-500"
                            : "fill-transparent text-muted-foreground/40"
                        }
                        strokeWidth={s <= r.stars ? 0 : 1}
                      />
                    ))}
                  </div>
                  <span className="text-muted-foreground tabular-nums truncate text-end">
                    {formatRatingDate(r.createdAt, lang)}
                  </span>
                </div>
              ))
            )}
          </div>
        </>
      )}
    </div>
  );
}

function formatRatingDate(iso: string, lang: string): string {
  try {
    const d = new Date(iso);
    return new Intl.DateTimeFormat(lang === "ar" ? "ar-SA" : "en-GB", {
      dateStyle: "medium",
    }).format(d);
  } catch {
    return iso;
  }
}
