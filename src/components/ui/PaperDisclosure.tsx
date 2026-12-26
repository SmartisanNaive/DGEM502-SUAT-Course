'use client';

import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
  type TransitionEvent,
} from 'react';
import {ChevronRight} from 'lucide-react';

interface PaperDisclosureProps {
  title: ReactNode;
  children: ReactNode;
  defaultOpen?: boolean;
  forceOpen?: boolean;
  variant?: 'soft' | 'card';
  className?: string;
}

/**
 * Paper-themed collapsible disclosure with a right-aligned chevron and
 * measured-height transition so panels expand without overshooting.
 */
export function PaperDisclosure({
  title,
  children,
  defaultOpen = false,
  forceOpen = false,
  variant = 'soft',
  className,
}: PaperDisclosureProps) {
  const [open, setOpen] = useState(defaultOpen || forceOpen);
  const panelRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const isFirstRender = useRef(true);
  const panelId = useId();

  useEffect(() => {
    if (forceOpen) setOpen(true);
  }, [forceOpen]);

  useLayoutEffect(() => {
    const panel = panelRef.current;
    const content = contentRef.current;
    if (!panel || !content) return;

    if (isFirstRender.current) {
      isFirstRender.current = false;
      panel.style.height = open ? 'auto' : '0px';
      panel.style.opacity = open ? '1' : '0';
      panel.style.visibility = open ? 'visible' : 'hidden';
      return;
    }

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      panel.style.height = open ? 'auto' : '0px';
      panel.style.opacity = open ? '1' : '0';
      panel.style.visibility = open ? 'visible' : 'hidden';
      return;
    }

    let rafId = 0;

    if (open) {
      panel.style.visibility = 'visible';
      panel.style.height = '0px';
      panel.style.opacity = '0';
      void panel.offsetHeight;
      const targetHeight = content.scrollHeight;
      rafId = requestAnimationFrame(() => {
        panel.style.height = `${targetHeight}px`;
        panel.style.opacity = '1';
      });
    } else {
      const currentHeight = content.scrollHeight;
      panel.style.height = `${currentHeight}px`;
      panel.style.opacity = '1';
      void panel.offsetHeight;
      rafId = requestAnimationFrame(() => {
        panel.style.height = '0px';
        panel.style.opacity = '0';
      });
    }

    return () => cancelAnimationFrame(rafId);
  }, [open]);

  const handleTransitionEnd = (event: TransitionEvent<HTMLDivElement>) => {
    if (event.target !== panelRef.current || event.propertyName !== 'height') return;
    const panel = panelRef.current;
    if (!panel) return;
    if (open) {
      panel.style.height = 'auto';
    } else {
      panel.style.visibility = 'hidden';
    }
  };

  return (
    <div
      className={['paper-disclosure', className].filter(Boolean).join(' ')}
      data-open={open ? 'true' : 'false'}
      data-variant={variant}
    >
      <button
        type="button"
        className="paper-disclosure-trigger"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen(prev => !prev)}
      >
        <span className="paper-disclosure-title">{title}</span>
        <ChevronRight className="paper-disclosure-chevron" size={16} strokeWidth={1.85} aria-hidden="true" />
      </button>
      <div
        id={panelId}
        ref={panelRef}
        className="paper-disclosure-panel"
        aria-hidden={!open}
        onTransitionEnd={handleTransitionEnd}
      >
        <div ref={contentRef} className="paper-disclosure-body">
          {children}
        </div>
      </div>
    </div>
  );
}
