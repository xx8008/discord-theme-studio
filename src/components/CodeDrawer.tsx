import { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  ChevronDown,
  ChevronUp,
  Code2,
  Copy,
} from 'lucide-react';
import { useThemeStore } from '../store/themeStore';

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/**
 * Lightweight, zero-dependency CSS syntax highlighter for the live Code Drawer.
 * Keeps character positions 1:1 with the raw textarea overlay for crisp caret alignment.
 */
function highlightCss(source: string): string {
  const tokenRe =
    /(\/\*[\s\S]*?\*\/)|(@[a-z-]+)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|(--[a-zA-Z0-9_-]+)|(\#[0-9a-fA-F]{3,8}\b)|(\b(?:rgba?|hsla?|url|linear-gradient|radial-gradient|conic-gradient|blur)\b)/g;

  let result = '';
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = tokenRe.exec(source)) !== null) {
    result += escapeHtml(source.slice(lastIndex, match.index));
    const tok = escapeHtml(match[0]);

    if (match[1]) {
      result += `<span class="text-zinc-500">${tok}</span>`;
    } else if (match[2]) {
      result += `<span class="text-fuchsia-400">${tok}</span>`;
    } else if (match[3]) {
      result += `<span class="text-emerald-300">${tok}</span>`;
    } else if (match[4]) {
      result += `<span class="text-sky-300">${tok}</span>`;
    } else if (match[5]) {
      result += `<span class="text-amber-300">${tok}</span>`;
    } else if (match[6]) {
      result += `<span class="text-indigo-300">${tok}</span>`;
    }
    lastIndex = tokenRe.lastIndex;
  }

  result += escapeHtml(source.slice(lastIndex));
  if (source.endsWith('\n')) {
    result += ' ';
  }
  return result;
}

export function CodeDrawer() {
  const rawCss = useThemeStore((s) => s.rawCss);
  const parsedTheme = useThemeStore((s) => s.parsedTheme);
  const roundTripExact = useThemeStore((s) => s.roundTripExact);
  const open = useThemeStore((s) => s.codeDrawerOpen);
  const setOpen = useThemeStore((s) => s.setCodeDrawerOpen);
  const applyRawCss = useThemeStore((s) => s.applyRawCss);

  const [copied, setCopied] = useState(false);
  const [height, setHeight] = useState(220);
  const preRef = useRef<HTMLPreElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const highlighted = useMemo(() => highlightCss(rawCss), [rawCss]);
  const lineCount = useMemo(() => rawCss.split(/\r\n|\n/).length, [rawCss]);
  const warnings = parsedTheme.warnings;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(rawCss);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const syncScroll = () => {
    if (preRef.current && textareaRef.current) {
      preRef.current.scrollTop = textareaRef.current.scrollTop;
      preRef.current.scrollLeft = textareaRef.current.scrollLeft;
    }
  };

  const startResize = (e: React.MouseEvent) => {
    e.preventDefault();
    const startY = e.clientY;
    const startH = height;
    const onMove = (ev: MouseEvent) => {
      const next = Math.min(520, Math.max(120, startH + (startY - ev.clientY)));
      setHeight(next);
    };
    const onUp = () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  };

  return (
    <div className="shrink-0 border-t border-zinc-800 bg-zinc-950 flex flex-col">
      {/* Drawer Header */}
      <div className="h-8 px-3 flex items-center justify-between gap-3 bg-zinc-900/60 select-none">
        <button
          type="button"
          onClick={() => setOpen(!open)}
          className="flex items-center gap-2 text-xs font-medium text-zinc-200 hover:text-white"
        >
          <Code2 className="w-3.5 h-3.5 text-indigo-400" />
          <span>Live .theme.css Code</span>
          <span className="text-[10px] font-mono text-zinc-500">{lineCount} lines</span>
          {open ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
        </button>

        <div className="flex items-center gap-2">
          {warnings.length > 0 ? (
            <span
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-500/15 border border-amber-500/30 text-[10px] font-mono text-amber-300"
              title={warnings.map((w) => `Line ${w.line}: ${w.message}`).join('\n')}
            >
              <AlertTriangle className="w-3 h-3" />
              {warnings.length} syntax warning{warnings.length > 1 ? 's' : ''}
            </span>
          ) : (
            <span className="text-[10px] font-mono text-emerald-400">
              {roundTripExact ? 'AST Synced • Lossless' : 'Two-Way Synced'}
            </span>
          )}

          <button
            type="button"
            onClick={handleCopy}
            className="flex items-center gap-1 px-2 py-0.5 rounded bg-zinc-800 hover:bg-zinc-700 text-[10px] font-medium text-zinc-200 transition"
            title="Copy full CSS for QuickCSS"
          >
            {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
            <span>{copied ? 'Copied' : 'Copy CSS'}</span>
          </button>
        </div>
      </div>

      {/* Resizable Two-Way Editor Body */}
      {open && (
        <>
          <div
            onMouseDown={startResize}
            className="h-1 cursor-ns-resize bg-zinc-900 hover:bg-indigo-500/60 transition-colors"
            title="Drag to resize code drawer"
          />

          {warnings.length > 0 && (
            <div className="px-3 py-1 bg-amber-950/40 border-b border-amber-500/20 text-[10px] font-mono text-amber-200 flex flex-wrap gap-3">
              {warnings.map((w, i) => (
                <span key={i}>
                  Line {w.line ?? '?'}: {w.message}
                </span>
              ))}
            </div>
          )}

          <div className="relative overflow-hidden bg-zinc-950" style={{ height }}>
            <pre
              ref={preRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 m-0 p-3 font-mono text-[12px] leading-5 whitespace-pre overflow-auto text-zinc-200 dts-scroll"
              dangerouslySetInnerHTML={{ __html: highlighted }}
            />
            <textarea
              ref={textareaRef}
              value={rawCss}
              onChange={(e) => applyRawCss(e.target.value)}
              onScroll={syncScroll}
              spellCheck={false}
              autoCapitalize="off"
              autoComplete="off"
              className="absolute inset-0 w-full h-full m-0 p-3 font-mono text-[12px] leading-5 whitespace-pre overflow-auto bg-transparent text-transparent caret-indigo-400 resize-none outline-none dts-scroll selection:bg-indigo-500/35"
            />
          </div>
        </>
      )}
    </div>
  );
}
