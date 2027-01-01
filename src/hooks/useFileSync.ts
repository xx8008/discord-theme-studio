import { useCallback, useEffect, useRef, useState } from 'react';
import { watch } from '@tauri-apps/plugin-fs';
import { hashThemeContent } from '../engine';
import {
  detectThemeDirs,
  isTauriRuntime,
  readThemeFile,
  writeThemeAtomic,
  type DetectedThemeDir,
} from '../lib/tauri';
import { useThemeStore } from '../store/themeStore';

function joinPath(dir: string, fileName: string): string {
  const cleanDir = dir.replace(/[\\/]+$/, '');
  const sep = cleanDir.includes('\\') ? '\\' : '/';
  return `${cleanDir}${sep}${fileName}`;
}

export function useFileSync(onError: (msg: string | null) => void) {
  const [detectedDirs, setDetectedDirs] = useState<DetectedThemeDir[]>([]);
  const recentSelfHashesRef = useRef<Set<string>>(new Set());
  const debounceTimerRef = useRef<number | null>(null);

  const rawCss = useThemeStore((s) => s.rawCss);
  const contentHash = useThemeStore((s) => s.contentHash);
  const filePath = useThemeStore((s) => s.filePath);
  const liveSyncEnabled = useThemeStore((s) => s.liveSyncEnabled);
  const syncFolders = useThemeStore((s) => s.syncFolders);
  const syncFileName = useThemeStore((s) => s.syncFileName);
  const loadCss = useThemeStore((s) => s.loadCss);
  const markSaved = useThemeStore((s) => s.markSaved);
  const setLastSyncStatus = useThemeStore((s) => s.setLastSyncStatus);

  const refreshDirs = useCallback(async () => {
    if (!isTauriRuntime()) return;
    try {
      const dirs = await detectThemeDirs();
      setDetectedDirs(dirs);
    } catch (e) {
      onError(e instanceof Error ? e.message : String(e));
    }
  }, [onError]);

  useEffect(() => {
    void refreshDirs();
  }, [refreshDirs]);

  const recordSelfWriteHash = (hash: string) => {
    recentSelfHashesRef.current.add(hash);
    if (recentSelfHashesRef.current.size > 20) {
      const first = recentSelfHashesRef.current.values().next().value;
      if (first) recentSelfHashesRef.current.delete(first);
    }
  };

  const syncToTargets = useCallback(
    async (cssToWrite: string, explicitTargets?: string[]) => {
      if (!isTauriRuntime()) return;
      const hash = hashThemeContent(cssToWrite);
      const safeName = syncFileName.toLowerCase().endsWith('.css')
        ? syncFileName
        : `${syncFileName}.theme.css`;

      const targetSet = new Set<string>(explicitTargets ?? []);
      if (!explicitTargets) {
        for (const folder of syncFolders) {
          targetSet.add(joinPath(folder, safeName));
        }
        if (filePath) {
          targetSet.add(filePath);
        }
      }

      if (targetSet.size === 0) return;

      recordSelfWriteHash(hash);
      let okCount = 0;
      const failures: string[] = [];

      for (const target of targetSet) {
        try {
          await writeThemeAtomic(target, cssToWrite);
          okCount++;
        } catch (e) {
          failures.push(`${target}: ${e instanceof Error ? e.message : String(e)}`);
        }
      }

      if (failures.length > 0) {
        onError(`Sync failed for ${failures.length} target(s): ${failures[0]}`);
        setLastSyncStatus(`Sync error (${okCount}/${targetSet.size})`);
      } else {
        const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        setLastSyncStatus(`Synced ${okCount} target${okCount > 1 ? 's' : ''} @ ${time}`);
        if (filePath && targetSet.has(filePath)) {
          markSaved(hash, filePath);
        }
      }
    },
    [filePath, markSaved, onError, setLastSyncStatus, syncFileName, syncFolders]
  );

  // Debounced multi-client live-sync (~150ms)
  useEffect(() => {
    if (!isTauriRuntime() || !liveSyncEnabled) return;
    if (syncFolders.length === 0 && !filePath) return;

    if (debounceTimerRef.current !== null) {
      window.clearTimeout(debounceTimerRef.current);
    }

    debounceTimerRef.current = window.setTimeout(() => {
      void syncToTargets(rawCss);
    }, 150);

    return () => {
      if (debounceTimerRef.current !== null) {
        window.clearTimeout(debounceTimerRef.current);
      }
    };
  }, [contentHash, filePath, liveSyncEnabled, rawCss, syncFolders.length, syncToTargets]);

  // Loop-safe external file watching on active opened .theme.css
  useEffect(() => {
    if (!isTauriRuntime() || !filePath) return;

    let unwatchFn: (() => void) | null = null;
    let watchTimer: number | null = null;
    let cancelled = false;

    const start = async () => {
      try {
        unwatchFn = await watch(
          filePath,
          () => {
            if (watchTimer !== null) window.clearTimeout(watchTimer);
            watchTimer = window.setTimeout(async () => {
              if (cancelled) return;
              try {
                const diskContent = await readThemeFile(filePath);
                const diskHash = hashThemeContent(diskContent);
                const currentHash = useThemeStore.getState().contentHash;

                // Ignore our own writes or identical content to prevent infinite loops
                if (diskHash === currentHash || recentSelfHashesRef.current.has(diskHash)) {
                  return;
                }

                loadCss(diskContent, filePath, undefined, true);
                setLastSyncStatus('Reloaded external file edit');
              } catch {
                // Ignore transient read lock errors while external editors save
              }
            }, 120);
          },
          { delayMs: 120 }
        );
      } catch {
        // Non-fatal if watcher cannot attach on a restricted path
      }
    };

    void start();

    return () => {
      cancelled = true;
      if (watchTimer !== null) window.clearTimeout(watchTimer);
      unwatchFn?.();
    };
  }, [filePath, loadCss, setLastSyncStatus]);

  return {
    detectedDirs,
    refreshDirs,
    syncToTargets,
  };
}
