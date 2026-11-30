import { Suspense } from 'react';

import { envConfigs } from '@/config';
import {
  BrandLogo,
  LocaleSelector,
  ThemeToggler,
} from '@/shared/blocks/common';

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="meme-auth flex min-h-dvh w-full items-center justify-center">
      <div className="absolute top-4 left-4">
        <BrandLogo
          brand={{
            title: envConfigs.app_name,
            logo: {
              src: envConfigs.app_logo,
              alt: envConfigs.app_name,
            },
            url: '/',
            target: '_self',
            className: '',
          }}
        />
      </div>
      <div className="absolute top-4 right-4 flex items-center gap-4">
        <ThemeToggler />
        {/* Suspense: LocaleSelector reads useSearchParams (prerender CSR bailout). */}
        <Suspense fallback={null}>
          <LocaleSelector type="button" />
        </Suspense>
      </div>
      <div className="relative z-10 w-full px-4 py-20">{children}</div>
    </div>
  );
}
