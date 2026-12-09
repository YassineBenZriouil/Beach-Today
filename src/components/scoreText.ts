import type { ScoreLevel } from '@/types/forecast';

// Score levels arrive in capitals ("NOT IDEAL"); the UI shows them in sentence case.
export function levelLabel(level: ScoreLevel): string {
  return level.charAt(0) + level.slice(1).toLowerCase();
}
