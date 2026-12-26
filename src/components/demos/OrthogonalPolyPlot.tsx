'use client';

import { useState } from 'react';
import { Point, Theme } from 'mafs';
import { CurveComparison, type Curve } from './PlotFrame';
import { DemoCard, DemoStat, DemoToggle } from './DemoCard';

function evalLegendre(n: number, t: number): number {
  if (n === 0) return 1;
  if (n === 1) return t;
  let p0 = 1;
  let p1 = t;
  for (let k = 1; k < n; k++) {
    const next = ((2 * k + 1) * t * p1 - k * p0) / (k + 1);
    p0 = p1;
    p1 = next;
  }
  return p1;
}

function evalChebyshev(n: number, t: number): number {
  if (n === 0) return 1;
  if (n === 1) return t;
  let t0 = 1;
  let t1 = t;
  for (let k = 1; k < n; k++) {
    const next = 2 * t * t1 - t0;
    t0 = t1;
    t1 = next;
  }
  return t1;
}

const inner = Math.sqrt((15 - 2 * Math.sqrt(30)) / 35);
const outer = Math.sqrt((15 + 2 * Math.sqrt(30)) / 35);
const LEGENDRE_ZEROS = [[], [0], [-1 / Math.sqrt(3), 1 / Math.sqrt(3)],
  [-Math.sqrt(3 / 5), 0, Math.sqrt(3 / 5)], [-outer, -inner, inner, outer]];

const LEGENDRE_FORMULAS = [
  'P₀(t) = 1',
  'P₁(t) = t',
  'P₂(t) = (3t² − 1) / 2',
  'P₃(t) = (5t³ − 3t) / 2',
  'P₄(t) = (35t⁴ − 30t² + 3) / 8',
] as const;

const CHEBYSHEV_FORMULAS = [
  'T₀(t) = 1',
  'T₁(t) = t',
  'T₂(t) = 2t² − 1',
  'T₃(t) = 4t³ − 3t',
  'T₄(t) = 8t⁴ − 8t² + 1',
] as const;

/**
 * Plots Legendre P_0..P_4 vs Chebyshev T_0..T_4 on [-1, 1] so students can compare
 * equioscillation and zero clustering.
 */
export function OrthogonalPolyPlot() {
  const [family, setFamily] = useState<'chebyshev' | 'legendre'>('chebyshev');
  const [selected, setSelected] = useState(3);

  const [view, setView] = useState<'single' | 'pair' | 'family'>('single');
  const zeros = family === 'chebyshev'
    ? Array.from({ length: selected }, (_, k) => Math.cos(((2 * k + 1) * Math.PI) / (2 * selected)))
    : LEGENDRE_ZEROS[selected];
  const curves = [
    { label: CHEBYSHEV_FORMULAS[selected].split(' =')[0], fn: (t: number) => evalChebyshev(selected, t), color: Theme.blue },
    { label: LEGENDRE_FORMULAS[selected].split(' =')[0], fn: (t: number) => evalLegendre(selected, t), color: Theme.orange },
  ];
  const active = family === 'chebyshev' ? 0 : 1;

  const displayed: Curve[] = [curves[active]];
  if (view === 'pair') displayed.push({ ...curves[1 - active], dashed: true });
  if (view === 'family') {
    const evaluate = family === 'chebyshev' ? evalChebyshev : evalLegendre;
    const formulas = family === 'chebyshev' ? CHEBYSHEV_FORMULAS : LEGENDRE_FORMULAS;
    formulas.forEach((formula, n) => {
      if (n !== selected) displayed.push({ label: formula.split(' =')[0], fn: t => evaluate(n, t), color: 'var(--mafs-fg)', reference: true });
    });
  }

  return (
    <DemoCard
      title="正交多项式家族：Legendre Pₙ(t) 与 Chebyshev Tₙ(t)"
      description="圆点标出当前多项式的零点。同阶对比时，虚线表示另一族的曲线。同族对比时，浅色线表示其余阶数。"
      onReset={() => {
        setFamily('chebyshev');
        setSelected(3);
        setView('single');
      }}
      controls={
        <>
          <DemoToggle
            value={family}
            onChange={setFamily}
            options={[
              { value: 'chebyshev', label: 'Chebyshev Tₙ(t)' },
              { value: 'legendre', label: 'Legendre Pₙ(t)' },
            ]}
          />
          <label className="flex items-center gap-2">
            <span>阶数 n = {selected}</span>
            <input
              type="range"
              min={0}
              max={4}
              step={1}
              value={selected}
              onChange={(e) => setSelected(Number(e.target.value))}
              className="w-28 accent-fd-primary"
            />
          </label>
          <DemoToggle value={view} onChange={setView} options={[
            { value: 'single', label: '仅当前阶' },
            { value: 'pair', label: '同阶两族' },
            { value: 'family', label: '同族各阶' },
          ]} />
        </>
      }
      stats={
        <>
          <DemoStat label="当前高亮多项式" tone="primary">
            {family === 'chebyshev' ? CHEBYSHEV_FORMULAS[selected] : LEGENDRE_FORMULAS[selected]}
          </DemoStat>
          <DemoStat label="正交权函数 w(t)">
            {family === 'chebyshev' ? '1 / √(1 − t²)' : '1（常权）'}
          </DemoStat>
          <DemoStat label="[-1, 1] 振幅特征">
            {selected === 0 ? '常数 1，无零点' : family === 'chebyshev' ? '极值交替达到 ±1' : '区间内部绝对值小于 1'}
          </DemoStat>
        </>
      }
    >
      <CurveComparison x={[-1.12, 1.12]} y={[-1.22, 1.22]} dx={0.5} dy={0.5} domain={[-1, 1]}
        curves={displayed}>
        {zeros.map((z, idx) => <Point key={idx} x={z} y={0} color={curves[active].color} />)}
      </CurveComparison>
    </DemoCard>
  );
}
