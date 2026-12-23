import Link from 'next/link';
import { BookOpen, CheckSquare, Sliders, Star } from 'lucide-react';
import { BloubLogo } from '@/components/BloubLogo';

const CHAPTERS = [
  { ch: 1, title: '误差与算法稳定性', desc: '有效数字、误差传播、条件数与四条原则', count: 14 },
  { ch: 2, title: '插值法', desc: 'Lagrange / Newton 插值、余项与 Runge 现象', count: 21 },
  { ch: 3, title: '函数逼近与正交多项式', desc: '最佳逼近、最小二乘正规方程与 Legendre', count: 12 },
  { ch: 4, title: '数值积分与数值微分', desc: '中点/梯形/Simpson、代数精度与复合求积', count: 21 },
  { ch: 5, title: '线性方程组直接解法', desc: '列主元消元、LU 分解、条件数与追赶法', count: 17 },
  { ch: 6, title: '线性方程组迭代解法', desc: 'Jacobi / Gauss-Seidel / SOR 与谱半径', count: 14 },
  { ch: 7, title: '非线性方程求根', desc: '二分法、不动点迭代、收敛阶与 Newton 法', count: 18 },
  { ch: 8, title: '特征值（简要）', desc: '特征方程、迹与行列式、谱半径与条件数', count: 7 },
  { ch: 9, title: '常微分方程初值问题', desc: 'Euler / 改进 Euler / RK4 与绝对稳定域', count: 13 },
];

export default function HomePage() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-4 py-12">
      {/* Kami Editorial Hero */}
      <section className="rounded-xl border border-fd-border bg-fd-card p-8 sm:p-10">
        <div className="flex flex-col-reverse gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-wider text-fd-primary">
              数值分析 DGEM502 · 期末复习与交互实验室
            </p>
            <h1 className="font-kami-serif mt-3 text-3xl font-medium tracking-tight text-fd-foreground sm:text-4xl">
              知识点精讲、交互实验与星级题库
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-fd-muted-foreground">
              依据课程第 1—9 章精讲笔记与 137 题星级分类题库整理。每章内置可拖拽、可调参的{' '}
              <span className="font-medium text-fd-foreground">Mafs 交互式数值可视化实验</span>
              ，配合纯前端离线题库与错题本，保持纸质讲义般的清晰阅读体验。
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/docs"
                className="inline-flex items-center gap-2 rounded-lg bg-fd-primary px-5 py-2.5 text-sm font-medium text-fd-primary-foreground hover:opacity-90 transition-opacity"
              >
                <BookOpen className="h-4 w-4" />
                进入知识点精讲
              </Link>
              <Link
                href="/practice?stars=5"
                className="inline-flex items-center gap-2 rounded-lg border border-fd-border bg-fd-background px-5 py-2.5 text-sm font-medium text-fd-foreground hover:bg-fd-accent transition-colors"
              >
                <Star className="h-4 w-4 text-fd-primary" />
                刷 39 道 5★ 必刷题
              </Link>
              <Link
                href="/practice"
                className="inline-flex items-center gap-2 rounded-lg border border-fd-border bg-fd-background px-5 py-2.5 text-sm font-medium text-fd-foreground hover:bg-fd-accent transition-colors"
              >
                <CheckSquare className="h-4 w-4" />
                全部 137 题题库
              </Link>
            </div>
          </div>

          <div className="shrink-0 self-start sm:self-center flex flex-col items-center gap-1.5 rounded-2xl border border-fd-border bg-fd-background p-4">
            <BloubLogo size={96} interactive={true} />
            <span className="text-[11px] text-fd-muted-foreground">刷新 / 点击换角色</span>
          </div>
        </div>
      </section>

      {/* Three Pillars */}
      <section className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-fd-border bg-fd-card p-5">
          <BookOpen className="h-5 w-5 text-fd-primary" />
          <h2 className="font-kami-serif mt-3 text-base font-medium">9 章笔记全覆盖</h2>
          <p className="mt-1.5 text-xs leading-relaxed text-fd-muted-foreground">
            保留全部核心定义、公式推导与考纲提示，KaTeX 精准排版，支持全站 Ctrl/Cmd+K 搜索。
          </p>
        </div>
        <div className="rounded-xl border border-fd-border bg-fd-card p-5">
          <Sliders className="h-5 w-5 text-fd-primary" />
          <h2 className="font-kami-serif mt-3 text-base font-medium">9 个 Mafs 交互实验</h2>
          <p className="mt-1.5 text-xs leading-relaxed text-fd-muted-foreground">
            Runge 现象、最小二乘拟合、Newton 切线法、SOR 轨迹、Euler 稳定域等全部可交互演示。
          </p>
        </div>
        <div className="rounded-xl border border-fd-border bg-fd-card p-5">
          <CheckSquare className="h-5 w-5 text-fd-primary" />
          <h2 className="font-kami-serif mt-3 text-base font-medium">137 题星级刷题本</h2>
          <p className="mt-1.5 text-xs leading-relaxed text-fd-muted-foreground">
            按章、星级（5★必刷/4★重点）、题型筛选，选择题自动判分，进度与错题本纯前端本地保存。
          </p>
        </div>
      </section>

      {/* 9 Chapters Grid */}
      <section className="mt-10">
        <div className="mb-4 flex items-center justify-between border-b border-fd-border pb-2">
          <h2 className="font-kami-serif text-xl font-medium text-fd-foreground">章节目录</h2>
          <Link href="/docs" className="text-xs font-medium text-fd-primary hover:underline">
            查看复习总览 →
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {CHAPTERS.map((item) => (
            <Link
              key={item.ch}
              href={`/docs/ch0${item.ch}`}
              className="group rounded-xl border border-fd-border bg-fd-card p-4 hover:border-fd-primary/60 transition-colors"
            >
              <div className="flex items-center justify-between text-xs text-fd-muted-foreground">
                <span className="font-mono font-medium text-fd-primary">第 {item.ch} 章</span>
                <span>{item.count} 题</span>
              </div>
              <div className="font-kami-serif mt-1.5 text-base font-medium text-fd-foreground group-hover:text-fd-primary transition-colors">
                {item.title}
              </div>
              <p className="mt-1 text-xs text-fd-muted-foreground line-clamp-1">{item.desc}</p>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
