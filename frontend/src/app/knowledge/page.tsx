'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { PageShell } from '@/components/page-shell';
import { PageHeader } from '@/components/page-header';
import { Alert } from '@/components/ui/alert';
import { LoadingState } from '@/components/ui/loading-state';
import { SearchTabs } from '@/components/features/knowledge/search-tabs';
import { SearchBox } from '@/components/features/knowledge/search-box';
import { ResultsList } from '@/components/features/knowledge/results-list';
import { knowledgeApi, SearchHit } from '@/lib/api';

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
    <PageShell>
      <main className="flex-1 flex flex-col min-w-0">
        <PageHeader title={t('title')} />
        <div className="p-6 max-w-4xl mx-auto flex-1 overflow-y-auto">
          <h1 className="text-2xl font-bold mb-6">{t('title')}</h1>

          <SearchTabs mode={mode} onChange={setMode} />
          <SearchBox
            query={query}
            onChange={setQuery}
            onSubmit={handleSearch}
            loading={loading}
            mode={mode}
          />

          {error && <Alert variant="destructive" className="mb-4">{error}</Alert>}

          {loading ? (
            <LoadingState>{tc('loading')}</LoadingState>
          ) : (
            <ResultsList results={results} answer={answer} query={query} loading={loading} />
          )}
        </div>
      </main>
    </PageShell>
  );
}
