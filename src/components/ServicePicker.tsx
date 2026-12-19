import { useMemo, useState } from 'react';
import { SERVICE_GROUPS, SERVICES, type Service } from '../lib/catalog';
import { todayKey } from '../lib/dates';
import { Icon } from '../lib/icons';
import { formatMoney, parseMoney, toInput } from '../lib/money';
import { actions } from '../lib/store';
import { showToast } from '../lib/toast';
import type { AppData } from '../lib/types';
import { DateField, MoneyField } from './Fields';
import { Sheet } from './Sheet';
import { ServiceLogo } from './Visuals';

interface Choice {
  service: Service;
  amount: string;
  startDate: string;
}

/** Pick subscriptions and bills from a list of popular UK services, then confirm price and date for each. */
export function ServicePicker({ data, onClose, onCustom }: { data: AppData; onClose: () => void; onCustom: () => void }) {
  const [query, setQuery] = useState('');
  const [picked, setPicked] = useState<string[]>([]);
  const [step, setStep] = useState<'pick' | 'confirm'>('pick');
  const [choices, setChoices] = useState<Choice[]>([]);
  const [tried, setTried] = useState(false);

  const have = new Set(data.regulars.map((r) => r.serviceId).filter(Boolean));
  const q = query.trim().toLowerCase();
  const groups = useMemo(
    () =>
      SERVICE_GROUPS.map((group) => ({
        group,
        items: SERVICES.filter((s) => s.group === group && (!q || s.name.toLowerCase().includes(q) || s.group.toLowerCase().includes(q))),
      })).filter((g) => g.items.length),
    [q],
  );

  const toggle = (id: string) => setPicked((list) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]));
  const pickedTotal = picked.reduce((sum, id) => sum + (SERVICES.find((s) => s.id === id)?.price ?? 0), 0);

  const next = () => {
    const today = todayKey();
    setChoices(picked.map((id) => {
      const service = SERVICES.find((s) => s.id === id)!;
      return { service, amount: toInput(service.price), startDate: today };
    }));
    setStep('confirm');
  };

  const update = (id: string, patch: Partial<Choice>) => setChoices((list) => list.map((c) => (c.service.id === id ? { ...c, ...patch } : c)));

  const save = () => {
    setTried(true);
    if (choices.some((c) => !parseMoney(c.amount))) return;
    for (const c of choices) {
      actions.addRegular({ kind: 'expense', name: c.service.name, amount: parseMoney(c.amount)!, categoryId: c.service.categoryId, frequency: 'monthly', startDate: c.startDate, serviceId: c.service.id });
    }
    showToast(choices.length === 1 ? `${choices[0].service.name} added.` : `${choices.length} subscriptions added.`);
    onClose();
  };

  if (step === 'confirm') {
    return (
      <Sheet title="Check the details" onClose={onClose}>
        <form
          className="form"
          onSubmit={(e) => {
            e.preventDefault();
            save();
          }}
        >
          <p className="field-hint">Prices are typical UK monthly prices. Change them to match your bill, and pick the date of the next payment.</p>
          {choices.map((c) => (
            <section key={c.service.id} className="confirm-card">
              <div className="service-head">
                <ServiceLogo serviceId={c.service.id} size="lg" />
                <div>
                  <div className="row-title">{c.service.name}</div>
                  <div className="row-sub">{c.service.plan}</div>
                </div>
              </div>
              <div className="two-col">
                <MoneyField label="Monthly price" value={c.amount} onChange={(amount) => update(c.service.id, { amount })} error={tried && !parseMoney(c.amount) ? 'Enter the price' : null} />
                <DateField label="Next payment" value={c.startDate} onChange={(startDate) => update(c.service.id, { startDate })} />
              </div>
            </section>
          ))}
          <div className="form-actions">
            <button type="button" className="btn btn-ghost" onClick={() => setStep('pick')}>
              <Icon name="left" size={18} /> Back
            </button>
            <button type="submit" className="btn btn-primary grow">
              {choices.length === 1 ? 'Add subscription' : `Add ${choices.length} subscriptions`}
            </button>
          </div>
        </form>
      </Sheet>
    );
  }

  return (
    <Sheet title="Add subscriptions" onClose={onClose}>
      <label className="search">
        <Icon name="search" size={18} />
        <span className="visually-hidden">Search services</span>
        <input type="search" value={query} placeholder="Search Netflix, Spotify, ChatGPT…" onChange={(e) => setQuery(e.target.value)} />
      </label>
      <div className="picker">
        {groups.map(({ group, items }) => (
          <section key={group} className="picker-group">
            <h3 className="group-title">{group}</h3>
            <ul className="card list-card">
              {items.map((s) => {
                const on = picked.includes(s.id);
                return (
                  <li key={s.id}>
                    <button type="button" className="pick-row" aria-pressed={on} onClick={() => toggle(s.id)}>
                      <ServiceLogo serviceId={s.id} />
                      <span className="grow">
                        <span className="row-title">{s.name}</span>
                        <span className="row-sub">
                          {s.price === null ? s.plan : `${s.plan} · ${formatMoney(s.price)} a month`}
                          {have.has(s.id) ? ' · already added' : ''}
                        </span>
                      </span>
                      <span className={`tick${on ? ' on' : ''}`} aria-hidden="true">
                        {on && <Icon name="check" size={16} strokeWidth={3} />}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
        {!groups.length && <p className="empty-note">Nothing called “{query}” in the list. Add it yourself below.</p>}
        <button type="button" className="btn btn-ghost" onClick={onCustom}>
          <Icon name="plus" size={18} /> Something else? Add your own
        </button>
      </div>
      <div className="sheet-footer">
        <button type="button" className="btn btn-primary block" disabled={!picked.length} onClick={next}>
          {picked.length
            ? `Next: ${picked.length} ${picked.length === 1 ? 'subscription' : 'subscriptions'}${pickedTotal ? ` · ${formatMoney(pickedTotal)} a month` : ''}`
            : 'Tick the ones you pay for'}
        </button>
      </div>
    </Sheet>
  );
}
