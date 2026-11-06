import { useTranslations } from 'next-intl';
import {
  MagnifyingGlassIcon,
  ChatCircleIcon,
} from '@phosphor-icons/react/ssr';

interface SearchTabsProps {
  mode: 'search' | 'ask';
  onChange: (mode: 'search' | 'ask') => void;
}

export function SearchTabs({ mode, onChange }: SearchTabsProps) {
  const t = useTranslations('knowledge');
  const tabs: { key: 'search' | 'ask'; label: string; icon: typeof MagnifyingGlassIcon }[] = [
    { key: 'search', label: t('search'), icon: MagnifyingGlassIcon },
    { key: 'ask', label: t('ask'), icon: ChatCircleIcon },
  ];

  return (
    <div className="flex gap-2 mb-4">
      {tabs.map(({ key, label, icon: Icon }) => (
        <button
          key={key}
          onClick={() => onChange(key)}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            mode === key
              ? 'bg-primary text-primary-foreground'
              : 'bg-card border border-border hover:bg-accent'
          }`}
        >
          <Icon size={18} />
          {label}
        </button>
      ))}
    </div>
  );
}
