import { motion } from 'framer-motion';
import { Anchor, ArrowLeft, Search } from 'lucide-react';
import type { Mode } from '@/types/forecast';
import { ModeToggle } from './ModeToggle';

type Props = {
  mode: Mode;
  onModeChange: (m: Mode) => void;
  onBack: () => void;
  onSearch: () => void;
  children?: React.ReactNode;
};

export function Header({ mode, onModeChange, onBack, onSearch, children }: Props) {
  return (
    <motion.header
      initial={{ y: -60, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="sticky top-0 z-40 border-b border-white/5 bg-ink-950/70 backdrop-blur-xl"
    >
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 md:px-6">
        <button
          onClick={onBack}
          className="flex items-center gap-2 rounded-xl px-2 py-2 text-ink-300 transition-colors hover:text-white"
          aria-label="Back to home"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>

        <button onClick={onBack} className="flex items-center gap-2">
          <motion.div
            whileHover={{ rotate: -8, scale: 1.05 }}
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-ocean-400 to-ocean-600 text-white"
          >
            <Anchor className="h-5 w-5" />
          </motion.div>
          <span className="hidden font-display text-lg font-extrabold text-white sm:inline">
            Beach Today
          </span>
        </button>

        <div className="flex-1" />

        {children}

        <button
          onClick={onSearch}
          className="flex h-10 w-10 items-center justify-center rounded-full glass-light text-ink-300 transition-colors hover:text-white"
          aria-label="Search beaches"
        >
          <Search className="h-5 w-5" />
        </button>

        <ModeToggle mode={mode} onChange={onModeChange} />
      </div>
    </motion.header>
  );
}
