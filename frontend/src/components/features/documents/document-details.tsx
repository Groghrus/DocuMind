'use client';

import { useTranslations } from 'next-intl';
import { Modal } from '@/components/modal';
import { Button } from '@/components/ui/button';
import { DocumentStatusBadge } from '@/components/document-status-badge';
import { Scrollable } from '@/components/ui/scrollable';
import type { Document } from '@/lib/api';

interface DocumentDetailsProps {
  document: Document | null;
  onClose: () => void;
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function DocumentDetails({ document, onClose }: DocumentDetailsProps) {
  const t = useTranslations('documents');
  const tc = useTranslations('ui');

  if (!document) return null;

  const fields = document.fields && Object.keys(document.fields).length > 0
    ? Object.entries(document.fields)
    : [];

  return (
    <Modal open={!!document} onClose={onClose} title={t('details')}>
      <div className="space-y-5">
        <div>
          <p className="text-base font-semibold tracking-[-0.025em] break-all">{document.filename}</p>
          <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
            <span>{document.doc_type || '—'}</span>
            <span>{formatSize(document.size_bytes)}</span>
            <span>{t('createdAt')}: {new Date(document.created_at).toLocaleString()}</span>
          </div>
          <div className="mt-3"><DocumentStatusBadge status={document.status} /></div>
        </div>

        {document.error && (
          <div role="alert" className="rounded-panel bg-destructive/10 p-4 text-sm text-destructive">
            <p className="font-semibold mb-1">{t('errorDetails')}</p>
            {document.error}
          </div>
        )}

        <div>
          <h4 className="text-sm font-semibold mb-2">{t('extractedFields')}</h4>
          {fields.length > 0 ? (
            <div className="rounded-panel bg-muted p-4 space-y-2">
              {fields.map(([key, value]) => (
                <div key={key} className="flex items-start justify-between gap-4 text-sm">
                  <span className="text-muted-foreground shrink-0">{key}</span>
                  <span className="font-medium text-right break-all">
                    {value === null || value === undefined || value === ''
                      ? '—'
                      : typeof value === 'object'
                        ? JSON.stringify(value)
                        : String(value)}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">{t('noFields')}</p>
          )}
        </div>

        <div>
          <h4 className="text-sm font-semibold mb-2">{t('extractedText')}</h4>
          {document.extracted_text ? (
            <Scrollable className="max-h-52 rounded-panel bg-muted p-4 text-sm whitespace-pre-wrap leading-relaxed">
              {document.extracted_text}
            </Scrollable>
          ) : (
            <p className="text-sm text-muted-foreground">{t('noText')}</p>
          )}
        </div>

        <div className="flex justify-end pt-2">
          <Button variant="outline" onClick={onClose}>{tc('close')}</Button>
        </div>
      </div>
    </Modal>
  );
}
