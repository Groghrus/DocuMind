'use client';

import { ReactNode, useEffect } from 'react';
import { XIcon } from '@phosphor-icons/react/ssr';
import { Tooltip } from '@/components/ui/tooltip';
import { useTranslations } from 'next-intl';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}

export function Modal({ open, onClose, title, children }: ModalProps) {
  const t = useTranslations('ui');
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (open) {
      document.addEventListener('keydown', handleEsc);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', handleEsc);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative bg-card rounded-card shadow-graf w-full max-w-md mx-4 p-7 text-card-foreground">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold tracking-[-0.025em]">{title}</h2>
          <Tooltip label={t('close')} side="bottom">
            <button
              onClick={onClose}
              className="p-1.5 rounded-md hover:bg-accent transition-colors"
              aria-label={t('close')}
            >
              <XIcon size={20} />
            </button>
          </Tooltip>
        </div>
        {children}
      </div>
    </div>
  );
}
