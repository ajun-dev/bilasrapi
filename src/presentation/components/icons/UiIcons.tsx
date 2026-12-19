import type { ReactElement } from 'react';

interface IconProps {
  readonly className?: string;
}

export function BrandMarkIcon({ className = 'h-7 w-7' }: IconProps): ReactElement {
  return (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
      <rect width="32" height="32" rx="8" fill="#0369A1" />
      <path
        d="M8 12.5C10.5 14 13.5 14 16 12.5C18.5 11 21.5 11 24 12.5"
        stroke="#FFFFFF"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M8 17.5C10.5 19 13.5 19 16 17.5C18.5 16 21.5 16 24 17.5"
        stroke="#BAE6FD"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path d="M11 22.5H21" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

export function CheckIcon({ className = 'h-4 w-4' }: IconProps): ReactElement {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className={className}>
      <path
        d="M4.5 10.5L8.2 14.2L15.5 6.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ClockIcon({ className = 'h-4 w-4' }: IconProps): ReactElement {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className={className}>
      <circle cx="10" cy="10" r="7.5" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M10 6V10L12.8 11.8"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function TruckIcon({ className = 'h-4 w-4' }: IconProps): ReactElement {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className={className}>
      <path
        d="M2.5 5.5H12.5V13.5H2.5V5.5Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M12.5 8H15.6L17.5 10.5V13.5H12.5V8Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <circle cx="6" cy="14.8" r="1.7" fill="currentColor" />
      <circle cx="14.8" cy="14.8" r="1.7" fill="currentColor" />
    </svg>
  );
}

export function SearchIcon({ className = 'h-4 w-4' }: IconProps): ReactElement {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className={className}>
      <circle cx="9" cy="9" r="5.5" stroke="currentColor" strokeWidth="1.6" />
      <path d="M13.2 13.2L17 17" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function PrinterIcon({ className = 'h-4 w-4' }: IconProps): ReactElement {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className={className}>
      <path d="M5.5 7V3.5H14.5V7" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <rect x="3" y="7" width="14" height="6.5" rx="1.5" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M5.5 11.5H14.5V16.5H5.5V11.5Z"
        fill="white"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function InfoIcon({ className = 'h-4 w-4' }: IconProps): ReactElement {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className={className}>
      <circle cx="10" cy="10" r="7.5" stroke="currentColor" strokeWidth="1.6" />
      <path d="M10 9V13.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="10" cy="6.5" r="0.9" fill="currentColor" />
    </svg>
  );
}

export function PlusIcon({ className = 'h-4 w-4' }: IconProps): ReactElement {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className={className}>
      <path
        d="M10 4.5V15.5M4.5 10H15.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function MinusIcon({ className = 'h-4 w-4' }: IconProps): ReactElement {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className={className}>
      <path d="M4.5 10H15.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function ArrowRightIcon({ className = 'h-4 w-4' }: IconProps): ReactElement {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className={className}>
      <path
        d="M4.5 10H15.5M11.2 5.8L15.5 10L11.2 14.2"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
