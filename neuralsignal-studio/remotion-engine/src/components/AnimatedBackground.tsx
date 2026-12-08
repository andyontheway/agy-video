import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import type { ResolvedStyle } from '../types';
import { breathe } from '../lib/layout';

interface AnimatedBackgroundProps {
  style: ResolvedStyle;
}

/**
 * AnimatedBackground — 6 pre-built continuous motion canvas backgrounds.
 * Driven purely by useCurrentFrame() for deterministic frame-accurate rendering.
 */
export const AnimatedBackground: React.FC<AnimatedBackgroundProps> = ({ style }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const preset = style.bg_preset ?? 'minimal_grid';
  const isLight = style.mode === 'light';

  const gridDriftX = (frame * 0.45) % 64;
  const gridDriftY = (frame * 0.30) % 64;
  const glowScale = breathe(frame, 0.94, 1.12, 0.045);
  const glowOpacity = breathe(frame, 0.12, 0.24, 0.055);

  if (preset === 'aurora_mesh') {
    const x1 = 15 + Math.sin(frame * 0.025) * 14;
    const y1 = 16 + Math.cos(frame * 0.020) * 10;
    const x2 = 75 + Math.cos(frame * 0.022) * 14;
    const y2 = 62 + Math.sin(frame * 0.028) * 12;
    const rot = frame * 0.18;

    return (
      <AbsoluteFill style={{ backgroundColor: style.background, overflow: 'hidden', pointerEvents: 'none' }}>
        {/* Flowing aurora blobs */}
        <div
          style={{
            position: 'absolute',
            left: `${x1 - 35}%`,
            top: `${y1 - 22}%`,
            width: width * 0.95,
            height: width * 0.95,
            borderRadius: '44% 56% 52% 48%',
            background: `radial-gradient(circle, ${style.accent}${isLight ? '38' : '4A'} 0%, transparent 68%)`,
            transform: `rotate(${rot}deg) scale(${breathe(frame, 0.96, 1.08, 0.04)})`,
            filter: 'blur(56px)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: `${x2 - 42}%`,
            top: `${y2 - 28}%`,
            width: width * 0.88,
            height: width * 0.88,
            borderRadius: '52% 48% 44% 56%',
            background: `radial-gradient(circle, ${style.accent_soft.slice(0, 7)}${isLight ? '55' : '44'} 0%, transparent 70%)`,
            transform: `rotate(${-rot * 0.7}deg) scale(${breathe(frame, 0.94, 1.10, 0.035)})`,
            filter: 'blur(64px)',
          }}
        />
        {/* Subtle micro grid */}
        <div
          style={{
            position: 'absolute',
            inset: -64,
            transform: `translate(${gridDriftX * 0.5}px, ${gridDriftY * 0.5}px)`,
            opacity: isLight ? 0.045 : 0.06,
            backgroundImage: `
              linear-gradient(${style.ink}33 1px, transparent 1px),
              linear-gradient(90deg, ${style.ink}33 1px, transparent 1px)
            `,
            backgroundSize: '72px 72px',
          }}
        />
      </AbsoluteFill>
    );
  }

  if (preset === 'cyber_matrix') {
    const scanY = ((frame * 5.2) % (height + 240)) - 120;
    const pulseAlpha = breathe(frame, 0.08, 0.18, 0.07);

    return (
      <AbsoluteFill style={{ backgroundColor: style.background, overflow: 'hidden', pointerEvents: 'none' }}>
        <div
          style={{
            position: 'absolute',
            inset: -48,
            transform: `translate(${(frame * 0.65) % 48}px, ${(frame * 0.45) % 48}px)`,
            opacity: isLight ? 0.07 : 0.11,
            backgroundImage: `
              linear-gradient(${style.accent}55 1px, transparent 1px),
              linear-gradient(90deg, ${style.accent}55 1px, transparent 1px)
            `,
            backgroundSize: '48px 48px',
          }}
        />
        {/* Radar sweep beam */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: scanY,
            height: 160,
            background: `linear-gradient(180deg, transparent 0%, ${style.accent}24 50%, transparent 100%)`,
          }}
        />
        {/* Corner radial glow */}
        <div
          style={{
            position: 'absolute',
            top: '22%',
            left: '12%',
            width: '76%',
            height: '46%',
            borderRadius: '50%',
            background: `radial-gradient(circle, ${style.accent}44 0%, transparent 72%)`,
            opacity: pulseAlpha,
            filter: 'blur(48px)',
          }}
        />
      </AbsoluteFill>
    );
  }

  if (preset === 'satin_waves') {
    const shift1 = Math.sin(frame * 0.03) * 12;
    const shift2 = Math.cos(frame * 0.024) * 14;
    const waveRot = -18 + Math.sin(frame * 0.02) * 5;

    return (
      <AbsoluteFill style={{ backgroundColor: style.background, overflow: 'hidden', pointerEvents: 'none' }}>
        <div
          style={{
            position: 'absolute',
            inset: '-25%',
            transform: `rotate(${waveRot}deg) translateY(${shift1}%)`,
            background: `linear-gradient(115deg, transparent 15%, ${style.accent}${isLight ? '1C' : '24'} 38%, ${style.ink}${isLight ? '0C' : '12'} 50%, ${style.accent_soft.slice(0, 7)}${isLight ? '24' : '26'} 66%, transparent 88%)`,
            filter: 'blur(26px)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: '-25%',
            transform: `rotate(${-waveRot * 0.8}deg) translateX(${shift2}%)`,
            background: `linear-gradient(135deg, transparent 22%, ${style.ink}${isLight ? '0A' : '10'} 48%, ${style.accent}1A 64%, transparent 86%)`,
            filter: 'blur(34px)',
          }}
        />
      </AbsoluteFill>
    );
  }

  if (preset === 'tactile_paper') {
    const diamondOffset = (frame * 0.35) % 56;
    return (
      <AbsoluteFill style={{ backgroundColor: style.background, overflow: 'hidden', pointerEvents: 'none' }}>
        {/* Isometric / Swiss hairline diamond pattern */}
        <div
          style={{
            position: 'absolute',
            inset: -56,
            transform: `translate(${diamondOffset}px, ${diamondOffset * 0.5}px)`,
            opacity: isLight ? 0.14 : 0.09,
            backgroundImage: `
              linear-gradient(30deg, ${style.ink}22 1px, transparent 1px),
              linear-gradient(150deg, ${style.ink}22 1px, transparent 1px)
            `,
            backgroundSize: '56px 32px',
          }}
        />
        {/* Subtle SVG paper grain */}
        <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: isLight ? 0.05 : 0.06 }}>
          <filter id="ns-paper-grain">
            <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="3" stitchTiles="stitch" />
          </filter>
          <rect width="100%" height="100%" filter="url(#ns-paper-grain)" />
        </svg>
        <div
          style={{
            position: 'absolute',
            top: '20%',
            left: '15%',
            width: '70%',
            height: '44%',
            borderRadius: '50%',
            background: `radial-gradient(circle, ${style.accent}33 0%, transparent 72%)`,
            opacity: glowOpacity,
            transform: `scale(${glowScale})`,
            filter: 'blur(48px)',
          }}
        />
      </AbsoluteFill>
    );
  }

  if (preset === 'bokeh_orbs') {
    const orbs = Array.from({ length: 10 }, (_, i) => {
      const seed = i + 1;
      const baseX = ((seed * 37) % 90) + 5;
      const baseY = ((seed * 53) % 90) + 5;
      const dx = Math.sin(frame * (0.015 + (i % 4) * 0.004) + seed) * 6;
      const dy = Math.cos(frame * (0.012 + (i % 3) * 0.005) + seed * 1.3) * 7;
      const size = 140 + (i % 5) * 55;
      const alpha = (isLight ? 0.16 : 0.22) + (i % 3) * 0.06;
      return { x: baseX + dx, y: baseY + dy, size, alpha, useSoft: i % 2 === 1 };
    });

    return (
      <AbsoluteFill style={{ backgroundColor: style.background, overflow: 'hidden', pointerEvents: 'none' }}>
        {orbs.map((o, i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: `${o.x}%`,
              top: `${o.y}%`,
              width: o.size,
              height: o.size,
              marginLeft: -o.size / 2,
              marginTop: -o.size / 2,
              borderRadius: '50%',
              background: `radial-gradient(circle, ${o.useSoft ? style.accent_soft.slice(0, 7) : style.accent} 0%, transparent 70%)`,
              opacity: o.alpha,
              filter: `blur(${16 + (i % 3) * 10}px)`,
            }}
          />
        ))}
      </AbsoluteFill>
    );
  }

  if (preset === 'orbital_antigravity') {
    const orbitRot1 = frame * 0.24;
    const orbitRot2 = -frame * 0.16;
    const orbitPulse = breathe(frame, 0.94, 1.06, 0.045);
    const softHex = style.accent_soft.slice(0, 7);

    return (
      <AbsoluteFill style={{ backgroundColor: style.background, overflow: 'hidden', pointerEvents: 'none' }}>
        {/* Deep orbital nebula glows */}
        <div
          style={{
            position: 'absolute',
            left: '-18%',
            top: '8%',
            width: width * 0.85,
            height: width * 0.85,
            borderRadius: '50%',
            background: `radial-gradient(circle, ${style.accent}36 0%, transparent 68%)`,
            transform: `scale(${orbitPulse})`,
            filter: 'blur(64px)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            right: '-20%',
            bottom: '12%',
            width: width * 0.82,
            height: width * 0.82,
            borderRadius: '50%',
            background: `radial-gradient(circle, #818CF838 0%, transparent 70%)`,
            transform: `scale(${breathe(frame, 0.95, 1.07, 0.035, 1.4)})`,
            filter: 'blur(68px)',
          }}
        />

        {/* Subtle upward-drifting space coordinate grid */}
        <div
          style={{
            position: 'absolute',
            inset: -72,
            transform: `translate(${(frame * 0.22) % 64}px, ${-((frame * 0.42) % 64)}px)`,
            opacity: isLight ? 0.05 : 0.075,
            backgroundImage: `
              linear-gradient(${style.accent}44 1px, transparent 1px),
              linear-gradient(90deg, ${style.accent}44 1px, transparent 1px)
            `,
            backgroundSize: '64px 64px',
          }}
        />

        {/* Concentric rotating Anti-Gravity orbital rings */}
        <svg
          viewBox={`0 0 ${width} ${height}`}
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0.48 }}
        >
          <g transform={`translate(${width * 0.5} ${height * 0.44}) rotate(${orbitRot1})`}>
            <ellipse
              cx="0"
              cy="0"
              rx={width * 0.48}
              ry={width * 0.24}
              fill="none"
              stroke={style.accent}
              strokeOpacity="0.45"
              strokeWidth="1.6"
              strokeDasharray="10 10"
            />
            <circle cx={width * 0.48} cy="0" r="5" fill={softHex} />
          </g>
          <g transform={`translate(${width * 0.5} ${height * 0.44}) rotate(${orbitRot2 - 28})`}>
            <ellipse
              cx="0"
              cy="0"
              rx={width * 0.36}
              ry={width * 0.16}
              fill="none"
              stroke={softHex}
              strokeOpacity="0.42"
              strokeWidth="1.4"
            />
            <circle cx={-width * 0.36} cy="0" r="4.5" fill={style.accent} />
          </g>
          <circle
            cx={width * 0.5}
            cy={height * 0.44}
            r={width * 0.56 * orbitPulse}
            fill="none"
            stroke="#818CF8"
            strokeOpacity="0.2"
            strokeWidth="1.2"
          />
        </svg>
      </AbsoluteFill>
    );
  }

  // Default: minimal_grid
  return (
    <AbsoluteFill style={{ backgroundColor: style.background, overflow: 'hidden', pointerEvents: 'none' }}>
      <div
        style={{
          position: 'absolute',
          inset: -64,
          transform: `translate(${gridDriftX}px, ${gridDriftY}px)`,
          opacity: isLight ? 0.055 : 0.075,
          backgroundImage: `
            linear-gradient(${style.ink}33 1px, transparent 1px),
            linear-gradient(90deg, ${style.ink}33 1px, transparent 1px)
          `,
          backgroundSize: '64px 64px',
        }}
      />
      <div
        style={{
          position: 'absolute',
          top: '18%',
          left: '15%',
          width: '70%',
          height: '48%',
          borderRadius: '50%',
          background: `radial-gradient(circle, ${style.accent}55 0%, transparent 70%)`,
          opacity: glowOpacity,
          transform: `scale(${glowScale})`,
          filter: 'blur(42px)',
        }}
      />
    </AbsoluteFill>
  );
};
