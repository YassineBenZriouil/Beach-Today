import { Search } from 'lucide-react';
import type { Mode } from '@/types/forecast';
import { ModeToggle } from './ModeToggle';
import { Logo } from './Logo';

type Props = {
  mode: Mode;
  onModeChange: (m: Mode) => void;
  onHome: () => void;
  onSearch: () => void;
};

// The whole app chrome: one quiet top bar over a single centred column. No sidebar.
export function Header({ mode, onModeChange, onHome, onSearch }: Props) {
  return (
    <header className="sticky top-0 z-sheet border-b border-border-default bg-bg-page">
      <div className="flow flex h-topbar items-center gap-2">
        <button
          type="button"
          onClick={onHome}
          className="-ml-2 flex min-h-touch-target-min items-center gap-2 rounded-tab px-2 text-title text-text-primary transition-colors duration-hover hover:bg-state-hover"
          aria-label="Beach Today, go to home"
        >
          <Logo />
          <span>Beach Today</span>
        </button>

        <div className="flex-1" />

        <button
          type="button"
          onClick={onSearch}
          className="btn btn-plain btn-icon"
          aria-label="Search beaches"
          title="Search beaches"
        >
          <Search className="h-icon-md w-icon-md" strokeWidth={1.75} />
        </button>

        <ModeToggle mode={mode} onChange={onModeChange} />
      </div>
    </header>
  );
}
