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

export function StatCard({ label, value, icon: Icon, color, detail }: StatCardProps) {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-muted-foreground">{label}</span>
          <Icon size={24} className={color} weight="duotone" />
        </div>
        <div className="text-3xl font-bold mb-1">{value}</div>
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
  return (
    <Card>
      <CardContent className="p-6">
        <h3 className="font-semibold mb-3">{title}</h3>
        <div className="space-y-2">
          {Object.entries(items).map(([key, count]) => (
            <div key={key} className="flex items-center justify-between text-sm">
              <span className="capitalize">{key}</span>
              <span className="font-medium">{count}</span>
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
