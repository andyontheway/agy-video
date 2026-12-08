import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { EpisodeTheme } from '../../types/episode';

interface TechDiagramProps {
  theme: EpisodeTheme;
  durationInFrames: number;
  speed?: number;
  brandBanner?: string | null;
  brandLogo?: string | null;
  episodeNumber?: number;
  channel?: string;
}

export const BottleneckDiagram: React.FC<TechDiagramProps> = ({ theme, speed = 1 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f = frame * speed;

  const enter = spring({ frame, fps, config: { damping: 18, stiffness: 120 } });
  const pulse = 0.5 + 0.5 * Math.sin(f * 0.24);
  const cpuLoadPct = Math.round(
    interpolate(frame, [0, Math.max(8, Math.round(35 / speed))], [64, 100], {
      extrapolateRight: 'clamp',
    })
  );

  // 8 data packets attempting to move from RAM (bottom) -> Bottleneck Pipe -> CPU/GPU (top)
  const packets = [0, 1, 2, 3, 4, 5, 6, 7];

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '28px 28px 24px',
        boxSizing: 'border-box',
        opacity: enter,
        transform: `translateY(${interpolate(enter, [0, 1], [16, 0])}px)`,
      }}
    >
      {/* Top Block: CPU / GPU Glowing at 100% */}
      <div
        style={{
          width: '100%',
          backgroundColor: theme.ink,
          borderRadius: 20,
          padding: '22px 24px',
          border: `2.5px solid ${theme.accent}`,
          boxShadow: `0 0 ${24 + pulse * 18}px rgba(246, 112, 48, ${0.28 + pulse * 0.22})`,
          color: theme.surface,
          boxSizing: 'border-box',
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
                marginBottom: 4,
              }}
            >
              BỘ XỬ LÝ TRUNG TÂM
            </div>
            <div
              style={{
                fontFamily: 'Montserrat, sans-serif',
                fontSize: 30,
                fontWeight: 800,
                color: '#FFF7F0',
              }}
            >
              CPU / GPU
            </div>
          </div>

          <div
            style={{
              padding: '10px 18px',
              borderRadius: 12,
              backgroundColor: theme.accent,
              color: '#FFF7F0',
              fontFamily: 'Montserrat, sans-serif',
              fontSize: 28,
              fontWeight: 800,
              boxShadow: `0 0 ${12 + pulse * 10}px rgba(246, 112, 48, 0.7)`,
            }}
          >
            {cpuLoadPct}%
          </div>
        </div>

        {/* High-intensity bar */}
        <div
          style={{
            marginTop: 16,
            height: 12,
            borderRadius: 999,
            backgroundColor: 'rgba(255, 247, 240, 0.14)',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              width: `${cpuLoadPct}%`,
              height: '100%',
              background: `linear-gradient(90deg, ${theme.accentSoft}, ${theme.accent})`,
              borderRadius: 999,
            }}
          />
        </div>
        <div
          style={{
            marginTop: 10,
            fontFamily: 'Be Vietnam Pro, sans-serif',
            fontSize: 15,
            fontWeight: 600,
            color: theme.accentSoft,
          }}
        >
          Sẵn sàng tính toán cực nhanh — nhưng đang thiếu dữ liệu đầu vào
        </div>
      </div>

      {/* Center: Pinched Bottleneck SVG Pipe */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          flex: 1,
          minHeight: 280,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '12px 0',
        }}
      >
        <svg viewBox="100 0 400 300" preserveAspectRatio="xMidYMid meet" style={{ width: '100%', height: '100%' }}>
          {/* Outer funnel pipe walls: wide at bottom (RAM), pinched tight in middle, wide at top (CPU) */}
          <path
            d="M 185 10 L 415 10 C 415 80, 326 108, 326 150 C 326 192, 430 220, 430 290 L 170 290 C 170 220, 274 192, 274 150 C 274 108, 185 80, 185 10 Z"
            fill={theme.surfaceAlt}
            stroke={theme.ink}
            strokeWidth="4"
          />

          {/* Pinched warning highlight zone */}
          <rect
            x="266"
            y="118"
            width="68"
            height="64"
            rx="10"
            fill="rgba(246, 112, 48, 0.14)"
            stroke={theme.accent}
            strokeWidth="2.5"
            strokeDasharray="6 4"
          />

          {/* Jammed data packets piling up at the bottom neck & few trickling above */}
          {packets.map((idx) => {
            const isTrickle = idx < 2;
            if (isTrickle) {
              // Slowly trickling through narrow neck up toward CPU
              const cycle = ((f * 1.4 + idx * 48) % 140) / 140;
              const py = 175 - cycle * 155;
              const px = 300 + Math.sin(f * 0.15 + idx) * 6;
              return (
                <circle
                  key={idx}
                  cx={px}
                  cy={py}
                  r={10}
                  fill={theme.accent}
                  stroke={theme.ink}
                  strokeWidth="2"
                />
              );
            }
            // Jammed cluster bouncing against the bottleneck throat (y = 195..265)
            const col = (idx - 2) % 3;
            const row = Math.floor((idx - 2) / 3);
            const jitterX = Math.sin(f * 0.35 + idx * 1.9) * 4;
            const jitterY = Math.cos(f * 0.42 + idx * 1.3) * 3.5;
            const cx = 250 + col * 50 + jitterX;
            const cy = 212 + row * 40 + jitterY;
            return (
              <g key={idx}>
                <circle
                  cx={cx}
                  cy={cy}
                  r={14}
                  fill={idx % 2 === 0 ? theme.accent : theme.accentSoft}
                  stroke={theme.ink}
                  strokeWidth="2.5"
                />
              </g>
            );
          })}

          {/* Pinched Arrows pointing inward */}
          <path d="M 218 150 L 258 150" stroke={theme.accent} strokeWidth="4" strokeLinecap="round" />
          <polygon points="258,142 272,150 258,158" fill={theme.accent} />
          <path d="M 382 150 L 342 150" stroke={theme.accent} strokeWidth="4" strokeLinecap="round" />
          <polygon points="342,142 328,150 342,158" fill={theme.accent} />
        </svg>

        {/* Floating Pill Badge at Bottleneck */}
        <div
          style={{
            position: 'absolute',
            right: 8,
            top: '50%',
            transform: 'translateY(-50%)',
            backgroundColor: theme.ink,
            color: '#FFF7F0',
            padding: '10px 14px',
            borderRadius: 12,
            borderLeft: `4px solid ${theme.accent}`,
            boxShadow: '0 8px 20px rgba(40,39,37,0.18)',
          }}
        >
          <div
            style={{
              fontFamily: 'Montserrat, sans-serif',
              fontSize: 12,
              fontWeight: 700,
              color: theme.accentSoft,
              letterSpacing: '0.08em',
            }}
          >
            CỔ CHAI BĂNG THÔNG
          </div>
          <div
            style={{
              fontFamily: 'Be Vietnam Pro, sans-serif',
              fontSize: 16,
              fontWeight: 700,
              marginTop: 2,
            }}
          >
            Kẹt dữ liệu!
          </div>
        </div>
      </div>

      {/* Bottom Block: RAM */}
      <div
        style={{
          width: '100%',
          backgroundColor: theme.surfaceAlt,
          borderRadius: 20,
          padding: '20px 24px',
          border: `2px solid ${theme.ink}`,
          boxSizing: 'border-box',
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
                color: theme.accent,
                marginBottom: 4,
              }}
            >
              BỘ NHỚ HỆ THỐNG
            </div>
            <div
              style={{
                fontFamily: 'Be Vietnam Pro, sans-serif',
                fontSize: 26,
                fontWeight: 800,
                color: theme.ink,
              }}
            >
              RAM (Bộ nhớ tạm)
            </div>
          </div>

          <div
            style={{
              padding: '8px 14px',
              borderRadius: 10,
              backgroundColor: theme.accentSoft,
              border: `1.5px solid ${theme.ink}`,
              fontFamily: 'Montserrat, sans-serif',
              fontSize: 14,
              fontWeight: 800,
              color: theme.ink,
            }}
          >
            NGHẼN CỔ CHAI
          </div>
        </div>
      </div>
    </div>
  );
};
