import { ThemeToggle } from '../components/ThemeToggle';
import type { ScreenProps } from '../App';
import { CategoryBars, MonthBars } from '../components/Charts';
import { MonthSwitch } from '../components/MonthSwitch';
import { CategoryIcon } from '../components/Visuals';
import { monthOf } from '../lib/dates';
import { Icon } from '../lib/icons';
import { formatMoney } from '../lib/money';
import { budgetRows, byCategory, inMonth, monthSeries } from '../lib/stats';

export function Insights({ data, today, month, setMonth, open, onCategory }: ScreenProps & { onCategory: (id: string) => void }) {
  const list = inMonth(data, month);
  const cats = byCategory(data, list, 'expense');
  const series = monthSeries(data, month, 6);
  const budgets = budgetRows(data, month);

  return (
    <div className="screen">
      <header className="top">
        <h1>Insights</h1>
        <ThemeToggle setting={data.settings.theme} />
      </header>
      <MonthSwitch month={month} onChange={setMonth} latest={monthOf(today)} />

      <section className="card">
        <div className="card-head">
          <h2>Spending by category</h2>
        </div>
        {cats.length ? <CategoryBars rows={cats} onSelect={onCategory} /> : <p className="empty-note">No spending in this month yet.</p>}
      </section>

      <section className="card">
        <div className="card-head">
          <h2>Last 6 months</h2>
        </div>
        <MonthBars key={month} points={series} />
      </section>

      <section className="card">
        <div className="card-head">
          <h2>Budgets</h2>
          <button type="button" className="link-btn" onClick={() => open({ type: 'budgets' })}>
            {budgets.length ? 'Edit' : 'Set budgets'}
          </button>
        </div>
        {budgets.length ? (
          <ul className="budgets">
            {budgets.map((b) => {
              const ratio = b.spent / b.budget;
              const state = ratio > 1 ? 'over' : ratio >= 0.85 ? 'near' : 'ok';
              const left = b.budget - b.spent;
              return (
                <li key={b.category.id} className={`budget ${state}`}>
                  <div className="budget-top">
                    <CategoryIcon category={b.category} size="sm" />
                    <span className="grow row-title">{b.category.name}</span>
                    <span className="budget-nums">
                      <strong>{formatMoney(b.spent)}</strong> of {formatMoney(b.budget)}
                    </span>
                  </div>
                  <div className="budget-track" role="progressbar" aria-label={`${b.category.name} budget`} aria-valuemin={0} aria-valuemax={b.budget} aria-valuenow={Math.min(b.spent, b.budget)} aria-valuetext={`${formatMoney(b.spent)} of ${formatMoney(b.budget)}`}>
                    <span style={{ width: `${Math.min(100, ratio * 100)}%` }} />
                  </div>
                  <p className="budget-note">
                    {state === 'over' && <Icon name="arrowUp" size={14} strokeWidth={2.6} />}
                    {state === 'over' ? `Over by ${formatMoney(-left)}` : state === 'near' ? `Nearly there: ${formatMoney(left)} left` : `${formatMoney(left)} left`}
                  </p>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="empty-note">Set a monthly limit for groceries, takeaway or anything else, and see how close you are.</p>
        )}
      </section>
    </div>
  );
}
