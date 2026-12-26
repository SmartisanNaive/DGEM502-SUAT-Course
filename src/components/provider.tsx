'use client';
import SearchDialog from '@/components/search';
import { RootProvider } from 'fumadocs-ui/provider/next';
import { type ReactNode } from 'react';

export function Provider({ children }: { children: ReactNode }) {
  return (
    <RootProvider
      search={{ SearchDialog }}
      i18n={{ translations: {
        'Copy Anchor Link(heading anchor)(aria-label)': '复制小节链接',
        'Copied Anchor Link(heading anchor)(aria-label)': '已复制小节链接',
        'Toggle Theme(theme switcher)(aria-label)': '切换主题',
        'Search(search trigger)': '搜索讲义',
        'Open Search(search trigger)(aria-label)': '搜索讲义',
        'Search(search dialog)': '搜索讲义',
        'Close Search(search dialog)(aria-label)': '关闭搜索',
        'No results found(search dialog)': '未找到相关讲义',
        'On this page(table of contents)': '本章目录',
        'Skip to Content(skip link)': '跳转到正文',
        'Previous Page(pagination)': '上一章',
        'Next Page(pagination)': '下一章',
        'Toggle Menu(home layout header)(aria-label)': '切换导航',
        'Open Sidebar(sidebar)(aria-label)': '打开课程目录',
        'Close Sidebar(sidebar)(aria-label)': '关闭课程目录',
        'Collapse Sidebar(sidebar)(aria-label)': '折叠课程目录',
      } }}
    >
      {children}
    </RootProvider>
  );
}

// Each page supplies its own main landmark.
export function SiteContainer({ children }: { children?: ReactNode }) {
  return <div id="nd-home-layout" className="flex flex-1 flex-col [--fd-layout-width:1400px]">{children}</div>;
}
