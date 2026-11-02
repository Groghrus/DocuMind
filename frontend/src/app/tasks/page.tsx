'use client';

import { useState, useEffect, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import { Sidebar } from '@/components/sidebar';
import { ThemeToggle } from '@/components/theme-toggle';
import { LanguageSwitcher } from '@/components/language-switcher';
import { Modal } from '@/components/modal';
import { tasksApi, Task } from '@/lib/api';
import {
  PlusIcon,
  TrashIcon,
  PencilSimpleIcon,
  CheckCircleIcon,
  ClockIcon,
  KanbanIcon,
  HourglassIcon,
} from '@phosphor-icons/react/ssr';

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

export default function TasksPage() {
  const t = useTranslations('tasks');
  const tc = useTranslations('common');
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [formTitle, setFormTitle] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formStatus, setFormStatus] = useState('todo');
  const [saving, setSaving] = useState(false);

  const fetchTasks = useCallback(async () => {
    try {
      const res = await tasksApi.list();
      setTasks(res.data);
    } catch {
      setError(tc('error'));
    } finally {
      setLoading(false);
    }
  }, [tc]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const openCreate = () => {
    setEditingTask(null);
    setFormTitle('');
    setFormDescription('');
    setFormStatus('todo');
    setModalOpen(true);
  };

  const openEdit = (task: Task) => {
    setEditingTask(task);
    setFormTitle(task.title);
    setFormDescription(task.description || '');
    setFormStatus(task.status);
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (!formTitle.trim()) return;
    setSaving(true);
    setError('');
    try {
      if (editingTask) {
        await tasksApi.update(editingTask.id, {
          title: formTitle,
          description: formDescription || undefined,
          status: formStatus,
        });
        setSuccess(t('taskUpdated'));
      } else {
        await tasksApi.create({
          title: formTitle,
          description: formDescription || undefined,
        });
        setSuccess(t('taskCreated'));
      }
      setModalOpen(false);
      await fetchTasks();
    } catch {
      setError(tc('error'));
    } finally {
      setSaving(false);
    }
  };

  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      await tasksApi.delete(deleteId);
      setSuccess(t('taskDeleted'));
      setDeleteId(null);
      await fetchTasks();
    } catch {
      setError(tc('error'));
    } finally {
      setDeleting(false);
    }
  };

  const handleStatusChange = async (task: Task, newStatus: string) => {
    try {
      await tasksApi.update(task.id, { status: newStatus });
      await fetchTasks();
    } catch {
      setError(tc('error'));
    }
  };

  const columns = [
    { key: 'todo', label: t('todo') },
    { key: 'in_progress', label: t('inProgress') },
    { key: 'done', label: t('done') },
  ];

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
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-bold">{t('title')}</h1>
            <button
              onClick={openCreate}
              className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg font-medium hover:opacity-90 transition-colors"
            >
              <PlusIcon size={20} />
              {t('newTask')}
            </button>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-destructive/10 border border-destructive/20 rounded-lg text-destructive text-sm">
              {error}
            </div>
          )}
          {success && (
            <div className="mb-4 p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-lg text-emerald-600 dark:text-emerald-400 text-sm">
              {success}
            </div>
          )}

          {loading ? (
            <div className="text-center py-12 text-muted-foreground">{tc('loading')}</div>
          ) : tasks.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <KanbanIcon size={48} className="mx-auto mb-3 opacity-50" />
              Нет задач. Создайте первую!
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {columns.map((col) => (
                <div key={col.key} className="bg-card rounded-xl border border-border p-4">
                  <h3 className="font-semibold mb-3 text-sm text-muted-foreground uppercase tracking-wide">
                    {col.label}
                  </h3>
                  <div className="space-y-2">
                    {tasks
                      .filter((task) => task.status === col.key)
                      .map((task) => (
                        <div
                          key={task.id}
                          className="bg-background rounded-lg border border-border p-3 group"
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-sm truncate">{task.title}</p>
                              {task.description && (
                                <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                                  {task.description}
                                </p>
                              )}
                            </div>
                            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity ml-2">
                              <button
                                onClick={() => openEdit(task)}
                                className="p-1 rounded hover:bg-accent"
                              >
                                <PencilSimpleIcon size={14} />
                              </button>
                              <button
                                onClick={() => setDeleteId(task.id)}
                                className="p-1 rounded hover:bg-destructive/10 text-destructive"
                              >
                                <TrashIcon size={14} />
                              </button>
                            </div>
                          </div>
                          <div className="flex items-center gap-1 mt-2">
                            {columns.map((c) => (
                              <button
                                key={c.key}
                                onClick={() => handleStatusChange(task, c.key)}
                                className={`text-xs px-2 py-0.5 rounded-full transition-colors ${
                                  task.status === c.key
                                    ? statusColors[c.key]
                                    : 'text-muted-foreground hover:bg-accent'
                                }`}
                              >
                                {statusIcons[c.key]}
                              </button>
                            ))}
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Modal for Create/Edit */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingTask ? t('editTask') : t('newTask')}
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">{t("taskTitle")}</label>
            <input
              type="text"
              value={formTitle}
              onChange={(e) => setFormTitle(e.target.value)}
              className="w-full px-3 py-2 border border-border rounded-lg bg-input focus:ring-2 focus:ring-ring focus:border-transparent"
              placeholder={t("taskTitlePlaceholder")}
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">{t("taskDescription")}</label>
            <textarea
              value={formDescription}
              onChange={(e) => setFormDescription(e.target.value)}
              className="w-full px-3 py-2 border border-border rounded-lg bg-input focus:ring-2 focus:ring-ring focus:border-transparent"
              rows={3}
              placeholder={t("taskDescription")}
            />
          </div>
          {editingTask && (
            <div>
              <label className="block text-sm font-medium mb-1">{t("taskStatus")}</label>
              <select
                value={formStatus}
                onChange={(e) => setFormStatus(e.target.value)}
                className="w-full px-3 py-2 border border-border rounded-lg bg-input focus:ring-2 focus:ring-ring"
              >
                <option value="todo">{t("todo")}</option>
                <option value="in_progress">{t("inProgress")}</option>
                <option value="done">{t("done")}</option>
              </select>
            </div>
          )}
          <div className="flex justify-end gap-2 pt-2">
            <button
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 border border-border rounded-lg hover:bg-accent transition-colors"
            >
              {tc('cancel')}
            </button>
            <button
              onClick={handleSave}
              disabled={saving || !formTitle.trim()}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-colors disabled:opacity-50"
            >
              {saving ? tc('loading') : tc('save')}
            </button>
          </div>
        </div>
      </Modal>

      {/* Delete confirmation modal */}
      <Modal
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        title={t('deleteTask')}
      >
        <p className="text-muted-foreground mb-4">{t('deleteTaskText')}</p>
        <div className="flex justify-end gap-2">
          <button
            onClick={() => setDeleteId(null)}
            className="px-4 py-2 border border-border rounded-lg hover:bg-accent transition-colors"
          >
            {tc('cancel')}
          </button>
          <button
            onClick={handleDelete}
            disabled={deleting}
            className="px-4 py-2 bg-destructive text-destructive-foreground rounded-lg hover:opacity-90 transition-colors disabled:opacity-50"
          >
            {deleting ? tc('loading') : tc('delete')}
          </button>
        </div>
      </Modal>

    </div>
  );
}
