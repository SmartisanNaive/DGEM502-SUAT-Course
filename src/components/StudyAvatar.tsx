'use client';

import { useEffect, useRef, useState } from 'react';
import type { ExpressionId, ShapeId, StateId } from '@meowsora/bloub-core';
import { createFlatDom, type FlatOptions } from '@meowsora/bloub-core/dom';

/** Render Bloub via its imperative DOM adapter so 120fps ticks never starve React transitions. */
export function FlatBloubBot({
  shape,
  color,
  paper,
  expression,
  state,
  size,
  follow,
  ariaLabel,
  className,
}: FlatOptions) {
  const svgRef = useRef<SVGSVGElement>(null);
  const handleRef = useRef<{
    update: (next: FlatOptions) => void;
    destroy: () => void;
    disconnect: () => void;
  } | null>(null);
  const options: FlatOptions = {
    shape,
    color,
    paper,
    expression,
    state,
    size,
    follow,
    ariaLabel,
    className,
  };
  const latestRef = useRef(options);
  latestRef.current = options;

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const avatar = createFlatDom(latestRef.current);
    const instance = avatar.mount({ svg });
    handleRef.current = {
      update: instance.update,
      destroy: instance.destroy,
      disconnect: avatar.disconnect,
    };
    return () => {
      handleRef.current = null;
      instance.destroy();
      avatar.disconnect();
    };
  }, []);

  useEffect(() => {
    handleRef.current?.update(options);
  }, [shape, color, paper, expression, state, size, follow, ariaLabel, className]);

  return (
    <svg
      ref={svgRef}
      width={size}
      height={size}
      aria-label={ariaLabel}
      role="img"
      className={className}
    />
  );
}

/** Sync Bloub ink and cutout paper colors with the Kami light/dark tokens. */
export function useKamiColors(surface: 'background' | 'card' = 'card') {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    const sync = () => setDark(root.classList.contains('dark'));
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(root, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  const ink = dark ? '#6b9bd2' : '#1B365D';
  const paper = dark
    ? surface === 'card'
      ? '#1c1c1a'
      : '#141413'
    : surface === 'card'
      ? '#faf9f5'
      : '#f5f4ed';

  return { ink, paper };
}

export type StudyMood =
  | 'idle'
  | 'correct'
  | 'mastered'
  | 'review'
  | 'wrong'
  | 'allDone'
  | 'sleep';

const MOOD_PRESET: Record<
  StudyMood,
  {
    reaction?: StateId;
    settledState: StateId;
    expression: ExpressionId;
    shape: ShapeId;
    durationMs?: number;
  }
> = {
  idle: {
    settledState: 'idle',
    expression: 'curious',
    shape: 'ghost',
  },
  correct: {
    reaction: 'wink',
    settledState: 'idle',
    expression: 'happy',
    shape: 'ghost',
    durationMs: 1300,
  },
  mastered: {
    reaction: 'burst',
    settledState: 'idle',
    expression: 'proud',
    shape: 'ghost',
    durationMs: 1600,
  },
  review: {
    reaction: 'wide',
    settledState: 'idle',
    expression: 'confused',
    shape: 'ghost',
    durationMs: 1100,
  },
  wrong: {
    reaction: 'alert',
    settledState: 'idle',
    expression: 'wary',
    shape: 'ghost',
    durationMs: 1400,
  },
  allDone: {
    reaction: 'burst',
    settledState: 'idle',
    expression: 'proud',
    shape: 'ghost',
    durationMs: 1800,
  },
  sleep: {
    settledState: 'idle',
    expression: 'sleepy',
    shape: 'pebble',
  },
};

interface StudyAvatarProps {
  mood: StudyMood;
  /** Change this key (e.g. question ID + grade) to replay a one-shot reaction. */
  triggerKey?: string;
  size?: number;
  ariaLabel?: string;
}

export function StudyAvatar({
  mood,
  triggerKey,
  size = 44,
  ariaLabel = '复习状态提示',
}: StudyAvatarProps) {
  const { ink, paper } = useKamiColors('card');
  const preset = MOOD_PRESET[mood];
  const [reacting, setReacting] = useState(Boolean(preset.reaction));

  useEffect(() => {
    if (!preset.reaction || !preset.durationMs) {
      setReacting(false);
      return;
    }
    setReacting(true);
    const timer = window.setTimeout(() => setReacting(false), preset.durationMs);
    return () => window.clearTimeout(timer);
  }, [mood, triggerKey, preset.reaction, preset.durationMs]);

  const activeState = reacting && preset.reaction ? preset.reaction : preset.settledState;

  return (
    <FlatBloubBot
      shape={preset.shape}
      color={ink}
      paper={paper}
      expression={preset.expression}
      state={activeState}
      size={size}
      follow={activeState === 'idle'}
      ariaLabel={ariaLabel}
    />
  );
}
