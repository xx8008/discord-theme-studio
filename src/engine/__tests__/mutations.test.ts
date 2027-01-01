import { describe, expect, it } from 'vitest';
import {
  deleteDeclaration,
  extractParsedTheme,
  parseThemeAst,
  serializeThemeAst,
  updateDeclarationValue,
  upsertDeclaration,
} from '../astEngine';
import { SAMPLE_THEME_CRLF } from './sampleFixtures';

describe('Lossless AST mutations (update, upsert, delete, prune)', () => {
  it('updates only the value node and preserves zero-space inline comments', () => {
    const original = SAMPLE_THEME_CRLF;
    const handle = parseThemeAst(original);

    expect(updateDeclarationValue(handle, '--backgroundBlur', '12px')).toBe(true);
    expect(
      updateDeclarationValue(handle, '--homeImage', "url('https://example.com/home-new.png')")
    ).toBe(true);

    const output = serializeThemeAst(handle);
    // Exact zero-space inline comment preserved!
    expect(output).toContain(
      "--homeImage: url('https://example.com/home-new.png');/* Home button image, must be a direct link"
    );
    expect(output).toContain('--backgroundBlur: 12px; /* Set to 0 to remove blur');

    // Reversing both edits restores the original byte-for-byte
    updateDeclarationValue(handle, '--backgroundBlur', '0px');
    updateDeclarationValue(handle, '--homeImage', "url('https://example.com/home.jpg')");
    expect(serializeThemeAst(handle)).toBe(original);
  });

  it('deletes a declaration cleanly without touching adjacent section header comments', () => {
    const handle = parseThemeAst(SAMPLE_THEME_CRLF);

    expect(deleteDeclaration(handle, '--themeColor1')).toBe(true);
    const output = serializeThemeAst(handle);

    expect(output).not.toContain('--themeColor1');
    expect(output).not.toContain("/* Theme's color 1 */");
    expect(output).toContain('/* COLORS */');
    expect(output).toContain('--themeColor2: rgb(80, 51, 173);');
  });

  it('adds a layered override block and prunes it completely on deletion', () => {
    const original = SAMPLE_THEME_CRLF;
    const handle = parseThemeAst(original);

    upsertDeclaration(handle, '[class*="chat_"]', 'backdrop-filter', 'blur(8px)');
    const withOverride = serializeThemeAst(handle);
    expect(withOverride).toContain('[class*="chat_"] {');
    expect(withOverride).toContain('backdrop-filter: blur(8px);');

    const parsed = extractParsedTheme(handle);
    expect(parsed.overrides.some((o) => o.selector === '[class*="chat_"]')).toBe(true);

    expect(deleteDeclaration(handle, 'backdrop-filter', '[class*="chat_"]')).toBe(true);
    const pruned = serializeThemeAst(handle);
    expect(pruned).not.toContain('[class*="chat_"]');
    expect(pruned).toBe(original);
  });

  it('prunes empty :root ruleset when its final declaration is deleted', () => {
    const css = `:root {\n  --onlyVar: #fff; /* solo */\n}\n`;
    const handle = parseThemeAst(css);
    expect(deleteDeclaration(handle, '--onlyVar')).toBe(true);
    expect(serializeThemeAst(handle).trim()).toBe('');
  });
});
