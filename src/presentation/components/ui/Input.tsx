import type { InputHTMLAttributes, ReactElement, TextareaHTMLAttributes } from 'react';

interface BaseFieldProps {
  readonly id: string;
  readonly label: string;
  readonly hint?: string;
  readonly error?: string;
  readonly requiredMark?: boolean;
}

export interface InputProps
  extends BaseFieldProps, Omit<InputHTMLAttributes<HTMLInputElement>, 'id'> {}

export interface TextareaProps
  extends BaseFieldProps, Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'id'> {}

function buildDescribedBy(id: string, hint?: string, error?: string): string | undefined {
  const ids: string[] = [];
  if (hint !== undefined && hint.length > 0) {
    ids.push(`${id}-hint`);
  }
  if (error !== undefined && error.length > 0) {
    ids.push(`${id}-error`);
  }
  return ids.length > 0 ? ids.join(' ') : undefined;
}

export function Input({
  id,
  label,
  hint,
  error,
  requiredMark = false,
  className = '',
  ...rest
}: InputProps): ReactElement {
  const hasError = error !== undefined && error.length > 0;
  const describedBy = buildDescribedBy(id, hint, error);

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
      <input
        id={id}
        aria-invalid={hasError}
        aria-describedby={describedBy}
        className={`block w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-[#64748B] transition-colors ${
          hasError
            ? 'border-[#DC2626] focus:border-[#B91C1C]'
            : 'border-[#CBD5E1] hover:border-[#94A3B8] focus:border-[#0369A1]'
        } ${className}`}
        {...rest}
      />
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

export function Textarea({
  id,
  label,
  hint,
  error,
  requiredMark = false,
  className = '',
  rows = 3,
  ...rest
}: TextareaProps): ReactElement {
  const hasError = error !== undefined && error.length > 0;
  const describedBy = buildDescribedBy(id, hint, error);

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
      <textarea
        id={id}
        rows={rows}
        aria-invalid={hasError}
        aria-describedby={describedBy}
        className={`block w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-[#64748B] transition-colors ${
          hasError
            ? 'border-[#DC2626] focus:border-[#B91C1C]'
            : 'border-[#CBD5E1] hover:border-[#94A3B8] focus:border-[#0369A1]'
        } ${className}`}
        {...rest}
      />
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
