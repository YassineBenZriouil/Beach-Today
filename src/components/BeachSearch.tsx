import { motion, AnimatePresence } from 'framer-motion';
import { Search, MapPin, X, Navigation, Loader2 } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { Beach } from '@/types/beach';
import { searchBeaches } from '@/data/beaches';
import { getGeolocation, findNearbyBeaches } from '@/services/geo';
import { useReducedMotion } from '@/hooks/useReducedMotion';

type Props = {
  onSelect: (beach: Beach) => void;
  placeholder?: string;
  autoFocus?: boolean;
};

export function BeachSearch({ onSelect, placeholder = 'Search beaches, cities, countries...', autoFocus = false }: Props) {
  const reduced = useReducedMotion();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [highlight, setHighlight] = useState(0);
  const [loading, setLoading] = useState(false);
  const [nearby, setNearby] = useState<Beach[]>([]);
  const [geoError, setGeoError] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const results = useMemo(() => searchBeaches(query, 8), [query]);
  const showResults = open && (query.length > 0 || nearby.length > 0);

  useEffect(() => {
    if (autoFocus) inputRef.current?.focus();
  }, [autoFocus]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const list = query.length > 0 ? results : nearby;

  function handleKeyDown(e: React.KeyboardEvent) {
    if (!showResults) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlight((h) => Math.min(h + 1, list.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlight((h) => Math.max(h - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (list[highlight]) {
        selectBeach(list[highlight]);
      }
    } else if (e.key === 'Escape') {
      setOpen(false);
      inputRef.current?.blur();
    }
  }

  function updateQuery(next: string) {
    setQuery(next);
    setHighlight(0);
  }

  function selectBeach(beach: Beach) {
    onSelect(beach);
    updateQuery('');
    setOpen(false);
    inputRef.current?.blur();
  }

  async function handleLocation() {
    setLoading(true);
    setGeoError(false);
    try {
      const { lat, lon } = await getGeolocation();
      const found = findNearbyBeaches(lat, lon);
      if (found.length > 0) {
        setNearby(found);
        setOpen(true);
      } else {
        setGeoError(true);
      }
    } catch {
      setGeoError(true);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div ref={containerRef} className="relative w-full">
      <motion.div
        animate={reduced ? {} : { scale: open ? 1.01 : 1 }}
        className="relative"
      >
        <div className="glass relative flex items-center gap-3 rounded-2xl px-5 py-4 transition-shadow focus-within:shadow-[0_0_30px_rgba(6,182,212,0.2)]">
          <motion.div animate={open ? { scale: 1.1, color: '#22d3ee' } : { scale: 1, color: '#627d98' }}>
            <Search className="h-5 w-5" />
          </motion.div>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => { updateQuery(e.target.value); setOpen(true); }}
            onFocus={() => setOpen(true)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            className="flex-1 bg-transparent text-lg text-white placeholder:text-ink-500 focus:outline-none"
            aria-label="Search for beaches"
            role="combobox"
            aria-expanded={showResults}
            aria-controls="beach-search-list"
          />
          {query && (
            <button
              onClick={() => { updateQuery(''); inputRef.current?.focus(); }}
              className="text-ink-500 hover:text-ink-300"
              aria-label="Clear search"
            >
              <X className="h-5 w-5" />
            </button>
          )}
          <div className="h-6 w-px bg-ink-700" />
          <button
            onClick={() => { void handleLocation(); }}
            disabled={loading}
            className="flex items-center gap-2 text-sm font-medium text-ocean-300 transition-colors hover:text-ocean-200 disabled:opacity-50"
            aria-label="Use my location"
          >
            {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Navigation className="h-5 w-5" />}
            <span className="hidden sm:inline">Near me</span>
          </button>
        </div>
      </motion.div>

      <AnimatePresence>
        {showResults && (
          <motion.div
            id="beach-search-list"
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="absolute z-50 mt-2 w-full overflow-hidden rounded-2xl glass shadow-2xl shadow-ink-950/50"
            role="listbox"
          >
            {list.length === 0 && !geoError && (
              <div className="px-5 py-8 text-center">
                <p className="font-display text-lg font-semibold text-white">No beaches found</p>
                <p className="mt-1 text-sm text-ink-400">Try another beach, city or country.</p>
              </div>
            )}
            {geoError && query.length === 0 && nearby.length === 0 && (
              <div className="px-5 py-8 text-center">
                <p className="font-display text-lg font-semibold text-white">No nearby beaches found</p>
                <p className="mt-1 text-sm text-ink-400">We couldn't find a beach near your location. Try searching instead.</p>
              </div>
            )}
            {list.map((beach, i) => (
              <motion.button
                key={beach.id}
                onClick={() => selectBeach(beach)}
                onMouseEnter={() => setHighlight(i)}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.04 }}
                className={`flex w-full items-center gap-3 px-5 py-3 text-left transition-colors ${
                  highlight === i ? 'bg-ocean-500/15' : 'hover:bg-white/5'
                }`}
                role="option"
                aria-selected={highlight === i}
              >
                <MapPin className="h-4 w-4 shrink-0 text-ocean-400" />
                <div className="flex-1">
                  <span className="font-semibold text-white">{beach.name}</span>
                  <span className="ml-2 text-sm text-ink-400">{beach.city}, {beach.country}</span>
                </div>
                {query.length === 0 && nearby.length > 0 && (
                  <span className="text-xs text-ocean-300">Nearby</span>
                )}
              </motion.button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
