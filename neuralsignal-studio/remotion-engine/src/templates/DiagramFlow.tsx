import React from 'react';
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import type { ResolvedStyle, TemplateProps } from '../types';
import { FONT_HEADING, FONT_MONO } from '../lib/fonts';
import { isSvgAsset, resolveImage } from '../lib/assets';
import { SafeZone } from '../components/SafeZone';
import { VisualMediaCard } from '../components/VisualMediaCard';
import {
  activeFocusIndex,
  breathe,
  useResponsiveMetrics,
  useSceneDurationFrames,
  type ResponsiveMetrics,
} from '../lib/layout';
import { getSurfaceEffectStyle, SurfaceEffectOverlay } from '../lib/surfaceEffects';

interface DiagramNode {
  id?: string;
  tag?: string;
  title: string;
  desc?: string;
  code_pill?: string;
  image_src?: string;
  color?: string;
}

interface VectorPoint {
  label: string;
  coords: string;
  x: number; // 0..100 inside plot
  y: number; // 0..100 inside plot
  highlight?: boolean;
}

interface DiagramVisualData {
  title?: string;
  layout?: 'vertical_flow' | 'loop_cycle' | 'vector_space';
  nodes?: DiagramNode[];
  loop_label?: string;
  vector_points?: VectorPoint[];
  similarity_badge?: string;
  distance_badge?: string;
  image_src?: string;
}

/**
 * DiagramFlow — Animated architecture diagrams, semantic vector plots,
 * and closed feedback loops scaled for 9:16 mobile comprehension.
 */
export const DiagramFlow: React.FC<TemplateProps> = ({ scene, style, subtitlesEnabled }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const durationInFrames = useSceneDurationFrames();
  const m = useResponsiveMetrics(subtitlesEnabled);

  const vd = (scene.visual_data ?? {}) as DiagramVisualData;
  const title = vd.title ?? scene.on_screen_text ?? '';
  const layout = vd.layout ?? 'vertical_flow';
  const nodes = vd.nodes ?? [];
  const mediaSrc = scene.media_src ?? vd.image_src;

  const headerOpacity = interpolate(frame, [0, 14], [0, 1], { extrapolateRight: 'clamp' });
  const focusedIdx = activeFocusIndex(frame, durationInFrames, Math.max(1, nodes.length), 24);

  return (
    <SafeZone justify="center" layout={scene.ui_layout} subtitlesEnabled={subtitlesEnabled}>
      {/* Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 20,
          marginBottom: m.isVertical ? 26 : 18,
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
          {title && (
            <div
              style={{
                fontFamily: FONT_HEADING,
                fontSize: m.headingSize,
                fontWeight: 800,
                color: style.ink,
                lineHeight: 1.18,
              }}
            >
              {title}
            </div>
          )}
        </div>
      </div>

      {layout === 'vector_space' ? (
        <VectorSpaceDiagram vd={vd} nodes={nodes} style={style} frame={frame} fps={fps} focusedIdx={focusedIdx} m={m} />
      ) : (
        <FlowNodesDiagram
          nodes={nodes}
          loopLabel={vd.loop_label ?? (layout === 'loop_cycle' ? '↺ LẶP LẠI CHO TỚI KHI XONG' : undefined)}
          style={style}
          frame={frame}
          fps={fps}
          focusedIdx={focusedIdx}
          m={m}
        />
      )}
    </SafeZone>
  );
};

const FlowNodesDiagram: React.FC<{
  nodes: DiagramNode[];
  loopLabel?: string;
  style: ResolvedStyle;
  frame: number;
  fps: number;
  focusedIdx: number;
  m: ResponsiveMetrics;
}> = ({ nodes, loopLabel, style, frame, fps, focusedIdx, m }) => {
  const pulsePos = ((frame * 0.04) % 1);

  return (
    <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'stretch', gap: 0 }}>
      {nodes.map((node, idx) => {
        const delay = 6 + idx * 10;
        const pop = spring({ frame: frame - delay, fps, config: { damping: 18, stiffness: 85 } });
        const y = interpolate(pop, [0, 1], [34, 0]);
        const op = interpolate(frame, [delay, delay + 10], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });
        const isFocused = idx === focusedIdx && frame > 20;
        const scale = isFocused ? breathe(frame, 1.005, 1.022, 0.14) : 1;
        const badgeColor = node.color ?? (idx === nodes.length - 1 ? style.accent_soft : style.surface_alt);

        const safeIcon = resolveImage(node.image_src);
        const iconUrl = safeIcon
          ? /^https?:\/\//i.test(safeIcon)
            ? safeIcon
            : staticFile(safeIcon)
          : null;

        return (
          <React.Fragment key={idx}>
            <div
              style={{
                opacity: op,
                transform: `translateY(${y}px) scale(${scale})`,
                padding: m.isVertical ? '22px 24px' : '16px 18px',
                borderRadius: 20,
                ...getSurfaceEffectStyle(style, frame, {
                  baseBg: style.surface,
                  baseBorder: isFocused ? `2.5px solid ${style.accent}` : `1.5px solid ${style.ink}22`,
                  baseShadow: isFocused
                    ? `3px 5px 0 ${style.ink}22, 0 10px 26px ${style.accent}24`
                    : `2px 4px 0 ${style.ink}18`,
                  isFocused,
                }),
                position: 'relative',
                overflow: 'hidden',
                display: 'flex',
                alignItems: 'center',
                gap: 18,
              }}
            >
              <SurfaceEffectOverlay style={style} frame={frame} seedOffset={idx + 70} />
              {iconUrl && (
                <div
                  style={{
                    width: m.isVertical ? 76 : 56,
                    height: m.isVertical ? 76 : 56,
                    borderRadius: 16,
                    backgroundColor: badgeColor,
                    border: `1.5px solid ${style.ink}24`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: 12,
                    flexShrink: 0,
                    position: 'relative',
                    zIndex: 1,
                  }}
                >
                  <Img
                    src={iconUrl}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: isSvgAsset(safeIcon ?? '') ? 'contain' : 'cover',
                    }}
                  />
                </div>
              )}

              <div style={{ flex: 1, position: 'relative', zIndex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                  {node.tag && (
                    <span
                      style={{
                        fontFamily: FONT_MONO,
                        fontSize: m.isVertical ? 15 : 12,
                        fontWeight: 800,
                        letterSpacing: 1.2,
                        padding: '3px 10px',
                        borderRadius: 7,
                        backgroundColor: isFocused ? style.accent : `${style.ink}14`,
                        color: isFocused ? '#FFFFFF' : style.ink,
                      }}
                    >
                      {node.tag}
                    </span>
                  )}
                  <span
                    style={{
                      fontFamily: FONT_HEADING,
                      fontSize: m.cardTitleSize,
                      fontWeight: 800,
                      color: isFocused ? style.accent : style.ink,
                      lineHeight: 1.2,
                    }}
                  >
                    {node.title}
                  </span>
                </div>

                {node.desc && (
                  <div
                    style={{
                      fontFamily: FONT_HEADING,
                      fontSize: m.cardBodySize - 1,
                      color: `${style.ink}CC`,
                      lineHeight: 1.38,
                    }}
                  >
                    {node.desc}
                  </div>
                )}

                {node.code_pill && (
                  <div
                    style={{
                      marginTop: 10,
                      fontFamily: FONT_MONO,
                      fontSize: m.isVertical ? 17 : 14,
                      fontWeight: 700,
                      color: style.ink,
                      backgroundColor: `${style.accent_soft}88`,
                      border: `1.5px solid ${style.ink}24`,
                      borderRadius: 10,
                      padding: '8px 12px',
                    }}
                  >
                    {node.code_pill}
                  </div>
                )}
              </div>
            </div>

            {/* Animated Connector Arrow between Nodes */}
            {idx < nodes.length - 1 && (
              <div
                style={{
                  height: m.isVertical ? 44 : 32,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  position: 'relative',
                }}
              >
                <div
                  style={{
                    width: 4,
                    height: '100%',
                    backgroundColor: `${style.accent}44`,
                    borderRadius: 2,
                    position: 'relative',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      position: 'absolute',
                      left: -3,
                      top: `${pulsePos * 85}%`,
                      width: 10,
                      height: 12,
                      borderRadius: '50%',
                      backgroundColor: style.accent,
                      boxShadow: `0 0 12px ${style.accent}`,
                    }}
                  />
                </div>
                <div
                  style={{
                    position: 'absolute',
                    bottom: -2,
                    fontFamily: FONT_MONO,
                    fontSize: m.isVertical ? 20 : 16,
                    fontWeight: 900,
                    color: style.accent,
                  }}
                >
                  ▼
                </div>
              </div>
            )}
          </React.Fragment>
        );
      })}

      {/* Return Feedback Loop Pill */}
      {loopLabel && (
        <div
          style={{
            marginTop: m.isVertical ? 20 : 14,
            alignSelf: 'center',
            padding: m.isVertical ? '10px 22px' : '7px 16px',
            borderRadius: 999,
            backgroundColor: `${style.accent}1C`,
            border: `2px dashed ${style.accent}`,
            fontFamily: FONT_MONO,
            fontSize: m.isVertical ? 17 : 13,
            fontWeight: 800,
            color: style.accent,
            letterSpacing: 1.2,
            transform: `scale(${breathe(frame, 0.98, 1.03, 0.12)})`,
          }}
        >
          {loopLabel}
        </div>
      )}
    </div>
  );
};

const VectorSpaceDiagram: React.FC<{
  vd: DiagramVisualData;
  nodes: DiagramNode[];
  style: ResolvedStyle;
  frame: number;
  fps: number;
  focusedIdx: number;
  m: ResponsiveMetrics;
}> = ({ vd, nodes, style, frame, fps, focusedIdx, m }) => {
  const points = vd.vector_points ?? [
    { label: '🐶 Con chó', coords: '[0.82, 0.91]', x: 64, y: 28, highlight: true },
    { label: '🐱 Con mèo', coords: '[0.79, 0.87]', x: 75, y: 39, highlight: true },
    { label: '🛵 Xe máy', coords: '[0.16, 0.22]', x: 24, y: 74, highlight: false },
  ];

  const haloScale = breathe(frame, 0.95, 1.08, 0.09);
  const plotOp = interpolate(frame, [4, 18], [0, 1], { extrapolateRight: 'clamp' });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: m.isVertical ? 22 : 16 }}>
      {/* Semantic 2D Coordinate Canvas */}
      <div
        style={{
          opacity: plotOp,
          height: m.isVertical ? 430 : 280,
          borderRadius: 24,
          padding: 24,
          ...getSurfaceEffectStyle(style, frame, {
            baseBg: style.surface,
            baseBorder: `2px solid ${style.ink}24`,
            baseShadow: `3px 5px 0 ${style.ink}1C`,
          }),
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <SurfaceEffectOverlay style={style} frame={frame} seedOffset={85} />

        {/* Plot grid + axes */}
        <div
          style={{
            position: 'relative',
            width: '100%',
            height: '100%',
            borderLeft: `3px solid ${style.ink}55`,
            borderBottom: `3px solid ${style.ink}55`,
            backgroundImage: `
              linear-gradient(${style.ink}12 1px, transparent 1px),
              linear-gradient(90deg, ${style.ink}12 1px, transparent 1px)
            `,
            backgroundSize: '48px 48px',
          }}
        >
          {/* Axis labels */}
          <span
            style={{
              position: 'absolute',
              top: 8,
              left: 12,
              fontFamily: FONT_MONO,
              fontSize: 15,
              fontWeight: 700,
              color: `${style.ink}88`,
            }}
          >
            VECTOR SPACE (Ý NGHĨA)
          </span>

          {/* Similarity cluster halo */}
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: '12%',
              width: m.isVertical ? 320 : 220,
              height: m.isVertical ? 220 : 150,
              borderRadius: '50%',
              backgroundColor: `${style.accent_soft}55`,
              border: `2px dashed ${style.accent}`,
              transform: `scale(${haloScale})`,
            }}
          />

          {/* Similarity badge */}
          <div
            style={{
              position: 'absolute',
              right: 16,
              top: 14,
              fontFamily: FONT_MONO,
              fontSize: m.isVertical ? 16 : 13,
              fontWeight: 800,
              padding: '6px 12px',
              borderRadius: 999,
              backgroundColor: style.accent,
              color: '#FFFFFF',
            }}
          >
            {vd.similarity_badge ?? 'GẦN NHAU • 0.94'}
          </div>

          <div
            style={{
              position: 'absolute',
              left: 18,
              bottom: 16,
              fontFamily: FONT_MONO,
              fontSize: m.isVertical ? 15 : 12,
              fontWeight: 700,
              padding: '5px 10px',
              borderRadius: 8,
              backgroundColor: `${style.ink}12`,
              color: `${style.ink}AA`,
            }}
          >
            {vd.distance_badge ?? 'KHÁC NGHĨA • 0.18'}
          </div>

          {/* Vector Points */}
          {points.map((pt, idx) => {
            const pSpring = spring({ frame: frame - (10 + idx * 8), fps, config: { damping: 14, stiffness: 90 } });
            return (
              <div
                key={idx}
                style={{
                  position: 'absolute',
                  left: `${pt.x}%`,
                  top: `${pt.y}%`,
                  transform: `translate(-50%, -50%) scale(${pSpring})`,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <div
                  style={{
                    width: 20,
                    height: 20,
                    borderRadius: '50%',
                    backgroundColor: pt.highlight ? style.accent : style.ink,
                    border: '3px solid #FFFFFF',
                    boxShadow: pt.highlight ? `0 0 18px ${style.accent}` : `0 2px 6px ${style.ink}44`,
                  }}
                />
                <div
                  style={{
                    padding: '6px 12px',
                    borderRadius: 10,
                    backgroundColor: pt.highlight ? '#FFFFFF' : style.surface_alt,
                    border: `1.5px solid ${pt.highlight ? style.accent : `${style.ink}33`}`,
                    boxShadow: `2px 3px 0 ${style.ink}18`,
                    textAlign: 'center',
                    whiteSpace: 'nowrap',
                  }}
                >
                  <div style={{ fontFamily: FONT_HEADING, fontSize: m.isVertical ? 20 : 16, fontWeight: 800, color: '#1D1B18' }}>
                    {pt.label}
                  </div>
                  <div style={{ fontFamily: FONT_MONO, fontSize: m.isVertical ? 14 : 11, fontWeight: 700, color: pt.highlight ? style.accent : '#555' }}>
                    {pt.coords}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Explanatory Step Cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: m.isVertical ? 14 : 10 }}>
        {nodes.map((node, idx) => {
          const isFocused = idx === focusedIdx && frame > 20;
          return (
            <div
              key={idx}
              style={{
                padding: m.isVertical ? '18px 22px' : '14px 16px',
                borderRadius: 18,
                ...getSurfaceEffectStyle(style, frame, {
                  baseBg: style.surface,
                  baseBorder: isFocused ? `2.5px solid ${style.accent}` : `1.5px solid ${style.ink}1E`,
                  baseShadow: `2px 4px 0 ${style.ink}18`,
                  isFocused,
                }),
                position: 'relative',
                overflow: 'hidden',
              }}
            >
              <SurfaceEffectOverlay style={style} frame={frame} seedOffset={idx + 90} />
              <div style={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', gap: 12 }}>
                {node.tag && (
                  <span
                    style={{
                      fontFamily: FONT_MONO,
                      fontSize: 15,
                      fontWeight: 800,
                      padding: '4px 10px',
                      borderRadius: 8,
                      backgroundColor: isFocused ? style.accent : style.accent_soft,
                      color: isFocused ? '#FFFFFF' : '#1D1B18',
                    }}
                  >
                    {node.tag}
                  </span>
                )}
                <div>
                  <div style={{ fontFamily: FONT_HEADING, fontSize: m.cardTitleSize - 1, fontWeight: 800, color: style.ink }}>
                    {node.title}
                  </div>
                  {node.desc && (
                    <div style={{ fontFamily: FONT_HEADING, fontSize: m.cardBodySize - 2, color: `${style.ink}C8`, marginTop: 2 }}>
                      {node.desc}
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
