'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { PageHeader } from '@/components/page-header';
import { Card, CardContent } from '@/components/ui/card';
import { Alert } from '@/components/ui/alert';
import { DashboardSkeleton } from '@/components/ui/skeleton';
import { FileTextIcon, UsersIcon, CheckSquareIcon, ChatCircleIcon } from '@phosphor-icons/react/ssr';
import { PipelineScheme } from '@/components/features/dashboard/pipeline-scheme';
import {
  Sparkline,
  ActivityChart,
  StatusDonut,
  TaskStatusBars,
  toSparkPoints,
} from '@/components/features/dashboard/dashboard-charts';
import { dashboardApi, type DashboardMetrics } from '@/lib/api';

interface DashboardStatProps {
  label: string;
  value: string | number;
  icon: typeof FileTextIcon;
  points: string;
  color: string;
}

function DashboardStat({ label, value, icon: Icon, points, color }: DashboardStatProps) {
  return (
    <Card>
      <CardContent className="p-7">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-muted-foreground">{label}</span>
          <span className="w-9 h-9 rounded-lg bg-mint-tint flex items-center justify-center">
            <Icon size={20} className="text-foreground" weight="regular" />
          </span>
        </div>
        <div className="text-[40px] font-semibold tracking-[-1px] leading-none mt-5">{value}</div>
        <Sparkline points={points} color={color} />
      </CardContent>
    </Card>
  );
}

export default function DashboardPage() {
  const t = useTranslations();
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const res = await dashboardApi.summary();
        setMetrics(res.data);
        setError('');
      } catch {
        setError(t('common.error'));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [t]);

  const activity = metrics?.activity || [];
  const stats = metrics
    ? [
        { label: t('metrics.documents'), value: metrics.documents_total, icon: FileTextIcon, points: toSparkPoints(activity.map((p) => p.documents)), color: '#00b9f1' },
        { label: t('metrics.users'), value: metrics.users_total, icon: UsersIcon, points: toSparkPoints(activity.map((p) => p.users)), color: '#8dc63f' },
        { label: t('metrics.tasks'), value: metrics.tasks_total, icon: CheckSquareIcon, points: toSparkPoints(activity.map((p) => p.tasks)), color: '#00f2e6' },
        { label: t('metrics.chatSessions'), value: metrics.chat_sessions, icon: ChatCircleIcon, points: toSparkPoints(activity.map((p) => p.messages)), color: '#60646c' },
      ]
    : [];

  return (
    <>
      <main className="flex-1 flex flex-col min-w-0">
        <PageHeader title={t('nav.dashboard')} />
        <div className="p-4 md:p-8 flex-1 overflow-y-auto">
          <h1 className="text-[32px] font-medium tracking-[-0.8px] leading-[1.1] mb-6">{t('nav.dashboard')}</h1>

          {/* Описание системы */}
          <Card className="mb-8">
            <CardContent className="p-7">
              <h3 className="text-xl font-semibold tracking-[-0.025em] mb-3">{t('common.tagline')}</h3>
              <p className="text-muted-foreground leading-relaxed">
                AI-платформа обработки документов. Загрузите документы, задавайте вопросы, управляйте задачами.
              </p>
            </CardContent>
          </Card>

          {error && <Alert variant="destructive" className="mb-6">{error}</Alert>}

          {loading ? (
            <DashboardSkeleton />
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {stats.map(({ label, value, icon, points, color }) => (
                  <DashboardStat key={label} label={label} value={value} icon={icon} points={points} color={color} />
                ))}
              </div>

              <PipelineScheme />

              <div className="grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] gap-6 mb-6">
                <ActivityChart activity={activity} />
                <StatusDonut byStatus={metrics?.documents_by_status || {}} total={metrics?.documents_total || 0} />
              </div>

              <TaskStatusBars byStatus={metrics?.tasks_by_status || {}} />

              {metrics && (
                <p className="mt-6 text-xs text-muted-foreground">
                  {t('dashboard.generatedAt')}: {new Date(metrics.generated_at).toLocaleString()}
                </p>
              )}
            </>
          )}
        </div>
      </main>
    </>
  );
}
