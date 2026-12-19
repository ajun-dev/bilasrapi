import type { ReactElement, SelectHTMLAttributes } from 'react';

export interface SelectOption {
  readonly value: string;
  readonly label: string;
}

export interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'id'> {
  readonly id: string;
  readonly label: string;
  readonly options: readonly SelectOption[];
  readonly hint?: string;
  readonly error?: string;
  readonly requiredMark?: boolean;
}

export function Select({
  id,
  label,
  options,
  hint,
  error,
  requiredMark = false,
  className = '',
  ...rest
}: SelectProps): ReactElement {
  const hasError = error !== undefined && error.length > 0;
  const describedIds: string[] = [];
  if (hint !== undefined && hint.length > 0) {
    describedIds.push(`${id}-hint`);
  }
  if (hasError) {
    describedIds.push(`${id}-error`);
  }

  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium text-[#0F172A]">
        {label}
        {requiredMark ? (
          <span aria-hidden="true" className="ml-0.5 text-[#B91C1C]">
            *
          </span>
        ) : null}
      </label>
      <select
        id={id}
        aria-invalid={hasError}
        aria-describedby={describedIds.length > 0 ? describedIds.join(' ') : undefined}
        className={`block w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-[#0F172A] transition-colors ${
          hasError
            ? 'border-[#DC2626] focus:border-[#B91C1C]'
            : 'border-[#CBD5E1] hover:border-[#94A3B8] focus:border-[#0369A1]'
        } ${className}`}
        {...rest}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {hint !== undefined && hint.length > 0 ? (
        <p id={`${id}-hint`} className="text-xs text-[#475569]">
          {hint}
        </p>
      ) : null}
      {hasError ? (
        <p id={`${id}-error`} role="alert" className="text-xs font-medium text-[#B91C1C]">
          {error}
        </p>
      ) : null}
    </div>
  );
}
