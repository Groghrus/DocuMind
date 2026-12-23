import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Scrollable } from '@/components/ui/scrollable';
import { Button } from '@/components/ui/button';
import { TrashIcon, PlusIcon } from '@phosphor-icons/react/ssr';
import type { ChatSession } from '@/lib/api';

interface ChatSidebarProps {
  sessions: ChatSession[];
  activeSession: string | null;
  onSelect: (id: string) => void;
  onCreate: () => void;
  onDelete: (id: string) => void;
}

export function ChatSidebar({ sessions, activeSession, onSelect, onCreate, onDelete }: ChatSidebarProps) {
  const t = useTranslations('chat');
  const [confirmId, setConfirmId] = useState<string | null>(null);

  const handleDelete = (id: string) => {
    onDelete(id);
    setConfirmId(null);
  };

  return (
    <div className="w-64 bg-background p-4 flex flex-col shrink-0">
      <Button onClick={onCreate} className="w-full mb-4">
        <PlusIcon size={16} />
        {t('newSession')}
      </Button>
      <Scrollable className="space-y-1 -mx-1 px-1">
        {sessions.map((s) => (
          <div key={s.id} className="group relative">
            <button
              onClick={() => onSelect(s.id)}
              className={`w-full text-left px-3 py-2.5 rounded-md text-sm transition-colors pr-8 ${
                activeSession === s.id
                  ? 'bg-card font-medium text-foreground'
                  : 'text-muted-foreground hover:bg-accent/60 hover:text-foreground'
              }`}
            >
              {s.title || t('untitledSession')}
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                if (confirmId === s.id) {
                  handleDelete(s.id);
                } else {
                  setConfirmId(s.id);
                }
              }}
              className="absolute right-1 top-1/2 -translate-y-1/2 p-1 rounded text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
              aria-label="Delete session"
            >
              <TrashIcon size={14} />
            </button>
            {confirmId === s.id && (
              <div className="absolute right-1 top-1/2 -translate-y-1/2 flex items-center gap-1">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDelete(s.id);
                  }}
                  className="text-xs px-1.5 py-0.5 bg-destructive text-destructive-foreground rounded"
                >
                  ✓
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setConfirmId(null);
                  }}
                  className="text-xs px-1.5 py-0.5 bg-accent text-foreground rounded"
                >
                  ✕
                </button>
              </div>
            )}
          </div>
        ))}
      </Scrollable>
    </div>
  );
}
