import { SpinnerIcon } from '@phosphor-icons/react/ssr';

export function LoadingState({ children }: { children?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
      <SpinnerIcon size={32} className="animate-spin mb-2" />
      {children && <span className="text-sm">{children}</span>}
    </div>
  );
}
