import { BiomeId } from '../data/biomes';
import { FactionId } from '../data/factions';
import { MapSizeId } from '../data/mapPresets';
import { AiDifficulty, CoverLevel, FormationType, GameModeId, MatchConfig } from '../simulation/types';

export interface FormationSpec {
  id: FormationType;
  labelTh: string;
  shortLabelTh: string;
  code: string;
  bonusTh: string;
  speedMult: number;
  damageMult: number;
  splashDefenseMult: number;
}

export const FORMATION_SPECS: Record<FormationType, FormationSpec> = {
  [FormationType.Line]: {
    id: FormationType.Line,
    labelTh: 'แนวหน้ากระดาน',
    shortLabelTh: 'แนวหน้า',
    code: 'LINE',
    bonusTh: 'กระจายอำนาจการยิงด้านหน้าเต็มแนว · ยิงพร้อมกันทุกหน่วย',
    speedMult: 1.0,
    damageMult: 1.06,
    splashDefenseMult: 0.95,
  },
  [FormationType.Wedge]: {
    id: FormationType.Wedge,
    labelTh: 'หัวหอกบุกทะลวง',
    shortLabelTh: 'หัวหอก',
    code: 'WEDGE',
    bonusTh: 'ความเร็ว +8% · เจาะแนวป้องกันศัตรู (+6% ดาเมจ)',
    speedMult: 1.08,
    damageMult: 1.06,
    splashDefenseMult: 1.0,
  },
  [FormationType.Box]: {
    id: FormationType.Box,
    labelTh: 'สี่เหลี่ยมป้องกัน',
    shortLabelTh: 'ป้องกัน',
    code: 'BOX',
    bonusTh: 'รับการโจมตีรอบทิศทาง · ลดความเสียหาย 10%',
    speedMult: 0.96,
    damageMult: 1.0,
    splashDefenseMult: 0.9,
  },
  [FormationType.Spread]: {
    id: FormationType.Spread,
    labelTh: 'กระจายแนวหลบปืนใหญ่',
    shortLabelTh: 'กระจาย',
    code: 'SPREAD',
    bonusTh: 'ลดความเสียหายจากระเบิด/ปืนใหญ่ -32%',
    speedMult: 1.02,
    damageMult: 0.98,
    splashDefenseMult: 0.68,
  },
};

export const FORMATION_LIST: FormationSpec[] = [
  FORMATION_SPECS[FormationType.Line],
  FORMATION_SPECS[FormationType.Wedge],
  FORMATION_SPECS[FormationType.Box],
  FORMATION_SPECS[FormationType.Spread],
];

export interface CoverSpec {
  level: CoverLevel;
  labelTh: string;
  shortLabelTh: string;
  badgeColor: string;
  incomingDamageMult: number;
  rangeBonusMult: number;
  damageBonusMult: number;
}

export const COVER_SPECS: Record<CoverLevel, CoverSpec> = {
  [CoverLevel.None]: {
    level: CoverLevel.None,
    labelTh: 'พื้นที่เปิดโล่ง',
    shortLabelTh: 'เปิดโล่ง',
    badgeColor: '#94A3B8',
    incomingDamageMult: 1.0,
    rangeBonusMult: 1.0,
    damageBonusMult: 1.0,
  },
  [CoverLevel.Light]: {
    level: CoverLevel.Light,
    labelTh: 'กำบังเบา (-20% ดาเมจ)',
    shortLabelTh: 'กำบังเบา',
    badgeColor: '#35BFFF',
    incomingDamageMult: 0.8,
    rangeBonusMult: 1.0,
    damageBonusMult: 1.0,
  },
  [CoverLevel.Heavy]: {
    level: CoverLevel.Heavy,
    labelTh: 'กำบังหนัก (-40% ดาเมจ)',
    shortLabelTh: 'กำบังหนัก',
    badgeColor: '#43E68B',
    incomingDamageMult: 0.6,
    rangeBonusMult: 1.0,
    damageBonusMult: 1.0,
  },
  [CoverLevel.HighGround]: {
    level: CoverLevel.HighGround,
    labelTh: 'ที่สูงได้เปรียบ (+15% ระยะ · +12% โจมตี)',
    shortLabelTh: 'ที่สูง',
    badgeColor: '#FFC247',
    incomingDamageMult: 0.88,
    rangeBonusMult: 1.15,
    damageBonusMult: 1.12,
  },
};

export interface CampaignMission {
  id: string;
  code: string;
  titleTh: string;
  factionRoleLabel: string;
  briefingTh: string;
  objectivesTh: string[];
  config: MatchConfig;
}

export const CAMPAIGN_MISSIONS: CampaignMission[] = [
  {
    id: 'op_01_alliance_front',
    code: 'OP-01 · ALLIANCE',
    titleTh: 'ปฏิบัติการแนวป้องกันยุทธศาสตร์',
    factionRoleLabel: '01 — ALLIANCE (Balanced)',
    briefingTh:
      'ยึดครองพื้นที่ยุทธศาสตร์หุบเขาและสร้างแนวป้องกันแบบผสมผสานด้วยทหารราบ รถถังอเนกประสงค์ และปืนใหญ่สนับสนุน เพื่อหยุดยั้งการรุกคืบของกองทัพฝ่ายตรงข้าม',
    objectivesTh: [
      'สร้างโรงไฟฟ้าและศูนย์บัญชาการส่วนหน้าให้มั่นคง',
      'จัดรูปขบวนแนวหน้ากระดานและใช้ภูมิประเทศกำบังต้านทานข้าศึก',
      'ทำลายศูนย์บัญชาการหลักของกองกำลังข้าศึกทั้งหมด',
    ],
    config: {
      mapSizeId: MapSizeId.Small,
      biomeId: BiomeId.NeonCity,
      seed: 10142,
      teamCount: 2,
      playerFactionId: FactionId.NovaAlliance,
      aiFactionMode: FactionId.IronLegion,
      difficulty: AiDifficulty.Standard,
      gameMode: GameModeId.Campaign,
      campaignMissionId: 'op_01_alliance_front',
    },
  },
  {
    id: 'op_02_iron_breakthrough',
    code: 'OP-02 · IRON',
    titleTh: 'ปฏิบัติการทะลวงแนวเกราะเหล็ก',
    factionRoleLabel: '02 — IRON (Heavy Armor)',
    briefingTh:
      'นำกองพันรถถังหนัก ยานเกราะหนัก และปืนใหญ่เคลื่อนที่ บุกทะลวงฐานที่มั่นกลางทะเลทรายโดยจัดรูปขบวนหัวหอกและบริหารสายส่งกำลังบำรุงกระสุนและเชื้อเพลิง',
    objectivesTh: [
      'ผลิตกองพันยานเกราะหนักและปืนใหญ่สนับสนุน',
      'ตั้งจุดส่งเสบียงและรักษาสายส่งกำลังบำรุงระหว่างบุก',
      'บดขยี้ฐานทัพศัตรูทั้ง 2 ฝ่ายในสมรภูมิทะเลทราย',
    ],
    config: {
      mapSizeId: MapSizeId.Medium,
      biomeId: BiomeId.DesertWasteland,
      seed: 20488,
      teamCount: 3,
      playerFactionId: FactionId.IronLegion,
      aiFactionMode: 'random',
      difficulty: AiDifficulty.Hard,
      gameMode: GameModeId.Campaign,
      campaignMissionId: 'op_02_iron_breakthrough',
    },
  },
  {
    id: 'op_03_neon_ew',
    code: 'OP-03 · NEON',
    titleTh: 'ปฏิบัติการสงครามอิเล็กทรอนิกส์',
    factionRoleLabel: '03 — NEON (Technology)',
    briefingTh:
      'ใช้โดรนอัตโนมัติ ระบบตรวจจับ ยานรบอัจฉริยะ และอาวุธพลังงานขั้นสูง ควบคุมสนามรบหุบเขาน้ำแข็งขนาดใหญ่พร้อมตัดกำลังโครงข่ายพลังงานของฝ่ายตรงข้าม',
    objectivesTh: [
      'วิจัยเทคโนโลยีขั้นสูงและขยายโรงไฟฟ้าควอนตัม',
      'ใช้หน่วยโดรนและยานรบอัจฉริยะควบคุมที่สูงและจุดยุทธศาสตร์',
      'ยึดครองสมรภูมิและกำจัดศูนย์บัญชาการศัตรูทั้งหมด',
    ],
    config: {
      mapSizeId: MapSizeId.Medium,
      biomeId: BiomeId.FrozenSector,
      seed: 30917,
      teamCount: 4,
      playerFactionId: FactionId.CrystalSyndicate,
      aiFactionMode: 'random',
      difficulty: AiDifficulty.Hard,
      gameMode: GameModeId.Campaign,
      campaignMissionId: 'op_03_neon_ew',
    },
  },
  {
    id: 'op_04_shadow_strike',
    code: 'OP-04 · SHADOW',
    titleTh: 'ปฏิบัติการตีโอบเงามืด',
    factionRoleLabel: '04 — SHADOW (Mobility)',
    briefingTh:
      'สั่งการหน่วยเคลื่อนที่เร็ว หน่วยลาดตระเวน และหน่วยพรางตัว โจมตีแบบสายฟ้าแลบในสมรภูมิขนาดมหึมา ตัดสายส่งกำลังบำรุงและปิดฉากสงครามด้วยอาวุธวงโคจร',
    objectivesTh: [
      'ใช้หน่วยลาดตระเวนและ Tactical Zoom ตรวจหาจุดอ่อนฐานศัตรู',
      'ตีโอบด้วยรูปขบวนกระจายและหน่วยพรางตัว EMP',
      'ทำลายกองบัญชาการฝ่ายตรงข้ามทั้งหมดในสมรภูมิใหญ่',
    ],
    config: {
      mapSizeId: MapSizeId.Large,
      biomeId: BiomeId.IndustrialZone,
      seed: 40777,
      teamCount: 4,
      playerFactionId: FactionId.PhantomOrder,
      aiFactionMode: 'random',
      difficulty: AiDifficulty.Brutal,
      gameMode: GameModeId.Campaign,
      campaignMissionId: 'op_04_shadow_strike',
    },
  },
];

export function getCampaignMission(id?: string): CampaignMission | null {
  if (!id) return null;
  return CAMPAIGN_MISSIONS.find((m) => m.id === id) ?? null;
}
