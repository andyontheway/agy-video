import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

interface GlassCardProps {
  children: React.ReactNode;
  delayFrames?: number;
  accentColor?: string;
  style?: React.CSSProperties;
  highlightBorder?: boolean;
}

export const GlassCard: React.FC<GlassCardProps> = ({
  children,
  delayFrames = 0,
  accentColor = '#E8B86D',
  style,
  highlightBorder = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const entrance = spring({
    frame: Math.max(0, frame - delayFrames),
    fps,
    config: { damping: 18, stiffness: 115, mass: 0.9 },
  });

  const translateY = interpolate(entrance, [0, 1], [24, 0]);
  const opacity = interpolate(entrance, [0, 1], [0, 1]);

  return (
    <div
      style={{
        position: 'relative',
        background:
          'linear-gradient(145deg, rgba(18, 28, 42, 0.78) 0%, rgba(10, 16, 25, 0.86) 100%)',
        backdropFilter: 'blur(18px)',
        WebkitBackdropFilter: 'blur(18px)',
        borderRadius: 20,
        border: highlightBorder
          ? `1.5px solid ${accentColor}88`
          : '1px solid rgba(255, 255, 255, 0.14)',
        boxShadow: highlightBorder
          ? `0 22px 48px rgba(0, 0, 0, 0.52), 0 0 28px ${accentColor}24`
          : '0 20px 44px rgba(0, 0, 0, 0.48)',
        padding: '22px 26px',
        opacity,
        transform: `translate3d(0, ${translateY}px, 0)`,
        overflow: 'hidden',
        ...style,
      }}
    >
      {/* Subtle top editorial highlight */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 24,
          right: 24,
          height: 1,
          background: `linear-gradient(90deg, transparent 0%, ${accentColor}77 50%, transparent 100%)`,
        }}
      />
      {children}
    </div>
  );
};
