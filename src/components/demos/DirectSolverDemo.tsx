'use client';

import { useState } from 'react';
import { Mafs, Coordinates, Plot, Point, Line, Theme } from 'mafs';
import { DemoCard } from './DemoCard';

export function DirectSolverDemo() {
  const [eps, setEps] = useState(0.25);
  const [deltaB, setDeltaB] = useState(0.1);

  // System:
  // x + y = 2
  // x + (1 + eps) y = 2 + eps  => exact solution (1, 1)
  // Perturbed: b2 -> 2 + eps + deltaB => y = 1 + deltaB / eps, x = 1 - deltaB / eps
  const xExact = 1;
  const yExact = 1;
  const xPert = 1 - deltaB / eps;
  const yPert = 1 + deltaB / eps;

  // cond_inf(A): ||A||_inf = 2 + eps, A^{-1} = (1/eps) [[1+eps, -1], [-1, 1]], ||A^{-1}||_inf = (2+eps)/eps
  const condInf = ((2 + eps) * (2 + eps)) / eps;

  return (
    <DemoCard
      title="病态线性方程组与条件数几何演示"
      description="方程组 x + y = 2 与 x + (1+ε)y = 2+ε 的两条直线夹角随 ε 减小而趋于平行，右端微扰 Δb 被条件数急剧放大"
      onReset={() => {
        setEps(0.25);
        setDeltaB(0.1);
      }}
      controls={
        <>
          <label className="flex items-center gap-2">
            <span>ε = {eps.toFixed(2)}</span>
            <input
              type="range"
              min={0.05}
              max={1.0}
              step={0.05}
              value={eps}
              onChange={(e) => setEps(Number(e.target.value))}
              className="w-28 accent-fd-primary"
            />
          </label>
          <label className="flex items-center gap-2">
            <span>右端扰动 Δb₂ = {deltaB.toFixed(2)}</span>
            <input
              type="range"
              min={-0.3}
              max={0.3}
              step={0.02}
              value={deltaB}
              onChange={(e) => setDeltaB(Number(e.target.value))}
              className="w-28 accent-fd-primary"
            />
          </label>
        </>
      }
      stats={
        <>
          <div className="rounded-lg border border-fd-border bg-fd-background p-2.5">
            <div className="text-fd-muted-foreground">条件数 cond∞(A)</div>
            <div
              className={`mt-0.5 font-mono font-semibold ${
                condInf > 50 ? 'text-red-500' : 'text-amber-500'
              }`}
            >
              {condInf.toFixed(1)}
            </div>
          </div>
          <div className="rounded-lg border border-fd-border bg-fd-background p-2.5">
            <div className="text-fd-muted-foreground">精确解 x*</div>
            <div className="mt-0.5 font-mono font-semibold text-blue-500">
              (1.00, 1.00)
            </div>
          </div>
          <div className="rounded-lg border border-fd-border bg-fd-background p-2.5">
            <div className="text-fd-muted-foreground">扰动后解 x̃</div>
            <div className="mt-0.5 font-mono font-semibold text-red-500">
              ({xPert.toFixed(2)}, {yPert.toFixed(2)})
            </div>
          </div>
        </>
      }
    >
      <Mafs height={290} viewBox={{ x: [-2, 4], y: [-2, 4] }}>
        <Coordinates.Cartesian />
        <Plot.OfX y={(x) => 2 - x} color={Theme.blue} weight={2} />
        <Plot.OfX y={(x) => (2 + eps - x) / (1 + eps)} color={Theme.green} style="dashed" weight={2} />
        <Plot.OfX y={(x) => (2 + eps + deltaB - x) / (1 + eps)} color={Theme.red} weight={2} />
        <Line.Segment point1={[xExact, yExact]} point2={[xPert, yPert]} color={Theme.orange} />
        <Point x={xExact} y={yExact} color={Theme.blue} />
        <Point x={xPert} y={yPert} color={Theme.red} />
      </Mafs>
    </DemoCard>
  );
}
