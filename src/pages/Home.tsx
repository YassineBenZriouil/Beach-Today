import { motion, AnimatePresence } from 'framer-motion';
import { Anchor, Heart, Waves, Compass } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { Beach } from '@/types/beach';
import type { Mode } from '@/types/forecast';
import { OceanVisualization } from '@/components/OceanVisualization';
import { ModeSelector } from '@/components/ModeSelector';
import { BeachSearch } from '@/components/BeachSearch';
import { BeachCard } from '@/components/BeachCard';
import { FavoriteButton } from '@/components/FavoriteButton';
import { getFavoriteIds } from '@/services/favorites';
import { findBeachById } from '@/data/beaches';
import { fetchForecast, getCurrentHour } from '@/services/openMeteo';
import { scoreSwim } from '@/scoring/swimScore';
import { scoreSurf } from '@/scoring/surfScore';

type Props = {
  mode: Mode;
  onModeChange: (m: Mode) => void;
  onSelectBeach: (beach: Beach) => void;
};

type CardData = {
  beach: Beach;
  score: number;
  waterTemp?: number;
  waveHeight?: number;
};

export function Home({ mode, onModeChange, onSelectBeach }: Props) {
  const [showFavorites, setShowFavorites] = useState(false);
  const [cards, setCards] = useState<CardData[]>([]);
  const [loadingCards, setLoadingCards] = useState(true);
  const [favVersion, setFavVersion] = useState(0);

  const favIds = useMemo(() => getFavoriteIds(), [favVersion, showFavorites]);
  const favBeaches = favIds.map(findBeachById).filter((b): b is Beach => b != null);

  // Load scores for featured beaches
  useEffect(() => {
    let cancelled = false;
    const featured = ['nazare', 'bondi', 'malibu', 'taghazout', 'copacabana', 'biarritz'];
    const featuredBeaches = featured.map(findBeachById).filter((b): b is Beach => b != null);

    async function load() {
      setLoadingCards(true);
      const results = await Promise.allSettled(
        featuredBeaches.map(async (b) => {
          const f = await fetchForecast(b.latitude, b.longitude, b.timezone);
          const current = getCurrentHour(f);
          if (!current) return null;
          const score = mode === 'surf' ? scoreSurf(current, b.orientation).score : scoreSwim(current).score;
          return { beach: b, score, waterTemp: current.waterTemperature, waveHeight: current.waveHeight } as CardData;
        }),
      );
      if (cancelled) return;
      const data: CardData[] = [];
      results.forEach((r) => {
        if (r.status === 'fulfilled' && r.value) data.push(r.value);
      });
      setCards(data);
      setLoadingCards(false);
    }
    load();
    return () => { cancelled = true; };
  }, [mode]);

  const displayBeaches = showFavorites ? favBeaches : cards;
  const displayData: CardData[] = showFavorites
    ? favBeaches.map((b) => cards.find((c) => c.beach.id === b.id) ?? { beach: b, score: 0 })
    : cards;

  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* Hero ocean background */}
      <OceanVisualization waveHeight={mode === 'surf' ? 1.6 : 0.5} mode={mode} className="absolute inset-0 h-screen" intensity="full" />

      <div className="relative z-10">
        {/* Top nav */}
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-5 md:px-6">
          <div className="flex items-center gap-2">
            <motion.div
              initial={{ rotate: -20, scale: 0 }}
              animate={{ rotate: 0, scale: 1 }}
              transition={{ type: 'spring', stiffness: 200, damping: 15 }}
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-ocean-400 to-ocean-600 text-white shadow-lg shadow-ocean-500/30"
            >
              <Anchor className="h-6 w-6" />
            </motion.div>
            <span className="font-display text-xl font-extrabold text-white">Beach Today</span>
          </div>
          <motion.button
            onClick={() => { setShowFavorites((v) => !v); setFavVersion((v) => v + 1); }}
            whileTap={{ scale: 0.95 }}
            className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
              showFavorites ? 'bg-rose-500/20 text-rose-300' : 'glass-light text-ink-200'
            }`}
          >
            <Heart className={`h-4 w-4 ${showFavorites ? 'fill-rose-400' : ''}`} />
            Favorites
            {favBeaches.length > 0 && (
              <span className="rounded-full bg-white/10 px-2 text-xs">{favBeaches.length}</span>
            )}
          </motion.button>
        </nav>

        {/* Hero */}
        <div className="mx-auto max-w-7xl px-4 pt-12 md:px-6 md:pt-24">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="text-center"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
              className="mb-4 inline-flex items-center gap-2 rounded-full glass-light px-4 py-1.5 text-sm text-ocean-200"
            >
              <Compass className="h-4 w-4" />
              Real ocean conditions, interpreted for you
            </motion.div>
            <h1 className="font-display text-6xl font-extrabold leading-none text-white text-shadow-ocean md:text-8xl">
              Beach Today
            </h1>
            <p className="mt-6 font-display text-2xl font-bold text-ocean-100 md:text-3xl">
              Find your perfect beach day.
            </p>
            <p className="mx-auto mt-4 max-w-xl text-lg text-ink-300">
              Real ocean and weather conditions, interpreted for the way you want to enjoy the water.
            </p>
          </motion.div>

          {/* Mode selection */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.6 }}
            className="mt-12"
          >
            <ModeSelector mode={mode} onChange={onModeChange} size="lg" />
          </motion.div>

          {/* Search */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.6 }}
            className="mx-auto mt-10 max-w-2xl"
          >
            <BeachSearch onSelect={onSelectBeach} autoFocus />
          </motion.div>
        </div>

        {/* Explore beaches */}
        <section className="mx-auto max-w-7xl px-4 py-20 md:px-6 md:py-32">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-10 flex items-end justify-between"
          >
            <div>
              <h2 className="font-display text-3xl font-extrabold text-white md:text-4xl">
                {showFavorites ? 'Your favorites' : 'Explore beaches'}
              </h2>
              <p className="mt-2 text-ink-400">
                {showFavorites
                  ? 'Quick access to the beaches you love.'
                  : 'Live conditions from around the world.'}
              </p>
            </div>
          </motion.div>

          {showFavorites && favBeaches.length === 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="glass flex flex-col items-center rounded-3xl py-20 text-center"
            >
              <Heart className="h-12 w-12 text-ink-600" />
              <h3 className="mt-4 font-display text-xl font-bold text-white">No favorite beaches yet.</h3>
              <p className="mt-2 text-ink-400">Save a beach and it'll appear here.</p>
              <button
                onClick={() => setShowFavorites(false)}
                className="mt-6 rounded-full bg-ocean-500 px-5 py-2.5 font-semibold text-white transition-colors hover:bg-ocean-400"
              >
                Explore beaches
              </button>
            </motion.div>
          )}

          {loadingCards && !showFavorites && (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-56 animate-pulse rounded-3xl bg-ink-800/40" />
              ))}
            </div>
          )}

          {!loadingCards && displayBeaches.length > 0 && (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {displayData.map((card, i) => (
                <div key={card.beach.id} className="relative">
                  <div className="absolute right-4 top-4 z-20">
                    <FavoriteButton beachId={card.beach.id} />
                  </div>
                  <BeachCard
                    beach={card.beach}
                    mode={mode}
                    score={card.score}
                    waterTemp={card.waterTemp}
                    waveHeight={card.waveHeight}
                    index={i}
                    onClick={onSelectBeach}
                  />
                </div>
              ))}
            </div>
          )}

          {!loadingCards && cards.length === 0 && !showFavorites && (
            <div className="glass flex flex-col items-center rounded-3xl py-20 text-center">
              <Waves className="h-12 w-12 text-ink-600" />
              <h3 className="mt-4 font-display text-xl font-bold text-white">Some conditions aren't available right now.</h3>
              <p className="mt-2 text-ink-400">We couldn't fetch live data. Try again in a moment.</p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
