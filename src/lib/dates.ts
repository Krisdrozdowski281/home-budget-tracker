/** Date helpers. Every date in the app is a local "YYYY-MM-DD" key. */

const pad = (n: number) => String(n).padStart(2, '0');

export function dateKey(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function todayKey(): string {
  return dateKey(new Date());
}

export function isDateKey(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  return dateKey(parseKey(value)) === value;
}

export function parseKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(key: string, n: number): string {
  const d = parseKey(key);
  d.setDate(d.getDate() + n);
  return dateKey(d);
}

/** Whole days from a to b (positive when b is later). */
export function daysBetween(a: string, b: string): number {
  const ms = Date.UTC(...ymd(b)) - Date.UTC(...ymd(a));
  return Math.round(ms / 86_400_000);
}

function ymd(key: string): [number, number, number] {
  const [y, m, d] = key.split('-').map(Number);
  return [y, m - 1, d];
}

export function startOfMonth(key: string): string {
  return `${key.slice(0, 8)}01`;
}

export function addMonths(key: string, n: number): string {
  const d = parseKey(startOfMonth(key));
  d.setMonth(d.getMonth() + n);
  return dateKey(d);
}

export function daysInMonth(key: string): number {
  const d = parseKey(key);
  return new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
}

export function formatLong(key: string): string {
  return parseKey(key).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'long' });
}

export function formatFull(key: string): string {
  return parseKey(key).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
}

export function formatMonth(key: string): string {
  return parseKey(key).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
}

export function formatMonthShort(key: string): string {
  return parseKey(key).toLocaleDateString('en-GB', { month: 'short' });
}

/** "2026-12" for any key in December 2026. */
export function monthOf(key: string): string {
  return key.slice(0, 7);
}

/** The last day of the key's month. */
export function endOfMonth(key: string): string {
  return `${key.slice(0, 8)}${String(daysInMonth(key)).padStart(2, '0')}`;
}

/** The same day in the month n months later, moved back to the month's last day when it has fewer days. */
export function addMonthsClamped(key: string, n: number, day: number): string {
  const first = addMonths(key, n);
  const last = daysInMonth(first);
  return `${first.slice(0, 8)}${String(Math.min(day, last)).padStart(2, '0')}`;
}

export function formatShort(key: string): string {
  return parseKey(key).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}
