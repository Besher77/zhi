import { useEffect } from "react";
import { useLocation, useRoute } from "wouter";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Spinner } from "@/components/ui/spinner";
import { MyOrdersListScreen } from "@/components/features/MyOrdersListScreen";
import { MyOrderDetailScreen } from "@/components/features/MyOrderDetailScreen";

export default function MyOrdersPage() {
  const { user, authReady } = useAuth();
  const { t, lang } = useLanguage();
  const [, navigate] = useLocation();
  const [match, params] = useRoute("/my-orders/:orderId");

  useEffect(() => {
    if (!authReady) return;
    if (!user) navigate("/");
  }, [authReady, user, navigate]);

  if (!authReady || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Spinner className="h-8 w-8 text-primary" />
      </div>
    );
  }

  const orderId = match && params?.orderId ? params.orderId : null;

  return (
    <div
      className="min-h-screen bg-background font-sans text-foreground"
      dir={lang === "ar" ? "rtl" : "ltr"}
    >
      <Navbar />
      <main className="container mx-auto px-4 pb-16 pt-28 md:px-8">
        <h1 className="mb-8 font-serif text-3xl text-primary">
          {t("ordersPage.title")}
        </h1>
        {orderId ? (
          <MyOrderDetailScreen userId={user.id} orderId={orderId} />
        ) : (
          <MyOrdersListScreen userId={user.id} />
        )}
      </main>
      <Footer />
    </div>
  );
}
