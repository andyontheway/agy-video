import React from 'react';
import { useCurrentFrame, useVideoConfig, spring, interpolate, Img, staticFile } from 'remotion';
import type { ResolvedStyle, TemplateProps } from '../types';
import { FONT_HEADING, FONT_MONO } from '../lib/fonts';
import { isSvgAsset, resolveImage } from '../lib/assets';
import { SafeZone } from '../components/SafeZone';
import { activeFocusIndex, breathe, floatY, focusGlow, useResponsiveMetrics, useSceneDurationFrames, type ResponsiveMetrics } from '../lib/layout';
import { getSurfaceEffectStyle, SurfaceEffectOverlay } from '../lib/surfaceEffects';

interface SpecItem {
  key: string;
  value: string;
}
interface SideData {
  label?: string;
  title?: string;
  image_src?: string;
  image?: string;
  specs?: SpecItem[];
  items?: string[];
}

/**
 * ComparisonSplit — Two-column comparison with bold `scene.on_screen_text` headline,
 * tall 9:16-proportioned columns, floating badges, staggered items, and pulsing winner highlight.
 */
export const ComparisonSplit: React.FC<TemplateProps> = ({ scene, style, subtitlesEnabled }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const durationInFrames = useSceneDurationFrames();
  const m = useResponsiveMetrics(subtitlesEnabled);

  const vd = (scene.visual_data ?? {}) as {
    left?: SideData;
    right?: SideData;
    winner?: string;
    title?: string;
  };
  const left = vd.left ?? { label: 'A' };
  const right = vd.right ?? { label: 'B' };
  const winner = vd.winner ?? 'none';
  const headline = scene.on_screen_text ?? vd.title ?? '';

  const leftSlide = spring({ frame, fps, config: { damping: 18, stiffness: 85 } });
  const rightSlide = spring({ frame: frame - 6, fps, config: { damping: 18, stiffness: 85 } });
  const leftX = interpolate(leftSlide, [0, 1], [-180, 0]);
  const rightX = interpolate(rightSlide, [0, 1], [180, 0]);
  const opacity = interpolate(frame, [0, 14], [0, 1], { extrapolateRight: 'clamp' });
  const headerY = interpolate(frame, [0, 14], [22, 0], { extrapolateRight: 'clamp' });

  // Continuous alternating / progressive spotlight between left (0) and right (1)
  const focusSide = activeFocusIndex(frame, durationInFrames, 2, 24);

  return (
    <SafeZone justify="center" layout={scene.ui_layout} subtitlesEnabled={subtitlesEnabled}>
      {/* Header block: Kicker + Bold Comparison Headline */}
      <div
        style={{
          marginBottom: m.headerGap,
          opacity,
          transform: `translateY(${headerY}px)`,
        }}
      >
        {scene.kicker && (
          <div
            style={{
              display: 'inline-block',
              fontFamily: FONT_MONO,
              fontSize: m.kickerSize,
              fontWeight: 800,
              letterSpacing: 2,
              color: style.accent,
              backgroundColor: `${style.accent}18`,
              border: `1.5px solid ${style.accent}55`,
              padding: m.isVertical ? '7px 16px' : '5px 12px',
              borderRadius: 999,
              marginBottom: 14,
            }}
          >
            {scene.kicker}
          </div>
        )}

        {headline && (
          <div
            style={{
              fontFamily: FONT_HEADING,
              fontSize: m.comparisonTitleSize,
              fontWeight: 800,
              color: style.ink,
              lineHeight: 1.18,
              letterSpacing: -0.4,
            }}
          >
            {headline}
          </div>
        )}
      </div>

      {/* Two-column comparison with centered VS badge */}
      <div
        style={{
          position: 'relative',
          display: 'flex',
          alignItems: 'stretch',
          gap: m.isVertical ? 20 : 18,
          opacity,
          width: '100%',
        }}
      >
        {/* Left Column */}
        <div
          style={{
            flex: 1,
            transform: `translateX(${leftX}px)`,
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          {renderColumn(left, winner === 'left', focusSide === 0, style, frame, m, 0)}
        </div>

        {/* Center VS Kinetic Pill */}
        {(() => {
          const vsPop = spring({ frame: frame - 8, fps, config: { damping: 14, stiffness: 110 } });
          const vsPulse = breathe(frame, 0.96, 1.06, 0.12);
          return (
            <div
              style={{
                position: 'absolute',
                left: '50%',
                top: m.isVertical ? 94 : 68,
                transform: `translate(-50%, -50%) scale(${vsPop * vsPulse})`,
                zIndex: 8,
                width: m.isVertical ? 58 : 46,
                height: m.isVertical ? 58 : 46,
                borderRadius: '50%',
                backgroundColor: style.background,
                border: `2.5px solid ${style.accent}`,
                boxShadow: `0 0 22px ${style.accent}55`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: FONT_MONO,
                fontSize: m.isVertical ? 18 : 14,
                fontWeight: 900,
                color: style.accent,
                pointerEvents: 'none',
              }}
            >
              VS
            </div>
          );
        })()}

        {/* Right Column */}
        <div
          style={{
            flex: 1,
            transform: `translateX(${rightX}px)`,
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          {renderColumn(right, winner === 'right', focusSide === 1, style, frame, m, 1)}
        </div>
      </div>
    </SafeZone>
  );
};

function isLightHex(hex: string): boolean {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.62;
}

function renderColumn(
  side: SideData,
  isWinner: boolean,
  isFocused: boolean,
  style: ResolvedStyle,
  frame: number,
  m: ResponsiveMetrics,
  sideIndex: number,
) {
  const pulse = isWinner ? breathe(frame, 1.0, 1.022, 0.14) : isFocused ? 1.01 : 0.99;
  const winnerGlow = focusGlow(isWinner, frame);
  const iconBob = floatY(frame, 0.09, 5, sideIndex * 1.6);
  const borderColor = isWinner
    ? style.accent
    : isFocused
      ? `${style.ink}55`
      : `${style.ink}22`;

  const rowCount = (side.specs?.length ?? 0) + (side.items?.length ?? 0);
  const surfaceCss = getSurfaceEffectStyle(style, frame, {
    baseBg: style.surface,
    baseBorder: isWinner ? `3px solid ${borderColor}` : `1.5px solid ${borderColor}`,
    baseShadow: isWinner
      ? `3px 5px 0 ${style.ink}24, 0 10px 28px ${style.accent}${Math.round(winnerGlow * 55).toString(16).padStart(2, '0')}`
      : `2px 4px 0 ${style.ink}18`,
    isFocused: isWinner || isFocused,
  });

  return (
    <div
      style={{
        padding: m.cardPad,
        borderRadius: 20,
        ...surfaceCss,
        position: 'relative',
        overflow: 'hidden',
        flex: 1,
        minHeight: m.isVertical ? 540 : 320,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        transform: `scale(${pulse})`,
      }}
    >
      <SurfaceEffectOverlay style={style} frame={frame} seedOffset={sideIndex + 2} />
      <div style={{ position: 'relative', zIndex: 1 }}>
        {/* Column Header + Winner Pill */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 10,
            marginBottom: m.isVertical ? 22 : 16,
          }}
        >
          {isWinner && (
            <div
              style={{
                fontFamily: FONT_MONO,
                fontSize: m.isVertical ? 14 : 12,
                fontWeight: 800,
                letterSpacing: 1.5,
                padding: '4px 12px',
                borderRadius: 999,
                backgroundColor: style.accent,
                color: isLightHex(style.accent) ? '#1D1B18' : '#FFFFFF',
                boxShadow: `0 0 14px ${style.accent}66`,
              }}
            >
              ★ KHUYÊN DÙNG
            </div>
          )}

          <div
            style={{
              fontFamily: FONT_HEADING,
              fontSize: m.isVertical ? 27 : 21,
              fontWeight: 800,
              color: isWinner ? style.accent : style.ink,
              textAlign: 'center',
              lineHeight: 1.22,
            }}
          >
            {side.label ?? side.title}
          </div>
        </div>

        {/* Optional image / vector icon */}
        {(() => {
          const safeImg = resolveImage(side.image_src ?? side.image);
          if (!safeImg) return null;
          const srcUrl = /^https?:\/\//i.test(safeImg) ? safeImg : staticFile(safeImg);
          const svgMode = isSvgAsset(safeImg);
          return (
            <div
              style={{
                width: '100%',
                height: svgMode ? (m.isVertical ? 124 : 96) : m.isVertical ? 200 : 150,
                borderRadius: 14,
                overflow: 'hidden',
                marginBottom: m.isVertical ? 22 : 16,
                backgroundColor: svgMode ? style.background : 'transparent',
                border: `1.5px solid ${style.ink}18`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transform: `translateY(${iconBob}px)`,
              }}
            >
              <Img
                src={srcUrl}
                style={{
                  width: svgMode ? (m.isVertical ? 96 : 72) : '100%',
                  height: svgMode ? (m.isVertical ? 96 : 72) : '100%',
                  objectFit: svgMode ? 'contain' : 'cover',
                }}
              />
            </div>
          );
        })()}
      </div>

      {/* Specs / Items */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: m.isVertical ? 18 : 12, flex: 1, justifyContent: rowCount <= 3 ? 'space-evenly' : 'flex-start' }}>
        {(side.specs ?? []).map((spec, i) => {
          const itemDelay = 12 + sideIndex * 4 + i * 6;
          const itemOp = interpolate(frame, [itemDelay, itemDelay + 10], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          return (
            <div
              key={i}
              style={{
                opacity: itemOp,
                padding: m.isVertical ? '12px 14px' : '8px 12px',
                borderRadius: 12,
                backgroundColor: style.background,
                border: `1px solid ${style.ink}14`,
              }}
            >
              <div
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: m.isVertical ? 15 : 12,
                  fontWeight: 700,
                  color: `${style.ink}88`,
                  marginBottom: 4,
                  letterSpacing: 0.6,
                }}
              >
                {spec.key}
              </div>
              <div
                style={{
                  fontFamily: FONT_HEADING,
                  fontSize: m.cardBodySize,
                  fontWeight: 700,
                  color: style.ink,
                  lineHeight: 1.32,
                }}
              >
                {spec.value}
              </div>
            </div>
          );
        })}

        {(!side.specs || side.specs.length === 0) &&
          (side.items ?? []).map((item, i) => {
            const itemDelay = 12 + sideIndex * 4 + i * 7;
            const itemOp = interpolate(frame, [itemDelay, itemDelay + 10], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            });
            const itemY = interpolate(frame, [itemDelay, itemDelay + 10], [14, 0], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            });
            return (
              <div
                key={i}
                style={{
                  opacity: itemOp,
                  transform: `translateY(${itemY}px)`,
                  padding: m.isVertical ? '14px 16px' : '10px 12px',
                  borderRadius: 12,
                  backgroundColor: isWinner ? `${style.accent_soft}44` : style.background,
                  border: `1px solid ${isWinner ? `${style.accent}44` : `${style.ink}14`}`,
                  fontFamily: FONT_HEADING,
                  fontSize: m.cardBodySize,
                  fontWeight: 600,
                  color: style.ink,
                  lineHeight: 1.35,
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 8,
                }}
              >
                <span style={{ color: isWinner ? style.accent : `${style.ink}66`, fontWeight: 800 }}>
                  {isWinner ? '✓' : '•'}
                </span>
                <span>{item}</span>
              </div>
            );
          })}
      </div>
    </div>
  );
}
