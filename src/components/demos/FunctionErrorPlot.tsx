'use client';

import { useState } from 'react';
import { Line, Plot, Point, Polygon, Theme, useMovablePoint } from 'mafs';
import { PlotFrame } from './PlotFrame';
import { DemoCard, DemoStat, DemoToggle } from './DemoCard';

const FUNCTIONS = {
  cubic: {
    label: '陡峭 x³',
    f: (x: number) => 0.35 * x * x * x + 0.4,
    df: (x: number) => 1.05 * x * x,
    range: [0.4, 1.95] as const,
  },
  sqrt: {
    label: '平缓 √x',
    f: (x: number) => Math.sqrt(Math.max(0.05, x)),
    df: (x: number) => 0.5 / Math.sqrt(Math.max(0.05, x)),
    range: [0.3, 2.2] as const,
  },
} as const;

/**
 * Visualizes one-variable error propagation e_y ≈ f'(x) e_x:
 * an input interval [x - ε_x, x + ε_x] projects via the tangent line into [y - ε_y, y + ε_y].
 */
export function FunctionErrorPlot() {
  const [fnKey, setFnKey] = useState<'cubic' | 'sqrt'>('cubic');
  const [epsX, setEpsX] = useState(0.2);

  const spec = FUNCTIONS[fnKey];
  const pt = useMovablePoint([1.3, 0], {
    constrain: ([x]) => [Math.max(spec.range[0], Math.min(spec.range[1], x)), 0],
  });

  const x0 = pt.x;
  const y0 = spec.f(x0);
  const slope = spec.df(x0);
  const epsY = Math.abs(slope) * epsX;
  const cond = Math.abs((x0 * slope) / y0);

  return (
    <DemoCard
      title="函数误差传播：斜率 |f′(x)| 就是误差放大器"
      description="拖动橙点 x₀ 或调整输入误差 εₓ。横轴上的蓝色线段是输入误差 [x₀ ± εₓ]，沿切线映射到纵轴，得到绿色输出误差 [y₀ ± εᵧ]：斜率越陡，输出误差带越宽。"
      onReset={() => {
        setFnKey('cubic');
        setEpsX(0.2);
        pt.setPoint([1.3, 0]);
      }}
      controls={
        <>
          <DemoToggle
            value={fnKey}
            onChange={(next) => {
              setFnKey(next);
              pt.setPoint([1.3, 0]);
            }}
            options={[
              { value: 'cubic', label: '陡峭函数 0.35x³+0.4' },
              { value: 'sqrt', label: '平缓函数 √x' },
            ]}
          />
          <label className="flex items-center gap-2">
            <span>输入误差限 εₓ = {epsX.toFixed(2)}</span>
            <input
              type="range"
              min={0.08}
              max={0.35}
              step={0.02}
              value={epsX}
              onChange={(e) => setEpsX(Number(e.target.value))}
              className="w-24 accent-fd-primary"
            />
          </label>
        </>
      }
      stats={
        <>
          <DemoStat label="当前斜率 |f′(x₀)|">{Math.abs(slope).toFixed(3)}</DemoStat>
          <DemoStat label="一阶输出误差限 εᵧ ≈ |f′|εₓ" tone={Math.abs(slope) > 1.3 ? 'warn' : 'primary'}>
            {epsY.toFixed(3)}（放大 {(epsY / epsX).toFixed(2)}×）
          </DemoStat>
          <DemoStat label="相对条件数 |x f′(x) / f(x)|">{cond.toFixed(2)}</DemoStat>
        </>
      }
    >
      <PlotFrame x={[-0.22, 2.7]} y={[-0.4, Math.max(fnKey === 'sqrt' ? 1.95 : 3.4, y0 + epsY + 0.4)]} dx={0.5}>
        <Polygon
          points={[[x0 - epsX, 0], [x0 + epsX, 0], [x0 + epsX, y0 + epsY], [x0 - epsX, y0 + epsY]]}
          color={Theme.blue}
          fillOpacity={0.08}
          strokeOpacity={0}
        />
        <Polygon
          points={[[0, y0 - epsY], [x0 + epsX, y0 - epsY], [x0 + epsX, y0 + epsY], [0, y0 + epsY]]}
          color={Theme.green}
          fillOpacity={0.1}
          strokeOpacity={0}
        />
        <Plot.OfX y={(x) => (x >= 0.05 ? spec.f(x) : NaN)} color={Theme.blue} weight={2.5} />
        <Plot.OfX
          y={(x) => (Math.abs(x - x0) <= 0.65 ? y0 + slope * (x - x0) : NaN)}
          color={Theme.orange}
          style="dashed"
          weight={1.8}
        />
        <Line.Segment point1={[x0 - epsX, 0]} point2={[x0 + epsX, 0]} color={Theme.blue} weight={5} />
        <Line.Segment point1={[0, y0 - epsY]} point2={[0, y0 + epsY]} color={Theme.green} weight={5} />
        <Line.Segment point1={[x0, 0]} point2={[x0, y0]} color={Theme.orange} style="dashed" opacity={0.5} />
        <Line.Segment point1={[0, y0]} point2={[x0, y0]} color={Theme.orange} style="dashed" opacity={0.5} />
        <Point x={x0} y={y0} color={Theme.orange} />
        {pt.element}
      </PlotFrame>
    </DemoCard>
  );
}
