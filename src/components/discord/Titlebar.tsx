import { Minus, Square, X, HelpCircle, Inbox } from 'lucide-react';
import { InspectableRegion } from './InspectableRegion';

export function Titlebar({ serverName }: { serverName: string }) {
  return (
    <InspectableRegion
      region="titlebar"
      tagPlacement="bottom-left"
      className="h-8 shrink-0 flex items-center justify-between px-3 border-b select-none"
    >
      <div
        className="absolute inset-0 -z-10"
        style={{
          backgroundColor: 'var(--dts-bg-lowest)',
          borderColor: 'var(--dts-border)',
          backdropFilter: 'blur(var(--dts-glass-blur))',
        }}
      />
      <div className="flex items-center gap-2 text-[11px] font-medium" style={{ color: 'var(--dts-text-muted)' }}>
        <span className="w-2.5 h-2.5 rounded-full" style={{ background: 'var(--dts-accent)' }} />
        <span style={{ color: 'var(--dts-text-strong)' }}>{serverName}</span>
        <span>—</span>
        <span>Discord Visual Refresh</span>
      </div>

      <div className="flex items-center gap-3" style={{ color: 'var(--dts-text-muted)' }}>
        <Inbox className="w-3.5 h-3.5 opacity-80" />
        <HelpCircle className="w-3.5 h-3.5 opacity-80" />
        <div className="flex items-center gap-2.5 pl-2 border-l" style={{ borderColor: 'var(--dts-border)' }}>
          <Minus className="w-3.5 h-3.5 hover:text-white transition" />
          <Square className="w-2.5 h-2.5 hover:text-white transition" />
          <X className="w-3.5 h-3.5 hover:text-red-400 transition" />
        </div>
      </div>
    </InspectableRegion>
  );
}
