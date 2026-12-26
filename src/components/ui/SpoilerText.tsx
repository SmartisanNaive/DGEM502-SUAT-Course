'use client';

/*
 * Adapted from KokonutUI Spoiler Text (MIT License, Copyright (c) 2025 kokonutUI)
 * Extended to measure individual characters and leaf KaTeX symbols in block mode
 * so each word, character, and math symbol is veiled individually.
 */

import {
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import {cn} from '@/lib/cn';

export interface SpoilerProps {
  children: ReactNode;
  /** Controlled state. Leave it out and the spoiler keeps its own. */
  revealed?: boolean;
  defaultRevealed?: boolean;
  onRevealedChange?: (revealed: boolean) => void;
  /** Use block layout for multi-paragraph content, display math, or tables. */
  block?: boolean;
  /** What screen readers hear while the content is hidden. */
  label?: string;
  className?: string;
}

const INLINE_DENSITY = 1 / 6;
const BLOCK_DENSITY = 1 / 5;
const INLINE_MAX_SPECKS = 2400;
const BLOCK_MAX_SPECKS = 6000;
const DRIFT = 7;
const WAVE_MS = 520;
const FADE_MS = 360;
const THROW = 70;

interface Speck {
  x: number;
  y: number;
  vx: number;
  vy: number;
  phase: number;
  rate: number;
  size: number;
  box: number;
  hit: number;
}

interface Box {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

interface Frame {
  now: number;
  dt: number;
  wave: {x: number; y: number; start: number} | null;
  radius: number;
  boxes: Box[];
  reduced: boolean;
}

function farthestCorner(at: {x: number; y: number}, w: number, h: number) {
  return Math.max(
    Math.hypot(at.x, at.y),
    Math.hypot(w - at.x, at.y),
    Math.hypot(at.x, h - at.y),
    Math.hypot(w - at.x, h - at.y),
  );
}

function union(rects: DOMRect[]): Box {
  return {
    left: Math.min(...rects.map(r => r.left)),
    top: Math.min(...rects.map(r => r.top)),
    right: Math.max(...rects.map(r => r.right)),
    bottom: Math.max(...rects.map(r => r.bottom)),
  };
}

const SKIP_KATEX_CLASSES = ['strut', 'pstrut', 'mspace', 'nulldelimiter', 'katex-mathml'];

/**
 * Collects tight bounding boxes for every non-whitespace character and every
 * visible leaf math glyph/bar/radical inside a block container.
 */
function gatherCharRects(root: HTMLElement): DOMRect[] {
  const rects: DOMRect[] = [];
  const rootRect = root.getBoundingClientRect();
  const range = document.createRange();

  const pushClamped = (left: number, top: number, right: number, bottom: number) => {
    const l = rootRect.width > 0 ? Math.max(left, rootRect.left) : left;
    const r = rootRect.width > 0 ? Math.min(right, rootRect.right) : right;
    if (r > l && bottom > top) {
      rects.push(new DOMRect(l, top, r - l, bottom - top));
    }
  };

  function walk(node: Node, insideKatex: boolean) {
    if (node.nodeType === Node.ELEMENT_NODE) {
      const el = node as Element;
      if (SKIP_KATEX_CLASSES.some(cls => el.classList.contains(cls))) {
        return;
      }
      const inMath = insideKatex || el.classList.contains('katex');

      if (inMath && el.tagName.toLowerCase() === 'svg') {
        const rect = el.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          pushClamped(rect.left, rect.top, rect.right, rect.bottom);
        }
        return;
      }

      if (inMath && el.classList.contains('frac-line')) {
        const rect = el.getBoundingClientRect();
        if (rect.width > 0) {
          pushClamped(rect.left, rect.top - 1.5, rect.right, rect.bottom + 1.5);
        }
        return;
      }

      for (const child of Array.from(el.childNodes)) {
        walk(child, inMath);
      }
      return;
    }

    if (node.nodeType === Node.TEXT_NODE) {
      const raw = node.textContent ?? '';
      for (let i = 0; i < raw.length; i++) {
        const code = raw.charCodeAt(i);
        const stepLen = code >= 0xd800 && code <= 0xdbff && i + 1 < raw.length ? 2 : 1;
        const ch = raw.slice(i, i + stepLen);
        if (stepLen === 2) i++;
        if (!ch.trim()) continue;

        range.setStart(node, i + 1 - stepLen);
        range.setEnd(node, i + 1);
        const rect = range.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          const padX = rect.width > 5 ? 0.5 : 0;
          const padY = rect.height > 8 ? 1 : 0;
          pushClamped(rect.left + padX, rect.top + padY, rect.right - padX, rect.bottom - padY);
        }
      }
    }
  }

  walk(root, false);
  return rects;
}

function fitCanvas(
  canvas: HTMLCanvasElement,
  ctx: CanvasRenderingContext2D,
  target: HTMLElement,
  block: boolean,
) {
  const lines = block ? gatherCharRects(target) : Array.from(target.getClientRects());
  const nonEmpty = lines.filter(r => r.width > 0 && r.height > 0);
  if (nonEmpty.length === 0) return null;

  const bounds = union(nonEmpty);
  canvas.style.left = '0px';
  canvas.style.top = '0px';
  const origin = canvas.getBoundingClientRect();
  canvas.style.left = `${bounds.left - origin.left}px`;
  canvas.style.top = `${bounds.top - origin.top}px`;

  const width = bounds.right - bounds.left;
  const height = bounds.bottom - bounds.top;
  if (width <= 0 || height <= 0) return null;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const boxes: Box[] = nonEmpty.map(r => ({
    left: r.left - bounds.left,
    top: r.top - bounds.top,
    right: r.right - bounds.left,
    bottom: r.bottom - bounds.top,
  }));
  return {width, height, boxes};
}

function step(s: Speck, {now, dt, wave, radius, boxes, reduced}: Frame) {
  if (wave && !s.hit && Math.hypot(s.x - wave.x, s.y - wave.y) <= radius) {
    s.hit = now;
    const dx = s.x - wave.x;
    const dy = s.y - wave.y;
    const length = Math.hypot(dx, dy) || 1;
    const push = THROW * (0.5 + Math.random());
    s.vx += (dx / length) * push;
    s.vy += (dy / length) * push;
  }
  const fade = s.hit ? 1 - (now - s.hit) / FADE_MS : 1;
  if (fade <= 0) return 0;

  if (!reduced || s.hit) {
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.phase = (s.phase + s.rate * dt) % 1;
  }

  const box = s.hit ? undefined : boxes[s.box];
  if (box) {
    if (s.x < box.left || s.x > box.right) {
      s.vx = -s.vx;
      s.x = Math.min(box.right, Math.max(box.left, s.x));
    }
    if (s.y < box.top || s.y > box.bottom) {
      s.vy = -s.vy;
      s.y = Math.min(box.bottom, Math.max(box.top, s.y));
    }
  }

  const twinkle = 0.35 + 0.65 * Math.abs(Math.sin(s.phase * Math.PI));
  return twinkle * fade * 0.9;
}

function paint(ctx: CanvasRenderingContext2D, specks: Speck[], frame: Frame, block: boolean) {
  if (block) {
    const backdropAlpha = frame.wave
      ? Math.max(0, 0.045 * (1 - (frame.now - frame.wave.start) / 200))
      : 0.045;
    if (backdropAlpha > 0) {
      ctx.globalAlpha = backdropAlpha;
      for (const box of frame.boxes) {
        ctx.fillRect(box.left, box.top, box.right - box.left, box.bottom - box.top);
      }
    }
  }

  let alive = 0;
  for (const s of specks) {
    const alpha = step(s, frame);
    if (alpha > 0) {
      alive++;
      ctx.globalAlpha = alpha;
      ctx.fillRect(s.x, s.y, s.size, s.size);
    }
  }
  ctx.globalAlpha = 1;
  return alive;
}

const easeOut = (t: number) => 1 - (1 - t) ** 3;

function makeSpecks(boxes: Box[], block: boolean): Speck[] {
  const density = block ? BLOCK_DENSITY : INLINE_DENSITY;
  const maxSpecks = block ? BLOCK_MAX_SPECKS : INLINE_MAX_SPECKS;
  const specks: Speck[] = [];
  const area = boxes.reduce((sum, box) => sum + (box.right - box.left) * (box.bottom - box.top), 0);
  const scale = Math.min(1, maxSpecks / Math.max(1, area * density));

  boxes.forEach((box, index) => {
    const width = box.right - box.left;
    const height = box.bottom - box.top;
    const rawCount = Math.round(width * height * density * scale);
    const count = block ? Math.max(3, rawCount) : rawCount;
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = DRIFT * (0.3 + Math.random() * 0.7);
      specks.push({
        x: box.left + Math.random() * width,
        y: box.top + Math.random() * height,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        phase: Math.random(),
        rate: 0.35 + Math.random() * 0.9,
        size: Math.random() < 0.18 ? 1.5 : 1,
        box: index,
        hit: 0,
      });
    }
  });
  return specks;
}

export function Spoiler({
  children,
  revealed: revealedProp,
  defaultRevealed = false,
  onRevealedChange,
  block = false,
  label = '内容已隐藏，点击揭晓',
  className,
}: SpoilerProps) {
  const [ownRevealed, setOwnRevealed] = useState(defaultRevealed);
  const revealed = revealedProp ?? ownRevealed;
  const [clearing, setClearing] = useState(false);
  const rootRef = useRef<HTMLDivElement & HTMLSpanElement>(null);
  const textRef = useRef<HTMLDivElement & HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const waveRef = useRef<{x: number; y: number; start: number} | null>(null);
  const prevRevealedRef = useRef(revealed);

  const reveal = useCallback(
    (clientX?: number, clientY?: number) => {
      if (revealed) return;
      const canvas = canvasRef.current;
      const rect = canvas?.getBoundingClientRect();
      const first = textRef.current?.getClientRects()[0];
      if (rect && rect.width > 0 && rect.height > 0) {
        const x = clientX ?? (first ? first.left + 8 : rect.left + 12);
        const y = clientY ?? (first ? first.top + first.height / 2 : rect.top + 12);
        waveRef.current = {
          x: x - rect.left,
          y: y - rect.top,
          start: performance.now(),
        };
        setClearing(true);
      }
      setOwnRevealed(true);
      onRevealedChange?.(true);
    },
    [revealed, onRevealedChange],
  );

  useEffect(() => {
    const wasRevealed = prevRevealedRef.current;
    prevRevealedRef.current = revealed;
    if (!wasRevealed && revealed && !waveRef.current) {
      const canvas = canvasRef.current;
      const rect = canvas?.getBoundingClientRect();
      if (rect && rect.width > 0 && rect.height > 0) {
        waveRef.current = {
          x: Math.min(24, rect.width / 2),
          y: Math.min(24, rect.height / 2),
          start: performance.now(),
        };
        setClearing(true);
      }
    } else if (!revealed) {
      waveRef.current = null;
      setClearing(false);
    }
  }, [revealed]);

  const showSpecks = !revealed || clearing;

  useEffect(() => {
    if (!showSpecks) return;
    const root = rootRef.current;
    const text = textRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!(root && text && canvas && ctx)) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let boxes: Box[] = [];
    let specks: Speck[] = [];
    let width = 0;
    let height = 0;
    let color = 'currentColor';
    let frame = 0;
    let last = 0;
    let visible = true;

    const layout = () => {
      const fitted = fitCanvas(canvas, ctx, text, block);
      if (!fitted) return;
      ({width, height, boxes} = fitted);
      specks = makeSpecks(boxes, block);
      color = getComputedStyle(root).color;
    };

    const draw = (now: number) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = color;

      const wave = waveRef.current;
      const radius = wave
        ? farthestCorner(wave, width, height) * easeOut(Math.min(1, (now - wave.start) / WAVE_MS))
        : -1;
      const alive = paint(ctx, specks, {now, dt, wave, radius, boxes, reduced}, block);

      if (wave && alive === 0) {
        waveRef.current = null;
        setClearing(false);
        return;
      }
      if ((!reduced || wave) && visible) {
        frame = requestAnimationFrame(draw);
      }
    };

    const restart = () => {
      cancelAnimationFrame(frame);
      last = 0;
      frame = requestAnimationFrame(draw);
    };

    layout();
    restart();

    const resize = new ResizeObserver(() => {
      if (!waveRef.current) {
        layout();
        restart();
      }
    });
    resize.observe(block ? text : root.parentElement ?? root);

    const seen = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? true;
      if (visible) restart();
      else cancelAnimationFrame(frame);
    });
    seen.observe(root);

    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      seen.disconnect();
    };
  }, [showSpecks, block]);

  const onClick = (event: MouseEvent<HTMLElement>) => {
    if (event.detail === 0) reveal();
    else reveal(event.clientX, event.clientY);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      reveal();
    }
  };

  const ContentTag = block ? 'div' : 'span';
  const RootTag = block ? 'div' : 'span';

  const content = (
    <ContentTag
      aria-hidden={revealed ? undefined : true}
      className={cn(
        'transition-[opacity,filter] duration-[450ms] ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-opacity',
        revealed ? 'opacity-100 blur-0' : 'pointer-events-none select-none opacity-0 blur-[6px]',
      )}
      ref={textRef}
    >
      {children}
    </ContentTag>
  );

  const specksLayer = showSpecks && <canvas className="pointer-events-none absolute" ref={canvasRef} />;

  const shape = block
    ? 'relative flow-root'
    : 'relative rounded-[3px] [-webkit-box-decoration-break:clone] [box-decoration-break:clone]';

  if (revealed) {
    return (
      <RootTag className={cn(shape, className)} ref={rootRef}>
        {content}
        {specksLayer}
      </RootTag>
    );
  }

  return (
    <RootTag
      aria-label={label}
      className={cn(
        shape,
        'cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-fd-ring)]',
        !block &&
          'bg-[color-mix(in_srgb,var(--color-fd-foreground)_5%,transparent)] transition-colors duration-150 hover:bg-[color-mix(in_srgb,var(--color-fd-foreground)_8%,transparent)]',
        className,
      )}
      onClick={onClick}
      onKeyDown={onKeyDown}
      ref={rootRef}
      role="button"
      tabIndex={0}
    >
      {content}
      {specksLayer}
    </RootTag>
  );
}
