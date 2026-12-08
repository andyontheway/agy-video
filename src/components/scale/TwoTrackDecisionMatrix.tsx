import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { EpisodeTheme } from '../../types/episode';

interface TwoTrackDecisionMatrixProps {
  theme: EpisodeTheme;
  durationInFrames: number;
  speed?: number;
}

const WEB_ROWS = [
  { label: 'Mỏng nhẹ', note: 'Mang đi linh hoạt cả ngày' },
  { label: 'Pin trâu', note: 'Tối ưu thời lượng thực tế' },
  { label: 'Màn hình đẹp', note: 'Đọc, viết, làm việc web' },
];

const LOCAL_ROWS = [
  { label: 'RAM 24–32GB+', note: 'Gánh model & tác vụ nặng' },
  { label: 'GPU mạnh', note: 'VRAM cao, xử lý đồ họa AI' },
  { label: 'SSD nhanh', note: 'NVMe chứa model hàng chục GB' },
];

export const TwoTrackDecisionMatrix: React.FC<TwoTrackDecisionMatrixProps> = ({
  theme,
  speed = 1,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f = frame * speed;

  const leftSpring = spring({
    frame: Math.max(0, Math.round(f - 6)),
    fps,
    config: { damping: 24, stiffness: 120 },
  });
  const rightSpring = spring({
    frame: Math.max(0, Math.round(f - 30)),
    fps,
    config: { damping: 24, stiffness: 120 },
  });

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        padding: 26,
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}
    >
      {/* Header Bar */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderBottom: '1px solid #DDD3C5',
          paddingBottom: 12,
          marginBottom: 16,
          fontFamily: 'JetBrains Mono, monospace',
          fontSize: 13,
          fontWeight: 700,
          color: 'rgba(29, 27, 24, 0.72)',
          letterSpacing: '0.06em',
        }}
      >
        <span>[BUYING_FORMULA // 2_TRACKS]</span>
        <span>ALLOCATE BUDGET</span>
      </div>

      {/* Minimalist 2-Column Hairline Comparison Table */}
      <div
        style={{
          flex: 1,
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          border: `1.5px solid ${theme.ink}`,
          borderRadius: 18,
          backgroundColor: theme.surface,
          boxShadow: `2px 3px 0 ${theme.ink}`,
          overflow: 'hidden',
        }}
      >
        {/* LEFT COLUMN: WEB AI */}
        <div
          style={{
            opacity: leftSpring,
            transform: `translate3d(0, ${interpolate(leftSpring, [0, 1], [16, 0])}px, 0)`,
            display: 'flex',
            flexDirection: 'column',
            borderRight: `1.5px solid ${theme.ink}`,
          }}
        >
          <div
            style={{
              padding: '18px 18px 16px',
              backgroundColor: '#E7DDF5',
              borderBottom: `1.5px solid ${theme.ink}`,
            }}
          >
            <div
              style={{
                fontFamily: 'JetBrains Mono, monospace',
                fontSize: 11,
                fontWeight: 800,
                letterSpacing: '0.08em',
                color: theme.ink,
                marginBottom: 4,
              }}
            >
              [TRACK_01 // CLOUD]
            </div>
            <div
              style={{
                fontFamily: 'Be Vietnam Pro, sans-serif',
                fontSize: 24,
                fontWeight: 800,
                color: theme.ink,
              }}
            >
              WEB AI
            </div>
          </div>

          <div
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-evenly',
              padding: '8px 18px',
            }}
          >
            {WEB_ROWS.map((row, idx) => (
              <div
                key={row.label}
                style={{
                  padding: '14px 0',
                  borderTop: idx > 0 ? '1px solid #DDD3C5' : 'none',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    fontFamily: 'Be Vietnam Pro, sans-serif',
                    fontSize: 21,
                    fontWeight: 800,
                    color: theme.ink,
                  }}
                >
                  <span
                    style={{
                      width: 10,
                      height: 10,
                      borderRadius: 2,
                      backgroundColor: '#E7DDF5',
                      border: `1.5px solid ${theme.ink}`,
                      flexShrink: 0,
                    }}
                  />
                  {row.label}
                </div>
                <div
                  style={{
                    fontFamily: 'Be Vietnam Pro, sans-serif',
                    fontSize: 14,
                    fontWeight: 600,
                    color: 'rgba(29, 27, 24, 0.68)',
                    marginTop: 5,
                    paddingLeft: 18,
                  }}
                >
                  {row.note}
                </div>
              </div>
            ))}
          </div>

          <div
            style={{
              margin: '0 14px 14px',
              padding: '10px 12px',
              borderRadius: 10,
              backgroundColor: '#F4EBE0',
              border: `1px solid ${theme.ink}`,
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: 12,
              fontWeight: 800,
              textAlign: 'center',
              color: theme.ink,
            }}
          >
            SKIP &quot;AI PC&quot; TAX
          </div>
        </div>

        {/* RIGHT COLUMN: LOCAL AI / PRO (Sage Highlighted Header) */}
        <div
          style={{
            opacity: rightSpring,
            transform: `translate3d(0, ${interpolate(rightSpring, [0, 1], [16, 0])}px, 0)`,
            display: 'flex',
            flexDirection: 'column',
            backgroundColor: '#F6F9EE',
          }}
        >
          <div
            style={{
              padding: '18px 18px 16px',
              backgroundColor: '#CFE3B2',
              borderBottom: `1.5px solid ${theme.ink}`,
            }}
          >
            <div
              style={{
                fontFamily: 'JetBrains Mono, monospace',
                fontSize: 11,
                fontWeight: 800,
                letterSpacing: '0.08em',
                color: theme.ink,
                marginBottom: 4,
              }}
            >
              [TRACK_02 // POWER]
            </div>
            <div
              style={{
                fontFamily: 'Be Vietnam Pro, sans-serif',
                fontSize: 24,
                fontWeight: 800,
                color: theme.ink,
              }}
            >
              LOCAL AI / PRO
            </div>
          </div>

          <div
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-evenly',
              padding: '8px 18px',
            }}
          >
            {LOCAL_ROWS.map((row, idx) => (
              <div
                key={row.label}
                style={{
                  padding: '14px 0',
                  borderTop: idx > 0 ? '1px solid #DDD3C5' : 'none',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    fontFamily: 'Be Vietnam Pro, sans-serif',
                    fontSize: 21,
                    fontWeight: 800,
                    color: theme.ink,
                  }}
                >
                  <span
                    style={{
                      width: 10,
                      height: 10,
                      borderRadius: 2,
                      backgroundColor: '#7FC278',
                      border: `1.5px solid ${theme.ink}`,
                      flexShrink: 0,
                    }}
                  />
                  {row.label}
                </div>
                <div
                  style={{
                    fontFamily: 'Be Vietnam Pro, sans-serif',
                    fontSize: 14,
                    fontWeight: 600,
                    color: 'rgba(29, 27, 24, 0.72)',
                    marginTop: 5,
                    paddingLeft: 18,
                  }}
                >
                  {row.note}
                </div>
              </div>
            ))}
          </div>

          <div
            style={{
              margin: '0 14px 14px',
              padding: '10px 12px',
              borderRadius: 10,
              backgroundColor: '#FCDBBD',
              border: `1.5px solid ${theme.ink}`,
              boxShadow: `1.5px 2px 0 ${theme.ink}`,
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: 12,
              fontWeight: 800,
              textAlign: 'center',
              color: theme.ink,
            }}
          >
            INVEST IN RAM + GPU
          </div>
        </div>
      </div>
    </div>
  );
};
