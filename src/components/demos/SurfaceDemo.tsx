'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { DemoCard, DemoToggle } from './DemoCard';
import { PaperDisclosure } from '@/components/ui/PaperDisclosure';
import { eigenPresets, iterate, observations, residuals, surfaces, type EigenShape, type Method, type Pair } from './surfaceModels';
import type { createScene } from './mathboxScene';

const button = 'rounded-md border border-fd-border px-2.5 py-1.5 hover:bg-fd-accent disabled:opacity-40';
const format = (v: number) => Math.abs(v) < 1e-12 ? '0' : String(Number(v.toPrecision(5)));

export function SurfaceDemo({ lesson }: { lesson: keyof typeof surfaces }) {
  const fit = lesson === 'fit';
  const eigen = lesson === 'eigen';
  const model = surfaces[lesson];
  const [a, setA] = useState(0.5);
  const [b, setB] = useState(3);
  const [method, setMethod] = useState<Method>('Jacobi');
  const [step, setStep] = useState(2);
  const [shape, setShape] = useState<EigenShape>('spd');
  const [ex1, setEx1] = useState(0.8);
  const [ex2, setEx2] = useState(0.8);
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading');
  const host = useRef<HTMLDivElement>(null);
  const scene = useRef<ReturnType<typeof createScene> | null>(null);
  const path: Pair[] = useMemo(
    () => (fit ? [[a, b]] : eigen ? [[ex1, ex2]] : iterate(method, step)),
    [fit, eigen, a, b, ex1, ex2, method, step],
  );
  const [x, y] = path[path.length - 1];
  const [oldX, oldY] = path[Math.max(0, path.length - 2)];
  const r = residuals(a, b);
  const rows = fit ? observations.map(([xi, yi], i) => [xi, yi, a * xi + b, r[i], r[i] ** 2])
    : path.map(([u, v], i) => [i, u, v, model.value(u, v, shape)]);
  const columns = fit ? ['xᵢ', 'yᵢ', 'axᵢ + b', 'rᵢ', 'rᵢ²'] : ['k', 'x₁', 'x₂', model.axes[2]];

  useEffect(() => {
    const element = host.current;
    if (!element) return;
    let cancelled = false;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      import('./mathboxScene').then(({ createScene }) => {
        if (cancelled) return;
        scene.current = createScene(element, lesson);
        setStatus(scene.current ? 'ready' : 'failed');
      }).catch(error => {
        if (cancelled) return;
        console.error('MathBox', error);
        setStatus('failed');
      });
    }, { rootMargin: '240px' });
    observer.observe(element);
    return () => {
      cancelled = true;
      observer.disconnect();
      scene.current?.dispose();
      scene.current = null;
    };
  }, [lesson]);

  useEffect(() => {
    if (status === 'ready') scene.current?.update(path, shape);
  }, [path, shape, status]);

  const title = fit
    ? '最小二乘 · 哪条直线让误差最小？'
    : eigen
      ? '特征值符号与三维二次型曲面 Q(x) = ½ xᵀAx'
      : '迭代解法 · 同一起点，两种更新顺序';

  const description = fit
    ? '调节直线 y = ax + b 的两个系数。橙色线段的高度是残差平方和 S，试着让橙点落到蓝色菱形上。'
    : eigen
      ? '特征值的正负号直接决定二次型曲面的形状：全正成碗（正定），含零变平槽（半正定），一正一负成马鞍（不定）。'
      : '从 (0, 0) 出发，切换方法并逐步前进。橙线连接各轮结果，曲面上的高度 E 表示当前解与真解的能量差。';

  return (
    <DemoCard
      title={title}
      description={description}
      onReset={() => {
        setA(0.5); setB(3); setStep(2); setMethod('Jacobi'); setShape('spd'); setEx1(0.8); setEx2(0.8); scene.current?.reset();
      }}
      controls={fit ? <>
        <label>斜率 a = {a.toFixed(2)} <input type="range" min="0" max="3" step="0.05" value={a} onChange={e => setA(+e.target.value)} className="align-middle accent-fd-primary" /></label>
        <label>截距 b = {b.toFixed(2)} <input type="range" min="0.5" max="3.5" step="0.05" value={b} onChange={e => setB(+e.target.value)} className="align-middle accent-fd-primary" /></label>
        <button type="button" className={button} onClick={() => { setA(1.5); setB(2); }}>代入最优解</button>
      </> : eigen ? <>
        <DemoToggle
          value={shape}
          onChange={setShape}
          options={[
            { value: 'spd', label: '正定（碗状）' },
            { value: 'semi', label: '半正定（平槽）' },
            { value: 'saddle', label: '不定（马鞍）' },
          ]}
        />
        <label>x₁ = {ex1.toFixed(2)} <input type="range" min="-1.2" max="1.2" step="0.1" value={ex1} onChange={e => setEx1(+e.target.value)} className="align-middle accent-fd-primary" /></label>
        <label>x₂ = {ex2.toFixed(2)} <input type="range" min="-1.2" max="1.2" step="0.1" value={ex2} onChange={e => setEx2(+e.target.value)} className="align-middle accent-fd-primary" /></label>
      </> : <>
        <DemoToggle
          value={method}
          onChange={setMethod}
          options={[
            { value: 'Jacobi', label: 'Jacobi' },
            { value: 'Gauss–Seidel', label: 'Gauss–Seidel' },
          ]}
        />
        <div className="flex items-center gap-3">
          <button type="button" className={button} disabled={!step} onClick={() => setStep(step - 1)}>上一步</button>
          第 {step} 轮
          <button type="button" className={button} disabled={step === 8} onClick={() => setStep(step + 1)}>下一步</button>
        </div>
      </>}
    >
      <div className="bg-fd-card text-xs tabular-nums">
        <div className="relative">
          <div ref={host} role="img" aria-label={`${model.axes[2]} 曲面，当前点 (${format(x)}, ${format(y)})，高度 ${format(model.value(x, y, shape))}`}
            className={`relative ${status === 'failed' ? 'hidden' : 'h-72 sm:h-96'} [&_canvas]:cursor-grab [&_canvas]:active:cursor-grabbing`} />
          {status === 'loading' && <div className="absolute inset-0 grid place-items-center">正在加载三维曲面…</div>}
          {status === 'failed' && <p className="p-3">无法显示 WebGL 曲面，仍可调节参数并查看下方{eigen ? '说明' : '计算表'}。</p>}
          {status === 'ready' && <div className="absolute top-3 right-3 flex items-center gap-2 text-fd-muted-foreground">
            拖动旋转 <button type="button" className={button} onClick={() => scene.current?.reset()}>恢复视角</button>
          </div>}
        </div>
        <div className="flex flex-wrap justify-center gap-x-5 gap-y-2 p-3">
          <span><span className="mr-1 inline-block size-2.5 rounded-full bg-[var(--mafs-orange)]" />当前 ({format(x)}, {format(y)})</span>
          <span><span className="mr-1 inline-block size-2 rotate-45 bg-[var(--mafs-blue)]" />参考点 ({model.minimum.join(', ')})</span>
          <strong>{model.axes[2]} = {format(model.value(x, y, shape))}</strong>
        </div>
        <div className="border-t border-fd-border p-3 leading-relaxed">
          {fit ? <p>Σrᵢ = {format(r[0] + r[1] + r[2])}，Σxᵢrᵢ = {format(r[2] - r[0])}。{a === 1.5 && b === 2 ? '两个内积都为零。此时 S 最小，但三个点并不共线，所以 S 仍大于零。' : '先调 b 让第一个内积为零，再调 a 让第二个内积为零。'}</p>
            : eigen ? <p>{eigenPresets[shape].label}：{eigenPresets[shape].desc}</p>
            : step === 0 ? <p>初值为 (0, 0)。点击“下一步”，观察第一轮的两个分量。</p>
            : <div>
              <p>第 {step} 轮先算 x₁ = (6 − 2 × {format(oldY)}) / 4 ≈ {format(x)}。</p>
              <p>{method === 'Jacobi' ? '再用旧值' : '立即用新值'} x₁ = {format(method === 'Jacobi' ? oldX : x)}，算出 x₂ ≈ {format(y)}。</p>
            </div>}
          {!eigen && (
            <PaperDisclosure
              className="mt-2"
              title={fit ? '逐点核对残差' : '逐轮核对迭代值'}
              defaultOpen={status === 'failed'}
              forceOpen={status === 'failed'}
            >
              <table className="w-full text-right">
                <thead><tr>{columns.map(c => <th key={c}>{c}</th>)}</tr></thead>
                <tbody>{rows.map((row, i) => <tr key={i}>{row.map((n, j) => <td className="py-1" key={j}>{format(n)}</td>)}</tr>)}</tbody>
              </table>
            </PaperDisclosure>
          )}
        </div>
      </div>
    </DemoCard>
  );
}
