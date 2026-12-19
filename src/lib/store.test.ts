import { beforeEach, describe, expect, it } from 'vitest';
import { __setDataForTests, actions, emptyData, getData, normalize } from './store';

describe('normalize', () => {
  it('starts with the built-in categories', () => {
    const ids = emptyData().categories.map((c) => c.id);
    for (const id of ['rent', 'gas', 'electricity', 'petrol', 'takeaway', 'shopping', 'groceries', 'subscriptions', 'broadband', 'credit-card', 'other-bills', 'parking', 'fines', 'salary']) {
      expect(ids).toContain(id);
    }
  });

  it('keeps good data and drops broken parts', () => {
    const data = normalize({
      categories: [{ id: 'rent', name: 'Rent and service charge', kind: 'income', icon: 'nope', tone: 'violet', hidden: true }, { id: 'pets', name: 'Pets', kind: 'expense', icon: 'paw', tone: 'brown' }],
      transactions: [
        { id: 'a', kind: 'expense', amount: 1299, categoryId: 'pets', date: '2026-12-01', note: 'Food' },
        { id: 'a', kind: 'expense', amount: 1, categoryId: 'pets', date: '2026-12-01' },
        { id: 'b', kind: 'expense', amount: -5, categoryId: 'pets', date: '2026-12-01' },
        { id: 'c', kind: 'expense', amount: 500, categoryId: 'salary', date: '2026-02-30' },
        { id: 'd', kind: 'expense', amount: 500, categoryId: 'salary', date: '2026-02-03' },
      ],
      budgets: { pets: 5000, salary: 100, rent: 'lots' },
      settings: { theme: 'dark' },
    });
    const rent = data.categories.find((c) => c.id === 'rent')!;
    expect(rent).toMatchObject({ name: 'Rent and service charge', kind: 'expense', icon: 'home', hidden: true, builtIn: true });
    expect(data.categories.find((c) => c.id === 'pets')).toMatchObject({ builtIn: false, icon: 'paw' });
    expect(data.transactions.map((t) => [t.id, t.categoryId])).toEqual([['a', 'pets'], ['d', 'other']]);
    expect(data.budgets).toEqual({ pets: 5000 });
    expect(data.settings.theme).toBe('dark');
    expect(normalize('nonsense')).toEqual(emptyData());
  });
});

describe('actions', () => {
  beforeEach(() => __setDataForTests(emptyData()));

  it('adds a regular payment and its past due dates', () => {
    actions.addRegular({ kind: 'expense', name: 'Netflix', amount: 1399, categoryId: 'subscriptions', frequency: 'monthly', startDate: '2026-11-18', serviceId: 'netflix' }, '2026-12-19');
    expect(getData().transactions.map((t) => t.date)).toEqual(['2026-11-18', '2026-12-18']);
  });

  it('does not add missed payments when a paused payment resumes', () => {
    const r = actions.addRegular({ kind: 'expense', name: 'Gym', amount: 3000, categoryId: 'health', frequency: 'monthly', startDate: '2026-12-25', serviceId: null }, '2026-12-19');
    actions.setPaused(r.id, true);
    actions.setPaused(r.id, false, '2027-03-01');
    actions.catchUp('2027-03-01');
    expect(getData().transactions).toHaveLength(0);
    actions.catchUp('2027-03-25');
    expect(getData().transactions.map((t) => t.date)).toEqual(['2027-03-25']);
  });

  it('moves entries to Other when a custom category is deleted', () => {
    const pets = actions.addCategory({ name: 'Pets', kind: 'expense', icon: 'paw', tone: 'brown' });
    actions.addTransaction({ kind: 'expense', amount: 500, categoryId: pets.id, date: '2026-12-01', note: '' });
    actions.setBudget(pets.id, 2000);
    actions.deleteCategory(pets.id);
    expect(getData().transactions[0].categoryId).toBe('other');
    expect(getData().budgets).toEqual({});
    actions.deleteCategory('rent');
    expect(getData().categories.some((c) => c.id === 'rent')).toBe(true);
  });
});
