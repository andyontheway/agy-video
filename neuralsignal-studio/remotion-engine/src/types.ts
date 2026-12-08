// ----- Types for NeuralSignal Studio Input JSON (schema v1.0) -----

export interface StudioInput {
  id: string;
  episode_number?: number;
  channel?: string;
  title: string;
  subtitle?: string;
  topic?: string;
  template_version: string;
  video: VideoConfig;
  style?: StyleConfig;
  audio: AudioConfig;
  subtitles?: SubtitleConfig;
  vfx?: VFXConfig;
  branding?: BrandingConfig;
  social?: SocialConfig;
  scenes: SceneData[];
}

export interface VideoConfig {
  width: number;
  height: number;
  fps: number;
  transition_frames?: number;
}

export type BackgroundPreset =
  | 'minimal_grid'
  | 'aurora_mesh'
  | 'cyber_matrix'
  | 'satin_waves'
  | 'tactile_paper'
  | 'bokeh_orbs'
  | 'orbital_antigravity';

export type SurfaceEffectPreset =
  | 'none'
  | 'glass'
  | 'neumorphism'
  | 'drop_shadow'
  | 'glow'
  | 'gradient_overlay'
  | 'outer_glow'
  | 'inner_shadow'
  | 'bevel_emboss'
  | 'satin'
  | 'texture_overlay'
  | 'orbital_hud';

export type VfxPreset =
  | 'none'
  | 'sakura'
  | 'cyber_rain'
  | 'bokeh_glow'
  | 'film_grain'
  | 'antigravity_float';

export interface StyleConfig {
  mode?: 'dark' | 'light';
  background?: string;
  surface?: string;
  surface_alt?: string;
  accent?: string;
  accent_soft?: string;
  ink?: string;
  font_heading?: string;
  font_mono?: string;
  bg_preset?: BackgroundPreset;
  surface_effect?: SurfaceEffectPreset;
}

export interface AudioConfig {
  voiceover_src?: string;
  voice_id?: string;
  voice_tone?: string;
  voice_rate?: string;
  playback_speed?: number;
  total_duration_sec?: number;
  tail_padding_sec?: number;
  bgm_src?: string;
  bgm_volume_during_vo?: number;
  bgm_volume_idle?: number;
}

export interface SubtitleConfig {
  enabled?: boolean;
  style?: 'word_highlight' | 'line' | 'karaoke';
  safe_bottom_px?: number;
}

export interface VFXConfig {
  preset?: VfxPreset;
  intensity?: number;
  color?: string;
  sakura?: {
    enabled?: boolean;
    intensity?: number;
    color?: string;
  };
}

export interface BrandingConfig {
  logo_src?: string;
  banner_src?: string;
  channel_label?: string;
}

export interface SocialConfig {
  hashtags?: string[];
  pinned_comment?: string;
  hook_text?: string;
  alternative_hooks?: string[];
}

export type TemplateType =
  | 'hook_title'
  | 'comparison_split'
  | 'bar_chart'
  | 'bullet_list'
  | 'outro_cta'
  | 'prompt_terminal'
  | 'step_flow'
  | 'stat_highlight'
  | 'code_diff'
  | 'diagram_flow'
  | 'pitch_deck';

export interface SceneUILayout {
  content_offset_x?: number;
  content_offset_y?: number;
  media_offset_x?: number;
  media_offset_y?: number;
  media_scale?: number;
  text_scale?: number;
}

export interface SceneData {
  scene_id: string;
  order?: number;
  template: TemplateType;
  section_label?: string;
  kicker?: string;
  voiceover: string;
  on_screen_text?: string;
  sfx?: string;
  ui_layout?: SceneUILayout;
  visual_data?: Record<string, unknown>;
  subtitle_timestamps?: SubtitleWord[];
  audio_src?: string;
  audio_duration_sec?: number;
  duration_in_frames?: number;
  duration_sec?: number;
  media_src?: string;
}

export interface SubtitleWord {
  word: string;
  start: number;
  end: number;
}

export interface SubtitleData {
  words: SubtitleWord[];
  total_duration_sec: number;
}

export interface TemplateProps {
  scene: SceneData;
  style: ResolvedStyle;
  branding?: BrandingConfig;
  sceneIndex?: number;
  totalScenes?: number;
  subtitlesEnabled?: boolean;
}

export type ResolvedStyle = Required<StyleConfig>;

export const DEFAULT_STYLE: ResolvedStyle = {
  mode: 'dark',
  background: '#070B10',
  surface: '#111820',
  surface_alt: '#1A2230',
  accent: '#00FFC8',
  accent_soft: '#00FFC880',
  ink: '#FFFFFF',
  font_heading: 'Be Vietnam Pro',
  font_mono: 'JetBrains Mono',
  bg_preset: 'minimal_grid',
  surface_effect: 'none',
};

export function resolveStyle(partial?: StyleConfig): ResolvedStyle {
  return { ...DEFAULT_STYLE, ...partial };
}
