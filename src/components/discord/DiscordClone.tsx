import { useMemo, type CSSProperties } from 'react';
import { useThemeStore } from '../../store/themeStore';
import { useGoogleFontsLoader } from '../../hooks/useGoogleFontsLoader';
import { buildPreviewStyles } from './previewStyles';
import { mockCategories, mockServers } from './mockData';
import { Titlebar } from './Titlebar';
import { ServerRail } from './ServerRail';
import { ChannelSidebar } from './ChannelSidebar';
import { ChannelHeader } from './ChannelHeader';
import { ChatCanvas } from './ChatCanvas';
import { ChatInput } from './ChatInput';
import { MemberList } from './MemberList';
import { UserProfilePopout } from './overlays/UserProfilePopout';
import { SettingsModal } from './overlays/SettingsModal';
import { ContextMenuOverlay } from './overlays/ContextMenuOverlay';

export function DiscordClone() {
  const parsedTheme = useThemeStore((s) => s.parsedTheme);
  const studio = useThemeStore((s) => s.studio);
  const activeServerId = useThemeStore((s) => s.activeServerId);
  const activeChannelId = useThemeStore((s) => s.activeChannelId);
  const overlaySurface = useThemeStore((s) => s.overlaySurface);
  const canvasMode = useThemeStore((s) => s.canvasMode);
  const setSelectedRegion = useThemeStore((s) => s.setSelectedRegion);

  const bundle = useMemo(() => buildPreviewStyles(parsedTheme, studio), [parsedTheme, studio]);
  useGoogleFontsLoader(parsedTheme);

  const activeServer = mockServers.find((s) => s.id === activeServerId) ?? mockServers[0];
  const allChannels = mockCategories.flatMap((c) => c.channels);
  const activeChannel = allChannels.find((c) => c.id === activeChannelId) ?? allChannels[2];

  const rootStyle: CSSProperties = {
    ...(bundle.cssVars as CSSProperties),
    fontFamily: 'var(--dts-font)',
  };

  return (
    <div
      style={rootStyle}
      onClick={() => {
        if (canvasMode === 'inspect') setSelectedRegion('background');
      }}
      className="relative flex-1 min-h-0 min-w-0 rounded-xl overflow-hidden border border-zinc-800/90 shadow-2xl flex flex-col isolate bg-zinc-950"
    >
      {/* OS Transparency Preview Checkerboard */}
      {bundle.isTransparentMode && (
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-30 pointer-events-none"
          style={{
            backgroundImage:
              'linear-gradient(45deg, #27272a 25%, transparent 25%), linear-gradient(-45deg, #27272a 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #27272a 75%), linear-gradient(-45deg, transparent 75%, #27272a 75%)',
            backgroundSize: '24px 24px',
            backgroundPosition: '0 0, 0 12px, 12px -12px, -12px 0',
            backgroundColor: '#18181b',
          }}
        />
      )}

      {/* Wallpaper Backdrop Layer */}
      {bundle.hasWallpaper && (
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-30 pointer-events-none"
          style={bundle.wallpaperStyle}
        />
      )}

      {/* Color Overlay Tint Layer */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-20 pointer-events-none"
        style={bundle.overlayStyle}
      />

      {/* Discord Visual Refresh Window Chrome */}
      <Titlebar serverName={activeServer.name} />

      <div className="flex-1 min-h-0 flex relative">
        <ServerRail homeButtonStyle={bundle.homeButtonStyle} />
        <ChannelSidebar serverName={activeServer.name} />

        <div className="flex-1 min-w-0 flex flex-col">
          <ChannelHeader name={activeChannel.name} topic={activeChannel.topic} />
          <div className="flex-1 min-h-0 flex">
            <div className="flex-1 min-w-0 flex flex-col">
              <ChatCanvas />
              <ChatInput channelName={activeChannel.name} />
            </div>
            <MemberList />
          </div>
        </div>

        {/* Overlay Preview Switcher Surfaces */}
        {overlaySurface === 'profile-popout' && <UserProfilePopout />}
        {overlaySurface === 'settings-modal' && <SettingsModal />}
        {overlaySurface === 'context-menu' && <ContextMenuOverlay />}
      </div>
    </div>
  );
}
