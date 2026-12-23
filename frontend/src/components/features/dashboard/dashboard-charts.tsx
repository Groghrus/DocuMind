'use client';

import { useTranslations } from 'next-intl';
import { Card, CardContent } from '@/components/ui/card';
import type { ActivityPoint } from '@/lib/api';

const SKY = '#00b9f1';
const MINT = '#00f2e6';
const MOSS = '#8dc63f';
const STEEL = '#60646c';

/** Преобразует ряд значений в координаты полилинии для спарклайна */
export function toSparkPoints(values: number[]): string {
  if (values.length === 0) return '';
  const max = Math.max(1, ...values);
  return values
    .map((v, i) => `${(i / Math.max(1, values.length - 1)) * 120},${30 - (v / max) * 26}`)
    .join(' ');
}

export function Sparkline({ points, color }: { points: string; color: string }) {
  return (
    <svg className="block w-full h-[34px] mt-3" viewBox="0 0 120 34" preserveAspectRatio="none" aria-hidden="true">
      <polyline points={points} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function weekLabel(date: string): string {
  return `${date.slice(8, 10)}.${date.slice(5, 7)}`;
}

export function ActivityChart({ activity }: { activity: ActivityPoint[] }) {
  const t = useTranslations('dashboard');
  const max = Math.max(1, ...activity.flatMap((p) => [p.documents, p.messages]));
  const x = (i: number) => 40 + (i / Math.max(1, activity.length - 1)) * 560;
  const y = (v: number) => 180 - (v / max) * 150;
  const line = (key: 'documents' | 'messages') =>
    activity.map((p, i) => `${i === 0 ? 'M' : 'L'}${x(i)} ${y(p[key])}`).join(' ');
  const area = (key: 'documents' | 'messages') =>
    `${line(key)} L600 205 L40 205 Z`;
  const last = activity[activity.length - 1];

  return (
    <Card>
      <CardContent className="p-7">
        <div className="flex flex-wrap items-start justify-between gap-3 mb-5">
          <div>
            <h3 className="text-lg font-semibold tracking-[-0.025em]">{t('activityTitle')}</h3>
            <p className="text-xs text-muted-foreground mt-1">{t('activitySub')}</p>
          </div>
          <div className="flex gap-4 text-xs text-muted-foreground">
            <span className="flex items-center gap-2"><span className="w-2 h-2 rounded-full" style={{ background: SKY }} />{t('docsLegend')}</span>
            <span className="flex items-center gap-2"><span className="w-2 h-2 rounded-full" style={{ background: MINT }} />{t('messagesLegend')}</span>
          </div>
        </div>
        <svg className="block w-full h-auto overflow-visible" viewBox="0 0 620 240" role="img" aria-label={t('activityTitle')}>
          <defs>
            <linearGradient id="dmAreaSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={SKY} stopOpacity="0.18" />
              <stop offset="100%" stopColor={SKY} stopOpacity="0" />
            </linearGradient>
            <linearGradient id="dmAreaMint" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={MINT} stopOpacity="0.16" />
              <stop offset="100%" stopColor={MINT} stopOpacity="0" />
            </linearGradient>
          </defs>
          {[30, 80, 130, 180, 205].map((gy) => (
            <line key={gy} className="dm-grid" x1="40" y1={gy} x2="600" y2={gy} />
          ))}
          {[[String(max), 34], [String(Math.round(max / 2)), 109], ['0', 184]].map(([v, gy]) => (
            <text key={v} className="dm-axis" x="10" y={Number(gy)}>{v}</text>
          ))}
          {activity.length > 0 && (
            <>
              <path d={area('documents')} fill="url(#dmAreaSky)" />
              <path d={area('messages')} fill="url(#dmAreaMint)" />
              <path className="dm-draw" stroke={SKY} d={line('documents')} />
              <path className="dm-draw" stroke={MINT} d={line('messages')} style={{ animationDelay: '.6s' }} />
              {last && (
                <>
                  <g className="dm-dot"><circle cx="600" cy={y(last.documents)} r="4.5" fill={SKY}><title>{`${t('docsLegend')}: ${last.documents}`}</title></circle></g>
                  <g className="dm-dot"><circle cx="600" cy={y(last.messages)} r="4.5" fill={MINT}><title>{`${t('messagesLegend')}: ${last.messages}`}</title></circle></g>
                </>
              )}
              {activity.map((p, i) => (
                <text key={p.date} className="dm-axis" x={x(i) - 6} y="226">{weekLabel(p.date)}</text>
              ))}
            </>
          )}
        </svg>
      </CardContent>
    </Card>
  );
}

export function StatusDonut({ byStatus, total }: { byStatus: Record<string, number>; total: number }) {
  const t = useTranslations('dashboard');
  const processing = ['uploaded', 'extracting', 'classifying', 'extracting_fields']
    .reduce((sum, key) => sum + (byStatus[key] || 0), 0);
  const values = [
    { label: t('statusReady'), value: byStatus.ready || 0, color: SKY },
    { label: t('statusProcessing'), value: processing, color: MOSS },
    { label: t('statusFailed'), value: byStatus.failed || 0, color: STEEL },
  ];
  const circumference = 365;
  let offset = 0;
  const segments = values.map((it) => {
    const dash = total > 0 ? (it.value / total) * circumference : 0;
    const seg = { ...it, dash, offset: -offset };
    offset += dash;
    return seg;
  });

  return (
    <Card>
      <CardContent className="p-7">
        <h3 className="text-lg font-semibold tracking-[-0.025em]">{t('statusTitle')}</h3>
        <p className="text-xs text-muted-foreground mt-1 mb-5">{t('statusSub')}</p>
        <div className="flex flex-wrap items-center gap-7">
          <svg width="150" height="150" viewBox="0 0 150 150" role="img" aria-label={t('statusTitle')}>
            <circle cx="75" cy="75" r="58" fill="none" stroke="var(--muted)" strokeWidth="16" />
            {segments.map((s, i) => (
              <circle
                key={s.label}
                className="dm-donut"
                cx="75" cy="75" r="58"
                stroke={s.color}
                strokeDasharray={`${s.dash} ${circumference}`}
                strokeDashoffset={s.offset}
                transform="rotate(-90 75 75)"
                style={{ animationDelay: `${i * 0.2}s` }}
              />
            ))}
            <text x="75" y="72" textAnchor="middle" fontSize="26" fontWeight="600" fill="var(--foreground)" letterSpacing="-1">{total}</text>
            <text x="75" y="90" textAnchor="middle" fontSize="10" fill="var(--muted-foreground)">{t('documentsUnit')}</text>
          </svg>
          <div className="flex-1 min-w-[130px] flex flex-col gap-3">
            {values.map((it) => (
              <div key={it.label} className="flex items-center gap-2.5 text-[13px]">
                <span className="w-2 h-2 rounded-full" style={{ background: it.color }} />
                <span className="flex-1 text-muted-foreground">{it.label}</span>
                <span className="font-semibold text-foreground">{it.value}</span>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function TaskStatusBars({ byStatus }: { byStatus: Record<string, number> }) {
  const t = useTranslations('dashboard');
  const tt = useTranslations('tasks');
  const rows = [
    { label: tt('todo'), value: byStatus.todo || 0, color: SKY, delay: .3 },
    { label: tt('inProgress'), value: byStatus.in_progress || 0, color: MOSS, delay: .45 },
    { label: tt('done'), value: byStatus.done || 0, color: MINT, delay: .6 },
  ];
  const max = Math.max(1, ...rows.map((r) => r.value));

  return (
    <Card>
      <CardContent className="p-7">
        <h3 className="text-lg font-semibold tracking-[-0.025em]">{t('taskStatusTitle')}</h3>
        <p className="text-xs text-muted-foreground mt-1 mb-6">{t('taskStatusSub')}</p>
        {rows.map((r) => (
          <div key={r.label} className="flex items-center gap-3.5 mb-4 last:mb-0">
            <span className="w-[140px] shrink-0 text-[13px] text-muted-foreground truncate">{r.label}</span>
            <div className="flex-1 h-2.5 rounded-pill bg-muted overflow-hidden">
              <div
                className="dm-bar"
                style={{ ['--w' as string]: `${r.value === 0 ? 0 : Math.max(6, (r.value / max) * 100)}%`, background: r.color, animationDelay: `${r.delay}s` }}
              />
            </div>
            <span className="w-11 text-right text-[13px] font-semibold text-foreground">{r.value}</span>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
