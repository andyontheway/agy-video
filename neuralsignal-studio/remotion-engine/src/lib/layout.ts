import React, { createContext, useContext } from 'react';
import { interpolate, useVideoConfig } from 'remotion';

export interface StudioLayoutContextValue {
  subtitlesEnabled: boolean;
}

const StudioLayoutContext = createContext<StudioLayoutContextValue>({
  subtitlesEnabled: false,
});

export const StudioLayoutProvider: React.FC<{
  subtitlesEnabled: boolean;
  children: React.ReactNode;
}> = ({ subtitlesEnabled, children }) =>
  React.createElement(
    StudioLayoutContext.Provider,
    { value: { subtitlesEnabled } },
    children,
  );

export function useStudioLayout(): StudioLayoutContextValue {
  return useContext(StudioLayoutContext);
}

const SceneFramesContext = createContext<number | null>(null);

export const SceneFramesProvider: React.FC<{
  durationInFrames: number;
  children: React.ReactNode;
}> = ({ durationInFrames, children }) =>
  React.createElement(
    SceneFramesContext.Provider,
    { value: durationInFrames },
    children,
  );

/** Returns the active scene's frame count inside TransitionSeries (not the root composition total). */
export function useSceneDurationFrames(): number {
  const ctxFrames = useContext(SceneFramesContext);
  const { durationInFrames } = useVideoConfig();
  return ctxFrames ?? durationInFrames;
}

export interface ResponsiveMetrics {
  isVertical: boolean;
  isSquare: boolean;
  width: number;
  height: number;
  padLeft: number;
  padRight: number;
  padTop: number;
  padBottom: number;
  chromeTop: number;
  chromeBarHeight: number;
  chromeFontSize: number;
  kickerSize: number;
  headingSize: number;
  hookTitleSize: number;
  comparisonTitleSize: number;
  cardTitleSize: number;
  cardBodySize: number;
  monoBodySize: number;
  subtextSize: number;
  statNumberSize: number;
  ctaTitleSize: number;
  iconSm: number;
  iconMd: number;
  iconLg: number;
  cardPad: number;
  gap: number;
  headerGap: number;
}

/**
 * Computes responsive layout, typography and safe-zone metrics
 * tuned for 9:16 (1080x1920) mobile Shorts/Reels vs 16:9 / 1:1.
 */
export function useResponsiveMetrics(subtitlesEnabledOverride?: boolean): ResponsiveMetrics {
  const { width, height } = useVideoConfig();
  const ctx = useStudioLayout();
  const subtitlesEnabled = subtitlesEnabledOverride ?? ctx.subtitlesEnabled;

  const isVertical = height > width;
  const isSquare = Math.abs(height - width) < 40;

  if (isVertical) {
    return {
      isVertical: true,
      isSquare: false,
      width,
      height,
      padLeft: 72,
      padRight: 92,
      padTop: 124,
      padBottom: subtitlesEnabled ? 420 : 280,
      chromeTop: 26,
      chromeBarHeight: 5,
      chromeFontSize: 16,
      kickerSize: 20,
      headingSize: 46,
      hookTitleSize: 68,
      comparisonTitleSize: 46,
      cardTitleSize: 26,
      cardBodySize: 23,
      monoBodySize: 22,
      subtextSize: 24,
      statNumberSize: 148,
      ctaTitleSize: 50,
      iconSm: 96,
      iconMd: 128,
      iconLg: 216,
      cardPad: 28,
      gap: 22,
      headerGap: 28,
    };
  }

  return {
    isVertical: false,
    isSquare,
    width,
    height,
    padLeft: 80,
    padRight: 80,
    padTop: isSquare ? 112 : 96,
    padBottom: subtitlesEnabled ? (isSquare ? 220 : 170) : 84,
    chromeTop: 22,
    chromeBarHeight: 4,
    chromeFontSize: 14,
    kickerSize: 16,
    headingSize: isSquare ? 36 : 38,
    hookTitleSize: isSquare ? 48 : 54,
    comparisonTitleSize: isSquare ? 34 : 36,
    cardTitleSize: 22,
    cardBodySize: 18,
    monoBodySize: 17,
    subtextSize: 19,
    statNumberSize: isSquare ? 116 : 124,
    ctaTitleSize: 40,
    iconSm: 76,
    iconMd: 104,
    iconLg: 148,
    cardPad: 22,
    gap: 18,
    headerGap: 22,
  };
}

// ── Deterministic Continuous Motion Helpers ────────────────────────────────

/** Smooth vertical levitation offset (px) for icons & floating cards. */
export function floatY(frame: number, speed = 0.09, amplitude = 6, phase = 0): number {
  return Math.sin(frame * speed + phase) * amplitude;
}

/** Deterministic oscillating scalar in [minVal, maxVal]. */
export function breathe(frame: number, minVal: number, maxVal: number, speed = 0.08, phase = 0): number {
  const t = (Math.sin(frame * speed + phase) + 1) * 0.5;
  return minVal + (maxVal - minVal) * t;
}

/**
 * Returns the currently focused item index (0 .. count - 1) across the scene duration
 * after the entrance settles, creating an intentional progressive reading spotlight.
 */
export function activeFocusIndex(
  frame: number,
  durationInFrames: number,
  count: number,
  introEndFrame = 28,
): number {
  if (count <= 1) return 0;
  const usable = Math.max(24, durationInFrames - introEndFrame - 12);
  const progress = interpolate(
    frame,
    [introEndFrame, introEndFrame + usable],
    [0, count - 0.001],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );
  return Math.min(count - 1, Math.max(0, Math.floor(progress)));
}

/** Smooth 0..1 highlight pulse strength for the active item. */
export function focusGlow(isActive: boolean, frame: number): number {
  if (!isActive) return 0;
  return breathe(frame, 0.65, 1.0, 0.18);
}
