import { REGION_SELECTORS, type DiscordRegionId } from '../../engine';

export interface RegionInfo {
  id: DiscordRegionId;
  label: string;
  shortTag: string;
  description: string;
  boundVariables: string[];
  selectors: string[];
}

export const REGION_INFO: Record<DiscordRegionId, RegionInfo> = {
  titlebar: {
    id: 'titlebar',
    label: 'Window Titlebar',
    shortTag: 'Titlebar',
    description: 'Top desktop chrome bar with app label and window controls.',
    boundVariables: ['--background-base-lowest', '--text-muted', '--border-subtle'],
    selectors: REGION_SELECTORS.titlebar,
  },
  'home-button': {
    id: 'home-button',
    label: 'Home Button',
    shortTag: 'Home Button',
    description: 'Direct Messages button supporting custom image/gradient and size mode.',
    boundVariables: ['--homeImage', '--homeImageSize', '--brand-500'],
    selectors: REGION_SELECTORS['home-button'],
  },
  guilds: {
    id: 'guilds',
    label: 'Server Rail (Guilds)',
    shortTag: 'Server Rail',
    description: 'Vertical server list with active/unread pills, folders, and add button.',
    boundVariables: ['--background-base-lowest', '--background-tertiary', '--brand-500'],
    selectors: REGION_SELECTORS.guilds,
  },
  channels: {
    id: 'channels',
    label: 'Channel Sidebar',
    shortTag: 'Channel Sidebar',
    description: 'Server header/banner, categories, and text/voice channel states.',
    boundVariables: [
      '--background-base-lower',
      '--background-secondary',
      '--background-mod-subtle',
      '--background-mod-normal',
    ],
    selectors: REGION_SELECTORS.channels,
  },
  'user-panel': {
    id: 'user-panel',
    label: 'User Status Panel',
    shortTag: 'User Panel',
    description: 'Voice connection strip, user avatar/status ring, and audio controls.',
    boundVariables: [
      '--background-base-low',
      '--background-secondary-alt',
      '--status-positive',
      '--status-warning',
      '--status-danger',
    ],
    selectors: REGION_SELECTORS['user-panel'],
  },
  'channel-header': {
    id: 'channel-header',
    label: 'Channel Header Bar',
    shortTag: 'Channel Header',
    description: 'Channel name, topic, search box, and toolbar action buttons.',
    boundVariables: ['--bg-base-primary', '--text-strong', '--border-subtle'],
    selectors: REGION_SELECTORS['channel-header'],
  },
  chat: {
    id: 'chat',
    label: 'Main Chat Canvas',
    shortTag: 'Chat Canvas',
    description: 'Messages, replies, embeds, mentions, reactions, and date dividers.',
    boundVariables: ['--bg-base-primary', '--bg-overlay-chat', '--background-primary', '--text-default'],
    selectors: REGION_SELECTORS.chat,
  },
  'code-blocks': {
    id: 'code-blocks',
    label: 'Code Blocks',
    shortTag: 'Code Block',
    description: 'Syntax-highlighted code blocks with filename/language header bar.',
    boundVariables: ['--backgroundCode', '--backgroundName', '--border-subtle'],
    selectors: REGION_SELECTORS['code-blocks'],
  },
  'chat-input': {
    id: 'chat-input',
    label: 'Chat Input Bar',
    shortTag: 'Chat Input',
    description: 'Message composer surface with upload, GIF, sticker, and emoji icons.',
    boundVariables: ['--background-surface-highest', '--channeltextarea-background', '--text-default'],
    selectors: REGION_SELECTORS['chat-input'],
  },
  members: {
    id: 'members',
    label: 'Member List Sidebar',
    shortTag: 'Member List',
    description: 'Role groups, member rows, custom status text, and activity pills.',
    boundVariables: ['--background-base-lower', '--background-secondary', '--text-muted'],
    selectors: REGION_SELECTORS.members,
  },
  scrollbars: {
    id: 'scrollbars',
    label: 'Scrollbars',
    shortTag: 'Scrollbars',
    description: 'Custom scrollbar thumb and track styling.',
    boundVariables: ['--scrollbar-auto-thumb', '--scrollbar-auto-track'],
    selectors: REGION_SELECTORS.scrollbars,
  },
  popouts: {
    id: 'popouts',
    label: 'User Profile Popout',
    shortTag: 'Profile Popout',
    description: 'Floating profile card with banner, avatar border, badges, roles, and note.',
    boundVariables: ['--background-surface-high', '--background-floating', '--brand-500'],
    selectors: REGION_SELECTORS.popouts,
  },
  modals: {
    id: 'modals',
    label: 'Settings Modal',
    shortTag: 'Settings Modal',
    description: 'Full-screen settings sidebar, toggles, sliders, and accent buttons.',
    boundVariables: ['--bg-base-primary', '--background-base-lower', '--brand-500'],
    selectors: REGION_SELECTORS.modals,
  },
  tooltips: {
    id: 'tooltips',
    label: 'Context Menu & Tooltips',
    shortTag: 'Context Menu',
    description: 'Dropdown menu surface, hover states, danger item, and floating tooltips.',
    boundVariables: ['--background-surface-high', '--background-floating', '--status-danger'],
    selectors: REGION_SELECTORS.tooltips,
  },
  typography: {
    id: 'typography',
    label: 'Typography',
    shortTag: 'Typography',
    description: 'Global font family stack and primary/muted text colors.',
    boundVariables: ['--customFont', '--text-default', '--text-muted'],
    selectors: REGION_SELECTORS.typography,
  },
  background: {
    id: 'background',
    label: 'Background & Wallpaper',
    shortTag: 'Background',
    description: 'App wallpaper image, gradient, blur, overlay tint, and opacity.',
    boundVariables: [
      '--backgroundImage',
      '--backgroundColor',
      '--backgroundPosition',
      '--backgroundSize',
      '--backgroundRepeat',
      '--backgroundBlur',
      '--backgroundOpacity',
      '--themeColor1',
      '--themeColor2',
    ],
    selectors: REGION_SELECTORS.background,
  },
};
