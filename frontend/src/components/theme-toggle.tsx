'use client';

import { MoonStarsIcon, SunIcon } from '@phosphor-icons/react/ssr';
import { useTheme } from '@/components/theme-provider';
import { useTranslations } from 'next-intl';
import { useMounted } from '@/hooks/use-mounted';
import { Tooltip } from '@/components/ui/tooltip';

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const t = useTranslations('common');
  const mounted = useMounted();

  const isLight = resolvedTheme === 'light';

  return (
    <Tooltip label={t('toggleTheme')} side="bottom">
    <button
      onClick={() => setTheme(isLight ? 'dark' : 'light')}
      className="h-9 w-9 flex items-center justify-center rounded-pill bg-card hover:bg-accent transition-colors"
      aria-label={t('toggleTheme')}
      suppressHydrationWarning
    >
      {mounted ? (
        !isLight ? (
          <MoonStarsIcon className="h-4 w-4 text-foreground" />
        ) : (
          <SunIcon className="h-4 w-4 text-foreground" />
        )
      ) : (
        <span className="block h-5 w-5" />
      )}
    </button>
    </Tooltip>
  );
}
