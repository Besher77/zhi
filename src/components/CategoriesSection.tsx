import { motion } from 'framer-motion';
import { useLanguage } from '../contexts/LanguageContext';
import { ArrowRight } from 'lucide-react';
import capImg from '../assets/category-cappuccino.png';
import beansImg from '../assets/category-beans.png';
import pourImg from '../assets/category-pourover.png';

const headingContainer = {
  rest: {},
  hover: {
    transition: { staggerChildren: 0.05, delayChildren: 0.02 },
  },
  tap: { scale: 0.995 },
};

const headingSubtitle = {
  rest: { letterSpacing: '0.2em', opacity: 0.88, y: 0 },
  hover: { letterSpacing: '0.32em', opacity: 1, y: -2 },
  tap: { letterSpacing: '0.2em' },
};

const headingTitle = {
  rest: { scale: 1, y: 0 },
  hover: { scale: 1.045, y: -6 },
  tap: { scale: 0.98, y: 0 },
};

const headingLine = {
  rest: { width: 48, opacity: 0.85 },
  hover: { width: 128, opacity: 1 },
  tap: { width: 72 },
};

export function CategoriesSection() {
  const { t } = useLanguage();

  const categories = [
    { title: t('categories.cappuccino'), image: capImg },
    { title: t('categories.arabic'), image: beansImg },
    { title: t('categories.making'), image: pourImg },
  ];

  return (
    <section className="bg-secondary/20 py-28">
      <div className="container mx-auto px-4 md:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="text-center mb-16"
        >
          <motion.div
            className="inline-flex flex-col items-center max-w-3xl mx-auto px-2 select-none"
            variants={headingContainer}
            initial="rest"
            whileHover="hover"
            whileTap="tap"
            transition={{ type: 'spring', stiffness: 420, damping: 28 }}
          >
            <motion.p
              variants={headingSubtitle}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="text-[11px] uppercase text-accent mb-4"
            >
              {t('categories.subtitle')}
            </motion.p>
            <motion.h2
              variants={headingTitle}
              transition={{ type: 'spring', stiffness: 400, damping: 24 }}
              className="text-3xl md:text-4xl font-serif text-primary text-balance"
            >
              {t('categories.title')}
            </motion.h2>
            <motion.div
              variants={headingLine}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="h-[2px] mt-6 rounded-full bg-gradient-to-r from-accent/20 via-accent to-accent/20 mx-auto"
            />
          </motion.div>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {categories.map((category, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: idx * 0.15 }}
              className="relative group overflow-hidden cursor-pointer rounded-sm"
              style={{ height: '420px' }}
            >
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent z-10 transition-all duration-500 group-hover:from-black/75 group-hover:via-black/35" />
              <img
                src={category.image}
                alt={category.title}
                className="w-full h-full object-cover transform group-hover:scale-108 transition-transform duration-700 ease-out"
                style={{ transformOrigin: 'center' }}
              />
              <div className="absolute inset-0 z-20 flex flex-col items-center justify-end p-8 text-center">
                <motion.div
                  className="flex flex-col items-center gap-3"
                  initial={false}
                >
                  <h3 className="text-xl font-serif text-white tracking-wide leading-snug">
                    {category.title}
                  </h3>
                  <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-400">
                    <div className="w-6 h-px bg-accent" />
                    <span className="text-[10px] uppercase tracking-[0.2em] text-white/80">
                      Shop Now
                    </span>
                    <ArrowRight size={10} className="text-accent" />
                  </div>
                </motion.div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
