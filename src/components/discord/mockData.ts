export interface MockServer {
  id: string;
  name: string;
  initials: string;
  bg: string;
  unread?: boolean;
  mentions?: number;
  folder?: boolean;
}

export interface MockChannel {
  id: string;
  name: string;
  type: 'text' | 'voice' | 'announcement';
  topic?: string;
  unread?: boolean;
  mentions?: number;
  activeUsers?: { name: string; color: string }[];
  hoverPreview?: boolean;
}

export interface MockCategory {
  id: string;
  name: string;
  channels: MockChannel[];
}

export interface MockReaction {
  emoji: string;
  count: number;
  reacted: boolean;
}

export interface MockMessage {
  id: string;
  author: string;
  displayName: string;
  roleColor: string;
  avatarBg: string;
  avatarInitials: string;
  timestamp: string;
  content: string;
  grouped?: boolean;
  mentioned?: boolean;
  hoveredPreview?: boolean;
  replyTo?: { author: string; snippet: string };
  embed?: {
    title: string;
    description: string;
    accentColor?: string;
    fields: { name: string; value: string }[];
  };
  codeBlock?: {
    filename: string;
    language: string;
    lines: { tokens: { text: string; color: string }[] }[];
  };
  reactions?: MockReaction[];
}

export interface MockMember {
  id: string;
  name: string;
  roleGroup: string;
  roleColor: string;
  avatarBg: string;
  initials: string;
  status: 'online' | 'idle' | 'dnd' | 'offline';
  customStatus?: string;
  activity?: string;
}

export const mockServers: MockServer[] = [
  {
    id: 'srv-studio',
    name: 'Theme Studio',
    initials: 'TS',
    bg: 'linear-gradient(135deg, #5865f2, #7c3aed)',
  },
  {
    id: 'srv-equicord',
    name: 'Equicord Hub',
    initials: 'EQ',
    bg: '#2b2d31',
    unread: true,
    mentions: 3,
  },
  {
    id: 'srv-design',
    name: 'Design Systems',
    initials: 'DS',
    bg: '#0ea5e9',
    unread: true,
  },
  {
    id: 'srv-folder',
    name: 'CSS Labs',
    initials: 'CL',
    bg: '#1e1f22',
    folder: true,
  },
];

export const mockCategories: MockCategory[] = [
  {
    id: 'cat-info',
    name: 'Information',
    channels: [
      { id: 'ch-announcements', name: 'announcements', type: 'announcement', unread: true },
      { id: 'ch-showcase', name: 'theme-showcase', type: 'text', topic: 'Share Visual Refresh themes & CSS snippets' },
    ],
  },
  {
    id: 'cat-build',
    name: 'Theme Studio',
    channels: [
      {
        id: 'ch-general',
        name: 'general',
        type: 'text',
        topic: 'Visual Refresh tokens, wallpapers, and lossless PostCSS AST sync',
      },
      { id: 'ch-css-help', name: 'css-help', type: 'text', hoverPreview: true },
      { id: 'ch-releases', name: 'releases', type: 'text', unread: true, mentions: 1 },
    ],
  },
  {
    id: 'cat-voice',
    name: 'Voice Channels',
    channels: [
      {
        id: 'vc-design',
        name: 'Design Lounge',
        type: 'voice',
        activeUsers: [
          { name: 'Nova', color: '#8b9bff' },
          { name: 'Kestrel', color: '#4ade80' },
        ],
      },
      { id: 'vc-lofi', name: 'Coding Radio', type: 'voice' },
    ],
  },
];

export const mockMessages: MockMessage[] = [
  {
    id: 'm1',
    author: 'kestrel',
    displayName: 'Kestrel',
    roleColor: '#4ade80',
    avatarBg: 'linear-gradient(135deg, #10b981, #059669)',
    avatarInitials: 'KS',
    timestamp: 'Today at 8:14 PM',
    content: 'Just imported Neutron Nova into the studio — the *//* banner and inline comments survived byte-for-byte.',
    reactions: [
      { emoji: '🔥', count: 6, reacted: true },
      { emoji: '✨', count: 3, reacted: false },
    ],
  },
  {
    id: 'm2',
    author: 'kestrel',
    displayName: 'Kestrel',
    roleColor: '#4ade80',
    avatarBg: 'linear-gradient(135deg, #10b981, #059669)',
    avatarInitials: 'KS',
    timestamp: 'Today at 8:14 PM',
    grouped: true,
    hoveredPreview: true,
    content: 'Hovering any panel in Inspect Mode highlights its exact CSS variable bindings.',
  },
  {
    id: 'm3',
    author: 'wisp',
    displayName: 'Wisp',
    roleColor: '#f59e0b',
    avatarBg: 'linear-gradient(135deg, #f59e0b, #ea580c)',
    avatarInitials: 'WS',
    timestamp: 'Today at 8:16 PM',
    mentioned: true,
    replyTo: {
      author: 'Kestrel',
      snippet: 'Just imported Neutron Nova into the studio...',
    },
    content: '@Nova check how clean this code block header looks with --backgroundCode and --backgroundName:',
    codeBlock: {
      filename: 'Neutron.theme.css',
      language: 'CSS',
      lines: [
        {
          tokens: [
            { text: ':root', color: '#f472b6' },
            { text: ' {', color: '#e4e4e7' },
          ],
        },
        {
          tokens: [
            { text: '  --themeColor1', color: '#93c5fd' },
            { text: ': ', color: '#e4e4e7' },
            { text: 'rgb(96, 62, 207)', color: '#a78bfa' },
            { text: '; ', color: '#e4e4e7' },
            { text: '/* Primary accent */', color: '#6b7280' },
          ],
        },
        {
          tokens: [
            { text: '  --backgroundBlur', color: '#93c5fd' },
            { text: ': ', color: '#e4e4e7' },
            { text: '12px', color: '#86efac' },
            { text: ';', color: '#e4e4e7' },
          ],
        },
        {
          tokens: [
            { text: '  --backgroundOpacity', color: '#93c5fd' },
            { text: ': ', color: '#e4e4e7' },
            { text: '.5', color: '#fcd34d' },
            { text: ';', color: '#e4e4e7' },
          ],
        },
        {
          tokens: [{ text: '}', color: '#e4e4e7' }],
        },
      ],
    },
    reactions: [{ emoji: '💜', count: 4, reacted: true }],
  },
  {
    id: 'm4',
    author: 'nova',
    displayName: 'Nova',
    roleColor: '#8b9bff',
    avatarBg: 'linear-gradient(135deg, #5865f2, #9b59b6)',
    avatarInitials: 'NV',
    timestamp: 'Today at 8:18 PM',
    content: 'Shipped the Visual Refresh token preset too:',
    embed: {
      title: 'Discord Theme Studio — Compatibility Matrix',
      description: 'Future-proof Visual Refresh tokens paired with legacy fallbacks.',
      fields: [
        { name: 'Clients', value: 'Equicord • Equibop • Vesktop • Vencord • BetterDiscord' },
        { name: 'AST Mode', value: 'Lossless PostCSS (Zero comment stripping)' },
      ],
    },
  },
];

export const mockMembers: MockMember[] = [
  {
    id: 'u1',
    name: 'Nova',
    roleGroup: 'MAINTAINERS — 2',
    roleColor: '#8b9bff',
    avatarBg: 'linear-gradient(135deg, #5865f2, #9b59b6)',
    initials: 'NV',
    status: 'online',
    activity: 'Editing Neutron.theme.css',
  },
  {
    id: 'u2',
    name: 'Kestrel',
    roleGroup: 'MAINTAINERS — 2',
    roleColor: '#4ade80',
    avatarBg: 'linear-gradient(135deg, #10b981, #059669)',
    initials: 'KS',
    status: 'online',
    customStatus: 'Testing Visual Refresh ✨',
  },
  {
    id: 'u3',
    name: 'Wisp',
    roleGroup: 'THEME AUTHORS — 2',
    roleColor: '#f59e0b',
    avatarBg: 'linear-gradient(135deg, #f59e0b, #ea580c)',
    initials: 'WS',
    status: 'idle',
    activity: 'VS Code',
  },
  {
    id: 'u4',
    name: 'Miso',
    roleGroup: 'THEME AUTHORS — 2',
    roleColor: '#f472b6',
    avatarBg: 'linear-gradient(135deg, #ec4899, #8b5cf6)',
    initials: 'MS',
    status: 'dnd',
    customStatus: 'Tuning glass blur',
  },
  {
    id: 'u5',
    name: 'Drift',
    roleGroup: 'OFFLINE — 1',
    roleColor: '#71717a',
    avatarBg: '#3f3f46',
    initials: 'DR',
    status: 'offline',
  },
];
