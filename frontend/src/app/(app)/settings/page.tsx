'use client';

import { useEffect, useState, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import { PageHeader } from '@/components/page-header';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/theme-toggle';
import { LanguageSwitcher } from '@/components/language-switcher';
import { useUser } from '@/hooks/use-user';
import { UserCircleIcon, GearIcon, HeartbeatIcon } from '@phosphor-icons/react/ssr';
import { api } from '@/lib/api';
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
  const tu = useTranslations('ui');
  const { email, role } = useUser();
  const [backendStatus, setBackendStatus] = useState<'checking' | 'online' | 'offline'>('checking');

  const checkHealth = useCallback(async () => {
    setBackendStatus('checking');
    try {
      await api.get('/api/health');
      setBackendStatus('online');
    } catch {
      setBackendStatus('offline');
    }
  }, []);

  useEffect(() => {
    checkHealth();
  }, [checkHealth]);

  const roleLabel = role === 'admin' ? t('admin') : role === 'user' ? t('user') : t('guest');

  return (
    <>
      <main className="flex-1 flex flex-col min-w-0">
        <PageHeader title={t('title')} />
        <div className="p-4 md:p-8 w-full max-w-2xl flex-1 overflow-y-auto">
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
              <div className="flex flex-wrap items-center gap-6">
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

          <Card className="mb-6">
            <CardContent className="p-7">
              <h3 className="text-xl font-semibold tracking-[-0.025em] mb-5 flex items-center gap-2">
                <HeartbeatIcon size={22} className="text-muted-foreground" />
                {t('systemStatus')}
              </h3>
              <div className="flex items-center justify-between text-sm" aria-live="polite">
                <span className="text-muted-foreground">{t('backend')}</span>
                <span className="flex items-center gap-2 font-medium">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      backendStatus === 'online'
                        ? 'bg-emerald-500'
                        : backendStatus === 'offline'
                          ? 'bg-destructive'
                          : 'bg-muted-foreground animate-pulse'
                    }`}
                  />
                  {backendStatus === 'online' ? tu('online') : backendStatus === 'offline' ? tu('offline') : '...'}
                </span>
              </div>
              <div className="mt-5 flex justify-end">
                <Button variant="outline" size="sm" onClick={checkHealth}>{tu('check')}</Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-7">
              <p className="text-sm text-muted-foreground/50">{t('version')} {pkg.version}</p>
            </CardContent>
          </Card>
        </div>
      </main>
    </>
  );
}
