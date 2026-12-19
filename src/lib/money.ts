import type { Pence } from './types';

const full = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' });
const whole = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP', maximumFractionDigits: 0, minimumFractionDigits: 0 });

/** £1,234.50 */
export function formatMoney(pence: Pence): string {
  return full.format(pence / 100);
}

/** £1,235, for tiles and charts where pence are noise. */
export function formatWhole(pence: Pence): string {
  return whole.format(Math.round(pence / 100));
}

/** −£12.99 or +£3,450.00, with a real minus sign. */
export function formatSigned(pence: Pence, kind: 'expense' | 'income'): string {
  return `${kind === 'expense' ? '\u2212' : '+'}${formatMoney(Math.abs(pence))}`;
}

/** The amount as typed in a form field: "12.99", "1250" or "". */
export function toInput(pence: Pence | null): string {
  if (pence === null) return '';
  return pence % 100 === 0 ? String(pence / 100) : (pence / 100).toFixed(2);
}

/**
 * Read an amount someone typed: "12.99", "£1,250", "7.5", "0,99".
 * Returns pence, or null when it is not a positive amount with at most two decimals.
 */
export function parseMoney(text: string): Pence | null {
  let s = text.trim().replace(/^£/, '').replace(/\s/g, '');
  if (/^\d{1,3}(,\d{3})+(\.\d{1,2})?$/.test(s)) s = s.replace(/,/g, '');
  else if (/^\d+,\d{1,2}$/.test(s)) s = s.replace(',', '.');
  if (!/^\d+(\.\d{1,2})?$/.test(s) && !/^\.\d{1,2}$/.test(s)) return null;
  const [pounds, pennies = ''] = s.split('.');
  const value = Number(pounds || '0') * 100 + Number(pennies.padEnd(2, '0'));
  if (!Number.isSafeInteger(value) || value <= 0 || value > 100_000_000_00) return null;
  return value;
}
