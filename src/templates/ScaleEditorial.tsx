import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { SubtitlesOverlay } from '../components/SubtitlesOverlay';
import { AiPcBadgeAudit } from '../components/scale/AiPcBadgeAudit';
import { CloudVsLocalLoadDiagram } from '../components/scale/CloudVsLocalLoadDiagram';
import { HardwarePriorityStack } from '../components/scale/HardwarePriorityStack';
import { HypeFadeAndLogoOutro } from '../components/scale/HypeFadeAndLogoOutro';
import { TwoTrackDecisionMatrix } from '../components/scale/TwoTrackDecisionMatrix';
import { EpisodeTheme } from '../types/episode';
import { TemplateSceneProps } from './NatureStats';

const DEFAULT_SCALE_THEME: EpisodeTheme = {
  mode: 'light',
  background: '#F4EBE0',
  surface: '#F9F2E8',
  surfaceAlt: '#F6EFE4',
  accent: '#D0683A',
  accentSoft: '#CFE3B2',
  ink: '#1D1B18',
};

export const ScaleEditorial: React.FC<TemplateSceneProps> = ({
  episode,
  scene,
  sceneIndex,
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const isVertical = height > width;
  const theme = episode.theme ?? DEFAULT_SCALE_THEME;
  const showSubtitles = episode.showSubtitles !== false;
  const speed = episode.playbackSpeed ?? 1;
  const voDelay = sceneIndex === 0 ? 0 : (episode.transitionFrames ?? 10) <= 10 ? 4 : 6;

  const headerSpring = spring({
    frame: Math.round(frame * speed),
    fps,
    config: { damping: 24, stiffness: 120 },
  });
  const headerY = interpolate(headerSpring, [0, 1], [14, 0]);

  const epNum = `EP.${String(episode.episodeNumber ?? 3).padStart(2, '0')}`;
  const channelName = episode.channel || 'Neural Signal';
  const topicName = episode.topic || 'AI Hardware & Buying Guide';
  const calloutText = scene.onScreenText || scene.headline;
  const isMultiline = calloutText.includes('\n');

  const renderScaleVisual = () => {
    switch (scene.visualComponent) {
      case 'AiPcBadgeAudit':
        return (
          <AiPcBadgeAudit
            theme={theme}
            durationInFrames={scene.durationInFrames}
            speed={speed}
          />
        );
      case 'CloudVsLocalLoadDiagram':
        return (
          <CloudVsLocalLoadDiagram
            theme={theme}
            durationInFrames={scene.durationInFrames}
            speed={speed}
          />
        );
      case 'HardwarePriorityStack':
        return (
          <HardwarePriorityStack
            theme={theme}
            durationInFrames={scene.durationInFrames}
            speed={speed}
          />
        );
      case 'TwoTrackDecisionMatrix':
        return (
          <TwoTrackDecisionMatrix
            theme={theme}
            durationInFrames={scene.durationInFrames}
            speed={speed}
          />
        );
      case 'HypeFadeAndLogoOutro':
        return (
          <HypeFadeAndLogoOutro
            theme={theme}
            durationInFrames={scene.durationInFrames}
            brandLogo={episode.brandLogo}
            brandBanner={episode.brandBanner}
            episodeNumber={episode.episodeNumber}
            channel={channelName}
            speed={speed}
          />
        );
      default:
        return (
          <AiPcBadgeAudit
            theme={theme}
            durationInFrames={scene.durationInFrames}
            speed={speed}
          />
        );
    }
  };

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        backgroundColor: theme.background,
        color: theme.ink,
        fontFamily: 'Be Vietnam Pro, sans-serif',
        overflow: 'hidden',
      }}
    >
      {/* 28x14 Isometric Diamond Hairline Grid */}
      <svg
        width="100%"
        height="100%"
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
        }}
      >
        <defs>
          <pattern
            id="scale-iso-grid"
            width="28"
            height="14"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 14 0 L 28 7 L 14 14 L 0 7 Z"
              fill="none"
              stroke="#A8916F"
              strokeOpacity="0.18"
              strokeWidth="0.9"
            />
          </pattern>
          <filter id="scale-paper-grain" x="0%" y="0%" width="100%" height="100%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.78"
              numOctaves="3"
              seed="7"
              stitchTiles="stitch"
            />
            <feColorMatrix type="saturate" values="0" />
          </filter>
        </defs>
        <rect width="100%" height="100%" fill="url(#scale-iso-grid)" />
        <rect
          width="100%"
          height="100%"
          filter="url(#scale-paper-grain)"
          opacity="0.045"
        />
      </svg>

      {/* Main Content Container Respecting 9:16 Safe Zones (Right >= 104px, Bottom >= 400px) */}
      <div
        style={{
          position: 'relative',
          zIndex: 10,
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
          padding: isVertical
            ? showSubtitles
              ? '56px 104px 496px 52px'
              : '56px 104px 400px 52px'
            : showSubtitles
            ? '40px 84px 145px'
            : '40px 84px 48px',
          boxSizing: 'border-box',
        }}
      >
        {/* Top Swiss Editorial Masthead */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingBottom: 16,
            borderBottom: '1px solid #DDD3C5',
            marginBottom: 18,
            opacity: headerSpring,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span
              style={{
                padding: '6px 12px',
                borderRadius: 8,
                backgroundColor: '#CFE3B2',
                border: `1.5px solid ${theme.ink}`,
                boxShadow: `1.5px 2.5px 0 ${theme.ink}`,
                color: theme.ink,
                fontFamily: 'JetBrains Mono, monospace',
                fontSize: 14,
                fontWeight: 800,
                letterSpacing: '0.06em',
              }}
            >
              {epNum} • NEURAL SIGNAL
            </span>
            <div>
              <div
                style={{
                  fontFamily: 'Be Vietnam Pro, sans-serif',
                  fontSize: 14,
                  fontWeight: 700,
                  color: 'rgba(29, 27, 24, 0.72)',
                }}
              >
                {topicName}
              </div>
            </div>
          </div>

          {/* 5-Segment Tactile Progress Bar */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            {episode.scenes.map((s, idx) => {
              const isActive = idx === sceneIndex;
              const isPast = idx < sceneIndex;
              return (
                <div
                  key={s.id}
                  style={{
                    width: isActive ? 34 : 14,
                    height: 9,
                    borderRadius: 999,
                    backgroundColor: isActive
                      ? '#D0683A'
                      : isPast
                      ? '#CFE3B2'
                      : '#F9F2E8',
                    border: `1.5px solid ${theme.ink}`,
                  }}
                />
              );
            })}
          </div>
        </div>

        {/* Section Kicker & Bold Vietnamese Editorial Headline */}
        <div
          style={{
            opacity: headerSpring,
            transform: `translate3d(0, ${headerY}px, 0)`,
            marginBottom: 18,
          }}
        >
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '5px 12px',
              borderRadius: 8,
              backgroundColor: sceneIndex === 0 ? '#FCDBBD' : '#E7DDF5',
              border: `1.5px solid ${theme.ink}`,
              boxShadow: `1.5px 2.5px 0 ${theme.ink}`,
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: 13,
              fontWeight: 800,
              letterSpacing: '0.08em',
              color: theme.ink,
              marginBottom: 12,
              textTransform: 'uppercase',
            }}
          >
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                backgroundColor: sceneIndex === 0 ? '#D0683A' : '#1D1B18',
              }}
            />
            {scene.kicker}
          </div>

          <h1
            style={{
              margin: 0,
              fontFamily: 'Be Vietnam Pro, sans-serif',
              fontSize: isVertical ? (isMultiline ? 35 : 44) : 38,
              fontWeight: 800,
              lineHeight: 1.2,
              letterSpacing: '-0.02em',
              color: theme.ink,
              whiteSpace: 'pre-line',
            }}
          >
            {calloutText}
          </h1>

          {scene.onScreenText && scene.headline ? (
            <p
              style={{
                margin: '8px 0 0',
                fontFamily: 'Be Vietnam Pro, sans-serif',
                fontSize: isVertical ? 20 : 18,
                fontWeight: 600,
                lineHeight: 1.35,
                color: 'rgba(29, 27, 24, 0.72)',
              }}
            >
              {scene.headline}
            </p>
          ) : null}
        </div>

        {/* Central Tactile Paper Diagram Stage */}
        <div
          style={{
            flex: 1,
            backgroundColor: theme.surfaceAlt,
            borderRadius: 22,
            border: `1.5px solid ${theme.ink}`,
            boxShadow: `2.5px 3.5px 0 ${theme.ink}`,
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          {renderScaleVisual()}
        </div>
      </div>

      {/* Synchronized Subtitles when explicitly enabled */}
      {showSubtitles ? (
        <SubtitlesOverlay
          narration={scene.voiceover || scene.narration}
          audioDurationSec={scene.audioDurationSec}
          voDelayFrames={voDelay}
          isVertical={isVertical}
          accentColor={theme.accent}
          theme={theme}
          bottomOffsetPx={isVertical ? episode.subtitlesSafeBottom ?? 390 : 44}
        />
      ) : null}
    </div>
  );
};
