import type { MouseEvent, ReactNode } from 'react';
import type { DiscordRegionId } from '../../engine';
import { useThemeStore } from '../../store/themeStore';
import { REGION_INFO } from './regionMeta';

interface InspectableRegionProps {
  region: DiscordRegionId;
  className?: string;
  children: ReactNode;
  /** Places floating tag inside bottom/top to avoid clipping near edges */
  tagPlacement?: 'top-left' | 'bottom-left' | 'top-right';
  /** Stop propagation so inner regions (like Home Button or Code Block) win over outer wrappers */
  stopHoverBubble?: boolean;
}

export function InspectableRegion({
  region,
  className = '',
  children,
  tagPlacement = 'top-left',
  stopHoverBubble = true,
}: InspectableRegionProps) {
  const canvasMode = useThemeStore((s) => s.canvasMode);
  const selectedRegion = useThemeStore((s) => s.selectedRegion);
  const hoveredRegion = useThemeStore((s) => s.hoveredRegion);
  const setSelectedRegion = useThemeStore((s) => s.setSelectedRegion);
  const setHoveredRegion = useThemeStore((s) => s.setHoveredRegion);

  const isInspect = canvasMode === 'inspect';
  const isHovered = isInspect && hoveredRegion === region;
  const isSelected = isInspect && selectedRegion === region;
  const info = REGION_INFO[region];

  const handleMouseOver = (e: MouseEvent) => {
    if (!isInspect) return;
    if (stopHoverBubble) e.stopPropagation();
    setHoveredRegion(region);
  };

  const handleMouseOut = (e: MouseEvent) => {
    if (!isInspect) return;
    if (stopHoverBubble) e.stopPropagation();
    if (hoveredRegion === region) {
      setHoveredRegion(null);
    }
  };

  const handleClick = (e: MouseEvent) => {
    if (!isInspect) return;
    e.stopPropagation();
    setSelectedRegion(region);
  };

  const tagPos =
    tagPlacement === 'bottom-left'
      ? 'bottom-1 left-1'
      : tagPlacement === 'top-right'
        ? 'top-1 right-1'
        : 'top-1 left-1';

  return (
    <div
      data-region={region}
      onMouseOver={handleMouseOver}
      onMouseOut={handleMouseOut}
      onClick={handleClick}
      className={`relative ${isInspect ? 'cursor-pointer' : ''} ${className}`}
    >
      {children}

      {(isHovered || isSelected) && (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 z-30 rounded-[inherit] transition-all ${
            isHovered
              ? 'ring-2 ring-inset ring-indigo-400 bg-indigo-500/10'
              : 'ring-1 ring-inset ring-indigo-400/75'
          }`}
        />
      )}

      {isHovered && (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute ${tagPos} z-40 flex items-center gap-1.5 rounded bg-indigo-600/95 px-2 py-0.5 text-[10px] font-medium text-white shadow-lg whitespace-nowrap`}
        >
          <span>{info.shortTag}</span>
          <span className="text-indigo-200 font-mono">
            {info.boundVariables[0]}
            {info.boundVariables.length > 1 ? ` +${info.boundVariables.length - 1}` : ''}
          </span>
        </div>
      )}
    </div>
  );
}
