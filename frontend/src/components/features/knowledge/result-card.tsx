import { FileTextIcon } from '@phosphor-icons/react/ssr';
import type { SearchHit } from '@/lib/api';

interface ResultCardProps {
  hit: SearchHit;
  index: number;
}

export function ResultCard({ hit, index }: ResultCardProps) {
  const scorePercent = (hit.score * 100).toFixed(1);
  return (
    <div className="bg-card rounded-card p-5">
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm font-medium flex items-center gap-2.5">
          <span className="w-7 h-7 rounded-lg bg-mint-tint flex items-center justify-center shrink-0">
            <FileTextIcon size={16} className="text-foreground" />
          </span>
          {hit.title || 'Untitled'}
        </span>
        <span className="text-xs font-semibold text-foreground bg-mint-tint px-2.5 py-1 rounded-pill" data-testid={`score-${index}`}>
          {scorePercent}%
        </span>
      </div>
      <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3">{hit.content}</p>
    </div>
  );
}
