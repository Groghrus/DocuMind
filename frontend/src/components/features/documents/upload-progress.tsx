import { useTranslations } from 'next-intl';

interface UploadProgressProps {
  progress: number;
}

export function UploadProgress({ progress }: UploadProgressProps) {
  const t = useTranslations('documents');
  return (
    <div className="mb-6">
      <div className="flex items-center justify-between text-sm mb-1">
        <span>{t('uploading')}</span>
        <span>{progress}%</span>
      </div>
      <div className="w-full bg-muted rounded-full h-2">
        <div
          className="bg-primary h-2 rounded-full transition-all"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}
