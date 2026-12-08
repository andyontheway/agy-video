import React from 'react';
import { useCurrentFrame, useVideoConfig, spring, interpolate, Img, staticFile } from 'remotion';
import type { TemplateProps } from '../types';
import { FONT_HEADING, FONT_MONO } from '../lib/fonts';
import { isSvgAsset, resolveImage } from '../lib/assets';
import { SafeZone } from '../components/SafeZone';
import { VisualMediaCard } from '../components/VisualMediaCard';
import { activeFocusIndex, breathe, useResponsiveMetrics, useSceneDurationFrames } from '../lib/layout';
import { getSurfaceEffectStyle, SurfaceEffectOverlay } from '../lib/surfaceEffects';

interface BulletItem {
  index_label?: string;
  text: string;
  subtext?: string;
  icon?: string;
  image_src?: string;
  color?: string;
}

/**
 * BulletList — Staggered bento-cards scaled boldly for 9:16 with progressive reading highlight.
 */
export const BulletList: React.FC<TemplateProps> = ({ scene, style, subtitlesEnabled }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const durationInFrames = useSceneDurationFrames();
  const m = useResponsiveMetrics(subtitlesEnabled);

  const vd = (scene.visual_data ?? {}) as {
    list_title?: string;
    title?: string;
    items?: Array<BulletItem | string>;
    image_src?: string;
    image?: string;
  };
  const listTitle = vd.list_title ?? vd.title ?? scene.on_screen_text ?? '';
  const items: BulletItem[] = (vd.items ?? []).map((raw, idx) => {
    if (typeof raw === 'string') {
      const colonIdx = raw.indexOf(':');
      if (colonIdx > 0) {
        return {
          index_label: String(idx + 1).padStart(2, '0'),
          text: raw.slice(0, colonIdx).replace(/^\d+\.\s*/, '').trim(),
          subtext: raw.slice(colonIdx + 1).trim(),
        };
      }
      return { index_label: String(idx + 1).padStart(2, '0'), text: raw };
    }
    return raw;
  });
  const isSparse = items.length <= 3;
  const mediaSrc = scene.media_src ?? vd.image_src ?? vd.image;

  const headerOpacity = interpolate(frame, [0, 14], [0, 1], { extrapolateRight: 'clamp' });
  const focusedIdx = activeFocusIndex(frame, durationInFrames, items.length, 30);

  return (
    <SafeZone justify="center" layout={scene.ui_layout} subtitlesEnabled={subtitlesEnabled}>
      {/* Header row with optional visual badge */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 20,
          marginBottom: isSparse ? m.headerGap + 6 : m.headerGap,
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
          {listTitle && (
            <div
              style={{
                fontFamily: FONT_HEADING,
                fontSize: m.headingSize,
                fontWeight: 800,
                color: style.ink,
                lineHeight: 1.2,
              }}
            >
              {listTitle}
            </div>
          )}
        </div>
      </div>

      {/* Cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: isSparse ? m.gap + 4 : m.gap }}>
        {items.map((item, idx) => {
          const delay = 10 + idx * 10;
          const slideUp = spring({
            frame: frame - delay,
            fps,
            config: { damping: 18, stiffness: 78 },
          });
          const y = interpolate(slideUp, [0, 1], [54, 0]);
          const opacity = interpolate(frame, [delay, delay + 10], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });

          const bgColor = item.color ?? style.surface;
          const isFocused = idx === focusedIdx && frame > 26;
          const scale = isFocused ? breathe(frame, 1.004, 1.018, 0.14) : 1;

          return (
            <div
              key={idx}
              style={{
                opacity,
                transform: `translateY(${y}px) scale(${scale})`,
                display: 'flex',
                alignItems: 'center',
                gap: 20,
                padding: m.cardPad,
                borderRadius: 18,
                ...getSurfaceEffectStyle(style, frame, {
                  baseBg: bgColor,
                  baseBorder: isFocused ? `2.5px solid ${style.accent}` : `1.5px solid ${style.ink}1C`,
                  baseShadow: isFocused
                    ? `3px 5px 0 ${style.ink}22, 0 8px 24px ${style.accent}22`
                    : `2px 3px 0 ${style.ink}18`,
                  isFocused,
                }),
                borderLeft: `6px solid ${isFocused ? style.accent : `${style.ink}35`}`,
                position: 'relative',
                overflow: 'hidden',
              }}
            >
              <SurfaceEffectOverlay style={style} frame={frame} seedOffset={idx + 10} />
              {/* Index label */}
              <div
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: m.isVertical ? 32 : 24,
                  fontWeight: 800,
                  color: isFocused ? style.accent : style.ink,
                  opacity: isFocused ? 1 : 0.38,
                  minWidth: 48,
                  lineHeight: 1,
                }}
              >
                {item.index_label ?? String(idx + 1).padStart(2, '0')}
              </div>

              {/* Content */}
              <div style={{ flex: 1 }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    marginBottom: item.subtext ? 8 : 0,
                  }}
                >
                  {item.image_src ? (() => {
                    const safeBulletImg = resolveImage(item.image_src);
                    if (!safeBulletImg) return null;
                    const bulletUrl = /^https?:\/\//i.test(safeBulletImg) ? safeBulletImg : staticFile(safeBulletImg);
                    return (
                      <Img
                        src={bulletUrl}
                        style={{
                          width: m.isVertical ? 40 : 32,
                          height: m.isVertical ? 40 : 32,
                          objectFit: isSvgAsset(safeBulletImg) ? 'contain' : 'cover',
                          borderRadius: 8,
                        }}
                      />
                    );
                  })() : item.icon ? (
                    <span style={{ fontSize: m.isVertical ? 28 : 22 }}>{item.icon}</span>
                  ) : null}
                  <span
                    style={{
                      fontFamily: FONT_HEADING,
                      fontSize: m.cardTitleSize,
                      fontWeight: 700,
                      color: style.ink,
                      lineHeight: 1.28,
                    }}
                  >
                    {item.text}
                  </span>
                </div>
                {item.subtext && (
                  <div
                    style={{
                      fontFamily: FONT_HEADING,
                      fontSize: m.cardBodySize,
                      fontWeight: 400,
                      color: `${style.ink}C6`,
                      lineHeight: 1.42,
                    }}
                  >
                    {item.subtext}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </SafeZone>
  );
};
