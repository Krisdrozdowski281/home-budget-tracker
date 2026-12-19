import { useEffect, useState } from 'react';
import type { ThemeSetting } from './types';

const BARS = { light: '#EEEDE8', dark: '#121211' };
const DARK_QUERY = '(prefers-color-scheme: dark)';

/** The theme actually showing: the setting, or the phone's own choice when the setting is "system". */
export function useResolvedTheme(setting: ThemeSetting): 'light' | 'dark' {
  const [phoneDark, setPhoneDark] = useState(() => window.matchMedia(DARK_QUERY).matches);
  useEffect(() => {
    const media = window.matchMedia(DARK_QUERY);
    const update = () => setPhoneDark(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  return setting === 'system' ? (phoneDark ? 'dark' : 'light') : setting;
}

/** Puts data-theme="light|dark" on <html>, following the phone's setting when the choice is "system". */
export function useTheme(setting: ThemeSetting) {
  const theme = useResolvedTheme(setting);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', BARS[theme]);
  }, [theme]);
}
