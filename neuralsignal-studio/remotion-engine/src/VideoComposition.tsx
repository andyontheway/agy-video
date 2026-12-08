import React from 'react';
import {
  AbsoluteFill,
  Audio,
  interpolate,
  staticFile,
  useVideoConfig,
} from 'remotion';
import { TransitionSeries, linearTiming } from '@remotion/transitions';
import { fade } from '@remotion/transitions/fade';
import { slide } from '@remotion/transitions/slide';
import { wipe } from '@remotion/transitions/wipe';
import type { StudioInput, TemplateProps, TemplateType, ResolvedStyle } from './types';
import { resolveStyle } from './types';
import { sceneDurationFrames } from './lib/timing';
import { resolveSfx } from './lib/assets';
import { StudioLayoutProvider, SceneFramesProvider } from './lib/layout';
import './lib/fonts'; // must run early to register fonts

import { HookTitle } from './templates/HookTitle';
import { ComparisonSplit } from './templates/ComparisonSplit';
import { BarChart } from './templates/BarChart';
import { BulletList } from './templates/BulletList';
import { OutroCta } from './templates/OutroCta';
import { PromptTerminal } from './templates/PromptTerminal';
import { StepFlow } from './templates/StepFlow';
import { StatHighlight } from './templates/StatHighlight';
import { CodeDiff } from './templates/CodeDiff';
import { DiagramFlow } from './templates/DiagramFlow';
import { PitchDeck } from './templates/PitchDeck';
import { AnimatedBackground } from './components/AnimatedBackground';
import { StudioVFX } from './components/StudioVFX';
import { SceneChrome } from './components/SceneChrome';
import { SubtitleOverlay } from './components/SubtitleOverlay';

// ── Template registry ───────────────────────────────────────────
const TEMPLATE_MAP: Record<TemplateType, React.FC<TemplateProps>> = {
  hook_title: HookTitle,
  comparison_split: ComparisonSplit,
  bar_chart: BarChart,
  bullet_list: BulletList,
  outro_cta: OutroCta,
  prompt_terminal: PromptTerminal,
  step_flow: StepFlow,
  stat_highlight: StatHighlight,
  code_diff: CodeDiff,
  diagram_flow: DiagramFlow,
  pitch_deck: PitchDeck,
};

function getTransitionPresentation(index: number) {
  const mod = index % 3;
  if (mod === 0) return slide({ direction: 'from-right' });
  if (mod === 1) return wipe({ direction: 'from-bottom-left' });
  return fade();
}

// ── Main Composition ────────────────────────────────────────────
export const VideoComposition: React.FC<{ input: StudioInput }> = ({
  input,
}) => {
  const { fps, durationInFrames } = useVideoConfig();
  const style: ResolvedStyle = resolveStyle(input.style);
  const transitionFrames = input.video.transition_frames ?? 10;
  const subtitlesEnabled = Boolean(input.subtitles?.enabled);

  const baseScenes = input.scenes.map((scene) => ({
    ...scene,
    _frames: sceneDurationFrames(scene, fps, transitionFrames),
  }));

  // Extend the final scene if composition total was padded to fit full audio
  const rawTotal = baseScenes.reduce(
    (acc, s, i) => acc + s._frames - (i > 0 ? transitionFrames : 0),
    0,
  );
  const extraTailFrames = Math.max(0, durationInFrames - rawTotal);
  const scenesWithFrames = baseScenes.map((s, i) =>
    i === baseScenes.length - 1
      ? { ...s, _frames: s._frames + extraTailFrames }
      : s,
  );

  // Resolve VFX preset (supports both new `vfx.preset` and legacy `vfx.sakura`)
  const vfxPreset =
    input.vfx?.preset ?? (input.vfx?.sakura?.enabled ? 'sakura' : 'none');
  const vfxIntensity =
    input.vfx?.intensity ?? input.vfx?.sakura?.intensity ?? 0.45;
  const vfxColor =
    input.vfx?.color ?? input.vfx?.sakura?.color ?? '#FFB7C5';

  const bgmIdleVol = input.audio.bgm_volume_idle ?? 0.24;
  const bgmVoVol = input.audio.bgm_volume_during_vo ?? 0.11;
  const voiceEndFrame = input.audio.total_duration_sec
    ? Math.max(30, Math.round(input.audio.total_duration_sec * fps))
    : Math.max(30, durationInFrames - Math.round((input.audio.tail_padding_sec ?? 1.0) * fps));

  return (
    <StudioLayoutProvider subtitlesEnabled={subtitlesEnabled}>
      <AbsoluteFill style={{ backgroundColor: style.background, overflow: 'hidden' }}>
        {/* ── Animated Background Template ───────────────────── */}
        <AnimatedBackground style={style} />

        {/* ── Scene sequence ─────────────────────────────────── */}
        <TransitionSeries>
          {scenesWithFrames.map((scene, idx) => {
            const Template = TEMPLATE_MAP[scene.template] ?? HookTitle;
            const sfxPath = resolveSfx(scene.sfx);
            return (
              <React.Fragment key={scene.scene_id}>
                <TransitionSeries.Sequence durationInFrames={scene._frames}>
                  <SceneFramesProvider durationInFrames={scene._frames}>
                    <AbsoluteFill>
                      <Template
                        scene={scene}
                        style={style}
                        branding={input.branding}
                        sceneIndex={idx}
                        totalScenes={scenesWithFrames.length}
                        subtitlesEnabled={subtitlesEnabled}
                      />
                      <SceneChrome
                        style={style}
                        channel={input.branding?.channel_label ?? input.channel}
                        sectionLabel={scene.section_label}
                        sceneIndex={idx}
                        totalScenes={scenesWithFrames.length}
                      />
                      {sfxPath && (
                        <Audio
                          src={staticFile(sfxPath)}
                          volume={(f) =>
                            interpolate(f, [0, 3, 16], [0, 0.26, 0.18], {
                              extrapolateRight: 'clamp',
                            })
                          }
                        />
                      )}
                    </AbsoluteFill>
                  </SceneFramesProvider>
                </TransitionSeries.Sequence>
                {idx < scenesWithFrames.length - 1 && (
                  <TransitionSeries.Transition
                    presentation={getTransitionPresentation(idx) as never}
                    timing={linearTiming({
                      durationInFrames: transitionFrames,
                    })}
                  />
                )}
              </React.Fragment>
            );
          })}
        </TransitionSeries>

        {/* ── Single voiceover track ─────────────────────────── */}
        {input.audio.voiceover_src && (
          <Audio src={staticFile(input.audio.voiceover_src)} volume={1} />
        )}

        {/* ── Background music with dynamic voice ducking ────── */}
        {input.audio.bgm_src && (
          <Audio
            src={staticFile(input.audio.bgm_src)}
            loop
            volume={(f) => {
              const introDuck = interpolate(f, [0, 12], [bgmIdleVol, bgmVoVol], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              });
              const outroRise = interpolate(
                f,
                [Math.max(12, voiceEndFrame - 12), voiceEndFrame + 6],
                [bgmVoVol, bgmIdleVol],
                { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
              );
              const master = f < 14 ? introDuck : outroRise;
              const fadeOutTail = interpolate(
                f,
                [Math.max(1, durationInFrames - 16), durationInFrames],
                [1, 0.25],
                { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
              );
              return master * fadeOutTail;
            }}
          />
        )}

        {/* ── Subtitle overlay ───────────────────────────────── */}
        {subtitlesEnabled && (
          <SubtitleOverlay
            safePaddingBottom={input.subtitles?.safe_bottom_px ?? 400}
            accentColor={style.accent}
          />
        )}

        {/* ── StudioVFX overlay ──────────────────────────────── */}
        {vfxPreset !== 'none' && (
          <StudioVFX
            preset={vfxPreset}
            intensity={vfxIntensity}
            color={vfxColor}
          />
        )}
      </AbsoluteFill>
    </StudioLayoutProvider>
  );
};
