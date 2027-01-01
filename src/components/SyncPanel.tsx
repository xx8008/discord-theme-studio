import { CheckCircle2, FileDown, FolderPlus, Radio, RefreshCw, X } from 'lucide-react';
import {
  allowThemePath,
  isTauriRuntime,
  pickThemeFileToSave,
  pickThemeFolder,
  writeThemeAtomic,
  type DetectedThemeDir,
} from '../lib/tauri';
import { useThemeStore } from '../store/themeStore';

interface SyncPanelProps {
  detectedDirs: DetectedThemeDir[];
  onRefreshDirs: () => void;
  onSyncNow: () => void;
  onError: (msg: string | null) => void;
}

function getParentDir(path: string): string {
  const idx = Math.max(path.lastIndexOf('\\'), path.lastIndexOf('/'));
  return idx > 0 ? path.slice(0, idx) : path;
}

export function SyncPanel({ detectedDirs, onRefreshDirs, onSyncNow, onError }: SyncPanelProps) {
  const open = useThemeStore((s) => s.syncPanelOpen);
  const setOpen = useThemeStore((s) => s.setSyncPanelOpen);
  const rawCss = useThemeStore((s) => s.rawCss);
  const contentHash = useThemeStore((s) => s.contentHash);
  const filePath = useThemeStore((s) => s.filePath);
  const markSaved = useThemeStore((s) => s.markSaved);
  const liveSyncEnabled = useThemeStore((s) => s.liveSyncEnabled);
  const setLiveSyncEnabled = useThemeStore((s) => s.setLiveSyncEnabled);
  const syncFolders = useThemeStore((s) => s.syncFolders);
  const toggleSyncFolder = useThemeStore((s) => s.toggleSyncFolder);
  const addSyncFolder = useThemeStore((s) => s.addSyncFolder);
  const syncFileName = useThemeStore((s) => s.syncFileName);
  const setSyncFileName = useThemeStore((s) => s.setSyncFileName);
  const lastSyncStatus = useThemeStore((s) => s.lastSyncStatus);
  const setLastSyncStatus = useThemeStore((s) => s.setLastSyncStatus);

  if (!open) return null;

  const customFolders = syncFolders.filter(
    (f) => !detectedDirs.some((d) => d.path.toLowerCase() === f.toLowerCase())
  );

  const handleChooseLiveFile = async () => {
    onError(null);
    try {
      const target = await pickThemeFileToSave(syncFileName);
      if (!target) return;
      await allowThemePath(getParentDir(target), false);
      await writeThemeAtomic(target, rawCss);
      markSaved(contentHash, target);
      setLastSyncStatus(`Live target: ${target.split(/[\\/]/).pop()}`);
    } catch (e) {
      onError(e instanceof Error ? e.message : String(e));
    }
  };

  const handleClearLiveFile = () => {
    markSaved(contentHash, null);
    setLastSyncStatus('Cleared direct save file');
  };

  const handleAddCustomFolder = async () => {
    try {
      const folder = await pickThemeFolder();
      if (!folder) return;
      addSyncFolder(folder);
    } catch (e) {
      onError(e instanceof Error ? e.message : String(e));
    }
  };

  return (
    <div className="fixed top-14 right-4 z-50 w-96 rounded-xl border border-zinc-700 bg-zinc-950 shadow-2xl p-4 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm font-semibold text-white">
          <Radio className={`w-4 h-4 ${liveSyncEnabled ? 'text-emerald-400' : 'text-zinc-500'}`} />
          <span>Multi-Client Live Sync</span>
        </div>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="p-1 text-zinc-500 hover:text-zinc-200"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {!isTauriRuntime() ? (
        <p className="text-xs text-zinc-400">
          Live client folder sync is available inside the Tauri desktop app (<code className="text-zinc-200">npm run tauri dev</code>).
        </p>
      ) : (
        <>
          <div className="flex items-center justify-between rounded-lg border border-zinc-800 bg-zinc-900/70 px-3 py-2">
            <div>
              <div className="text-xs font-semibold text-zinc-100">Auto Live-Sync (~150ms)</div>
              <div className="text-[10px] text-zinc-500">
                Writes atomically so Discord hot-reloads as you edit
              </div>
            </div>
            <button
              type="button"
              onClick={() => setLiveSyncEnabled(!liveSyncEnabled)}
              className={`w-10 h-5 rounded-full p-0.5 flex transition ${
                liveSyncEnabled ? 'bg-emerald-500 justify-end' : 'bg-zinc-700 justify-start'
              }`}
            >
              <span className="w-4 h-4 rounded-full bg-white shadow" />
            </button>
          </div>

          {/* Direct Live Save File Path Picker */}
          <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-2.5 space-y-1.5">
            <div className="flex items-center justify-between text-[10px]">
              <span className="font-semibold uppercase tracking-wider text-zinc-400">
                Live Save File Path
              </span>
              {filePath && (
                <button
                  type="button"
                  onClick={handleClearLiveFile}
                  className="text-zinc-500 hover:text-red-400"
                >
                  Clear
                </button>
              )}
            </div>
            <div className="flex items-center gap-2">
              <div
                className="flex-1 min-w-0 rounded border border-zinc-800 bg-zinc-950 px-2 py-1.5 font-mono text-[10px] text-zinc-300 truncate"
                title={filePath ?? 'No direct file selected'}
              >
                {filePath ?? '(None selected)'}
              </div>
              <button
                type="button"
                onClick={handleChooseLiveFile}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded bg-indigo-600 hover:bg-indigo-500 text-[10px] font-medium text-white shrink-0 transition"
              >
                <FileDown className="w-3 h-3" />
                Choose
              </button>
            </div>
          </div>

          <label className="block space-y-1 text-[10px]">
            <span className="text-zinc-400 font-medium">Folder Sync Filename</span>
            <input
              type="text"
              value={syncFileName}
              onChange={(e) => setSyncFileName(e.target.value)}
              className="w-full rounded border border-zinc-800 bg-zinc-900 px-2 py-1.5 font-mono text-xs text-zinc-200 focus:border-indigo-500 focus:outline-none"
            />
          </label>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
              <span>Detected Client Folders</span>
              <button
                type="button"
                onClick={onRefreshDirs}
                className="inline-flex items-center gap-1 text-indigo-400 hover:text-indigo-300 normal-case"
              >
                <RefreshCw className="w-3 h-3" />
                Rescan
              </button>
            </div>

            <div className="space-y-1 max-h-40 overflow-y-auto dts-scroll">
              {detectedDirs.map((d) => {
                const checked = syncFolders.includes(d.path);
                return (
                  <label
                    key={d.id}
                    className={`flex items-center gap-2 rounded-md border px-2.5 py-2 text-xs transition ${
                      d.exists
                        ? 'border-zinc-800 bg-zinc-900/60 hover:border-zinc-700 cursor-pointer'
                        : 'border-zinc-900 bg-zinc-950 opacity-45'
                    }`}
                  >
                    <input
                      type="checkbox"
                      disabled={!d.exists}
                      checked={checked}
                      onChange={() => toggleSyncFolder(d.path)}
                      className="accent-indigo-500"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="font-medium text-zinc-100">{d.label}</span>
                        {d.exists && (
                          <CheckCircle2 className="w-3 h-3 text-emerald-400 shrink-0" />
                        )}
                      </div>
                      <div className="text-[10px] text-zinc-500 truncate">{d.path}</div>
                    </div>
                    {d.exists && (
                      <span className="text-[10px] font-mono text-zinc-400 shrink-0">
                        {d.themeCount}
                      </span>
                    )}
                  </label>
                );
              })}

              {customFolders.map((folder) => (
                <label
                  key={folder}
                  className="flex items-center gap-2 rounded-md border border-indigo-500/30 bg-indigo-950/20 px-2.5 py-2 text-xs cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked
                    onChange={() => toggleSyncFolder(folder)}
                    className="accent-indigo-500"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="font-medium text-indigo-200">Custom Folder</div>
                    <div className="text-[10px] text-zinc-400 truncate">{folder}</div>
                  </div>
                </label>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 pt-1 border-t border-zinc-800">
            <button
              type="button"
              onClick={handleAddCustomFolder}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-zinc-800 hover:bg-zinc-700 text-[11px] text-zinc-200 transition"
            >
              <FolderPlus className="w-3.5 h-3.5" />
              Add Folder
            </button>
            <button
              type="button"
              onClick={onSyncNow}
              disabled={syncFolders.length === 0 && !filePath}
              className="px-3 py-1.5 rounded bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-[11px] font-medium text-white transition"
            >
              Sync Now
            </button>
          </div>

          {lastSyncStatus && (
            <div className="text-[10px] font-mono text-emerald-400 text-right">{lastSyncStatus}</div>
          )}
        </>
      )}
    </div>
  );
}
