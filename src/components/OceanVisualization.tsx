import { motion } from 'framer-motion';
import { useReducedMotion } from '@/hooks/useReducedMotion';

type Props = {
  waveHeight?: number;
  mode: 'swim' | 'surf';
  className?: string;
  intensity?: 'full' | 'subtle';
};

export function OceanVisualization({ waveHeight = 0.6, mode, className = '', intensity = 'full' }: Props) {
  const reduced = useReducedMotion();
  const h = Math.max(0.2, Math.min(waveHeight, 6));
  const energy = mode === 'surf' ? Math.min(1.4, 0.5 + h / 4) : Math.min(0.7, 0.3 + h / 8);
  const amp = intensity === 'full' ? 18 + h * 8 : 8 + h * 4;
  const dur = mode === 'surf' ? 4 - Math.min(2, h / 3) : 7 - Math.min(3, h / 2);
  const baseY = 60;

  const waves = [
    { color: 'rgba(6,182,212,0.12)', amp: amp * 0.5, dur: dur * 1.6, y: baseY - 10, phase: 0 },
    { color: 'rgba(34,211,238,0.18)', amp: amp * 0.7, dur: dur * 1.3, y: baseY, phase: 0.5 },
    { color: 'rgba(8,145,178,0.28)', amp: amp, dur: dur, y: baseY + 12, phase: 1 },
    { color: 'rgba(14,116,144,0.4)', amp: amp * 1.2, dur: dur * 0.85, y: baseY + 26, phase: 1.5 },
  ];

  return (
    <div className={`relative overflow-hidden ${className}`}>
      {/* Sky gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-ink-950 via-ink-900 to-ocean-900/60" />

      {/* Sun glow */}
      <motion.div
        className="absolute right-[15%] top-[12%] h-32 w-32 rounded-full"
        style={{
          background: 'radial-gradient(circle, rgba(255,220,150,0.5) 0%, rgba(255,180,100,0.15) 40%, transparent 70%)',
        }}
        animate={reduced ? {} : { scale: [1, 1.08, 1], opacity: [0.7, 0.9, 0.7] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* Floating particles */}
      {!reduced && intensity === 'full' && (
        <>
          {Array.from({ length: 12 }, (_, i) => (
            <motion.div
              key={i}
              className="absolute rounded-full bg-ocean-300/30"
              style={{
                width: 2 + (i % 3),
                height: 2 + (i % 3),
                left: `${(i * 8.3 + 5) % 100}%`,
                top: `${20 + (i * 7) % 40}%`,
              }}
              animate={{
                y: [0, -20 - (i % 3) * 10, 0],
                x: [0, (i % 2 === 0 ? 8 : -8), 0],
                opacity: [0, 0.6, 0],
              }}
              transition={{
                duration: 6 + (i % 4),
                repeat: Infinity,
                delay: i * 0.5,
                ease: 'easeInOut',
              }}
            />
          ))}
        </>
      )}

      {/* Wave layers */}
      <svg
        className="absolute bottom-0 left-0 w-full"
        style={{ height: '100%', overflow: 'visible' }}
        viewBox="0 0 1200 400"
        preserveAspectRatio="none"
      >
        {waves.map((w, i) => (
          <WaveLayer key={i} {...w} reduced={reduced} energy={energy} idx={i} />
        ))}
      </svg>

      {/* Light reflections */}
      <motion.div
        className="absolute bottom-0 left-0 w-full h-1/3 pointer-events-none"
        style={{
          background: 'linear-gradient(to top, rgba(165,243,252,0.06), transparent)',
        }}
        animate={reduced ? {} : { opacity: [0.4, 0.7, 0.4] }}
        transition={{ duration: dur * 1.5, repeat: Infinity, ease: 'easeInOut' }}
      />
    </div>
  );
}

function WaveLayer({
  color,
  amp,
  dur,
  y,
  phase,
  reduced,
  energy,
  idx,
}: {
  color: string;
  amp: number;
  dur: number;
  y: number;
  phase: number;
  reduced: boolean;
  energy: number;
  idx: number;
}) {
  const path = `M0,${y} Q300,${y - amp * energy} 600,${y} T1200,${y} L1200,400 L0,400 Z`;
  return (
    <motion.path
      d={path}
      fill={color}
      animate={
        reduced
          ? {}
          : {
              d: [
                `M0,${y} Q300,${y - amp * energy} 600,${y} T1200,${y} L1200,400 L0,400 Z`,
                `M0,${y} Q300,${y + amp * energy} 600,${y} T1200,${y} L1200,400 L0,400 Z`,
                `M0,${y} Q300,${y - amp * energy} 600,${y} T1200,${y} L1200,400 L0,400 Z`,
              ],
            }
      }
      transition={{
        duration: dur,
        repeat: Infinity,
        ease: 'easeInOut',
        delay: phase * 0.3,
      }}
      style={{ filter: idx === 3 ? 'blur(1px)' : undefined }}
    />
  );
}
