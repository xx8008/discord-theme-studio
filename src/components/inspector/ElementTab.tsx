import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useThemeStore } from '../../store/themeStore';
import { REGION_INFO } from '../discord/regionMeta';
import { VariableControl } from './VariableControl';

export function ElementTab() {
  const selectedRegion = useThemeStore((s) => s.selectedRegion);
  const parsedTheme = useThemeStore((s) => s.parsedTheme);
  const updateVariable = useThemeStore((s) => s.updateVariable);
  const upsertVariable = useThemeStore((s) => s.upsertVariable);
  const deleteVariable = useThemeStore((s) => s.deleteVariable);
  const upsertOverride = useThemeStore((s) => s.upsertOverride);
  const deleteOverride = useThemeStore((s) => s.deleteOverride);
  const setSelectedRegion = useThemeStore((s) => s.setSelectedRegion);

  const [overrideProp, setOverrideProp] = useState('backdrop-filter');
  const [overrideVal, setOverrideVal] = useState('blur(10px)');

  const info = selectedRegion ? REGION_INFO[selectedRegion] : null;
  if (!info) {
    return (
      <p className="text-xs text-zinc-400">
        Click any region on the Discord clone to edit its mapped variables and overrides.
      </p>
    );
  }

  const matchedVars = parsedTheme.variables.filter(
    (v) =>
      v.region === info.id ||
      info.boundVariables.some((b) => b.toLowerCase() === v.name.toLowerCase())
  );

  const missingBoundVars = info.boundVariables.filter(
    (b) => !parsedTheme.variables.some((v) => v.name.toLowerCase() === b.toLowerCase())
  );

  const matchedOverrides = parsedTheme.overrides.filter((o) =>
    info.selectors.some((sel) => o.selector.includes(sel) || sel.includes(o.selector))
  );

  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-zinc-800 bg-zinc-900/70 p-3 space-y-1">
        <div className="text-sm font-semibold text-white">{info.label}</div>
        <p className="text-[11px] text-zinc-400 leading-relaxed">{info.description}</p>
      </div>

      {/* Active Variable Controls */}
      <div className="space-y-2">
        <div className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
          Mapped Variables ({matchedVars.length})
        </div>

        {matchedVars.length === 0 ? (
          <div className="rounded border border-dashed border-zinc-800 p-2.5 text-[11px] text-zinc-500">
            None set yet. Add a bound variable below to customize this region.
          </div>
        ) : (
          matchedVars.map((v) => (
            <VariableControl
              key={`${v.selector}-${v.name}-${v.occurrenceIndex}`}
              variable={v}
              onChange={(val) => updateVariable(v.name, val, v.selector, v.occurrenceIndex)}
              onDelete={() => deleteVariable(v.name, v.selector, v.occurrenceIndex)}
            />
          ))
        )}
      </div>

      {/* Quick-Add Missing Bound Variables */}
      {missingBoundVars.length > 0 && (
        <div className="space-y-1.5">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
            Add Bound Variable
          </div>
          <div className="flex flex-wrap gap-1">
            {missingBoundVars.map((name) => (
              <button
                key={name}
                type="button"
                onClick={() =>
                  upsertVariable(
                    name,
                    name.toLowerCase().includes('blur')
                      ? '0px'
                      : name.toLowerCase().includes('opacity')
                        ? '0.8'
                        : name.toLowerCase().includes('size')
                          ? 'cover'
                          : '#5865f2'
                  )
                }
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-[10px] font-mono text-indigo-300 transition"
              >
                <Plus className="w-2.5 h-2.5" />
                {name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Targeted CSS Overrides */}
      <div className="space-y-2 pt-2 border-t border-zinc-800">
        <div className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
          Layered Overrides ({matchedOverrides.length})
        </div>

        {matchedOverrides.map((o, idx) => (
          <div
            key={`${o.selector}-${o.prop}-${idx}`}
            className="flex items-center justify-between gap-2 rounded border border-zinc-800 bg-zinc-900/60 px-2.5 py-1.5 text-[10px] font-mono"
          >
            <div className="min-w-0">
              <div className="text-zinc-500 truncate">{o.selector}</div>
              <div className="text-indigo-300 truncate">
                {o.prop}: <span className="text-zinc-200">{o.value}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => deleteOverride(o.selector, o.prop)}
              className="p-1 text-zinc-500 hover:text-red-400"
              title="Remove override rule"
            >
              <Trash2 className="w-3 h-3" />
            </button>
          </div>
        ))}

        <div className="space-y-1.5 rounded-md border border-zinc-800 bg-zinc-900/40 p-2">
          <div className="text-[10px] text-zinc-500 font-mono truncate">
            Selector: {info.selectors[0]}
          </div>
          <div className="flex gap-1.5">
            <input
              type="text"
              value={overrideProp}
              onChange={(e) => setOverrideProp(e.target.value)}
              placeholder="property"
              className="w-1/2 rounded border border-zinc-800 bg-zinc-950 px-2 py-1 text-[10px] font-mono text-zinc-200"
            />
            <input
              type="text"
              value={overrideVal}
              onChange={(e) => setOverrideVal(e.target.value)}
              placeholder="value"
              className="w-1/2 rounded border border-zinc-800 bg-zinc-950 px-2 py-1 text-[10px] font-mono text-zinc-200"
            />
          </div>
          <button
            type="button"
            onClick={() => {
              if (!overrideProp.trim() || !overrideVal.trim()) return;
              upsertOverride(info.selectors[0], overrideProp.trim(), overrideVal.trim());
            }}
            className="w-full py-1 rounded bg-zinc-800 hover:bg-zinc-700 text-[10px] font-medium text-zinc-200 transition"
          >
            + Add Override Rule
          </button>
        </div>
      </div>

      {/* Quick Region Jump */}
      <div className="pt-2 border-t border-zinc-800 space-y-1.5">
        <div className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
          Jump to Region
        </div>
        <div className="flex flex-wrap gap-1">
          {(Object.keys(REGION_INFO) as Array<keyof typeof REGION_INFO>).map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => setSelectedRegion(id)}
              className={`px-2 py-0.5 rounded text-[10px] transition ${
                selectedRegion === id
                  ? 'bg-indigo-600 text-white'
                  : 'bg-zinc-900 text-zinc-400 hover:text-zinc-200 border border-zinc-800'
              }`}
            >
              {REGION_INFO[id].shortTag}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
