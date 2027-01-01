import { Award, Shield, Sparkles } from 'lucide-react';
import { InspectableRegion } from '../InspectableRegion';

export function UserProfilePopout() {
  return (
    <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/45 backdrop-blur-[2px] p-4">
      <InspectableRegion
        region="popouts"
        tagPlacement="top-left"
        className="w-[320px] rounded-xl overflow-hidden shadow-2xl border"
      >
        <div
          className="rounded-xl overflow-hidden"
          style={{
            backgroundColor: 'var(--dts-bg-elevated)',
            borderColor: 'var(--dts-border)',
            backdropFilter: 'blur(16px)',
          }}
        >
          {/* Banner */}
          <div
            className="h-24 relative"
            style={{
              background:
                'linear-gradient(135deg, var(--dts-accent), var(--dts-accent-secondary))',
            }}
          />

          {/* Avatar + Badges */}
          <div className="px-4 pb-4">
            <div className="flex items-end justify-between -mt-10 mb-3">
              <div
                className="relative w-20 h-20 rounded-full flex items-center justify-center text-xl font-bold text-white ring-[5px]"
                style={{
                  background: 'linear-gradient(135deg, #5865f2, #9b59b6)',
                  borderColor: 'var(--dts-bg-elevated)',
                }}
              >
                NV
                <span
                  className="absolute bottom-0.5 right-0.5 w-5 h-5 rounded-full ring-4"
                  style={{
                    backgroundColor: 'var(--dts-positive)',
                    borderColor: 'var(--dts-bg-elevated)',
                  }}
                />
              </div>

              <div
                className="flex items-center gap-1.5 px-2 py-1 rounded-md border"
                style={{
                  backgroundColor: 'var(--dts-bg-lowest)',
                  borderColor: 'var(--dts-border)',
                }}
              >
                <Sparkles className="w-3.5 h-3.5 text-fuchsia-400" />
                <Shield className="w-3.5 h-3.5 text-indigo-400" />
                <Award className="w-3.5 h-3.5 text-amber-400" />
              </div>
            </div>

            <div className="mb-3">
              <div className="text-base font-bold" style={{ color: 'var(--dts-text-strong)' }}>
                Nova
              </div>
              <div className="text-xs" style={{ color: 'var(--dts-text-muted)' }}>
                nova.css • Building Visual Refresh themes
              </div>
            </div>

            <div
              className="rounded-lg p-3 space-y-3 border"
              style={{
                backgroundColor: 'var(--dts-bg-lowest)',
                borderColor: 'var(--dts-border)',
              }}
            >
              <div>
                <div className="text-[10px] font-bold uppercase mb-1" style={{ color: 'var(--dts-text-muted)' }}>
                  About Me
                </div>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--dts-text)' }}>
                  Crafting lossless CSS themes for Equicord, Vesktop, and BetterDiscord.
                </p>
              </div>

              <div>
                <div className="text-[10px] font-bold uppercase mb-1.5" style={{ color: 'var(--dts-text-muted)' }}>
                  Roles
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { name: 'Maintainer', color: '#8b9bff' },
                    { name: 'Theme Author', color: '#4ade80' },
                    { name: 'CSS Wizard', color: '#f472b6' },
                  ].map((r) => (
                    <span
                      key={r.name}
                      className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px]"
                      style={{
                        backgroundColor: 'var(--dts-mod-subtle)',
                        color: 'var(--dts-text)',
                      }}
                    >
                      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: r.color }} />
                      {r.name}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-[10px] font-bold uppercase mb-1" style={{ color: 'var(--dts-text-muted)' }}>
                  Note
                </div>
                <div
                  className="text-[11px] px-2 py-1.5 rounded border"
                  style={{
                    color: 'var(--dts-text-muted)',
                    borderColor: 'var(--dts-border)',
                    backgroundColor: 'var(--dts-bg-lower)',
                  }}
                >
                  Click to add a note
                </div>
              </div>
            </div>
          </div>
        </div>
      </InspectableRegion>
    </div>
  );
}
