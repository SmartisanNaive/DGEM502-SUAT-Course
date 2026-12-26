'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { getLastReadTopic, setLastReadTopic, useProgress } from '@/lib/progress';
import { PaperDisclosure } from '@/components/ui/PaperDisclosure';
import { core, questions, topics } from '@/lib/review';

export function ResumeReading() {
  const router = useRouter();
  useEffect(() => {
    const key = getLastReadTopic();
    router.replace(topics.find(topic => topic.key === key)?.href ?? '/docs/ch01');
  }, [router]);
  return (
    <main className="p-8 [grid-area:main]">
      正在打开讲义… <Link href="/docs/ch01">从第 1 章开始</Link>
    </main>
  );
}

export function ChapterReview({ chapter }: { chapter: number }) {
  const { data, ready } = useProgress();
  useEffect(() => {
    const list = topics.filter(t => t.chapter === chapter);
    let previous = '';
    function remember() {
      const active =
        list.findLast(t => (document.getElementById(t.anchor)?.getBoundingClientRect().top ?? Infinity) < 180) ??
        list[0];
      if (!active || active.key === previous) return;
      previous = active.key;
      setLastReadTopic(active.key);
    }
    remember();
    window.addEventListener('scroll', remember, { passive: true });
    return () => window.removeEventListener('scroll', remember);
  }, [chapter]);

  const exercises = questions.filter(q => q.chapter === chapter);
  const list = topics.filter(t => t.chapter === chapter);
  const lastTopic = list.at(-1);

  return (
    <section className="chapter-tools not-prose">
      <p className="mb-3 text-fd-muted-foreground">
        本章已练习 {ready ? exercises.filter(q => data.grades[q.id]).length : '–'} / {exercises.length} 题
      </p>
      <div className="actions">
        <Link className="primary" href={`/practice?chapter=${chapter}&stars=5`}>
          练本章 {core.filter(q => q.chapter === chapter).length} 道五星题
        </Link>
        <Link className="secondary" href={`/formulas?chapter=${chapter}`}>核心公式</Link>
        {lastTopic && <Link className="secondary" href={lastTopic.href}>考前速览 ↓</Link>}
      </div>
      <div className="chapter-tools-divider">
        <PaperDisclosure title="按知识点选题">
          {list.filter(t => t.ids.length).map(t => (
            <div className="mistake" key={t.key}>
              <Link href={t.href}>{t.key} {t.title}</Link>
              <Link href={`/practice?ids=${t.ids.join(',')}`}>练 {t.ids.length} 题 →</Link>
            </div>
          ))}
        </PaperDisclosure>
      </div>
    </section>
  );
}
