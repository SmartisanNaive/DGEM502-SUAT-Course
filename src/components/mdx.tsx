import defaultMdxComponents from 'fumadocs-ui/mdx';
import type { MDXComponents } from 'mdx/types';
import Link from 'next/link';
import { ErrorStabilityDemo } from './demos/ErrorStabilityDemo';
import { FunctionErrorPlot } from './demos/FunctionErrorPlot';
import { InterpolationDemo } from './demos/InterpolationDemo';
import { LagrangeBasisPlot, OmegaComparePlot } from './demos/InterpolationPlots';
import { PiecewiseLinearPlot } from './demos/PiecewiseLinearPlot';
import { SurfaceDemo } from './demos/SurfaceDemo';
import { ApproximationDemo } from './demos/ApproximationDemo';
import { BestApproxComparePlot } from './demos/BestApproxComparePlot';
import { OrthogonalPolyPlot } from './demos/OrthogonalPolyPlot';
import { QuadratureDemo } from './demos/QuadratureDemo';
import { DiffStepTradeoffPlot } from './demos/DiffStepTradeoffPlot';
import { DirectSolverDemo } from './demos/DirectSolverDemo';
import { NormUnitBallPlot } from './demos/NormUnitBallPlot';
import { IterativeSolverDemo } from './demos/IterativeSolverDemo';
import { SpectralRadiusDemo } from './demos/SpectralRadiusDemo';
import { RootFindingDemo } from './demos/RootFindingDemo';
import { MultipleRootPlot } from './demos/MultipleRootPlot';
import { EigenvalueDemo } from './demos/EigenvalueDemo';
import { OdeSolverDemo } from './demos/OdeSolverDemo';
import { OdeStabilityRegionPlot } from './demos/OdeStabilityRegionPlot';

function CourseFigure({
  src,
  alt,
  caption,
}: {
  src: string;
  alt: string;
  caption?: string;
}) {
  return (
    <figure className="my-6 rounded-xl border border-fd-border bg-fd-card p-3 not-prose">
      <div className="overflow-hidden rounded-lg border border-fd-border bg-[#faf9f5]">
        <img src={src} alt={alt} className="block h-auto w-full" loading="lazy" />
      </div>
      {caption && (
        <figcaption className="mt-2.5 px-1 text-xs leading-relaxed text-fd-muted-foreground">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

function ChapterPracticeLink({ chapter, count }: { chapter: number; count?: number }) {
  return (
    <div className="my-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-fd-border bg-fd-muted/40 p-4 not-prose">
      <div>
        <div className="text-sm font-semibold text-fd-foreground">
          第 {chapter} 章习题
        </div>
        <div className="mt-0.5 text-xs text-fd-muted-foreground">
          {count ? `共 ${count} 题，可先刷五星必会题。` : '可按星级筛选刷题，未掌握的题会记入错题本。'}
        </div>
      </div>
      <Link
        href={`/practice?chapter=${chapter}`}
        className="inline-flex items-center rounded-md bg-fd-primary px-4 py-2 text-xs font-semibold text-fd-primary-foreground hover:opacity-90 transition-opacity"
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
    FunctionErrorPlot,
    InterpolationDemo,
    LagrangeBasisPlot,
    OmegaComparePlot,
    PiecewiseLinearPlot,
    ApproximationDemo,
    BestApproxComparePlot,
    OrthogonalPolyPlot,
    SurfaceDemo,
    QuadratureDemo,
    DiffStepTradeoffPlot,
    DirectSolverDemo,
    NormUnitBallPlot,
    IterativeSolverDemo,
    SpectralRadiusDemo,
    RootFindingDemo,
    MultipleRootPlot,
    EigenvalueDemo,
    OdeSolverDemo,
    OdeStabilityRegionPlot,
    CourseFigure,
    ChapterPracticeLink,
    ...components,
  } satisfies MDXComponents;
}

export const useMDXComponents = getMDXComponents;

declare global {
  type MDXProvidedComponents = ReturnType<typeof getMDXComponents>;
}
