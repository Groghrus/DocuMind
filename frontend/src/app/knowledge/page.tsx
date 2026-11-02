'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Sidebar } from '@/components/sidebar';
import { ThemeToggle } from '@/components/theme-toggle';
import { LanguageSwitcher } from '@/components/language-switcher';
import { knowledgeApi, SearchHit } from '@/lib/api';
import {
  MagnifyingGlassIcon,
  ChatCircleIcon,
  FileTextIcon,
  DatabaseIcon,
} from '@phosphor-icons/react/ssr';

export default function KnowledgePage() {
  const t = useTranslations('knowledge');
  const tc = useTranslations('common');
  const [query, setQuery] = useState('');
  const [mode, setMode] = useState<'search' | 'ask'>('search');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<SearchHit[]>([]);
  const [answer, setAnswer] = useState('');
  const [error, setError] = useState('');

  const handleSearch = async () => {
    if (!query.trim()) return;
    setLoading(true);
    setError('');
    setResults([]);
    setAnswer('');
    try {
      if (mode === 'search') {
        const res = await knowledgeApi.search(query);
        setResults(res.data.hits);
      } else {
        const res = await knowledgeApi.ask(query);
        setAnswer(res.data.answer);
        setResults(res.data.sources);
      }
    } catch {
      setError(tc('error'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <Sidebar />
      <main className="flex-1">
        <header className="h-16 border-b border-border bg-card flex items-center justify-between px-6">
          <h2 className="text-lg font-semibold">{t('title')}</h2>
          <div className="flex items-center gap-3">
            <LanguageSwitcher />
            <ThemeToggle />
          </div>
        </header>
        <div className="p-6 max-w-4xl mx-auto">
          <h1 className="text-2xl font-bold mb-6">{t('title')}</h1>

          {/* Mode tabs */}
          <div className="flex gap-2 mb-4">
            <button
              onClick={() => setMode('search')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                mode === 'search'
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-card border border-border hover:bg-accent'
              }`}
            >
              <MagnifyingGlassIcon size={18} />
              {t('search')}
            </button>
            <button
              onClick={() => setMode('ask')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                mode === 'ask'
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-card border border-border hover:bg-accent'
              }`}
            >
              <ChatCircleIcon size={18} />
              {t('ask')}
            </button>
          </div>

          {/* Search input */}
          <div className="flex gap-2 mb-6">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              className="flex-1 px-4 py-2.5 border border-border rounded-lg bg-input focus:ring-2 focus:ring-ring focus:border-transparent"
              placeholder={t('searchPlaceholder')}
            />
            <button
              onClick={handleSearch}
              disabled={loading || !query.trim()}
              className="px-6 py-2.5 bg-primary text-primary-foreground rounded-lg font-medium hover:opacity-90 transition-colors disabled:opacity-50"
            >
              {loading ? tc('loading') : mode === 'search' ? t('search') : t('ask')}
            </button>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-destructive/10 border border-destructive/20 rounded-lg text-destructive text-sm">
              {error}
            </div>
          )}

          {/* Answer (ask mode) */}
          {answer && (
            <div className="mb-6 bg-card rounded-xl border border-border p-6">
              <h3 className="font-semibold mb-2 flex items-center gap-2">
                <ChatCircleIcon size={18} className="text-primary" />
                {t('answer')}
              </h3>
              <p className="text-foreground whitespace-pre-wrap">{answer}</p>
            </div>
          )}

          {/* Search results */}
          {results.length > 0 && (
            <div className="space-y-3">
              <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">
                {t('sources')} ({results.length})
              </h3>
              {results.map((hit, i) => (
                <div key={hit.chunk_id || i} className="bg-card rounded-xl border border-border p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium flex items-center gap-2">
                      <FileTextIcon size={16} className="text-primary" />
                      {hit.title || 'Untitled'}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {t('score')}: {(hit.score * 100).toFixed(1)}%
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground line-clamp-3">{hit.content}</p>
                </div>
              ))}
            </div>
          )}

          {!loading && results.length === 0 && query && !answer && (
            <div className="text-center py-12 text-muted-foreground">
              <DatabaseIcon size={48} className="mx-auto mb-3 opacity-50" />
              {t('noResults')}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
