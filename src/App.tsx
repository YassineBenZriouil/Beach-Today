import { motion, AnimatePresence } from 'framer-motion';
import { useCallback, useState } from 'react';
import type { Beach } from '@/types/beach';
import type { Mode } from '@/types/forecast';
import { Home } from '@/pages/Home';
import { BeachPage } from '@/pages/Beach';
import { Header } from '@/components/Header';
import { BeachSearch } from '@/components/BeachSearch';

type View = { name: 'home' } | { name: 'beach'; beach: Beach };

export default function App() {
  const [mode, setMode] = useState<Mode>('swim');
  const [view, setView] = useState<View>({ name: 'home' });
  const [searchOpen, setSearchOpen] = useState(false);

  const handleSelectBeach = useCallback((beach: Beach) => {
    setView({ name: 'beach', beach });
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  const handleBack = useCallback(() => {
    setView({ name: 'home' });
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  const handleModeChange = useCallback((m: Mode) => setMode(m), []);

  return (
    <div className="min-h-screen bg-ink-950 text-ink-100">
      <AnimatePresence mode="wait">
        {view.name === 'home' ? (
          <motion.div
            key="home"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.4 }}
          >
            <Home mode={mode} onModeChange={handleModeChange} onSelectBeach={handleSelectBeach} />
          </motion.div>
        ) : (
          <motion.div
            key={`beach-${view.beach.id}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.4 }}
          >
            <Header
              mode={mode}
              onModeChange={handleModeChange}
              onBack={handleBack}
              onSearch={() => setSearchOpen(true)}
            />
            <BeachPage
              beach={view.beach}
              mode={mode}
              onModeChange={handleModeChange}
              onBack={handleBack}
              onSearch={() => setSearchOpen(true)}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Search modal */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-start justify-center bg-ink-950/80 px-4 pt-20 backdrop-blur-sm"
            onClick={() => setSearchOpen(false)}
          >
            <motion.div
              initial={{ y: -20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -20, opacity: 0 }}
              className="w-full max-w-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <BeachSearch
                onSelect={(beach) => { handleSelectBeach(beach); setSearchOpen(false); }}
                autoFocus
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
