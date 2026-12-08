import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import type { TemplateProps } from '../types';
import { FONT_HEADING, FONT_MONO } from '../lib/fonts';
import { SafeZone } from '../components/SafeZone';
import { VisualMediaCard } from '../components/VisualMediaCard';
import { activeFocusIndex, breathe, useResponsiveMetrics, useSceneDurationFrames } from '../lib/layout';
import { getSurfaceEffectStyle, SurfaceEffectOverlay } from '../lib/surfaceEffects';

interface PromptBlock {
  tag: string;
  color?: string;
  text: string;
}

/**
 * PromptTerminal — Animated terminal / prompt-builder window with large 9:16 blocks,
 * progressive active-block focus sweep, and blinking terminal cursor.
 */
export const PromptTerminal: React.FC<TemplateProps> = ({ scene, style, subtitlesEnabled }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const durationInFrames = useSceneDurationFrames();
  const m = useResponsiveMetrics(subtitlesEnabled);

  const vd = (scene.visual_data ?? {}) as {
    window_title?: string;
    blocks?: PromptBlock[];
    image_src?: string;
  };
  const windowTitle = vd.window_title ?? 'PROMPT_BUILDER // v1.0';
  const blocks = vd.blocks ?? [];
  const mediaSrc = scene.media_src ?? vd.image_src;

  const headerOpacity = interpolate(frame, [0, 12], [0, 1], { extrapolateRight: 'clamp' });
  const winPop = spring({ frame: frame - 3, fps, config: { damping: 18, stiffness: 80 } });

  const focusedIdx = activeFocusIndex(frame, durationInFrames, blocks.length, 32);
  const cursorOn = Math.floor(frame / 14) % 2 === 0;

  return (
    <SafeZone justify="center" layout={scene.ui_layout} subtitlesEnabled={subtitlesEnabled}>
      {/* Kicker & Title Row */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 20,
          marginBottom: m.headerGap,
          opacity: headerOpacity,
        }}
      >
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
          {scene.on_screen_text && (
            <div
              style={{
                fontFamily: FONT_HEADING,
                fontSize: m.headingSize,
                fontWeight: 800,
                color: style.ink,
                lineHeight: 1.18,
              }}
            >
              {scene.on_screen_text}
            </div>
          )}
        </div>
      </div>

      {/* Terminal Window */}
      <div
        style={{
          transform: `scale(${0.94 + 0.06 * winPop})`,
          opacity: headerOpacity,
          borderRadius: 22,
          ...getSurfaceEffectStyle(style, frame, {
            baseBg: style.surface,
            baseBorder: `2px solid ${style.ink}2A`,
            baseShadow: `4px 6px 0 ${style.ink}22`,
          }),
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <SurfaceEffectOverlay style={style} frame={frame} seedOffset={20} />
        {/* Window Top Chrome */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: m.isVertical ? '16px 22px' : '12px 18px',
            borderBottom: `1.5px solid ${style.ink}18`,
            backgroundColor: style.surface_alt,
          }}
        >
          <span style={{ width: 14, height: 14, borderRadius: '50%', backgroundColor: '#E06C58' }} />
          <span style={{ width: 14, height: 14, borderRadius: '50%', backgroundColor: '#E5B567' }} />
          <span style={{ width: 14, height: 14, borderRadius: '50%', backgroundColor: '#98C379' }} />
          <span
            style={{
              marginLeft: 12,
              fontFamily: FONT_MONO,
              fontSize: m.isVertical ? 16 : 13,
              fontWeight: 700,
              color: `${style.ink}AA`,
              letterSpacing: 1.2,
            }}
          >
            {windowTitle}
          </span>
        </div>

        {/* Prompt Blocks */}
        <div style={{ padding: m.cardPad, display: 'flex', flexDirection: 'column', gap: m.isVertical ? 18 : 14 }}>
          {blocks.map((block, idx) => {
            const delay = 8 + idx * 10;
            const slide = spring({ frame: frame - delay, fps, config: { damping: 18, stiffness: 80 } });
            const y = interpolate(slide, [0, 1], [34, 0]);
            const op = interpolate(frame, [delay, delay + 10], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            });
            const tagColor = block.color ?? style.accent_soft;
            const isActive = idx === focusedIdx && frame > 26;
            const activeScale = isActive ? breathe(frame, 1.005, 1.018, 0.14) : 1;

            return (
              <div
                key={idx}
                style={{
                  opacity: op,
                  transform: `translateY(${y}px) scale(${activeScale})`,
                  padding: m.isVertical ? 22 : 16,
                  borderRadius: 16,
                  backgroundColor: style.background,
                  border: isActive ? `2.5px solid ${style.accent}` : `1.5px solid ${style.ink}1C`,
                  boxShadow: isActive ? `0 8px 22px ${style.accent}24` : 'none',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span
                    style={{
                      fontFamily: FONT_MONO,
                      fontSize: m.isVertical ? 16 : 13,
                      fontWeight: 800,
                      letterSpacing: 1.5,
                      color: '#1D1B18',
                      backgroundColor: tagColor,
                      padding: m.isVertical ? '6px 14px' : '4px 10px',
                      borderRadius: 8,
                      border: '1.5px solid #1D1B1828',
                    }}
                  >
                    [{block.tag}]
                  </span>
                  <span
                    style={{
                      fontFamily: FONT_MONO,
                      fontSize: m.isVertical ? 15 : 12,
                      fontWeight: 700,
                      color: isActive ? style.accent : `${style.ink}66`,
                    }}
                  >
                    0{idx + 1}
                  </span>
                </div>
                <div
                  style={{
                    fontFamily: FONT_HEADING,
                    fontSize: m.cardBodySize,
                    fontWeight: 500,
                    color: style.ink,
                    lineHeight: 1.42,
                  }}
                >
                  {block.text}
                  {isActive && (
                    <span style={{ color: style.accent, fontFamily: FONT_MONO, opacity: cursorOn ? 1 : 0.15 }}>
                      {' '}
                      ▌
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </SafeZone>
  );
};
