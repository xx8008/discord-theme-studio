import { CornerUpLeft, FileCode2, Copy } from 'lucide-react';
import { useThemeStore } from '../../store/themeStore';
import { InspectableRegion } from './InspectableRegion';

export function ChatCanvas() {
  const messages = useThemeStore((s) => s.messages);

  return (
    <InspectableRegion
      region="chat"
      className="flex-1 min-h-0 flex relative"
    >
      <div
        className="absolute inset-0 -z-10"
        style={{
          backgroundColor: 'var(--dts-bg-chat)',
          backdropFilter: 'blur(var(--dts-glass-blur))',
        }}
      />

      <div className="flex-1 overflow-y-auto dts-scroll px-4 py-3 space-y-3">
        {/* Date Divider */}
        <div className="flex items-center gap-2 py-1 select-none">
          <div className="flex-1 h-px" style={{ backgroundColor: 'var(--dts-border)' }} />
          <span className="text-[11px] font-semibold" style={{ color: 'var(--dts-text-muted)' }}>
            December 31, 2026
          </span>
          <div className="flex-1 h-px" style={{ backgroundColor: 'var(--dts-border)' }} />
        </div>

        {/* Messages */}
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`group relative rounded-md px-2 py-1.5 transition-colors ${
              msg.grouped ? '-mt-2' : ''
            }`}
            style={{
              backgroundColor: msg.mentioned
                ? 'rgba(240, 178, 50, 0.12)'
                : msg.hoveredPreview
                  ? 'var(--dts-mod-subtle)'
                  : undefined,
              borderLeft: msg.mentioned ? '2px solid var(--dts-warning)' : '2px solid transparent',
            }}
          >
            {/* Reply Preview */}
            {msg.replyTo && (
              <div
                className="flex items-center gap-1.5 pl-10 mb-0.5 text-[11px] truncate"
                style={{ color: 'var(--dts-text-muted)' }}
              >
                <CornerUpLeft className="w-3 h-3 shrink-0 opacity-70" />
                <span className="font-semibold" style={{ color: 'var(--dts-text)' }}>
                  @{msg.replyTo.author}
                </span>
                <span className="truncate opacity-80">{msg.replyTo.snippet}</span>
              </div>
            )}

            <div className="flex gap-3">
              {msg.grouped ? (
                <div className="w-9 shrink-0 flex items-center justify-end text-[9px] opacity-0 group-hover:opacity-60" style={{ color: 'var(--dts-text-muted)' }}>
                  8:14
                </div>
              ) : (
                <div
                  className="w-9 h-9 rounded-full shrink-0 flex items-center justify-center text-xs font-bold text-white"
                  style={{ background: msg.avatarBg }}
                >
                  {msg.avatarInitials}
                </div>
              )}

              <div className="flex-1 min-w-0">
                {!msg.grouped && (
                  <div className="flex items-baseline gap-2 mb-0.5">
                    <span className="text-[13px] font-semibold" style={{ color: msg.roleColor }}>
                      {msg.displayName}
                    </span>
                    <span className="text-[10px]" style={{ color: 'var(--dts-text-muted)' }}>
                      {msg.timestamp}
                    </span>
                  </div>
                )}

                <p className="text-[13px] leading-relaxed" style={{ color: 'var(--dts-text)' }}>
                  {msg.content}
                </p>

                {/* Syntax-Highlighted Code Block with Header Bar */}
                {msg.codeBlock && (
                  <InspectableRegion
                    region="code-blocks"
                    tagPlacement="top-right"
                    className="mt-2 max-w-xl rounded-md overflow-hidden border"
                  >
                    <div
                      className="flex items-center justify-between px-3 py-1.5 text-[11px] border-b"
                      style={{
                        backgroundColor: 'var(--dts-code-header)',
                        borderColor: 'var(--dts-border)',
                        color: 'var(--dts-text-muted)',
                      }}
                    >
                      <div className="flex items-center gap-1.5 font-mono">
                        <FileCode2 className="w-3.5 h-3.5" style={{ color: 'var(--dts-accent)' }} />
                        <span style={{ color: 'var(--dts-text)' }}>{msg.codeBlock.filename}</span>
                        <span className="opacity-60">• {msg.codeBlock.language}</span>
                      </div>
                      <Copy className="w-3 h-3 opacity-70" />
                    </div>
                    <pre
                      className="p-3 text-[12px] leading-5 font-mono overflow-x-auto m-0"
                      style={{ backgroundColor: 'var(--dts-code-bg)' }}
                    >
                      <code>
                        {msg.codeBlock.lines.map((line, i) => (
                          <div key={i}>
                            {line.tokens.map((tok, j) => (
                              <span key={j} style={{ color: tok.color }}>
                                {tok.text}
                              </span>
                            ))}
                          </div>
                        ))}
                      </code>
                    </pre>
                  </InspectableRegion>
                )}

                {/* Rich Embed */}
                {msg.embed && (
                  <div
                    className="mt-2 max-w-md rounded-md p-3 border-l-4"
                    style={{
                      backgroundColor: 'var(--dts-bg-lower)',
                      borderLeftColor: msg.embed.accentColor ?? 'var(--dts-accent)',
                      borderTop: '1px solid var(--dts-border)',
                      borderRight: '1px solid var(--dts-border)',
                      borderBottom: '1px solid var(--dts-border)',
                    }}
                  >
                    <div className="text-[13px] font-semibold mb-1" style={{ color: 'var(--dts-text-strong)' }}>
                      {msg.embed.title}
                    </div>
                    <div className="text-xs mb-2" style={{ color: 'var(--dts-text-muted)' }}>
                      {msg.embed.description}
                    </div>
                    <div className="space-y-1.5">
                      {msg.embed.fields.map((f) => (
                        <div key={f.name} className="text-xs">
                          <div className="font-semibold" style={{ color: 'var(--dts-text)' }}>
                            {f.name}
                          </div>
                          <div style={{ color: 'var(--dts-text-muted)' }}>{f.value}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Reactions */}
                {msg.reactions && msg.reactions.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-1.5">
                    {msg.reactions.map((r) => (
                      <span
                        key={r.emoji}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs border"
                        style={{
                          backgroundColor: r.reacted ? 'rgba(88, 101, 242, 0.2)' : 'var(--dts-mod-subtle)',
                          borderColor: r.reacted ? 'var(--dts-accent)' : 'var(--dts-border)',
                          color: r.reacted ? 'var(--dts-text-strong)' : 'var(--dts-text-muted)',
                        }}
                      >
                        <span>{r.emoji}</span>
                        <span className="font-semibold text-[11px]">{r.count}</span>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Inspectable Scrollbar Track/Thumb Strip (right edge of chat canvas) */}
      <InspectableRegion
        region="scrollbars"
        tagPlacement="top-right"
        className="w-3 shrink-0 py-1.5 px-0.5 flex flex-col items-center"
      >
        <div
          className="w-2 flex-1 rounded-full relative"
          style={{ backgroundColor: 'var(--dts-scroll-track)' }}
        >
          <div
            className="w-full h-24 rounded-full mt-8"
            style={{ backgroundColor: 'var(--dts-scroll-thumb)' }}
          />
        </div>
      </InspectableRegion>
    </InspectableRegion>
  );
}
