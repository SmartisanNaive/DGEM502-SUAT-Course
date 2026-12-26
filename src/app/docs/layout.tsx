import { source } from '@/lib/source';
import { DocsLayout } from 'fumadocs-ui/layouts/docs';
import { SiteLayout } from '@/lib/layout.shared';

export default function Layout({ children }: LayoutProps<'/docs'>) {
  return (
    <SiteLayout>
      <DocsLayout
        tree={source.getPageTree()}
        nav={{ title: '课程目录', url: '/#chapters' }}
        searchToggle={{ enabled: false }}
        themeSwitch={{ enabled: false }}
        containerProps={{ className: 'course-reader' }}
      >
        {children}
      </DocsLayout>
    </SiteLayout>
  );
}
