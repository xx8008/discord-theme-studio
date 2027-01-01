import { describe, expect, it } from 'vitest';
import { parseThemeAst, serializeThemeAst } from '../astEngine';
import { parseMetadata, setMetadataField } from '../metadata';
import { SAMPLE_THEME_ALT_CRLF, SAMPLE_THEME_CRLF } from './sampleFixtures';

describe('Metadata header parser & updater', () => {
  it('parses all 7 standard JSDoc fields from SAMPLE_THEME_CRLF', () => {
    const meta = parseMetadata(parseThemeAst(SAMPLE_THEME_CRLF).root);

    expect(meta.hasHeader).toBe(true);
    expect(meta.name).toBe('Sample Space');
    expect(meta.version).toBe('2.0');
    expect(meta.description).toBe(
      'Synthetic fixture for lossless PostCSS round-trip testing.'
    );
    expect(meta.author).toBe('Theme Studio Tests');
    expect(meta.invite).toBe('TESTINVITE');
    expect(meta.source).toBe('https://example.com/themes');
    expect(meta.website).toBe('https://example.com/theme/sample');
  });

  it('updates @name and @version without breaking adjacent *//* ASCII art banner', () => {
    const original = SAMPLE_THEME_CRLF;
    const handle = parseThemeAst(original);

    const asciiBefore = original.slice(original.indexOf('*//*'));
    setMetadataField(handle.root, 'name', 'Sample Custom', original);
    setMetadataField(handle.root, 'version', '2.1.0', original);

    const output = serializeThemeAst(handle);
    const asciiAfter = output.slice(output.indexOf('*//*'));

    expect(output).toContain(' * @name Sample Custom\r\n');
    expect(output).toContain(' * @version 2.1.0\r\n');
    expect(asciiAfter).toBe(asciiBefore);
  });

  it('adds a missing metadata field and removes an existing field cleanly', () => {
    const original = SAMPLE_THEME_ALT_CRLF;
    const handle = parseThemeAst(original);

    setMetadataField(handle.root, 'authorId', '123456789', original);
    setMetadataField(handle.root, 'invite', undefined, original);

    const output = serializeThemeAst(handle);
    const reparsed = parseMetadata(parseThemeAst(output).root);

    expect(reparsed.extras.authorid).toBe('123456789');
    expect(reparsed.invite).toBeUndefined();
    expect(output).toContain('*//*');
    expect(output).not.toContain('@invite');
  });
});
