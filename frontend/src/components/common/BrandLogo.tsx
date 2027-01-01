import { Link } from 'react-router-dom';

interface BrandLogoProps {
  to?: string;
  subtitle?: string;
  icon?: string;
}

export function BrandLogo({
  to = '/',
  subtitle,
  icon = 'inventory_2',
}: BrandLogoProps) {
  const content = (
    <span className="flex items-center gap-gutter-sm min-w-0">
      <span className="w-8 h-8 rounded bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
        <span
          className="material-symbols-outlined text-[20px]"
          aria-hidden="true"
        >
          {icon}
        </span>
      </span>
      <span className="flex flex-col min-w-0">
        <span className="font-headline font-bold text-[16px] leading-tight text-light-on-surface tracking-tight">
          INVENTRO
        </span>
        {subtitle && (
          <span className="font-body font-semibold text-[12px] leading-tight text-light-primary truncate">
            {subtitle}
          </span>
        )}
      </span>
    </span>
  );

  if (!to) {
    return content;
  }

  return (
    <Link to={to} className="inline-flex items-center min-w-0">
      {content}
    </Link>
  );
}
