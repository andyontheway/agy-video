import React from 'react';
import { AbsoluteFill } from 'remotion';
import { TransitionSeries, linearTiming } from '@remotion/transitions';
import { fade } from '@remotion/transitions/fade';
import { loadFont as loadBeVietnamPro } from '@remotion/google-fonts/BeVietnamPro';
import { loadFont as loadJetBrainsMono } from '@remotion/google-fonts/JetBrainsMono';
import { loadFont as loadMontserrat } from '@remotion/google-fonts/Montserrat';
import { EpisodeAudio } from './components/EpisodeAudio';
import { CityUpdate } from './templates/CityUpdate';
import { CyberExplainer } from './templates/CyberExplainer';
import { NatureStats, TemplateSceneProps } from './templates/NatureStats';
import { ScaleEditorial } from './templates/ScaleEditorial';
import { TechExplainer } from './templates/TechExplainer';
import { TravelTimeline } from './templates/TravelTimeline';
import { EpisodeData, TemplateType } from './types/episode';

// Load Vietnamese & Latin subsets globally so Remotion waits for fonts before rendering frames
loadBeVietnamPro('normal', {
  weights: ['400', '500', '600', '700', '800'],
  subsets: ['vietnamese', 'latin'],
});

loadMontserrat('normal', {
  weights: ['600', '700', '800'],
  subsets: ['vietnamese', 'latin'],
});

loadJetBrainsMono('normal', {
  weights: ['500', '700', '800'],
  subsets: ['vietnamese', 'latin'],
});

const TEMPLATE_MAP: Record<TemplateType, React.FC<TemplateSceneProps>> = {
  NatureStats,
  TravelTimeline,
  CityUpdate,
  TechExplainer,
  CyberExplainer,
  ScaleEditorial,
};

export interface EpisodeCompositionProps extends Record<string, unknown> {
  episode: EpisodeData;
}

export const EpisodeComposition: React.FC<EpisodeCompositionProps> = ({ episode }) => {
  const SceneTemplate = TEMPLATE_MAP[episode.template] ?? NatureStats;
  const transitionFrames = episode.transitionFrames ?? 15;
  const rootBg = episode.theme?.background ?? '#070B10';

  return (
    <AbsoluteFill style={{ backgroundColor: rootBg }}>
      <TransitionSeries>
        {episode.scenes.map((scene, idx) => (
          <React.Fragment key={scene.id}>
            <TransitionSeries.Sequence durationInFrames={scene.durationInFrames}>
              <SceneTemplate episode={episode} scene={scene} sceneIndex={idx} />
            </TransitionSeries.Sequence>
            {idx < episode.scenes.length - 1 ? (
              <TransitionSeries.Transition
                presentation={fade()}
                timing={linearTiming({ durationInFrames: transitionFrames })}
              />
            ) : null}
          </React.Fragment>
        ))}
      </TransitionSeries>

      <EpisodeAudio episode={episode} />
    </AbsoluteFill>
  );
};
