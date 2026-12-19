import { useCallback, useEffect, useRef, useState } from 'react';
import { App as CapApp } from '@capacitor/app';
import { BudgetSheet } from './components/BudgetSheet';
import { EntrySheet } from './components/EntrySheet';
import { NavBar, type Tab } from './components/NavBar';
import { RegularSheet } from './components/RegularSheet';
import { ServicePicker } from './components/ServicePicker';
import { Toasts } from './components/Toasts';
import { monthOf, todayKey } from './lib/dates';
import { isNative } from './lib/files';
import { actions, useData } from './lib/store';
import { useTheme } from './lib/theme';
import type { Kind, Regular, Transaction } from './lib/types';
import { Activity } from './screens/Activity';
import { Bills } from './screens/Bills';
import { Insights } from './screens/Insights';
import { Overview } from './screens/Overview';
import { Settings } from './screens/Settings';

export type SheetState =
  | { type: 'entry'; entry?: Transaction; kind?: Kind }
  | { type: 'regular'; regular?: Regular; kind?: Kind }
  | { type: 'services' }
  | { type: 'budgets' }
  | null;

/** Today's date key, updated when the day changes or the app comes back to the front. */
function useToday(): string {
  const [today, setToday] = useState(todayKey);
  useEffect(() => {
    const check = () => setToday(todayKey());
    const timer = setInterval(check, 60_000);
    document.addEventListener('visibilitychange', check);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', check);
    };
  }, []);
  return today;
}

export function App() {
  const data = useData();
  const today = useToday();
  const [tab, setTab] = useState<Tab>('overview');
  const [month, setMonth] = useState(monthOf(today));
  const [sheet, setSheet] = useState<SheetState>(null);
  const [categoryFilter, setCategoryFilter] = useState<string | null>(null);
  useTheme(data.settings.theme);

  // Regular payments add themselves when they come due.
  useEffect(() => actions.catchUp(today), [today]);

  const lastToday = useRef(today);
  useEffect(() => {
    // When a new month starts while the app is open, follow it if it was showing the old month.
    if (monthOf(lastToday.current) !== monthOf(today)) setMonth((m) => (m === monthOf(lastToday.current) ? monthOf(today) : m));
    lastToday.current = today;
  }, [today]);

  const go = useCallback((next: Tab) => {
    setTab(next);
    if (next !== 'activity') setCategoryFilter(null);
    window.scrollTo({ top: 0 });
  }, []);

  // Android back button: close the open sheet, then go back to Overview, then leave the app.
  const state = useRef({ sheet, tab });
  state.current = { sheet, tab };
  useEffect(() => {
    if (!isNative) return;
    const handle = CapApp.addListener('backButton', () => {
      if (state.current.sheet) setSheet(null);
      else if (state.current.tab !== 'overview') go('overview');
      else CapApp.exitApp();
    });
    return () => {
      handle.then((h) => h.remove());
    };
  }, [go]);

  const close = () => setSheet(null);
  const openCategory = (id: string) => {
    setCategoryFilter(id);
    setTab('activity');
    window.scrollTo({ top: 0 });
  };
  const screenProps = { data, today, month, setMonth, open: setSheet };

  return (
    <div className="app">
      <main className="main">
        {tab === 'overview' && <Overview {...screenProps} onCategory={openCategory} onTab={go} />}
        {tab === 'activity' && <Activity {...screenProps} categoryFilter={categoryFilter} setCategoryFilter={setCategoryFilter} />}
        {tab === 'bills' && <Bills {...screenProps} />}
        {tab === 'insights' && <Insights {...screenProps} onCategory={openCategory} />}
        {tab === 'settings' && <Settings data={data} today={today} />}
      </main>
      <NavBar tab={tab} onChange={go} onAdd={() => setSheet({ type: 'entry' })} />
      {sheet?.type === 'entry' && <EntrySheet data={data} entry={sheet.entry} initialKind={sheet.kind} onClose={close} />}
      {sheet?.type === 'regular' && <RegularSheet data={data} regular={sheet.regular} initialKind={sheet.kind} onClose={close} />}
      {sheet?.type === 'services' && <ServicePicker data={data} onClose={close} onCustom={() => setSheet({ type: 'regular' })} />}
      {sheet?.type === 'budgets' && <BudgetSheet data={data} month={month} onClose={close} />}
      <Toasts />
    </div>
  );
}

export interface ScreenProps {
  data: ReturnType<typeof useData>;
  today: string;
  /** "YYYY-MM" */
  month: string;
  setMonth: (month: string) => void;
  open: (sheet: SheetState) => void;
}
