import { describe, expect, it } from 'vitest';
import { csvCell, transactionsCsv } from './csv';
import { emptyData } from './store';

describe('csv', () => {
  it('quotes and defuses cells', () => {
    expect(csvCell('Tesco')).toBe('Tesco');
    expect(csvCell('Fish, chips')).toBe('"Fish, chips"');
    expect(csvCell('Say "hi"')).toBe('"Say ""hi"""');
    expect(csvCell('=SUM(A1)')).toBe("'=SUM(A1)");
  });

  it('exports entries newest first with spending as negative pounds', () => {
    const data = {
      ...emptyData(),
      transactions: [
        { id: 'a', kind: 'expense' as const, amount: 6420, categoryId: 'groceries', date: '2026-12-01', note: 'Tesco, big shop', regularId: null },
        { id: 'b', kind: 'income' as const, amount: 345000, categoryId: 'salary', date: '2026-12-02', note: '', regularId: null },
      ],
    };
    expect(transactionsCsv(data)).toBe(
      'Date,Type,Category,Description,Amount (GBP)\r\n2026-12-02,Income,Salary,,3450.00\r\n2026-12-01,Expense,Groceries,"Tesco, big shop",-64.20\r\n',
    );
    expect(transactionsCsv(data, '2026-12-02', '2026-12-31').split('\r\n')).toHaveLength(3);
  });
});
