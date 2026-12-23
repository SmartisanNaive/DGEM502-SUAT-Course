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
      {
        text: '知识点精讲',
        url: '/docs',
        active: 'nested-url',
      },
      {
        text: '题库刷题 (137题)',
        url: '/practice',
        active: 'nested-url',
      },
    ],
  };
}
