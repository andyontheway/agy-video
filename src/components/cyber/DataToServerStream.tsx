import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { EpisodeTheme } from '../../types/episode';

interface CyberDiagramProps {
  theme: EpisodeTheme;
  durationInFrames: number;
  speed?: number;
}

const PACKETS = [
  { label: 'KEY', laneX: 165, offset: 0.0 },
  { label: 'CONTRACT', laneX: 300, offset: 0.34 },
  { label: 'BANK_ID', laneX: 435, offset: 0.68 },
];

export const DataToServerStream: React.FC<CyberDiagramProps> = ({ theme, speed = 1 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f = frame * speed;

  const enter = spring({ frame, fps, config: { damping: 18, stiffness: 120 } });
  const pulse = 0.5 + 0.5 * Math.sin(f * 0.14);

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '22px 26px',
        boxSizing: 'border-box',
        opacity: enter,
      }}
    >
      {/* Top: Massive Glowing AI Server / Training Core */}
      <div
        style={{
          borderRadius: 18,
          backgroundColor: theme.surfaceAlt,
          border: `2px solid ${theme.accentSoft}`,
          boxShadow: `0 0 ${22 + pulse * 14}px ${theme.accentSoft}38`,
          padding: '18px 22px',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div
              style={{
                fontFamily: 'JetBrains Mono, monospace',
                fontSize: 13,
                fontWeight: 700,
                color: theme.accentSoft,
                letterSpacing: '0.08em',
              }}
            >
              REMOTE_NODE // CLOUD_STORAGE
            </div>
            <div
              style={{
                fontFamily: 'Montserrat, sans-serif',
                fontSize: 28,
                fontWeight: 800,
                color: theme.ink,
                marginTop: 4,
              }}
            >
              AI TRAINING SERVER
            </div>
          </div>

          <div
            style={{
              padding: '8px 14px',
              borderRadius: 10,
              backgroundColor: `${theme.accentSoft}24`,
              border: `1.5px solid ${theme.accentSoft}`,
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: 13,
              fontWeight: 800,
              color: theme.accentSoft,
            }}
          >
            DEFAULT: OPT-IN
          </div>
        </div>

        {/* Server Blades Visual */}
        <div style={{ display: 'flex', gap: 10, marginTop: 14 }}>
          {[0, 1, 2, 3].map((rack) => {
            const active = Math.floor(f / 10 + rack) % 4 === 0;
            return (
              <div
                key={rack}
                style={{
                  flex: 1,
                  height: 36,
                  borderRadius: 8,
                  backgroundColor: 'rgba(15, 23, 42, 0.95)',
                  border: `1px solid ${active ? theme.accentSoft : `${theme.accent}44`}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0 10px',
                }}
              >
                <span
                  style={{
                    fontFamily: 'JetBrains Mono, monospace',
                    fontSize: 11,
                    color: 'rgba(248,250,252,0.7)',
                  }}
                >
                  NODE_0{rack + 1}
                </span>
                <span
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    backgroundColor: active ? theme.accentSoft : theme.accent,
                    boxShadow: `0 0 8px ${active ? theme.accentSoft : theme.accent}`,
                  }}
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* Center: Digital PCB Traces + Glowing Data Packets traveling UP */}
      <div style={{ position: 'relative', flex: 1, minHeight: 330, margin: '8px 0' }}>
        <svg viewBox="0 0 600 340" preserveAspectRatio="xMidYMid meet" style={{ width: '100%', height: '100%' }}>
          {/* PCB Traces from Smartphone (bottom) to Server (top) */}
          {[
            'M 230 330 L 230 250 L 165 205 L 165 10',
            'M 300 330 L 300 10',
            'M 370 330 L 370 250 L 435 205 L 435 10',
          ].map((d, idx) => (
            <g key={idx}>
              <path
                d={d}
                fill="none"
                stroke={theme.accent}
                strokeOpacity={0.22}
                strokeWidth={5}
                strokeLinejoin="round"
              />
              <path
                d={d}
                fill="none"
                stroke={theme.accent}
                strokeOpacity={0.68}
                strokeWidth={2}
                strokeDasharray="10 8"
                strokeDashoffset={f * 1.8}
                strokeLinejoin="round"
              />
            </g>
          ))}

          {/* PCB Junction Nodes */}
          {[
            [165, 205],
            [230, 250],
            [300, 170],
            [370, 250],
            [435, 205],
          ].map(([nx, ny], idx) => (
            <circle
              key={idx}
              cx={nx}
              cy={ny}
              r={5.5}
              fill="#050811"
              stroke={theme.accent}
              strokeWidth={2.5}
            />
          ))}

          {/* Red Glowing Data Packets flowing upward */}
          {PACKETS.map((pkt, idx) => {
            const t = (f * 0.014 + pkt.offset) % 1;
            const py = interpolate(t, [0, 1], [312, 24]);
            let px = pkt.laneX;
            if (idx === 0 && py > 205) {
              const segT = interpolate(py, [205, 250], [1, 0], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              });
              px = interpolate(segT, [0, 1], [230, 165]);
            } else if (idx === 2 && py > 205) {
              const segT = interpolate(py, [205, 250], [1, 0], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              });
              px = interpolate(segT, [0, 1], [370, 435]);
            }

            const boxW = pkt.label.length * 11 + 26;
            return (
              <g key={pkt.label} transform={`translate(${px}, ${py})`}>
                <rect
                  x={-boxW / 2}
                  y={-18}
                  width={boxW}
                  height={36}
                  rx={8}
                  fill="#050811"
                  stroke={theme.accentSoft}
                  strokeWidth={2.2}
                />
                <circle cx={-boxW / 2 + 12} cy={0} r={4} fill={theme.accentSoft} />
                <text
                  x={6}
                  y={5}
                  textAnchor="middle"
                  fill={theme.ink}
                  fontFamily="JetBrains Mono, monospace"
                  fontSize={14}
                  fontWeight={800}
                >
                  {pkt.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Bottom: Smartphone Source Node */}
      <div
        style={{
          borderRadius: 18,
          backgroundColor: 'rgba(15, 23, 42, 0.94)',
          border: `1.5px solid ${theme.accent}88`,
          padding: '16px 22px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div
            style={{
              width: 52,
              height: 68,
              borderRadius: 10,
              backgroundColor: '#050811',
              border: `2px solid ${theme.accent}`,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              padding: 6,
              boxSizing: 'border-box',
            }}
          >
            <div style={{ height: 6, borderRadius: 3, backgroundColor: `${theme.accent}55` }} />
            <div style={{ height: 14, borderRadius: 4, backgroundColor: `${theme.accentSoft}66` }} />
            <div style={{ height: 8, borderRadius: 3, backgroundColor: `${theme.accent}88` }} />
          </div>
          <div>
            <div
              style={{
                fontFamily: 'JetBrains Mono, monospace',
                fontSize: 12,
                fontWeight: 700,
                color: theme.accent,
              }}
            >
              CLIENT_APP // FREE_TIER
            </div>
            <div
              style={{
                fontFamily: 'Be Vietnam Pro, sans-serif',
                fontSize: 22,
                fontWeight: 800,
                color: theme.ink,
                marginTop: 2,
              }}
            >
              Khung chat AI trên thiết bị
            </div>
            <div
              style={{
                fontFamily: 'Be Vietnam Pro, sans-serif',
                fontSize: 14,
                color: 'rgba(248, 250, 252, 0.72)',
                marginTop: 2,
              }}
            >
              Mật khẩu, số tài khoản, bí mật công ty → gửi đi tức thì
            </div>
          </div>
        </div>

        <span
          style={{
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: 13,
            fontWeight: 800,
            color: theme.accentSoft,
            opacity: 0.6 + 0.4 * pulse,
          }}
        >
          TX ↑
        </span>
      </div>
    </div>
  );
};
