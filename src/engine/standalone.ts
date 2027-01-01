import { STANDALONE_TOKENS } from './tokens';

export interface StandaloneThemeOptions {
  name?: string;
  version?: string;
  description?: string;
  author?: string;
  includeLegacyFallbacks?: boolean;
}

/**
 * Generates a self-contained Standalone `.theme.css` with zero external theme dependencies.
 * Emits both modern Visual Refresh CSS custom properties and optional legacy fallbacks.
 */
export function generateStandaloneTheme(options: StandaloneThemeOptions = {}): string {
  const name = options.name ?? 'Custom Discord Theme';
  const version = options.version ?? '1.0.0';
  const description =
    options.description ?? 'Created with Discord Theme Studio (Standalone Mode).';
  const author = options.author ?? 'Theme Author';
  const includeLegacy = options.includeLegacyFallbacks ?? true;

  const lines: string[] = [
    '/**',
    ` * @name ${name}`,
    ` * @version ${version}`,
    ` * @description ${description}`,
    ` * @author ${author}`,
    ' */',
    '',
    ':root,',
    '.theme-dark,',
    '.visual-refresh {',
  ];

  for (const token of STANDALONE_TOKENS) {
    lines.push(`  ${token.name}: ${token.defaultValue};`);
    if (includeLegacy && token.legacyFallbacks) {
      for (const fallback of token.legacyFallbacks) {
        if (fallback !== token.name) {
          lines.push(`  ${fallback}: ${token.defaultValue};`);
        }
      }
    }
  }

  lines.push('}');
  lines.push('');

  return lines.join('\n');
}
