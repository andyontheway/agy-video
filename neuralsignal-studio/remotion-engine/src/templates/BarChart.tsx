import React from 'react';
import { useCurrentFrame, useVideoConfig, spring, interpolate } from 'remotion';
import type { TemplateProps } from '../types';
import { FONT_HEADING, FONT_MONO } from '../lib/fonts';
import { SafeZone } from '../components/SafeZone';
import { VisualMediaCard } from '../components/VisualMediaCard';
import { activeFocusIndex, breathe, useResponsiveMetrics, useSceneDurationFrames } from '../lib/layout';
import { getSurfaceEffectStyle, SurfaceEffectOverlay } from '../lib/surfaceEffects';

interface BarItem {
  label: string;
  value: number;
  unit?: string;
  color?: string;
  note?: string;
}

/**
 * BarChart — Tall 9:16 horizontal comparison bars with animated spring fill,
 * continuous diagonal shimmer sweep, and progressive bar spotlight.
 */
export const BarChart: React.FC<TemplateProps> = ({ scene, style, subtitlesEnabled }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const durationInFrames = useSceneDurationFrames();
  const m = useResponsiveMetrics(subtitlesEnabled);

  const vd = (scene.visual_data ?? {}) as {
    chart_title?: string;
    title?: string;
    bars?: BarItem[];
    data?: BarItem[];
    unit?: string;
    max_value?: number;
    image_src?: string;
    image?: string;
  };
  const chartTitle = vd.chart_title ?? vd.title ?? scene.on_screen_text ?? '';
  const rawBars = vd.bars ?? vd.data ?? [];
  const bars = rawBars.map((b) => ({
    ...b,
    unit: b.unit ?? vd.unit ?? '',
  }));
  const maxVal = vd.max_value ?? Math.max(...bars.map((b) => b.value), 1);
  const isSparse = bars.length <= 4;
  const mediaSrc = scene.media_src ?? vd.image_src ?? vd.image;

  const headerOpacity = interpolate(frame, [0, 14], [0, 1], { extrapolateRight: 'clamp' });
  const focusedBar = activeFocusIndex(frame, durationInFrames, bars.length, 30);
  const shimmerPos = ((frame * 3.2) % 180) - 40;

  return (
    <SafeZone justify="center" layout={scene.ui_layout} subtitlesEnabled={subtitlesEnabled}>
      {/* Header row with optional visual badge */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 20,
          marginBottom: isSparse ? m.headerGap + 8 : m.headerGap,
          opacity: headerOpacity,
        }}
      >
        {mediaSrc && (
          <VisualMediaCard src={mediaSrc} style={style} size="sm" delayFrames={2} layout={scene.ui_layout} />
        )}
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
          <div
            style={{
              fontFamily: FONT_HEADING,
              fontSize: m.headingSize,
              fontWeight: 800,
              color: style.ink,
              lineHeight: 1.2,
            }}
          >
            {chartTitle}
          </div>
        </div>
      </div>

      {/* Bars */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: isSparse ? m.gap + 8 : m.gap,
          padding: m.cardPad,
          borderRadius: 22,
          ...getSurfaceEffectStyle(style, frame, {
            baseBg: style.surface,
            baseBorder: `1.5px solid ${style.ink}1E`,
            baseShadow: `3px 5px 0 ${style.ink}1C`,
          }),
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <SurfaceEffectOverlay style={style} frame={frame} seedOffset={3} />
        {bars.map((bar, idx) => {
          const delay = 8 + idx * 7;
          const growProgress = spring({
            frame: frame - delay,
            fps,
            config: { damping: 20, stiffness: 65 },
          });
          const widthPct = (bar.value / maxVal) * 100 * growProgress;
          const itemOpacity = interpolate(frame, [delay, delay + 10], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          const isFocused = idx === focusedBar && frame > 26;
          const barScale = isFocused ? breathe(frame, 1.005, 1.018, 0.14) : 1;

          return (
            <div key={idx} style={{ opacity: itemOpacity, transform: `scale(${barScale})` }}>
              {/* Label row */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'baseline',
                  marginBottom: 10,
                }}
              >
                <span
                  style={{
                    fontFamily: FONT_HEADING,
                    fontSize: m.cardTitleSize,
                    fontWeight: isFocused ? 800 : 700,
                    color: isFocused ? style.accent : style.ink,
                  }}
                >
                  {bar.label}
                </span>
                <span
                  style={{
                    fontFamily: FONT_MONO,
                    fontSize: m.cardTitleSize,
                    fontWeight: 800,
                    color: style.ink,
                  }}
                >
                  {(bar.value * growProgress).toFixed(1)}
                  {bar.unit ?? ''}
                </span>
              </div>
              {/* Bar */}
              <div
                style={{
                  width: '100%',
                  height: m.isVertical ? (isSparse ? 52 : 42) : isSparse ? 38 : 30,
                  backgroundColor: style.background,
                  borderRadius: 12,
                  overflow: 'hidden',
                  border: isFocused ? `2px solid ${style.accent}` : `1px solid ${style.ink}18`,
                  position: 'relative',
                }}
              >
                <div
                  style={{
                    width: `${widthPct}%`,
                    height: '100%',
                    backgroundColor: bar.color ?? style.accent,
                    borderRadius: 10,
                    position: 'relative',
                    overflow: 'hidden',
                  }}
                >
                  {/* Continuous deterministic shimmer sweep */}
                  <div
                    style={{
                      position: 'absolute',
                      top: 0,
                      bottom: 0,
                      left: `${shimmerPos}%`,
                      width: '32%',
                      background:
                        'linear-gradient(90deg, transparent, rgba(255,255,255,0.34), transparent)',
                      transform: 'skewX(-18deg)',
                    }}
                  />
                </div>
              </div>
              {/* Note */}
              {bar.note && (
                <div
                  style={{
                    fontFamily: FONT_MONO,
                    fontSize: m.isVertical ? 16 : 13,
                    color: `${style.ink}AA`,
                    marginTop: 6,
                  }}
                >
                  {bar.note}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </SafeZone>
  );
};
