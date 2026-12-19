import { addMonths, endOfMonth, monthOf } from './dates';
import { upcoming } from './regulars';
import type { AppData, Category, Kind, Pence, Transaction } from './types';

/** The month's entries, newest first. */
export function inMonth(data: AppData, month: string): Transaction[] {
  return data.transactions.filter((t) => monthOf(t.date) === month).sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

export interface Totals {
  income: Pence;
  expense: Pence;
}

export function totals(list: Transaction[]): Totals {
  let income = 0;
  let expense = 0;
  for (const t of list) {
    if (t.kind === 'income') income += t.amount;
    else expense += t.amount;
  }
  return { income, expense };
}

export interface CategoryTotal {
  category: Category;
  total: Pence;
  count: number;
}

/** Totals per category for one kind, biggest first. Entries whose category is gone count as "Other". */
export function byCategory(data: AppData, list: Transaction[], kind: Kind): CategoryTotal[] {
  const map = new Map<string, CategoryTotal>();
  const fallback = data.categories.find((c) => c.id === (kind === 'expense' ? 'other' : 'other-income'));
  for (const t of list) {
    if (t.kind !== kind) continue;
    const category = data.categories.find((c) => c.id === t.categoryId) ?? fallback;
    if (!category) continue;
    const row = map.get(category.id) ?? { category, total: 0, count: 0 };
    row.total += t.amount;
    row.count += 1;
    map.set(category.id, row);
  }
  return [...map.values()].sort((a, b) => b.total - a.total || a.category.name.localeCompare(b.category.name));
}

export interface MonthPoint extends Totals {
  /** "YYYY-MM" */
  month: string;
}

/** Income and spending for the `count` months ending with `lastMonth` ("YYYY-MM"), oldest first. */
export function monthSeries(data: AppData, lastMonth: string, count: number): MonthPoint[] {
  const points: MonthPoint[] = [];
  for (let i = count - 1; i >= 0; i--) {
    const month = monthOf(addMonths(`${lastMonth}-01`, -i));
    points.push({ month, ...totals(inMonth(data, month)) });
  }
  return points;
}

export interface BillsDue {
  total: Pence;
  count: number;
}

/** Regular payments (spending) still to come between tomorrow and the end of today's month. */
export function billsDue(data: AppData, today: string): BillsDue {
  const list = upcoming(data, today, endOfMonth(today)).filter((u) => u.regular.kind === 'expense');
  return { total: list.reduce((sum, u) => sum + u.regular.amount, 0), count: list.length };
}

export interface BudgetRow {
  category: Category;
  budget: Pence;
  spent: Pence;
}

export function budgetRows(data: AppData, month: string): BudgetRow[] {
  const spent = new Map(byCategory(data, inMonth(data, month), 'expense').map((r) => [r.category.id, r.total]));
  return data.categories
    .filter((c) => c.kind === 'expense' && (data.budgets[c.id] ?? 0) > 0)
    .map((category) => ({ category, budget: data.budgets[category.id], spent: spent.get(category.id) ?? 0 }))
    .sort((a, b) => b.spent / b.budget - a.spent / a.budget);
}
