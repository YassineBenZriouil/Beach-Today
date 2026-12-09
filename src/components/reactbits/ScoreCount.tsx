import CountUp from './CountUp/CountUp';
import { useReducedMotion } from '@/hooks/useReducedMotion';

// The detail screen's React Bits piece: the score counts up from 0 when it appears and
// whenever the beach or mode changes (the key restarts it). A deliberate exception to
// the 300ms motion rule, limited to this one number. Reduced motion shows the plain value.
// Colour comes from the surrounding text class (text-text-primary), so it follows the theme.
export function ScoreCount({ score, className = '' }: { score: number; className?: string }) {
  const reduced = useReducedMotion();
  if (reduced) return <span className={`tabular-nums ${className}`}>{score}</span>;
  return <CountUp key={score} from={0} to={score} duration={1.1} trigger="load" easing="easeOut" className={className} />;
}
