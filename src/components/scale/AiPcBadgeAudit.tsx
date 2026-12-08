import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { EpisodeTheme } from '../../types/episode';

interface AiPcBadgeAuditProps {
  theme: EpisodeTheme;
  durationInFrames: number;
  speed?: number;
}

export const AiPcBadgeAudit: React.FC<AiPcBadgeAuditProps> = ({
  theme,
  speed = 1,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f = frame * speed;

  const cardSpring = spring({
    frame: Math.round(f),
    fps,
    config: { damping: 24, stiffness: 120 },
  });
  const cardY = interpolate(cardSpring, [0, 1], [24, 0]);

  const strikeProgress = interpolate(f, [18, 38], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const auditSpring = spring({
    frame: Math.max(0, Math.round(f - 32)),
    fps,
    config: { damping: 22, stiffness: 130 },
  });
  const auditScale = interpolate(auditSpring, [0, 1], [0.85, 1]);

  const footerOpacity = interpolate(f, [42, 56], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        padding: 28,
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        backgroundImage:
          'linear-gradient(to right, rgba(221, 211, 197, 0.55) 1px, transparent 1px), linear-gradient(to bottom, rgba(221, 211, 197, 0.55) 1px, transparent 1px)',
        backgroundSize: '32px 32px',
      }}
    >
      {/* Top Swiss Grid Metadata Bar */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderBottom: '1px solid #DDD3C5',
          paddingBottom: 14,
          fontFamily: 'JetBrains Mono, monospace',
          fontSize: 13,
          fontWeight: 700,
          color: 'rgba(29, 27, 24, 0.72)',
          letterSpacing: '0.06em',
        }}
      >
        <span>[UNIT_AUDIT // 01]</span>
        <span>RETAIL_LABEL: &quot;AI_PC&quot;</span>
      </div>

      {/* Central Focal Card: Minimalist Laptop + Strikethrough AI PC + [AUDIT: HYPE] */}
      <div
        style={{
          opacity: cardSpring,
          transform: `translate3d(0, ${cardY}px, 0)`,
          backgroundColor: theme.surface,
          border: `1.5px solid ${theme.ink}`,
          borderRadius: 18,
          padding: '34px 28px',
          boxShadow: `2px 3px 0 ${theme.ink}`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 24,
        }}
      >
        {/* Minimalist Vector Laptop SVG */}
        <svg width="380" height="220" viewBox="0 0 380 220" fill="none">
          {/* Screen Frame */}
          <rect
            x="48"
            y="18"
            width="284"
            height="162"
            rx="10"
            fill="#F4EBE0"
            stroke={theme.ink}
            strokeWidth="2"
          />
          {/* Inner Screen Hairline */}
          <rect
            x="60"
            y="30"
            width="260"
            height="138"
            rx="4"
            fill="#FFFFFF"
            stroke="#DDD3C5"
            strokeWidth="1.5"
          />
          {/* Minimal Screen UI Chrome */}
          <line x1="60" y1="50" x2="320" y2="50" stroke="#DDD3C5" strokeWidth="1.2" />
          <circle cx="74" cy="40" r="3.5" fill={theme.ink} />
          <circle cx="86" cy="40" r="3.5" fill="#DDD3C5" />
          <circle cx="98" cy="40" r="3.5" fill="#DDD3C5" />

          {/* Clean Spec Lines Inside Screen */}
          <rect x="78" y="68" width="94" height="10" rx="2" fill="#E7DDF5" stroke={theme.ink} strokeWidth="1" />
          <rect x="78" y="88" width="160" height="8" rx="2" fill="#E6DDD0" />
          <rect x="78" y="104" width="132" height="8" rx="2" fill="#E6DDD0" />
          <rect x="78" y="128" width="224" height="22" rx="4" fill="#CFE3B2" stroke={theme.ink} strokeWidth="1.2" />
          <text
            x="92"
            y="143"
            fill={theme.ink}
            fontFamily="JetBrains Mono, monospace"
            fontSize="11"
            fontWeight="700"
          >
            MARKETING_BADGE.DETECTED
          </text>

          {/* Laptop Base / Hinge */}
          <path
            d="M22 180 H358 L344 202 H36 L22 180 Z"
            fill="#F6EFE4"
            stroke={theme.ink}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <rect x="158" y="185" width="64" height="5" rx="2.5" fill={theme.ink} />
        </svg>

        {/* AI PC Sticker with Animated Strikethrough */}
        <div
          style={{
            position: 'relative',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '14px 36px',
            backgroundColor: '#F4EBE0',
            border: `1.5px solid ${theme.ink}`,
            borderRadius: 12,
            boxShadow: `1.5px 2.5px 0 ${theme.ink}`,
          }}
        >
          <span
            style={{
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: 42,
              fontWeight: 800,
              letterSpacing: '0.08em',
              color: theme.ink,
            }}
          >
            AI PC
          </span>

          {/* Crisp Animated Diagonal/Horizontal Strikethrough */}
          <svg
            width="210"
            height="70"
            viewBox="0 0 210 70"
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              pointerEvents: 'none',
            }}
          >
            <line
              x1="14"
              y1="46"
              x2={14 + 182 * strikeProgress}
              y2={46 - 22 * strikeProgress}
              stroke="#D0683A"
              strokeWidth="5"
              strokeLinecap="round"
            />
          </svg>
        </div>

        {/* Tactile Pill [AUDIT: HYPE] */}
        <div
          style={{
            opacity: auditSpring,
            transform: `scale(${auditScale}) rotate(-1.5deg)`,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 10,
            padding: '12px 24px',
            borderRadius: 999,
            backgroundColor: '#FCDBBD',
            border: `1.5px solid ${theme.ink}`,
            boxShadow: `1.5px 2.5px 0 ${theme.ink}`,
          }}
        >
          <span
            style={{
              width: 10,
              height: 10,
              borderRadius: '50%',
              backgroundColor: '#D0683A',
              border: `1px solid ${theme.ink}`,
            }}
          />
          <span
            style={{
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: 20,
              fontWeight: 800,
              letterSpacing: '0.08em',
              color: theme.ink,
            }}
          >
            [AUDIT: HYPE]
          </span>
        </div>
      </div>

      {/* Bottom Hairline Audit Readout */}
      <div
        style={{
          opacity: footerOpacity,
          display: 'grid',
          gridTemplateColumns: '1fr 1fr 1fr',
          border: `1.5px solid ${theme.ink}`,
          borderRadius: 12,
          backgroundColor: theme.surface,
          overflow: 'hidden',
        }}
      >
        {[
          { k: 'MARKUP', v: '+20–40%', bg: '#FCDBBD' },
          { k: 'WEB AI GAIN', v: '0%', bg: theme.surface },
          { k: 'VERDICT', v: 'CHECK USECASE', bg: '#CFE3B2' },
        ].map((cell, idx) => (
          <div
            key={cell.k}
            style={{
              padding: '12px 14px',
              backgroundColor: cell.bg,
              borderLeft: idx > 0 ? `1px solid ${theme.ink}` : 'none',
            }}
          >
            <div
              style={{
                fontFamily: 'JetBrains Mono, monospace',
                fontSize: 11,
                fontWeight: 700,
                color: 'rgba(29, 27, 24, 0.65)',
                letterSpacing: '0.06em',
              }}
            >
              {cell.k}
            </div>
            <div
              style={{
                fontFamily: 'JetBrains Mono, monospace',
                fontSize: 15,
                fontWeight: 800,
                color: theme.ink,
                marginTop: 4,
              }}
            >
              {cell.v}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
