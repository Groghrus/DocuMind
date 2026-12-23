import {
  UsersIcon,
  FileTextIcon,
  CheckSquareIcon,
  DatabaseIcon,
  ChatCircleIcon,
  LockIcon,
} from '@phosphor-icons/react/ssr';
import { Card, CardContent } from '@/components/ui/card';
import { useTranslations } from 'next-intl';

export interface StatItem {
  label: string;
  value: number;
  icon: typeof UsersIcon;
  color: string;
  detail: string;
}

interface StatCardProps {
  label: string;
  value: number;
  icon: typeof UsersIcon;
  color: string;
  detail: string;
}

export function StatCard({ label, value, icon: Icon, detail }: StatCardProps) {
  return (
    <Card>
      <CardContent className="p-7">
        <div className="flex items-center justify-between mb-4">
          <span className="text-sm font-medium text-muted-foreground">{label}</span>
          <span className="w-9 h-9 rounded-lg bg-mint-tint flex items-center justify-center shrink-0">
            <Icon size={20} className="text-foreground" weight="regular" />
          </span>
        </div>
        <div className="text-[40px] font-semibold tracking-[-1px] leading-none mb-3">{value}</div>
        <p className="text-xs text-muted-foreground">{detail}</p>
      </CardContent>
    </Card>
  );
}

interface BreakdownCardProps {
  title: string;
  items: Record<string, number>;
}

export function BreakdownCard({ title, items }: BreakdownCardProps) {
  const max = Math.max(1, ...Object.values(items));
  return (
    <Card>
      <CardContent className="p-7">
        <h3 className="text-xl font-semibold tracking-[-0.025em] mb-5">{title}</h3>
        <div className="space-y-3">
          {Object.entries(items).map(([key, count]) => (
            <div key={key}>
              <div className="flex items-center justify-between text-sm mb-1.5">
                <span className="capitalize text-muted-foreground">{key}</span>
                <span className="font-semibold">{count}</span>
              </div>
              <div className="h-1.5 w-full bg-muted rounded-pill overflow-hidden">
                <div
                  className="h-full bg-primary rounded-pill"
                  style={{ width: `${Math.max(4, (count / max) * 100)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

export function NoAccess() {
  const t = useTranslations('metrics');
  return (
    <div className="flex flex-col items-center justify-center mt-20 text-muted-foreground">
      <LockIcon size={48} className="mb-4" />
      <p>{t('noAccess')}</p>
    </div>
  );
}

export { UsersIcon, FileTextIcon, CheckSquareIcon, DatabaseIcon, ChatCircleIcon };
