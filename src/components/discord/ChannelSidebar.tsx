import {
  ChevronDown,
  Hash,
  Megaphone,
  Mic,
  Headphones,
  Settings,
  Volume2,
  Signal,
  PhoneOff,
  Sparkles,
} from 'lucide-react';
import { useThemeStore } from '../../store/themeStore';
import { InspectableRegion } from './InspectableRegion';
import { mockCategories } from './mockData';

export function ChannelSidebar({ serverName }: { serverName: string }) {
  const activeChannelId = useThemeStore((s) => s.activeChannelId);
  const setActiveChannel = useThemeStore((s) => s.setActiveChannel);
  const canvasMode = useThemeStore((s) => s.canvasMode);

  return (
    <div className="w-60 shrink-0 flex flex-col border-r" style={{ borderColor: 'var(--dts-border)' }}>
      {/* Channel Sidebar Region */}
      <InspectableRegion region="channels" className="flex-1 flex flex-col min-h-0">
        <div
          className="absolute inset-0 -z-10"
          style={{
            backgroundColor: 'var(--dts-bg-lower)',
            backdropFilter: 'blur(var(--dts-glass-blur))',
          }}
        />

        {/* Server Header / Banner */}
        <div
          className="h-12 shrink-0 px-3 flex items-center justify-between border-b font-semibold text-sm"
          style={{
            borderColor: 'var(--dts-border)',
            color: 'var(--dts-text-strong)',
            background:
              'linear-gradient(90deg, rgba(255,255,255,0.03), transparent)',
          }}
        >
          <div className="flex items-center gap-1.5 truncate">
            <Sparkles className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--dts-accent)' }} />
            <span className="truncate">{serverName}</span>
          </div>
          <ChevronDown className="w-4 h-4 opacity-70 shrink-0" />
        </div>

        {/* Categories & Channels */}
        <div className="flex-1 overflow-y-auto dts-scroll px-2 py-2.5 space-y-4">
          {mockCategories.map((cat) => (
            <div key={cat.id} className="space-y-0.5">
              <div
                className="flex items-center gap-1 px-1 pb-1 text-[10px] font-bold uppercase tracking-wider select-none"
                style={{ color: 'var(--dts-text-muted)' }}
              >
                <ChevronDown className="w-3 h-3" />
                <span>{cat.name}</span>
              </div>

              {cat.channels.map((ch) => {
                const isActive = activeChannelId === ch.id;
                const isHoverDemo = !isActive && ch.hoverPreview;
                return (
                  <div key={ch.id}>
                    <button
                      type="button"
                      onClick={() => {
                        if (canvasMode === 'interact') setActiveChannel(ch.id);
                      }}
                      className="relative w-full flex items-center gap-1.5 px-2 py-1.5 rounded-md text-[13px] transition-colors text-left"
                      style={{
                        backgroundColor: isActive
                          ? 'var(--dts-mod-normal)'
                          : isHoverDemo
                            ? 'var(--dts-mod-subtle)'
                            : 'transparent',
                        color: isActive || ch.unread
                          ? 'var(--dts-text-strong)'
                          : isHoverDemo
                            ? 'var(--dts-text)'
                            : 'var(--dts-text-muted)',
                        fontWeight: isActive || ch.unread ? 600 : 400,
                      }}
                    >
                      {ch.unread && !isActive && (
                        <span
                          className="absolute -left-2 w-1 h-2 rounded-r-full"
                          style={{ backgroundColor: 'var(--dts-text-strong)' }}
                        />
                      )}
                      {ch.type === 'text' && <Hash className="w-4 h-4 opacity-70 shrink-0" />}
                      {ch.type === 'announcement' && <Megaphone className="w-4 h-4 opacity-70 shrink-0" />}
                      {ch.type === 'voice' && <Volume2 className="w-4 h-4 opacity-70 shrink-0" />}
                      <span className="truncate flex-1">{ch.name}</span>
                      {ch.mentions && (
                        <span
                          className="px-1.5 rounded-full text-[10px] font-bold text-white"
                          style={{ backgroundColor: 'var(--dts-danger)' }}
                        >
                          {ch.mentions}
                        </span>
                      )}
                    </button>

                    {ch.activeUsers && ch.activeUsers.length > 0 && (
                      <div className="pl-7 pr-2 py-0.5 space-y-1">
                        {ch.activeUsers.map((u) => (
                          <div key={u.name} className="flex items-center gap-2 text-xs">
                            <span
                              className="w-4 h-4 rounded-full shrink-0"
                              style={{ backgroundColor: u.color }}
                            />
                            <span style={{ color: 'var(--dts-text-muted)' }}>{u.name}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </InspectableRegion>

      {/* User Status Panel + Voice Connected Bar */}
      <InspectableRegion
        region="user-panel"
        tagPlacement="bottom-left"
        className="shrink-0 border-t"
      >
        <div
          className="absolute inset-0 -z-10"
          style={{
            backgroundColor: 'var(--dts-bg-low)',
            backdropFilter: 'blur(var(--dts-glass-blur))',
          }}
        />

        {/* Voice Connected Bar */}
        <div
          className="px-2.5 py-1.5 flex items-center justify-between border-b"
          style={{ borderColor: 'var(--dts-border)' }}
        >
          <div className="min-w-0">
            <div className="flex items-center gap-1 text-[11px] font-semibold" style={{ color: 'var(--dts-positive)' }}>
              <Signal className="w-3.5 h-3.5" />
              <span>Voice Connected</span>
            </div>
            <div className="text-[10px] truncate" style={{ color: 'var(--dts-text-muted)' }}>
              Design Lounge / Theme Studio
            </div>
          </div>
          <PhoneOff className="w-3.5 h-3.5 shrink-0 opacity-80" style={{ color: 'var(--dts-text-muted)' }} />
        </div>

        {/* User Row */}
        <div className="px-2 py-2 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="relative shrink-0">
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-bold text-white"
                style={{ background: 'linear-gradient(135deg, #5865f2, #9b59b6)' }}
              >
                NV
              </div>
              <span
                className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full ring-2"
                style={{
                  backgroundColor: 'var(--dts-positive)',
                  borderColor: 'var(--dts-bg-low)',
                }}
              />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-semibold truncate" style={{ color: 'var(--dts-text-strong)' }}>
                Nova
              </div>
              <div className="text-[10px] truncate" style={{ color: 'var(--dts-text-muted)' }}>
                Online • Theme Builder
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0" style={{ color: 'var(--dts-text-muted)' }}>
            <button type="button" className="p-1 rounded hover:bg-white/10" title="Mute">
              <Mic className="w-3.5 h-3.5" />
            </button>
            <button type="button" className="p-1 rounded hover:bg-white/10" title="Deafen">
              <Headphones className="w-3.5 h-3.5" />
            </button>
            <button type="button" className="p-1 rounded hover:bg-white/10" title="User Settings">
              <Settings className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </InspectableRegion>
    </div>
  );
}
