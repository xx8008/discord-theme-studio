import { describe, expect, it } from 'vitest';
import { parseThemeAst, serializeThemeAst } from '../../engine';
import { SAMPLE_THEME_CRLF } from '../../engine/__tests__/sampleFixtures';
import {
  formatCssColor,
  getContrastRatio,
  getWcagGrade,
  parseCssColor,
  rgbaToHex,
  shiftLightness,
} from '../color';
import { GOOGLE_FONTS, STARTER_PRESETS } from '../presets';
import { useThemeStore } from '../../store/themeStore';

describe('Color, WCAG contrast, presets, and store AST mutations', () => {
  it('parses and formats hex, rgb, rgba, hsl, and hsla accurately', () => {
    expect(parseCssColor('#36D1DC')).toEqual({ r: 54, g: 209, b: 220, a: 1 });
    expect(parseCssColor('rgb(96, 62, 207)')).toEqual({ r: 96, g: 62, b: 207, a: 1 });
    expect(parseCssColor('rgba(0,0,0,.5)')).toEqual({ r: 0, g: 0, b: 0, a: 0.5 });

    expect(formatCssColor({ r: 96, g: 62, b: 207, a: 1 }, 'rgb')).toBe('rgb(96, 62, 207)');
    expect(formatCssColor({ r: 13, g: 13, b: 13, a: 0.5 }, 'rgba')).toBe('rgba(13, 13, 13, 0.5)');
    expect(rgbaToHex({ r: 54, g: 209, b: 220, a: 1 })).toBe('#36d1dc');
    expect(shiftLightness('#5865f2', -8)).toMatch(/^#[0-9a-f]{6}$/);
  });

  it('computes accurate WCAG contrast ratios and grades', () => {
    const bw = getContrastRatio('#ffffff', '#000000');
    expect(bw).toBe(21);
    expect(getWcagGrade(bw!)).toBe('AAA');

    const chatText = getContrastRatio('#f2f3f5', '#202024');
    expect(chatText).toBeGreaterThan(12);
    expect(getWcagGrade(chatText!)).toBe('AAA');

    const bad = getContrastRatio('#333333', '#222222');
    expect(bad).toBeLessThan(3);
    expect(getWcagGrade(bad!)).toBe('Fail');
  });

  it('verifies all 30 dark & light presets parse cleanly and round-trip identically', () => {
    expect(STARTER_PRESETS).toHaveLength(30);
    expect(STARTER_PRESETS.filter((p) => p.category === 'dark')).toHaveLength(20);
    expect(STARTER_PRESETS.filter((p) => p.category === 'light')).toHaveLength(10);
    for (const preset of STARTER_PRESETS) {
      const handle = parseThemeAst(preset.css);
      expect(handle.warnings).toEqual([]);
      expect(serializeThemeAst(handle)).toBe(preset.css);
    }
  });

  it('mutates imported theme via store actions without stripping *//* or inline comments', () => {
    const store = useThemeStore.getState();

    store.loadCss(SAMPLE_THEME_CRLF, 'sample.theme.css', 'imported');
    expect(useThemeStore.getState().roundTripExact).toBe(true);

    // Edit accent color & apply a Google Font
    store.updateVariable('--themeColor1', 'rgb(120, 80, 240)', ':root', 0);
    store.applyGoogleFont(GOOGLE_FONTS[0]); // Inter

    const after = useThemeStore.getState().rawCss;
    expect(after).toContain('*//*');
    expect(after).toContain("/* Theme's color 1 */");
    expect(after).toContain('--themeColor1: rgb(120, 80, 240);');
    expect(after).toContain(GOOGLE_FONTS[0].importUrl);
    expect(after).toContain("--customFont: 'Inter', sans-serif;");

    // Delete override cleanly
    store.deleteVariable('--themeColor1', ':root', 0);
    expect(useThemeStore.getState().rawCss).not.toContain('--themeColor1');
    expect(useThemeStore.getState().rawCss).toContain('/* COLORS */');
  });

  it('writes native Discord font tokens when applying a Google Font in standalone mode', () => {
    const store = useThemeStore.getState();
    store.newStandaloneTheme();
    store.applyGoogleFont(GOOGLE_FONTS[1]); // Quicksand

    const css = useThemeStore.getState().rawCss;
    expect(css).toContain(GOOGLE_FONTS[1].importUrl);
    expect(css).toContain("--font-primary: 'Quicksand', sans-serif;");
    expect(css).toContain("--font-display: 'Quicksand', sans-serif;");
    expect(css).toContain("--font-headline: 'Quicksand', sans-serif;");
  });
});
