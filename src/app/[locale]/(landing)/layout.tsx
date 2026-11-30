import { SiteShell } from '@/shared/blocks/memereel/site-shell';

export default function LandingLayout({ children }: { children: React.ReactNode }) {
  return <SiteShell>{children}</SiteShell>;
}
