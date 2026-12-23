'use client';

import { useLocale } from 'next-intl';
import { useRouter } from 'next/navigation';
import { GlobeIcon } from '@phosphor-icons/react/ssr';
import { useMounted } from '@/hooks/use-mounted';

export function LanguageSwitcher() {
  const locale = useLocale();
  const router = useRouter();
  const mounted = useMounted();
  const next = locale === 'ru' ? 'en' : 'ru';
  const label = locale === 'ru' ? 'EN' : 'RU';

  const handleSwitch = () => {
    document.cookie = `locale=${next}; path=/; max-age=31536000; samesite=lax`;
    router.refresh();
  };

  return (
    <button
      onClick={handleSwitch}
      className="flex items-center gap-1.5 h-9 px-3.5 text-sm rounded-pill bg-card hover:bg-accent transition-colors justify-center"
      aria-label="Switch language"
      suppressHydrationWarning
    >
      <GlobeIcon weight="regular" className="h-4 w-4 text-muted-foreground" />
      <span className="text-xs font-medium text-foreground">{mounted ? label : '..'}</span>
    </button>
  );
}
