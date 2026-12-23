'use client';

import { useState, useMemo } from 'react';
import { Mafs, Coordinates, Plot, Line, Theme, useMovablePoint } from 'mafs';
import { DemoCard } from './DemoCard';

function solveLinearSystem(A: number[][], b: number[]): number[] {
  const n = b.length;
  const M = A.map((row, i) => [...row, b[i]]);
  for (let col = 0; col < n; col++) {
    let pivot = col;
    for (let r = col + 1; r < n; r++) {
      if (Math.abs(M[r][col]) > Math.abs(M[pivot][col])) pivot = r;
    }
    [M[col], M[pivot]] = [M[pivot], M[col]];
    const div = M[col][col] || 1e-12;
    for (let r = col + 1; r < n; r++) {
      const factor = M[r][col] / div;
      for (let c = col; c <= n; c++) {
        M[r][c] -= factor * M[col][c];
      }
    }
  }
  const x = new Array(n).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    let s = M[i][n];
    for (let j = i + 1; j < n; j++) s -= M[i][j] * x[j];
    x[i] = s / (M[i][i] || 1e-12);
  }
  return x;
}

export function ApproximationDemo() {
  const [deg, setDeg] = useState<1 | 2 | 3>(1);

  const p1 = useMovablePoint([-2, -0.8]);
  const p2 = useMovablePoint([-1, 0.2]);
  const p3 = useMovablePoint([0, 0.6]);
  const p4 = useMovablePoint([1, 1.4]);
  const p5 = useMovablePoint([2, 2.5]);

  const points = [p1, p2, p3, p4, p5];

  const coeffs = useMemo(() => {
    const m = deg + 1;
    const A = Array.from({ length: m }, () => new Array(m).fill(0));
    const b = new Array(m).fill(0);
    for (const pt of points) {
      for (let i = 0; i < m; i++) {
        b[i] += pt.y * Math.pow(pt.x, i);
        for (let j = 0; j < m; j++) {
          A[i][j] += Math.pow(pt.x, i + j);
        }
      }
    }
    return solveLinearSystem(A, b);
  }, [deg, p1.x, p1.y, p2.x, p2.y, p3.x, p3.y, p4.x, p4.y, p5.x, p5.y]);

  const evalPoly = (x: number) =>
    coeffs.reduce((acc, c, idx) => acc + c * Math.pow(x, idx), 0);

  const sse = points.reduce((acc, pt) => {
    const r = pt.y - evalPoly(pt.x);
    return acc + r * r;
  }, 0);

  return (
    <DemoCard
      title="离散最小二乘拟合交互演示"
      description="拖动任意数据点，实时通过正规方程求解最佳线性 / 二次 / 三次拟合曲线，观察竖直残差变化"
      onReset={() => {
        p1.setPoint([-2, -0.8]);
        p2.setPoint([-1, 0.2]);
        p3.setPoint([0, 0.6]);
        p4.setPoint([1, 1.4]);
        p5.setPoint([2, 2.5]);
        setDeg(1);
      }}
      controls={
        <div className="flex items-center gap-1 rounded-md border border-fd-border bg-fd-background p-0.5">
          {([1, 2, 3] as const).map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDeg(d)}
              className={`rounded px-2.5 py-1 font-medium transition-colors ${
                deg === d
                  ? 'bg-fd-primary text-fd-primary-foreground'
                  : 'text-fd-muted-foreground hover:text-fd-foreground'
              }`}
            >
              {d === 1 ? '线性拟合' : d === 2 ? '二次拟合' : '三次拟合'}
            </button>
          ))}
        </div>
      }
      stats={
        <>
          <div className="rounded-lg border border-fd-border bg-fd-background p-2.5 sm:col-span-2">
            <div className="text-fd-muted-foreground">正规方程拟合多项式 p(x)</div>
            <div className="mt-0.5 font-mono font-semibold truncate">
              {coeffs
                .map((c, i) => `${c >= 0 && i > 0 ? '+' : ''}${c.toFixed(3)}${i === 0 ? '' : i === 1 ? 'x' : `x^${i}`}`)
                .join(' ')}
            </div>
          </div>
          <div className="rounded-lg border border-fd-border bg-fd-background p-2.5">
            <div className="text-fd-muted-foreground">残差平方和 Σ(yᵢ - p(xᵢ))²</div>
            <div className="mt-0.5 font-mono font-semibold text-emerald-500">
              {sse.toFixed(4)}
            </div>
          </div>
        </>
      }
    >
      <Mafs height={300} viewBox={{ x: [-3.2, 3.2], y: [-2, 3.5] }}>
        <Coordinates.Cartesian />
        <Plot.OfX y={evalPoly} color={Theme.blue} weight={2.5} />
        {points.map((pt, idx) => (
          <Line.Segment
            key={`res-${idx}`}
            point1={[pt.x, pt.y]}
            point2={[pt.x, evalPoly(pt.x)]}
            color={Theme.red}
            style="dashed"
          />
        ))}
        {points.map((pt) => pt.element)}
      </Mafs>
    </DemoCard>
  );
}
