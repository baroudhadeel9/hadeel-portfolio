'use client';

import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';

interface SafeMarkdownProps {
  content: string;
  copyLabel: string;
  copiedLabel: string;
}

function isSafeHref(url: string): boolean {
  const trimmed = url.trim();
  if (trimmed.startsWith('/')) return !trimmed.startsWith('//');
  try {
    const parsed = new URL(trimmed);
    return (
      parsed.protocol === 'https:' || parsed.protocol === 'http:' || parsed.protocol === 'mailto:'
    );
  } catch {
    return false;
  }
}

const CodeBlock: React.FC<{
  language: string;
  code: string;
  copyLabel: string;
  copiedLabel: string;
}> = ({ language, code, copyLabel, copiedLabel }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
  };

  return (
    <div className="my-3 overflow-hidden rounded-xl border border-[var(--agent-border)] bg-[#1f1624] text-[#f7eee6]">
      <div className="flex items-center justify-between border-b border-white/10 px-3.5 py-1.5 text-[11px] font-mono text-[#e1d3c7]">
        <span>{language || 'code'}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] hover:bg-white/10 transition-colors cursor-pointer"
        >
          {copied ? (
            <Check className="w-3.5 h-3.5 text-[#b7ce76]" aria-hidden="true" />
          ) : (
            <Copy className="w-3.5 h-3.5" aria-hidden="true" />
          )}
          <span>{copied ? copiedLabel : copyLabel}</span>
        </button>
      </div>
      <pre className="overflow-x-auto p-3.5 text-[12.5px] leading-relaxed font-mono" dir="ltr">
        <code>{code}</code>
      </pre>
    </div>
  );
};

/**
 * Tokenizes inline Markdown (`**bold**`, `` `code` ``, `[label](url)`) safely into React nodes
 * with zero `dangerouslySetInnerHTML`.
 */
function renderInline(text: string, keyPrefix: string): React.ReactNode[] {
  const pattern = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;
  const parts = text.split(pattern);

  return parts.map((part, idx) => {
    const key = `${keyPrefix}-${idx}`;
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={key} className="font-bold text-[var(--agent-ink)]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={key}
          dir="ltr"
          className="rounded-md bg-[var(--agent-chip)] px-1.5 py-0.5 text-[0.88em] font-mono text-[var(--agent-accent-ink)]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    const linkMatch = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
    if (linkMatch) {
      const label = linkMatch[1] ?? '';
      const href = linkMatch[2] ?? '';
      if (isSafeHref(href)) {
        const isExternal = href.startsWith('http');
        return (
          <a
            key={key}
            href={href}
            target={isExternal ? '_blank' : undefined}
            rel={isExternal ? 'noopener noreferrer' : undefined}
            className="font-semibold text-[var(--agent-accent-ink)] underline underline-offset-2 decoration-[var(--agent-border-strong)] hover:decoration-[var(--agent-accent)] transition-colors"
          >
            {label}
          </a>
        );
      }
      return <React.Fragment key={key}>{label}</React.Fragment>;
    }
    return <React.Fragment key={key}>{part}</React.Fragment>;
  });
}

/**
 * Streaming-friendly, XSS-safe Markdown renderer built strictly with React elements.
 */
export const SafeMarkdown: React.FC<SafeMarkdownProps> = ({ content, copyLabel, copiedLabel }) => {
  const segments = content.split(/(```[\s\S]*?```)/g);

  return (
    <div className="space-y-2.5 text-[14.5px] leading-relaxed text-[var(--agent-ink-secondary)] break-words">
      {segments.map((segment, segIdx) => {
        if (segment.startsWith('```') && segment.endsWith('```')) {
          const inner = segment.slice(3, -3);
          const firstNewline = inner.indexOf('\n');
          const language = firstNewline === -1 ? '' : inner.slice(0, firstNewline).trim();
          const code =
            firstNewline === -1 ? inner.trim() : inner.slice(firstNewline + 1).replace(/\n$/, '');
          return (
            <CodeBlock
              key={`code-${segIdx}`}
              language={language}
              code={code}
              copyLabel={copyLabel}
              copiedLabel={copiedLabel}
            />
          );
        }

        const blocks = segment.split(/\n{2,}/).filter(b => b.trim().length > 0);
        return blocks.map((block, blockIdx) => {
          const key = `blk-${segIdx}-${blockIdx}`;
          const lines = block.split('\n').map(l => l.trimEnd());
          const trimmedFirst = lines[0]?.trim() ?? '';

          if (/^#{1,3}\s+/.test(trimmedFirst)) {
            const headingText = trimmedFirst.replace(/^#{1,3}\s+/, '');
            const rest = lines.slice(1).join(' ').trim();
            return (
              <div key={key} className="space-y-1">
                <h4 className="font-display text-[15px] font-bold text-[var(--agent-ink)] pt-1">
                  {renderInline(headingText, `${key}-h`)}
                </h4>
                {rest && <p>{renderInline(rest, `${key}-hp`)}</p>}
              </div>
            );
          }

          const isUnorderedList = lines.every(l => /^\s*([•*-])\s+/.test(l) || l.trim() === '');
          if (isUnorderedList) {
            return (
              <ul
                key={key}
                className="space-y-1.5 ps-4 list-disc marker:text-[var(--agent-accent)]"
              >
                {lines
                  .filter(l => l.trim().length > 0)
                  .map((line, lineIdx) => (
                    <li key={`${key}-li-${lineIdx}`}>
                      {renderInline(line.replace(/^\s*([•*-])\s+/, ''), `${key}-li-${lineIdx}`)}
                    </li>
                  ))}
              </ul>
            );
          }

          const isOrderedList = lines.every(l => /^\s*\d+[.)]\s+/.test(l) || l.trim() === '');
          if (isOrderedList) {
            return (
              <ol
                key={key}
                className="space-y-1.5 ps-5 list-decimal marker:text-[var(--agent-accent)]"
              >
                {lines
                  .filter(l => l.trim().length > 0)
                  .map((line, lineIdx) => (
                    <li key={`${key}-ol-${lineIdx}`}>
                      {renderInline(line.replace(/^\s*\d+[.)]\s+/, ''), `${key}-ol-${lineIdx}`)}
                    </li>
                  ))}
              </ol>
            );
          }

          return (
            <p key={key} className="whitespace-pre-wrap">
              {lines.map((line, lineIdx) => (
                <React.Fragment key={`${key}-l-${lineIdx}`}>
                  {lineIdx > 0 && <br />}
                  {renderInline(line, `${key}-l-${lineIdx}`)}
                </React.Fragment>
              ))}
            </p>
          );
        });
      })}
    </div>
  );
};
