'use client';

import { useEffect, useLayoutEffect, useState, type ReactNode } from 'react';
import {
  FlashProvider,
  ThemeProvider,
  ToastProvider,
  type Theme,
} from 'nebula-ds-react-library';

const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect;

export function NebulaProviders({ children }: { children: ReactNode }) {
  const [systemTheme, setSystemTheme] = useState<Theme>('light');

  useIsomorphicLayoutEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    setSystemTheme(mediaQuery.matches ? 'dark' : 'light');

    const handleChange = (event: MediaQueryListEvent) => {
      setSystemTheme(event.matches ? 'dark' : 'light');
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => {
      mediaQuery.removeEventListener('change', handleChange);
    };
  }, []);

  return (
    <ThemeProvider theme={systemTheme} target="document">
      <FlashProvider>
        <ToastProvider placement="bottom-end">
          <div className="site-shell">{children}</div>
        </ToastProvider>
      </FlashProvider>
    </ThemeProvider>
  );
}
