import type { ReactElement } from 'react';
import type { Iso3758SymbolCode } from '../../../domain/entities/laundryTypes';

interface Iso3758IconProps {
  readonly code: Iso3758SymbolCode;
  readonly className?: string;
}

/**
 * Bespoke inline SVG symbols strictly modeled on ISO 3758:2023 international
 * textile care labelling standards (wash, bleach, iron, and professional care).
 */
export function Iso3758SymbolIcon({ code, className = 'h-8 w-8' }: Iso3758IconProps): ReactElement {
  switch (code) {
    case 'wash_40':
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" className={className}>
          <path
            d="M5 11L8.5 25H27.5L31 11"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M6.4 14.5C9 15.8 11.5 13.2 14.2 14.5C16.8 15.8 19.2 13.2 21.8 14.5C24.5 15.8 27 13.2 29.6 14.5"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <text
            x="18"
            y="22.8"
            textAnchor="middle"
            fill="currentColor"
            fontSize="8.5"
            fontWeight="700"
          >
            40
          </text>
        </svg>
      );

    case 'wash_30_gentle':
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" className={className}>
          <path
            d="M5 10L8.5 23.5H27.5L31 10"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M6.5 13.2C9 14.5 11.5 12 14.2 13.2C16.8 14.5 19.2 12 21.8 13.2C24.5 14.5 27 12 29.5 13.2"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <text
            x="18"
            y="21.2"
            textAnchor="middle"
            fill="currentColor"
            fontSize="8.5"
            fontWeight="700"
          >
            30
          </text>
          {/* ISO 3758 single bar beneath tub indicates mild/gentle mechanical action */}
          <path d="M9 27.5H27" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'wash_hand':
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" className={className}>
          <path
            d="M5 14L8.5 27H27.5L31 14"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M7 17.5C10 18.8 12.5 16.4 15 17.5M21 17.5C23.5 18.8 26 16.4 29 17.5"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            d="M18 8V19.5M15.2 10.5V19.5M20.8 10.5V19.5M15.2 19.5C15.2 21.4 16.4 22.8 18 22.8C19.6 22.8 20.8 21.4 20.8 19.5"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'wash_do_not':
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" className={className}>
          <path
            d="M5 11L8.5 25H27.5L31 11"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M6.4 15C10 16.5 14 13.5 18 15C22 16.5 26 13.5 29.6 15"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path d="M8 9L28 28M28 9L8 28" stroke="#B91C1C" strokeWidth="2.1" strokeLinecap="round" />
        </svg>
      );

    case 'bleach_non_chlorine':
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" className={className}>
          <path
            d="M18 7L30 28H6L18 7Z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Two diagonal parallel lines denote non-chlorine/oxygen bleach only */}
          <path
            d="M14.5 27.5L21 16M19.5 27.5L24 19.5"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'bleach_no':
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" className={className}>
          <path
            d="M18 7L30 28H6L18 7Z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M8 9L28 28M28 9L8 28" stroke="#B91C1C" strokeWidth="2.1" strokeLinecap="round" />
        </svg>
      );

    case 'iron_high':
    case 'iron_medium':
    case 'iron_low': {
      const dotCount = code === 'iron_high' ? 3 : code === 'iron_medium' ? 2 : 1;
      const dotXs = dotCount === 3 ? [15.5, 19.5, 23.5] : dotCount === 2 ? [17.5, 21.5] : [19.5];
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" className={className}>
          <path
            d="M11 12H24.5L28 25H7C7 19.5 11.5 17 17.5 17H26"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {dotXs.map((cx) => (
            <circle key={cx} cx={cx} cy="21" r="1.4" fill="currentColor" />
          ))}
        </svg>
      );
    }

    case 'iron_do_not':
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" className={className}>
          <path
            d="M11 12H24.5L28 25H7C7 19.5 11.5 17 17.5 17H26"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M8 9L28 28M28 9L8 28" stroke="#B91C1C" strokeWidth="2.1" strokeLinecap="round" />
        </svg>
      );

    case 'pro_wet_clean':
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" className={className}>
          <circle cx="18" cy="18" r="10.5" stroke="currentColor" strokeWidth="2" />
          <text
            x="18"
            y="21.8"
            textAnchor="middle"
            fill="currentColor"
            fontSize="11.5"
            fontWeight="700"
          >
            W
          </text>
        </svg>
      );

    case 'pro_dry_clean_p':
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" className={className}>
          <circle cx="18" cy="18" r="10.5" stroke="currentColor" strokeWidth="2" />
          <text
            x="18"
            y="21.8"
            textAnchor="middle"
            fill="currentColor"
            fontSize="11.5"
            fontWeight="700"
          >
            P
          </text>
        </svg>
      );

    case 'pro_no_dry_clean':
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" className={className}>
          <circle cx="18" cy="18" r="10.5" stroke="currentColor" strokeWidth="2" />
          <path d="M8 8L28 28M28 8L8 28" stroke="#B91C1C" strokeWidth="2.1" strokeLinecap="round" />
        </svg>
      );
  }
}
