import type { SelectHTMLAttributes } from 'react';

export interface SelectOption {
  value: string;
  label: string;
}

type FieldStatus = 'default' | 'error' | 'success';

interface SelectFieldProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'children'> {
  id: string;
  label: string;
  placeholder: string;
  options: SelectOption[];
  status?: FieldStatus;
  helperText?: string;
}

const STATUS_SELECT_CLASSES: Record<FieldStatus, string> = {
  default:
    'border-border-control hover:border-[#b7cac0] focus:border-brand-deep focus:ring-2 focus:ring-brand-deep/20',
  error:
    'border-[#b91c1c] bg-[#fef2f2]/40 focus:border-[#b91c1c] focus:ring-2 focus:ring-[#b91c1c]/20',
  success:
    'border-primary-solid bg-[#ecfdf5]/30 focus:border-primary-solid focus:ring-2 focus:ring-primary-solid/20',
};

/**
 * Shared 48px dropdown select with full 5 interactive states.
 */
export function SelectField({
  id,
  label,
  placeholder,
  options,
  value,
  status = 'default',
  helperText,
  disabled,
  className = '',
  ...rest
}: SelectFieldProps) {
  const helperId = helperText ? `${id}-helper` : undefined;

  return (
    <div className={`w-full ${className}`}>
      <label
        htmlFor={id}
        className="mb-[7px] block text-[14px] font-medium leading-[1.5] text-[#142e26]"
      >
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          value={value}
          disabled={disabled}
          aria-invalid={status === 'error' || undefined}
          aria-describedby={helperId}
          className={`h-[48px] w-full cursor-pointer appearance-none rounded-[8px] border bg-white pl-[13px] pr-[38px] text-[14px] font-normal leading-[1.5] transition-colors duration-150 focus:outline-none disabled:cursor-not-allowed disabled:border-border-subtle disabled:bg-canvas disabled:text-ink-muted ${
            STATUS_SELECT_CLASSES[status]
          } ${value ? 'text-[#142e26]' : 'text-ink-muted'}`}
          {...rest}
        >
          <option value="">{placeholder}</option>
          {options.map((option) => (
            <option key={option.value} value={option.value} className="text-[#142e26]">
              {option.label}
            </option>
          ))}
        </select>
        <span
          className="pointer-events-none absolute right-[12px] top-1/2 flex h-5 w-5 -translate-y-1/2 items-center justify-center"
          aria-hidden="true"
        >
          <img
            src="/assets/icon-chevron-down.svg"
            alt=""
            aria-hidden="true"
            className="block max-w-none"
          />
        </span>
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
