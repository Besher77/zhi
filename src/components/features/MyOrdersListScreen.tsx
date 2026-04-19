import { useLocation } from "wouter";
import { useLanguage } from "@/contexts/LanguageContext";
import { useMyOrdersList } from "@/hooks/use-my-orders";
import { Spinner } from "@/components/ui/spinner";
import { MyOrdersOrderCard } from "@/components/features/MyOrdersOrderCard";

interface Props {
  userId: string;
}

export function MyOrdersListScreen({ userId }: Props) {
  const { t, lang } = useLanguage();
  const [, navigate] = useLocation();
  const dateLocale = lang === "ar" ? "ar-SA" : "en-GB";
  const p = "ordersPage";
  const { data: orders = [], isLoading, error } = useMyOrdersList(userId, true);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center gap-2 py-20 text-muted-foreground">
        <Spinner className="h-6 w-6" />
      </div>
    );
  }
  if (error) {
    return (
      <p className="py-12 text-center text-sm text-destructive">
        {error instanceof Error ? error.message : t(`${p}.loadError`)}
      </p>
    );
  }
  if (!orders.length) {
    return (
      <p className="py-16 text-center text-muted-foreground">{t(`${p}.empty`)}</p>
    );
  }

  return (
    <div className="mx-auto grid max-w-xl gap-4">
      {orders.map((o) => (
        <MyOrdersOrderCard
          key={o.id}
          order={o}
          dateLocale={dateLocale}
          t={t}
          onOpen={() => navigate(`/my-orders/${o.id}`)}
        />
      ))}
    </div>
  );
}
