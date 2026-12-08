import React from 'react';
import { interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { EpisodeTheme } from '../../types/episode';

interface ModelMatrixTransferProps {
  theme: EpisodeTheme;
  durationInFrames: number;
  brandBanner?: string | null;
  speed?: number;
}

const TOKENS = ['"Trí"', '"tuệ"', '"nhân"', '"tạo"', '"đang"', '"tính"', '"toán..."'];

export const ModelMatrixTransfer: React.FC<ModelMatrixTransferProps> = ({
  theme,
  brandBanner,
  speed = 1,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({ frame, fps, config: { damping: 18, stiffness: 120 } });

  // Every cycleLen frames (scaled by playback speed), a new token pops out and triggers a full-matrix flash sweep
  const cycleLen = Math.max(24, Math.round(68 / speed));
  const cycleIndex = Math.floor(frame / cycleLen);
  const cycleFrame = frame % cycleLen;
  const activeToken = TOKENS[cycleIndex % TOKENS.length];

  // Sweep progress across rows of the 8x5 AI Model grid
  const sweepEnd = Math.max(12, Math.round(34 / speed));
  const sweepProgress = interpolate(cycleFrame, [0, sweepEnd], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Token pop animation
  const popPeak = Math.max(4, Math.round(10 / speed));
  const popHold = Math.max(popPeak + 2, cycleLen - Math.max(6, Math.round(12 / speed)));
  const tokenScale = interpolate(cycleFrame, [0, popPeak, popHold, cycleLen - 1], [0.85, 1.04, 1, 0.92], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Blinking WAITING... status on the chip core
  const waitBlink = Math.floor((frame * speed) / 14) % 2 === 0;

  const rows = 5;
  const cols = 8;

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '22px 24px',
        boxSizing: 'border-box',
        opacity: enter,
      }}
    >
      {/* Top: Token Output + AI Model Matrix Grid */}
      <div
        style={{
          backgroundColor: theme.surfaceAlt,
          borderRadius: 20,
          padding: '18px 20px',
          border: `2px solid ${theme.ink}`,
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 14,
          }}
        >
          <div>
            <div
              style={{
                fontFamily: 'Montserrat, sans-serif',
                fontSize: 13,
                fontWeight: 800,
                letterSpacing: '0.12em',
                color: theme.ink,
              }}
            >
              AI MODEL • HÀNG TỶ THAM SỐ
            </div>
            <div
              style={{
                fontFamily: 'Be Vietnam Pro, sans-serif',
                fontSize: 15,
                fontWeight: 600,
                color: 'rgba(40,39,37,0.72)',
              }}
            >
              Quét 100% bộ não cho mỗi từ mới
            </div>
          </div>

          {/* Generated Token Pill */}
          <div
            style={{
              padding: '8px 16px',
              borderRadius: 12,
              backgroundColor: theme.accent,
              color: '#FFF7F0',
              fontFamily: 'Be Vietnam Pro, sans-serif',
              fontSize: 20,
              fontWeight: 800,
              transform: `scale(${tokenScale})`,
              boxShadow: '0 6px 16px rgba(246, 112, 48, 0.35)',
            }}
          >
            +1 từ: {activeToken}
          </div>
        </div>

        {/* 8x5 Parameter Matrix Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${cols}, 1fr)`,
            gap: 8,
            padding: 12,
            borderRadius: 14,
            backgroundColor: theme.ink,
          }}
        >
          {Array.from({ length: rows * cols }).map((_, idx) => {
            const r = Math.floor(idx / cols);
            const c = idx % cols;
            const normPos = (r * cols + c) / (rows * cols);
            const dist = Math.abs(sweepProgress - normPos);
            const isLit = sweepProgress > 0.02 && sweepProgress < 0.98 && dist < 0.28;
            const isAlreadyScanned = normPos <= sweepProgress;

            return (
              <div
                key={idx}
                style={{
                  height: 46,
                  borderRadius: 8,
                  backgroundColor: isLit
                    ? theme.accent
                    : isAlreadyScanned
                    ? theme.accentSoft
                    : 'rgba(255, 247, 240, 0.14)',
                  border: isLit ? '1.5px solid #FFF7F0' : '1px solid transparent',
                  boxShadow: isLit ? '0 0 12px rgba(246, 112, 48, 0.8)' : 'none',
                }}
              />
            );
          })}
        </div>
      </div>

      {/* Middle: Narrow Transfer Bus with Flowing Light Packets */}
      <div
        style={{
          position: 'relative',
          flex: 1,
          minHeight: 160,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '10px 0',
        }}
      >
        <svg viewBox="140 0 320 150" preserveAspectRatio="xMidYMid meet" style={{ width: '100%', height: '100%' }}>
          {/* Narrow data bus walls */}
          <rect
            x="252"
            y="6"
            width="96"
            height="138"
            rx="10"
            fill={theme.surfaceAlt}
            stroke={theme.ink}
            strokeWidth="3.5"
          />
          <line x1="300" y1="14" x2="300" y2="136" stroke="rgba(40,39,37,0.14)" strokeWidth="2" strokeDasharray="6 6" />

          {/* Moving light packets from RAM Model -> Chip */}
          {[0, 1, 2, 3].map((pIdx) => {
            const pNorm = ((frame * 2.4 * speed + pIdx * 36) % 144) / 144;
            const py = 14 + pNorm * 116;
            const px = pIdx % 2 === 0 ? 278 : 322;
            return (
              <rect
                key={pIdx}
                x={px - 7}
                y={py - 12}
                width="14"
                height="24"
                rx="7"
                fill={theme.accent}
              />
            );
          })}

          {/* Downward direction chevron */}
          <polygon points="285,122 315,122 300,138" fill={theme.ink} />
        </svg>

        <div
          style={{
            position: 'absolute',
            left: 12,
            backgroundColor: theme.surface,
            border: `1.5px solid ${theme.ink}`,
            borderRadius: 10,
            padding: '8px 12px',
          }}
        >
          <div
            style={{
              fontFamily: 'Montserrat, sans-serif',
              fontSize: 12,
              fontWeight: 800,
              color: theme.accent,
            }}
          >
            CHỤC GB / MỖI TỪ
          </div>
          <div
            style={{
              fontFamily: 'Be Vietnam Pro, sans-serif',
              fontSize: 14,
              fontWeight: 700,
              color: theme.ink,
            }}
          >
            Đẩy qua bus hẹp
          </div>
        </div>
      </div>

      {/* Bottom: Chip Core Blinking WAITING... */}
      <div
        style={{
          position: 'relative',
          overflow: 'hidden',
          backgroundColor: theme.ink,
          borderRadius: 20,
          padding: '20px 24px',
          border: `2.5px solid ${waitBlink ? theme.accent : theme.accentSoft}`,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        {brandBanner ? (
          <img
            src={staticFile(brandBanner)}
            alt=""
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              opacity: 0.14,
              pointerEvents: 'none',
            }}
          />
        ) : null}

        <div style={{ position: 'relative', zIndex: 2 }}>
          <div
            style={{
              fontFamily: 'Montserrat, sans-serif',
              fontSize: 13,
              fontWeight: 700,
              letterSpacing: '0.12em',
              color: theme.accentSoft,
            }}
          >
            LÕI TÍNH TOÁN CHIP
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
            Chờ nạp đủ tham số
          </div>
        </div>

        <div
          style={{
            position: 'relative',
            zIndex: 2,
            padding: '10px 18px',
            borderRadius: 12,
            backgroundColor: waitBlink ? theme.accent : 'rgba(255, 247, 240, 0.12)',
            border: `2px solid ${theme.accent}`,
            fontFamily: 'Montserrat, sans-serif',
            fontSize: 20,
            fontWeight: 800,
            letterSpacing: '0.08em',
            color: '#FFF7F0',
          }}
        >
          WAITING...
        </div>
      </div>
    </div>
  );
};
