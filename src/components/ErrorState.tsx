import { motion } from 'framer-motion';
import { CloudOff, RefreshCw } from 'lucide-react';

type Props = {
  onRetry: () => void;
};

export function ErrorState({ onRetry }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="relative flex min-h-[420px] flex-col items-center justify-center overflow-hidden rounded-3xl glass px-6 text-center"
    >
      <motion.div
        className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-red-500/10"
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
      >
        <CloudOff className="h-10 w-10 text-red-400" />
      </motion.div>
      <h2 className="font-display text-3xl font-extrabold text-white">
        We couldn't read the sea.
      </h2>
      <p className="mt-3 max-w-md text-ink-300">
        Something went wrong while getting the latest conditions.
      </p>
      <motion.button
        onClick={onRetry}
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.96 }}
        className="mt-8 flex items-center gap-2 rounded-full bg-ocean-500 px-6 py-3 font-semibold text-white shadow-lg shadow-ocean-500/20 transition-colors hover:bg-ocean-400"
      >
        <RefreshCw className="h-5 w-5" />
        Try again
      </motion.button>
    </motion.div>
  );
}
