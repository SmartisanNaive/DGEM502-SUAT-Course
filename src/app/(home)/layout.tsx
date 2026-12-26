import { SiteLayout } from '@/lib/layout.shared';

export default function Layout({ children }: LayoutProps<'/'>) {
  return <SiteLayout>{children}</SiteLayout>;
}
