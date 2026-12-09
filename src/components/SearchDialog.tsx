import { X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import type { Beach } from '@/types/beach';
import { BeachSearch } from './BeachSearch';

type Props = {
  onClose: () => void;
  onSelect: (beach: Beach) => void;
};

// Search as a dialog over the scrim: Escape or a click outside closes it, and focus
// returns to whatever opened it.
export function SearchDialog({ onClose, onSelect }: Props) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'Tab' && panelRef.current) {
        const focusable = panelRef.current.querySelectorAll<HTMLElement>('button:not(:disabled), input');
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
      opener?.focus();
    };
  }, [onClose]);

  return (
    <div
      className="dialog-in fixed inset-0 z-dialog flex items-start justify-center bg-scrim px-stack-lg pt-[12dvh]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="search-title"
        className="w-full max-w-panel-wide rounded-card-mobile border border-border-subtle bg-surface-card p-stack-lg md:rounded-card md:p-card-padding"
      >
        <div className="mb-stack-md flex items-center justify-between">
          <h2 id="search-title" className="section-title">
            Find a beach
          </h2>
          <button type="button" className="btn btn-plain btn-icon -mr-2" onClick={onClose} aria-label="Close search" title="Close">
            <X className="h-icon-md w-icon-md" strokeWidth={1.75} />
          </button>
        </div>
        <BeachSearch variant="inline" autoFocus onSelect={onSelect} />
      </div>
    </div>
  );
}
