import { useTranslations } from 'next-intl';
import {
  ClockIcon,
  SpinnerIcon,
  CheckCircleIcon,
  WarningCircleIcon,
} from '@phosphor-icons/react/ssr';
import type { Document } from '@/lib/api';

interface DocumentStatusBadgeProps {
  status: Document['status'];
}

export function DocumentStatusBadge({ status }: DocumentStatusBadgeProps) {
  const t = useTranslations('documents');
  const config: Record<string, { icon: React.ReactNode; classes: string; label: string }> = {
    uploaded: { icon: <ClockIcon size={13} />, classes: 'bg-muted text-muted-foreground', label: t('uploaded') },
    extracting: { icon: <SpinnerIcon size={13} className="animate-spin" />, classes: 'bg-amber-500/15 text-amber-700 dark:text-amber-300', label: t('processing') },
    classifying: { icon: <SpinnerIcon size={13} className="animate-spin" />, classes: 'bg-amber-500/15 text-amber-700 dark:text-amber-300', label: t('processing') },
    extracting_fields: { icon: <SpinnerIcon size={13} className="animate-spin" />, classes: 'bg-amber-500/15 text-amber-700 dark:text-amber-300', label: t('processing') },
    ready: { icon: <CheckCircleIcon size={13} weight="fill" />, classes: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300', label: t('ready') },
    failed: { icon: <WarningCircleIcon size={13} weight="fill" />, classes: 'bg-destructive/15 text-destructive', label: t('failed') },
  };
  const c = config[status] || config.uploaded;
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-pill ${c.classes}`}>
      {c.icon}
      {c.label}
    </span>
  );
}
