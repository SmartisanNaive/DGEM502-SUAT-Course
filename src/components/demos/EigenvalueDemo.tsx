'use client';

import { useState, useMemo } from 'react';
import { Mafs, Coordinates, Plot, Vector, Point, Theme } from 'mafs';
import { DemoCard } from './DemoCard';

export function EigenvalueDemo() {
  const [a11, setA11] = useState(2.0);
  const [a12, setA12] = useState(0.8);
  const [a22, setA22] = useState(1.2);
  const [powerSteps, setPowerSteps] = useState(4);

  // Symmetric 2x2 matrix A = [[a11, a12], [a12, a22]]
  const { l1, l2, v1, v2, powerVecs } = useMemo(() => {
    const tr = a11 + a22;
    const det = a11 * a22 - a12 * a12;
    const disc = Math.sqrt(Math.max(0, tr * tr - 4 * det));
    const eig1 = (tr + disc) / 2;
    const eig2 = (tr - disc) / 2;

    const getEigVec = (lam: number): [number, number] => {
      if (Math.abs(a12) > 1e-6) {
        const vx = a12;
        const vy = lam - a11;
        const norm = Math.hypot(vx, vy) || 1;
        return [vx / norm, vy / norm];
      }
      return Math.abs(lam - a11) < 1e-6 ? [1, 0] : [0, 1];
    };

    const vec1 = getEigVec(eig1);
    const vec2 = getEigVec(eig2);

    // Power method starting from [1, 0.2] normalized
    let vx = 1 / Math.hypot(1, 0.2);
    let vy = 0.2 / Math.hypot(1, 0.2);
    const pVecs: [number, number][] = [[vx, vy]];
    for (let k = 0; k < powerSteps; k++) {
      const nx = a11 * vx + a12 * vy;
      const ny = a12 * vx + a22 * vy;
      const norm = Math.hypot(nx, ny) || 1;
      vx = nx / norm;
      vy = ny / norm;
      pVecs.push([vx, vy]);
    }

    return { l1: eig1, l2: eig2, v1: vec1, v2: vec2, powerVecs: pVecs };
  }, [a11, a12, a22, powerSteps]);

  const lastV = powerVecs[powerVecs.length - 1];
  const rayleigh =
    lastV[0] * (a11 * lastV[0] + a12 * lastV[1]) +
    lastV[1] * (a12 * lastV[0] + a22 * lastV[1]);

  return (
    <DemoCard
      title="特征值几何意义与幂法收敛演示"
      description="对称矩阵 A 将单位圆映射为椭圆，其主轴即特征向量方向；橙色向量展示幂法逐步对齐主特征方向"
      onReset={() => {
        setA11(2.0);
        setA12(0.8);
        setA22(1.2);
        setPowerSteps(4);
      }}
      controls={
        <>
          <label className="flex items-center gap-2">
            <span>a₁₁ = {a11.toFixed(1)}</span>
            <input
              type="range"
              min={0.5}
              max={2.5}
              step={0.1}
              value={a11}
              onChange={(e) => setA11(Number(e.target.value))}
              className="w-20 accent-fd-primary"
            />
          </label>
          <label className="flex items-center gap-2">
            <span>a₁₂ = {a12.toFixed(1)}</span>
            <input
              type="range"
              min={-1.2}
              max={1.2}
              step={0.1}
              value={a12}
              onChange={(e) => setA12(Number(e.target.value))}
              className="w-20 accent-fd-primary"
            />
          </label>
          <label className="flex items-center gap-2">
            <span>a₂₂ = {a22.toFixed(1)}</span>
            <input
              type="range"
              min={0.5}
              max={2.5}
              step={0.1}
              value={a22}
              onChange={(e) => setA22(Number(e.target.value))}
              className="w-20 accent-fd-primary"
            />
          </label>
          <label className="flex items-center gap-2">
            <span>幂法步数 k = {powerSteps}</span>
            <input
              type="range"
              min={0}
              max={10}
              step={1}
              value={powerSteps}
              onChange={(e) => setPowerSteps(Number(e.target.value))}
              className="w-20 accent-fd-primary"
            />
          </label>
        </>
      }
      stats={
        <>
          <div className="rounded-lg border border-fd-border bg-fd-background p-2.5">
            <div className="text-fd-muted-foreground">精确特征值 λ₁, λ₂</div>
            <div className="mt-0.5 font-mono font-semibold text-blue-500">
              {l1.toFixed(3)}, {l2.toFixed(3)}
            </div>
          </div>
          <div className="rounded-lg border border-fd-border bg-fd-background p-2.5">
            <div className="text-fd-muted-foreground">谱半径 ρ(A) = max|λ|</div>
            <div className="mt-0.5 font-mono font-semibold">
              {Math.max(Math.abs(l1), Math.abs(l2)).toFixed(3)}
            </div>
          </div>
          <div className="rounded-lg border border-fd-border bg-fd-background p-2.5">
            <div className="text-fd-muted-foreground">幂法 Rayleigh 商估计</div>
            <div className="mt-0.5 font-mono font-semibold text-orange-500">
              {rayleigh.toFixed(4)}
            </div>
          </div>
        </>
      }
    >
      <Mafs height={290} viewBox={{ x: [-3, 3], y: [-3, 3] }}>
        <Coordinates.Cartesian />
        <Plot.Parametric
          t={[0, 2 * Math.PI]}
          xy={(t) => [Math.cos(t), Math.sin(t)]}
          color={Theme.indigo}
          style="dashed"
          opacity={0.45}
        />
        <Plot.Parametric
          t={[0, 2 * Math.PI]}
          xy={(t) => {
            const x = Math.cos(t);
            const y = Math.sin(t);
            return [a11 * x + a12 * y, a12 * x + a22 * y];
          }}
          color={Theme.blue}
          weight={2.5}
        />
        <Vector tail={[0, 0]} tip={[v1[0] * l1, v1[1] * l1]} color={Theme.green} />
        <Vector tail={[0, 0]} tip={[v2[0] * l2, v2[1] * l2]} color={Theme.indigo} />
        <Vector tail={[0, 0]} tip={[lastV[0] * 1.5, lastV[1] * 1.5]} color={Theme.orange} />
        <Point x={lastV[0]} y={lastV[1]} color={Theme.orange} />
      </Mafs>
    </DemoCard>
  );
}
