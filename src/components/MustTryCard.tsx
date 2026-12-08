import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { MustTryInfo } from '../types/episode';
import { GlassCard } from './GlassCard';

interface MustTryCardProps {
  mustTry: MustTryInfo;
  accentColor?: string;
  isVertical: boolean;
  delayFrames?: number;
}

export const MustTryCard: React.FC<MustTryCardProps> = ({
  mustTry,
  accentColor = '#E8B86D',
  isVertical,
  delayFrames = 10,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const pop = spring({
    frame: Math.max(0, frame - delayFrames),
    fps,
    config: { damping: 14, stiffness: 120 },
  });

  const badgeScale = interpolate(pop, [0, 1], [0.92, 1]);
  const shimmerX = interpolate((frame % 90) / 90, [0, 1], [-120, 420]);

  return (
    <div style={{ transform: `scale(${badgeScale})` }}>
      <GlassCard
        delayFrames={delayFrames}
        accentColor={accentColor}
        highlightBorder
        style={{
          padding: isVertical ? '26px 26px' : '28px 32px',
          background:
            'linear-gradient(135deg, rgba(36, 28, 16, 0.85) 0%, rgba(13, 20, 30, 0.92) 100%)',
        }}
      >
        {/* Subtle moving sheen */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            width: 110,
            left: shimmerX,
            background:
              'linear-gradient(90deg, transparent 0%, rgba(232,184,109,0.10) 50%, transparent 100%)',
            transform: 'skewX(-18deg)',
            pointerEvents: 'none',
          }}
        />

        {/* Top badges row */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: 10,
            marginBottom: 14,
          }}
        >
          <span
            style={{
              padding: '6px 14px',
              borderRadius: 999,
              backgroundColor: accentColor,
              color: '#0A0F17',
              fontFamily: 'Montserrat, sans-serif',
              fontSize: 13,
              fontWeight: 800,
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
            }}
          >
            ★ {mustTry.badge}
          </span>
          <span
            style={{
              padding: '6px 14px',
              borderRadius: 999,
              backgroundColor: 'rgba(52, 211, 153, 0.16)',
              border: '1px solid rgba(52, 211, 153, 0.45)',
              color: '#6EE7B7',
              fontFamily: 'Be Vietnam Pro, sans-serif',
              fontSize: 13,
              fontWeight: 700,
            }}
          >
            {mustTry.highlight || mustTry.cost}
          </span>
        </div>

        {/* Title */}
        <div
          style={{
            fontFamily: 'Be Vietnam Pro, sans-serif',
            fontSize: isVertical ? 32 : 34,
            fontWeight: 800,
            color: '#FFFFFF',
            lineHeight: 1.2,
            marginBottom: 10,
          }}
        >
          {mustTry.title}
        </div>

        {/* Time & Cost Strip */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 18,
            marginBottom: 12,
            fontFamily: 'Montserrat, sans-serif',
            fontSize: 16,
            fontWeight: 700,
            color: accentColor,
          }}
        >
          <span>🕒 {mustTry.timeWindow}</span>
          <span style={{ color: 'rgba(255,255,255,0.28)' }}>|</span>
          <span style={{ fontFamily: 'Be Vietnam Pro, sans-serif', color: '#E2E8F0' }}>
            {mustTry.cost}
          </span>
        </div>

        {/* Description */}
        <div
          style={{
            fontFamily: 'Be Vietnam Pro, sans-serif',
            fontSize: isVertical ? 19 : 20,
            lineHeight: 1.48,
            color: '#CBD5E1',
          }}
        >
          {mustTry.description}
        </div>
      </GlassCard>
    </div>
  );
};
