'use client';

import { useState } from 'react';
import { Line, Plot, Point, Theme, useMovablePoint } from 'mafs';
import { PlotFrame } from './PlotFrame';
import { DemoCard, DemoStat, DemoToggle } from './DemoCard';

/**
 * Visualizes:
 * 1) Why Newton's method slows down near an m-fold multiple root (tangent flattens out)
 *    and how multiplying the step by m restores rapid landing near the root.
 * 2) Cobweb diagram for fixed-point iteration x_{k+1} = φ(x_k) showing |φ'(x*)| < 1 vs >= 1.
 */
export function MultipleRootPlot() {
  const [mode, setMode] = useState<'multiplicity' | 'cobweb'>('multiplicity');
  const [multiplicity, setMultiplicity] = useState<'1' | '2' | '3'>('2');
  const [slope, setSlope] = useState(-0.65);

  const x0Point = useMovablePoint([1.75, 0], {
    constrain: ([x]) => [Math.max(1.15, Math.min(2.05, x)), 0],
  });

  const m = Number(multiplicity);
  const x0 = x0Point.x;
  // f(x) = (x - 1)^m * (0.6 + 0.4x) has root x* = 1 of multiplicity m and g(1) = 1 != 0
  const f = (x: number) => Math.pow(x - 1, m) * (0.6 + 0.4 * x);
  const df = (x: number) => {
    const d = x - 1;
    return m * Math.pow(d, m - 1) * (0.6 + 0.4 * x) + 0.4 * Math.pow(d, m);
  };

  const fx0 = f(x0);
  const dfx0 = df(x0);
  const x1Std = x0 - fx0 / dfx0;
  const x1Mod = x0 - (m * fx0) / dfx0;

  // Cobweb iteration for phi(x) = 1 + slope * (x - 1) from x = 1.75
  const phi = (x: number) => 1 + slope * (x - 1);
  const cobwebSegs: { p1: [number, number]; p2: [number, number] }[] = [];
  let cx = 1.75;
  for (let k = 0; k < 6; k++) {
    const nx = phi(cx);
    cobwebSegs.push({ p1: [cx, cx], p2: [cx, nx] });
    cobwebSegs.push({ p1: [cx, nx], p2: [nx, nx] });
    cx = nx;
  }

  const iterates = cobwebSegs.map(seg => seg.p2[1]);
  const webRange: [number, number] = [Math.min(0, ...iterates) - 0.2, Math.max(2, ...iterates) + 0.2];

  return (
    <DemoCard
      title={mode === 'multiplicity' ? 'Newton 法为什么在重根处变慢？' : '不动点迭代蛛网图：导数 |φ′| 决定螺旋往里还是往外'}
      description={
        mode === 'multiplicity'
          ? '真根都在 x* = 1。切换重数 m = 1, 2, 3 并拖动橙点 x₀：重根越重，曲线在根附近贴着 x 轴越平，切线步长仅约为真实距离的 1/m。'
          : '拖动斜率 k = φ′(x*)：|k| < 1 时在 y = x 和 y = φ(x) 之间向交点收缩；|k| > 1 时迭代逐步发散。'
      }
      onReset={() => {
        setMode('multiplicity');
        setMultiplicity('2');
        setSlope(-0.65);
        x0Point.setPoint([1.75, 0]);
      }}
      controls={
        <>
          <DemoToggle
            value={mode}
            onChange={setMode}
            options={[
              { value: 'multiplicity', label: '单根 vs 重根切线' },
              { value: 'cobweb', label: '不动点蛛网图' },
            ]}
          />
          {mode === 'multiplicity' ? (
            <DemoToggle
              value={multiplicity}
              onChange={setMultiplicity}
              options={[
                { value: '1', label: '单根 m=1' },
                { value: '2', label: '二重根 m=2' },
                { value: '3', label: '三重根 m=3' },
              ]}
            />
          ) : (
            <label className="flex items-center gap-2">
              <span>斜率 φ′(x*) = {slope.toFixed(2)}</span>
              <input
                type="range"
                min={-1.25}
                max={1.25}
                step={0.05}
                value={slope}
                onChange={(e) => setSlope(Number(e.target.value))}
                className="w-28 accent-fd-primary"
              />
            </label>
          )}
        </>
      }
      stats={
        mode === 'multiplicity' ? (
          <>
            <DemoStat label="普通 Newton 步后 x₁" tone={m > 1 ? 'warn' : 'primary'}>
              {x1Std.toFixed(4)}（误差剩余 {((x1Std - 1) / (x0 - 1) * 100).toFixed(1)}%）
            </DemoStat>
            <DemoStat label="乘以 m 修正后 x₁*" tone="primary">
              {x1Mod.toFixed(4)}（误差仅剩 {((Math.abs(x1Mod - 1) / (x0 - 1)) * 100).toFixed(1)}%）
            </DemoStat>
            <DemoStat label="渐近误差因子">
              {m === 1 ? '二阶（平方收敛）' : `一阶，约 (m−1)/m = ${(m - 1) / m === 0.5 ? '1/2' : '2/3'}`}
            </DemoStat>
          </>
        ) : (
          <>
            <DemoStat label="压缩系数 |φ′(x*)|" tone={Math.abs(slope) < 1 ? 'primary' : 'warn'}>
              {Math.abs(slope).toFixed(2)}（{Math.abs(slope) < 1 ? '< 1，收敛' : '≥ 1，不收缩'}）
            </DemoStat>
            <DemoStat label="走法特征">
              {slope >= 0 ? '同侧单调阶梯逼近' : '左右交错蛛网逼近'}
            </DemoStat>
            <DemoStat label="6 步后值 x₆">{cx.toFixed(4)}</DemoStat>
          </>
        )
      }
    >
      {mode === 'multiplicity' ? (
        <PlotFrame x={[0.55, 2.23]} y={[-0.45, Math.max(1.28, fx0 + 0.2)]} dx={0.25}>
          <Plot.OfX y={f} color={Theme.blue} weight={2.5} />
          <Line.Segment point1={[x0, 0]} point2={[x0, fx0]} color={Theme.orange} style="dashed" />
          <Line.Segment point1={[x0, fx0]} point2={[x1Std, 0]} color={Theme.orange} weight={2} />
          {m > 1 && (
            <Line.Segment
              point1={[x0, 0]}
              point2={[x1Mod, 0]}
              color={Theme.green}
              style="dashed"
              weight={2.5}
            />
          )}
          <Point x={1} y={0} color={Theme.green} />
          <Point x={x1Std} y={0} color={Theme.orange} />
          {m > 1 && <Point x={x1Mod} y={0} color={Theme.green} />}
          {x0Point.element}
        </PlotFrame>
      ) : (
        <PlotFrame equal x={webRange} y={webRange}>
          <Plot.OfX y={(x) => x} color={Theme.green} style="dashed" weight={1.8} />
          <Plot.OfX y={phi} color={Theme.blue} weight={2.5} />
          {cobwebSegs.map((seg, i) => (
            <Line.Segment key={i} point1={seg.p1} point2={seg.p2} color={Theme.orange} weight={1.8} />
          ))}
          <Point x={1} y={1} color={Theme.red} />
          <Point x={1.75} y={1.75} color={Theme.orange} />
        </PlotFrame>
      )}
    </DemoCard>
  );
}
