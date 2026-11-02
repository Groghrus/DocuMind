'use client';

import { useState, useCallback, useRef } from 'react';
import { useTranslations } from 'next-intl';
import { UploadSimpleIcon } from '@phosphor-icons/react/ssr';

interface UploadZoneProps {
  onUpload: (file: File) => void;
  uploading: boolean;
}

export function UploadZone({ onUpload, uploading }: UploadZoneProps) {
  const t = useTranslations('documents');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setDragActive(false);
      const file = e.dataTransfer.files?.[0];
      if (file) onUpload(file);
    },
    [onUpload]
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
    if (file) onUpload(file);
    e.target.value = '';
  };

  return (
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
        disabled={uploading}
      />
      <UploadSimpleIcon size={40} className="mx-auto text-muted-foreground mb-3" weight="duotone" />
      <p className="text-sm font-medium">
        {dragActive ? t('dragDropActive') : t('dragDrop')}
      </p>
      <p className="text-xs text-muted-foreground mt-1">{t('supportedFormats')}</p>
    </div>
  );
}
