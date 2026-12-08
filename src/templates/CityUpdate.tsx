import React from 'react';
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { AnimatedCounter } from '../components/AnimatedCounter';
import { EditorialChrome } from '../components/EditorialChrome';
import { GlassCard } from '../components/GlassCard';
import { TemplateSceneProps } from './NatureStats';

export const CityUpdate: React.FC<TemplateSceneProps> = ({
  episode,
  scene,
  sceneIndex,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isVertical = height > width;
  const accent = episode.accentColor || '#E8B86D';

  const routeProgress = interpolate(frame, [8, 46], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  return (
    <EditorialChrome episode={episode} scene={scene} sceneIndex={sceneIndex}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: isVertical ? 20 : 22, width: '100%' }}>
        {/* A -> B Route Connection Diagram */}
        {scene.routeConnection ? (
          <GlassCard delayFrames={4} accentColor={accent}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 14,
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
                SƠ ĐỒ KẾT NỐI HẠ TẦNG (A → B)
              </span>
              <span
                style={{
                  padding: '4px 12px',
                  borderRadius: 999,
                  backgroundColor: 'rgba(56, 189, 248, 0.16)',
                  border: '1px solid rgba(56, 189, 248, 0.45)',
                  color: '#7DD3FC',
                  fontSize: 13,
                  fontWeight: 700,
                }}
              >
                {scene.routeConnection.status}
              </span>
            </div>

            <svg viewBox="0 0 800 150" style={{ width: '100%', height: 'auto' }}>
              {/* Route Track */}
              <line
                x1={110}
                y1={64}
                x2={690}
                y2={64}
                stroke="rgba(255,255,255,0.16)"
                strokeWidth="4"
                strokeDasharray="8 8"
              />
              {/* Animated Active Route */}
              <line
                x1={110}
                y1={64}
                x2={110 + 580 * routeProgress}
                y2={64}
                stroke={accent}
                strokeWidth="5"
                strokeLinecap="round"
              />
              {/* Moving Pulse Marker */}
              <circle
                cx={110 + 580 * routeProgress}
                cy={64}
                r={9}
                fill={accent}
              />

              {/* Point A */}
              <circle cx={110} cy={64} r={16} fill="#0B131E" stroke={accent} strokeWidth="4" />
              <text
                x={110}
                y={69}
                textAnchor="middle"
                fill="#FFFFFF"
                fontSize="14"
                fontWeight="800"
                fontFamily="Montserrat, sans-serif"
              >
                A
              </text>
              <text
                x={110}
                y={114}
                textAnchor="middle"
                fill="#F8FAFC"
                fontSize="18"
                fontWeight="700"
                fontFamily="Be Vietnam Pro, sans-serif"
              >
                {scene.routeConnection.from}
              </text>

              {/* Center Distance & Travel Time Pill */}
              <rect
                x={300}
                y={22}
                width={200}
                height={32}
                rx={16}
                fill="rgba(8, 13, 20, 0.9)"
                stroke={`${accent}77`}
                strokeWidth="1"
              />
              <text
                x={400}
                y={43}
                textAnchor="middle"
                fill={accent}
                fontSize="14"
                fontWeight="700"
                fontFamily="Montserrat, sans-serif"
              >
                {scene.routeConnection.distance} • {scene.routeConnection.travelTime}
              </text>

              {/* Point B */}
              <circle cx={690} cy={64} r={16} fill={accent} stroke="#FFFFFF" strokeWidth="3" />
              <text
                x={690}
                y={69}
                textAnchor="middle"
                fill="#090E15"
                fontSize="14"
                fontWeight="800"
                fontFamily="Montserrat, sans-serif"
              >
                B
              </text>
              <text
                x={690}
                y={114}
                textAnchor="middle"
                fill="#F8FAFC"
                fontSize="18"
                fontWeight="700"
                fontFamily="Be Vietnam Pro, sans-serif"
              >
                {scene.routeConnection.to}
              </text>
            </svg>
          </GlassCard>
        ) : null}

        {/* Scale Metrics */}
        {scene.scaleMetrics && scene.scaleMetrics.length > 0 ? (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: isVertical ? '1fr' : 'repeat(3, 1fr)',
              gap: 18,
            }}
          >
            {scene.scaleMetrics.map((metric, idx) => (
              <GlassCard key={metric.label} delayFrames={8 + idx * 6} accentColor={accent}>
                <div
                  style={{
                    fontFamily: 'Montserrat, sans-serif',
                    fontSize: 13,
                    fontWeight: 700,
                    color: '#94A3B8',
                    textTransform: 'uppercase',
                    marginBottom: 8,
                  }}
                >
                  {metric.label}
                </div>
                <div
                  style={{
                    fontFamily: 'Montserrat, sans-serif',
                    fontSize: 42,
                    fontWeight: 800,
                    color: idx === 0 ? accent : '#FFFFFF',
                  }}
                >
                  <AnimatedCounter
                    value={metric.value}
                    prefix={metric.prefix}
                    suffix={metric.suffix}
                    unit={metric.unit}
                    decimals={metric.decimals}
                    delayFrames={12 + idx * 6}
                    unitStyle={{ fontSize: 20, color: '#CBD5E1' }}
                  />
                </div>
              </GlassCard>
            ))}
          </div>
        ) : null}

        {/* Check-in Spots + Logistics Row */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns:
              !isVertical && scene.checkInSpots?.length && scene.logistics ? '1.15fr 0.85fr' : '1fr',
            gap: 20,
          }}
        >
          {scene.checkInSpots && scene.checkInSpots.length > 0 ? (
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
                ĐIỂM CHECK-IN NỔI BẬT
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {scene.checkInSpots.map((spot) => (
                  <div
                    key={spot.name}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 14,
                      padding: '12px 14px',
                      borderRadius: 12,
                      background: 'rgba(255,255,255,0.04)',
                      border: '1px solid rgba(255,255,255,0.09)',
                    }}
                  >
                    <div>
                      <div style={{ fontSize: 18, fontWeight: 700, color: '#FFFFFF' }}>{spot.name}</div>
                      <div style={{ fontSize: 15, color: '#CBD5E1', marginTop: 2 }}>{spot.note}</div>
                    </div>
                    <span
                      style={{
                        padding: '5px 10px',
                        borderRadius: 8,
                        backgroundColor: `${accent}22`,
                        color: accent,
                        fontSize: 12,
                        fontWeight: 700,
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {spot.tag}
                    </span>
                  </div>
                ))}
              </div>
            </GlassCard>
          ) : null}

          {scene.logistics ? (
            <GlassCard delayFrames={14} accentColor={accent}>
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
                THÔNG TIN THỰC TẾ
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14, fontSize: 17 }}>
                <div>
                  <div style={{ fontSize: 13, color: '#94A3B8', fontWeight: 700 }}>BÃI GỬI XE</div>
                  <div style={{ color: '#F8FAFC', marginTop: 3 }}>{scene.logistics.parking}</div>
                </div>
                <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: 12 }}>
                  <div style={{ fontSize: 13, color: '#94A3B8', fontWeight: 700 }}>GIỜ MỞ CỬA</div>
                  <div style={{ color: '#F8FAFC', marginTop: 3 }}>{scene.logistics.openingHours}</div>
                </div>
                <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: 12 }}>
                  <div style={{ fontSize: 13, color: '#94A3B8', fontWeight: 700 }}>VÉ THAM QUAN</div>
                  <div style={{ color: '#6EE7B7', fontWeight: 700, marginTop: 3 }}>
                    {scene.logistics.ticket}
                  </div>
                </div>
              </div>
            </GlassCard>
          ) : null}
        </div>
      </div>
    </EditorialChrome>
  );
};
