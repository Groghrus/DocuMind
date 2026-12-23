'use client';

import { useState, useEffect, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import { PageHeader } from '@/components/page-header';
import { Modal } from '@/components/modal';
import { ConfirmDialog } from '@/components/confirm-dialog';
import { Button } from '@/components/ui/button';
import { Alert } from '@/components/ui/alert';
import { useToast } from '@/components/ui/toast';
import { SkeletonCards } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/empty-state';
import { TaskBoard } from '@/components/features/tasks/task-board';
import { TaskForm, TaskFormData } from '@/components/features/tasks/task-form';
import { tasksApi, Task } from '@/lib/api';
import { PlusIcon, KanbanIcon } from '@phosphor-icons/react/ssr';

export default function TasksPage() {
  const t = useTranslations('tasks');
  const tc = useTranslations('common');
  const tu = useTranslations('ui');
  const { toast } = useToast();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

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
        toast(t('taskUpdated'), 'success');
      } else {
        await tasksApi.create({
          title: form.title,
          description: form.description || undefined,
        });
        toast(t('taskCreated'), 'success');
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
    const removed = tasks.find((task) => task.id === deleteId);
    setDeleting(true);
    try {
      await tasksApi.delete(deleteId);
      setDeleteId(null);
      await fetchTasks();
      toast(t('undoDeleted'), 'info', {
        label: tu('undo'),
        onClick: async () => {
          if (!removed) return;
          try {
            await tasksApi.create({
              title: removed.title,
              description: removed.description || undefined,
            });
            await fetchTasks();
          } catch {
            toast(tc('error'), 'error');
          }
        },
      });
    } catch {
      setError(tc('error'));
      toast(tc('error'), 'error');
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
    <>
      <main className="flex-1 flex flex-col min-w-0">
        <PageHeader title={t('title')} />
        <div className="p-4 md:p-8 flex-1 overflow-y-auto">
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-[32px] font-medium tracking-[-0.8px] leading-[1.1]">{t('title')}</h1>
            <Button onClick={openCreate}>
              <PlusIcon size={20} />
              {t('newTask')}
            </Button>
          </div>

          {error && <Alert variant="destructive" className="mb-4">{error}</Alert>}

          {loading ? (
            <SkeletonCards count={3} />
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
    </>
  );
}
