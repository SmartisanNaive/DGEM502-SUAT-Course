'use client';

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import AmourSunrisePreloader from './ui/amour-sunrise-preloader';
import { prepareCourse } from './course-loader';

export const courseIntro = {
  word: 'DGEM502',
  caption: '数值分析 · 期末复习',
  palette: { paper: '#f5f4ed', ink: '#1b365d', sun: '#2f5090', core: '#1b365d', glow: '#f5f4ed' },
  weight: 1,
  fan: 1,
  boil: 0.6,
  sway: 1,
  counter: true,
  height: '100dvh',
  bloomMs: 620,
  liftMs: 640,
  finishMark: '★',
  /** The visual counter is independent of network timing. */
  progressIntervalMs: 28,
  timeoutMs: 30000,
  storageKey: 'dgem502.intro.v1',
};

export function CoursePreloader({ children }: { children: ReactNode }) {
  const [enabled, setEnabled] = useState(false);
  const [ready, setReady] = useState(false);
  const [progress, setProgress] = useState(0);
  const loadedRef = useRef(false);

  const entered = useCallback(() => {
    try { sessionStorage.setItem(courseIntro.storageKey, 'seen'); } catch {}
    setEnabled(false);
  }, []);

  useEffect(() => {
    let seen = false;
    try { seen = sessionStorage.getItem(courseIntro.storageKey) === 'seen'; } catch {}
    setEnabled(new URLSearchParams(location.search).has('intro') || !seen);
  }, []);

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    loadedRef.current = false;
    prepareCourse().catch(() => {}).finally(() => {
      if (!cancelled) loadedRef.current = true;
    });
    return () => { cancelled = true; };
  }, [enabled]);

  useEffect(() => {
    if (!enabled || ready) return;
    let displayed = 0;
    const tick = setInterval(() => {
      if (loadedRef.current && displayed >= 99) {
        setProgress(100);
        setReady(true);
        clearInterval(tick);
        return;
      }
      if (displayed < 99) {
        displayed += 1;
        setProgress(displayed);
      }
    }, courseIntro.progressIntervalMs);
    return () => clearInterval(tick);
  }, [enabled, ready]);

  useEffect(() => {
    if (!enabled) return;
    const safety = setTimeout(() => {
      loadedRef.current = true;
      setProgress(100);
      setReady(true);
    }, courseIntro.timeoutMs);
    document.body.style.overflow = 'hidden';
    return () => {
      clearTimeout(safety);
      document.body.style.overflow = '';
    };
  }, [enabled]);

  if (!enabled) return children;
  return <>
    {children}
    <div className="course-intro fixed inset-0 z-[100]">
      <AmourSunrisePreloader
        {...courseIntro}
        progress={ready ? 100 : progress}
        onComplete={entered}
      />
      {!ready && (
        <div className="course-intro-status">
          <button type="button" onClick={entered}>直接进入 →</button>
        </div>
      )}
    </div>
  </>;
}
