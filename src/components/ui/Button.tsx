import type { ButtonHTMLAttributes, ReactNode } from 'react';

type ButtonVariant =
  | 'primary'
  | 'primary-solid'
  | 'secondary'
  | 'outline-brand'
  | 'danger'
  | 'ghost';
type ButtonSize = 'lg' | 'md';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  leftIcon?: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-primary text-[#043e2e] hover:bg-[#0ea572] active:bg-[#0c9668] border border-transparent',
  'primary-solid':
    'bg-primary-solid text-white hover:bg-brand-deep active:bg-brand-deep border border-transparent',
  secondary:
    'bg-white text-portal-ink border border-border-control hover:border-[#b7cac0] hover:bg-canvas active:bg-[#f1f5f3]',
  'outline-brand':
    'bg-white text-brand-deep border border-border-control hover:border-primary-solid hover:bg-[#ecfdf5] active:bg-mint-soft',
  danger:
    'bg-white text-[#b91c1c] border border-[#dc2626] hover:bg-[#fef2f2] active:bg-[#fee2e2]',
  ghost:
    'bg-transparent text-ink-secondary border border-transparent hover:bg-canvas hover:text-portal-ink active:bg-[#edf2ef]',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  lg: 'h-[52px] text-[16px]',
  md: 'h-[48px] text-[14px]',
};

/**
 * Shared action button aligned with CoffeeFed Care Figma & WCAG 2.1 tokens.
 */
export function Button({
  variant = 'primary',
  size = 'lg',
  fullWidth = false,
  leftIcon,
  className = '',
  children,
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-[12px] rounded-[8px] px-4 font-semibold leading-[1.5] cursor-pointer transition-[transform,background-color,border-color,color,box-shadow] duration-150 ease-[var(--ease-out-expo)] active:not-disabled:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...rest}
    >
      {leftIcon && (
        <span className="flex h-6 w-6 shrink-0 items-center justify-center" aria-hidden="true">
          {leftIcon}
        </span>
      )}
      <span>{children}</span>
    </button>
  );
}
