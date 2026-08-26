import { motion, AnimatePresence } from 'framer-motion';
import { Heart } from 'lucide-react';
import { useState } from 'react';
import { isFavorite, toggleFavorite } from '@/services/favorites';
import { useReducedMotion } from '@/hooks/useReducedMotion';

type Props = {
  beachId: string;
  size?: number;
};

export function FavoriteButton({ beachId, size = 22 }: Props) {
  const reduced = useReducedMotion();
  const [fav, setFav] = useState(() => isFavorite(beachId));

  function handleClick() {
    const nowFav = toggleFavorite(beachId);
    setFav(nowFav);
  }

  return (
    <motion.button
      onClick={handleClick}
      aria-label={fav ? 'Remove from favorites' : 'Add to favorites'}
      aria-pressed={fav}
      whileTap={{ scale: 0.85 }}
      className="relative flex h-11 w-11 items-center justify-center rounded-full glass-light text-ink-200 transition-colors hover:text-rose-400"
    >
      <AnimatePresence mode="popLayout">
        {fav && !reduced && (
          <motion.span
            key="burst"
            className="absolute inset-0 rounded-full border-2 border-rose-400/50"
            initial={{ scale: 1, opacity: 0.6 }}
            animate={{ scale: 1.6, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
          />
        )}
      </AnimatePresence>
      <motion.span
        animate={fav && !reduced ? { scale: [1, 1.25, 1] } : {}}
        transition={{ duration: 0.4 }}
      >
        <Heart
          size={size}
          className={fav ? 'fill-rose-500 text-rose-500' : ''}
          strokeWidth={2.2}
        />
      </motion.span>
    </motion.button>
  );
}
