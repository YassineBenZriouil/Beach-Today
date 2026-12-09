import type { ReactNode } from 'react';

type Option<T extends string> = { value: T; label: string; icon?: ReactNode };

type Props<T extends string> = {
  name: string;
  label: string;
  value: T;
  options: Option<T>[];
  onChange: (value: T) => void;
  className?: string;
};

// YBZ segmented control: a track with one active pill. Native radios keep arrow keys.
export function Segmented<T extends string>({ name, label, value, options, onChange, className = '' }: Props<T>) {
  return (
    <div role="radiogroup" aria-label={label} className={`segmented ${className}`}>
      {options.map((o) => {
        const checked = o.value === value;
        return (
          <label key={o.value} className={`segment ${checked ? 'is-active' : ''}`}>
            <input
              type="radio"
              name={name}
              value={o.value}
              checked={checked}
              onChange={() => onChange(o.value)}
              className="sr-only"
            />
            {o.icon}
            {o.label}
          </label>
        );
      })}
    </div>
  );
}
