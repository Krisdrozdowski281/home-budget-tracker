import { ThemeToggle } from '../components/ThemeToggle';
import type { ScreenProps } from '../App';
import { MonthSwitch } from '../components/MonthSwitch';
import type { Tab } from '../components/NavBar';
import { CategoryIcon, ServiceLogo } from '../components/Visuals';
import { addDays, daysBetween, endOfMonth, formatShort, monthOf } from '../lib/dates';
import { Icon } from '../lib/icons';
import { formatMoney, formatSigned, formatWhole } from '../lib/money';
import { upcoming } from '../lib/regulars';
import { billsDue, byCategory, inMonth, totals } from '../lib/stats';

function dueLabel(today: string, date: string): string {
  const days = daysBetween(today, date);
  if (days <= 0) return 'Today';
  if (days === 1) return 'Tomorrow';
  if (days <= 6) return `In ${days} days`;
  return formatShort(date);
}

export function Overview({ data, today, month, setMonth, open, onCategory, onTab }: ScreenProps & { onCategory: (id: string) => void; onTab: (tab: Tab) => void }) {
  const list = inMonth(data, month);
  const { income, expense } = totals(list);
  const isNow = month === monthOf(today);
  const due = billsDue(data, today);
  const cats = byCategory(data, list, 'expense');
  const next = upcoming(data, today, addDays(today, 45)).slice(0, 4);
  const recent = list.slice(0, 5);
  const categoryOf = (id: string) => data.categories.find((c) => c.id === id);
  const firstRun = !data.transactions.length && !data.regulars.length;

  return (
    <div className="screen">
      <header className="top">
        <h1>Overview</h1>
        <div className="top-actions">
          <ThemeToggle setting={data.settings.theme} />
          <button type="button" className="icon-btn" aria-label="Settings" onClick={() => onTab('settings')}>
            <Icon name="gear" />
          </button>
        </div>
      </header>
      <MonthSwitch month={month} onChange={setMonth} latest={monthOf(today)} />

      <div className="stat-row">
        <section className="card stat">
          <h2 className="stat-label">{isNow ? 'Left this month' : 'Left over'}</h2>
          <p className={`stat-value${income - expense < 0 ? ' neg' : ''}`}>{formatWhole(income - expense)}</p>
          <p className="stat-sub">
            <span className="pos">+{formatWhole(income)}</span> <span className="neg">{'\u2212'}{formatWhole(expense)}</span>
          </p>
        </section>
        {isNow ? (
          <button type="button" className="card stat stat-btn" onClick={() => onTab('bills')}>
            <span className="stat-label">Bills still due</span>
            <span className="stat-value">{formatWhole(due.total)}</span>
            <span className="stat-sub">{due.count ? `${due.count} before ${formatShort(endOfMonth(today))}` : 'Nothing else this month'}</span>
          </button>
        ) : (
          <section className="card stat">
            <h2 className="stat-label">Entries</h2>
            <p className="stat-value">{list.length}</p>
            <p className="stat-sub">in this month</p>
          </section>
        )}
      </div>

      <button type="button" className="btn btn-primary block big" onClick={() => open({ type: 'entry' })}>
        <Icon name="plus" size={20} strokeWidth={2.4} /> Add income or expense
      </button>

      {firstRun && (
        <section className="card welcome">
          <h2>Get started</h2>
          <p>Add your regular bills and subscriptions once. They add themselves every month, so you only type the day-to-day spending.</p>
          <div className="welcome-actions">
            <button type="button" className="btn btn-secondary" onClick={() => open({ type: 'services' })}>
              Pick subscriptions
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => open({ type: 'regular' })}>
              Add rent or a bill
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => open({ type: 'regular', kind: 'income' })}>
              Add your pay
            </button>
          </div>
        </section>
      )}

      <section className="card">
        <div className="card-head">
          <h2>Where it went</h2>
          <span className="muted">{formatMoney(expense)}</span>
        </div>
        {cats.length ? (
          <div className="tile-grid">
            {cats.slice(0, 8).map((r) => (
              <button key={r.category.id} type="button" className="tile" onClick={() => onCategory(r.category.id)}>
                <CategoryIcon category={r.category} size="lg" />
                <span className="tile-name">{r.category.name}</span>
                <span className="tile-value">{formatWhole(r.total)}</span>
              </button>
            ))}
          </div>
        ) : (
          <p className="empty-note">No spending in this month yet.</p>
        )}
        {cats.length > 8 && (
          <button type="button" className="link-btn" onClick={() => onTab('insights')}>
            All {cats.length} categories
          </button>
        )}
      </section>

      {isNow && (
        <section className="card list-card">
          <div className="card-head">
            <h2>Up next</h2>
            <button type="button" className="link-btn" onClick={() => open({ type: 'services' })}>
              Add subscription
            </button>
          </div>
          {next.length ? (
            <ul>
              {next.map(({ regular, date }) => (
                <li key={`${regular.id}-${date}`}>
                  <button type="button" className="row" onClick={() => open({ type: 'regular', regular })}>
                    <ServiceLogo serviceId={regular.serviceId} category={categoryOf(regular.categoryId)} />
                    <span className="grow">
                      <span className="row-title">{regular.name}</span>
                      <span className={`row-sub${daysBetween(today, date) <= 2 ? ' soon' : ''}`}>{dueLabel(today, date)}</span>
                    </span>
                    <span className={`row-amount${regular.kind === 'income' ? ' pos' : ''}`}>{formatSigned(regular.amount, regular.kind)}</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="empty-note">Nothing due in the next 45 days.</p>
          )}
        </section>
      )}

      {recent.length > 0 && (
        <section className="card list-card">
          <div className="card-head">
            <h2>Recent</h2>
            <button type="button" className="link-btn" onClick={() => onTab('activity')}>
              See all
            </button>
          </div>
          <ul>
            {recent.map((t) => {
              const regular = t.regularId ? data.regulars.find((r) => r.id === t.regularId) : undefined;
              const category = categoryOf(t.categoryId);
              return (
                <li key={t.id}>
                  <button type="button" className="row" onClick={() => open({ type: 'entry', entry: t })}>
                    <ServiceLogo serviceId={regular?.serviceId ?? null} category={category} />
                    <span className="grow">
                      <span className="row-title">{t.note || category?.name || 'Entry'}</span>
                      <span className="row-sub">
                        {category?.name} · {formatShort(t.date)}
                      </span>
                    </span>
                    <span className={`row-amount${t.kind === 'income' ? ' pos' : ''}`}>{formatSigned(t.amount, t.kind)}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}
