import React, { useMemo } from 'react';
import { interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { EpisodeTheme } from '../types/episode';

interface SubtitlesOverlayProps {
  narration: string;
  audioDurationSec: number;
  voDelayFrames?: number;
  isVertical: boolean;
  accentColor?: string;
  theme?: EpisodeTheme;
  bottomOffsetPx?: number;
  cyberVariant?: boolean;
}

function splitIntoChunks(text: string, maxWordsPerChunk: number): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length <= maxWordsPerChunk) {
    return [text.trim()];
  }

  const chunks: string[] = [];
  let current: string[] = [];

  for (const word of words) {
    current.push(word);
    const endsSentenceOrClause = /[.,;!?]$/.test(word);
    if (
      current.length >= maxWordsPerChunk ||
      (endsSentenceOrClause && current.length >= Math.max(4, Math.floor(maxWordsPerChunk * 0.6)))
    ) {
      chunks.push(current.join(' '));
      current = [];
    }
  }
  if (current.length > 0) {
    // Merge trailing 1-2 words into previous chunk for balanced readability
    if (current.length <= 2 && chunks.length > 0) {
      chunks[chunks.length - 1] = `${chunks[chunks.length - 1]} ${current.join(' ')}`;
    } else {
      chunks.push(current.join(' '));
    }
  }
  return chunks;
}

export const SubtitlesOverlay: React.FC<SubtitlesOverlayProps> = ({
  narration,
  audioDurationSec,
  voDelayFrames = 0,
  isVertical,
  accentColor = '#E8B86D',
  theme,
  bottomOffsetPx,
  cyberVariant = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const isLight = !cyberVariant && theme?.mode === 'light';
  const resolvedAccent = theme?.accent || accentColor;

  const chunks = useMemo(
    () => splitIntoChunks(narration, isVertical ? 8 : 11),
    [narration, isVertical]
  );

  const totalVoFrames = Math.max(30, Math.round(audioDurationSec * fps));
  const localFrame = Math.max(0, frame - voDelayFrames);
  const progress = Math.min(0.999, localFrame / totalVoFrames);
  const activeIdx = Math.min(chunks.length - 1, Math.floor(progress * chunks.length));

  const chunkFrameLen = totalVoFrames / chunks.length;
  const frameInChunk = localFrame - activeIdx * chunkFrameLen;
  const opacity = interpolate(frameInChunk, [0, 6], [0.2, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const resolvedBottom =
    bottomOffsetPx !== undefined ? bottomOffsetPx : isVertical ? 76 : 44;
  const resolvedLeft = cyberVariant && isVertical ? 56 : isVertical ? 48 : 140;
  const resolvedRight = cyberVariant && isVertical ? 112 : isVertical ? 48 : 140;

  return (
    <div
      style={{
        position: 'absolute',
        left: resolvedLeft,
        right: resolvedRight,
        bottom: resolvedBottom,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
        zIndex: 30,
      }}
    >
      <div
        style={{
          maxWidth: isVertical ? '100%' : 1120,
          padding: isVertical ? '15px 24px' : '12px 28px',
          borderRadius: cyberVariant ? 12 : 16,
          backgroundColor: cyberVariant
            ? 'rgba(15, 23, 42, 0.92)'
            : isLight
            ? theme?.surface || '#FFF7F0'
            : 'rgba(6, 10, 16, 0.84)',
          border: cyberVariant
            ? `1.5px solid ${resolvedAccent}88`
            : isLight
            ? '1.5px solid rgba(40, 39, 37, 0.16)'
            : '1px solid rgba(255, 255, 255, 0.14)',
          boxShadow: cyberVariant
            ? `0 10px 28px rgba(5, 8, 17, 0.82), 0 0 18px ${resolvedAccent}26`
            : isLight
            ? '0 10px 28px rgba(40, 39, 37, 0.12)'
            : '0 12px 32px rgba(0, 0, 0, 0.55)',
          borderBottom: `${isLight ? '3.5px' : '2.5px'} solid ${resolvedAccent}`,
          opacity,
        }}
      >
        <p
          style={{
            margin: 0,
            textAlign: 'center',
            fontFamily: 'Be Vietnam Pro, sans-serif',
            fontSize: cyberVariant && isVertical ? 24 : isVertical ? 26 : 24,
            fontWeight: isLight ? 700 : 600,
            lineHeight: 1.4,
            color: cyberVariant ? theme?.ink || '#F8FAFC' : isLight ? theme?.ink || '#282725' : '#F8FAFC',
            textShadow: isLight ? 'none' : '0 2px 6px rgba(0,0,0,0.65)',
          }}
        >
          {chunks[activeIdx]}
        </p>
      </div>
    </div>
  );
};
