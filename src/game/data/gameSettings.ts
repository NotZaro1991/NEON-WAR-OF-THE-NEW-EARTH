export type GraphicsQualityPreset = 'low' | 'medium' | 'high' | 'cinematic';

export interface GameSettings {
  qualityPreset: GraphicsQualityPreset;
  postProcessBloom: boolean;
  bloomIntensity: number; // 0.0 .. 1.6
  exposure: number; // 0.85 .. 1.55
  mpcEnergyIntensity: number; // 0.5 .. 2.0
  particleDensity: number; // 0.4 .. 1.5
  decalsEnabled: boolean;
  chaosPhysicsEnabled: boolean;
  niagaraFluidsEnabled: boolean;
  cameraPanSpeed: number; // 0.5 .. 2.0
  zoomSensitivity: number; // 0.5 .. 2.0
  edgeScroll: boolean;
  alwaysShowHpBars: boolean;
  showUnitSelectionBar: boolean;
  masterVolume: number; // 0.0 .. 1.0
  sfxVolume: number; // 0.0 .. 1.0
  musicVolume: number; // 0.0 .. 1.0
  voiceVolume: number; // 0.0 .. 1.0
  voiceMuted: boolean;
  showSubtitles: boolean;
  muted: boolean;
  gameSpeed: number; // 0.5 | 1 | 1.5 | 2
}

export const DEFAULT_GAME_SETTINGS: GameSettings = {
  qualityPreset: 'cinematic',
  postProcessBloom: true,
  bloomIntensity: 0.24,
  exposure: 1.02,
  mpcEnergyIntensity: 0.72,
  particleDensity: 1.0,
  decalsEnabled: true,
  chaosPhysicsEnabled: true,
  niagaraFluidsEnabled: true,
  cameraPanSpeed: 1.0,
  zoomSensitivity: 1.0,
  edgeScroll: true,
  alwaysShowHpBars: true,
  showUnitSelectionBar: true,
  masterVolume: 0.85,
  sfxVolume: 0.85,
  musicVolume: 0.72,
  voiceVolume: 0.92,
  voiceMuted: false,
  showSubtitles: true,
  muted: false,
  gameSpeed: 1,
};

export const QUALITY_PRESET_PATCHES: Record<
  GraphicsQualityPreset,
  Partial<GameSettings>
> = {
  low: {
    qualityPreset: 'low',
    postProcessBloom: false,
    bloomIntensity: 0.1,
    exposure: 0.98,
    particleDensity: 0.5,
    decalsEnabled: false,
    chaosPhysicsEnabled: false,
    niagaraFluidsEnabled: false,
    mpcEnergyIntensity: 0.55,
  },
  medium: {
    qualityPreset: 'medium',
    postProcessBloom: true,
    bloomIntensity: 0.16,
    exposure: 1.0,
    particleDensity: 0.75,
    decalsEnabled: true,
    chaosPhysicsEnabled: true,
    niagaraFluidsEnabled: false,
    mpcEnergyIntensity: 0.64,
  },
  high: {
    qualityPreset: 'high',
    postProcessBloom: true,
    bloomIntensity: 0.2,
    exposure: 1.01,
    particleDensity: 1.0,
    decalsEnabled: true,
    chaosPhysicsEnabled: true,
    niagaraFluidsEnabled: true,
    mpcEnergyIntensity: 0.68,
  },
  cinematic: {
    qualityPreset: 'cinematic',
    postProcessBloom: true,
    bloomIntensity: 0.24,
    exposure: 1.02,
    particleDensity: 1.35,
    decalsEnabled: true,
    chaosPhysicsEnabled: true,
    niagaraFluidsEnabled: true,
    mpcEnergyIntensity: 0.72,
  },
};

const STORAGE_KEY = 'neon_tiberian_game_settings_v3';

export function loadGameSettings(): GameSettings {
  if (typeof window === 'undefined') return { ...DEFAULT_GAME_SETTINGS };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_GAME_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<GameSettings>;
    const merged: GameSettings = {
      ...DEFAULT_GAME_SETTINGS,
      ...parsed,
    };
    if (!Number.isFinite(merged.masterVolume)) merged.masterVolume = DEFAULT_GAME_SETTINGS.masterVolume;
    if (!Number.isFinite(merged.sfxVolume)) merged.sfxVolume = DEFAULT_GAME_SETTINGS.sfxVolume;
    if (!Number.isFinite(merged.musicVolume)) merged.musicVolume = DEFAULT_GAME_SETTINGS.musicVolume;
    if (!Number.isFinite(merged.voiceVolume)) merged.voiceVolume = DEFAULT_GAME_SETTINGS.voiceVolume;
    if (typeof merged.voiceMuted !== 'boolean') merged.voiceMuted = false;
    if (typeof merged.showSubtitles !== 'boolean') merged.showSubtitles = true;
    return merged;
  } catch {
    return { ...DEFAULT_GAME_SETTINGS };
  }
}

export function saveGameSettings(settings: GameSettings): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota / sandbox restrictions
  }
}
