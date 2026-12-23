'use client';

import { useState, useMemo } from 'react';
import { Mafs, Coordinates, Plot, Point, Line, Theme, useMovablePoint } from 'mafs';
import { DemoCard } from './DemoCard';

export function IterativeSolverDemo() {
  const [method, setMethod] = useState<'jacobi' | 'gs' | 'sor'>('gs');
  const [omega, setOmega] = useState(1.2);
  const [steps, setSteps] = useState(10);

  const start = useMovablePoint([-1.5, 2.0]);

  // SPD System:
  // 4x1 + 2x2 = 6
  // 2x1 + 3x2 = 5
  // Exact solution: x1 = 1, x2 = 1
  const path = useMemo(() => {
    const pts: [number, number][] = [[start.x, start.y]];
    let x1 = start.x;
    let x2 = start.y;
    for (let k = 0; k < steps; k++) {
      if (method === 'jacobi') {
        const nx1 = (6 - 2 * x2) / 4;
        const nx2 = (5 - 2 * x1) / 3;
        x1 = nx1;
        x2 = nx2;
      } else if (method === 'gs') {
        x1 = (6 - 2 * x2) / 4;
        x2 = (5 - 2 * x1) / 3;
      } else {
        x1 = (1 - omega) * x1 + omega * ((6 - 2 * x2) / 4);
        x2 = (1 - omega) * x2 + omega * ((5 - 2 * x1) / 3);
      }
      pts.push([x1, x2]);
    }
    return pts;
  }, [method, omega, steps, start.x, start.y]);

  const last = path[path.length - 1];
  const err = Math.hypot(last[0] - 1, last[1] - 1);

  return (
    <DemoCard
      title="Jacobi / Gauss-Seidel / SOR 迭代轨迹演示"
      description="求解 4x₁ + 2x₂ = 6, 2x₁ + 3x₂ = 5（真解 (1,1)）。拖动初值点 x⁽⁰⁾ 观察不同迭代法的收敛路径"
      onReset={() => {
        start.setPoint([-1.5, 2.0]);
        setMethod('gs');
        setOmega(1.2);
        setSteps(10);
      }}
      controls={
        <>
          <div className="flex items-center gap-1 rounded-md border border-fd-border bg-fd-background p-0.5">
            {([
              ['jacobi', 'Jacobi'],
              ['gs', 'Gauss-Seidel'],
              ['sor', 'SOR'],
            ] as const).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setMethod(key)}
                className={`rounded px-2.5 py-1 font-medium transition-colors ${
                  method === key
                    ? 'bg-fd-primary text-fd-primary-foreground'
                    : 'text-fd-muted-foreground hover:text-fd-foreground'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {method === 'sor' && (
            <label className="flex items-center gap-2">
              <span>ω = {omega.toFixed(2)}</span>
              <input
                type="range"
                min={0.2}
                max={1.95}
                step={0.05}
                value={omega}
                onChange={(e) => setOmega(Number(e.target.value))}
                className="w-24 accent-fd-primary"
              />
            </label>
          )}

          <label className="flex items-center gap-2">
            <span>迭代步数 k = {steps}</span>
            <input
              type="range"
              min={1}
              max={20}
              step={1}
              value={steps}
              onChange={(e) => setSteps(Number(e.target.value))}
              className="w-24 accent-fd-primary"
            />
          </label>
        </>
      }
      stats={
        <>
          <div className="rounded-lg border border-fd-border bg-fd-background p-2.5">
            <div className="text-fd-muted-foreground">当前方法</div>
            <div className="mt-0.5 font-semibold">
              {method === 'jacobi' ? 'Jacobi (同步更新)' : method === 'gs' ? 'Gauss-Seidel (即时更新)' : `SOR (ω = ${omega.toFixed(2)})`}
            </div>
          </div>
          <div className="rounded-lg border border-fd-border bg-fd-background p-2.5">
            <div className="text-fd-muted-foreground">第 {steps} 步迭代解 x^({steps})</div>
            <div className="mt-0.5 font-mono font-semibold text-blue-500">
              ({last[0].toFixed(4)}, {last[1].toFixed(4)})
            </div>
          </div>
          <div className="rounded-lg border border-fd-border bg-fd-background p-2.5">
            <div className="text-fd-muted-foreground">欧氏误差 ‖x^(k) - x*‖₂</div>
            <div className="mt-0.5 font-mono font-semibold text-emerald-500">
              {err.toExponential(3)}
            </div>
          </div>
        </>
      }
    >
      <Mafs height={290} viewBox={{ x: [-2.5, 3.5], y: [-1, 3] }}>
        <Coordinates.Cartesian />
        <Plot.OfX y={(x) => (6 - 4 * x) / 2} color={Theme.blue} weight={2} />
        <Plot.OfX y={(x) => (5 - 2 * x) / 3} color={Theme.green} weight={2} />
        {path.slice(0, -1).map((pt, i) => (
          <Line.Segment
            key={i}
            point1={pt}
            point2={path[i + 1]}
            color={Theme.orange}
            weight={2}
          />
        ))}
        {path.map((pt, i) => (
          <Point key={`p-${i}`} x={pt[0]} y={pt[1]} color={Theme.orange} />
        ))}
        <Point x={1} y={1} color={Theme.red} />
        {start.element}
      </Mafs>
    </DemoCard>
  );
}
