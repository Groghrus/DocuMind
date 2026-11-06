import { cn } from '@/lib/utils';

interface ScrollableProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export function Scrollable({ children, className, ...props }: ScrollableProps) {
  return (
    <div
      className={cn('overflow-y-auto scrollbar-thin', className)}
      {...props}
    >
      {children}
    </div>
  );
}
