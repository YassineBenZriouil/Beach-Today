import type { Mode } from '@/types/forecast';
import { Segmented } from './Segmented';

const OPTIONS: { value: Mode; label: string }[] = [
  { value: 'swim', label: 'Swim' },
  { value: 'surf', label: 'Surf' },
];

// Swim / Surf switch for the top bar.
export function ModeToggle({ mode, onChange }: { mode: Mode; onChange: (mode: Mode) => void }) {
  return <Segmented name="mode-bar" label="Activity" value={mode} options={OPTIONS} onChange={onChange} />;
}
