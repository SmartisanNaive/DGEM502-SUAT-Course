'use client';

import { useMemo, useState } from 'react';
import { Coordinates, Line, Mafs, Plot, Point, Theme } from 'mafs';
import { DemoCard, DemoStat, DemoToggle } from './DemoCard';

function lagrangeEval(xs: number[], ys: number[], x: number) {
  let sum = 0;
  for (let i = 0; i < xs.length; i++) {
    let li = 1;
    for (let j = 0; j < xs.length; j++) {
      if (i !== j) li *= (x - xs[j]) / (xs[i] - xs[j]);
    }
    sum += ys[i] * li;
  }
  return sum;
}

/**
 * Compares piecewise linear interpolation against global equidistant polynomial interpolation
 * on the Runge function so students see why splitting into small intervals guarantees stability.
 */
export function PiecewiseLinearPlot() {
  const [segments, setSegments] = useState(8);
  const [showGlobal, setShowGlobal] = useState(true);
  const [fnType, setFnType] = useState<'runge' | 'sin'>('runge');

  const f = (x: number) => (fnType === 'runge' ? 1 / (1 + 25 * x * x) : Math.sin(Math.PI * x));

  const { xs, ys, pwMax, globalMax } = useMemo(() => {
    const nodes = Array.from({ length: segments + 1 }, (_, i) => -1 + (2 * i) / segments);
    const vals = nodes.map(f);
    let mPw = 0;
    let mGl = 0;
    for (let k = 0; k <= 300; k++) {
      const x = -1 + (2 * k) / 300;
      const fx = f(x);
      // Find segment
      const idx = Math.min(segments - 1, Math.max(0, Math.floor(((x + 1) / 2) * segments)));
      const t = (x - nodes[idx]) / (nodes[idx + 1] - nodes[idx]);
      const pw = vals[idx] * (1 - t) + vals[idx + 1] * t;
      mPw = Math.max(mPw, Math.abs(fx - pw));
      mGl = Math.max(mGl, Math.abs(fx - lagrangeEval(nodes, vals, x)));
    }
    return { xs: nodes, ys: vals, pwMax: mPw, globalMax: mGl };
  }, [segments, fnType]);

  const h = 2 / segments;

  return (
    <DemoCard
      title="分段线性插值 vs 全局高次插值：切碎区间为什么稳？"
      description="等距增加节点时，全局高次多项式可能在两端剧烈甩尾，但分段折线始终老老实实贴着原曲线收敛（误差 ∝ h²）。"
      onReset={() => {
        setSegments(8);
        setShowGlobal(true);
        setFnType('runge');
      }}
      controls={
        <>
          <DemoToggle
            value={fnType}
            onChange={setFnType}
            options={[
              { value: 'runge', label: 'Runge 函数' },
              { value: 'sin', label: 'sin(πx)' },
            ]}
          />
          <label className="flex items-center gap-2">
            <span>分段数 n = {segments}（h = {h.toFixed(2)}）</span>
            <input
              type="range"
              min={2}
              max={14}
              step={2}
              value={segments}
              onChange={(e) => setSegments(Number(e.target.value))}
              className="w-24 accent-fd-primary"
            />
          </label>
          <label className="inline-flex cursor-pointer items-center gap-1.5">
            <input
              type="checkbox"
              checked={showGlobal}
              onChange={(e) => setShowGlobal(e.target.checked)}
              className="accent-fd-primary"
            />
            <span>叠加全局 {segments} 次插值</span>
          </label>
        </>
      }
      stats={
        <>
          <DemoStat label="分段线性最大误差" tone="primary">{pwMax.toFixed(4)}</DemoStat>
          <DemoStat label="全局等距最大误差" tone={globalMax > 0.35 ? 'warn' : 'default'}>
            {globalMax.toFixed(4)}
          </DemoStat>
          <DemoStat label="分段误差收敛阶">O(h²)（步长减半，误差变 1/4）</DemoStat>
        </>
      }
    >
      <Mafs height={270} viewBox={{ x: [-1.2, 1.2], y: [-0.6, 1.3] }}>
        <Coordinates.Cartesian />
        <Plot.OfX y={f} color={Theme.blue} weight={2.4} />
        {showGlobal && (
          <Plot.OfX
            y={(x) => (x >= -1.03 && x <= 1.03 ? lagrangeEval(xs, ys, x) : NaN)}
            color={Theme.red}
            style="dashed"
            weight={1.7}
            opacity={0.75}
          />
        )}
        {xs.slice(0, -1).map((x0, i) => (
          <Line.Segment
            key={i}
            point1={[x0, ys[i]]}
            point2={[xs[i + 1], ys[i + 1]]}
            color={Theme.green}
            weight={2.3}
          />
        ))}
        {xs.map((x0, i) => (
          <Point key={i} x={x0} y={ys[i]} color={Theme.green} />
        ))}
      </Mafs>
    </DemoCard>
  );
}
