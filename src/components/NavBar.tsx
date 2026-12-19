import { Icon } from '../lib/icons';

export type Tab = 'overview' | 'activity' | 'bills' | 'insights' | 'settings';

const TABS: [Tab, string, string][] = [
  ['overview', 'Overview', 'overview'],
  ['activity', 'Activity', 'list'],
  ['bills', 'Bills', 'repeat'],
  ['insights', 'Insights', 'chart'],
];

export function NavBar({ tab, onChange, onAdd }: { tab: Tab; onChange: (tab: Tab) => void; onAdd: () => void }) {
  const item = ([id, label, icon]: [Tab, string, string]) => (
    <button key={id} type="button" className="nav-item" aria-current={tab === id ? 'page' : undefined} onClick={() => onChange(id)}>
      <Icon name={icon} size={22} />
      <span>{label}</span>
    </button>
  );
  return (
    <nav className="nav" aria-label="Main">
      {TABS.slice(0, 2).map(item)}
      <button type="button" className="nav-add" aria-label="Add income or expense" onClick={onAdd}>
        <Icon name="plus" size={26} strokeWidth={2.4} />
      </button>
      {TABS.slice(2).map(item)}
    </nav>
  );
}
