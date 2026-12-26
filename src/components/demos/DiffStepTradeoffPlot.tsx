'use client';

import { useState } from 'react';
import { DemoCard, DemoStat, DemoToggle } from './DemoCard';
import { ErrorComparison } from './ErrorComparison';

// Sample step sizes h = 10^{-1}, 10^{-1.5}, ..., 10^{-8} in single-precision-like 7-digit arithmetic.
const ROUND_EPS = 1e-7;
const X0 = 1.0;
const D1 = Math.cos(X0);
const D2 = Math.abs(-Math.sin(X0));
const D3 = Math.abs(-Math.cos(X0));

const samples = Array.from({ length: 15 }, (_, i) => {
  const power = -1 - i * 0.5;
  const h = 10 ** power;
  // Theoretical error = truncation + roundoff/h, avoiding jitter from specific binary rounding coincidences
  const forwardErr = 0.5 * D2 * h + (2 * ROUND_EPS) / h;
  const centralErr = (D3 * h * h) / 6 + ROUND_EPS / h;
  return {
    label: `10^${power}`,
    h,
    errors: [forwardErr, centralErr] as [number, number],
  };
});

/**
 * Visualizes the classic U-shaped / V-shaped error tradeoff in numerical differentiation
 * as step size h shrinks from 10^-1 down to 10^-8.
 */
export function DiffStepTradeoffPlot() {
  const [selected, setSelected] = useState(5);
  const [unitMode, setUnitMode] = useState<'both' | 'info'>('both');
  const current = samples[selected];

  const exactForward = Math.abs((Number(Math.sin(X0 + current.h).toPrecision(7)) - Number(Math.sin(X0).toPrecision(7))) / current.h - D1);
  const exactCentral = Math.abs((Number(Math.sin(X0 + current.h).toPrecision(7)) - Number(Math.sin(X0 - current.h).toPrecision(7))) / (2 * current.h) - D1);

  return (
    <DemoCard
      title="数值微分的步长矛盾：为什么 h 不是越小越好？"
      description="在约 7 位有效数字（ε ≈ 10⁻⁷）下估计 sin(x) 在 x₀ = 1 处的导数。右侧由截断误差主导，左侧为相近数相减除以极小步长 h 所引发的舍入误差急剧放大。"
      onReset={() => setSelected(5)}
      controls={
        <>
          <DemoToggle
            value={unitMode}
            onChange={setUnitMode}
            options={[
              { value: 'both', label: '理论误差包络' },
              { value: 'info', label: '7 位浮点实测参考' },
            ]}
          />
          <span className="text-fd-muted-foreground">
            当前步长 h = 10^{(-1 - selected * 0.5).toFixed(1)}（点击曲线可切换）
          </span>
        </>
      }
      stats={
        <>
          <DemoStat label="向前差商最优步长">h* ≈ √ε ≈ 3×10⁻⁴（截断 ∝ h）</DemoStat>
          <DemoStat label="中心差商最优步长" tone="primary">h* ≈ ∛ε ≈ 5×10⁻³（截断 ∝ h²）</DemoStat>
          <DemoStat label={unitMode === 'both' ? '当前包络误差（前 / 中）' : '7 位有效数字实测误差'}>
            {unitMode === 'both'
              ? `${current.errors[0].toExponential(2)} / ${current.errors[1].toExponential(2)}`
              : `${exactForward.toExponential(2)} / ${exactCentral.toExponential(2)}`}
          </DemoStat>
        </>
      }
    >
      <ErrorComparison
        samples={samples}
        names={['向前差商 O(h)', '中心差商 O(h²)']}
        xTitle="步长 h（从左到右越来越小）"
        yTitle="总误差估计"
        powers={[0, -1, -2, -3, -4, -5, -6]}
        selected={selected}
        onSelect={setSelected}
      />
    </DemoCard>
  );
}
