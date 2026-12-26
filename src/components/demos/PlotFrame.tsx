'use client';

import { Coordinates, Mafs, Plot, Line, Point, useTransformContext } from 'mafs';
import { useState, type ReactNode } from 'react';

type Interval = [number, number];
type FrameProps = {
  x: Interval;
  y: Interval;
  dx?: number;
  dy?: number;
  equal?: boolean;
  children: ReactNode;
};

export function paddedRange(low: number, high: number): Interval {
  const margin = Math.max(0.1, (high - low) * 0.12);
  return [low - margin, high + margin];
}

// Keep small errors and large divergent iterates on a readable grid.
function spacing([lo, hi]: Interval) {
  const step = (hi - lo) / 7;
  const unit = 10 ** Math.floor(Math.log10(step));
  return (step <= unit ? 1 : step <= 2 * unit ? 2 : step <= 5 * unit ? 5 : 10) * unit;
}

const tick = (v: number) => String(Number(v.toPrecision(4)));

function Grid({ dx, dy }: { dx: number; dy: number }) {
  const { viewTransform: [scaleX, , , , scaleY] } = useTransformContext();
  // Leave room for decimal labels when the reading column is narrow.
  const xStep = dx * Math.max(1, Math.ceil(42 / (dx * Math.abs(scaleX || 1))));
  const yStep = dy * Math.max(1, Math.ceil(28 / (dy * Math.abs(scaleY || 1))));
  return <Coordinates.Cartesian xAxis={{ lines: xStep, labels: tick }} yAxis={{ lines: yStep, labels: tick }} />;
}

export function PlotFrame({ x, y, dx = spacing(x), dy = spacing(y), equal, children }: FrameProps) {
  return (
    <Mafs height={equal ? 360 : 330} pan={false} preserveAspectRatio={equal ? 'contain' : false}
      viewBox={{ x, y, padding: 0 }}>
      <Grid dx={dx} dy={dy} />
      {children}
    </Mafs>
  );
}

export type Curve = { label: string; fn: (x: number) => number; color: string; dashed?: boolean; reference?: boolean };

// The readout, table and paths use the same functions and exact interval endpoints.
export function CurveComparison({ domain, curves, children, ...frame }: FrameProps & {
  domain: Interval;
  curves: Curve[];
}) {
  const [probe, setProbe] = useState<number | null>(null);
  const [lo, hi] = domain;
  const digits = (x: number) => Number(x.toFixed(4));
  return <>
    <div className="flex flex-wrap gap-x-4 gap-y-1 px-3 py-2 text-xs">
      {curves.map(c => <span key={c.label} className="inline-flex items-center gap-1.5">
        <span className="w-5 border-t-2" style={{ borderColor: c.color, borderStyle: c.dashed ? 'dashed' : 'solid' }} />
        {c.label}
      </span>)}
    </div>
    <div className="relative cursor-crosshair touch-pan-y focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-fd-primary" role="slider" aria-label="读取曲线值" tabIndex={0}
      aria-valuemin={lo} aria-valuemax={hi} aria-valuenow={probe ?? lo}
      aria-valuetext={`横坐标 ${probe ?? lo}，` + curves.map(c => `${c.label} ${digits(c.fn(probe ?? lo))}`).join('，')}
      onPointerMove={event => {
        const rect = event.currentTarget.getBoundingClientRect();
        const x = frame.x[0] + (event.clientX - rect.left) / rect.width * (frame.x[1] - frame.x[0]);
        setProbe(Math.max(lo, Math.min(hi, digits(x))));
      }}
      onPointerLeave={() => setProbe(null)} onBlur={() => setProbe(null)}
      onFocus={() => setProbe(v => v ?? lo)}
      onKeyDown={event => {
        const step = (hi - lo) / 100;
        const x = probe ?? lo;
        const keys: Record<string, number> = { ArrowLeft: x-step, ArrowDown: x-step, ArrowRight: x+step, ArrowUp: x+step, Home: lo, End: hi };
        if (!Object.hasOwn(keys, event.key)) return;
        event.preventDefault();
        setProbe(Math.max(lo, Math.min(hi, digits(keys[event.key]))));
      }}>
      <PlotFrame {...frame}>
        {curves.map(c => <Plot.OfX key={c.label} domain={domain} y={c.fn} color={c.color} weight={c.reference ? 1.4 : 2.4} opacity={c.reference ? 0.35 : 1} style={c.dashed ? 'dashed' : 'solid'} />)}
        {children}
        {probe !== null && <>
          <Line.Segment point1={[probe, frame.y[0]]} point2={[probe, frame.y[1]]} opacity={0.45} style="dashed" />
          {curves.map(c => <Point key={c.label} x={probe} y={c.fn(probe)} color={c.color} />)}
        </>}
      </PlotFrame>
      {probe !== null && <div className="pointer-events-none absolute top-2 rounded-md border border-fd-border bg-fd-card px-2 py-1 text-xs tabular-nums"
        style={probe > (lo + hi) / 2 ? { left: 8 } : { right: 8 }}>
        横坐标 {probe}
        {curves.map(c => <div key={c.label}>{c.label}　{digits(c.fn(probe))}</div>)}
      </div>}
    </div>
    <details className="border-t border-fd-border px-3 py-2 text-xs">
      <summary className="cursor-pointer text-fd-muted-foreground">查看采样值</summary>
      <div className="overflow-x-auto"><table className="w-full whitespace-nowrap text-right tabular-nums">
        <thead><tr><th>横坐标</th>{curves.map(c => <th key={c.label}>{c.label}</th>)}</tr></thead>
        <tbody>{Array.from({length: 9}, (_, i) => {
          const x = lo + (hi - lo) * i / 8;
          return <tr key={i}><th>{x}</th>{curves.map(c => <td key={c.label}>{digits(c.fn(x))}</td>)}</tr>;
        })}</tbody>
      </table></div>
    </details>
  </>;
}
