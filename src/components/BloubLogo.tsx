'use client';

import { useEffect, useState } from 'react';
import type { StateId } from '@meowsora/bloub-core';
import { FlatBloubBot, useKamiColors } from './StudyAvatar';

interface BloubLogoProps {
  size?: number;
  interactive?: boolean;
  className?: string;
}

export function BloubLogo({ size = 28, interactive = false, className = '' }: BloubLogoProps) {
  const { ink, paper } = useKamiColors('background');
  const [state, setState] = useState<StateId>('idle');

  useEffect(() => {
    if (state === 'idle') return;
    const timer = window.setTimeout(() => setState('idle'), 1100);
    return () => window.clearTimeout(timer);
  }, [state]);

  return (
    <span
      onClick={interactive ? () => setState('wink') : undefined}
      className={`inline-flex items-center justify-center select-none ${
        interactive ? 'cursor-pointer transition-opacity duration-150 hover:opacity-80' : ''
      } ${className}`}
    >
      <FlatBloubBot
        shape="ghost"
        color={ink}
        paper={paper}
        expression="curious"
        state={state}
        size={size}
        follow={true}
        ariaLabel="数值分析 DGEM502 标志"
      />
    </span>
  );
}
