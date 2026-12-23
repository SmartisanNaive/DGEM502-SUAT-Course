'use client';

import { useState, useMemo } from 'react';
import { Mafs, Coordinates, Plot, Point, Line, Theme, useMovablePoint } from 'mafs';
import { DemoCard } from './DemoCard';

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

  const maxError = useMemo(() => {
    let maxE = 0;
    for (let k = 0; k <= 200; k++) {
      const x = -1 + (2 * k) / 200;
      const e = Math.abs(f(x) - lagrangeEval(nodes.xs, nodes.ys, x));
      if (e > maxE) maxE = e;
    }
    return maxE;
  }, [nodes, fnType]);

  const probeX = probe.x;
  const probeFx = f(probeX);
  const probePx = lagrangeEval(nodes.xs, nodes.ys, probeX);
  const probeErr = Math.abs(probeFx - probePx);

  return (
    <DemoCard
      title="Lagrange 插值与 Runge 现象交互演示"
      description="对比等距节点与 Chebyshev 节点在高次插值时的边界振荡，拖动橙色探测点查看局部误差"
      onReset={() => {
        setDegree(8);
        setNodeType('equidistant');
        setFnType('runge');
      }}
      controls={
        <>
          <div className="flex items-center gap-1 rounded-md border border-fd-border bg-fd-background p-0.5">
            <button
              type="button"
              onClick={() => setNodeType('equidistant')}
              className={`rounded px-2.5 py-1 font-medium transition-colors ${
                nodeType === 'equidistant'
                  ? 'bg-fd-primary text-fd-primary-foreground'
                  : 'text-fd-muted-foreground hover:text-fd-foreground'
              }`}
            >
              等距节点
            </button>
            <button
              type="button"
              onClick={() => setNodeType('chebyshev')}
              className={`rounded px-2.5 py-1 font-medium transition-colors ${
                nodeType === 'chebyshev'
                  ? 'bg-fd-primary text-fd-primary-foreground'
                  : 'text-fd-muted-foreground hover:text-fd-foreground'
              }`}
            >
              Chebyshev 节点
            </button>
          </div>

          <div className="flex items-center gap-1 rounded-md border border-fd-border bg-fd-background p-0.5">
            <button
              type="button"
              onClick={() => setFnType('runge')}
              className={`rounded px-2 py-1 font-medium transition-colors ${
                fnType === 'runge'
                  ? 'bg-fd-primary text-fd-primary-foreground'
                  : 'text-fd-muted-foreground hover:text-fd-foreground'
              }`}
            >
              Runge: 1/(1+25x²)
            </button>
            <button
              type="button"
              onClick={() => setFnType('sin')}
              className={`rounded px-2 py-1 font-medium transition-colors ${
                fnType === 'sin'
                  ? 'bg-fd-primary text-fd-primary-foreground'
                  : 'text-fd-muted-foreground hover:text-fd-foreground'
              }`}
            >
              sin(πx)
            </button>
          </div>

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
          <div className="rounded-lg border border-fd-border bg-fd-background p-2.5">
            <div className="text-fd-muted-foreground">当前节点分布</div>
            <div className="mt-0.5 font-semibold">
              {nodeType === 'equidistant' ? '等距节点（两端易振荡）' : 'Chebyshev 节点（抑制振荡）'}
            </div>
          </div>
          <div className="rounded-lg border border-fd-border bg-fd-background p-2.5">
            <div className="text-fd-muted-foreground">探测点 x = {probeX.toFixed(2)} 误差</div>
            <div className="mt-0.5 font-mono font-semibold text-amber-500">
              |f(x) - Pₙ(x)| = {probeErr.toFixed(4)}
            </div>
          </div>
          <div className="rounded-lg border border-fd-border bg-fd-background p-2.5">
            <div className="text-fd-muted-foreground">[-1, 1] 最大误差 ‖f - Pₙ‖∞</div>
            <div
              className={`mt-0.5 font-mono font-semibold ${
                maxError > 0.3 ? 'text-red-500' : 'text-emerald-500'
              }`}
            >
              {maxError.toFixed(4)}
            </div>
          </div>
        </>
      }
    >
      <Mafs height={310} viewBox={{ x: [-1.25, 1.25], y: [-0.8, 1.4] }}>
        <Coordinates.Cartesian />
        <Plot.OfX y={f} color={Theme.blue} weight={2.5} />
        <Plot.OfX
          y={(x) => (x >= -1.05 && x <= 1.05 ? lagrangeEval(nodes.xs, nodes.ys, x) : NaN)}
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
      </Mafs>
    </DemoCard>
  );
}
