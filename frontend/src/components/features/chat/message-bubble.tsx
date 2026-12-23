import { useTranslations } from 'next-intl';
import type { ChatMessage } from '@/lib/api';

interface MessageBubbleProps {
  message: ChatMessage;
}

export function MessageBubble({ message }: MessageBubbleProps) {
  const t = useTranslations('chat');

  if (message.role === 'tool') {
    const name = message.tool_calls?.name || 'tool';
    return (
      <div className="flex justify-start">
        <details className="max-w-[70%] rounded-panel bg-muted px-4 py-3 text-sm text-foreground">
          <summary className="cursor-pointer font-medium">
            {t('toolResult')}: {name}
          </summary>
          <pre className="mt-2 whitespace-pre-wrap break-all text-xs text-muted-foreground">
            {message.content || '—'}
          </pre>
        </details>
      </div>
    );
  }

  const isUser = message.role === 'user';
  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-[70%] rounded-panel px-4 py-3 ${
          isUser
            ? 'bg-primary text-primary-foreground'
            : 'bg-card text-foreground'
        }`}
      >
        <p className="whitespace-pre-wrap text-sm">{message.content}</p>
      </div>
    </div>
  );
}
