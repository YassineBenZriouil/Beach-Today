import { motion } from 'framer-motion';
import { MapPin, Waves, Thermometer, ArrowRight } from 'lucide-react';
import { useRef } from 'react';
import type { Beach } from '@/types/beach';
import type { Mode } from '@/types/forecast';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { levelColor, levelFromScore } from '@/scoring/scoreUtils';

type Props = {
  beach: Beach;
  mode: Mode;
  score: number;
  waterTemp?: number;
  waveHeight?: number;
  index?: number;
  onClick: (beach: Beach) => void;
};

export function BeachCard({ beach, mode, score, waterTemp, waveHeight, index = 0, onClick }: Props) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const level = levelFromScore(score);
  const color = levelColor(level);

  function handleMove(e: React.MouseEvent) {
    if (reduced || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    ref.current.style.transform = `perspective(800px) rotateY(${x * 4}deg) rotateX(${-y * 4}deg) translateZ(8px)`;
  }
  function handleLeave() {
    if (!ref.current) return;
    ref.current.style.transform = 'perspective(800px) rotateY(0) rotateX(0) translateZ(0)';
  }

  return (
    <motion.div
      ref={ref}
      layout
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-30px' }}
      transition={{ delay: (index % 4) * 0.08, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      onClick={() => onClick(beach)}
      whileHover={reduced ? {} : { y: -4 }}
      className="group relative cursor-pointer overflow-hidden rounded-3xl glass p-6 transition-shadow duration-300 hover:shadow-[0_12px_40px_rgba(6,182,212,0.18)]"
      style={{ transformStyle: 'preserve-3d' }}
    >
      {/* Ocean wash background */}
      <div
        className="absolute inset-0 opacity-30 transition-opacity duration-300 group-hover:opacity-50"
        style={{
          background: `linear-gradient(135deg, ${color}15 0%, transparent 60%)`,
        }}
      />
      {/* Mini wave decoration */}
      <svg className="absolute bottom-0 left-0 w-full opacity-10" height="40" viewBox="0 0 200 40" preserveAspectRatio="none">
        <path d="M0,20 Q50,5 100,20 T200,20 L200,40 L0,40 Z" fill={color} />
      </svg>

      <div className="relative flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2 text-sm text-ink-400">
            <MapPin className="h-4 w-4" />
            <span>{beach.city}, {beach.country}</span>
          </div>
          <h3 className="mt-1 font-display text-xl font-bold text-white">{beach.name}</h3>
        </div>
        <span
          className="rounded-full px-2.5 py-1 text-xs font-bold uppercase tracking-wider"
          style={{ background: `${color}22`, color }}
        >
          {mode}
        </span>
      </div>

      <div className="relative mt-5 flex items-end justify-between">
        <div>
          <div className="font-display text-4xl font-extrabold leading-none" style={{ color }}>
            {score}
          </div>
          <div className="mt-1 text-sm font-semibold" style={{ color }}>{level}</div>
        </div>
        <div className="flex flex-col gap-2 text-right text-sm">
          {waterTemp != null && (
            <div className="flex items-center justify-end gap-1.5 text-ink-300">
              <Thermometer className="h-4 w-4 text-ocean-400" />
              <span>{Math.round(waterTemp)}°C</span>
            </div>
          )}
          {waveHeight != null && (
            <div className="flex items-center justify-end gap-1.5 text-ink-300">
              <Waves className="h-4 w-4 text-ocean-400" />
              <span>{waveHeight.toFixed(1)} m</span>
            </div>
          )}
        </div>
      </div>

      <motion.div
        className="relative mt-5 flex items-center gap-1.5 text-sm font-medium text-ocean-300"
        animate={reduced ? {} : { x: [0, 4, 0] }}
        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut', delay: index * 0.1 }}
      >
        <span>View conditions</span>
        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
      </motion.div>
    </motion.div>
  );
}
