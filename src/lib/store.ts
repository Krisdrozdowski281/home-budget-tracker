import { useSyncExternalStore } from 'react';
import { CATEGORY_ICONS, DEFAULT_CATEGORIES, TONES } from './catalog';
import { isDateKey, todayKey } from './dates';
import { postDue } from './regulars';
import type { AppData, Category, Frequency, Kind, Regular, Settings, Tone, Transaction } from './types';

const STORAGE_KEY = 'home-budget:v1';
const MAX_AMOUNT = 100_000_000_00;

export function defaultCategories(): Category[] {
  return DEFAULT_CATEGORIES.map((c) => ({ ...c, builtIn: true, hidden: false }));
}

export function emptyData(): AppData {
  return { version: 1, categories: defaultCategories(), transactions: [], regulars: [], budgets: {}, settings: { theme: 'system' } };
}

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const text = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const isAmount = (v: unknown): v is number => Number.isSafeInteger(v) && (v as number) > 0 && (v as number) <= MAX_AMOUNT;
const isKind = (v: unknown): v is Kind => v === 'expense' || v === 'income';
const FREQUENCIES: Frequency[] = ['weekly', 'monthly', 'yearly'];

/**
 * Turn anything (saved data, an imported backup) into valid app data.
 * Unknown or broken parts are dropped instead of trusted.
 */
export function normalize(raw: unknown): AppData {
  const data = emptyData();
  if (!isRecord(raw)) return data;

  // Built-in categories always exist; a backup can only rename, recolour or hide them.
  const categories = new Map(data.categories.map((c) => [c.id, c]));
  if (Array.isArray(raw.categories)) {
    for (const c of raw.categories) {
      if (!isRecord(c) || typeof c.id !== 'string' || !c.id || c.id.length > 80) continue;
      const builtIn = categories.get(c.id)?.builtIn ?? false;
      const base = categories.get(c.id);
      const name = text(c.name, 40) || base?.name;
      const kind = base?.kind ?? (isKind(c.kind) ? c.kind : null);
      if (!name || !kind) continue;
      categories.set(c.id, {
        id: c.id,
        name,
        kind,
        icon: CATEGORY_ICONS.includes(c.icon as string) ? (c.icon as string) : (base?.icon ?? 'dots'),
        tone: TONES.includes(c.tone as Tone) ? (c.tone as Tone) : (base?.tone ?? 'grey'),
        builtIn,
        hidden: c.hidden === true,
      });
    }
  }
  data.categories = [...categories.values()];
  const categoryKind = new Map(data.categories.map((c) => [c.id, c.kind]));
  const validCategory = (id: unknown, kind: Kind) => (typeof id === 'string' && categoryKind.get(id) === kind ? id : kind === 'expense' ? 'other' : 'other-income');

  const regularIds = new Set<string>();
  if (Array.isArray(raw.regulars)) {
    for (const r of raw.regulars) {
      if (!isRecord(r) || typeof r.id !== 'string' || !r.id || regularIds.has(r.id)) continue;
      if (!isKind(r.kind) || !isAmount(r.amount) || !isDateKey(r.startDate)) continue;
      const name = text(r.name, 60);
      if (!name) continue;
      regularIds.add(r.id);
      data.regulars.push({
        id: r.id,
        kind: r.kind,
        name,
        amount: r.amount,
        categoryId: validCategory(r.categoryId, r.kind),
        frequency: FREQUENCIES.includes(r.frequency as Frequency) ? (r.frequency as Frequency) : 'monthly',
        startDate: r.startDate,
        postedUntil: isDateKey(r.postedUntil) ? r.postedUntil : null,
        serviceId: typeof r.serviceId === 'string' ? r.serviceId.slice(0, 40) : null,
        paused: r.paused === true,
      });
    }
  }

  const ids = new Set<string>();
  if (Array.isArray(raw.transactions)) {
    for (const t of raw.transactions) {
      if (!isRecord(t) || typeof t.id !== 'string' || !t.id || ids.has(t.id)) continue;
      if (!isKind(t.kind) || !isAmount(t.amount) || !isDateKey(t.date)) continue;
      ids.add(t.id);
      data.transactions.push({
        id: t.id,
        kind: t.kind,
        amount: t.amount,
        categoryId: validCategory(t.categoryId, t.kind),
        date: t.date,
        note: text(t.note, 120),
        regularId: typeof t.regularId === 'string' && regularIds.has(t.regularId) ? t.regularId : null,
      });
    }
  }

  if (isRecord(raw.budgets)) {
    for (const [id, amount] of Object.entries(raw.budgets)) {
      if (categoryKind.get(id) === 'expense' && isAmount(amount)) data.budgets[id] = amount;
    }
  }

  if (isRecord(raw.settings) && (raw.settings.theme === 'light' || raw.settings.theme === 'dark')) data.settings.theme = raw.settings.theme;
  return data;
}

export function newId(): string {
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `id-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function load(): AppData {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? normalize(JSON.parse(saved)) : emptyData();
  } catch {
    return emptyData();
  }
}

let data: AppData = typeof localStorage === 'undefined' ? emptyData() : load();
const listeners = new Set<() => void>();

function commit(next: AppData) {
  data = next;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Storage can be full or blocked (private mode). The app keeps working in memory.
  }
  listeners.forEach((l) => l());
}

export function getData(): AppData {
  return data;
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useData(): AppData {
  return useSyncExternalStore(subscribe, getData);
}

export type TransactionDraft = Omit<Transaction, 'id' | 'regularId'>;
export type RegularDraft = Pick<Regular, 'kind' | 'name' | 'amount' | 'categoryId' | 'frequency' | 'startDate' | 'serviceId'>;
export type CategoryDraft = Pick<Category, 'name' | 'kind' | 'icon' | 'tone'>;

const sortByDate = (list: Transaction[]) => [...list].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));

export const actions = {
  /** Add whatever regular payments have come due. Call on start and when the day changes. */
  catchUp(today = todayKey()) {
    const next = postDue(data, today, newId);
    if (next !== data) commit(next);
  },

  addTransaction(draft: TransactionDraft): Transaction {
    const t: Transaction = { ...draft, note: draft.note.trim().slice(0, 120), id: newId(), regularId: null };
    commit({ ...data, transactions: sortByDate([...data.transactions, t]) });
    return t;
  },

  updateTransaction(id: string, draft: TransactionDraft) {
    commit({
      ...data,
      transactions: sortByDate(data.transactions.map((t) => (t.id === id ? { ...t, ...draft, note: draft.note.trim().slice(0, 120) } : t))),
    });
  },

  deleteTransaction(id: string) {
    commit({ ...data, transactions: data.transactions.filter((t) => t.id !== id) });
  },

  /** Put a deleted entry back (for Undo). */
  restoreTransaction(t: Transaction) {
    if (data.transactions.some((x) => x.id === t.id)) return;
    commit({ ...data, transactions: sortByDate([...data.transactions, t]) });
  },

  addRegular(draft: RegularDraft, today = todayKey()): Regular {
    const regular: Regular = { ...draft, name: draft.name.trim().slice(0, 60), id: newId(), postedUntil: null, paused: false };
    commit(postDue({ ...data, regulars: [...data.regulars, regular] }, today, newId));
    return regular;
  },

  /** Changes apply to future payments; entries already added stay as they were. */
  updateRegular(id: string, draft: RegularDraft, today = todayKey()) {
    const regulars = data.regulars.map((r) => {
      if (r.id !== id) return r;
      const scheduleChanged = r.startDate !== draft.startDate || r.frequency !== draft.frequency;
      // A new schedule starts at its first date: the old schedule's entries stay, and dates of the
      // new schedule from its first date up to today are added.
      const postedUntil = scheduleChanged ? null : r.postedUntil;
      return { ...r, ...draft, name: draft.name.trim().slice(0, 60), postedUntil };
    });
    commit(postDue({ ...data, regulars }, today, newId));
  },

  setPaused(id: string, paused: boolean, today = todayKey()) {
    // Resuming does not add the payments missed while paused.
    const regulars = data.regulars.map((r) => (r.id === id ? { ...r, paused, postedUntil: paused ? r.postedUntil : r.postedUntil && r.postedUntil > today ? r.postedUntil : today } : r));
    commit({ ...data, regulars });
  },

  /** Stops the payment. Entries it already added stay, as ordinary entries. */
  deleteRegular(id: string) {
    commit({
      ...data,
      regulars: data.regulars.filter((r) => r.id !== id),
      transactions: data.transactions.map((t) => (t.regularId === id ? { ...t, regularId: null } : t)),
    });
  },

  addCategory(draft: CategoryDraft): Category {
    const category: Category = { ...draft, name: draft.name.trim().slice(0, 40), id: newId(), builtIn: false, hidden: false };
    commit({ ...data, categories: [...data.categories, category] });
    return category;
  },

  updateCategory(id: string, patch: Partial<Pick<Category, 'name' | 'icon' | 'tone' | 'hidden'>>) {
    commit({ ...data, categories: data.categories.map((c) => (c.id === id ? { ...c, ...patch, name: (patch.name ?? c.name).trim().slice(0, 40) || c.name } : c)) });
  },

  /** Only your own categories can be deleted. Their entries move to Other. */
  deleteCategory(id: string) {
    const category = data.categories.find((c) => c.id === id);
    if (!category || category.builtIn) return;
    const fallback = category.kind === 'expense' ? 'other' : 'other-income';
    const budgets = { ...data.budgets };
    delete budgets[id];
    commit({
      ...data,
      categories: data.categories.filter((c) => c.id !== id),
      transactions: data.transactions.map((t) => (t.categoryId === id ? { ...t, categoryId: fallback } : t)),
      regulars: data.regulars.map((r) => (r.categoryId === id ? { ...r, categoryId: fallback } : r)),
      budgets,
    });
  },

  setBudget(categoryId: string, amount: number | null) {
    const budgets = { ...data.budgets };
    if (amount && amount > 0) budgets[categoryId] = amount;
    else delete budgets[categoryId];
    commit({ ...data, budgets });
  },

  updateSettings(patch: Partial<Settings>) {
    commit({ ...data, settings: { ...data.settings, ...patch } });
  },

  importData(raw: unknown) {
    commit(normalize(raw));
  },

  resetAll() {
    commit({ ...emptyData(), settings: data.settings });
  },
};

/** Test helper: replace the in-memory data without saving or notifying. */
export function __setDataForTests(next: AppData) {
  data = next;
}
