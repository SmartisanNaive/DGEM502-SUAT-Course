'use client';

import { useState, useMemo } from 'react';
import { Plot, Point, Line, Theme, useMovablePoint } from 'mafs';
import { paddedRange, PlotFrame } from './PlotFrame';
import { DemoCard, DemoStat, DemoToggle } from './DemoCard';

function lagrangeEval(xs: number[], ys: number[], x: number): number {
  let sum = 0;
  for (let i = 0; i < xs.length; i++) {
    let li = 1;
    for (let j = 0; j < xs.length; j++) {
      if (i !== j) {
        li *= (x - xs[j]) / (xs[i] - xs[j]);
      }
    }
    sum += ys[i] * li;
  }
  return sum;
}

export function InterpolationDemo() {
  const [degree, setDegree] = useState(8);
  const [nodeType, setNodeType] = useState<'equidistant' | 'chebyshev'>('equidistant');
  const [fnType, setFnType] = useState<'runge' | 'sin'>('runge');

  const probe = useMovablePoint([0.75, 0], {
    constrain: ([x]) => [Math.max(-1, Math.min(1, x)), 0],
  });

  const f = (x: number) =>
    fnType === 'runge' ? 1 / (1 + 25 * x * x) : Math.sin(Math.PI * x);

  const nodes = useMemo(() => {
    const n = degree;
    const xs: number[] = [];
    if (nodeType === 'equidistant') {
      for (let i = 0; i <= n; i++) {
        xs.push(-1 + (2 * i) / n);
      }
    } else {
      for (let i = 0; i <= n; i++) {
        xs.push(Math.cos(((2 * i + 1) * Math.PI) / (2 * n + 2)));
      }
    }
    const ys = xs.map(f);
    return { xs, ys };
  }, [degree, nodeType, fnType]);

  const { maxError, range } = useMemo(() => {
    let maxE = 0;
    let low = 0, high = 0;
    for (let k = 0; k <= 200; k++) {
      const x = -1 + (2 * k) / 200;
      const fx = f(x), px = lagrangeEval(nodes.xs, nodes.ys, x);
      low = Math.min(low, fx, px);
      high = Math.max(high, fx, px);
      const e = Math.abs(fx - px);
      if (e > maxE) maxE = e;
    }
    return { maxError: maxE, range: paddedRange(low, high) };
  }, [nodes, fnType]);

  const probeX = probe.x;
  const probeFx = f(probeX);
  const probePx = lagrangeEval(nodes.xs, nodes.ys, probeX);
  const probeErr = Math.abs(probeFx - probePx);

  return (
    <DemoCard
      title="Lagrange 插值与 Runge 现象"
      description="比较等距节点与 Chebyshev 节点在高次插值时的边缘振荡，拖动橙色探测点看各处误差"
      onReset={() => {
        setDegree(8);
        setNodeType('equidistant');
        setFnType('runge');
      }}
      controls={
        <>
          <DemoToggle
            value={nodeType}
            onChange={setNodeType}
            options={[
              { value: 'equidistant', label: '等距节点' },
              { value: 'chebyshev', label: 'Chebyshev 节点' },
            ]}
          />

          <DemoToggle
            value={fnType}
            onChange={setFnType}
            options={[
              { value: 'runge', label: 'Runge: 1/(1+25x²)' },
              { value: 'sin', label: 'sin(πx)' },
            ]}
          />

          <label className="flex items-center gap-2">
            <span>插值次数 n = {degree}</span>
            <input
              type="range"
              min={2}
              max={14}
              step={1}
              value={degree}
              onChange={(e) => setDegree(Number(e.target.value))}
              className="w-28 accent-fd-primary"
            />
          </label>
        </>
      }
      stats={
        <>
          <DemoStat label="当前节点分布">
            {nodeType === 'equidistant' ? '等距节点（两端易振荡）' : 'Chebyshev 节点（抑制振荡）'}
          </DemoStat>
          <DemoStat label={`探测点 x = ${probeX.toFixed(2)} 误差`} tone="primary">
            |f(x) - Pₙ(x)| = {probeErr.toFixed(4)}
          </DemoStat>
          <DemoStat label="[-1, 1] 最大误差 ‖f - Pₙ‖∞" tone={maxError > 0.3 ? 'warn' : 'default'}>
            {maxError.toFixed(4)}
          </DemoStat>
        </>
      }
    >
      <PlotFrame x={[-1.12, 1.12]} y={range} dx={0.5}>
        <Plot.OfX domain={[-1, 1]} y={f} color={Theme.blue} weight={2.5} />
        <Plot.OfX
          domain={[-1, 1]} y={(x) => lagrangeEval(nodes.xs, nodes.ys, x)}
          color={Theme.red}
          weight={2}
        />
        {nodes.xs.map((xi, idx) => (
          <Point key={idx} x={xi} y={nodes.ys[idx]} color={Theme.blue} />
        ))}
        <Line.Segment
          point1={[probeX, probeFx]}
          point2={[probeX, probePx]}
          color={Theme.orange}
          style="dashed"
        />
        <Point x={probeX} y={probePx} color={Theme.orange} />
        {probe.element}
      </PlotFrame>
    </DemoCard>
  );
}
