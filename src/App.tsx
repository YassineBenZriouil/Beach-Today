import { lazy, Suspense, useCallback, useState } from 'react';
import type { Beach } from '@/types/beach';
import type { Mode } from '@/types/forecast';
import { Home } from '@/pages/Home';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { SearchDialog } from '@/components/SearchDialog';
import { LoadingOcean } from '@/components/LoadingOcean';
import { useTheme } from '@/theme/useTheme';

// The beach screen (and React Bits CountUp with it) loads in its own chunk.
const BeachPage = lazy(() => import('@/pages/Beach').then((m) => ({ default: m.BeachPage })));

type View = { name: 'home' } | { name: 'beach'; beach: Beach };

export default function App() {
  const { theme, setTheme } = useTheme();
  const [mode, setMode] = useState<Mode>('swim');
  const [view, setView] = useState<View>({ name: 'home' });
  const [searchOpen, setSearchOpen] = useState(false);

  const handleSelectBeach = useCallback((beach: Beach) => {
    setView({ name: 'beach', beach });
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  const handleHome = useCallback(() => {
    setView({ name: 'home' });
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  const closeSearch = useCallback(() => setSearchOpen(false), []);

  return (
    <div className="flex min-h-[100dvh] flex-col bg-bg-page text-text-primary">
      <Header mode={mode} onModeChange={setMode} onHome={handleHome} onSearch={() => setSearchOpen(true)} />

      <main className="flex-1">
        {view.name === 'home' ? (
          <Home mode={mode} onSelectBeach={handleSelectBeach} />
        ) : (
          <Suspense
            fallback={
              <div className="flow pt-panel-top-mobile md:pt-panel-top">
                <LoadingOcean />
              </div>
            }
          >
            <BeachPage key={view.beach.id} beach={view.beach} mode={mode} onBack={handleHome} />
          </Suspense>
        )}
      </main>

      <Footer theme={theme} onThemeChange={setTheme} />

      {searchOpen && (
        <SearchDialog
          onClose={closeSearch}
          onSelect={(beach) => {
            setSearchOpen(false);
            handleSelectBeach(beach);
          }}
        />
      )}
    </div>
  );
}
