import React from 'react';
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import type { ResolvedStyle, SceneUILayout } from '../types';
import { isSvgAsset, resolveImage } from '../lib/assets';
import { breathe, floatY, useResponsiveMetrics } from '../lib/layout';
import { getSurfaceEffectStyle, SurfaceEffectOverlay } from '../lib/surfaceEffects';

interface VisualMediaCardProps {
  src?: string | null;
  style: ResolvedStyle;
  size?: 'sm' | 'md' | 'lg';
  delayFrames?: number;
  layout?: SceneUILayout;
}

/**
 * Framed image / vector icon card with safe 404 fallback, spring entrance,
 * and subtle continuous levitation + border glow.
 */
export const VisualMediaCard: React.FC<VisualMediaCardProps> = ({
  src,
  style,
  size = 'md',
  delayFrames = 4,
  layout,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const m = useResponsiveMetrics();

  const safePath = resolveImage(src);
  if (!safePath) return null;

  const isSvg = isSvgAsset(safePath);
  const url = /^https?:\/\//i.test(safePath) ? safePath : staticFile(safePath);

  const pop = spring({
    frame: frame - delayFrames,
    fps,
    config: { damping: 16, stiffness: 95 },
  });
  const opacity = interpolate(frame, [delayFrames, delayFrames + 12], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const dims =
    size === 'sm'
      ? { boxW: m.iconSm, boxH: m.iconSm, pad: Math.round(m.iconSm * 0.17), radius: 18 }
      : size === 'lg'
        ? {
            boxW: isSvg ? m.iconLg : m.isVertical ? 680 : 540,
            boxH: isSvg ? m.iconLg : m.isVertical ? 380 : 320,
            pad: isSvg ? Math.round(m.iconLg * 0.16) : 0,
            radius: 26,
          }
        : {
            boxW: isSvg ? m.iconMd : m.isVertical ? 480 : 360,
            boxH: isSvg ? m.iconMd : m.isVertical ? 280 : 220,
            pad: isSvg ? Math.round(m.iconMd * 0.17) : 0,
            radius: 22,
          };

  const mx = layout?.media_offset_x ?? 0;
  const my = layout?.media_offset_y ?? 0;
  const mScale = layout?.media_scale ?? 1;
  const bob = floatY(frame, 0.08, isSvg ? 5 : 3);
  const glowAlpha = Math.round(breathe(frame, 0.16, 0.34, 0.09) * 255)
    .toString(16)
    .padStart(2, '0');

  const surfaceCss = getSurfaceEffectStyle(style, frame, {
    baseBg: style.surface,
    baseBorder: `2px solid ${style.accent}${glowAlpha}`,
    baseShadow: `3px 5px 0 ${style.ink}20, 0 10px 26px ${style.accent}1A`,
  });

  return (
    <div
      style={{
        opacity,
        transform: `translate(${mx}px, ${my + bob}px) scale(${(0.86 + 0.14 * pop) * mScale})`,
        width: isSvg ? dims.boxW : '100%',
        maxWidth: dims.boxW,
        height: dims.boxH,
        padding: dims.pad,
        borderRadius: dims.radius,
        ...surfaceCss,
        position: 'relative',
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
      }}
    >
      <SurfaceEffectOverlay style={style} frame={frame} seedOffset={99} />
      <Img
        src={url}
        style={{
          width: '100%',
          height: '100%',
          objectFit: isSvg ? 'contain' : 'cover',
          position: 'relative',
          zIndex: 1,
        }}
      />
    </div>
  );
};
