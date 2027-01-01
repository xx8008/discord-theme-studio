import { useState } from 'react';
import { Upload, Check, Sparkles } from 'lucide-react';
import { convertImageFileToDataUri, formatBytes } from '../../utils/imageProcessor';

interface ImageUploaderProps {
  value: string;
  onChange: (cssUrlValue: string) => void;
  compact?: boolean;
}

export function ImageUploader({ value, onChange, compact = false }: ImageUploaderProps) {
  const [compressWebP, setCompressWebP] = useState(true);
  const [quality, setQuality] = useState(0.78);
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);
  const [info, setInfo] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const rawUrlMatch = value.match(/^url\(\s*(?:"([^"]*)"|'([^']*)'|([^)\s'"]*))\s*\)$/i);
  const extractedUrl = rawUrlMatch ? (rawUrlMatch[1] ?? rawUrlMatch[2] ?? rawUrlMatch[3] ?? '') : '';
  const isDataUri = extractedUrl.startsWith('data:image/');

  const processFile = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      setError('Please drop a valid image file (PNG, JPG, WebP, GIF).');
      return;
    }
    setError(null);
    setBusy(true);
    try {
      const result = await convertImageFileToDataUri(file, {
        compressToWebP: compressWebP,
        quality,
        maxDimension: 1920,
      });
      onChange(`url('${result.dataUri}')`);
      setInfo(
        `${result.mimeType === 'image/webp' ? 'WebP' : 'Original'}: ${formatBytes(result.byteSize)} (from ${formatBytes(result.originalBytes)})`
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-1.5">
        <input
          type="text"
          value={isDataUri ? 'data:image/... (embedded Base64)' : extractedUrl}
          readOnly={isDataUri}
          onChange={(e) => {
            const url = e.target.value.trim();
            setInfo(null);
            onChange(url ? `url('${url}')` : 'none');
          }}
          placeholder="https://example.com/wallpaper.jpg"
          className="flex-1 min-w-0 rounded border border-zinc-800 bg-zinc-950 px-2 py-1 text-[11px] font-mono text-zinc-200 focus:border-indigo-500 focus:outline-none"
        />
        {isDataUri && (
          <button
            type="button"
            onClick={() => {
              setInfo(null);
              onChange('none');
            }}
            className="px-2 py-1 rounded bg-zinc-800 hover:bg-zinc-700 text-[10px] text-zinc-300 shrink-0"
          >
            Clear
          </button>
        )}
      </div>

      {/* Dropzone */}
      <label
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          const file = e.dataTransfer.files?.[0];
          if (file) void processFile(file);
        }}
        className={`flex flex-col items-center justify-center rounded-md border border-dashed cursor-pointer transition text-center ${
          compact ? 'px-2 py-2' : 'px-3 py-3'
        } ${
          dragging
            ? 'border-indigo-400 bg-indigo-500/15'
            : 'border-zinc-700 bg-zinc-900/50 hover:border-zinc-500'
        }`}
      >
        <input
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void processFile(file);
          }}
        />
        <div className="flex items-center gap-1.5 text-[11px] text-zinc-300">
          <Upload className="w-3.5 h-3.5 text-indigo-400" />
          <span>{busy ? 'Converting...' : 'Drop local image or click to browse'}</span>
        </div>
        {!compact && (
          <span className="text-[10px] text-zinc-500 mt-0.5">
            Embeds Base64 Data URI to bypass Discord file:// CSP block
          </span>
        )}
      </label>

      {/* WebP Compression Controls */}
      <div className="flex items-center justify-between gap-2 text-[10px] text-zinc-400">
        <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={compressWebP}
            onChange={(e) => setCompressWebP(e.target.checked)}
            className="accent-indigo-500"
          />
          <Sparkles className="w-3 h-3 text-indigo-400" />
          <span>Auto-compress WebP</span>
        </label>

        {compressWebP && (
          <div className="flex items-center gap-1.5">
            <span>Q{Math.round(quality * 100)}</span>
            <input
              type="range"
              min={0.35}
              max={0.95}
              step={0.05}
              value={quality}
              onChange={(e) => setQuality(Number.parseFloat(e.target.value))}
              className="w-16 accent-indigo-500"
            />
          </div>
        )}
      </div>

      {info && (
        <div className="flex items-center gap-1 text-[10px] text-emerald-400 font-mono">
          <Check className="w-3 h-3" />
          <span>{info}</span>
        </div>
      )}
      {error && <div className="text-[10px] text-red-400">{error}</div>}
    </div>
  );
}
