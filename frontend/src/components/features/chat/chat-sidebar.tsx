import { useTranslations } from 'next-intl';
import { Scrollable } from '@/components/ui/scrollable';
import { Button } from '@/components/ui/button';
import { PlusIcon } from '@phosphor-icons/react/ssr';
import type { ChatSession } from '@/lib/api';

interface ChatSidebarProps {
  sessions: ChatSession[];
  activeSession: string | null;
  onSelect: (id: string) => void;
  onCreate: () => void;
}

export function ChatSidebar({ sessions, activeSession, onSelect, onCreate }: ChatSidebarProps) {
  const t = useTranslations('chat');
  return (
    <div className="w-64 border-r border-border bg-card p-4 flex flex-col shrink-0">
      <Button onClick={onCreate} className="w-full mb-4">
        <PlusIcon size={16} />
        {t('newSession')}
      </Button>
      <Scrollable className="space-y-1 -mx-1 px-1">
        {sessions.map((s) => (
          <button
            key={s.id}
            onClick={() => onSelect(s.id)}
            className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
              activeSession === s.id
                ? 'bg-accent text-accent-foreground'
                : 'hover:bg-accent/50'
            }`}
          >
            {s.title || t('untitledSession')}
          </button>
        ))}
      </Scrollable>
    </div>
  );
}
