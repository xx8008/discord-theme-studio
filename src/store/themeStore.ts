import { create } from 'zustand';
import {
  addImport,
  deleteDeclaration,
  extractParsedTheme,
  generateStandaloneTheme,
  hashThemeContent,
  parseThemeAst,
  removeImport,
  reorderImport,
  serializeThemeAst,
  setMetadataField,
  toggleImport,
  updateDeclarationValue,
  upsertDeclaration,
  type DiscordRegionId,
  type MetadataKey,
  type ParsedTheme,
} from '../engine';
import { mockMessages as initialMessages, type MockMessage } from '../components/discord/mockData';
import type { GoogleFontOption } from '../utils/presets';

export type CanvasMode = 'inspect' | 'interact';
export type OverlaySurface = 'main-chat' | 'profile-popout' | 'settings-modal' | 'context-menu';
export type ThemeMode = 'standalone' | 'imported';
export type BackgroundMode = 'solid' | 'wallpaper' | 'transparent';
export type InspectorTab = 'element' | 'variables' | 'studio' | 'fonts' | 'tools';

export interface PanelGlassConfig {
  opacity: number; // 0..100
  blur: number; // 0..32 px
}

export type GlassRegionKey =
  | 'guilds'
  | 'channels'
  | 'chat'
  | 'members'
  | 'user-panel'
  | 'chat-input'
  | 'code-blocks'
  | 'popouts';

export interface StudioSettings {
  backgroundMode: BackgroundMode;
  brightness: number; // 30..180 %
  saturation: number; // 0..200 %
  panelGlass: Record<GlassRegionKey, PanelGlassConfig>;
}

const DEFAULT_STUDIO: StudioSettings = {
  backgroundMode: 'solid',
  brightness: 100,
  saturation: 100,
  panelGlass: {
    guilds: { opacity: 62, blur: 10 },
    channels: { opacity: 56, blur: 10 },
    chat: { opacity: 40, blur: 10 },
    members: { opacity: 56, blur: 10 },
    'user-panel': { opacity: 66, blur: 12 },
    'chat-input': { opacity: 70, blur: 10 },
    'code-blocks': { opacity: 65, blur: 6 },
    popouts: { opacity: 88, blur: 16 },
  },
};

const MAX_HISTORY = 50;

interface ThemeStoreState {
  rawCss: string;
  contentHash: string;
  parsedTheme: ParsedTheme;
  filePath: string | null;
  themeMode: ThemeMode;
  roundTripExact: boolean;
  dirty: boolean;

  // Undo / Redo history
  historyPast: string[];
  historyFuture: string[];

  // Code Drawer & Live-Sync UI state
  codeDrawerOpen: boolean;
  syncPanelOpen: boolean;
  liveSyncEnabled: boolean;
  syncFolders: string[];
  syncFileName: string;
  lastSavedHash: string | null;
  lastSyncStatus: string | null;

  canvasMode: CanvasMode;
  overlaySurface: OverlaySurface;
  selectedRegion: DiscordRegionId | null;
  hoveredRegion: DiscordRegionId | null;
  inspectorTab: InspectorTab;

  studio: StudioSettings;

  activeServerId: string;
  activeChannelId: string;
  messages: MockMessage[];

  loadCss: (css: string, filePath?: string | null, mode?: ThemeMode, fromWatcher?: boolean) => void;
  applyRawCss: (css: string) => void;
  newStandaloneTheme: () => void;
  undo: () => void;
  redo: () => void;
  markSaved: (hash: string, filePath?: string | null) => void;

  setCodeDrawerOpen: (open: boolean) => void;
  setSyncPanelOpen: (open: boolean) => void;
  setLiveSyncEnabled: (enabled: boolean) => void;
  toggleSyncFolder: (folderPath: string) => void;
  addSyncFolder: (folderPath: string) => void;
  setSyncFileName: (name: string) => void;
  setLastSyncStatus: (status: string | null) => void;

  setCanvasMode: (mode: CanvasMode) => void;
  setOverlaySurface: (surface: OverlaySurface) => void;
  setSelectedRegion: (region: DiscordRegionId | null) => void;
  setHoveredRegion: (region: DiscordRegionId | null) => void;
  setInspectorTab: (tab: InspectorTab) => void;
  setActiveServer: (serverId: string) => void;
  setActiveChannel: (channelId: string) => void;
  sendMockMessage: (content: string) => void;

  // Lossless AST mutation actions
  updateVariable: (prop: string, value: string, selector?: string, occurrenceIndex?: number) => void;
  upsertVariable: (prop: string, value: string, selector?: string) => void;
  deleteVariable: (prop: string, selector?: string, occurrenceIndex?: number) => void;
  upsertOverride: (selector: string, prop: string, value: string) => void;
  deleteOverride: (selector: string, prop: string) => void;
  updateMetadata: (key: MetadataKey | string, value: string | undefined) => void;
  addThemeImport: (url: string, inlineComment?: string) => void;
  removeThemeImport: (index: number) => void;
  toggleThemeImport: (index: number) => void;
  reorderThemeImport: (fromIndex: number, toIndex: number) => void;
  applyGoogleFont: (font: GoogleFontOption) => void;

  // Studio settings actions
  setBackgroundMode: (mode: BackgroundMode) => void;
  setWallpaperFilters: (patch: Partial<Pick<StudioSettings, 'brightness' | 'saturation'>>) => void;
  setPanelGlass: (region: GlassRegionKey, patch: Partial<PanelGlassConfig>) => void;
}

const DEFAULT_CSS = generateStandaloneTheme({
  name: 'Studio Midnight',
  version: '1.0.0',
  description: 'Default standalone theme preview for Discord Theme Studio.',
  author: 'Discord Theme Studio',
});

function parseSnapshot(css: string) {
  const handle = parseThemeAst(css);
  const parsed = extractParsedTheme(handle);
  return {
    parsedTheme: parsed,
    roundTripExact: parsed.source === css,
    contentHash: hashThemeContent(css),
  };
}

function detectInitialBgMode(parsed: ParsedTheme): BackgroundMode {
  const hasBgImage = parsed.variables.some(
    (v) => v.semanticSlot === 'bg.image' && v.value.trim().toLowerCase() !== 'none'
  );
  return hasBgImage ? 'wallpaper' : 'solid';
}

function deriveFileName(parsed: ParsedTheme, filePath: string | null): string {
  if (filePath) {
    const parts = filePath.split(/[\\/]/);
    const last = parts[parts.length - 1];
    if (last && last.toLowerCase().endsWith('.css')) return last;
  }
  const slug = (parsed.metadata.name ?? 'custom-theme')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'custom-theme';
  return `${slug}.theme.css`;
}

const initialSnapshot = parseSnapshot(DEFAULT_CSS);

function commitCss(
  get: () => ThemeStoreState,
  set: (partial: Partial<ThemeStoreState>) => void,
  nextCss: string,
  recordHistory = true
) {
  const currentCss = get().rawCss;
  if (nextCss === currentCss) return;

  const nextSnapshot = parseSnapshot(nextCss);
  const nextPast = recordHistory
    ? [...get().historyPast.slice(-(MAX_HISTORY - 1)), currentCss]
    : get().historyPast;

  set({
    rawCss: nextCss,
    contentHash: nextSnapshot.contentHash,
    parsedTheme: nextSnapshot.parsedTheme,
    roundTripExact: nextSnapshot.roundTripExact,
    dirty: nextSnapshot.contentHash !== get().lastSavedHash,
    historyPast: nextPast,
    historyFuture: recordHistory ? [] : get().historyFuture,
  });
}

function mutateAst(
  get: () => ThemeStoreState,
  set: (partial: Partial<ThemeStoreState>) => void,
  fn: (handle: ReturnType<typeof parseThemeAst>) => void
) {
  const handle = parseThemeAst(get().rawCss);
  fn(handle);
  commitCss(get, set, serializeThemeAst(handle), true);
}

export const useThemeStore = create<ThemeStoreState>((set, get) => ({
  rawCss: DEFAULT_CSS,
  contentHash: initialSnapshot.contentHash,
  parsedTheme: initialSnapshot.parsedTheme,
  filePath: null,
  themeMode: 'standalone',
  roundTripExact: initialSnapshot.roundTripExact,
  dirty: false,

  historyPast: [],
  historyFuture: [],

  codeDrawerOpen: false,
  syncPanelOpen: false,
  liveSyncEnabled: false,
  syncFolders: [],
  syncFileName: deriveFileName(initialSnapshot.parsedTheme, null),
  lastSavedHash: initialSnapshot.contentHash,
  lastSyncStatus: null,

  canvasMode: 'inspect',
  overlaySurface: 'main-chat',
  selectedRegion: 'chat',
  hoveredRegion: null,
  inspectorTab: 'element',

  studio: DEFAULT_STUDIO,

  activeServerId: 'srv-studio',
  activeChannelId: 'ch-general',
  messages: initialMessages,

  loadCss: (css, filePath = null, mode, fromWatcher = false) => {
    const snap = parseSnapshot(css);
    const inferredMode: ThemeMode =
      mode ?? (snap.parsedTheme.imports.length > 0 ? 'imported' : 'standalone');
    set((state) => ({
      rawCss: css,
      contentHash: snap.contentHash,
      parsedTheme: snap.parsedTheme,
      filePath: filePath ?? (fromWatcher ? state.filePath : null),
      themeMode: inferredMode,
      roundTripExact: snap.roundTripExact,
      dirty: false,
      lastSavedHash: snap.contentHash,
      syncFileName: deriveFileName(snap.parsedTheme, filePath ?? state.filePath),
      historyPast: fromWatcher ? [...state.historyPast.slice(-(MAX_HISTORY - 1)), state.rawCss] : [],
      historyFuture: [],
      studio: {
        ...state.studio,
        backgroundMode: fromWatcher
          ? state.studio.backgroundMode
          : detectInitialBgMode(snap.parsedTheme),
      },
    }));
  },

  applyRawCss: (css) => {
    commitCss(get, set, css, true);
  },

  newStandaloneTheme: () => {
    const css = generateStandaloneTheme({
      name: 'Studio Midnight',
      version: '1.0.0',
      description: 'Created with Discord Theme Studio (Standalone Mode).',
      author: 'Theme Author',
    });
    const snap = parseSnapshot(css);
    set({
      rawCss: css,
      contentHash: snap.contentHash,
      parsedTheme: snap.parsedTheme,
      filePath: null,
      themeMode: 'standalone',
      roundTripExact: snap.roundTripExact,
      dirty: false,
      lastSavedHash: snap.contentHash,
      syncFileName: deriveFileName(snap.parsedTheme, null),
      historyPast: [],
      historyFuture: [],
      studio: DEFAULT_STUDIO,
    });
  },

  undo: () => {
    const { historyPast, historyFuture, rawCss } = get();
    if (historyPast.length === 0) return;
    const previous = historyPast[historyPast.length - 1];
    const snap = parseSnapshot(previous);
    set({
      rawCss: previous,
      contentHash: snap.contentHash,
      parsedTheme: snap.parsedTheme,
      roundTripExact: snap.roundTripExact,
      dirty: snap.contentHash !== get().lastSavedHash,
      historyPast: historyPast.slice(0, -1),
      historyFuture: [rawCss, ...historyFuture.slice(0, MAX_HISTORY - 1)],
    });
  },

  redo: () => {
    const { historyPast, historyFuture, rawCss } = get();
    if (historyFuture.length === 0) return;
    const next = historyFuture[0];
    const snap = parseSnapshot(next);
    set({
      rawCss: next,
      contentHash: snap.contentHash,
      parsedTheme: snap.parsedTheme,
      roundTripExact: snap.roundTripExact,
      dirty: snap.contentHash !== get().lastSavedHash,
      historyPast: [...historyPast.slice(-(MAX_HISTORY - 1)), rawCss],
      historyFuture: historyFuture.slice(1),
    });
  },

  markSaved: (hash, filePath) =>
    set((state) => ({
      lastSavedHash: hash,
      dirty: state.contentHash !== hash,
      filePath: filePath !== undefined ? filePath : state.filePath,
      syncFileName:
        filePath !== undefined
          ? deriveFileName(state.parsedTheme, filePath)
          : state.syncFileName,
    })),

  setCodeDrawerOpen: (codeDrawerOpen) => set({ codeDrawerOpen }),
  setSyncPanelOpen: (syncPanelOpen) => set({ syncPanelOpen }),
  setLiveSyncEnabled: (liveSyncEnabled) => set({ liveSyncEnabled }),
  toggleSyncFolder: (folderPath) =>
    set((state) => ({
      syncFolders: state.syncFolders.includes(folderPath)
        ? state.syncFolders.filter((p) => p !== folderPath)
        : [...state.syncFolders, folderPath],
    })),
  addSyncFolder: (folderPath) =>
    set((state) => ({
      syncFolders: state.syncFolders.includes(folderPath)
        ? state.syncFolders
        : [...state.syncFolders, folderPath],
    })),
  setSyncFileName: (syncFileName) => set({ syncFileName }),
  setLastSyncStatus: (lastSyncStatus) => set({ lastSyncStatus }),

  setCanvasMode: (canvasMode) =>
    set({
      canvasMode,
      hoveredRegion: canvasMode === 'interact' ? null : get().hoveredRegion,
    }),

  setOverlaySurface: (overlaySurface) => set({ overlaySurface }),
  setSelectedRegion: (selectedRegion) => set({ selectedRegion }),
  setHoveredRegion: (hoveredRegion) => set({ hoveredRegion }),
  setInspectorTab: (inspectorTab) => set({ inspectorTab }),
  setActiveServer: (activeServerId) => set({ activeServerId }),
  setActiveChannel: (activeChannelId) => set({ activeChannelId }),

  sendMockMessage: (content) => {
    const trimmed = content.trim();
    if (!trimmed) return;
    const now = new Date();
    const time = now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    const next: MockMessage = {
      id: `msg-${Date.now()}`,
      author: 'you',
      displayName: 'Nova',
      roleColor: '#8b9bff',
      avatarBg: 'linear-gradient(135deg, #5865f2, #9b59b6)',
      avatarInitials: 'NV',
      timestamp: `Today at ${time}`,
      content: trimmed,
    };
    set((state) => ({ messages: [...state.messages, next] }));
  },

  updateVariable: (prop, value, selector = ':root', occurrenceIndex = 0) => {
    mutateAst(get, set, (handle) => {
      const updated = updateDeclarationValue(handle, prop, value, selector, occurrenceIndex);
      if (!updated) {
        upsertDeclaration(handle, selector, prop, value);
      }
    });
  },

  upsertVariable: (prop, value, selector) => {
    mutateAst(get, set, (handle) => {
      const existingRoot = get().parsedTheme.variables.find(
        (v) => v.name.toLowerCase() === prop.toLowerCase()
      );
      const targetSelector =
        selector ?? existingRoot?.selector ?? get().parsedTheme.variables[0]?.selector ?? ':root';
      const targetProp = existingRoot?.name ?? prop;
      upsertDeclaration(handle, targetSelector, targetProp, value);
    });
  },

  deleteVariable: (prop, selector = ':root', occurrenceIndex = 0) => {
    mutateAst(get, set, (handle) => {
      deleteDeclaration(handle, prop, selector, occurrenceIndex);
    });
  },

  upsertOverride: (selector, prop, value) => {
    mutateAst(get, set, (handle) => {
      upsertDeclaration(handle, selector, prop, value);
    });
  },

  deleteOverride: (selector, prop) => {
    mutateAst(get, set, (handle) => {
      deleteDeclaration(handle, prop, selector, 0);
    });
  },

  updateMetadata: (key, value) => {
    const source = get().rawCss;
    mutateAst(get, set, (handle) => {
      setMetadataField(handle.root, key, value, source);
    });
  },

  addThemeImport: (url, inlineComment) => {
    const trimmed = url.trim();
    if (!trimmed) return;
    const source = get().rawCss;
    mutateAst(get, set, (handle) => {
      addImport(handle.root, { url: trimmed, inlineComment }, source);
    });
  },

  removeThemeImport: (index) => {
    mutateAst(get, set, (handle) => {
      removeImport(handle.root, index);
    });
  },

  toggleThemeImport: (index) => {
    mutateAst(get, set, (handle) => {
      toggleImport(handle.root, index);
    });
  },

  reorderThemeImport: (fromIndex, toIndex) => {
    mutateAst(get, set, (handle) => {
      reorderImport(handle.root, fromIndex, toIndex);
    });
  },

  applyGoogleFont: (font) => {
    const source = get().rawCss;
    const parsed = get().parsedTheme;
    mutateAst(get, set, (handle) => {
      const existingIdx = parsed.imports.findIndex((i) => i.url === font.importUrl);
      if (existingIdx === -1) {
        addImport(
          handle.root,
          { url: font.importUrl, inlineComment: ` ${font.label} Font ` },
          source
        );
      } else if (parsed.imports[existingIdx].disabled) {
        toggleImport(handle.root, existingIdx, false);
      }

      const stack = `'${font.family}', ${font.fallback}`;
      const existingCustom = parsed.variables.find(
        (v) => v.name.toLowerCase() === '--customfont'
      );
      const targetSelector =
        existingCustom?.selector ??
        parsed.variables.find((v) => v.semanticSlot === 'font.primary')?.selector ??
        parsed.variables[0]?.selector ??
        ':root';

      if (existingCustom) {
        // Community theme (e.g. Neutron) that reads --customFont via custom-font.css
        upsertDeclaration(handle, targetSelector, existingCustom.name, stack);
      } else {
        // Native Discord Visual Refresh + legacy font tokens (works standalone with zero addons)
        upsertDeclaration(handle, targetSelector, '--font-primary', stack);
        upsertDeclaration(handle, targetSelector, '--font-display', stack);
        upsertDeclaration(handle, targetSelector, '--font-headline', stack);
        if (font.fallback === 'monospace') {
          upsertDeclaration(handle, targetSelector, '--font-code', stack);
        }
      }
    });
  },

  setBackgroundMode: (backgroundMode) => {
    set((state) => ({
      studio: { ...state.studio, backgroundMode },
    }));
    if (backgroundMode === 'transparent') {
      get().upsertOverride('[class*="appMount_"]', 'background', 'transparent');
      get().upsertOverride('[class*="app_"]', 'background', 'transparent');
    }
  },

  setWallpaperFilters: (patch) =>
    set((state) => ({
      studio: { ...state.studio, ...patch },
    })),

  setPanelGlass: (region, patch) => {
    set((state) => ({
      studio: {
        ...state.studio,
        panelGlass: {
          ...state.studio.panelGlass,
          [region]: {
            ...state.studio.panelGlass[region],
            ...patch,
          },
        },
      },
    }));
  },
}));
