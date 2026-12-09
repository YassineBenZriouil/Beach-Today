// Three wave lines: the app mark, drawn in the current text colour.
export function Logo({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M3 8c2 0 2-1.6 4.5-1.6S9.5 8 12 8s2.5-1.6 4.5-1.6S19 8 21 8M3 13c2 0 2-1.6 4.5-1.6S9.5 13 12 13s2.5-1.6 4.5-1.6S19 13 21 13M3 18c2 0 2-1.6 4.5-1.6S9.5 18 12 18s2.5-1.6 4.5-1.6S19 18 21 18"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
