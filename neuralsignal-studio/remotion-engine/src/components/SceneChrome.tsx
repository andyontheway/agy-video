import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import type { ResolvedStyle } from '../types';
import { FONT_MONO } from '../lib/fonts';
import { useResponsiveMetrics, useSceneDurationFrames } from '../lib/layout';

interface SceneChromeProps {
  style: ResolvedStyle;
  channel?: string;
  sectionLabel?: string;
  sceneIndex?: number;
  totalScenes?: number;
}

/**
 * Editorial header bar + scene progress indicator inside safe-zone top margin.
 */
export const SceneChrome: React.FC<SceneChromeProps> = ({
  style,
  channel = 'NEURAL SIGNAL',
  sectionLabel,
  sceneIndex = 0,
  totalScenes = 1,
}) => {
  const frame = useCurrentFrame();
  const durationInFrames = useSceneDurationFrames();
  const m = useResponsiveMetrics();

  const sceneProgress = Math.min(1, Math.max(0, frame / Math.max(1, durationInFrames - 1)));
  const fade = interpolate(frame, [0, 10], [0, 1], { extrapolateRight: 'clamp' });

  return (
    <div
      style={{
        position: 'absolute',
        top: m.chromeTop,
        left: m.padLeft,
        right: m.padRight,
        opacity: fade,
        pointerEvents: 'none',
      }}
    >
      {/* Segmented top progress bars */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
        {Array.from({ length: Math.max(1, totalScenes) }).map((_, i) => {
          const fill = i < sceneIndex ? 1 : i === sceneIndex ? sceneProgress : 0;
          return (
            <div
              key={i}
              style={{
                flex: 1,
                height: m.chromeBarHeight,
                borderRadius: 3,
                backgroundColor: `${style.ink}22`,
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: `${fill * 100}%`,
                  height: '100%',
                  backgroundColor: style.accent,
                  borderRadius: 3,
                }}
              />
            </div>
          );
        })}
      </div>

      {/* Crisp brand + section pill */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontFamily: FONT_MONO,
          fontSize: m.chromeFontSize,
          fontWeight: 700,
          letterSpacing: 1.8,
          color: `${style.ink}99`,
        }}
      >
        <span>{channel.toUpperCase()}</span>
        {sectionLabel && (
          <span
            style={{
              padding: m.isVertical ? '6px 14px' : '4px 10px',
              borderRadius: 8,
              backgroundColor: style.surface,
              border: `1.5px solid ${style.ink}24`,
              boxShadow: `1.5px 2px 0 ${style.ink}18`,
              color: style.ink,
              fontSize: m.chromeFontSize,
            }}
          >
            {sectionLabel.toUpperCase()}
          </span>
        )}
      </div>
    </div>
  );
};
