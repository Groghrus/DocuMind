'use client';

import { useTranslations, useLocale } from 'next-intl';
import { Sidebar } from '@/components/sidebar';
import { ThemeToggle } from '@/components/theme-toggle';
import { LanguageSwitcher } from '@/components/language-switcher';
import { getUserEmail, getUserRole } from '@/lib/auth';
import { UserCircleIcon, GearIcon } from '@phosphor-icons/react/ssr';

export default function SettingsPage() {
  const t = useTranslations('settings');
  const tc = useTranslations('common');
  const email = getUserEmail();
  const role = getUserRole();

  const roleLabel = role === 'admin' ? t('admin') : role === 'user' ? t('user') : t('guest');

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <Sidebar />
      <main className="flex-1">
        <header className="h-16 border-b border-border bg-card flex items-center justify-between px-6">
          <h2 className="text-lg font-semibold">{t('title')}</h2>
          <div className="flex items-center gap-3">
            <LanguageSwitcher />
            <ThemeToggle />
          </div>
        </header>
        <div className="p-6 max-w-2xl mx-auto">
          <h1 className="text-2xl font-bold mb-6">{t('title')}</h1>

          {/* Profile */}
          <div className="bg-card rounded-xl border border-border p-6 mb-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <UserCircleIcon size={22} className="text-primary" />
              {t('profile')}
            </h3>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-1">{t('email')}</label>
                <p className="text-foreground">{email || '—'}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-1">{t('role')}</label>
                <p className="text-foreground capitalize">{roleLabel}</p>
              </div>
            </div>
          </div>

          {/* Appearance */}
          <div className="bg-card rounded-xl border border-border p-6 mb-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <GearIcon size={22} className="text-primary" />
              {t('theme')} / {t('language')}
            </h3>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">{t('theme')}:</span>
                <ThemeToggle />
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">{t('language')}:</span>
                <LanguageSwitcher />
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
