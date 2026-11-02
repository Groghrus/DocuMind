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
      className="flex items-center gap-1.5 px-2 py-1.5 text-sm rounded-lg hover:bg-accent transition-colors min-w-[3rem] justify-center"
      aria-label="Switch language"
      suppressHydrationWarning
    >
      <GlobeIcon weight="regular" className="h-4 w-4 text-primary" />
      <span className="text-xs font-medium">{mounted ? label : '..'}</span>
    </button>
  );
}
