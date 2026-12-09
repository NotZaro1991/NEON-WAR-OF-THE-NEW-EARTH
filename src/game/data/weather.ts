import { BiomeId } from './biomes';

export enum WeatherType {
  Clear = 'clear',
  NeonAcidRain = 'neon_acid_rain',
  IonStorm = 'ion_storm',
  CrystalFog = 'crystal_fog',
}

export interface WeatherModifiers {
  /** Multiplier applied to ground unit movement speed */
  groundSpeedMultiplier: number;
  /** Multiplier applied to aircraft movement speed */
  aircraftSpeedMultiplier: number;
  /** Multiplier applied to unit energy shield recharge rate */
  shieldRechargeMultiplier: number;
  /** Multiplier applied to unit & building vision radius */
  visionMultiplier: number;
  /** Multiplier applied to Laser & Ion weapon damage */
  energyDamageMultiplier: number;
  /** Multiplier applied to Crystal Harvester yield & extraction speed */
  harvestMultiplier: number;
  /** Acid corrosion damage per second applied to units in open battlefield (leaves >= 25% HP) */
  acidCorrosionPerSec: number;
}

export interface WeatherConfig {
  id: WeatherType;
  nameTh: string;
  shortNameTh: string;
  descriptionTh: string;
  effectBadgeTh: string;
  accentHex: string;
  accentNum: number;
  fogTintHex: string;
  fogDensityBoost: number;
  lightDimFactor: number;
  minDurationSec: number;
  maxDurationSec: number;
  modifiers: WeatherModifiers;
}

/**
 * Modular dynamic weather registry extending the Day/Night cycle.
 */
export const WEATHER_CONFIGS: Record<WeatherType, WeatherConfig> = {
  [WeatherType.Clear]: {
    id: WeatherType.Clear,
    nameTh: 'ท้องฟ้าแจ่มใส',
    shortNameTh: 'แจ่มใส',
    descriptionTh: 'สภาพอากาศปกติ ระบบอาวุธ เรดาร์ และโล่พลังงานทำงานเต็มประสิทธิภาพ',
    effectBadgeTh: 'สมรรถนะปกติ 100%',
    accentHex: '#38BDF8',
    accentNum: 0x38bdf8,
    fogTintHex: '#0b1628',
    fogDensityBoost: 0,
    lightDimFactor: 1.0,
    minDurationSec: 55,
    maxDurationSec: 110,
    modifiers: {
      groundSpeedMultiplier: 1.0,
      aircraftSpeedMultiplier: 1.0,
      shieldRechargeMultiplier: 1.0,
      visionMultiplier: 1.0,
      energyDamageMultiplier: 1.0,
      harvestMultiplier: 1.0,
      acidCorrosionPerSec: 0,
    },
  },
  [WeatherType.NeonAcidRain]: {
    id: WeatherType.NeonAcidRain,
    nameTh: 'ฝนกรดนีออน',
    shortNameTh: 'ฝนกรดนีออน',
    descriptionTh:
      'ฝนกรดเรืองแสงกัดกร่อนเกราะและลดความเร็วเคลื่อนที่ -15% โล่ฟื้นฟูช้าลง -35% แต่เร่งการขุดคริสตัล +20%',
    effectBadgeTh: 'ความเร็ว -15% · โล่ -35% · ขุดแร่ +20%',
    accentHex: '#39FF88',
    accentNum: 0x39ff88,
    fogTintHex: '#0a2618',
    fogDensityBoost: 0.0028,
    lightDimFactor: 0.78,
    minDurationSec: 45,
    maxDurationSec: 85,
    modifiers: {
      groundSpeedMultiplier: 0.85,
      aircraftSpeedMultiplier: 0.9,
      shieldRechargeMultiplier: 0.65,
      visionMultiplier: 0.9,
      energyDamageMultiplier: 1.0,
      harvestMultiplier: 1.2,
      acidCorrosionPerSec: 2.4,
    },
  },
  [WeatherType.IonStorm]: {
    id: WeatherType.IonStorm,
    nameTh: 'พายุไอออน',
    shortNameTh: 'พายุไอออน',
    descriptionTh:
      'พายุแม่เหล็กไฟฟ้าและฟ้าผ่าไอออน รบกวนโล่พลังงาน (-75%) เรดาร์ (-22%) และอากาศยาน (-22%) แต่เสริมพลังอาวุธเลเซอร์/ไอออน +15%',
    effectBadgeTh: 'โล่ -75% · เรดาร์ -22% · เลเซอร์/ไอออน +15%',
    accentHex: '#A855F7',
    accentNum: 0xa855f7,
    fogTintHex: '#1d0d36',
    fogDensityBoost: 0.0036,
    lightDimFactor: 0.66,
    minDurationSec: 40,
    maxDurationSec: 75,
    modifiers: {
      groundSpeedMultiplier: 0.92,
      aircraftSpeedMultiplier: 0.78,
      shieldRechargeMultiplier: 0.25,
      visionMultiplier: 0.78,
      energyDamageMultiplier: 1.15,
      harvestMultiplier: 0.95,
      acidCorrosionPerSec: 0,
    },
  },
  [WeatherType.CrystalFog]: {
    id: WeatherType.CrystalFog,
    nameTh: 'หมอกผลึกไทบีเรียน',
    shortNameTh: 'หมอกผลึก',
    descriptionTh:
      'หมอกอนุภาคคริสตัลหนาทึบลดระยะมองเห็น -28% แต่ประจุพลังงานในอากาศช่วยเร่งการฟื้นฟูโล่พลังงาน +25%',
    effectBadgeTh: 'ระยะมองเห็น -28% · ฟื้นฟูโล่ +25%',
    accentHex: '#2DD4BF',
    accentNum: 0x2dd4bf,
    fogTintHex: '#0b2926',
    fogDensityBoost: 0.0052,
    lightDimFactor: 0.84,
    minDurationSec: 40,
    maxDurationSec: 70,
    modifiers: {
      groundSpeedMultiplier: 0.95,
      aircraftSpeedMultiplier: 0.92,
      shieldRechargeMultiplier: 1.25,
      visionMultiplier: 0.72,
      energyDamageMultiplier: 1.0,
      harvestMultiplier: 1.1,
      acidCorrosionPerSec: 0,
    },
  },
};

export const WEATHER_CYCLE_ORDER: WeatherType[] = [
  WeatherType.Clear,
  WeatherType.NeonAcidRain,
  WeatherType.IonStorm,
  WeatherType.CrystalFog,
];

/**
 * Biome-weighted random storm picker (storms are more probable at Night).
 */
export function pickNextStormWeather(biomeId: BiomeId, isDay: boolean, rngVal: number): WeatherType {
  // Weights for [NeonAcidRain, IonStorm, CrystalFog]
  let wAcid = 0.36;
  let wIon = 0.42;
  let wFog = 0.22;

  switch (biomeId) {
    case BiomeId.ToxicZone:
      wAcid = 0.58;
      wIon = 0.22;
      wFog = 0.2;
      break;
    case BiomeId.NeonCity:
      wAcid = 0.38;
      wIon = 0.48;
      wFog = 0.14;
      break;
    case BiomeId.IndustrialZone:
      wAcid = 0.5;
      wIon = 0.35;
      wFog = 0.15;
      break;
    case BiomeId.FrozenSector:
      wAcid = 0.15;
      wIon = 0.52;
      wFog = 0.33;
      break;
    case BiomeId.DesertWasteland:
      wAcid = 0.22;
      wIon = 0.58;
      wFog = 0.2;
      break;
    case BiomeId.UndergroundBase:
      wAcid = 0.34;
      wIon = 0.26;
      wFog = 0.4;
      break;
    case BiomeId.LunarRegolith:
      wAcid = 0.14;
      wIon = 0.56;
      wFog = 0.3;
      break;
  }

  // Night favors Ion Storms slightly more
  if (!isDay) {
    wIon += 0.12;
  }

  const total = wAcid + wIon + wFog;
  const r = rngVal * total;
  if (r < wAcid) return WeatherType.NeonAcidRain;
  if (r < wAcid + wIon) return WeatherType.IonStorm;
  return WeatherType.CrystalFog;
}
