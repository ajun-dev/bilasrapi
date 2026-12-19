import type { ReactElement, ReactNode } from 'react';

export type BadgeVariant = 'neutral' | 'cerulean' | 'emerald' | 'amber' | 'danger';

export interface BadgeProps {
  readonly variant?: BadgeVariant;
  readonly children: ReactNode;
  readonly className?: string;
}

const BADGE_CLASSES: Readonly<Record<BadgeVariant, string>> = {
  neutral: 'bg-[#F1F5F9] text-[#334155] border-[#DCE4EE]',
  cerulean: 'bg-[#E0F2FE] text-[#075985] border-[#BAE6FD]',
  emerald: 'bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]',
  amber: 'bg-[#FFFBEB] text-[#92400E] border-[#FDE68A]',
  danger: 'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]',
};

export function Badge({ variant = 'neutral', children, className = '' }: BadgeProps): ReactElement {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${BADGE_CLASSES[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
