import { Search, MapPin, X, LocateFixed, Loader2, RotateCw } from 'lucide-react';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import type { Beach } from '@/types/beach';
import { searchBeaches } from '@/services/search';
import { getGeolocation, findNearbyBeaches, isGeoError } from '@/services/geo';

/** Outcome of the last "Near me" lookup when it produced no list. */
type GeoState =
  | { status: 'idle' }
  /** Location worked, but no listed beach is close. */
  | { status: 'none-near' }
  /** Location failed; retry is pointless when the browser cannot do it at all. */
  | { status: 'error'; message: string; canRetry: boolean };

const GEO_FALLBACK = 'Your location could not be determined right now.';

type Props = {
  onSelect: (beach: Beach) => void;
  placeholder?: string;
  autoFocus?: boolean;
  /** "dropdown" floats the results under the field (home); "inline" lists them below it (search dialog). */
  variant?: 'dropdown' | 'inline';
};

export function BeachSearch({
  onSelect,
  placeholder = 'Search beaches, cities, countries',
  autoFocus = false,
  variant = 'dropdown',
}: Props) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(variant === 'inline');
  const [highlight, setHighlight] = useState(0);
  const [locating, setLocating] = useState(false);
  const [nearby, setNearby] = useState<Beach[]>([]);
  const [geo, setGeo] = useState<GeoState>({ status: 'idle' });
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const listId = useId();

  const results = useMemo(() => searchBeaches(query, 8), [query]);
  const list = query.length > 0 ? results : nearby;
  const showResults = open && (query.length > 0 || nearby.length > 0 || geo.status !== 'idle');
  const active = showResults ? list[highlight] : undefined;

  useEffect(() => {
    if (autoFocus) inputRef.current?.focus();
  }, [autoFocus]);

  useEffect(() => {
    if (variant === 'inline') return;
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [variant]);

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Escape' && variant === 'dropdown') {
      setOpen(false);
      inputRef.current?.blur();
      return;
    }
    if (!showResults) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlight((h) => Math.min(h + 1, list.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlight((h) => Math.max(h - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const beach = list[highlight];
      if (beach) selectBeach(beach);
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
    setLocating(true);
    setGeo({ status: 'idle' });
    try {
      const { lat, lon } = await getGeolocation();
      const found = findNearbyBeaches(lat, lon);
      setNearby(found);
      setGeo({ status: found.length === 0 ? 'none-near' : 'idle' });
    } catch (e) {
      setNearby([]);
      setGeo({
        status: 'error',
        message: isGeoError(e) ? e.message : GEO_FALLBACK,
        canRetry: !(isGeoError(e) && (e.reason === 'unsupported' || e.reason === 'insecure')),
      });
    } finally {
      updateQuery('');
      setOpen(true);
      setLocating(false);
    }
  }

  const panel =
    variant === 'dropdown'
      ? 'absolute left-0 right-0 top-full z-raised mt-stack-sm rounded-control border border-border-default bg-surface-chrome'
      : 'mt-stack-md';

  return (
    <div ref={containerRef} className="relative w-full">
      <div className="field gap-2 pl-[0.85rem] pr-1">
        <Search className="h-icon-md w-icon-md shrink-0 text-icon-inactive" strokeWidth={1.75} aria-hidden="true" />
        <input
          ref={inputRef}
          type="search"
          value={query}
          onChange={(e) => {
            updateQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="min-w-0 flex-1 bg-transparent py-2 text-input text-text-primary outline-none"
          aria-label="Search beaches"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={showResults}
          aria-controls={listId}
          aria-activedescendant={active ? `${listId}-${active.id}` : undefined}
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              updateQuery('');
              inputRef.current?.focus();
            }}
            className="btn btn-plain btn-icon min-h-touch-target-min md:min-h-[32px]"
            aria-label="Clear search"
            title="Clear search"
          >
            <X className="h-icon-button w-icon-button" strokeWidth={1.75} />
          </button>
        )}
        <span className="h-5 w-px shrink-0 bg-border-input" aria-hidden="true" />
        <button
          type="button"
          onClick={() => {
            void handleLocation();
          }}
          disabled={locating}
          className="btn btn-plain min-h-touch-target-min gap-1.5 px-2.5 md:min-h-[32px]"
          aria-label="Find beaches near me"
          title="Find beaches near me"
        >
          {locating ? (
            <Loader2 className="h-icon-button w-icon-button animate-spin" strokeWidth={1.75} />
          ) : (
            <LocateFixed className="h-icon-button w-icon-button" strokeWidth={1.75} />
          )}
          <span className="hidden sm:inline">Near me</span>
        </button>
      </div>

      {showResults && (
        <div
          id={listId}
          role={list.length > 0 ? 'listbox' : undefined}
          aria-label="Beaches"
          className={`${panel} overflow-hidden py-1`}
        >
          {list.length === 0 && (
            <div className="px-4 py-5">
              {query.length === 0 && geo.status === 'error' ? (
                <div role="status" className="flex flex-col items-start gap-stack-md">
                  <div>
                    <p className="text-title text-text-primary">Location unavailable</p>
                    <p className="mt-1 text-body text-text-muted">{geo.message}</p>
                    <p className="mt-1 text-body text-text-muted">You can still search by name.</p>
                  </div>
                  {geo.canRetry && (
                    <button
                      type="button"
                      onClick={() => {
                        void handleLocation();
                      }}
                      disabled={locating}
                      className="btn btn-ghost"
                    >
                      <RotateCw className="h-icon-button w-icon-button" strokeWidth={1.75} />
                      Try again
                    </button>
                  )}
                </div>
              ) : query.length === 0 && geo.status === 'none-near' ? (
                <>
                  <p className="text-title text-text-primary">No beaches near you</p>
                  <p className="mt-1 text-body text-text-muted">
                    No listed beach is close to where you are. Search by name instead.
                  </p>
                </>
              ) : (
                <>
                  <p className="text-title text-text-primary">No beaches found</p>
                  <p className="mt-1 text-body text-text-muted">Try another beach, city or country.</p>
                </>
              )}
            </div>
          )}
          {query.length === 0 && nearby.length > 0 && <p className="eyebrow px-4 pb-1 pt-2">Near you</p>}
          {list.map((beach, i) => (
            <button
              type="button"
              key={beach.id}
              id={`${listId}-${beach.id}`}
              onClick={() => selectBeach(beach)}
              onMouseEnter={() => setHighlight(i)}
              className={`row-button min-h-touch-target px-4 py-2 ${highlight === i ? 'bg-state-hover' : ''}`}
              role="option"
              aria-selected={highlight === i}
            >
              <MapPin className="h-icon-button w-icon-button shrink-0 text-icon-inactive" strokeWidth={1.75} aria-hidden="true" />
              <span className="min-w-0 flex-1 truncate">
                <span className="text-value font-medium text-text-primary">{beach.name}</span>
                <span className="ml-2 text-body text-text-muted">
                  {beach.city}, {beach.country}
                </span>
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
