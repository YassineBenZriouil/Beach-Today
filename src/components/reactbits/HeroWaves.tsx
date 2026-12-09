import Waves from './Waves/Waves';
import { useThemeColor } from '@/theme/useThemeColor';

// The home hero's signature piece: React Bits' Waves, a field of drifting lines that
// reads as a calm sea. Home loads this file lazily (its own chunk), and only when
// WebGL2 works and reduced motion is off; otherwise Home shows WavesFallback.
// A deliberate, home-only exception to the motion rules: the slow drift, the pointer
// push and the click ripple belong to the component. The line colour is the
// --bt-wave-line token, re-read whenever the theme class on <html> changes.
export default function HeroWaves() {
  const line = useThemeColor('--bt-wave-line', '#4a4a4a');
  return (
    <Waves
      lineColor={line}
      rotation={90}
      spacing={12}
      amplitude={22}
      scale={1.4}
      speed={0.6}
      twist={0.6}
      mouseRadius={140}
      mouseStrength={0.8}
      intro={false}
    />
  );
}
