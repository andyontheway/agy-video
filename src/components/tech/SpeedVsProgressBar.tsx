import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { EpisodeTheme } from '../../types/episode';

interface SpeedVsProgressBarProps {
  theme: EpisodeTheme;
  durationInFrames: number;
  speed?: number;
}

export const SpeedVsProgressBar: React.FC<SpeedVsProgressBarProps> = ({
  theme,
  durationInFrames,
  speed = 1,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({ frame, fps, config: { damping: 18, stiffness: 120 } });

  // Chip arrow blasts fast from left, slams into the barrier wall
  const impactFrame = Math.max(10, Math.round(28 / speed));
  const arrowStart = Math.max(2, Math.round(4 / speed));
  const arrowProgress = interpolate(frame, [arrowStart, impactFrame], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const impactRecoil =
    frame >= impactFrame
      ? Math.sin((frame - impactFrame) * 0.9 * speed) *
        Math.exp(-(frame - impactFrame) * 0.14 * speed) *
        10
      : 0;
  const arrowX = interpolate(arrowProgress, [0, 1], [-180, 0]) + impactRecoil;

  const sparkScale =
    frame >= impactFrame
      ? interpolate(
          frame,
          [impactFrame, impactFrame + Math.max(8, Math.round(16 / speed))],
          [1.25, 0],
          {
            extrapolateRight: 'clamp',
          }
        )
      : 0;

  // Sluggish RAM loading progress bar (crawls slowly from 8% to 39%)
  const ramPct = interpolate(frame, [6, Math.max(20, durationInFrames - 16)], [8, 39], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  // Slight stutter step effect
  const stutterPct = Math.floor(ramPct * 2) / 2;

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        gap: 28,
        padding: '28px',
        boxSizing: 'border-box',
        opacity: enter,
      }}
    >
      {/* Top Card: High-Speed Chip Slamming Into Wall */}
      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: theme.ink,
          borderRadius: 22,
          padding: '26px 26px 22px',
          color: '#FFF7F0',
          border: `2px solid ${theme.ink}`,
          position: 'relative',
          overflow: 'hidden',
        }}
      >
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
              letterSpacing: '0.14em',
              color: theme.accentSoft,
            }}
          >
            TỐC ĐỘ CHIP XỬ LÝ
          </span>
          <span
            style={{
              padding: '5px 12px',
              borderRadius: 999,
              backgroundColor: frame >= impactFrame ? theme.accent : 'rgba(255,247,240,0.14)',
              fontFamily: 'Montserrat, sans-serif',
              fontSize: 12,
              fontWeight: 800,
              color: '#FFF7F0',
            }}
          >
            {frame >= impactFrame ? 'BỊ CHẶN ĐỨNG!' : 'SIÊU NHANH'}
          </span>
        </div>

        {/* Arrow & Impact Wall SVG */}
        <svg viewBox="0 0 640 160" style={{ width: '100%', flex: 1, minHeight: 200 }}>
          {/* Motion speed lines */}
          {[36, 68, 102, 128].map((y, i) => (
            <line
              key={i}
              x1={20 + ((frame * 12 * speed + i * 35) % 80)}
              y1={y}
              x2={140 + ((frame * 12 * speed + i * 35) % 80)}
              y2={y}
              stroke="rgba(251, 194, 153, 0.35)"
              strokeWidth="4"
              strokeLinecap="round"
            />
          ))}

          {/* High-Speed Chip Arrow */}
          <g transform={`translate(${arrowX}, 0)`}>
            <rect x="60" y="54" width="320" height="52" rx="10" fill={theme.accent} />
            <polygon points="374,30 462,80 374,130" fill={theme.accent} />
            <text
              x="220"
              y="88"
              textAnchor="middle"
              fill="#FFF7F0"
              fontFamily="Montserrat, sans-serif"
              fontSize="24"
              fontWeight="800"
            >
              CHIP MẠNH
            </text>
          </g>

          {/* Barrier Wall representing slow RAM */}
          <rect
            x="472"
            y="14"
            width="28"
            height="132"
            rx="6"
            fill={theme.accentSoft}
            stroke="#FFF7F0"
            strokeWidth="3"
          />
          <rect x="514" y="26" width="106" height="108" rx="12" fill="rgba(255,247,240,0.08)" stroke={theme.accentSoft} strokeWidth="2" />
          <text
            x="567"
            y="74"
            textAnchor="middle"
            fill={theme.accentSoft}
            fontFamily="Montserrat, sans-serif"
            fontSize="16"
            fontWeight="800"
          >
            RAM
          </text>
          <text
            x="567"
            y="102"
            textAnchor="middle"
            fill="#FFF7F0"
            fontFamily="Be Vietnam Pro, sans-serif"
            fontSize="16"
            fontWeight="700"
          >
            Chặn lại
          </text>

          {/* Impact Sparks */}
          {sparkScale > 0.05 ? (
            <g transform={`translate(466, 80) scale(${sparkScale})`}>
              <line x1="-10" y1="-34" x2="-34" y2="-56" stroke={theme.accentSoft} strokeWidth="5" strokeLinecap="round" />
              <line x1="-12" y1="34" x2="-36" y2="56" stroke={theme.accentSoft} strokeWidth="5" strokeLinecap="round" />
              <line x1="-16" y1="0" x2="-46" y2="0" stroke="#FFF7F0" strokeWidth="5" strokeLinecap="round" />
            </g>
          ) : null}
        </svg>
      </div>

      {/* Center VS / Bottleneck Connector */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 14,
          padding: '6px 0',
        }}
      >
        <div style={{ height: 2, flex: 1, backgroundColor: 'rgba(40, 39, 37, 0.16)' }} />
        <div
          style={{
            padding: '8px 18px',
            borderRadius: 999,
            backgroundColor: theme.accentSoft,
            border: `1.5px solid ${theme.ink}`,
            fontFamily: 'Be Vietnam Pro, sans-serif',
            fontSize: 16,
            fontWeight: 800,
            color: theme.ink,
          }}
        >
          Chờ thanh nạp dữ liệu...
        </div>
        <div style={{ height: 2, flex: 1, backgroundColor: 'rgba(40, 39, 37, 0.16)' }} />
      </div>

      {/* Bottom Card: Sluggish Data Loading Progress Bar */}
      <div
        style={{
          flex: 0.9,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: theme.surfaceAlt,
          borderRadius: 22,
          padding: '26px',
          border: `2px solid ${theme.ink}`,
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'baseline',
            marginBottom: 14,
          }}
        >
          <div>
            <div
              style={{
                fontFamily: 'Montserrat, sans-serif',
                fontSize: 13,
                fontWeight: 700,
                letterSpacing: '0.12em',
                color: theme.accent,
              }}
            >
              TIẾN TRÌNH TẢI DỮ LIỆU AI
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
              RAM yếu chạy ì ạch
            </div>
          </div>

          <div
            style={{
              fontFamily: 'Montserrat, sans-serif',
              fontSize: 34,
              fontWeight: 800,
              color: theme.accent,
            }}
          >
            {stutterPct.toFixed(0)}%
          </div>
        </div>

        {/* Sluggish progress bar track */}
        <div
          style={{
            width: '100%',
            height: 32,
            borderRadius: 12,
            backgroundColor: theme.background,
            border: `2px solid ${theme.ink}`,
            overflow: 'hidden',
            padding: 4,
            boxSizing: 'border-box',
          }}
        >
          <div
            style={{
              width: `${stutterPct}%`,
              height: '100%',
              borderRadius: 7,
              backgroundColor: theme.accent,
              backgroundImage:
                'repeating-linear-gradient(45deg, rgba(255,255,255,0.22) 0px, rgba(255,255,255,0.22) 10px, transparent 10px, transparent 20px)',
            }}
          />
        </div>

        <div
          style={{
            marginTop: 14,
            display: 'flex',
            justifyContent: 'space-between',
            fontFamily: 'Be Vietnam Pro, sans-serif',
            fontSize: 16,
            fontWeight: 600,
            color: theme.ink,
          }}
        >
          <span>Chip mạnh phải ngồi chờ dữ liệu</span>
          <span style={{ color: theme.accent, fontWeight: 800 }}>Độ trễ cao</span>
        </div>
      </div>
    </div>
  );
};
