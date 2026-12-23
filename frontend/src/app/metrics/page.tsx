'use client';

import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { PageShell } from '@/components/page-shell';
import { PageHeader } from '@/components/page-header';
import { LoadingState } from '@/components/ui/loading-state';
import { Alert } from '@/components/ui/alert';
import { StatCard, BreakdownCard, NoAccess } from '@/components/features/metrics/metric-cards';
import { useUser } from '@/hooks/use-user';
import { api } from '@/lib/api';
import {
  UsersIcon,
  FileTextIcon,
  CheckSquareIcon,
  DatabaseIcon,
  ChatCircleIcon,
} from '@phosphor-icons/react/ssr';

interface Metrics {
  users_total: number;
  users_by_role: Record<string, number>;
  documents_total: number;
  documents_by_status: Record<string, number>;
  documents_by_type: Record<string, number>;
  tasks_total: number;
  tasks_by_status: Record<string, number>;
  knowledge_documents: number;
  knowledge_chunks: number;
  chat_sessions: number;
  chat_messages: number;
  generated_at: string;
}

export default function MetricsPage() {
  const t = useTranslations('metrics');
  const tc = useTranslations('common');
  const { isAdmin } = useUser();
  const [metrics, setMetrics] = useState<Metrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setError('');
    if (!isAdmin) {
      setError(t('noAccess'));
      setLoading(false);
      return;
    }
    const fetch = async () => {
      try {
        const res = await api.get<Metrics>('/api/admin/metrics');
        setMetrics(res.data);
      } catch {
        setError(tc('error'));
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [isAdmin, t, tc]);

  const statCards = metrics
    ? [
        { label: t('users'), value: metrics.users_total, icon: UsersIcon, color: 'text-foreground', detail: Object.entries(metrics.users_by_role).map(([k, v]) => `${k}: ${v}`).join(', ') },
        { label: t('documents'), value: metrics.documents_total, icon: FileTextIcon, color: 'text-foreground', detail: Object.entries(metrics.documents_by_status).map(([k, v]) => `${k}: ${v}`).join(', ') },
        { label: t('tasks'), value: metrics.tasks_total, icon: CheckSquareIcon, color: 'text-foreground', detail: Object.entries(metrics.tasks_by_status).map(([k, v]) => `${k}: ${v}`).join(', ') || '—' },
        { label: t('knowledge'), value: metrics.knowledge_documents, icon: DatabaseIcon, color: 'text-foreground', detail: `${metrics.knowledge_chunks} chunks` },
        { label: t('chatSessions'), value: metrics.chat_sessions, icon: ChatCircleIcon, color: 'text-foreground', detail: `${metrics.chat_messages} messages` },
      ]
    : [];

  return (
    <PageShell>
      <main className="flex-1 flex flex-col min-w-0">
        <PageHeader title={t('title')} />
        <div className="p-8 flex-1 overflow-y-auto">
          <h1 className="text-[32px] font-medium tracking-[-0.8px] leading-[1.1] mb-8">{t('title')}</h1>

          {!isAdmin ? (
            <NoAccess />
          ) : loading ? (
            <LoadingState>{tc('loading')}</LoadingState>
          ) : error ? (
            <Alert variant="destructive">{error}</Alert>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                {statCards.map((card) => (
                  <StatCard key={card.label} {...card} />
                ))}
              </div>

              {metrics && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                  <BreakdownCard title={t('byStatus')} items={metrics.documents_by_status} />
                  <BreakdownCard title={t('byType')} items={metrics.documents_by_type} />
                </div>
              )}

              {metrics && (
                <p className="text-xs text-muted-foreground">
                  {t('generatedAt')}: {new Date(metrics.generated_at).toLocaleString()}
                </p>
              )}
            </>
          )}
        </div>
      </main>
    </PageShell>
  );
}
