import React, { useMemo } from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import type { VfxPreset } from '../types';

interface StudioVFXProps {
  preset?: VfxPreset;
  intensity?: number;
  color?: string;
}

/**
 * StudioVFX — Multi-mode deterministic overlay particles/texture.
 * Supports: none, sakura, cyber_rain, bokeh_glow, film_grain.
 */
export const StudioVFX: React.FC<StudioVFXProps> = ({
  preset = 'none',
  intensity = 0.45,
  color = '#FFB7C5',
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  const count = Math.max(6, Math.floor(intensity * 34));
  const particles = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        x0: pseudoRandom(i * 3 + 1) * width,
        y0: pseudoRandom(i * 3 + 2) * height,
        size: 5 + pseudoRandom(i * 5 + 3) * 14,
        speed: 0.45 + pseudoRandom(i * 7 + 4) * 0.9,
        wobbleFreq: 0.015 + pseudoRandom(i * 11 + 5) * 0.016,
        wobbleAmp: 16 + pseudoRandom(i * 13 + 6) * 26,
        rotSpeed: (pseudoRandom(i * 17 + 7) - 0.5) * 3,
        phase: pseudoRandom(i * 19 + 8) * Math.PI * 2,
      })),
    [count, width, height],
  );

  if (preset === 'none' || intensity <= 0.01) {
    return null;
  }

  if (preset === 'sakura') {
    return (
      <AbsoluteFill style={{ pointerEvents: 'none' }}>
        {particles.map((p, i) => {
          const y = ((p.y0 + frame * p.speed * 2.2) % (height + 60)) - 30;
          const x = p.x0 + Math.sin(frame * p.wobbleFreq + p.phase) * p.wobbleAmp;
          const rot = frame * p.rotSpeed;
          const alpha = 0.24 + 0.34 * Math.sin(frame * 0.025 + p.phase);

          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: x,
                top: y,
                width: p.size,
                height: p.size * 0.7,
                borderRadius: '50% 0 50% 50%',
                backgroundColor: color,
                opacity: Math.max(0.08, alpha),
                transform: `rotate(${rot}deg)`,
                filter: 'blur(0.5px)',
              }}
            />
          );
        })}
      </AbsoluteFill>
    );
  }

  if (preset === 'cyber_rain') {
    return (
      <AbsoluteFill style={{ pointerEvents: 'none' }}>
        {particles.map((p, i) => {
          const y = ((p.y0 + frame * p.speed * 7.5) % (height + 120)) - 90;
          const streakLen = 28 + (i % 4) * 18;
          const alpha = (0.14 + 0.22 * Math.sin(frame * 0.05 + p.phase)) * Math.min(1, intensity * 1.3);

          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: p.x0,
                top: y,
                width: 2.2,
                height: streakLen,
                borderRadius: 2,
                background: `linear-gradient(180deg, transparent 0%, ${color} 100%)`,
                opacity: Math.max(0.06, alpha),
              }}
            />
          );
        })}
      </AbsoluteFill>
    );
  }

  if (preset === 'bokeh_glow') {
    return (
      <AbsoluteFill style={{ pointerEvents: 'none' }}>
        {particles.slice(0, Math.min(18, count)).map((p, i) => {
          const y = height - (((p.y0 + frame * p.speed * 1.1) % (height + 120)) - 60);
          const x = p.x0 + Math.cos(frame * p.wobbleFreq + p.phase) * p.wobbleAmp * 0.7;
          const size = 24 + (i % 5) * 18;
          const alpha = (0.10 + 0.14 * Math.sin(frame * 0.03 + p.phase)) * Math.min(1, intensity * 1.2);

          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: x,
                top: y,
                width: size,
                height: size,
                borderRadius: '50%',
                background: `radial-gradient(circle, ${color} 0%, transparent 72%)`,
                opacity: Math.max(0.05, alpha),
                filter: 'blur(3px)',
              }}
            />
          );
        })}
      </AbsoluteFill>
    );
  }

  if (preset === 'antigravity_float') {
    return (
      <AbsoluteFill style={{ pointerEvents: 'none' }}>
        {particles.map((p, i) => {
          const y = height - (((p.y0 + frame * p.speed * 2.8) % (height + 100)) - 50);
          const x = p.x0 + Math.sin(frame * p.wobbleFreq + p.phase) * p.wobbleAmp * 0.55;
          const isStreak = i % 3 === 0;
          const alpha = (0.18 + 0.28 * Math.sin(frame * 0.04 + p.phase)) * Math.min(1, intensity * 1.25);
          const dotColor = i % 2 === 0 ? color : '#A7F3D0';

          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: x,
                top: y,
                width: isStreak ? 2.5 : 4 + (i % 3) * 2.5,
                height: isStreak ? 18 + (i % 4) * 10 : 4 + (i % 3) * 2.5,
                borderRadius: isStreak ? 2 : '50%',
                background: isStreak
                  ? `linear-gradient(0deg, transparent 0%, ${dotColor} 100%)`
                  : dotColor,
                boxShadow: `0 0 10px ${dotColor}AA`,
                opacity: Math.max(0.08, alpha),
              }}
            />
          );
        })}
      </AbsoluteFill>
    );
  }

  // film_grain
  const jitterX = Math.round(Math.sin(frame * 1.7) * 14);
  const jitterY = Math.round(Math.cos(frame * 2.3) * 14);
  return (
    <AbsoluteFill style={{ pointerEvents: 'none', opacity: Math.min(0.18, intensity * 0.16) }}>
      <svg
        style={{
          position: 'absolute',
          inset: -20,
          width: '108%',
          height: '108%',
          transform: `translate(${jitterX}px, ${jitterY}px)`,
        }}
      >
        <filter id="ns-vfx-film-grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={frame % 12} />
        </filter>
        <rect width="100%" height="100%" filter="url(#ns-vfx-film-grain)" />
      </svg>
    </AbsoluteFill>
  );
};

function pseudoRandom(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}
