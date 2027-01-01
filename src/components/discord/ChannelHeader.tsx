import { Bell, Hash, Pin, Search, Users } from 'lucide-react';
import { InspectableRegion } from './InspectableRegion';

interface ChannelHeaderProps {
  name: string;
  topic?: string;
}

export function ChannelHeader({ name, topic }: ChannelHeaderProps) {
  return (
    <InspectableRegion
      region="channel-header"
      tagPlacement="bottom-left"
      className="h-12 shrink-0 px-4 flex items-center justify-between gap-3 border-b"
    >
      <div
        className="absolute inset-0 -z-10"
        style={{
          backgroundColor: 'var(--dts-bg-chat)',
          borderColor: 'var(--dts-border)',
          backdropFilter: 'blur(var(--dts-glass-blur))',
        }}
      />

      <div className="flex items-center gap-2 min-w-0">
        <Hash className="w-4 h-4 shrink-0" style={{ color: 'var(--dts-text-muted)' }} />
        <span className="text-sm font-semibold shrink-0" style={{ color: 'var(--dts-text-strong)' }}>
          {name}
        </span>
        {topic && (
          <>
            <span className="w-px h-4 shrink-0" style={{ backgroundColor: 'var(--dts-border)' }} />
            <span className="text-xs truncate" style={{ color: 'var(--dts-text-muted)' }}>
              {topic}
            </span>
          </>
        )}
      </div>

      <div className="flex items-center gap-3 shrink-0" style={{ color: 'var(--dts-text-muted)' }}>
        <Bell className="w-4 h-4 hover:text-white transition" />
        <Pin className="w-4 h-4 hover:text-white transition" />
        <Users className="w-4 h-4" style={{ color: 'var(--dts-text-strong)' }} />
        <div
          className="w-36 h-6 rounded px-2 flex items-center justify-between text-[11px]"
          style={{
            backgroundColor: 'var(--dts-bg-lowest)',
            border: '1px solid var(--dts-border)',
          }}
        >
          <span>Search</span>
          <Search className="w-3 h-3 opacity-70" />
        </div>
      </div>
    </InspectableRegion>
  );
}
