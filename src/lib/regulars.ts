import { addDays, addMonthsClamped, isDateKey } from './dates';
import type { AppData, Frequency, Pence, Regular, Transaction } from './types';

/** Safety cap: never add more than this many past payments for one regular payment in one go. */
const MAX_BACKFILL = 400;

/** The n-th due date (0 = the start date). Monthly and yearly dates keep the start day, clamped to short months. */
export function nthDue(startDate: string, frequency: Frequency, n: number): string {
  if (frequency === 'weekly') return addDays(startDate, n * 7);
  const day = Number(startDate.slice(8, 10));
  return addMonthsClamped(startDate, frequency === 'monthly' ? n : n * 12, day);
}

/** Due dates after `after` (exclusive, or from the start if null) up to `until` (inclusive). */
export function dueDates(regular: Pick<Regular, 'startDate' | 'frequency'>, after: string | null, until: string, limit = MAX_BACKFILL): string[] {
  const out: string[] = [];
  for (let n = 0; out.length < limit; n++) {
    const date = nthDue(regular.startDate, regular.frequency, n);
    if (date > until) break;
    if (after === null || date > after) out.push(date);
    if (n > 100_000) break;
  }
  return out;
}

/** The next due date strictly after `after`. */
export function nextDue(regular: Pick<Regular, 'startDate' | 'frequency'>, after: string): string {
  for (let n = 0; ; n++) {
    const date = nthDue(regular.startDate, regular.frequency, n);
    if (date > after) return date;
  }
}

/** What a regular payment costs per month on average. */
export function monthlyCost(regular: Pick<Regular, 'amount' | 'frequency'>): Pence {
  if (regular.frequency === 'weekly') return Math.round((regular.amount * 52) / 12);
  if (regular.frequency === 'yearly') return Math.round(regular.amount / 12);
  return regular.amount;
}

export function describeFrequency(frequency: Frequency): string {
  return frequency === 'weekly' ? 'every week' : frequency === 'monthly' ? 'every month' : 'every year';
}

/**
 * Add a transaction for every due date up to today that has not been added yet.
 * Returns the same object when nothing was due, so callers can skip saving.
 */
export function postDue(data: AppData, today: string, makeId: () => string): AppData {
  const added: Transaction[] = [];
  let changed = false;
  const regulars = data.regulars.map((r) => {
    if (r.paused || !isDateKey(r.startDate)) return r;
    const dates = dueDates(r, r.postedUntil, today);
    if (!dates.length) return r;
    changed = true;
    for (const date of dates) {
      added.push({ id: makeId(), kind: r.kind, amount: r.amount, categoryId: r.categoryId, date, note: r.name, regularId: r.id });
    }
    return { ...r, postedUntil: dates[dates.length - 1] };
  });
  if (!changed) return data;
  return { ...data, regulars, transactions: [...data.transactions, ...added] };
}

export interface Upcoming {
  regular: Regular;
  date: string;
}

/** Payments still to come after `today` up to `until`, soonest first. */
export function upcoming(data: AppData, today: string, until: string): Upcoming[] {
  const list: Upcoming[] = [];
  for (const regular of data.regulars) {
    if (regular.paused) continue;
    const after = regular.postedUntil && regular.postedUntil > today ? regular.postedUntil : today;
    for (const date of dueDates(regular, after, until, 60)) list.push({ regular, date });
  }
  return list.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : a.regular.name.localeCompare(b.regular.name)));
}
