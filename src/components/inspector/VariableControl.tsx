import { Trash2 } from 'lucide-react';
import type { ThemeVariable } from '../../engine';
import { formatCssColor, parseCssColor, rgbaToHex } from '../../utils/color';
import { GOOGLE_FONTS } from '../../utils/presets';
import { ImageUploader } from './ImageUploader';
import { GradientBuilder } from './GradientBuilder';

interface VariableControlProps {
  variable: ThemeVariable;
  onChange: (newValue: string) => void;
  onDelete: () => void;
}

const KEYWORD_OPTIONS: Record<string, string[]> = {
  'background-size': ['cover', 'contain', '100% 100%', 'auto'],
  'background-position': ['center', 'top', 'bottom', 'left', 'right', 'top center', 'bottom center'],
  'background-repeat': ['no-repeat', 'repeat', 'repeat-x', 'repeat-y', 'space', 'round'],
};

const LENGTH_UNITS = ['px', 'rem', 'em', '%', 'vw', 'vh'];

export function VariableControl({ variable, onChange, onDelete }: VariableControlProps) {
  const { inferred } = variable;

  const renderControl = () => {
    switch (inferred.type) {
      case 'color': {
        const parsed = parseCssColor(variable.value);
        const hex = parsed ? rgbaToHex(parsed, false) : '#5865f2';
        const alpha = parsed ? parsed.a : 1;
        const format = inferred.colorFormat ?? 'hex';

        return (
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={hex}
                onChange={(e) => {
                  const nextBase = parseCssColor(e.target.value);
                  if (!nextBase) return;
                  onChange(formatCssColor({ ...nextBase, a: alpha }, format));
                }}
                className="h-7 w-9 rounded border border-zinc-700 bg-transparent cursor-pointer shrink-0"
              />
              <input
                type="text"
                value={variable.value}
                onChange={(e) => onChange(e.target.value)}
                className="flex-1 min-w-0 rounded border border-zinc-800 bg-zinc-950 px-2 py-1 text-[11px] font-mono text-zinc-200 focus:border-indigo-500 focus:outline-none"
              />
            </div>

            {parsed && (format === 'rgba' || format === 'hsla' || alpha < 1) && (
              <div className="flex items-center gap-2 text-[10px] text-zinc-400">
                <span>Alpha</span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.01}
                  value={alpha}
                  onChange={(e) => {
                    const nextA = Number.parseFloat(e.target.value);
                    onChange(formatCssColor({ ...parsed, a: nextA }, format === 'hex' ? 'rgba' : format));
                  }}
                  className="flex-1 accent-indigo-500"
                />
                <span className="font-mono w-8 text-right">{Math.round(alpha * 100)}%</span>
              </div>
            )}
          </div>
        );
      }

      case 'image':
        return <ImageUploader value={variable.value} onChange={onChange} compact />;

      case 'gradient':
        return (
          <div className="space-y-2">
            <input
              type="text"
              value={variable.value}
              onChange={(e) => onChange(e.target.value)}
              className="w-full rounded border border-zinc-800 bg-zinc-950 px-2 py-1 text-[11px] font-mono text-zinc-200 focus:border-indigo-500 focus:outline-none"
            />
            <GradientBuilder onApply={onChange} />
          </div>
        );

      case 'length': {
        const num = inferred.number ?? 0;
        const unit = inferred.unit ?? 'px';
        const max = unit === 'px' ? (variable.name.toLowerCase().includes('blur') ? 120 : 64) : 100;

        return (
          <div className="flex items-center gap-2">
            <input
              type="range"
              min={0}
              max={max}
              step={unit === 'rem' || unit === 'em' ? 0.1 : 1}
              value={Math.min(max, Math.max(0, num))}
              onChange={(e) => onChange(`${e.target.value}${unit}`)}
              className="flex-1 accent-indigo-500"
            />
            <input
              type="number"
              value={num}
              step={unit === 'rem' || unit === 'em' ? 0.1 : 1}
              onChange={(e) => onChange(`${e.target.value || 0}${unit}`)}
              className="w-14 rounded border border-zinc-800 bg-zinc-950 px-1.5 py-1 text-[11px] font-mono text-zinc-200 text-right focus:border-indigo-500 focus:outline-none"
            />
            <select
              value={unit}
              onChange={(e) => onChange(`${num}${e.target.value}`)}
              className="rounded border border-zinc-800 bg-zinc-950 px-1 py-1 text-[10px] font-mono text-zinc-300"
            >
              {LENGTH_UNITS.map((u) => (
                <option key={u} value={u}>
                  {u}
                </option>
              ))}
            </select>
          </div>
        );
      }

      case 'opacity': {
        const num = inferred.number ?? 1;
        const formatNum = (val: number) => {
          const rounded = Number(val.toFixed(2));
          const s = rounded.toString();
          return inferred.leadingDot && rounded > 0 && rounded < 1 ? s.replace(/^0/, '') : s;
        };

        return (
          <div className="flex items-center gap-2">
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={Math.min(1, Math.max(0, num))}
              onChange={(e) => onChange(formatNum(Number.parseFloat(e.target.value)))}
              className="flex-1 accent-indigo-500"
            />
            <span className="text-[11px] font-mono text-zinc-300 w-10 text-right">
              {Math.round(num * 100)}%
            </span>
          </div>
        );
      }

      case 'keyword': {
        const options = KEYWORD_OPTIONS[inferred.keywordCategory ?? ''] ?? [];
        const currentLower = (inferred.keyword ?? variable.value).toLowerCase();
        const inList = options.includes(currentLower);

        return (
          <div className="flex items-center gap-1.5">
            <select
              value={inList ? currentLower : '__custom__'}
              onChange={(e) => {
                if (e.target.value !== '__custom__') {
                  onChange(e.target.value);
                }
              }}
              className="rounded border border-zinc-800 bg-zinc-950 px-2 py-1 text-[11px] text-zinc-200 focus:border-indigo-500 focus:outline-none"
            >
              {options.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
              {!inList && <option value="__custom__">custom</option>}
            </select>
            <input
              type="text"
              value={variable.value}
              onChange={(e) => onChange(e.target.value)}
              className="flex-1 min-w-0 rounded border border-zinc-800 bg-zinc-950 px-2 py-1 text-[11px] font-mono text-zinc-300 focus:border-indigo-500 focus:outline-none"
            />
          </div>
        );
      }

      case 'font':
        return (
          <div className="space-y-1.5">
            <select
              value={
                GOOGLE_FONTS.find(
                  (f) => f.family.toLowerCase() === inferred.primaryFont?.toLowerCase()
                )?.family ?? ''
              }
              onChange={(e) => {
                const match = GOOGLE_FONTS.find((f) => f.family === e.target.value);
                if (match) onChange(`'${match.family}', ${match.fallback}`);
              }}
              className="w-full rounded border border-zinc-800 bg-zinc-950 px-2 py-1 text-[11px] text-zinc-200 focus:border-indigo-500 focus:outline-none"
            >
              <option value="">Select Google Font...</option>
              {GOOGLE_FONTS.map((f) => (
                <option key={f.family} value={f.family}>
                  {f.label} ({f.fallback})
                </option>
              ))}
            </select>
            <input
              type="text"
              value={variable.value}
              onChange={(e) => onChange(e.target.value)}
              className="w-full rounded border border-zinc-800 bg-zinc-950 px-2 py-1 text-[11px] font-mono text-zinc-300 focus:border-indigo-500 focus:outline-none"
            />
          </div>
        );

      default:
        return (
          <input
            type="text"
            value={variable.value}
            onChange={(e) => onChange(e.target.value)}
            className="w-full rounded border border-zinc-800 bg-zinc-950 px-2 py-1 text-[11px] font-mono text-zinc-200 focus:border-indigo-500 focus:outline-none"
          />
        );
    }
  };

  return (
    <div className="rounded-lg border border-zinc-800 bg-zinc-900/70 p-2.5 space-y-2">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="font-mono text-[11px] font-medium text-indigo-300 truncate">
              {variable.name}
            </span>
            <span className="px-1 py-0.2 rounded bg-zinc-800 text-[9px] font-mono text-amber-300 shrink-0">
              {inferred.type}
            </span>
          </div>
          {variable.inlineComment && (
            <div className="text-[10px] text-zinc-500 truncate mt-0.5" title={variable.inlineComment}>
              /* {variable.inlineComment} */
            </div>
          )}
        </div>
        <button
          type="button"
          onClick={onDelete}
          title="Reset / Delete override from CSS"
          className="p-1 rounded text-zinc-500 hover:text-red-400 hover:bg-red-500/10 transition shrink-0"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>

      {renderControl()}
    </div>
  );
}
