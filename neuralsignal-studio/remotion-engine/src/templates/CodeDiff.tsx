import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import type { TemplateProps } from '../types';
import { FONT_HEADING, FONT_MONO } from '../lib/fonts';
import { SafeZone } from '../components/SafeZone';
import { VisualMediaCard } from '../components/VisualMediaCard';
import { breathe, floatY, useResponsiveMetrics } from '../lib/layout';
import { getSurfaceEffectStyle, SurfaceEffectOverlay } from '../lib/surfaceEffects';

/**
 * CodeDiff — Animated Before / After comparison cards with animated strikethrough sweep,
 * bouncing downward transformation arrow, and glowing After card.
 */
export const CodeDiff: React.FC<TemplateProps> = ({ scene, style, subtitlesEnabled }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const m = useResponsiveMetrics(subtitlesEnabled);

  const vd = (scene.visual_data ?? {}) as {
    title?: string;
    before_label?: string;
    before_text?: string;
    after_label?: string;
    after_text?: string;
    image_src?: string;
  };
  const title = vd.title ?? scene.on_screen_text ?? '';
  const beforeLabel = vd.before_label ?? 'TRƯỚC (CHƯA TỐI ƯU)';
  const beforeText = vd.before_text ?? '';
  const afterLabel = vd.after_label ?? 'SAU (CHUẨN XÁC)';
  const afterText = vd.after_text ?? '';
  const mediaSrc = scene.media_src ?? vd.image_src;

  const headerOpacity = interpolate(frame, [0, 12], [0, 1], { extrapolateRight: 'clamp' });
  const beforeSlide = spring({ frame: frame - 6, fps, config: { damping: 18, stiffness: 80 } });
  const afterSlide = spring({ frame: frame - 20, fps, config: { damping: 18, stiffness: 75 } });

  const strikePct = interpolate(frame, [18, 38], [0, 100], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const arrowY = floatY(frame, 0.16, 6);
  const afterScale = frame > 32 ? breathe(frame, 1.0, 1.015, 0.12) : 1;

  return (
    <SafeZone justify="center" layout={scene.ui_layout} subtitlesEnabled={subtitlesEnabled}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: m.headerGap, opacity: headerOpacity }}>
        {mediaSrc && <VisualMediaCard src={mediaSrc} style={style} size="sm" delayFrames={2} layout={scene.ui_layout} />}
        <div style={{ flex: 1 }}>
          {scene.kicker && (
            <div
              style={{
                fontFamily: FONT_MONO,
                fontSize: m.kickerSize,
                fontWeight: 800,
                letterSpacing: 2,
                color: style.accent,
                marginBottom: 8,
              }}
            >
              {scene.kicker}
            </div>
          )}
          {title && (
            <div
              style={{
                fontFamily: FONT_HEADING,
                fontSize: m.headingSize,
                fontWeight: 800,
                color: style.ink,
                lineHeight: 1.2,
              }}
            >
              {title}
            </div>
          )}
        </div>
      </div>

      {/* BEFORE CARD */}
      <div
        style={{
          opacity: interpolate(frame, [6, 16], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }),
          transform: `translateY(${interpolate(beforeSlide, [0, 1], [34, 0])}px)`,
          padding: m.cardPad,
          borderRadius: 18,
          ...getSurfaceEffectStyle(style, frame, {
            baseBg: style.surface,
            baseBorder: '2px solid #D0683A88',
            baseShadow: `3px 4px 0 ${style.ink}18`,
          }),
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <SurfaceEffectOverlay style={style} frame={frame} seedOffset={40} />
        <div
          style={{
            fontFamily: FONT_MONO,
            fontSize: m.isVertical ? 16 : 13,
            fontWeight: 800,
            letterSpacing: 1.5,
            color: '#D0683A',
            marginBottom: 12,
          }}
        >
          ✕ {beforeLabel}
        </div>
        <div style={{ position: 'relative', display: 'inline-block', width: '100%' }}>
          <div
            style={{
              fontFamily: FONT_MONO,
              fontSize: m.monoBodySize,
              color: `${style.ink}BB`,
              lineHeight: 1.48,
              whiteSpace: 'pre-wrap',
            }}
          >
            {beforeText}
          </div>
          {/* Animated strikethrough sweep */}
          <div
            style={{
              position: 'absolute',
              top: '50%',
              left: 0,
              width: `${strikePct}%`,
              height: 3,
              backgroundColor: '#D0683ACC',
              borderRadius: 2,
            }}
          />
        </div>
      </div>

      {/* Animated Transformation Arrow */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          padding: m.isVertical ? '16px 0' : '10px 0',
          opacity: interpolate(frame, [16, 26], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }),
          transform: `translateY(${arrowY}px)`,
        }}
      >
        <div
          style={{
            width: m.isVertical ? 52 : 40,
            height: m.isVertical ? 52 : 40,
            borderRadius: '50%',
            backgroundColor: style.accent,
            color: '#FFFFFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: FONT_MONO,
            fontSize: m.isVertical ? 26 : 20,
            fontWeight: 800,
            boxShadow: `0 0 18px ${style.accent}55`,
          }}
        >
          ↓
        </div>
      </div>

      {/* AFTER CARD */}
      <div
        style={{
          opacity: interpolate(frame, [20, 32], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }),
          transform: `translateY(${interpolate(afterSlide, [0, 1], [38, 0])}px) scale(${afterScale})`,
          padding: m.cardPad + 2,
          borderRadius: 18,
          ...getSurfaceEffectStyle(style, frame, {
            baseBg: style.accent_soft,
            baseBorder: '2.5px solid #1D1B18',
            baseShadow: '3px 5px 0 #1D1B18',
            isFocused: true,
          }),
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <SurfaceEffectOverlay style={style} frame={frame} seedOffset={41} />
        <div
          style={{
            fontFamily: FONT_MONO,
            fontSize: m.isVertical ? 16 : 13,
            fontWeight: 800,
            letterSpacing: 1.5,
            color: '#1D1B18',
            marginBottom: 12,
          }}
        >
          ✓ {afterLabel}
        </div>
        <div
          style={{
            fontFamily: FONT_MONO,
            fontSize: m.monoBodySize,
            fontWeight: 600,
            color: '#1D1B18',
            lineHeight: 1.5,
            whiteSpace: 'pre-wrap',
          }}
        >
          {afterText}
        </div>
      </div>
    </SafeZone>
  );
};
