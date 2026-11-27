import type { ReactNode } from 'react';

type CardVariant = 'recovery' | 'register';

interface CardProps {
  variant?: CardVariant;
  className?: string;
  children: ReactNode;
}

const CARD_CLASSES: Record<CardVariant, string> = {
  recovery: 'border-[#e8efeb] shadow-[var(--shadow-card-recovery)]',
  register: 'border-border-subtle shadow-[var(--shadow-card-register)]',
};

/**
 * Elevated surface card shared across recovery and registration screens.
 */
export function Card({ variant = 'recovery', className = '', children }: CardProps) {
  return (
    <div className={`rounded-[16px] border bg-white ${CARD_CLASSES[variant]} ${className}`}>
      {children}
    </div>
  );
}
