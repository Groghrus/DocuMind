'use client';

import { useSyncExternalStore } from 'react';
import { MoonStarsIcon, SunIcon } from '@phosphor-icons/react/ssr';
import { useTheme } from '@/components/theme-provider';
import { useTranslations } from 'next-intl';

const noopSubscribe = () => () => {};

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const t = useTranslations('common');
  const mounted = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );

  const isLight = resolvedTheme === 'light';

  return (
    <button
      onClick={() => setTheme(isLight ? 'dark' : 'light')}
      className="p-2 rounded-lg hover:bg-accent transition-colors"
      aria-label={t('toggleTheme')}
    >
      {mounted && !isLight ? (
        <MoonStarsIcon className="h-5 w-5 text-primary" />
      ) : (
        <SunIcon className="h-5 w-5 text-primary" />
      )}
    </button>
  );
}
