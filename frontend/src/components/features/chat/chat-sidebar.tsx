import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Scrollable } from '@/components/ui/scrollable';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { TrashIcon, PlusIcon, PencilSimpleIcon, CheckIcon, XIcon } from '@phosphor-icons/react/ssr';
import type { ChatSession } from '@/lib/api';

interface ChatSidebarProps {
  sessions: ChatSession[];
  activeSession: string | null;
  onSelect: (id: string) => void;
  onCreate: () => void;
  onDelete: (id: string) => void;
  onRename: (id: string, title: string) => Promise<void>;
}

export function ChatSidebar({ sessions, activeSession, onSelect, onCreate, onDelete, onRename }: ChatSidebarProps) {
  const t = useTranslations('chat');
  const tc = useTranslations('common');
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [saving, setSaving] = useState(false);

  const handleDelete = (id: string) => {
    onDelete(id);
    setConfirmId(null);
  };

  const startEdit = (session: ChatSession) => {
    setConfirmId(null);
    setEditingId(session.id);
    setEditTitle(session.title || '');
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditTitle('');
  };

  const saveEdit = async () => {
    const title = editTitle.trim();
    if (!editingId || !title) {
      cancelEdit();
      return;
    }
    setSaving(true);
    try {
      await onRename(editingId, title);
      cancelEdit();
    } catch {
      // parent surfaces the error
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="w-64 bg-background p-4 flex flex-col shrink-0">
      <Button onClick={onCreate} className="w-full mb-4">
        <PlusIcon size={16} />
        {t('newSession')}
      </Button>
      <Scrollable className="space-y-2 px-1 py-2 overflow-x-hidden">
        {sessions.map((s) => (
          <div key={s.id} className="group relative">
            {editingId === s.id ? (
              <div className="flex items-center gap-2 px-1">
                <Input
                  autoFocus
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') saveEdit();
                    if (e.key === 'Escape') cancelEdit();
                  }}
                  placeholder={t('sessionTitlePlaceholder')}
                  disabled={saving}
                  className="h-9 w-auto flex-1 min-w-0 text-sm"
                  aria-label={t('sessionTitlePlaceholder')}
                />
                <button
                  onClick={saveEdit}
                  disabled={saving || !editTitle.trim()}
                  className="p-1.5 shrink-0 rounded text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
                  aria-label={tc('save')}
                  title={tc('save')}
                >
                  <CheckIcon size={14} />
                </button>
                <button
                  onClick={cancelEdit}
                  className="p-1.5 shrink-0 rounded text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
                  aria-label={tc('cancel')}
                  title={tc('cancel')}
                >
                  <XIcon size={14} />
                </button>
              </div>
            ) : (
              <>
                <button
                  onClick={() => onSelect(s.id)}
                  className={`w-full text-left px-3 py-2.5 rounded-md text-sm transition-colors pr-16 truncate ${
                    activeSession === s.id
                      ? 'bg-card font-medium text-foreground'
                      : 'text-muted-foreground hover:bg-accent/60 hover:text-foreground'
                  }`}
                >
                  {s.title || t('untitledSession')}
                </button>
                {confirmId === s.id ? (
                  <div className="absolute right-1 top-1/2 -translate-y-1/2 flex items-center gap-1">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(s.id);
                      }}
                      className="text-xs px-1.5 py-0.5 bg-destructive text-destructive-foreground rounded"
                      aria-label={tc('delete')}
                    >
                      ✓
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setConfirmId(null);
                      }}
                      className="text-xs px-1.5 py-0.5 bg-accent text-foreground rounded"
                      aria-label={tc('cancel')}
                    >
                      ✕
                    </button>
                  </div>
                ) : (
                  <div className="absolute right-1 top-1/2 -translate-y-1/2 flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        startEdit(s);
                      }}
                      className="p-1 rounded text-muted-foreground hover:text-foreground hover:bg-accent"
                      aria-label={t('renameSession')}
                      title={t('renameSession')}
                    >
                      <PencilSimpleIcon size={14} />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setConfirmId(s.id);
                      }}
                      className="p-1 rounded text-muted-foreground hover:text-destructive"
                      aria-label={tc('delete')}
                      title={tc('delete')}
                    >
                      <TrashIcon size={14} />
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        ))}
      </Scrollable>
    </div>
  );
}
