import {
  Image as ImageIcon,
  MousePointerClick,
  SlidersHorizontal,
  Sparkles,
  Type,
} from 'lucide-react';
import { useThemeStore, type InspectorTab } from '../../store/themeStore';
import { ElementTab } from './ElementTab';
import { VariablesTab } from './VariablesTab';
import { StudioTab } from './StudioTab';
import { FontsAndImportsTab } from './FontsAndImportsTab';
import { ToolsTab } from './ToolsTab';

const TABS: { id: InspectorTab; label: string; icon: typeof MousePointerClick }[] = [
  { id: 'element', label: 'Element', icon: MousePointerClick },
  { id: 'variables', label: 'Vars', icon: SlidersHorizontal },
  { id: 'studio', label: 'Studio', icon: ImageIcon },
  { id: 'fonts', label: 'Fonts', icon: Type },
  { id: 'tools', label: 'Tools', icon: Sparkles },
];

export function InspectorSidebar() {
  const inspectorTab = useThemeStore((s) => s.inspectorTab);
  const setInspectorTab = useThemeStore((s) => s.setInspectorTab);
  const themeMode = useThemeStore((s) => s.themeMode);
  const roundTripExact = useThemeStore((s) => s.roundTripExact);

  return (
    <aside className="w-[340px] shrink-0 border-l border-zinc-800 bg-zinc-950 flex flex-col min-h-0">
      {/* Tab Bar */}
      <div className="grid grid-cols-5 border-b border-zinc-800 bg-zinc-950 shrink-0">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = inspectorTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setInspectorTab(t.id)}
              className={`flex flex-col items-center gap-0.5 py-2 text-[10px] font-medium border-b-2 transition ${
                active
                  ? 'border-indigo-500 text-white bg-zinc-900/60'
                  : 'border-transparent text-zinc-500 hover:text-zinc-300'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-y-auto p-3 dts-scroll">
        {inspectorTab === 'element' && <ElementTab />}
        {inspectorTab === 'variables' && <VariablesTab />}
        {inspectorTab === 'studio' && <StudioTab />}
        {inspectorTab === 'fonts' && <FontsAndImportsTab />}
        {inspectorTab === 'tools' && <ToolsTab />}
      </div>

      {/* Status Footer */}
      <div className="shrink-0 px-3 py-2 border-t border-zinc-800 bg-zinc-900/40 flex items-center justify-between text-[10px]">
        <span className="text-zinc-500 font-mono">
          {themeMode === 'imported' ? 'SMART IMPORT' : 'STANDALONE'}
        </span>
        <span
          className={`font-mono font-semibold ${
            roundTripExact ? 'text-emerald-400' : 'text-amber-400'
          }`}
        >
          AST: {roundTripExact ? 'LOSSLESS' : 'MODIFIED'}
        </span>
      </div>
    </aside>
  );
}
