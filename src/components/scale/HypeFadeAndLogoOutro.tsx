import React from 'react';
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { EpisodeTheme } from '../../types/episode';

interface HypeFadeAndLogoOutroProps {
  theme: EpisodeTheme;
  durationInFrames: number;
  brandLogo?: string | null;
  brandBanner?: string | null;
  episodeNumber?: number;
  channel?: string;
  speed?: number;
}

export const HypeFadeAndLogoOutro: React.FC<HypeFadeAndLogoOutroProps> = ({
  theme,
  durationInFrames,
  brandLogo,
  episodeNumber = 3,
  channel = 'Neural Signal',
  speed = 1,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f = frame * speed;

  // Phase 2: Minimalist Neural Signal Outro Lockup during final ~1.73s (52 frames, synced with chimeOffset)
  const outroLen = 52;
  const outroStart = Math.max(Math.round(durationInFrames * 0.62), durationInFrames - outroLen);

  const phase1Opacity = interpolate(frame, [outroStart - 8, outroStart + 4], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const outroOpacity = interpolate(frame, [outroStart - 4, outroStart + 8], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const outroSpring = spring({
    frame: Math.max(0, frame - outroStart),
    fps,
    config: { damping: 24, stiffness: 120 },
  });

  // Phase 1: AI PC HYPE pill shrinks & fades out cleanly
  const hypeScale = interpolate(f, [6, 46], [1, 0.72], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const hypeOpacity = interpolate(f, [10, 48], [1, 0.14], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const ctaSpring = spring({
    frame: Math.max(0, Math.round(f - 18)),
    fps,
    config: { damping: 24, stiffness: 120 },
  });
  const ctaY = interpolate(ctaSpring, [0, 1], [24, 0]);

  const logoSrc = staticFile(brandLogo || 'media/ep03/logo.jpg');
  const epLabel = `EP.${String(episodeNumber).padStart(2, '0')} • ${channel.toUpperCase()}`;

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        padding: 28,
        boxSizing: 'border-box',
      }}
    >
      {/* PHASE 1: Hype Pill Fade + Central CTA Card */}
      <div
        style={{
          position: 'absolute',
          inset: 28,
          opacity: phase1Opacity,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 28,
        }}
      >
        {/* Shrinking & Fading AI PC HYPE Pill */}
        <div
          style={{
            opacity: hypeOpacity,
            transform: `scale(${hypeScale})`,
            padding: '10px 22px',
            borderRadius: 999,
            backgroundColor: '#FCDBBD',
            border: `1.5px solid ${theme.ink}`,
            boxShadow: `1.5px 2.5px 0 ${theme.ink}`,
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: 17,
            fontWeight: 800,
            letterSpacing: '0.08em',
            color: theme.ink,
            textDecoration: 'line-through',
          }}
        >
          AI PC HYPE
        </div>

        {/* Crisp Central CTA Card */}
        <div
          style={{
            width: '100%',
            opacity: ctaSpring,
            transform: `translate3d(0, ${ctaY}px, 0)`,
            backgroundColor: theme.surface,
            border: `1.5px solid ${theme.ink}`,
            borderRadius: 20,
            padding: '38px 30px',
            boxShadow: `2.5px 3.5px 0 ${theme.ink}`,
            textAlign: 'center',
          }}
        >
          <div
            style={{
              display: 'inline-block',
              padding: '5px 12px',
              borderRadius: 6,
              backgroundColor: '#CFE3B2',
              border: `1px solid ${theme.ink}`,
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: 12,
              fontWeight: 800,
              letterSpacing: '0.08em',
              color: theme.ink,
              marginBottom: 18,
            }}
          >
            [BUYER_INTENT // COMMENT]
          </div>

          <div
            style={{
              fontFamily: 'Be Vietnam Pro, sans-serif',
              fontSize: 42,
              fontWeight: 800,
              lineHeight: 1.24,
              color: theme.ink,
              marginBottom: 22,
            }}
          >
            Bạn mua máy để làm gì?
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              gap: 14,
            }}
          >
            <span
              style={{
                padding: '9px 16px',
                borderRadius: 10,
                backgroundColor: '#E7DDF5',
                border: `1.5px solid ${theme.ink}`,
                fontFamily: 'JetBrains Mono, monospace',
                fontSize: 14,
                fontWeight: 700,
                color: theme.ink,
              }}
            >
              01. WEB / OFFICE
            </span>
            <span
              style={{
                padding: '9px 16px',
                borderRadius: 10,
                backgroundColor: '#CFE3B2',
                border: `1.5px solid ${theme.ink}`,
                fontFamily: 'JetBrains Mono, monospace',
                fontSize: 14,
                fontWeight: 700,
                color: theme.ink,
              }}
            >
              02. LOCAL AI / PRO
            </span>
          </div>
        </div>
      </div>

      {/* PHASE 2: Minimalist Neural Signal Outro Lockup (Final ~2s) */}
      <div
        style={{
          position: 'absolute',
          inset: 28,
          opacity: outroOpacity,
          transform: `scale(${interpolate(outroSpring, [0, 1], [0.95, 1])})`,
          backgroundColor: theme.surface,
          border: `1.5px solid ${theme.ink}`,
          borderRadius: 20,
          boxShadow: `2.5px 3.5px 0 ${theme.ink}`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '32px 28px',
          gap: 20,
          backgroundImage:
            'linear-gradient(to right, rgba(221, 211, 197, 0.45) 1px, transparent 1px), linear-gradient(to bottom, rgba(221, 211, 197, 0.45) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      >
        <div
          style={{
            width: 148,
            height: 148,
            borderRadius: 20,
            overflow: 'hidden',
            border: `1.5px solid ${theme.ink}`,
            boxShadow: `2px 3px 0 ${theme.ink}`,
            backgroundColor: '#FFFFFF',
          }}
        >
          <Img
            src={logoSrc}
            alt={channel}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        </div>

        <div
          style={{
            padding: '7px 16px',
            borderRadius: 999,
            backgroundColor: '#CFE3B2',
            border: `1.5px solid ${theme.ink}`,
            boxShadow: `1.5px 2.5px 0 ${theme.ink}`,
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: 14,
            fontWeight: 800,
            letterSpacing: '0.08em',
            color: theme.ink,
          }}
        >
          {epLabel}
        </div>

        <div
          style={{
            fontFamily: 'Be Vietnam Pro, sans-serif',
            fontSize: 38,
            fontWeight: 800,
            color: theme.ink,
            letterSpacing: '-0.02em',
          }}
        >
          {channel}
        </div>

        <div
          style={{
            fontFamily: 'Be Vietnam Pro, sans-serif',
            fontSize: 19,
            fontWeight: 600,
            color: 'rgba(29, 27, 24, 0.78)',
            textAlign: 'center',
          }}
        >
          Hiểu đúng phần cứng · Chọn máy đúng nhu cầu
        </div>
      </div>
    </div>
  );
};
