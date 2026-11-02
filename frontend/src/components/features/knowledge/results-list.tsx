import { useTranslations } from 'next-intl';
import { EmptyState } from '@/components/ui/empty-state';
import { Scrollable } from '@/components/ui/scrollable';
import { DatabaseIcon } from '@phosphor-icons/react/ssr';
import { AnswerCard } from './answer-card';
import { ResultCard } from './result-card';
import type { SearchHit } from '@/lib/api';

interface ResultsListProps {
  results: SearchHit[];
  answer: string;
  query: string;
  loading: boolean;
  hasSearched: boolean;
}

export function ResultsList({ results, answer, query, loading, hasSearched }: ResultsListProps) {
  const t = useTranslations('knowledge');

  if (hasSearched && !loading && results.length === 0 && query && !answer) {
    return (
      <EmptyState
        icon={<DatabaseIcon size={48} />}
        title={t('noResults')}
      />
    );
  }

  return (
    <>
      {answer && <AnswerCard answer={answer} />}
      {results.length > 0 && (
        <Scrollable className="space-y-3 max-h-[50vh]">
          <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide sticky top-0 bg-background py-1">
            {t('sources')} ({results.length})
          </h3>
          {results.map((hit, i) => (
            <ResultCard key={hit.chunk_id || i} hit={hit} index={i} />
          ))}
        </Scrollable>
      )}
    </>
  );
}
