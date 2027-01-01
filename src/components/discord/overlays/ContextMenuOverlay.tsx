import { Copy, Eye, Pin, Trash2 } from 'lucide-react';
import { InspectableRegion } from '../InspectableRegion';

export function ContextMenuOverlay() {
  return (
    <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-6 bg-black/40 backdrop-blur-[2px] p-4">
      {/* Tooltip preview */}
      <div
        className="px-3 py-1.5 rounded-md text-xs font-semibold shadow-xl border"
        style={{
          backgroundColor: 'var(--dts-bg-lowest)',
          borderColor: 'var(--dts-border)',
          color: 'var(--dts-text-strong)',
        }}
      >
        Discord Theme Studio Tooltip
      </div>

      {/* Context Menu */}
      <InspectableRegion
        region="tooltips"
        tagPlacement="top-left"
        className="w-56 rounded-lg p-1.5 shadow-2xl border space-y-0.5"
      >
        <div
          className="rounded-lg p-1.5 space-y-0.5"
          style={{
            backgroundColor: 'var(--dts-bg-elevated)',
            borderColor: 'var(--dts-border)',
            backdropFilter: 'blur(16px)',
          }}
        >
          <div className="flex items-center justify-between px-2.5 py-1.5 rounded text-xs" style={{ color: 'var(--dts-text)' }}>
            <span>Add Reaction</span>
            <Eye className="w-3.5 h-3.5 opacity-70" />
          </div>

          <div
            className="flex items-center justify-between px-2.5 py-1.5 rounded text-xs font-medium text-white"
            style={{ backgroundColor: 'var(--dts-accent)' }}
          >
            <span>Pin Message (Hover)</span>
            <Pin className="w-3.5 h-3.5" />
          </div>

          <div className="flex items-center justify-between px-2.5 py-1.5 rounded text-xs" style={{ color: 'var(--dts-text)' }}>
            <span>Copy CSS Selector</span>
            <Copy className="w-3.5 h-3.5 opacity-70" />
          </div>

          <div className="my-1 h-px" style={{ backgroundColor: 'var(--dts-border)' }} />

          <div
            className="flex items-center justify-between px-2.5 py-1.5 rounded text-xs font-medium"
            style={{ color: 'var(--dts-danger)' }}
          >
            <span>Delete Override</span>
            <Trash2 className="w-3.5 h-3.5" />
          </div>
        </div>
      </InspectableRegion>
    </div>
  );
}
