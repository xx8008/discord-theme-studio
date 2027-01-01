import type { DiscordRegionId } from './types';

export interface TokenDefinition {
  /** Primary modern Visual Refresh token */
  name: string;
  /** Human-readable label shown in Inspector */
  label: string;
  /** UI region this token controls */
  region: DiscordRegionId;
  /** Optional legacy Discord fallback tokens written together in Standalone Mode */
  legacyFallbacks?: string[];
  /** Default Discord Dark value for Standalone starter generation */
  defaultValue: string;
  /** Optional short description */
  description?: string;
}

/**
 * Future-proof wildcard attribute selectors used ONLY where Discord lacks
 * a native CSS custom property (wallpapers, glass blur, custom home icon,
 * window transparency, message bubbles, code blocks).
 */
export const REGION_SELECTORS: Record<DiscordRegionId, string[]> = {
  titlebar: ['[class*="titleBar_"]', '[class*="winButton_"]'],
  'home-button': ['[class*="tutorialContainer_"] [class*="homeIcon_"]', '[class*="homeIcon_"]'],
  guilds: ['[class*="guilds_"]', '[class*="wrapper_"][aria-label*="Servers"]'],
  channels: ['[class*="sidebar_"]', '[class*="sidebarList_"]'],
  'user-panel': ['[class*="panels_"]'],
  'channel-header': ['[class*="title_"][class*="container_"]', '[class*="themed_"]'],
  chat: ['[class*="chat_"]', '[class*="messagesWrapper_"]', '[class*="message_"]'],
  'code-blocks': ['[class*="codeContainer_"]', 'pre code', '[class*="hljs"]'],
  'chat-input': ['[class*="channelTextArea_"]', '[class*="scrollableContainer_"]'],
  members: ['[class*="members_"]', '[class*="membersWrap_"]'],
  scrollbars: ['::-webkit-scrollbar', '::-webkit-scrollbar-thumb', '::-webkit-scrollbar-track'],
  popouts: ['[class*="userPopoutOuter_"]', '[class*="userProfileOuter_"]'],
  modals: ['[class*="standardSidebarView_"]', '[class*="modal_"]'],
  tooltips: ['[class*="menu_"]', '[class*="tooltip_"]'],
  typography: [':root', 'body'],
  background: ['[class*="appMount_"]', '[class*="app_"]', '[class*="bg_"]'],
};

/**
 * Dual-mode token registry combining modern Visual Refresh custom properties
 * and legacy fallback tokens for maximum Equicord / Vesktop / BetterDiscord compatibility.
 */
export const STANDALONE_TOKENS: readonly TokenDefinition[] = [
  // Base Surfaces
  {
    name: '--background-base-lowest',
    label: 'Base Lowest (Rail / Deepest)',
    region: 'guilds',
    legacyFallbacks: ['--background-tertiary'],
    defaultValue: '#121214',
    description: 'Server rail and outer frame surface.',
  },
  {
    name: '--background-base-lower',
    label: 'Base Lower (Sidebars)',
    region: 'channels',
    legacyFallbacks: ['--background-secondary'],
    defaultValue: '#1a1a1e',
    description: 'Channel sidebar and member list surface.',
  },
  {
    name: '--background-base-low',
    label: 'Base Low (User Panel / Sub-surfaces)',
    region: 'user-panel',
    legacyFallbacks: ['--background-secondary-alt'],
    defaultValue: '#16161a',
    description: 'User status panel and recessed containers.',
  },
  {
    name: '--bg-base-primary',
    label: 'Chat Surface Primary',
    region: 'chat',
    legacyFallbacks: ['--background-primary'],
    defaultValue: '#202024',
    description: 'Main message canvas background.',
  },
  {
    name: '--bg-overlay-chat',
    label: 'Chat Overlay Surface',
    region: 'chat',
    defaultValue: '#202024',
    description: 'Visual Refresh overlay tint on the chat pane.',
  },
  {
    name: '--background-surface-high',
    label: 'Elevated Surface (Popouts / Modals)',
    region: 'popouts',
    legacyFallbacks: ['--background-floating'],
    defaultValue: '#242429',
    description: 'Floating cards, user profile popouts, and context menus.',
  },
  {
    name: '--background-surface-highest',
    label: 'Chat Input Surface',
    region: 'chat-input',
    legacyFallbacks: ['--channeltextarea-background'],
    defaultValue: '#2a2a30',
    description: 'Message composer input background.',
  },

  // Interactive States
  {
    name: '--background-mod-subtle',
    label: 'Hover Tint',
    region: 'channels',
    legacyFallbacks: ['--background-modifier-hover'],
    defaultValue: 'rgba(255, 255, 255, 0.06)',
  },
  {
    name: '--background-mod-normal',
    label: 'Active / Selected Tint',
    region: 'channels',
    legacyFallbacks: ['--background-modifier-selected'],
    defaultValue: 'rgba(255, 255, 255, 0.1)',
  },
  {
    name: '--background-mod-strong',
    label: 'Pressed / Strong Tint',
    region: 'chat',
    legacyFallbacks: ['--background-modifier-active'],
    defaultValue: 'rgba(255, 255, 255, 0.14)',
  },

  // Typography & Text
  {
    name: '--text-default',
    label: 'Primary Text',
    region: 'typography',
    legacyFallbacks: ['--text-normal'],
    defaultValue: '#f2f3f5',
  },
  {
    name: '--text-muted',
    label: 'Muted Text',
    region: 'typography',
    defaultValue: '#949ba4',
  },
  {
    name: '--text-strong',
    label: 'Header / Strong Text',
    region: 'channel-header',
    legacyFallbacks: ['--header-primary'],
    defaultValue: '#ffffff',
  },
  {
    name: '--text-link',
    label: 'Link Text',
    region: 'chat',
    defaultValue: '#7289da',
  },

  // Brand & Status
  {
    name: '--brand-500',
    label: 'Primary Accent',
    region: 'background',
    legacyFallbacks: ['--brand-experiment'],
    defaultValue: '#5865f2',
  },
  {
    name: '--brand-560',
    label: 'Accent Hover',
    region: 'background',
    legacyFallbacks: ['--brand-experiment-560'],
    defaultValue: '#4752c4',
  },
  {
    name: '--brand-600',
    label: 'Accent Active',
    region: 'background',
    defaultValue: '#3c45a5',
  },
  {
    name: '--status-positive',
    label: 'Online / Positive',
    region: 'user-panel',
    defaultValue: '#23a55a',
  },
  {
    name: '--status-warning',
    label: 'Idle / Warning',
    region: 'user-panel',
    defaultValue: '#f0b232',
  },
  {
    name: '--status-danger',
    label: 'DND / Danger',
    region: 'tooltips',
    defaultValue: '#da373c',
  },

  // Borders, Radii & Scrollbars
  {
    name: '--border-subtle',
    label: 'Subtle Border',
    region: 'channel-header',
    legacyFallbacks: ['--background-modifier-accent'],
    defaultValue: 'rgba(255, 255, 255, 0.08)',
  },
  {
    name: '--scrollbar-auto-thumb',
    label: 'Scrollbar Thumb',
    region: 'scrollbars',
    legacyFallbacks: ['--scrollbar-thin-thumb'],
    defaultValue: 'rgba(255, 255, 255, 0.2)',
  },
  {
    name: '--scrollbar-auto-track',
    label: 'Scrollbar Track',
    region: 'scrollbars',
    legacyFallbacks: ['--scrollbar-thin-track'],
    defaultValue: 'transparent',
  },
] as const;

export function findTokenDefinition(propName: string): TokenDefinition | undefined {
  const lower = propName.toLowerCase();
  return STANDALONE_TOKENS.find(
    (t) =>
      t.name.toLowerCase() === lower ||
      t.legacyFallbacks?.some((f) => f.toLowerCase() === lower)
  );
}
