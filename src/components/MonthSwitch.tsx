import { addMonths, formatMonth } from '../lib/dates';
import { Icon } from '../lib/icons';

/** "‹ December 2026 ›". month is "YYYY-MM". */
export function MonthSwitch({ month, onChange, latest }: { month: string; onChange: (month: string) => void; latest: string }) {
  const step = (n: number) => onChange(addMonths(`${month}-01`, n).slice(0, 7));
  return (
    <div className="month-switch" role="group" aria-label="Month">
      <button type="button" className="icon-btn small" aria-label="Previous month" onClick={() => step(-1)}>
        <Icon name="left" size={18} />
      </button>
      <span className="month-label" aria-live="polite">
        {formatMonth(`${month}-01`)}
      </span>
      <button type="button" className="icon-btn small" aria-label="Next month" onClick={() => step(1)} disabled={month >= latest}>
        <Icon name="right" size={18} />
      </button>
    </div>
  );
}
