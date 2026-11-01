'use client';

import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { SignOutIcon } from '@phosphor-icons/react/ssr';

export function LogoutButton() {
  const t = useTranslations('common');
  const router = useRouter();

  const handleLogout = () => {
    localStorage.removeItem('token');
    router.push('/login');
  };

  return (
    <button
      onClick={handleLogout}
      className="w-full flex items-center gap-2 px-3 py-2 text-sm font-medium text-destructive hover:bg-accent rounded-lg transition-colors"
      aria-label={t('logout')}
    >
      <SignOutIcon size={20} />
      {t('logout')}
    </button>
  );
}
