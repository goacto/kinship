'use client';

import { useEffect, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db';

type Theme = 'light' | 'dark' | 'system';

export function useTheme() {
  const settings = useLiveQuery(() => db.settings.get('default'));
  const [resolvedTheme, setResolvedTheme] = useState<'light' | 'dark'>('light');

  const theme = settings?.theme ?? 'system';

  useEffect(() => {
    const root = document.documentElement;

    const applyTheme = (isDark: boolean) => {
      if (isDark) {
        root.classList.add('dark');
        setResolvedTheme('dark');
      } else {
        root.classList.remove('dark');
        setResolvedTheme('light');
      }
    };

    if (theme === 'system') {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      applyTheme(mediaQuery.matches);

      const handler = (e: MediaQueryListEvent) => applyTheme(e.matches);
      mediaQuery.addEventListener('change', handler);
      return () => mediaQuery.removeEventListener('change', handler);
    } else {
      applyTheme(theme === 'dark');
    }
  }, [theme]);

  const setTheme = async (newTheme: Theme) => {
    await db.settings.update('default', {
      theme: newTheme,
      updatedAt: new Date().toISOString()
    });
  };

  return { theme, resolvedTheme, setTheme };
}
