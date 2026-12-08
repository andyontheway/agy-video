import type { SceneData, StudioInput } from '../types';

/**
 * Estimate voiceover duration from Vietnamese text length.
 * ~15 chars/sec at normal speed.
 */
export function estimateDurationSec(text: string, charsPerSec = 15): number {
  return Math.max(3, text.length / charsPerSec);
}

/**
 * Compute scene duration in frames.
 * Priority: duration_in_frames → duration_sec → audio_duration_sec → text estimate.
 */
export function sceneDurationFrames(
  scene: SceneData,
  fps: number,
  transitionFrames: number,
): number {
  if (scene.duration_in_frames) return scene.duration_in_frames;
  const sec =
    scene.duration_sec ??
    scene.audio_duration_sec ??
    estimateDurationSec(scene.voiceover);
  return Math.ceil(sec * fps) + transitionFrames;
}

/**
 * Total composition duration from all scenes accounting for transition overlap.
 * Guarantees total duration is never shorter than audio.total_duration_sec + tail_padding_sec.
 */
export function calculateTotalFrames(input: StudioInput): number {
  const fps = input.video.fps || 30;
  const tr = input.video.transition_frames ?? 10;
  const scenes = input.scenes;

  let total = 0;
  for (let i = 0; i < scenes.length; i++) {
    total += sceneDurationFrames(scenes[i], fps, tr);
    if (i > 0) total -= tr; // overlap
  }

  const audioTotalSec = input.audio.total_duration_sec ?? 0;
  const tailPadSec = input.audio.tail_padding_sec ?? 1.0;
  if (audioTotalSec > 0) {
    const minFramesForAudio = Math.ceil((audioTotalSec + tailPadSec) * fps);
    total = Math.max(total, minFramesForAudio);
  }

  return Math.max(1, total);
}
