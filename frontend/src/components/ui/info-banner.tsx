'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { InfoIcon, XIcon } from '@phosphor-icons/react/ssr';

interface InfoBannerProps {
  /** Unique key: once dismissed, the banner stays hidden for this user */
  storageKey: string;
  children: ReactNode;
}

export function InfoBanner({ storageKey, children }: InfoBannerProps) {
  const [hidden, setHidden] = useState(true);

  useEffect(() => {
    setHidden(localStorage.getItem(`info_banner:${storageKey}`) === 'dismissed');
  }, [storageKey]);

  if (hidden) return null;

  const dismiss = () => {
    localStorage.setItem(`info_banner:${storageKey}`, 'dismissed');
    setHidden(true);
  };

  return (
    <div
      role="status"
      className="flex items-start gap-3 rounded-panel bg-mint-tint p-4 text-sm text-foreground mb-8"
    >
      <InfoIcon size={20} weight="regular" className="mt-0.5 shrink-0 text-foreground" />
      <div className="flex-1 min-w-0">{children}</div>
      <button
        onClick={dismiss}
        aria-label="Dismiss"
        className="p-1 rounded text-muted-foreground hover:text-foreground hover:bg-white/60 dark:hover:bg-black/10 transition-colors"
      >
        <XIcon size={14} />
      </button>
    </div>
  );
}
