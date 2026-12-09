import { useEffect, useState, useSyncExternalStore } from 'react';

// theme is the saved choice ("dark" | "light" | "system"); resolved is what's on screen.
// YBZ Design System: dark by default, light is the .light class on <html>.
// index.html applies the saved theme before first paint; this hook keeps it in sync.
export type Theme = 'dark' | 'light' | 'system';

const LIGHT_QUERY = '(prefers-color-scheme: light)';

function readSaved(): Theme {
  try {
    const t = localStorage.getItem('theme');
    if (t === 'light' || t === 'dark') return t;
    if (t === 'system' || t === 'auto') return 'system';
  } catch {
    // Storage blocked: fall back to the default.
  }
  return 'dark';
}

function subscribeSystem(onChange: () => void): () => void {
  const mq = window.matchMedia(LIGHT_QUERY);
  mq.addEventListener('change', onChange);
  return () => {
    mq.removeEventListener('change', onChange);
  };
}

const systemLight = () => window.matchMedia(LIGHT_QUERY).matches;

export function useTheme() {
  const [theme, setThemeState] = useState<Theme>(readSaved);
  const prefersLight = useSyncExternalStore(subscribeSystem, systemLight, () => false);
  const resolved: 'dark' | 'light' = theme === 'system' ? (prefersLight ? 'light' : 'dark') : theme;

  useEffect(() => {
    const root = document.documentElement;
    root.classList.add('theme-switching');
    root.classList.toggle('light', resolved === 'light');
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', resolved === 'light' ? '#f5f5f7' : '#000000');
    // Two frames: one to paint the new colours, one before transitions come back.
    let inner = 0;
    const outer = requestAnimationFrame(() => {
      inner = requestAnimationFrame(() => {
        root.classList.remove('theme-switching');
      });
    });
    return () => {
      cancelAnimationFrame(outer);
      cancelAnimationFrame(inner);
    };
  }, [resolved]);

  const setTheme = (next: Theme) => {
    setThemeState(next);
    try {
      localStorage.setItem('theme', next);
    } catch {
      // Storage blocked: the choice lasts for this visit only.
    }
  };

  return { theme, resolved, setTheme };
}
