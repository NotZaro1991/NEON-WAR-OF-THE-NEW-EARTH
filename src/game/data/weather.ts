import { BiomeId } from './biomes';

export enum WeatherType {
  Clear = 'clear',
  NeonAcidRain = 'neon_acid_rain',
  IonStorm = 'ion_storm',
  CrystalFog = 'crystal_fog',
  Blizzard = 'blizzard',
  Sandstorm = 'sandstorm',
  VolcanicAsh = 'volcanic_ash',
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
  /** Acid/thermal environmental damage per second applied to units in open battlefield (leaves >= 25% HP) */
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
  /** Wind force multiplier driving swaying foliage, smoke drift, and particles */
  windMultiplier: number;
  /** Target terrain surface wetness [0..1] forming reflective puddles & rain ripples */
  targetWetness: number;
  minDurationSec: number;
  maxDurationSec: number;
  modifiers: WeatherModifiers;
}

/**
 * Modular dynamic AAA weather registry extending the Day/Night cycle across all biomes:
 * Clear, Acid Rainstorm, Ion Thunderstorm, Crystal Fog, Arctic Blizzard, Desert Sandstorm, and Volcanic Ash.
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
    windMultiplier: 1.0,
    targetWetness: 0.0,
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
      'ฝนกรดเรืองแสงทำให้พื้นเปียกชุ่ม กัดกร่อนเกราะและลดความเร็วเคลื่อนที่ -15% โล่ฟื้นฟูช้าลง -35% แต่เร่งการขุดคริสตัล +20%',
    effectBadgeTh: 'ความเร็ว -15% · โล่ -35% · ขุดแร่ +20%',
    accentHex: '#39FF88',
    accentNum: 0x39ff88,
    fogTintHex: '#0a2618',
    fogDensityBoost: 0.0028,
    lightDimFactor: 0.78,
    windMultiplier: 1.55,
    targetWetness: 0.92,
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
      'พายุฝนฟ้าคะนองแม่เหล็กไฟฟ้าและฟ้าผ่าไอออน รบกวนโล่พลังงาน (-75%) เรดาร์ (-22%) และอากาศยาน (-22%) แต่เสริมพลังอาวุธเลเซอร์/ไอออน +15%',
    effectBadgeTh: 'โล่ -75% · เรดาร์ -22% · เลเซอร์/ไอออน +15%',
    accentHex: '#A855F7',
    accentNum: 0xa855f7,
    fogTintHex: '#1d0d36',
    fogDensityBoost: 0.0036,
    lightDimFactor: 0.66,
    windMultiplier: 2.35,
    targetWetness: 0.78,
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
    windMultiplier: 0.82,
    targetWetness: 0.28,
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
  [WeatherType.Blizzard]: {
    id: WeatherType.Blizzard,
    nameTh: 'พายุหิมะเยือกแข็ง',
    shortNameTh: 'พายุหิมะ',
    descriptionTh:
      'พายุหิมะลมกระโชกแรงบดบังทัศนวิสัย (-26%) และชะลอกำลังภาคพื้นดิน (-18%) แต่อุณหภูมิเยือกแข็งช่วยระบายความร้อนอาวุธพลังงาน +10%',
    effectBadgeTh: 'ทัศนวิสัย -26% · ภาคพื้น -18% · พลังงาน +10%',
    accentHex: '#BAE6FD',
    accentNum: 0xbae6fd,
    fogTintHex: '#334e68',
    fogDensityBoost: 0.0056,
    lightDimFactor: 0.76,
    windMultiplier: 2.45,
    targetWetness: 0.35,
    minDurationSec: 45,
    maxDurationSec: 80,
    modifiers: {
      groundSpeedMultiplier: 0.82,
      aircraftSpeedMultiplier: 0.84,
      shieldRechargeMultiplier: 1.05,
      visionMultiplier: 0.74,
      energyDamageMultiplier: 1.1,
      harvestMultiplier: 0.95,
      acidCorrosionPerSec: 0,
    },
  },
  [WeatherType.Sandstorm]: {
    id: WeatherType.Sandstorm,
    nameTh: 'พายุทรายทะเลทราย',
    shortNameTh: 'พายุทราย',
    descriptionTh:
      'กระแสลมพายุทรายหนาทึบบดบังเรดาร์ (-32%) และรบกวนอากาศยาน (-20%) พร้อมลดประสิทธิภาพอาวุธลำแสง -10%',
    effectBadgeTh: 'เรดาร์ -32% · อากาศยาน -20% · ลำแสง -10%',
    accentHex: '#F59E0B',
    accentNum: 0xf59e0b,
    fogTintHex: '#593d20',
    fogDensityBoost: 0.0062,
    lightDimFactor: 0.74,
    windMultiplier: 2.6,
    targetWetness: 0.0,
    minDurationSec: 40,
    maxDurationSec: 75,
    modifiers: {
      groundSpeedMultiplier: 0.88,
      aircraftSpeedMultiplier: 0.8,
      shieldRechargeMultiplier: 0.85,
      visionMultiplier: 0.68,
      energyDamageMultiplier: 0.9,
      harvestMultiplier: 1.0,
      acidCorrosionPerSec: 0,
    },
  },
  [WeatherType.VolcanicAsh]: {
    id: WeatherType.VolcanicAsh,
    nameTh: 'พายุเถ้าภูเขาไฟ',
    shortNameTh: 'เถ้าภูเขาไฟ',
    descriptionTh:
      'เถ้าถ่านและลูกไฟร้อนระอุโปรยปรายทั่วสมรภูมิ ลดระยะมองเห็น (-24%) และสร้างความร้อนสะสม แต่เพิ่มผลผลิตคริสตัลความร้อน +15%',
    effectBadgeTh: 'มองเห็น -24% · ควันเถ้า · แร่ +15%',
    accentHex: '#FB7185',
    accentNum: 0xfb7185,
    fogTintHex: '#2e1410',
    fogDensityBoost: 0.0048,
    lightDimFactor: 0.72,
    windMultiplier: 1.85,
    targetWetness: 0.0,
    minDurationSec: 42,
    maxDurationSec: 78,
    modifiers: {
      groundSpeedMultiplier: 0.92,
      aircraftSpeedMultiplier: 0.86,
      shieldRechargeMultiplier: 0.8,
      visionMultiplier: 0.76,
      energyDamageMultiplier: 1.08,
      harvestMultiplier: 1.15,
      acidCorrosionPerSec: 1.1,
    },
  },
};

export const WEATHER_CYCLE_ORDER: WeatherType[] = [
  WeatherType.Clear,
  WeatherType.NeonAcidRain,
  WeatherType.IonStorm,
  WeatherType.CrystalFog,
  WeatherType.Blizzard,
  WeatherType.Sandstorm,
  WeatherType.VolcanicAsh,
];

/**
 * Biome-weighted realistic storm picker (Frozen favors Blizzard, Desert favors Sandstorm,
 * Lunar/Cavern/Industrial favor Volcanic Ash, Toxic favors Acid Rain, Night boosts Ion Storms).
 */
export function pickNextStormWeather(biomeId: BiomeId, isDay: boolean, rngVal: number): WeatherType {
  const weights: Array<{ type: WeatherType; w: number }> = [
    { type: WeatherType.NeonAcidRain, w: 0.3 },
    { type: WeatherType.IonStorm, w: 0.34 },
    { type: WeatherType.CrystalFog, w: 0.18 },
    { type: WeatherType.Blizzard, w: 0.0 },
    { type: WeatherType.Sandstorm, w: 0.0 },
    { type: WeatherType.VolcanicAsh, w: 0.06 },
  ];

  const setW = (t: WeatherType, w: number) => {
    const entry = weights.find((x) => x.type === t);
    if (entry) entry.w = w;
  };

  switch (biomeId) {
    case BiomeId.ToxicZone:
      setW(WeatherType.NeonAcidRain, 0.54);
      setW(WeatherType.IonStorm, 0.2);
      setW(WeatherType.CrystalFog, 0.22);
      setW(WeatherType.VolcanicAsh, 0.04);
      break;
    case BiomeId.NeonCity:
      setW(WeatherType.NeonAcidRain, 0.42);
      setW(WeatherType.IonStorm, 0.44);
      setW(WeatherType.CrystalFog, 0.14);
      setW(WeatherType.VolcanicAsh, 0.0);
      break;
    case BiomeId.IndustrialZone:
      setW(WeatherType.NeonAcidRain, 0.38);
      setW(WeatherType.IonStorm, 0.26);
      setW(WeatherType.CrystalFog, 0.12);
      setW(WeatherType.VolcanicAsh, 0.24);
      break;
    case BiomeId.FrozenSector:
      setW(WeatherType.Blizzard, 0.56);
      setW(WeatherType.IonStorm, 0.24);
      setW(WeatherType.CrystalFog, 0.16);
      setW(WeatherType.NeonAcidRain, 0.04);
      setW(WeatherType.VolcanicAsh, 0.0);
      break;
    case BiomeId.DesertWasteland:
      setW(WeatherType.Sandstorm, 0.56);
      setW(WeatherType.IonStorm, 0.28);
      setW(WeatherType.CrystalFog, 0.1);
      setW(WeatherType.NeonAcidRain, 0.06);
      setW(WeatherType.VolcanicAsh, 0.0);
      break;
    case BiomeId.EarthBadlands:
      setW(WeatherType.NeonAcidRain, 0.36);
      setW(WeatherType.IonStorm, 0.32);
      setW(WeatherType.CrystalFog, 0.18);
      setW(WeatherType.Sandstorm, 0.14);
      setW(WeatherType.VolcanicAsh, 0.0);
      break;
    case BiomeId.UndergroundBase:
      setW(WeatherType.VolcanicAsh, 0.44);
      setW(WeatherType.CrystalFog, 0.32);
      setW(WeatherType.NeonAcidRain, 0.14);
      setW(WeatherType.IonStorm, 0.1);
      break;
    case BiomeId.LunarRegolith:
      setW(WeatherType.VolcanicAsh, 0.34);
      setW(WeatherType.IonStorm, 0.38);
      setW(WeatherType.CrystalFog, 0.2);
      setW(WeatherType.NeonAcidRain, 0.08);
      break;
  }

  // Night favors Ion Storms slightly more
  if (!isDay) {
    const ion = weights.find((x) => x.type === WeatherType.IonStorm);
    if (ion) ion.w += 0.12;
  }

  let total = 0;
  for (const item of weights) total += item.w;
  const clamped = Math.max(0, Math.min(0.999999, rngVal));
  let acc = 0;
  for (const item of weights) {
    acc += item.w / total;
    if (clamped < acc) return item.type;
  }
  return WeatherType.IonStorm;
}
