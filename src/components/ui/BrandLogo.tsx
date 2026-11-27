interface BrandLogoProps {
  size?: 225 | 114 | 97;
  className?: string;
}

/**
 * CoffeeFed Care brand mark shared across auth and onboarding screens.
 */
export function BrandLogo({ size = 114, className = '' }: BrandLogoProps) {
  return (
    <img
      src="/assets/logo-coffeefed.png"
      alt="CoffeeFed Care"
      width={size}
      height={size}
      style={{ width: size, height: size }}
      className={`block shrink-0 rounded-[38px] object-cover select-none ${className}`}
    />
  );
}
