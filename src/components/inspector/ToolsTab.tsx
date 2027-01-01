import { useState } from 'react';
import { Palette, Sparkles } from 'lucide-react';
import { useThemeStore } from '../../store/themeStore';
import { getContrastRatio, getWcagGrade, shiftLightness } from '../../utils/color';
import { STARTER_PRESETS } from '../../utils/presets';

const DARK_PRESETS = STARTER_PRESETS.filter((p) => p.category === 'dark');
const LIGHT_PRESETS = STARTER_PRESETS.filter((p) => p.category === 'light');

export function ToolsTab() {
  const parsedTheme = useThemeStore((s) => s.parsedTheme);
  const upsertVariable = useThemeStore((s) => s.upsertVariable);
  const loadCss = useThemeStore((s) => s.loadCss);

  const [seedAccent, setSeedAccent] = useState('#5865f2');
  const [selectedPresetId, setSelectedPresetId] = useState<string>(STARTER_PRESETS[0].id);

  const activePreset = STARTER_PRESETS.find((p) => p.id === selectedPresetId) ?? STARTER_PRESETS[0];

  const findColor = (names: string[], fallback: string) => {
    for (const n of names) {
      const hit = parsedTheme.variables.find((v) => v.name.toLowerCase() === n.toLowerCase());
      if (hit) return hit.value;
    }
    return fallback;
  };

  const textDefault = findColor(['--text-default', '--text-normal'], '#f2f3f5');
  const textMuted = findColor(['--text-muted'], '#949ba4');
  const bgChat = findColor(['--bg-base-primary', '--background-primary'], '#202024');
  const bgSidebar = findColor(['--background-base-lower', '--background-secondary'], '#1a1a1e');

  const checks = [
    { label: 'Primary text on Chat', fg: textDefault, bg: bgChat },
    { label: 'Muted text on Chat', fg: textMuted, bg: bgChat },
    { label: 'Primary text on Sidebar', fg: textDefault, bg: bgSidebar },
  ];

  const applyAccentPalette = () => {
    const hover = shiftLightness(seedAccent, -8);
    const active = shiftLightness(seedAccent, -16);
    const hasNeutron1 = parsedTheme.variables.some((v) => v.name === '--themeColor1');
    if (hasNeutron1) {
      upsertVariable('--themeColor1', seedAccent);
      upsertVariable('--themeColor2', hover);
    } else {
      upsertVariable('--brand-500', seedAccent);
      upsertVariable('--brand-experiment', seedAccent);
      upsertVariable('--brand-560', hover);
      upsertVariable('--brand-600', active);
    }
  };

  const handleSelectPreset = (id: string) => {
    setSelectedPresetId(id);
    const preset = STARTER_PRESETS.find((p) => p.id === id);
    if (preset) {
      loadCss(preset.css, null, 'standalone');
    }
  };

  return (
    <div className="space-y-4">
      {/* Starter Presets Grouped Dropdown */}
      <div className="rounded-lg border border-zinc-800 bg-zinc-900/60 p-3 space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-200">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            <span>Theme Presets</span>
          </div>
          <span className="text-[10px] font-mono text-zinc-500">
            {DARK_PRESETS.length} dark • {LIGHT_PRESETS.length} light
          </span>
        </div>

        <select
          value={selectedPresetId}
          onChange={(e) => handleSelectPreset(e.target.value)}
          className="w-full rounded-md border border-zinc-700 bg-zinc-950 px-2.5 py-2 text-xs text-zinc-100 focus:border-indigo-500 focus:outline-none cursor-pointer"
        >
          <optgroup label={`Dark Themes (${DARK_PRESETS.length})`}>
            {DARK_PRESETS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </optgroup>
          <optgroup label={`Light Themes (${LIGHT_PRESETS.length})`}>
            {LIGHT_PRESETS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </optgroup>
        </select>

        <div className="flex items-center justify-between gap-2 rounded-md border border-zinc-800 bg-zinc-950 px-2.5 py-2">
          <div className="min-w-0">
            <div className="text-xs font-semibold text-zinc-100 truncate">
              {activePreset.name}{' '}
              <span className="ml-1 text-[9px] font-mono uppercase text-zinc-500">
                {activePreset.category}
              </span>
            </div>
            <div className="text-[10px] text-zinc-500 truncate">{activePreset.description}</div>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <span
              className="w-4 h-4 rounded-full border border-white/15"
              style={{ backgroundColor: activePreset.surfaceSwatch }}
              title="Surface"
            />
            <span
              className="w-4 h-4 rounded-full border border-white/15"
              style={{ backgroundColor: activePreset.accentSwatch }}
              title="Accent"
            />
          </div>
        </div>
      </div>

      {/* Accent Generator */}
      <div className="rounded-lg border border-zinc-800 bg-zinc-900/60 p-3 space-y-2.5">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-200">
          <Palette className="w-3.5 h-3.5 text-indigo-400" />
          <span>Accent Palette Generator</span>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="color"
            value={seedAccent}
            onChange={(e) => setSeedAccent(e.target.value)}
            className="h-8 w-10 rounded border border-zinc-700 bg-transparent cursor-pointer"
          />
          <input
            type="text"
            value={seedAccent}
            onChange={(e) => setSeedAccent(e.target.value)}
            className="flex-1 rounded border border-zinc-800 bg-zinc-950 px-2 py-1 text-xs font-mono text-zinc-200"
          />
          <button
            type="button"
            onClick={applyAccentPalette}
            className="px-2.5 py-1.5 rounded bg-indigo-600 hover:bg-indigo-500 text-[11px] font-medium text-white"
          >
            Apply
          </button>
        </div>
        <div className="grid grid-cols-3 gap-1.5 text-[10px] font-mono text-center">
          {[
            { label: 'Base', hex: seedAccent },
            { label: 'Hover', hex: shiftLightness(seedAccent, -8) },
            { label: 'Active', hex: shiftLightness(seedAccent, -16) },
          ].map((sw) => (
            <div key={sw.label} className="rounded border border-zinc-800 overflow-hidden">
              <div className="h-5" style={{ backgroundColor: sw.hex }} />
              <div className="py-0.5 bg-zinc-950 text-zinc-400">{sw.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* WCAG Contrast Checker */}
      <div className="rounded-lg border border-zinc-800 bg-zinc-900/60 p-3 space-y-2">
        <div className="text-xs font-semibold text-zinc-200">WCAG Contrast Check</div>
        <div className="space-y-1.5">
          {checks.map((c) => {
            const ratio = getContrastRatio(c.fg, c.bg);
            const grade = ratio ? getWcagGrade(ratio) : null;
            const badgeClass =
              grade === 'AAA' || grade === 'AA'
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                : grade === 'AA Large'
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                  : 'bg-red-500/20 text-red-300 border-red-500/30';
            return (
              <div
                key={c.label}
                className="flex items-center justify-between gap-2 rounded border border-zinc-800 bg-zinc-950 px-2.5 py-1.5 text-[11px]"
              >
                <span className="text-zinc-300 truncate">{c.label}</span>
                {ratio !== null && grade ? (
                  <span className={`px-1.5 py-0.5 rounded border text-[10px] font-mono shrink-0 ${badgeClass}`}>
                    {ratio}:1 ({grade})
                  </span>
                ) : (
                  <span className="text-[10px] text-zinc-500 font-mono">n/a</span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
