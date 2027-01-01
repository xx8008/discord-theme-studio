import {
  FilePlus2,
  FolderOpen,
  Hand,
  MousePointer2,
  MessageSquare,
  UserSquare2,
  Settings2,
  MenuSquare,
  Undo2,
  Redo2,
  Save,
  Radio,
} from 'lucide-react';
import { useThemeStore, type OverlaySurface } from '../store/themeStore';
import { isTauriRuntime, pickThemeFileToOpen, readThemeFile } from '../lib/tauri';

const OVERLAY_OPTIONS: { id: OverlaySurface; label: string; icon: typeof MessageSquare }[] = [
  { id: 'main-chat', label: 'Chat', icon: MessageSquare },
  { id: 'profile-popout', label: 'Popout', icon: UserSquare2 },
  { id: 'settings-modal', label: 'Settings', icon: Settings2 },
  { id: 'context-menu', label: 'Menu', icon: MenuSquare },
];

interface ToolbarProps {
  onError: (msg: string | null) => void;
  onSave: () => void;
}

export function Toolbar({ onError, onSave }: ToolbarProps) {
  const parsedTheme = useThemeStore((s) => s.parsedTheme);
  const dirty = useThemeStore((s) => s.dirty);
  const historyPast = useThemeStore((s) => s.historyPast);
  const historyFuture = useThemeStore((s) => s.historyFuture);
  const canvasMode = useThemeStore((s) => s.canvasMode);
  const overlaySurface = useThemeStore((s) => s.overlaySurface);
  const liveSyncEnabled = useThemeStore((s) => s.liveSyncEnabled);
  const syncPanelOpen = useThemeStore((s) => s.syncPanelOpen);

  const setCanvasMode = useThemeStore((s) => s.setCanvasMode);
  const setOverlaySurface = useThemeStore((s) => s.setOverlaySurface);
  const setSyncPanelOpen = useThemeStore((s) => s.setSyncPanelOpen);
  const newStandaloneTheme = useThemeStore((s) => s.newStandaloneTheme);
  const loadCss = useThemeStore((s) => s.loadCss);
  const undo = useThemeStore((s) => s.undo);
  const redo = useThemeStore((s) => s.redo);

  const handleOpen = async () => {
    onError(null);
    try {
      const path = await pickThemeFileToOpen();
      if (!path) return;
      const content = await readThemeFile(path);
      loadCss(content, path);
    } catch (e) {
      onError(e instanceof Error ? e.message : String(e));
    }
  };

  return (
    <header className="h-12 shrink-0 border-b border-zinc-800 bg-zinc-950 px-3 flex items-center justify-between gap-2 select-none">
      {/* Brand + Active Theme */}
      <div className="flex items-center gap-2.5 min-w-0">
        <div className="h-7 w-7 rounded-md bg-indigo-600 flex items-center justify-center text-xs font-bold text-white shrink-0">
          T
        </div>
        <div className="min-w-0 leading-tight">
          <div className="text-xs font-semibold text-zinc-100 truncate flex items-center gap-1">
            <span>{parsedTheme.metadata.name ?? 'Untitled Theme'}</span>
            {dirty && <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" title="Unsaved changes" />}
          </div>
          <div className="text-[10px] text-zinc-500 truncate">
            v{parsedTheme.metadata.version ?? '1.0'} • {parsedTheme.variables.length} vars
          </div>
        </div>
      </div>

      {/* Overlay Preview Switcher */}
      <div className="hidden xl:flex items-center bg-zinc-900 border border-zinc-800 rounded-lg p-0.5 gap-0.5">
        {OVERLAY_OPTIONS.map((opt) => {
          const Icon = opt.icon;
          const active = overlaySurface === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => setOverlaySurface(opt.id)}
              className={`flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium transition ${
                active ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{opt.label}</span>
            </button>
          );
        })}
      </div>

      {/* Mode Toggle & File Actions */}
      <div className="flex items-center gap-1.5 shrink-0">
        {/* Undo / Redo */}
        <div className="flex items-center bg-zinc-900 border border-zinc-800 rounded-lg p-0.5">
          <button
            type="button"
            onClick={undo}
            disabled={historyPast.length === 0}
            title="Undo (Ctrl+Z)"
            className="p-1 rounded text-zinc-300 hover:bg-zinc-800 disabled:opacity-30 transition"
          >
            <Undo2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={redo}
            disabled={historyFuture.length === 0}
            title="Redo (Ctrl+Y)"
            className="p-1 rounded text-zinc-300 hover:bg-zinc-800 disabled:opacity-30 transition"
          >
            <Redo2 className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Inspect / Interact */}
        <div className="flex items-center bg-zinc-900 border border-zinc-800 rounded-lg p-0.5">
          <button
            type="button"
            onClick={() => setCanvasMode('inspect')}
            className={`flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium transition ${
              canvasMode === 'inspect' ? 'bg-indigo-600 text-white' : 'text-zinc-400 hover:text-zinc-200'
            }`}
            title="Inspect regions"
          >
            <MousePointer2 className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">Inspect</span>
          </button>
          <button
            type="button"
            onClick={() => setCanvasMode('interact')}
            className={`flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium transition ${
              canvasMode === 'interact' ? 'bg-indigo-600 text-white' : 'text-zinc-400 hover:text-zinc-200'
            }`}
            title="Interact with mock UI"
          >
            <Hand className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">Interact</span>
          </button>
        </div>

        {/* Live Sync */}
        <button
          type="button"
          onClick={() => setSyncPanelOpen(!syncPanelOpen)}
          className={`flex items-center gap-1 px-2 py-1.5 rounded-md border text-[11px] font-medium transition ${
            syncPanelOpen || liveSyncEnabled
              ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
              : 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:bg-zinc-800'
          }`}
          title="Multi-client Live Sync settings"
        >
          <Radio className="w-3.5 h-3.5" />
          <span className="hidden lg:inline">Sync</span>
        </button>

        <button
          type="button"
          onClick={newStandaloneTheme}
          className="flex items-center gap-1 px-2 py-1.5 rounded-md bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-[11px] font-medium text-zinc-200 transition"
          title="New Standalone Theme"
        >
          <FilePlus2 className="w-3.5 h-3.5" />
          <span className="hidden xl:inline">New</span>
        </button>

        <button
          type="button"
          onClick={onSave}
          disabled={!isTauriRuntime()}
          title="Save .theme.css (Ctrl+S)"
          className="flex items-center gap-1 px-2 py-1.5 rounded-md bg-zinc-900 hover:bg-zinc-800 disabled:opacity-40 border border-zinc-800 text-[11px] font-medium text-zinc-200 transition"
        >
          <Save className="w-3.5 h-3.5" />
          <span className="hidden lg:inline">Save</span>
        </button>

        <button
          type="button"
          onClick={handleOpen}
          disabled={!isTauriRuntime()}
          title={isTauriRuntime() ? 'Open a .theme.css file' : 'Available inside Tauri desktop app'}
          className="flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-[11px] font-medium text-white transition"
        >
          <FolderOpen className="w-3.5 h-3.5" />
          <span>Open</span>
        </button>
      </div>
    </header>
  );
}
