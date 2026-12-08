import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { EditorialChrome } from '../components/EditorialChrome';
import { GlassCard } from '../components/GlassCard';
import { MustTryCard } from '../components/MustTryCard';
import { TemplateSceneProps } from './NatureStats';

const PERIODS: Array<{ key: 'Sáng' | 'Trưa' | 'Chiều' | 'Tối'; icon: string; range: string }> = [
  { key: 'Sáng', icon: '☀', range: '05:00 – 11:00' },
  { key: 'Trưa', icon: '◐', range: '11:00 – 14:00' },
  { key: 'Chiều', icon: '◑', range: '14:00 – 18:00' },
  { key: 'Tối', icon: '☾', range: '18:00 – 22:00' },
];

export const TravelTimeline: React.FC<TemplateSceneProps> = ({
  episode,
  scene,
  sceneIndex,
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const isVertical = height > width;
  const accent = episode.accentColor || '#E8B86D';

  const activePeriod = scene.timeOfDay ?? PERIODS[sceneIndex % PERIODS.length].key;
  const activeIdx = Math.max(
    0,
    PERIODS.findIndex((p) => p.key === activePeriod)
  );

  const lineProgress = spring({
    frame: Math.max(0, frame - 4),
    fps,
    config: { damping: 18, stiffness: 90 },
  });

  const fillRatio = interpolate(
    lineProgress,
    [0, 1],
    [0, activeIdx / Math.max(1, PERIODS.length - 1)]
  );

  return (
    <EditorialChrome episode={episode} scene={scene} sceneIndex={sceneIndex}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: isVertical ? 22 : 24, width: '100%' }}>
        {/* Animated Sáng / Trưa / Chiều / Tối Timeline Bar */}
        <GlassCard delayFrames={4} accentColor={accent} style={{ padding: isVertical ? '22px 20px' : '24px 32px' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 18,
            }}
          >
            <span
              style={{
                fontFamily: 'Montserrat, sans-serif',
                fontSize: 13,
                fontWeight: 700,
                letterSpacing: '0.12em',
                color: accent,
              }}
            >
              NHỊP THỜI GIAN TRONG NGÀY
            </span>
            {scene.timeLabel ? (
              <span
                style={{
                  fontFamily: 'Montserrat, sans-serif',
                  fontSize: 14,
                  fontWeight: 700,
                  color: '#F8FAFC',
                  padding: '4px 12px',
                  borderRadius: 999,
                  background: 'rgba(255,255,255,0.08)',
                }}
              >
                {scene.timeLabel}
              </span>
            ) : null}
          </div>

          <div style={{ position: 'relative', paddingTop: 12, paddingBottom: 6 }}>
            {/* Track Line */}
            <div
              style={{
                position: 'absolute',
                top: 28,
                left: '10%',
                right: '10%',
                height: 4,
                borderRadius: 999,
                backgroundColor: 'rgba(255,255,255,0.12)',
              }}
            >
              <div
                style={{
                  width: `${fillRatio * 100}%`,
                  height: '100%',
                  borderRadius: 999,
                  background: `linear-gradient(90deg, ${accent}66 0%, ${accent} 100%)`,
                }}
              />
            </div>

            {/* 4 Period Nodes */}
            <div
              style={{
                position: 'relative',
                display: 'grid',
                gridTemplateColumns: 'repeat(4, 1fr)',
                gap: 8,
              }}
            >
              {PERIODS.map((p, idx) => {
                const isActive = idx === activeIdx;
                const isPast = idx < activeIdx;
                const nodeSpring = spring({
                  frame: Math.max(0, frame - idx * 4),
                  fps,
                  config: { damping: 16, stiffness: 120 },
                });

                return (
                  <div
                    key={p.key}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      textAlign: 'center',
                      transform: `scale(${isActive ? interpolate(nodeSpring, [0, 1], [0.9, 1.08]) : 1})`,
                    }}
                  >
                    <div
                      style={{
                        width: 34,
                        height: 34,
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 16,
                        fontWeight: 700,
                        backgroundColor: isActive
                          ? accent
                          : isPast
                          ? `${accent}33`
                          : '#0E1724',
                        border: isActive
                          ? `2px solid #FFFFFF`
                          : `1.5px solid ${isPast ? accent : 'rgba(255,255,255,0.22)'}`,
                        color: isActive ? '#090E15' : isPast ? accent : '#94A3B8',
                        boxShadow: isActive ? `0 0 20px ${accent}77` : 'none',
                        marginBottom: 10,
                      }}
                    >
                      {p.icon}
                    </div>
                    <div
                      style={{
                        fontFamily: 'Be Vietnam Pro, sans-serif',
                        fontSize: isVertical ? 20 : 21,
                        fontWeight: isActive ? 800 : 600,
                        color: isActive ? '#FFFFFF' : isPast ? '#CBD5E1' : '#64748B',
                      }}
                    >
                      {p.key}
                    </div>
                    <div
                      style={{
                        fontFamily: 'Montserrat, sans-serif',
                        fontSize: 12,
                        color: isActive ? accent : '#64748B',
                        marginTop: 2,
                      }}
                    >
                      {p.range}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </GlassCard>

        {/* Timeline Steps + Optional Must-Try */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns:
              !isVertical && scene.mustTry && scene.timelineSteps?.length ? '1.1fr 0.9fr' : '1fr',
            gap: 20,
            alignItems: 'stretch',
          }}
        >
          {scene.timelineSteps && scene.timelineSteps.length > 0 ? (
            <GlassCard delayFrames={10} accentColor={accent}>
              <div
                style={{
                  fontFamily: 'Montserrat, sans-serif',
                  fontSize: 13,
                  fontWeight: 700,
                  letterSpacing: '0.12em',
                  color: accent,
                  marginBottom: 14,
                }}
              >
                LỊCH TRÌNH GỢI Ý
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {scene.timelineSteps.map((step, idx) => (
                  <div
                    key={`${step.time}-${step.title}`}
                    style={{
                      display: 'flex',
                      gap: 16,
                      padding: '12px 14px',
                      borderRadius: 12,
                      background:
                        step.period === activePeriod
                          ? `${accent}16`
                          : 'rgba(255,255,255,0.03)',
                      border:
                        step.period === activePeriod
                          ? `1px solid ${accent}66`
                          : '1px solid rgba(255,255,255,0.08)',
                    }}
                  >
                    <div
                      style={{
                        minWidth: 88,
                        fontFamily: 'Montserrat, sans-serif',
                        fontSize: 14,
                        fontWeight: 700,
                        color: accent,
                        paddingTop: 2,
                      }}
                    >
                      {step.time}
                    </div>
                    <div>
                      <div style={{ fontSize: 19, fontWeight: 700, color: '#FFFFFF', marginBottom: 4 }}>
                        {step.title}
                      </div>
                      <div style={{ fontSize: 16, color: '#CBD5E1', lineHeight: 1.4 }}>
                        {step.detail}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </GlassCard>
          ) : null}

          {scene.mustTry ? (
            <MustTryCard mustTry={scene.mustTry} accentColor={accent} isVertical={isVertical} delayFrames={14} />
          ) : null}
        </div>
      </div>
    </EditorialChrome>
  );
};
