import { useState, type ReactNode } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Package, RotateCcw, Shield, Truck } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

interface PoliciesModalProps {
  open: boolean;
  onClose: () => void;
  initialTab?: 'shipping' | 'returns' | 'privacy';
}

const content = {
  en: {
    shipping: {
      title: 'Shipping Policy',
      sections: [
        { heading: 'Delivery Areas', body: 'We deliver across all regions of Saudi Arabia including Riyadh, Jeddah, Dammam, Mecca, Medina, and over 50 cities. Remote areas may require 1–2 additional business days.' },
        { heading: 'Delivery Timeframes', body: 'Standard delivery: 2–4 business days. Express delivery (Riyadh & Jeddah only): same day if ordered before 2:00 PM. Store pickup: we notify you when your order is ready.' },
        { heading: 'Shipping Fees', body: 'Free shipping on orders above SAR 150. Orders below SAR 150: SAR 20 flat fee. Express same-day delivery: SAR 40 additional. International shipping is not currently available.' },
        { heading: 'Order Tracking', body: 'Once your order is dispatched, you will receive an SMS and email with a tracking link. You can track your order in real time through our logistics partner.' },
      ],
    },
    returns: {
      title: 'Returns & Refunds',
      sections: [
        { heading: 'Return Eligibility', body: 'Due to the perishable nature of coffee, we only accept returns for damaged, defective, or incorrectly delivered products. Returns must be initiated within 48 hours of receiving your order.' },
        { heading: 'How to Return', body: 'Contact our customer service at hello@zhicoffee.com with your order number and photos of the damaged item. Our team will respond within 24 hours to arrange collection and replacement.' },
        { heading: 'Refund Process', body: 'Approved refunds are processed within 5–7 business days back to your original payment method. For credit card payments, your bank may take an additional 3–5 days to reflect the amount.' },
        { heading: 'Exchanges', body: 'Product exchanges are available for the same item or an item of equal value, subject to availability. Exchanges must also be requested within 48 hours of delivery.' },
      ],
    },
    privacy: {
      title: 'Privacy Policy',
      sections: [
        { heading: 'Data We Collect', body: 'We collect your name, email address, phone number, and delivery address when you create an account or place an order. Payment details are processed exclusively by Moyasar and are never stored on our servers.' },
        { heading: 'How We Use Your Data', body: 'Your personal data is used to fulfil orders, send order confirmations, and improve your shopping experience. We may send you promotional emails if you have opted in — you can unsubscribe at any time.' },
        { heading: 'Data Security', body: 'All data is encrypted in transit using TLS 1.3. We never sell, rent, or share your personal information with third parties except as necessary to fulfil your order (e.g., our logistics partner).' },
        { heading: 'Your Rights', body: 'You have the right to access, correct, or delete your personal data at any time. Contact us at privacy@zhicoffee.com for any data-related requests. We will respond within 30 days.' },
      ],
    },
  },
  ar: {
    shipping: {
      title: 'سياسة الشحن',
      sections: [
        { heading: 'مناطق التوصيل', body: 'نوصل إلى جميع مناطق المملكة العربية السعودية بما في ذلك الرياض وجدة والدمام ومكة المكرمة والمدينة المنورة وأكثر من 50 مدينة. قد تستغرق المناطق النائية 1–2 أيام عمل إضافية.' },
        { heading: 'مواعيد التوصيل', body: 'التوصيل العادي: 2–4 أيام عمل. التوصيل السريع (الرياض وجدة فقط): في نفس اليوم إذا طُلب قبل الساعة 2:00 مساءً. الاستلام من الفرع: جاهز خلال ساعتين.' },
        { heading: 'رسوم الشحن', body: 'شحن مجاني على الطلبات التي تتجاوز 150 ريالاً. الطلبات الأقل من 150 ريالاً: رسوم ثابتة 20 ريالاً. التوصيل السريع في نفس اليوم: رسوم إضافية 40 ريالاً. الشحن الدولي غير متاح حالياً.' },
        { heading: 'تتبع الطلب', body: 'بمجرد شحن طلبك، ستتلقى رسالة نصية وبريداً إلكترونياً مع رابط تتبع. يمكنك تتبع طلبك في الوقت الفعلي من خلال شريكنا اللوجستي.' },
      ],
    },
    returns: {
      title: 'الإرجاع والاسترداد',
      sections: [
        { heading: 'أهلية الإرجاع', body: 'نظراً لطبيعة القهوة القابلة للتلف، نقبل الإرجاع فقط في حالة المنتجات التالفة أو المعيبة أو التي تم توصيلها بشكل خاطئ. يجب بدء طلب الإرجاع خلال 48 ساعة من استلام طلبك.' },
        { heading: 'كيفية الإرجاع', body: 'تواصل مع خدمة العملاء على hello@zhicoffee.com مع رقم طلبك وصور للمنتج التالف. سيرد فريقنا خلال 24 ساعة لترتيب الاستلام والاستبدال.' },
        { heading: 'عملية الاسترداد', body: 'تُعالَج المبالغ المستردة المعتمدة خلال 5–7 أيام عمل إلى طريقة الدفع الأصلية. لمدفوعات بطاقة الائتمان، قد يستغرق البنك 3–5 أيام إضافية لتحديث الرصيد.' },
        { heading: 'الاستبدال', body: 'يتوفر استبدال المنتج بنفس المنتج أو منتج بقيمة مماثلة، حسب التوافر. يجب أيضاً طلب الاستبدال خلال 48 ساعة من التسليم.' },
      ],
    },
    privacy: {
      title: 'سياسة الخصوصية',
      sections: [
        { heading: 'البيانات التي نجمعها', body: 'نجمع اسمك وعنوان بريدك الإلكتروني ورقم هاتفك وعنوان التوصيل عند إنشاء حساب أو تقديم طلب. يتم معالجة تفاصيل الدفع حصرياً عبر موي‌سر ولا تُخزَّن أبداً على خوادمنا.' },
        { heading: 'كيف نستخدم بياناتك', body: 'تُستخدم بياناتك الشخصية لتنفيذ الطلبات وإرسال تأكيدات الطلبات وتحسين تجربة التسوق. قد نرسل لك رسائل ترويجية إذا اشتركت في الاستلام — يمكنك إلغاء الاشتراك في أي وقت.' },
        { heading: 'أمان البيانات', body: 'جميع البيانات مشفرة أثناء النقل باستخدام TLS 1.3. لا نبيع أو نؤجر أو نشارك معلوماتك الشخصية مع أطراف ثالثة إلا عند الضرورة لتنفيذ طلبك (مثل شريكنا اللوجستي).' },
        { heading: 'حقوقك', body: 'يحق لك الوصول إلى بياناتك الشخصية أو تصحيحها أو حذفها في أي وقت. تواصل معنا على privacy@zhicoffee.com لأي طلبات متعلقة بالبيانات. سنرد خلال 30 يوماً.' },
      ],
    },
  },
};

export function PoliciesModal({ open, onClose, initialTab = 'shipping' }: PoliciesModalProps) {
  const { lang } = useLanguage();
  const isRtl = lang === 'ar';
  const [tab, setTab] = useState<'shipping' | 'returns' | 'privacy'>(initialTab);
  const c = content[lang];
  const tabs: Array<'shipping' | 'returns' | 'privacy'> = ['shipping', 'returns', 'privacy'];

  const icons: Record<string, ReactNode> = {
    shipping: <Truck size={14} />,
    returns: <RotateCcw size={14} />,
    privacy: <Shield size={14} />,
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center" dir={isRtl ? 'rtl' : 'ltr'}>
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 16 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full max-w-2xl bg-background rounded-sm shadow-2xl overflow-hidden z-10 mx-4 max-h-[85vh] flex flex-col"
          >
            <div className="flex items-center justify-between px-6 py-5 border-b border-border">
              <div className="flex items-center gap-3">
                <Package size={18} className="text-accent" />
                <h2 className="font-serif text-lg text-primary">
                  {isRtl ? 'السياسات والشروط' : 'Policies & Terms'}
                </h2>
              </div>
              <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors">
                <X size={18} />
              </button>
            </div>

            <div className="flex border-b border-border px-6 overflow-x-auto">
              {tabs.map(t => (
                <button
                  key={t}
                  onClick={() => setTab(t)}
                  className={`relative flex items-center gap-2 py-3.5 px-1 text-[11px] uppercase tracking-[0.1em] font-semibold transition-colors whitespace-nowrap mr-6 rtl:ml-6 rtl:mr-0 ${
                    tab === t ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {icons[t]}
                  {c[t].title}
                  {tab === t && <span className="absolute bottom-0 left-0 right-0 h-px bg-accent" />}
                </button>
              ))}
            </div>

            <div className="overflow-y-auto px-6 py-6 space-y-6">
              <AnimatePresence mode="wait">
                <motion.div
                  key={tab}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-6"
                >
                  {c[tab].sections.map((s, i) => (
                    <div key={i}>
                      <h4 className="font-serif text-base text-primary mb-2">{s.heading}</h4>
                      <p className="text-sm text-muted-foreground leading-relaxed">{s.body}</p>
                    </div>
                  ))}
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="px-6 py-4 border-t border-border bg-card">
              <p className="text-xs text-muted-foreground text-center">
                {isRtl ? 'للاستفسار: hello@zhicoffee.com' : 'Questions? Contact us at hello@zhicoffee.com'}
              </p>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
