'use client';

import { useState, useMemo } from 'react';
import { Mafs, Coordinates, Plot, Point, Line, Theme, useMovablePoint } from 'mafs';
import { DemoCard } from './DemoCard';

export function RootFindingDemo() {
  const [method, setMethod] = useState<'newton' | 'fixed' | 'bisection'>('newton');
  const [steps, setSteps] = useState(4);

  const x0Point = useMovablePoint([2.2, 0], {
    constrain: ([x]) => [Math.max(0.3, Math.min(2.8, x)), 0],
  });

  // Target equation: f(x) = x^2 - 2 = 0 (root sqrt(2) ≈ 1.41421356)
  // For fixed-point: g(x) = 0.5 * (x + 2/x) or g(x) = 2/x (oscillates) -> let's use damped g(x) = x - 0.3*(x^2 - 2)
  const f = (x: number) => x * x - 2;
  const df = (x: number) => 2 * x;
  const g = (x: number) => x - 0.25 * (x * x - 2);
  const root = Math.SQRT2;

  const newtonData = useMemo(() => {
    const xs = [x0Point.x];
    const segments: { p1: [number, number]; p2: [number, number]; dashed?: boolean }[] = [];
    let x = x0Point.x;
    for (let k = 0; k < steps; k++) {
      const fx = f(x);
      const dfx = df(x);
      if (Math.abs(dfx) < 1e-8) break;
      const nextX = x - fx / dfx;
      segments.push({ p1: [x, 0], p2: [x, fx], dashed: true });
      segments.push({ p1: [x, fx], p2: [nextX, 0] });
      x = nextX;
      xs.push(x);
    }
    return { xs, segments };
  }, [x0Point.x, steps]);

  const fixedData = useMemo(() => {
    const xs = [x0Point.x];
    const segments: { p1: [number, number]; p2: [number, number] }[] = [];
    let x = x0Point.x;
    for (let k = 0; k < steps; k++) {
      const gx = g(x);
      segments.push({ p1: [x, x], p2: [x, gx] });
      segments.push({ p1: [x, gx], p2: [gx, gx] });
      x = gx;
      xs.push(x);
    }
    return { xs, segments };
  }, [x0Point.x, steps]);

  const bisectionData = useMemo(() => {
    let a = 0.5;
    let b = 2.5;
    const xs: number[] = [];
    for (let k = 0; k < steps; k++) {
      const m = (a + b) / 2;
      xs.push(m);
      if (f(a) * f(m) <= 0) b = m;
      else a = m;
    }
    return { xs, a, b };
  }, [steps]);

  const currentX =
    method === 'newton'
      ? newtonData.xs[newtonData.xs.length - 1]
      : method === 'fixed'
      ? fixedData.xs[fixedData.xs.length - 1]
      : bisectionData.xs[bisectionData.xs.length - 1];

  const err = Math.abs(currentX - root);

  return (
    <DemoCard
      title="非线性方程求根（二分法 / 不动点蛛网 / Newton 切线法）"
      description="求解 x² - 2 = 0（真根 √2 ≈ 1.4142）。拖动初值点 x₀ 并调节步数，直观对比二次收敛与线性收敛"
      onReset={() => {
        x0Point.setPoint([2.2, 0]);
        setMethod('newton');
        setSteps(4);
      }}
      controls={
        <>
          <div className="flex items-center gap-1 rounded-md border border-fd-border bg-fd-background p-0.5">
            {([
              ['newton', 'Newton 切线法'],
              ['fixed', '不动点迭代'],
              ['bisection', '二分法'],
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
            <span>迭代步数 k = {steps}</span>
            <input
              type="range"
              min={1}
              max={8}
              step={1}
              value={steps}
              onChange={(e) => setSteps(Number(e.target.value))}
              className="w-24 accent-fd-primary"
            />
          </label>
        </>
      }
      stats={
        <>
          <div className="rounded-lg border border-fd-border bg-fd-background p-2.5">
            <div className="text-fd-muted-foreground">当前迭代值 x_k</div>
            <div className="mt-0.5 font-mono font-semibold text-blue-500">
              {currentX.toFixed(8)}
            </div>
          </div>
          <div className="rounded-lg border border-fd-border bg-fd-background p-2.5">
            <div className="text-fd-muted-foreground">真根 √2</div>
            <div className="mt-0.5 font-mono font-semibold">{root.toFixed(8)}</div>
          </div>
          <div className="rounded-lg border border-fd-border bg-fd-background p-2.5">
            <div className="text-fd-muted-foreground">误差 |x_k - √2|</div>
            <div className="mt-0.5 font-mono font-semibold text-emerald-500">
              {err.toExponential(3)}
            </div>
          </div>
        </>
      }
    >
      {method === 'newton' ? (
        <Mafs height={290} viewBox={{ x: [0, 3], y: [-1.8, 5.5] }}>
          <Coordinates.Cartesian />
          <Plot.OfX y={f} color={Theme.blue} weight={2.5} />
          {newtonData.segments.map((seg, i) => (
            <Line.Segment
              key={i}
              point1={seg.p1}
              point2={seg.p2}
              color={Theme.orange}
              style={seg.dashed ? 'dashed' : 'solid'}
            />
          ))}
          {newtonData.xs.map((x, i) => (
            <Point key={i} x={x} y={0} color={Theme.orange} />
          ))}
          <Point x={root} y={0} color={Theme.green} />
          {x0Point.element}
        </Mafs>
      ) : method === 'fixed' ? (
        <Mafs height={290} viewBox={{ x: [0, 3], y: [0, 3] }}>
          <Coordinates.Cartesian />
          <Plot.OfX y={(x) => x} color={Theme.green} style="dashed" weight={1.8} />
          <Plot.OfX y={g} color={Theme.blue} weight={2.5} />
          {fixedData.segments.map((seg, i) => (
            <Line.Segment key={i} point1={seg.p1} point2={seg.p2} color={Theme.orange} />
          ))}
          <Point x={root} y={root} color={Theme.red} />
          {x0Point.element}
        </Mafs>
      ) : (
        <Mafs height={290} viewBox={{ x: [0, 3], y: [-1.8, 5.5] }}>
          <Coordinates.Cartesian />
          <Plot.OfX y={f} color={Theme.blue} weight={2.5} />
          <Line.Segment
            point1={[bisectionData.a, 0]}
            point2={[bisectionData.b, 0]}
            color={Theme.green}
            weight={5}
          />
          <Point x={bisectionData.a} y={0} color={Theme.green} />
          <Point x={bisectionData.b} y={0} color={Theme.green} />
          {bisectionData.xs.map((x, i) => (
            <Point key={i} x={x} y={0} color={Theme.orange} />
          ))}
          <Point x={root} y={0} color={Theme.red} />
        </Mafs>
      )}
    </DemoCard>
  );
}
