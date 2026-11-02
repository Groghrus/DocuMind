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
  const config: Record<string, { icon: React.ReactNode; color: string; label: string }> = {
    uploaded: { icon: <ClockIcon size={14} />, color: 'text-muted-foreground', label: t('uploaded') },
    extracting: { icon: <SpinnerIcon size={14} className="animate-spin" />, color: 'text-amber-500', label: t('processing') },
    classifying: { icon: <SpinnerIcon size={14} className="animate-spin" />, color: 'text-amber-500', label: t('processing') },
    extracting_fields: { icon: <SpinnerIcon size={14} className="animate-spin" />, color: 'text-amber-500', label: t('processing') },
    ready: { icon: <CheckCircleIcon size={14} weight="fill" />, color: 'text-emerald-500', label: t('ready') },
    failed: { icon: <WarningCircleIcon size={14} weight="fill" />, color: 'text-destructive', label: t('failed') },
  };
  const c = config[status] || config.uploaded;
  return (
    <span className={`flex items-center gap-1 text-xs font-medium ${c.color}`}>
      {c.icon}
      {c.label}
    </span>
  );
}
