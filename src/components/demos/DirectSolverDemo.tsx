'use client';

import { useState } from 'react';
import { Plot, Point, Line, Theme } from 'mafs';
import { PlotFrame } from './PlotFrame';
import { DemoCard, DemoStat } from './DemoCard';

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

  const radius = Math.max(1.7, Math.abs(deltaB / eps) * 1.15);

  return (
    <DemoCard
      title="病态线性方程组与条件数"
      description="两条直线在 ε 变小时几乎平行，右端微扰 Δb 会被条件数成倍放大"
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
          <DemoStat label="条件数 cond∞(A)" tone={condInf > 50 ? 'warn' : 'default'}>
            {condInf.toFixed(1)}
          </DemoStat>
          <DemoStat label="精确解 x*" tone="primary">(1.00, 1.00)</DemoStat>
          <DemoStat label="扰动后解 x̃">({xPert.toFixed(2)}, {yPert.toFixed(2)})</DemoStat>
        </>
      }
    >
      <PlotFrame equal x={[1-radius, 1+radius]} y={[1-radius, 1+radius]}>
        <Plot.OfX y={(x) => 2 - x} color={Theme.blue} weight={2} />
        <Plot.OfX y={(x) => (2 + eps - x) / (1 + eps)} color={Theme.green} style="dashed" weight={2} />
        <Plot.OfX y={(x) => (2 + eps + deltaB - x) / (1 + eps)} color={Theme.red} weight={2} />
        <Line.Segment point1={[xExact, yExact]} point2={[xPert, yPert]} color={Theme.orange} />
        <Point x={xExact} y={yExact} color={Theme.blue} />
        <Point x={xPert} y={yPert} color={Theme.red} />
      </PlotFrame>
    </DemoCard>
  );
}
