import React from 'react';
import { useCurrentFrame, useVideoConfig, spring, interpolate } from 'remotion';
import type { TemplateProps } from '../types';
import { FONT_HEADING, FONT_MONO } from '../lib/fonts';
import { SafeZone } from '../components/SafeZone';
import { VisualMediaCard } from '../components/VisualMediaCard';
import { breathe, floatY, useResponsiveMetrics } from '../lib/layout';
import { getSurfaceEffectStyle, SurfaceEffectOverlay } from '../lib/surfaceEffects';

/**
 * HookTitle — Bold centered hero title with floating media, accent pill kicker,
 * highlight word glow, and continuous breathing underline motion.
 */
export const HookTitle: React.FC<TemplateProps> = ({ scene, style, subtitlesEnabled }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const m = useResponsiveMetrics(subtitlesEnabled);

  const vd = (scene.visual_data ?? {}) as {
    title?: string;
    highlight_words?: string[];
    image_src?: string;
  };
  const title = vd.title ?? scene.on_screen_text ?? scene.voiceover;
  const highlights = vd.highlight_words ?? [];
  const mediaSrc = scene.media_src ?? vd.image_src;

  const scaleIn = spring({ frame, fps, config: { damping: 16, stiffness: 88 } });
  const opacity = interpolate(frame, [0, 12], [0, 1], { extrapolateRight: 'clamp' });

  const kickerOpacity = interpolate(frame, [4, 16], [0, 1], { extrapolateRight: 'clamp' });
  const kickerY = interpolate(frame, [4, 16], [20, 0], { extrapolateRight: 'clamp' });

  const barBaseWidth = m.isVertical ? 420 : 320;
  const barEntry = interpolate(frame, [10, 28], [0, 1], { extrapolateRight: 'clamp' });
  const barPulse = breathe(frame, 0.92, 1.08, 0.1);
  const hlGlow = breathe(frame, 0.35, 0.75, 0.14);
  const subBarY = floatY(frame, 0.08, 3);

  const lines = title.split('\n');

  return (
    <SafeZone layout={scene.ui_layout} subtitlesEnabled={subtitlesEnabled}>
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          gap: m.isVertical ? 28 : 20,
        }}
      >
        {/* Hero Media / Icon Card */}
        {mediaSrc && (
          <div style={{ marginBottom: m.isVertical ? 8 : 4 }}>
            <VisualMediaCard src={mediaSrc} style={style} size="lg" delayFrames={2} layout={scene.ui_layout} />
          </div>
        )}

        {/* Kicker Pill */}
        {scene.kicker && (
          <div
            style={{
              fontFamily: FONT_MONO,
              fontSize: m.kickerSize,
              fontWeight: 800,
              letterSpacing: 2.2,
              color: style.accent,
              backgroundColor: `${style.accent}18`,
              border: `1.5px solid ${style.accent}55`,
              padding: m.isVertical ? '8px 18px' : '6px 14px',
              borderRadius: 999,
              opacity: kickerOpacity,
              transform: `translateY(${kickerY}px)`,
            }}
          >
            {scene.kicker}
          </div>
        )}

        {/* Main Title */}
        <div
          style={{
            opacity,
            transform: `scale(${0.88 + 0.12 * scaleIn})`,
            transformOrigin: 'left center',
            width: '100%',
          }}
        >
          {lines.map((line, li) => (
            <div
              key={li}
              style={{
                fontFamily: FONT_HEADING,
                fontSize: m.hookTitleSize,
                fontWeight: 800,
                lineHeight: 1.18,
                marginBottom: 8,
                color: style.ink,
                letterSpacing: -0.5,
              }}
            >
              {renderHighlightedLine(line, highlights, style.accent, hlGlow)}
            </div>
          ))}
        </div>

        {/* Subtitle / On-screen support strip if distinct from title */}
        {scene.on_screen_text &&
          scene.on_screen_text.trim().toLowerCase() !== title.replace(/\n/g, ' ').trim().toLowerCase() && (
            <div
              style={{
                fontFamily: FONT_HEADING,
                fontSize: m.subtextSize,
                fontWeight: 600,
                color: `${style.ink}CC`,
                lineHeight: 1.4,
                padding: m.isVertical ? '16px 22px' : '12px 18px',
                borderRadius: 14,
                ...getSurfaceEffectStyle(style, frame, {
                  baseBg: style.surface,
                  baseBorder: `1.5px solid ${style.ink}1A`,
                  baseShadow: `2px 3px 0 ${style.ink}18`,
                }),
                borderLeft: `5px solid ${style.accent}`,
                position: 'relative',
                overflow: 'hidden',
                opacity: interpolate(frame, [14, 26], [0, 1], { extrapolateRight: 'clamp' }),
              }}
            >
              <SurfaceEffectOverlay style={style} frame={frame} seedOffset={1} />
              <span style={{ position: 'relative', zIndex: 1 }}>{scene.on_screen_text}</span>
            </div>
          )}

        {/* Animated Accent Bar with kinetic travel spark */}
        <div
          style={{
            marginTop: 6,
            width: barBaseWidth * barEntry * barPulse,
            height: m.isVertical ? 7 : 5,
            backgroundColor: style.accent,
            borderRadius: 999,
            transform: `translateY(${subBarY}px)`,
            boxShadow: `0 0 20px ${style.accent}66`,
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              position: 'absolute',
              top: 0,
              bottom: 0,
              width: 72,
              left: `${((frame * 3.8) % 140) - 25}%`,
              background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.75), transparent)',
            }}
          />
        </div>
      </div>
    </SafeZone>
  );
};

function renderHighlightedLine(
  line: string,
  highlights: string[],
  accentColor: string,
  glowIntensity: number,
): React.ReactNode[] {
  if (highlights.length === 0) return [line];

  const pattern = new RegExp(`(${highlights.map(escRx).join('|')})`, 'gi');
  const parts = line.split(pattern);
  const alphaHex = Math.round(glowIntensity * 180)
    .toString(16)
    .padStart(2, '0');

  return parts.map((part, i) => {
    const isHL = highlights.some((h) => part.toLowerCase() === h.toLowerCase());
    return (
      <span
        key={i}
        style={
          isHL
            ? {
                color: accentColor,
                textShadow: `0 0 28px ${accentColor}${alphaHex}`,
              }
            : undefined
        }
      >
        {part}
      </span>
    );
  });
}

function escRx(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
