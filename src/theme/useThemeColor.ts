import { useSyncExternalStore } from 'react';

// Reads a CSS custom property from <html> and re-reads it whenever the theme class
// changes. Canvas and WebGL components need resolved colours, not var() references.
function subscribe(onChange: () => void): () => void {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  return () => {
    observer.disconnect();
  };
}

export function useThemeColor(name: string, fallback: string): string {
  return useSyncExternalStore(
    subscribe,
    () => getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback,
    () => fallback,
  );
}
