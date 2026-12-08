import React from 'react';
import {
  AbsoluteFill,
  Img,
  OffthreadVideo,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { MediaAsset } from '../types/episode';

interface SmartBackgroundProps {
  media: MediaAsset | null;
  sceneIndex: number;
  accentColor?: string;
  isVertical: boolean;
}

export const SmartBackground: React.FC<SmartBackgroundProps> = ({
  media,
  sceneIndex,
  accentColor = '#E8B86D',
  isVertical,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const progress = interpolate(frame, [0, Math.max(1, durationInFrames)], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  if (media) {
    const scale = interpolate(progress, [0, 1], [1.02, 1.12]);
    const panDirection = sceneIndex % 2 === 0 ? 1 : -1;
    const translateX = interpolate(progress, [0, 1], [-14 * panDirection, 14 * panDirection]);
    const translateY = interpolate(progress, [0, 1], [8, -10]);

    return (
      <AbsoluteFill style={{ backgroundColor: '#070B10', overflow: 'hidden' }}>
        <AbsoluteFill
          style={{
            transform: `scale(${scale}) translate3d(${translateX}px, ${translateY}px, 0)`,
          }}
        >
          {media.type === 'video' ? (
            <OffthreadVideo
              src={staticFile(media.src)}
              muted
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
              }}
            />
          ) : (
            <Img
              src={staticFile(media.src)}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
              }}
            />
          )}
        </AbsoluteFill>
        {/* Dark documentary contrast scrim */}
        <AbsoluteFill
          style={{
            background:
              'linear-gradient(180deg, rgba(7,11,16,0.72) 0%, rgba(7,11,16,0.38) 45%, rgba(7,11,16,0.88) 100%)',
          }}
        />
        <AbsoluteFill
          style={{
            background:
              'radial-gradient(circle at 50% 40%, rgba(0,0,0,0) 35%, rgba(5,8,12,0.68) 100%)',
          }}
        />
      </AbsoluteFill>
    );
  }

  // Fallback: 3D-style animated topographic & mountain ridge environment
  const driftX = interpolate(progress, [0, 1], [0, -55]);
  const gridOffset = (frame * 1.4) % 80;
  const glowPulse = 0.24 + 0.08 * Math.sin(frame * 0.04);

  return (
    <AbsoluteFill
      style={{
        background:
          'linear-gradient(165deg, #06090F 0%, #0D1724 46%, #111F2E 75%, #070B10 100%)',
        overflow: 'hidden',
      }}
    >
      {/* Atmospheric warm editorial glow */}
      <div
        style={{
          position: 'absolute',
          top: isVertical ? '16%' : '12%',
          left: '50%',
          width: isVertical ? 760 : 980,
          height: isVertical ? 760 : 980,
          transform: 'translate(-50%, -35%)',
          borderRadius: '50%',
          background: `radial-gradient(circle, ${accentColor}${Math.round(glowPulse * 255)
            .toString(16)
            .padStart(2, '0')} 0%, rgba(232,184,109,0.04) 45%, rgba(0,0,0,0) 72%)`,
          filter: 'blur(12px)',
        }}
      />

      {/* 3D perspective terrain floor grid */}
      <div
        style={{
          position: 'absolute',
          left: '-20%',
          right: '-20%',
          bottom: isVertical ? '-6%' : '-14%',
          height: isVertical ? '48%' : '54%',
          perspective: '620px',
          overflow: 'hidden',
          opacity: 0.34,
        }}
      >
        <div
          style={{
            width: '100%',
            height: '200%',
            transform: `rotateX(68deg) translateY(${gridOffset}px)`,
            transformOrigin: 'center top',
            backgroundImage: `
              linear-gradient(to right, rgba(164, 198, 232, 0.22) 1px, transparent 1px),
              linear-gradient(to bottom, rgba(164, 198, 232, 0.22) 1px, transparent 1px)
            `,
            backgroundSize: '80px 80px',
            maskImage: 'linear-gradient(to bottom, transparent 0%, black 35%, black 85%, transparent 100%)',
            WebkitMaskImage:
              'linear-gradient(to bottom, transparent 0%, black 35%, black 85%, transparent 100%)',
          }}
        />
      </div>

      {/* Layered mountain silhouettes with subtle parallax */}
      <svg
        viewBox="0 0 1200 600"
        preserveAspectRatio="none"
        style={{
          position: 'absolute',
          bottom: 0,
          left: '-6%',
          width: '112%',
          height: isVertical ? '46%' : '56%',
          transform: `translateX(${driftX * 0.35}px)`,
          opacity: 0.72,
        }}
      >
        <defs>
          <linearGradient id={`ridgeBack-${sceneIndex}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1B2C40" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#080D14" stopOpacity="0.98" />
          </linearGradient>
          <linearGradient id={`ridgeFront-${sceneIndex}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#121E2D" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#06090F" stopOpacity="1" />
          </linearGradient>
        </defs>
        <path
          d="M0 440 L130 330 L260 370 L420 220 L570 295 L730 165 L900 280 L1050 230 L1200 320 L1200 600 L0 600 Z"
          fill={`url(#ridgeBack-${sceneIndex})`}
          stroke="rgba(232,184,109,0.22)"
          strokeWidth="1.5"
        />
        <path
          d="M0 490 L180 395 L340 435 L520 310 L680 375 L860 270 L1020 355 L1200 315 L1200 600 L0 600 Z"
          fill={`url(#ridgeFront-${sceneIndex})`}
          stroke="rgba(255,255,255,0.12)"
          strokeWidth="1.2"
        />
      </svg>

      {/* Subtle editorial contour arcs */}
      <svg
        viewBox="0 0 1000 1000"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          opacity: 0.18,
          transform: `translateX(${driftX * 0.2}px) scale(1.08)`,
        }}
      >
        {[0, 1, 2, 3, 4].map((ring) => {
          const r = 180 + ring * 95;
          return (
            <ellipse
              key={ring}
              cx={520 + ring * 18}
              cy={430 - ring * 12}
              rx={r * 1.25}
              ry={r * 0.72}
              fill="none"
              stroke={ring % 2 === 0 ? accentColor : '#88B4DC'}
              strokeWidth="1"
              strokeDasharray={ring % 2 === 0 ? '6 8' : undefined}
            />
          );
        })}
      </svg>

      {/* Vignette & subtle editorial framing lines */}
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(circle at 50% 45%, rgba(0,0,0,0) 40%, rgba(4,7,11,0.72) 100%)',
        }}
      />
    </AbsoluteFill>
  );
};
