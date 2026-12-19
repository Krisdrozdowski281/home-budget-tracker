import { ThemeToggle } from '../components/ThemeToggle';
import { useState } from 'react';
import type { ScreenProps } from '../App';
import { MonthSwitch } from '../components/MonthSwitch';
import { ServiceLogo } from '../components/Visuals';
import { formatLong, monthOf } from '../lib/dates';
import { Icon } from '../lib/icons';
import { formatMoney, formatSigned } from '../lib/money';
import { inMonth, totals } from '../lib/stats';
import type { Kind, Transaction } from '../lib/types';

type Filter = 'all' | Kind;

export function Activity({ data, today, month, setMonth, open, categoryFilter, setCategoryFilter }: ScreenProps & { categoryFilter: string | null; setCategoryFilter: (id: string | null) => void }) {
  const [filter, setFilter] = useState<Filter>('all');
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();
  const categoryOf = (id: string) => data.categories.find((c) => c.id === id);
  const filterCategory = categoryFilter ? categoryOf(categoryFilter) : undefined;

  // Searching looks through every month; otherwise the list shows the chosen month.
  const source = q ? [...data.transactions].sort((a, b) => (a.date < b.date ? 1 : -1)) : inMonth(data, month);
  const list = source.filter(
    (t) =>
      (filter === 'all' || t.kind === filter) &&
      (!categoryFilter || t.categoryId === categoryFilter) &&
      (!q || t.note.toLowerCase().includes(q) || (categoryOf(t.categoryId)?.name.toLowerCase().includes(q) ?? false)),
  );
  const sum = totals(list);

  const days: [string, Transaction[]][] = [];
  for (const t of list) {
    const last = days[days.length - 1];
    if (last && last[0] === t.date) last[1].push(t);
    else days.push([t.date, [t]]);
  }

  return (
    <div className="screen">
      <header className="top">
        <h1>Activity</h1>
        <ThemeToggle setting={data.settings.theme} />
      </header>
      {!q && <MonthSwitch month={month} onChange={setMonth} latest={monthOf(today)} />}

      <label className="search">
        <Icon name="search" size={18} />
        <span className="visually-hidden">Search all entries</span>
        <input type="search" value={query} placeholder="Search all entries" onChange={(e) => setQuery(e.target.value)} />
      </label>

      <div className="chips" role="group" aria-label="Show">
        {(['all', 'expense', 'income'] as const).map((f) => (
          <button key={f} type="button" className="chip" aria-pressed={filter === f} onClick={() => setFilter(f)}>
            {f === 'all' ? 'All' : f === 'expense' ? 'Spending' : 'Income'}
          </button>
        ))}
        {filterCategory && (
          <button type="button" className="chip" aria-pressed="true" onClick={() => setCategoryFilter(null)} aria-label={`Showing ${filterCategory.name} only. Show all categories`}>
            {filterCategory.name} <Icon name="close" size={14} />
          </button>
        )}
      </div>

      <p className="summary-line">
        {list.length} {list.length === 1 ? 'entry' : 'entries'}
        {sum.expense > 0 && <> · spent {formatMoney(sum.expense)}</>}
        {sum.income > 0 && <> · received {formatMoney(sum.income)}</>}
      </p>

      {days.length ? (
        days.map(([date, items]) => (
          <section key={date} className="card list-card day-card">
            <h2 className="day-title">{formatLong(date)}</h2>
            <ul>
              {items.map((t) => {
                const category = categoryOf(t.categoryId);
                const regular = t.regularId ? data.regulars.find((r) => r.id === t.regularId) : undefined;
                return (
                  <li key={t.id}>
                    <button type="button" className="row" onClick={() => open({ type: 'entry', entry: t })}>
                      <ServiceLogo serviceId={regular?.serviceId ?? null} category={category} />
                      <span className="grow">
                        <span className="row-title">{t.note || category?.name || 'Entry'}</span>
                        <span className="row-sub">
                          {category?.name}
                          {regular ? ' · regular' : ''}
                        </span>
                      </span>
                      <span className={`row-amount${t.kind === 'income' ? ' pos' : ''}`}>{formatSigned(t.amount, t.kind)}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        ))
      ) : (
        <div className="card empty">
          <p>{q ? `Nothing matches “${query}”.` : 'No entries here yet.'}</p>
          {!q && (
            <button type="button" className="btn btn-primary" onClick={() => open({ type: 'entry' })}>
              <Icon name="plus" size={18} /> Add an entry
            </button>
          )}
        </div>
      )}
    </div>
  );
}
