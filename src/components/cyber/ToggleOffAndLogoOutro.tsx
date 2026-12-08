import React from 'react';
import { interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { EpisodeTheme } from '../../types/episode';

interface ToggleOffAndLogoOutroProps {
  theme: EpisodeTheme;
  durationInFrames: number;
  brandLogo?: string | null;
  brandBanner?: string | null;
  episodeNumber?: number;
  channel?: string;
  speed?: number;
}

export const ToggleOffAndLogoOutro: React.FC<ToggleOffAndLogoOutroProps> = ({
  theme,
  durationInFrames,
  brandLogo,
  brandBanner,
  episodeNumber = 2,
  channel = 'Neural Signal',
  speed = 1,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f = frame * speed;

  // Phase 2: Brand Lockup during final ~1.73 seconds (52 frames, synced with chimeOffset)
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
    config: { damping: 16, stiffness: 120 },
  });

  // Subtle glitch micro-offset at start of outro lockup
  const outroLocal = Math.max(0, frame - outroStart);
  const glitchAmp = interpolate(outroLocal, [0, 12], [6, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const glitchX = Math.sin(outroLocal * 3.4) * glitchAmp;

  // Phase 1 Toggle Slide ON -> OFF
  const toggleSlide = interpolate(f, [14, 48], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const isLocked = toggleSlide < 0.15;
  const shieldSpring = spring({
    frame: Math.max(0, Math.round(f - 44)),
    fps,
    config: { damping: 14, stiffness: 140 },
  });

  const radar1 = ((f - 42) % 45) / 45;
  const radar2 = ((f - 20) % 45) / 45;

  const logoSrc = staticFile(brandLogo || 'media/ep02/logo.jpg');
  const bannerSrc = staticFile(brandBanner || 'media/ep02/banner.jpg');
  const epLabel = `EP.${String(episodeNumber).padStart(2, '0')}`;

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        padding: 24,
        boxSizing: 'border-box',
      }}
    >
      {/* PHASE 1: Smooth Toggle OFF + Holographic Cyan Shield & Radar Lock */}
      <div
        style={{
          position: 'absolute',
          inset: 24,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          opacity: phase1Opacity,
        }}
      >
        {/* Toggle Switch Card */}
        <div
          style={{
            borderRadius: 18,
            backgroundColor: theme.surfaceAlt,
            border: `1.5px solid ${isLocked ? theme.accent : theme.accentSoft}`,
            padding: '20px 22px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            boxShadow: `0 0 24px ${isLocked ? theme.accent : theme.accentSoft}28`,
          }}
        >
          <div>
            <div
              style={{
                fontFamily: 'JetBrains Mono, monospace',
                fontSize: 12,
                fontWeight: 700,
                color: isLocked ? theme.accent : theme.accentSoft,
              }}
            >
              PRIVACY_SWITCH // MODEL_TRAINING
            </div>
            <div
              style={{
                fontFamily: 'Be Vietnam Pro, sans-serif',
                fontSize: 23,
                fontWeight: 800,
                color: theme.ink,
                marginTop: 4,
              }}
            >
              Cải thiện mô hình cho mọi người
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
            }}
          >
            <span
              style={{
                fontFamily: 'JetBrains Mono, monospace',
                fontSize: 14,
                fontWeight: 800,
                color: isLocked ? theme.accent : theme.accentSoft,
              }}
            >
              {isLocked ? 'OFF' : 'ON'}
            </span>
            <div
              style={{
                position: 'relative',
                width: 82,
                height: 42,
                borderRadius: 999,
                backgroundColor: isLocked ? `${theme.accent}22` : `${theme.accentSoft}33`,
                border: `2px solid ${isLocked ? theme.accent : theme.accentSoft}`,
                padding: 4,
                boxSizing: 'border-box',
              }}
            >
              <div
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: '50%',
                  backgroundColor: isLocked ? theme.accent : theme.accentSoft,
                  transform: `translateX(${toggleSlide * 40}px)`,
                  boxShadow: `0 0 14px ${isLocked ? theme.accent : theme.accentSoft}`,
                }}
              />
            </div>
          </div>
        </div>

        {/* Central Holographic Shield + Padlock + Radar Rings */}
        <div
          style={{
            position: 'relative',
            flex: 1,
            marginTop: 18,
            borderRadius: 20,
            backgroundColor: 'rgba(15, 23, 42, 0.92)',
            border: `1.5px solid ${theme.accent}66`,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
          }}
        >
          <svg viewBox="0 0 400 320" style={{ width: '100%', height: 440 }}>
            {/* Expanding Radar Pulse Rings */}
            {isLocked ? (
              <>
                <circle
                  cx="200"
                  cy="155"
                  r={52 + radar1 * 120}
                  fill="none"
                  stroke={theme.accent}
                  strokeWidth={2}
                  strokeOpacity={1 - radar1}
                />
                <circle
                  cx="200"
                  cy="155"
                  r={52 + radar2 * 120}
                  fill="none"
                  stroke={theme.accent}
                  strokeWidth={1.5}
                  strokeOpacity={1 - radar2}
                />
              </>
            ) : null}

            {/* Holographic Shield Path */}
            <g
              transform={`translate(200, 155) scale(${interpolate(shieldSpring, [0, 1], [0.85, 1.05])}) translate(-200, -155)`}
            >
              <path
                d="M 200 42 L 295 82 L 295 160 C 295 222 252 266 200 284 C 148 266 105 222 105 160 L 105 82 Z"
                fill={`${theme.accent}18`}
                stroke={theme.accent}
                strokeWidth={4}
              />
              {/* Padlock inside shield */}
              <path
                d="M 176 144 L 176 126 C 176 112 186 102 200 102 C 214 102 224 112 224 126 L 224 144"
                fill="none"
                stroke={theme.ink}
                strokeWidth={5}
                strokeLinecap="round"
              />
              <rect
                x="166"
                y="144"
                width="68"
                height="52"
                rx="10"
                fill="#050811"
                stroke={theme.accent}
                strokeWidth={3.5}
              />
              <circle cx="200" cy="166" r="6" fill={theme.accent} />
              <rect x="197" y="170" width="6" height="12" rx="3" fill={theme.accent} />
            </g>
          </svg>

          <div
            style={{
              padding: '8px 18px',
              borderRadius: 999,
              backgroundColor: `${theme.accent}1F`,
              border: `1px solid ${theme.accent}`,
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: 14,
              fontWeight: 800,
              color: theme.accent,
              letterSpacing: '0.08em',
            }}
          >
            SHIELD_ACTIVE // DATA_PROTECTED
          </div>
        </div>
      </div>

      {/* PHASE 2: Neural Signal Cyber Outro Lockup (Final ~2s) */}
      <div
        style={{
          position: 'absolute',
          inset: 18,
          borderRadius: 22,
          backgroundColor: '#050811',
          border: `2.5px solid ${theme.accent}`,
          boxShadow: `0 0 36px ${theme.accent}38`,
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 28,
          boxSizing: 'border-box',
          opacity: outroOpacity,
          transform: `translateX(${glitchX}px) scale(${interpolate(outroSpring, [0, 1], [0.94, 1])})`,
        }}
      >
        <img
          src={bannerSrc}
          alt="Neural Signal Banner"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            opacity: 0.34,
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'radial-gradient(circle at 50% 42%, rgba(5,8,17,0.35) 0%, rgba(5,8,17,0.94) 78%)',
          }}
        />

        {/* Cyber Framed Logo */}
        <div
          style={{
            position: 'relative',
            zIndex: 2,
            width: 190,
            height: 190,
            borderRadius: 34,
            padding: 8,
            backgroundColor: '#0F172A',
            border: `2.5px solid ${theme.accent}`,
            boxShadow: `0 0 32px ${theme.accent}66, ${glitchAmp}px 0 0 ${theme.accentSoft}`,
            marginBottom: 22,
            overflow: 'hidden',
          }}
        >
          <img
            src={logoSrc}
            alt="Neural Signal Logo"
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              borderRadius: 26,
            }}
          />
        </div>

        <div
          style={{
            position: 'relative',
            zIndex: 2,
            padding: '7px 18px',
            borderRadius: 999,
            backgroundColor: `${theme.accent}22`,
            border: `1.5px solid ${theme.accent}`,
            color: theme.accent,
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: 15,
            fontWeight: 800,
            letterSpacing: '0.12em',
            marginBottom: 14,
          }}
        >
          {epLabel} • {channel.toUpperCase()}
        </div>

        <div
          style={{
            position: 'relative',
            zIndex: 2,
            fontFamily: 'Be Vietnam Pro, sans-serif',
            fontSize: 34,
            fontWeight: 800,
            color: theme.ink,
            textAlign: 'center',
            textShadow: `0 0 18px ${theme.accent}44`,
          }}
        >
          {channel}
        </div>

        <div
          style={{
            position: 'relative',
            zIndex: 2,
            marginTop: 10,
            fontFamily: 'Be Vietnam Pro, sans-serif',
            fontSize: 19,
            fontWeight: 600,
            color: 'rgba(248, 250, 252, 0.85)',
            textAlign: 'center',
          }}
        >
          Lưu lại & Theo dõi để dùng AI an toàn hơn mỗi ngày
        </div>
      </div>
    </div>
  );
};
