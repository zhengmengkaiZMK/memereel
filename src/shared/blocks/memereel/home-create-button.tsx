'use client';

import { type ReactNode } from 'react';

import { Link, usePathname } from '@/core/i18n/navigation';
import { useAppContext } from '@/shared/contexts/app';

export function HomeCreateButton({
  children,
  href,
  header = false,
}: {
  children: ReactNode;
  href: string;
  header?: boolean;
}) {
  const pathname = usePathname();
  const { user, setIsShowSignModal } = useAppContext();

  const className = header ? 'meme-button meme-header-create' : 'meme-button';
  if (header && pathname !== '/') {
    return (
      <Link className={className} href="/#create">
        {children}
      </Link>
    );
  }

  if (user) {
    return (
      <Link className={className} href={href} prefetch={false}>
        {children}
      </Link>
    );
  }

  return (
    <button
      type="button"
      className={className}
      aria-haspopup="dialog"
      onClick={() => setIsShowSignModal(true, 'sign-in')}
    >
      {children}
    </button>
  );
}
