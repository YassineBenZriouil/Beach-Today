import { Heart } from 'lucide-react';
import { useState } from 'react';
import { toggleFavoriteDetailed } from '@/services/favorites';
import { useFavoriteIds } from '@/hooks/useFavoriteIds';

type Props = {
  beachId: string;
  beachName?: string;
};

const SESSION_ONLY = 'Saved for this session only';

// Outline heart; filled in the primary text colour when saved. No colour, no burst.
// When storage is unavailable (private mode, quota), the save only lasts this
// session: the tooltip and label say so instead of pretending it was kept.
export function FavoriteButton({ beachId, beachName }: Props) {
  const fav = useFavoriteIds().includes(beachId);
  const [sessionOnly, setSessionOnly] = useState(false);
  const name = beachName ?? 'beach';
  const label = fav ? `Remove ${name} from favourites` : `Save ${name} to favourites`;
  const hint = fav && sessionOnly ? SESSION_ONLY : null;
  return (
    <button
      type="button"
      onClick={() => {
        setSessionOnly(!toggleFavoriteDetailed(beachId).persisted);
      }}
      aria-label={hint ? `${label}. ${hint}` : label}
      title={hint ?? (fav ? 'Remove from favourites' : 'Save to favourites')}
      aria-pressed={fav}
      className={`btn btn-plain btn-icon shrink-0 ${fav ? 'text-text-primary' : ''}`}
    >
      <Heart
        className="h-icon-md w-icon-md"
        strokeWidth={1.75}
        fill={fav ? 'currentColor' : 'none'}
      />
    </button>
  );
}
