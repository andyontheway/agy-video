import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { EpisodeTheme } from '../../types/episode';

interface CyberDiagramProps {
  theme: EpisodeTheme;
  durationInFrames: number;
  speed?: number;
}

export const PrivacyChecklistAndRedact: React.FC<CyberDiagramProps> = ({ theme, speed = 1 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f = frame * speed;

  const enter = spring({ frame, fps, config: { damping: 18, stiffness: 120 } });

  const step1Spring = spring({
    frame: Math.max(0, Math.round(f - 6)),
    fps,
    config: { damping: 16, stiffness: 130 },
  });
  const step2Spring = spring({
    frame: Math.max(0, Math.round(f - 52)),
    fps,
    config: { damping: 16, stiffness: 130 },
  });

  // Laser sweep across prompt card from left (0%) to right (100%)
  const laserProgress = interpolate(f, [70, 175], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const redactName = laserProgress >= 0.34;
  const redactPhone = laserProgress >= 0.62;
  const redactCode = laserProgress >= 0.84;

  const step1Text = "1. Tắt 'Cải thiện mô hình'";
  const step2Text = '2. Xóa thông tin nhạy cảm';
  const typed1 = step1Text.slice(0, Math.min(step1Text.length, Math.max(0, Math.floor((f - 6) * 1.1))));
  const typed2 = step2Text.slice(0, Math.min(step2Text.length, Math.max(0, Math.floor((f - 52) * 1.1))));

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '24px 26px',
        boxSizing: 'border-box',
        gap: 18,
        opacity: enter,
      }}
    >
      {/* Top: Terminal 2-Step Checklist */}
      <div
        style={{
          borderRadius: 18,
          backgroundColor: theme.surfaceAlt,
          border: `1.5px solid ${theme.accent}66`,
          padding: '20px 22px',
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: 13,
            fontWeight: 700,
            color: theme.accent,
          }}
        >
          <span>DEFENSE_PROTOCOL // 2_STEPS</span>
          <span>LOCAL_GUARD</span>
        </div>

        {/* Step 1 */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '14px 16px',
            borderRadius: 12,
            backgroundColor: 'rgba(15, 23, 42, 0.94)',
            border: `1px solid ${theme.accent}55`,
            opacity: step1Spring,
          }}
        >
          <div>
            <div
              style={{
                fontFamily: 'Be Vietnam Pro, sans-serif',
                fontSize: 22,
                fontWeight: 800,
                color: theme.ink,
              }}
            >
              {typed1}
              {typed1.length < step1Text.length ? (
                <span style={{ color: theme.accent }}>_</span>
              ) : null}
            </div>
            <div
              style={{
                fontFamily: 'JetBrains Mono, monospace',
                fontSize: 13,
                color: 'rgba(248, 250, 252, 0.7)',
                marginTop: 4,
              }}
            >
              Cài đặt → Kiểm soát dữ liệu → OFF
            </div>
          </div>
          <span
            style={{
              padding: '5px 10px',
              borderRadius: 8,
              backgroundColor: `${theme.accent}22`,
              border: `1px solid ${theme.accent}`,
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: 13,
              fontWeight: 800,
              color: theme.accent,
            }}
          >
            [OK]
          </span>
        </div>

        {/* Step 2 */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '14px 16px',
            borderRadius: 12,
            backgroundColor: 'rgba(15, 23, 42, 0.94)',
            border: `1px solid ${theme.accent}55`,
            opacity: step2Spring,
          }}
        >
          <div>
            <div
              style={{
                fontFamily: 'Be Vietnam Pro, sans-serif',
                fontSize: 22,
                fontWeight: 800,
                color: theme.ink,
              }}
            >
              {typed2}
              {typed2.length > 0 && typed2.length < step2Text.length ? (
                <span style={{ color: theme.accent }}>_</span>
              ) : null}
            </div>
            <div
              style={{
                fontFamily: 'JetBrains Mono, monospace',
                fontSize: 13,
                color: 'rgba(248, 250, 252, 0.7)',
                marginTop: 4,
              }}
            >
              Xóa tên riêng, SĐT, mã bí mật trước khi gửi
            </div>
          </div>
          <span
            style={{
              padding: '5px 10px',
              borderRadius: 8,
              backgroundColor: `${theme.accent}22`,
              border: `1px solid ${theme.accent}`,
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: 13,
              fontWeight: 800,
              color: theme.accent,
            }}
          >
            [OK]
          </span>
        </div>
      </div>

      {/* Bottom: Prompt Card Swept by Cyan Laser Scanner -> Instant [REDACTED] */}
      <div
        style={{
          position: 'relative',
          flex: 1,
          borderRadius: 18,
          backgroundColor: 'rgba(15, 23, 42, 0.94)',
          border: `1.5px solid ${theme.accent}77`,
          padding: '22px 24px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 16,
          }}
        >
          <span
            style={{
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: 13,
              fontWeight: 700,
              color: theme.accent,
            }}
          >
            PROMPT_SANITIZER // LASER_SCRUB
          </span>
          <span
            style={{
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: 12,
              fontWeight: 800,
              color: redactCode ? theme.accent : theme.accentSoft,
            }}
          >
            {redactCode ? '3_PII_REMOVED' : 'SCANNING_TEXT...'}
          </span>
        </div>

        <div
          style={{
            fontFamily: 'Be Vietnam Pro, sans-serif',
            fontSize: 24,
            fontWeight: 600,
            lineHeight: 1.7,
            color: theme.ink,
          }}
        >
          <span>"Tóm tắt hợp đồng của khách hàng </span>
          <span
            style={{
              display: 'inline-block',
              padding: '2px 10px',
              borderRadius: 6,
              backgroundColor: redactName ? '#050811' : 'rgba(255, 0, 85, 0.18)',
              border: `1.5px solid ${redactName ? theme.accent : theme.accentSoft}`,
              color: redactName ? theme.accent : theme.ink,
              fontFamily: redactName ? 'JetBrains Mono, monospace' : 'Be Vietnam Pro, sans-serif',
              fontWeight: 800,
              fontSize: redactName ? 19 : 23,
            }}
          >
            {redactName ? '[REDACTED]' : 'Nguyễn Minh Anh'}
          </span>
          <span>, liên hệ SĐT </span>
          <span
            style={{
              display: 'inline-block',
              padding: '2px 10px',
              borderRadius: 6,
              backgroundColor: redactPhone ? '#050811' : 'rgba(255, 0, 85, 0.18)',
              border: `1.5px solid ${redactPhone ? theme.accent : theme.accentSoft}`,
              color: redactPhone ? theme.accent : theme.ink,
              fontFamily: redactPhone ? 'JetBrains Mono, monospace' : 'Be Vietnam Pro, sans-serif',
              fontWeight: 800,
              fontSize: redactPhone ? 19 : 23,
            }}
          >
            {redactPhone ? '[REDACTED]' : '0912 345 678'}
          </span>
          <span>, mã hồ sơ </span>
          <span
            style={{
              display: 'inline-block',
              padding: '2px 10px',
              borderRadius: 6,
              backgroundColor: redactCode ? '#050811' : 'rgba(255, 0, 85, 0.18)',
              border: `1.5px solid ${redactCode ? theme.accent : theme.accentSoft}`,
              color: redactCode ? theme.accent : theme.ink,
              fontFamily: redactCode ? 'JetBrains Mono, monospace' : 'Be Vietnam Pro, sans-serif',
              fontWeight: 800,
              fontSize: redactCode ? 19 : 23,
            }}
          >
            {redactCode ? '[REDACTED]' : 'NS-8842'}
          </span>
          <span>."</span>
        </div>

        {/* Bottom Sanitizer Status Strip */}
        <div
          style={{
            marginTop: 16,
            padding: '12px 16px',
            borderRadius: 10,
            backgroundColor: '#050811',
            border: `1px solid ${redactCode ? theme.accent : `${theme.accent}44`}`,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <span
            style={{
              fontFamily: 'Be Vietnam Pro, sans-serif',
              fontSize: 17,
              fontWeight: 700,
              color: redactCode ? theme.accent : 'rgba(248,250,252,0.72)',
            }}
          >
            {redactCode
              ? 'Dữ liệu nhạy cảm đã được ẩn hoàn toàn trước khi gửi!'
              : 'Đang quét & lọc thông tin cá nhân khỏi prompt...'}
          </span>
          <span
            style={{
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: 12,
              fontWeight: 800,
              color: theme.accent,
            }}
          >
            {redactCode ? 'SAFE' : 'SCRUB'}
          </span>
        </div>

        {/* Vertical Cyan Laser Scanner Beam */}
        {laserProgress > 0 && laserProgress < 1 ? (
          <div
            style={{
              position: 'absolute',
              top: 0,
              bottom: 0,
              left: `${laserProgress * 100}%`,
              width: 4,
              backgroundColor: theme.accent,
              boxShadow: `0 0 22px 6px ${theme.accent}`,
              pointerEvents: 'none',
            }}
          />
        ) : null}
      </div>
    </div>
  );
};
