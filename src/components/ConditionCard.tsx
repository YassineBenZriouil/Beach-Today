import type { ReactNode } from 'react';

type Props = {
  icon: ReactNode;
  label: string;
  value: string;
  descriptor: string;
};

// One reading: label, value, plain-word descriptor. Flat card, nothing moves.
export function ConditionCard({ icon, label, value, descriptor }: Props) {
  return (
    <div className="panel flex flex-col gap-stack-md p-stack-lg">
      <div className="flex items-center justify-between gap-2">
        <span className="eyebrow">{label}</span>
        <span className="text-icon-inactive" aria-hidden="true">
          {icon}
        </span>
      </div>
      <div>
        <div className="tabular text-title text-text-primary">{value}</div>
        <div className="mt-0.5 truncate text-caption text-text-muted">{descriptor}</div>
      </div>
    </div>
  );
}
