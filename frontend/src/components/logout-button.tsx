'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { SignOutIcon } from '@phosphor-icons/react/ssr';
import { clearTokens } from '@/lib/api';
import { Modal } from './modal';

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
        className="w-full flex items-center gap-2 px-3 py-2 text-sm font-medium text-destructive hover:bg-accent rounded-lg transition-colors"
        aria-label={t('logout')}
      >
        <SignOutIcon size={20} />
        {t('logout')}
      </button>

      <Modal open={confirmOpen} onClose={() => setConfirmOpen(false)} title={t('logout')}>
        <p className="text-muted-foreground mb-4">Вы уверены, что хотите выйти?</p>
        <div className="flex justify-end gap-2">
          <button
            onClick={() => setConfirmOpen(false)}
            className="px-4 py-2 border border-border rounded-lg hover:bg-accent transition-colors"
          >
            Отмена
          </button>
          <button
            onClick={handleLogout}
            className="px-4 py-2 bg-destructive text-destructive-foreground rounded-lg hover:opacity-90 transition-colors"
          >
            {t('logout')}
          </button>
        </div>
      </Modal>
    </>
  );
}
