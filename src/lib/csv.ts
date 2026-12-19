import type { AppData } from './types';

/** Quote a CSV cell when needed, and defuse cells a spreadsheet would run as a formula. */
export function csvCell(value: string): string {
  let v = value;
  if (/^[=+\-@\t\r]/.test(v)) v = `'${v}`;
  return /[",\n\r]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
}

/**
 * All entries as CSV, newest first: Date, Type, Category, Description, Amount.
 * Spending is negative so a spreadsheet SUM gives the balance. Amounts are plain numbers in pounds.
 */
export function transactionsCsv(data: AppData, from?: string, to?: string): string {
  const names = new Map(data.categories.map((c) => [c.id, c.name]));
  const rows = data.transactions
    .filter((t) => (!from || t.date >= from) && (!to || t.date <= to))
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))
    .map((t) => {
      const amount = ((t.kind === 'expense' ? -t.amount : t.amount) / 100).toFixed(2);
      // Only the text cells can hold something a spreadsheet would run; dates and amounts are written as they are.
      return [t.date, t.kind === 'expense' ? 'Expense' : 'Income', csvCell(names.get(t.categoryId) ?? 'Other'), csvCell(t.note), amount].join(',');
    });
  return ['Date,Type,Category,Description,Amount (GBP)', ...rows].join('\r\n') + '\r\n';
}
