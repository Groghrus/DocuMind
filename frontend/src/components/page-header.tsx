import { LanguageSwitcher } from '@/components/language-switcher';
import { ThemeToggle } from '@/components/theme-toggle';

interface PageHeaderProps {
  title: React.ReactNode;
  actions?: React.ReactNode;
}

export function PageHeader({ title, actions }: PageHeaderProps) {
  return (
    <header className="h-16 border-b border-border bg-card flex items-center justify-between px-6 shrink-0">
      <h2 className="text-lg font-semibold">{title}</h2>
      <div className="flex items-center gap-3">
        {actions}
        <LanguageSwitcher />
        <ThemeToggle />
      </div>
    </header>
  );
}
