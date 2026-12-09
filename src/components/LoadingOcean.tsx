// Loading state for the beach screen: an indeterminate bar, one plain line, and
// skeleton blocks in the shape of the content that is coming.
export function LoadingOcean() {
  return (
    <div className="flex flex-col gap-stack-xl" role="status" aria-live="polite">
      <div className="flex flex-col gap-stack-md">
        <p className="text-body text-text-muted">Reading waves, wind and water…</p>
        <div className="progress-track">
          <div className="progress-fill progress-indeterminate" />
        </div>
      </div>
      <div className="skeleton h-[224px] rounded-card-mobile md:h-[208px] md:rounded-card" />
      <div className="skeleton h-14 rounded-card-mobile md:rounded-card" />
      <div className="grid grid-cols-2 gap-stack-md md:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="skeleton h-24 rounded-card-mobile md:rounded-card" />
        ))}
      </div>
    </div>
  );
}
