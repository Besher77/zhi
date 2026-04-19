import type { DashboardReportFilter, ReportRangePreset } from "@/lib/admin-dashboard-filters";
import { CalendarRange } from "lucide-react";

type Props = {
  value: DashboardReportFilter;
  onChange: (next: DashboardReportFilter) => void;
  t: (key: string) => string;
};

const PRESETS: ReportRangePreset[] = [
  "all",
  "today",
  "yesterday",
  "last7",
  "last30",
  "custom",
];

export function AdminReportFilters({
  value,
  onChange,
  t,
}: Props) {
  const set = (patch: Partial<DashboardReportFilter>) =>
    onChange({ ...value, ...patch });

  return (
    <div className="bg-white border border-border rounded-sm p-4 space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <CalendarRange size={16} className="text-muted-foreground shrink-0" />
        <span className="text-[10px] uppercase tracking-[0.15em] text-muted-foreground font-semibold">
          {t("admin.filters.period")}
        </span>
        <div className="flex flex-wrap gap-1.5">
          {PRESETS.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => {
                const next: Partial<DashboardReportFilter> = { preset: p };
                if (p === "custom" && !value.dateFrom && !value.dateTo) {
                  const now = new Date();
                  const y = now.getFullYear();
                  const m = String(now.getMonth() + 1).padStart(2, "0");
                  const d = String(now.getDate()).padStart(2, "0");
                  next.dateFrom = `${y}-${m}-${d}`;
                  next.dateTo = `${y}-${m}-${d}`;
                }
                set(next);
              }}
              className={`px-2.5 py-1 rounded-sm text-[11px] font-medium border transition-colors ${
                value.preset === p
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-background border-border text-foreground hover:bg-muted/60"
              }`}
            >
              {t(`admin.filters.preset.${p}`)}
            </button>
          ))}
        </div>
      </div>

      {value.preset === "custom" ? (
        <div className="flex flex-wrap gap-3 items-end pt-1 border-t border-border/60">
          <div>
            <label className="text-[10px] uppercase text-muted-foreground block mb-1">
              {t("admin.filters.dateFrom")}
            </label>
            <input
              type="date"
              value={value.dateFrom}
              onChange={(e) => set({ dateFrom: e.target.value })}
              className="border border-border rounded-sm px-2 py-1.5 text-sm"
            />
          </div>
          <div>
            <label className="text-[10px] uppercase text-muted-foreground block mb-1">
              {t("admin.filters.dateTo")}
            </label>
            <input
              type="date"
              value={value.dateTo}
              onChange={(e) => set({ dateTo: e.target.value })}
              className="border border-border rounded-sm px-2 py-1.5 text-sm"
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}
