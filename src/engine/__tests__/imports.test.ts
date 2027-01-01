import { describe, expect, it } from 'vitest';
import { parseThemeAst, serializeThemeAst } from '../astEngine';
import { addImport, parseImports, removeImport, reorderImport, toggleImport } from '../imports';
import { SAMPLE_THEME_ALT_CRLF, SAMPLE_THEME_CRLF } from './sampleFixtures';

describe('@import manager', () => {
  it('parses order, quote styles, Google Font flag, and trailing inline comments', () => {
    const imports = parseImports(parseThemeAst(SAMPLE_THEME_ALT_CRLF).root);

    expect(imports).toHaveLength(5);
    expect(imports[0].quoteStyle).toBe('double');
    expect(imports[3].inlineComment?.trim()).toBe('Code Block Styles');
    expect(imports[4].quoteStyle).toBe('single');
    expect(imports[4].isGoogleFont).toBe(true);
    expect(imports[4].inlineComment?.trim()).toContain('Custom font import link');
  });

  it('toggles an @import off and back on identically', () => {
    const original = SAMPLE_THEME_CRLF;
    const handle = parseThemeAst(original);

    toggleImport(handle.root, 3, true);
    const disabledCss = serializeThemeAst(handle);
    expect(disabledCss).toContain(
      '/* @import url("https://example.com/core/hljs.css"); */ /* Code Block Styles */'
    );

    const parsedDisabled = parseImports(handle.root);
    expect(parsedDisabled[3].disabled).toBe(true);

    toggleImport(handle.root, 3, false);
    expect(serializeThemeAst(handle)).toBe(original);
  });

  it('reorders @imports while keeping trailing inline comments attached', () => {
    const handle = parseThemeAst(SAMPLE_THEME_CRLF);

    expect(reorderImport(handle.root, 3, 0)).toBe(true);
    const imports = parseImports(handle.root);
    expect(imports[0].url).toContain('hljs.css');
    expect(imports[0].inlineComment?.trim()).toBe('Code Block Styles');
    expect(imports[1].url).toContain('base.css');
  });

  it('adds and deletes @imports while preserving CRLF endings', () => {
    const original = SAMPLE_THEME_CRLF;
    const handle = parseThemeAst(original);

    addImport(
      handle.root,
      {
        url: 'https://fonts.googleapis.com/css2?family=Inter:wght@400;700&display=swap',
        inlineComment: ' Added font ',
      },
      original
    );
    expect(parseImports(handle.root)).toHaveLength(6);
    expect(serializeThemeAst(handle)).toContain(
      '\r\n@import url("https://fonts.googleapis.com/css2?family=Inter:wght@400;700&display=swap"); /* Added font */'
    );

    removeImport(handle.root, 5);
    expect(parseImports(handle.root)).toHaveLength(5);
    expect(serializeThemeAst(handle)).toBe(original);
  });
});
