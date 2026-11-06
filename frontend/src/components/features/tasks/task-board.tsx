import { useTranslations } from 'next-intl';
import { Scrollable } from '@/components/ui/scrollable';
import { TaskCard } from './task-card';
import type { Task } from '@/lib/api';

interface TaskBoardProps {
  tasks: Task[];
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  onStatusChange: (task: Task, status: string) => void;
}

export function TaskBoard({ tasks, onEdit, onDelete, onStatusChange }: TaskBoardProps) {
  const t = useTranslations('tasks');
  const columns = [
    { key: 'todo', label: t('todo') },
    { key: 'in_progress', label: t('inProgress') },
    { key: 'done', label: t('done') },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {columns.map((col) => (
        <div key={col.key} className="bg-card rounded-xl border border-border p-4 flex flex-col max-h-[70vh]">
          <h3 className="font-semibold mb-3 text-sm text-muted-foreground uppercase tracking-wide shrink-0">
            {col.label}
          </h3>
          <Scrollable className="space-y-2 pr-1">
            {tasks
              .filter((task) => task.status === col.key)
              .map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  columns={columns}
                  onEdit={onEdit}
                  onDelete={onDelete}
                  onStatusChange={onStatusChange}
                />
              ))}
          </Scrollable>
        </div>
      ))}
    </div>
  );
}
