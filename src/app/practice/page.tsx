import { Suspense } from 'react';
import { HomeLayout } from 'fumadocs-ui/layouts/home';
import { baseOptions } from '@/lib/layout.shared';
import { PracticeClient } from '@/components/practice/PracticeClient';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '专项练习',
  description: '数值分析 DGEM502 137 道星级分类题库在线刷题与错题本。',
};

export default function PracticePage() {
  return (
    <HomeLayout {...baseOptions()}>
      <Suspense fallback={<p>正在准备练习…</p>}><PracticeClient /></Suspense>
    </HomeLayout>
  );
}
