import { HomeLayout } from 'fumadocs-ui/layouts/home';
import { SiteContainer } from '@/components/provider';
import type { ReactNode } from 'react';
import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared';
import { appName } from './shared';
import { BloubLogo } from '@/components/BloubLogo';

export function baseOptions(): BaseLayoutProps {
  return {
    nav: {
      title: (
        <span className="inline-flex items-center gap-2 font-medium">
          <BloubLogo size={28} />
          <span className="font-kami-serif">{appName}</span>
        </span>
      ),
    },
    links: [
      {text:'复习首页', url:'/', active:'url'},
      {text:'章节复习', url:'/docs', active:'nested-url'},
      {text:'章节刷题', url:'/practice', active:'nested-url'},
      {text:'公式速查', url:'/formulas', active:'nested-url'},
      {text:'错题本', url:'/mistakes', active:'nested-url'},
      {text:'关于', url:'/about', active:'nested-url'},
    ],
  };
}

export function SiteLayout({ children }: { children: ReactNode }) {
  return <HomeLayout {...baseOptions()} slots={{ container: SiteContainer }}>{children}</HomeLayout>;
}
