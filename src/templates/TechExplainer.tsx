import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { SubtitlesOverlay } from '../components/SubtitlesOverlay';
import { BottleneckDiagram } from '../components/tech/BottleneckDiagram';
import { CapacityVsBandwidthSplit } from '../components/tech/CapacityVsBandwidthSplit';
import { ChecklistAndLogoOutro } from '../components/tech/ChecklistAndLogoOutro';
import { ModelMatrixTransfer } from '../components/tech/ModelMatrixTransfer';
import { SpeedVsProgressBar } from '../components/tech/SpeedVsProgressBar';
import { EpisodeTheme } from '../types/episode';
import { TemplateSceneProps } from './NatureStats';

const DEFAULT_LIGHT_THEME: EpisodeTheme = {
  mode: 'light',
  background: '#FEF3E9',
  surface: '#FFF7F0',
  surfaceAlt: '#FDF4E9',
  accent: '#F67030',
  accentSoft: '#FBC299',
  ink: '#282725',
};

export const TechExplainer: React.FC<TemplateSceneProps> = ({
  episode,
  scene,
  sceneIndex,
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const isVertical = height > width;
  const theme = episode.theme ?? DEFAULT_LIGHT_THEME;
  const showSubtitles = episode.showSubtitles !== false;
  const speed = episode.playbackSpeed ?? 1;
  const voDelay = sceneIndex === 0 ? 0 : (episode.transitionFrames ?? 15) <= 10 ? 4 : 6;

  const headerSpring = spring({
    frame,
    fps,
    config: { damping: 20, stiffness: 120 },
  });
  const headerY = interpolate(headerSpring, [0, 1], [16, 0]);

  const epNum = `EP.${String(episode.episodeNumber ?? 1).padStart(2, '0')}`;
  const channelName = episode.channel || 'Neural Signal';
  const topicName = episode.topic || episode.subtitle || 'Tech Architecture';

  const renderDiagram = () => {
    switch (scene.visualComponent) {
      case 'BottleneckDiagram':
        return (
          <BottleneckDiagram
            theme={theme}
            durationInFrames={scene.durationInFrames}
            speed={speed}
          />
        );
      case 'SpeedVsProgressBar':
        return (
          <SpeedVsProgressBar
            theme={theme}
            durationInFrames={scene.durationInFrames}
            speed={speed}
          />
        );
      case 'ModelMatrixTransfer':
        return (
          <ModelMatrixTransfer
            theme={theme}
            durationInFrames={scene.durationInFrames}
            brandBanner={episode.brandBanner}
            speed={speed}
          />
        );
      case 'CapacityVsBandwidthSplit':
        return (
          <CapacityVsBandwidthSplit
            theme={theme}
            durationInFrames={scene.durationInFrames}
            speed={speed}
          />
        );
      case 'ChecklistAndLogoOutro':
        return (
          <ChecklistAndLogoOutro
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
          <BottleneckDiagram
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
      {/* Subtle Editorial Graph-Paper Texture */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(to right, rgba(40, 39, 37, 0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(40, 39, 37, 0.045) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
          pointerEvents: 'none',
        }}
      />

      {/* Soft Top-Right Peach Glow */}
      <div
        style={{
          position: 'absolute',
          top: -160,
          right: -140,
          width: 520,
          height: 520,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${theme.accentSoft}55 0%, transparent 70%)`,
          pointerEvents: 'none',
        }}
      />

      {/* Main Content Container (Leaves clean bottom zone for SubtitlesOverlay when enabled) */}
      <div
        style={{
          position: 'relative',
          zIndex: 10,
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
          padding: isVertical
            ? showSubtitles
              ? '70px 48px 235px'
              : '64px 48px 64px'
            : showSubtitles
            ? '42px 84px 145px'
            : '42px 84px 48px',
          boxSizing: 'border-box',
        }}
      >
        {/* Top Masthead */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingBottom: 18,
            borderBottom: '2px solid rgba(40, 39, 37, 0.14)',
            marginBottom: 24,
            opacity: headerSpring,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span
              style={{
                padding: '6px 12px',
                borderRadius: 8,
                backgroundColor: theme.ink,
                color: '#FFF7F0',
                fontFamily: 'Montserrat, sans-serif',
                fontSize: 15,
                fontWeight: 800,
                letterSpacing: '0.08em',
              }}
            >
              {epNum}
            </span>
            <div>
              <div
                style={{
                  fontFamily: 'Montserrat, sans-serif',
                  fontSize: 16,
                  fontWeight: 800,
                  letterSpacing: '0.1em',
                  textTransform: 'uppercase',
                  color: theme.ink,
                }}
              >
                {channelName}
              </div>
              <div
                style={{
                  fontFamily: 'Be Vietnam Pro, sans-serif',
                  fontSize: 13,
                  fontWeight: 600,
                  color: 'rgba(40, 39, 37, 0.65)',
                }}
              >
                {topicName}
              </div>
            </div>
          </div>

          {/* 5-Segment Editorial Progress Bar */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
            {episode.scenes.map((s, idx) => {
              const isActive = idx === sceneIndex;
              const isPast = idx < sceneIndex;
              return (
                <div
                  key={s.id}
                  style={{
                    width: isActive ? 38 : 16,
                    height: 8,
                    borderRadius: 999,
                    backgroundColor: isActive
                      ? theme.accent
                      : isPast
                      ? theme.accentSoft
                      : 'rgba(40, 39, 37, 0.16)',
                    border: isActive ? `1px solid ${theme.ink}` : 'none',
                  }}
                />
              );
            })}
          </div>
        </div>

        {/* Section Kicker & Bold On-Screen Callout */}
        <div
          style={{
            opacity: headerSpring,
            transform: `translate3d(0, ${headerY}px, 0)`,
            marginBottom: 22,
          }}
        >
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '6px 14px',
              borderRadius: 8,
              backgroundColor: theme.accentSoft,
              border: `1.5px solid ${theme.ink}`,
              fontFamily: 'Montserrat, sans-serif',
              fontSize: 14,
              fontWeight: 800,
              letterSpacing: '0.1em',
              color: theme.ink,
              marginBottom: 14,
              textTransform: 'uppercase',
            }}
          >
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                backgroundColor: theme.accent,
              }}
            />
            {scene.kicker}
          </div>

          <h1
            style={{
              margin: 0,
              fontFamily: 'Be Vietnam Pro, sans-serif',
              fontSize: isVertical ? 48 : 42,
              fontWeight: 800,
              lineHeight: 1.18,
              letterSpacing: '-0.02em',
              color: theme.ink,
            }}
          >
            {scene.onScreenText || scene.headline}
          </h1>

          {scene.onScreenText && scene.headline ? (
            <p
              style={{
                margin: '10px 0 0',
                fontFamily: 'Be Vietnam Pro, sans-serif',
                fontSize: isVertical ? 22 : 20,
                fontWeight: 600,
                lineHeight: 1.38,
                color: 'rgba(40, 39, 37, 0.78)',
              }}
            >
              {scene.headline}
            </p>
          ) : null}
        </div>

        {/* Central Diagram Stage */}
        <div
          style={{
            flex: 1,
            backgroundColor: theme.surface,
            borderRadius: 28,
            border: '2px solid rgba(40, 39, 37, 0.16)',
            boxShadow: '0 20px 44px rgba(40, 39, 37, 0.09)',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          {renderDiagram()}
        </div>
      </div>

      {/* Synchronized High-Contrast Light-Editorial Subtitles */}
      {showSubtitles ? (
        <SubtitlesOverlay
          narration={scene.voiceover || scene.narration}
          audioDurationSec={scene.audioDurationSec}
          voDelayFrames={voDelay}
          isVertical={isVertical}
          accentColor={theme.accent}
          theme={theme}
        />
      ) : null}
    </div>
  );
};
