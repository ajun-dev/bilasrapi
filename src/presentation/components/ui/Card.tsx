import type { HTMLAttributes, ReactElement } from 'react';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  readonly padded?: boolean;
  readonly tone?: 'paper' | 'subtle';
}

export function Card({
  padded = true,
  tone = 'paper',
  className = '',
  children,
  ...rest
}: CardProps): ReactElement {
  const surfaceClass =
    tone === 'paper' ? 'bg-white border-[#DCE4EE]' : 'bg-[#F8FAFC] border-[#DCE4EE]';

  return (
    <div
      className={`rounded-xl border ${surfaceClass} ${padded ? 'p-5 sm:p-6' : ''} ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}
