'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ArrowRight, BookOpen, Clock3, ListChecks, Play, RotateCcw, SquareRadical, Star } from 'lucide-react';
import { NumericalFormulaField } from '@/components/NumericalFormulaField';
import { VaporCountdown } from '@/components/ui/countdown-vapor-digits';
import { core, duration, examStart, examTimeline, names, practice, questions, topics } from '@/lib/review';
import { completed, getLastReadTopic, needsReview, useProgress } from '@/lib/progress';

const chapters = [
  { focus: '误差、有效数字、条件数与数值计算四原则', priority: '基础必会' },
  { focus: 'Lagrange / Newton 插值、余项与 Chebyshev 节点', priority: '核心重点' },
  { focus: '最佳逼近、最小二乘正规方程与正交多项式', priority: '核心重点' },
  { focus: '插值型求积、代数精度、复合求积与数值微分', priority: '核心重点' },
  { focus: 'Gauss 消元、LU 分解、范数、条件数与追赶法', priority: '核心重点' },
  { focus: 'Jacobi / Gauss-Seidel / SOR 与迭代收敛性', priority: '核心重点' },
  { focus: '二分法、不动点迭代、收敛阶与 Newton 法', priority: '核心重点' },
  { focus: '特征值、特征方程、谱半径与条件数联系', priority: '简要掌握' },
  { focus: 'Euler / 改进 Euler / RK4、截断误差与绝对稳定域', priority: '核心重点' },
].map((info, i) => ({
  ...info,
  name: names[i],
  number: i + 1,
  exercises: questions.filter(q => q.chapter === i + 1),
  starred: core.filter(q => q.chapter === i + 1),
}));

const lastDay = examStart - 86_400_000;
const examEnd = examStart + duration;

// The digit component runs its own clock. Only update the page at phase changes.
function useExamPhase() {
  const [now, setNow] = useState<number>();
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    function sync() {
      clearTimeout(timer);
      const time = Date.now();
      setNow(time);
      const next = [lastDay + 1000, examStart, examEnd].find(t => t > time);
      if (next) timer = setTimeout(sync, Math.min(next - time, 2_147_483_647));
    }
    sync();
    document.addEventListener('visibilitychange', sync);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', sync);
    };
  }, []);
  return now;
}

export default function Home() {
  const { data, failed, ready } = useProgress();
  const now = useExamPhase();
  const timeline = now ? examTimeline(now) : null;
  const [reading, setReading] = useState('');
  useEffect(() => { setReading(getLastReadTopic()); }, []);

  const last = topics.find(t => t.key === reading);
  const leftCore = core.filter(q => !completed(data, q));
  const coreDone = core.length - leftCore.length;
  const practicedTotal = questions.filter(q => data.grades[q.id]).length;
  const wrong = questions.filter(q => needsReview(data.grades[q.id]));
  const showDays = now == null || now < lastDay + 1000;
  const running = timeline?.status === 'running';
  const finished = timeline?.status === 'ended';

  return (
    <main className="review-shell review-home">
      <NumericalFormulaField />
      <div className="exam-line">
        <span>DGEM502　/　2026 秋季学期</span>
        <span><Clock3 size={16} /> 12 月 28 日（周一）13:30 – 15:00 · 北京时间</span>
      </div>

      <section className="study-sheet">
        <div className="sheet-body">
          <div>
            {finished ? (
              <>
                <h1>期末考试已结束</h1>
                <p>讲义、公式和练习记录都在这里。</p>
              </>
            ) : (
              <>
                <p className="eyebrow">{running ? '考试进行中 · 距离交卷' : '距离期末开考'}</p>
                <div className="my-5">
                  <VaporCountdown
                    key={running ? 'exam' : 'prep'}
                    fontSize="clamp(1.65rem, 4vw, 2.8rem)"
                    targetDate={running ? examEnd : examStart}
                    showDays={showDays}
                    labels={showDays ? ['天', '时', '分', '秒'] : ['时', '分', '秒']}
                  />
                </div>
              </>
            )}
            <div className="actions mt-6">
              {ready && (finished ? (
                <Link className="primary" href="/formulas?quiz=1">回忆核心公式 <ArrowRight size={16} /></Link>
              ) : (
                <Link className="primary" href={leftCore.length ? practice(leftCore) : '/practice?stars=5'}>
                  {leftCore.length ? `练习剩余 ${leftCore.length} 道五星题` : '再练五星核心题'} <ArrowRight size={16} />
                </Link>
              ))}
              <Link className="secondary" href="/practice?mock=1">90 分钟限时自测</Link>
            </div>
          </div>

          <aside>
            <h2>{data.round || last ? '接着上次复习' : '开始复习'}</h2>
            {data.round && (
              <Link className="resume-link" href="/practice?resume=1">
                <Play size={16} className="shrink-0" />
                <span>{data.round.deadline ? '限时自测' : '继续练习'} · 第 {data.round.index + 1} / {data.round.ids.length} 题 →</span>
              </Link>
            )}
            <Link className="resume-link" href={last?.href ?? '/docs/ch01'}>
              <BookOpen size={16} className="shrink-0" />
              <span>{last ? `继续阅读 · ${last.key} ${last.title}` : '从第 1 章开始阅读'} →</span>
            </Link>
            <Link href="/practice">
              <ListChecks size={16} className="shrink-0" />
              <span>全库已练习 {practicedTotal} / {questions.length} 题</span>
            </Link>
            <Link href="/practice?stars=5">
              <Star size={16} className="shrink-0" />
              <span>五星题已完成 {coreDone} / {core.length}</span>
            </Link>
            <Link href="/mistakes">
              <RotateCcw size={16} className="shrink-0" />
              <span>待订正与巩固 · {wrong.length} 题</span>
            </Link>
            <Link href="/formulas">
              <SquareRadical size={16} className="shrink-0" />
              <span>公式速查与默写</span>
            </Link>
          </aside>
        </div>
      </section>

      {failed && <p role="alert">浏览器无法读取本地记录。</p>}

      <section id="chapters">
        <div className="section-heading">
          <h2>按章复习</h2>
          <Link href="/practice">章节刷题 →</Link>
        </div>
        <div className="chapter-list">
          {chapters.map(({ name, number, priority, focus, exercises, starred }) => (
            <article key={number} className="chapter-row">
              <div className="chapter-summary">
                <h3>
                  <Link href={`/docs/ch0${number}`}>0{number}　{name}</Link>
                  <small>{priority}</small>
                </h3>
                <p>{focus}</p>
                <Link className="starred-link" href={`/practice?chapter=${number}&stars=5`}>
                  期末划重点　{starred.map(q => q.id).join('、')}
                </Link>
              </div>
              <div className="chapter-links">
                <small>已练习 {exercises.filter(q => data.grades[q.id]).length} / {exercises.length}</small>
                <Link href={`/formulas?chapter=${number}`}>公式</Link>
                <Link href={`/practice?chapter=${number}`}>练习 →</Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
