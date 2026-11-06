'use client';

import { useState, useEffect, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import { PageShell } from '@/components/page-shell';
import { PageHeader } from '@/components/page-header';
import { ChatSidebar } from '@/components/features/chat/chat-sidebar';
import { ChatMessageList } from '@/components/features/chat/chat-message-list';
import { ChatInput } from '@/components/features/chat/chat-input';
import { chatApi, ChatSession, ChatMessage } from '@/lib/api';

let messageIdCounter = 0;

function buildMessage(sessionId: string, role: ChatMessage['role'], content: string): ChatMessage {
  messageIdCounter += 1;
  return {
    id: `${sessionId}-${role}-${messageIdCounter}`,
    session_id: sessionId,
    role,
    content,
    tool_calls: null,
    created_at: '',
  };
}

export default function ChatPage() {
  const t = useTranslations('chat');
  const tc = useTranslations('common');
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSession, setActiveSession] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [streaming, setStreaming] = useState(false);
  const [streamText, setStreamText] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchSessions = useCallback(async () => {
    try {
      const res = await chatApi.listSessions();
      setSessions(res.data);
      if (res.data.length > 0 && !activeSession) {
        setActiveSession(res.data[0].id);
      }
    } catch {
      setError(tc('error'));
    } finally {
      setLoading(false);
    }
  }, [activeSession, tc]);

  const fetchMessages = useCallback(async (sessionId: string) => {
    try {
      const res = await chatApi.getMessages(sessionId);
      setMessages(res.data);
    } catch {
      setError(tc('error'));
    }
  }, [tc]);

  useEffect(() => {
    fetchSessions();
  }, [fetchSessions]);

  useEffect(() => {
    if (activeSession) fetchMessages(activeSession);
  }, [activeSession, fetchMessages]);

  const createSession = async () => {
    try {
      const res = await chatApi.createSession();
      setSessions((prev) => [res.data, ...prev]);
      setActiveSession(res.data.id);
      setMessages([]);
    } catch {
      setError(tc('error'));
    }
  };

  const sendMessage = async () => {
    if (!input.trim() || !activeSession || streaming) return;
    const content = input.trim();
    setInput('');
    setStreaming(true);
    setStreamText('');
    setError('');

    const userMsg = buildMessage(activeSession, 'user', content);
    setMessages((prev) => [...prev, userMsg]);

    try {
      const token = localStorage.getItem('token');
      const url = chatApi.sendMessage(activeSession, content);
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ content }),
      });

      if (!response.body) throw new Error('No stream');

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let fullText = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split('\n');
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6);
            if (data === '[DONE]') continue;
            try {
              const parsed = JSON.parse(data);
              if (parsed.content) {
                fullText += parsed.content;
                setStreamText(fullText);
              }
            } catch {
              fullText += data;
              setStreamText(fullText);
            }
          }
        }
      }

      const assistantMsg = buildMessage(activeSession, 'assistant', fullText);
      setMessages((prev) => [...prev, assistantMsg]);
      setStreamText('');
    } catch {
      setMessages((prev) => [
        ...prev,
        buildMessage(activeSession, 'assistant', tc('error')),
      ]);
    } finally {
      setStreaming(false);
    }
  };

  return (
    <PageShell>
      <main className="flex-1 flex flex-col min-w-0">
        <PageHeader title={t('title')} />
        {error && (
          <div className="px-6 pt-4">
            <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg text-destructive text-sm">
              {error}
            </div>
          </div>
        )}
        <div className="flex flex-1 overflow-hidden">
          <ChatSidebar
            sessions={sessions}
            activeSession={activeSession}
            onSelect={setActiveSession}
            onCreate={createSession}
            onDelete={async (id) => {
              try {
                await chatApi.deleteSession(id);
                setSessions((prev) => prev.filter((s) => s.id !== id));
                if (activeSession === id) {
                  setActiveSession(null);
                  setMessages([]);
                }
              } catch {
                setError(tc('error'));
              }
            }}
          />
          <div className="flex-1 flex flex-col min-w-0">
            <ChatMessageList
              messages={messages}
              loading={loading}
              streaming={streaming}
              streamText={streamText}
            />
            <ChatInput
              value={input}
              onChange={setInput}
              onSend={sendMessage}
              disabled={streaming || !activeSession}
            />
          </div>
        </div>
      </main>
    </PageShell>
  );
}
