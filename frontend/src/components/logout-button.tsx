'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { SignOutIcon } from '@phosphor-icons/react/ssr';
import { clearTokens } from '@/lib/api';
import { ConfirmDialog } from '@/components/confirm-dialog';

export function LogoutButton() {
  const t = useTranslations('common');
  const router = useRouter();
  const [confirmOpen, setConfirmOpen] = useState(false);

  const handleLogout = () => {
    clearTokens();
    setConfirmOpen(false);
    router.push('/login');
  };

  return (
    <>
      <button
        onClick={() => setConfirmOpen(true)}
        className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-foreground bg-accent hover:opacity-80 rounded-md transition-colors"
        aria-label={t('logout')}
      >
        <SignOutIcon size={20} />
        {t('logout')}
      </button>

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title={t('logout')}
        description={t('logoutConfirm')}
        confirmText={t('logout')}
        cancelText={t('cancel')}
        onConfirm={handleLogout}
        variant="destructive"
      />
    </>
  );
}
