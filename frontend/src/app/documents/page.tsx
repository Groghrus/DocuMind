'use client';

import { useState, useCallback, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { PageShell } from '@/components/page-shell';
import { PageHeader } from '@/components/page-header';
import { ConfirmDialog } from '@/components/confirm-dialog';
import { Alert } from '@/components/ui/alert';
import { LoadingState } from '@/components/ui/loading-state';
import { EmptyState } from '@/components/ui/empty-state';
import { UploadZone } from '@/components/features/documents/upload-zone';
import { UploadProgress } from '@/components/features/documents/upload-progress';
import { DocumentTable } from '@/components/features/documents/document-table';
import { documentsApi, Document } from '@/lib/api';
import { FileTextIcon } from '@phosphor-icons/react/ssr';

export default function DocumentsPage() {
  const t = useTranslations('documents');
  const tc = useTranslations('common');
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchDocuments = useCallback(async () => {
    try {
      const res = await documentsApi.list();
      setDocuments(res.data);
    } catch {
      setError(tc('error'));
    } finally {
      setLoading(false);
    }
  }, [tc]);

  useEffect(() => {
    fetchDocuments();
  }, [fetchDocuments]);

  const handleUpload = async (file: File) => {
    setUploading(true);
    setProgress(0);
    setError('');
    setSuccess('');
    try {
      await documentsApi.upload(file, setProgress);
      setSuccess(t('uploadSuccess'));
      await fetchDocuments();
    } catch {
      setError(t('uploadError'));
    } finally {
      setUploading(false);
      setProgress(0);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      await documentsApi.delete(deleteId);
      setSuccess(t('deleteSuccess'));
      setDeleteId(null);
      await fetchDocuments();
    } catch {
      setError(tc('error'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <PageShell>
      <main className="flex-1 flex flex-col min-w-0">
        <PageHeader title={t('title')} />
        <div className="p-8 flex-1 overflow-y-auto">
          <h1 className="text-[32px] font-medium tracking-[-0.8px] leading-[1.1] mb-8">{t('title')}</h1>

          <UploadZone onUpload={handleUpload} uploading={uploading} />

          {uploading && <UploadProgress progress={progress} />}

          {error && <Alert variant="destructive" className="mb-4">{error}</Alert>}
          {success && <Alert variant="success" className="mb-4">{success}</Alert>}

          {loading ? (
            <LoadingState>{tc('loading')}</LoadingState>
          ) : documents.length === 0 ? (
            <EmptyState
              icon={<FileTextIcon size={48} />}
              title={t('noDocuments')}
            />
          ) : (
            <DocumentTable documents={documents} onDelete={setDeleteId} />
          )}
        </div>
      </main>

      <ConfirmDialog
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        title={t('deleteConfirm')}
        description={t('deleteConfirmText')}
        confirmText={tc('delete')}
        cancelText={tc('cancel')}
        onConfirm={handleDelete}
        loading={deleting}
        variant="destructive"
      />
    </PageShell>
  );
}
