import type { DiscordRegionId, SemanticSlot } from './types';

export interface AliasEntry {
  slot: SemanticSlot;
  region: DiscordRegionId;
  aliases: readonly string[];
  description: string;
}

/**
 * Extensible alias map binding common community theme custom properties
 * (Neutron, OG Neutron, ClearVision, Translucence, general BD/Vencord themes)
 * directly to semantic Discord preview slots.
 *
 * Matching is case-insensitive on variable names; original casing in the AST
 * is always preserved untouched.
 */
export const SEMANTIC_ALIASES: readonly AliasEntry[] = [
  {
    slot: 'accent.primary',
    region: 'background',
    aliases: [
      '--themeColor1',
      '--main-color',
      '--accent',
      '--accentcolor',
      '--accent-color',
      '--brand-500',
      '--brand-experiment',
    ],
    description: 'Primary theme accent color',
  },
  {
    slot: 'accent.secondary',
    region: 'background',
    aliases: [
      '--themeColor2',
      '--hover-color',
      '--accent-secondary',
      '--secondary-color',
      '--brand-560',
    ],
    description: 'Secondary / hover theme accent color',
  },
  {
    slot: 'font.primary',
    region: 'typography',
    aliases: ['--customFont', '--font-primary', '--main-font', '--font', '--custom-font'],
    description: 'Global application font family stack',
  },
  {
    slot: 'home.image',
    region: 'home-button',
    aliases: ['--homeImage', '--home-icon', '--home-button-image', '--home-image'],
    description: 'Custom Home button icon image or gradient',
  },
  {
    slot: 'home.size',
    region: 'home-button',
    aliases: ['--homeImageSize', '--home-icon-size', '--home-size', '--home-image-size'],
    description: 'Home button background-size scaling keyword',
  },
  {
    slot: 'bg.image',
    region: 'background',
    aliases: [
      '--backgroundImage',
      '--background-image',
      '--bg-image',
      '--app-bg',
      '--background',
    ],
    description: 'Main application wallpaper image or gradient',
  },
  {
    slot: 'bg.color',
    region: 'background',
    aliases: [
      '--backgroundColor',
      '--background-color',
      '--bg-color',
      '--backdrop-color',
      '--background-shading',
    ],
    description: 'Background overlay tint / fallback color',
  },
  {
    slot: 'bg.position',
    region: 'background',
    aliases: ['--backgroundPosition', '--background-position', '--bg-position'],
    description: 'Wallpaper CSS background-position',
  },
  {
    slot: 'bg.size',
    region: 'background',
    aliases: ['--backgroundSize', '--background-size', '--bg-size'],
    description: 'Wallpaper CSS background-size',
  },
  {
    slot: 'bg.repeat',
    region: 'background',
    aliases: ['--backgroundRepeat', '--background-repeat', '--bg-repeat'],
    description: 'Wallpaper CSS background-repeat',
  },
  {
    slot: 'bg.blur',
    region: 'background',
    aliases: ['--backgroundBlur', '--background-blur', '--bg-blur', '--app-blur'],
    description: 'Wallpaper backdrop blur radius',
  },
  {
    slot: 'bg.opacity',
    region: 'background',
    aliases: ['--backgroundOpacity', '--background-opacity', '--bg-opacity', '--app-overlay'],
    description: 'Wallpaper overlay opacity (0–1)',
  },
  {
    slot: 'code.background',
    region: 'code-blocks',
    aliases: ['--backgroundCode', '--code-bg', '--background-code'],
    description: 'Code block body background color',
  },
  {
    slot: 'code.header',
    region: 'code-blocks',
    aliases: ['--backgroundName', '--code-header-bg', '--code-name-bg'],
    description: 'Code block language / filename header background',
  },
] as const;

const ALIAS_LOOKUP = new Map<string, { slot: SemanticSlot; region: DiscordRegionId }>();
for (const entry of SEMANTIC_ALIASES) {
  for (const alias of entry.aliases) {
    ALIAS_LOOKUP.set(alias.toLowerCase(), { slot: entry.slot, region: entry.region });
  }
}

export function resolveSemanticAlias(
  propName: string
): { slot: SemanticSlot; region: DiscordRegionId } | undefined {
  return ALIAS_LOOKUP.get(propName.toLowerCase());
}
