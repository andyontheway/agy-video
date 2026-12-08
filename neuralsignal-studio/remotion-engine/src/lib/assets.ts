import { CUSTOM_PUBLIC_IMAGES } from './localImages';

export const VALID_SFX = [
  'whoosh',
  'swoosh_fast',
  'impact',
  'pop',
  'chime',
  'click',
  'rise',
  'glitch',
  'error',
  'success',
  'typing',
  'notification',
] as const;

export type ValidSfxName = (typeof VALID_SFX)[number];

export const VALID_ICONS = [
  'icon_ai.svg',
  'icon_chip.svg',
  'icon_code.svg',
  'icon_cloud.svg',
  'icon_security.svg',
  'icon_money.svg',
  'icon_workflow.svg',
  'icon_mac.svg',
  'icon_pc.svg',
  'icon_video.svg',
  'icon_vector.svg',
  'icon_agent.svg',
  'icon_database.svg',
  'badge_check.svg',
  'badge_cross.svg',
  'badge_warning.svg',
  'badge_trophy.svg',
] as const;

export type ValidIconName = (typeof VALID_ICONS)[number];

export const FALLBACK_SFX_PATH = 'sfx/whoosh.wav';
export const FALLBACK_IMAGE_PATH = 'images/icon_ai.svg';

const SFX_SET = new Set<string>(VALID_SFX);
const ICON_SET = new Set<string>(VALID_ICONS);

/**
 * Safely resolve an SFX cue name to a `public/sfx/*.wav` path.
 * - Returns `null` when `name` is `"none"` (or undefined/empty and caller treats empty as mute).
 * - Preserves `"tick"` alias if present in legacy JSON.
 * - Falls back to `sfx/whoosh.wav` for any unknown SFX string to prevent 404 crashes.
 */
export function resolveSfx(name?: string | null): string | null {
  if (!name) return null;
  const normalized = name.trim().toLowerCase().replace(/\.wav$/i, '');
  if (!normalized || normalized === 'none') {
    return null;
  }
  if (SFX_SET.has(normalized)) {
    return `sfx/${normalized}.wav`;
  }
  if (normalized === 'tick') {
    return 'sfx/click.wav';
  }
  return FALLBACK_SFX_PATH;
}

/**
 * Safely resolve an image/icon path against the known public/images manifest.
 * - If `src` is undefined, returns `null` (caller hides image slot).
 * - If `src` is empty string `""` or points to an unknown/invalid local asset,
 *   returns `images/icon_ai.svg` instead of crashing with HTTP 404 during render.
 */
export function resolveImage(src?: string | null): string | null {
  if (src === undefined || src === null) return null;
  const trimmed = src.trim();
  if (!trimmed) {
    return FALLBACK_IMAGE_PATH;
  }
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }

  const clean = trimmed.replace(/^\/+/, '').replace(/^public\//, '');
  const baseName = clean.startsWith('images/') ? clean.slice('images/'.length) : clean;

  if (ICON_SET.has(baseName)) {
    return `images/${baseName}`;
  }
  if (CUSTOM_PUBLIC_IMAGES.includes(baseName)) {
    return `images/${baseName}`;
  }

  return FALLBACK_IMAGE_PATH;
}

export function isSvgAsset(path: string): boolean {
  return path.toLowerCase().endsWith('.svg');
}
