'use client';

import { MoonStarsIcon, SunIcon } from '@phosphor-icons/react/ssr';
import { useTheme } from '@/components/theme-provider';
import { useTranslations } from 'next-intl';
import { useMounted } from '@/hooks/use-mounted';

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const t = useTranslations('common');
  const mounted = useMounted();

  const isLight = resolvedTheme === 'light';

  return (
    <button
      onClick={() => setTheme(isLight ? 'dark' : 'light')}
      className="p-2 rounded-lg hover:bg-accent transition-colors"
      aria-label={t('toggleTheme')}
      suppressHydrationWarning
    >
      {mounted ? (
        !isLight ? (
          <MoonStarsIcon className="h-5 w-5 text-primary" />
        ) : (
          <SunIcon className="h-5 w-5 text-primary" />
        )
      ) : (
        <span className="block h-5 w-5" />
      )}
    </button>
  );
}
