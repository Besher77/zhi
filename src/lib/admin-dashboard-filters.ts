import type { AdminOrder } from "@/types/admin";

export type ReportRangePreset =
  | "all"
  | "today"
  | "yesterday"
  | "last7"
  | "last30"
  | "custom";

export type DashboardReportFilter = {
  preset: ReportRangePreset;
  dateFrom: string;
  dateTo: string;
};

export const defaultDashboardReportFilter: DashboardReportFilter = {
  preset: "all",
  dateFrom: "",
  dateTo: "",
};

function startOfLocalDay(d: Date): Date {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

function endOfLocalDay(d: Date): Date {
  const x = new Date(d);
  x.setHours(23, 59, 59, 999);
  return x;
}

function parseYmd(s: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s.trim());
  if (!m) return null;
  return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 0, 0, 0, 0);
}

export function resolveReportTimeBounds(
  f: DashboardReportFilter,
  now = new Date(),
): { start: Date | null; end: Date | null } {
  if (f.preset === "all") return { start: null, end: null };

  if (f.preset === "custom") {
    const a = parseYmd(f.dateFrom);
    const b = parseYmd(f.dateTo);
    if (!a || !b) return { start: null, end: null };
    const start = startOfLocalDay(a);
    const end = endOfLocalDay(b);
    if (start.getTime() > end.getTime()) return { start: end, end: start };
    return { start, end };
  }

  if (f.preset === "today") {
    return { start: startOfLocalDay(now), end: endOfLocalDay(now) };
  }

  if (f.preset === "yesterday") {
    const y = new Date(now);
    y.setDate(y.getDate() - 1);
    return { start: startOfLocalDay(y), end: endOfLocalDay(y) };
  }

  if (f.preset === "last7") {
    const start = new Date(now);
    start.setDate(start.getDate() - 6);
    return { start: startOfLocalDay(start), end: endOfLocalDay(now) };
  }

  const start = new Date(now);
  start.setDate(start.getDate() - 29);
  return { start: startOfLocalDay(start), end: endOfLocalDay(now) };
}

export function filterOrdersForDashboard(
  orders: AdminOrder[],
  f: DashboardReportFilter,
  now = new Date(),
): AdminOrder[] {
  const { start, end } = resolveReportTimeBounds(f, now);

  return orders.filter((o) => {
    const t = new Date(o.createdAt).getTime();
    if (start && t < start.getTime()) return false;
    if (end && t > end.getTime()) return false;
    return true;
  });
}
