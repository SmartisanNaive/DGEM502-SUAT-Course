'use client';

import { useState, useMemo } from 'react';
import { Mafs, Coordinates, Plot, Point, Line, Theme } from 'mafs';
import { DemoCard, DemoStat } from './DemoCard';

export function OdeSolverDemo() {
  const [h, setH] = useState(0.4);
  const [lambda, setLambda] = useState(-2.0);
  const [showBackward, setShowBackward] = useState(true);
  const [showTrap, setShowTrap] = useState(false);
  const [showHeun, setShowHeun] = useState(true);
  const [showRK4, setShowRK4] = useState(false);

  const T = 4.0;
  const f = (y: number) => lambda * y;
  const exact = (t: number) => Math.exp(lambda * t);

  const { eulerPts, backPts, trapPts, heunPts, rk4Pts } = useMemo(() => {
    const steps = Math.max(1, Math.round(T / h));
    const ePts: [number, number][] = [[0, 1]];
    const bPts: [number, number][] = [[0, 1]];
    const tPts: [number, number][] = [[0, 1]];
    const hPts: [number, number][] = [[0, 1]];
    const rPts: [number, number][] = [[0, 1]];

    let ye = 1;
    let yb = 1;
    let yt = 1;
    let yh = 1;
    let yr = 1;

    const z = h * lambda;
    const backFactor = 1 / (1 - z);
    const trapFactor = (1 + 0.5 * z) / (1 - 0.5 * z);

    for (let i = 0; i < steps; i++) {
      const t = (i + 1) * h;
      // Explicit Euler
      ye = ye + h * f(ye);
      ePts.push([t, ye]);

      // Backward Euler (exact algebraic step for y' = λy)
      yb = yb * backFactor;
      bPts.push([t, yb]);

      // Implicit Trapezoidal
      yt = yt * trapFactor;
      tPts.push([t, yt]);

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
    return { eulerPts: ePts, backPts: bPts, trapPts: tPts, heunPts: hPts, rk4Pts: rPts };
  }, [h, lambda]);

  const ampFactor = 1 + h * lambda;
  const isEulerStable = Math.abs(ampFactor) <= 1;

  const visible = [
    eulerPts,
    ...(showBackward ? [backPts] : []),
    ...(showTrap ? [trapPts] : []),
    ...(showHeun ? [heunPts] : []),
    ...(showRK4 ? [rk4Pts] : []),
  ];
  const values = visible.flat().map(([, y]) => y);
  const min = Math.min(-0.25, ...values);
  const max = Math.max(...values);
  const margin = (max - min) * 0.12;
  const unit = 10 ** Math.floor(Math.log10((max - min) / 5));
  const spacing = [1, 2, 5, 10].find(n => n * unit >= (max - min) / 5) ?? 10;
  const [lastTime, lastEuler] = eulerPts[eulerPts.length - 1];
  const end = Math.max(T, lastTime);

  return (
    <DemoCard
      title="ODE 数值解法对比与绝对稳定性（y' = λy, y(0) = 1）"
      description="调整步长 h 与 λ，看显式 Euler 在 |1 + hλ| > 1 时如何锯齿发散，以及后退 Euler、隐式梯形与改进 Euler 的表现"
      onReset={() => {
        setH(0.4);
        setLambda(-2.0);
        setShowBackward(true);
        setShowTrap(false);
        setShowHeun(true);
        setShowRK4(false);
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
              checked={showBackward}
              onChange={(e) => setShowBackward(e.target.checked)}
              className="accent-fd-primary"
            />
            <span>后退 Euler</span>
          </label>
          <label className="inline-flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={showTrap}
              onChange={(e) => setShowTrap(e.target.checked)}
              className="accent-fd-primary"
            />
            <span>隐式梯形</span>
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
          <DemoStat label="显式 Euler 放大因子 1 + hλ" tone={isEulerStable ? 'primary' : 'warn'}>
            {ampFactor.toFixed(3)} ({isEulerStable ? '绝对稳定' : '失稳振荡'})
          </DemoStat>
          <DemoStat label="Euler 稳定步长上限 2/|λ|">{(2 / Math.abs(lambda)).toFixed(3)}</DemoStat>
          <DemoStat label={`Euler 末点误差（t = ${lastTime.toFixed(2)}）`}>
            {Math.abs(lastEuler - exact(lastTime)).toExponential(3)}
          </DemoStat>
        </>
      }
    >
      <div className="flex flex-wrap gap-x-4 gap-y-2 bg-fd-card px-3 pt-3 text-xs">
        {[
          { name: '真解', color: Theme.blue },
          { name: '显式 Euler', color: Theme.red },
          ...(showBackward ? [{ name: '后退 Euler', color: Theme.indigo }] : []),
          ...(showTrap ? [{ name: '隐式梯形', color: Theme.green, dashed: true }] : []),
          ...(showHeun ? [{ name: '改进 Euler', color: Theme.orange, dashed: true }] : []),
          ...(showRK4 ? [{ name: 'RK4', color: Theme.green }] : []),
        ].map(({ name, color, dashed }) => (
          <span key={name} className="inline-flex items-center gap-1.5">
            <span className="w-5 border-t-2" style={{ borderColor: color, borderStyle: dashed ? 'dashed' : 'solid' }} />
            {name}
          </span>
        ))}
      </div>
      <Mafs height={300} preserveAspectRatio={false} pan={false}
        viewBox={{ x: [-0.3, end + 0.4], y: [min - margin, max + margin], padding: 0 }}>
        <Coordinates.Cartesian yAxis={{ lines: spacing * unit }} />
        <Plot.OfX y={(t) => (t >= 0 && t <= end ? exact(t) : NaN)} color={Theme.blue} weight={2.5} />

        {eulerPts.slice(0, -1).map((pt, i) => (
          <Line.Segment
            key={`el-${i}`}
            point1={pt}
            point2={eulerPts[i + 1]}
            color={Theme.red}
            weight={2}
          />
        ))}
        {eulerPts.map((pt, i) => (
          <Point key={`ep-${i}`} x={pt[0]} y={pt[1]} color={Theme.red} />
        ))}

        {showBackward &&
          backPts.slice(0, -1).map((pt, i) => (
            <Line.Segment key={`bl-${i}`} point1={pt} point2={backPts[i + 1]} color={Theme.indigo} weight={2} />
          ))}
        {showBackward &&
          backPts.map((pt, i) => <Point key={`bp-${i}`} x={pt[0]} y={pt[1]} color={Theme.indigo} />)}

        {showTrap &&
          trapPts.slice(0, -1).map((pt, i) => (
            <Line.Segment key={`tl-${i}`} point1={pt} point2={trapPts[i + 1]} color={Theme.green} style="dashed" weight={2} />
          ))}
        {showTrap &&
          trapPts.map((pt, i) => <Point key={`tp-${i}`} x={pt[0]} y={pt[1]} color={Theme.green} />)}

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
