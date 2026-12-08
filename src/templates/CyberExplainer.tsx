import React from 'react';
import {
  AbsoluteFill,
  Img,
  OffthreadVideo,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { SubtitlesOverlay } from '../components/SubtitlesOverlay';
import { ChatToBrainFlow } from '../components/cyber/ChatToBrainFlow';
import { DataToServerStream } from '../components/cyber/DataToServerStream';
import { MissingToggleUI } from '../components/cyber/MissingToggleUI';
import { PrivacyChecklistAndRedact } from '../components/cyber/PrivacyChecklistAndRedact';
import { ToggleOffAndLogoOutro } from '../components/cyber/ToggleOffAndLogoOutro';
import { EpisodeTheme } from '../types/episode';
import { TemplateSceneProps } from './NatureStats';

const DEFAULT_CYBER_THEME: EpisodeTheme = {
  mode: 'dark',
  background: '#050811',
  surface: '#0F172A',
  surfaceAlt: '#070B12',
  accent: '#00F0FF',
  accentSoft: '#FF0055',
  ink: '#F8FAFC',
};

export const CyberExplainer: React.FC<TemplateSceneProps> = ({
  episode,
  scene,
  sceneIndex,
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const isVertical = height > width;
  const theme = episode.theme ?? DEFAULT_CYBER_THEME;
  const showSubtitles = episode.showSubtitles !== false;
  const speed = episode.playbackSpeed ?? 1;
  const voDelay = sceneIndex === 0 ? 0 : (episode.transitionFrames ?? 12) <= 10 ? 4 : 6;

  const headerSpring = spring({
    frame,
    fps,
    config: { damping: 20, stiffness: 130 },
  });
  const headerY = interpolate(headerSpring, [0, 1], [14, 0]);

  // Subtle RGB split / glitch entry flash over first 8 frames
  const glitchActive = frame < 8;
  const glitchShift = glitchActive ? Math.sin(frame * 2.7) * (8 - frame) * 0.9 : 0;
  const gridDrift = (frame * 0.6 * speed) % 48;

  const epNum = `EP.${String(episode.episodeNumber ?? 2).padStart(2, '0')}`;
  const channelName = episode.channel || 'Neural Signal';
  const topicName = episode.topic || 'CYBER // AI PRIVACY';
  const calloutText = scene.onScreenText || scene.headline;
  const isMultiline = calloutText.includes('\n');

  const renderCyberVisual = () => {
    switch (scene.visualComponent) {
      case 'ChatToBrainFlow':
        return (
          <ChatToBrainFlow
            theme={theme}
            durationInFrames={scene.durationInFrames}
            speed={speed}
          />
        );
      case 'MissingToggleUI':
        return (
          <MissingToggleUI
            theme={theme}
            durationInFrames={scene.durationInFrames}
            speed={speed}
          />
        );
      case 'DataToServerStream':
        return (
          <DataToServerStream
            theme={theme}
            durationInFrames={scene.durationInFrames}
            speed={speed}
          />
        );
      case 'PrivacyChecklistAndRedact':
        return (
          <PrivacyChecklistAndRedact
            theme={theme}
            durationInFrames={scene.durationInFrames}
            speed={speed}
          />
        );
      case 'ToggleOffAndLogoOutro':
        return (
          <ToggleOffAndLogoOutro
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
          <ChatToBrainFlow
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
      {/* Optional Blender 3D Cyber B-Roll Backdrop at Low Opacity */}
      {scene.media ? (
        <AbsoluteFill style={{ opacity: 0.28, pointerEvents: 'none' }}>
          {scene.media.type === 'video' ? (
            <OffthreadVideo
              src={staticFile(scene.media.src)}
              muted
              playbackRate={speed}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          ) : (
            <Img
              src={staticFile(scene.media.src)}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          )}
          <AbsoluteFill
            style={{
              background:
                'radial-gradient(circle at 50% 45%, rgba(5,8,17,0.25) 0%, rgba(5,8,17,0.88) 100%)',
            }}
          />
        </AbsoluteFill>
      ) : null}

      {/* Animated Cyber Coordinate Grid */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(to right, rgba(0, 240, 255, 0.075) 1px, transparent 1px), linear-gradient(to bottom, rgba(0, 240, 255, 0.075) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
          backgroundPosition: `0px ${gridDrift}px`,
          pointerEvents: 'none',
        }}
      />

      {/* Ambient Neon Radial Glows */}
      <div
        style={{
          position: 'absolute',
          top: -180,
          right: -120,
          width: 520,
          height: 520,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${theme.accent}24 0%, transparent 70%)`,
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: 120,
          left: -180,
          width: 480,
          height: 480,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${theme.accentSoft}1A 0%, transparent 70%)`,
          pointerEvents: 'none',
        }}
      />

      {/* Subtle CRT Scanlines Overlay */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'repeating-linear-gradient(to bottom, rgba(255,255,255,0.025) 0px, rgba(255,255,255,0.025) 1px, transparent 1px, transparent 4px)',
          pointerEvents: 'none',
          zIndex: 25,
        }}
      />

      {/* Main Content Container Respecting 9:16 Safe Zones (Right >= 104px, Bottom >= 384px) */}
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
          transform: glitchActive ? `translate3d(${glitchShift}px, 0, 0)` : undefined,
        }}
      >
        {/* Top Cyber Masthead */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingBottom: 14,
            borderBottom: `1px solid ${theme.accent}38`,
            marginBottom: 18,
            opacity: headerSpring,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span
              style={{
                padding: '5px 11px',
                borderRadius: 6,
                backgroundColor: `${theme.accent}1E`,
                border: `1.5px solid ${theme.accent}`,
                color: theme.accent,
                fontFamily: 'JetBrains Mono, monospace',
                fontSize: 14,
                fontWeight: 800,
                letterSpacing: '0.08em',
                boxShadow: `0 0 12px ${theme.accent}33`,
              }}
            >
              {epNum}
            </span>
            <div>
              <div
                style={{
                  fontFamily: 'Montserrat, sans-serif',
                  fontSize: 15,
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
                  fontFamily: 'JetBrains Mono, monospace',
                  fontSize: 12,
                  fontWeight: 600,
                  color: theme.accent,
                  opacity: 0.86,
                }}
              >
                CYBER // {topicName.toUpperCase()}
              </div>
            </div>
          </div>

          {/* 5-Segment Neon Progress Bar */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            {episode.scenes.map((s, idx) => {
              const isActive = idx === sceneIndex;
              const isPast = idx < sceneIndex;
              return (
                <div
                  key={s.id}
                  style={{
                    width: isActive ? 34 : 14,
                    height: 7,
                    borderRadius: 999,
                    backgroundColor: isActive
                      ? theme.accent
                      : isPast
                      ? `${theme.accent}66`
                      : 'rgba(248, 250, 252, 0.16)',
                    boxShadow: isActive ? `0 0 10px ${theme.accent}` : 'none',
                  }}
                />
              );
            })}
          </div>
        </div>

        {/* Section Kicker & Neon Callout Headline */}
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
              borderRadius: 6,
              backgroundColor: 'rgba(15, 23, 42, 0.9)',
              border: `1px solid ${theme.accent}88`,
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: 13,
              fontWeight: 700,
              letterSpacing: '0.08em',
              color: theme.accent,
              marginBottom: 12,
              textTransform: 'uppercase',
            }}
          >
            <span
              style={{
                width: 7,
                height: 7,
                borderRadius: '50%',
                backgroundColor: sceneIndex === 1 ? theme.accentSoft : theme.accent,
                boxShadow: `0 0 8px ${sceneIndex === 1 ? theme.accentSoft : theme.accent}`,
              }}
            />
            {scene.kicker}
          </div>

          <h1
            style={{
              margin: 0,
              fontFamily: 'Be Vietnam Pro, sans-serif',
              fontSize: isVertical ? (isMultiline ? 38 : 42) : 38,
              fontWeight: 800,
              lineHeight: 1.2,
              letterSpacing: '-0.015em',
              color: theme.ink,
              whiteSpace: 'pre-line',
              textShadow: glitchActive
                ? `${glitchShift}px 0 ${theme.accentSoft}, ${-glitchShift}px 0 ${theme.accent}`
                : `0 0 22px ${theme.accent}38`,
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
                color: 'rgba(248, 250, 252, 0.76)',
              }}
            >
              {scene.headline}
            </p>
          ) : null}
        </div>

        {/* Central Cyber HUD Stage with Corner Brackets */}
        <div
          style={{
            position: 'relative',
            flex: 1,
            backgroundColor: 'rgba(15, 23, 42, 0.72)',
            borderRadius: 22,
            border: `1.5px solid ${theme.accent}44`,
            boxShadow: `0 20px 48px rgba(0, 0, 0, 0.55), inset 0 0 32px ${theme.accent}12`,
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          {/* HUD Corner Brackets (┌ ┐ └ ┘) */}
          <div
            style={{
              position: 'absolute',
              top: 10,
              left: 10,
              width: 18,
              height: 18,
              borderTop: `2.5px solid ${theme.accent}`,
              borderLeft: `2.5px solid ${theme.accent}`,
              pointerEvents: 'none',
              zIndex: 15,
            }}
          />
          <div
            style={{
              position: 'absolute',
              top: 10,
              right: 10,
              width: 18,
              height: 18,
              borderTop: `2.5px solid ${theme.accent}`,
              borderRight: `2.5px solid ${theme.accent}`,
              pointerEvents: 'none',
              zIndex: 15,
            }}
          />
          <div
            style={{
              position: 'absolute',
              bottom: 10,
              left: 10,
              width: 18,
              height: 18,
              borderBottom: `2.5px solid ${theme.accent}`,
              borderLeft: `2.5px solid ${theme.accent}`,
              pointerEvents: 'none',
              zIndex: 15,
            }}
          />
          <div
            style={{
              position: 'absolute',
              bottom: 10,
              right: 10,
              width: 18,
              height: 18,
              borderBottom: `2.5px solid ${theme.accent}`,
              borderRight: `2.5px solid ${theme.accent}`,
              pointerEvents: 'none',
              zIndex: 15,
            }}
          />

          {renderCyberVisual()}
        </div>
      </div>

      {/* Synchronized High-Contrast Cyber Subtitles Above Bottom 20% Safe Zone */}
      {showSubtitles ? (
        <SubtitlesOverlay
          narration={scene.voiceover || scene.narration}
          audioDurationSec={scene.audioDurationSec}
          voDelayFrames={voDelay}
          isVertical={isVertical}
          accentColor={theme.accent}
          theme={theme}
          bottomOffsetPx={isVertical ? episode.subtitlesSafeBottom ?? 390 : 44}
          cyberVariant
        />
      ) : null}
    </div>
  );
};
