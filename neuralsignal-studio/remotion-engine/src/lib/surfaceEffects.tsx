import React from 'react';
import type { ResolvedStyle, SurfaceEffectPreset } from '../types';
import { breathe } from './layout';

export interface SurfaceStyleOptions {
  baseBg?: string;
  baseBorder?: string;
  baseShadow?: string;
  isFocused?: boolean;
  borderRadius?: number;
}

/**
 * Computes deterministic CSS properties for the 10 Graphic Effects + 'none',
 * adapting automatically to light and dark themes.
 */
export function getSurfaceEffectStyle(
  style: ResolvedStyle,
  frame: number,
  options: SurfaceStyleOptions = {},
): React.CSSProperties {
  const effect: SurfaceEffectPreset = style.surface_effect ?? 'none';
  const isLight = style.mode === 'light';
  const baseBg = options.baseBg ?? style.surface;
  const baseBorder = options.baseBorder ?? `1.5px solid ${style.ink}1E`;
  const baseShadow = options.baseShadow ?? `3px 5px 0 ${style.ink}18`;
  const isFocused = options.isFocused ?? false;

  if (effect === 'none') {
    return {
      backgroundColor: baseBg,
      border: baseBorder,
      boxShadow: baseShadow,
    };
  }

  const pulse = breathe(frame, 0.72, 1.0, 0.11);
  const accentHex = style.accent.slice(0, 7);
  const softHex = style.accent_soft.slice(0, 7);

  switch (effect) {
    case 'glass':
      return {
        backgroundColor: isLight ? 'rgba(255, 255, 255, 0.62)' : `${baseBg}B8`,
        backdropFilter: 'blur(18px)',
        WebkitBackdropFilter: 'blur(18px)',
        border: isFocused
          ? `2px solid ${accentHex}`
          : isLight
            ? '1.5px solid rgba(255, 255, 255, 0.85)'
            : `1.5px solid rgba(255, 255, 255, 0.22)`,
        boxShadow: isLight
          ? '0 14px 34px rgba(29, 27, 24, 0.10), inset 0 1.5px 0 rgba(255, 255, 255, 0.92)'
          : `0 16px 36px rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.22)`,
      };

    case 'neumorphism':
      return {
        backgroundColor: baseBg,
        border: isFocused ? `2px solid ${accentHex}` : `1px solid ${isLight ? 'rgba(255,255,255,0.65)' : 'rgba(255,255,255,0.06)'}`,
        boxShadow: isLight
          ? '-8px -8px 18px rgba(255, 255, 255, 0.88), 8px 10px 22px rgba(29, 27, 24, 0.14)'
          : `-6px -6px 16px rgba(255, 255, 255, 0.05), 8px 10px 24px rgba(0, 0, 0, 0.65)`,
      };

    case 'drop_shadow':
      return {
        backgroundColor: baseBg,
        border: isFocused ? `2px solid ${accentHex}` : `1px solid ${style.ink}14`,
        boxShadow: isLight
          ? '0 18px 40px rgba(29, 27, 24, 0.16), 0 4px 12px rgba(29, 27, 24, 0.08)'
          : '0 22px 44px rgba(0, 0, 0, 0.62), 0 6px 16px rgba(0, 0, 0, 0.35)',
      };

    case 'glow': {
      const glowAlpha = Math.round((isFocused ? 0.52 : 0.32) * pulse * 255)
        .toString(16)
        .padStart(2, '0');
      return {
        backgroundColor: baseBg,
        border: `2px solid ${accentHex}`,
        boxShadow: `0 0 26px ${accentHex}${glowAlpha}, inset 0 0 18px ${accentHex}24`,
      };
    }

    case 'gradient_overlay':
      return {
        backgroundImage: isLight
          ? `linear-gradient(135deg, ${baseBg} 0%, ${softHex}55 55%, ${accentHex}28 100%)`
          : `linear-gradient(135deg, ${baseBg} 0%, ${style.surface_alt} 52%, ${accentHex}2A 100%)`,
        backgroundColor: baseBg,
        border: isFocused ? `2px solid ${accentHex}` : `1.5px solid ${accentHex}44`,
        boxShadow: `0 14px 32px ${isLight ? 'rgba(29,27,24,0.12)' : 'rgba(0,0,0,0.48)'}`,
      };

    case 'outer_glow': {
      const haloAlpha = Math.round((isFocused ? 0.60 : 0.38) * pulse * 255)
        .toString(16)
        .padStart(2, '0');
      return {
        backgroundColor: baseBg,
        border: `2px solid ${accentHex}CC`,
        boxShadow: `0 0 36px ${accentHex}${haloAlpha}, 0 0 12px ${accentHex}55`,
      };
    }

    case 'inner_shadow':
      return {
        backgroundColor: baseBg,
        border: isFocused ? `2px solid ${accentHex}` : `1.5px solid ${style.ink}18`,
        boxShadow: isLight
          ? 'inset 4px 5px 14px rgba(29, 27, 24, 0.14), inset -4px -4px 12px rgba(255, 255, 255, 0.72)'
          : 'inset 4px 6px 16px rgba(0, 0, 0, 0.65), inset -2px -2px 10px rgba(255, 255, 255, 0.05)',
      };

    case 'bevel_emboss':
      return {
        backgroundColor: baseBg,
        border: isFocused ? `2px solid ${accentHex}` : `1.5px solid ${style.ink}20`,
        boxShadow: isLight
          ? 'inset 0 2.5px 0 rgba(255, 255, 255, 0.95), inset 0 -3px 0 rgba(29, 27, 24, 0.14), 0 10px 22px rgba(29, 27, 24, 0.10)'
          : 'inset 0 2px 0 rgba(255, 255, 255, 0.22), inset 0 -3px 0 rgba(0, 0, 0, 0.55), 0 12px 24px rgba(0, 0, 0, 0.45)',
      };

    case 'satin':
      return {
        backgroundColor: baseBg,
        border: isFocused ? `2px solid ${accentHex}` : `1.5px solid ${style.ink}20`,
        boxShadow: isLight
          ? '0 12px 28px rgba(29, 27, 24, 0.10), inset 0 1px 0 rgba(255, 255, 255, 0.7)'
          : '0 14px 32px rgba(0, 0, 0, 0.52), inset 0 1px 0 rgba(255, 255, 255, 0.12)',
      };

    case 'texture_overlay':
      return {
        backgroundColor: baseBg,
        border: isFocused ? `2px solid ${accentHex}` : `1.5px solid ${style.ink}26`,
        boxShadow: isLight
          ? `3px 5px 0 ${style.ink}18, inset 0 0 0 1px rgba(255,255,255,0.4)`
          : `3px 5px 0 rgba(0,0,0,0.5), inset 0 0 0 1px rgba(255,255,255,0.06)`,
      };

    case 'orbital_hud': {
      const topGlow = isFocused ? '0.95' : '0.62';
      return {
        backgroundColor: isLight ? 'rgba(255, 255, 255, 0.72)' : `${baseBg}CC`,
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        border: isFocused ? `2px solid ${accentHex}` : `1.5px solid ${accentHex}44`,
        boxShadow: isFocused
          ? `0 0 32px ${accentHex}38, inset 0 2px 0 ${accentHex}${Math.round(Number(topGlow) * 255).toString(16).padStart(2, '0')}`
          : `0 16px 38px rgba(0, 0, 0, 0.48), inset 0 1.5px 0 ${accentHex}88`,
      };
    }
  }
}

/**
 * Animated internal sheen/grain overlay placed inside cards (requires `position: relative; overflow: hidden`).
 */
export const SurfaceEffectOverlay: React.FC<{
  style: ResolvedStyle;
  frame: number;
  seedOffset?: number;
}> = ({ style, frame, seedOffset = 0 }) => {
  const effect: SurfaceEffectPreset = style.surface_effect ?? 'none';
  const isLight = style.mode === 'light';

  if (effect === 'glass') {
    const sweep = ((frame * 2.1 + seedOffset * 40) % 240) - 70;
    return (
      <div
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          background: `linear-gradient(122deg, rgba(255,255,255,${isLight ? 0.34 : 0.12}) 0%, transparent 42%, rgba(255,255,255,${isLight ? 0.28 : 0.11}) ${sweep}%, transparent ${sweep + 24}%)`,
        }}
      />
    );
  }

  if (effect === 'satin') {
    const waveX = Math.sin((frame + seedOffset * 12) * 0.05) * 28;
    const waveY = Math.cos((frame + seedOffset * 12) * 0.04) * 16;
    return (
      <div
        style={{
          position: 'absolute',
          inset: '-30%',
          pointerEvents: 'none',
          transform: `translate(${waveX}%, ${waveY}%) rotate(-18deg)`,
          background: `linear-gradient(90deg, transparent 22%, rgba(255,255,255,${isLight ? 0.42 : 0.14}) 48%, rgba(255,255,255,${isLight ? 0.14 : 0.04}) 62%, transparent 82%)`,
        }}
      />
    );
  }

  if (effect === 'gradient_overlay') {
    const angle = 120 + Math.sin((frame + seedOffset * 10) * 0.03) * 28;
    return (
      <div
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          opacity: isLight ? 0.18 : 0.22,
          background: `linear-gradient(${angle}deg, ${style.accent}44 0%, transparent 52%, ${style.accent_soft.slice(0, 7)}55 100%)`,
        }}
      />
    );
  }

  if (effect === 'texture_overlay') {
    return (
      <svg
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          pointerEvents: 'none',
          opacity: isLight ? 0.11 : 0.14,
        }}
      >
        <filter id={`ns-card-grain-${seedOffset}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.95" numOctaves="3" stitchTiles="stitch" />
        </filter>
        <rect width="100%" height="100%" filter={`url(#ns-card-grain-${seedOffset})`} />
      </svg>
    );
  }

  if (effect === 'orbital_hud') {
    const scanPos = ((frame * 2.4 + seedOffset * 36) % 240) - 60;
    const cornerStyle: React.CSSProperties = {
      position: 'absolute',
      width: 14,
      height: 14,
      pointerEvents: 'none',
    };
    return (
      <>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            background: `linear-gradient(115deg, transparent 35%, ${style.accent}1A ${scanPos}%, transparent ${scanPos + 22}%)`,
          }}
        />
        <div style={{ ...cornerStyle, top: 8, left: 8, borderTop: `2.5px solid ${style.accent}`, borderLeft: `2.5px solid ${style.accent}` }} />
        <div style={{ ...cornerStyle, top: 8, right: 8, borderTop: `2.5px solid ${style.accent}`, borderRight: `2.5px solid ${style.accent}` }} />
        <div style={{ ...cornerStyle, bottom: 8, left: 8, borderBottom: `2.5px solid ${style.accent}`, borderLeft: `2.5px solid ${style.accent}` }} />
        <div style={{ ...cornerStyle, bottom: 8, right: 8, borderBottom: `2.5px solid ${style.accent}`, borderRight: `2.5px solid ${style.accent}` }} />
      </>
    );
  }

  return null;
};

/**
 * Convenience wrapper combining surface effect styles + animated overlay inside a card.
 */
export const SurfaceCard: React.FC<{
  style: ResolvedStyle;
  frame: number;
  seedOffset?: number;
  options?: SurfaceStyleOptions;
  cardStyle?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ style, frame, seedOffset = 0, options, cardStyle, children }) => {
  const effectCss = getSurfaceEffectStyle(style, frame, options);
  return (
    <div
      style={{
        ...effectCss,
        ...cardStyle,
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <SurfaceEffectOverlay style={style} frame={frame} seedOffset={seedOffset} />
      <div style={{ position: 'relative', zIndex: 1 }}>{children}</div>
    </div>
  );
};
