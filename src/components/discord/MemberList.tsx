import { Gamepad2 } from 'lucide-react';
import { InspectableRegion } from './InspectableRegion';
import { mockMembers, type MockMember } from './mockData';

function statusColor(status: MockMember['status']): string {
  switch (status) {
    case 'online':
      return 'var(--dts-positive)';
    case 'idle':
      return 'var(--dts-warning)';
    case 'dnd':
      return 'var(--dts-danger)';
    default:
      return '#71717a';
  }
}

export function MemberList() {
  const groups = new Map<string, MockMember[]>();
  for (const m of mockMembers) {
    const list = groups.get(m.roleGroup) ?? [];
    list.push(m);
    groups.set(m.roleGroup, list);
  }

  return (
    <InspectableRegion
      region="members"
      className="w-56 shrink-0 hidden lg:flex flex-col border-l"
    >
      <div
        className="absolute inset-0 -z-10"
        style={{
          backgroundColor: 'var(--dts-bg-lower)',
          backdropFilter: 'blur(var(--dts-glass-blur))',
        }}
      />

      <div className="flex-1 overflow-y-auto dts-scroll px-2.5 py-3 space-y-4">
        {Array.from(groups.entries()).map(([groupName, members]) => (
          <div key={groupName} className="space-y-1">
            <div
              className="px-1.5 text-[10px] font-bold uppercase tracking-wider"
              style={{ color: 'var(--dts-text-muted)' }}
            >
              {groupName}
            </div>
            {members.map((m) => (
              <div
                key={m.id}
                className={`flex items-center gap-2.5 px-1.5 py-1.5 rounded-md transition hover:bg-white/5 ${
                  m.status === 'offline' ? 'opacity-50' : ''
                }`}
              >
                <div className="relative shrink-0">
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-bold text-white"
                    style={{ background: m.avatarBg }}
                  >
                    {m.initials}
                  </div>
                  <span
                    className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full ring-2"
                    style={{
                      backgroundColor: statusColor(m.status),
                      borderColor: 'var(--dts-bg-lower)',
                    }}
                  />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-medium truncate" style={{ color: m.roleColor }}>
                    {m.name}
                  </div>
                  {m.customStatus && (
                    <div className="text-[10px] truncate" style={{ color: 'var(--dts-text-muted)' }}>
                      {m.customStatus}
                    </div>
                  )}
                  {m.activity && (
                    <div
                      className="inline-flex items-center gap-1 mt-0.5 px-1.5 py-0.5 rounded text-[9px] font-medium"
                      style={{
                        backgroundColor: 'var(--dts-mod-subtle)',
                        color: 'var(--dts-text-muted)',
                      }}
                    >
                      <Gamepad2 className="w-2.5 h-2.5" style={{ color: 'var(--dts-accent)' }} />
                      <span className="truncate max-w-[120px]">{m.activity}</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </InspectableRegion>
  );
}
