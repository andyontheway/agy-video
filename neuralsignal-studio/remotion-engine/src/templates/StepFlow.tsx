import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import type { TemplateProps } from '../types';
import { FONT_HEADING, FONT_MONO } from '../lib/fonts';
import { SafeZone } from '../components/SafeZone';
import { VisualMediaCard } from '../components/VisualMediaCard';
import { activeFocusIndex, breathe, useResponsiveMetrics, useSceneDurationFrames } from '../lib/layout';
import { getSurfaceEffectStyle, SurfaceEffectOverlay } from '../lib/surfaceEffects';

interface StepItem {
  step: string;
  title: string;
  desc: string;
}

/**
 * StepFlow — Sequential 3–4 step workflow connected by an animated vertical progress rail,
 * bold 9:16 cards, and progressive active-step focus spotlight.
 */
export const StepFlow: React.FC<TemplateProps> = ({ scene, style, subtitlesEnabled }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const durationInFrames = useSceneDurationFrames();
  const m = useResponsiveMetrics(subtitlesEnabled);

  const vd = (scene.visual_data ?? {}) as {
    title?: string;
    steps?: StepItem[];
    image_src?: string;
  };
  const flowTitle = vd.title ?? scene.on_screen_text ?? '';
  const steps = vd.steps ?? [];
  const mediaSrc = scene.media_src ?? vd.image_src;

  const headerOpacity = interpolate(frame, [0, 14], [0, 1], { extrapolateRight: 'clamp' });
  const railHeightPct = interpolate(frame, [10, 16 + Math.max(1, steps.length) * 14], [0, 100], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const focusedStep = activeFocusIndex(frame, durationInFrames, steps.length, 30);

  const badgeSize = m.isVertical ? 72 : 56;

  return (
    <SafeZone justify="center" layout={scene.ui_layout} subtitlesEnabled={subtitlesEnabled}>
      {/* Header */}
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
          {flowTitle && (
            <div
              style={{
                fontFamily: FONT_HEADING,
                fontSize: m.headingSize,
                fontWeight: 800,
                color: style.ink,
                lineHeight: 1.2,
              }}
            >
              {flowTitle}
            </div>
          )}
        </div>
      </div>

      {/* Vertical Connected Steps */}
      <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: m.isVertical ? 26 : 18 }}>
        {/* Connecting Vertical Rail */}
        {steps.length > 1 && (
          <div
            style={{
              position: 'absolute',
              left: Math.round(badgeSize / 2 - 2.5),
              top: Math.round(badgeSize / 2),
              bottom: Math.round(badgeSize / 2),
              width: 5,
              backgroundColor: `${style.ink}1C`,
              borderRadius: 3,
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: '100%',
                height: `${railHeightPct}%`,
                backgroundColor: style.accent,
              }}
            />
          </div>
        )}

        {steps.map((st, idx) => {
          const delay = 8 + idx * 12;
          const slide = spring({ frame: frame - delay, fps, config: { damping: 18, stiffness: 78 } });
          const x = interpolate(slide, [0, 1], [52, 0]);
          const op = interpolate(frame, [delay, delay + 10], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          const isLast = idx === steps.length - 1;
          const isFocused = idx === focusedStep && frame > 26;
          const cardScale = isFocused ? breathe(frame, 1.005, 1.02, 0.14) : 1;

          return (
            <div
              key={idx}
              style={{
                opacity: op,
                transform: `translateX(${x}px) scale(${cardScale})`,
                display: 'flex',
                alignItems: 'center',
                gap: m.isVertical ? 20 : 16,
              }}
            >
              {/* Step Badge */}
              <div
                style={{
                  width: badgeSize,
                  height: badgeSize,
                  borderRadius: 18,
                  backgroundColor: isFocused || isLast ? style.accent : style.accent_soft,
                  color: isFocused || isLast ? '#FFFFFF' : '#1D1B18',
                  border: `2px solid ${style.ink}2A`,
                  boxShadow: isFocused
                    ? `0 0 22px ${style.accent}66, 2px 3px 0 ${style.ink}22`
                    : `2px 3px 0 ${style.ink}20`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: FONT_MONO,
                  fontSize: m.isVertical ? 26 : 20,
                  fontWeight: 800,
                  flexShrink: 0,
                  zIndex: 1,
                }}
              >
                {st.step || String(idx + 1).padStart(2, '0')}
              </div>

              {/* Step Card */}
              <div
                style={{
                  flex: 1,
                  padding: m.cardPad,
                  borderRadius: 18,
                  ...getSurfaceEffectStyle(style, frame, {
                    baseBg: style.surface,
                    baseBorder: isFocused
                      ? `2.5px solid ${style.accent}`
                      : `1.5px solid ${isLast ? `${style.accent}88` : `${style.ink}1E`}`,
                    baseShadow: isFocused
                      ? `3px 5px 0 ${style.ink}22, 0 10px 24px ${style.accent}20`
                      : `2px 4px 0 ${style.ink}18`,
                    isFocused,
                  }),
                  position: 'relative',
                  overflow: 'hidden',
                }}
              >
                <SurfaceEffectOverlay style={style} frame={frame} seedOffset={idx + 30} />
                <div
                  style={{
                    fontFamily: FONT_HEADING,
                    fontSize: m.cardTitleSize,
                    fontWeight: 800,
                    color: isFocused ? style.accent : style.ink,
                    marginBottom: 8,
                    lineHeight: 1.25,
                  }}
                >
                  {st.title}
                </div>
                <div
                  style={{
                    fontFamily: FONT_HEADING,
                    fontSize: m.cardBodySize,
                    fontWeight: 400,
                    color: `${style.ink}CE`,
                    lineHeight: 1.42,
                  }}
                >
                  {st.desc}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </SafeZone>
  );
};
