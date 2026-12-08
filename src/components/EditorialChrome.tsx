import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { EpisodeData, SceneData } from '../types/episode';
import { SmartBackground } from './SmartBackground';
import { SubtitlesOverlay } from './SubtitlesOverlay';

interface EditorialChromeProps {
  episode: EpisodeData;
  scene: SceneData;
  sceneIndex: number;
  children: React.ReactNode;
}

export const EditorialChrome: React.FC<EditorialChromeProps> = ({
  episode,
  scene,
  sceneIndex,
  children,
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const isVertical = height > width;
  const accent = episode.accentColor || '#E8B86D';

  const headerSpring = spring({
    frame,
    fps,
    config: { damping: 20, stiffness: 120 },
  });

  const titleOpacity = interpolate(headerSpring, [0, 1], [0, 1]);
  const titleY = interpolate(headerSpring, [0, 1], [18, 0]);
  const voDelay = sceneIndex === 0 ? 0 : 6;

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        color: '#F8FAFC',
        fontFamily: 'Be Vietnam Pro, sans-serif',
      }}
    >
      {/* Smart Media or 3D-Style Topographic Vector Background */}
      <SmartBackground
        media={scene.media}
        sceneIndex={sceneIndex}
        accentColor={accent}
        isVertical={isVertical}
      />

      {/* Top Editorial Frame / Masthead */}
      <div
        style={{
          position: 'relative',
          zIndex: 10,
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
          padding: isVertical ? '76px 52px 210px' : '48px 88px 135px',
          boxSizing: 'border-box',
        }}
      >
        {/* Top Metadata Bar */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: isVertical ? 26 : 18,
            opacity: titleOpacity,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span
              style={{
                width: 10,
                height: 10,
                borderRadius: 2,
                backgroundColor: accent,
                display: 'inline-block',
              }}
            />
            <span
              style={{
                fontFamily: 'Montserrat, sans-serif',
                fontSize: isVertical ? 16 : 15,
                fontWeight: 700,
                letterSpacing: '0.14em',
                textTransform: 'uppercase',
                color: '#CBD5E1',
              }}
            >
              {episode.location}
            </span>
          </div>

          {/* Scene Progress Pills */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {episode.scenes.map((s, idx) => {
              const active = idx === sceneIndex;
              return (
                <div
                  key={s.id}
                  style={{
                    width: active ? 30 : 10,
                    height: 6,
                    borderRadius: 999,
                    backgroundColor: active ? accent : 'rgba(255,255,255,0.22)',
                  }}
                />
              );
            })}
          </div>
        </div>

        {/* Kicker & Headline */}
        <div
          style={{
            opacity: titleOpacity,
            transform: `translate3d(0, ${titleY}px, 0)`,
            marginBottom: isVertical ? 28 : 22,
          }}
        >
          <div
            style={{
              display: 'inline-block',
              padding: '5px 12px',
              borderRadius: 6,
              backgroundColor: `${accent}1F`,
              border: `1px solid ${accent}55`,
              fontFamily: 'Montserrat, sans-serif',
              fontSize: isVertical ? 14 : 13,
              fontWeight: 700,
              letterSpacing: '0.12em',
              color: accent,
              marginBottom: 12,
            }}
          >
            {scene.kicker}
          </div>
          <h1
            style={{
              margin: 0,
              fontFamily: 'Be Vietnam Pro, sans-serif',
              fontSize: isVertical ? 48 : 44,
              fontWeight: 800,
              lineHeight: 1.16,
              letterSpacing: '-0.015em',
              color: '#FFFFFF',
              textShadow: '0 4px 20px rgba(0,0,0,0.45)',
              maxWidth: isVertical ? '100%' : 1280,
            }}
          >
            {scene.headline}
          </h1>
        </div>

        {/* Main Template Body */}
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
          }}
        >
          {children}
        </div>
      </div>

      {/* Synchronized Subtitles */}
      <SubtitlesOverlay
        narration={scene.narration}
        audioDurationSec={scene.audioDurationSec}
        voDelayFrames={voDelay}
        isVertical={isVertical}
        accentColor={accent}
      />
    </div>
  );
};
