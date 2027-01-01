import { useCallback, useEffect, useState } from 'react';
import { Toolbar } from './components/Toolbar';
import { DiscordClone } from './components/discord/DiscordClone';
import { InspectorSidebar } from './components/inspector/InspectorSidebar';
import { CodeDrawer } from './components/CodeDrawer';
import { SyncPanel } from './components/SyncPanel';
import { useFileSync } from './hooks/useFileSync';
import {
  allowThemePath,
  isTauriRuntime,
  pickThemeFileToSave,
  writeThemeAtomic,
} from './lib/tauri';
import { useThemeStore } from './store/themeStore';

function getParentDir(path: string): string {
  const idx = Math.max(path.lastIndexOf('\\'), path.lastIndexOf('/'));
  return idx > 0 ? path.slice(0, idx) : path;
}

export default function App() {
  const [error, setError] = useState<string | null>(null);

  const rawCss = useThemeStore((s) => s.rawCss);
  const contentHash = useThemeStore((s) => s.contentHash);
  const filePath = useThemeStore((s) => s.filePath);
  const syncFileName = useThemeStore((s) => s.syncFileName);
  const undo = useThemeStore((s) => s.undo);
  const redo = useThemeStore((s) => s.redo);
  const markSaved = useThemeStore((s) => s.markSaved);
  const setLastSyncStatus = useThemeStore((s) => s.setLastSyncStatus);

  const { detectedDirs, refreshDirs, syncToTargets } = useFileSync(setError);

  const handleSave = useCallback(
    async (forceSaveAs = false) => {
      if (!isTauriRuntime()) return;
      setError(null);
      try {
        let target = forceSaveAs ? null : filePath;
        if (!target) {
          target = await pickThemeFileToSave(syncFileName);
          if (!target) return;
          const parent = getParentDir(target);
          await allowThemePath(parent, false);
        }
        await writeThemeAtomic(target, rawCss);
        markSaved(contentHash, target);
        setLastSyncStatus(`Saved ${target.split(/[\\/]/).pop()}`);
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e));
      }
    },
    [contentHash, filePath, markSaved, rawCss, setLastSyncStatus, syncFileName]
  );

  // Global keyboard shortcuts: Ctrl+Z, Ctrl+Y, Ctrl+Shift+Z, Ctrl+S, Ctrl+Shift+S
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inEditable =
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable);

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        void handleSave(e.shiftKey);
        return;
      }

      if (inEditable) return;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        redo();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleSave, redo, undo]);

  return (
    <div className="h-screen w-screen bg-zinc-950 text-zinc-100 flex flex-col overflow-hidden">
      <Toolbar onError={setError} onSave={() => void handleSave(false)} />

      {error && (
        <div className="shrink-0 bg-red-950/70 border-b border-red-500/40 px-4 py-1.5 text-xs text-red-200 flex items-center justify-between">
          <span className="truncate">{error}</span>
          <button
            type="button"
            onClick={() => setError(null)}
            className="text-red-300 hover:text-white text-[11px] font-medium ml-3 shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="flex-1 min-h-0 flex">
        <div className="flex-1 min-w-0 min-h-0 flex flex-col">
          <main className="flex-1 min-w-0 min-h-0 p-3 flex flex-col bg-zinc-950">
            <DiscordClone />
          </main>
          <CodeDrawer />
        </div>
        <InspectorSidebar />
      </div>

      <SyncPanel
        detectedDirs={detectedDirs}
        onRefreshDirs={() => void refreshDirs()}
        onSyncNow={() => void syncToTargets(rawCss)}
        onError={setError}
      />
    </div>
  );
}
