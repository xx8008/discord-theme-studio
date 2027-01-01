import { Info, Layers, Image as ImageIcon, Monitor } from 'lucide-react';
import {
  useThemeStore,
  type BackgroundMode,
  type GlassRegionKey,
} from '../../store/themeStore';
import { ImageUploader } from './ImageUploader';
import { GradientBuilder } from './GradientBuilder';

const GLASS_REGIONS: { key: GlassRegionKey; label: string }[] = [
  { key: 'guilds', label: 'Server Rail' },
  { key: 'channels', label: 'Channel Sidebar' },
  { key: 'chat', label: 'Chat Area' },
  { key: 'members', label: 'Member List' },
  { key: 'user-panel', label: 'User Panel' },
  { key: 'chat-input', label: 'Input Bar' },
  { key: 'code-blocks', label: 'Code Blocks' },
  { key: 'popouts', label: 'Popouts & Modals' },
];

export function StudioTab() {
  const parsedTheme = useThemeStore((s) => s.parsedTheme);
  const studio = useThemeStore((s) => s.studio);
  const setBackgroundMode = useThemeStore((s) => s.setBackgroundMode);
  const setWallpaperFilters = useThemeStore((s) => s.setWallpaperFilters);
  const setPanelGlass = useThemeStore((s) => s.setPanelGlass);
  const upsertVariable = useThemeStore((s) => s.upsertVariable);

  const getSlotVal = (slot: string, fallback: string) =>
    parsedTheme.variables.find((v) => v.semanticSlot === slot)?.value ?? fallback;

  const getSlotProp = (slot: string, defaultProp: string) =>
    parsedTheme.variables.find((v) => v.semanticSlot === slot)?.name ?? defaultProp;

  const bgImage = getSlotVal('bg.image', '');
  const bgColor = getSlotVal('bg.color', 'rgba(13, 13, 13, 0.5)');
  const bgPosition = getSlotVal('bg.position', 'center').toLowerCase();
  const bgSize = getSlotVal('bg.size', 'cover').toLowerCase();
  const bgRepeat = getSlotVal('bg.repeat', 'no-repeat').toLowerCase();
  const bgBlur = Number.parseFloat(getSlotVal('bg.blur', '0px')) || 0;
  const bgOpacity = Number.parseFloat(getSlotVal('bg.opacity', '0.65'));
  const safeOpacity = Number.isFinite(bgOpacity) ? bgOpacity : 0.65;

  const modes: { id: BackgroundMode; label: string; icon: typeof Layers }[] = [
    { id: 'solid', label: 'Solid / Grad', icon: Layers },
    { id: 'wallpaper', label: 'Wallpaper', icon: ImageIcon },
    { id: 'transparent', label: 'OS Glass', icon: Monitor },
  ];

  return (
    <div className="space-y-4">
      {/* Mode Switcher */}
      <div className="grid grid-cols-3 gap-1 bg-zinc-900 border border-zinc-800 rounded-lg p-1">
        {modes.map((m) => {
          const Icon = m.icon;
          const active = studio.backgroundMode === m.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => setBackgroundMode(m.id)}
              className={`flex flex-col items-center gap-1 py-1.5 rounded-md text-[10px] font-medium transition ${
                active
                  ? 'bg-indigo-600 text-white shadow'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{m.label}</span>
            </button>
          );
        })}
      </div>

      {/* Mode: Solid / Gradient */}
      {studio.backgroundMode === 'solid' && (
        <div className="rounded-lg border border-zinc-800 bg-zinc-900/60 p-3 space-y-3">
          <div className="text-xs font-semibold text-zinc-200">Gradient Builder</div>
          <GradientBuilder
            onApply={(grad) => {
              upsertVariable(getSlotProp('bg.image', '--backgroundImage'), grad);
              setBackgroundMode('wallpaper');
            }}
          />
        </div>
      )}

      {/* Mode: Wallpaper + Glass Panels */}
      {studio.backgroundMode === 'wallpaper' && (
        <div className="rounded-lg border border-zinc-800 bg-zinc-900/60 p-3 space-y-3">
          <div className="text-xs font-semibold text-zinc-200">Wallpaper Source</div>
          <ImageUploader
            value={bgImage}
            onChange={(urlVal) =>
              upsertVariable(getSlotProp('bg.image', '--backgroundImage'), urlVal)
            }
          />

          <div className="grid grid-cols-3 gap-1.5 pt-1 text-[10px]">
            <label className="space-y-1">
              <span className="text-zinc-500">Size</span>
              <select
                value={bgSize}
                onChange={(e) =>
                  upsertVariable(getSlotProp('bg.size', '--backgroundSize'), e.target.value)
                }
                className="w-full rounded border border-zinc-800 bg-zinc-950 px-1.5 py-1 text-zinc-200"
              >
                <option value="cover">cover</option>
                <option value="contain">contain</option>
                <option value="100% 100%">100% 100%</option>
                <option value="auto">auto</option>
              </select>
            </label>
            <label className="space-y-1">
              <span className="text-zinc-500">Position</span>
              <select
                value={bgPosition}
                onChange={(e) =>
                  upsertVariable(getSlotProp('bg.position', '--backgroundPosition'), e.target.value)
                }
                className="w-full rounded border border-zinc-800 bg-zinc-950 px-1.5 py-1 text-zinc-200"
              >
                <option value="center">center</option>
                <option value="top">top</option>
                <option value="bottom">bottom</option>
                <option value="left">left</option>
                <option value="right">right</option>
              </select>
            </label>
            <label className="space-y-1">
              <span className="text-zinc-500">Repeat</span>
              <select
                value={bgRepeat}
                onChange={(e) =>
                  upsertVariable(getSlotProp('bg.repeat', '--backgroundRepeat'), e.target.value)
                }
                className="w-full rounded border border-zinc-800 bg-zinc-950 px-1.5 py-1 text-zinc-200"
              >
                <option value="no-repeat">no-repeat</option>
                <option value="repeat">repeat</option>
                <option value="repeat-x">repeat-x</option>
                <option value="repeat-y">repeat-y</option>
              </select>
            </label>
          </div>

          <div className="space-y-2 pt-1 text-[10px] text-zinc-400">
            <div className="flex items-center gap-2">
              <span className="w-16">Tint</span>
              <input
                type="text"
                value={bgColor}
                onChange={(e) =>
                  upsertVariable(getSlotProp('bg.color', '--backgroundColor'), e.target.value)
                }
                className="flex-1 rounded border border-zinc-800 bg-zinc-950 px-2 py-1 font-mono text-zinc-200"
              />
            </div>

            <label className="flex items-center gap-2">
              <span className="w-16">Blur</span>
              <input
                type="range"
                min={0}
                max={64}
                value={bgBlur}
                onChange={(e) =>
                  upsertVariable(getSlotProp('bg.blur', '--backgroundBlur'), `${e.target.value}px`)
                }
                className="flex-1 accent-indigo-500"
              />
              <span className="w-9 text-right font-mono">{bgBlur}px</span>
            </label>

            <label className="flex items-center gap-2">
              <span className="w-16">Opacity</span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={safeOpacity}
                onChange={(e) =>
                  upsertVariable(
                    getSlotProp('bg.opacity', '--backgroundOpacity'),
                    Number(e.target.value).toFixed(2)
                  )
                }
                className="flex-1 accent-indigo-500"
              />
              <span className="w-9 text-right font-mono">{Math.round(safeOpacity * 100)}%</span>
            </label>

            <label className="flex items-center gap-2">
              <span className="w-16">Bright</span>
              <input
                type="range"
                min={40}
                max={160}
                value={studio.brightness}
                onChange={(e) => setWallpaperFilters({ brightness: Number(e.target.value) })}
                className="flex-1 accent-indigo-500"
              />
              <span className="w-9 text-right font-mono">{studio.brightness}%</span>
            </label>

            <label className="flex items-center gap-2">
              <span className="w-16">Saturate</span>
              <input
                type="range"
                min={0}
                max={200}
                value={studio.saturation}
                onChange={(e) => setWallpaperFilters({ saturation: Number(e.target.value) })}
                className="flex-1 accent-indigo-500"
              />
              <span className="w-9 text-right font-mono">{studio.saturation}%</span>
            </label>
          </div>
        </div>
      )}

      {/* Mode: OS Window Transparency */}
      {studio.backgroundMode === 'transparent' && (
        <div className="rounded-lg border border-sky-500/30 bg-sky-950/30 p-3 flex gap-2 text-[11px] text-sky-200 leading-relaxed">
          <Info className="w-4 h-4 shrink-0 mt-0.5 text-sky-400" />
          <div>
            Root app layers are set to <code className="font-mono">transparent</code>. Remember to
            enable <strong>Window Transparency</strong> in Vesktop, Equibop, or BetterDiscord
            settings for live OS desktop blur.
          </div>
        </div>
      )}

      {/* Per-Region Glass Controls */}
      <div className="rounded-lg border border-zinc-800 bg-zinc-900/60 p-3 space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-zinc-200">Per-Region Glass</span>
          <span className="text-[10px] text-zinc-500">Opacity / Blur</span>
        </div>

        <div className="space-y-2">
          {GLASS_REGIONS.map(({ key, label }) => {
            const cfg = studio.panelGlass[key];
            return (
              <div key={key} className="space-y-1 text-[10px]">
                <div className="flex justify-between text-zinc-300">
                  <span>{label}</span>
                  <span className="font-mono text-zinc-500">
                    {cfg.opacity}% • {cfg.blur}px
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={cfg.opacity}
                    onChange={(e) => setPanelGlass(key, { opacity: Number(e.target.value) })}
                    className="flex-1 accent-indigo-500"
                    title="Panel opacity"
                  />
                  <input
                    type="range"
                    min={0}
                    max={32}
                    value={cfg.blur}
                    onChange={(e) => setPanelGlass(key, { blur: Number(e.target.value) })}
                    className="w-20 accent-sky-500"
                    title="Backdrop blur radius"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
