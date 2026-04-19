import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ShoppingCart, Plus, Minus, ChevronLeft, ChevronRight, Check, Leaf, Globe, Weight } from "lucide-react";
import { useCart } from "@/hooks/useCart";
import { useLanguage } from "../contexts/LanguageContext";
import { useActiveProducts } from "@/hooks/use-products";
import { Spinner } from "@/components/ui/spinner";
import { ProductDetailRatingsBlock } from "@/components/features/ProductDetailRatingsBlock";

export function ProductDetailModal() {
  const { productDetailId, closeProductDetail, addToCart } = useCart();
  const { lang } = useLanguage();
  const { data: products = [], isLoading } = useActiveProducts();
  const isRtl = lang === "ar";

  const product = products.find(p => p.id === productDetailId);
  const [activeImg, setActiveImg] = useState(0);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    if (productDetailId) {
      setActiveImg(0);
      setQty(1);
      setAdded(false);
    }
  }, [productDetailId]);

  useEffect(() => {
    if (productDetailId && !isLoading && !product) {
      closeProductDetail();
    }
  }, [productDetailId, isLoading, product, closeProductDetail]);

  if (!productDetailId) return null;

  if (isLoading || !product) {
    return (
      <div className="fixed inset-0 z-[55] flex items-center justify-center bg-black/40">
        <Spinner className="h-8 w-8 text-primary-foreground" />
      </div>
    );
  }

  const name = lang === "ar" ? product.nameAr : product.nameEn;
  const desc = lang === "ar" ? product.descAr : product.descEn;
  const effectivePrice = product.discount
    ? product.price * (1 - product.discount / 100)
    : product.price;
  const gallery = product.images.length ? product.images : [product.image];

  const nextImg = () => setActiveImg(i => (i + 1) % gallery.length);
  const prevImg = () => setActiveImg(i => (i - 1 + gallery.length) % gallery.length);

  const handleAddToCart = () => {
    for (let i = 0; i < qty; i++) addToCart(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  const categoryTitle =
    lang === "ar" ? product.category.nameAr : product.category.nameEn;

  return (
    <AnimatePresence>
      {productDetailId ? (
        <div className="fixed inset-0 z-[55] flex items-center justify-center" dir={isRtl ? "rtl" : "ltr"}>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={closeProductDetail}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full max-w-4xl bg-background rounded-sm shadow-2xl overflow-hidden z-10 mx-4 max-h-[90vh] flex flex-col"
          >
            <button
              type="button"
              onClick={closeProductDetail}
              className="absolute top-4 right-4 rtl:right-auto rtl:left-4 z-20 w-8 h-8 flex items-center justify-center bg-white/90 rounded-sm text-foreground hover:bg-white transition-colors shadow-sm"
            >
              <X size={16} />
            </button>

            <div className="overflow-y-auto">
              <div className="grid grid-cols-1 md:grid-cols-2">
                <div className="bg-muted relative">
                  <div className="relative aspect-square overflow-hidden">
                    <AnimatePresence mode="wait">
                      <motion.img
                        key={activeImg}
                        src={gallery[activeImg]}
                        alt={name}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.3 }}
                        className="w-full h-full object-cover"
                      />
                    </AnimatePresence>

                    {gallery.length > 1 ? (
                      <>
                        <button
                          type="button"
                          onClick={prevImg}
                          className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 bg-white/80 hover:bg-white rounded-sm flex items-center justify-center shadow transition-colors"
                        >
                          <ChevronLeft size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={nextImg}
                          className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 bg-white/80 hover:bg-white rounded-sm flex items-center justify-center shadow transition-colors"
                        >
                          <ChevronRight size={16} />
                        </button>
                      </>
                    ) : null}

                    {product.discount ? (
                      <div className="absolute top-3 left-3 rtl:left-auto rtl:right-3 bg-accent text-white text-[10px] font-bold px-2.5 py-1 rounded-sm uppercase tracking-wider">
                        -{product.discount}%
                      </div>
                    ) : null}
                  </div>

                  <div className="flex gap-2 p-4 justify-center overflow-x-auto">
                    {gallery.map((img, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setActiveImg(i)}
                        className={`w-14 h-14 rounded-sm overflow-hidden border-2 transition-all duration-200 flex-shrink-0 ${
                          activeImg === i ? "border-accent scale-105" : "border-transparent opacity-60 hover:opacity-90"
                        }`}
                      >
                        <img src={img} alt="" className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-8 flex flex-col gap-5">
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <span className="text-[10px] uppercase tracking-[0.2em] text-accent font-semibold">
                        {categoryTitle}
                      </span>
                    </div>
                    <h2 className="font-serif text-2xl md:text-3xl text-primary mb-1 leading-tight">{name}</h2>
                    <div className="flex items-baseline gap-3 mt-3">
                      <span className="font-serif text-2xl text-accent font-bold">
                        {lang === "ar" ? "ر.س" : "SAR"} {effectivePrice.toFixed(0)}
                      </span>
                      {product.discount ? (
                        <span className="text-sm text-muted-foreground/60 line-through">
                          {lang === "ar" ? "ر.س" : "SAR"} {product.price}
                        </span>
                      ) : null}
                    </div>
                  </div>

                  <div className="w-10 h-px bg-accent/40" />

                  <p className="text-sm text-muted-foreground leading-relaxed">{desc}</p>

                  <ProductDetailRatingsBlock productId={product.id} />

                  <div className="grid grid-cols-3 gap-3">
                    {product.origin ? (
                      <div className="bg-background border border-border rounded-sm p-3 text-center">
                        <Globe size={14} className="text-accent mx-auto mb-1.5" />
                        <p className="text-[9px] uppercase tracking-wider text-muted-foreground">
                          {lang === "ar" ? "الأصل" : "Origin"}
                        </p>
                        <p className="text-xs font-medium text-foreground mt-0.5">{product.origin}</p>
                      </div>
                    ) : null}
                    {product.roast ? (
                      <div className="bg-background border border-border rounded-sm p-3 text-center">
                        <Leaf size={14} className="text-accent mx-auto mb-1.5" />
                        <p className="text-[9px] uppercase tracking-wider text-muted-foreground">
                          {lang === "ar" ? "التحميص" : "Roast"}
                        </p>
                        <p className="text-xs font-medium text-foreground mt-0.5">{product.roast}</p>
                      </div>
                    ) : null}
                    {product.weight ? (
                      <div className="bg-background border border-border rounded-sm p-3 text-center">
                        <Weight size={14} className="text-accent mx-auto mb-1.5" />
                        <p className="text-[9px] uppercase tracking-wider text-muted-foreground">
                          {lang === "ar" ? "الوزن" : "Weight"}
                        </p>
                        <p className="text-xs font-medium text-foreground mt-0.5">{product.weight}</p>
                      </div>
                    ) : null}
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="flex items-center border border-border rounded-sm">
                      <button
                        type="button"
                        onClick={() => setQty(q => Math.max(1, q - 1))}
                        className="w-9 h-9 flex items-center justify-center hover:bg-muted transition-colors"
                      >
                        <Minus size={13} />
                      </button>
                      <span className="w-9 text-center text-sm font-semibold">{qty}</span>
                      <button
                        type="button"
                        onClick={() => setQty(q => q + 1)}
                        className="w-9 h-9 flex items-center justify-center hover:bg-muted transition-colors"
                      >
                        <Plus size={13} />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={handleAddToCart}
                      className={`flex-1 py-3 flex items-center justify-center gap-2 text-[11px] uppercase tracking-[0.15em] font-semibold rounded-sm transition-all duration-300 ${
                        added
                          ? "bg-secondary text-foreground"
                          : "bg-primary text-primary-foreground hover:bg-primary/90 hover:shadow-md"
                      }`}
                    >
                      {added ? (
                        <><Check size={14} />{lang === "ar" ? "تمت الإضافة" : "Added!"}</>
                      ) : (
                        <><ShoppingCart size={14} />{lang === "ar" ? "أضف إلى السلة" : "Add to Cart"}</>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
