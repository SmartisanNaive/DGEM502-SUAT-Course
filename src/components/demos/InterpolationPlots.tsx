'use client';

import { useMemo, useState } from 'react';
import { Coordinates, Line, Mafs, Plot, Point, Theme } from 'mafs';
import { DemoCard, DemoStat, DemoToggle } from './DemoCard';

const BASIS_NODES = [-1, 0.2, 1] as const;
const BASIS_VALUES = [0.6, 1.1, -0.3] as const;
const BASIS_COLORS = [Theme.blue, Theme.orange, Theme.green] as const;

function lagrangeBasis(xs: readonly number[], i: number, x: number): number {
  let prod = 1;
  for (let j = 0; j < xs.length; j++) {
    if (j !== i) prod *= (x - xs[j]) / (xs[i] - xs[j]);
  }
  return prod;
}

/**
 * Interactive visual explanation of Lagrange basis functions as "unit switches"
 * that equal 1 at their own node and 0 at every other node.
 */
export function LagrangeBasisPlot() {
  const [focus, setFocus] = useState<'all' | '0' | '1' | '2'>('all');
  const [showSum, setShowSum] = useState(false);

  const combined = (x: number) =>
    BASIS_NODES.reduce((sum, _, i) => sum + BASIS_VALUES[i] * lagrangeBasis(BASIS_NODES, i, x), 0);

  return (
    <DemoCard
      title="Lagrange 基函数：为什么像“开关”？"
      description="节点 x₀ = −1, x₁ = 0.2, x₂ = 1。每个基函数 lᵢ(x) 在自己节点处等于 1，在其余节点处全为 0，加权求和即可穿过所有样本点。"
      onReset={() => {
        setFocus('all');
        setShowSum(false);
      }}
      controls={
        <>
          <DemoToggle
            value={focus}
            onChange={setFocus}
            options={[
              { value: 'all', label: '全部基函数' },
              { value: '0', label: '只看 l₀(x)' },
              { value: '1', label: '只看 l₁(x)' },
              { value: '2', label: '只看 l₂(x)' },
            ]}
          />
          <label className="inline-flex cursor-pointer items-center gap-1.5">
            <input
              type="checkbox"
              checked={showSum}
              onChange={(e) => setShowSum(e.target.checked)}
              className="accent-fd-primary"
            />
            <span>叠加加权组合 p₂(x) = Σ fᵢlᵢ(x)</span>
          </label>
        </>
      }
      stats={
        <>
          <DemoStat label="开关性质">lᵢ(xᵢ) = 1，lᵢ(xⱼ) = 0 (j ≠ i)</DemoStat>
          <DemoStat label="基函数之和" tone="primary">l₀(x) + l₁(x) + l₂(x) ≡ 1</DemoStat>
          <DemoStat label="示例节点值">f = (0.6, 1.1, −0.3)</DemoStat>
        </>
      }
    >
      <Mafs height={270} viewBox={{ x: [-1.35, 1.35], y: [-0.65, 1.45] }}>
        <Coordinates.Cartesian />
        <Line.Segment point1={[-1.35, 1]} point2={[1.35, 1]} color={Theme.indigo} style="dashed" opacity={0.35} />
        {BASIS_NODES.map((xi, i) => {
          const active = focus === 'all' || focus === String(i);
          return (
            <Plot.OfX
              key={i}
              y={(x) => (x >= -1.2 && x <= 1.2 ? lagrangeBasis(BASIS_NODES, i, x) : NaN)}
              color={BASIS_COLORS[i]}
              weight={active ? 2.5 : 1.2}
              opacity={active ? 0.95 : 0.16}
            />
          );
        })}
        {focus !== 'all' &&
          BASIS_NODES.map((xj, j) => (
            <Point
              key={j}
              x={xj}
              y={j === Number(focus) ? 1 : 0}
              color={BASIS_COLORS[Number(focus)]}
            />
          ))}
        {showSum && (
          <>
            <Plot.OfX
              y={(x) => (x >= -1.2 && x <= 1.2 ? combined(x) : NaN)}
              color={Theme.red}
              weight={2.8}
            />
            {BASIS_NODES.map((xi, i) => (
              <Point key={`sum-${i}`} x={xi} y={BASIS_VALUES[i]} color={Theme.red} />
            ))}
          </>
        )}
      </Mafs>
    </DemoCard>
  );
}

/**
 * Compares the node polynomial ω_{n+1}(x) for equidistant vs Chebyshev nodes
 * so students see why Chebyshev clustering near ±1 flattens the error bound.
 */
export function OmegaComparePlot() {
  const [degree, setDegree] = useState(6);
  const [mode, setMode] = useState<'both' | 'chebyshev' | 'equidistant'>('both');

  const { eqNodes, chNodes, eqMax, chMax, chebBound } = useMemo(() => {
    const eq: number[] = [];
    const ch: number[] = [];
    for (let i = 0; i <= degree; i++) {
      eq.push(-1 + (2 * i) / degree);
      ch.push(Math.cos(((2 * i + 1) * Math.PI) / (2 * degree + 2)));
    }
    const evalOmega = (xs: number[], x: number) => xs.reduce((p, xi) => p * (x - xi), 1);
    let mEq = 0;
    let mCh = 0;
    for (let k = 0; k <= 400; k++) {
      const x = -1 + (2 * k) / 400;
      mEq = Math.max(mEq, Math.abs(evalOmega(eq, x)));
      mCh = Math.max(mCh, Math.abs(evalOmega(ch, x)));
    }
    return {
      eqNodes: eq,
      chNodes: ch,
      eqMax: mEq,
      chMax: mCh,
      chebBound: 2 ** -degree,
    };
  }, [degree]);

  const omegaEq = (x: number) =>
    x >= -1.03 && x <= 1.03 ? eqNodes.reduce((p, xi) => p * (x - xi), 1) : NaN;
  const omegaCh = (x: number) =>
    x >= -1.03 && x <= 1.03 ? chNodes.reduce((p, xi) => p * (x - xi), 1) : NaN;

  const ySpan = Math.max(chebBound * 3.5, Math.min(eqMax * 1.25, 0.28));

  return (
    <DemoCard
      title="节点多项式 ωₙ₊₁(x) 对比：等距节点为什么两端翘起？"
      description="插值余项里有一项 ∏(x − xᵢ)。拖动次数 n，观察等距节点在两端 ±1 附近剧烈放大，而 Chebyshev 节点把所有波峰压成等高。"
      onReset={() => {
        setDegree(6);
        setMode('both');
      }}
      controls={
        <>
          <DemoToggle
            value={mode}
            onChange={setMode}
            options={[
              { value: 'both', label: '叠加对比' },
              { value: 'equidistant', label: '仅等距节点' },
              { value: 'chebyshev', label: '仅 Chebyshev' },
            ]}
          />
          <label className="flex items-center gap-2">
            <span>次数 n = {degree}（{degree + 1} 个节点）</span>
            <input
              type="range"
              min={3}
              max={10}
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
          <DemoStat label="等距节点 max|ωₙ₊₁|" tone="warn">{eqMax.toExponential(2)}</DemoStat>
          <DemoStat label="Chebyshev max|ωₙ₊₁|" tone="primary">{chMax.toExponential(2)}</DemoStat>
          <DemoStat label="理论极小上界 2⁻ⁿ">{chebBound.toExponential(2)}（缩小 {(eqMax / chMax).toFixed(1)}×）</DemoStat>
        </>
      }
    >
      <Mafs height={270} preserveAspectRatio={false} viewBox={{ x: [-1.18, 1.18], y: [-ySpan, ySpan] }}>
        <Coordinates.Cartesian />
        <Line.Segment point1={[-1, chebBound]} point2={[1, chebBound]} color={Theme.blue} style="dashed" opacity={0.45} />
        <Line.Segment point1={[-1, -chebBound]} point2={[1, -chebBound]} color={Theme.blue} style="dashed" opacity={0.45} />
        {mode !== 'chebyshev' && <Plot.OfX y={omegaEq} color={Theme.orange} weight={2.2} />}
        {mode !== 'equidistant' && <Plot.OfX y={omegaCh} color={Theme.blue} weight={2.4} />}
        {mode !== 'equidistant' && chNodes.map((xi, i) => <Point key={`ch-${i}`} x={xi} y={0} color={Theme.blue} />)}
        {mode === 'equidistant' && eqNodes.map((xi, i) => <Point key={`eq-${i}`} x={xi} y={0} color={Theme.orange} />)}
      </Mafs>
    </DemoCard>
  );
}
