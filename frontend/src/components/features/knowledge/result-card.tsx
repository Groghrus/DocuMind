import { FileTextIcon } from '@phosphor-icons/react/ssr';
import type { SearchHit } from '@/lib/api';

interface ResultCardProps {
  hit: SearchHit;
  index: number;
}

export function ResultCard({ hit, index }: ResultCardProps) {
  const scorePercent = (hit.score * 100).toFixed(1);
  return (
    <div className="bg-card rounded-xl border border-border p-4">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium flex items-center gap-2">
          <FileTextIcon size={16} className="text-primary" />
          {hit.title || 'Untitled'}
        </span>
        <span className="text-xs text-muted-foreground" data-testid={`score-${index}`}>
          {scorePercent}%
        </span>
      </div>
      <p className="text-sm text-muted-foreground line-clamp-3">{hit.content}</p>
    </div>
  );
}
