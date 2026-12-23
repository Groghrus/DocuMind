'use client';

import { Modal } from '@/components/modal';
import { Button } from '@/components/ui/button';
import { useTranslations } from 'next-intl';

interface ErrorDialogProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  message: string;
  onRetry?: () => void;
}

export function ErrorDialog({ open, onClose, title, message, onRetry }: ErrorDialogProps) {
  const t = useTranslations('ui');
  return (
    <Modal open={open} onClose={onClose} title={title || t('errorTitle')}>
      <div className="rounded-panel bg-destructive/10 p-4 text-sm text-destructive" role="alert">
        {message}
      </div>
      <div className="mt-6 flex justify-end gap-2">
        <Button variant="outline" onClick={onClose}>
          {t('close')}
        </Button>
        {onRetry && <Button onClick={onRetry}>{t('retry')}</Button>}
      </div>
    </Modal>
  );
}
