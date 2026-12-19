import { useState } from 'react';
import { formatMonthShort } from '../lib/dates';
import { Icon } from '../lib/icons';
import { formatMoney, formatWhole } from '../lib/money';
import type { CategoryTotal, MonthPoint } from '../lib/stats';
import { CategoryIcon } from './Visuals';

/** Spending per category as a ranked bar list. Each row opens that category's entries. */
export function CategoryBars({ rows, onSelect }: { rows: CategoryTotal[]; onSelect?: (categoryId: string) => void }) {
  const max = Math.max(1, ...rows.map((r) => r.total));
  const sum = rows.reduce((s, r) => s + r.total, 0);
  return (
    <ul className="cat-bars">
      {rows.map((r) => {
        const share = sum ? Math.round((r.total / sum) * 100) : 0;
        return (
          <li key={r.category.id}>
            <button type="button" className="cat-bar-row" onClick={() => onSelect?.(r.category.id)} aria-label={`${r.category.name}: ${formatMoney(r.total)}, ${share}% of spending, ${r.count} ${r.count === 1 ? 'entry' : 'entries'}`}>
              <CategoryIcon category={r.category} size="sm" />
              <span className="cat-bar-body">
                <span className="cat-bar-top">
                  <span className="cat-bar-name">{r.category.name}</span>
                  <span className="cat-bar-value">{formatMoney(r.total)}</span>
                </span>
                <span className="cat-bar-track" aria-hidden="true">
                  <span className="cat-bar-fill" style={{ width: `${Math.max(2, (r.total / max) * 100)}%` }} />
                </span>
              </span>
              <span className="cat-bar-share" aria-hidden="true">
                {share}%
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

const W = 340;
const H = 168;
const TOP = 16;
const BOTTOM = 24;
const LEFT = 4;

/** Income and spending per month as paired bars, with a tap/hover readout and a table view. */
export function MonthBars({ points }: { points: MonthPoint[] }) {
  const [active, setActive] = useState(points.length - 1);
  const [asTable, setAsTable] = useState(false);
  const max = Math.max(1, ...points.flatMap((p) => [p.income, p.expense]));
  const plotH = H - TOP - BOTTOM;
  const slot = (W - LEFT) / points.length;
  const barW = Math.min(18, (slot - 14) / 2);
  const y = (v: number) => TOP + plotH - (v / max) * plotH;
  const current = points[Math.min(active, points.length - 1)];

  return (
    <div className="month-bars">
      <div className="chart-head">
        <div className="legend" aria-hidden="true">
          <span>
            <i className="swatch s-income" /> Income
          </span>
          <span>
            <i className="swatch s-spend" /> Spending
          </span>
        </div>
        <button type="button" className="chip-btn" aria-pressed={asTable} onClick={() => setAsTable((t) => !t)}>
          <Icon name={asTable ? 'chart' : 'table'} size={16} /> {asTable ? 'Chart' : 'Table'}
        </button>
      </div>

      {asTable ? (
        <table className="data-table">
          <caption className="visually-hidden">Income and spending by month</caption>
          <thead>
            <tr>
              <th scope="col">Month</th>
              <th scope="col">Income</th>
              <th scope="col">Spending</th>
              <th scope="col">Left over</th>
            </tr>
          </thead>
          <tbody>
            {points.map((p) => (
              <tr key={p.month}>
                <th scope="row">{formatMonthShort(`${p.month}-01`)}</th>
                <td>{formatMoney(p.income)}</td>
                <td>{formatMoney(p.expense)}</td>
                <td className={p.income - p.expense < 0 ? 'neg' : ''}>{formatMoney(p.income - p.expense)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <>
          <div className="readout" aria-live="polite">
            <span className="readout-month">{formatMonthShort(`${current.month}-01`)}</span>
            <span>
              <i className="swatch s-income" /> {formatWhole(current.income)}
            </span>
            <span>
              <i className="swatch s-spend" /> {formatWhole(current.expense)}
            </span>
            <span className={current.income - current.expense < 0 ? 'neg' : 'muted'}>Left {formatWhole(current.income - current.expense)}</span>
          </div>
          <svg viewBox={`0 0 ${W} ${H}`} className="bars-svg" role="img" aria-label={`Income and spending for the last ${points.length} months. Use the Table button for the numbers.`}>
            <line x1={0} x2={W} y1={TOP} y2={TOP} className="grid" />
            <text x={W} y={TOP - 5} className="axis-text" textAnchor="end">
              {formatWhole(max)}
            </text>
            {points.map((p, i) => {
              const x0 = LEFT + i * slot + (slot - barW * 2 - 2) / 2;
              const on = i === active;
              return (
                <g key={p.month} className={on ? 'bar-group on' : 'bar-group'} onPointerEnter={() => setActive(i)} onClick={() => setActive(i)}>
                  <rect x={LEFT + i * slot} y={0} width={slot} height={H} className="hit" />
                  {on && <rect x={LEFT + i * slot + 2} y={TOP - 2} width={slot - 4} height={plotH + 2} rx={8} className="bar-hover" />}
                  <Bar x={x0} w={barW} top={y(p.income)} base={TOP + plotH} className="b-income" />
                  <Bar x={x0 + barW + 2} w={barW} top={y(p.expense)} base={TOP + plotH} className="b-spend" />
                  <text x={LEFT + i * slot + slot / 2} y={H - 6} textAnchor="middle" className={on ? 'axis-text strong' : 'axis-text'}>
                    {formatMonthShort(`${p.month}-01`)}
                  </text>
                </g>
              );
            })}
            <line x1={0} x2={W} y1={TOP + plotH} y2={TOP + plotH} className="baseline" />
          </svg>
        </>
      )}
    </div>
  );
}

/** A bar with a rounded data end (top) and a square foot on the baseline. */
function Bar({ x, w, top, base, className }: { x: number; w: number; top: number; base: number; className: string }) {
  const h = base - top;
  if (h <= 0.5) return null;
  const r = Math.min(4, w / 2, h);
  const d = `M${x},${base} V${top + r} Q${x},${top} ${x + r},${top} H${x + w - r} Q${x + w},${top} ${x + w},${top + r} V${base} Z`;
  return <path d={d} className={className} />;
}
