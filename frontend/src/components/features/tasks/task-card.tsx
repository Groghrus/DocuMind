import { useTranslations } from 'next-intl';
import { Tooltip } from '@/components/ui/tooltip';
import {
  TrashIcon,
  PencilSimpleIcon,
  CheckCircleIcon,
  ClockIcon,
  HourglassIcon,
} from '@phosphor-icons/react/ssr';
import type { Task } from '@/lib/api';

const statusColors: Record<string, string> = {
  todo: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
  in_progress: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
  done: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
};

const statusIcons: Record<string, React.ReactNode> = {
  todo: <ClockIcon size={16} />,
  in_progress: <HourglassIcon size={16} />,
  done: <CheckCircleIcon size={16} weight="fill" />,
};

interface TaskCardProps {
  task: Task;
  columns: { key: string; label: string }[];
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  onStatusChange: (task: Task, status: string) => void;
}

export function TaskCard({ task, columns, onEdit, onDelete, onStatusChange }: TaskCardProps) {
  const tc = useTranslations('common');
  const tt = useTranslations('tasks');
  return (
    <div className="bg-card rounded-panel p-4 group">
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <p className="font-medium text-sm truncate">{task.title}</p>
          {task.description && (
            <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
              {task.description}
            </p>
          )}
        </div>
        <div className="flex items-center gap-1 opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto transition-opacity ml-2">
          <Tooltip label={tt('editTask')} side="bottom">
            <button
              onClick={() => onEdit(task)}
              className="p-1 rounded hover:bg-accent"
              aria-label={tt('editTask')}
            >
              <PencilSimpleIcon size={14} />
            </button>
          </Tooltip>
          <Tooltip label={tc('delete')} side="bottom">
            <button
              onClick={() => onDelete(task.id)}
              className="p-1 rounded hover:bg-destructive/10 text-destructive"
              aria-label={tc('delete')}
            >
              <TrashIcon size={14} />
            </button>
          </Tooltip>
        </div>
      </div>
      <div className="flex items-center gap-1 mt-2">
        {columns.map((c) => (
          <button
            key={c.key}
            onClick={() => onStatusChange(task, c.key)}
            className={`text-xs px-2 py-0.5 rounded-full transition-colors ${
              task.status === c.key
                ? statusColors[c.key]
                : 'text-muted-foreground hover:bg-accent'
            }`}
            aria-label={c.label}
          >
            {statusIcons[c.key]}
          </button>
        ))}
      </div>
    </div>
  );
}
