'use client';

import { Line, Plot, Polygon, Theme, Vector, useMovablePoint } from 'mafs';
import { PlotFrame } from './PlotFrame';
import { DemoCard, DemoStat } from './DemoCard';

/**
 * Plots the 2D unit balls ||x||_1 = 1 (diamond), ||x||_2 = 1 (circle), and ||x||_inf = 1 (square),
 * with a draggable vector x = (x_1, x_2) comparing all three norms live.
 */
export function NormUnitBallPlot() {
  const vec = useMovablePoint([0.8, 0.6], {
    constrain: ([x, y]) => [Math.max(-1.45, Math.min(1.45, x)), Math.max(-1.45, Math.min(1.45, y))],
  });

  const [x1, x2] = vec.point;
  const n1 = Math.abs(x1) + Math.abs(x2);
  const n2 = Math.hypot(x1, x2);
  const nInf = Math.max(Math.abs(x1), Math.abs(x2));

  return (
    <DemoCard
      title="三种向量范数的几何形状：菱形、圆、正方形"
      description="在平面上画出所有满足 ‖x‖ = 1 的点集（单位球），拖动橙色向量末端 x = (x₁, x₂) 看三种尺子怎样同时度量它。"
      onReset={() => vec.setPoint([0.8, 0.6])}
      stats={
        <>
          <DemoStat label="1-范数 ‖x‖₁ = |x₁| + |x₂|">{n1.toFixed(3)}</DemoStat>
          <DemoStat label="2-范数 ‖x‖₂ = √(x₁² + x₂²)" tone="primary">{n2.toFixed(3)}</DemoStat>
          <DemoStat label="∞-范数 ‖x‖∞ = max(|x₁|, |x₂|)">{nInf.toFixed(3)}</DemoStat>
        </>
      }
    >
      <div className="flex flex-wrap gap-x-4 gap-y-1 bg-fd-card px-3 pt-2.5 text-xs">
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block size-2.5 border-2 border-[var(--mafs-orange)] rotate-45" />
          ‖x‖₁ = 1（菱形）
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block size-2.5 rounded-full border-2 border-[var(--mafs-blue)]" />
          ‖x‖₂ = 1（圆）
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block size-2.5 border-2 border-[var(--mafs-green)]" />
          ‖x‖∞ = 1（正方形）
        </span>
      </div>
      <PlotFrame equal x={[-1.62, 1.62]} y={[-1.62, 1.62]} dx={0.5} dy={0.5}>
        <Polygon
          points={[[-1, -1], [1, -1], [1, 1], [-1, 1]]}
          color={Theme.green}
          fillOpacity={0.07}
          weight={2}
        />
        <Plot.Parametric
          t={[0, 2 * Math.PI]}
          xy={(t) => [Math.cos(t), Math.sin(t)]}
          color={Theme.blue}
          weight={2.2}
        />
        <Polygon
          points={[[1, 0], [0, 1], [-1, 0], [0, -1]]}
          color={Theme.orange}
          fillOpacity={0.09}
          weight={2}
        />
        <Line.Segment point1={[0, 0]} point2={[x1, 0]} color={Theme.indigo} style="dashed" opacity={0.45} />
        <Line.Segment point1={[x1, 0]} point2={[x1, x2]} color={Theme.indigo} style="dashed" opacity={0.45} />
        <Vector tail={[0, 0]} tip={[x1, x2]} color={Theme.orange} />
        {vec.element}
      </PlotFrame>
    </DemoCard>
  );
}
