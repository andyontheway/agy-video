export type TemplateType =
  | 'NatureStats'
  | 'TravelTimeline'
  | 'CityUpdate'
  | 'TechExplainer'
  | 'CyberExplainer'
  | 'ScaleEditorial';

export type TechVisualComponent =
  | 'BottleneckDiagram'
  | 'SpeedVsProgressBar'
  | 'ModelMatrixTransfer'
  | 'CapacityVsBandwidthSplit'
  | 'ChecklistAndLogoOutro';

export type CyberVisualComponent =
  | 'ChatToBrainFlow'
  | 'MissingToggleUI'
  | 'DataToServerStream'
  | 'PrivacyChecklistAndRedact'
  | 'ToggleOffAndLogoOutro';

export type ScaleVisualComponent =
  | 'AiPcBadgeAudit'
  | 'CloudVsLocalLoadDiagram'
  | 'HardwarePriorityStack'
  | 'TwoTrackDecisionMatrix'
  | 'HypeFadeAndLogoOutro';

export interface EpisodeTheme {
  mode?: 'dark' | 'light';
  background: string;
  surface: string;
  surfaceAlt: string;
  accent: string;
  accentSoft: string;
  ink: string;
}

export interface SocialMetadata {
  hashtags: string[];
  pinnedComment?: string;
  pinned_comment?: string;
}

export interface MediaAsset {
  type: 'image' | 'video';
  src: string;
}

export interface GpsData {
  lat: string;
  lon: string;
  latNum: number;
  lonNum: number;
  region: string;
}

export interface StatItem {
  label: string;
  value: number;
  unit: string;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  note?: string;
}

export interface ElevationPoint {
  label: string;
  elevationM: number;
  km: number;
}

export interface MustTryInfo {
  badge: string;
  title: string;
  timeWindow: string;
  cost: string;
  description: string;
  highlight: string;
}

export interface TimelineStep {
  period: 'Sáng' | 'Trưa' | 'Chiều' | 'Tối';
  time: string;
  title: string;
  detail: string;
}

export interface RouteConnection {
  from: string;
  to: string;
  distance: string;
  travelTime: string;
  status: string;
}

export interface CheckInSpot {
  name: string;
  tag: string;
  note: string;
}

export interface CityLogistics {
  parking: string;
  openingHours: string;
  ticket: string;
}

export interface SceneData {
  id: string;
  order: number;
  kicker: string;
  headline: string;
  narration: string;
  voiceover?: string;
  section?: string;
  onScreenText?: string;
  visualComponent?: TechVisualComponent | CyberVisualComponent | ScaleVisualComponent;
  visualDescription?: string;
  audioSrc: string;
  audioDurationSec: number;
  durationInFrames: number;
  media: MediaAsset | null;
  sfxCue?: 'whoosh' | 'tick' | 'chime' | null;
  // NatureStats fields
  gps?: GpsData;
  stats?: StatItem[];
  elevationProfile?: ElevationPoint[];
  mustTry?: MustTryInfo;
  checklist?: string[];
  // TravelTimeline fields
  timeOfDay?: 'Sáng' | 'Trưa' | 'Chiều' | 'Tối';
  timeLabel?: string;
  timelineSteps?: TimelineStep[];
  // CityUpdate fields
  routeConnection?: RouteConnection;
  scaleMetrics?: StatItem[];
  checkInSpots?: CheckInSpot[];
  logistics?: CityLogistics;
}

export interface EpisodeAudioConfig {
  bgmSrc: string;
  bgmVolumeDuringVo: number;
  bgmVolumeIdle: number;
  sfx: {
    whoosh: string;
    tick: string;
    chime: string;
  };
}

export interface EpisodeData {
  id: string;
  episodeNumber?: number;
  channel?: string;
  title: string;
  subtitle?: string;
  topic?: string;
  location?: string;
  aspectRatio?: '9:16' | '16:9';
  template: TemplateType;
  fps: number;
  transitionFrames: number;
  showSubtitles?: boolean;
  subtitlesSafeBottom?: number;
  cyberTheme?: boolean;
  voiceRate?: string;
  playbackSpeed?: number;
  accentColor: string;
  theme?: EpisodeTheme;
  brandLogo?: string | null;
  brandBanner?: string | null;
  selectedHook?: string;
  alternativeHooks?: string[];
  socialMetadata?: SocialMetadata;
  audio: EpisodeAudioConfig;
  scenes: SceneData[];
}

export interface SceneTiming {
  scene: SceneData;
  startFrame: number;
  endFrame: number;
}

/**
 * Computes exact scene start/end frames matching TransitionSeries overlap.
 */
export function getSceneTimings(episode: EpisodeData): SceneTiming[] {
  const overlap = episode.transitionFrames ?? 15;
  let cursor = 0;
  return episode.scenes.map((scene, index) => {
    const startFrame = index === 0 ? 0 : Math.max(0, cursor - overlap);
    const endFrame = startFrame + scene.durationInFrames;
    cursor = endFrame;
    return { scene, startFrame, endFrame };
  });
}

/**
 * Total duration in frames for the entire episode composition.
 */
export function getEpisodeDurationInFrames(episode: EpisodeData): number {
  const timings = getSceneTimings(episode);
  if (timings.length === 0) {
    return 30 * 5;
  }
  return timings[timings.length - 1].endFrame;
}
