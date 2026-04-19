import { useMemo, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAdminRatingsQuery } from "@/hooks/use-admin-ratings";
import { Spinner } from "@/components/ui/spinner";
import { StarsReadonly } from "@/components/ui/stars-readonly";
import { Search } from "lucide-react";

export function RatingsAdminTab() {
  const { user, isAdmin, authReady } = useAuth();
  const { t, lang } = useLanguage();
  const dateLocale = lang === "ar" ? "ar-SA" : "en-GB";
  const p = "admin.ratings";
  const enabled = authReady && !!user && isAdmin;
  const { data = [], isLoading, isError, error } = useAdminRatingsQuery(enabled);
  const [search, setSearch] = useState("");

  const q = search.trim().toLowerCase();
  const filtered = useMemo(() => {
    if (!q) return data;
    return data.filter((r) => {
      const hay = [
        r.orderNumber,
        r.customerName,
        r.customerEmail,
        ...r.lines.map((l) => `${l.productName} ${l.productId ?? ""}`),
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [data, q]);

  return (
    <div>
      <div className="relative mb-6 max-w-md">
        <Search
          size={14}
          className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-muted-foreground"
        />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t(`${p}.searchPlaceholder`)}
          className="w-full rounded-sm border border-border bg-white py-2.5 ps-9 pe-4 text-sm focus:border-accent/60 focus:outline-none"
        />
      </div>

      {isLoading ? (
        <div className="flex items-center gap-2 py-16 text-muted-foreground">
          <Spinner className="size-6 text-accent" />
          <span className="text-sm">{t(`${p}.loading`)}</span>
        </div>
      ) : isError ? (
        <p className="py-12 text-sm text-destructive">
          {t(`${p}.loadError`)}
          {error instanceof Error ? ` ${error.message}` : ""}
        </p>
      ) : filtered.length === 0 ? (
        <p className="py-12 text-center text-sm text-muted-foreground">{t(`${p}.empty`)}</p>
      ) : (
        <ul className="space-y-4">
          {filtered.map((r) => (
            <li
              key={r.id}
              className="rounded-sm border border-border bg-white p-4 sm:p-5 shadow-sm"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="font-semibold text-primary">{r.orderNumber}</p>
                  <p className="text-sm text-foreground">{r.customerName}</p>
                  <p className="text-xs text-muted-foreground">{r.customerEmail}</p>
                  <p className="mt-2 text-xs text-muted-foreground">
                    {new Date(r.createdAt).toLocaleString(dateLocale)}
                  </p>
                </div>
                <div className="shrink-0">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    {t(`${p}.overall`)}
                  </p>
                  <StarsReadonly value={r.overallStars} />
                </div>
              </div>
              {r.comment ? (
                <p className="mt-3 border-t border-border/60 pt-3 text-sm italic text-muted-foreground">
                  &ldquo;{r.comment}&rdquo;
                </p>
              ) : null}
              <div className="mt-4 border-t border-border/60 pt-3">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                  {t(`${p}.byProduct`)}
                </p>
                <ul className="space-y-2">
                  {r.lines.map((l, i) => (
                    <li
                      key={`${r.id}-${i}`}
                      className="flex flex-wrap items-center justify-between gap-2 text-sm"
                    >
                      <span className="min-w-0 font-medium text-foreground">
                        {l.productName}
                        {l.productId != null ? (
                          <span className="ms-1 text-xs font-normal text-muted-foreground">
                            (#{l.productId})
                          </span>
                        ) : null}
                      </span>
                      <StarsReadonly value={l.stars} />
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
