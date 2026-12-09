import { Heart } from 'lucide-react';
import { toggleFavorite } from '@/services/favorites';
import { useFavoriteIds } from '@/hooks/useFavoriteIds';

type Props = {
  beachId: string;
  beachName?: string;
};

// Outline heart; filled in the primary text colour when saved. No colour, no burst.
export function FavoriteButton({ beachId, beachName }: Props) {
  const fav = useFavoriteIds().includes(beachId);
  const label = fav ? `Remove ${beachName ?? 'beach'} from favourites` : `Save ${beachName ?? 'beach'} to favourites`;
  return (
    <button
      type="button"
      onClick={() => {
        toggleFavorite(beachId);
      }}
      aria-label={label}
      title={fav ? 'Remove from favourites' : 'Save to favourites'}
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
