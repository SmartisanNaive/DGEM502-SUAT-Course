import { Provider } from '@/components/provider';
import type { Metadata } from 'next';
import './global.css';

export const metadata: Metadata = {
  title: {
    template: '%s | 数值分析 DGEM502 期末复习',
    default: '数值分析 DGEM502 · 期末复习与交互实验室',
  },
  description: '基于课程笔记与137题星级题库的纯前端数值分析期末复习平台，集成 Mafs 交互式数值实验与在线刷题。',
};

export default function Layout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <body className="flex flex-col min-h-screen font-sans antialiased">
        <Provider>{children}</Provider>
      </body>
    </html>
  );
}
