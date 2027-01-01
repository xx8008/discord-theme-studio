import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';

interface GradientStop {
  id: string;
  color: string;
  position: number;
}

interface GradientBuilderProps {
  onApply: (cssGradient: string) => void;
}

export function GradientBuilder({ onApply }: GradientBuilderProps) {
  const [kind, setKind] = useState<'linear' | 'radial'>('linear');
  const [angle, setAngle] = useState(135);
  const [stops, setStops] = useState<GradientStop[]>([
    { id: 's1', color: '#1e1b4b', position: 0 },
    { id: 's2', color: '#4f46e5', position: 50 },
    { id: 's3', color: '#0ea5e9', position: 100 },
  ]);

  const buildCss = (
    nextKind = kind,
    nextAngle = angle,
    nextStops = stops
  ): string => {
    const sorted = [...nextStops].sort((a, b) => a.position - b.position);
    const stopStr = sorted.map((s) => `${s.color} ${s.position}%`).join(', ');
    return nextKind === 'linear'
      ? `linear-gradient(${nextAngle}deg, ${stopStr})`
      : `radial-gradient(circle at center, ${stopStr})`;
  };

  const previewCss = buildCss();

  const updateStop = (id: string, patch: Partial<GradientStop>) => {
    const next = stops.map((s) => (s.id === id ? { ...s, ...patch } : s));
    setStops(next);
    onApply(buildCss(kind, angle, next));
  };

  const addStop = () => {
    const next: GradientStop[] = [
      ...stops,
      { id: `s-${Date.now()}`, color: '#a855f7', position: 75 },
    ];
    setStops(next);
    onApply(buildCss(kind, angle, next));
  };

  const removeStop = (id: string) => {
    if (stops.length <= 2) return;
    const next = stops.filter((s) => s.id !== id);
    setStops(next);
    onApply(buildCss(kind, angle, next));
  };

  return (
    <div className="space-y-2.5">
      <div
        className="h-10 rounded-md border border-zinc-800 shadow-inner"
        style={{ backgroundImage: previewCss }}
      />

      <div className="flex items-center gap-2 text-[11px]">
        <div className="flex rounded bg-zinc-900 border border-zinc-800 p-0.5">
          {(['linear', 'radial'] as const).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => {
                setKind(k);
                onApply(buildCss(k, angle, stops));
              }}
              className={`px-2 py-0.5 rounded capitalize transition ${
                kind === k ? 'bg-indigo-600 text-white' : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {k}
            </button>
          ))}
        </div>

        {kind === 'linear' && (
          <div className="flex items-center gap-1.5 flex-1">
            <span className="text-[10px] text-zinc-400 w-9 font-mono">{angle}°</span>
            <input
              type="range"
              min={0}
              max={360}
              value={angle}
              onChange={(e) => {
                const v = Number(e.target.value);
                setAngle(v);
                onApply(buildCss(kind, v, stops));
              }}
              className="flex-1 accent-indigo-500"
            />
          </div>
        )}
      </div>

      <div className="space-y-1.5">
        {stops.map((s) => (
          <div key={s.id} className="flex items-center gap-2">
            <input
              type="color"
              value={s.color}
              onChange={(e) => updateStop(s.id, { color: e.target.value })}
              className="h-6 w-8 rounded border border-zinc-700 bg-transparent cursor-pointer shrink-0"
            />
            <input
              type="range"
              min={0}
              max={100}
              value={s.position}
              onChange={(e) => updateStop(s.id, { position: Number(e.target.value) })}
              className="flex-1 accent-indigo-500"
            />
            <span className="text-[10px] font-mono text-zinc-400 w-8 text-right">
              {s.position}%
            </span>
            <button
              type="button"
              onClick={() => removeStop(s.id)}
              disabled={stops.length <= 2}
              className="p-1 text-zinc-500 hover:text-red-400 disabled:opacity-30"
              title="Remove color stop"
            >
              <Trash2 className="w-3 h-3" />
            </button>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={addStop}
          className="flex items-center gap-1 px-2 py-1 rounded bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-[10px] text-zinc-300"
        >
          <Plus className="w-3 h-3" />
          Add Stop
        </button>
        <button
          type="button"
          onClick={() => onApply(previewCss)}
          className="ml-auto px-2.5 py-1 rounded bg-indigo-600 hover:bg-indigo-500 text-[10px] font-medium text-white"
        >
          Apply Gradient
        </button>
      </div>
    </div>
  );
}
