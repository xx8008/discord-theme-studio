import { describe, expect, it } from 'vitest';
import { hashThemeContent } from '../../engine';
import { useThemeStore } from '../themeStore';

describe('Undo/Redo history, two-way live CSS, and watcher hashing', () => {
  it('supports undo, redo, dirty flag tracking, and markSaved', () => {
    const s = useThemeStore.getState();
    s.newStandaloneTheme();

    const initialCss = useThemeStore.getState().rawCss;
    expect(useThemeStore.getState().dirty).toBe(false);
    expect(useThemeStore.getState().historyPast).toHaveLength(0);

    // Edit primary font color
    useThemeStore.getState().upsertVariable('--text-default', '#aabbcc');
    useThemeStore.getState().upsertVariable('--text-normal', '#aabbcc');
    expect(useThemeStore.getState().dirty).toBe(true);
    expect(useThemeStore.getState().historyPast).toHaveLength(2);
    expect(useThemeStore.getState().rawCss).toContain('--text-default: #aabbcc;');

    // Undo twice returns to initial CSS cleanly
    useThemeStore.getState().undo();
    useThemeStore.getState().undo();
    expect(useThemeStore.getState().rawCss).toBe(initialCss);
    expect(useThemeStore.getState().dirty).toBe(false);
    expect(useThemeStore.getState().historyFuture).toHaveLength(2);

    // Redo restores edit and markSaved clears dirty flag
    useThemeStore.getState().redo();
    useThemeStore.getState().redo();
    expect(useThemeStore.getState().rawCss).toContain('--text-default: #aabbcc;');
    useThemeStore.getState().markSaved(useThemeStore.getState().contentHash, 'C:\\themes\\test.theme.css');
    expect(useThemeStore.getState().dirty).toBe(false);
    expect(useThemeStore.getState().filePath).toBe('C:\\themes\\test.theme.css');
  });

  it('handles incomplete live-typed CSS via applyRawCss with non-blocking warnings', () => {
    const brokenCss = `:root {\n  --brand-500: #ff0088;\n  /* unclosed comment`;
    useThemeStore.getState().applyRawCss(brokenCss);

    const state = useThemeStore.getState();
    expect(state.rawCss).toBe(brokenCss);
    expect(state.parsedTheme.warnings.length).toBeGreaterThan(0);
    expect(state.parsedTheme.variables.some((v) => v.name === '--brand-500')).toBe(true);
  });

  it('produces identical hashes for identical content and differs on 1-char edits', () => {
    const a = hashThemeContent(':root { --a: #111; }');
    const b = hashThemeContent(':root { --a: #111; }');
    const c = hashThemeContent(':root { --a: #112; }');
    expect(a).toBe(b);
    expect(a).not.toBe(c);
  });
});
