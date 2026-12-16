import type { HTMLAttributes, ReactNode } from 'react';

type ErrorMessageSize = 'small' | 'medium' | 'large';

export interface ErrorMessageProps
  extends HTMLAttributes<HTMLDivElement> {
  size?: ErrorMessageSize;
  label?: string;
  message?: string;
  fullPage?: boolean;
  children?: ReactNode;
}

export function ErrorMessage({
  size = 'medium',
  label = 'Error',
  message,
  fullPage = false,
  children,
  className = '',
  ...props
}: ErrorMessageProps) {
  const classes = [
    'error-message',
    `error-message--${size}`,
    fullPage ? 'error-message--full-page' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={classes} role="alert" {...props}>
      <strong className="error-message__label">{label}</strong>
      <span className="error-message__content">
        {children ?? message ?? 'Please try again.'}
      </span>
    </div>
  );
}
