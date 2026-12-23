'use client';

import { useState, useMemo } from 'react';
import { Mafs, Coordinates, Plot, Point, Line, Theme } from 'mafs';
import { DemoCard } from './DemoCard';

export function OdeSolverDemo() {
  const [h, setH] = useState(0.4);
  const [lambda, setLambda] = useState(-2.0);
  const [showHeun, setShowHeun] = useState(true);
  const [showRK4, setShowRK4] = useState(true);

  const T = 4.0;
  const f = (y: number) => lambda * y;
  const exact = (t: number) => Math.exp(lambda * t);

  const { eulerPts, heunPts, rk4Pts } = useMemo(() => {
    const steps = Math.max(1, Math.round(T / h));
    const ePts: [number, number][] = [[0, 1]];
    const hPts: [number, number][] = [[0, 1]];
    const rPts: [number, number][] = [[0, 1]];

    let ye = 1;
    let yh = 1;
    let yr = 1;

    for (let i = 0; i < steps; i++) {
      const t = (i + 1) * h;
      // Explicit Euler
      ye = ye + h * f(ye);
      ePts.push([t, ye]);

      // Improved Euler (Heun)
      const k1h = f(yh);
      const k2h = f(yh + h * k1h);
      yh = yh + (h / 2) * (k1h + k2h);
      hPts.push([t, yh]);

      // RK4
      const k1 = f(yr);
      const k2 = f(yr + (h / 2) * k1);
      const k3 = f(yr + (h / 2) * k2);
      const k4 = f(yr + h * k3);
      yr = yr + (h / 6) * (k1 + 2 * k2 + 2 * k3 + k4);
      rPts.push([t, yr]);
    }
    return { eulerPts: ePts, heunPts: hPts, rk4Pts: rPts };
  }, [h, lambda]);

  const ampFactor = 1 + h * lambda;
  const isEulerStable = Math.abs(ampFactor) <= 1;

  return (
    <DemoCard
      title="ODE 数值解法与绝对稳定性实验（y' = λy, y(0) = 1）"
      description="调节步长 h 与参数 λ，观察显式 Euler 在 |1 + hλ| > 1 时的数值失稳，以及改进 Euler / RK4 的高精度表现"
      onReset={() => {
        setH(0.4);
        setLambda(-2.0);
        setShowHeun(true);
        setShowRK4(true);
      }}
      controls={
        <>
          <label className="flex items-center gap-2">
            <span>步长 h = {h.toFixed(2)}</span>
            <input
              type="range"
              min={0.1}
              max={1.2}
              step={0.05}
              value={h}
              onChange={(e) => setH(Number(e.target.value))}
              className="w-24 accent-fd-primary"
            />
          </label>
          <label className="flex items-center gap-2">
            <span>λ = {lambda.toFixed(1)}</span>
            <input
              type="range"
              min={-3.5}
              max={-0.5}
              step={0.1}
              value={lambda}
              onChange={(e) => setLambda(Number(e.target.value))}
              className="w-24 accent-fd-primary"
            />
          </label>
          <label className="inline-flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={showHeun}
              onChange={(e) => setShowHeun(e.target.checked)}
              className="accent-fd-primary"
            />
            <span>改进 Euler</span>
          </label>
          <label className="inline-flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={showRK4}
              onChange={(e) => setShowRK4(e.target.checked)}
              className="accent-fd-primary"
            />
            <span>经典 RK4</span>
          </label>
        </>
      }
      stats={
        <>
          <div className="rounded-lg border border-fd-border bg-fd-background p-2.5">
            <div className="text-fd-muted-foreground">显式 Euler 放大因子 1 + hλ</div>
            <div
              className={`mt-0.5 font-mono font-semibold ${
                isEulerStable ? 'text-emerald-500' : 'text-red-500'
              }`}
            >
              {ampFactor.toFixed(3)} ({isEulerStable ? '绝对稳定' : '失稳振荡!'})
            </div>
          </div>
          <div className="rounded-lg border border-fd-border bg-fd-background p-2.5">
            <div className="text-fd-muted-foreground">Euler 稳定步长上限 2/|λ|</div>
            <div className="mt-0.5 font-mono font-semibold">
              {(2 / Math.abs(lambda)).toFixed(3)}
            </div>
          </div>
          <div className="rounded-lg border border-fd-border bg-fd-background p-2.5">
            <div className="text-fd-muted-foreground">颜色图例</div>
            <div className="mt-0.5 font-medium">
              <span className="text-blue-500">蓝=真解</span> ·{' '}
              <span className="text-red-500">红=Euler</span> ·{' '}
              <span className="text-orange-500">橙=Heun</span> ·{' '}
              <span className="text-emerald-500">绿=RK4</span>
            </div>
          </div>
        </>
      }
    >
      <Mafs height={300} viewBox={{ x: [-0.2, 4.2], y: [-1.5, 1.5] }}>
        <Coordinates.Cartesian />
        <Plot.OfX y={(t) => (t >= 0 && t <= 4.2 ? exact(t) : NaN)} color={Theme.blue} weight={2.5} />

        {eulerPts.slice(0, -1).map((pt, i) => (
          <Line.Segment
            key={`el-${i}`}
            point1={[pt[0], Math.max(-3, Math.min(3, pt[1]))]}
            point2={[eulerPts[i + 1][0], Math.max(-3, Math.min(3, eulerPts[i + 1][1]))]}
            color={Theme.red}
            weight={2}
          />
        ))}
        {eulerPts.map((pt, i) => (
          <Point key={`ep-${i}`} x={pt[0]} y={Math.max(-3, Math.min(3, pt[1]))} color={Theme.red} />
        ))}

        {showHeun &&
          heunPts.slice(0, -1).map((pt, i) => (
            <Line.Segment
              key={`hl-${i}`}
              point1={pt}
              point2={heunPts[i + 1]}
              color={Theme.orange}
              style="dashed"
            />
          ))}
        {showHeun &&
          heunPts.map((pt, i) => <Point key={`hp-${i}`} x={pt[0]} y={pt[1]} color={Theme.orange} />)}

        {showRK4 &&
          rk4Pts.slice(0, -1).map((pt, i) => (
            <Line.Segment key={`rl-${i}`} point1={pt} point2={rk4Pts[i + 1]} color={Theme.green} />
          ))}
        {showRK4 &&
          rk4Pts.map((pt, i) => <Point key={`rp-${i}`} x={pt[0]} y={pt[1]} color={Theme.green} />)}
      </Mafs>
    </DemoCard>
  );
}
