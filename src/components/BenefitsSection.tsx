import { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import type { ReactNode } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import {
  Zap, Heart, Sparkles, Leaf,
  Dumbbell, Scale, Gift, Pill,
} from 'lucide-react';
import cupImage from '../assets/benefits-cup.png';

/** دوران الكأس 360° عند المرور أو النقر */
const cupSpinTransition = {
  duration: 0.95,
  ease: [0.22, 1, 0.36, 1] as const,
};

type Benefit = { icon: ReactNode; title: string; desc: string };
type ItemProps = Benefit & { side: 'left' | 'right'; delay: number };

/**
 * صفّ فائدة واحد: أيقونة دائرية + عنوان + وصف سطر واحد.
 * - التحريك الأفقي يختلف حسب الجهة ليتجه الظهور نحو الكأس.
 * - في RTL ستنعكس مواضع الأعمدة والأيقونات تلقائياً.
 */
function BenefitItem({ icon, title, desc, side, delay }: ItemProps) {
  const isLeft = side === 'left';
  return (
    <motion.div
      initial={{ opacity: 0, x: isLeft ? -24 : 24 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.55, delay }}
      className="group flex items-start gap-4"
    >
      <div className="relative shrink-0 w-11 h-11 rounded-full border border-accent/30 bg-background/60 flex items-center justify-center text-accent transition-all duration-300 group-hover:border-accent group-hover:bg-accent/10 group-hover:scale-[1.06]">
        {icon}
        <span className="absolute inset-0 rounded-full border border-accent/10 scale-125 opacity-0 group-hover:opacity-100 transition-opacity" aria-hidden />
      </div>
      <div className="pt-0.5 min-w-0">
        <h3 className="font-serif text-primary text-base md:text-[17px] leading-snug mb-1">
          {title}
        </h3>
        <p className="text-[12px] md:text-[13px] text-muted-foreground leading-relaxed">
          {desc}
        </p>
      </div>
    </motion.div>
  );
}

export function BenefitsSection() {
  const { t } = useLanguage();
  const [cupRotation, setCupRotation] = useState(0);
  const spinCup = useCallback(() => setCupRotation((d) => d + 360), []);

  const iconCls = 'w-[18px] h-[18px]';

  const left: Benefit[] = [
    { icon: <Zap className={iconCls} />, title: t('benefits.energyTitle'), desc: t('benefits.energyDesc') },
    { icon: <Heart className={iconCls} />, title: t('benefits.heartTitle'), desc: t('benefits.heartDesc') },
    { icon: <Sparkles className={iconCls} />, title: t('benefits.depressionTitle'), desc: t('benefits.depressionDesc') },
    { icon: <Leaf className={iconCls} />, title: t('benefits.antioxidantsTitle'), desc: t('benefits.antioxidantsDesc') },
  ];

  const right: Benefit[] = [
    { icon: <Dumbbell className={iconCls} />, title: t('benefits.workoutTitle'), desc: t('benefits.workoutDesc') },
    { icon: <Scale className={iconCls} />, title: t('benefits.weightTitle'), desc: t('benefits.weightDesc') },
    { icon: <Gift className={iconCls} />, title: t('benefits.longevityTitle'), desc: t('benefits.longevityDesc') },
    { icon: <Pill className={iconCls} />, title: t('benefits.parkinsonTitle'), desc: t('benefits.parkinsonDesc') },
  ];

  return (
    <section className="py-24 md:py-28 bg-background overflow-hidden">
      <div className="container mx-auto px-4 md:px-8">
        {/* العنوان */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.7 }}
          className="text-center mb-14 md:mb-20"
        >
          <p className="text-[11px] uppercase tracking-[0.2em] text-accent mb-4">
            {t('benefits.subtitle')}
          </p>
          <h2 className="text-3xl md:text-4xl font-serif text-primary">
            {t('benefits.title')}
          </h2>
          <div className="w-12 h-px bg-accent mx-auto mt-6" />
        </motion.div>

        {/* الشبكة: فوائد — كأس — فوائد */}
        <div className="grid gap-10 md:gap-12 md:grid-cols-[1fr_auto_1fr] items-center">
          {/* فوائد يسار — محاذاة نحو الكأس */}
          <ul className="order-2 md:order-1 space-y-8 md:space-y-10 md:max-w-[260px] md:ms-auto">
            {left.map((f, i) => (
              <li key={f.title}>
                <BenefitItem {...f} side="left" delay={i * 0.08} />
              </li>
            ))}
          </ul>

          {/* كأس مركزي */}
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="order-1 md:order-2 relative mx-auto w-full max-w-[280px] md:max-w-[360px] lg:max-w-[400px]"
          >
            {/* هالة خفيفة خلف الكأس */}
            <div
              className="absolute inset-0 rounded-full bg-accent/5 blur-3xl scale-110"
              aria-hidden
            />
            <motion.div
              animate={{ rotate: cupRotation }}
              transition={cupSpinTransition}
              onHoverStart={spinCup}
              onClick={spinCup}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  spinCup();
                }
              }}
              tabIndex={0}
              role="button"
              aria-label={t('benefits.cupSpinAria')}
              className="relative aspect-square cursor-pointer select-none outline-none focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background rounded-full"
            >
              <img
                src={cupImage}
                alt=""
                className="w-full h-full object-contain drop-shadow-[0_30px_60px_rgba(0,0,0,0.22)] pointer-events-none"
              />
            </motion.div>
          </motion.div>

          {/* فوائد يمين — محاذاة نحو الكأس */}
          <ul className="order-3 space-y-8 md:space-y-10 md:max-w-[260px] md:me-auto">
            {right.map((f, i) => (
              <li key={f.title}>
                <BenefitItem {...f} side="right" delay={i * 0.08} />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
