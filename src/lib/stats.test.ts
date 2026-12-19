import { describe, expect, it } from 'vitest';
import { emptyData } from './store';
import { billsDue, budgetRows, byCategory, inMonth, monthSeries, totals } from './stats';
import type { AppData, Transaction } from './types';

const tx = (id: string, kind: 'expense' | 'income', amount: number, categoryId: string, date: string): Transaction => ({ id, kind, amount, categoryId, date, note: '', regularId: null });

const data: AppData = {
  ...emptyData(),
  transactions: [
    tx('1', 'income', 345000, 'salary', '2026-12-01'),
    tx('2', 'expense', 95000, 'rent', '2026-12-01'),
    tx('3', 'expense', 6420, 'groceries', '2026-12-19'),
    tx('4', 'expense', 3000, 'groceries', '2026-12-05'),
    tx('5', 'expense', 1000, 'gone-category', '2026-12-06'),
    tx('6', 'expense', 50000, 'rent', '2026-11-01'),
  ],
  budgets: { groceries: 10000, rent: 95000 },
};

describe('stats', () => {
  it('totals a month', () => {
    expect(totals(inMonth(data, '2026-12'))).toEqual({ income: 345000, expense: 105420 });
  });

  it('groups spending by category, biggest first, with unknown categories as Other', () => {
    const rows = byCategory(data, inMonth(data, '2026-12'), 'expense');
    expect(rows.map((r) => [r.category.id, r.total, r.count])).toEqual([['rent', 95000, 1], ['groceries', 9420, 2], ['other', 1000, 1]]);
  });

  it('builds a month series, oldest first, with empty months as zero', () => {
    expect(monthSeries(data, '2026-12', 3)).toEqual([
      { month: '2026-10', income: 0, expense: 0 },
      { month: '2026-11', income: 0, expense: 50000 },
      { month: '2026-12', income: 345000, expense: 105420 },
    ]);
  });

  it('shows budgets, the fullest first', () => {
    expect(budgetRows(data, '2026-12').map((r) => [r.category.id, r.spent, r.budget])).toEqual([['rent', 95000, 95000], ['groceries', 9420, 10000]]);
  });

  it('counts bills still due this month', () => {
    const withBills: AppData = {
      ...data,
      regulars: [
        { id: 'r', kind: 'expense', name: 'Council tax', amount: 15000, categoryId: 'council-tax', frequency: 'monthly', startDate: '2026-01-25', postedUntil: '2026-11-25', serviceId: null, paused: false },
        { id: 's', kind: 'income', name: 'Pay', amount: 1, categoryId: 'salary', frequency: 'monthly', startDate: '2026-01-28', postedUntil: null, serviceId: null, paused: false },
      ],
    };
    expect(billsDue(withBills, '2026-12-19')).toEqual({ total: 15000, count: 1 });
  });
});
