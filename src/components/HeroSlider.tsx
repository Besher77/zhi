import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useLanguage } from "../contexts/LanguageContext";
import { usePublicHeroBanners } from "@/hooks/use-hero-banners";
import type { HeroBanner } from "@/types/hero-banner";
import heroBg from "../assets/hero-bg.png";

type UiSlide = {
  key: string;
  title: string;
  subtitle: string;
  mediaType: "image" | "video";
  mediaUrl: string;
  videoLoop: boolean;
  linkUrl: string;
  cta: string;
};

function mapBanner(b: HeroBanner, lang: "en" | "ar", exploreDefault: string): UiSlide {
  const cta =
    lang === "ar"
      ? b.ctaLabelAr.trim() || exploreDefault
      : b.ctaLabelEn.trim() || exploreDefault;
  return {
    key: b.id,
    title: lang === "ar" ? b.titleAr : b.titleEn,
    subtitle: lang === "ar" ? b.descriptionAr : b.descriptionEn,
    mediaType: b.mediaType,
    mediaUrl: b.mediaUrl,
    videoLoop: b.videoLoop,
    linkUrl: b.linkUrl || "#best-selling",
    cta,
  };
}

export function HeroSlider() {
  const { lang, t } = useLanguage();
  const { data: dbBanners, isFetched } = usePublicHeroBanners();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const exploreDefault = t("hero.exploreNow");

  const slides: UiSlide[] = useMemo(() => {
    if (isFetched && dbBanners && dbBanners.length > 0) {
      return dbBanners.map((b) => mapBanner(b, lang, exploreDefault));
    }
    return [
      { key: "f1", title: t("hero.slide1Title"), subtitle: t("hero.slide1Subtitle"), mediaType: "image" as const, mediaUrl: "", videoLoop: true, linkUrl: "#best-selling", cta: exploreDefault },
      { key: "f2", title: t("hero.slide2Title"), subtitle: t("hero.slide2Subtitle"), mediaType: "image" as const, mediaUrl: "", videoLoop: true, linkUrl: "#best-selling", cta: exploreDefault },
      { key: "f3", title: t("hero.slide3Title"), subtitle: t("hero.slide3Subtitle"), mediaType: "image" as const, mediaUrl: "", videoLoop: true, linkUrl: "#best-selling", cta: exploreDefault },
    ];
  }, [isFetched, dbBanners, lang, t, exploreDefault]);

  useEffect(() => {
    setCurrentSlide(0);
  }, [slides.length, lang]);

  useEffect(() => {
    if (isHovered || slides.length < 2) return;
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [isHovered, slides.length]);

  const s = slides[currentSlide];
  const useAsset = isFetched && dbBanners && dbBanners.length > 0 && s.mediaUrl;

  /**
   * حافة سفلية على شكل ورق ممزّق حقيقي — نستخدم feTurbulence + feDisplacementMap
   * لتحطيم الحافة العلوية لمستطيل ممتلئ بلون الصفحة. هذا يُنتج ألياف وشظايا
   * غير منتظمة تشبه تمزيق اليد بدلاً من منحنى رياضي أملس.
   *
   * viewBox 1440×220؛ filterUnits=userSpaceOnUse يسمح للحشو بتجاوز الحدود.
   * seed/baseFrequency تتحكمان بشكل الشظايا؛ scale هو مقدار الإزاحة القصوى (px).
   */

  return (
    <section
      className="relative h-screen w-full overflow-hidden"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      data-testid="hero-section"
    >
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/30 to-black/20 z-10 pointer-events-none" />
      <div className="absolute inset-0 z-0">
        {useAsset && s.mediaType === "video" ? (
          <video
            key={s.key}
            src={s.mediaUrl}
            className="absolute inset-0 w-full h-full object-cover object-center"
            autoPlay
            muted
            playsInline
            loop={s.videoLoop}
          />
        ) : useAsset && s.mediaType === "image" ? (
          <img
            src={s.mediaUrl}
            alt=""
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
        ) : (
          <img
            src={heroBg}
            alt=""
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
        )}
      </div>

      {/* حافة سفلية ممزّقة كورق حقيقي — فلتر SVG يضيف شظايا/ألياف */}
      <svg
        className="absolute -bottom-px left-0 z-[15] h-24 w-full min-h-24 md:h-36 md:min-h-36 pointer-events-none text-background drop-shadow-[0_-4px_10px_rgba(0,0,0,0.10)]"
        viewBox="0 0 1440 220"
        preserveAspectRatio="none"
        aria-hidden
      >
        <defs>
          {/* الفلتر الرئيسي للحافة: تردّد عالٍ عمودياً يعطي شظايا رفيعة طويلة */}
          <filter
            id="hero-torn-edge"
            x="-2%"
            y="-25%"
            width="104%"
            height="150%"
            filterUnits="userSpaceOnUse"
            primitiveUnits="userSpaceOnUse"
          >
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.015 1.4"
              numOctaves="4"
              seed="11"
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale="46"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
          {/* فلتر ثانوي — شظايا أصغر للطبقة الخلفية (ظل الألياف) */}
          <filter
            id="hero-torn-edge-soft"
            x="-2%"
            y="-25%"
            width="104%"
            height="150%"
            filterUnits="userSpaceOnUse"
            primitiveUnits="userSpaceOnUse"
          >
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.02 1.1"
              numOctaves="3"
              seed="23"
              result="noise2"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise2"
              scale="58"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>

        {/* طبقة ظلّ/ألياف بلون داكن شفاف خلف الحافة */}
        <rect
          x="-50"
          y="96"
          width="1540"
          height="160"
          fill="rgba(0,0,0,0.18)"
          filter="url(#hero-torn-edge-soft)"
        />
        {/* الحافة الأمامية بلون الصفحة */}
        <rect
          x="-50"
          y="108"
          width="1540"
          height="160"
          fill="currentColor"
          filter="url(#hero-torn-edge)"
        />
      </svg>

      <div className="relative z-20 h-full flex flex-col items-center justify-center text-center px-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={s.key + currentSlide}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-3xl"
          >
            <motion.p
              initial={{ opacity: 0, letterSpacing: "0.3em" }}
              animate={{ opacity: 1, letterSpacing: "0.2em" }}
              transition={{ duration: 1, delay: 0.2 }}
              className="text-[11px] uppercase tracking-[0.25em] text-white/60 mb-6 font-light"
            >
              ZHI Coffee
            </motion.p>
            <h1 className="text-4xl md:text-6xl lg:text-[5.5rem] font-serif text-white mb-6 leading-tight">
              {s.title}
            </h1>
            <p className="text-base md:text-lg text-white/75 mb-10 tracking-wide font-light max-w-xl mx-auto leading-relaxed">
              {s.subtitle}
            </p>
            <motion.a
              href={s.linkUrl}
              whileHover={{ gap: "12px", paddingRight: "28px" }}
              className="inline-flex items-center gap-2 bg-accent hover:bg-accent/95 text-white px-8 py-3.5 text-[11px] uppercase tracking-[0.2em] font-semibold transition-all duration-300 rounded-sm shadow-lg hover:shadow-xl"
              data-testid="hero-cta-button"
            >
              {s.cta}
              <ArrowRight size={14} className="transition-transform duration-300 group-hover:translate-x-1 rtl:rotate-180" />
            </motion.a>
          </motion.div>
        </AnimatePresence>
      </div>

      {slides.length > 1 && (
        <div className="absolute bottom-[8rem] left-0 right-0 z-30 flex justify-center gap-3 md:bottom-[10rem]">
          {slides.map((sl, index) => (
            <button
              key={sl.key}
              type="button"
              onClick={() => setCurrentSlide(index)}
              className={`h-[3px] rounded-full transition-all duration-500 ${
                currentSlide === index ? "bg-accent w-8" : "bg-white/40 w-3 hover:bg-white/70"
              }`}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>
      )}
    </section>
  );
}
