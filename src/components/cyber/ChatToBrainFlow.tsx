import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { EpisodeTheme } from '../../types/episode';

interface CyberDiagramProps {
  theme: EpisodeTheme;
  durationInFrames: number;
  speed?: number;
}

const CHAT_BUBBLES = [
  { tag: 'MSG_01', text: '"Viết email cho sếp..."', delay: 4 },
  { tag: 'DOC_02', text: '"Tóm tắt hợp đồng..."', delay: 18 },
  { tag: 'LOG_03', text: '"Tâm sự chuyện cá nhân..."', delay: 34 },
];

const BRAIN_NODES = [
  { x: 250, y: 120 },
  { x: 175, y: 80 },
  { x: 325, y: 80 },
  { x: 145, y: 150 },
  { x: 355, y: 150 },
  { x: 195, y: 205 },
  { x: 305, y: 205 },
  { x: 250, y: 50 },
  { x: 250, y: 225 },
];

const BRAIN_EDGES: Array<[number, number]> = [
  [0, 1],
  [0, 2],
  [0, 3],
  [0, 4],
  [0, 5],
  [0, 6],
  [1, 7],
  [2, 7],
  [1, 3],
  [2, 4],
  [3, 5],
  [4, 6],
  [5, 8],
  [6, 8],
  [1, 2],
  [5, 6],
];

export const ChatToBrainFlow: React.FC<CyberDiagramProps> = ({ theme, speed = 1 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f = frame * speed;

  const enter = spring({ frame, fps, config: { damping: 18, stiffness: 120 } });
  const pulse = 0.5 + 0.5 * Math.sin(f * 0.16);
  const rotDeg = (f * 0.85) % 360;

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
        opacity: enter,
      }}
    >
      {/* Top: Minimalist Dark Terminal Chat Window */}
      <div
        style={{
          backgroundColor: theme.surfaceAlt,
          border: `1.5px solid ${theme.accent}55`,
          borderRadius: 18,
          padding: '18px 20px',
          boxShadow: `0 0 24px ${theme.accent}1A`,
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 14,
            paddingBottom: 10,
            borderBottom: '1px solid rgba(248, 250, 252, 0.1)',
          }}
        >
          <span
            style={{
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: 13,
              fontWeight: 700,
              color: theme.accent,
              letterSpacing: '0.08em',
            }}
          >
            TERMINAL // PROMPT_STREAM
          </span>
          <span
            style={{
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: 12,
              fontWeight: 700,
              color: theme.accentSoft,
            }}
          >
            ● LIVE_CAPTURE
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {CHAT_BUBBLES.map((bubble, idx) => {
            const appear = spring({
              frame: Math.max(0, frame - Math.round(bubble.delay / speed)),
              fps,
              config: { damping: 16, stiffness: 130 },
            });
            const dissolvePhase = interpolate(
              f,
              [bubble.delay + 28, bubble.delay + 72],
              [0, 1],
              { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
            );
            const shimmerX = Math.sin(f * 0.25 + idx * 2) * dissolvePhase * 4;

            return (
              <div
                key={bubble.tag}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '12px 16px',
                  borderRadius: 12,
                  backgroundColor: 'rgba(15, 23, 42, 0.92)',
                  border: `1px solid ${dissolvePhase > 0.3 ? theme.accent : 'rgba(248,250,252,0.16)'}`,
                  opacity: appear * interpolate(dissolvePhase, [0, 1], [1, 0.86]),
                  transform: `translate3d(${shimmerX}px, ${interpolate(appear, [0, 1], [14, 0])}px, 0)`,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span
                    style={{
                      fontFamily: 'JetBrains Mono, monospace',
                      fontSize: 12,
                      fontWeight: 800,
                      padding: '4px 8px',
                      borderRadius: 6,
                      backgroundColor: `${theme.accent}22`,
                      color: theme.accent,
                    }}
                  >
                    {bubble.tag}
                  </span>
                  <span
                    style={{
                      fontFamily: 'Be Vietnam Pro, sans-serif',
                      fontSize: 21,
                      fontWeight: 600,
                      color: theme.ink,
                    }}
                  >
                    {bubble.text}
                  </span>
                </div>
                <span
                  style={{
                    fontFamily: 'JetBrains Mono, monospace',
                    fontSize: 12,
                    fontWeight: 700,
                    color: theme.accent,
                    opacity: 0.55 + 0.45 * pulse,
                  }}
                >
                  TOKENIZING →
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Middle: Particle Flow Conduit */}
      <div style={{ position: 'relative', height: 150, width: '100%' }}>
        <svg viewBox="0 0 600 150" style={{ width: '100%', height: '100%' }}>
          {[160, 300, 440].map((x, idx) => (
            <path
              key={x}
              d={`M ${x} 0 C ${x} 60, 300 85, 300 148`}
              fill="none"
              stroke={theme.accent}
              strokeOpacity={0.32}
              strokeWidth={2}
              strokeDasharray="6 6"
            />
          ))}
          {Array.from({ length: 12 }).map((_, i) => {
            const lane = i % 3;
            const startX = [160, 300, 440][lane];
            const progress = ((f * 0.025 + i * 0.14) % 1);
            const t = progress;
            const inv = 1 - t;
            // Cubic Bezier approximation from (startX, 0) -> (startX, 60) -> (300, 85) -> (300, 148)
            const px =
              inv * inv * inv * startX +
              3 * inv * inv * t * startX +
              3 * inv * t * t * 300 +
              t * t * t * 300;
            const py =
              inv * inv * inv * 0 +
              3 * inv * inv * t * 60 +
              3 * inv * t * t * 85 +
              t * t * t * 148;
            return (
              <circle
                key={i}
                cx={px}
                cy={py}
                r={i % 4 === 0 ? 5.5 : 3.8}
                fill={i % 5 === 0 ? theme.accentSoft : theme.accent}
                opacity={0.95 - Math.abs(t - 0.5) * 0.4}
              />
            );
          })}
        </svg>
      </div>

      {/* Bottom: Rotating Holographic Wireframe AI Brain */}
      <div
        style={{
          position: 'relative',
          flex: 1,
          minHeight: 330,
          borderRadius: 20,
          backgroundColor: 'rgba(7, 11, 18, 0.88)',
          border: `1.5px solid ${theme.accent}66`,
          boxShadow: `inset 0 0 40px ${theme.accent}18, 0 0 28px ${theme.accent}20`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 18,
          overflow: 'hidden',
        }}
      >
        <svg viewBox="0 0 500 280" style={{ width: '100%', height: 330 }}>
          {/* Concentric Hologram Rings */}
          <ellipse
            cx="250"
            cy="140"
            rx="168"
            ry="112"
            fill="none"
            stroke={theme.accent}
            strokeOpacity="0.22"
            strokeWidth="1.5"
            strokeDasharray="8 6"
          />
          <ellipse
            cx="250"
            cy="140"
            rx="132"
            ry="88"
            fill="none"
            stroke={theme.accent}
            strokeOpacity="0.36"
            strokeWidth="1.5"
            transform={`rotate(${rotDeg * 0.35} 250 140)`}
          />
          <circle
            cx="250"
            cy="140"
            r={62 + pulse * 10}
            fill={theme.accent}
            fillOpacity={0.07 + pulse * 0.05}
          />

          {/* Neural Wireframe Edges */}
          {BRAIN_EDGES.map(([a, b], idx) => {
            const na = BRAIN_NODES[a];
            const nb = BRAIN_NODES[b];
            const swayA = Math.sin((f * 0.04) + a) * 6;
            const swayB = Math.cos((f * 0.04) + b) * 6;
            return (
              <line
                key={idx}
                x1={na.x + swayA}
                y1={na.y}
                x2={nb.x + swayB}
                y2={nb.y}
                stroke={idx % 5 === 0 ? theme.accentSoft : theme.accent}
                strokeWidth={idx % 3 === 0 ? 2.2 : 1.4}
                strokeOpacity={0.6 + 0.35 * pulse}
              />
            );
          })}

          {/* Neural Wireframe Nodes */}
          {BRAIN_NODES.map((node, idx) => {
            const sway = Math.sin((f * 0.04) + idx) * 6;
            return (
              <g key={idx}>
                <circle
                  cx={node.x + sway}
                  cy={node.y}
                  r={idx === 0 ? 11 : 6.5}
                  fill={idx === 0 ? theme.ink : theme.accent}
                  stroke={theme.accent}
                  strokeWidth={2}
                />
                {idx === 0 ? (
                  <circle
                    cx={node.x + sway}
                    cy={node.y}
                    r={18 + pulse * 6}
                    fill="none"
                    stroke={theme.accent}
                    strokeOpacity={0.5}
                    strokeWidth={1.5}
                  />
                ) : null}
              </g>
            );
          })}
        </svg>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            marginTop: 4,
            padding: '8px 18px',
            borderRadius: 999,
            backgroundColor: `${theme.accent}18`,
            border: `1px solid ${theme.accent}88`,
          }}
        >
          <span
            style={{
              width: 9,
              height: 9,
              borderRadius: '50%',
              backgroundColor: theme.accent,
              boxShadow: `0 0 10px ${theme.accent}`,
            }}
          />
          <span
            style={{
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: 15,
              fontWeight: 800,
              color: theme.ink,
              letterSpacing: '0.08em',
            }}
          >
            AI_MODEL_CORE // TRAINING_DATASET
          </span>
        </div>
      </div>
    </div>
  );
};
