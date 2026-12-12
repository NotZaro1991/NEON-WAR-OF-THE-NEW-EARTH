import { FactionId } from './factions';
import { UNIT_TEMPLATES, UnitClassId } from './unitTemplates';

export type MedalRarity = 'bronze' | 'silver' | 'gold' | 'platinum';

export type MedalBonusAttribute =
  | 'damage'
  | 'armor'
  | 'speed'
  | 'accuracy'
  | 'vision'
  | 'shield'
  | 'hpRegen'
  | 'allAround';

export type MedalUnlockMetric =
  | 'kills'
  | 'survival_sec'
  | 'structures_destroyed'
  | 'defensive_kills'
  | 'assists'
  | 'victories'
  | 'abilities_used'
  | 'veterancy_rank';

export type MedalShape3D =
  | 'star_8'
  | 'shield_crest'
  | 'octagon_plate'
  | 'diamond_prism'
  | 'cross_iron'
  | 'hex_wing'
  | 'laurel_disc'
  | 'spear_crest';

export interface MedalDesignSpec {
  shape: MedalShape3D;
  insignia: string;
  primaryMetalHex: string;
  secondaryMetalHex: string;
  ribbonPrimaryHex: string;
  ribbonStripeHex: string;
  emissiveHex: string;
  roughness: number;
  metalness: number;
}

export interface MilitaryMedalDefinition {
  id: string;
  code: string;
  factionId: FactionId;
  nameTh: string;
  nameEn: string;
  descriptionTh: string;
  descriptionEn: string;
  rarity: MedalRarity;
  bonusPct: number;
  attribute: MedalBonusAttribute;
  specialAbilityTh: string;
  unlockCondition: {
    metric: MedalUnlockMetric;
    threshold: number;
    labelTh: string;
    labelEn: string;
  };
  design: MedalDesignSpec;
}

export type UnitHonorStatusId =
  | 'veteran'
  | 'elite'
  | 'guardian'
  | 'survivor'
  | 'commander'
  | 'legendary';

export interface UnitHonorStatusDefinition {
  id: UnitHonorStatusId;
  nameTh: string;
  nameEn: string;
  bonusLabelTh: string;
  badgeHex: string;
  unlockRuleTh: string;
}

export interface FactionHonorSpecialization {
  factionId: FactionId;
  factionNameEn: string;
  factionNameTh: string;
  commanderTh: string;
  commanderEn: string;
  specialtyTitleTh: string;
  specialtyEffectTh: string;
  medalCount: number;
  accentHex: string;
}

export interface EarnedMedalEntry {
  medalId: string;
  awardedAt: string;
  achievementSummaryTh: string;
}

export interface UnitHonorComputedBonuses {
  damageBonusPct: number;
  armorBonusPct: number;
  speedBonusPct: number;
  accuracyBonusPct: number;
  visionBonusPct: number;
  shieldBonusPct: number;
  outOfCombatRegenPerSec: number;
  stealthDetectionReducePct: number;
  totalEffectiveBonusPct: number;
  cappedAtMax: boolean;
}

export interface UnitCombatRecord {
  unitKey: string;
  unitClassId: UnitClassId;
  unitNameTh: string;
  factionId: FactionId;
  kills: number;
  assists: number;
  survivalTimeSec: number;
  structuresDestroyed: number;
  defensiveKills: number;
  abilitiesUsed: number;
  victories: number;
  veterancyRank: number;
  earnedMedals: EarnedMedalEntry[];
  honorStatuses: UnitHonorStatusId[];
  processedEventIds: string[];
  lastUpdatedAt: string;
}

export interface MedalAwardNotification {
  notificationId: string;
  medal: MilitaryMedalDefinition;
  unitKey: string;
  unitClassId: UnitClassId;
  unitNameTh: string;
  factionId: FactionId;
  awardedAt: string;
  summaryTh: string;
}

export interface MilitaryHonorsSnapshot {
  unlockedGlobalMedalIds: string[];
  totalMedals: number;
  unlockedCount: number;
  unitRecords: UnitCombatRecord[];
  warHeroes: UnitCombatRecord[];
  legendaryUnits: UnitCombatRecord[];
  factionUnlockCounts: Record<FactionId, { unlocked: number; total: number }>;
  totalHonorsAwarded: number;
}

export const MAX_UNIT_HONOR_BONUS = 0.1;

export const MEDAL_RARITY_META: Record<
  MedalRarity,
  { labelTh: string; labelEn: string; bonusPct: number; metalHex: string; borderHex: string }
> = {
  bronze: {
    labelTh: 'เหรียญทองแดง',
    labelEn: 'Bronze',
    bonusPct: 0.02,
    metalHex: '#B87333',
    borderHex: '#CD853F',
  },
  silver: {
    labelTh: 'เหรียญเงิน',
    labelEn: 'Silver',
    bonusPct: 0.03,
    metalHex: '#C0C8D4',
    borderHex: '#E2E8F0',
  },
  gold: {
    labelTh: 'เหรียญทอง',
    labelEn: 'Gold',
    bonusPct: 0.05,
    metalHex: '#D4AF37',
    borderHex: '#F59E0B',
  },
  platinum: {
    labelTh: 'เหรียญแพลทินัม',
    labelEn: 'Platinum',
    bonusPct: 0.07,
    metalHex: '#DDE8F3',
    borderHex: '#38BDF8',
  },
};

export const UNIT_HONOR_STATUSES: Record<UnitHonorStatusId, UnitHonorStatusDefinition> = {
  veteran: {
    id: 'veteran',
    nameTh: 'ทหารผ่านศึก',
    nameEn: 'Veteran',
    bonusLabelTh: 'พลังโจมตี +2%',
    badgeHex: '#D97706',
    unlockRuleTh: 'สังหารศัตรูครบ 3 เป้าหมาย',
  },
  elite: {
    id: 'elite',
    nameTh: 'หน่วยรบชั้นยอด',
    nameEn: 'Elite',
    bonusLabelTh: 'ความแม่นยำ +3%',
    badgeHex: '#38BDF8',
    unlockRuleTh: 'สังหารศัตรูครบ 6 เป้าหมาย หรือช่วยโจมตีครบ 4 ครั้ง',
  },
  guardian: {
    id: 'guardian',
    nameTh: 'ผู้พิทักษ์แนวหน้า',
    nameEn: 'Guardian',
    bonusLabelTh: 'เกราะป้องกัน +2%',
    badgeHex: '#94A3B8',
    unlockRuleTh: 'ป้องกันฐานและกำจัดศัตรูครบ 2 เป้าหมาย',
  },
  survivor: {
    id: 'survivor',
    nameTh: 'ผู้รอดชีวิตแห่งสมรภูมิ',
    nameEn: 'Survivor',
    bonusLabelTh: 'ฟื้นฟูพลังชีวิตเล็กน้อยนอกการปะทะ',
    badgeHex: '#10B981',
    unlockRuleTh: 'อยู่รอดในสมรภูมิต่อเนื่องครบ 90 วินาที',
  },
  commander: {
    id: 'commander',
    nameTh: 'จ่าฝูงยุทธวิธี',
    nameEn: 'Commander',
    bonusLabelTh: 'ระยะมองเห็น +3%',
    badgeHex: '#A855F7',
    unlockRuleTh: 'ได้รับเหรียญตราอย่างน้อย 2 เหรียญ หรือทำลายอาคารศัตรูครบ 2 แห่ง',
  },
  legendary: {
    id: 'legendary',
    nameTh: 'ตำนานแห่งสงคราม',
    nameEn: 'Legendary',
    bonusLabelTh: 'สมรรถนะรอบด้าน +5%',
    badgeHex: '#FACC15',
    unlockRuleTh: 'ได้รับเหรียญตราอย่างน้อย 3 เหรียญ และสังหารครบ 10 เป้าหมาย',
  },
};

export const UNIT_HONOR_STATUS_LIST: UnitHonorStatusDefinition[] = Object.values(
  UNIT_HONOR_STATUSES,
);

export const FACTION_HONOR_SPECIALIZATIONS: Record<FactionId, FactionHonorSpecialization> = {
  [FactionId.NovaAlliance]: {
    factionId: FactionId.NovaAlliance,
    factionNameEn: 'NEO CORPS',
    factionNameTh: 'กองทัพนีโอคอร์ปส',
    commanderTh: 'ผู้บัญชาการ เร็น วอล์กเกอร์',
    commanderEn: 'Commander Ren Walker',
    specialtyTitleTh: 'ระบบนาโนฟื้นฟูสนามรบ',
    specialtyEffectTh: 'ยูนิตที่ได้รับเหรียญตราฟื้นฟูพลังชีวิตเล็กน้อยเมื่ออยู่นอกการปะทะ',
    medalCount: 7,
    accentHex: '#38BDF8',
  },
  [FactionId.IronLegion]: {
    factionId: FactionId.IronLegion,
    factionNameEn: 'IRON REIGN',
    factionNameTh: 'จักรวรรดิเหล็กไหล',
    commanderTh: 'จอมพล เดรโก ไอรอนคลอว์',
    commanderEn: 'Marshal Draco Ironclaw',
    specialtyTitleTh: 'เกราะเหล็กไหลต้านแรงกระแทก',
    specialtyEffectTh: 'ยูนิตที่ได้รับเหรียญตราเพิ่มความต้านทานความเสียหายและเกราะพิเศษ',
    medalCount: 6,
    accentHex: '#EF4444',
  },
  [FactionId.PhantomOrder]: {
    factionId: FactionId.PhantomOrder,
    factionNameEn: 'VOID SYNDICATE',
    factionNameTh: 'สมาพันธ์เงาสุญญากาศ',
    commanderTh: 'ราชินีแห่งเงา น็อกซ์ เอคลิปส์',
    commanderEn: 'Queen of Shadows Nox Eclipse',
    specialtyTitleTh: 'เร่งเงาและพรางสัญญาณยุทธวิธี',
    specialtyEffectTh: 'ยูนิตที่ได้รับเหรียญตราเพิ่มความเร็วเคลื่อนที่และความสามารถพรางตัว',
    medalCount: 6,
    accentHex: '#A855F7',
  },
  [FactionId.CrystalSyndicate]: {
    factionId: FactionId.CrystalSyndicate,
    factionNameEn: 'TITAN FEDERATION',
    factionNameTh: 'สหพันธ์ไททันคริสตัล',
    commanderTh: 'จอมทัพหญิง ออโรร่า ไททัน',
    commanderEn: 'Female Commander Aurora Titan',
    specialtyTitleTh: 'เสริมชั้นโล่พลังงานคริสตัล',
    specialtyEffectTh: 'ยูนิตที่ได้รับเหรียญตราเสริมความทนทานของโล่พลังงานและระบบป้องกัน',
    medalCount: 6,
    accentHex: '#22C55E',
  },
};

/**
 * Complete 25-Medal Military Honors Registry across the 4 Canonical Factions:
 * - NEO CORPS (7 medals)
 * - IRON REIGN (6 medals)
 * - VOID SYNDICATE (6 medals)
 * - TITAN FEDERATION (6 medals)
 */
export const MILITARY_MEDALS_25: readonly MilitaryMedalDefinition[] = [
  // ===================== NEO CORPS (7 MEDALS) =====================
  {
    id: 'nc_vanguard_cross',
    code: 'NC-M01',
    factionId: FactionId.NovaAlliance,
    nameTh: 'กางเขนแนวหน้านีโอคอร์ปส',
    nameEn: 'Neo Vanguard Cross',
    descriptionTh: 'มอบให้หน่วยรบที่เปิดฉากปะทะและทำลายกำลังข้าศึกในแนวหน้าได้อย่างเด็ดขาด',
    descriptionEn: 'Awarded to frontline units that eliminate hostile forces with tactical precision.',
    rarity: 'bronze',
    bonusPct: 0.02,
    attribute: 'damage',
    specialAbilityTh: 'เสริมนาโนฟื้นฟู +0.6 HP/วิ นอกการปะทะ',
    unlockCondition: {
      metric: 'kills',
      threshold: 2,
      labelTh: 'สังหารยูนิตศัตรูครบ 2 เป้าหมาย',
      labelEn: 'Eliminate 2 enemy units',
    },
    design: {
      shape: 'star_8',
      insignia: 'vanguard_chevron',
      primaryMetalHex: '#B97A42',
      secondaryMetalHex: '#DCE5EE',
      ribbonPrimaryHex: '#0F2942',
      ribbonStripeHex: '#38BDF8',
      emissiveHex: '#38BDF8',
      roughness: 0.34,
      metalness: 0.86,
    },
  },
  {
    id: 'nc_aegis_bastion',
    code: 'NC-M02',
    factionId: FactionId.NovaAlliance,
    nameTh: 'เหรียญโล่พิทักษ์เอจิส',
    nameEn: 'Aegis Bastion Medallion',
    descriptionTh: 'เกียรติยศสำหรับหน่วยป้องกันที่ตรึงแนวรับปกป้องฐานบัญชาการจากการบุกโจมตี',
    descriptionEn: 'Honoring defenders who hold the perimeter and repel enemy raids.',
    rarity: 'bronze',
    bonusPct: 0.02,
    attribute: 'armor',
    specialAbilityTh: 'ลดความเสียหายจากการยิงต่อเนื่องขณะป้องกันฐาน',
    unlockCondition: {
      metric: 'defensive_kills',
      threshold: 2,
      labelTh: 'กำจัดศัตรูในเขตป้องกันฐานครบ 2 เป้าหมาย',
      labelEn: 'Score 2 defensive kills near allied structures',
    },
    design: {
      shape: 'shield_crest',
      insignia: 'aegis_tower',
      primaryMetalHex: '#A86E3B',
      secondaryMetalHex: '#C8D6E5',
      ribbonPrimaryHex: '#163554',
      ribbonStripeHex: '#93C5FD',
      emissiveHex: '#60A5FA',
      roughness: 0.32,
      metalness: 0.88,
    },
  },
  {
    id: 'nc_precision_star',
    code: 'NC-M03',
    factionId: FactionId.NovaAlliance,
    nameTh: 'ดาราแม่นยำไทเทเนียม',
    nameEn: 'Titanium Precision Star',
    descriptionTh: 'มอบให้หน่วยยิงสนับสนุนที่ประสานการยิงและเล็งเป้าหมายได้อย่างแม่นยำเหนือมาตรฐาน',
    descriptionEn: 'Presented for superior target acquisition and combat fire coordination.',
    rarity: 'silver',
    bonusPct: 0.03,
    attribute: 'accuracy',
    specialAbilityTh: 'ปรับศูนย์เล็งเร็วขึ้นหลังเคลื่อนที่',
    unlockCondition: {
      metric: 'assists',
      threshold: 3,
      labelTh: 'มีส่วนร่วมทำลายเป้าหมายร่วมกับกองกำลังครบ 3 ครั้ง',
      labelEn: 'Record 3 tactical combat assists',
    },
    design: {
      shape: 'hex_wing',
      insignia: 'crosshair_star',
      primaryMetalHex: '#C5CFD9',
      secondaryMetalHex: '#7A8EA4',
      ribbonPrimaryHex: '#122B46',
      ribbonStripeHex: '#E2E8F0',
      emissiveHex: '#22D3EE',
      roughness: 0.25,
      metalness: 0.92,
    },
  },
  {
    id: 'nc_horizon_wing',
    code: 'NC-M04',
    factionId: FactionId.NovaAlliance,
    nameTh: 'ปีกแห่งขอบฟ้าฮอไรซอน',
    nameEn: 'Horizon Tactical Wing',
    descriptionTh: 'เกียรติยศของหน่วยลาดตระเวนและแนวรุกที่ยืนหยัดปฏิบัติการในแดนข้าศึกอย่างยาวนาน',
    descriptionEn: 'Granted to units enduring prolonged frontline operations behind hostile lines.',
    rarity: 'silver',
    bonusPct: 0.03,
    attribute: 'vision',
    specialAbilityTh: 'ขยายเรดาร์สแกนพื้นที่และฟื้นฟูนอกการปะทะ',
    unlockCondition: {
      metric: 'survival_sec',
      threshold: 90,
      labelTh: 'ปฏิบัติการรบต่อเนื่องครบ 90 วินาทีโดยไม่สูญเสีย',
      labelEn: 'Survive 90 seconds of active combat deployment',
    },
    design: {
      shape: 'laurel_disc',
      insignia: 'horizon_wings',
      primaryMetalHex: '#B8C5D4',
      secondaryMetalHex: '#38BDF8',
      ribbonPrimaryHex: '#0C243B',
      ribbonStripeHex: '#38BDF8',
      emissiveHex: '#7DD3FC',
      roughness: 0.24,
      metalness: 0.93,
    },
  },
  {
    id: 'nc_sentinel_honor',
    code: 'NC-M05',
    factionId: FactionId.NovaAlliance,
    nameTh: 'ตราเกียรติยศเซนติเนล',
    nameEn: 'Sentinel Valor Crest',
    descriptionTh: 'มอบให้หน่วยทะลวงฟันที่ทำลายสิ่งปลูกสร้างยุทธศาสตร์ของข้าศึกได้สำเร็จ',
    descriptionEn: 'Conferred for dismantling fortified enemy installations during offensive pushes.',
    rarity: 'gold',
    bonusPct: 0.05,
    attribute: 'damage',
    specialAbilityTh: 'เพิ่มประสิทธิภาพเจาะเกราะอาคารศัตรู',
    unlockCondition: {
      metric: 'structures_destroyed',
      threshold: 2,
      labelTh: 'ทำลายอาคารของฝ่ายตรงข้ามครบ 2 แห่ง',
      labelEn: 'Destroy 2 enemy structures',
    },
    design: {
      shape: 'octagon_plate',
      insignia: 'orbital_crest',
      primaryMetalHex: '#D4AF37',
      secondaryMetalHex: '#E2E8F0',
      ribbonPrimaryHex: '#133152',
      ribbonStripeHex: '#FACC15',
      emissiveHex: '#38BDF8',
      roughness: 0.22,
      metalness: 0.95,
    },
  },
  {
    id: 'nc_nanomedic_heart',
    code: 'NC-M06',
    factionId: FactionId.NovaAlliance,
    nameTh: 'หัวใจนาโนไทเทเนียม',
    nameEn: 'Titanium Nano-Heart',
    descriptionTh: 'เหรียญทองเชิดชูหน่วยรบที่ผ่านศึกหนักและใช้งานทักษะยุทธวิธีพลิกสถานการณ์ซ้ำแล้วซ้ำเล่า',
    descriptionEn: 'Awarded to seasoned warriors executing decisive tactical maneuvers under fire.',
    rarity: 'gold',
    bonusPct: 0.05,
    attribute: 'hpRegen',
    specialAbilityTh: 'ฟื้นฟูพลังชีวิตนอกการปะทะ +1.4 HP/วิ',
    unlockCondition: {
      metric: 'kills',
      threshold: 6,
      labelTh: 'สังหารศัตรูสะสมครบ 6 เป้าหมาย',
      labelEn: 'Achieve 6 confirmed combat kills',
    },
    design: {
      shape: 'diamond_prism',
      insignia: 'nano_pulse',
      primaryMetalHex: '#CFA533',
      secondaryMetalHex: '#93C5FD',
      ribbonPrimaryHex: '#0D2640',
      ribbonStripeHex: '#22D3EE',
      emissiveHex: '#22D3EE',
      roughness: 0.23,
      metalness: 0.94,
    },
  },
  {
    id: 'nc_walker_sovereign',
    code: 'NC-M07',
    factionId: FactionId.NovaAlliance,
    nameTh: 'ดาราบัญชาการ เร็น วอล์กเกอร์',
    nameEn: 'Ren Walker Sovereign Star',
    descriptionTh: 'เหรียญตราแพลทินัมสูงสุดแห่ง NEO CORPS มอบโดยตรงจากผู้บัญชาการ เร็น วอล์กเกอร์ แก่ยอดวีรบุรุษ',
    descriptionEn: 'Highest platinum honor of NEO CORPS, conferred personally by Commander Ren Walker.',
    rarity: 'platinum',
    bonusPct: 0.07,
    attribute: 'allAround',
    specialAbilityTh: 'เสริมสมรรถนะรอบด้านและฟื้นฟูนาโนขั้นสูงสุด (ไม่เกินขีดจำกัด 10%)',
    unlockCondition: {
      metric: 'kills',
      threshold: 10,
      labelTh: 'สังหารศัตรูสะสมครบ 10 เป้าหมายในบันทึกการรบ',
      labelEn: 'Reach 10 confirmed kills in unit combat record',
    },
    design: {
      shape: 'star_8',
      insignia: 'walker_eagle',
      primaryMetalHex: '#E2EDF8',
      secondaryMetalHex: '#D4AF37',
      ribbonPrimaryHex: '#0A1E36',
      ribbonStripeHex: '#38BDF8',
      emissiveHex: '#38BDF8',
      roughness: 0.18,
      metalness: 0.97,
    },
  },

  // ===================== IRON REIGN (6 MEDALS) =====================
  {
    id: 'ir_iron_fist',
    code: 'IR-M01',
    factionId: FactionId.IronLegion,
    nameTh: 'หมัดเหล็กทะลวงแนว',
    nameEn: 'Ironclad Breach Fist',
    descriptionTh: 'ตราหลอมเหล็กกล้าสำหรับหน่วยแนวหน้าที่บุกขยี้กองกำลังศัตรูโดยไม่ถอยแม้แต่ก้าวเดียว',
    descriptionEn: 'Forged steel decoration for assault units crushing hostile formations head-on.',
    rarity: 'bronze',
    bonusPct: 0.02,
    attribute: 'armor',
    specialAbilityTh: 'ต้านทานความเสียหายจากการปะทะระยะประชิด',
    unlockCondition: {
      metric: 'kills',
      threshold: 2,
      labelTh: 'สังหารยูนิตศัตรูครบ 2 เป้าหมาย',
      labelEn: 'Destroy 2 enemy units in battle',
    },
    design: {
      shape: 'cross_iron',
      insignia: 'iron_gauntlet',
      primaryMetalHex: '#9E663C',
      secondaryMetalHex: '#525866',
      ribbonPrimaryHex: '#2B0E11',
      ribbonStripeHex: '#DC2626',
      emissiveHex: '#EF4444',
      roughness: 0.38,
      metalness: 0.85,
    },
  },
  {
    id: 'ir_foundry_bulwark',
    code: 'IR-M02',
    factionId: FactionId.IronLegion,
    nameTh: 'ป้อมปราการเตาหลอม',
    nameEn: 'Foundry Bulwark Plate',
    descriptionTh: 'มอบให้หน่วยเกราะหนักที่ยืนต้านการระดมยิงปกป้องฐานทัพเหล็กไหลอย่างมั่นคง',
    descriptionEn: 'Presented to heavy armored units enduring relentless fire to guard the fortress.',
    rarity: 'bronze',
    bonusPct: 0.02,
    attribute: 'armor',
    specialAbilityTh: 'เพิ่มเกราะเหล็กเสริมเมื่อตั้งรับใกล้ฐาน',
    unlockCondition: {
      metric: 'defensive_kills',
      threshold: 2,
      labelTh: 'กำจัดศัตรูขณะป้องกันฐานครบ 2 เป้าหมาย',
      labelEn: 'Eliminate 2 attackers defending allied structures',
    },
    design: {
      shape: 'octagon_plate',
      insignia: 'anvil_shield',
      primaryMetalHex: '#A66D3E',
      secondaryMetalHex: '#646B78',
      ribbonPrimaryHex: '#241012',
      ribbonStripeHex: '#F59E0B',
      emissiveHex: '#F97316',
      roughness: 0.36,
      metalness: 0.86,
    },
  },
  {
    id: 'ir_siege_breaker',
    code: 'IR-M03',
    factionId: FactionId.IronLegion,
    nameTh: 'ค้อนทลายปราการเหล็กไหล',
    nameEn: 'Siege Breaker Hammer',
    descriptionTh: 'เหรียญเงินแห่งพลังทำลายล้าง สำหรับหน่วยที่ถล่มป้อมปราการและอาคารข้าศึกจนพังทลาย',
    descriptionEn: 'Silver siege distinction earned by demolishing fortified enemy bases.',
    rarity: 'silver',
    bonusPct: 0.03,
    attribute: 'damage',
    specialAbilityTh: 'เพิ่มแรงเจาะเกราะและลดแรงสะท้อนจากป้อมปืน',
    unlockCondition: {
      metric: 'structures_destroyed',
      threshold: 2,
      labelTh: 'ทำลายอาคารศัตรูครบ 2 แห่ง',
      labelEn: 'Demolish 2 enemy structures',
    },
    design: {
      shape: 'shield_crest',
      insignia: 'war_hammer',
      primaryMetalHex: '#B7BFC9',
      secondaryMetalHex: '#DC2626',
      ribbonPrimaryHex: '#1F0C0E',
      ribbonStripeHex: '#EF4444',
      emissiveHex: '#EF4444',
      roughness: 0.28,
      metalness: 0.91,
    },
  },
  {
    id: 'ir_crimson_bastion',
    code: 'IR-M04',
    factionId: FactionId.IronLegion,
    nameTh: 'โล่โลหิตแห่งป้อมเหล็ก',
    nameEn: 'Crimson Bastion Order',
    descriptionTh: 'เหรียญเงินเชิดชูหน่วยที่ยืนหยัดกลางดงกระสุนได้อย่างยาวนานโดยเกราะไม่แตกพ่าย',
    descriptionEn: 'Honoring relentless durability under prolonged enemy artillery and direct fire.',
    rarity: 'silver',
    bonusPct: 0.03,
    attribute: 'armor',
    specialAbilityTh: 'เพิ่มความต้านทานความเสียหายรวมของฝ่ายจักรวรรดิเหล็กไหล',
    unlockCondition: {
      metric: 'survival_sec',
      threshold: 95,
      labelTh: 'ยืนหยัดในสมรภูมิต่อเนื่องครบ 95 วินาที',
      labelEn: 'Endure 95 seconds in active combat',
    },
    design: {
      shape: 'cross_iron',
      insignia: 'crimson_gear',
      primaryMetalHex: '#C2C9D2',
      secondaryMetalHex: '#991B1B',
      ribbonPrimaryHex: '#290C10',
      ribbonStripeHex: '#CBD5E1',
      emissiveHex: '#DC2626',
      roughness: 0.26,
      metalness: 0.92,
    },
  },
  {
    id: 'ir_dreadnought_wrath',
    code: 'IR-M05',
    factionId: FactionId.IronLegion,
    nameTh: 'ตราพิโรธเดรดนอท',
    nameEn: 'Dreadnought Wrath Medallion',
    descriptionTh: 'เหรียญทองคำรมดำมอบให้หน่วยที่กวาดล้างกองทัพข้าศึกอย่างต่อเนื่องด้วยอำนาจการยิงหนัก',
    descriptionEn: 'Blackened gold medal awarded for devastating consecutive eliminations.',
    rarity: 'gold',
    bonusPct: 0.05,
    attribute: 'damage',
    specialAbilityTh: 'เสริมอำนาจการยิงและเกราะกันกระแทกพร้อมกัน',
    unlockCondition: {
      metric: 'kills',
      threshold: 6,
      labelTh: 'สังหารศัตรูสะสมครบ 6 เป้าหมาย',
      labelEn: 'Confirm 6 enemy kills',
    },
    design: {
      shape: 'spear_crest',
      insignia: 'dreadnought_skull',
      primaryMetalHex: '#D1A538',
      secondaryMetalHex: '#3F3F46',
      ribbonPrimaryHex: '#2E090C',
      ribbonStripeHex: '#F59E0B',
      emissiveHex: '#EF4444',
      roughness: 0.24,
      metalness: 0.94,
    },
  },
  {
    id: 'ir_draco_ironclaw',
    code: 'IR-M06',
    factionId: FactionId.IronLegion,
    nameTh: 'กางเขนกรงเล็บเหล็ก จอมพล เดรโก',
    nameEn: 'Marshal Draco Ironclaw Cross',
    descriptionTh: 'เกียรติยศสูงสุดระดับแพลทินัมแห่ง IRON REIGN ประทานโดยจอมพล เดรโก ไอรอนคลอว์ แก่ยอดนักรบไร้พ่าย',
    descriptionEn: 'Supreme platinum iron cross personally bestowed by Marshal Draco Ironclaw.',
    rarity: 'platinum',
    bonusPct: 0.07,
    attribute: 'allAround',
    specialAbilityTh: 'เสริมความต้านทานความเสียหายและพลังโจมตีขั้นสูงสุด (จำกัดรวมไม่เกิน 10%)',
    unlockCondition: {
      metric: 'kills',
      threshold: 10,
      labelTh: 'สังหารศัตรูสะสมครบ 10 เป้าหมาย',
      labelEn: 'Achieve 10 confirmed kills',
    },
    design: {
      shape: 'cross_iron',
      insignia: 'ironclaw_crest',
      primaryMetalHex: '#DCE3EC',
      secondaryMetalHex: '#DC2626',
      ribbonPrimaryHex: '#19080A',
      ribbonStripeHex: '#EF4444',
      emissiveHex: '#EF4444',
      roughness: 0.19,
      metalness: 0.97,
    },
  },

  // ===================== VOID SYNDICATE (6 MEDALS) =====================
  {
    id: 'vs_phantom_blade',
    code: 'VS-M01',
    factionId: FactionId.PhantomOrder,
    nameTh: 'คมดาบเงาสุญญากาศ',
    nameEn: 'Void Phantom Blade',
    descriptionTh: 'มอบให้หน่วยลอบโจมตีที่สังหารเป้าหมายอย่างเฉียบขาดจากมุมมืดของสมรภูมิ',
    descriptionEn: 'Awarded to shadow operatives executing precision ambushes from concealment.',
    rarity: 'bronze',
    bonusPct: 0.02,
    attribute: 'speed',
    specialAbilityTh: 'เพิ่มความคล่องตัวและลดระยะตรวจจับพรางตัวเล็กน้อย',
    unlockCondition: {
      metric: 'kills',
      threshold: 2,
      labelTh: 'สังหารศัตรูครบ 2 เป้าหมาย',
      labelEn: 'Eliminate 2 hostile targets',
    },
    design: {
      shape: 'spear_crest',
      insignia: 'void_dagger',
      primaryMetalHex: '#9E714C',
      secondaryMetalHex: '#4C3D6E',
      ribbonPrimaryHex: '#1D1130',
      ribbonStripeHex: '#A855F7',
      emissiveHex: '#A855F7',
      roughness: 0.34,
      metalness: 0.87,
    },
  },
  {
    id: 'vs_emp_veil',
    code: 'VS-M02',
    factionId: FactionId.PhantomOrder,
    nameTh: 'ม่านคลื่นรบกวน EMP',
    nameEn: 'EMP Veil Sigil',
    descriptionTh: 'เกียรติยศสำหรับหน่วยสงครามอิเล็กทรอนิกส์ที่ก่อกวนระบบและสนับสนุนการเข้าตีของพันธมิตร',
    descriptionEn: 'Granted to electronic warfare specialists disrupting hostile formations.',
    rarity: 'bronze',
    bonusPct: 0.02,
    attribute: 'accuracy',
    specialAbilityTh: 'เพิ่มประสิทธิภาพพรางสัญญาณเรดาร์ของฝ่ายสมาพันธ์เงาสุญญากาศ',
    unlockCondition: {
      metric: 'assists',
      threshold: 3,
      labelTh: 'ช่วยรบและสนับสนุนการกำจัดศัตรูครบ 3 ครั้ง',
      labelEn: 'Log 3 tactical assists in combat',
    },
    design: {
      shape: 'diamond_prism',
      insignia: 'emp_wave',
      primaryMetalHex: '#A4754F',
      secondaryMetalHex: '#7E57C2',
      ribbonPrimaryHex: '#190E2B',
      ribbonStripeHex: '#C084FC',
      emissiveHex: '#C084FC',
      roughness: 0.32,
      metalness: 0.88,
    },
  },
  {
    id: 'vs_ghost_stalker',
    code: 'VS-M03',
    factionId: FactionId.PhantomOrder,
    nameTh: 'ตรานักล่าไร้ร่องรอย',
    nameEn: 'Ghost Stalker Insignia',
    descriptionTh: 'เหรียญเงินออบซิเดียนสำหรับหน่วยที่แทรกซึมและยืนหยัดในแนวหลังข้าศึกได้อย่างเหนือชั้น',
    descriptionEn: 'Obsidian-silver insignia for operatives surviving extended deep-recon missions.',
    rarity: 'silver',
    bonusPct: 0.03,
    attribute: 'speed',
    specialAbilityTh: 'เพิ่มความเร็วเคลื่อนที่ +3% และพรางสัญญาณดีขึ้น',
    unlockCondition: {
      metric: 'survival_sec',
      threshold: 90,
      labelTh: 'ปฏิบัติการในสมรภูมิต่อเนื่องครบ 90 วินาที',
      labelEn: 'Survive 90 seconds in active operations',
    },
    design: {
      shape: 'hex_wing',
      insignia: 'shadow_eye',
      primaryMetalHex: '#BCC2D4',
      secondaryMetalHex: '#6D28D9',
      ribbonPrimaryHex: '#150B26',
      ribbonStripeHex: '#A855F7',
      emissiveHex: '#A855F7',
      roughness: 0.25,
      metalness: 0.92,
    },
  },
  {
    id: 'vs_night_saboteur',
    code: 'VS-M04',
    factionId: FactionId.PhantomOrder,
    nameTh: 'เหรียญวินาศกรรมรัตติกาล',
    nameEn: 'Night Saboteur Crest',
    descriptionTh: 'มอบให้หน่วยจู่โจมสายฟ้าที่ลอบทำลายโครงสร้างและโรงงานสำคัญของฝ่ายตรงข้าม',
    descriptionEn: 'Conferred for swift surgical destruction of critical hostile infrastructure.',
    rarity: 'silver',
    bonusPct: 0.03,
    attribute: 'vision',
    specialAbilityTh: 'ขยายระยะสอดแนมเพื่อค้นหาจุดอ่อนของฐานข้าศึก',
    unlockCondition: {
      metric: 'structures_destroyed',
      threshold: 2,
      labelTh: 'ทำลายอาคารศัตรูครบ 2 แห่ง',
      labelEn: 'Sabotage and destroy 2 enemy structures',
    },
    design: {
      shape: 'octagon_plate',
      insignia: 'eclipse_blade',
      primaryMetalHex: '#C5C8DA',
      secondaryMetalHex: '#8B5CF6',
      ribbonPrimaryHex: '#1C0D33',
      ribbonStripeHex: '#E9D5FF',
      emissiveHex: '#8B5CF6',
      roughness: 0.24,
      metalness: 0.93,
    },
  },
  {
    id: 'vs_eclipse_reaper',
    code: 'VS-M05',
    factionId: FactionId.PhantomOrder,
    nameTh: 'ตรายมทูตสุริยุปราคา',
    nameEn: 'Eclipse Reaper Medallion',
    descriptionTh: 'เหรียญทองคำม่วงเข้มสำหรับเพชฌฆาตเงาที่ปลิดชีพเป้าหมายสำคัญอย่างต่อเนื่อง',
    descriptionEn: 'Violet-gold medallion reserved for lethal shadow hunters racking up kills.',
    rarity: 'gold',
    bonusPct: 0.05,
    attribute: 'speed',
    specialAbilityTh: 'เร่งความเร็วเคลื่อนที่และเข้าสู่โหมดพรางตัวได้คล่องแคล่วขึ้น',
    unlockCondition: {
      metric: 'kills',
      threshold: 6,
      labelTh: 'สังหารศัตรูสะสมครบ 6 เป้าหมาย',
      labelEn: 'Record 6 confirmed eliminations',
    },
    design: {
      shape: 'diamond_prism',
      insignia: 'eclipse_crescent',
      primaryMetalHex: '#D4AF37',
      secondaryMetalHex: '#7C3AED',
      ribbonPrimaryHex: '#170829',
      ribbonStripeHex: '#C084FC',
      emissiveHex: '#C084FC',
      roughness: 0.22,
      metalness: 0.95,
    },
  },
  {
    id: 'vs_nox_crown',
    code: 'VS-M06',
    factionId: FactionId.PhantomOrder,
    nameTh: 'มงกุฎเงา ราชินี น็อกซ์ เอคลิปส์',
    nameEn: 'Queen Nox Eclipse Crown',
    descriptionTh: 'เครื่องราชอิสริยาภรณ์แพลทินัมสูงสุดแห่ง VOID SYNDICATE ประทานโดยราชินีแห่งเงา น็อกซ์ เอคลิปส์',
    descriptionEn: 'Supreme platinum emblem bestowed by Queen of Shadows Nox Eclipse.',
    rarity: 'platinum',
    bonusPct: 0.07,
    attribute: 'allAround',
    specialAbilityTh: 'เสริมความเร็ว พรางตัว และความแม่นยำรอบด้าน (จำกัดรวมไม่เกิน 10%)',
    unlockCondition: {
      metric: 'kills',
      threshold: 10,
      labelTh: 'สังหารศัตรูสะสมครบ 10 เป้าหมาย',
      labelEn: 'Reach 10 confirmed eliminations',
    },
    design: {
      shape: 'star_8',
      insignia: 'nox_crown',
      primaryMetalHex: '#E0DCF2',
      secondaryMetalHex: '#A855F7',
      ribbonPrimaryHex: '#120722',
      ribbonStripeHex: '#C084FC',
      emissiveHex: '#A855F7',
      roughness: 0.18,
      metalness: 0.97,
    },
  },

  // ===================== TITAN FEDERATION (6 MEDALS) =====================
  {
    id: 'tf_crystal_prism',
    code: 'TF-M01',
    factionId: FactionId.CrystalSyndicate,
    nameTh: 'ปริซึมคริสตัลไททัน',
    nameEn: 'Titan Crystal Prism',
    descriptionTh: 'เหรียญทองแดงฝังผลึกมรกตสำหรับหน่วยรบแนวหน้าที่ปลดปล่อยพลังงานควอนตัมกำจัดศัตรู',
    descriptionEn: 'Bronze-emerald prism awarded to units neutralizing hostiles with quantum arms.',
    rarity: 'bronze',
    bonusPct: 0.02,
    attribute: 'shield',
    specialAbilityTh: 'เสริมความจุโล่พลังงานของฝ่ายสหพันธ์ไททันคริสตัล',
    unlockCondition: {
      metric: 'kills',
      threshold: 2,
      labelTh: 'สังหารยูนิตศัตรูครบ 2 เป้าหมาย',
      labelEn: 'Neutralize 2 hostile units',
    },
    design: {
      shape: 'diamond_prism',
      insignia: 'crystal_shard',
      primaryMetalHex: '#AF7A42',
      secondaryMetalHex: '#10B981',
      ribbonPrimaryHex: '#0A291F',
      ribbonStripeHex: '#22C55E',
      emissiveHex: '#22C55E',
      roughness: 0.32,
      metalness: 0.87,
    },
  },
  {
    id: 'tf_quantum_ward',
    code: 'TF-M02',
    factionId: FactionId.CrystalSyndicate,
    nameTh: 'โล่ควอนตัมพิทักษ์ฐาน',
    nameEn: 'Quantum Ward Medallion',
    descriptionTh: 'มอบให้หน่วยป้องกันที่ใช้โล่พลังงานรับแรงปะทะปกป้องฐานสหพันธ์ไททันคริสตัล',
    descriptionEn: 'Awarded to defenders sustaining shield lines around federation installations.',
    rarity: 'bronze',
    bonusPct: 0.02,
    attribute: 'shield',
    specialAbilityTh: 'เพิ่มความเสถียรของชั้นโล่พลังงานขณะตั้งรับ',
    unlockCondition: {
      metric: 'defensive_kills',
      threshold: 2,
      labelTh: 'กำจัดศัตรูขณะป้องกันฐานครบ 2 เป้าหมาย',
      labelEn: 'Eliminate 2 raiders near allied structures',
    },
    design: {
      shape: 'shield_crest',
      insignia: 'quantum_hex',
      primaryMetalHex: '#B68046',
      secondaryMetalHex: '#34D399',
      ribbonPrimaryHex: '#0D2F24',
      ribbonStripeHex: '#FACC15',
      emissiveHex: '#34D399',
      roughness: 0.31,
      metalness: 0.88,
    },
  },
  {
    id: 'tf_emerald_matrix',
    code: 'TF-M03',
    factionId: FactionId.CrystalSyndicate,
    nameTh: 'เมทริกซ์มรกตอัตโนมัติ',
    nameEn: 'Emerald Matrix Order',
    descriptionTh: 'เหรียญเงินสำหรับหน่วยรบที่เชื่อมโยงข้อมูลการรบและประสานโจมตีเป้าหมายอย่างสมบูรณ์แบบ',
    descriptionEn: 'Silver distinction for synchronized combat networking and fire support.',
    rarity: 'silver',
    bonusPct: 0.03,
    attribute: 'accuracy',
    specialAbilityTh: 'เสริมความแม่นยำและชาร์จโล่พลังงานอย่างมีเสถียรภาพ',
    unlockCondition: {
      metric: 'assists',
      threshold: 3,
      labelTh: 'ประสานการรบช่วยกำจัดเป้าหมายครบ 3 ครั้ง',
      labelEn: 'Record 3 synchronized combat assists',
    },
    design: {
      shape: 'hex_wing',
      insignia: 'matrix_core',
      primaryMetalHex: '#C2D1CA',
      secondaryMetalHex: '#10B981',
      ribbonPrimaryHex: '#09261D',
      ribbonStripeHex: '#34D399',
      emissiveHex: '#10B981',
      roughness: 0.25,
      metalness: 0.92,
    },
  },
  {
    id: 'tf_genesis_endurance',
    code: 'TF-M04',
    factionId: FactionId.CrystalSyndicate,
    nameTh: 'เหรียญนิรันดร์เจเนซิส',
    nameEn: 'Genesis Endurance Disc',
    descriptionTh: 'เหรียญเงินเชิดชูหน่วยที่คงสภาพโล่พลังงานและยืนหยัดในสมรภูมิอย่างต่อเนื่อง',
    descriptionEn: 'Awarded to units maintaining uninterrupted combat readiness across battles.',
    rarity: 'silver',
    bonusPct: 0.03,
    attribute: 'shield',
    specialAbilityTh: 'เสริมโล่พลังงาน +3% และฟื้นฟูระบบป้องกันเสถียรขึ้น',
    unlockCondition: {
      metric: 'survival_sec',
      threshold: 95,
      labelTh: 'อยู่รอดและรบต่อเนื่องครบ 95 วินาที',
      labelEn: 'Endure 95 seconds of active deployment',
    },
    design: {
      shape: 'laurel_disc',
      insignia: 'genesis_ring',
      primaryMetalHex: '#C5D4CC',
      secondaryMetalHex: '#FACC15',
      ribbonPrimaryHex: '#0A2A20',
      ribbonStripeHex: '#FACC15',
      emissiveHex: '#22C55E',
      roughness: 0.24,
      metalness: 0.93,
    },
  },
  {
    id: 'tf_worldbreaker_seal',
    code: 'TF-M05',
    factionId: FactionId.CrystalSyndicate,
    nameTh: 'ตราประทับเวิลด์เบรกเกอร์',
    nameEn: 'Worldbreaker Sovereign Seal',
    descriptionTh: 'เหรียญทองคำมรกตมอบให้หน่วยที่ใช้อาวุธอนุภาคทำลายฐานที่มั่นข้าศึกจนสิ้นซาก',
    descriptionEn: 'Emerald-gold seal awarded for obliterating enemy strategic structures.',
    rarity: 'gold',
    bonusPct: 0.05,
    attribute: 'damage',
    specialAbilityTh: 'เสริมพลังเจาะโล่และเพิ่มเสถียรภาพโล่พลังงานพร้อมกัน',
    unlockCondition: {
      metric: 'structures_destroyed',
      threshold: 2,
      labelTh: 'ทำลายอาคารศัตรูครบ 2 แห่ง',
      labelEn: 'Obliterate 2 enemy structures',
    },
    design: {
      shape: 'octagon_plate',
      insignia: 'worldbreaker_star',
      primaryMetalHex: '#D9B63E',
      secondaryMetalHex: '#10B981',
      ribbonPrimaryHex: '#072219',
      ribbonStripeHex: '#22C55E',
      emissiveHex: '#FACC15',
      roughness: 0.21,
      metalness: 0.95,
    },
  },
  {
    id: 'tf_aurora_aegis',
    code: 'TF-M06',
    factionId: FactionId.CrystalSyndicate,
    nameTh: 'ดาราออโรร่า จอมทัพหญิง ออโรร่า ไททัน',
    nameEn: 'Commander Aurora Titan Star',
    descriptionTh: 'เหรียญตราแพลทินัมสูงสุดแห่ง TITAN FEDERATION ประทานโดยจอมทัพหญิง ออโรร่า ไททัน',
    descriptionEn: 'Highest platinum star of TITAN FEDERATION, presented by Commander Aurora Titan.',
    rarity: 'platinum',
    bonusPct: 0.07,
    attribute: 'allAround',
    specialAbilityTh: 'เสริมโล่พลังงานและสมรรถนะรอบด้านขั้นสูงสุด (จำกัดรวมไม่เกิน 10%)',
    unlockCondition: {
      metric: 'kills',
      threshold: 10,
      labelTh: 'สังหารศัตรูสะสมครบ 10 เป้าหมาย',
      labelEn: 'Reach 10 confirmed eliminations',
    },
    design: {
      shape: 'star_8',
      insignia: 'aurora_prism',
      primaryMetalHex: '#E0F2EA',
      secondaryMetalHex: '#FACC15',
      ribbonPrimaryHex: '#061F17',
      ribbonStripeHex: '#22C55E',
      emissiveHex: '#34D399',
      roughness: 0.18,
      metalness: 0.97,
    },
  },
];

export const MILITARY_MEDAL_BY_ID: Record<string, MilitaryMedalDefinition> = Object.fromEntries(
  MILITARY_MEDALS_25.map((m) => [m.id, m]),
);

export function getMedalsForFaction(factionId: FactionId): MilitaryMedalDefinition[] {
  return MILITARY_MEDALS_25.filter((m) => m.factionId === factionId);
}

/**
 * Pure balanced stat calculator enforcing the strict <= 10% (`MAX_UNIT_HONOR_BONUS`)
 * ceiling across every unit's medals, honor statuses, and faction specialization.
 */
export function computeCappedUnitHonorBonuses(
  record: Pick<UnitCombatRecord, 'factionId' | 'earnedMedals' | 'honorStatuses'>,
): UnitHonorComputedBonuses {
  let damage = 0;
  let armor = 0;
  let speed = 0;
  let accuracy = 0;
  let vision = 0;
  let shield = 0;
  let regen = 0;
  let stealth = 0;

  // 1. Apply earned medals (capped strictly)
  for (const entry of record.earnedMedals) {
    const medal = MILITARY_MEDAL_BY_ID[entry.medalId];
    if (!medal) continue;
    const pct = medal.bonusPct;
    switch (medal.attribute) {
      case 'damage':
        damage += pct;
        break;
      case 'armor':
        armor += pct;
        break;
      case 'speed':
        speed += pct;
        break;
      case 'accuracy':
        accuracy += pct;
        break;
      case 'vision':
        vision += pct;
        break;
      case 'shield':
        shield += pct;
        break;
      case 'hpRegen':
        regen += 1.2;
        break;
      case 'allAround':
        damage += pct;
        armor += pct;
        speed += pct * 0.6;
        accuracy += pct;
        vision += pct * 0.6;
        shield += pct;
        break;
    }
  }

  // 2. Apply Unit Honor Statuses
  for (const st of record.honorStatuses) {
    if (st === 'veteran') damage += 0.02;
    else if (st === 'elite') accuracy += 0.03;
    else if (st === 'guardian') armor += 0.02;
    else if (st === 'survivor') regen += 0.8;
    else if (st === 'commander') vision += 0.03;
    else if (st === 'legendary') {
      damage += 0.05;
      armor += 0.05;
      speed += 0.04;
      accuracy += 0.05;
      vision += 0.05;
      shield += 0.05;
    }
  }

  // 3. Apply Faction Honor Specialization (only when unit has earned at least 1 medal)
  if (record.earnedMedals.length > 0) {
    if (record.factionId === FactionId.NovaAlliance) {
      regen += 0.6;
    } else if (record.factionId === FactionId.IronLegion) {
      armor += 0.02;
    } else if (record.factionId === FactionId.PhantomOrder) {
      speed += 0.02;
      stealth += 0.05;
    } else if (record.factionId === FactionId.CrystalSyndicate) {
      shield += 0.03;
    }
  }

  const cap = MAX_UNIT_HONOR_BONUS;
  const rawPeak = Math.max(damage, armor, speed, accuracy, vision, shield);

  const clampPct = (v: number) => Number(Math.min(cap, Math.max(0, v)).toFixed(4));
  const finalDamage = clampPct(damage);
  const finalArmor = clampPct(armor);
  const finalSpeed = clampPct(speed);
  const finalAccuracy = clampPct(accuracy);
  const finalVision = clampPct(vision);
  const finalShield = clampPct(shield);
  const finalRegen = Number(Math.min(2.5, Math.max(0, regen)).toFixed(2));
  const finalStealth = clampPct(stealth);
  const totalEffectiveBonusPct = Number(
    Math.min(
      cap,
      Math.max(finalDamage, finalArmor, finalSpeed, finalAccuracy, finalVision, finalShield),
    ).toFixed(4),
  );

  return {
    damageBonusPct: finalDamage,
    armorBonusPct: finalArmor,
    speedBonusPct: finalSpeed,
    accuracyBonusPct: finalAccuracy,
    visionBonusPct: finalVision,
    shieldBonusPct: finalShield,
    outOfCombatRegenPerSec: finalRegen,
    stealthDetectionReducePct: finalStealth,
    totalEffectiveBonusPct,
    cappedAtMax: rawPeak > cap,
  };
}

export function evaluateUnitHonorStatuses(record: UnitCombatRecord): UnitHonorStatusId[] {
  const set = new Set<UnitHonorStatusId>(record.honorStatuses);
  if (record.kills >= 3) set.add('veteran');
  if (record.kills >= 6 || record.assists >= 4) set.add('elite');
  if (record.defensiveKills >= 2) set.add('guardian');
  if (record.survivalTimeSec >= 90) set.add('survivor');
  if (record.earnedMedals.length >= 2 || record.structuresDestroyed >= 2) set.add('commander');
  if (record.earnedMedals.length >= 3 && record.kills >= 10) set.add('legendary');
  return Array.from(set);
}

const STORAGE_KEY = 'neon_war_military_honors_v1';

interface PersistedHonorsData {
  unlockedGlobalMedalIds: string[];
  unitRecords: Record<string, UnitCombatRecord>;
  totalHonorsAwarded: number;
}

type AwardListener = (notification: MedalAwardNotification) => void;
type SnapshotListener = (snapshot: MilitaryHonorsSnapshot) => void;

export class MilitaryHonorsManager {
  private unlockedGlobal = new Set<string>();
  private records = new Map<string, UnitCombatRecord>();
  private totalHonorsAwarded = 0;
  private awardListeners = new Set<AwardListener>();
  private snapshotListeners = new Set<SnapshotListener>();

  constructor() {
    this.loadFromStorage();
  }

  private loadFromStorage(): void {
    if (typeof window === 'undefined' || !window.localStorage) return;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Partial<PersistedHonorsData>;
      if (Array.isArray(parsed.unlockedGlobalMedalIds)) {
        for (const id of parsed.unlockedGlobalMedalIds) {
          if (MILITARY_MEDAL_BY_ID[id]) this.unlockedGlobal.add(id);
        }
      }
      if (parsed.unitRecords && typeof parsed.unitRecords === 'object') {
        for (const [k, rec] of Object.entries(parsed.unitRecords)) {
          if (rec && typeof rec === 'object' && rec.unitClassId) {
            this.records.set(k, {
              ...rec,
              earnedMedals: Array.isArray(rec.earnedMedals) ? rec.earnedMedals : [],
              honorStatuses: Array.isArray(rec.honorStatuses) ? rec.honorStatuses : [],
              processedEventIds: Array.isArray(rec.processedEventIds)
                ? rec.processedEventIds.slice(-120)
                : [],
            });
          }
        }
      }
      if (typeof parsed.totalHonorsAwarded === 'number') {
        this.totalHonorsAwarded = parsed.totalHonorsAwarded;
      }
    } catch {
      // Ignore corrupt localStorage entries cleanly
    }
  }

  private saveToStorage(): void {
    if (typeof window === 'undefined' || !window.localStorage) return;
    try {
      const payload: PersistedHonorsData = {
        unlockedGlobalMedalIds: Array.from(this.unlockedGlobal),
        unitRecords: Object.fromEntries(this.records.entries()),
        totalHonorsAwarded: this.totalHonorsAwarded,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota issues safely
    }
  }

  public subscribeAwards(listener: AwardListener): () => void {
    this.awardListeners.add(listener);
    return () => this.awardListeners.delete(listener);
  }

  public subscribeSnapshot(listener: SnapshotListener): () => void {
    this.snapshotListeners.add(listener);
    return () => this.snapshotListeners.delete(listener);
  }

  private emitSnapshot(): void {
    const snap = this.getSnapshot();
    for (const cb of this.snapshotListeners) {
      cb(snap);
    }
  }

  public getOrCreateUnitRecord(
    unitKey: string,
    unitClassId: UnitClassId,
    factionId: FactionId,
  ): UnitCombatRecord {
    const existing = this.records.get(unitKey);
    if (existing) return existing;
    const tpl = UNIT_TEMPLATES[unitClassId];
    const fresh: UnitCombatRecord = {
      unitKey,
      unitClassId,
      unitNameTh: tpl?.name ?? String(unitClassId),
      factionId,
      kills: 0,
      assists: 0,
      survivalTimeSec: 0,
      structuresDestroyed: 0,
      defensiveKills: 0,
      abilitiesUsed: 0,
      victories: 0,
      veterancyRank: 0,
      earnedMedals: [],
      honorStatuses: [],
      processedEventIds: [],
      lastUpdatedAt: new Date().toISOString(),
    };
    this.records.set(unitKey, fresh);
    return fresh;
  }

  public getUnitRecord(unitKey: string): UnitCombatRecord | null {
    return this.records.get(unitKey) ?? null;
  }

  /**
   * Records a combat event for a unit with strict eventId deduplication,
   * updates Honor Statuses, evaluates faction-specific medals, and returns
   * any newly awarded notifications.
   */
  public recordUnitCombatProgress(params: {
    eventId: string;
    unitKey: string;
    unitClassId: UnitClassId;
    factionId: FactionId;
    killsDelta?: number;
    assistsDelta?: number;
    survivalTimeSec?: number;
    structuresDestroyedDelta?: number;
    defensiveKillsDelta?: number;
    abilitiesUsedDelta?: number;
    victoriesDelta?: number;
    veterancyRank?: number;
  }): { record: UnitCombatRecord; newlyAwarded: MedalAwardNotification[] } {
    const rec = this.getOrCreateUnitRecord(params.unitKey, params.unitClassId, params.factionId);
    if (rec.processedEventIds.includes(params.eventId)) {
      return { record: rec, newlyAwarded: [] };
    }

    rec.processedEventIds.push(params.eventId);
    if (rec.processedEventIds.length > 140) {
      rec.processedEventIds = rec.processedEventIds.slice(-140);
    }

    if (params.killsDelta) rec.kills += params.killsDelta;
    if (params.assistsDelta) rec.assists += params.assistsDelta;
    if (params.structuresDestroyedDelta) rec.structuresDestroyed += params.structuresDestroyedDelta;
    if (params.defensiveKillsDelta) rec.defensiveKills += params.defensiveKillsDelta;
    if (params.abilitiesUsedDelta) rec.abilitiesUsed += params.abilitiesUsedDelta;
    if (params.victoriesDelta) rec.victories += params.victoriesDelta;
    if (typeof params.survivalTimeSec === 'number') {
      rec.survivalTimeSec = Math.max(rec.survivalTimeSec, Math.floor(params.survivalTimeSec));
    }
    if (typeof params.veterancyRank === 'number') {
      rec.veterancyRank = Math.max(rec.veterancyRank, params.veterancyRank);
    }
    rec.lastUpdatedAt = new Date().toISOString();

    const factionMedals = getMedalsForFaction(rec.factionId);
    const ownedIds = new Set(rec.earnedMedals.map((m) => m.medalId));
    const newlyAwarded: MedalAwardNotification[] = [];

    for (const medal of factionMedals) {
      if (ownedIds.has(medal.id)) continue;
      if (!this.checkConditionMet(rec, medal)) continue;

      const awardedAt = new Date().toISOString();
      const summaryTh = `${rec.unitNameTh} บรรลุเงื่อนไข: ${medal.unlockCondition.labelTh}`;
      rec.earnedMedals.push({
        medalId: medal.id,
        awardedAt,
        achievementSummaryTh: summaryTh,
      });
      ownedIds.add(medal.id);
      this.unlockedGlobal.add(medal.id);
      this.totalHonorsAwarded += 1;

      const notif: MedalAwardNotification = {
        notificationId: `${params.eventId}::${medal.id}`,
        medal,
        unitKey: rec.unitKey,
        unitClassId: rec.unitClassId,
        unitNameTh: rec.unitNameTh,
        factionId: rec.factionId,
        awardedAt,
        summaryTh,
      };
      newlyAwarded.push(notif);
    }

    rec.honorStatuses = evaluateUnitHonorStatuses(rec);
    this.saveToStorage();
    this.emitSnapshot();

    for (const notif of newlyAwarded) {
      for (const listener of this.awardListeners) {
        listener(notif);
      }
    }

    return { record: rec, newlyAwarded };
  }

  private checkConditionMet(rec: UnitCombatRecord, medal: MilitaryMedalDefinition): boolean {
    const { metric, threshold } = medal.unlockCondition;
    switch (metric) {
      case 'kills':
        return rec.kills >= threshold;
      case 'assists':
        return rec.assists >= threshold;
      case 'survival_sec':
        return rec.survivalTimeSec >= threshold;
      case 'structures_destroyed':
        return rec.structuresDestroyed >= threshold;
      case 'defensive_kills':
        return rec.defensiveKills >= threshold;
      case 'abilities_used':
        return rec.abilitiesUsed >= threshold;
      case 'victories':
        return rec.victories >= threshold;
      case 'veterancy_rank':
        return rec.veterancyRank >= threshold;
      default:
        return false;
    }
  }

  public getSnapshot(): MilitaryHonorsSnapshot {
    const allRecords = Array.from(this.records.values()).sort(
      (a, b) => b.earnedMedals.length - a.earnedMedals.length || b.kills - a.kills,
    );
    const warHeroes = allRecords
      .filter((r) => r.earnedMedals.length > 0 || r.kills >= 2)
      .slice(0, 12);
    const legendaryUnits = allRecords
      .filter((r) => r.honorStatuses.includes('legendary') || r.earnedMedals.length >= 3)
      .slice(0, 12);

    const factionUnlockCounts = {
      [FactionId.NovaAlliance]: { unlocked: 0, total: 0 },
      [FactionId.IronLegion]: { unlocked: 0, total: 0 },
      [FactionId.PhantomOrder]: { unlocked: 0, total: 0 },
      [FactionId.CrystalSyndicate]: { unlocked: 0, total: 0 },
    };

    for (const medal of MILITARY_MEDALS_25) {
      factionUnlockCounts[medal.factionId].total += 1;
      if (this.unlockedGlobal.has(medal.id)) {
        factionUnlockCounts[medal.factionId].unlocked += 1;
      }
    }

    return {
      unlockedGlobalMedalIds: Array.from(this.unlockedGlobal),
      totalMedals: MILITARY_MEDALS_25.length,
      unlockedCount: this.unlockedGlobal.size,
      unitRecords: allRecords,
      warHeroes,
      legendaryUnits,
      factionUnlockCounts,
      totalHonorsAwarded: this.totalHonorsAwarded,
    };
  }

  public resetAllHonors(): void {
    this.unlockedGlobal.clear();
    this.records.clear();
    this.totalHonorsAwarded = 0;
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(STORAGE_KEY);
    }
    this.emitSnapshot();
  }
}

export const militaryHonorsManager = new MilitaryHonorsManager();

export interface Ue5MedalDataTableRow {
  Medal_ID: string;
  Faction_ID: string;
  Medal_Name_TH: string;
  Medal_Name_EN: string;
  Rarity: MedalRarity;
  Bonus_Percent: number;
  Attribute: MedalBonusAttribute;
  Unlock_Metric: MedalUnlockMetric;
  Unlock_Threshold: number;
  Mesh_Shape: MedalShape3D;
  Roughness: number;
  Metalness: number;
}

export function exportUe5MilitaryHonorsDataTable(): Ue5MedalDataTableRow[] {
  return MILITARY_MEDALS_25.map((m) => ({
    Medal_ID: m.id,
    Faction_ID: FACTION_HONOR_SPECIALIZATIONS[m.factionId].factionNameEn,
    Medal_Name_TH: m.nameTh,
    Medal_Name_EN: m.nameEn,
    Rarity: m.rarity,
    Bonus_Percent: Math.round(m.bonusPct * 100),
    Attribute: m.attribute,
    Unlock_Metric: m.unlockCondition.metric,
    Unlock_Threshold: m.unlockCondition.threshold,
    Mesh_Shape: m.design.shape,
    Roughness: m.design.roughness,
    Metalness: m.design.metalness,
  }));
}
