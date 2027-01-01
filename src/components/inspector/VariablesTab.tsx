import { useMemo, useState } from 'react';
import { Plus, Search } from 'lucide-react';
import { useThemeStore } from '../../store/themeStore';
import { VariableControl } from './VariableControl';

export function VariablesTab() {
  const parsedTheme = useThemeStore((s) => s.parsedTheme);
  const updateVariable = useThemeStore((s) => s.updateVariable);
  const upsertVariable = useThemeStore((s) => s.upsertVariable);
  const deleteVariable = useThemeStore((s) => s.deleteVariable);

  const [query, setQuery] = useState('');
  const [newName, setNewName] = useState('--myCustomVar');
  const [newValue, setNewValue] = useState('#5865f2');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return parsedTheme.variables;
    return parsedTheme.variables.filter(
      (v) =>
        v.name.toLowerCase().includes(q) ||
        v.value.toLowerCase().includes(q) ||
        v.inferred.type.includes(q) ||
        (v.inlineComment?.toLowerCase().includes(q) ?? false)
    );
  }, [parsedTheme.variables, query]);

  return (
    <div className="space-y-3">
      {/* Search */}
      <div className="relative">
        <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-zinc-500" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search variables, types, comments..."
          className="w-full rounded-md border border-zinc-800 bg-zinc-900 pl-8 pr-2.5 py-1.5 text-xs text-zinc-200 focus:border-indigo-500 focus:outline-none"
        />
      </div>

      {/* Add Variable Form */}
      <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-2.5 space-y-2">
        <div className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
          Add :root Variable
        </div>
        <div className="flex gap-1.5">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="--varName"
            className="w-1/2 rounded border border-zinc-800 bg-zinc-950 px-2 py-1 text-[11px] font-mono text-indigo-300"
          />
          <input
            type="text"
            value={newValue}
            onChange={(e) => setNewValue(e.target.value)}
            placeholder="value"
            className="w-1/2 rounded border border-zinc-800 bg-zinc-950 px-2 py-1 text-[11px] font-mono text-zinc-200"
          />
        </div>
        <button
          type="button"
          onClick={() => {
            const cleanName = newName.trim().startsWith('--')
              ? newName.trim()
              : `--${newName.trim()}`;
            if (cleanName === '--' || !newValue.trim()) return;
            upsertVariable(cleanName, newValue.trim());
            setNewName('--');
            setNewValue('');
          }}
          className="w-full flex items-center justify-center gap-1 py-1 rounded bg-indigo-600 hover:bg-indigo-500 text-[11px] font-medium text-white transition"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Variable
        </button>
      </div>

      {/* Variable List */}
      <div className="space-y-2">
        <div className="text-[10px] text-zinc-500">
          Showing {filtered.length} of {parsedTheme.variables.length} discovered variables
        </div>
        {filtered.map((v) => (
          <VariableControl
            key={`${v.selector}-${v.name}-${v.occurrenceIndex}`}
            variable={v}
            onChange={(val) => updateVariable(v.name, val, v.selector, v.occurrenceIndex)}
            onDelete={() => deleteVariable(v.name, v.selector, v.occurrenceIndex)}
          />
        ))}
      </div>
    </div>
  );
}
