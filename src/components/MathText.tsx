'use client';

import { useMemo } from 'react';
import katex from 'katex';

interface MathTextProps {
  text: string;
  className?: string;
}

function escapeHtml(raw: string): string {
  return raw.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function renderInlineMathRuns(text: string, allowParagraphs: boolean): string {
  const tokens: { type: 'text' | 'inline'; content: string }[] = [];
  const regex = /\$([^$\n]+?)\$/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ type: 'text', content: text.slice(lastIndex, match.index) });
    }
    tokens.push({ type: 'inline', content: match[1] });
    lastIndex = regex.lastIndex;
  }
  if (lastIndex < text.length) {
    tokens.push({ type: 'text', content: text.slice(lastIndex) });
  }

  return tokens
    .map((tok) => {
      if (tok.type === 'text') {
        const escaped = escapeHtml(tok.content);
        if (!allowParagraphs) return escaped.replace(/\n+/g, '<br/>');
        return escaped
          .replace(/\n\n+/g, '</p><p>')
          .replace(/\n/g, '<br/>');
      }
      return katex.renderToString(tok.content.trim(), {
        displayMode: false,
        throwOnError: false,
        strict: false,
      });
    })
    .join('');
}

function renderMixedChunk(chunk: string): string {
  const parts: string[] = [];
  const displayRegex = /\$\$([\s\S]*?)\$\$/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = displayRegex.exec(chunk)) !== null) {
    if (match.index > lastIndex) {
      const prose = chunk.slice(lastIndex, match.index).trim();
      if (prose) parts.push(`<p>${renderInlineMathRuns(prose, true)}</p>`);
    }
    parts.push(
      katex.renderToString(match[1].trim(), {
        displayMode: true,
        throwOnError: false,
        strict: false,
      }),
    );
    lastIndex = displayRegex.lastIndex;
  }

  if (lastIndex < chunk.length) {
    const prose = chunk.slice(lastIndex).trim();
    if (prose) parts.push(`<p>${renderInlineMathRuns(prose, true)}</p>`);
  }

  return parts.join('');
}

function renderTable(tableHtml: string): string {
  const rows: string[] = [];
  const rowRegex = /<tr\b[^>]*>([\s\S]*?)<\/tr>/gi;
  let rowMatch: RegExpExecArray | null;

  while ((rowMatch = rowRegex.exec(tableHtml)) !== null) {
    const cells: string[] = [];
    const cellRegex = /<(td|th)\b[^>]*>([\s\S]*?)<\/\1>/gi;
    let cellMatch: RegExpExecArray | null;
    while ((cellMatch = cellRegex.exec(rowMatch[1])) !== null) {
      const tag = cellMatch[1].toLowerCase() === 'th' ? 'th' : 'td';
      const inner = renderInlineMathRuns(cellMatch[2].trim(), false);
      cells.push(`<${tag}>${inner}</${tag}>`);
    }
    if (cells.length) {
      rows.push(`<tr>${cells.join('')}</tr>`);
    }
  }

  if (!rows.length) return '';
  return `<div class="math-table-wrap"><table class="math-table"><tbody>${rows.join('')}</tbody></table></div>`;
}

export function MathText({ text, className = '' }: MathTextProps) {
  const html = useMemo(() => {
    if (!text) return '';
    const parts: string[] = [];
    const tableRegex = /<table\b[^>]*>[\s\S]*?<\/table>/gi;
    let lastIndex = 0;
    let match: RegExpExecArray | null;

    while ((match = tableRegex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        const block = renderMixedChunk(text.slice(lastIndex, match.index));
        if (block) parts.push(block);
      }
      const table = renderTable(match[0]);
      if (table) parts.push(table);
      lastIndex = tableRegex.lastIndex;
    }

    if (lastIndex < text.length) {
      const block = renderMixedChunk(text.slice(lastIndex));
      if (block) parts.push(block);
    }

    return parts.join('');
  }, [text]);

  return (
    <div
      className={`leading-relaxed break-words ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
