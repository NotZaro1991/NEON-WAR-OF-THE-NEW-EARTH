export type GraphicsQualityPreset = 'low' | 'medium' | 'high' | 'ultra' | 'cinematic';

export interface GameSettings {
  qualityPreset: GraphicsQualityPreset;
  postProcessBloom: boolean;
  bloomIntensity: number; // 0.0 .. 1.6
  exposure: number; // 0.85 .. 1.55
  mpcEnergyIntensity: number; // 0.5 .. 2.0
  /** Realistic Sci-Fi Military Lighting controls (default calibrated to 75-85% reduced emissive glare) */
  unitEmissiveScale: number; // 0.15 .. 1.8
  rimLightIntensity: number; // 0.0 .. 1.0
  vfxGlowScale: number; // 0.25 .. 1.25
  particleDensity: number; // 0.4 .. 1.6
  decalsEnabled: boolean;
  chaosPhysicsEnabled: boolean;
  niagaraFluidsEnabled: boolean;
  /** AAA World Environment & Large-Scale RTS Optimization settings */
  shadowsEnabled: boolean;
  shadowMapSize: 512 | 1024 | 2048 | 4096;
  wetSurfacesEnabled: boolean;
  windFoliageEnabled: boolean;
  vehicleTracksEnabled: boolean;
  volumetricAtmosphereEnabled: boolean;
  ambientAudioVolume: number; // 0.0 .. 1.0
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
  subtitleFontSize: 'sm' | 'md' | 'lg';
  subtitleLineSpacing: 'normal' | 'relaxed';
  subtitleBgOpacity: number; // 0.45 .. 0.95
  subtitleLanguage: 'th' | 'en';
  atmosphericFogDensity: number; // 0.4 .. 1.6
  muted: boolean;
  gameSpeed: number; // 0.5 | 1 | 1.5 | 2
}

export const DEFAULT_GAME_SETTINGS: GameSettings = {
  qualityPreset: 'high',
  postProcessBloom: true,
  bloomIntensity: 0.14,
  exposure: 1.02,
  mpcEnergyIntensity: 0.62,
  unitEmissiveScale: 0.85,
  rimLightIntensity: 0.48,
  vfxGlowScale: 0.65,
  particleDensity: 0.9,
  decalsEnabled: true,
  chaosPhysicsEnabled: true,
  niagaraFluidsEnabled: true,
  shadowsEnabled: true,
  shadowMapSize: 1024,
  wetSurfacesEnabled: true,
  windFoliageEnabled: true,
  vehicleTracksEnabled: true,
  volumetricAtmosphereEnabled: false,
  ambientAudioVolume: 0.65,
  cameraPanSpeed: 1.0,
  zoomSensitivity: 1.0,
  edgeScroll: true,
  alwaysShowHpBars: false,
  showUnitSelectionBar: true,
  masterVolume: 0.85,
  sfxVolume: 0.85,
  musicVolume: 0.72,
  voiceVolume: 0.92,
  voiceMuted: false,
  showSubtitles: false,
  subtitleFontSize: 'md',
  subtitleLineSpacing: 'normal',
  subtitleBgOpacity: 0.84,
  subtitleLanguage: 'th',
  atmosphericFogDensity: 1.0,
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
    bloomIntensity: 0.08,
    exposure: 0.98,
    particleDensity: 0.5,
    decalsEnabled: false,
    chaosPhysicsEnabled: false,
    niagaraFluidsEnabled: false,
    shadowsEnabled: false,
    shadowMapSize: 512,
    wetSurfacesEnabled: false,
    windFoliageEnabled: false,
    vehicleTracksEnabled: false,
    volumetricAtmosphereEnabled: false,
    mpcEnergyIntensity: 0.52,
    unitEmissiveScale: 0.75,
    rimLightIntensity: 0.36,
    vfxGlowScale: 0.55,
  },
  medium: {
    qualityPreset: 'medium',
    postProcessBloom: true,
    bloomIntensity: 0.12,
    exposure: 1.0,
    particleDensity: 0.75,
    decalsEnabled: true,
    chaosPhysicsEnabled: true,
    niagaraFluidsEnabled: false,
    shadowsEnabled: true,
    shadowMapSize: 1024,
    wetSurfacesEnabled: false,
    windFoliageEnabled: true,
    vehicleTracksEnabled: true,
    volumetricAtmosphereEnabled: false,
    mpcEnergyIntensity: 0.58,
    unitEmissiveScale: 0.82,
    rimLightIntensity: 0.44,
    vfxGlowScale: 0.62,
  },
  high: {
    qualityPreset: 'high',
    postProcessBloom: true,
    bloomIntensity: 0.14,
    exposure: 1.02,
    particleDensity: 1.0,
    decalsEnabled: true,
    chaosPhysicsEnabled: true,
    niagaraFluidsEnabled: true,
    shadowsEnabled: true,
    shadowMapSize: 2048,
    wetSurfacesEnabled: true,
    windFoliageEnabled: true,
    vehicleTracksEnabled: true,
    volumetricAtmosphereEnabled: true,
    mpcEnergyIntensity: 0.62,
    unitEmissiveScale: 0.85,
    rimLightIntensity: 0.48,
    vfxGlowScale: 0.65,
  },
  ultra: {
    qualityPreset: 'ultra',
    postProcessBloom: true,
    bloomIntensity: 0.16,
    exposure: 1.03,
    particleDensity: 1.25,
    decalsEnabled: true,
    chaosPhysicsEnabled: true,
    niagaraFluidsEnabled: true,
    shadowsEnabled: true,
    shadowMapSize: 2048,
    wetSurfacesEnabled: true,
    windFoliageEnabled: true,
    vehicleTracksEnabled: true,
    volumetricAtmosphereEnabled: true,
    mpcEnergyIntensity: 0.66,
    unitEmissiveScale: 0.9,
    rimLightIntensity: 0.52,
    vfxGlowScale: 0.72,
  },
  cinematic: {
    qualityPreset: 'cinematic',
    postProcessBloom: true,
    bloomIntensity: 0.18,
    exposure: 1.05,
    particleDensity: 1.45,
    decalsEnabled: true,
    chaosPhysicsEnabled: true,
    niagaraFluidsEnabled: true,
    shadowsEnabled: true,
    shadowMapSize: 4096,
    wetSurfacesEnabled: true,
    windFoliageEnabled: true,
    vehicleTracksEnabled: true,
    volumetricAtmosphereEnabled: true,
    mpcEnergyIntensity: 0.7,
    unitEmissiveScale: 0.95,
    rimLightIntensity: 0.56,
    vfxGlowScale: 0.78,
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
    if (!Number.isFinite(merged.ambientAudioVolume)) {
      merged.ambientAudioVolume = DEFAULT_GAME_SETTINGS.ambientAudioVolume;
    }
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
