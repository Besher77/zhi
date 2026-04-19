import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLanguage } from "../contexts/LanguageContext";
import { useCart } from "@/hooks/useCart";
import { useActiveProducts } from "@/hooks/use-products";
import { useActiveCategories } from "@/hooks/use-categories";
import { Spinner } from "@/components/ui/spinner";
import { BestSellingProductCard } from "@/components/features/BestSellingProductCard";
import { useProductsRatingStats } from "@/hooks/use-products-rating-stats";

export function BestSellingSection() {
  const { t, lang } = useLanguage();
  const { addToCart, openProductDetail } = useCart();
  const { data: products = [], isLoading: loadingProducts } = useActiveProducts();
  const { data: categories = [], isLoading: loadingCats } = useActiveCategories();
  const [tabIndex, setTabIndex] = useState(0);

  useEffect(() => {
    if (categories.length && tabIndex >= categories.length) {
      setTabIndex(0);
    }
  }, [categories.length, tabIndex]);

  const activeCat = categories[tabIndex];
  const filteredProducts = activeCat
    ? products.filter(p => p.categoryId === activeCat.id)
    : [];

  const ratingIds = filteredProducts.map((p) => p.id);
  const { data: ratingStatsMap } = useProductsRatingStats(ratingIds);

  const loading = loadingProducts || loadingCats;

  return (
    <section className="py-28 bg-background" id="best-selling" data-testid="best-selling-section">
      <div className="container mx-auto px-4 md:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-14"
        >
          <p className="text-[11px] uppercase tracking-[0.2em] text-accent mb-4">Our Menu</p>
          <h2 className="text-3xl md:text-4xl font-serif text-primary">{t("bestSelling.title")}</h2>
          <div className="w-12 h-px bg-accent mx-auto mt-6" />
        </motion.div>

        <div className="flex flex-wrap justify-center gap-8 mb-14">
          {categories.map((cat, idx) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setTabIndex(idx)}
              className={`relative pb-2.5 text-[11px] tracking-[0.18em] uppercase transition-all duration-300 ${
                tabIndex === idx ? "text-primary font-semibold" : "text-muted-foreground hover:text-primary"
              }`}
              data-testid={`tab-${cat.slug}`}
            >
              {lang === "ar" ? cat.nameAr : cat.nameEn}
              <span className={`absolute bottom-0 left-0 h-px transition-all duration-400 ${tabIndex === idx ? "w-full bg-accent" : "w-0"}`} />
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex justify-center py-20 text-muted-foreground gap-2">
            <Spinner className="h-6 w-6" />
          </div>
        ) : categories.length === 0 ? (
          <p className="text-center text-muted-foreground text-sm py-12">
            {lang === "ar" ? "لا توجد تصنيفات بعد." : "No categories yet."}
          </p>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={tabIndex}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.4, ease: "easeOut" }}
              className="grid grid-cols-2 gap-x-2 gap-y-3 sm:gap-x-2.5 sm:gap-y-3.5 md:grid-cols-3 md:gap-x-2.5 md:gap-y-4 lg:grid-cols-5 lg:gap-x-2.5 lg:gap-y-4"
            >
              {filteredProducts.length === 0 ? (
                <p className="col-span-full text-center text-muted-foreground text-sm py-12">
                  {lang === "ar" ? "لا توجد منتجات في هذا القسم بعد." : "No products in this category yet."}
                </p>
              ) : (
                filteredProducts.map((product, index) => {
                  const name = lang === "ar" ? product.nameAr : product.nameEn;
                  const effectivePrice = product.discount
                    ? product.price * (1 - product.discount / 100)
                    : product.price;
                  const rs = ratingStatsMap?.get(product.id);
                  return (
                    <BestSellingProductCard
                      key={product.id}
                      product={product}
                      index={index}
                      name={name}
                      effectivePrice={effectivePrice}
                      lang={lang}
                      t={t}
                      onView={() => openProductDetail(product.id)}
                      onAdd={() => addToCart(product)}
                      ratingAvg={rs?.avgStars ?? null}
                      ratingCount={rs?.ratingCount ?? 0}
                    />
                  );
                })
              )}
            </motion.div>
          </AnimatePresence>
        )}
      </div>
    </section>
  );
}
