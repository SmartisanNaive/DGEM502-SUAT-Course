'use client';

import { useMemo, useState } from 'react';
import { Line, Plot, Point, Theme } from 'mafs';
import { PlotFrame } from './PlotFrame';
import { DemoCard, DemoStat, DemoToggle } from './DemoCard';

/**
 * Interactive 2x2 parameter demo for A = [[1, -a], [-a, 1]] (solution (0, 0))
 * showing how ρ(B) < 1 controls convergence and why |a| >= 1 diverges.
 */
export function SpectralRadiusDemo() {
  const [a, setA] = useState(0.75);
  const [method, setMethod] = useState<'jacobi' | 'gs' | 'sor'>('gs');
  const [omega, setOmega] = useState(1.2);

  // Solve [[1, -a], [-a, 1]] x = [0, 0] starting from (1.6, 0.9)
  const { path, rho } = useMemo(() => {
    const pts: [number, number][] = [[1.6, 0.9]];
    let x1 = 1.6;
    let x2 = 0.9;
    for (let k = 0; k < 10; k++) {
      if (method === 'jacobi') {
        const nx1 = a * x2;
        const nx2 = a * x1;
        x1 = nx1;
        x2 = nx2;
      } else if (method === 'gs') {
        x1 = a * x2;
        x2 = a * x1;
      } else {
        x1 = (1 - omega) * x1 + omega * (a * x2);
        x2 = (1 - omega) * x2 + omega * (a * x1);
      }
      pts.push([x1, x2]);
    }
    // B_J has eigenvalues ±a => ρ(B_J) = |a|; B_GS has eigenvalues 0, a^2 => ρ(B_GS) = a^2
    let r = Math.abs(a);
    if (method === 'gs') r = a * a;
    if (method === 'sor') {
      // Trace and det of B_ω = [[1-w, wa], [w(1-w)a, (w a)^2 + 1 - w]]
      const tr = 2 * (1 - omega) + omega * omega * a * a;
      const det = (1 - omega) * (1 - omega);
      const disc = tr * tr - 4 * det;
      if (disc >= 0) {
        const s = Math.sqrt(disc);
        r = Math.max(Math.abs((tr + s) / 2), Math.abs((tr - s) / 2));
      } else {
        r = Math.sqrt(det);
      }
    }
    return { path: pts, rho: r };
  }, [a, method, omega]);

  const spd = Math.abs(a) < 1;

  const radius = Math.max(1.9, ...path.map(([x, y]) => Math.max(Math.abs(x), Math.abs(y)) * 1.12));

  return (
    <DemoCard
      title="对称矩阵正定性与谱半径临界：|a| < 1 怎么控制收敛？"
      description="方程组 x₁ − a x₂ = 0, −a x₁ + x₂ = 0（真解在原点）。拖动耦合参数 a，观察 |a| ≥ 1（失去对角占优与正定性）时迭代轨迹如何立刻向外发散。"
      onReset={() => {
        setA(0.75);
        setMethod('gs');
        setOmega(1.2);
      }}
      controls={
        <>
          <DemoToggle
            value={method}
            onChange={setMethod}
            options={[
              { value: 'jacobi', label: 'Jacobi' },
              { value: 'gs', label: 'Gauss–Seidel' },
              { value: 'sor', label: 'SOR' },
            ]}
          />
          <label className="flex items-center gap-2">
            <span>耦合系数 a = {a.toFixed(2)}</span>
            <input
              type="range"
              min={-1.15}
              max={1.15}
              step={0.05}
              value={a}
              onChange={(e) => setA(Number(e.target.value))}
              className="w-28 accent-fd-primary"
            />
          </label>
          {method === 'sor' && (
            <label className="flex items-center gap-2">
              <span>ω = {omega.toFixed(2)}</span>
              <input
                type="range"
                min={0.2}
                max={2.1}
                step={0.05}
                value={omega}
                onChange={(e) => setOmega(Number(e.target.value))}
                className="w-24 accent-fd-primary"
              />
            </label>
          )}
        </>
      }
      stats={
        <>
          <DemoStat label="矩阵 A 状态" tone={spd ? 'primary' : 'warn'}>
            {spd ? '严格对角占优且正定（|a| < 1）' : '非正定 / 不占优（|a| ≥ 1）'}
          </DemoStat>
          <DemoStat label="迭代矩阵谱半径 ρ(B)" tone={rho < 1 ? 'primary' : 'warn'}>
            {rho.toFixed(3)}（{rho < 1 ? '< 1，收敛' : '≥ 1，不收敛'}）
          </DemoStat>
          <DemoStat label="10 步后距离原点">
            {Math.hypot(path[10][0], path[10][1]).toFixed(4)}
          </DemoStat>
        </>
      }
    >
      <PlotFrame equal x={[-radius, radius]} y={[-radius, radius]}>
        <Plot.OfX y={(x) => (Math.abs(a) > 0.05 ? x / a : NaN)} color={Theme.blue} opacity={0.45} weight={1.8} />
        <Plot.OfX y={(x) => a * x} color={Theme.green} opacity={0.45} weight={1.8} />
        {path.slice(0, -1).map((pt, i) => (
          <Line.Segment key={i} point1={pt} point2={path[i + 1]} color={Theme.orange} weight={2} />
        ))}
        {path.map((pt, i) => (
          <Point key={i} x={pt[0]} y={pt[1]} color={i === 0 ? Theme.red : Theme.orange} />
        ))}
        <Point x={0} y={0} color={Theme.green} />
      </PlotFrame>
    </DemoCard>
  );
}
