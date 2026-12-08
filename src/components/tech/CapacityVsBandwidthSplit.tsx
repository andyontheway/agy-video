import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { EpisodeTheme } from '../../types/episode';

interface CapacityVsBandwidthSplitProps {
  theme: EpisodeTheme;
  durationInFrames: number;
  speed?: number;
}

export const CapacityVsBandwidthSplit: React.FC<CapacityVsBandwidthSplitProps> = ({
  theme,
  durationInFrames,
  speed = 1,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({ frame, fps, config: { damping: 18, stiffness: 120 } });

  // Transition mid-scene into 3D HBM Stacked Die architecture
  const hbmStart = Math.floor(durationInFrames * 0.48);
  const splitOpacity = interpolate(frame, [hbmStart - 10, hbmStart + 10], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const hbmOpacity = interpolate(frame, [hbmStart, hbmStart + 16], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Part A: Expanding Capacity cube & Multi-lane Bandwidth streaks
  const cubeScale = interpolate(frame, [10, hbmStart - 15], [0.72, 1.12], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const gbLabel = Math.round(
    interpolate(frame, [10, hbmStart - 15], [16, 128], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    })
  );

  // Part B: 3D HBM layers stacking in sequentially
  const hbmLayers = [
    { label: 'HBM DRAM Die 4', z: 0 },
    { label: 'HBM DRAM Die 3', z: 1 },
    { label: 'HBM DRAM Die 2', z: 2 },
    { label: 'HBM DRAM Die 1', z: 3 },
  ];

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        padding: '24px',
        boxSizing: 'border-box',
        opacity: enter,
      }}
    >
      {/* PART A: Split Screen — Capacity (GB) vs Bandwidth (GB/s) */}
      <div
        style={{
          position: 'absolute',
          inset: 24,
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 18,
          opacity: splitOpacity,
          pointerEvents: 'none',
        }}
      >
        {/* Left: Capacity (GB) Expanding Cube */}
        <div
          style={{
            backgroundColor: theme.surfaceAlt,
            borderRadius: 20,
            border: `2px solid ${theme.ink}`,
            padding: '22px 18px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <div style={{ textAlign: 'center' }}>
            <div
              style={{
                fontFamily: 'Montserrat, sans-serif',
                fontSize: 13,
                fontWeight: 800,
                letterSpacing: '0.1em',
                color: theme.accent,
              }}
            >
              SỨC CHỨA
            </div>
            <div
              style={{
                fontFamily: 'Be Vietnam Pro, sans-serif',
                fontSize: 24,
                fontWeight: 800,
                color: theme.ink,
                marginTop: 4,
              }}
            >
              Dung lượng (GB)
            </div>
          </div>

          <div
            style={{
              flex: 1,
              width: '100%',
              transform: `scale(${cubeScale})`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <svg viewBox="10 10 200 200" style={{ width: '92%', height: '92%' }}>
              {/* Isometric Expanding Cube */}
              <polygon
                points="110,34 186,74 110,114 34,74"
                fill={theme.accentSoft}
                stroke={theme.ink}
                strokeWidth="3.5"
              />
              <polygon
                points="34,74 110,114 110,192 34,152"
                fill={theme.surface}
                stroke={theme.ink}
                strokeWidth="3.5"
              />
              <polygon
                points="186,74 110,114 110,192 186,152"
                fill={theme.accent}
                stroke={theme.ink}
                strokeWidth="3.5"
              />
              <text
                x="110"
                y="82"
                textAnchor="middle"
                fill={theme.ink}
                fontFamily="Montserrat, sans-serif"
                fontSize="22"
                fontWeight="800"
              >
                {gbLabel} GB
              </text>
            </svg>
          </div>

          <div
            style={{
              width: '100%',
              padding: '10px 12px',
              borderRadius: 12,
              backgroundColor: theme.background,
              border: `1.5px solid rgba(40,39,37,0.18)`,
              textAlign: 'center',
              fontFamily: 'Be Vietnam Pro, sans-serif',
              fontSize: 15,
              fontWeight: 700,
              color: theme.ink,
            }}
          >
            Chứa vừa Model AI
          </div>
        </div>

        {/* Right: Bandwidth (GB/s) Multi-Lane Highway */}
        <div
          style={{
            backgroundColor: theme.ink,
            borderRadius: 20,
            border: `2.5px solid ${theme.accent}`,
            padding: '22px 18px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            alignItems: 'center',
            color: '#FFF7F0',
          }}
        >
          <div style={{ textAlign: 'center' }}>
            <div
              style={{
                fontFamily: 'Montserrat, sans-serif',
                fontSize: 13,
                fontWeight: 800,
                letterSpacing: '0.1em',
                color: theme.accentSoft,
              }}
            >
              TỐC ĐỘ TRUYỀN TẢI
            </div>
            <div
              style={{
                fontFamily: 'Be Vietnam Pro, sans-serif',
                fontSize: 24,
                fontWeight: 800,
                color: '#FFF7F0',
                marginTop: 4,
              }}
            >
              Băng thông (GB/s)
            </div>
          </div>

          {/* 5-Lane High-Speed Data Highway */}
          <svg viewBox="0 0 220 260" style={{ width: '94%', flex: 1, margin: '12px 0' }}>
            <rect x="20" y="10" width="180" height="240" rx="14" fill="rgba(255,247,240,0.06)" stroke={theme.accentSoft} strokeWidth="2" />
            {[56, 92, 128, 164].map((x) => (
              <line
                key={x}
                x1={x}
                y1="18"
                x2={x}
                y2="242"
                stroke="rgba(255,247,240,0.16)"
                strokeWidth="2"
                strokeDasharray="8 8"
              />
            ))}
            {[38, 74, 110, 146, 182].map((lx, laneIdx) => {
              const offset1 = (frame * 9 * speed + laneIdx * 53) % 220;
              const offset2 = (frame * 9 * speed + laneIdx * 53 + 110) % 220;
              return (
                <g key={laneIdx}>
                  <rect
                    x={lx - 4}
                    y={230 - offset1}
                    width="8"
                    height="36"
                    rx="4"
                    fill={laneIdx % 2 === 0 ? theme.accent : theme.accentSoft}
                  />
                  <rect
                    x={lx - 4}
                    y={230 - offset2}
                    width="8"
                    height="28"
                    rx="4"
                    fill={theme.accent}
                  />
                </g>
              );
            })}
          </svg>

          <div
            style={{
              width: '100%',
              padding: '10px 12px',
              borderRadius: 12,
              backgroundColor: theme.accent,
              textAlign: 'center',
              fontFamily: 'Be Vietnam Pro, sans-serif',
              fontSize: 15,
              fontWeight: 800,
              color: '#FFF7F0',
            }}
          >
            Nhiều làn siêu tốc!
          </div>
        </div>
      </div>

      {/* PART B: 3D HBM (High Bandwidth Memory) Stacked Die Diagram */}
      <div
        style={{
          position: 'absolute',
          inset: 24,
          backgroundColor: theme.ink,
          borderRadius: 22,
          border: `2.5px solid ${theme.accent}`,
          padding: '24px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          opacity: hbmOpacity,
          color: '#FFF7F0',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div
              style={{
                fontFamily: 'Montserrat, sans-serif',
                fontSize: 13,
                fontWeight: 700,
                letterSpacing: '0.14em',
                color: theme.accentSoft,
              }}
            >
              KIẾN TRÚC AI HIỆN ĐẠI
            </div>
            <div
              style={{
                fontFamily: 'Be Vietnam Pro, sans-serif',
                fontSize: 28,
                fontWeight: 800,
                color: '#FFF7F0',
                marginTop: 4,
              }}
            >
              Bộ nhớ xếp chồng 3D HBM
            </div>
          </div>

          <div
            style={{
              padding: '8px 14px',
              borderRadius: 10,
              backgroundColor: theme.accent,
              fontFamily: 'Montserrat, sans-serif',
              fontSize: 15,
              fontWeight: 800,
            }}
          >
            TB/s BANDWIDTH
          </div>
        </div>

        {/* Isometric 3D HBM Stack + GPU Core on Silicon Interposer */}
        <svg
          viewBox="30 20 580 375"
          preserveAspectRatio="xMidYMid meet"
          style={{ width: '100%', flex: 1, minHeight: 360 }}
        >
          {/* Silicon Interposer Base */}
          <polygon
            points="320,255 600,305 320,350 40,305"
            fill="#3B3936"
            stroke={theme.accentSoft}
            strokeWidth="2.5"
          />
          <text
            x="320"
            y="380"
            textAnchor="middle"
            fill={theme.accentSoft}
            fontFamily="Montserrat, sans-serif"
            fontSize="15"
            fontWeight="800"
          >
            SILICON INTERPOSER • KẾT NỐI SIÊU RỘNG
          </text>

          {/* GPU / AI Core Die (Right Side) */}
          <polygon
            points="460,210 565,245 460,280 355,245"
            fill={theme.accent}
            stroke="#FFF7F0"
            strokeWidth="2.5"
          />
          <polygon
            points="355,245 460,280 460,304 355,269"
            fill="#C8521B"
            stroke="#FFF7F0"
            strokeWidth="2"
          />
          <polygon
            points="565,245 460,280 460,304 565,269"
            fill="#A63F12"
            stroke="#FFF7F0"
            strokeWidth="2"
          />
          <text
            x="460"
            y="251"
            textAnchor="middle"
            fill="#FFF7F0"
            fontFamily="Montserrat, sans-serif"
            fontSize="16"
            fontWeight="800"
          >
            GPU / AI CORE
          </text>

          {/* Horizontal ultra-wide bus traces between HBM Stack and GPU Core */}
          {[268, 278, 288].map((yPos, idx) => {
            const pulseOffset = ((frame * 5 * speed + idx * 24) % 90) / 90;
            return (
              <g key={idx}>
                <line
                  x1="280"
                  y1={yPos}
                  x2="385"
                  y2={yPos - 10}
                  stroke={theme.accentSoft}
                  strokeWidth="3"
                />
                <circle
                  cx={280 + pulseOffset * 105}
                  cy={yPos - pulseOffset * 10}
                  r="4.5"
                  fill={theme.accent}
                />
              </g>
            );
          })}

          {/* 3D HBM Stacked Dies (Left Side) */}
          {hbmLayers.map((layer, idx) => {
            const layerDelay = hbmStart + idx * Math.max(3, Math.round(7 / speed));
            const layerSpring = spring({
              frame: Math.max(0, frame - layerDelay),
              fps,
              config: { damping: 16, stiffness: 130 },
            });
            const yBase = 212 - (3 - idx) * 42 - (1 - layerSpring) * 35;
            const isTop = idx === 0;
            return (
              <g key={layer.label} opacity={layerSpring}>
                {/* Vertical TSV micro-bumps connecting layers */}
                {idx < 3 ? (
                  <g>
                    {[120, 155, 190, 225, 260].map((vx) => (
                      <line
                        key={vx}
                        x1={vx}
                        y1={yBase + 28}
                        x2={vx}
                        y2={yBase + 46}
                        stroke={theme.accent}
                        strokeWidth="3"
                      />
                    ))}
                  </g>
                ) : null}

                {/* Isometric DRAM slab */}
                <polygon
                  points={`190,${yBase - 30} 305,${yBase} 190,${yBase + 30} 75,${yBase}`}
                  fill={isTop ? theme.accent : theme.surface}
                  stroke={theme.ink}
                  strokeWidth="2.5"
                />
                <polygon
                  points={`75,${yBase} 190,${yBase + 30} 190,${yBase + 46} 75,${yBase + 16}`}
                  fill={isTop ? '#C8521B' : theme.accentSoft}
                  stroke={theme.ink}
                  strokeWidth="2"
                />
                <polygon
                  points={`305,${yBase} 190,${yBase + 30} 190,${yBase + 46} 305,${yBase + 16}`}
                  fill={isTop ? '#9E3C10' : '#E7A87B'}
                  stroke={theme.ink}
                  strokeWidth="2"
                />
                <text
                  x="190"
                  y={yBase + 6}
                  textAnchor="middle"
                  fill={isTop ? '#FFF7F0' : theme.ink}
                  fontFamily="Montserrat, sans-serif"
                  fontSize="13"
                  fontWeight="800"
                >
                  {layer.label}
                </text>
              </g>
            );
          })}
        </svg>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 12,
          }}
        >
          <div
            style={{
              padding: '12px 16px',
              borderRadius: 12,
              backgroundColor: 'rgba(255, 247, 240, 0.08)',
              borderLeft: `4px solid ${theme.accent}`,
              fontFamily: 'Be Vietnam Pro, sans-serif',
              fontSize: 16,
              fontWeight: 600,
            }}
          >
            <strong style={{ color: theme.accentSoft }}>Nvidia AI:</strong> Bộ nhớ HBM xếp chồng
          </div>
          <div
            style={{
              padding: '12px 16px',
              borderRadius: 12,
              backgroundColor: 'rgba(255, 247, 240, 0.08)',
              borderLeft: `4px solid ${theme.accentSoft}`,
              fontFamily: 'Be Vietnam Pro, sans-serif',
              fontSize: 16,
              fontWeight: 600,
            }}
          >
            <strong style={{ color: theme.accentSoft }}>PC cá nhân:</strong> Unified Memory tốc độ cao
          </div>
        </div>
      </div>
    </div>
  );
};
