'use client';

import { useState, useEffect, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import { PageShell } from '@/components/page-shell';
import { PageHeader } from '@/components/page-header';
import { Modal } from '@/components/modal';
import { ConfirmDialog } from '@/components/confirm-dialog';
import { Button } from '@/components/ui/button';
import { Alert } from '@/components/ui/alert';
import { LoadingState } from '@/components/ui/loading-state';
import { EmptyState } from '@/components/ui/empty-state';
import { TaskBoard } from '@/components/features/tasks/task-board';
import { TaskForm, TaskFormData } from '@/components/features/tasks/task-form';
import { tasksApi, Task } from '@/lib/api';
import { PlusIcon, KanbanIcon } from '@phosphor-icons/react/ssr';

export default function TasksPage() {
  const t = useTranslations('tasks');
  const tc = useTranslations('common');
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [form, setForm] = useState<TaskFormData>({ title: '', description: '', status: 'todo' });
  const [saving, setSaving] = useState(false);

  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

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
    setForm({ title: '', description: '', status: 'todo' });
    setModalOpen(true);
  };

  const openEdit = (task: Task) => {
    setEditingTask(task);
    setForm({
      title: task.title,
      description: task.description || '',
      status: task.status,
    });
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (!form.title.trim()) return;
    setSaving(true);
    setError('');
    try {
      if (editingTask) {
        await tasksApi.update(editingTask.id, {
          title: form.title,
          description: form.description || undefined,
          status: form.status,
        });
        setSuccess(t('taskUpdated'));
      } else {
        await tasksApi.create({
          title: form.title,
          description: form.description || undefined,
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

  return (
    <PageShell>
      <main className="flex-1 flex flex-col min-w-0">
        <PageHeader title={t('title')} />
        <div className="p-8 flex-1 overflow-y-auto">
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-[32px] font-medium tracking-[-0.8px] leading-[1.1]">{t('title')}</h1>
            <Button onClick={openCreate}>
              <PlusIcon size={20} />
              {t('newTask')}
            </Button>
          </div>

          {error && <Alert variant="destructive" className="mb-4">{error}</Alert>}
          {success && <Alert variant="success" className="mb-4">{success}</Alert>}

          {loading ? (
            <LoadingState>{tc('loading')}</LoadingState>
          ) : tasks.length === 0 ? (
            <EmptyState
              icon={<KanbanIcon size={48} />}
              title={t('noTasks')}
              description={t('createFirstTask')}
            />
          ) : (
            <TaskBoard
              tasks={tasks}
              onEdit={openEdit}
              onDelete={setDeleteId}
              onStatusChange={handleStatusChange}
            />
          )}
        </div>
      </main>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingTask ? t('editTask') : t('newTask')}
      >
        <TaskForm
          data={form}
          onChange={setForm}
          onSave={handleSave}
          onCancel={() => setModalOpen(false)}
          saving={saving}
          isEditing={!!editingTask}
        />
      </Modal>

      <ConfirmDialog
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        title={t('deleteTask')}
        description={t('deleteTaskText')}
        confirmText={tc('delete')}
        cancelText={tc('cancel')}
        onConfirm={handleDelete}
        loading={deleting}
        variant="destructive"
      />
    </PageShell>
  );
}
