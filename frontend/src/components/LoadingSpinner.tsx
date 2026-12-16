import type { HTMLAttributes } from 'react';

type LoadingSpinnerSize = 'small' | 'medium' | 'large';

export interface LoadingSpinnerProps
  extends HTMLAttributes<HTMLDivElement> {
  size?: LoadingSpinnerSize;
  label?: string;
}

export function LoadingSpinner({
  size = 'medium',
  label = 'Loading',
  className = '',
  ...props
}: LoadingSpinnerProps) {
  const classes = ['loading-spinner', `loading-spinner--${size}`, className]
    .filter(Boolean)
    .join(' ');

  return (
    <div
      className={classes}
      role="status"
      aria-label={label}
      aria-live="polite"
      {...props}
    >
      <span className="loading-spinner__icon" aria-hidden="true" />
      {label && <span className="loading-spinner__label">{label}</span>}
    </div>
  );
}
