import { useEffect, useCallback } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Spinner } from "@/components/ui/spinner";
import { PaymentMethodsPanel } from "@/components/features/PaymentMethodsPanel";
import { useSavedPaymentMethodsList } from "@/hooks/use-saved-payment-methods";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

const p = "accountPayments";

export default function MyPaymentMethodsPage() {
  const { user, authReady } = useAuth();
  const { t, lang } = useLanguage();
  const [, navigate] = useLocation();
  const isRtl = lang === "ar";
  const { data, isLoading } = useSavedPaymentMethodsList(user?.id, !!user);

  const typeLabel = useCallback(
    (code: string) => {
      const key = `${p}.types.${code}`;
      const v = t(key);
      return v === key ? code : v;
    },
    [t],
  );

  useEffect(() => {
    if (!authReady) return;
    if (!user) navigate("/");
  }, [authReady, user, navigate]);

  if (!authReady || !user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Spinner className="h-8 w-8 text-primary" />
      </div>
    );
  }

  return (
    <div
      className="min-h-screen bg-background text-foreground font-sans"
      dir={isRtl ? "rtl" : "ltr"}
    >
      <Navbar />
      <main className="container mx-auto px-4 md:px-8 pt-28 pb-16 max-w-5xl">
        <Button variant="ghost" className="mb-6 gap-1 ps-0 text-muted-foreground hover:text-primary" asChild>
          <Link href="/">
            <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
            {t(`${p}.backHome`)}
          </Link>
        </Button>
        <h1 className="font-serif text-3xl text-primary mb-2">{t(`${p}.title`)}</h1>
        <p className="text-sm text-muted-foreground mb-8">{t(`${p}.subtitle`)}</p>
        <PaymentMethodsPanel
          userId={user.id}
          list={data}
          loading={isLoading}
          t={t}
          typeLabel={typeLabel}
        />
      </main>
      <Footer />
    </div>
  );
}
