import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  title?: string;
  children: ReactNode;
}

// Provide a reusable presentational container for train and reservation content.
export const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ title, children, className = '', ...props }, ref) => {
    const classes = ['card', className].filter(Boolean).join(' ');

    return (
      <div ref={ref} className={classes} {...props}>
        {title && <h2 className="card__title">{title}</h2>}
        <div className="card__content">{children}</div>
      </div>
    );
  },
);

Card.displayName = 'Card';
