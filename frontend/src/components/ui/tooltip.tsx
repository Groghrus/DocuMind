'use client';

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

interface TooltipProps {
  label: string;
  children: ReactNode;
  side?: 'top' | 'bottom';
}

interface Position {
  top: number;
  left: number;
}

export function Tooltip({ label, children, side = 'top' }: TooltipProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const [pos, setPos] = useState<Position | null>(null);

  const update = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setPos({
      left: rect.left + rect.width / 2,
      top: side === 'top' ? rect.top - 8 : rect.bottom + 8,
    });
  }, [side]);

  const hide = useCallback(() => setPos(null), []);

  // Keep the tooltip anchored while the page or a scroll container moves
  useEffect(() => {
    if (!pos) return;
    const handler = () => update();
    window.addEventListener('scroll', handler, true);
    window.addEventListener('resize', handler);
    return () => {
      window.removeEventListener('scroll', handler, true);
      window.removeEventListener('resize', handler);
    };
  }, [pos, update]);

  return (
    <>
      <span
        ref={ref}
        className="relative inline-flex"
        onMouseEnter={update}
        onMouseLeave={hide}
        onFocus={update}
        onBlur={hide}
      >
        {children}
      </span>
      {pos && typeof document !== 'undefined' &&
        createPortal(
          <span
            role="tooltip"
            className="pointer-events-none fixed z-[100] whitespace-nowrap rounded-md bg-primary px-2.5 py-1.5 text-xs font-medium text-primary-foreground shadow-graf"
            style={{
              left: pos.left,
              top: pos.top,
              transform: side === 'top' ? 'translate(-50%, -100%)' : 'translateX(-50%)',
            }}
          >
            {label}
          </span>,
          document.body
        )}
    </>
  );
}
