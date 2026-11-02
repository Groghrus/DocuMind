'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { Sidebar } from '@/components/sidebar';
import { ThemeToggle } from '@/components/theme-toggle';
import { LanguageSwitcher } from '@/components/language-switcher';
import { documentsApi, Document } from '@/lib/api';
import {
  UploadSimpleIcon,
  FileTextIcon,
  TrashIcon,
  CheckCircleIcon,
  WarningCircleIcon,
  SpinnerIcon,
  ClockIcon,
} from '@phosphor-icons/react/ssr';
import { Modal } from '@/components/modal';

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function StatusBadge({ status }: { status: Document['status'] }) {
  const t = useTranslations('documents');
  const config: Record<string, { icon: React.ReactNode; color: string; label: string }> = {
    uploaded: { icon: <ClockIcon size={14} />, color: 'text-muted-foreground', label: t('uploaded') },
    extracting: { icon: <SpinnerIcon size={14} className="animate-spin" />, color: 'text-amber-500', label: t('processing') },
    classifying: { icon: <SpinnerIcon size={14} className="animate-spin" />, color: 'text-amber-500', label: t('processing') },
    extracting_fields: { icon: <SpinnerIcon size={14} className="animate-spin" />, color: 'text-amber-500', label: t('processing') },
    ready: { icon: <CheckCircleIcon size={14} weight="fill" />, color: 'text-emerald-500', label: t('ready') },
    failed: { icon: <WarningCircleIcon size={14} weight="fill" />, color: 'text-destructive', label: t('failed') },
  };
  const c = config[status] || config.uploaded;
  return (
    <span className={`flex items-center gap-1 text-xs font-medium ${c.color}`}>
      {c.icon}
      {c.label}
    </span>
  );
}

export default function DocumentsPage() {
  const t = useTranslations('documents');
  const tc = useTranslations('common');
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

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

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setDragActive(false);
      const file = e.dataTransfer.files?.[0];
      if (file) handleUpload(file);
    },
    [handleUpload]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
  }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleUpload(file);
    e.target.value = '';
  };

  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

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
    <div className="flex min-h-screen bg-background text-foreground">
      <Sidebar />
      <main className="flex-1">
        <header className="h-16 border-b border-border bg-card flex items-center justify-between px-6">
          <h2 className="text-lg font-semibold">{t('title')}</h2>
          <div className="flex items-center gap-3">
            <LanguageSwitcher />
            <ThemeToggle />
          </div>
        </header>
        <div className="p-6">
          <h1 className="text-2xl font-bold mb-6">{t('title')}</h1>

          {/* Upload zone */}
          <div
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors mb-6 ${
              dragActive
                ? 'border-primary bg-accent'
                : 'border-border hover:border-primary/50 hover:bg-accent/50'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              className="hidden"
              accept=".pdf,.docx,.xlsx,.txt"
              onChange={handleFileSelect}
            />
            <UploadSimpleIcon size={40} className="mx-auto text-muted-foreground mb-3" weight="duotone" />
            <p className="text-sm font-medium">
              {dragActive ? t('dragDropActive') : t('dragDrop')}
            </p>
            <p className="text-xs text-muted-foreground mt-1">{t('supportedFormats')}</p>
          </div>

          {/* Progress */}
          {uploading && (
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
          )}

          {/* Messages */}
          {error && (
            <div className="mb-4 p-3 bg-destructive/10 border border-destructive/20 rounded-lg text-destructive text-sm">
              {error}
            </div>
          )}
          {success && (
            <div className="mb-4 p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-lg text-emerald-600 dark:text-emerald-400 text-sm">
              {success}
            </div>
          )}

          {/* Documents list */}
          {loading ? (
            <div className="text-center py-12 text-muted-foreground">{tc('loading')}</div>
          ) : documents.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">{t('noDocuments')}</div>
          ) : (
            <div className="bg-card rounded-xl border border-border overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border bg-muted/50">
                    <th className="text-left px-4 py-3 text-sm font-medium text-muted-foreground">{t('filename')}</th>
                    <th className="text-left px-4 py-3 text-sm font-medium text-muted-foreground">{t('type')}</th>
                    <th className="text-left px-4 py-3 text-sm font-medium text-muted-foreground">{t('size')}</th>
                    <th className="text-left px-4 py-3 text-sm font-medium text-muted-foreground">{t('status')}</th>
                    <th className="text-right px-4 py-3 text-sm font-medium text-muted-foreground"></th>
                  </tr>
                </thead>
                <tbody>
                  {documents.map((doc) => (
                    <tr key={doc.id} className="border-b border-border last:border-0 hover:bg-accent/50 transition-colors">
                      <td className="px-4 py-3 text-sm">
                        <div className="flex items-center gap-2">
                          <FileTextIcon size={18} className="text-primary" />
                          {doc.filename}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm text-muted-foreground">{doc.doc_type || '—'}</td>
                      <td className="px-4 py-3 text-sm text-muted-foreground">{formatSize(doc.size_bytes)}</td>
                      <td className="px-4 py-3"><StatusBadge status={doc.status} /></td>
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={() => setDeleteId(doc.id)}
                          className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                          aria-label={tc('delete')}
                        >
                          <TrashIcon size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      {/* Delete confirmation modal */}
      <Modal
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        title={t('deleteConfirm')}
      >
        <p className="text-muted-foreground mb-4">
          Вы уверены, что хотите удалить этот документ? Это действие нельзя отменить.
        </p>
        <div className="flex justify-end gap-2">
          <button
            onClick={() => setDeleteId(null)}
            className="px-4 py-2 border border-border rounded-lg hover:bg-accent transition-colors"
          >
            {tc('cancel')}
          </button>
          <button
            onClick={handleDelete}
            disabled={deleting}
            className="px-4 py-2 bg-destructive text-destructive-foreground rounded-lg hover:opacity-90 transition-colors disabled:opacity-50"
          >
            {deleting ? tc('loading') : tc('delete')}
          </button>
        </div>
      </Modal>
    </div>
  );
}
