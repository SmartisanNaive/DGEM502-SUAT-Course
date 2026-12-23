'use client';

import { useState, useMemo } from 'react';
import { Mafs, Coordinates, Plot, Polygon, Theme } from 'mafs';
import { DemoCard } from './DemoCard';

export function QuadratureDemo() {
  const [method, setMethod] = useState<'midpoint' | 'trapezoid' | 'simpson'>('trapezoid');
  const [n, setN] = useState(4);

  const a = 0;
  const b = Math.PI;
  const f = (x: number) => Math.sin(x) + 0.35 * x;
  // Exact integral on [0, pi] of sin(x) + 0.35x = 2 + 0.175 * pi^2
  const exact = 2 + 0.175 * Math.PI * Math.PI;

  const effN = method === 'simpson' ? (n % 2 === 0 ? n : n + 1) : n;

  const { approx, polygons } = useMemo(() => {
    const h = (b - a) / effN;
    let sum = 0;
    const polys: [number, number][][] = [];

    if (method === 'midpoint') {
      for (let i = 0; i < effN; i++) {
        const x0 = a + i * h;
        const x1 = x0 + h;
        const xm = (x0 + x1) / 2;
        const ym = f(xm);
        sum += ym * h;
        polys.push([
          [x0, 0],
          [x0, ym],
          [x1, ym],
          [x1, 0],
        ]);
      }
    } else if (method === 'trapezoid') {
      for (let i = 0; i < effN; i++) {
        const x0 = a + i * h;
        const x1 = x0 + h;
        const y0 = f(x0);
        const y1 = f(x1);
        sum += ((y0 + y1) * h) / 2;
        polys.push([
          [x0, 0],
          [x0, y0],
          [x1, y1],
          [x1, 0],
        ]);
      }
    } else {
      // Composite Simpson
      for (let i = 0; i < effN; i += 2) {
        const x0 = a + i * h;
        const x1 = x0 + h;
        const x2 = x0 + 2 * h;
        const y0 = f(x0);
        const y1 = f(x1);
        const y2 = f(x2);
        sum += (h / 3) * (y0 + 4 * y1 + y2);
        // Approximate parabola polygon for shading
        const poly: [number, number][] = [[x0, 0]];
        for (let k = 0; k <= 12; k++) {
          const t = x0 + ((x2 - x0) * k) / 12;
          const l0 = ((t - x1) * (t - x2)) / ((x0 - x1) * (x0 - x2));
          const l1 = ((t - x0) * (t - x2)) / ((x1 - x0) * (x1 - x2));
          const l2 = ((t - x0) * (t - x1)) / ((x2 - x0) * (x2 - x1));
          poly.push([t, y0 * l0 + y1 * l1 + y2 * l2]);
        }
        poly.push([x2, 0]);
        polys.push(poly);
      }
    }
    return { approx: sum, polygons: polys };
  }, [method, effN]);

  const err = Math.abs(exact - approx);

  return (
    <DemoCard
      title="复合数值求积（中点 / 梯形 / Simpson）交互演示"
      description="在 [0, π] 上对 f(x) = sin(x) + 0.35x 积分，调节子区间数 n 观察截断误差收敛阶"
      onReset={() => {
        setMethod('trapezoid');
        setN(4);
      }}
      controls={
        <>
          <div className="flex items-center gap-1 rounded-md border border-fd-border bg-fd-background p-0.5">
            {([
              ['midpoint', '复合中点'],
              ['trapezoid', '复合梯形'],
              ['simpson', '复合 Simpson'],
            ] as const).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setMethod(key)}
                className={`rounded px-2.5 py-1 font-medium transition-colors ${
                  method === key
                    ? 'bg-fd-primary text-fd-primary-foreground'
                    : 'text-fd-muted-foreground hover:text-fd-foreground'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <label className="flex items-center gap-2">
            <span>子区间数 n = {effN}</span>
            <input
              type="range"
              min={2}
              max={20}
              step={method === 'simpson' ? 2 : 1}
              value={effN}
              onChange={(e) => setN(Number(e.target.value))}
              className="w-32 accent-fd-primary"
            />
          </label>
        </>
      }
      stats={
        <>
          <div className="rounded-lg border border-fd-border bg-fd-background p-2.5">
            <div className="text-fd-muted-foreground">精确积分 ∫₀^π f(x)dx</div>
            <div className="mt-0.5 font-mono font-semibold">{exact.toFixed(6)}</div>
          </div>
          <div className="rounded-lg border border-fd-border bg-fd-background p-2.5">
            <div className="text-fd-muted-foreground">数值求积结果</div>
            <div className="mt-0.5 font-mono font-semibold text-blue-500">{approx.toFixed(6)}</div>
          </div>
          <div className="rounded-lg border border-fd-border bg-fd-background p-2.5">
            <div className="text-fd-muted-foreground">绝对误差 |I - Iₙ|</div>
            <div className="mt-0.5 font-mono font-semibold text-emerald-500">
              {err.toExponential(3)}
            </div>
          </div>
        </>
      }
    >
      <Mafs height={290} viewBox={{ x: [-0.3, 3.5], y: [-0.2, 1.6] }}>
        <Coordinates.Cartesian />
        {polygons.map((pts, idx) => (
          <Polygon
            key={idx}
            points={pts}
            color={method === 'simpson' ? Theme.green : Theme.blue}
            fillOpacity={0.22}
          />
        ))}
        <Plot.OfX y={(x) => (x >= 0 && x <= Math.PI ? f(x) : NaN)} color={Theme.orange} weight={2.5} />
      </Mafs>
    </DemoCard>
  );
}
