'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { WarningCircleIcon } from '@phosphor-icons/react/ssr';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const router = useRouter();
  const t = useTranslations('errors');
  const tc = useTranslations('common');

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background text-foreground">
      <div className="text-center max-w-md px-6">
        <WarningCircleIcon size={64} className="mx-auto mb-4 text-destructive" weight="regular" />
        <h1 className="text-[32px] font-medium tracking-[-0.8px] mb-3">{t('title')}</h1>
        <p className="text-muted-foreground mb-6">
          {error.message || t('description')}
        </p>
        <div className="flex gap-3 justify-center">
          <Button onClick={reset}>{t('retry')}</Button>
          <Button variant="outline" onClick={() => router.push('/dashboard')}>
            {tc('home')}
          </Button>
        </div>
      </div>
    </div>
  );
}
