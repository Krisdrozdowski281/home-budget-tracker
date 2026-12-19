import { useEffect } from 'react';
import type { ThemeSetting } from './types';

const BARS = { light: '#EEEDE8', dark: '#121211' };

/** Puts data-theme="light|dark" on <html>, following the phone's setting when the choice is "system". */
export function useTheme(setting: ThemeSetting) {
  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      const theme = setting === 'system' ? (media.matches ? 'dark' : 'light') : setting;
      document.documentElement.dataset.theme = theme;
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', BARS[theme]);
    };
    apply();
    media.addEventListener('change', apply);
    return () => media.removeEventListener('change', apply);
  }, [setting]);
}
