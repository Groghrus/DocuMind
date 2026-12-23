'use client';

import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
import { CheckCircleIcon, WarningCircleIcon, InfoIcon, XIcon } from '@phosphor-icons/react/ssr';
import { useTranslations } from 'next-intl';

type ToastVariant = 'success' | 'error' | 'info';

interface ToastAction {
  label: string;
  onClick: () => void;
}

interface ToastItem {
  id: number;
  message: string;
  variant: ToastVariant;
  action?: ToastAction;
}

interface ToastContextValue {
  toast: (message: string, variant?: ToastVariant, action?: ToastAction) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

const icons: Record<ToastVariant, typeof InfoIcon> = {
  success: CheckCircleIcon,
  error: WarningCircleIcon,
  info: InfoIcon,
};

const accents: Record<ToastVariant, string> = {
  success: 'text-emerald-600 dark:text-emerald-400',
  error: 'text-destructive',
  info: 'text-muted-foreground',
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const t = useTranslations('common');
  const [items, setItems] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: number) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const toast = useCallback(
    (message: string, variant: ToastVariant = 'info', action?: ToastAction) => {
      const id = Date.now() + Math.random();
      setItems((prev) => [...prev, { id, message, variant, action }]);
      window.setTimeout(() => dismiss(id), action ? 8000 : 5000);
    },
    [dismiss]
  );

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div
        aria-live="polite"
        role="status"
        className="fixed bottom-6 right-6 z-[100] flex w-80 max-w-[calc(100vw-3rem)] flex-col gap-2"
      >
        {items.map((item) => {
          const Icon = icons[item.variant];
          return (
            <div
              key={item.id}
              className="flex items-start gap-3 rounded-card bg-card p-4 shadow-graf text-card-foreground"
            >
              <Icon size={20} weight="regular" className={`mt-0.5 shrink-0 ${accents[item.variant]}`} />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium break-words">{item.message}</p>
                {item.action && (
                  <button
                    onClick={() => {
                      item.action?.onClick();
                      dismiss(item.id);
                    }}
                    className="mt-2 text-xs font-semibold underline underline-offset-4 hover:opacity-80"
                  >
                    {item.action.label}
                  </button>
                )}
              </div>
              <button
                onClick={() => dismiss(item.id)}
                className="text-muted-foreground hover:text-foreground transition-colors"
                aria-label={t('dismiss')}
              >
                <XIcon size={16} />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}
