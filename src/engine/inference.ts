import type { ColorFormat, InferredValue, KeywordCategory, QuoteStyle } from './types';

const HEX_COLOR_RE = /^#([0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;
const FUNC_COLOR_RE = /^(rgba?|hsla?)\(\s*[^()]+\s*\)$/i;
const URL_RE = /^url\(\s*(?:"([^"]*)"|'([^']*)'|([^)\s'"]*))\s*\)$/is;
const GRADIENT_RE = /^(?:repeating-)?(?:linear|radial|conic)-gradient\(/i;
const LENGTH_RE = /^(-?(?:\d+\.?\d*|\.\d+))(px|rem|em|%|vw|vh|vmin|vmax|ch|ex)$/i;
const UNITLESS_DECIMAL_RE = /^(?:\d+\.?\d*|\.\d+)$/;

const BG_SIZE_KEYWORDS = new Set(['cover', 'contain', 'auto', '100% 100%', '100% auto', 'auto 100%']);
const BG_REPEAT_KEYWORDS = new Set(['no-repeat', 'repeat', 'repeat-x', 'repeat-y', 'space', 'round']);
const BG_POSITION_TOKENS = new Set(['center', 'top', 'bottom', 'left', 'right']);
const GENERIC_FONTS = new Set([
  'sans-serif',
  'serif',
  'monospace',
  'cursive',
  'fantasy',
  'system-ui',
  'ui-sans-serif',
  'ui-serif',
  'ui-monospace',
  'ui-rounded',
]);

function detectKeywordCategory(value: string, propName?: string): KeywordCategory | undefined {
  const lower = value.toLowerCase().replace(/\s+/g, ' ').trim();
  const propLower = (propName ?? '').toLowerCase();

  if (BG_SIZE_KEYWORDS.has(lower)) return 'background-size';
  if (BG_REPEAT_KEYWORDS.has(lower)) return 'background-repeat';

  const parts = lower.split(' ');
  if (parts.length >= 1 && parts.length <= 2 && parts.every((p) => BG_POSITION_TOKENS.has(p))) {
    return 'background-position';
  }

  // Soft hint from property name for compound sizes like "120% 80%"
  if (propLower.includes('size') && /^\d+%(\s+\d+%)?$/.test(lower)) {
    return 'background-size';
  }

  return undefined;
}

function parseFontStack(value: string): { primaryFont: string; fontFallbacks: string[] } | null {
  if (!value.includes(',') && !/^['"][^'"]+['"]$/.test(value) && !GENERIC_FONTS.has(value.toLowerCase())) {
    return null;
  }
  // Avoid misclassifying rgb()/rgba()/gradients as font stacks
  if (value.includes('(')) return null;

  const segments = value
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  if (segments.length === 0) return null;

  const hasQuoted = segments.some((s) => /^['"].+['"]$/.test(s));
  const hasGeneric = segments.some((s) => GENERIC_FONTS.has(s.toLowerCase()));
  if (!hasQuoted && !hasGeneric) return null;

  const stripQuotes = (s: string) => s.replace(/^['"]|['"]$/g, '');
  return {
    primaryFont: stripQuotes(segments[0]),
    fontFallbacks: segments.slice(1).map(stripQuotes),
  };
}

/**
 * Infers the most specific UI control type for a CSS property value.
 * Always preserves `raw` verbatim so mixed casing (`Cover`) or leading dots (`.5`)
 * remain untouched unless the user edits them.
 */
export function inferValueType(rawValue: string, propName?: string): InferredValue {
  const raw = rawValue;
  const trimmed = rawValue.trim();
  const propLower = (propName ?? '').toLowerCase();

  // 1. Hex colors
  if (HEX_COLOR_RE.test(trimmed)) {
    return { type: 'color', raw, colorFormat: 'hex' };
  }

  // 2. Functional colors (rgb, rgba, hsl, hsla)
  const fnMatch = trimmed.match(FUNC_COLOR_RE);
  if (fnMatch) {
    const colorFormat = fnMatch[1].toLowerCase() as ColorFormat;
    return { type: 'color', raw, colorFormat };
  }

  // 3. url(...) images (including data:image/ Base64 URIs)
  const urlMatch = trimmed.match(URL_RE);
  if (urlMatch) {
    const imageQuoteStyle: QuoteStyle =
      urlMatch[1] !== undefined ? 'double' : urlMatch[2] !== undefined ? 'single' : 'none';
    const imageUrl = urlMatch[1] ?? urlMatch[2] ?? urlMatch[3] ?? '';
    return {
      type: 'image',
      raw,
      imageUrl,
      imageQuoteStyle,
      isDataUri: /^data:image\//i.test(imageUrl),
    };
  }

  // 4. CSS Gradients
  if (GRADIENT_RE.test(trimmed)) {
    return { type: 'gradient', raw };
  }

  // 5. Lengths & Blur (0px, 10px, 100px, .5rem, 50%)
  const lenMatch = trimmed.match(LENGTH_RE);
  if (lenMatch) {
    return {
      type: 'length',
      raw,
      number: Number.parseFloat(lenMatch[1]),
      unit: lenMatch[2].toLowerCase(),
      leadingDot: lenMatch[1].startsWith('.') || lenMatch[1].startsWith('-.'),
    };
  }

  // 6. Opacity & unitless decimals in [0, 1] (including .5, .65, 0, 1)
  if (UNITLESS_DECIMAL_RE.test(trimmed)) {
    const num = Number.parseFloat(trimmed);
    const isOpacityHint = propLower.includes('opacity') || propLower.includes('alpha');
    if (num >= 0 && num <= 1 && (trimmed.includes('.') || isOpacityHint || num === 0 || num === 1)) {
      return {
        type: 'opacity',
        raw,
        number: num,
        leadingDot: trimmed.startsWith('.'),
      };
    }
  }

  // 7. CSS Keywords (case-insensitive: Cover -> cover, no-repeat, center, 100% 100%)
  const keywordCategory = detectKeywordCategory(trimmed, propName);
  if (keywordCategory) {
    return {
      type: 'keyword',
      raw,
      keyword: trimmed.toLowerCase().replace(/\s+/g, ' '),
      keywordCategory,
    };
  }

  // 8. Font stacks
  const fontInfo = parseFontStack(trimmed);
  if (fontInfo) {
    return {
      type: 'font',
      raw,
      primaryFont: fontInfo.primaryFont,
      fontFallbacks: fontInfo.fontFallbacks,
    };
  }

  return { type: 'unknown', raw };
}
