'use client';

import { useTranslations } from 'next-intl';
import { PageShell } from '@/components/page-shell';
import { PageHeader } from '@/components/page-header';
import { Card, CardContent } from '@/components/ui/card';
import { FileTextIcon, UsersIcon, CheckSquareIcon, ChatCircleIcon } from '@phosphor-icons/react/ssr';

interface DashboardStatProps {
  label: string;
  value: string;
  icon: typeof FileTextIcon;
}

function DashboardStat({ label, value, icon: Icon }: DashboardStatProps) {
  return (
    <Card>
      <CardContent className="p-7">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-muted-foreground">{label}</span>
          <Icon size={22} className="text-muted-foreground" weight="regular" />
        </div>
        <div className="text-[40px] font-semibold tracking-[-1px] leading-none mt-5">{value}</div>
      </CardContent>
    </Card>
  );
}

export default function DashboardPage() {
  const t = useTranslations();

  const stats = [
    { label: t('metrics.documents'), value: '22', icon: FileTextIcon },
    { label: t('metrics.users'), value: '3', icon: UsersIcon },
    { label: t('metrics.tasks'), value: '0', icon: CheckSquareIcon },
    { label: t('metrics.chatSessions'), value: '7', icon: ChatCircleIcon },
  ];

  return (
    <PageShell>
      <main className="flex-1 flex flex-col min-w-0">
        <PageHeader title={t('nav.dashboard')} />
        <div className="p-8 flex-1 overflow-y-auto">
          <h1 className="text-[32px] font-medium tracking-[-0.8px] leading-[1.1] mb-8">{t('nav.dashboard')}</h1>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {stats.map(({ label, value, icon: Icon }) => (
              <DashboardStat key={label} label={label} value={value} icon={Icon} />
            ))}
          </div>
          <Card>
            <CardContent className="p-7">
              <h3 className="text-xl font-semibold tracking-[-0.025em] mb-4">{t('common.tagline')}</h3>
              <p className="text-muted-foreground">
                AI-платформа обработки документов. Загрузите документы, задавайте вопросы, управляйте задачами.
              </p>
            </CardContent>
          </Card>
        </div>
      </main>
    </PageShell>
  );
}
