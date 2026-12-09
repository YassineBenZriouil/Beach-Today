import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useState } from 'react';

const MESSAGES = [
  'Checking the sea...',
  'Reading the waves...',
  'Checking the wind...',
  'Checking the water...',
  'Finding the best time...',
];

export function LoadingOcean() {
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setIdx((i) => (i + 1) % MESSAGES.length);
    }, 1800);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="relative flex min-h-[420px] flex-col items-center justify-center overflow-hidden rounded-3xl glass">
      {/* Animated wave shimmer */}
      <div className="absolute inset-0 overflow-hidden">
        {Array.from({ length: 3 }, (_, i) => (
          <motion.div
            key={i}
            className="absolute h-40 w-[200%] rounded-full"
            style={{
              background: `radial-gradient(ellipse at center, rgba(34,211,238,${0.06 + i * 0.03}) 0%, transparent 70%)`,
              top: `${40 + i * 12}%`,
              left: '-50%',
            }}
            animate={{ x: ['-10%', '10%', '-10%'] }}
            transition={{
              duration: 5 + i * 2,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: i * 0.5,
            }}
          />
        ))}
      </div>

      {/* Pulsing orb */}
      <motion.div
        className="relative mb-8 h-20 w-20 rounded-full"
        style={{
          background: 'radial-gradient(circle, rgba(34,211,238,0.5) 0%, rgba(6,182,212,0.2) 50%, transparent 70%)',
        }}
        animate={{ scale: [1, 1.2, 1], opacity: [0.6, 1, 0.6] }}
        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
      >
        <motion.div
          className="absolute inset-0 rounded-full border-2 border-ocean-400/40"
          animate={{ scale: [1, 1.8], opacity: [0.6, 0] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: 'easeOut' }}
        />
      </motion.div>

      <div className="relative h-8">
        <AnimatePresence mode="wait">
          <motion.p
            key={idx}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.4 }}
            className="font-display text-lg font-semibold text-ocean-200"
          >
            {MESSAGES[idx]}
          </motion.p>
        </AnimatePresence>
      </div>
    </div>
  );
}
