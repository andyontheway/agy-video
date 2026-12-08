import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { EpisodeData, SceneData } from '../types/episode';
import { AnimatedCounter } from '../components/AnimatedCounter';
import { EditorialChrome } from '../components/EditorialChrome';
import { ElevationChart } from '../components/ElevationChart';
import { GlassCard } from '../components/GlassCard';
import { MustTryCard } from '../components/MustTryCard';
import { TopographicMap } from '../components/TopographicMap';

export interface TemplateSceneProps {
  episode: EpisodeData;
  scene: SceneData;
  sceneIndex: number;
}

export const NatureStats: React.FC<TemplateSceneProps> = ({
  episode,
  scene,
  sceneIndex,
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const isVertical = height > width;
  const accent = episode.accentColor || '#E8B86D';

  return (
    <EditorialChrome episode={episode} scene={scene} sceneIndex={sceneIndex}>
      <div
        style={{
          display: 'flex',
          flexDirection: isVertical ? 'column' : 'row',
          gap: isVertical ? 24 : 28,
          alignItems: isVertical ? 'stretch' : 'center',
          width: '100%',
        }}
      >
        {/* GPS & Topographic Map View */}
        {scene.gps ? (
          <>
            <div style={{ flex: isVertical ? undefined : 1.25 }}>
              <GlassCard delayFrames={4} accentColor={accent} style={{ padding: 14 }}>
                <TopographicMap gps={scene.gps} accentColor={accent} isVertical={isVertical} />
              </GlassCard>
            </div>
            <div style={{ flex: isVertical ? undefined : 0.85, display: 'flex', flexDirection: 'column', gap: 16 }}>
              <GlassCard delayFrames={12} accentColor={accent}>
                <div
                  style={{
                    fontFamily: 'Montserrat, sans-serif',
                    fontSize: 13,
                    fontWeight: 700,
                    letterSpacing: '0.12em',
                    color: accent,
                    marginBottom: 8,
                  }}
                >
                  ĐỊNH VỊ VỆ TINH
                </div>
                <div
                  style={{
                    fontFamily: 'Montserrat, sans-serif',
                    fontSize: isVertical ? 32 : 30,
                    fontWeight: 800,
                    color: '#FFFFFF',
                    marginBottom: 8,
                  }}
                >
                  {scene.gps.lat} / {scene.gps.lon}
                </div>
                <div
                  style={{
                    fontSize: 18,
                    color: '#CBD5E1',
                    lineHeight: 1.45,
                  }}
                >
                  Cửa ngõ vùng biên viễn Tây Bắc — điểm ngắm biển mây tiêu biểu nhất Lào Cai.
                </div>
              </GlassCard>
              <GlassCard delayFrames={20} accentColor={accent}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontSize: 13, color: '#94A3B8', fontWeight: 600 }}>CAO ĐỘ ĐỈNH</div>
                    <div
                      style={{
                        fontFamily: 'Montserrat, sans-serif',
                        fontSize: 34,
                        fontWeight: 800,
                        color: accent,
                      }}
                    >
                      <AnimatedCounter value={2860} unit="m" delayFrames={16} />
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: 13, color: '#94A3B8', fontWeight: 600 }}>KHU VỰC</div>
                    <div style={{ fontSize: 18, fontWeight: 700, color: '#F1F5F9', marginTop: 4 }}>
                      {scene.gps.region}
                    </div>
                  </div>
                </div>
              </GlassCard>
            </div>
          </>
        ) : null}

        {/* Animated Numeric Trekking Stats */}
        {scene.stats && scene.stats.length > 0 ? (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: isVertical ? '1fr' : 'repeat(3, 1fr)',
              gap: 20,
              width: '100%',
            }}
          >
            {scene.stats.map((item, idx) => (
              <GlassCard
                key={item.label}
                delayFrames={6 + idx * 8}
                accentColor={accent}
                highlightBorder={idx === 0}
                style={{
                  padding: isVertical ? '24px 26px' : '28px 26px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                <div
                  style={{
                    fontFamily: 'Montserrat, sans-serif',
                    fontSize: 13,
                    fontWeight: 700,
                    letterSpacing: '0.1em',
                    textTransform: 'uppercase',
                    color: '#94A3B8',
                    marginBottom: 10,
                  }}
                >
                  {item.label}
                </div>
                <div
                  style={{
                    fontFamily: 'Montserrat, sans-serif',
                    fontSize: isVertical ? 54 : 52,
                    fontWeight: 800,
                    lineHeight: 1.05,
                    color: idx === 0 ? accent : '#FFFFFF',
                    marginBottom: 10,
                  }}
                >
                  <AnimatedCounter
                    value={item.value}
                    prefix={item.prefix}
                    suffix={item.suffix}
                    unit={item.unit}
                    decimals={item.decimals}
                    delayFrames={10 + idx * 8}
                    unitStyle={{ fontSize: 24, fontWeight: 600, color: '#CBD5E1' }}
                  />
                </div>
                {item.note ? (
                  <div
                    style={{
                      fontSize: 17,
                      color: '#CBD5E1',
                      lineHeight: 1.4,
                      borderTop: '1px solid rgba(255,255,255,0.1)',
                      paddingTop: 10,
                    }}
                  >
                    {item.note}
                  </div>
                ) : null}
              </GlassCard>
            ))}
          </div>
        ) : null}

        {/* Elevation / Slope Profile Chart */}
        {scene.elevationProfile && scene.elevationProfile.length > 0 ? (
          <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 18 }}>
            <GlassCard delayFrames={4} accentColor={accent} style={{ padding: isVertical ? '20px 18px' : '24px 30px' }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 10,
                }}
              >
                <span
                  style={{
                    fontFamily: 'Montserrat, sans-serif',
                    fontSize: 13,
                    fontWeight: 700,
                    letterSpacing: '0.1em',
                    color: accent,
                  }}
                >
                  BIỂU ĐỒ MẶT CẮT ĐỘ DỐC (ELEVATION PROFILE)
                </span>
                <span style={{ fontSize: 14, color: '#94A3B8', fontFamily: 'Montserrat, sans-serif' }}>
                  +1.060m GAIN
                </span>
              </div>
              <ElevationChart
                points={scene.elevationProfile}
                accentColor={accent}
                isVertical={isVertical}
              />
            </GlassCard>
          </div>
        ) : null}

        {/* Must-Try Card */}
        {scene.mustTry ? (
          <div style={{ width: '100%', maxWidth: isVertical ? '100%' : 980, margin: '0 auto' }}>
            <MustTryCard mustTry={scene.mustTry} accentColor={accent} isVertical={isVertical} />
          </div>
        ) : null}

        {/* Field Notes / Checklist */}
        {scene.checklist && scene.checklist.length > 0 ? (
          <GlassCard
            delayFrames={6}
            accentColor={accent}
            style={{ width: '100%', maxWidth: isVertical ? '100%' : 1080, margin: '0 auto' }}
          >
            <div
              style={{
                fontFamily: 'Montserrat, sans-serif',
                fontSize: 14,
                fontWeight: 700,
                letterSpacing: '0.12em',
                color: accent,
                marginBottom: 18,
              }}
            >
              CHECKLIST CHUẨN BỊ THỰC ĐỊA
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {scene.checklist.map((item, idx) => {
                const itemSpring = spring({
                  frame: Math.max(0, frame - (10 + idx * 8)),
                  fps,
                  config: { damping: 16, stiffness: 120 },
                });
                return (
                  <div
                    key={item}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 16,
                      padding: '14px 18px',
                      borderRadius: 12,
                      background: 'rgba(255,255,255,0.04)',
                      border: '1px solid rgba(255,255,255,0.08)',
                      opacity: interpolate(itemSpring, [0, 1], [0, 1]),
                      transform: `translateX(${interpolate(itemSpring, [0, 1], [18, 0])}px)`,
                    }}
                  >
                    <div
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: 8,
                        backgroundColor: `${accent}24`,
                        border: `1px solid ${accent}`,
                        color: accent,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontFamily: 'Montserrat, sans-serif',
                        fontWeight: 800,
                        fontSize: 14,
                        flexShrink: 0,
                      }}
                    >
                      0{idx + 1}
                    </div>
                    <span style={{ fontSize: isVertical ? 22 : 21, fontWeight: 500, color: '#F1F5F9' }}>
                      {item}
                    </span>
                  </div>
                );
              })}
            </div>
          </GlassCard>
        ) : null}
      </div>
    </EditorialChrome>
  );
};
