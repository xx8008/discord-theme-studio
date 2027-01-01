import { invoke } from '@tauri-apps/api/core';
import { open, save } from '@tauri-apps/plugin-dialog';

export interface DetectedThemeDir {
  id: string;
  label: string;
  path: string;
  exists: boolean;
  writable: boolean;
  themeCount: number;
}

export function isTauriRuntime(): boolean {
  return typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;
}

export async function detectThemeDirs(): Promise<DetectedThemeDir[]> {
  if (!isTauriRuntime()) return [];
  return invoke<DetectedThemeDir[]>('detect_theme_dirs');
}

export async function allowThemePath(path: string, recursive = false): Promise<string> {
  return invoke<string>('allow_theme_path', { path, recursive });
}

export async function readThemeFile(path: string): Promise<string> {
  return invoke<string>('read_theme_file', { path });
}

export async function writeThemeAtomic(path: string, content: string): Promise<void> {
  return invoke('write_theme_atomic', { path, content });
}

export async function pickThemeFileToOpen(): Promise<string | null> {
  if (!isTauriRuntime()) return null;
  const selected = await open({
    title: 'Open .theme.css File',
    multiple: false,
    directory: false,
    filters: [{ name: 'Discord Theme CSS', extensions: ['css'] }],
  });
  if (typeof selected !== 'string') return null;
  return allowThemePath(selected, false);
}

export async function pickThemeFileToSave(defaultName = 'custom.theme.css'): Promise<string | null> {
  if (!isTauriRuntime()) return null;
  const selected = await save({
    title: 'Save .theme.css File',
    defaultPath: defaultName,
    filters: [{ name: 'Discord Theme CSS', extensions: ['css'] }],
  });
  return typeof selected === 'string' ? selected : null;
}

export async function pickThemeFolder(): Promise<string | null> {
  if (!isTauriRuntime()) return null;
  const selected = await open({
    title: 'Select Theme Folder',
    multiple: false,
    directory: true,
  });
  if (typeof selected !== 'string') return null;
  return allowThemePath(selected, false);
}
