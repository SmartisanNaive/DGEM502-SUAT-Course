'use client';

import { useEffect, useState } from 'react';
import {
  BloubBot,
  SHAPES,
  EXPRESSIONS,
  type ShapeId,
  type ExpressionId,
} from '@meowsora/bloub-react';
import {
  PlushBot,
  PLUSH_SHAPES,
  type PlushShapeId,
} from '@meowsora/bloub-react/plush';

const LOGO_COLOR = '#3B93F0';

interface BloubLogoProps {
  size?: number;
  interactive?: boolean;
  className?: string;
}

type LogoState =
  | {
      variant: 'plush';
      shape: PlushShapeId;
      expression: ExpressionId;
    }
  | {
      variant: 'flat';
      shape: ShapeId;
      expression: ExpressionId;
    };

function pickRandom<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function BloubLogo({ size = 28, interactive = false, className = '' }: BloubLogoProps) {
  const [state, setState] = useState<LogoState>({
    variant: 'plush',
    shape: 'ghost',
    expression: 'curious',
  });

  const randomize = () => {
    const exprIds = EXPRESSIONS.map((e) => e.id);
    const usePlush = Math.random() < 0.7; // 70% Plush, 30% Flat for variety
    if (usePlush) {
      setState({
        variant: 'plush',
        shape: pickRandom(PLUSH_SHAPES),
        expression: pickRandom(exprIds),
      });
    } else {
      const flatShapeIds = SHAPES.map((s) => s.id);
      setState({
        variant: 'flat',
        shape: pickRandom(flatShapeIds),
        expression: pickRandom(exprIds),
      });
    }
  };

  useEffect(() => {
    randomize();
  }, []);

  return (
    <span
      onClick={interactive ? randomize : undefined}
      title={interactive ? '点击随机切换 Plush / Flat 造型（每次刷新也会自动更换）' : undefined}
      className={`inline-flex items-center justify-center select-none ${
        interactive ? 'cursor-pointer transition-transform hover:scale-105 active:scale-95' : ''
      } ${className}`}
    >
      {state.variant === 'plush' ? (
        <PlushBot
          shape={state.shape}
          color={LOGO_COLOR}
          expression={state.expression}
          size={size}
          follow={true}
          ariaLabel="数值分析 DGEM502 Plush 动态 Logo"
        />
      ) : (
        <BloubBot
          shape={state.shape}
          color={LOGO_COLOR}
          expression={state.expression}
          size={size}
          follow={true}
          ariaLabel="数值分析 DGEM502 Flat 动态 Logo"
        />
      )}
    </span>
  );
}
