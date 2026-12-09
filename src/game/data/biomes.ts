export enum BiomeId {
  LunarRegolith = 'lunar_regolith',
  NeonCity = 'neon_city',
  IndustrialZone = 'industrial_zone',
  DesertWasteland = 'desert_wasteland',
  FrozenSector = 'frozen_sector',
  EarthBadlands = 'earth_badlands',
  ToxicZone = 'toxic_zone',
  UndergroundBase = 'underground_base',
}

export type TerrainSurfaceType =
  | 'lunar'
  | 'urban'
  | 'industrial'
  | 'sand'
  | 'snow'
  | 'earth'
  | 'toxic'
  | 'cavern';

export interface BiomeConfig {
  id: BiomeId;
  nameTh: string;
  subtitleTh: string;
  descriptionTh: string;
  surfaceType: TerrainSurfaceType;
  /** True for natural organic terrains (snow/sand/earth/toxic) so metallic grid stays on base pads only */
  isOrganicTerrain: boolean;
  /** Terrain height relief amplitude (in world units) for gentle realistic hills/dunes/snowdrifts */
  reliefHeight: number;
  /** Hex palette for 3D terrain PBR & minimap rendering */
  groundHex: string;
  ashHex: string;
  roadHex: string;
  padHex: string;
  ridgeHex: string;
  chasmHex: string;
  crystalHex: string;
  /** Neon emissive circuit accents */
  neonPrimaryHex: string;
  neonSecondaryHex: string;
  /** Day / Night sky & fog colors */
  skyDayHex: string;
  skyNightHex: string;
  fogDayHex: string;
  fogNightHex: string;
  /** 3D scenic prop architecture style for ridges & perimeter */
  propStyle:
    | 'alien_monoliths'
    | 'skyscrapers'
    | 'refineries'
    | 'mesas'
    | 'glaciers'
    | 'earth_cliffs'
    | 'toxic_vents'
    | 'cavern_pillars';
}

/**
 * Modular biome registry. Supports Lunar/Alien Regolith, Snow, Sand, Earth/Soil, Urban, Industrial, Toxic, and Underground terrains.
 */
export const BIOMES: Record<BiomeId, BiomeConfig> = {
  [BiomeId.LunarRegolith]: {
    id: BiomeId.LunarRegolith,
    nameTh: 'ผิวดวงจันทร์และอารยธรรมต่างดาว',
    subtitleTh: 'ภูมิศาสตร์ดวงจันทร์ · ลาวา · โบราณสถาน',
    descriptionTh:
      'พื้นดินเรโกลิธหลุมอุกกาบาตสมจริงอ้างอิงผิวดวงจันทร์ แม่น้ำลาวาหลอมเหลว ลำน้ำต่างดาว ป่าต้นไม้เรืองแสง และซากวิหารอารยธรรมโบราณ',
    surfaceType: 'lunar',
    isOrganicTerrain: true,
    reliefHeight: 0.58,
    groundHex: '#73787d',
    ashHex: '#52575e',
    roadHex: '#3a3f46',
    padHex: '#2d333a',
    ridgeHex: '#5c6168',
    chasmHex: '#4f150a',
    crystalHex: '#34FF6E',
    neonPrimaryHex: '#38BDF8',
    neonSecondaryHex: '#F59E0B',
    skyDayHex: '#262f38',
    skyNightHex: '#070a10',
    fogDayHex: '#2d3640',
    fogNightHex: '#080c12',
    propStyle: 'alien_monoliths',
  },
  [BiomeId.FrozenSector]: {
    id: BiomeId.FrozenSector,
    nameTh: 'ทุ่งหิมะและธารน้ำแข็ง',
    subtitleTh: 'ภูมิประเทศหิมะสมจริง',
    descriptionTh: 'ผืนหิมะขาวละเอียด เนินหิมะสลับแนวสนเยือกแข็ง ธารน้ำแข็งใส และหุบเหวน้ำแข็งลึก',
    surfaceType: 'snow',
    isOrganicTerrain: true,
    reliefHeight: 0.44,
    groundHex: '#c2d3df',
    ashHex: '#9bb3c4',
    roadHex: '#4a5b6a',
    padHex: '#313f4d',
    ridgeHex: '#7ea4be',
    chasmHex: '#0e2538',
    crystalHex: '#34FF6E',
    neonPrimaryHex: '#38BDF8',
    neonSecondaryHex: '#F59E0B',
    skyDayHex: '#6c8499',
    skyNightHex: '#08131f',
    fogDayHex: '#7d95a8',
    fogNightHex: '#091522',
    propStyle: 'glaciers',
  },
  [BiomeId.EarthBadlands]: {
    id: BiomeId.EarthBadlands,
    nameTh: 'สมรภูมิพื้นดินและหุบเขา',
    subtitleTh: 'ภูมิประเทศดินโคลนสมจริง',
    descriptionTh: 'พื้นดินร่วนสลับดินโคลนแตกระแหง โขดหินธรรมชาติ พุ่มไม้แห้ง และถนนยุทธวิธีหุ้มเกราะ',
    surfaceType: 'earth',
    isOrganicTerrain: true,
    reliefHeight: 0.48,
    groundHex: '#5a4d3c',
    ashHex: '#42382b',
    roadHex: '#43413d',
    padHex: '#31363c',
    ridgeHex: '#504538',
    chasmHex: '#211a14',
    crystalHex: '#34FF6E',
    neonPrimaryHex: '#EAB308',
    neonSecondaryHex: '#34FF6E',
    skyDayHex: '#696c62',
    skyNightHex: '#0b0e12',
    fogDayHex: '#61665d',
    fogNightHex: '#090c10',
    propStyle: 'earth_cliffs',
  },
  [BiomeId.DesertWasteland]: {
    id: BiomeId.DesertWasteland,
    nameTh: 'ทะเลทรายและเนินทราย',
    subtitleTh: 'ภูมิประเทศทรายสมจริง',
    descriptionTh: 'ผืนทรายสีทองเป็นคลื่นลม โขดหินทรายซ้อนชั้น และซากเมืองหลังสงครามปี 2097',
    surfaceType: 'sand',
    isOrganicTerrain: true,
    reliefHeight: 0.5,
    groundHex: '#ab8658',
    ashHex: '#8a6840',
    roadHex: '#4e463e',
    padHex: '#3c3630',
    ridgeHex: '#855a37',
    chasmHex: '#3b1e10',
    crystalHex: '#34FF6E',
    neonPrimaryHex: '#F59E0B',
    neonSecondaryHex: '#38BDF8',
    skyDayHex: '#9e815d',
    skyNightHex: '#140f0a',
    fogDayHex: '#947858',
    fogNightHex: '#100c08',
    propStyle: 'mesas',
  },
  [BiomeId.NeonCity]: {
    id: BiomeId.NeonCity,
    nameTh: 'เมืองนีออน',
    subtitleTh: 'มหานครไซเบอร์พังก์',
    descriptionTh: 'มหานครไซเบอร์พังก์ ตึกสูงเรืองแสงสีฟ้า-ชมพู และลานเหล็กวงจรพลังงานนีออน',
    surfaceType: 'urban',
    isOrganicTerrain: false,
    reliefHeight: 0.0,
    groundHex: '#1d242e',
    ashHex: '#151b24',
    roadHex: '#2a3442',
    padHex: '#232c38',
    ridgeHex: '#222b36',
    chasmHex: '#24122b',
    crystalHex: '#34FF6E',
    neonPrimaryHex: '#38BDF8',
    neonSecondaryHex: '#F59E0B',
    skyDayHex: '#263442',
    skyNightHex: '#060a12',
    fogDayHex: '#24313f',
    fogNightHex: '#070b13',
    propStyle: 'skyscrapers',
  },
  [BiomeId.IndustrialZone]: {
    id: BiomeId.IndustrialZone,
    nameTh: 'เขตอุตสาหกรรม',
    subtitleTh: 'โรงงานหลอมโลหะ',
    descriptionTh: 'พื้นที่โรงงานหลอมโลหะ ท่อพลังงานแรงดันสูง และถนนขนส่งหุ้มเกราะ',
    surfaceType: 'industrial',
    isOrganicTerrain: false,
    reliefHeight: 0.16,
    groundHex: '#2b2d30',
    ashHex: '#332d29',
    roadHex: '#373d45',
    padHex: '#2d3238',
    ridgeHex: '#393c42',
    chasmHex: '#431407',
    crystalHex: '#34FF6E',
    neonPrimaryHex: '#F59E0B',
    neonSecondaryHex: '#38BDF8',
    skyDayHex: '#484b4d',
    skyNightHex: '#090b0f',
    fogDayHex: '#404447',
    fogNightHex: '#080a0e',
    propStyle: 'refineries',
  },
  [BiomeId.ToxicZone]: {
    id: BiomeId.ToxicZone,
    nameTh: 'เขตสารพิษ',
    subtitleTh: 'ดินปนเปื้อนไทบีเรียน',
    descriptionTh: 'พื้นดินปนเปื้อนผลึกไทบีเรียนเข้มข้น บ่อสารพิษเรืองแสง และไอพิษสีเขียวนีออน',
    surfaceType: 'toxic',
    isOrganicTerrain: true,
    reliefHeight: 0.34,
    groundHex: '#28362a',
    ashHex: '#1d2920',
    roadHex: '#28332e',
    padHex: '#232e29',
    ridgeHex: '#2e3f32',
    chasmHex: '#0b4a22',
    crystalHex: '#39FF6A',
    neonPrimaryHex: '#39FF6A',
    neonSecondaryHex: '#EAB308',
    skyDayHex: '#2b4032',
    skyNightHex: '#050c08',
    fogDayHex: '#263a2d',
    fogNightHex: '#050b08',
    propStyle: 'toxic_vents',
  },
  [BiomeId.UndergroundBase]: {
    id: BiomeId.UndergroundBase,
    nameTh: 'ฐานทัพใต้ดิน',
    subtitleTh: 'หลุมหลบภัยใต้พิภพ',
    descriptionTh: 'โครงสร้างหลุมหลบภัยใต้พิภพ เสาหินบะซอลต์ยักษ์ และร่องพลังงานความร้อนแดงฉาน',
    surfaceType: 'cavern',
    isOrganicTerrain: false,
    reliefHeight: 0.2,
    groundHex: '#1e1d24',
    ashHex: '#251e26',
    roadHex: '#2d2b35',
    padHex: '#26242f',
    ridgeHex: '#312b38',
    chasmHex: '#590c16',
    crystalHex: '#34FF6E',
    neonPrimaryHex: '#F43F5E',
    neonSecondaryHex: '#F59E0B',
    skyDayHex: '#29222e',
    skyNightHex: '#07060a',
    fogDayHex: '#241e29',
    fogNightHex: '#060508',
    propStyle: 'cavern_pillars',
  },
};

export const BIOME_LIST: BiomeConfig[] = Object.values(BIOMES);
