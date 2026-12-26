'use client';

import { useState } from 'react';
import { Coordinates, Line, Mafs, Plot, Point, Theme } from 'mafs';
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

const POLY_COLORS = [Theme.indigo, Theme.blue, Theme.green, Theme.orange, Theme.red] as const;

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

  const evalFn = family === 'chebyshev' ? evalChebyshev : evalLegendre;
  const zeros =
    family === 'chebyshev' && selected >= 1
      ? Array.from({ length: selected }, (_, k) => Math.cos(((2 * k + 1) * Math.PI) / (2 * selected)))
      : [];

  return (
    <DemoCard
      title="正交多项式家族：Legendre Pₙ(t) 与 Chebyshev Tₙ(t)"
      description="在 [−1, 1] 上对比两族正交多项式。注意 Chebyshev 多项式始终在 ±1 之间等幅震荡，零点分布两端密、中间疏。"
      onReset={() => {
        setFamily('chebyshev');
        setSelected(3);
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
            <span>高亮阶数 n = {selected}</span>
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
            {family === 'chebyshev' ? '极值全部恰好到达 ±1' : '内部极值小于 1，端点为 ±1'}
          </DemoStat>
        </>
      }
    >
      <Mafs height={270} viewBox={{ x: [-1.2, 1.2], y: [-1.25, 1.25] }}>
        <Coordinates.Cartesian />
        <Line.Segment point1={[-1, 1]} point2={[1, 1]} color={Theme.indigo} style="dashed" opacity={0.35} />
        <Line.Segment point1={[-1, -1]} point2={[1, -1]} color={Theme.indigo} style="dashed" opacity={0.35} />
        {[0, 1, 2, 3, 4].map((n) => (
          <Plot.OfX
            key={n}
            y={(t) => (t >= -1.03 && t <= 1.03 ? evalFn(n, t) : NaN)}
            color={POLY_COLORS[n]}
            weight={n === selected ? 3 : 1.3}
            opacity={n === selected ? 1 : 0.25}
          />
        ))}
        {zeros.map((z, idx) => (
          <Point key={idx} x={z} y={0} color={POLY_COLORS[selected]} />
        ))}
      </Mafs>
    </DemoCard>
  );
}
