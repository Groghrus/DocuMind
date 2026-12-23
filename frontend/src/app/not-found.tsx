'use client';

import { Button } from '@/components/ui/button';
import { MagnifyingGlassIcon } from '@phosphor-icons/react/ssr';
import Link from 'next/link';
import { useTranslations } from 'next-intl';

export default function NotFound() {
  const t = useTranslations('errors');
  const tc = useTranslations('common');
  return (
    <div className="flex min-h-screen items-center justify-center bg-background text-foreground">
      <div className="text-center max-w-md px-6">
        <MagnifyingGlassIcon size={64} className="mx-auto mb-4 text-muted-foreground" weight="regular" />
        <h1 className="text-[40px] font-semibold tracking-[-1px] mb-2">404</h1>
        <p className="text-muted-foreground mb-6">
          {t('notFoundDescription')}
        </p>
        <Link href="/dashboard">
          <Button>{tc('home')}</Button>
        </Link>
      </div>
    </div>
  );
}
