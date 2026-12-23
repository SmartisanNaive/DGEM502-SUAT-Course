'use client';
import SearchDialog from '@/components/search';
import { RootProvider } from 'fumadocs-ui/provider/next';
import { type ReactNode } from 'react';

export function Provider({ children }: { children: ReactNode }) {
  return (
    <RootProvider
      search={{ SearchDialog }}
      i18n={{ translations: {
        Search: '搜索讲义', 'On this page': '本页目录', 'Skip to Content': '跳转到正文',
        'No results found': '未找到相关讲义', Previous: '上一章', Next: '下一章',
      } }}
    >
      {children}
    </RootProvider>
  );
}
