import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { EpisodeTheme } from '../../types/episode';

interface CyberDiagramProps {
  theme: EpisodeTheme;
  durationInFrames: number;
  speed?: number;
}

export const MissingToggleUI: React.FC<CyberDiagramProps> = ({ theme, speed = 1 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f = frame * speed;

  const enter = spring({ frame, fps, config: { damping: 18, stiffness: 120 } });

  // Timeline:
  // 0..40: cursor scans down to "Cải thiện mô hình AI"
  // 40..72: toggle flashes red #FF0055 warning
  // 72..92: RGB glitch jitter
  // 92+: toggle disappears -> [MISSING_OPTION]
  const cursorMove = interpolate(f, [10, 42], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const cursorX = interpolate(cursorMove, [0, 1], [190, 620]);
  const cursorY = interpolate(cursorMove, [0, 1], [70, 295]);

  const isAlert = f >= 42 && f < 92;
  const isGlitch = f >= 72 && f < 96;
  const isMissing = f >= 92;

  const glitchOffsetX = isGlitch ? Math.sin(f * 3.8) * 10 : 0;
  const glitchOffsetY = isGlitch ? Math.cos(f * 4.5) * 4 : 0;
  const alertPulse = 0.5 + 0.5 * Math.sin(f * 0.55);

  const missingAppear = spring({
    frame: Math.max(0, Math.round(f - 92)),
    fps,
    config: { damping: 15, stiffness: 160 },
  });

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '26px',
        boxSizing: 'border-box',
        opacity: enter,
      }}
    >
      {/* Top HUD Bar */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '12px 18px',
          borderRadius: 12,
          backgroundColor: theme.surfaceAlt,
          border: `1px solid ${isAlert || isMissing ? theme.accentSoft : theme.accent}66`,
        }}
      >
        <span
          style={{
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: 14,
            fontWeight: 700,
            color: theme.accent,
          }}
        >
          SETTINGS // DATA_CONTROLS
        </span>
        <span
          style={{
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: 13,
            fontWeight: 800,
            padding: '4px 10px',
            borderRadius: 6,
            backgroundColor: isMissing || isAlert ? `${theme.accentSoft}28` : `${theme.accent}20`,
            color: isMissing || isAlert ? theme.accentSoft : theme.accent,
            border: `1px solid ${isMissing || isAlert ? theme.accentSoft : theme.accent}88`,
          }}
        >
          {isMissing ? 'STATUS: OPTION_VANISHED' : isAlert ? 'ALERT: OVERRIDE' : 'SCANNING_UI...'}
        </span>
      </div>

      {/* Main Security Settings Card */}
      <div
        style={{
          position: 'relative',
          flex: 1,
          margin: '20px 0',
          borderRadius: 20,
          backgroundColor: 'rgba(15, 23, 42, 0.92)',
          border: `1.5px solid ${theme.accent}44`,
          padding: '26px 24px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          gap: 20,
          overflow: 'hidden',
        }}
      >
        {/* Row 1: Normal Setting */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '18px 20px',
            borderRadius: 14,
            backgroundColor: theme.surfaceAlt,
            border: '1px solid rgba(248, 250, 252, 0.1)',
          }}
        >
          <div>
            <div style={{ fontFamily: 'Be Vietnam Pro, sans-serif', fontSize: 22, fontWeight: 700, color: theme.ink }}>
              Lưu lịch sử trò chuyện
            </div>
            <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 12, color: 'rgba(248,250,252,0.55)', marginTop: 4 }}>
              CHAT_HISTORY_SYNC
            </div>
          </div>
          <div
            style={{
              width: 68,
              height: 36,
              borderRadius: 999,
              backgroundColor: `${theme.accent}33`,
              border: `1.5px solid ${theme.accent}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-end',
              padding: 4,
              boxSizing: 'border-box',
            }}
          >
            <div style={{ width: 26, height: 26, borderRadius: '50%', backgroundColor: theme.accent }} />
          </div>
        </div>

        {/* Row 2: Target "Cải thiện mô hình AI" that flashes red, glitches, and vanishes */}
        <div
          style={{
            position: 'relative',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '22px 20px',
            borderRadius: 16,
            backgroundColor: isMissing
              ? 'rgba(255, 0, 85, 0.08)'
              : isAlert
              ? `rgba(255, 0, 85, ${0.14 + alertPulse * 0.14})`
              : 'rgba(15, 23, 42, 0.98)',
            border: `2px solid ${
              isMissing || isAlert ? theme.accentSoft : `${theme.accent}88`
            }`,
            boxShadow: isMissing || isAlert
              ? `0 0 28px ${theme.accentSoft}44`
              : `0 0 18px ${theme.accent}22`,
            transform: `translate3d(${glitchOffsetX}px, ${glitchOffsetY}px, 0)`,
          }}
        >
          <div>
            <div
              style={{
                fontFamily: 'Be Vietnam Pro, sans-serif',
                fontSize: 24,
                fontWeight: 800,
                color: isMissing ? 'rgba(248,250,252,0.45)' : theme.ink,
                textDecoration: isMissing ? 'line-through' : 'none',
              }}
            >
              Cải thiện mô hình AI
            </div>
            <div
              style={{
                fontFamily: 'Be Vietnam Pro, sans-serif',
                fontSize: 15,
                fontWeight: 500,
                color: isMissing || isAlert ? theme.accentSoft : 'rgba(248, 250, 252, 0.68)',
                marginTop: 5,
              }}
            >
              Dùng dữ liệu chat để huấn luyện mô hình
            </div>
          </div>

          {!isMissing ? (
            <div
              style={{
                width: 74,
                height: 38,
                borderRadius: 999,
                backgroundColor: isAlert ? `${theme.accentSoft}44` : `${theme.accent}33`,
                border: `2px solid ${isAlert ? theme.accentSoft : theme.accent}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'flex-end',
                padding: 4,
                boxSizing: 'border-box',
                opacity: isGlitch ? 0.55 : 1,
              }}
            >
              <div
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: '50%',
                  backgroundColor: isAlert ? theme.accentSoft : theme.accent,
                  boxShadow: `0 0 12px ${isAlert ? theme.accentSoft : theme.accent}`,
                }}
              />
            </div>
          ) : (
            <div
              style={{
                padding: '10px 14px',
                borderRadius: 10,
                backgroundColor: '#050811',
                border: `2px dashed ${theme.accentSoft}`,
                fontFamily: 'JetBrains Mono, monospace',
                fontSize: 14,
                fontWeight: 800,
                color: theme.accentSoft,
                letterSpacing: '0.06em',
                transform: `scale(${interpolate(missingAppear, [0, 1], [0.82, 1])})`,
                boxShadow: `0 0 18px ${theme.accentSoft}55`,
              }}
            >
              [MISSING_OPTION]
            </div>
          )}
        </div>

        {/* Row 3: Export Data */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '18px 20px',
            borderRadius: 14,
            backgroundColor: theme.surfaceAlt,
            border: '1px solid rgba(248, 250, 252, 0.1)',
          }}
        >
          <div>
            <div style={{ fontFamily: 'Be Vietnam Pro, sans-serif', fontSize: 22, fontWeight: 700, color: theme.ink }}>
              Xuất dữ liệu cá nhân
            </div>
            <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 12, color: 'rgba(248,250,252,0.55)', marginTop: 4 }}>
              EXPORT_ARCHIVE.JSON
            </div>
          </div>
          <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 20, color: theme.accent }}>→</span>
        </div>

        {/* Animated Security Scanner Cursor */}
        {!isMissing ? (
          <svg
            viewBox="0 0 36 36"
            style={{
              position: 'absolute',
              left: cursorX,
              top: cursorY,
              width: 34,
              height: 34,
              pointerEvents: 'none',
              filter: `drop-shadow(0 0 8px ${isAlert ? theme.accentSoft : theme.accent})`,
            }}
          >
            <polygon
              points="4,2 30,16 17,19 13,32"
              fill={isAlert ? theme.accentSoft : theme.accent}
              stroke="#050811"
              strokeWidth="2"
            />
          </svg>
        ) : null}
      </div>

      {/* Bottom Warning Strip */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '16px 20px',
          borderRadius: 14,
          backgroundColor: isMissing ? 'rgba(255, 0, 85, 0.14)' : theme.surfaceAlt,
          borderLeft: `5px solid ${isMissing || isAlert ? theme.accentSoft : theme.accent}`,
          borderTop: `1px solid ${isMissing || isAlert ? theme.accentSoft : theme.accent}44`,
          borderRight: `1px solid ${isMissing || isAlert ? theme.accentSoft : theme.accent}44`,
          borderBottom: `1px solid ${isMissing || isAlert ? theme.accentSoft : theme.accent}44`,
        }}
      >
        <span
          style={{
            fontFamily: 'Be Vietnam Pro, sans-serif',
            fontSize: 19,
            fontWeight: 700,
            color: theme.ink,
          }}
        >
          {isMissing
            ? 'Nút tắt biến mất khỏi UI — dữ liệu có nguy cơ bị thu thập mặc định!'
            : 'Đang kiểm tra công tắc kiểm soát dữ liệu người dùng...'}
        </span>
        <span
          style={{
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: 13,
            fontWeight: 800,
            color: isMissing ? theme.accentSoft : theme.accent,
            marginLeft: 12,
          }}
        >
          {isMissing ? 'ERR_404' : 'SCAN'}
        </span>
      </div>
    </div>
  );
};
