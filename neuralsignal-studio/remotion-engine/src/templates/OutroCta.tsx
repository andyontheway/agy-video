import React from 'react';
import { useCurrentFrame, useVideoConfig, spring, interpolate, Img, staticFile } from 'remotion';
import type { TemplateProps } from '../types';
import { FONT_HEADING, FONT_MONO } from '../lib/fonts';
import { resolveImage } from '../lib/assets';
import { SafeZone } from '../components/SafeZone';
import { VisualMediaCard } from '../components/VisualMediaCard';
import { breathe, floatY, useResponsiveMetrics, useSceneDurationFrames } from '../lib/layout';
import { getSurfaceEffectStyle, SurfaceEffectOverlay } from '../lib/surfaceEffects';

/**
 * OutroCta — Closing CTA with bold 9:16 typography, breathing accent bar,
 * floating subtext pill, and crisp brand logo lockup.
 */
function isLightHex(hex: string): boolean {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return true;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.55;
}

export const OutroCta: React.FC<TemplateProps> = ({ scene, style, branding, subtitlesEnabled }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const durationInFrames = useSceneDurationFrames();
  const m = useResponsiveMetrics(subtitlesEnabled);

  const vd = (scene.visual_data ?? {}) as {
    cta_text?: string;
    cta_subtext?: string;
    show_logo?: boolean;
    episode_label?: string;
    image_src?: string;
  };
  const ctaText = vd.cta_text ?? scene.on_screen_text ?? '';
  const ctaSub = vd.cta_subtext ?? '';
  const showLogo = vd.show_logo ?? true;
  const episodeLabel = vd.episode_label ?? '';
  const mediaSrc = scene.media_src ?? vd.image_src;

  const fadeIn = interpolate(frame, [0, 18], [0, 1], { extrapolateRight: 'clamp' });
  const ctaScale = spring({ frame, fps, config: { damping: 16, stiffness: 68 } });
  const subBob = floatY(frame, 0.1, 4);
  const barPulse = breathe(frame, 0.9, 1.12, 0.1);

  // Logo appears cleanly in the last ~52 frames (or earlier if short scene)
  const outroStart = Math.max(12, durationInFrames - 56);
  const logoOpacity = interpolate(frame, [outroStart, outroStart + 18], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const logoY = interpolate(frame, [outroStart, outroStart + 18], [32, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const logoScale = frame > outroStart ? breathe(frame, 1.0, 1.03, 0.12) : 1;

  const lines = ctaText.split('\n');

  return (
    <SafeZone layout={scene.ui_layout} subtitlesEnabled={subtitlesEnabled}>
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          gap: m.isVertical ? 28 : 20,
        }}
      >
        {/* Outro Visual Card */}
        {mediaSrc && (
          <VisualMediaCard src={mediaSrc} style={style} size="md" delayFrames={2} layout={scene.ui_layout} />
        )}

        {/* CTA Text */}
        <div
          style={{
            opacity: fadeIn,
            transform: `scale(${0.9 + 0.1 * ctaScale})`,
            padding: m.isVertical ? '28px 24px' : '18px 20px',
            borderRadius: 24,
            ...getSurfaceEffectStyle(style, frame, {
              baseBg: style.surface,
              baseBorder: `2px solid ${style.ink}22`,
              baseShadow: `4px 6px 0 ${style.ink}1E`,
            }),
            position: 'relative',
            overflow: 'hidden',
            width: '100%',
          }}
        >
          <SurfaceEffectOverlay style={style} frame={frame} seedOffset={50} />
          {lines.map((line, i) => (
            <div
              key={i}
              style={{
                fontFamily: FONT_HEADING,
                fontSize: m.ctaTitleSize,
                fontWeight: 800,
                color: style.ink,
                lineHeight: 1.22,
              }}
            >
              {line}
            </div>
          ))}
        </div>

        {/* Subtext Pill */}
        {ctaSub && (
          <div
            style={{
              fontFamily: FONT_HEADING,
              fontSize: m.subtextSize + 2,
              fontWeight: 700,
              color: isLightHex(style.accent_soft) ? '#1D1B18' : '#F8FAFC',
              backgroundColor: style.accent_soft,
              border: `1.5px solid ${style.ink}28`,
              boxShadow: `2px 3px 0 ${style.ink}1C`,
              padding: m.isVertical ? '14px 28px' : '10px 22px',
              borderRadius: 999,
              opacity: fadeIn,
              transform: `translateY(${subBob}px)`,
            }}
          >
            {ctaSub}
          </div>
        )}

        {/* Accent line */}
        <div
          style={{
            width: interpolate(frame, [12, 32], [0, m.isVertical ? 260 : 180], { extrapolateRight: 'clamp' }) * barPulse,
            height: m.isVertical ? 5 : 3,
            backgroundColor: style.accent,
            borderRadius: 999,
          }}
        />

        {/* Logo / Episode label lockup */}
        {showLogo && (
          <div
            style={{
              opacity: logoOpacity,
              transform: `translateY(${logoY}px) scale(${logoScale})`,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 14,
            }}
          >
            {(() => {
              const safeLogo = resolveImage(branding?.logo_src);
              if (!safeLogo) return null;
              const logoUrl = /^https?:\/\//i.test(safeLogo) ? safeLogo : staticFile(safeLogo);
              return (
                <Img
                  src={logoUrl}
                  style={{
                    width: m.isVertical ? 116 : 84,
                    height: m.isVertical ? 116 : 84,
                    borderRadius: 24,
                    objectFit: 'cover',
                    border: `2.5px solid ${style.ink}28`,
                    boxShadow: `3px 5px 0 ${style.ink}22`,
                  }}
                />
              );
            })()}
            {episodeLabel && (
              <div
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: m.isVertical ? 18 : 14,
                  fontWeight: 800,
                  letterSpacing: 3,
                  color: `${style.ink}AA`,
                }}
              >
                {episodeLabel}
              </div>
            )}
          </div>
        )}
      </div>
    </SafeZone>
  );
};
