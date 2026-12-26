'use client';

import { useState } from 'react';
import { Line, Point, Theme } from 'mafs';
import { CurveComparison } from './PlotFrame';
import { DemoCard, DemoStat, DemoToggle } from './DemoCard';

/**
 * Compares L_inf best uniform linear approximation (x - 1/8) vs L_2 least-squares
 * linear approximation (x - 1/6) to f(x) = x^2 on [0, 1], illustrating equioscillation.
 */
export function BestApproxComparePlot() {
  const [mode, setMode] = useState<'both' | 'linf' | 'l2'>('both');
  const [offset, setOffset] = useState(-0.125);

  const f = (x: number) => x * x;
  const pInf = (x: number) => x - 1 / 8;
  const pL2 = (x: number) => x - 1 / 6;
  const pCustom = (x: number) => x + offset;

  const approximation = mode === 'both' ? pInf : mode === 'linf' ? pCustom : pL2;

  const maxErrCustom = Math.max(
    Math.abs(f(0) - pCustom(0)),
    Math.abs(f(0.5) - pCustom(0.5)),
    Math.abs(f(1) - pCustom(1)),
  );
  // ∫_0^1 (x^2 - (x + b))^2 dx = 1/5 - 1/2 - 2b/3 + 1/3 + b + b^2 = 1/30 + b/3 + b^2
  const l2ErrCustom = Math.sqrt(1 / 30 + offset / 3 + offset * offset);

  return (
    <DemoCard
      title="最佳一致逼近 vs 最佳平方逼近：用直线逼近 [0, 1] 上的 x²"
      description="固定斜率为 1，拖动截距 b：调到 b = −1/8 = −0.125 时，x = 0, 0.5, 1 三处误差绝对值全相等（±0.125 交错定理），最坏点误差最小；调到 b = −1/6 ≈ −0.167 时，整体平方平均误差最小。"
      onReset={() => {
        setMode('both');
        setOffset(-0.125);
      }}
      controls={
        <>
          <DemoToggle
            value={mode}
            onChange={setMode}
            options={[
              { value: 'both', label: '对比 L∞ 与 L₂' },
              { value: 'linf', label: '调节直线 b 找交错' },
              { value: 'l2', label: '仅看 L₂ 最优' },
            ]}
          />
          {mode === 'linf' && (
            <label className="flex items-center gap-2">
              <span>截距 b = {offset.toFixed(3)}</span>
              <input
                type="range"
                min={-0.25}
                max={0.0}
                step={0.005}
                value={offset}
                onChange={(e) => setOffset(Number(e.target.value))}
                className="w-28 accent-fd-primary"
              />
            </label>
          )}
        </>
      }
      stats={
        mode === 'linf' ? (
          <>
            <DemoStat label="三点误差 (x=0 / 0.5 / 1)">
              {(f(0) - pCustom(0)).toFixed(3)} / {(f(0.5) - pCustom(0.5)).toFixed(3)} / {(f(1) - pCustom(1)).toFixed(3)}
            </DemoStat>
            <DemoStat label="最大误差 ‖f − p‖∞" tone={Math.abs(offset + 0.125) < 0.008 ? 'primary' : 'warn'}>
              {maxErrCustom.toFixed(4)}（最低 0.1250）
            </DemoStat>
            <DemoStat label="误差范数 ‖f − p‖₂">{l2ErrCustom.toFixed(4)}</DemoStat>
          </>
        ) : (
          <>
            <DemoStat label="最佳一致逼近 p∞(x) = x − 1/8" tone="primary">
              max|e| = 0.1250（三处正负交替）
            </DemoStat>
            <DemoStat label="最佳平方逼近 p₂(x) = x − 1/6">
              ‖e‖₂ = 0.0745（端点误差 0.1667）
            </DemoStat>
            <DemoStat label="几何规律">一致逼近压低最大偏差，平方逼近最小化均方误差</DemoStat>
          </>
        )
      }
    >
      <CurveComparison domain={[0, 1]} x={[-0.08, 1.08]} y={[-0.34, 1.1]} dx={0.25} dy={0.25}
        curves={[
          { label: 'f(x) = x²', fn: f, color: Theme.blue },
          ...(mode === 'l2' ? [] : [{ label: mode === 'both' ? '一致逼近 x − 1/8' : '直线 x + b', fn: mode === 'both' ? pInf : pCustom, color: Theme.orange }]),
          ...(mode === 'linf' ? [] : [{ label: '平方逼近 x − 1/6', fn: pL2, color: Theme.green, dashed: true }]),
        ]}>
        {[0, 0.5, 1].map(x => (
          <Line.Segment key={x} point1={[x, f(x)]} point2={[x, approximation(x)]}
            color={mode === 'l2' ? Theme.green : Theme.orange} />
        ))}
        {mode === 'linf' && [0, 0.5, 1].map(x => <Point key={x} x={x} y={pCustom(x)} color={Theme.orange} />)}
      </CurveComparison>
    </DemoCard>
  );
}
