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
      {text:'专项练习', url:'/practice', active:'nested-url'},
      {text:'公式速查', url:'/formulas', active:'nested-url'},
      {text:'错题本', url:'/mistakes', active:'nested-url'},
    ],
  };
}
