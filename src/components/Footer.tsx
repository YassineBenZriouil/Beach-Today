import type { Theme } from '@/theme/useTheme';
import { ThemeControl } from './ThemeControl';

export function Footer({ theme, onThemeChange }: { theme: Theme; onThemeChange: (t: Theme) => void }) {
  return (
    <footer className="flow pb-panel-bottom-mobile pt-stack-2xl md:pb-panel-top">
      <div className="divider mb-stack-xl" />
      <div className="flex flex-col gap-stack-lg sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-stack-xs text-caption text-text-muted">
          <span>
            Forecasts from{' '}
            <a className="text-text-secondary underline decoration-border-input underline-offset-4 hover:decoration-text-primary" href="https://open-meteo.com" target="_blank" rel="noreferrer">
              Open-Meteo
            </a>
            . Scores are a guide, not a safety check.
          </span>
          <span>
            Made by{' '}
            <a className="text-text-secondary underline decoration-border-input underline-offset-4 hover:decoration-text-primary" href="https://ybz.vercel.app" target="_blank" rel="noreferrer">
              Yassine Ben Zriouil
            </a>
          </span>
        </div>
        <div className="flex items-center gap-stack-md">
          <span className="eyebrow">Theme</span>
          <ThemeControl theme={theme} onChange={onThemeChange} />
        </div>
      </div>
    </footer>
  );
}
