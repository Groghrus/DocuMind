import { useTranslations } from 'next-intl';
import { FileTextIcon, TrashIcon } from '@phosphor-icons/react/ssr';
import { Scrollable } from '@/components/ui/scrollable';
import { DocumentStatusBadge } from '@/components/document-status-badge';
import type { Document } from '@/lib/api';

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

interface DocumentTableProps {
  documents: Document[];
  onDelete: (id: string) => void;
}

export function DocumentTable({ documents, onDelete }: DocumentTableProps) {
  const t = useTranslations('documents');
  const tc = useTranslations('common');

  return (
    <Scrollable className="bg-card rounded-xl border border-border max-h-[60vh]">
      <table className="w-full">
        <thead className="sticky top-0 bg-muted/50 backdrop-blur-sm">
          <tr className="border-b border-border">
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
              <td className="px-4 py-3"><DocumentStatusBadge status={doc.status} /></td>
              <td className="px-4 py-3 text-right">
                <button
                  onClick={() => onDelete(doc.id)}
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
    </Scrollable>
  );
}
