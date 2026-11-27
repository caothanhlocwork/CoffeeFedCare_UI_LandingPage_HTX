import { Link } from 'react-router-dom';
import type { ReactNode } from 'react';

interface BackLinkProps {
  to: string;
  className?: string;
  children: ReactNode;
}

/**
 * Shared forest-emerald back navigation link.
 */
export function BackLink({ to, className = '', children }: BackLinkProps) {
  return (
    <Link
      to={to}
      className={`inline-flex items-center rounded-[4px] text-[14px] font-medium leading-[1.5] text-brand-deep hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep focus-visible:ring-offset-2 ${className}`}
    >
      {children}
    </Link>
  );
}
