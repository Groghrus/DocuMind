'use client';

import { useState, useRef } from 'react';
import { useTranslations } from 'next-intl';
import { PageShell } from '@/components/page-shell';
import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { Alert } from '@/components/ui/alert';
import { LoadingState } from '@/components/ui/loading-state';
import { SearchTabs } from '@/components/features/knowledge/search-tabs';
import { ResultsList } from '@/components/features/knowledge/results-list';
import { knowledgeApi, SearchHit } from '@/lib/api';
import { UploadSimpleIcon, XIcon } from '@phosphor-icons/react/ssr';

export default function KnowledgePage() {
  const t = useTranslations('knowledge');
  const tc = useTranslations('common');
  const [query, setQuery] = useState('');
  const [mode, setMode] = useState<'search' | 'ask'>('search');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<SearchHit[]>([]);
  const [answer, setAnswer] = useState('');
  const [error, setError] = useState('');
  const [hasSearched, setHasSearched] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSearch = async () => {
    if (!query.trim()) return;
    setLoading(true);
    setError('');
    setResults([]);
    setAnswer('');
    setHasSearched(true);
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

  const handleClear = () => {
    setQuery('');
    setResults([]);
    setAnswer('');
    setError('');
    setHasSearched(false);
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError('');
    setUploadSuccess('');
    try {
      await knowledgeApi.upload(file);
      setUploadSuccess(t('uploadSuccess'));
      // Reset file input
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch {
      setError(t('uploadError'));
    } finally {
      setUploading(false);
    }
  };

  return (
    <PageShell>
      <main className="flex-1 flex flex-col min-w-0">
        <PageHeader title={t('title')} />
        <div className="p-8 flex-1 overflow-y-auto">
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-[32px] font-medium tracking-[-0.8px] leading-[1.1]">{t('title')}</h1>
            <div>
              <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                accept=".pdf,.docx,.xlsx,.txt"
                onChange={handleUpload}
                disabled={uploading}
              />
              <Button
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
              >
                <UploadSimpleIcon size={18} />
                {uploading ? tc('loading') : t('upload')}
              </Button>
            </div>
          </div>

          <SearchTabs mode={mode} onChange={setMode} />

          <div className="flex gap-3 mb-8">
            <div className="relative flex-1">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                placeholder={t('searchPlaceholder')}
                className="w-full h-11 px-4 py-2.5 rounded-md bg-input text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-foreground/15 transition-shadow"
              />
              {query && (
                <button
                  onClick={handleClear}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  aria-label="Clear"
                >
                  <XIcon size={16} />
                </button>
              )}
            </div>
            <button
              onClick={handleSearch}
              disabled={loading || !query.trim()}
              className="px-5 h-11 bg-primary text-primary-foreground rounded-md text-sm font-medium shadow-graf hover:opacity-90 transition-colors disabled:opacity-50"
            >
              {loading ? tc('loading') : mode === 'search' ? t('search') : t('ask')}
            </button>
          </div>

          {error && <Alert variant="destructive" className="mb-4">{error}</Alert>}
          {uploadSuccess && <Alert variant="success" className="mb-4">{uploadSuccess}</Alert>}

          {loading ? (
            <LoadingState>{tc('loading')}</LoadingState>
          ) : (
            <ResultsList results={results} answer={answer} query={query} loading={loading} hasSearched={hasSearched} />
          )}
        </div>
      </main>
    </PageShell>
  );
}
