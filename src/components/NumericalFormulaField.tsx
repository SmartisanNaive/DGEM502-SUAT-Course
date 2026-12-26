'use client';

import { useEffect, useRef } from 'react';
import styles from './NumericalFormulaField.module.css';

const FORMULAS = [
  'fl(x) = x(1 + δ),  |δ| ≤ u',
  'κ(A) = ‖A‖ · ‖A⁻¹‖',
  'Lₙ(x) = Σ f(xᵢ)ℓᵢ(x)',
  'Rₙ(x) = f(x) − Lₙ(x)',
  'AᵀAx = Aᵀb',
  'Qₙ(f) = Σ Aᵢf(xᵢ)',
  'xₖ₊₁ = xₖ − f(xₖ)/f′(xₖ)',
  'ρ(B) < 1  ⇒  Bᵏ → 0',
  '‖eₖ₊₁‖ ≤ C‖eₖ‖ᵖ',
  'yₙ₊₁ = yₙ + hf(tₙ,yₙ)',
  'Tₙ = h/2[f(a)+2Σf(xᵢ)+f(b)]',
  'xₖ₊₁ = xₖ + ωD⁻¹(b−Axₖ)',
  'Pₙ(x) = Σ aₖφₖ(x)',
  'Ax = λx,  x ≠ 0',
  'r = b − Ax',
  'PA = LU',
  '‖x‖₂ = √(Σ xᵢ²)',
  'Tₙ(cos θ) = cos(nθ)',
  'Δfᵢ = fᵢ₊₁ − fᵢ',
  'det(A − λI) = 0',
  'f′(x) ≈ [f(x+h) − f(x−h)]/(2h)',
  'xₖ₊₁ = Bxₖ + g',
  'ℓᵢ(xⱼ) = δᵢⱼ',
  'S = h(f₀ + 4f₁ + f₂)/3',
  'A = QR,  QᵀQ = I',
  '‖Ax‖ ≤ ‖A‖ ‖x‖',
  'f[x₀,x₁] = (f₁−f₀)/(x₁−x₀)',
  'x* = φ(x*)',
  'e = x − x̂',
  'R(z) = 1 + z',
  '‖x‖₁ = Σ |xᵢ|',
  '∫₀¹ x² dx = 1/3',
  'ρ(A) = max |λᵢ|',
  'p(x) = a₀ + x(a₁ + xa₂)',
  'h = (b − a)/n',
  'A = LLᵀ',
  'Δ²fᵢ = fᵢ₊₂ − 2fᵢ₊₁ + fᵢ',
  '‖x‖∞ = max |xᵢ|',
  'xᵢ = a + ih',
  'm = (a + b)/2',
  'f(x+h) = f(x) + hf′(x) + O(h²)',
  'Aᵀr = 0',
  'P₂(x) = (3x² − 1)/2',
  '‖AB‖ ≤ ‖A‖ ‖B‖',
  'y′ = f(t,y),  y(t₀) = y₀',
  'tr(A) = Σ λᵢ',
  'T₂(x) = 2x² − 1',
  'vₖ₊₁ = Avₖ / ‖Avₖ‖₂',
];

const MAX_ROWS = 8;
const SLOT_WIDTH = 360;
const OVERSCAN_X = 280;
const OVERSCAN_Y = 48;
const FRAME_INTERVAL = 1000 / 30;
const WAVE_LIFE = 1.8;

type Slot = { x: number; y: number; seed: number; formula: string };
type Ripple = { x: number; y: number; born: number };
type RGB = readonly [number, number, number];

function hash(x: number, y: number) {
  const value = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return value - Math.floor(value);
}

function valueNoise(x: number, y: number) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = hash(ix, iy);
  const b = hash(ix + 1, iy);
  const c = hash(ix, iy + 1);
  const d = hash(ix + 1, iy + 1);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function noise(x: number, y: number) {
  return 0.68 * valueNoise(x, y) + 0.32 * valueNoise(x * 2.07 + 13.1, y * 2.07 + 7.7);
}

function mod(value: number, divisor: number) {
  return ((value % divisor) + divisor) % divisor;
}

function parseColor(value: string, fallback: RGB): RGB {
  const match = value.trim().match(/^#([\da-f]{6})$/i);
  if (!match) return fallback;
  const hex = match[1];
  return [
    Number.parseInt(hex.slice(0, 2), 16),
    Number.parseInt(hex.slice(2, 4), 16),
    Number.parseInt(hex.slice(4, 6), 16),
  ];
}

export function NumericalFormulaField() {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!root || !canvas || !context) return;

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reduced = motion.matches;
    let disposed = false;
    let visible = true;
    let frameId = 0;
    let previousFrame = 0;
    let lastPaint = 0;
    let elapsed = 0;
    let width = 0;
    let height = 0;
    let span = 0;
    let slots: Slot[] = [];
    let ripples: Ripple[] = [];
    let colors: string[] = [];
    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0, strength: 0, active: false };

    const updateColors = () => {
      const style = getComputedStyle(root);
      const fallbacks: RGB[] = [[63, 100, 112], [79, 133, 128], [148, 184, 165], [176, 207, 192]];
      const palette = [0, 1, 2, 3].map((index) =>
        parseColor(style.getPropertyValue(`--formula-field-${index}`), fallbacks[index]),
      );
      colors = Array.from({ length: 12 }, (_, index) => {
        const position = (index / 11) * (palette.length - 1);
        const lower = Math.floor(position);
        const upper = Math.min(lower + 1, palette.length - 1);
        const amount = position - lower;
        const rgb = palette[lower].map((channel, channelIndex) =>
          Math.round(channel + (palette[upper][channelIndex] - channel) * amount),
        );
        return `rgb(${rgb.join(' ')})`;
      });
    };

    const draw = (time: number) => {
      if (!width || !height || !colors.length) return;
      context.clearRect(0, 0, width, height);
      context.font = '500 13px "SFMono-Regular", Consolas, "Liberation Mono", monospace';
      context.textAlign = 'left';
      context.textBaseline = 'middle';

      const pointerEase = reduced ? 1 : 0.1;
      pointer.x += (pointer.targetX - pointer.x) * pointerEase;
      pointer.y += (pointer.targetY - pointer.y) * pointerEase;
      pointer.strength += ((pointer.active && !reduced ? 1 : 0) - pointer.strength) * pointerEase;
      ripples = ripples.filter((ripple) => time - ripple.born < WAVE_LIFE);
      const intro = reduced ? 1 : Math.min(1, time / 1.25);
      const introEase = 1 - (1 - intro) ** 3;
      const centerX = width * 0.52;
      const centerY = height * 0.5;

      for (const slot of slots) {
        const y = slot.y;
        const envelope = Math.exp(-(((y - centerY) / Math.max(1, height * 0.4)) ** 2));
        const pinch = 0.22 * envelope;
        // Wrap outside the viewport even at maximum compression on wide screens.
        const x = centerX + mod(slot.x + time * 9, span) - span / 2;
        let drawX = centerX + (x - centerX) * (1 - pinch) + Math.sin(y * 0.018 + time * 0.4) * 14;
        let drawY = y + Math.sin(x * 0.009 - time * 0.32) * 10 + Math.sin(y * 0.026 + time * 0.2) * 3;

        const distanceToPointer = Math.hypot(drawX - pointer.x, drawY - pointer.y);
        const pointerField = Math.exp(-(distanceToPointer ** 2) / (2 * 115 ** 2)) * pointer.strength;
        let rippleField = 0;
        for (const ripple of ripples) {
          const age = time - ripple.born;
          const distance = Math.hypot(drawX - ripple.x, drawY - ripple.y);
          const band = Math.exp(-(((distance - age * 260) / 42) ** 2));
          rippleField += band * (1 - age / WAVE_LIFE);
        }

        if (pointerField > 0.001 || rippleField > 0.001) {
          const pointerDistance = Math.max(1, distanceToPointer);
          drawX += ((drawX - pointer.x) / pointerDistance) * pointerField * 12;
          drawY += ((drawY - pointer.y) / pointerDistance) * pointerField * 12;
        }

        const field = noise(x * 0.0048 + time * 0.045, y * 0.009 - time * 0.032);
        const density = Math.max(0, Math.min(1, (field - 0.2) / 0.68));
        const flicker = 0.94 + 0.06 * Math.sin(time * 1.7 + slot.seed * 24);
        let alpha = (0.09 + density ** 1.45 * 0.56) * flicker;
        alpha += pointerField * 0.34 + rippleField * 0.38;
        alpha *= introEase;
        if (alpha < 0.025) continue;

        const colorPosition = Math.max(0, Math.min(0.999, x / width * 0.58 + density * 0.42));
        const angle = Math.cos(x * 0.009 - time * 0.32) * 0.035 + Math.sin(y * 0.012 + time * 0.25) * 0.018;

        context.save();
        context.translate(drawX, drawY);
        context.rotate(angle);
        context.scale(1 - pinch, 1);
        context.globalAlpha = Math.min(0.72, alpha);
        context.fillStyle = colors[Math.floor(colorPosition * colors.length)];
        context.fillText(slot.formula, 0, 0);
        context.restore();
      }
      context.globalAlpha = 1;
    };

    const frame = (now: number) => {
      frameId = 0;
      if (disposed || reduced || !visible || document.hidden) return;
      if (now - lastPaint < FRAME_INTERVAL) {
        frameId = requestAnimationFrame(frame);
        return;
      }
      const delta = Math.min(0.05, Math.max(0, (now - previousFrame) / 1000));
      previousFrame = now;
      lastPaint = now;
      elapsed += delta;
      draw(elapsed);
      frameId = requestAnimationFrame(frame);
    };

    const stop = () => {
      cancelAnimationFrame(frameId);
      frameId = 0;
    };

    const start = () => {
      if (!frameId && !reduced && visible && !document.hidden && !disposed) {
        previousFrame = performance.now();
        frameId = requestAnimationFrame(frame);
      }
    };

    const resize = () => {
      const bounds = root.getBoundingClientRect();
      width = Math.max(0, Math.round(bounds.width));
      height = Math.max(0, Math.round(bounds.height));
      if (!width || !height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      // Each formula owns one slot, including the columns wrapping offscreen.
      const rows = Math.min(MAX_ROWS, Math.ceil((height + 2 * OVERSCAN_Y) / 68));
      const columns = Math.min(Math.floor(FORMULAS.length / rows),
        Math.ceil((width * 1.04 + 2 * OVERSCAN_X) / (0.78 * SLOT_WIDTH)));
      span = Math.max(columns * SLOT_WIDTH, (width * 1.04 + 2 * OVERSCAN_X) / 0.78);
      slots = [];
      for (let row = 0; row < rows; row++) {
        for (let column = 0; column < columns; column++) {
          const seed = hash(column, row);
          slots.push({
            x: (column + hash(row, 1)) * span / columns,
            y: (row + 0.35 + seed * 0.3) * height / rows,
            seed,
            formula: FORMULAS[row * columns + column],
          });
        }
      }
      draw(reduced ? 0 : elapsed);
      start();
    };

    const onPointerMove = (event: PointerEvent) => {
      if (reduced) return;
      pointer.targetX = event.clientX;
      pointer.targetY = event.clientY;
      if (!pointer.active) {
        pointer.x = pointer.targetX;
        pointer.y = pointer.targetY;
      }
      pointer.active = true;
    };
    const onPointerLeave = () => { pointer.active = false; };
    const onClick = (event: MouseEvent) => {
      if (reduced || (event.target instanceof Element && event.target.closest('a, button, input, select, textarea, summary'))) return;
      ripples.push({ x: event.clientX, y: event.clientY, born: elapsed });
      if (ripples.length > 4) ripples.shift();
    };
    const onVisibilityChange = () => {
      if (document.hidden) stop();
      else start();
    };
    const onMotionChange = () => {
      reduced = motion.matches;
      pointer.active = false;
      ripples = [];
      if (reduced) {
        stop();
        elapsed = 0;
        draw(0);
      } else {
        start();
      }
    };
    const onThemeChange = () => {
      updateColors();
      if (reduced) draw(0);
    };

    updateColors();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(root);
    const intersectionObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
      else stop();
    });
    intersectionObserver.observe(root);
    const themeObserver = new MutationObserver(onThemeChange);
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-theme'] });
    document.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerleave', onPointerLeave, { passive: true });
    document.addEventListener('click', onClick);
    document.addEventListener('visibilitychange', onVisibilityChange);
    motion.addEventListener('change', onMotionChange);
    resize();

    return () => {
      disposed = true;
      stop();
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      themeObserver.disconnect();
      document.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerleave', onPointerLeave);
      document.removeEventListener('click', onClick);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      motion.removeEventListener('change', onMotionChange);
    };
  }, []);

  return (
    <div ref={rootRef} className={styles.field} aria-hidden="true">
      <canvas ref={canvasRef} className={styles.canvas} />
    </div>
  );
}
