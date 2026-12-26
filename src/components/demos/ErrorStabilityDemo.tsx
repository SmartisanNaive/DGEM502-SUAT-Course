'use client';

import { useState } from 'react';
import { ErrorComparison } from './ErrorComparison';
import { DemoCard, DemoStat, DemoToggle } from './DemoCard';

const cancellation = Array.from({ length: 21 }, (_, i) => {
  const x = 10 ** (i / 5);
  const a = Math.sqrt(x + 1);
  const b = Math.sqrt(x);
  const reference = 1 / (a + b);
  const roundedA = Number(a.toPrecision(4));
  const roundedB = Number(b.toPrecision(4));
  const naive = roundedA - roundedB;
  const rational = 1 / (roundedA + roundedB);
  const errors: [number, number] = [Math.abs(naive - reference) / reference, Math.abs(rational - reference) / reference];
  return { label: String(Number(x.toPrecision(5))), reference, naive, rational, errors };
});

const integrals = [Math.log1p(0.2)];
for (let n = 1; n <= 8; n++) integrals.push(1 / n - 5 * integrals[n - 1]);
const subscripts = '₀₁₂₃₄₅₆₇₈';

export function ErrorStabilityDemo() {
  const [mode, setMode] = useState<'cancellation' | 'recurrence'>('cancellation');
  const [index, setIndex] = useState(10);
  const [step, setStep] = useState(8);
  const [perturbation, setPerturbation] = useState(0.01);
  const { reference, naive, rational, errors } = cancellation[index];
  // Propagate the starting perturbation analytically to avoid subtracting nearly equal values.
  const recurrence = integrals.map((_, k) => {
    const errors: [number, number] = [perturbation * 5 ** k, perturbation / 5 ** k];
    return { label: String(k), errors };
  });
  const sign = (-1) ** step;
  const forward = integrals[step] + sign * recurrence[step].errors[0];
  const backward = integrals[8 - step] + sign * recurrence[step].errors[1];

  return (
    <DemoCard
      title="误差传播与算法稳定性"
      description={
        mode === 'cancellation'
          ? '两个平方根各保留 4 位有效数字。比较直接相减 √(x+1) − √x 和有理化 1/(√(x+1) + √x) 的相对误差。'
          : 'Iₙ = 1/n − 5Iₙ₋₁。给 I₀ 和 I₈ 加上相同的扰动，正向每步将误差放大 5 倍，反向每步将误差缩小到 1/5。'
      }
      onReset={() => {
        setIndex(10);
        setStep(8);
        setPerturbation(0.01);
      }}
      controls={
        <>
          <DemoToggle
            value={mode}
            onChange={setMode}
            options={[
              { value: 'cancellation', label: '相近数相减' },
              { value: 'recurrence', label: '递推稳定性' },
            ]}
          />

          {mode === 'cancellation' ? (
            <label className="flex items-center gap-2">
              <span>x = {cancellation[index].label}</span>
              <input
                type="range"
                min={0}
                max={20}
                value={index}
                onChange={(e) => setIndex(Number(e.target.value))}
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
            <DemoStat label="高精度参考值">{reference.toExponential(4)}</DemoStat>
            <DemoStat label="直接相减">
              {naive.toExponential(4)} (相对误差 {(errors[0] * 100).toFixed(2)}%)
            </DemoStat>
            <DemoStat label="有理化改写">
              {rational.toExponential(4)} (相对误差 {(errors[1] * 100).toFixed(4)}%)
            </DemoStat>
          </>
        ) : (
          <>
            <DemoStat label="已递推步数">{step} / 8</DemoStat>
            <DemoStat label={`正向 I${subscripts[step]}`}>
              {forward.toPrecision(8)}
              <div className="font-normal text-fd-muted-foreground">参考值 {integrals[step].toPrecision(8)}</div>
            </DemoStat>
            <DemoStat label={`反向 I${subscripts[8 - step]}`}>
              {backward.toPrecision(8)}
              <div className="font-normal text-fd-muted-foreground">参考值 {integrals[8 - step].toPrecision(8)}</div>
            </DemoStat>
          </>
        )
      }
    >
      {mode === 'cancellation' ? (
        <ErrorComparison key={mode} samples={cancellation} names={['直接相减', '有理化']}
          xTitle="x（对数刻度）" yTitle="相对误差" powers={[0, -1, -2, -3, -4, -5, -6]}
          selected={index} onSelect={setIndex} />
      ) : (
        <ErrorComparison key={mode} samples={recurrence} names={['正向递推', '反向递推']}
          xTitle="递推步数" yTitle="绝对误差" powers={[5, 3, 1, -1, -3, -5, -7, -9]}
          selected={step} onSelect={setStep} />
      )}
    </DemoCard>
  );
}
