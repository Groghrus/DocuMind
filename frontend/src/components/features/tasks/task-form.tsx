import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select } from '@/components/ui/select';

export interface TaskFormData {
  title: string;
  description: string;
  status: string;
}

interface TaskFormProps {
  data: TaskFormData;
  onChange: (data: TaskFormData) => void;
  onSave: () => void;
  onCancel: () => void;
  saving: boolean;
  isEditing: boolean;
}

export function TaskForm({ data, onChange, onSave, onCancel, saving, isEditing }: TaskFormProps) {
  const t = useTranslations('tasks');
  const tc = useTranslations('common');
  const [touched, setTouched] = useState(false);

  const update = (patch: Partial<TaskFormData>) => {
    onChange({ ...data, ...patch });
  };

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium mb-1">{t('taskTitle')}</label>
        <Input
          type="text"
          value={data.title}
          onChange={(e) => update({ title: e.target.value })}
          onBlur={() => setTouched(true)}
          placeholder={t('taskTitlePlaceholder')}
          aria-invalid={touched && !data.title.trim()}
        />
        {touched && !data.title.trim() && (
          <p className="text-xs text-destructive mt-1">{t('titleRequired')}</p>
        )}
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">{t('taskDescription')}</label>
        <Textarea
          value={data.description}
          onChange={(e) => update({ description: e.target.value })}
          placeholder={t('taskDescription')}
          rows={3}
        />
      </div>
      {isEditing && (
        <div>
          <label className="block text-sm font-medium mb-1">{t('taskStatus')}</label>
          <Select value={data.status} onChange={(e) => update({ status: e.target.value })}>
            <option value="todo">{t('todo')}</option>
            <option value="in_progress">{t('inProgress')}</option>
            <option value="done">{t('done')}</option>
          </Select>
        </div>
      )}
      <div className="flex justify-end gap-2 pt-2">
        <Button variant="outline" onClick={onCancel}>
          {tc('cancel')}
        </Button>
        <Button onClick={onSave} disabled={saving || !data.title.trim()}>
          {saving ? tc('loading') : tc('save')}
        </Button>
      </div>
    </div>
  );
}
