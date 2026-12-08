import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { EpisodeTheme } from '../../types/episode';

interface HardwarePriorityStackProps {
  theme: EpisodeTheme;
  durationInFrames: number;
  speed?: number;
}

interface PriorityItem {
  index: string;
  title: string;
  tag: string;
  detail: string;
  weightPct: number;
  cardBg: string;
  barBg: string;
  delay: number;
  featured?: boolean;
}

const ITEMS: PriorityItem[] = [
  {
    index: '01',
    title: 'RAM / VRAM',
    tag: '[PRIORITY #1 // CRITICAL]',
    detail: 'Càng lớn càng tốt để nạp trọn mô hình AI trên máy',
    weightPct: 92,
    cardBg: '#CFE3B2',
    barBg: '#7FC278',
    delay: 8,
    featured: true,
  },
  {
    index: '02',
    title: 'GPU',
    tag: '[PRIORITY #2 // COMPUTE]',
    detail: 'Quyết định tốc độ sinh token, xử lý ảnh & video nặng',
    weightPct: 68,
    cardBg: '#FCDBBD',
    barBg: '#D0683A',
    delay: 36,
  },
  {
    index: '03',
    title: 'NVMe SSD',
    tag: '[PRIORITY #3 // STORAGE]',
    detail: 'Tốc độ cao để lưu và nạp file model nặng hàng chục GB',
    weightPct: 45,
    cardBg: '#E7DDF5',
    barBg: '#1D1B18',
    delay: 64,
  },
];

export const HardwarePriorityStack: React.FC<HardwarePriorityStackProps> = ({
  theme,
  speed = 1,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f = frame * speed;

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
          fontFamily: 'JetBrains Mono, monospace',
          fontSize: 13,
          fontWeight: 700,
          color: 'rgba(29, 27, 24, 0.75)',
          letterSpacing: '0.06em',
        }}
      >
        <span>[LOCAL_AI // PRIORITY_STACK]</span>
        <span>DON&apos;T START WITH CPU</span>
      </div>

      {/* 3 Sequential Vertical Bento Cards */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 18,
          flex: 1,
          justifyContent: 'center',
        }}
      >
        {ITEMS.map((item) => {
          const itemSpring = spring({
            frame: Math.max(0, Math.round(f - item.delay)),
            fps,
            config: { damping: 24, stiffness: 120 },
          });
          const y = interpolate(itemSpring, [0, 1], [28, 0]);
          const barFill = interpolate(
            f,
            [item.delay + 10, item.delay + 44],
            [0, item.weightPct],
            {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            }
          );

          return (
            <div
              key={item.index}
              style={{
                opacity: itemSpring,
                transform: `translate3d(0, ${y}px, 0)`,
                backgroundColor: item.featured ? '#E8EFD9' : theme.surface,
                border: `1.5px solid ${theme.ink}`,
                borderRadius: 16,
                padding: item.featured ? '20px 22px' : '17px 22px',
                boxShadow: item.featured
                  ? `2.5px 3.5px 0 ${theme.ink}`
                  : `1.5px 2.5px 0 ${theme.ink}`,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: 8,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span
                    style={{
                      padding: '4px 11px',
                      borderRadius: 8,
                      backgroundColor: item.cardBg,
                      border: `1.5px solid ${theme.ink}`,
                      fontFamily: 'JetBrains Mono, monospace',
                      fontSize: 18,
                      fontWeight: 800,
                      color: theme.ink,
                    }}
                  >
                    {item.index}
                  </span>
                  <span
                    style={{
                      fontFamily: 'Be Vietnam Pro, sans-serif',
                      fontSize: item.featured ? 30 : 26,
                      fontWeight: 800,
                      color: theme.ink,
                    }}
                  >
                    {item.title}
                  </span>
                </div>

                <span
                  style={{
                    fontFamily: 'JetBrains Mono, monospace',
                    fontSize: 11,
                    fontWeight: 800,
                    color: theme.ink,
                    padding: '4px 8px',
                    borderRadius: 6,
                    backgroundColor: item.cardBg,
                    border: `1px solid ${theme.ink}`,
                  }}
                >
                  {item.tag}
                </span>
              </div>

              <div
                style={{
                  fontFamily: 'Be Vietnam Pro, sans-serif',
                  fontSize: 16,
                  fontWeight: 600,
                  color: 'rgba(29, 27, 24, 0.8)',
                  marginBottom: 12,
                }}
              >
                {item.detail}
              </div>

              {/* Priority Weight Bar */}
              <div
                style={{
                  height: item.featured ? 18 : 14,
                  borderRadius: 6,
                  backgroundColor: '#F4EBE0',
                  border: `1.5px solid ${theme.ink}`,
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    width: `${barFill}%`,
                    height: '100%',
                    backgroundColor: item.barBg,
                    borderRight: barFill > 2 ? `1.5px solid ${theme.ink}` : 'none',
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer Note */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          paddingTop: 12,
          borderTop: '1px solid #DDD3C5',
          fontFamily: 'JetBrains Mono, monospace',
          fontSize: 12,
          fontWeight: 700,
          color: 'rgba(29, 27, 24, 0.68)',
        }}
      >
        <span>BOTTLENECK_ORDER: RAM &gt; GPU &gt; SSD</span>
        <span>[OFFLINE / PRIVACY]</span>
      </div>
    </div>
  );
};
