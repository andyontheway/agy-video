import React from 'react';
import { Composition } from 'remotion';
import ep01Raw from './data/episodes/ep01.json';
import ep02Raw from './data/episodes/ep02_ai_privacy.json';
import ep03Raw from './data/episodes/ep03_ai_pc_buying_guide.json';
import { EpisodeComposition } from './EpisodeComposition';
import { EpisodeData, getEpisodeDurationInFrames } from './types/episode';

const ep01 = ep01Raw as EpisodeData;
const ep01DurationInFrames = getEpisodeDurationInFrames(ep01);
const ep01Fps = ep01.fps || 30;

const ep02 = ep02Raw as EpisodeData;
const ep02DurationInFrames = getEpisodeDurationInFrames(ep02);
const ep02Fps = ep02.fps || 30;

const ep03 = ep03Raw as EpisodeData;
const ep03DurationInFrames = getEpisodeDurationInFrames(ep03);
const ep03Fps = ep03.fps || 30;

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="Ep01-NeuralSignal-9x16"
        component={EpisodeComposition}
        durationInFrames={ep01DurationInFrames}
        fps={ep01Fps}
        width={1080}
        height={1920}
        defaultProps={{
          episode: ep01,
        }}
      />
      <Composition
        id="Ep02-Cyber-AIPrivacy-9x16"
        component={EpisodeComposition}
        durationInFrames={ep02DurationInFrames}
        fps={ep02Fps}
        width={1080}
        height={1920}
        defaultProps={{
          episode: ep02,
        }}
      />
      <Composition
        id="Ep03-DesignedToScale-9x16"
        component={EpisodeComposition}
        durationInFrames={ep03DurationInFrames}
        fps={ep03Fps}
        width={1080}
        height={1920}
        defaultProps={{
          episode: ep03,
        }}
      />
    </>
  );
};
