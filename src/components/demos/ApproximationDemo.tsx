'use client';

import { Fragment, useState, useMemo } from 'react';
import { Mafs, Coordinates, Plot, Line, Theme, useMovablePoint } from 'mafs';
import { DemoCard, DemoStat, DemoToggle } from './DemoCard';

function solveLinearSystem(A: number[][], b: number[]): number[] | null {
  const n = b.length;
  const M = A.map((row, i) => [...row, b[i]]);
  for (let col = 0; col < n; col++) {
    let pivot = col;
    for (let r = col + 1; r < n; r++) {
      if (Math.abs(M[r][col]) > Math.abs(M[pivot][col])) pivot = r;
    }
    [M[col], M[pivot]] = [M[pivot], M[col]];
    const div = M[col][col];
    if (Math.abs(div) < 1e-10) return null;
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
    x[i] = s / M[i][i];
  }
  return x;
}

const superscripts = ['', 'x', 'x²', 'x³'] as const;

export function ApproximationDemo() {
  const [deg, setDeg] = useState<'1' | '2' | '3'>('1');

  const p1 = useMovablePoint([-2, -0.8]);
  const p2 = useMovablePoint([-1, 0.2]);
  const p3 = useMovablePoint([0, 0.6]);
  const p4 = useMovablePoint([1, 1.4]);
  const p5 = useMovablePoint([2, 2.5]);

  const points = [p1, p2, p3, p4, p5];

  const coeffs = useMemo(() => {
    const m = Number(deg) + 1;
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
    coeffs ? coeffs.reduce((acc, c, idx) => acc + c * Math.pow(x, idx), 0) : NaN;

  const sse = coeffs
    ? points.reduce((acc, pt) => {
        const r = pt.y - evalPoly(pt.x);
        return acc + r * r;
      }, 0)
    : null;

  return (
    <DemoCard
      title="离散最小二乘拟合"
      description="拖动数据点，看正规方程求出的拟合曲线和竖直残差怎么变"
      onReset={() => {
        p1.setPoint([-2, -0.8]);
        p2.setPoint([-1, 0.2]);
        p3.setPoint([0, 0.6]);
        p4.setPoint([1, 1.4]);
        p5.setPoint([2, 2.5]);
        setDeg('1');
      }}
      controls={
        <DemoToggle
          value={deg}
          onChange={setDeg}
          options={[
            { value: '1', label: '线性拟合' },
            { value: '2', label: '二次拟合' },
            { value: '3', label: '三次拟合' },
          ]}
        />
      }
      stats={
        <>
          <DemoStat
            label="正规方程拟合多项式 p(x)"
            tone={coeffs ? 'default' : 'warn'}
            className="sm:col-span-2"
          >
            {coeffs ? (
              <span className="block truncate">
                {coeffs
                  .map((c, i) => `${c >= 0 && i > 0 ? '+' : ''}${c.toFixed(3)}${superscripts[i]}`)
                  .join(' ')}
              </span>
            ) : (
              '不同横坐标不足，正规方程奇异（请错开数据点）'
            )}
          </DemoStat>
          <DemoStat label="残差平方和 Σ(yᵢ - p(xᵢ))²" tone="primary">
            {sse === null ? '—' : sse.toFixed(4)}
          </DemoStat>
        </>
      }
    >
      <Mafs height={300} viewBox={{ x: [-3.2, 3.2], y: [-2, 3.5] }}>
        <Coordinates.Cartesian />
        {coeffs && <Plot.OfX y={evalPoly} color={Theme.blue} weight={2.5} />}
        {coeffs &&
          points.map((pt, idx) => (
            <Line.Segment
              key={`res-${idx}`}
              point1={[pt.x, pt.y]}
              point2={[pt.x, evalPoly(pt.x)]}
              color={Theme.red}
              style="dashed"
            />
          ))}
        {points.map((pt, index) => <Fragment key={index}>{pt.element}</Fragment>)}
      </Mafs>
    </DemoCard>
  );
}
