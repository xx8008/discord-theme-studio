import type { CSSProperties } from 'react';
import type { ParsedTheme, SemanticSlot } from '../../engine';
import type { StudioSettings } from '../../store/themeStore';
import { parseCssColor } from '../../utils/color';

export interface PreviewStyleBundle {
  /** CSS variables injected onto the Discord clone root container */
  cssVars: Record<string, string>;
  /** Wallpaper layer style (image/gradient, size, position, repeat, blur, opacity) */
  wallpaperStyle: CSSProperties;
  /** Color overlay tint placed above the wallpaper */
  overlayStyle: CSSProperties;
  /** Home button background image/gradient + size */
  homeButtonStyle: CSSProperties;
  /** Whether a custom wallpaper image/gradient is active */
  hasWallpaper: boolean;
  /** True when OS Window Transparency checkerboard should display */
  isTransparentMode: boolean;
  /** Summary of resolved semantic slots for diagnostics / inspector */
  resolvedSlots: Partial<Record<SemanticSlot, string>>;
}

function normalizeOpacity(raw: string | undefined): number {
  if (!raw) return 1;
  const n = Number.parseFloat(raw.trim());
  if (!Number.isFinite(n)) return 1;
  return Math.min(1, Math.max(0, n));
}

function normalizeCssBgSize(raw: string | undefined): string {
  if (!raw) return 'cover';
  const trimmed = raw.trim();
  const lower = trimmed.toLowerCase();
  if (lower === 'cover' || lower === 'contain' || lower === 'auto') return lower;
  return trimmed;
}

function applyAlphaToColor(color: string, opacityPercent: number): string {
  const parsed = parseCssColor(color);
  if (!parsed) return color;
  const alpha = Math.min(1, Math.max(0, opacityPercent / 100));
  return `rgba(${parsed.r}, ${parsed.g}, ${parsed.b}, ${Number(alpha.toFixed(2))})`;
}

/**
 * Converts a ParsedTheme (Standalone Visual Refresh tokens OR Smart Import aliases)
 * plus optional StudioSettings into live CSS custom properties and surface layers
 * applied directly to the 1:1 Discord clone.
 */
export function buildPreviewStyles(
  parsed: ParsedTheme,
  studio?: StudioSettings
): PreviewStyleBundle {
  const rawVars = new Map<string, string>();
  const resolvedSlots: Partial<Record<SemanticSlot, string>> = {};

  for (const v of parsed.variables) {
    rawVars.set(v.name.toLowerCase(), v.value.trim());
    if (v.semanticSlot && !(v.semanticSlot in resolvedSlots)) {
      resolvedSlots[v.semanticSlot] = v.value.trim();
    }
  }

  const pick = (slot: SemanticSlot, fallbacks: string[], defaultValue: string): string => {
    const viaSlot = resolvedSlots[slot];
    if (viaSlot) return viaSlot;
    for (const name of fallbacks) {
      const hit = rawVars.get(name.toLowerCase());
      if (hit) return hit;
    }
    return defaultValue;
  };

  const bgImage = resolvedSlots['bg.image'];
  const bgColor = resolvedSlots['bg.color'];
  const bgPosition = resolvedSlots['bg.position'] ?? 'center';
  const bgSize = normalizeCssBgSize(resolvedSlots['bg.size']);
  const bgRepeat = resolvedSlots['bg.repeat'] ?? 'no-repeat';
  const bgBlur = resolvedSlots['bg.blur'] ?? '0px';
  const bgOpacity = normalizeOpacity(resolvedSlots['bg.opacity']);
  const isTransparentMode = studio?.backgroundMode === 'transparent';
  const hasWallpaper =
    !isTransparentMode &&
    Boolean(bgImage && bgImage.toLowerCase() !== 'none') &&
    (studio === undefined || studio.backgroundMode === 'wallpaper');

  const accentPrimary = pick('accent.primary', ['--brand-500', '--brand-experiment'], '#5865f2');
  const accentSecondary = pick(
    'accent.secondary',
    ['--brand-560', '--brand-experiment-560'],
    '#4752c4'
  );
  const fontPrimary = pick(
    'font.primary',
    ['--font-primary', '--font-display', '--customfont'],
    "'Inter', 'Segoe UI', system-ui, sans-serif"
  );

  const glassActive = hasWallpaper || isTransparentMode;

  let baseLowest = rawVars.get('--background-base-lowest')
    ?? rawVars.get('--background-tertiary')
    ?? (glassActive ? 'rgba(13, 13, 16, 0.58)' : '#121214');
  let baseLower = rawVars.get('--background-base-lower')
    ?? rawVars.get('--background-secondary')
    ?? (glassActive ? 'rgba(18, 18, 22, 0.52)' : '#1a1a1e');
  let baseLow = rawVars.get('--background-base-low')
    ?? rawVars.get('--background-secondary-alt')
    ?? (glassActive ? 'rgba(15, 15, 20, 0.62)' : '#16161a');
  let chatSurface = rawVars.get('--bg-base-primary')
    ?? rawVars.get('--bg-overlay-chat')
    ?? rawVars.get('--background-primary')
    ?? (glassActive ? 'rgba(20, 20, 25, 0.36)' : '#202024');
  let elevatedSurface = rawVars.get('--background-surface-high')
    ?? rawVars.get('--background-floating')
    ?? (glassActive ? 'rgba(24, 24, 30, 0.88)' : '#242429');
  let inputSurface = rawVars.get('--background-surface-highest')
    ?? rawVars.get('--channeltextarea-background')
    ?? (glassActive ? 'rgba(30, 30, 38, 0.68)' : '#2a2a30');
  let codeBg = pick('code.background', ['--backgroundcode'], glassActive ? 'rgba(0,0,0,0.5)' : '#141417');
  const codeHeader = pick('code.header', ['--backgroundname'], glassActive ? 'rgba(0,0,0,0.55)' : '#1c1c21');

  if (studio && glassActive) {
    baseLowest = applyAlphaToColor(baseLowest, studio.panelGlass.guilds.opacity);
    baseLower = applyAlphaToColor(baseLower, studio.panelGlass.channels.opacity);
    baseLow = applyAlphaToColor(baseLow, studio.panelGlass['user-panel'].opacity);
    chatSurface = applyAlphaToColor(chatSurface, studio.panelGlass.chat.opacity);
    elevatedSurface = applyAlphaToColor(elevatedSurface, studio.panelGlass.popouts.opacity);
    inputSurface = applyAlphaToColor(inputSurface, studio.panelGlass['chat-input'].opacity);
    codeBg = applyAlphaToColor(codeBg, studio.panelGlass['code-blocks'].opacity);
  }

  const cssVars: Record<string, string> = {
    '--dts-accent': accentPrimary,
    '--dts-accent-secondary': accentSecondary,
    '--dts-font': fontPrimary,
    '--dts-bg-lowest': baseLowest,
    '--dts-bg-lower': baseLower,
    '--dts-bg-low': baseLow,
    '--dts-bg-chat': chatSurface,
    '--dts-bg-elevated': elevatedSurface,
    '--dts-bg-input': inputSurface,
    '--dts-mod-subtle': rawVars.get('--background-mod-subtle')
      ?? rawVars.get('--background-modifier-hover')
      ?? 'rgba(255, 255, 255, 0.06)',
    '--dts-mod-normal': rawVars.get('--background-mod-normal')
      ?? rawVars.get('--background-modifier-selected')
      ?? 'rgba(255, 255, 255, 0.1)',
    '--dts-mod-strong': rawVars.get('--background-mod-strong')
      ?? rawVars.get('--background-modifier-active')
      ?? 'rgba(255, 255, 255, 0.14)',
    '--dts-text': rawVars.get('--text-default') ?? rawVars.get('--text-normal') ?? '#f2f3f5',
    '--dts-text-muted': rawVars.get('--text-muted') ?? '#949ba4',
    '--dts-text-strong': rawVars.get('--text-strong') ?? rawVars.get('--header-primary') ?? '#ffffff',
    '--dts-text-link': rawVars.get('--text-link') ?? accentPrimary,
    '--dts-border': rawVars.get('--border-subtle')
      ?? rawVars.get('--background-modifier-accent')
      ?? 'rgba(255, 255, 255, 0.08)',
    '--dts-positive': rawVars.get('--status-positive') ?? '#23a55a',
    '--dts-warning': rawVars.get('--status-warning') ?? '#f0b232',
    '--dts-danger': rawVars.get('--status-danger') ?? '#da373c',
    '--dts-scroll-thumb': rawVars.get('--scrollbar-auto-thumb')
      ?? rawVars.get('--scrollbar-thin-thumb')
      ?? 'rgba(255, 255, 255, 0.22)',
    '--dts-scroll-track': rawVars.get('--scrollbar-auto-track')
      ?? rawVars.get('--scrollbar-thin-track')
      ?? 'transparent',
    '--dts-code-bg': codeBg,
    '--dts-code-header': codeHeader,
    '--dts-glass-blur': glassActive
      ? `${studio?.panelGlass.chat.blur ?? 10}px`
      : '0px',
  };

  for (const v of parsed.variables) {
    cssVars[v.name] = v.value;
  }

  const filterParts: string[] = [];
  if (bgBlur && bgBlur !== '0px' && bgBlur !== '0') {
    filterParts.push(`blur(${bgBlur})`);
  }
  if (studio && studio.brightness !== 100) {
    filterParts.push(`brightness(${studio.brightness}%)`);
  }
  if (studio && studio.saturation !== 100) {
    filterParts.push(`saturate(${studio.saturation}%)`);
  }

  const wallpaperStyle: CSSProperties = hasWallpaper
    ? {
        backgroundImage: bgImage,
        backgroundPosition: bgPosition,
        backgroundSize: bgSize,
        backgroundRepeat: bgRepeat,
        filter: filterParts.length > 0 ? filterParts.join(' ') : undefined,
        opacity: bgOpacity,
        transform: bgBlur && bgBlur !== '0px' && bgBlur !== '0' ? 'scale(1.06)' : undefined,
      }
    : {};

  const overlayStyle: CSSProperties = {
    backgroundColor: isTransparentMode
      ? 'transparent'
      : (bgColor ?? (hasWallpaper ? 'rgba(13, 13, 13, 0.35)' : 'transparent')),
  };

  const homeImage = resolvedSlots['home.image'];
  const homeSize = normalizeCssBgSize(resolvedSlots['home.size']);
  const homeButtonStyle: CSSProperties = homeImage
    ? {
        backgroundImage: homeImage,
        backgroundSize: homeSize,
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
      }
    : {};

  return {
    cssVars,
    wallpaperStyle,
    overlayStyle,
    homeButtonStyle,
    hasWallpaper,
    isTransparentMode,
    resolvedSlots,
  };
}
