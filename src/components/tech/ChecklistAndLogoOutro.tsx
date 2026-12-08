import React from 'react';
import { interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { EpisodeTheme } from '../../types/episode';

interface ChecklistAndLogoOutroProps {
  theme: EpisodeTheme;
  durationInFrames: number;
  brandLogo?: string | null;
  brandBanner?: string | null;
  episodeNumber?: number;
  channel?: string;
  speed?: number;
}

export const ChecklistAndLogoOutro: React.FC<ChecklistAndLogoOutroProps> = ({
  theme,
  durationInFrames,
  brandLogo,
  brandBanner,
  episodeNumber = 1,
  channel = 'Neural Signal',
  speed = 1,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Transition into Dark Contrast Neural Signal Outro during the final ~1.73s (52 frames)
  const outroLen = Math.round(52);
  const outroStart = Math.max(Math.round(durationInFrames * 0.62), durationInFrames - outroLen);
  const checklistOpacity = interpolate(frame, [outroStart - 8, outroStart + 5], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const outroSpring = spring({
    frame: Math.max(0, frame - outroStart),
    fps,
    config: { damping: 16, stiffness: 120 },
  });
  const outroOpacity = interpolate(frame, [outroStart - 4, outroStart + 8], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const item1Spring = spring({
    frame: Math.max(0, frame - Math.round(8 / speed)),
    fps,
    config: { damping: 16, stiffness: 130 },
  });
  const item2Spring = spring({
    frame: Math.max(0, frame - Math.round(52 / speed)),
    fps,
    config: { damping: 16, stiffness: 130 },
  });
  const ctaSpring = spring({
    frame: Math.max(0, frame - Math.round(95 / speed)),
    fps,
    config: { damping: 18, stiffness: 120 },
  });

  const logoSrc = staticFile(brandLogo || 'media/ep01/logo.jpg');
  const bannerSrc = staticFile(brandBanner || 'media/ep01/banner.jpg');
  const epLabel = `EP.${String(episodeNumber).padStart(2, '0')}`;

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        padding: 24,
        boxSizing: 'border-box',
      }}
    >
      {/* PHASE 1: Animated Checklist */}
      <div
        style={{
          position: 'absolute',
          inset: 24,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          gap: 24,
          opacity: checklistOpacity,
        }}
      >
        <div
          style={{
            fontFamily: 'Montserrat, sans-serif',
            fontSize: 15,
            fontWeight: 800,
            letterSpacing: '0.14em',
            color: theme.accent,
            textTransform: 'uppercase',
          }}
        >
          CHECKLIST CHỌN MÁY KỶ NGUYÊN AI
        </div>

        {/* Checklist Item 1 */}
        <div
          style={{
            backgroundColor: theme.surfaceAlt,
            border: `2px solid ${theme.ink}`,
            borderRadius: 20,
            padding: '24px 26px',
            display: 'flex',
            alignItems: 'center',
            gap: 20,
            opacity: item1Spring,
            transform: `translateY(${interpolate(item1Spring, [0, 1], [24, 0])}px)`,
            boxShadow: '0 10px 24px rgba(40,39,37,0.08)',
          }}
        >
          <div
            style={{
              width: 58,
              height: 58,
              borderRadius: 16,
              backgroundColor: theme.accent,
              color: '#FFF7F0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: 'Montserrat, sans-serif',
              fontSize: 32,
              fontWeight: 800,
              flexShrink: 0,
            }}
          >
            ✓
          </div>
          <div>
            <div
              style={{
                fontFamily: 'Be Vietnam Pro, sans-serif',
                fontSize: 28,
                fontWeight: 800,
                color: theme.ink,
              }}
            >
              Dung lượng RAM
            </div>
            <div
              style={{
                fontFamily: 'Be Vietnam Pro, sans-serif',
                fontSize: 17,
                fontWeight: 600,
                color: 'rgba(40,39,37,0.76)',
                marginTop: 4,
              }}
            >
              Đủ GB để chứa trọn mô hình AI trên máy
            </div>
          </div>
        </div>

        {/* Checklist Item 2 */}
        <div
          style={{
            backgroundColor: theme.surfaceAlt,
            border: `2px solid ${theme.ink}`,
            borderRadius: 20,
            padding: '24px 26px',
            display: 'flex',
            alignItems: 'center',
            gap: 20,
            opacity: item2Spring,
            transform: `translateY(${interpolate(item2Spring, [0, 1], [24, 0])}px)`,
            boxShadow: '0 10px 24px rgba(40,39,37,0.08)',
          }}
        >
          <div
            style={{
              width: 58,
              height: 58,
              borderRadius: 16,
              backgroundColor: theme.accent,
              color: '#FFF7F0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: 'Montserrat, sans-serif',
              fontSize: 32,
              fontWeight: 800,
              flexShrink: 0,
            }}
          >
            ✓
          </div>
          <div>
            <div
              style={{
                fontFamily: 'Be Vietnam Pro, sans-serif',
                fontSize: 28,
                fontWeight: 800,
                color: theme.ink,
              }}
            >
              Băng thông RAM
            </div>
            <div
              style={{
                fontFamily: 'Be Vietnam Pro, sans-serif',
                fontSize: 17,
                fontWeight: 600,
                color: 'rgba(40,39,37,0.76)',
                marginTop: 4,
              }}
            >
              Đủ GB/s để nuôi chip xử lý không phải chờ
            </div>
          </div>
        </div>

        {/* Sub-CTA Reminder */}
        <div
          style={{
            marginTop: 8,
            padding: '18px 24px',
            borderRadius: 16,
            backgroundColor: theme.ink,
            color: '#FFF7F0',
            textAlign: 'center',
            fontFamily: 'Be Vietnam Pro, sans-serif',
            fontSize: 21,
            fontWeight: 700,
            opacity: ctaSpring,
            borderLeft: `6px solid ${theme.accent}`,
          }}
        >
          Đừng chỉ nhìn tên Chip — Hãy nhìn <span style={{ color: theme.accentSoft }}>RAM</span> trước tiên!
        </div>
      </div>

      {/* PHASE 2: Dark Contrast Neural Signal Brand Outro (Final ~2s) */}
      <div
        style={{
          position: 'absolute',
          inset: 20,
          borderRadius: 24,
          backgroundColor: theme.ink,
          border: `3px solid ${theme.accent}`,
          boxShadow: '0 22px 48px rgba(40, 39, 37, 0.28)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '32px',
          boxSizing: 'border-box',
          opacity: outroOpacity,
          transform: `scale(${interpolate(outroSpring, [0, 1], [0.94, 1])})`,
        }}
      >
        {/* User's Banner as Dark Atmospheric Neural Wave Layer */}
        <img
          src={bannerSrc}
          alt="Neural Signal Banner"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            opacity: 0.36,
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'radial-gradient(circle at 50% 42%, rgba(40,39,37,0.35) 0%, rgba(40,39,37,0.92) 78%)',
          }}
        />

        {/* Framed User Logo */}
        <div
          style={{
            position: 'relative',
            zIndex: 2,
            width: 196,
            height: 196,
            borderRadius: 36,
            padding: 8,
            backgroundColor: '#161A1E',
            border: `3px solid ${theme.accent}`,
            boxShadow: '0 0 34px rgba(246, 112, 48, 0.45)',
            marginBottom: 26,
            overflow: 'hidden',
          }}
        >
          <img
            src={logoSrc}
            alt="Neural Signal Logo"
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              borderRadius: 28,
            }}
          />
        </div>

        {/* Episode & Channel Lockup */}
        <div
          style={{
            position: 'relative',
            zIndex: 2,
            padding: '7px 16px',
            borderRadius: 999,
            backgroundColor: theme.accent,
            color: '#FFF7F0',
            fontFamily: 'Montserrat, sans-serif',
            fontSize: 15,
            fontWeight: 800,
            letterSpacing: '0.14em',
            marginBottom: 14,
          }}
        >
          {epLabel} • {channel.toUpperCase()}
        </div>

        <div
          style={{
            position: 'relative',
            zIndex: 2,
            fontFamily: 'Be Vietnam Pro, sans-serif',
            fontSize: 34,
            fontWeight: 800,
            color: '#FFF7F0',
            textAlign: 'center',
            lineHeight: 1.25,
          }}
        >
          {channel}
        </div>

        <div
          style={{
            position: 'relative',
            zIndex: 2,
            marginTop: 12,
            fontFamily: 'Be Vietnam Pro, sans-serif',
            fontSize: 19,
            fontWeight: 600,
            color: theme.accentSoft,
            textAlign: 'center',
          }}
        >
          Bình luận số GB RAM máy bạn bên dưới nhé!
        </div>
      </div>
    </div>
  );
};
