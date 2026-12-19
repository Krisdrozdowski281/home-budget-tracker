import { describe, expect, it } from 'vitest';
import { emptyData } from './store';
import { dueDates, monthlyCost, nextDue, nthDue, postDue, upcoming } from './regulars';
import type { AppData, Regular } from './types';

const regular = (over: Partial<Regular> = {}): Regular => ({
  id: 'r1', kind: 'expense', name: 'Netflix', amount: 1399, categoryId: 'subscriptions', frequency: 'monthly',
  startDate: '2026-10-18', postedUntil: null, serviceId: 'netflix', paused: false, ...over,
});

let n = 0;
const makeId = () => `t${++n}`;

describe('due dates', () => {
  it('keeps the day of the month and clamps short months', () => {
    expect(nthDue('2026-01-31', 'monthly', 1)).toBe('2026-02-28');
    expect(nthDue('2026-01-31', 'monthly', 2)).toBe('2026-03-31');
    expect(nthDue('2028-02-29', 'yearly', 1)).toBe('2029-02-28');
    expect(nthDue('2026-12-30', 'weekly', 1)).toBe('2027-01-06');
  });

  it('lists dates after a point up to a date', () => {
    expect(dueDates(regular(), null, '2026-12-19')).toEqual(['2026-10-18', '2026-11-18', '2026-12-18']);
    expect(dueDates(regular(), '2026-11-18', '2026-12-19')).toEqual(['2026-12-18']);
    expect(dueDates(regular(), null, '2026-10-17')).toEqual([]);
    expect(nextDue(regular(), '2026-12-18')).toBe('2027-01-18');
  });

  it('works out a monthly cost', () => {
    expect(monthlyCost({ amount: 1200, frequency: 'yearly' })).toBe(100);
    expect(monthlyCost({ amount: 1000, frequency: 'weekly' })).toBe(4333);
  });
});

describe('postDue', () => {
  const base = (): AppData => ({ ...emptyData(), regulars: [regular()] });

  it('adds every payment that has come due, once', () => {
    const once = postDue(base(), '2026-12-19', makeId);
    expect(once.transactions.map((t) => t.date)).toEqual(['2026-10-18', '2026-11-18', '2026-12-18']);
    expect(once.transactions.every((t) => t.regularId === 'r1' && t.amount === 1399 && t.note === 'Netflix')).toBe(true);
    expect(once.regulars[0].postedUntil).toBe('2026-12-18');
    expect(postDue(once, '2026-12-19', makeId)).toBe(once);
    expect(postDue(once, '2027-01-18', makeId).transactions).toHaveLength(4);
  });

  it('skips paused payments and future start dates', () => {
    expect(postDue({ ...base(), regulars: [regular({ paused: true })] }, '2026-12-19', makeId).transactions).toHaveLength(0);
    expect(postDue({ ...base(), regulars: [regular({ startDate: '2027-01-01' })] }, '2026-12-19', makeId).transactions).toHaveLength(0);
  });
});

describe('upcoming', () => {
  it('lists what is still to come, soonest first', () => {
    const data: AppData = {
      ...emptyData(),
      regulars: [regular({ postedUntil: '2026-12-18' }), regular({ id: 'r2', name: 'Rent', amount: 95000, startDate: '2026-01-28', postedUntil: '2026-11-28' })],
    };
    const list = upcoming(data, '2026-12-19', '2027-01-31');
    expect(list.map((u) => `${u.regular.name} ${u.date}`)).toEqual(['Rent 2026-12-28', 'Netflix 2027-01-18', 'Rent 2027-01-28']);
  });
});
