import { X } from 'lucide-react';
import { InspectableRegion } from '../InspectableRegion';

const NAV_ITEMS = ['My Account', 'Profiles', 'Appearance', 'Themes', 'Accessibility', 'Voice & Video'];

export function SettingsModal() {
  return (
    <div className="absolute inset-0 z-20 flex bg-black/50 backdrop-blur-[2px] p-4 items-center justify-center">
      <InspectableRegion
        region="modals"
        tagPlacement="top-left"
        className="w-full max-w-3xl h-[460px] rounded-xl overflow-hidden shadow-2xl border flex"
      >
        {/* Left Nav */}
        <aside
          className="w-52 shrink-0 p-4 space-y-1 border-r"
          style={{
            backgroundColor: 'var(--dts-bg-lower)',
            borderColor: 'var(--dts-border)',
          }}
        >
          <div className="px-2 pb-1 text-[10px] font-bold uppercase tracking-wider" style={{ color: 'var(--dts-text-muted)' }}>
            User Settings
          </div>
          {NAV_ITEMS.map((item) => {
            const active = item === 'Appearance';
            return (
              <div
                key={item}
                className="px-2.5 py-1.5 rounded text-xs font-medium"
                style={{
                  backgroundColor: active ? 'var(--dts-mod-normal)' : 'transparent',
                  color: active ? 'var(--dts-text-strong)' : 'var(--dts-text-muted)',
                }}
              >
                {item}
              </div>
            );
          })}
        </aside>

        {/* Content Pane */}
        <div
          className="flex-1 p-6 space-y-5 relative overflow-y-auto dts-scroll"
          style={{ backgroundColor: 'var(--dts-bg-chat)' }}
        >
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold" style={{ color: 'var(--dts-text-strong)' }}>
              Appearance
            </h3>
            <span
              className="w-7 h-7 rounded-full border flex items-center justify-center"
              style={{ borderColor: 'var(--dts-border)', color: 'var(--dts-text-muted)' }}
            >
              <X className="w-3.5 h-3.5" />
            </span>
          </div>

          <div
            className="rounded-lg p-4 border space-y-3"
            style={{ backgroundColor: 'var(--dts-bg-low)', borderColor: 'var(--dts-border)' }}
          >
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs font-semibold" style={{ color: 'var(--dts-text-strong)' }}>
                  Enable Glass Translucency
                </div>
                <div className="text-[11px]" style={{ color: 'var(--dts-text-muted)' }}>
                  Preview toggle styling against active accent color
                </div>
              </div>
              <div
                className="w-10 h-5 rounded-full p-0.5 flex justify-end"
                style={{ backgroundColor: 'var(--dts-accent)' }}
              >
                <span className="w-4 h-4 rounded-full bg-white shadow" />
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t" style={{ borderColor: 'var(--dts-border)' }}>
              <div>
                <div className="text-xs font-semibold" style={{ color: 'var(--dts-text-strong)' }}>
                  Compact Message Mode
                </div>
                <div className="text-[11px]" style={{ color: 'var(--dts-text-muted)' }}>
                  Inactive toggle state preview
                </div>
              </div>
              <div
                className="w-10 h-5 rounded-full p-0.5 flex justify-start"
                style={{ backgroundColor: 'var(--dts-mod-strong)' }}
              >
                <span className="w-4 h-4 rounded-full bg-white/90 shadow" />
              </div>
            </div>
          </div>

          {/* Slider preview */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs" style={{ color: 'var(--dts-text-muted)' }}>
              <span>Chat Font Scaling</span>
              <span style={{ color: 'var(--dts-text)' }}>16px</span>
            </div>
            <div className="h-2 rounded-full relative" style={{ backgroundColor: 'var(--dts-mod-strong)' }}>
              <div className="h-2 w-2/3 rounded-full" style={{ backgroundColor: 'var(--dts-accent)' }} />
              <div className="absolute top-1/2 left-2/3 -translate-y-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full bg-white shadow" />
            </div>
          </div>

          {/* Buttons */}
          <div className="flex gap-2.5 pt-2">
            <button
              type="button"
              className="px-4 py-1.5 rounded text-xs font-semibold text-white"
              style={{ backgroundColor: 'var(--dts-accent)' }}
            >
              Save Changes
            </button>
            <button
              type="button"
              className="px-4 py-1.5 rounded text-xs font-medium"
              style={{ backgroundColor: 'var(--dts-mod-subtle)', color: 'var(--dts-text)' }}
            >
              Reset
            </button>
          </div>
        </div>
      </InspectableRegion>
    </div>
  );
}
