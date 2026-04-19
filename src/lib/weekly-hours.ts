/** Serialize / parse weekly hours for branches (English day tokens in stored text). */

const RIYADH_TZ = "Asia/Riyadh";

export const WEEKDAY_KEYS = [
  "Sun",
  "Mon",
  "Tue",
  "Wed",
  "Thu",
  "Fri",
  "Sat",
] as const;

export type WeekdayKey = (typeof WEEKDAY_KEYS)[number];

export type DayHoursSlot = {
  closed: boolean;
  open: string;
  close: string;
};

const KEY_TO_IX: Record<WeekdayKey, number> = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
};

function padTime(h: number, m: number): string {
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function defaultWeekSlots(): DayHoursSlot[] {
  return Array.from({ length: 7 }, () => ({
    closed: false,
    open: "09:00",
    close: "22:00",
  }));
}

function slotSignature(s: DayHoursSlot): string {
  if (s.closed) return "x";
  return `${s.open}|${s.close}`;
}

/** e.g. Sun–Thu: 09:00–22:00 · Fri: 10:00–23:00 · Sat: closed */
export function serializeWeeklyHours(slots: DayHoursSlot[]): string {
  const parts: string[] = [];
  let i = 0;
  while (i < 7) {
    const sig = slotSignature(slots[i]);
    let j = i + 1;
    while (j < 7 && slotSignature(slots[j]) === sig) j++;
    const startK = WEEKDAY_KEYS[i];
    const endK = WEEKDAY_KEYS[j - 1];
    const label = i === j - 1 ? startK : `${startK}–${endK}`;
    if (slots[i].closed) parts.push(`${label}: closed`);
    else parts.push(`${label}: ${slots[i].open}–${slots[i].close}`);
    i = j;
  }
  return parts.join(" · ");
}

const SEGMENT =
  /(Sun|Mon|Tue|Wed|Thu|Fri|Sat)(?:[\u2013-](Sun|Mon|Tue|Wed|Thu|Fri|Sat))?:\s*(closed|(\d{1,2}):(\d{2})\s*[\u2013-]\s*(\d{1,2}):(\d{2}))/gi;

function expandRange(a: WeekdayKey, b: WeekdayKey | undefined): number[] {
  const i = KEY_TO_IX[a];
  const j = b != null ? KEY_TO_IX[b] : i;
  const out: number[] = [];
  if (j >= i) for (let k = i; k <= j; k++) out.push(k);
  return out;
}

export function parseWeeklyHoursString(raw: string): DayHoursSlot[] | null {
  const s = raw?.trim() ?? "";
  if (!s) return null;
  const matches = [...s.matchAll(new RegExp(SEGMENT.source, "gi"))];
  if (matches.length === 0) return null;
  const slots: DayHoursSlot[] = defaultWeekSlots().map(() => ({
    closed: true,
    open: "09:00",
    close: "22:00",
  }));
  for (const m of matches) {
    const d1 = m[1] as WeekdayKey;
    const d2 = (m[2] as WeekdayKey | undefined) || undefined;
    const days = expandRange(d1, d2);
    const isClosed = m[3].toLowerCase() === "closed";
    if (isClosed) {
      for (const ix of days) slots[ix] = { closed: true, open: "09:00", close: "22:00" };
    } else {
      const oh = Number(m[4]);
      const om = Number(m[5]);
      const ch = Number(m[6]);
      const cm = Number(m[7]);
      for (const ix of days) {
        slots[ix] = {
          closed: false,
          open: padTime(oh, om),
          close: padTime(ch, cm),
        };
      }
    }
  }
  return slots;
}

export function getRiyadhWeekdayIndex(): number {
  const wd = new Date().toLocaleDateString("en-US", {
    timeZone: RIYADH_TZ,
    weekday: "short",
  });
  const map: Record<string, number> = {
    Sun: 0,
    Mon: 1,
    Tue: 2,
    Wed: 3,
    Thu: 4,
    Fri: 5,
    Sat: 6,
  };
  return map[wd.slice(0, 3)] ?? 0;
}

export type TodayWeeklyWindow =
  | { kind: "closed" }
  | { kind: "open"; open: number; close: number }
  | null;

export function getTodayWeeklyWindow(hoursText: string): TodayWeeklyWindow {
  const slots = parseWeeklyHoursString(hoursText);
  if (!slots) return null;
  const ix = getRiyadhWeekdayIndex();
  const d = slots[ix];
  if (d.closed) return { kind: "closed" };
  const [oh, om] = d.open.split(":").map(Number);
  const [ch, cm] = d.close.split(":").map(Number);
  return { kind: "open", open: oh * 60 + om, close: ch * 60 + cm };
}
