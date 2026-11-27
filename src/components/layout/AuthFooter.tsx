interface AuthFooterProps {
  tone?: 'muted' | 'mint';
  className?: string;
  children: React.ReactNode;
}

/**
 * Shared 12px footer caption for auth and onboarding views.
 */
export function AuthFooter({ tone = 'muted', className = '', children }: AuthFooterProps) {
  const colorClass = tone === 'mint' ? 'text-mint-soft' : 'text-ink-muted';
  return (
    <p className={`text-[12px] font-normal leading-[1.5] ${colorClass} ${className}`}>
      {children}
    </p>
  );
}
