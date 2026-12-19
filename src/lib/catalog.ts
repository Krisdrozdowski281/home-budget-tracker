import type { Category, Pence, Tone } from './types';

/** Built-in categories. Their ids are stable: saved entries and backups point at them. */
export const DEFAULT_CATEGORIES: Omit<Category, 'builtIn' | 'hidden'>[] = [
  { id: 'rent', name: 'Rent', kind: 'expense', icon: 'home', tone: 'violet' },
  { id: 'gas', name: 'Gas', kind: 'expense', icon: 'flame', tone: 'orange' },
  { id: 'electricity', name: 'Electricity', kind: 'expense', icon: 'bolt', tone: 'yellow' },
  { id: 'water', name: 'Water', kind: 'expense', icon: 'drop', tone: 'blue' },
  { id: 'council-tax', name: 'Council tax', kind: 'expense', icon: 'building', tone: 'indigo' },
  { id: 'broadband', name: 'WiFi & broadband', kind: 'expense', icon: 'wifi', tone: 'blue' },
  { id: 'phone', name: 'Phone', kind: 'expense', icon: 'phone', tone: 'teal' },
  { id: 'credit-card', name: 'Credit card bills', kind: 'expense', icon: 'card', tone: 'red' },
  { id: 'other-bills', name: 'Other bills', kind: 'expense', icon: 'receipt', tone: 'grey' },
  { id: 'insurance', name: 'Insurance', kind: 'expense', icon: 'shield', tone: 'indigo' },
  { id: 'petrol', name: 'Petrol', kind: 'expense', icon: 'fuel', tone: 'brown' },
  { id: 'parking', name: 'Car parking', kind: 'expense', icon: 'parking', tone: 'teal' },
  { id: 'fines', name: 'Fines', kind: 'expense', icon: 'ticket', tone: 'red' },
  { id: 'transport', name: 'Transport', kind: 'expense', icon: 'bus', tone: 'lime' },
  { id: 'groceries', name: 'Groceries', kind: 'expense', icon: 'cart', tone: 'green' },
  { id: 'takeaway', name: 'Takeaway', kind: 'expense', icon: 'takeaway', tone: 'pink' },
  { id: 'shopping', name: 'Shopping', kind: 'expense', icon: 'bag', tone: 'violet' },
  { id: 'subscriptions', name: 'Subscriptions', kind: 'expense', icon: 'repeat', tone: 'pink' },
  { id: 'health', name: 'Health', kind: 'expense', icon: 'heart', tone: 'red' },
  { id: 'other', name: 'Other', kind: 'expense', icon: 'dots', tone: 'grey' },
  { id: 'salary', name: 'Salary', kind: 'income', icon: 'wallet', tone: 'green' },
  { id: 'benefits', name: 'Benefits', kind: 'income', icon: 'building', tone: 'blue' },
  { id: 'side-income', name: 'Side income', kind: 'income', icon: 'briefcase', tone: 'teal' },
  { id: 'refunds', name: 'Refunds', kind: 'income', icon: 'undo', tone: 'yellow' },
  { id: 'gifts', name: 'Gifts', kind: 'income', icon: 'gift', tone: 'pink' },
  { id: 'other-income', name: 'Other income', kind: 'income', icon: 'coin', tone: 'grey' },
];

export const TONES: Tone[] = ['violet', 'yellow', 'orange', 'blue', 'green', 'pink', 'grey', 'teal', 'red', 'indigo', 'brown', 'lime'];

/** Icons people can pick for their own categories. */
export const CATEGORY_ICONS = [
  'home', 'flame', 'bolt', 'drop', 'building', 'wifi', 'phone', 'card', 'receipt', 'shield', 'fuel', 'parking',
  'ticket', 'bus', 'cart', 'takeaway', 'bag', 'repeat', 'heart', 'gift', 'paw', 'child', 'dumbbell', 'plane',
  'tv', 'music', 'sparkle', 'book', 'tool', 'wallet', 'briefcase', 'coin', 'undo', 'dots',
];

export type ServiceGroup = 'Video & TV' | 'Music & audio' | 'AI' | 'Cloud & apps' | 'Gaming' | 'Broadband & phone';

export const SERVICE_GROUPS: ServiceGroup[] = ['Video & TV', 'Music & audio', 'AI', 'Cloud & apps', 'Gaming', 'Broadband & phone'];

export interface Service {
  id: string;
  name: string;
  group: ServiceGroup;
  /** File name in src/assets/logos, without .svg. Null shows a lettered tile in the brand colour. */
  logo: string | null;
  /** For a lettered tile. */
  letters?: string;
  color?: string;
  /** Typical UK monthly price, or null where it depends on the deal. People can change it. */
  price: Pence | null;
  plan: string;
  categoryId: string;
}

/**
 * Popular UK subscriptions. Prices are typical monthly prices (most were checked in
 * December 2026) and only fill the form; everyone confirms or changes them before saving.
 */
export const SERVICES: Service[] = [
  { id: 'netflix', name: 'Netflix', group: 'Video & TV', logo: 'netflix', price: 1399, plan: 'Standard', categoryId: 'subscriptions' },
  { id: 'disneyplus', name: 'Disney+', group: 'Video & TV', logo: null, letters: 'D+', color: '#0B1C6B', price: 1199, plan: 'Standard', categoryId: 'subscriptions' },
  { id: 'amazonprime', name: 'Amazon Prime', group: 'Video & TV', logo: 'amazonprime', price: 899, plan: 'Monthly, includes Prime Video', categoryId: 'subscriptions' },
  { id: 'primevideo', name: 'Prime Video', group: 'Video & TV', logo: 'primevideo', price: 799, plan: 'Prime Video only', categoryId: 'subscriptions' },
  { id: 'hbomax', name: 'HBO Max', group: 'Video & TV', logo: 'hbomax', price: 999, plan: 'Standard', categoryId: 'subscriptions' },
  { id: 'appletv', name: 'Apple TV', group: 'Video & TV', logo: 'appletv', price: 999, plan: 'Monthly', categoryId: 'subscriptions' },
  { id: 'youtube', name: 'YouTube Premium', group: 'Video & TV', logo: 'youtube', price: 1299, plan: 'Individual', categoryId: 'subscriptions' },
  { id: 'now', name: 'NOW', group: 'Video & TV', logo: 'now', price: 799, plan: 'Entertainment', categoryId: 'subscriptions' },
  { id: 'paramountplus', name: 'Paramount+', group: 'Video & TV', logo: 'paramountplus', price: 999, plan: 'Standard', categoryId: 'subscriptions' },
  { id: 'sky', name: 'Sky TV', group: 'Video & TV', logo: 'sky', price: null, plan: 'Price depends on your package', categoryId: 'subscriptions' },
  { id: 'itvx', name: 'ITVX Premium', group: 'Video & TV', logo: 'itvx', price: 599, plan: 'Monthly', categoryId: 'subscriptions' },
  { id: 'dazn', name: 'DAZN', group: 'Video & TV', logo: 'dazn', price: 2599, plan: 'Monthly flex', categoryId: 'subscriptions' },
  { id: 'crunchyroll', name: 'Crunchyroll', group: 'Video & TV', logo: 'crunchyroll', price: 499, plan: 'Fan', categoryId: 'subscriptions' },
  { id: 'tvlicence', name: 'TV Licence', group: 'Video & TV', logo: null, letters: 'TV', color: '#1D1D1B', price: null, plan: 'Enter your monthly payment', categoryId: 'other-bills' },

  { id: 'spotify', name: 'Spotify Premium', group: 'Music & audio', logo: 'spotify', price: 1299, plan: 'Individual', categoryId: 'subscriptions' },
  { id: 'applemusic', name: 'Apple Music', group: 'Music & audio', logo: 'applemusic', price: 1199, plan: 'Individual', categoryId: 'subscriptions' },
  { id: 'youtubemusic', name: 'YouTube Music', group: 'Music & audio', logo: 'youtubemusic', price: 1199, plan: 'Individual', categoryId: 'subscriptions' },
  { id: 'amazonmusic', name: 'Amazon Music Unlimited', group: 'Music & audio', logo: 'amazonmusic', price: 1099, plan: 'Individual', categoryId: 'subscriptions' },
  { id: 'tidal', name: 'TIDAL', group: 'Music & audio', logo: 'tidal', price: 1099, plan: 'Individual', categoryId: 'subscriptions' },
  { id: 'deezer', name: 'Deezer', group: 'Music & audio', logo: 'deezer', price: 1199, plan: 'Premium', categoryId: 'subscriptions' },
  { id: 'audible', name: 'Audible', group: 'Music & audio', logo: 'audible', price: 899, plan: 'Premium Plus', categoryId: 'subscriptions' },

  { id: 'chatgpt', name: 'ChatGPT Plus', group: 'AI', logo: 'openai', price: 1999, plan: 'Plus', categoryId: 'subscriptions' },
  { id: 'claude', name: 'Claude Pro', group: 'AI', logo: 'claude', price: 2000, plan: 'Pro', categoryId: 'subscriptions' },
  { id: 'gemini', name: 'Google AI Pro', group: 'AI', logo: 'gemini', price: 1899, plan: 'Gemini, with 5 TB storage', categoryId: 'subscriptions' },
  { id: 'perplexity', name: 'Perplexity Pro', group: 'AI', logo: 'perplexity', price: 2000, plan: 'Pro', categoryId: 'subscriptions' },
  { id: 'copilot', name: 'Microsoft Copilot Pro', group: 'AI', logo: 'copilot', price: 1899, plan: 'Pro', categoryId: 'subscriptions' },
  { id: 'midjourney', name: 'Midjourney', group: 'AI', logo: 'midjourney', price: 800, plan: 'Basic', categoryId: 'subscriptions' },
  { id: 'githubcopilot', name: 'GitHub Copilot', group: 'AI', logo: 'githubcopilot', price: 800, plan: 'Pro', categoryId: 'subscriptions' },

  { id: 'icloud', name: 'iCloud+', group: 'Cloud & apps', logo: 'icloud', price: 99, plan: '50 GB', categoryId: 'subscriptions' },
  { id: 'googleone', name: 'Google One', group: 'Cloud & apps', logo: 'googleone', price: 179, plan: '100 GB', categoryId: 'subscriptions' },
  { id: 'microsoft365', name: 'Microsoft 365', group: 'Cloud & apps', logo: 'microsoft', price: 899, plan: 'Personal', categoryId: 'subscriptions' },
  { id: 'dropbox', name: 'Dropbox', group: 'Cloud & apps', logo: 'dropbox', price: 999, plan: 'Plus', categoryId: 'subscriptions' },
  { id: 'adobe', name: 'Adobe Creative Cloud', group: 'Cloud & apps', logo: 'adobe', price: null, plan: 'Price depends on your plan', categoryId: 'subscriptions' },
  { id: 'canva', name: 'Canva Pro', group: 'Cloud & apps', logo: 'canva', price: 1099, plan: 'Pro', categoryId: 'subscriptions' },
  { id: 'onepassword', name: '1Password', group: 'Cloud & apps', logo: 'onepassword', price: 299, plan: 'Individual', categoryId: 'subscriptions' },
  { id: 'nordvpn', name: 'NordVPN', group: 'Cloud & apps', logo: 'nordvpn', price: 1199, plan: 'Monthly', categoryId: 'subscriptions' },
  { id: 'duolingo', name: 'Duolingo Super', group: 'Cloud & apps', logo: 'duolingo', price: 1299, plan: 'Monthly', categoryId: 'subscriptions' },

  { id: 'xbox', name: 'Xbox Game Pass', group: 'Gaming', logo: 'xbox', price: null, plan: 'Price depends on your tier', categoryId: 'subscriptions' },
  { id: 'playstation', name: 'PlayStation Plus', group: 'Gaming', logo: 'playstation', price: 699, plan: 'Essential', categoryId: 'subscriptions' },
  { id: 'nintendo', name: 'Nintendo Switch Online', group: 'Gaming', logo: 'nintendo', price: 349, plan: 'Individual', categoryId: 'subscriptions' },

  { id: 'bt', name: 'BT Broadband', group: 'Broadband & phone', logo: 'bt', price: null, plan: 'Enter your monthly price', categoryId: 'broadband' },
  { id: 'virginmedia', name: 'Virgin Media', group: 'Broadband & phone', logo: 'virginmedia', price: null, plan: 'Enter your monthly price', categoryId: 'broadband' },
  { id: 'skybroadband', name: 'Sky Broadband', group: 'Broadband & phone', logo: 'sky', price: null, plan: 'Enter your monthly price', categoryId: 'broadband' },
  { id: 'talktalk', name: 'TalkTalk', group: 'Broadband & phone', logo: null, letters: 'TT', color: '#5D1F8A', price: null, plan: 'Enter your monthly price', categoryId: 'broadband' },
  { id: 'plusnet', name: 'Plusnet', group: 'Broadband & phone', logo: null, letters: 'P', color: '#1F2A44', price: null, plan: 'Enter your monthly price', categoryId: 'broadband' },
  { id: 'vodafone', name: 'Vodafone', group: 'Broadband & phone', logo: 'vodafone', price: null, plan: 'Enter your monthly price', categoryId: 'phone' },
  { id: 'ee', name: 'EE', group: 'Broadband & phone', logo: null, letters: 'EE', color: '#00797E', price: null, plan: 'Enter your monthly price', categoryId: 'phone' },
  { id: 'o2', name: 'O2', group: 'Broadband & phone', logo: 'o2', price: null, plan: 'Enter your monthly price', categoryId: 'phone' },
  { id: 'three', name: 'Three', group: 'Broadband & phone', logo: null, letters: '3', color: '#1E1E1E', price: null, plan: 'Enter your monthly price', categoryId: 'phone' },
  { id: 'giffgaff', name: 'giffgaff', group: 'Broadband & phone', logo: null, letters: 'gg', color: '#1E1E1E', price: null, plan: 'Enter your monthly price', categoryId: 'phone' },
];

export function findService(id: string | null): Service | undefined {
  return id ? SERVICES.find((s) => s.id === id) : undefined;
}
