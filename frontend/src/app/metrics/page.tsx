'use client';

import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { Sidebar } from '@/components/sidebar';
import { ThemeToggle } from '@/components/theme-toggle';
import { LanguageSwitcher } from '@/components/language-switcher';
import { getUserRole } from '@/lib/auth';
import { api } from '@/lib/api';
import {
  UsersIcon,
  FileTextIcon,
  CheckSquareIcon,
  DatabaseIcon,
  ChatCircleIcon,
  ChartBarIcon,
  LockIcon,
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
  const router = useRouter();
  const role = getUserRole();
  const [metrics, setMetrics] = useState<Metrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (role !== 'admin') {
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
  }, [role, t, tc]);

  if (role !== 'admin') {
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
          <div className="p-6 flex flex-col items-center justify-center mt-20">
            <LockIcon size={48} className="text-muted-foreground mb-4" />
            <p className="text-muted-foreground">{t('noAccess')}</p>
          </div>
        </main>
      </div>
    );
  }

  const statCards = metrics
    ? [
        { label: t('users'), value: metrics.users_total, icon: UsersIcon, color: 'text-blue-500', detail: Object.entries(metrics.users_by_role).map(([k, v]) => `${k}: ${v}`).join(', ') },
        { label: t('documents'), value: metrics.documents_total, icon: FileTextIcon, color: 'text-emerald-500', detail: Object.entries(metrics.documents_by_status).map(([k, v]) => `${k}: ${v}`).join(', ') },
        { label: t('tasks'), value: metrics.tasks_total, icon: CheckSquareIcon, color: 'text-amber-500', detail: Object.entries(metrics.tasks_by_status).map(([k, v]) => `${k}: ${v}`).join(', ') || '—' },
        { label: t('knowledge'), value: metrics.knowledge_documents, icon: DatabaseIcon, color: 'text-violet-500', detail: `${metrics.knowledge_chunks} chunks` },
        { label: t('chatSessions'), value: metrics.chat_sessions, icon: ChatCircleIcon, color: 'text-rose-500', detail: `${metrics.chat_messages} messages` },
      ]
    : [];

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
        <div className="p-6">
          <h1 className="text-2xl font-bold mb-6">{t('title')}</h1>

          {loading ? (
            <div className="text-center py-12 text-muted-foreground">{tc('loading')}</div>
          ) : error ? (
            <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg text-destructive text-sm">
              {error}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
                {statCards.map(({ label, value, icon: Icon, color, detail }) => (
                  <div key={label} className="bg-card rounded-xl p-6 border border-border">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-muted-foreground">{label}</span>
                      <Icon size={24} className={color} weight="duotone" />
                    </div>
                    <div className="text-3xl font-bold mb-1">{value}</div>
                    <p className="text-xs text-muted-foreground">{detail}</p>
                  </div>
                ))}
              </div>

              {/* Documents by status */}
              {metrics && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-card rounded-xl p-6 border border-border">
                    <h3 className="font-semibold mb-3">{t('byStatus')}</h3>
                    <div className="space-y-2">
                      {Object.entries(metrics.documents_by_status).map(([status, count]) => (
                        <div key={status} className="flex items-center justify-between text-sm">
                          <span className="capitalize">{status}</span>
                          <span className="font-medium">{count}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="bg-card rounded-xl p-6 border border-border">
                    <h3 className="font-semibold mb-3">{t('byType')}</h3>
                    <div className="space-y-2">
                      {Object.entries(metrics.documents_by_type).map(([type, count]) => (
                        <div key={type} className="flex items-center justify-between text-sm">
                          <span className="capitalize">{type}</span>
                          <span className="font-medium">{count}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {metrics && (
                <p className="text-xs text-muted-foreground mt-4">
                  {t('generatedAt')}: {new Date(metrics.generated_at).toLocaleString()}
                </p>
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
}
