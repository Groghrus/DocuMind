'use client';

import { useTranslations } from 'next-intl';
import { Card, CardContent } from '@/components/ui/card';

interface Step {
  num: string;
  title: string;
  tech: string;
  x: number;
  y: number;
  w: number;
  h: number;
  icon: number;
}

/** Иконки этапов — простые SVG-примитивы в мятной плитке */
function StepIcon({ kind, x, y }: { kind: number; x: number; y: number }) {
  const common = { fill: 'none', stroke: 'var(--foreground)', strokeWidth: 1.5, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  const g = (children: React.ReactNode) => <g transform={`translate(${x} ${y})`}>{children}</g>;
  switch (kind) {
    case 0: return g(<path d="M4 2h10l4 4v16H4z" {...common} />);
    case 1: return g(<><path d="M2 6h20M2 12h20M2 18h14" {...common} /></>);
    case 2: return g(<><rect x="2" y="4" width="20" height="16" rx="2" {...common} /><path d="M6 10h12M6 14h8" {...common} /></>);
    case 3: return g(<><path d="M2 8h20M2 14h20M2 20h14" {...common} /><circle cx="20" cy="20" r="2" {...common} /></>);
    case 4: return g(<><ellipse cx="12" cy="6" rx="9" ry="3.5" {...common} /><path d="M3 6v12c0 2 18 2 18 0V6" {...common} /></>);
    case 5: return g(<><circle cx="10" cy="10" r="7" {...common} /><path d="M15 15l6 6" {...common} /></>);
    default: return g(<><rect x="3" y="3" width="18" height="14" rx="2" {...common} /><path d="M7 9h10M7 13h6" {...common} /></>);
  }
}

export function PipelineScheme() {
  const t = useTranslations('dashboard');

  const steps: Step[] = [
    { num: '01 · INPUT', title: t('step1'), tech: t('step1Tech'), x: 40, y: 32, w: 222, h: 120, icon: 0 },
    { num: '02 · EXTRACT', title: t('step2'), tech: t('step2Tech'), x: 300, y: 32, w: 252, h: 120, icon: 1 },
    { num: '03 · LLM', title: t('step3'), tech: t('step3Tech'), x: 590, y: 32, w: 252, h: 120, icon: 2 },
    { num: '04 · EMBED', title: t('step4'), tech: t('step4Tech'), x: 880, y: 32, w: 220, h: 120, icon: 3 },
    { num: '05 · STORE', title: t('step5'), tech: t('step5Tech'), x: 880, y: 238, w: 220, h: 120, icon: 4 },
    { num: '06 · RAG', title: t('step6'), tech: t('step6Tech'), x: 590, y: 238, w: 252, h: 120, icon: 5 },
    { num: '07 · OUTPUT', title: t('step7'), tech: t('step7Tech'), x: 300, y: 238, w: 252, h: 120, icon: 6 },
  ];

  // Соединители с зазором от границ узлов: стрелки не заходят в область подсветки
  const connections = [
    { d: 'M266 92 H296', pulse: '' },
    { d: 'M556 92 H586', pulse: '' },
    { d: 'M846 92 H876', pulse: 'dm-mint' },
    { d: 'M990 156 V234', pulse: 'dm-mint' },
    { d: 'M876 298 H846', pulse: 'dm-mint' },
    { d: 'M586 298 H556', pulse: '' },
  ];

  return (
    <Card className="mb-8">
      <CardContent className="p-7">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground mb-3">
              {t('pipelineEyebrow')}
            </p>
            <h2 className="text-2xl font-semibold tracking-[-0.025em]">{t('pipelineTitle')}</h2>
          </div>
          <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
            <span className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-[#00b9f1]" />{t('legendDocFlow')}</span>
            <span className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-[#00f2e6]" />{t('legendVector')}</span>
            <span className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-[#8dc63f]" />{t('legendAutomation')}</span>
          </div>
        </div>

        {/* Десктоп: SVG-схема с анимированным потоком данных */}
        <svg className="hidden md:block w-full h-auto" viewBox="0 0 1140 470" role="img" aria-label={t('pipelineTitle')}>
          <defs>
            <marker id="dm-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M0 0 L10 5 L0 10 z" fill="var(--border)" />
            </marker>
          </defs>

          {connections.map((c) => (
            <path key={`l-${c.d}`} className="dm-link" d={c.d} markerEnd="url(#dm-arrow)" />
          ))}
          <path className="dm-link" d="M715 156 V405 H836" markerEnd="url(#dm-arrow)" />
          {connections.map((c) => (
            <path key={`p-${c.d}`} className={`dm-pulse ${c.pulse}`} d={c.d} />
          ))}
          <path className="dm-pulse dm-moss" d="M715 156 V405 H836" />
          <text className="dm-branch-label" x="726" y="398">{t('webhookLabel')}</text>

          {steps.map((s, i) => (
            <g key={s.num} className="dm-node" style={{ animationDelay: `${0.05 + i * 0.1}s` }}>
              <rect className="dm-body" x={s.x} y={s.y} width={s.w} height={s.h} rx="20" />
              {/* halo строго внутри габаритов карточки */}
              <rect className="dm-halo" x={s.x + 2} y={s.y + 2} width={s.w - 4} height={s.h - 4} rx="18" />
              <rect className="dm-tile" x={s.x + 20} y={s.y + 20} width="40" height="40" rx="8" />
              <StepIcon kind={s.icon} x={s.x + 27} y={s.y + 27} />
              <text className="dm-num" x={s.x + 74} y={s.y + 30}>{s.num}</text>
              <text className="dm-title" x={s.x + 74} y={s.y + 50}>{s.title}</text>
              <text className="dm-tech" x={s.x + 20} y={s.y + 90}>{s.tech}</text>
            </g>
          ))}

          <g className="dm-node" style={{ animationDelay: '.8s' }}>
            <rect className="dm-body" x="840" y="362" width="260" height="86" rx="20" />
            <rect className="dm-halo" x="842" y="364" width="256" height="82" rx="18" />
            <rect className="dm-tile" x="858" y="382" width="40" height="40" rx="8" />
            <path d="M866 402l6 6 10-12" fill="none" stroke="var(--foreground)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            <text className="dm-num" x="912" y="392">AUTOMATION</text>
            <text className="dm-title" x="912" y="412">{t('automation')}</text>
            <text className="dm-tech" x="858" y="434">{t('automationTech')}</text>
          </g>
        </svg>

        {/* Мобайл: вертикальная лесенка этапов */}
        <div className="md:hidden">
          {steps.map((s, i) => (
            <div key={s.num}>
              <div className="flex items-start gap-3 rounded-panel bg-card p-4">
                <span className="w-9 h-9 shrink-0 rounded-lg bg-mint-tint flex items-center justify-center text-xs font-semibold text-foreground">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-foreground">{s.title}</p>
                  <p className="text-xs text-muted-foreground mt-0.5 break-words">{s.tech}</p>
                </div>
              </div>
              {i < steps.length - 1 && <div className="h-4 w-0.5 bg-border ml-[30px]" />}
            </div>
          ))}
          <div className="mt-4 rounded-panel bg-mint-tint p-4">
            <p className="text-sm font-semibold text-foreground">{t('automation')}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{t('automationTech')} · {t('webhookLabel')}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
