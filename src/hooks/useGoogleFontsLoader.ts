import { useEffect } from 'react';
import type { ParsedTheme } from '../engine';

const LINK_ATTR = 'data-dts-gfont';

/**
 * Dynamically injects `<link rel="stylesheet">` tags into `document.head`
 * for every enabled Google Fonts `@import` in the active theme so fonts
 * actually download and render live inside the Tauri WebView2 / browser preview.
 */
export function useGoogleFontsLoader(parsedTheme: ParsedTheme): void {
  const urlsKey = parsedTheme.imports
    .filter((imp) => imp.isGoogleFont && !imp.disabled)
    .map((imp) => imp.url)
    .join('\n');

  useEffect(() => {
    if (typeof document === 'undefined') return;

    const desiredUrls = new Set(urlsKey ? urlsKey.split('\n') : []);
    const existingLinks = Array.from(
      document.querySelectorAll<HTMLLinkElement>(`link[${LINK_ATTR}="true"]`)
    );

    // Remove links no longer active/enabled
    for (const link of existingLinks) {
      const href = link.getAttribute('href') ?? '';
      if (!desiredUrls.has(href)) {
        link.remove();
      } else {
        desiredUrls.delete(href);
      }
    }

    // Add newly requested Google Fonts stylesheets
    for (const url of desiredUrls) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = url;
      link.setAttribute(LINK_ATTR, 'true');
      document.head.appendChild(link);
    }
  }, [urlsKey]);
}
