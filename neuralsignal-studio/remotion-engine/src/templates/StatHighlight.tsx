import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import type { TemplateProps } from '../types';
import { FONT_HEADING, FONT_MONO } from '../lib/fonts';
import { SafeZone } from '../components/SafeZone';
import { VisualMediaCard } from '../components/VisualMediaCard';
import { breathe, floatY, useResponsiveMetrics } from '../lib/layout';
import { getSurfaceEffectStyle, SurfaceEffectOverlay } from '../lib/surfaceEffects';

/**
 * StatHighlight — Bold KPI spotlight card with count-up animation,
 * concentric breathing ring pulse, and floating badge.
 */
export const StatHighlight: React.FC<TemplateProps> = ({ scene, style, subtitlesEnabled }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const m = useResponsiveMetrics(subtitlesEnabled);

  const vd = (scene.visual_data ?? {}) as {
    number?: number;
    prefix?: string;
    suffix?: string;
    label?: string;
    subtext?: string;
    badge?: string;
    image_src?: string;
  };
  const targetNum = vd.number ?? 80;
  const prefix = vd.prefix ?? '';
  const suffix = vd.suffix ?? '%';
  const label = vd.label ?? scene.on_screen_text ?? '';
  const subtext = vd.subtext ?? '';
  const badge = vd.badge ?? '';
  const mediaSrc = scene.media_src ?? vd.image_src;

  const countSpring = spring({ frame: frame - 6, fps, config: { damping: 24, stiffness: 55 } });
  const displayNum = Math.round(targetNum * countSpring);
  const cardPop = spring({ frame, fps, config: { damping: 18, stiffness: 75 } });
  const opacity = interpolate(frame, [0, 14], [0, 1], { extrapolateRight: 'clamp' });

  const ringScale1 = breathe(frame, 0.92, 1.14, 0.08);
  const ringOpacity1 = breathe(frame, 0.14, 0.36, 0.08);
  const ringScale2 = breathe(frame, 1.0, 1.24, 0.06, 1.4);
  const badgeBob = floatY(frame, 0.1, 4);

  return (
    <SafeZone justify="center" layout={scene.ui_layout} subtitlesEnabled={subtitlesEnabled}>
      <div
        style={{
          opacity,
          transform: `scale(${0.92 + 0.08 * cardPop})`,
          padding: m.isVertical ? 44 : 32,
          minHeight: m.isVertical ? 760 : 420,
          borderRadius: 28,
          ...getSurfaceEffectStyle(style, frame, {
            baseBg: style.surface,
            baseBorder: `2px solid ${style.ink}24`,
            baseShadow: `4px 6px 0 ${style.ink}22`,
            isFocused: true,
          }),
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          gap: m.isVertical ? 26 : 18,
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <SurfaceEffectOverlay style={style} frame={frame} seedOffset={60} />
        {/* Concentric pulsing rings */}
        <div
          style={{
            position: 'absolute',
            width: m.isVertical ? 460 : 320,
            height: m.isVertical ? 460 : 320,
            borderRadius: '50%',
            border: `2px solid ${style.accent}`,
            opacity: ringOpacity1,
            transform: `scale(${ringScale1})`,
            pointerEvents: 'none',
          }}
        />
        <div
          style={{
            position: 'absolute',
            width: m.isVertical ? 560 : 390,
            height: m.isVertical ? 560 : 390,
            borderRadius: '50%',
            border: `1.5px dashed ${style.accent}`,
            opacity: ringOpacity1 * 0.7,
            transform: `scale(${ringScale2})`,
            pointerEvents: 'none',
          }}
        />

        {mediaSrc && <VisualMediaCard src={mediaSrc} style={style} size="md" delayFrames={2} layout={scene.ui_layout} />}

        {scene.kicker && (
          <div
            style={{
              fontFamily: FONT_MONO,
              fontSize: m.kickerSize,
              fontWeight: 800,
              letterSpacing: 2.2,
              color: style.accent,
              zIndex: 1,
            }}
          >
            {scene.kicker}
          </div>
        )}

        <div
          style={{
            fontFamily: FONT_MONO,
            fontSize: m.statNumberSize,
            fontWeight: 800,
            lineHeight: 1,
            color: style.accent,
            textShadow: `0 0 36px ${style.accent}44`,
            zIndex: 1,
          }}
        >
          {prefix}
          {displayNum}
          {suffix}
        </div>

        <div
          style={{
            fontFamily: FONT_HEADING,
            fontSize: m.headingSize,
            fontWeight: 800,
            color: style.ink,
            lineHeight: 1.22,
            zIndex: 1,
          }}
        >
          {label}
        </div>

        {subtext && (
          <div
            style={{
              fontFamily: FONT_HEADING,
              fontSize: m.subtextSize,
              fontWeight: 400,
              color: `${style.ink}C0`,
              lineHeight: 1.45,
              maxWidth: '92%',
              zIndex: 1,
            }}
          >
            {subtext}
          </div>
        )}

        {badge && (
          <div
            style={{
              marginTop: 6,
              padding: m.isVertical ? '10px 22px' : '7px 16px',
              borderRadius: 999,
              backgroundColor: style.accent_soft,
              border: `1.5px solid ${style.ink}28`,
              fontFamily: FONT_MONO,
              fontSize: m.isVertical ? 18 : 14,
              fontWeight: 800,
              color: '#1D1B18',
              transform: `translateY(${badgeBob}px)`,
              zIndex: 1,
            }}
          >
            {badge}
          </div>
        )}
      </div>
    </SafeZone>
  );
};
