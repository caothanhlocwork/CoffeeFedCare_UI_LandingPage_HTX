import type { InputHTMLAttributes, ReactNode } from 'react';

type TextFieldSize = 'lg' | 'md';
type FieldStatus = 'default' | 'error' | 'success';

interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  id: string;
  label: string;
  size?: TextFieldSize;
  status?: FieldStatus;
  helperText?: string;
  leadingIcon?: ReactNode;
  trailingAction?: ReactNode;
}

const HEIGHT_CLASSES: Record<TextFieldSize, string> = {
  lg: 'h-[52px]',
  md: 'h-[48px]',
};

const STATUS_WRAPPER_CLASSES: Record<FieldStatus, string> = {
  default:
    'border-border-control bg-white hover:border-[#b7cac0] focus-within:border-brand-deep focus-within:ring-2 focus-within:ring-brand-deep/20',
  error:
    'border-[#b91c1c] bg-[#fef2f2]/40 hover:border-[#b91c1c] focus-within:border-[#b91c1c] focus-within:ring-2 focus-within:ring-[#b91c1c]/20',
  success:
    'border-primary-solid bg-[#ecfdf5]/30 hover:border-primary-solid focus-within:border-primary-solid focus-within:ring-2 focus-within:ring-primary-solid/20',
};

/**
 * Shared labeled text input with full 5 interactive states (hover, active, focus-visible, disabled, error/success).
 */
export function TextField({
  id,
  label,
  size = 'lg',
  status = 'default',
  helperText,
  leadingIcon,
  trailingAction,
  disabled,
  className = '',
  ...rest
}: TextFieldProps) {
  const isMd = size === 'md';
  const labelMargin = isMd ? 'mb-[7px]' : 'mb-[9px]';
  const leftPadding = leadingIcon ? 'pl-[12px]' : isMd ? 'pl-[13px]' : 'pl-[16px]';
  const rightPadding = trailingAction ? 'pr-[44px]' : isMd ? 'pr-[13px]' : 'pr-[16px]';
  const trailingPos = isMd ? 'right-[15px]' : 'right-[19px]';
  const helperId = helperText ? `${id}-helper` : undefined;

  return (
    <div className={`w-full ${className}`}>
      <label
        htmlFor={id}
        className={`${labelMargin} block text-[14px] font-medium leading-[1.5] text-[#142e26]`}
      >
        {label}
      </label>
      <div
        className={`relative flex w-full items-center overflow-hidden rounded-[8px] border transition-colors duration-150 ${HEIGHT_CLASSES[size]} ${
          disabled
            ? 'cursor-not-allowed border-border-subtle bg-canvas text-ink-muted'
            : STATUS_WRAPPER_CLASSES[status]
        }`}
      >
        {leadingIcon && (
          <span
            className="pointer-events-none ml-[15px] flex h-6 w-6 shrink-0 items-center justify-center"
            aria-hidden="true"
          >
            {leadingIcon}
          </span>
        )}
        <input
          id={id}
          disabled={disabled}
          aria-invalid={status === 'error' || undefined}
          aria-describedby={helperId}
          className={`h-full w-full bg-transparent text-[14px] font-normal leading-[1.5] text-[#142e26] placeholder:text-ink-muted focus:outline-none disabled:cursor-not-allowed disabled:text-ink-muted ${leftPadding} ${rightPadding}`}
          {...rest}
        />
        {trailingAction && (
          <div className={`absolute ${trailingPos} top-1/2 flex -translate-y-1/2 items-center justify-center`}>
            {trailingAction}
          </div>
        )}
      </div>
      {helperText && (
        <p
          id={helperId}
          className={`mt-1 text-[12px] leading-[1.45] ${
            status === 'error'
              ? 'font-medium text-[#b91c1c]'
              : status === 'success'
                ? 'font-medium text-primary-solid'
                : 'text-ink-muted'
          }`}
        >
          {helperText}
        </p>
      )}
    </div>
  );
}
