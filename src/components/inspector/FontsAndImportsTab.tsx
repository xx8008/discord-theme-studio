import { useState } from 'react';
import { ArrowDown, ArrowUp, Eye, EyeOff, Plus, Trash2 } from 'lucide-react';
import { METADATA_KEYS } from '../../engine';
import { useThemeStore } from '../../store/themeStore';
import { parseCssColor, rgbaToHex } from '../../utils/color';
import { GOOGLE_FONTS } from '../../utils/presets';

interface FontColorField {
  label: string;
  primaryProp: string;
  legacyProp?: string;
  fallback: string;
}

const FONT_COLOR_FIELDS: FontColorField[] = [
  { label: 'Primary Text', primaryProp: '--text-default', legacyProp: '--text-normal', fallback: '#f2f3f5' },
  { label: 'Muted Text', primaryProp: '--text-muted', fallback: '#949ba4' },
  { label: 'Headers / Strong', primaryProp: '--text-strong', legacyProp: '--header-primary', fallback: '#ffffff' },
  { label: 'Link Color', primaryProp: '--text-link', fallback: '#7289da' },
];

export function FontsAndImportsTab() {
  const parsedTheme = useThemeStore((s) => s.parsedTheme);
  const updateMetadata = useThemeStore((s) => s.updateMetadata);
  const upsertVariable = useThemeStore((s) => s.upsertVariable);
  const addThemeImport = useThemeStore((s) => s.addThemeImport);
  const removeThemeImport = useThemeStore((s) => s.removeThemeImport);
  const toggleThemeImport = useThemeStore((s) => s.toggleThemeImport);
  const reorderThemeImport = useThemeStore((s) => s.reorderThemeImport);
  const applyGoogleFont = useThemeStore((s) => s.applyGoogleFont);

  const [newUrl, setNewUrl] = useState('');
  const [newComment, setNewComment] = useState('');

  const getColorValue = (field: FontColorField): string => {
    const match = parsedTheme.variables.find(
      (v) =>
        v.name.toLowerCase() === field.primaryProp.toLowerCase() ||
        (field.legacyProp && v.name.toLowerCase() === field.legacyProp.toLowerCase())
    );
    return match?.value ?? field.fallback;
  };

  const setColorValue = (field: FontColorField, value: string) => {
    upsertVariable(field.primaryProp, value);
    if (field.legacyProp) {
      upsertVariable(field.legacyProp, value);
    }
  };

  return (
    <div className="space-y-4">
      {/* Font Colors */}
      <div className="rounded-lg border border-zinc-800 bg-zinc-900/60 p-3 space-y-2.5">
        <div className="text-xs font-semibold text-zinc-200">Font Colors</div>
        <div className="space-y-2">
          {FONT_COLOR_FIELDS.map((field) => {
            const val = getColorValue(field);
            const parsed = parseCssColor(val);
            const hex = parsed ? rgbaToHex(parsed, false) : field.fallback;
            return (
              <div key={field.primaryProp} className="space-y-1">
                <div className="flex items-center justify-between text-[10px]">
                  <span className="text-zinc-300 font-medium">{field.label}</span>
                  <span className="font-mono text-zinc-500">{field.primaryProp}</span>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={hex}
                    onChange={(e) => setColorValue(field, e.target.value)}
                    className="h-6 w-8 rounded border border-zinc-700 bg-transparent cursor-pointer shrink-0"
                    title={`Pick ${field.label}`}
                  />
                  <input
                    type="text"
                    value={val}
                    onChange={(e) => setColorValue(field, e.target.value)}
                    className="flex-1 min-w-0 rounded border border-zinc-800 bg-zinc-950 px-2 py-1 text-[11px] font-mono text-zinc-200 focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* One-Click Google Fonts Picker */}
      <div className="rounded-lg border border-zinc-800 bg-zinc-900/60 p-3 space-y-2">
        <div className="text-xs font-semibold text-zinc-200">Quick Google Fonts</div>
        <div className="grid grid-cols-2 gap-1.5">
          {GOOGLE_FONTS.map((font) => (
            <button
              key={font.family}
              type="button"
              onClick={() => applyGoogleFont(font)}
              className="rounded border border-zinc-800 bg-zinc-950 hover:border-indigo-500/60 hover:bg-indigo-500/10 px-2 py-1.5 text-left transition"
            >
              <div className="text-[11px] font-medium text-zinc-100">{font.label}</div>
              <div className="text-[9px] text-zinc-500 font-mono">{font.fallback}</div>
            </button>
          ))}
        </div>
      </div>

      {/* @import Manager */}
      <div className="rounded-lg border border-zinc-800 bg-zinc-900/60 p-3 space-y-2.5">
        <div className="text-xs font-semibold text-zinc-200">
          @import Manager ({parsedTheme.imports.length})
        </div>

        <div className="space-y-1.5">
          {parsedTheme.imports.map((imp, idx) => (
            <div
              key={`${imp.id}-${idx}`}
              className={`rounded border px-2 py-1.5 text-[10px] space-y-1 ${
                imp.disabled
                  ? 'border-zinc-800 bg-zinc-950/40 opacity-60'
                  : 'border-zinc-800 bg-zinc-950'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="font-mono text-zinc-200 truncate" title={imp.url}>
                  {imp.url}
                </span>
                <div className="flex items-center gap-0.5 shrink-0">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => reorderThemeImport(idx, idx - 1)}
                    className="p-0.5 text-zinc-500 hover:text-zinc-200 disabled:opacity-30"
                    title="Move up"
                  >
                    <ArrowUp className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === parsedTheme.imports.length - 1}
                    onClick={() => reorderThemeImport(idx, idx + 1)}
                    className="p-0.5 text-zinc-500 hover:text-zinc-200 disabled:opacity-30"
                    title="Move down"
                  >
                    <ArrowDown className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleThemeImport(idx)}
                    className="p-0.5 text-zinc-500 hover:text-amber-300"
                    title={imp.disabled ? 'Enable @import' : 'Disable @import'}
                  >
                    {imp.disabled ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => removeThemeImport(idx)}
                    className="p-0.5 text-zinc-500 hover:text-red-400"
                    title="Delete @import"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>
              {imp.inlineComment && (
                <div className="text-[9px] text-zinc-500 font-mono truncate">
                  /* {imp.inlineComment.trim()} */
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="space-y-1.5 pt-1 border-t border-zinc-800">
          <input
            type="text"
            value={newUrl}
            onChange={(e) => setNewUrl(e.target.value)}
            placeholder="https://... stylesheet URL"
            className="w-full rounded border border-zinc-800 bg-zinc-950 px-2 py-1 text-[10px] font-mono text-zinc-200"
          />
          <div className="flex gap-1.5">
            <input
              type="text"
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Optional comment"
              className="flex-1 rounded border border-zinc-800 bg-zinc-950 px-2 py-1 text-[10px] text-zinc-300"
            />
            <button
              type="button"
              onClick={() => {
                if (!newUrl.trim()) return;
                addThemeImport(newUrl, newComment.trim() ? ` ${newComment.trim()} ` : undefined);
                setNewUrl('');
                setNewComment('');
              }}
              className="px-2.5 py-1 rounded bg-indigo-600 hover:bg-indigo-500 text-[10px] font-medium text-white flex items-center gap-1"
            >
              <Plus className="w-3 h-3" />
              Add
            </button>
          </div>
        </div>
      </div>

      {/* Metadata Header Editor */}
      <div className="rounded-lg border border-zinc-800 bg-zinc-900/60 p-3 space-y-2">
        <div className="text-xs font-semibold text-zinc-200">Theme Metadata Header</div>
        <div className="space-y-1.5">
          {METADATA_KEYS.map((key) => (
            <label key={key} className="block space-y-0.5">
              <span className="text-[10px] font-mono text-zinc-500">@{key}</span>
              <input
                type="text"
                value={parsedTheme.metadata[key] ?? ''}
                onChange={(e) => updateMetadata(key, e.target.value || undefined)}
                placeholder={`Set @${key}`}
                className="w-full rounded border border-zinc-800 bg-zinc-950 px-2 py-1 text-[11px] text-zinc-200 focus:border-indigo-500 focus:outline-none"
              />
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}
