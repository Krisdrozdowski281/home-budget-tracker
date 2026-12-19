import { useState } from 'react';
import { formatMoney, parseMoney, toInput } from '../lib/money';
import { byCategory, inMonth } from '../lib/stats';
import { actions } from '../lib/store';
import { showToast } from '../lib/toast';
import type { AppData } from '../lib/types';
import { Sheet } from './Sheet';
import { CategoryIcon } from './Visuals';

/** Monthly limits per spending category. Empty means no budget. */
export function BudgetSheet({ data, month, onClose }: { data: AppData; month: string; onClose: () => void }) {
  const categories = data.categories.filter((c) => c.kind === 'expense' && (!c.hidden || data.budgets[c.id]));
  const [values, setValues] = useState<Record<string, string>>(() => Object.fromEntries(categories.map((c) => [c.id, toInput(data.budgets[c.id] ?? null)])));
  const spent = new Map(byCategory(data, inMonth(data, month), 'expense').map((r) => [r.category.id, r.total]));
  const bad = categories.filter((c) => values[c.id].trim() && !parseMoney(values[c.id]));

  const save = () => {
    if (bad.length) return;
    for (const c of categories) actions.setBudget(c.id, parseMoney(values[c.id]));
    showToast('Budgets saved.');
    onClose();
  };

  return (
    <Sheet title="Monthly budgets" onClose={onClose}>
      <form
        className="form"
        onSubmit={(e) => {
          e.preventDefault();
          save();
        }}
      >
        <p className="field-hint">Leave a box empty for no budget. The same limits apply to every month.</p>
        <ul className="budget-edit">
          {categories.map((c) => {
            const id = `budget-${c.id}`;
            const invalid = bad.includes(c);
            return (
              <li key={c.id}>
                <CategoryIcon category={c} size="sm" />
                <label htmlFor={id} className="grow">
                  <span className="row-title">{c.name}</span>
                  <span className="row-sub">{spent.get(c.id) ? `${formatMoney(spent.get(c.id)!)} spent this month` : 'Nothing spent this month'}</span>
                </label>
                <span className={`money-input small${invalid ? ' invalid' : ''}`}>
                  <span aria-hidden="true">£</span>
                  <input id={id} inputMode="decimal" autoComplete="off" placeholder="None" value={values[c.id]} aria-invalid={invalid} onChange={(e) => setValues((v) => ({ ...v, [c.id]: e.target.value }))} />
                </span>
              </li>
            );
          })}
        </ul>
        {bad.length > 0 && <p className="field-error">Check the amount for {bad.map((c) => c.name).join(', ')}.</p>}
        <div className="sheet-footer">
          <button type="submit" className="btn btn-primary block">
            Save budgets
          </button>
        </div>
      </form>
    </Sheet>
  );
}
