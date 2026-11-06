import { useEffect, useRef } from 'react';
import { useTranslations } from 'next-intl';
import { LoadingState } from '@/components/ui/loading-state';
import { EmptyState } from '@/components/ui/empty-state';
import { Scrollable } from '@/components/ui/scrollable';
import { SpinnerIcon, ChatCircleIcon } from '@phosphor-icons/react/ssr';
import { MessageBubble } from './message-bubble';
import type { ChatMessage } from '@/lib/api';

interface ChatMessageListProps {
  messages: ChatMessage[];
  loading: boolean;
  streaming: boolean;
  streamText: string;
}

export function ChatMessageList({ messages, loading, streaming, streamText }: ChatMessageListProps) {
  const t = useTranslations('chat');
  const tc = useTranslations('common');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, streamText]);

  if (loading) {
    return <LoadingState>{tc('loading')}</LoadingState>;
  }

  if (messages.length === 0 && !streaming) {
    return (
      <EmptyState
        icon={<ChatCircleIcon size={48} />}
        title={t('startConversation')}
      />
    );
  }

  return (
    <Scrollable className="flex-1 p-6 space-y-4">
      {messages.map((msg) => (
        <MessageBubble key={msg.id} message={msg} />
      ))}
      {streaming && streamText && (
        <div className="flex justify-start">
          <div className="max-w-[70%] rounded-2xl px-4 py-2.5 bg-card border border-border">
            <p className="whitespace-pre-wrap text-sm">{streamText}</p>
            <span className="inline-block w-2 h-4 bg-primary animate-pulse ml-1" />
          </div>
        </div>
      )}
      {streaming && !streamText && (
        <div className="flex justify-start">
          <div className="rounded-2xl px-4 py-2.5 bg-card border border-border">
            <SpinnerIcon size={20} className="animate-spin text-primary" />
          </div>
        </div>
      )}
      <div ref={messagesEndRef} />
    </Scrollable>
  );
}
