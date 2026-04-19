import { useState } from 'react';
import { motion } from 'framer-motion';
import { useLanguage } from '../contexts/LanguageContext';
import { Instagram, Twitter, Facebook, Mail, Phone } from 'lucide-react';
import { Link } from 'wouter';
import { PoliciesModal } from './PoliciesModal';

export function Footer() {
  const { t, lang } = useLanguage();
  const isRtl = lang === 'ar';
  const [policiesOpen, setPoliciesOpen] = useState(false);
  const [policiesTab, setPoliciesTab] = useState<'shipping' | 'returns' | 'privacy'>('shipping');

  const openPolicy = (tab: 'shipping' | 'returns' | 'privacy') => {
    setPoliciesTab(tab);
    setPoliciesOpen(true);
  };

  return (
    <>
      <footer className="bg-background border-t border-border/60" dir={isRtl ? 'rtl' : 'ltr'}>
        <div className="container mx-auto px-4 md:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 py-20">

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="space-y-6"
            >
              <Link href="/" className="font-serif text-4xl font-bold tracking-[0.3em] text-primary inline-block">
                ZHI
              </Link>
              <p className="text-muted-foreground text-sm leading-relaxed max-w-xs">
                {t('footer.aboutDesc')}
              </p>
              <div className="flex gap-3">
                {[Instagram, Twitter, Facebook].map((Icon, i) => (
                  <a
                    key={i}
                    href="#"
                    className="w-9 h-9 rounded-sm border border-border flex items-center justify-center text-muted-foreground hover:text-primary hover:border-accent hover:bg-accent/5 transition-all duration-250"
                  >
                    <Icon size={16} />
                  </a>
                ))}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.1 }}
            >
              <h4 className="font-serif text-base text-primary mb-7 tracking-wide">{t('footer.shopTitle')}</h4>
              <ul className="space-y-4">
                {[t('footer.shopCoffee'), t('footer.shopEquipment'), t('footer.shopAccessories')].map((link, j) => (
                  <li key={j}>
                    <Link href="/" className="text-muted-foreground text-sm hover:text-accent transition-colors duration-200">{link}</Link>
                  </li>
                ))}
              </ul>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              <h4 className="font-serif text-base text-primary mb-7 tracking-wide">{t('footer.infoTitle')}</h4>
              <ul className="space-y-4">
                <li>
                  <button onClick={() => openPolicy('shipping')} className="text-muted-foreground text-sm hover:text-accent transition-colors duration-200 text-left rtl:text-right w-full">
                    {t('footer.infoShipping')}
                  </button>
                </li>
                <li>
                  <button onClick={() => openPolicy('returns')} className="text-muted-foreground text-sm hover:text-accent transition-colors duration-200 text-left rtl:text-right w-full">
                    {isRtl ? 'سياسة الإرجاع' : 'Return Policy'}
                  </button>
                </li>
                <li>
                  <button onClick={() => openPolicy('privacy')} className="text-muted-foreground text-sm hover:text-accent transition-colors duration-200 text-left rtl:text-right w-full">
                    {isRtl ? 'سياسة الخصوصية' : 'Privacy Policy'}
                  </button>
                </li>
                <li>
                  <a href="#faqs" className="text-muted-foreground text-sm hover:text-accent transition-colors duration-200">
                    {t('footer.infoFaq')}
                  </a>
                </li>
              </ul>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.3 }}
            >
              <h4 className="font-serif text-base text-primary mb-7 tracking-wide">{t('footer.contactTitle')}</h4>
              <ul className="space-y-4">
                <li className="flex items-center gap-3 text-muted-foreground text-sm">
                  <Mail size={14} className="text-accent flex-shrink-0" />
                  {t('footer.contactEmail')}
                </li>
                <li className="flex items-center gap-3 text-muted-foreground text-sm">
                  <Phone size={14} className="text-accent flex-shrink-0" />
                  {t('footer.contactPhone')}
                </li>
              </ul>
            </motion.div>

          </div>

          <div className="border-t border-border/60 py-7 flex flex-col sm:flex-row items-center justify-between gap-3">
            <p className="text-xs text-muted-foreground/70 tracking-wider">{t('footer.copyright')}</p>
            <div className="flex items-center gap-4">
              <button onClick={() => openPolicy('shipping')} className="text-xs text-muted-foreground/50 hover:text-accent transition-colors tracking-[0.1em]">
                {isRtl ? 'الشحن' : 'Shipping'}
              </button>
              <span className="text-muted-foreground/30">·</span>
              <button onClick={() => openPolicy('returns')} className="text-xs text-muted-foreground/50 hover:text-accent transition-colors tracking-[0.1em]">
                {isRtl ? 'الإرجاع' : 'Returns'}
              </button>
              <span className="text-muted-foreground/30">·</span>
              <button onClick={() => openPolicy('privacy')} className="text-xs text-muted-foreground/50 hover:text-accent transition-colors tracking-[0.1em]">
                {isRtl ? 'الخصوصية' : 'Privacy'}
              </button>
            </div>
          </div>
        </div>
      </footer>

      <PoliciesModal open={policiesOpen} onClose={() => setPoliciesOpen(false)} initialTab={policiesTab} />
    </>
  );
}
