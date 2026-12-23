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

export function DemoCard({
  title,
  description,
  onReset,
  controls,
  stats,
  children,
}: DemoCardProps) {
  return (
    <div className="my-6 rounded-xl border border-fd-border bg-fd-card p-4 shadow-sm not-prose">
      <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-block h-2 w-2 rounded-full bg-fd-primary" />
            <h4 className="text-sm font-semibold text-fd-foreground">{title}</h4>
          </div>
          {description && (
            <p className="mt-1 text-xs text-fd-muted-foreground">{description}</p>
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
        <div className="mb-3 flex flex-wrap items-center gap-4 rounded-lg bg-fd-muted/50 p-3 text-xs">
          {controls}
        </div>
      )}

      <div className="mafs-wrapper">{children}</div>

      {stats && (
        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3 text-xs">
          {stats}
        </div>
      )}
    </div>
  );
}
