export const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

export const MONTH_SHORT_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

export const WEEKDAY_LABELS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"] as const;

export interface ParsedDate {
  year: number;
  month: number; // 1-12
  day: number; // 1-31
}

export interface ParsedDateTime extends ParsedDate {
  hour: number; // 0-23
  minute: number; // 0-59
}

export interface CalendarCell {
  year: number;
  month: number; // 1-12
  day: number; // 1-31
  iso: string; // YYYY-MM-DD
  isCurrentMonth: boolean;
}

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function pad4(n: number): string {
  return String(n).padStart(4, "0");
}

export function getDaysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

export function formatDateValue(year: number, month: number, day: number): string {
  return `${pad4(year)}-${pad2(month)}-${pad2(day)}`;
}

export function formatDateTimeValue(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number
): string {
  return `${formatDateValue(year, month, day)}T${pad2(hour)}:${pad2(minute)}`;
}

export function parseDateValue(value: string | null | undefined): ParsedDate | null {
  if (!value) {
    return null;
  }
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value.trim());
  if (!match) {
    return null;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (month < 1 || month > 12 || day < 1) {
    return null;
  }

  const maxDay = getDaysInMonth(year, month);
  if (day > maxDay) {
    return null;
  }

  return { year, month, day };
}

export function parseDateTimeValue(value: string | null | undefined): ParsedDateTime | null {
  if (!value) {
    return null;
  }
  const trimmed = value.trim();
  const match = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2}))?/.exec(trimmed);
  if (!match) {
    return null;
  }

  const datePart = parseDateValue(`${match[1]}-${match[2]}-${match[3]}`);
  if (!datePart) {
    return null;
  }

  const hour = match[4] !== undefined ? Number(match[4]) : 0;
  const minute = match[5] !== undefined ? Number(match[5]) : 0;

  if (hour < 0 || hour > 23 || minute < 0 || minute > 59) {
    return null;
  }

  return { ...datePart, hour, minute };
}

export function formatDisplayDate(value: string | null | undefined): string {
  const parsed = parseDateValue(value);
  if (!parsed) {
    return "";
  }
  return `${MONTH_SHORT_NAMES[parsed.month - 1]} ${parsed.day}, ${parsed.year}`;
}

export function formatDisplayDateTime(value: string | null | undefined): string {
  const parsed = parseDateTimeValue(value);
  if (!parsed) {
    return "";
  }
  return `${MONTH_SHORT_NAMES[parsed.month - 1]} ${parsed.day}, ${parsed.year} · ${pad2(parsed.hour)}:${pad2(parsed.minute)}`;
}

export function buildCalendarGrid(year: number, month: number): CalendarCell[] {
  const firstWeekday = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
  const daysInCurrent = getDaysInMonth(year, month);

  const prevMonth = month === 1 ? 12 : month - 1;
  const prevYear = month === 1 ? year - 1 : year;
  const daysInPrev = getDaysInMonth(prevYear, prevMonth);

  const nextMonth = month === 12 ? 1 : month + 1;
  const nextYear = month === 12 ? year + 1 : year;

  const cells: CalendarCell[] = [];

  for (let i = firstWeekday - 1; i >= 0; i--) {
    const day = daysInPrev - i;
    cells.push({
      year: prevYear,
      month: prevMonth,
      day,
      iso: formatDateValue(prevYear, prevMonth, day),
      isCurrentMonth: false,
    });
  }

  for (let day = 1; day <= daysInCurrent; day++) {
    cells.push({
      year,
      month,
      day,
      iso: formatDateValue(year, month, day),
      isCurrentMonth: true,
    });
  }

  let nextDay = 1;
  while (cells.length < 42) {
    cells.push({
      year: nextYear,
      month: nextMonth,
      day: nextDay,
      iso: formatDateValue(nextYear, nextMonth, nextDay),
      isCurrentMonth: false,
    });
    nextDay++;
  }

  return cells;
}

export function isDateDisabled(isoDate: string, min?: string, max?: string): boolean {
  const normalizedMin = min ? parseDateValue(min) : null;
  const normalizedMax = max ? parseDateValue(max) : null;

  if (normalizedMin) {
    const minIso = formatDateValue(normalizedMin.year, normalizedMin.month, normalizedMin.day);
    if (isoDate < minIso) {
      return true;
    }
  }

  if (normalizedMax) {
    const maxIso = formatDateValue(normalizedMax.year, normalizedMax.month, normalizedMax.day);
    if (isoDate > maxIso) {
      return true;
    }
  }

  return false;
}

export function getTodayDateValue(now = new Date()): string {
  return formatDateValue(now.getFullYear(), now.getMonth() + 1, now.getDate());
}

export function getNowUtcDateTimeValue(now = new Date()): string {
  return formatDateTimeValue(
    now.getUTCFullYear(),
    now.getUTCMonth() + 1,
    now.getUTCDate(),
    now.getUTCHours(),
    now.getUTCMinutes()
  );
}
