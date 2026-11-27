import { Link } from 'react-router-dom';

export interface BreadcrumbItem {
  label: string;
  to?: string;
}

interface ZoneBreadcrumbsProps {
  items: BreadcrumbItem[];
}

/**
 * Compact breadcrumb bar matching Figma's HTX Portal Zones header strip.
 */
export function ZoneBreadcrumbs({ items }: ZoneBreadcrumbsProps) {
  return (
    <nav
      aria-label="Đường dẫn trang"
      className="mb-[14px] flex flex-wrap items-center gap-[8px] text-[12px] leading-[1.45]"
    >
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <span key={`${item.label}-${idx}`} className="inline-flex items-center gap-[8px]">
            {idx > 0 && (
              <span className="text-ink-muted" aria-hidden="true">
                /
              </span>
            )}
            {item.to && !isLast ? (
              <Link
                to={item.to}
                className="font-normal text-ink-muted transition-colors duration-150 hover:text-brand-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep"
              >
                {item.label}
              </Link>
            ) : (
              <span className={isLast ? 'font-medium text-portal-ink' : 'font-normal text-ink-muted'}>
                {item.label}
              </span>
            )}
          </span>
        );
      })}
    </nav>
  );
}
