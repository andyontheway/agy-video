import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import subtitleRaw from '../subtitles.json';
import type { SubtitleWord } from '../types';
import { FONT_HEADING } from '../lib/fonts';
import { useResponsiveMetrics } from '../lib/layout';

interface SubtitleOverlayProps {
  /** Bottom padding in px (safe zone). */
  safePaddingBottom?: number;
  /** Highlight colour for the active word. */
  accentColor?: string;
}

/**
 * SubtitleOverlay — word-by-word highlight driven by subtitles.json timestamps.
 * Falls back to nothing if the words array is empty.
 */
export const SubtitleOverlay: React.FC<SubtitleOverlayProps> = ({
  safePaddingBottom = 400,
  accentColor = '#00FFC8',
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const m = useResponsiveMetrics(true);
  const currentTime = frame / fps;

  const words: SubtitleWord[] = (subtitleRaw as { words?: SubtitleWord[] }).words ?? [];
  if (words.length === 0) return null;

  const activeIdx = words.findIndex(
    (w) => currentTime >= w.start && currentTime < w.end,
  );
  if (activeIdx === -1) return null;

  const winStart = Math.max(0, activeIdx - 4);
  const winEnd = Math.min(words.length, activeIdx + 5);
  const visible = words.slice(winStart, winEnd);

  return (
    <div
      style={{
        position: 'absolute',
        bottom: safePaddingBottom + 24,
        left: m.padLeft,
        right: m.padRight,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          display: 'inline-flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          gap: '6px 10px',
          padding: m.isVertical ? '12px 20px' : '10px 16px',
          borderRadius: 16,
          backgroundColor: 'rgba(12, 14, 18, 0.78)',
          border: '1px solid rgba(255, 255, 255, 0.14)',
          boxShadow: '0 8px 24px rgba(0, 0, 0, 0.35)',
        }}
      >
        {visible.map((w, i) => {
          const isActive = winStart + i === activeIdx;
          return (
            <span
              key={winStart + i}
              style={{
                fontFamily: FONT_HEADING,
                fontSize: m.isVertical ? 34 : 26,
                fontWeight: isActive ? 800 : 500,
                color: isActive ? accentColor : 'rgba(255,255,255,0.88)',
                textShadow: isActive ? `0 0 14px ${accentColor}66` : 'none',
              }}
            >
              {w.word}
            </span>
          );
        })}
      </div>
    </div>
  );
};
