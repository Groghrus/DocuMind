'use client';

import { useTranslations } from 'next-intl';
import { Sidebar } from '@/components/sidebar';
import { ThemeToggle } from '@/components/theme-toggle';
import { LanguageSwitcher } from '@/components/language-switcher';
import { FileTextIcon, UsersIcon, CheckSquareIcon, ChatCircleIcon } from '@phosphor-icons/react/ssr';

export default function DashboardPage() {
  const t = useTranslations();

  const stats = [
    { label: t('metrics.documents'), value: '22', icon: FileTextIcon },
    { label: t('metrics.users'), value: '3', icon: UsersIcon },
    { label: t('metrics.tasks'), value: '0', icon: CheckSquareIcon },
    { label: t('metrics.chatSessions'), value: '7', icon: ChatCircleIcon },
  ];

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <Sidebar />
      <main className="flex-1">
        <header className="h-16 border-b border-border bg-card flex items-center justify-between px-6">
          <h2 className="text-lg font-semibold">{t('nav.dashboard')}</h2>
          <div className="flex items-center gap-3">
            <LanguageSwitcher />
            <ThemeToggle />
          </div>
        </header>
        <div className="p-6">
          <h1 className="text-2xl font-bold mb-6">{t('nav.dashboard')}</h1>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {stats.map(({ label, value, icon: Icon }) => (
              <div key={label} className="bg-card rounded-xl p-6 border border-border text-card-foreground">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">{label}</span>
                  <Icon size={24} className="text-primary" weight="duotone" />
                </div>
                <div className="text-3xl font-bold mt-2">{value}</div>
              </div>
            ))}
          </div>
          <div className="bg-card rounded-xl p-6 border border-border text-card-foreground">
            <h3 className="text-lg font-semibold mb-4">{t('common.tagline')}</h3>
            <p className="text-muted-foreground">
              AI-платформа обработки документов. Загрузите документы, задавайте вопросы, управляйте задачами.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
