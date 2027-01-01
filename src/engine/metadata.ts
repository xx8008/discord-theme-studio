import { comment as postcssComment, type Node, type Root, type Comment } from 'postcss';
import { METADATA_KEYS, type MetadataKey, type ThemeMetadata } from './types';
import { detectLineEnding } from './lineEndings';

const META_LINE_RE = /^([ \t]*\*?[ \t]*)@([A-Za-z][A-Za-z0-9_-]*)(?:[ \t]+(.*?))?([ \t]*)$/;

function isKnownMetadataKey(key: string): key is MetadataKey {
  return (METADATA_KEYS as readonly string[]).includes(key);
}

/**
 * Finds the leading JSDoc comment node (`/** ... *\/`) at the top of the stylesheet.
 * PostCSS parses `/** ... *\/` as a Comment node whose `text` starts with `*`
 * (and has `raws.left` starting with empty string or newline/whitespace).
 * Crucially, an adjacent ASCII art banner starting immediately after `*//*`
 * is a SEPARATE sibling Comment node and is never touched here.
 */
export function findMetadataComment(root: Root): Comment | null {
  const first = root.nodes?.[0];
  if (!first || first.type !== 'comment') return null;

  // In PostCSS, `/**\n * @name Foo\n */` yields node.text starting with `*` (from the 2nd `*` of `/**`).
  // We verify it starts with `*` and contains at least one `@tag` line to avoid mistaking
  // decorative banners like `/*** ... ***/` for metadata headers.
  const fullInner = reconstructCommentInner(first);
  if (fullInner.startsWith('*') && /@[A-Za-z][A-Za-z0-9_-]*\b/.test(fullInner)) {
    return first;
  }
  return null;
}

/**
 * Reconstructs the exact raw text inside `/*` and `*\/` for a PostCSS Comment node.
 */
export function reconstructCommentInner(comment: Comment): string {
  const left = comment.raws.left ?? '';
  const right = comment.raws.right ?? '';
  return `${left}${comment.text}${right}`;
}

/**
 * Assigns exact inner text between `/*` and `*\/` on a PostCSS Comment node
 * without PostCSS inserting extra spaces during serialization.
 */
function setCommentInnerExact(comment: Comment, inner: string): void {
  comment.raws.left = '';
  comment.raws.right = '';
  comment.text = inner;
}

/**
 * Parses metadata fields from the leading JSDoc block of a PostCSS Root.
 */
export function parseMetadata(root: Root): ThemeMetadata {
  const result: ThemeMetadata = {
    extras: {},
    hasHeader: false,
  };

  const comment = findMetadataComment(root);
  if (!comment) return result;

  result.hasHeader = true;
  const inner = reconstructCommentInner(comment);
  const lines = inner.split(/\r\n|\n/);

  for (const line of lines) {
    const trimmedLine = line.replace(/^\*$/, '').trim();
    if (!trimmedLine) continue;
    const match = line.match(META_LINE_RE);
    if (!match) continue;
    const key = match[2].toLowerCase();
    const value = (match[3] ?? '').trim();
    if (isKnownMetadataKey(key)) {
      result[key] = value;
    } else {
      result.extras[key] = value;
    }
  }

  return result;
}

/**
 * Updates, adds, or removes a single metadata field inside the leading JSDoc comment,
 * preserving exact line endings, indentation, prefixes, and any adjacent `*//*` banner.
 */
export function setMetadataField(
  root: Root,
  key: MetadataKey | string,
  value: string | undefined,
  sourceForEol?: string
): void {
  const eol = sourceForEol ? detectLineEnding(sourceForEol) : detectLineEnding(root.toString());
  const targetKey = key.toLowerCase();
  const comment = findMetadataComment(root);

  if (!comment) {
    if (value === undefined || value.trim() === '') return;
    const headerInner = `*${eol} * @${key} ${value.trim()}${eol} `;
    const newComment = _makeComment(headerInner);
    newComment.raws.before = '';
    if (root.first) {
      root.first.raws.before = root.first.raws.before || eol;
      root.insertBefore(root.first, newComment);
    } else {
      root.append(newComment);
    }
    return;
  }

  const inner = reconstructCommentInner(comment);
  const hasCrlf = inner.includes('\r\n');
  const blockEol = hasCrlf ? '\r\n' : eol;
  const lines = inner.split(/\r\n|\n/);

  let foundIndex = -1;
  let samplePrefix = ' * ';

  for (let i = 0; i < lines.length; i++) {
    const match = lines[i].match(META_LINE_RE);
    if (match) {
      if (match[1]) samplePrefix = match[1];
      if (match[2].toLowerCase() === targetKey) {
        foundIndex = i;
        break;
      }
    }
  }

  if (value === undefined) {
    // Delete line cleanly
    if (foundIndex !== -1) {
      lines.splice(foundIndex, 1);
      setCommentInnerExact(comment, lines.join(blockEol));
    }
    return;
  }

  if (foundIndex !== -1) {
    // Replace only the value portion while keeping prefix and trailing whitespace intact
    const lineMatch = lines[foundIndex].match(META_LINE_RE)!;
    const prefix = lineMatch[1];
    const originalTag = lineMatch[2];
    const trailing = lineMatch[4];
    lines[foundIndex] = `${prefix}@${originalTag} ${value}${trailing}`;
    setCommentInnerExact(comment, lines.join(blockEol));
  } else {
    // Insert before the closing line (usually " ") so ` * @key value\r\n ` stays tidy
    const insertLine = `${samplePrefix}@${key} ${value}`;
    const lastLine = lines[lines.length - 1];
    if (lines.length > 0 && /^[ \t]*$/.test(lastLine)) {
      lines.splice(lines.length - 1, 0, insertLine);
    } else {
      lines.push(insertLine);
    }
    setCommentInnerExact(comment, lines.join(blockEol));
  }
}

function _makeComment(inner: string): Comment {
  const c = postcssComment({ text: inner });
  c.raws.left = '';
  c.raws.right = '';
  return c;
}

/**
 * Checks whether a given node is the leading JSDoc metadata comment.
 */
export function isMetadataCommentNode(root: Root, node: Node): boolean {
  const meta = findMetadataComment(root);
  return meta !== null && node === meta;
}
