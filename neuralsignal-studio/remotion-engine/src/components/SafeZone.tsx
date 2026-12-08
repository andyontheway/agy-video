import React from 'react';
import type { SceneUILayout } from '../types';
import { useResponsiveMetrics } from '../lib/layout';

interface SafeZoneProps {
  children: React.ReactNode;
  /** Justify content vertically. Default: center */
  justify?: 'flex-start' | 'center' | 'flex-end' | 'space-between';
  /** Optional interactive drag layout offsets from timeline editor */
  layout?: SceneUILayout;
  /** Optional override for subtitle bottom safe clearance */
  subtitlesEnabled?: boolean;
}

/**
 * Adaptive safe zone wrapper.
 * 9:16 vertical: top 124px (below SceneChrome), right 92px (social icons),
 * bottom 280px (subtitles off) or 420px (subtitles on), left 72px (balanced).
 * Landscape / square: symmetric editorial margins.
 */
export const SafeZone: React.FC<SafeZoneProps> = ({
  children,
  justify = 'center',
  layout,
  subtitlesEnabled,
}) => {
  const m = useResponsiveMetrics(subtitlesEnabled);
  const padding = `${m.padTop}px ${m.padRight}px ${m.padBottom}px ${m.padLeft}px`;
  const tx = layout?.content_offset_x ?? 0;
  const ty = layout?.content_offset_y ?? 0;
  const sc = layout?.text_scale ?? 1;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        padding,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: justify,
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          transform: `translate(${tx}px, ${ty}px) scale(${sc})`,
          transformOrigin: 'center center',
        }}
      >
        {children}
      </div>
    </div>
  );
};
