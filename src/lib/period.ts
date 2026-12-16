export type HolidayHit = { date: string; name: string; isWeekend: boolean };

export function toDateStr(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function addDays(d: Date, n: number): Date {
  const r = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  r.setDate(r.getDate() + n);
  return r;
}

export function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

export function isWeekend(d: Date): boolean {
  const dow = d.getDay();
  return dow === 0 || dow === 6;
}

export function sameCalendarYear(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear();
}

/** Working days exclude weekends and holidays. Weekday holidays are listed separately. */
export function countPeriod(
  start: Date,
  end: Date,
  includeEnd: boolean,
  holidayName: (d: Date) => string | undefined,
) {
  const rangeStart = startOfDay(start);
  const rangeEnd = startOfDay(end);
  const effectiveEnd = includeEnd ? addDays(rangeEnd, 1) : rangeEnd;

  let totalDays = 0;
  let weekendDays = 0;
  let holidayDays = 0;
  let weekdayHolidays = 0;
  let workdays = 0;
  const holidaysInRange: HolidayHit[] = [];

  let cur = rangeStart;
  while (cur < effectiveEnd) {
    totalDays++;
    const weekend = isWeekend(cur);
    const name = holidayName(cur);
    if (weekend) weekendDays++;
    if (name) {
      holidayDays++;
      holidaysInRange.push({ date: toDateStr(cur), name, isWeekend: weekend });
      if (!weekend) weekdayHolidays++;
    }
    if (!weekend && !name) workdays++;
    cur = addDays(cur, 1);
  }

  return { totalDays, weekendDays, holidayDays, weekdayHolidays, workdays, holidaysInRange };
}

/** Pension month: 30 days. A full calendar month in a from–to span is 30, not 28–31. */
export function toDays30(months: number, days: number): number {
  return months * 30 + days;
}

export function fromDays30(totalDays: number): { months: number; days: number } {
  const whole = Math.max(0, totalDays);
  return { months: Math.floor(whole / 30), days: whole % 30 };
}

/** Working days in the fund are Monday–Friday. Daily hours = full weekly fund / 5. */
export function daysInWorkWeek(_fullWeekly: number): number {
  return 5;
}

export function isFundWorkday(d: Date, _fullWeekly: number): boolean {
  const dow = d.getDay();
  return dow !== 0 && dow !== 6;
}

/** Working days in the slice, then scaled by insured/full. Hours keep the fraction. */
export function scaledMonth(workdays: number, fullWeekly: number, insuredWeekly: number) {
  const ratio = insuredWeekly / fullWeekly;
  const reducedDays = workdays * ratio;
  const hours = reducedDays * (fullWeekly / daysInWorkWeek(fullWeekly));
  return { ratio, reducedDays, hours };
}

export function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

/**
 * Inclusive calendar span used on M4 column 10.
 * 01.01–19.02 → 1 month 19 days. 01.01–31.12 → 12 months 0 days.
 */
export function calendarDuration(start: Date, end: Date, includeEnd: boolean) {
  const s = startOfDay(start);
  const e = includeEnd ? addDays(startOfDay(end), 1) : startOfDay(end);
  let months = (e.getFullYear() - s.getFullYear()) * 12 + (e.getMonth() - s.getMonth());
  let days = e.getDate() - s.getDate();
  if (days < 0) {
    months -= 1;
    const daysInPrevMonth = new Date(e.getFullYear(), e.getMonth(), 0).getDate();
    days += daysInPrevMonth;
  }
  return { months, days };
}

export function durationPhrase(months: number, days: number): string {
  const monthWord = months === 1 ? 'месец' : 'месеци';
  const dayWord = days === 1 ? 'ден' : 'дена';
  return `${pad2(months)} ${monthWord} ${pad2(days)} ${dayWord}`;
}

export type MonthSlice = {
  year: number;
  month: number;
  months: number;
  days: number;
  days30: number;
  workdays: number;
};

/** One row per calendar month. Holidays on a fund workday still count as worked. */
export function monthSlices(
  start: Date,
  end: Date,
  includeEnd: boolean,
  fullWeekly: number,
): MonthSlice[] {
  const s = startOfDay(start);
  const last = includeEnd ? startOfDay(end) : addDays(startOfDay(end), -1);
  if (last < s) return [];

  const slices: MonthSlice[] = [];
  let cursor = new Date(s.getFullYear(), s.getMonth(), 1);
  const endMonth = new Date(last.getFullYear(), last.getMonth(), 1);

  while (cursor <= endMonth) {
    const monthStart = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
    const monthEnd = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0);
    const from = s > monthStart ? s : monthStart;
    const to = last < monthEnd ? last : monthEnd;
    const span = calendarDuration(from, to, true);
    let workdays = 0;
    for (let cur = startOfDay(from); cur <= startOfDay(to); cur = addDays(cur, 1)) {
      if (isFundWorkday(cur, fullWeekly)) workdays++;
    }
    slices.push({
      year: cursor.getFullYear(),
      month: cursor.getMonth(),
      months: span.months,
      days: span.days,
      days30: toDays30(span.months, span.days),
      workdays,
    });
    cursor = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1);
  }

  return slices;
}
