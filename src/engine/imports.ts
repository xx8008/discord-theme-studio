import {
  atRule,
  comment as postcssComment,
  type AtRule,
  type ChildNode,
  type Comment,
  type Root,
} from 'postcss';
import type { QuoteStyle, ThemeImport } from './types';
import { detectLineEnding, isSameLineGap } from './lineEndings';
import { findMetadataComment, reconstructCommentInner } from './metadata';

const IMPORT_URL_RE = /^url\(\s*(?:"([^"]*)"|'([^']*)'|([^)\s'"]*))\s*\)(.*)$/is;
const IMPORT_STRING_RE = /^(?:"([^"]*)"|'([^']*)')(.*)$/s;
const DISABLED_IMPORT_RE = /^\s*@import\s+(.+?)\s*;\s*$/is;
const DISABLED_META_COMMENT_RE = /^(.*?)\s*;\s*\/\*\s*(.*?)\s*\*\/$/;

interface ImportEntry {
  index: number;
  node: AtRule | Comment;
  inlineComment?: Comment;
  info: ThemeImport;
}

function parseImportParams(params: string): {
  url: string;
  quoteStyle: QuoteStyle;
  wrappedInUrl: boolean;
  suffix: string;
} | null {
  const trimmed = params.trim();
  const urlMatch = trimmed.match(IMPORT_URL_RE);
  if (urlMatch) {
    const quoteStyle: QuoteStyle =
      urlMatch[1] !== undefined ? 'double' : urlMatch[2] !== undefined ? 'single' : 'none';
    const url = urlMatch[1] ?? urlMatch[2] ?? urlMatch[3] ?? '';
    return { url, quoteStyle, wrappedInUrl: true, suffix: urlMatch[4] ?? '' };
  }
  const strMatch = trimmed.match(IMPORT_STRING_RE);
  if (strMatch) {
    const quoteStyle: QuoteStyle = strMatch[1] !== undefined ? 'double' : 'single';
    const url = strMatch[1] ?? strMatch[2] ?? '';
    return { url, quoteStyle, wrappedInUrl: false, suffix: strMatch[3] ?? '' };
  }
  return null;
}

function formatImportParams(
  url: string,
  quoteStyle: QuoteStyle,
  wrappedInUrl: boolean,
  suffix = ''
): string {
  const q = quoteStyle === 'double' ? '"' : quoteStyle === 'single' ? "'" : '';
  if (wrappedInUrl) {
    return `url(${q}${url}${q})${suffix}`;
  }
  const strQ = quoteStyle === 'single' ? "'" : '"';
  return `${strQ}${url}${strQ}${suffix}`;
}

function isGoogleFontUrl(url: string): boolean {
  return /fonts\.googleapis\.com\/css/i.test(url);
}

/**
 * Finds an inline trailing sibling comment on the exact same line after a node.
 */
function getSameLineTrailingComment(nodes: ChildNode[], idx: number): Comment | undefined {
  const next = nodes[idx + 1];
  if (!next || next.type !== 'comment') return undefined;
  if (isSameLineGap(next.raws.before)) {
    return next;
  }
  return undefined;
}

function collectImportEntries(root: Root): ImportEntry[] {
  const entries: ImportEntry[] = [];
  const nodes = root.nodes ?? [];

  for (let i = 0; i < nodes.length; i++) {
    const node = nodes[i];

    if (node.type === 'atrule' && node.name.toLowerCase() === 'import') {
      const parsed = parseImportParams(node.params);
      if (!parsed) continue;

      const inlineNode = getSameLineTrailingComment(nodes, i);
      entries.push({
        index: i,
        node,
        inlineComment: inlineNode,
        info: {
          id: `import-${entries.length}-${parsed.url}`,
          url: parsed.url,
          quoteStyle: parsed.quoteStyle,
          wrappedInUrl: parsed.wrappedInUrl,
          suffix: parsed.suffix,
          inlineComment: inlineNode ? reconstructCommentInner(inlineNode) : undefined,
          inlineCommentBefore: inlineNode ? (inlineNode.raws.before ?? '') : undefined,
          disabled: false,
          isGoogleFont: isGoogleFontUrl(parsed.url),
        },
      });
      continue;
    }

    if (node.type === 'comment') {
      // Detect disabled @import comments created by toggleImport (e.g. `/* @import url("..."); */`)
      const inner = reconstructCommentInner(node).trim();
      const disabledMatch = inner.match(DISABLED_IMPORT_RE);
      if (disabledMatch) {
        let paramsRaw = disabledMatch[1];
        let inlineCommentText: string | undefined;
        let inlineCommentBefore: string | undefined;

        const nestedMatch = inner.match(DISABLED_META_COMMENT_RE);
        if (nestedMatch) {
          paramsRaw = nestedMatch[1].replace(/^\s*@import\s+/i, '');
          inlineCommentText = nestedMatch[2];
          inlineCommentBefore = ' ';
        }

        const parsed = parseImportParams(paramsRaw);
        if (!parsed) continue;

        const siblingComment = getSameLineTrailingComment(nodes, i);
        if (siblingComment) {
          inlineCommentText = reconstructCommentInner(siblingComment);
          inlineCommentBefore = siblingComment.raws.before ?? '';
        }

        entries.push({
          index: i,
          node,
          inlineComment: siblingComment,
          info: {
            id: `import-${entries.length}-${parsed.url}`,
            url: parsed.url,
            quoteStyle: parsed.quoteStyle,
            wrappedInUrl: parsed.wrappedInUrl,
            suffix: parsed.suffix,
            inlineComment: inlineCommentText,
            inlineCommentBefore,
            disabled: true,
            isGoogleFont: isGoogleFontUrl(parsed.url),
          },
        });
      }
    }
  }

  return entries;
}

export function parseImports(root: Root): ThemeImport[] {
  return collectImportEntries(root).map((entry) => entry.info);
}

/**
 * Adds a new `@import` line after the last existing import (or after leading comments),
 * matching the file's dominant line ending and quote style.
 */
export function addImport(
  root: Root,
  options: {
    url: string;
    quoteStyle?: QuoteStyle;
    wrappedInUrl?: boolean;
    suffix?: string;
    inlineComment?: string;
  },
  sourceForEol?: string
): void {
  const eol = sourceForEol ? detectLineEnding(sourceForEol) : detectLineEnding(root.toString());
  const entries = collectImportEntries(root);
  const dominantQuote: QuoteStyle =
    options.quoteStyle ?? (entries[0]?.info.quoteStyle === 'single' ? 'single' : 'double');
  const wrappedInUrl = options.wrappedInUrl ?? true;

  const newRule = atRule({
    name: 'import',
    params: formatImportParams(options.url, dominantQuote, wrappedInUrl, options.suffix ?? ''),
  });
  newRule.raws.afterName = ' ';
  newRule.raws.between = '';

  const inlineNode = options.inlineComment
    ? (() => {
        const c = postcssComment({ text: options.inlineComment });
        c.raws.before = ' ';
        c.raws.left = '';
        c.raws.right = '';
        return c;
      })()
    : undefined;

  if (entries.length > 0) {
    const last = entries[entries.length - 1];
    const anchor: ChildNode = last.inlineComment ?? last.node;
    newRule.raws.before = eol;
    root.insertAfter(anchor, newRule);
    if (inlineNode) {
      root.insertAfter(newRule, inlineNode);
    }
    return;
  }

  // No existing imports: place right after leading metadata + adjacent banner comments
  let anchor: ChildNode | null = findMetadataComment(root);
  if (anchor && root.nodes) {
    let idx = root.nodes.indexOf(anchor);
    while (idx + 1 < root.nodes.length && root.nodes[idx + 1].type === 'comment') {
      const candidate = root.nodes[idx + 1];
      // Stop before section header comments that are separated by blank lines when a :root rule follows
      if (candidate.raws.before && candidate.raws.before.includes('\n')) {
        break;
      }
      anchor = candidate;
      idx++;
    }
  }

  if (anchor) {
    newRule.raws.before = eol;
    root.insertAfter(anchor, newRule);
    if (inlineNode) {
      root.insertAfter(newRule, inlineNode);
    }
  } else if (root.first) {
    newRule.raws.before = '';
    root.first.raws.before = root.first.raws.before || eol;
    root.insertBefore(root.first, newRule);
    if (inlineNode) {
      root.insertAfter(newRule, inlineNode);
    }
  } else {
    newRule.raws.before = '';
    root.append(newRule);
    if (inlineNode) {
      root.append(inlineNode);
    }
  }
}

/**
 * Removes the `@import` at the given list index along with any same-line trailing comment.
 */
export function removeImport(root: Root, importIndex: number): boolean {
  const entries = collectImportEntries(root);
  const target = entries[importIndex];
  if (!target) return false;

  if (target.inlineComment) {
    target.inlineComment.remove();
  }
  target.node.remove();
  return true;
}

/**
 * Enables or disables an `@import` line in place by commenting/uncommenting it,
 * preserving quote style and any same-line trailing comment.
 */
export function toggleImport(root: Root, importIndex: number, disabled?: boolean): boolean {
  const entries = collectImportEntries(root);
  const target = entries[importIndex];
  if (!target) return false;

  const nextDisabled = disabled ?? !target.info.disabled;
  if (nextDisabled === target.info.disabled) return true;

  if (nextDisabled) {
    const params = formatImportParams(
      target.info.url,
      target.info.quoteStyle,
      target.info.wrappedInUrl,
      target.info.suffix
    );
    const commentNode = postcssComment({ text: ` @import ${params}; ` });
    commentNode.raws.before = target.node.raws.before;
    commentNode.raws.left = '';
    commentNode.raws.right = '';
    target.node.replaceWith(commentNode);
  } else {
    const newRule = atRule({
      name: 'import',
      params: formatImportParams(
        target.info.url,
        target.info.quoteStyle,
        target.info.wrappedInUrl,
        target.info.suffix
      ),
    });
    newRule.raws.before = target.node.raws.before;
    newRule.raws.afterName = ' ';
    newRule.raws.between = '';
    target.node.replaceWith(newRule);
  }

  return true;
}

/**
 * Reorders an `@import` line from `fromIndex` to `toIndex`, keeping each import's
 * same-line trailing comment attached to it and preserving the leading line-ending slot.
 */
export function reorderImport(root: Root, fromIndex: number, toIndex: number): boolean {
  const entries = collectImportEntries(root);
  if (
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= entries.length ||
    toIndex >= entries.length ||
    fromIndex === toIndex
  ) {
    return false;
  }

  const reordered = [...entries];
  const [moved] = reordered.splice(fromIndex, 1);
  reordered.splice(toIndex, 0, moved);

  // Capture each original slot's `raws.before` so indentation/EOL stays faithful
  const slotBefores = entries.map((e) => e.node.raws.before);

  // Anchor node right after the import block (or before the first import)
  const firstNode = entries[0].node;
  const anchorBefore = firstNode.prev();

  // Detach all import nodes and their inline comments
  for (const entry of entries) {
    entry.inlineComment?.remove();
    entry.node.remove();
  }

  // Re-insert in new order
  let cursor: ChildNode | undefined = anchorBefore;
  for (let i = 0; i < reordered.length; i++) {
    const entry = reordered[i];
    entry.node.raws.before = slotBefores[i];
    if (cursor) {
      root.insertAfter(cursor, entry.node);
    } else if (root.first) {
      root.insertBefore(root.first, entry.node);
    } else {
      root.append(entry.node);
    }
    cursor = entry.node;

    if (entry.inlineComment) {
      entry.inlineComment.raws.before = entry.info.inlineCommentBefore ?? ' ';
      root.insertAfter(cursor, entry.inlineComment);
      cursor = entry.inlineComment;
    }
  }

  return true;
}
