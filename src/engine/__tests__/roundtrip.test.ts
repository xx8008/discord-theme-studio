import { describe, expect, it } from 'vitest';
import { extractParsedTheme, parseThemeAst, serializeThemeAst } from '../astEngine';
import { generateStandaloneTheme } from '../standalone';
import { hashThemeContent } from '../hash';
import { SAMPLE_THEME_ALT_CRLF, SAMPLE_THEME_CRLF } from './sampleFixtures';

describe('Lossless AST round-trip fidelity', () => {
  for (const [label, original] of [
    ['SAMPLE_THEME_CRLF', SAMPLE_THEME_CRLF],
    ['SAMPLE_THEME_ALT_CRLF', SAMPLE_THEME_ALT_CRLF],
  ] as const) {
    it(`preserves ${label} byte-for-byte`, () => {
      const handle = parseThemeAst(original);
      const output = serializeThemeAst(handle);

      expect(output).toBe(original);
      expect(hashThemeContent(output)).toBe(hashThemeContent(original));
      expect(handle.warnings).toEqual([]);
    });
  }

  it('keeps adjacent *//* ASCII art banners separate from JSDoc metadata', () => {
    const handle = parseThemeAst(SAMPLE_THEME_CRLF);
    expect(handle.root.nodes?.[0]?.type).toBe('comment');
    expect(handle.root.nodes?.[1]?.type).toBe('comment');
    expect(handle.root.nodes?.[1]?.raws.before).toBe('');
  });

  it('preserves CRLF endings and trailing newline status accurately', () => {
    const parsed = extractParsedTheme(parseThemeAst(SAMPLE_THEME_CRLF));

    expect(parsed.lineEnding).toBe('\r\n');
    expect(parsed.hasTrailingNewline).toBe(true);
    expect(parsed.metadata.name).toBe('Sample Space');
    expect(parsed.imports).toHaveLength(5);
    expect(parsed.variables).toHaveLength(14);

    // Also verify a file with NO trailing newline stays without one
    const noEofNewline = SAMPLE_THEME_CRLF.replace(/\r\n$/, '');
    const noEofHandle = parseThemeAst(noEofNewline);
    expect(noEofHandle.hasTrailingNewline).toBe(false);
    expect(serializeThemeAst(noEofHandle)).toBe(noEofNewline);
  });

  it('generates valid Standalone .theme.css that round-trips cleanly', () => {
    const generated = generateStandaloneTheme({ name: 'Test Standalone' });
    const handle = parseThemeAst(generated);
    expect(serializeThemeAst(handle)).toBe(generated);
    expect(handle.warnings).toEqual([]);

    const parsed = extractParsedTheme(handle);
    expect(parsed.metadata.name).toBe('Test Standalone');
    expect(parsed.imports).toHaveLength(0);
    expect(parsed.variables.some((v) => v.name === '--background-base-lowest')).toBe(true);
    expect(parsed.variables.some((v) => v.name === '--background-tertiary')).toBe(true);
  });
});
