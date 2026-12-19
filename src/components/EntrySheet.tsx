import { useState } from 'react';
import { formatShort, todayKey } from '../lib/dates';
import { Icon } from '../lib/icons';
import { formatMoney, parseMoney, toInput } from '../lib/money';
import { describeFrequency } from '../lib/regulars';
import { actions } from '../lib/store';
import { showToast } from '../lib/toast';
import type { AppData, Frequency, Kind, Transaction } from '../lib/types';
import { CategoryPicker, DateField, FrequencyField, KindSwitch, MoneyField, TextField } from './Fields';
import { Sheet } from './Sheet';

interface EntrySheetProps {
  data: AppData;
  /** Edit this entry, or add a new one when missing. */
  entry?: Transaction;
  initialKind?: Kind;
  onClose: () => void;
}

/** Add or edit one income or expense. A new entry can be set to repeat, which makes it a regular payment. */
export function EntrySheet({ data, entry, initialKind = 'expense', onClose }: EntrySheetProps) {
  const [kind, setKind] = useState<Kind>(entry?.kind ?? initialKind);
  const [amount, setAmount] = useState(toInput(entry?.amount ?? null));
  const [categoryId, setCategoryId] = useState(entry?.categoryId ?? '');
  const [date, setDate] = useState(entry?.date ?? todayKey());
  const [note, setNote] = useState(entry?.note ?? '');
  const [repeat, setRepeat] = useState<Frequency | 'none'>('none');
  const [tried, setTried] = useState(false);

  const categories = data.categories.filter((c) => c.kind === kind && (!c.hidden || c.id === entry?.categoryId));
  const pence = parseMoney(amount);
  const category = categories.find((c) => c.id === categoryId);
  const regular = entry?.regularId ? data.regulars.find((r) => r.id === entry.regularId) : undefined;

  const switchKind = (next: Kind) => {
    setKind(next);
    if (data.categories.find((c) => c.id === categoryId)?.kind !== next) setCategoryId('');
  };

  const save = () => {
    setTried(true);
    if (!pence || !category) return;
    const draft = { kind, amount: pence, categoryId: category.id, date, note };
    if (entry) {
      actions.updateTransaction(entry.id, draft);
      showToast('Saved.');
    } else if (repeat === 'none') {
      actions.addTransaction(draft);
      showToast(`${kind === 'expense' ? 'Expense' : 'Income'} of ${formatMoney(pence)} added.`);
    } else {
      actions.addRegular({ kind, name: note.trim() || category.name, amount: pence, categoryId: category.id, frequency: repeat, startDate: date, serviceId: null });
      showToast(`Added. It repeats ${describeFrequency(repeat)}.`);
    }
    onClose();
  };

  const remove = () => {
    if (!entry) return;
    actions.deleteTransaction(entry.id);
    showToast('Entry deleted.', { label: 'Undo', run: () => actions.restoreTransaction(entry) });
    onClose();
  };

  return (
    <Sheet title={entry ? 'Edit entry' : kind === 'expense' ? 'Add expense' : 'Add income'} onClose={onClose}>
      <form
        className="form"
        onSubmit={(e) => {
          e.preventDefault();
          save();
        }}
      >
        <KindSwitch value={kind} onChange={switchKind} />
        <MoneyField label="Amount" big value={amount} onChange={setAmount} autoFocus={!entry} error={tried && !pence ? 'Enter an amount, like 12.99' : null} />
        <CategoryPicker categories={categories} value={categoryId} onChange={setCategoryId} />
        {tried && !category && <p className="field-error">Pick a category.</p>}
        <DateField label="Date" value={date} onChange={setDate} />
        <TextField label="Description (optional)" value={note} onChange={setNote} placeholder={kind === 'expense' ? 'For example Tesco' : 'For example December pay'} maxLength={120} />
        {!entry && <FrequencyField allowNone value={repeat} onChange={setRepeat} />}
        {!entry && repeat !== 'none' && (
          <p className="field-hint">
            It is added on {formatShort(date)} and then {describeFrequency(repeat)}. You can change or stop it under Bills.
          </p>
        )}
        {regular && <p className="field-hint">Added by the regular payment “{regular.name}”. Changing this entry does not change the regular payment.</p>}
        <div className="form-actions">
          {entry && (
            <button type="button" className="btn btn-ghost danger" onClick={remove}>
              <Icon name="trash" size={18} /> Delete
            </button>
          )}
          <button type="submit" className="btn btn-primary grow">
            {entry ? 'Save' : 'Add'}
          </button>
        </div>
      </form>
    </Sheet>
  );
}
