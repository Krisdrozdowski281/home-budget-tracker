import { useState } from 'react';
import { findService } from '../lib/catalog';
import { formatShort, todayKey } from '../lib/dates';
import { Icon } from '../lib/icons';
import { parseMoney, toInput } from '../lib/money';
import { nextDue } from '../lib/regulars';
import { actions } from '../lib/store';
import { showToast } from '../lib/toast';
import type { AppData, Frequency, Kind, Regular } from '../lib/types';
import { CategoryPicker, DateField, FrequencyField, KindSwitch, MoneyField, TextField } from './Fields';
import { Sheet } from './Sheet';
import { ServiceLogo } from './Visuals';

interface RegularSheetProps {
  data: AppData;
  regular?: Regular;
  initialKind?: Kind;
  onClose: () => void;
}

/** Add or edit a bill, subscription or income that repeats. */
export function RegularSheet({ data, regular, initialKind = 'expense', onClose }: RegularSheetProps) {
  const today = todayKey();
  const [kind, setKind] = useState<Kind>(regular?.kind ?? initialKind);
  const [name, setName] = useState(regular?.name ?? '');
  const [amount, setAmount] = useState(toInput(regular?.amount ?? null));
  const [categoryId, setCategoryId] = useState(regular?.categoryId ?? '');
  const [frequency, setFrequency] = useState<Frequency>(regular?.frequency ?? 'monthly');
  // When editing, show the next payment date; saving it from there keeps the schedule.
  const [startDate, setStartDate] = useState(regular ? nextDue(regular, regular.postedUntil && regular.postedUntil > today ? regular.postedUntil : today) : today);
  const [tried, setTried] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const service = findService(regular?.serviceId ?? null);
  const categories = data.categories.filter((c) => c.kind === kind && (!c.hidden || c.id === regular?.categoryId));
  const category = categories.find((c) => c.id === categoryId);
  const pence = parseMoney(amount);

  const save = () => {
    setTried(true);
    if (!pence || !category || !name.trim()) return;
    const draft = { kind, name, amount: pence, categoryId: category.id, frequency, startDate, serviceId: regular?.serviceId ?? null };
    if (regular) {
      const sameSchedule = regular.frequency === frequency && startDate === nextDue(regular, regular.postedUntil && regular.postedUntil > today ? regular.postedUntil : today);
      actions.updateRegular(regular.id, sameSchedule ? { ...draft, startDate: regular.startDate } : draft);
      showToast('Saved. Changes apply from the next payment.');
    } else {
      actions.addRegular(draft);
      showToast(startDate <= today ? 'Added, and today’s payment is in your entries.' : `Added. First payment on ${formatShort(startDate)}.`);
    }
    onClose();
  };

  const remove = () => {
    if (!regular) return;
    actions.deleteRegular(regular.id);
    showToast(`${regular.name} stopped. Past payments stay in your entries.`);
    onClose();
  };

  return (
    <Sheet title={regular ? 'Edit regular payment' : kind === 'expense' ? 'Add a regular bill' : 'Add regular income'} onClose={onClose}>
      <form
        className="form"
        onSubmit={(e) => {
          e.preventDefault();
          save();
        }}
      >
        {service ? (
          <div className="service-head">
            <ServiceLogo serviceId={service.id} size="lg" />
            <div>
              <div className="row-title">{service.name}</div>
              <div className="row-sub">{service.plan}</div>
            </div>
          </div>
        ) : (
          !regular && <KindSwitch value={kind} onChange={(k) => (setKind(k), setCategoryId(''))} />
        )}
        <TextField label="Name" value={name} onChange={setName} placeholder={kind === 'expense' ? 'For example Council tax' : 'For example Salary'} error={tried && !name.trim() ? 'Give it a name.' : null} />
        <MoneyField label="Amount each time" value={amount} onChange={setAmount} error={tried && !pence ? 'Enter an amount, like 12.99' : null} />
        <FrequencyField value={frequency} onChange={(v) => v !== 'none' && setFrequency(v)} />
        <DateField label={regular ? 'Next payment' : 'First payment'} value={startDate} onChange={setStartDate} />
        {!regular && startDate < today && <p className="field-hint">Payments due between {formatShort(startDate)} and today are added to your entries straight away.</p>}
        <CategoryPicker categories={categories} value={categoryId} onChange={setCategoryId} />
        {tried && !category && <p className="field-error">Pick a category.</p>}
        {regular && (
          <button type="button" className="btn btn-ghost" onClick={() => (actions.setPaused(regular.id, !regular.paused), onClose())}>
            <Icon name={regular.paused ? 'play' : 'pause'} size={18} /> {regular.paused ? 'Resume payments' : 'Pause payments'}
          </button>
        )}
        <div className="form-actions">
          {regular &&
            (confirmDelete ? (
              <button type="button" className="btn btn-danger" onClick={remove}>
                Yes, stop it
              </button>
            ) : (
              <button type="button" className="btn btn-ghost danger" onClick={() => setConfirmDelete(true)}>
                <Icon name="trash" size={18} /> Stop
              </button>
            ))}
          <button type="submit" className="btn btn-primary grow">
            {regular ? 'Save' : 'Add'}
          </button>
        </div>
      </form>
    </Sheet>
  );
}
