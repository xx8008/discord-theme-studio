import { useState, type KeyboardEvent } from 'react';
import { Gift, PlusCircle, Smile, Sticker, Image as ImageIcon } from 'lucide-react';
import { useThemeStore } from '../../store/themeStore';
import { InspectableRegion } from './InspectableRegion';

export function ChatInput({ channelName }: { channelName: string }) {
  const [draft, setDraft] = useState('');
  const canvasMode = useThemeStore((s) => s.canvasMode);
  const sendMockMessage = useThemeStore((s) => s.sendMockMessage);

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (canvasMode !== 'interact') return;
    if (e.key === 'Enter' && draft.trim()) {
      sendMockMessage(draft);
      setDraft('');
    }
  };

  return (
    <div className="px-4 pb-4 pt-1 shrink-0" style={{ backgroundColor: 'var(--dts-bg-chat)' }}>
      <InspectableRegion
        region="chat-input"
        tagPlacement="top-left"
        className="rounded-lg px-3 py-2.5 flex items-center gap-3 border"
      >
        <div
          className="absolute inset-0 -z-10 rounded-lg"
          style={{
            backgroundColor: 'var(--dts-bg-input)',
            borderColor: 'var(--dts-border)',
            backdropFilter: 'blur(var(--dts-glass-blur))',
          }}
        />
        <PlusCircle className="w-5 h-5 shrink-0 opacity-80" style={{ color: 'var(--dts-text-muted)' }} />

        <input
          type="text"
          value={draft}
          readOnly={canvasMode === 'inspect'}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={`Message #${channelName}${canvasMode === 'interact' ? ' (press Enter to send)' : ''}`}
          className={`flex-1 bg-transparent text-[13px] outline-none ${
            canvasMode === 'inspect' ? 'pointer-events-none' : ''
          }`}
          style={{ color: 'var(--dts-text)' }}
        />

        <div className="flex items-center gap-2.5 shrink-0" style={{ color: 'var(--dts-text-muted)' }}>
          <Gift className="w-4 h-4 opacity-80" />
          <ImageIcon className="w-4 h-4 opacity-80" />
          <Sticker className="w-4 h-4 opacity-80" />
          <Smile className="w-4 h-4 opacity-80" />
        </div>
      </InspectableRegion>
    </div>
  );
}
