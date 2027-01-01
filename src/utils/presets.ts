export interface GoogleFontOption {
  family: string;
  label: string;
  fallback: string;
  importUrl: string;
}

export const GOOGLE_FONTS: readonly GoogleFontOption[] = [
  {
    family: 'Inter',
    label: 'Inter',
    fallback: 'sans-serif',
    importUrl: 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap',
  },
  {
    family: 'Quicksand',
    label: 'Quicksand',
    fallback: 'sans-serif',
    importUrl: 'https://fonts.googleapis.com/css2?family=Quicksand:wght@400;500;600;700&display=swap',
  },
  {
    family: 'Open Sans',
    label: 'Open Sans',
    fallback: 'sans-serif',
    importUrl: 'https://fonts.googleapis.com/css2?family=Open+Sans:wght@400;500;600;700&display=swap',
  },
  {
    family: 'Poppins',
    label: 'Poppins',
    fallback: 'sans-serif',
    importUrl: 'https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap',
  },
  {
    family: 'JetBrains Mono',
    label: 'JetBrains Mono',
    fallback: 'monospace',
    importUrl: 'https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;700&display=swap',
  },
  {
    family: 'Space Grotesk',
    label: 'Space Grotesk',
    fallback: 'sans-serif',
    importUrl: 'https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&display=swap',
  },
  {
    family: 'Fira Code',
    label: 'Fira Code',
    fallback: 'monospace',
    importUrl: 'https://fonts.googleapis.com/css2?family=Fira+Code:wght@400;500;700&display=swap',
  },
] as const;

export type PresetCategory = 'dark' | 'light';

export interface ThemePreset {
  id: string;
  name: string;
  category: PresetCategory;
  description: string;
  accentSwatch: string;
  surfaceSwatch: string;
  css: string;
}

interface PresetSpec {
  id: string;
  name: string;
  category: PresetCategory;
  description: string;
  lowest: string;
  lower: string;
  low: string;
  chat: string;
  elevated: string;
  input: string;
  text: string;
  muted: string;
  strong: string;
  link: string;
  accent: string;
  accentHover: string;
  border: string;
  modSubtle?: string;
  modNormal?: string;
  modStrong?: string;
  codeBg?: string;
  codeHeader?: string;
  bgImage?: string;
  bgColor?: string;
  bgOpacity?: string;
}

function makePreset(spec: PresetSpec): ThemePreset {
  const isLight = spec.category === 'light';
  const themeClass = isLight ? '.theme-light' : '.theme-dark';
  const modSubtle = spec.modSubtle ?? (isLight ? 'rgba(0, 0, 0, 0.05)' : 'rgba(255, 255, 255, 0.06)');
  const modNormal = spec.modNormal ?? (isLight ? 'rgba(0, 0, 0, 0.09)' : 'rgba(255, 255, 255, 0.1)');
  const modStrong = spec.modStrong ?? (isLight ? 'rgba(0, 0, 0, 0.14)' : 'rgba(255, 255, 255, 0.14)');
  const codeBg = spec.codeBg ?? (isLight ? '#f4f4f6' : 'rgba(0, 0, 0, 0.45)');
  const codeHeader = spec.codeHeader ?? (isLight ? '#e8e8ee' : 'rgba(0, 0, 0, 0.55)');

  const lines: string[] = [
    '/**',
    ` * @name ${spec.name}`,
    ' * @version 1.0.0',
    ` * @description ${spec.description}`,
    ' * @author Discord Theme Studio',
    ' */',
    '',
    ':root,',
    `${themeClass},`,
    '.visual-refresh {',
  ];

  if (spec.bgImage) {
    lines.push(`  --backgroundImage: ${spec.bgImage};`);
    lines.push(`  --backgroundColor: ${spec.bgColor ?? (isLight ? 'rgba(255, 255, 255, 0.35)' : 'rgba(8, 10, 18, 0.35)')};`);
    lines.push('  --backgroundPosition: center;');
    lines.push('  --backgroundSize: cover;');
    lines.push('  --backgroundRepeat: no-repeat;');
    lines.push('  --backgroundBlur: 0px;');
    lines.push(`  --backgroundOpacity: ${spec.bgOpacity ?? '1'};`);
  }

  lines.push(
    `  --background-base-lowest: ${spec.lowest};`,
    `  --background-tertiary: ${spec.lowest};`,
    `  --background-base-lower: ${spec.lower};`,
    `  --background-secondary: ${spec.lower};`,
    `  --background-base-low: ${spec.low};`,
    `  --background-secondary-alt: ${spec.low};`,
    `  --bg-base-primary: ${spec.chat};`,
    `  --background-primary: ${spec.chat};`,
    `  --bg-overlay-chat: ${spec.chat};`,
    `  --background-surface-high: ${spec.elevated};`,
    `  --background-floating: ${spec.elevated};`,
    `  --background-surface-highest: ${spec.input};`,
    `  --channeltextarea-background: ${spec.input};`,
    `  --background-mod-subtle: ${modSubtle};`,
    `  --background-modifier-hover: ${modSubtle};`,
    `  --background-mod-normal: ${modNormal};`,
    `  --background-modifier-selected: ${modNormal};`,
    `  --background-mod-strong: ${modStrong};`,
    `  --background-modifier-active: ${modStrong};`,
    `  --text-default: ${spec.text};`,
    `  --text-normal: ${spec.text};`,
    `  --text-muted: ${spec.muted};`,
    `  --text-strong: ${spec.strong};`,
    `  --header-primary: ${spec.strong};`,
    `  --text-link: ${spec.link};`,
    `  --brand-500: ${spec.accent};`,
    `  --brand-experiment: ${spec.accent};`,
    `  --brand-560: ${spec.accentHover};`,
    `  --brand-experiment-560: ${spec.accentHover};`,
    `  --border-subtle: ${spec.border};`,
    `  --background-modifier-accent: ${spec.border};`,
    `  --backgroundCode: ${codeBg};`,
    `  --backgroundName: ${codeHeader};`,
    '}',
    ''
  );

  return {
    id: spec.id,
    name: spec.name,
    category: spec.category,
    description: spec.description,
    accentSwatch: spec.accent,
    surfaceSwatch: spec.chat,
    css: lines.join('\n'),
  };
}

export const STARTER_PRESETS: readonly ThemePreset[] = [
  // ===================== 20 DARK THEMES =====================
  makePreset({
    id: 'discord-dark',
    name: 'Discord Dark',
    category: 'dark',
    description: 'Clean modern Visual Refresh dark palette.',
    lowest: '#121214', lower: '#1a1a1e', low: '#16161a', chat: '#202024', elevated: '#242429', input: '#2a2a30',
    text: '#f2f3f5', muted: '#949ba4', strong: '#ffffff', link: '#8ea1e1',
    accent: '#5865f2', accentHover: '#4752c4', border: 'rgba(255, 255, 255, 0.08)',
  }),
  makePreset({
    id: 'oled-black',
    name: 'OLED Black',
    category: 'dark',
    description: 'True pitch-black surfaces for OLED displays.',
    lowest: '#000000', lower: '#050507', low: '#08080b', chat: '#000000', elevated: '#0c0c10', input: '#111116',
    text: '#f4f4f5', muted: '#8b8b96', strong: '#ffffff', link: '#a5b4fc',
    accent: '#818cf8', accentHover: '#6366f1', border: 'rgba(255, 255, 255, 0.1)',
  }),
  makePreset({
    id: 'frosted-glass',
    name: 'Frosted Glass',
    category: 'dark',
    description: 'Translucent blur panels over a cosmic gradient.',
    lowest: 'rgba(10, 14, 26, 0.55)', lower: 'rgba(15, 20, 36, 0.48)', low: 'rgba(12, 16, 30, 0.58)',
    chat: 'rgba(17, 24, 39, 0.36)', elevated: 'rgba(17, 24, 39, 0.82)', input: 'rgba(30, 41, 59, 0.58)',
    text: '#f1f5f9', muted: '#94a3b8', strong: '#ffffff', link: '#7dd3fc',
    accent: '#38bdf8', accentHover: '#0ea5e9', border: 'rgba(148, 163, 184, 0.16)',
    codeBg: 'rgba(2, 6, 23, 0.62)', codeHeader: 'rgba(15, 23, 42, 0.72)',
    bgImage: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 45%, #0c4a6e 100%)',
  }),
  makePreset({
    id: 'neon-cyber',
    name: 'Neon Cyber',
    category: 'dark',
    description: 'Synthwave magenta and cyan obsidian highlights.',
    lowest: 'rgba(10, 6, 18, 0.78)', lower: 'rgba(17, 10, 29, 0.72)', low: 'rgba(14, 8, 24, 0.8)',
    chat: 'rgba(19, 11, 28, 0.64)', elevated: 'rgba(24, 13, 38, 0.92)', input: 'rgba(31, 17, 48, 0.85)',
    text: '#f5f3ff', muted: '#a78bfa', strong: '#ffffff', link: '#22d3ee',
    accent: '#f43f5e', accentHover: '#e11d48', border: 'rgba(244, 63, 94, 0.24)',
    codeBg: 'rgba(6, 3, 14, 0.78)', codeHeader: 'rgba(244, 63, 94, 0.18)',
    bgImage: 'radial-gradient(circle at 20% 20%, rgba(244, 63, 94, 0.25), transparent 45%), radial-gradient(circle at 80% 80%, rgba(34, 211, 238, 0.2), transparent 50%), linear-gradient(160deg, #0b0714 0%, #160c24 100%)',
  }),
  makePreset({
    id: 'minimal-matte',
    name: 'Minimal Matte',
    category: 'dark',
    description: 'Calm, low-fatigue charcoal with emerald accents.',
    lowest: '#141517', lower: '#18191b', low: '#161719', chat: '#1c1d1f', elevated: '#222326', input: '#27282c',
    text: '#e4e4e7', muted: '#8f939a', strong: '#fafafa', link: '#34d399',
    accent: '#10b981', accentHover: '#059669', border: 'rgba(255, 255, 255, 0.06)',
  }),
  makePreset({
    id: 'catppuccin-mocha',
    name: 'Catppuccin Mocha',
    category: 'dark',
    description: 'Soothing pastel dark palette with mauve accents.',
    lowest: '#11111b', lower: '#181825', low: '#1e1e2e', chat: '#1e1e2e', elevated: '#252538', input: '#313244',
    text: '#cdd6f4', muted: '#a6adc8', strong: '#f5e0dc', link: '#89b4fa',
    accent: '#cba6f7', accentHover: '#b4befe', border: 'rgba(205, 214, 244, 0.1)',
  }),
  makePreset({
    id: 'dracula',
    name: 'Dracula',
    category: 'dark',
    description: 'Iconic purple-tinted dark theme with vibrant accents.',
    lowest: '#1e1f29', lower: '#21222c', low: '#242530', chat: '#282a36', elevated: '#343746', input: '#383a59',
    text: '#f8f8f2', muted: '#9aa5ce', strong: '#ffffff', link: '#8be9fd',
    accent: '#bd93f9', accentHover: '#ff79c6', border: 'rgba(189, 147, 249, 0.16)',
  }),
  makePreset({
    id: 'nord-frost',
    name: 'Nord Frost',
    category: 'dark',
    description: 'Arctic blue-gray slate with crisp frost cyan.',
    lowest: '#242933', lower: '#2e3440', low: '#292e39', chat: '#2e3440', elevated: '#3b4252', input: '#434c5e',
    text: '#eceff4', muted: '#b0bac9', strong: '#ffffff', link: '#88c0d0',
    accent: '#5e81ac', accentHover: '#81a1c1', border: 'rgba(216, 222, 233, 0.1)',
  }),
  makePreset({
    id: 'tokyo-night',
    name: 'Tokyo Night',
    category: 'dark',
    description: 'Deep indigo night tones inspired by Tokyo neon.',
    lowest: '#13141c', lower: '#16161e', low: '#1a1b26', chat: '#1a1b26', elevated: '#24283b', input: '#292e42',
    text: '#c0caf5', muted: '#8c96c2', strong: '#e6ebff', link: '#7dcfff',
    accent: '#7aa2f7', accentHover: '#bb9af7', border: 'rgba(122, 162, 247, 0.14)',
  }),
  makePreset({
    id: 'gruvbox-dark',
    name: 'Gruvbox Dark',
    category: 'dark',
    description: 'Retro warm dark browns with amber highlights.',
    lowest: '#1d2021', lower: '#242424', low: '#282828', chat: '#282828', elevated: '#3c3836', input: '#32302f',
    text: '#ebdbb2', muted: '#a89984', strong: '#fbf1c7', link: '#83a598',
    accent: '#d79921', accentHover: '#fabd2f', border: 'rgba(235, 219, 178, 0.12)',
  }),
  makePreset({
    id: 'solarized-dark',
    name: 'Solarized Dark',
    category: 'dark',
    description: 'Scientifically balanced deep teal-slate tones.',
    lowest: '#001e26', lower: '#00242e', low: '#002b36', chat: '#002b36', elevated: '#073642', input: '#094352',
    text: '#cfdada', muted: '#839496', strong: '#eee8d5', link: '#2aa198',
    accent: '#268bd2', accentHover: '#2aa198', border: 'rgba(147, 161, 161, 0.15)',
  }),
  makePreset({
    id: 'one-dark-pro',
    name: 'One Dark Pro',
    category: 'dark',
    description: 'Classic editor slate dark with bright sky blue.',
    lowest: '#1b1d23', lower: '#21252b', low: '#242830', chat: '#282c34', elevated: '#2f343f', input: '#353b45',
    text: '#dcdfe4', muted: '#8c94a3', strong: '#ffffff', link: '#61afef',
    accent: '#61afef', accentHover: '#528bff', border: 'rgba(255, 255, 255, 0.08)',
  }),
  makePreset({
    id: 'rose-pine',
    name: 'Rose Pine',
    category: 'dark',
    description: 'Muted dusk plum with soft rose and iris tones.',
    lowest: '#14121f', lower: '#191724', low: '#1f1d2e', chat: '#1f1d2e', elevated: '#26233a', input: '#2a273f',
    text: '#e0def4', muted: '#9c98b5', strong: '#f6c177', link: '#9ccfd8',
    accent: '#ebbcba', accentHover: '#c4a7e7', border: 'rgba(235, 188, 186, 0.14)',
  }),
  makePreset({
    id: 'kanagawa-wave',
    name: 'Kanagawa Wave',
    category: 'dark',
    description: 'Warm ink-dark indigo inspired by Hokusai prints.',
    lowest: '#131318', lower: '#16161d', low: '#1a1a22', chat: '#1f1f28', elevated: '#2a2a37', input: '#2d2d3b',
    text: '#dcd7ba', muted: '#989588', strong: '#f2eecf', link: '#7fb4ca',
    accent: '#7e9cd8', accentHover: '#957fb8', border: 'rgba(220, 215, 186, 0.11)',
  }),
  makePreset({
    id: 'everforest-dark',
    name: 'Everforest Dark',
    category: 'dark',
    description: 'Low-contrast forest sage charcoal for long sessions.',
    lowest: '#1e2326', lower: '#232a2e', low: '#272e33', chat: '#2d353b', elevated: '#343f44', input: '#3a464c',
    text: '#d3c6aa', muted: '#9da9a0', strong: '#e6dcc8', link: '#7fbbb3',
    accent: '#a7c080', accentHover: '#83c092', border: 'rgba(167, 192, 128, 0.14)',
  }),
  makePreset({
    id: 'monokai-pro',
    name: 'Monokai Pro',
    category: 'dark',
    description: 'Rich graphite charcoal with warm gold accents.',
    lowest: '#19181a', lower: '#221f22', low: '#262326', chat: '#2d2a2e', elevated: '#363237', input: '#403e41',
    text: '#fcfcfa', muted: '#9e9b9e', strong: '#ffffff', link: '#78dce8',
    accent: '#ffd866', accentHover: '#fc9867', border: 'rgba(252, 252, 250, 0.09)',
  }),
  makePreset({
    id: 'ayu-mirage',
    name: 'Ayu Mirage',
    category: 'dark',
    description: 'Smooth midnight slate with warm tangerine glow.',
    lowest: '#171b24', lower: '#1c212b', low: '#1f2430', chat: '#232834', elevated: '#2a3040', input: '#303748',
    text: '#e6e1cf', muted: '#8f98a8', strong: '#ffffff', link: '#73d0ff',
    accent: '#ffcc66', accentHover: '#ffad66', border: 'rgba(204, 202, 194, 0.1)',
  }),
  makePreset({
    id: 'crimson-velvet',
    name: 'Crimson Velvet',
    category: 'dark',
    description: 'Deep obsidian burgundy with ruby red accents.',
    lowest: '#10090c', lower: '#170d12', low: '#1c1016', chat: '#201319', elevated: '#2b1921', input: '#331e27',
    text: '#f5e8ed', muted: '#b08f9d', strong: '#ffffff', link: '#fb7185',
    accent: '#e11d48', accentHover: '#be123c', border: 'rgba(244, 63, 94, 0.18)',
  }),
  makePreset({
    id: 'synthwave-sunset',
    name: 'Synthwave Sunset',
    category: 'dark',
    description: 'Twilight purple backdrop with warm coral glow.',
    lowest: 'rgba(20, 11, 36, 0.65)', lower: 'rgba(29, 15, 50, 0.56)', low: 'rgba(24, 12, 42, 0.68)',
    chat: 'rgba(34, 18, 56, 0.44)', elevated: 'rgba(38, 20, 62, 0.88)', input: 'rgba(52, 26, 78, 0.68)',
    text: '#fdf2f8', muted: '#c4b5fd', strong: '#ffffff', link: '#f9a8d4',
    accent: '#f97316', accentHover: '#ec4899', border: 'rgba(249, 115, 22, 0.22)',
    bgImage: 'linear-gradient(150deg, #1e1b4b 0%, #4c1d95 48%, #9d174d 85%, #ea580c 100%)',
  }),
  makePreset({
    id: 'matrix-terminal',
    name: 'Matrix Terminal',
    category: 'dark',
    description: 'Hacker obsidian with crisp phosphor green.',
    lowest: '#050806', lower: '#080d09', low: '#0a110c', chat: '#0c140e', elevated: '#111d14', input: '#142418',
    text: '#d1fae5', muted: '#6ee7b7', strong: '#ecfdf5', link: '#34d399',
    accent: '#22c55e', accentHover: '#16a34a', border: 'rgba(34, 197, 94, 0.2)',
  }),

  // ===================== 10 LIGHT THEMES =====================
  makePreset({
    id: 'discord-light',
    name: 'Discord Light',
    category: 'light',
    description: 'Bright, crisp Visual Refresh light theme.',
    lowest: '#e3e5e8', lower: '#f2f3f5', low: '#ebedef', chat: '#ffffff', elevated: '#ffffff', input: '#ebedef',
    text: '#313338', muted: '#5c5f66', strong: '#060607', link: '#006ce7',
    accent: '#5865f2', accentHover: '#4752c4', border: 'rgba(0, 0, 0, 0.09)',
  }),
  makePreset({
    id: 'catppuccin-latte',
    name: 'Catppuccin Latte',
    category: 'light',
    description: 'Soft warm cream with pastel lavender accents.',
    lowest: '#dce0e8', lower: '#e6e9ef', low: '#eff1f5', chat: '#eff1f5', elevated: '#ffffff', input: '#e6e9ef',
    text: '#4c4f69', muted: '#6c6f85', strong: '#1e1e2e', link: '#1e66f5',
    accent: '#8839ef', accentHover: '#7287fd', border: 'rgba(76, 79, 105, 0.14)',
  }),
  makePreset({
    id: 'nord-snow',
    name: 'Nord Snow',
    category: 'light',
    description: 'Airy Scandinavian snow surfaces with frost blue.',
    lowest: '#d8dee9', lower: '#e5e9f0', low: '#eceff4', chat: '#f8f9fb', elevated: '#ffffff', input: '#e5e9f0',
    text: '#2e3440', muted: '#596378', strong: '#1f242d', link: '#5e81ac',
    accent: '#5e81ac', accentHover: '#4c6d99', border: 'rgba(46, 52, 64, 0.12)',
  }),
  makePreset({
    id: 'solarized-light',
    name: 'Solarized Light',
    category: 'light',
    description: 'Warm parchment daylight palette with teal links.',
    lowest: '#e4ddca', lower: '#eee8d5', low: '#f5efdc', chat: '#fdf6e3', elevated: '#fffbf0', input: '#eee8d5',
    text: '#475b62', muted: '#657b83', strong: '#073642', link: '#268bd2',
    accent: '#2aa198', accentHover: '#268bd2', border: 'rgba(101, 123, 131, 0.18)',
  }),
  makePreset({
    id: 'rose-pine-dawn',
    name: 'Rose Pine Dawn',
    category: 'light',
    description: 'Soft morning blush with warm rose highlights.',
    lowest: '#ede5d9', lower: '#f2e9e1', low: '#f7f1ea', chat: '#faf4ed', elevated: '#fffaf3', input: '#f2e9e1',
    text: '#575279', muted: '#797593', strong: '#312c4f', link: '#286983',
    accent: '#d7827e', accentHover: '#907aa9', border: 'rgba(87, 82, 121, 0.14)',
  }),
  makePreset({
    id: 'gruvbox-light',
    name: 'Gruvbox Light',
    category: 'light',
    description: 'Vintage cream paper with warm burnt orange.',
    lowest: '#dfd3b6', lower: '#ebdbb2', low: '#f2e5bc', chat: '#fbf1c7', elevated: '#fdf5d6', input: '#ebdbb2',
    text: '#3c3836', muted: '#665c54', strong: '#282828', link: '#076678',
    accent: '#af3a03', accentHover: '#d65d0e', border: 'rgba(60, 56, 54, 0.15)',
  }),
  makePreset({
    id: 'tokyo-day',
    name: 'Tokyo Day',
    category: 'light',
    description: 'Crisp periwinkle daylight with indigo accents.',
    lowest: '#cbd0dc', lower: '#d5d6db', low: '#dfe1e8', chat: '#e6e8ef', elevated: '#f4f5f9', input: '#d5d6db',
    text: '#343b58', muted: '#5a607a', strong: '#16161e', link: '#2959aa',
    accent: '#34548a', accentHover: '#5a4a78', border: 'rgba(52, 59, 88, 0.14)',
  }),
  makePreset({
    id: 'paper-minimal',
    name: 'Paper Minimal',
    category: 'light',
    description: 'Editorial pure white with crisp slate typography.',
    lowest: '#f0f0f2', lower: '#f7f7f8', low: '#fafafa', chat: '#ffffff', elevated: '#ffffff', input: '#f3f3f5',
    text: '#18181b', muted: '#52525b', strong: '#09090b', link: '#2563eb',
    accent: '#18181b', accentHover: '#3f3f46', border: 'rgba(24, 24, 27, 0.1)',
  }),
  makePreset({
    id: 'matcha-cream',
    name: 'Matcha Cream',
    category: 'light',
    description: 'Calm botanical cream with soft matcha green.',
    lowest: '#dce4d6', lower: '#e7eee2', low: '#eef4ea', chat: '#f6faf3', elevated: '#ffffff', input: '#e7eee2',
    text: '#2d3a2c', muted: '#586956', strong: '#1b261a', link: '#2f855a',
    accent: '#4d7c0f', accentHover: '#3f6212', border: 'rgba(45, 58, 44, 0.13)',
  }),
  makePreset({
    id: 'lavender-mist',
    name: 'Lavender Mist',
    category: 'light',
    description: 'Airy pastel lilac frosted light gradient.',
    lowest: 'rgba(237, 233, 254, 0.72)', lower: 'rgba(245, 243, 255, 0.68)', low: 'rgba(250, 245, 255, 0.75)',
    chat: 'rgba(255, 255, 255, 0.62)', elevated: 'rgba(255, 255, 255, 0.9)', input: 'rgba(243, 232, 255, 0.7)',
    text: '#2e1065', muted: '#5b4b8a', strong: '#1e1b4b', link: '#6d28d9',
    accent: '#7c3aed', accentHover: '#6d28d9', border: 'rgba(109, 40, 217, 0.16)',
    codeBg: 'rgba(245, 243, 255, 0.85)', codeHeader: 'rgba(233, 213, 255, 0.75)',
    bgImage: 'linear-gradient(135deg, #ede9fe 0%, #e0f2fe 50%, #fce7f3 100%)',
    bgColor: 'rgba(255, 255, 255, 0.18)',
  }),
] as const;
