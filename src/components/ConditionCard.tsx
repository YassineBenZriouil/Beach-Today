import { motion } from 'framer-motion';
import { useRef, type ReactNode } from 'react';
import { useReducedMotion } from '@/hooks/useReducedMotion';

type Props = {
  icon: ReactNode;
  label: string;
  value: string;
  descriptor: string;
  accentColor?: string;
  delay?: number;
};

export function ConditionCard({ icon, label, value, descriptor, accentColor = '#22d3ee', delay = 0 }: Props) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);

  function handleMove(e: React.MouseEvent) {
    if (reduced || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    ref.current.style.transform = `perspective(600px) rotateY(${x * 6}deg) rotateX(${-y * 6}deg) translateZ(4px)`;
  }
  function handleLeave() {
    if (!ref.current) return;
    ref.current.style.transform = 'perspective(600px) rotateY(0) rotateX(0) translateZ(0)';
  }

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ delay, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className="glass group relative flex min-w-[160px] flex-1 flex-col gap-3 rounded-2xl p-5 transition-[box-shadow] duration-300 hover:shadow-[0_8px_30px_rgba(6,182,212,0.15)]"
      style={{ transformStyle: 'preserve-3d' }}
    >
      {/* Subtle gradient wash on hover */}
      <div
        className="absolute inset-0 rounded-2xl opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{ background: `radial-gradient(120% 80% at 50% 0%, ${accentColor}10, transparent)` }}
      />
      <div className="relative flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-ink-400">{label}</span>
        <motion.span
          style={{ color: accentColor }}
          animate={reduced ? {} : { y: [0, -2, 0] }}
          transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut', delay: delay * 2 }}
          className="transition-transform duration-300 group-hover:scale-110"
        >
          {icon}
        </motion.span>
      </div>
      <div className="relative">
        <div className="font-display text-2xl font-bold text-white">{value}</div>
        <div className="mt-0.5 text-sm" style={{ color: accentColor }}>{descriptor}</div>
      </div>
    </motion.div>
  );
}
