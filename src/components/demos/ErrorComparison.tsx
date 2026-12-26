import { useState } from 'react';
import { PaperDisclosure } from '@/components/ui/PaperDisclosure';

interface ErrorComparisonProps {
  samples: { label: string; errors: [number, number] }[];
  names: [string, string];
  xTitle: string;
  yTitle: string;
  powers: number[];
  selected: number;
  onSelect: (index: number) => void;
}

const colors = ['var(--mafs-orange)', 'var(--mafs-blue)'];
const superscripts = '⁰¹²³⁴⁵⁶⁷⁸⁹';
function powerLabel(power: number) {
  return '10' + Array.from(String(power), d => d === '-' ? '⁻' : superscripts[Number(d)]).join('');
}

// Both experiments sample evenly in screen space (log x for cancellation).
export function ErrorComparison({ samples, names, xTitle, yTitle, powers, selected, onSelect }: ErrorComparisonProps) {
  const [hover, setHover] = useState<number | null>(null);
  const active = hover ?? selected;
  const last = samples.length - 1;
  const top = powers[0];
  const bottom = powers[powers.length - 1];
  const x = (i: number) => `${(100 * i / last).toFixed(4)}%`;
  const y = (power: number) => `${(100 * (top - power) / (top - bottom)).toFixed(4)}%`;
  const readout = (i: number) => [samples[i].label, ...samples[i].errors.map(n =>
    n < 0.001 ? n.toExponential(4) : String(Number(n.toPrecision(5)))
  )];
  function nearestIndex(svg: SVGSVGElement, clientX: number) {
    const box = svg.getBoundingClientRect();
    return Math.max(0, Math.min(last, Math.round(last * (clientX - box.left) / box.width)));
  }
  const values = readout(active);

  return (
    <div className="bg-fd-card p-3 text-xs tabular-nums">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-medium">{yTitle}（对数刻度）</span>
        <span>{xTitle} = {values[0]}</span>
      </div>
      <div className="mt-2 flex flex-col gap-x-6 gap-y-1 sm:flex-row" role="status">
        {names.map((name, j) => (
          <span key={name} className="inline-flex min-w-40 items-center gap-1.5">
            <svg width="22" height="12" aria-hidden="true">
              <path d="M0 6H22" stroke={colors[j]} strokeWidth="2" strokeDasharray={j ? '5 3' : undefined} />
              {j ? <rect x="7" y="2" width="8" height="8" fill={colors[j]} /> : <circle cx="11" cy="6" r="4" fill={colors[j]} />}
            </svg>
            {name} <strong className="font-semibold">{values[j + 1]}</strong>
          </span>
        ))}
      </div>
      <div className="relative mt-5 mr-5 mb-7 ml-10 h-48 sm:mr-20 sm:h-56">
        {powers.map(power => (
          <div key={power} className="absolute w-full border-t border-fd-border" style={{ top: y(power) }}>
            <span className="absolute right-full -translate-y-1/2 pr-2 text-fd-muted-foreground">{powerLabel(power)}</span>
          </div>
        ))}
        {samples.map((sample, i) => i % (last / 4) === 0 && (
          <span key={i} className="absolute top-full mt-2 -translate-x-1/2 text-fd-muted-foreground" style={{ left: x(i) }}>{sample.label}</span>
        ))}
        {names.map((name, j) => (
          <span key={name} className="absolute left-full hidden -translate-y-1/2 pl-3 whitespace-nowrap sm:block"
            style={{ top: y(Math.log10(samples[last].errors[j])) }}>{name}</span>
        ))}
        <svg className="absolute inset-0 size-full touch-pan-y overflow-visible outline-offset-8 outline-fd-primary" role="slider" tabIndex={0}
          aria-label={xTitle} aria-valuemin={0} aria-valuemax={last} aria-valuenow={selected} aria-valuetext={samples[selected].label}
          onKeyDown={e => {
            const next = { ArrowRight: selected + 1, ArrowUp: selected + 1, ArrowLeft: selected - 1, ArrowDown: selected - 1, Home: 0, End: last }[e.key];
            if (next === undefined) return;
            e.preventDefault();
            setHover(null);
            onSelect(Math.max(0, Math.min(next, last)));
          }}
          onPointerMove={e => setHover(nearestIndex(e.currentTarget, e.clientX))}
          onPointerLeave={() => setHover(null)}
          onClick={e => {
            onSelect(nearestIndex(e.currentTarget, e.clientX));
            setHover(null);
          }}>
          <rect width="100%" height="100%" fill="transparent" className="cursor-crosshair" />
          <line x1={x(active)} x2={x(active)} y2="100%" stroke="currentColor" opacity="0.35" pointerEvents="none" />
          {colors.map((color, j) => (
            <g key={color} stroke={color} strokeWidth="2" pointerEvents="none">
              {samples.slice(1).map((sample, i) => (
                <line key={i} x1={x(i)} y1={y(Math.log10(samples[i].errors[j]))} x2={x(i + 1)} y2={y(Math.log10(sample.errors[j]))} strokeDasharray={j ? '5 3' : undefined} />
              ))}
              {samples.map((sample, i) => (
                <svg key={i} x={x(i)} y={y(Math.log10(sample.errors[j]))} width="1" height="1" overflow="visible">
                  <g fill={i === active ? color : 'var(--mafs-bg)'}>
                    {j ? <rect x="-3" y="-3" width="6" height="6" /> : <circle r={i === active ? 6 : 4} />}
                  </g>
                </svg>
              ))}
            </g>
          ))}
        </svg>
      </div>
      <div className="text-center text-fd-muted-foreground">{xTitle} · 点击选取或用方向键调整</div>
      <div className="mt-2 border-t border-fd-border pt-2">
        <PaperDisclosure title={`查看${yTitle}数据`}>
          <table className="w-full text-right">
            <thead><tr>{[xTitle, ...names].map(name => <th key={name}>{name}</th>)}</tr></thead>
            <tbody>{samples.map((sample, i) => (
              <tr key={sample.label} className={selected === i ? 'bg-fd-accent' : ''}>
                {readout(i).map((value, j) => <td key={j} className="py-1">{value}</td>)}
              </tr>
            ))}</tbody>
          </table>
        </PaperDisclosure>
      </div>
    </div>
  );
}
