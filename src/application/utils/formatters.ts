import { CURRENCY_CODE, LOCALE_ID, TIMEZONE_WIB } from '../../domain/constants/laundryConstants';

const idrFormatter = new Intl.NumberFormat(LOCALE_ID, {
  style: 'currency',
  currency: CURRENCY_CODE,
  maximumFractionDigits: 0,
});

const wibDateTimeFormatter = new Intl.DateTimeFormat(LOCALE_ID, {
  timeZone: TIMEZONE_WIB,
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
});

const wibDateFormatter = new Intl.DateTimeFormat(LOCALE_ID, {
  timeZone: TIMEZONE_WIB,
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

const wibTimeFormatter = new Intl.DateTimeFormat(LOCALE_ID, {
  timeZone: TIMEZONE_WIB,
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
});

export function formatIdr(amountIdr: number): string {
  return idrFormatter.format(Math.trunc(amountIdr));
}

export function formatWibDateTime(isoString: string): string {
  const parsed = new Date(isoString);
  if (Number.isNaN(parsed.getTime())) {
    return isoString;
  }
  return `${wibDateTimeFormatter.format(parsed).replace(/\./g, ':')} WIB`;
}

export function formatWibDateOnly(isoDate: string): string {
  const parsed = new Date(`${isoDate}T09:00:00+07:00`);
  if (Number.isNaN(parsed.getTime())) {
    return isoDate;
  }
  return wibDateFormatter.format(parsed);
}

export function formatWibShortTimestamp(isoString: string): string {
  const parsed = new Date(isoString);
  if (Number.isNaN(parsed.getTime())) {
    return isoString;
  }
  return `${wibTimeFormatter.format(parsed).replace(/\./g, ':')} WIB`;
}
