import React, { useMemo } from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';

interface SakuraVFXProps {
  /** Particle density 0–1 */
  intensity?: number;
  /** Petal hex colour */
  color?: string;
}

/**
 * SakuraVFX — Canvas/CSS cherry-blossom petal overlay.
 * Driven purely by useCurrentFrame() — deterministic per-frame.
 */
export const SakuraVFX: React.FC<SakuraVFXProps> = ({
  intensity = 0.5,
  color = '#FFB7C5',
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const count = Math.floor(intensity * 35);

  const particles = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        x0: pseudoRandom(i * 3) * width,
        y0: pseudoRandom(i * 3 + 1) * height,
        size: 5 + pseudoRandom(i * 3 + 2) * 14,
        speed: 0.4 + pseudoRandom(i * 7) * 0.8,
        wobbleFreq: 0.015 + pseudoRandom(i * 11) * 0.015,
        wobbleAmp: 20 + pseudoRandom(i * 13) * 25,
        rotSpeed: (pseudoRandom(i * 17) - 0.5) * 3,
        phase: pseudoRandom(i * 19) * Math.PI * 2,
      })),
    [count, width, height],
  );

  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      {particles.map((p, i) => {
        const y = (p.y0 + frame * p.speed * 2.2) % (height + 60) - 30;
        const x = p.x0 + Math.sin(frame * p.wobbleFreq + p.phase) * p.wobbleAmp;
        const rot = frame * p.rotSpeed;
        const alpha = 0.25 + 0.35 * Math.sin(frame * 0.025 + p.phase);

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
              opacity: alpha,
              transform: `rotate(${rot}deg)`,
              filter: 'blur(0.5px)',
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/** Deterministic pseudo-random [0,1) from integer seed. */
function pseudoRandom(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}
