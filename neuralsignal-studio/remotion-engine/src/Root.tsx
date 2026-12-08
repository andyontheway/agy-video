import React from 'react';
import { Composition } from 'remotion';
import inputData from './input.json';
import { VideoComposition } from './VideoComposition';
import type { StudioInput } from './types';
import { calculateTotalFrames } from './lib/timing';

const input = inputData as unknown as StudioInput;
const fps = input.video.fps || 30;
const totalFrames = calculateTotalFrames(input);

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="NeuralSignal-Studio"
      component={VideoComposition}
      durationInFrames={totalFrames}
      fps={fps}
      width={input.video.width || 1080}
      height={input.video.height || 1920}
      defaultProps={{ input }}
    />
  </>
);
