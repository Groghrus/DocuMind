'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import { Sidebar } from '@/components/sidebar';
import { ThemeToggle } from '@/components/theme-toggle';
import { LanguageSwitcher } from '@/components/language-switcher';
import { chatApi, ChatSession, ChatMessage } from '@/lib/api';
import {
  PlusIcon,
  PaperPlaneTiltIcon,
  ChatCircleIcon,
  BookOpenIcon,
  SpinnerIcon,
} from '@phosphor-icons/react/ssr';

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
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const fetchSessions = useCallback(async () => {
    try {
      const res = await chatApi.listSessions();
      setSessions(res.data);
      if (res.data.length > 0 && !activeSession) {
        setActiveSession(res.data[0].id);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, [activeSession]);

  const fetchMessages = useCallback(async (sessionId: string) => {
    try {
      const res = await chatApi.getMessages(sessionId);
      setMessages(res.data);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    fetchSessions();
  }, [fetchSessions]);

  useEffect(() => {
    if (activeSession) fetchMessages(activeSession);
  }, [activeSession, fetchMessages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, streamText]);

  const createSession = async () => {
    try {
      const res = await chatApi.createSession();
      setSessions((prev) => [res.data, ...prev]);
      setActiveSession(res.data.id);
      setMessages([]);
    } catch {
      // ignore
    }
  };

  const sendMessage = async () => {
    if (!input.trim() || !activeSession || streaming) return;
    const content = input.trim();
    setInput('');
    setStreaming(true);
    setStreamText('');

    // Add user message optimistically
    const userMsg: ChatMessage = {
      id: crypto.randomUUID(),
      session_id: activeSession,
      role: 'user',
      content,
      tool_calls: null,
      created_at: new Date().toISOString(),
    };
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
        // Parse SSE events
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
              if (parsed.sources) {
                // Store sources if needed
              }
            } catch {
              fullText += data;
              setStreamText(fullText);
            }
          }
        }
      }

      // Add assistant message
      const assistantMsg: ChatMessage = {
        id: crypto.randomUUID(),
        session_id: activeSession,
        role: 'assistant',
        content: fullText,
        tool_calls: null,
        created_at: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, assistantMsg]);
      setStreamText('');
    } catch (err) {
      console.error('Stream error:', err);
      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          session_id: activeSession,
          role: 'assistant',
          content: 'Ошибка при получении ответа. Попробуйте ещё раз.',
          tool_calls: null,
          created_at: new Date().toISOString(),
        },
      ]);
    } finally {
      setStreaming(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <Sidebar />
      <main className="flex-1 flex flex-col">
        <header className="h-16 border-b border-border bg-card flex items-center justify-between px-6">
          <h2 className="text-lg font-semibold">{t('title')}</h2>
          <div className="flex items-center gap-3">
            <LanguageSwitcher />
            <ThemeToggle />
          </div>
        </header>

        <div className="flex flex-1 overflow-hidden">
          {/* Sessions sidebar */}
          <div className="w-64 border-r border-border bg-card p-4 overflow-y-auto">
            <button
              onClick={createSession}
              className="w-full flex items-center gap-2 px-3 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:opacity-90 transition-colors mb-4"
            >
              <PlusIcon size={16} />
              {t('newSession')}
            </button>
            <div className="space-y-1">
              {sessions.map((s) => (
                <button
                  key={s.id}
                  onClick={() => setActiveSession(s.id)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                    activeSession === s.id
                      ? 'bg-accent text-accent-foreground'
                      : 'hover:bg-accent/50'
                  }`}
                >
                  {s.title || 'Новая сессия'}
                </button>
              ))}
            </div>
          </div>

          {/* Chat area */}
          <div className="flex-1 flex flex-col">
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {loading ? (
                <div className="text-center text-muted-foreground">{tc('loading')}</div>
              ) : messages.length === 0 && !streaming ? (
                <div className="text-center text-muted-foreground mt-20">
                  <ChatCircleIcon size={48} className="mx-auto mb-3 opacity-50" />
                  <p>Начните диалог</p>
                </div>
              ) : (
                <>
                  {messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[70%] rounded-2xl px-4 py-2.5 ${
                          msg.role === 'user'
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-card border border-border'
                        }`}
                      >
                        <p className="whitespace-pre-wrap text-sm">{msg.content}</p>
                      </div>
                    </div>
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
                </>
              )}
            </div>

            {/* Input */}
            <div className="border-t border-border p-4">
              <div className="flex gap-2 max-w-4xl mx-auto">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && sendMessage()}
                  placeholder={t('placeholder')}
                  disabled={streaming || !activeSession}
                  className="flex-1 px-4 py-2.5 border border-border rounded-xl bg-input focus:ring-2 focus:ring-ring focus:border-transparent disabled:opacity-50"
                />
                <button
                  onClick={sendMessage}
                  disabled={streaming || !input.trim() || !activeSession}
                  className="px-4 py-2.5 bg-primary text-primary-foreground rounded-xl hover:opacity-90 transition-colors disabled:opacity-50"
                >
                  <PaperPlaneTiltIcon size={20} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
