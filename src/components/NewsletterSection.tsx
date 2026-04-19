import { motion } from 'framer-motion';
import { useLanguage } from '../contexts/LanguageContext';
import { Send } from 'lucide-react';

export function NewsletterSection() {
  const { t } = useLanguage();

  return (
    <section className="py-28 bg-primary relative overflow-hidden">
      <div
        className="absolute inset-0 opacity-[0.04] pointer-events-none"
        style={{
          backgroundImage: 'radial-gradient(circle at 1px 1px, #F3F0E9 1px, transparent 0)',
          backgroundSize: '32px 32px',
        }}
      />
      <div className="absolute top-0 right-0 w-80 h-80 rounded-full bg-accent/10 -translate-y-1/2 translate-x-1/4 pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-60 h-60 rounded-full bg-secondary/10 translate-y-1/2 -translate-x-1/4 pointer-events-none" />

      <div className="container mx-auto px-4 md:px-8 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="max-w-xl mx-auto text-center"
        >
          <p className="text-[11px] uppercase tracking-[0.25em] text-accent/80 mb-5">Stay Connected</p>
          <h2 className="text-3xl md:text-[2.6rem] font-serif text-white mb-4 leading-tight">
            {t('newsletter.title')}
          </h2>
          <p className="text-white/50 text-sm mb-10 leading-relaxed">
            Be the first to hear about new blends, exclusive offers, and coffee stories from ZHI.
          </p>
          <form
            className="flex flex-col sm:flex-row gap-3"
            onSubmit={(e) => e.preventDefault()}
          >
            <input
              type="email"
              placeholder={t('newsletter.placeholder')}
              required
              className="flex-1 bg-white/8 border border-white/15 text-white placeholder:text-white/35 h-12 px-4 text-sm rounded-sm focus:outline-none focus:border-accent/60 transition-colors"
              data-testid="newsletter-input"
            />
            <button
              type="submit"
              className="h-12 px-7 bg-accent hover:bg-accent/90 text-white text-[11px] uppercase tracking-[0.18em] font-semibold rounded-sm flex items-center gap-2 justify-center transition-all duration-300 hover:shadow-lg whitespace-nowrap"
              data-testid="newsletter-submit"
            >
              <Send size={13} />
              {t('newsletter.subscribe')}
            </button>
          </form>
        </motion.div>
      </div>
    </section>
  );
}
