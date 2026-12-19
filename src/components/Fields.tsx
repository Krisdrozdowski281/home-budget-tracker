import { useId } from 'react';
import type { Category, Frequency, Kind } from '../lib/types';
import { CategoryIcon } from './Visuals';

export function KindSwitch({ value, onChange }: { value: Kind; onChange: (kind: Kind) => void }) {
  return (
    <div className="segmented wide" role="group" aria-label="Type">
      {(['expense', 'income'] as const).map((kind) => (
        <button key={kind} type="button" aria-pressed={value === kind} onClick={() => onChange(kind)}>
          {kind === 'expense' ? 'Expense' : 'Income'}
        </button>
      ))}
    </div>
  );
}

/** A large £ field. Keeps what was typed as text; the caller parses it with parseMoney. */
export function MoneyField({ label, value, onChange, error, autoFocus, big }: { label: string; value: string; onChange: (v: string) => void; error?: string | null; autoFocus?: boolean; big?: boolean }) {
  const id = useId();
  return (
    <div className="field">
      <label htmlFor={id} className="field-label">
        {label}
      </label>
      <div className={`money-input${big ? ' big' : ''}${error ? ' invalid' : ''}`}>
        <span aria-hidden="true">£</span>
        <input
          id={id}
          inputMode="decimal"
          autoComplete="off"
          placeholder="0.00"
          value={value}
          autoFocus={autoFocus}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
          onChange={(e) => onChange(e.target.value.replace(/[^\d.,£\s]/g, ''))}
        />
      </div>
      {error && (
        <p className="field-error" id={`${id}-error`}>
          {error}
        </p>
      )}
    </div>
  );
}

export function TextField({ label, value, onChange, placeholder, maxLength = 60, error }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; maxLength?: number; error?: string | null }) {
  const id = useId();
  return (
    <div className="field">
      <label htmlFor={id} className="field-label">
        {label}
      </label>
      <input id={id} className={`text-input${error ? ' invalid' : ''}`} value={value} maxLength={maxLength} placeholder={placeholder} aria-invalid={!!error} onChange={(e) => onChange(e.target.value)} />
      {error && <p className="field-error">{error}</p>}
    </div>
  );
}

export function DateField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const id = useId();
  return (
    <div className="field">
      <label htmlFor={id} className="field-label">
        {label}
      </label>
      <input id={id} type="date" className="text-input" value={value} required onChange={(e) => e.target.value && onChange(e.target.value)} />
    </div>
  );
}

export function FrequencyField({ value, onChange, allowNone }: { value: Frequency | 'none'; onChange: (v: Frequency | 'none') => void; allowNone?: boolean }) {
  const options: [Frequency | 'none', string][] = [
    ...(allowNone ? ([['none', 'Once']] as [Frequency | 'none', string][]) : []),
    ['weekly', 'Weekly'],
    ['monthly', 'Monthly'],
    ['yearly', 'Yearly'],
  ];
  const id = useId();
  return (
    <div className="field">
      <span className="field-label" id={id}>
        {allowNone ? 'Repeats' : 'How often'}
      </span>
      <div className="segmented wide" role="group" aria-labelledby={id}>
        {options.map(([v, text]) => (
          <button key={v} type="button" aria-pressed={value === v} onClick={() => onChange(v)}>
            {text}
          </button>
        ))}
      </div>
    </div>
  );
}

export function CategoryPicker({ categories, value, onChange }: { categories: Category[]; value: string; onChange: (id: string) => void }) {
  const id = useId();
  return (
    <div className="field">
      <span className="field-label" id={id}>
        Category
      </span>
      <div className="cat-grid" role="group" aria-labelledby={id}>
        {categories.map((c) => (
          <button key={c.id} type="button" className="cat-choice" aria-pressed={value === c.id} onClick={() => onChange(c.id)}>
            <CategoryIcon category={c} />
            <span>{c.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
