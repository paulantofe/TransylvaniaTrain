import type { HTMLAttributes, ReactNode } from 'react';

export interface PageContainerProps
  extends HTMLAttributes<HTMLElement> {
  children: ReactNode;
  maxWidth?: string;
}

export function PageContainer({
  children,
  maxWidth,
  className = '',
  style,
  ...props
}: PageContainerProps) {
  const classes = ['page-container', className].filter(Boolean).join(' ');

  return (
    <main
      className={classes}
      style={{ ...style, ...(maxWidth ? { maxWidth } : {}) }}
      {...props}
    >
      {children}
    </main>
  );
}
