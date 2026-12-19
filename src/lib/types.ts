/** Every amount is a whole number of pence, so sums never pick up rounding errors. */
export type Pence = number;

export type Kind = 'expense' | 'income';

export type Tone = 'violet' | 'yellow' | 'orange' | 'blue' | 'green' | 'pink' | 'grey' | 'teal' | 'red' | 'indigo' | 'brown' | 'lime';

export interface Category {
  id: string;
  name: string;
  kind: Kind;
  icon: string;
  tone: Tone;
  /** Built-in categories can be hidden but not deleted, so old entries keep their name. */
  builtIn: boolean;
  hidden: boolean;
}

export interface Transaction {
  id: string;
  kind: Kind;
  amount: Pence;
  categoryId: string;
  /** Local date, "YYYY-MM-DD". */
  date: string;
  note: string;
  /** Set when the entry was added by a regular payment. */
  regularId: string | null;
}

export type Frequency = 'weekly' | 'monthly' | 'yearly';

/** A bill, subscription or income that repeats, and adds itself to the transactions when due. */
export interface Regular {
  id: string;
  kind: Kind;
  name: string;
  amount: Pence;
  categoryId: string;
  frequency: Frequency;
  /** The first date it is due. Later dates follow from the frequency. */
  startDate: string;
  /** The last due date that has been added as a transaction, or null if none yet. */
  postedUntil: string | null;
  /** A service from the subscription list, for its logo. */
  serviceId: string | null;
  paused: boolean;
}

export type ThemeSetting = 'system' | 'light' | 'dark';

export interface Settings {
  theme: ThemeSetting;
}

export interface AppData {
  version: 1;
  categories: Category[];
  transactions: Transaction[];
  regulars: Regular[];
  /** Monthly budget per expense category id, in pence. */
  budgets: Record<string, Pence>;
  settings: Settings;
}
