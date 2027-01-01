import type { CSSProperties } from 'react';
import { Compass, Plus, Folder } from 'lucide-react';
import { useThemeStore } from '../../store/themeStore';
import { InspectableRegion } from './InspectableRegion';
import { mockServers } from './mockData';

interface ServerRailProps {
  homeButtonStyle: CSSProperties;
}

export function ServerRail({ homeButtonStyle }: ServerRailProps) {
  const activeServerId = useThemeStore((s) => s.activeServerId);
  const setActiveServer = useThemeStore((s) => s.setActiveServer);
  const canvasMode = useThemeStore((s) => s.canvasMode);
  const hasCustomHome = Boolean(homeButtonStyle.backgroundImage);

  return (
    <InspectableRegion
      region="guilds"
      className="w-[72px] shrink-0 flex flex-col items-center py-2.5 gap-2 border-r"
    >
      <div
        className="absolute inset-0 -z-10"
        style={{
          backgroundColor: 'var(--dts-bg-lowest)',
          backdropFilter: 'blur(var(--dts-glass-blur))',
        }}
      />

      {/* Dedicated Home Button inspectable region */}
      <InspectableRegion region="home-button" className="relative flex items-center justify-center w-full">
        <button
          type="button"
          onClick={() => {
            if (canvasMode === 'interact') setActiveServer('srv-home');
          }}
          title="Home / Direct Messages"
          className={`w-12 h-12 rounded-[16px] flex items-center justify-center font-bold text-white shadow-sm overflow-hidden transition-all ${
            hasCustomHome ? '' : 'hover:rounded-[14px]'
          }`}
          style={{
            background: hasCustomHome ? undefined : 'var(--dts-accent)',
            ...homeButtonStyle,
          }}
        >
          {!hasCustomHome && (
            <svg viewBox="0 0 28 20" className="w-6 h-6 fill-current">
              <path d="M23.0212 1.67671C21.3107 0.879656 19.5079 0.318797 17.6584 0C17.4062 0.461742 17.1749 0.934541 16.9708 1.4184C15.003 1.12145 12.9974 1.12145 11.0283 1.4184C10.819 0.934541 10.589 0.461744 10.3368 0.00546311C8.48074 0.324393 6.67795 0.885118 4.96746 1.68231C1.56727 6.77853 0.649666 11.7538 1.11108 16.652C3.10102 18.1418 5.3262 19.2743 7.69177 20C8.22338 19.2743 8.69519 18.4993 9.09812 17.691C8.32996 17.3997 7.58522 17.0424 6.87684 16.6135C7.06531 16.4762 7.24726 16.3387 7.42403 16.1847C11.5911 18.1749 16.408 18.1749 20.5763 16.1847C20.7531 16.3332 20.9351 16.4762 21.1171 16.6135C20.41 17.0369 19.6639 17.3997 18.897 17.691C19.3052 18.4993 19.7718 19.2689 20.3021 19.9945C22.6677 19.2689 24.8929 18.1364 26.8828 16.6466H26.8893C27.43 10.9731 25.9665 6.04728 23.0212 1.67671Z" />
            </svg>
          )}
        </button>
      </InspectableRegion>

      <div className="w-8 h-[2px] rounded-full" style={{ backgroundColor: 'var(--dts-border)' }} />

      {/* Guild Icons */}
      <div className="flex flex-col items-center gap-2 w-full">
        {mockServers.map((srv) => {
          const isActive = activeServerId === srv.id;
          return (
            <div key={srv.id} className="relative flex items-center justify-center w-full group">
              {/* Active / Unread Pill */}
              <span
                className="absolute left-0 rounded-r-full transition-all"
                style={{
                  width: '4px',
                  height: isActive ? '34px' : srv.unread ? '8px' : '0px',
                  backgroundColor: 'var(--dts-text-strong)',
                }}
              />
              <button
                type="button"
                title={srv.name}
                onClick={() => {
                  if (canvasMode === 'interact') setActiveServer(srv.id);
                }}
                className={`relative w-12 h-12 flex items-center justify-center text-xs font-semibold text-white transition-all ${
                  isActive ? 'rounded-[16px]' : 'rounded-[24px] hover:rounded-[16px]'
                }`}
                style={{
                  background: isActive ? 'var(--dts-accent)' : srv.bg,
                  border: srv.folder ? '1px solid var(--dts-border)' : undefined,
                }}
              >
                {srv.folder ? <Folder className="w-5 h-5" style={{ color: 'var(--dts-accent)' }} /> : srv.initials}
                {srv.mentions && (
                  <span
                    className="absolute -bottom-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-bold flex items-center justify-center text-white ring-2"
                    style={{
                      backgroundColor: 'var(--dts-danger)',
                      borderColor: 'var(--dts-bg-lowest)',
                    }}
                  >
                    {srv.mentions}
                  </span>
                )}
              </button>
            </div>
          );
        })}
      </div>

      <div className="w-8 h-[2px] rounded-full mt-1" style={{ backgroundColor: 'var(--dts-border)' }} />

      <button
        type="button"
        title="Add a Server"
        className="w-12 h-12 rounded-[24px] flex items-center justify-center transition hover:rounded-[16px]"
        style={{
          backgroundColor: 'var(--dts-mod-subtle)',
          color: 'var(--dts-positive)',
        }}
      >
        <Plus className="w-5 h-5" />
      </button>
      <button
        type="button"
        title="Explore Discoverable Servers"
        className="w-12 h-12 rounded-[24px] flex items-center justify-center transition hover:rounded-[16px]"
        style={{
          backgroundColor: 'var(--dts-mod-subtle)',
          color: 'var(--dts-positive)',
        }}
      >
        <Compass className="w-5 h-5" />
      </button>
    </InspectableRegion>
  );
}
