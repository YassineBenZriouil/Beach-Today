import { CloudOff, RotateCw } from 'lucide-react';

type Props = {
  onRetry: () => void;
  /** What went wrong, from the forecast service; falls back to a generic line. */
  message?: string;
};

export function ErrorState({ onRetry, message }: Props) {
  return (
    <div className="card flex flex-col items-start gap-stack-lg" role="alert">
      <CloudOff className="h-6 w-6 text-icon-inactive" strokeWidth={1.75} aria-hidden="true" />
      <div>
        <h2 className="section-title">Conditions did not load</h2>
        <p className="mt-1 text-body text-text-muted">
          {message ?? 'The forecast service did not answer. Check your connection, then try again.'}
        </p>
      </div>
      <button type="button" onClick={onRetry} className="btn btn-primary">
        <RotateCw className="h-icon-button w-icon-button" strokeWidth={1.75} />
        Try again
      </button>
    </div>
  );
}
