import type { Theme } from '@/theme/useTheme';
import { Segmented } from './Segmented';

const OPTIONS: { value: Theme; label: string }[] = [
  { value: 'dark', label: 'Dark' },
  { value: 'light', label: 'Light' },
  { value: 'system', label: 'Auto' },
];

export function ThemeControl({ theme, onChange }: { theme: Theme; onChange: (t: Theme) => void }) {
  return <Segmented name="theme" label="Theme" value={theme} options={OPTIONS} onChange={onChange} />;
}
