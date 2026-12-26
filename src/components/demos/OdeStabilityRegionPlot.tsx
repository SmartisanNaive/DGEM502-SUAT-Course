'use client';

import { useMemo, useState } from 'react';
import { Circle, Coordinates, Line, Mafs, Plot, Polygon, Theme, useMovablePoint } from 'mafs';
import { DemoCard, DemoStat, DemoToggle } from './DemoCard';

function cAbs(re: number, im: number) {
  return Math.hypot(re, im);
}

// Compute boundary of |1 + z + z^2/2| = 1 in the complex plane via polar sweep around (-1, 0) or root finding
function improvedEulerRegion(): [number, number][] {
  const pts: [number, number][] = [];
  // Scan angles around (-1, 0) and solve |1 + z + z^2/2| = 1 radially by bisection
  const cx = -1;
  const cy = 0;
  for (let i = 0; i < 96; i++) {
    const theta = (2 * Math.PI * i) / 96;
    const dx = Math.cos(theta);
    const dy = Math.sin(theta);
    let lo = 0.01;
    let hi = 2.6;
    for (let iter = 0; iter < 24; iter++) {
      const mid = (lo + hi) / 2;
      const re = cx + mid * dx;
      const im = cy + mid * dy;
      const z2Re = re * re - im * im;
      const z2Im = 2 * re * im;
      const rMag = cAbs(1 + re + 0.5 * z2Re, im + 0.5 * z2Im);
      if (rMag <= 1) lo = mid;
      else hi = mid;
    }
    pts.push([cx + lo * dx, cy + lo * dy]);
  }
  return pts;
}

/**
 * Visualizes ODE absolute stability regions |R(z)| < 1 in the complex z = hλ plane
 * and amplification factor |R(x)| along the negative real axis.
 */
export function OdeStabilityRegionPlot() {
  const [view, setView] = useState<'plane' | 'real'>('plane');
  const probe = useMovablePoint([-1.2, 0.0], {
    constrain: ([x, y]) => [
      Math.max(-3.1, Math.min(1.8, x)),
      view === 'real' ? 0 : Math.max(-2.2, Math.min(2.2, y)),
    ],
  });

  const heunPoly = useMemo(() => improvedEulerRegion(), []);

  const [zx, zy] = probe.point;
  const zyUse = view === 'real' ? 0 : zy;

  const rEuler = cAbs(1 + zx, zyUse);
  const z2Re = zx * zx - zyUse * zyUse;
  const z2Im = 2 * zx * zyUse;
  const rHeun = cAbs(1 + zx + 0.5 * z2Re, zyUse + 0.5 * z2Im);
  const rBack = 1 / Math.max(1e-6, cAbs(1 - zx, -zyUse));
  const rTrap = cAbs(1 + 0.5 * zx, 0.5 * zyUse) / Math.max(1e-6, cAbs(1 - 0.5 * zx, -0.5 * zyUse));

  return (
    <DemoCard
      title="绝对稳定域 |R(z)| < 1：平面图与实轴放大因子曲线"
      description={
        view === 'plane'
          ? '复平面 z = hλ（横轴实部，纵轴虚部）。橙圆是显式欧拉，蓝域是改进欧拉；隐式梯形覆盖整个左半平面，后退欧拉覆盖绿圆外部（含整个左半平面）。拖动探针点比较四种方法的 |R(z)|。'
          : '只看负实轴 z = hλ ≤ 0 时，虚线 y = 1 是稳定门槛。显式欧拉与改进欧拉都在 z = −2 处穿过 1，所以实负特征值下两者的稳定区间同为 (−2, 0)。'
      }
      onReset={() => {
        setView('plane');
        probe.setPoint([-1.2, 0]);
      }}
      controls={
        <DemoToggle
          value={view}
          onChange={(next) => {
            setView(next);
            if (next === 'real') probe.setPoint([Math.min(0.3, Math.max(-3.0, zx)), 0]);
          }}
          options={[
            { value: 'plane', label: '复平面稳定域 |R(z)|<1' },
            { value: 'real', label: '实轴 |R(x)| 曲线' },
          ]}
        />
      }
      stats={
        <>
          <DemoStat label={`探针 z = ${zx.toFixed(2)}${view === 'plane' && zyUse !== 0 ? ` ${zyUse >= 0 ? '+' : '−'} ${Math.abs(zyUse).toFixed(2)}i` : ''}`}>
            显式欧拉 |R| = {rEuler.toFixed(3)}（{rEuler < 1 ? '稳定' : '发散'}）
          </DemoStat>
          <DemoStat label="改进欧拉（2 阶显式）" tone={rHeun < 1 ? 'primary' : 'warn'}>
            |R| = {rHeun.toFixed(3)}（{rHeun < 1 ? '稳定' : '发散'}）
          </DemoStat>
          <DemoStat label="后退欧拉 / 隐式梯形" tone="primary">
            {rBack.toFixed(3)} / {rTrap.toFixed(3)}
          </DemoStat>
        </>
      }
    >
      {view === 'plane' ? (
        <Mafs height={290} viewBox={{ x: [-3.3, 2.2], y: [-2.3, 2.3] }}>
          <Coordinates.Cartesian />
          {/* Left half-plane: Trapezoidal stable region Re(z) < 0 */}
          <Polygon
            points={[[-4, -3], [0, -3], [0, 3], [-4, 3]]}
            color={Theme.indigo}
            fillOpacity={0.08}
            strokeOpacity={0}
          />
          {/* Improved Euler stable region */}
          <Polygon points={heunPoly} color={Theme.blue} fillOpacity={0.18} weight={2} />
          {/* Explicit Euler stable disk |1 + z| < 1 */}
          <Circle center={[-1, 0]} radius={1} color={Theme.orange} fillOpacity={0.22} weight={2.2} />
          {/* Backward Euler unstable disk |1 - z| < 1 (outside is stable) */}
          <Circle
            center={[1, 0]}
            radius={1}
            color={Theme.green}
            fillOpacity={0.12}
            strokeStyle="dashed"
            weight={2}
          />
          {probe.element}
        </Mafs>
      ) : (
        <Mafs height={280} viewBox={{ x: [-3.2, 0.5], y: [-0.15, 2.25] }}>
          <Coordinates.Cartesian />
          <Line.Segment point1={[-3.2, 1]} point2={[0.5, 1]} color={Theme.indigo} style="dashed" weight={1.8} />
          <Line.Segment point1={[-2, 0]} point2={[-2, 1]} color={Theme.indigo} style="dashed" opacity={0.4} />
          <Plot.OfX y={(x) => Math.abs(1 + x)} color={Theme.orange} weight={2.2} />
          <Plot.OfX y={(x) => Math.abs(1 + x + 0.5 * x * x)} color={Theme.blue} weight={2.2} />
          <Plot.OfX y={(x) => (x < 0.9 ? 1 / Math.abs(1 - x) : NaN)} color={Theme.green} weight={2} />
          <Plot.OfX y={(x) => (x < 1.9 ? Math.abs((1 + 0.5 * x) / (1 - 0.5 * x)) : NaN)} color={Theme.red} style="dashed" weight={1.8} />
          {probe.element}
        </Mafs>
      )}
    </DemoCard>
  );
}
