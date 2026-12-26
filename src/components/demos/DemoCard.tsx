'use client';

import type { ReactNode } from 'react';
import { RotateCcw } from 'lucide-react';

interface DemoCardProps {
  title: string;
  description?: string;
  onReset?: () => void;
  controls?: ReactNode;
  stats?: ReactNode;
  children: ReactNode;
}

export interface DemoToggleOption<T extends string> {
  value: T;
  label: string;
}

export function DemoToggle<T extends string>({
  value,
  onChange,
  options,
}: {
  value: T;
  onChange: (value: T) => void;
  options: readonly DemoToggleOption<T>[];
}) {
  return (
    <div className="flex max-w-full flex-wrap items-center gap-1 rounded-md border border-fd-border bg-fd-background p-0.5">
      {options.map((option) => {
        const active = value === option.value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.value)}
            className={`rounded px-2.5 py-1 font-medium transition-colors ${
              active
                ? 'bg-fd-primary text-fd-primary-foreground'
                : 'text-fd-muted-foreground hover:text-fd-foreground'
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

export function DemoStat({
  label,
  children,
  tone = 'default',
  className = '',
}: {
  label: string;
  children: ReactNode;
  tone?: 'default' | 'primary' | 'warn';
  className?: string;
}) {
  const toneClass =
    tone === 'primary'
      ? 'text-fd-primary'
      : tone === 'warn'
        ? 'text-[var(--demo-warn)]'
        : 'text-fd-foreground';

  return (
    <div className={`py-2 sm:px-3 sm:py-0 first:sm:pl-0 last:sm:pr-0 ${className}`}>
      <div className="text-fd-muted-foreground">{label}</div>
      <div className={`mt-0.5 font-semibold tabular-nums ${toneClass}`}>{children}</div>
    </div>
  );
}

export function DemoCard({
  title,
  description,
  onReset,
  controls,
  stats,
  children,
}: DemoCardProps) {
  return (
    <div className="my-6 min-w-0 rounded-xl border border-fd-border bg-fd-card p-3 sm:p-4 not-prose">
      <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <h4 className="text-sm font-semibold text-fd-foreground">{title}</h4>
          {description && (
            <p className="mt-1 text-xs leading-relaxed text-fd-muted-foreground">{description}</p>
          )}
        </div>
        {onReset && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1 rounded-md border border-fd-border bg-fd-background px-2.5 py-1 text-xs font-medium text-fd-foreground hover:bg-fd-accent transition-colors"
          >
            <RotateCcw className="h-3 w-3" />
            重置
          </button>
        )}
      </div>

      {controls && (
        <div className="mb-3 flex flex-wrap items-center gap-x-5 gap-y-2 border-y border-fd-border py-2.5 text-xs tabular-nums [&>label]:max-w-full [&_input]:min-w-0">
          {controls}
        </div>
      )}

      <div className="mafs-wrapper">{children}</div>

      {stats && (
        <div className="mt-3 grid wrap-anywhere grid-cols-1 divide-y divide-fd-border border-t border-fd-border pt-1 text-xs sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:pt-3">
          {stats}
        </div>
      )}
    </div>
  );
}
