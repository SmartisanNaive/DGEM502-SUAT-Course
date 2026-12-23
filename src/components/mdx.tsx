import defaultMdxComponents from 'fumadocs-ui/mdx';
import type { MDXComponents } from 'mdx/types';
import Link from 'next/link';
import { ErrorStabilityDemo } from './demos/ErrorStabilityDemo';
import { InterpolationDemo } from './demos/InterpolationDemo';
import { ApproximationDemo } from './demos/ApproximationDemo';
import { QuadratureDemo } from './demos/QuadratureDemo';
import { DirectSolverDemo } from './demos/DirectSolverDemo';
import { IterativeSolverDemo } from './demos/IterativeSolverDemo';
import { RootFindingDemo } from './demos/RootFindingDemo';
import { EigenvalueDemo } from './demos/EigenvalueDemo';
import { OdeSolverDemo } from './demos/OdeSolverDemo';

function ChapterPracticeLink({ chapter, count }: { chapter: number; count?: number }) {
  return (
    <div className="my-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-fd-border bg-fd-muted/40 p-4 not-prose">
      <div>
        <div className="text-sm font-semibold text-fd-foreground">
          第 {chapter} 章配套刷题训练
        </div>
        <div className="mt-0.5 text-xs text-fd-muted-foreground">
          {count ? `本章共收录 ${count} 道真题与精选题，支持星级筛选与即时核对解析。` : '前往题库按本章筛选刷题，支持 5★ 必刷与错题本记录。'}
        </div>
      </div>
      <Link
        href={`/practice?chapter=${chapter}`}
        className="inline-flex items-center rounded-lg bg-fd-primary px-4 py-2 text-xs font-semibold text-fd-primary-foreground hover:opacity-90 transition-opacity"
      >
        去刷第 {chapter} 章习题 →
      </Link>
    </div>
  );
}

export function getMDXComponents(components?: MDXComponents) {
  return {
    ...defaultMdxComponents,
    ErrorStabilityDemo,
    InterpolationDemo,
    ApproximationDemo,
    QuadratureDemo,
    DirectSolverDemo,
    IterativeSolverDemo,
    RootFindingDemo,
    EigenvalueDemo,
    OdeSolverDemo,
    ChapterPracticeLink,
    ...components,
  } satisfies MDXComponents;
}

export const useMDXComponents = getMDXComponents;

declare global {
  type MDXProvidedComponents = ReturnType<typeof getMDXComponents>;
}
