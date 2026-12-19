import { ThemeToggle } from '../components/ThemeToggle';
import type { ScreenProps } from '../App';
import { ServiceLogo } from '../components/Visuals';
import { formatShort } from '../lib/dates';
import { Icon } from '../lib/icons';
import { formatMoney } from '../lib/money';
import { describeFrequency, monthlyCost, nextDue } from '../lib/regulars';
import type { Regular } from '../lib/types';

/** Regular payments: subscriptions (with logos), bills and income. */
export function Bills({ data, today, open }: ScreenProps) {
  const active = data.regulars.filter((r) => !r.paused);
  const out = active.filter((r) => r.kind === 'expense').reduce((s, r) => s + monthlyCost(r), 0);
  const inc = active.filter((r) => r.kind === 'income').reduce((s, r) => s + monthlyCost(r), 0);
  const isSub = (r: Regular) => r.kind === 'expense' && r.categoryId === 'subscriptions';
  const subs = data.regulars.filter(isSub);
  const bills = data.regulars.filter((r) => r.kind === 'expense' && !isSub(r));
  const income = data.regulars.filter((r) => r.kind === 'income');
  const subsCost = subs.filter((r) => !r.paused).reduce((s, r) => s + monthlyCost(r), 0);
  const categoryOf = (id: string) => data.categories.find((c) => c.id === id);

  const section = (title: string, list: Regular[], note?: string) =>
    list.length > 0 && (
      <section className="card list-card">
        <div className="card-head">
          <h2>{title}</h2>
          {note && <span className="muted">{note}</span>}
        </div>
        <ul>
          {[...list]
            .sort((a, b) => Number(a.paused) - Number(b.paused) || monthlyCost(b) - monthlyCost(a))
            .map((r) => {
              const next = nextDue(r, r.postedUntil && r.postedUntil > today ? r.postedUntil : today);
              return (
                <li key={r.id}>
                  <button type="button" className={`row${r.paused ? ' paused' : ''}`} onClick={() => open({ type: 'regular', regular: r })}>
                    <ServiceLogo serviceId={r.serviceId} category={categoryOf(r.categoryId)} />
                    <span className="grow">
                      <span className="row-title">{r.name}</span>
                      <span className="row-sub">{r.paused ? 'Paused' : `Next ${formatShort(next)} · ${describeFrequency(r.frequency)}`}</span>
                    </span>
                    <span className={`row-amount${r.kind === 'income' ? ' pos' : ''}`}>{formatMoney(r.amount)}</span>
                  </button>
                </li>
              );
            })}
        </ul>
      </section>
    );

  return (
    <div className="screen">
      <header className="top">
        <h1>Bills</h1>
        <ThemeToggle setting={data.settings.theme} />
      </header>

      <div className="stat-row">
        <section className="card stat">
          <h2 className="stat-label">Going out each month</h2>
          <p className="stat-value">{formatMoney(out)}</p>
          <p className="stat-sub">{formatMoney(out * 12)} a year</p>
        </section>
        <section className="card stat">
          <h2 className="stat-label">Coming in each month</h2>
          <p className="stat-value pos">{formatMoney(inc)}</p>
          <p className="stat-sub">from regular income</p>
        </section>
      </div>

      <div className="button-pair">
        <button type="button" className="btn btn-primary" onClick={() => open({ type: 'services' })}>
          <Icon name="plus" size={18} /> Subscription
        </button>
        <button type="button" className="btn btn-secondary" onClick={() => open({ type: 'regular' })}>
          <Icon name="plus" size={18} /> Bill
        </button>
        <button type="button" className="btn btn-secondary" onClick={() => open({ type: 'regular', kind: 'income' })}>
          <Icon name="plus" size={18} /> Income
        </button>
      </div>

      {section('Subscriptions', subs, subs.length ? `${formatMoney(subsCost)} a month` : undefined)}
      {section('Bills', bills)}
      {section('Income', income)}

      {!data.regulars.length && (
        <div className="card empty">
          <p>Add rent, council tax, energy, broadband, subscriptions and your pay once. Each one adds itself to your entries when it is due.</p>
        </div>
      )}
    </div>
  );
}
