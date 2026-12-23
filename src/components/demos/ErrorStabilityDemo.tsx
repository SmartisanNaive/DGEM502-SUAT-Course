'use client';

import { useState, useMemo } from 'react';
import { Mafs, Coordinates, Plot, Point, Line, Text, Theme } from 'mafs';
import { DemoCard } from './DemoCard';

export function ErrorStabilityDemo() {
  const [mode, setMode] = useState<'cancellation' | 'recurrence'>('cancellation');
  const [logX, setLogX] = useState(2); // x = 10^logX
  const [perturbation, setPerturbation] = useState(0.01);

  const xVal = Math.pow(10, logX);
  // Simulated 4-significant-digit rounding for cancellation demo
  const roundSig = (v: number, sig: number) => {
    if (v === 0) return 0;
    return Number(v.toPrecision(sig));
  };

  const exactDiff = Math.sqrt(xVal + 1) - Math.sqrt(xVal);
  const naive4 = roundSig(Math.sqrt(xVal + 1), 4) - roundSig(Math.sqrt(xVal), 4);
  const rational4 = 1 / (roundSig(Math.sqrt(xVal + 1), 4) + roundSig(Math.sqrt(xVal), 4));
  const naiveRelErr = Math.abs(naive4 - exactDiff) / exactDiff;
  const rationalRelErr = Math.abs(rational4 - exactDiff) / exactDiff;

  // Recurrence: I_n = \int_0^1 x^n / (x + 5) dx -> I_n + 5 I_{n-1} = 1/n
  // Forward: I_n = 1/n - 5 I_{n-1} (unstable, amplifies by 5^n)
  // Backward: I_{n-1} = (1/n - I_n) / 5 (stable, shrinks by 1/5)
  const recurrencePoints = useMemo(() => {
    const N = 8;
    const exact = [Math.log(6 / 5)];
    for (let n = 1; n <= N; n++) {
      exact.push(1 / n - 5 * exact[n - 1]);
    }
    const forward = [exact[0] + perturbation];
    for (let n = 1; n <= N; n++) {
      forward.push(1 / n - 5 * forward[n - 1]);
    }
    const backward = new Array(N + 1).fill(0);
    backward[N] = exact[N] + perturbation;
    for (let n = N; n >= 1; n--) {
      backward[n - 1] = (1 / n - backward[n]) / 5;
    }
    return { exact, forward, backward, N };
  }, [perturbation]);

  return (
    <DemoCard
      title="误差传播与算法稳定性实验"
      description={
        mode === 'cancellation'
          ? '对比直接相减 √(x+1) - √x 与有理化 1/(√(x+1)+√x) 在 4 位有效数字下的精度损失'
          : '对比递推 Iₙ = 1/n - 5Iₙ₋₁ 正向（误差放大 5ⁿ 倍）与反向（误差缩小 1/5）的稳定性'
      }
      onReset={() => {
        setLogX(2);
        setPerturbation(0.01);
      }}
      controls={
        <>
          <div className="flex items-center gap-1 rounded-md border border-fd-border bg-fd-background p-0.5">
            <button
              type="button"
              onClick={() => setMode('cancellation')}
              className={`rounded px-2.5 py-1 font-medium transition-colors ${
                mode === 'cancellation'
                  ? 'bg-fd-primary text-fd-primary-foreground'
                  : 'text-fd-muted-foreground hover:text-fd-foreground'
              }`}
            >
              相近数相减
            </button>
            <button
              type="button"
              onClick={() => setMode('recurrence')}
              className={`rounded px-2.5 py-1 font-medium transition-colors ${
                mode === 'recurrence'
                  ? 'bg-fd-primary text-fd-primary-foreground'
                  : 'text-fd-muted-foreground hover:text-fd-foreground'
              }`}
            >
              递推稳定性
            </button>
          </div>

          {mode === 'cancellation' ? (
            <label className="flex items-center gap-2">
              <span>x = 10^{logX.toFixed(1)} = {xVal.toFixed(1)}</span>
              <input
                type="range"
                min={0}
                max={4}
                step={0.2}
                value={logX}
                onChange={(e) => setLogX(Number(e.target.value))}
                className="w-32 accent-fd-primary"
              />
            </label>
          ) : (
            <label className="flex items-center gap-2">
              <span>初始扰动 δ = {perturbation.toFixed(3)}</span>
              <input
                type="range"
                min={0.001}
                max={0.05}
                step={0.001}
                value={perturbation}
                onChange={(e) => setPerturbation(Number(e.target.value))}
                className="w-32 accent-fd-primary"
              />
            </label>
          )}
        </>
      }
      stats={
        mode === 'cancellation' ? (
          <>
            <div className="rounded-lg border border-fd-border bg-fd-background p-2.5">
              <div className="text-fd-muted-foreground">高精度参考值</div>
              <div className="mt-0.5 font-mono font-semibold">{exactDiff.toExponential(4)}</div>
            </div>
            <div className="rounded-lg border border-fd-border bg-fd-background p-2.5">
              <div className="text-fd-muted-foreground">直接相减 (4位有效数字)</div>
              <div className="mt-0.5 font-mono font-semibold text-red-500">
                {naive4.toExponential(4)} (相对误差 {(naiveRelErr * 100).toFixed(2)}%)
              </div>
            </div>
            <div className="rounded-lg border border-fd-border bg-fd-background p-2.5">
              <div className="text-fd-muted-foreground">有理化改写 (4位有效数字)</div>
              <div className="mt-0.5 font-mono font-semibold text-emerald-500">
                {rational4.toExponential(4)} (相对误差 {(rationalRelErr * 100).toFixed(3)}%)
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="rounded-lg border border-fd-border bg-fd-background p-2.5">
              <div className="text-fd-muted-foreground">真值 I₈</div>
              <div className="mt-0.5 font-mono font-semibold">
                {recurrencePoints.exact[8].toFixed(5)}
              </div>
            </div>
            <div className="rounded-lg border border-fd-border bg-fd-background p-2.5">
              <div className="text-fd-muted-foreground">正向递推 I₈ (不稳定)</div>
              <div className="mt-0.5 font-mono font-semibold text-red-500">
                {recurrencePoints.forward[8].toFixed(2)}
              </div>
            </div>
            <div className="rounded-lg border border-fd-border bg-fd-background p-2.5">
              <div className="text-fd-muted-foreground">反向递推 I₀ (稳定)</div>
              <div className="mt-0.5 font-mono font-semibold text-emerald-500">
                {recurrencePoints.backward[0].toFixed(6)} (真值 {recurrencePoints.exact[0].toFixed(6)})
              </div>
            </div>
          </>
        )
      }
    >
      {mode === 'cancellation' ? (
        <Mafs height={280} viewBox={{ x: [-0.5, 10], y: [-0.1, 1.1] }}>
          <Coordinates.Cartesian />
          <Plot.OfX
            y={(x) => (x >= 0 ? Math.sqrt(x + 1) - Math.sqrt(x) : NaN)}
            color={Theme.blue}
            weight={2.5}
          />
          <Plot.OfX
            y={(x) => (x >= 0 ? 1 / (Math.sqrt(x + 1) + Math.sqrt(x)) : NaN)}
            color={Theme.green}
            style="dashed"
            weight={2}
          />
          {xVal <= 10 && (
            <Point x={xVal} y={exactDiff} color={Theme.orange} />
          )}
          <Text x={4.5} y={0.85} size={14}>
            f(x) = √(x+1) - √x = 1/(√(x+1)+√x)
          </Text>
        </Mafs>
      ) : (
        <Mafs height={280} viewBox={{ x: [-0.5, 8.5], y: [-1.5, 1.5] }}>
          <Coordinates.Cartesian />
          {recurrencePoints.exact.map((val, n) => (
            <Point key={`ex-${n}`} x={n} y={val} color={Theme.blue} />
          ))}
          {recurrencePoints.forward.map((val, n) => {
            const clamped = Math.max(-2, Math.min(2, val));
            return (
              <Point key={`fw-${n}`} x={n} y={clamped} color={Theme.red} />
            );
          })}
          {recurrencePoints.forward.slice(0, -1).map((val, n) => (
            <Line.Segment
              key={`fwl-${n}`}
              point1={[n, Math.max(-2, Math.min(2, val))]}
              point2={[n + 1, Math.max(-2, Math.min(2, recurrencePoints.forward[n + 1]))]}
              color={Theme.red}
              opacity={0.7}
            />
          ))}
          {recurrencePoints.backward.map((val, n) => (
            <Point key={`bw-${n}`} x={n} y={val} color={Theme.green} />
          ))}
          <Text x={4.2} y={1.15} size={13} color={Theme.red}>
            红线：正向递推（误差按 5ⁿ 爆炸）
          </Text>
          <Text x={4.2} y={0.88} size={13} color={Theme.green}>
            绿点：反向递推（误差迅速衰减贴合真值）
          </Text>
        </Mafs>
      )}
    </DemoCard>
  );
}
