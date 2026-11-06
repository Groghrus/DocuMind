import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface SearchBoxProps {
  query: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  loading: boolean;
  mode: 'search' | 'ask';
}

export function SearchBox({ query, onChange, onSubmit, loading, mode }: SearchBoxProps) {
  const t = useTranslations('knowledge');
  const tc = useTranslations('common');
  return (
    <div className="flex gap-2 mb-6">
      <Input
        type="text"
        value={query}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && onSubmit()}
        placeholder={t('searchPlaceholder')}
        className="flex-1"
      />
      <Button onClick={onSubmit} disabled={loading || !query.trim()}>
        {loading ? tc('loading') : mode === 'search' ? t('search') : t('ask')}
      </Button>
    </div>
  );
}
