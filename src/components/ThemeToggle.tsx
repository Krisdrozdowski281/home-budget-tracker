import { actions } from '../lib/store';
import { Icon } from '../lib/icons';
import { useResolvedTheme } from '../lib/theme';
import type { ThemeSetting } from '../lib/types';

/** One tap switches between light and dark. Shown in the top bar of every screen. */
export function ThemeToggle({ setting }: { setting: ThemeSetting }) {
  const theme = useResolvedTheme(setting);
  const next = theme === 'dark' ? 'light' : 'dark';
  return (
    <button
      type="button"
      className="icon-btn"
      aria-label={next === 'dark' ? 'Switch to dark theme' : 'Switch to light theme'}
      title={next === 'dark' ? 'Dark theme' : 'Light theme'}
      onClick={() => actions.updateSettings({ theme: next })}
    >
      <Icon name={next === 'dark' ? 'moon' : 'sun'} />
    </button>
  );
}
