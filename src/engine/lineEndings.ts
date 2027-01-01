import type { LineEnding } from './types';

export function detectLineEnding(source: string): LineEnding {
  const crlfCount = (source.match(/\r\n/g) ?? []).length;
  const lfCount = (source.replace(/\r\n/g, '').match(/\n/g) ?? []).length;
  if (crlfCount > 0 && crlfCount >= lfCount) {
    return '\r\n';
  }
  return '\n';
}

export function hasTrailingNewline(source: string): boolean {
  return source.endsWith('\n') || source.endsWith('\r\n');
}

export function normalizeNewlines(text: string, eol: LineEnding): string {
  return text.replace(/\r\n|\n/g, eol);
}

/**
 * Returns true if the string between two nodes stays on the same physical line
 * (i.e. contains no CR or LF characters).
 */
export function isSameLineGap(rawBefore: string | undefined): boolean {
  if (rawBefore === undefined) return false;
  return !rawBefore.includes('\n') && !rawBefore.includes('\r');
}
