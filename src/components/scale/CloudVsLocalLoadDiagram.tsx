import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { EpisodeTheme } from '../../types/episode';

interface CloudVsLocalLoadDiagramProps {
  theme: EpisodeTheme;
  durationInFrames: number;
  speed?: number;
}

export const CloudVsLocalLoadDiagram: React.FC<CloudVsLocalLoadDiagramProps> = ({
  theme,
  speed = 1,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f = frame * speed;

  const cloudSpring = spring({
    frame: Math.max(0, Math.round(f - 10)),
    fps,
    config: { damping: 24, stiffness: 120 },
  });
  const localSpring = spring({
    frame: Math.round(f),
    fps,
    config: { damping: 24, stiffness: 120 },
  });

  const lineProgress = interpolate(f, [18, 48], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const cloudBarPct = interpolate(f, [26, 62], [12, 100], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const dotPhase = (f * 0.025) % 1;
  const dotY = interpolate(dotPhase, [0, 1], [118, 18]);

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        padding: 28,
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}
    >
      {/* Top Diagram Header */}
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
          color: 'rgba(29, 27, 24, 0.72)',
          letterSpacing: '0.06em',
        }}
      >
        <span>[ARCHITECTURE // WEB_AI]</span>
        <span>REMOTE INFERENCE</span>
      </div>

      {/* TOP NODE: CLOUD SERVER (100% COMPUTE) */}
      <div
        style={{
          opacity: cloudSpring,
          transform: `translate3d(0, ${interpolate(cloudSpring, [0, 1], [-18, 0])}px, 0)`,
          backgroundColor: '#E7DDF5',
          border: `1.5px solid ${theme.ink}`,
          borderRadius: 16,
          padding: '22px 24px',
          boxShadow: `2px 3px 0 ${theme.ink}`,
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 10,
          }}
        >
          <span
            style={{
              padding: '4px 10px',
              borderRadius: 6,
              backgroundColor: theme.ink,
              color: '#F9F2E8',
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: 12,
              fontWeight: 800,
              letterSpacing: '0.08em',
            }}
          >
            [CLOUD SERVER]
          </span>
          <span
            style={{
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: 13,
              fontWeight: 700,
              color: theme.ink,
            }}
          >
            GPU CLUSTER // 24/7
          </span>
        </div>

        <div
          style={{
            fontFamily: 'Be Vietnam Pro, sans-serif',
            fontSize: 28,
            fontWeight: 800,
            color: theme.ink,
            marginBottom: 6,
          }}
        >
          ChatGPT · Gemini · Claude
        </div>
        <div
          style={{
            fontFamily: 'Be Vietnam Pro, sans-serif',
            fontSize: 17,
            fontWeight: 600,
            color: 'rgba(29, 27, 24, 0.78)',
            marginBottom: 16,
          }}
        >
          Toàn bộ tính toán AI chạy trên máy chủ đám mây
        </div>

        {/* 100% Compute Bar */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: 13,
            fontWeight: 800,
            marginBottom: 6,
          }}
        >
          <span>100% COMPUTE // LLM INFERENCE</span>
          <span>{Math.round(cloudBarPct)}%</span>
        </div>
        <div
          style={{
            height: 20,
            borderRadius: 6,
            backgroundColor: '#F9F2E8',
            border: `1.5px solid ${theme.ink}`,
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              width: `${cloudBarPct}%`,
              height: '100%',
              backgroundColor: '#D0683A',
              borderRight: cloudBarPct < 99 ? `1.5px solid ${theme.ink}` : 'none',
            }}
          />
        </div>
      </div>

      {/* 1px Vector Orthogonal / Vertical Flow Connector */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 24,
          height: 138,
        }}
      >
        <div
          style={{
            padding: '7px 12px',
            borderRadius: 8,
            backgroundColor: theme.surface,
            border: `1px solid ${theme.ink}`,
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: 12,
            fontWeight: 700,
            color: theme.ink,
          }}
        >
          PROMPT TEXT ↑
        </div>

        <svg width="72" height="136" viewBox="0 0 72 136" fill="none">
          {/* Upward 1px Hairline Request Path */}
          <line
            x1="22"
            y1="126"
            x2="22"
            y2={126 - 114 * lineProgress}
            stroke={theme.ink}
            strokeWidth="1.5"
          />
          {lineProgress > 0.85 ? (
            <path
              d="M15 20 L22 10 L29 20"
              stroke={theme.ink}
              strokeWidth="1.5"
              fill="none"
            />
          ) : null}

          {/* Downward 1px Dashed Response Path */}
          <line
            x1="50"
            y1="12"
            x2="50"
            y2={12 + 112 * lineProgress}
            stroke={theme.ink}
            strokeWidth="1.5"
            strokeDasharray="5 4"
          />
          {lineProgress > 0.85 ? (
            <path
              d="M43 116 L50 126 L57 116"
              stroke={theme.ink}
              strokeWidth="1.5"
              fill="none"
            />
          ) : null}

          {/* Traveling Data Dots */}
          {lineProgress > 0.6 ? (
            <>
              <circle cx="22" cy={dotY} r="4.5" fill="#D0683A" stroke={theme.ink} strokeWidth="1.2" />
              <circle
                cx="50"
                cy={136 - dotY}
                r="4.5"
                fill="#7FC278"
                stroke={theme.ink}
                strokeWidth="1.2"
              />
            </>
          ) : null}
        </svg>

        <div
          style={{
            padding: '7px 12px',
            borderRadius: 8,
            backgroundColor: '#CFE3B2',
            border: `1px solid ${theme.ink}`,
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: 12,
            fontWeight: 700,
            color: theme.ink,
          }}
        >
          ↓ STREAM REPLY
        </div>
      </div>

      {/* BOTTOM NODE: BROWSER (LOCAL) — CPU 5% */}
      <div
        style={{
          opacity: localSpring,
          transform: `translate3d(0, ${interpolate(localSpring, [0, 1], [18, 0])}px, 0)`,
          backgroundColor: theme.surface,
          border: `1.5px solid ${theme.ink}`,
          borderRadius: 16,
          padding: '22px 24px',
          boxShadow: `1.5px 2.5px 0 ${theme.ink}`,
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 10,
          }}
        >
          <span
            style={{
              padding: '4px 10px',
              borderRadius: 6,
              backgroundColor: '#CFE3B2',
              border: `1px solid ${theme.ink}`,
              color: theme.ink,
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: 12,
              fontWeight: 800,
              letterSpacing: '0.08em',
            }}
          >
            [LOCAL] // BROWSER
          </span>
          <span
            style={{
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: 13,
              fontWeight: 700,
              color: 'rgba(29, 27, 24, 0.72)',
            }}
          >
            DISPLAY ONLY
          </span>
        </div>

        <div
          style={{
            fontFamily: 'Be Vietnam Pro, sans-serif',
            fontSize: 26,
            fontWeight: 800,
            color: theme.ink,
            marginBottom: 6,
          }}
        >
          BROWSER (LOCAL)
        </div>
        <div
          style={{
            fontFamily: 'Be Vietnam Pro, sans-serif',
            fontSize: 17,
            fontWeight: 600,
            color: 'rgba(29, 27, 24, 0.76)',
            marginBottom: 14,
          }}
        >
          Máy tính của bạn thực chất chỉ đang mở một trang web
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: 13,
            fontWeight: 800,
            marginBottom: 6,
          }}
        >
          <span>CPU: 5% · NPU: 0%</span>
          <span>IDLE</span>
        </div>
        <div
          style={{
            height: 16,
            borderRadius: 6,
            backgroundColor: '#F4EBE0',
            border: `1.5px solid ${theme.ink}`,
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              width: '7%',
              height: '100%',
              backgroundColor: '#7FC278',
              borderRight: `1.5px solid ${theme.ink}`,
            }}
          />
        </div>
      </div>
    </div>
  );
};
