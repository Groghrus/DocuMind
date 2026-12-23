'use client';

import { useTranslations } from 'next-intl';
import { PageShell } from '@/components/page-shell';
import { PageHeader } from '@/components/page-header';
import { Card, CardContent } from '@/components/ui/card';
import { ThemeToggle } from '@/components/theme-toggle';
import { LanguageSwitcher } from '@/components/language-switcher';
import { useUser } from '@/hooks/use-user';
import { UserCircleIcon, GearIcon } from '@phosphor-icons/react/ssr';
import pkg from "@/../package.json";

interface ProfileFieldProps {
  label: string;
  value: React.ReactNode;
}

function ProfileField({ label, value }: ProfileFieldProps) {
  return (
    <div>
      <label className="block text-sm font-medium text-muted-foreground mb-1">{label}</label>
      <p className="text-foreground">{value}</p>
    </div>
  );
}

export default function SettingsPage() {
  const t = useTranslations('settings');
  const { email, role } = useUser();

  const roleLabel = role === 'admin' ? t('admin') : role === 'user' ? t('user') : t('guest');

  return (
    <PageShell>
      <main className="flex-1 flex flex-col min-w-0">
        <PageHeader title={t('title')} />
        <div className="p-8 w-full max-w-2xl flex-1 overflow-y-auto">
          <h1 className="text-[32px] font-medium tracking-[-0.8px] leading-[1.1] mb-8">{t('title')}</h1>

          <Card className="mb-6">
            <CardContent className="p-7">
              <h3 className="text-xl font-semibold tracking-[-0.025em] mb-5 flex items-center gap-2">
                <UserCircleIcon size={22} className="text-muted-foreground" />
                {t('profile')}
              </h3>
              <div className="space-y-3">
                <ProfileField label={t('email')} value={email || '—'} />
                <ProfileField label={t('role')} value={<span className="capitalize">{roleLabel}</span>} />
              </div>
            </CardContent>
          </Card>

          <Card className="mb-6">
            <CardContent className="p-7">
              <h3 className="text-xl font-semibold tracking-[-0.025em] mb-5 flex items-center gap-2">
                <GearIcon size={22} className="text-muted-foreground" />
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
            </CardContent>
          </Card>
          <Card>
              <CardContent className="p-6">
                  <p className="text-sm text-muted-foreground/50">
                      v {pkg.version}
                  </p>
              </CardContent>
          </Card>
        </div>
      </main>
    </PageShell>
  );
}
