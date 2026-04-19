import { useState } from "react";
import { motion } from "framer-motion";
import type { Product } from "@/lib/products";
import { ShoppingCart, Check, Zap, Heart, Star } from "lucide-react";
import { ProductStarsRow } from "@/components/ui/product-stars-row";

interface Props {
  product: Product;
  index: number;
  name: string;
  effectivePrice: number;
  lang: string;
  t: (key: string) => string;
  onView: () => void;
  onAdd: () => void;
  /** من تقييمات الطلبات المرتبطة بالمنتج */
  ratingAvg?: number | null;
  ratingCount?: number;
}

export function BestSellingProductCard({
  product,
  index,
  name,
  effectivePrice,
  lang,
  t,
  onView,
  onAdd,
  ratingAvg = null,
  ratingCount = 0,
}: Props) {
  const [justAdded, setJustAdded] = useState(false);
  const [wishlisted, setWishlisted] = useState(false);

  const handleAdd = () => {
    onAdd();
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1500);
  };

  const sar = t("cart.sar");
  const reviewLabel = t("bestSelling.reviewsCount").replace(
    "{count}",
    String(ratingCount),
  );
  const showRatings = ratingCount > 0 && ratingAvg != null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.07, duration: 0.5 }}
      className="group h-full min-w-0 w-full"
      data-testid={`product-card-${product.id}`}
    >
      <div className="flex h-full w-full flex-col rounded-2xl border border-border/50 bg-white p-3 shadow-sm transition-shadow duration-300 hover:shadow-md sm:p-4">
        <div className="relative mb-3 flex min-h-[1.5rem] items-start justify-between">
          {product.discount ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-accent px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-primary shadow-sm">
              <Zap className="size-3.5 shrink-0" aria-hidden />
              -{product.discount}%
            </span>
          ) : (
            <span aria-hidden />
          )}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setWishlisted((w) => !w);
            }}
            className={`rounded-full p-1.5 transition-colors ${
              wishlisted
                ? "text-red-500"
                : "text-muted-foreground/45 hover:text-muted-foreground"
            }`}
            aria-label={
              wishlisted
                ? t("bestSelling.wishlistRemove")
                : t("bestSelling.wishlistAdd")
            }
            aria-pressed={wishlisted}
          >
            <Heart
              className="size-4"
              fill={wishlisted ? "currentColor" : "none"}
              strokeWidth={1.5}
            />
          </button>
        </div>

        <button
          type="button"
          onClick={onView}
          className="relative mx-auto mb-2 flex aspect-[4/3] w-full max-w-full items-center justify-center bg-white outline-none focus-visible:ring-2 focus-visible:ring-primary/30 rounded-xl sm:mb-3"
          data-testid={`view-details-${product.id}`}
        >
          <img
            src={product.image}
            alt=""
            className="max-h-full max-w-full object-contain object-center transition-transform duration-500 group-hover:scale-[1.03]"
          />
        </button>

        <div className="mb-2 flex items-center gap-1.5 text-muted-foreground/70">
          {showRatings ? (
            <>
              <ProductStarsRow value={ratingAvg!} size={14} />
              <span className="text-[11px] tabular-nums">{reviewLabel}</span>
            </>
          ) : (
            <>
              <div className="flex gap-px" aria-hidden>
                {[0, 1, 2, 3, 4].map((i) => (
                  <Star
                    key={i}
                    className="size-3.5 fill-border text-muted"
                    strokeWidth={0}
                  />
                ))}
              </div>
              <span className="text-[11px] tabular-nums">{reviewLabel}</span>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={onView}
          className="mb-4 line-clamp-2 min-h-[2.5rem] text-start font-serif text-base font-semibold leading-snug text-primary transition-colors hover:text-accent"
        >
          {name}
        </button>

        <div className="mt-auto flex items-end justify-between gap-2 border-t border-border/40 pt-3">
          <div className="min-w-0">
            <span
              className="text-base font-bold text-foreground tabular-nums"
              data-testid={`product-price-${product.id}`}
            >
              {sar} {effectivePrice.toFixed(0)}
            </span>
            {product.discount ? (
              <span className="ms-2 text-sm text-muted-foreground line-through tabular-nums">
                {sar} {product.price}
              </span>
            ) : null}
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleAdd();
            }}
            disabled={justAdded}
            className={`flex size-10 shrink-0 items-center justify-center rounded-full border border-border/60 bg-muted text-foreground transition-all hover:bg-secondary/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 disabled:opacity-80 ${
              justAdded ? "bg-primary/15 text-primary border-primary/30" : ""
            }`}
            title={t("bestSelling.addToCart")}
            data-testid={`add-to-cart-${product.id}`}
          >
            {justAdded ? (
              <Check className="size-4" strokeWidth={2.5} />
            ) : (
              <ShoppingCart className="size-4" strokeWidth={2} />
            )}
          </button>
        </div>
      </div>
    </motion.div>
  );
}
