import { motion, useMotionValue, useTransform, animate } from 'framer-motion';
import { useEffect } from 'react';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import type { ScoreLevel } from '@/types/forecast';
import { levelColor } from '@/scoring/scoreUtils';

type Props = {
  score: number;
  level: ScoreLevel;
  size?: number;
  strokeWidth?: number;
};

export function ScoreRing({ score, level, size = 280, strokeWidth = 14 }: Props) {
  const reduced = useReducedMotion();
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const color = levelColor(level);

  const progress = useMotionValue(0);
  const displayScore = useTransform(progress, (v) => Math.round(v));
  const strokeOffset = useTransform(progress, (v) => circumference - (v / 100) * circumference);

  useEffect(() => {
    const controls = animate(progress, score, {
      duration: reduced ? 0.3 : 1.8,
      ease: [0.16, 1, 0.3, 1],
    });
    return controls.stop;
  }, [score, progress, reduced]);

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      {/* Ambient glow */}
      <motion.div
        className="absolute inset-0 rounded-full"
        style={{
          background: `radial-gradient(circle, ${color}22 0%, transparent 60%)`,
          filter: 'blur(20px)',
        }}
        animate={reduced ? {} : { scale: [1, 1.05, 1], opacity: [0.5, 0.8, 0.5] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
      />

      <svg width={size} height={size} className="-rotate-90">
        <defs>
          <linearGradient id={`grad-${level}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={color} stopOpacity="0.6" />
            <stop offset="100%" stopColor={color} />
          </linearGradient>
        </defs>
        {/* Track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.06)"
          strokeWidth={strokeWidth}
        />
        {/* Progress */}
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={`url(#grad-${level})`}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDashoffset={strokeOffset}
          style={{ strokeDasharray: circumference }}
        />
      </svg>

      {/* Center content */}
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <motion.div
          className="font-display font-extrabold leading-none text-white"
          style={{ fontSize: size * 0.28 }}
        >
          <motion.span>{displayScore}</motion.span>
        </motion.div>
        <motion.div
          className="mt-2 font-display font-bold uppercase tracking-[0.2em]"
          style={{ color, fontSize: size * 0.055 }}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.5 }}
        >
          {level}
        </motion.div>
      </div>
    </div>
  );
}
