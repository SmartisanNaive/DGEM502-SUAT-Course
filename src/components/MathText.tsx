'use client';

import { useMemo } from 'react';
import katex from 'katex';

interface MathTextProps {
  text: string;
  className?: string;
}

export function MathText({ text, className = '' }: MathTextProps) {
  const html = useMemo(() => {
    if (!text) return '';
    // Escape HTML special chars outside math, then render $$...$$ and $...$
    const tokens: { type: 'text' | 'block' | 'inline'; content: string }[] = [];
    const regex = /\$\$([\s\S]*?)\$\$|\$([^$\n]+?)\$/g;
    let lastIndex = 0;
    let match: RegExpExecArray | null;

    while ((match = regex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        tokens.push({ type: 'text', content: text.slice(lastIndex, match.index) });
      }
      if (match[1] !== undefined) {
        tokens.push({ type: 'block', content: match[1] });
      } else if (match[2] !== undefined) {
        tokens.push({ type: 'inline', content: match[2] });
      }
      lastIndex = regex.lastIndex;
    }
    if (lastIndex < text.length) {
      tokens.push({ type: 'text', content: text.slice(lastIndex) });
    }

    return tokens
      .map((tok) => {
        if (tok.type === 'text') {
          return tok.content
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/\n\n+/g, '</p><p class="mt-2">')
            .replace(/\n/g, '<br/>');
        }
        try {
          return katex.renderToString(tok.content.trim(), {
            displayMode: tok.type === 'block',
            throwOnError: false,
            strict: false,
          });
        } catch {
          return tok.content;
        }
      })
      .join('');
  }, [text]);

  return (
    <div
      className={`leading-relaxed break-words ${className}`}
      dangerouslySetInnerHTML={{ __html: `<p>${html}</p>` }}
    />
  );
}
