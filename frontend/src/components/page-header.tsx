import { LanguageSwitcher } from '@/components/language-switcher';
import { ThemeToggle } from '@/components/theme-toggle';

interface PageHeaderProps {
  title: React.ReactNode;
  actions?: React.ReactNode;
}

export function PageHeader({ title, actions }: PageHeaderProps) {
  return (
    <header className="h-20 bg-background flex items-center justify-between pl-16 pr-4 md:pl-8 md:pr-8 shrink-0">
      <h2 className="text-xl font-semibold tracking-[-0.025em]">{title}</h2>
      <div className="flex items-center gap-2.5">
        {actions}
        <LanguageSwitcher />
        <ThemeToggle />
      </div>
    </header>
  );
}
