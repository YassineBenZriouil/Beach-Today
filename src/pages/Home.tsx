import { Heart } from 'lucide-react';
import { lazy, Suspense, useEffect, useState } from 'react';
import type { Beach } from '@/types/beach';
import type { Mode } from '@/types/forecast';
import { BeachSearch } from '@/components/BeachSearch';
import { BeachCard } from '@/components/BeachCard';
import { Segmented } from '@/components/Segmented';
import { WavesFallback } from '@/components/reactbits/WavesFallback';
import { useFavoriteIds } from '@/hooks/useFavoriteIds';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { findBeachById } from '@/data/beaches';
import { getCurrentHour } from '@/services/openMeteo';
import { loadForecast } from '@/components/loadForecast';
import { scoreSwim } from '@/scoring/swimScore';
import { scoreSurf } from '@/scoring/surfScore';

// React Bits Waves lives in its own chunk; it is only fetched when it will run.
const HeroWaves = lazy(() => import('@/components/reactbits/HeroWaves'));

let webgl2: boolean | null = null;
function supportsWebGL2(): boolean {
  if (webgl2 === null) {
    try {
      webgl2 = document.createElement('canvas').getContext('webgl2') != null;
    } catch {
      webgl2 = false;
    }
  }
  return webgl2;
}

type Props = {
  mode: Mode;
  onSelectBeach: (beach: Beach) => void;
};

type CardData = {
  beach: Beach;
  score?: number;
  waterTemp?: number;
  waveHeight?: number;
};

type List = 'featured' | 'saved';

const FEATURED_IDS = ['nazare', 'bondi', 'malibu', 'taghazout', 'copacabana', 'biarritz'];

async function loadCard(b: Beach, mode: Mode, signal: AbortSignal): Promise<CardData> {
  const f = await loadForecast(b.latitude, b.longitude, b.timezone, { signal });
  const current = getCurrentHour(f);
  if (!current) return { beach: b };
  const score = mode === 'surf' ? scoreSurf(current, b.orientation).score : scoreSwim(current).score;
  return { beach: b, score, waterTemp: current.waterTemperature, waveHeight: current.waveHeight };
}

const isBeach = (b: Beach | undefined): b is Beach => b != null;

export function Home({ mode, onSelectBeach }: Props) {
  const reduced = useReducedMotion();
  const [list, setList] = useState<List>('featured');
  const favIds = useFavoriteIds();
  const favKey = favIds.join(',');

  // Cards tagged with the request they answer; a mismatch means a load is in flight.
  const requestKey = `${mode}|${favKey}`;
  const [loaded, setLoaded] = useState<{ key: string; cards: CardData[] } | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const ids = [...new Set([...FEATURED_IDS, ...favKey.split(',').filter(Boolean)])];
    const beaches = ids.map(findBeachById).filter(isBeach);
    void Promise.allSettled(beaches.map((b) => loadCard(b, mode, controller.signal))).then((results) => {
      // Aborted by cleanup (mode or favourites changed, or the page left): drop it.
      if (controller.signal.aborted) return;
      const cards = beaches.map((b, i): CardData => {
        const r = results[i];
        return r?.status === 'fulfilled' ? r.value : { beach: b };
      });
      setLoaded({ key: `${mode}|${favKey}`, cards });
    });
    return () => {
      controller.abort();
    };
  }, [mode, favKey]);

  const loading = loaded?.key !== requestKey;
  const byId = new Map((loaded?.cards ?? []).map((c) => [c.beach.id, c]));
  const shownIds = list === 'featured' ? FEATURED_IDS : favIds;
  const shown: CardData[] = shownIds
    .map(findBeachById)
    .filter(isBeach)
    .map((b) => byId.get(b.id) ?? { beach: b });
  const allFailed = !loading && list === 'featured' && shown.every((c) => c.score == null);
  const showWaves = !reduced && supportsWebGL2();

  return (
    <div className="flow flex flex-col gap-stack-2xl pt-panel-top-mobile md:gap-12 md:pt-panel-top">
      <section className="flex flex-col gap-stack-xl">
        <div className="relative h-[220px] overflow-hidden rounded-card-mobile border border-border-subtle bg-bg-page md:h-[300px] md:rounded-card">
          {showWaves ? (
            <Suspense fallback={<WavesFallback />}>
              <HeroWaves />
            </Suspense>
          ) : (
            <WavesFallback />
          )}
        </div>

        <div className="flex flex-col gap-stack-md">
          <p className="eyebrow">Swim and surf forecast</p>
          <h1 className="page-title">Find a good beach day.</h1>
          <p className="max-w-[34rem] text-value text-text-secondary">
            Live waves, wind, water temperature and weather, turned into one score for swimming or
            surfing. Switch between them in the top bar.
          </p>
        </div>

        <BeachSearch onSelect={onSelectBeach} />
      </section>

      <section aria-labelledby="beaches-title" className="flex flex-col gap-stack-lg">
        <div className="flex flex-wrap items-center justify-between gap-stack-md">
          <h2 id="beaches-title" className="section-title md:text-heading">
            {list === 'featured' ? 'Featured beaches' : 'Saved beaches'}
          </h2>
          <Segmented
            name="list"
            label="Beaches to show"
            value={list}
            onChange={setList}
            options={[
              { value: 'featured', label: 'Featured' },
              { value: 'saved', label: favIds.length > 0 ? `Saved · ${favIds.length}` : 'Saved' },
            ]}
          />
        </div>

        {list === 'saved' && favIds.length === 0 ? (
          <div className="card flex flex-col items-start gap-stack-lg">
            <Heart className="h-6 w-6 text-icon-inactive" strokeWidth={1.75} aria-hidden="true" />
            <div>
              <h3 className="section-title">No saved beaches yet</h3>
              <p className="mt-1 text-body text-text-muted">Use the heart on any beach to keep it here.</p>
            </div>
            <button type="button" className="btn btn-ghost" onClick={() => setList('featured')}>
              Show featured beaches
            </button>
          </div>
        ) : loading ? (
          <div className="grid gap-stack-md sm:grid-cols-2" role="status" aria-label="Loading beaches">
            {shown.map((c) => (
              <div key={c.beach.id} className="skeleton h-[188px] rounded-card-mobile md:h-[204px] md:rounded-card" />
            ))}
          </div>
        ) : (
          <>
            {allFailed && (
              <p className="text-body text-text-muted" role="status">
                Live conditions are not available right now. Open a beach to try again.
              </p>
            )}
            <div className="grid gap-stack-md sm:grid-cols-2">
              {shown.map((card) => (
                <BeachCard
                  key={card.beach.id}
                  beach={card.beach}
                  score={card.score}
                  waterTemp={card.waterTemp}
                  waveHeight={card.waveHeight}
                  onClick={onSelectBeach}
                />
              ))}
            </div>
          </>
        )}
      </section>
    </div>
  );
}
