/**
 * Fast, deterministic non-cryptographic FNV-1a 64-bit hash (as hex string)
 * for loop-free external file watching deduplication.
 * Works identically in Node (Vitest) and WebView2 without async WebCrypto overhead.
 */
export function hashThemeContent(content: string): string {
  let hash = 0xcbf29ce484222325n;
  const prime = 0x100000001b3n;
  const mask = 0xffffffffffffffffn;

  for (let i = 0; i < content.length; i++) {
    hash ^= BigInt(content.charCodeAt(i));
    hash = (hash * prime) & mask;
  }

  return hash.toString(16).padStart(16, '0');
}
