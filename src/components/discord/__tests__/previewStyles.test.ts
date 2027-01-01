import { describe, expect, it } from 'vitest';
import { generateStandaloneTheme, parseTheme } from '../../../engine';
import { SAMPLE_THEME_ALT_CRLF, SAMPLE_THEME_CRLF } from '../../../engine/__tests__/sampleFixtures';
import { buildPreviewStyles } from '../previewStyles';
import { REGION_INFO } from '../regionMeta';

describe('Discord Clone preview style binding', () => {
  it('binds community theme aliases accurately onto wallpaper, home button, and code blocks', () => {
    const parsed = parseTheme(SAMPLE_THEME_CRLF);
    const bundle = buildPreviewStyles(parsed);

    expect(bundle.hasWallpaper).toBe(true);
    expect(bundle.cssVars['--dts-accent']).toBe('rgb(96, 62, 207)');
    expect(bundle.cssVars['--dts-accent-secondary']).toBe('rgb(80, 51, 173)');
    expect(bundle.cssVars['--dts-code-bg']).toBe('rgba(0,0,0,.5)');
    expect(bundle.cssVars['--dts-code-header']).toBe('rgba(0,0,0,.5)');
    expect(bundle.wallpaperStyle.backgroundSize).toBe('cover');
    expect(bundle.wallpaperStyle.opacity).toBe(0.5);
    expect(bundle.homeButtonStyle.backgroundImage).toContain('home.jpg');
    expect(bundle.homeButtonStyle.backgroundSize).toBe('cover');
  });

  it('applies blur filter for alternate theme fixture (100px)', () => {
    const bundle = buildPreviewStyles(parseTheme(SAMPLE_THEME_ALT_CRLF));

    expect(bundle.hasWallpaper).toBe(true);
    expect(bundle.wallpaperStyle.filter).toBe('blur(100px)');
    expect(bundle.wallpaperStyle.opacity).toBe(0.65);
    expect(bundle.cssVars['--dts-accent']).toBe('#36D1DC');
  });

  it('binds Standalone Visual Refresh tokens without enabling glass wallpaper mode', () => {
    const bundle = buildPreviewStyles(parseTheme(generateStandaloneTheme()));
    expect(bundle.hasWallpaper).toBe(false);
    expect(bundle.cssVars['--dts-bg-lowest']).toBe('#121214');
    expect(bundle.cssVars['--dts-bg-lower']).toBe('#1a1a1e');
    expect(bundle.cssVars['--dts-bg-chat']).toBe('#202024');
    expect(bundle.cssVars['--dts-accent']).toBe('#5865f2');
  });

  it('registers all required clickable regions in REGION_INFO', () => {
    const required = [
      'titlebar',
      'home-button',
      'guilds',
      'channels',
      'user-panel',
      'channel-header',
      'chat',
      'code-blocks',
      'chat-input',
      'members',
      'scrollbars',
      'popouts',
      'modals',
      'tooltips',
    ] as const;

    for (const id of required) {
      expect(REGION_INFO[id]).toBeDefined();
      expect(REGION_INFO[id].boundVariables.length).toBeGreaterThan(0);
    }
  });
});
