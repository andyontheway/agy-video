import React, { useMemo } from 'react';
import { Audio, Sequence, interpolate, staticFile } from 'remotion';
import { EpisodeData, getEpisodeDurationInFrames, getSceneTimings } from '../types/episode';

interface EpisodeAudioProps {
  episode: EpisodeData;
}

export const EpisodeAudio: React.FC<EpisodeAudioProps> = ({ episode }) => {
  const timings = useMemo(() => getSceneTimings(episode), [episode]);
  const totalDuration = useMemo(() => getEpisodeDurationInFrames(episode), [episode]);
  const fps = episode.fps || 30;
  const speed = episode.playbackSpeed ?? 1;

  const voWindows = useMemo(() => {
    const nonFirstVoDelay = (episode.transitionFrames ?? 15) <= 10 ? 4 : 6;
    return timings.map((t, index) => {
      const voDelay = index === 0 ? 0 : nonFirstVoDelay;
      const start = t.startFrame + voDelay;
      const end = start + Math.ceil((t.scene.audioDurationSec || 5) * fps);
      return { start, end, voDelay, scene: t.scene, sceneStart: t.startFrame };
    });
  }, [timings, fps, episode.transitionFrames]);

  const bgmVolumeCallback = (frame: number): number => {
    const fadeIn = interpolate(frame, [0, 18], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    const fadeOut = interpolate(
      frame,
      [Math.max(0, totalDuration - 24), totalDuration],
      [1, 0],
      { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
    );

    let duckFactor = 0;
    for (const win of voWindows) {
      if (frame >= win.start - 6 && frame <= win.end + 6) {
        const enterDuck = interpolate(frame, [win.start - 6, win.start + 4], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });
        const exitDuck = interpolate(frame, [win.end - 4, win.end + 6], [1, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });
        duckFactor = Math.max(duckFactor, Math.min(enterDuck, exitDuck));
      }
    }

    const baseVol = interpolate(
      duckFactor,
      [0, 1],
      [episode.audio.bgmVolumeIdle, episode.audio.bgmVolumeDuringVo]
    );

    return baseVol * fadeIn * fadeOut;
  };

  return (
    <>
      {/* Continuous Ambient Pad ducked to 0.12 during Voiceover */}
      <Audio
        src={staticFile(episode.audio.bgmSrc)}
        volume={bgmVolumeCallback}
        loop
      />

      {/* Per-Scene Voiceovers & Synchronized Editorial SFX */}
      {voWindows.map((win, index) => {
        const hasStatsOrChart = Boolean(
          (win.scene.stats && win.scene.stats.length > 0) ||
            (win.scene.elevationProfile && win.scene.elevationProfile.length > 0) ||
            (win.scene.scaleMetrics && win.scene.scaleMetrics.length > 0)
        );
        const playWhoosh = index > 0 || win.scene.sfxCue === 'whoosh';
        const playTick = win.scene.sfxCue === 'tick' || hasStatsOrChart;
        const playChime = win.scene.sfxCue === 'chime' || Boolean(win.scene.mustTry);
        const chimeOffset =
          win.scene.visualComponent === 'ChecklistAndLogoOutro' ||
          win.scene.visualComponent === 'ToggleOffAndLogoOutro' ||
          win.scene.visualComponent === 'HypeFadeAndLogoOutro'
            ? Math.max(10, win.scene.durationInFrames - 52)
            : 10;
        const tick1Offset = speed >= 1.5 ? 8 : 12;
        const tick2Offset = speed >= 1.5 ? 18 : 28;

        return (
          <React.Fragment key={win.scene.id}>
            {/* Scene Voiceover */}
            <Sequence
              from={win.start}
              durationInFrames={Math.max(15, win.scene.durationInFrames - win.voDelay)}
            >
              <Audio src={staticFile(win.scene.audioSrc)} volume={1} />
            </Sequence>

            {/* Whoosh on Scene Transitions / Hook */}
            {playWhoosh ? (
              <Sequence from={index === 0 ? 0 : Math.max(0, win.sceneStart - 3)} durationInFrames={24}>
                <Audio src={staticFile(episode.audio.sfx.whoosh)} volume={0.34} />
              </Sequence>
            ) : null}

            {/* Subtle UI Tick on Data/Counter/Tech Diagram Highlights */}
            {playTick ? (
              <>
                <Sequence from={win.sceneStart + tick1Offset} durationInFrames={10}>
                  <Audio src={staticFile(episode.audio.sfx.tick)} volume={0.22} />
                </Sequence>
                <Sequence from={win.sceneStart + tick2Offset} durationInFrames={10}>
                  <Audio src={staticFile(episode.audio.sfx.tick)} volume={0.18} />
                </Sequence>
              </>
            ) : null}

            {/* Warm Chime on Must-Try / Outro Branding Reveal */}
            {playChime ? (
              <Sequence from={win.sceneStart + chimeOffset} durationInFrames={45}>
                <Audio src={staticFile(episode.audio.sfx.chime)} volume={0.38} />
              </Sequence>
            ) : null}
          </React.Fragment>
        );
      })}
    </>
  );
};
