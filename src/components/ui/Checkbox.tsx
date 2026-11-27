import type { InputHTMLAttributes, ReactNode } from 'react';

interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  id: string;
  label: ReactNode;
}

/**
 * Shared 18x18 checkbox matching Figma CoffeeFed Care form controls.
 */
export function Checkbox({ id, label, className = '', ...rest }: CheckboxProps) {
  return (
    <label
      htmlFor={id}
      className={`inline-flex cursor-pointer select-none items-center gap-[10px] ${className}`}
    >
      <input id={id} type="checkbox" className="peer sr-only" {...rest} />
      <span
        aria-hidden="true"
        className="flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[4px] border border-border-control bg-white text-white transition-colors duration-150 peer-checked:border-primary peer-checked:bg-primary-solid peer-focus-visible:ring-2 peer-focus-visible:ring-brand-deep peer-focus-visible:ring-offset-2 [&>svg]:opacity-0 peer-checked:[&>svg]:opacity-100 active:bg-brand-deep"
      >
        <svg
          width="12"
          height="12"
          viewBox="0 0 12 12"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M2.5 6.2L4.9 8.6L9.5 3.6"
            stroke="#043e2e"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span className="text-[14px] font-normal leading-[1.5] text-[#142e26]">{label}</span>
    </label>
  );
}
