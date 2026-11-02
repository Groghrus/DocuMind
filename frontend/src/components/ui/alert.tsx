import * as React from 'react';
import { cn } from '@/lib/utils';
import { WarningCircleIcon, CheckCircleIcon, InfoIcon } from '@phosphor-icons/react/ssr';

interface AlertProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'destructive' | 'success';
  children: React.ReactNode;
}

const icons = {
  default: InfoIcon,
  destructive: WarningCircleIcon,
  success: CheckCircleIcon,
};

const Alert = React.forwardRef<HTMLDivElement, AlertProps>(
  ({ className, variant = 'default', children, ...props }, ref) => {
    const Icon = icons[variant];
    return (
      <div
        ref={ref}
        className={cn(
          'relative w-full rounded-lg border p-3 text-sm flex items-start gap-2',
          {
            'bg-background text-foreground border-border': variant === 'default',
            'bg-destructive/10 text-destructive border-destructive/20': variant === 'destructive',
            'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20': variant === 'success',
          },
          className
        )}
        {...props}
      >
        <Icon size={18} className="mt-0.5 shrink-0" />
        <div className="flex-1">{children}</div>
      </div>
    );
  }
);
Alert.displayName = 'Alert';

export { Alert };
