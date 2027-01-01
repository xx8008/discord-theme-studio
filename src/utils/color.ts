import type { ColorFormat } from '../engine';

export interface RgbaColor {
  r: number; // 0-255
  g: number; // 0-255
  b: number; // 0-255
  a: number; // 0-1
}

function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}

function hslToRgb(h: number, s: number, l: number): { r: number; g: number; b: number } {
  const hh = ((h % 360) + 360) % 360;
  const ss = clamp(s, 0, 100) / 100;
  const ll = clamp(l, 0, 100) / 100;
  const c = (1 - Math.abs(2 * ll - 1)) * ss;
  const x = c * (1 - Math.abs(((hh / 60) % 2) - 1));
  const m = ll - c / 2;

  let rp = 0;
  let gp = 0;
  let bp = 0;
  if (hh < 60) {
    rp = c; gp = x;
  } else if (hh < 120) {
    rp = x; gp = c;
  } else if (hh < 180) {
    gp = c; bp = x;
  } else if (hh < 240) {
    gp = x; bp = c;
  } else if (hh < 300) {
    rp = x; bp = c;
  } else {
    rp = c; bp = x;
  }

  return {
    r: Math.round((rp + m) * 255),
    g: Math.round((gp + m) * 255),
    b: Math.round((bp + m) * 255),
  };
}

function rgbToHsl(r: number, g: number, b: number): { h: number; s: number; l: number } {
  const rr = clamp(r, 0, 255) / 255;
  const gg = clamp(g, 0, 255) / 255;
  const bb = clamp(b, 0, 255) / 255;
  const max = Math.max(rr, gg, bb);
  const min = Math.min(rr, gg, bb);
  const d = max - min;
  let h = 0;
  const l = (max + min) / 2;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));

  if (d !== 0) {
    if (max === rr) h = ((gg - bb) / d) % 6;
    else if (max === gg) h = (bb - rr) / d + 2;
    else h = (rr - gg) / d + 4;
    h = Math.round(h * 60);
    if (h < 0) h += 360;
  }

  return { h, s: Math.round(s * 100), l: Math.round(l * 100) };
}

export function parseCssColor(input: string): RgbaColor | null {
  const s = input.trim();

  // Hex
  const hexMatch = s.match(/^#([0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i);
  if (hexMatch) {
    const h = hexMatch[1];
    if (h.length === 3 || h.length === 4) {
      const r = Number.parseInt(h[0] + h[0], 16);
      const g = Number.parseInt(h[1] + h[1], 16);
      const b = Number.parseInt(h[2] + h[2], 16);
      const a = h.length === 4 ? Number.parseInt(h[3] + h[3], 16) / 255 : 1;
      return { r, g, b, a };
    }
    const r = Number.parseInt(h.slice(0, 2), 16);
    const g = Number.parseInt(h.slice(2, 4), 16);
    const b = Number.parseInt(h.slice(4, 6), 16);
    const a = h.length === 8 ? Number.parseInt(h.slice(6, 8), 16) / 255 : 1;
    return { r, g, b, a };
  }

  // rgb() / rgba()
  const rgbMatch = s.match(/^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)$/i);
  if (rgbMatch) {
    return {
      r: clamp(Math.round(Number.parseFloat(rgbMatch[1])), 0, 255),
      g: clamp(Math.round(Number.parseFloat(rgbMatch[2])), 0, 255),
      b: clamp(Math.round(Number.parseFloat(rgbMatch[3])), 0, 255),
      a: rgbMatch[4] !== undefined ? clamp(Number.parseFloat(rgbMatch[4]), 0, 1) : 1,
    };
  }

  // hsl() / hsla()
  const hslMatch = s.match(
    /^hsla?\(\s*([\d.]+)(?:deg)?\s*,\s*([\d.]+)%\s*,\s*([\d.]+)%(?:\s*,\s*([\d.]+))?\s*\)$/i
  );
  if (hslMatch) {
    const rgb = hslToRgb(
      Number.parseFloat(hslMatch[1]),
      Number.parseFloat(hslMatch[2]),
      Number.parseFloat(hslMatch[3])
    );
    return {
      ...rgb,
      a: hslMatch[4] !== undefined ? clamp(Number.parseFloat(hslMatch[4]), 0, 1) : 1,
    };
  }

  return null;
}

export function rgbaToHex(color: RgbaColor, includeAlpha = false): string {
  const toHex = (n: number) => clamp(Math.round(n), 0, 255).toString(16).padStart(2, '0');
  const base = `#${toHex(color.r)}${toHex(color.g)}${toHex(color.b)}`;
  if (includeAlpha && color.a < 1) {
    return `${base}${toHex(color.a * 255)}`;
  }
  return base;
}

function formatAlpha(a: number): string {
  const clamped = clamp(a, 0, 1);
  return Number(clamped.toFixed(2)).toString();
}

export function formatCssColor(color: RgbaColor, format: ColorFormat): string {
  const r = clamp(Math.round(color.r), 0, 255);
  const g = clamp(Math.round(color.g), 0, 255);
  const b = clamp(Math.round(color.b), 0, 255);
  const a = clamp(color.a, 0, 1);

  if (a < 1 && (format === 'hex' || format === 'rgb' || format === 'hsl')) {
    return format === 'hsl'
      ? (() => {
          const hsl = rgbToHsl(r, g, b);
          return `hsla(${hsl.h}, ${hsl.s}%, ${hsl.l}%, ${formatAlpha(a)})`;
        })()
      : `rgba(${r}, ${g}, ${b}, ${formatAlpha(a)})`;
  }

  switch (format) {
    case 'hex':
      return rgbaToHex({ r, g, b, a }, false);
    case 'rgb':
      return `rgb(${r}, ${g}, ${b})`;
    case 'rgba':
      return `rgba(${r}, ${g}, ${b}, ${formatAlpha(a)})`;
    case 'hsl': {
      const hsl = rgbToHsl(r, g, b);
      return `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`;
    }
    case 'hsla': {
      const hsl = rgbToHsl(r, g, b);
      return `hsla(${hsl.h}, ${hsl.s}%, ${hsl.l}%, ${formatAlpha(a)})`;
    }
  }
}

export function shiftLightness(hexOrColor: string, deltaPercent: number): string {
  const parsed = parseCssColor(hexOrColor);
  if (!parsed) return hexOrColor;
  const hsl = rgbToHsl(parsed.r, parsed.g, parsed.b);
  const rgb = hslToRgb(hsl.h, hsl.s, clamp(hsl.l + deltaPercent, 5, 95));
  return rgbaToHex({ ...rgb, a: parsed.a }, false);
}

/**
 * Computes WCAG 2.1 relative luminance for an opaque RGB color.
 */
export function relativeLuminance(color: RgbaColor): number {
  const channel = (v: number) => {
    const s = clamp(v, 0, 255) / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * channel(color.r) + 0.7152 * channel(color.g) + 0.0722 * channel(color.b);
}

/**
 * Computes WCAG contrast ratio between foreground and background colors.
 * Returns a number between 1 and 21 (e.g. 4.5+ passes AA normal text).
 */
export function getContrastRatio(fg: string, bg: string): number | null {
  const c1 = parseCssColor(fg);
  const c2 = parseCssColor(bg);
  if (!c1 || !c2) return null;

  // Composite translucent foreground over background for realistic readout
  const effFg: RgbaColor =
    c1.a < 1
      ? {
          r: c1.r * c1.a + c2.r * (1 - c1.a),
          g: c1.g * c1.a + c2.g * (1 - c1.a),
          b: c1.b * c1.a + c2.b * (1 - c1.a),
          a: 1,
        }
      : c1;

  const l1 = relativeLuminance(effFg);
  const l2 = relativeLuminance(c2);
  const bright = Math.max(l1, l2);
  const dark = Math.min(l1, l2);
  return Number(((bright + 0.05) / (dark + 0.05)).toFixed(2));
}

export function getWcagGrade(ratio: number): 'AAA' | 'AA' | 'AA Large' | 'Fail' {
  if (ratio >= 7) return 'AAA';
  if (ratio >= 4.5) return 'AA';
  if (ratio >= 3) return 'AA Large';
  return 'Fail';
}
