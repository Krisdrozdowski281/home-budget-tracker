import { describe, expect, it } from 'vitest';
import { formatMoney, formatSigned, formatWhole, parseMoney, toInput } from './money';

describe('parseMoney', () => {
  it('reads pounds and pence in the ways people type them', () => {
    expect(parseMoney('12.99')).toBe(1299);
    expect(parseMoney('£1,250')).toBe(125000);
    expect(parseMoney('7.5')).toBe(750);
    expect(parseMoney('0,99')).toBe(99);
    expect(parseMoney(' 40 ')).toBe(4000);
    expect(parseMoney('.5')).toBe(50);
  });

  it('refuses anything that is not a positive amount', () => {
    for (const bad of ['', '0', '-5', 'abc', '1.999', '1,2,3', '12..3', '£']) expect(parseMoney(bad)).toBeNull();
  });
});

describe('formatting', () => {
  it('shows pounds', () => {
    expect(formatMoney(123450)).toBe('£1,234.50');
    expect(formatWhole(123450)).toBe('£1,235');
    expect(formatSigned(1299, 'expense')).toBe('\u2212£12.99');
    expect(formatSigned(345000, 'income')).toBe('+£3,450.00');
  });

  it('fills a form field without needless pence', () => {
    expect(toInput(4000)).toBe('40');
    expect(toInput(1299)).toBe('12.99');
    expect(toInput(null)).toBe('');
  });
});
