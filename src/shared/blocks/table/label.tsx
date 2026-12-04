'use client';

import { useLocale } from 'next-intl';

import { Badge } from '@/shared/components/ui/badge';
import { localizeAdminValue } from '@/shared/lib/admin-copy';

export function Label({
  value,
  placeholder,
  metadata,
  className,
}: {
  value: string;
  placeholder?: string;
  metadata?: Record<string, any>;
  className?: string;
}) {
  const locale = useLocale();
  const label = localizeAdminValue(value, locale);

  if (!label) {
    if (placeholder) {
      return <div className={className}>{placeholder}</div>;
    }

    return null;
  }

  return (
    <Badge variant={metadata?.variant ?? 'secondary'} className={className}>
      {label}
    </Badge>
  );
}
