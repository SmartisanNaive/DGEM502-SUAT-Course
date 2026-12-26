import { Provider } from '@/components/provider';
import { CoursePreloader } from '@/components/CoursePreloader';
import type { Metadata } from 'next';
import './global.css';

export const metadata: Metadata = {
  title: {
    template: '%s | 数值分析 DGEM502 期末复习',
    default: '数值分析 DGEM502 · 考前复习',
  },
  description: '数值分析 DGEM502 期末复习：九章讲义、公式速查、交互式数值实验与 137 题星级题库。',
};

export default function Layout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <body className="flex flex-col min-h-screen font-sans antialiased">
        <Provider><CoursePreloader>{children}</CoursePreloader></Provider>
      </body>
    </html>
  );
}
