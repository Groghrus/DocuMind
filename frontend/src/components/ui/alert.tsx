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
        role={variant === 'destructive' ? 'alert' : 'status'}
        aria-live={variant === 'destructive' ? 'assertive' : 'polite'}
        className={cn(
          'relative w-full rounded-panel p-3.5 text-sm flex items-start gap-2.5',
          {
            'bg-muted text-foreground': variant === 'default',
            'bg-destructive/10 text-destructive': variant === 'destructive',
            'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400': variant === 'success',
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
