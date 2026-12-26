'use client';

// Adapted from Hand-Lettered Poster Preloader by @kedhareswer / 21st.dev.
import { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import './amour-sunrise-preloader.css';

export interface AmourPalette {
  paper: string;
  ink: string;
  sun: string;
  core: string;
  glow: string;
}

export interface AmourSunrisePreloaderProps {
  children?: ReactNode;
  progress?: number;
  loop?: boolean;
  durationMs?: number;
  word?: string;
  caption?: string;
  palette?: Partial<AmourPalette>;
  weight?: number;
  fan?: number;
  boil?: number;
  sway?: number;
  counter?: boolean;
  fontFamily?: string;
  height?: string;
  className?: string;
  onComplete?: () => void;
  bloomMs?: number;
  liftMs?: number;
  finishMark?: string;
}

// Single-stroke paths, with cap line at 12 and baseline at 88.
const glyphs: Record<string, [number, string]> = {
  ' ': [44, ''],
  A: [86,'M14 88 C20 62 30 30 43 12 C56 30 66 62 72 88 M27 62 Q43 60 60 62'],
  B: [74,'M17 88 V12 H35 C64 12 65 48 33 48 H17 H39 C70 48 70 88 37 88 H17'],
  C: [78,'M65 23 C58 15 50 12 42 12 C24 12 13 29 13 50 C13 72 25 88 43 88 Q58 88 67 76'],
  D: [82,'M17 88 V12 H33 C57 12 70 29 70 50 C70 72 56 88 33 88 H17'],
  E: [66,'M55 12 H17 V88 H56 M17 49 H47'],
  F: [62,'M53 12 H17 V88 M17 49 H45'],
  G: [84,'M67 24 C59 15 51 12 42 12 C24 12 13 29 13 50 C13 72 25 88 44 88 C61 88 71 77 71 60 V53 H47'],
  H: [80,'M15 12 V88 M65 12 V88 M15 50 H65'],
  I: [36,'M18 12 V88'], J: [62,'M49 12 V63 C49 91 20 97 12 73'],
  K: [76,'M17 12 V88 M61 12 L19 55 M31 44 L63 88'], L: [62,'M17 12 V88 H53'],
  M: [100,'M14 88 C15 62 17 34 21 13 L50 57 L79 13 C83 34 85 62 86 88'],
  N: [82,'M15 88 V13 L67 87 V12'], O: [88,'M44 12 C87 12 87 88 44 88 C1 88 1 12 44 12 Z'],
  P: [72,'M17 88 V12 H35 C68 12 67 56 35 56 H17'],
  Q: [88,'M44 12 C87 12 87 88 44 88 C1 88 1 12 44 12 Z M53 65 L77 89'],
  R: [76,'M17 88 V12 H35 C68 12 67 54 35 54 H19 M37 54 Q53 65 63 88'],
  S: [70,'M58 22 C43 4 14 11 14 30 C14 53 58 45 58 70 C58 91 24 94 12 76'],
  T: [76,'M12 14 Q38 12 64 14 M38 14 V88'], U: [80,'M14 12 V57 C14 98 66 98 66 57 V12'],
  V: [80,'M12 12 L40 88 L68 12'], W: [110,'M12 12 L30 88 L55 31 L80 88 L98 12'],
  X: [76,'M14 12 L62 88 M62 12 L14 88'], Y: [76,'M12 12 L38 50 L64 12 M38 50 V88'],
  Z: [72,'M14 13 H58 L14 87 H59'],
  '0': [70,'M35 12 C50 12 58 28 58 50 C58 72 50 88 35 88 C20 88 12 72 12 50 C12 28 20 12 35 12 Z'],
  '1': [50,'M14 27 L31 12 V88'], '2': [68,'M14 28 C16 18 24 12 34 12 C46 12 56 20 56 32 C56 46 44 56 14 88 H58'],
  '3': [66,'M14 20 C30 4 54 12 54 30 Q54 48 30 48 C68 48 63 88 32 88 Q20 88 12 78'],
  '4': [70,'M45 88 V12 L12 64 H60'], '5': [66,'M54 12 H21 L17 46 C22 42 28 40 34 40 C48 40 56 50 56 64 C56 78 46 88 32 88 Q20 88 12 78'],
  '6': [68,'M52 16 C26 1 12 24 12 54 C12 99 56 96 56 66 C56 41 26 35 12 60'],
  '7': [66,'M12 12 H56 L26 88'], '8': [66,'M33 48 C5 48 5 12 33 12 C59 12 59 48 33 48 C5 48 5 88 33 88 C64 88 64 48 33 48 Z'],
  '9': [68,'M56 40 C47 66 12 60 12 34 C12 5 56 1 56 44 Q56 98 14 82'],
  '%': [74,'M60 14 L14 86 M18 18 V21 M56 79 V82'], '!': [36,'M18 12 V60 M18 86 V88'],
  '?': [64,'M14 26 C20 4 51 10 51 29 C51 41 33 45 33 61 M33 86 V88'],
  '.': [36,'M18 86 V88'], ',': [36,'M19 84 L14 96'], "'": [32,'M16 12 V30'], '-': [60,'M14 52 H46'],
  '♥': [92,'M46 86 C30 72 12 58 12 36 C12 20 22 12 33 12 Q42 12 46 27 Q50 12 59 12 C70 12 80 20 80 36 C80 58 62 72 46 86 Z'],
  '★': [100,'M50 12 L59.4 37.1 L86.1 38.3 L65.2 54.9 L72.3 80.7 L50 66 L27.7 80.7 L34.8 54.9 L13.9 38.3 L40.6 37.1 Z'],
};

const clamp = (x: number) => Math.max(0, Math.min(1, x));
const lettersOf = (s: string) => Array.from(s.normalize('NFD').replace(/\p{M}/gu, '').toUpperCase(), c => glyphs[c] ?? glyphs[' ']);

// Pre-scale glyph geometry instead of using SVG scale() + non-scaling-stroke,
// which breaks pathLength/stroke-dasharray in Chromium when sx != sy.
function scalePath(d: string, sx: number, sy: number, ox: number, oy: number) {
  if (!d) return '';
  const tx = (x: number) => ((x + ox) * sx).toFixed(2);
  const ty = (y: number) => ((y + oy) * sy).toFixed(2);
  return d.replace(/([MLHVCQZ])([^MLHVCQZ]*)/g, (_, cmd: string, args: string) => {
    if (cmd === 'Z') return 'Z';
    const nums = args.trim().split(/[\s,]+/).filter(Boolean).map(Number);
    if (cmd === 'H') return 'H' + nums.map(tx).join(' ');
    if (cmd === 'V') return 'V' + nums.map(ty).join(' ');
    const out: string[] = [];
    for (let i = 0; i < nums.length; i += 2) {
      out.push(`${tx(nums[i])} ${ty(nums[i + 1])}`);
    }
    return cmd + out.join(' ');
  });
}

function poster(word: string, w: number, h: number, weight: number, fan: number) {
  const letters = lettersOf(word);
  const radius = Math.min(h * .57, w * (h > w ? .68 : .46));
  const scale = Math.min(w * (h > w ? .76 : .88) / letters.reduce((n, [width]) => n + width + 7, 0), h / 230);
  const stroke = 21 * scale * weight;
  let x = -letters.reduce((n, [width]) => n + width + 7, 0) * scale / 2;
  const rim = radius + Math.min(w, h) * .065;
  const paths = letters.map(([width, d]) => {
    const center = x + (width + 7) * scale / 2;
    x += (width + 7) * scale;
    const top = Math.max(h * .085, h - w * 1.47);
    const angle = Math.max(-.52, Math.min(.52, center / rim * .42 * fan));
    let foot = center;
    let y = 0;
    for (let i = 0; i < 5; i++) {
      const near = Math.max(0, Math.abs(foot) - width * scale * .43);
      y = h - Math.max(h * .08, Math.sqrt(Math.max(0, rim ** 2 - near ** 2)));
      foot = center - Math.tan(angle) * (y - top) / 2;
    }
    const sy = Math.min(scale * 5, (y - top) / (76 * Math.cos(angle)));
    return { d: scalePath(d, scale, sy, -width / 2, -88), foot: foot + w / 2, y, angle: angle * 180 / Math.PI };
  });
  return { paths, radius, stroke, cover: Math.hypot(w / 2, h) / radius + .1 };
}

function Counter({ value, r }: { value: number; r: number }) {
  const digits = lettersOf(`${value}%`);
  const scale = r * .24 / 76;
  let x = -digits.reduce((n, [width]) => n + width, 0) / 2;
  return <g transform={`translate(0 ${-r * .66}) scale(${scale})`} fill="none" stroke="currentColor" strokeWidth={17}>
    {digits.map(([width, d], i) => {
      const left = x;
      x += width;
      return <path key={i} transform={`translate(${left} -50)`} d={d} />;
    })}
  </g>;
}

export default function AmourSunrisePreloader({
  children, progress, loop = false, durationMs = 4200, word = 'AMOUR', caption = 'loading, with love',
  weight = 1, fan = 1, boil = 1, sway = 1, counter = true, palette, height = '100dvh',
  fontFamily = 'Georgia, Songti SC, serif', className = '', onComplete, bloomMs = 620, liftMs = 640, finishMark = '♥',
}: AmourSunrisePreloaderProps) {
  const colors = { paper: '#f4e7df', ink: '#0b215d', sun: '#2f5090', core: '#0f2662', glow: '#f4e7df', ...palette };
  const root = useRef<HTMLDivElement>(null);
  const uid = useId().replace(/[^\w-]/g, '');
  const [size, setSize] = useState({ w: 1280, h: 800 });
  const [phase, setPhase] = useState<'load' | 'bloom' | 'lift' | 'done'>('load');
  const [visibleProgress, setVisibleProgress] = useState(0);
  const [still, setStill] = useState(false);
  const target = useRef(progress);
  const complete = useRef(onComplete);
  useEffect(() => { target.current = progress; complete.current = onComplete; }, [progress, onComplete]);
  const { w, h } = size;
  const { paths, radius: r, stroke, cover } = useMemo(() => poster(word, w, h, weight, fan), [word, w, h, weight, fan]);

  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setStill(media.matches);
    update();
    media.addEventListener('change', update);
    const observer = new ResizeObserver(([{ contentRect: rect }]) => {
      if (rect.width && rect.height) setSize({ w: rect.width, h: rect.height });
    });
    const el = root.current;
    if (!el) return () => media.removeEventListener('change', update);
    observer.observe(el);
    return () => { observer.disconnect(); media.removeEventListener('change', update); };
  }, []);

  useEffect(() => {
    if (phase === 'done') return;
    if (phase !== 'load') {
      const timeout = setTimeout(() => {
        if (phase === 'bloom') setPhase('lift');
        else if (loop) { setVisibleProgress(0); target.current = 0; setPhase('load'); }
        else { setPhase('done'); complete.current?.(); }
      }, still ? 0 : phase === 'bloom' ? bloomMs : liftMs);
      return () => clearTimeout(timeout);
    }
    let id = 0;
    let current = 0;
    let lastShown = -1;
    const start = performance.now();
    let last = start;
    function draw(now: number) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const elapsed = (now - start) / Math.max(100, durationMs);
      const goal = target.current === undefined ? clamp(elapsed) : clamp(target.current / 100);
      if (still || target.current === undefined) {
        current = goal;
      } else if (goal >= 1 && current > 0.995) {
        current = 1;
      } else {
        current += (goal - current) * Math.min(1, dt * 14);
      }
      if (current !== lastShown) {
        lastShown = current;
        setVisibleProgress(current);
      }
      if (current === 1) setPhase('bloom');
      else id = requestAnimationFrame(draw);
    }
    id = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(id);
  }, [phase, durationMs, loop, still, bloomMs, liftMs]);

  if (phase === 'done') return children ?? null;
  const finished = phase !== 'load';
  return <div ref={root} className={`amr-root ${className}`} data-phase={phase}
    style={{ height, background: colors.paper, color: colors.glow, fontFamily,
      '--amr-cover': cover, '--amr-lift': `${liftMs}ms`, '--amr-bloom': `${bloomMs}ms`, '--amr-boil': `${boil * .55}deg`,
    } as CSSProperties}
    role="progressbar" aria-label={caption} aria-valuetext={`正在加载，${Math.round(visibleProgress * 100)}%`} aria-valuenow={Math.round(visibleProgress * 100)} aria-valuemin={0} aria-valuemax={100}>
    <svg viewBox={`0 0 ${w} ${h}`} aria-hidden="true" strokeLinecap="round" strokeLinejoin="round">
      <defs>
        <radialGradient id={uid + 'sun'}><stop stopColor={colors.core}/><stop offset="1" stopColor={colors.sun}/></radialGradient>
        <filter id={uid + 'paper'}><feTurbulence type="fractalNoise" baseFrequency=".82" numOctaves="2" stitchTiles="stitch"/></filter>
        <pattern id={uid + 'grain'} width="128" height="128" patternUnits="userSpaceOnUse"><rect width="128" height="128" filter={`url(#${uid}paper)`}/></pattern>
      </defs>
      <g fill="none" stroke={colors.ink}>
        {paths.map(({ d, foot, y, angle }, i) => {
          const lit = clamp(visibleProgress * paths.length - i);
          const completeStroke = still || lit >= 1;
          return <g key={i} transform={`translate(${foot} ${y}) rotate(${angle})`}>
            <g className="amr-letter" style={{ '--amr-sway': `${(i % 2 ? -1 : 1) * sway * 7}deg`, '--amr-delay': `${bloomMs * i / paths.length * .45}ms` } as CSSProperties}>
              <g className="amr-pen" style={{ animationDelay: `${-i * .13}s` }}>
                <path d={d} strokeWidth={stroke} pathLength={1}
                  strokeDasharray={completeStroke ? undefined : '1 2'}
                  strokeDashoffset={completeStroke ? 0 : 1 - lit}
                  opacity={still ? lit : Number(lit > 0)} />
              </g>
            </g>
          </g>;
        })}
      </g>
      <g transform={`translate(${w / 2} ${h + (still ? 0 : r * .18 * (1 - visibleProgress))})`}>
        <circle className="amr-disc" r={r} fill={`url(#${uid}sun)`}/>
        {finished ? <g className="amr-mark">
          {finishMark === '♥' ? <path d={glyphs['♥'][1]} transform={`translate(0 ${-r * .66}) scale(${r / 250}) translate(-46 -50)`} fill="currentColor"/>
            : finishMark === '★' ? <path d={glyphs['★'][1]} transform={`translate(0 ${-r * .66}) scale(${r / 260}) translate(-50 -48)`} fill="currentColor" stroke="currentColor" strokeWidth={5} strokeLinejoin="round"/>
            : <text textAnchor="middle" y={-r * .56} fontSize={r * .32} fill="currentColor">{finishMark}</text>}
        </g> : counter && <Counter value={Math.round(visibleProgress * 100)} r={r}/>}
        <text textAnchor="middle" y={-r * .40} fill="currentColor" letterSpacing=".08em" fontSize={Math.max(13, r * .071)}>{caption}</text>
      </g>
      <rect width="100%" height="100%" fill={`url(#${uid}grain)`} opacity=".13" pointerEvents="none"/>
    </svg>
  </div>;
}
