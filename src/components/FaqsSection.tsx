import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Minus } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

const faqs = {
  en: [
    {
      q: "What types of coffee does ZHI offer?",
      a: "ZHI offers three premium categories: Ground Coffee (ready to brew), Instant Coffee (quick sachets), and Whole Coffee Beans for grinding fresh at home. Each category features single-origin and signature blend options.",
    },
    {
      q: "How do I choose the right roast level?",
      a: "Light roasts are bright and fruity, great for pour-over or filter. Medium roasts are balanced and smooth, ideal for most brewing methods. Dark roasts are bold and intense, perfect for espresso. Our product descriptions guide you through flavour notes.",
    },
    {
      q: "Do you offer free delivery?",
      a: "Yes! We offer free delivery on all orders above SAR 150 within Saudi Arabia. Orders below SAR 150 incur a flat SAR 20 delivery fee. Express same-day delivery is available in Riyadh and Jeddah.",
    },
    {
      q: "Can I pick up my order in store?",
      a: "Yes. Choose store pickup when you start your order. We will notify you when your order is ready for collection.",
    },
    {
      q: "How do I use a coupon code?",
      a: "Add items to your cart, then open the cart drawer. You will find a coupon code input field — enter your code and click Apply. The discount is applied instantly to your order total.",
    },
    {
      q: "What payment methods do you accept?",
      a: "We accept Visa, Mastercard, American Express, STC Pay, and Apple Pay — all processed securely through Moyasar, a PCI DSS certified payment gateway.",
    },
    {
      q: "How should I store my coffee?",
      a: "Store your coffee in an airtight container away from direct sunlight, heat, and moisture. Ground coffee stays fresh for 2–3 weeks; whole beans for up to a month. Avoid the fridge — it introduces moisture.",
    },
    {
      q: "What is your return policy?",
      a: "If you receive a damaged or incorrect product, contact us within 48 hours at hello@zhicoffee.com and we will arrange a full replacement or refund. Opened products cannot be returned due to the perishable nature of coffee.",
    },
  ],
  ar: [
    {
      q: "ما أنواع القهوة التي تقدمها ZHI؟",
      a: "تقدم ZHI ثلاث فئات مميزة: القهوة المطحونة (جاهزة للتحضير)، والقهوة الفورية (أكياس سريعة)، وحبوب القهوة الكاملة لطحنها طازجة في المنزل. كل فئة تتضمن خيارات أحادية الأصل وخلطات مميزة.",
    },
    {
      q: "كيف أختار درجة التحميص المناسبة؟",
      a: "التحميص الخفيف مشرق وفاكهي، مثالي للقهوة المصبوبة أو المفلترة. التحميص المتوسط متوازن وناعم، مناسب لمعظم طرق التحضير. التحميص الداكن جريء وقوي، مثالي للإسبريسو. أوصافنا للمنتجات تساعدك في اختيار النكهات.",
    },
    {
      q: "هل تقدمون توصيلاً مجانياً؟",
      a: "نعم! نقدم توصيلاً مجانياً على جميع الطلبات التي تتجاوز 150 ريالاً داخل المملكة العربية السعودية. الطلبات الأقل من 150 ريالاً تخضع لرسوم توصيل ثابتة قدرها 20 ريالاً. التوصيل السريع في نفس اليوم متاح في الرياض وجدة.",
    },
    {
      q: "هل يمكنني استلام طلبي من أحد الفروع؟",
      a: "بالطبع. أثناء الدفع ستُطلب منك اختيار فرع ZHI المفضل لديك للاستلام الشخصي. سيكون طلبك جاهزاً خلال ساعتين من التأكيد.",
    },
    {
      q: "كيف أستخدم رمز الكوبون؟",
      a: "أضف منتجات إلى سلتك، ثم افتح درج السلة. ستجد حقل إدخال رمز الكوبون — أدخل رمزك واضغط تطبيق. يُطبَّق الخصم فوراً على إجمالي طلبك.",
    },
    {
      q: "ما طرق الدفع المقبولة؟",
      a: "نقبل فيزا وماستركارد وأمريكان إكسبريس وSTC Pay وApple Pay — جميعها تتم معالجتها بأمان عبر موي‌سر، بوابة دفع معتمدة بمعيار PCI DSS.",
    },
    {
      q: "كيف أحفظ قهوتي؟",
      a: "احفظ قهوتك في حاوية محكمة الإغلاق بعيداً عن أشعة الشمس المباشرة والحرارة والرطوبة. القهوة المطحونة تبقى طازجة من أسبوعين إلى ثلاثة؛ والحبوب الكاملة لمدة شهر. تجنب الثلاجة — فهي تضيف رطوبة.",
    },
    {
      q: "ما سياسة الإرجاع لديكم؟",
      a: "إذا استلمت منتجاً تالفاً أو خاطئاً، تواصل معنا خلال 48 ساعة على hello@zhicoffee.com وسنرتب استبدالاً كاملاً أو استرداداً للمبلغ. لا يمكن إرجاع المنتجات المفتوحة نظراً لطبيعة القهوة القابلة للتلف.",
    },
  ],
};

export function FaqsSection() {
  const { lang } = useLanguage();
  const [openIdx, setOpenIdx] = useState<number | null>(null);
  const items = faqs[lang];
  const isRtl = lang === 'ar';

  return (
    <section className="py-28 bg-background" dir={isRtl ? 'rtl' : 'ltr'} id="faqs">
      <div className="container mx-auto px-4 md:px-8 max-w-3xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="text-center mb-16"
        >
          <p className="text-[11px] uppercase tracking-[0.2em] text-accent mb-4">
            {isRtl ? 'الأسئلة الشائعة' : 'FAQ'}
          </p>
          <h2 className="text-3xl md:text-4xl font-serif text-primary">
            {isRtl ? 'أسئلة متكررة' : 'Frequently Asked Questions'}
          </h2>
          <div className="w-12 h-px bg-accent mx-auto mt-6" />
        </motion.div>

        <div className="space-y-2">
          {items.map((item, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: idx * 0.04 }}
              className="border border-border rounded-sm overflow-hidden"
            >
              <button
                onClick={() => setOpenIdx(openIdx === idx ? null : idx)}
                className="w-full flex items-center justify-between px-6 py-5 text-left rtl:text-right bg-background hover:bg-card transition-colors duration-200 gap-4"
              >
                <span className="font-serif text-base text-primary flex-1 leading-snug">{item.q}</span>
                <span className={`flex-shrink-0 w-6 h-6 rounded-sm flex items-center justify-center transition-colors ${
                  openIdx === idx ? 'bg-accent text-white' : 'bg-border text-muted-foreground'
                }`}>
                  {openIdx === idx ? <Minus size={12} /> : <Plus size={12} />}
                </span>
              </button>
              <AnimatePresence>
                {openIdx === idx && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: 'easeInOut' }}
                    className="overflow-hidden"
                  >
                    <div className="px-6 pb-5 pt-1 border-t border-border/60">
                      <p className="text-sm text-muted-foreground leading-relaxed">{item.a}</p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
