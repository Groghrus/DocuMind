'use client';

import { useState, useCallback, useEffect, useMemo } from 'react';
import { useTranslations } from 'next-intl';
import { PageHeader } from '@/components/page-header';
import { ConfirmDialog } from '@/components/confirm-dialog';
import { ErrorDialog } from '@/components/error-dialog';
import { Alert } from '@/components/ui/alert';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { SkeletonTable } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/empty-state';
import { useToast } from '@/components/ui/toast';
import { UploadZone } from '@/components/features/documents/upload-zone';
import { UploadProgress } from '@/components/features/documents/upload-progress';
import { DocumentTable } from '@/components/features/documents/document-table';
import { DocumentDetails } from '@/components/features/documents/document-details';
import { documentsApi, Document } from '@/lib/api';
import { FileTextIcon, MagnifyingGlassIcon } from '@phosphor-icons/react/ssr';

const PENDING_STATUSES = ['uploaded', 'extracting', 'classifying', 'extracting_fields'];

export default function DocumentsPage() {
  const t = useTranslations('documents');
  const tc = useTranslations('common');
  const tu = useTranslations('ui');
  const { toast } = useToast();
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [viewDoc, setViewDoc] = useState<Document | null>(null);
  const [errorDialog, setErrorDialog] = useState(false);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sort, setSort] = useState<'newest' | 'name'>('newest');

  const fetchDocuments = useCallback(async () => {
    try {
      const res = await documentsApi.list();
      setDocuments(res.data);
      setError('');
    } catch {
      setError(tc('error'));
      setErrorDialog(true);
    } finally {
      setLoading(false);
    }
  }, [tc]);

  useEffect(() => {
    fetchDocuments();
  }, [fetchDocuments]);

  // Live status polling while a document is being processed
  useEffect(() => {
    if (!documents.some((d) => PENDING_STATUSES.includes(d.status))) return;
    const id = window.setInterval(async () => {
      try {
        const res = await documentsApi.list();
        setDocuments(res.data);
      } catch {
        // keep the last known list on transient failures
      }
    }, 3000);
    return () => window.clearInterval(id);
  }, [documents]);

  const handleUpload = async (file: File) => {
    setUploading(true);
    setProgress(0);
    setError('');
    try {
      await documentsApi.upload(file, setProgress);
      toast(t('uploadSuccess'), 'success');
      await fetchDocuments();
    } catch {
      setError(t('uploadError'));
      toast(t('uploadError'), 'error');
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
      toast(t('deleteSuccess'), 'success');
      setDeleteId(null);
      await fetchDocuments();
    } catch {
      setError(tc('error'));
      toast(tc('error'), 'error');
    } finally {
      setDeleting(false);
    }
  };

  const handleView = async (doc: Document) => {
    try {
      const res = await documentsApi.get(doc.id);
      setViewDoc(res.data);
    } catch {
      setError(tc('error'));
      toast(tc('error'), 'error');
    }
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const out = documents.filter(
      (d) =>
        (!q || d.filename.toLowerCase().includes(q)) &&
        (statusFilter === 'all' || d.status === statusFilter)
    );
    return out.sort((a, b) =>
      sort === 'name'
        ? a.filename.localeCompare(b.filename)
        : new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
  }, [documents, query, statusFilter, sort]);

  return (
    <>
      <main className="flex-1 flex flex-col min-w-0">
        <PageHeader title={t('title')} />
        <div className="p-4 md:p-8 flex-1 overflow-y-auto">
          <h1 className="text-[32px] font-medium tracking-[-0.8px] leading-[1.1] mb-8">{t('title')}</h1>

          <UploadZone onUpload={handleUpload} uploading={uploading} />

          {uploading && <UploadProgress progress={progress} />}

          {error && <Alert variant="destructive" className="mb-4">{error}</Alert>}

          <div className="flex flex-col sm:flex-row gap-3 mb-6">
            <div className="relative flex-1">
              <MagnifyingGlassIcon
                size={18}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none"
              />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t('searchPlaceholder')}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="sm:w-48">
              <option value="all">{t('allStatuses')}</option>
              <option value="ready">{t('ready')}</option>
              <option value="failed">{t('failed')}</option>
              <option value="extracting">{t('processing')}</option>
              <option value="uploaded">{t('uploaded')}</option>
            </Select>
            <Select value={sort} onChange={(e) => setSort(e.target.value as 'newest' | 'name')} className="sm:w-48">
              <option value="newest">{t('sortNewest')}</option>
              <option value="name">{t('sortName')}</option>
            </Select>
          </div>

          {loading ? (
            <SkeletonTable />
          ) : filtered.length === 0 ? (
            <EmptyState
              icon={<FileTextIcon size={48} />}
              title={documents.length === 0 ? t('noDocuments') : tu('noResultsFilter')}
            />
          ) : (
            <DocumentTable documents={filtered} onDelete={setDeleteId} onView={handleView} />
          )}
        </div>
      </main>

      <DocumentDetails document={viewDoc} onClose={() => setViewDoc(null)} />

      <ErrorDialog
        open={errorDialog}
        onClose={() => setErrorDialog(false)}
        message={tc('error')}
        onRetry={() => {
          setErrorDialog(false);
          fetchDocuments();
        }}
      />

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
    </>
  );
}
