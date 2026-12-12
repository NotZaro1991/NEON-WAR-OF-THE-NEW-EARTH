import {
  AchievementsSnapshot,
  CareerCombatStats,
  MedalTier,
} from './achievements';
import { FactionId } from './factions';
import { MilitaryHonorsSnapshot } from './militaryHonors';
import { AiDifficulty, GameModeId, MatchOutcome } from '../simulation/types';

export type CollectionRarity = 'common' | 'rare' | 'epic' | 'legendary';

export type CommanderAnimationState =
  | 'idle'
  | 'breathing'
  | 'victory'
  | 'presentation';

export type FactionHallTabId =
  | 'overview'
  | 'commander'
  | 'collection'
  | 'medals'
  | 'war_map'
  | 'trophies'
  | 'archive';

export type TrophyCategoryId =
  | 'major_battle'
  | 'campaign_award'
  | 'rare_collectible'
  | 'commander_achievement'
  | 'special_artifact';

export type TrophyMeshShape =
  | 'obelisk'
  | 'crown'
  | 'blade'
  | 'core'
  | 'laurel'
  | 'warhead'
  | 'citadel'
  | 'globe';

export interface FactionHallTheme {
  primaryHex: string;
  secondaryHex: string;
  accentHex: string;
  glowHex: string;
  surfaceBg: string;
  panelBg: string;
  borderHex: string;
  fogHex: string;
  floorHex: string;
  metalHex: string;
  particleHex: string;
}

export interface FactionHallConfig {
  factionId: FactionId;
  orderIndex: number;
  code: string;
  nameEn: string;
  nameTh: string;
  commanderNameEn: string;
  commanderNameTh: string;
  commanderTitleTh: string;
  commanderPortraitPath: string;
  commanderBioTh: string;
  commanderQuoteTh: string;
  architectureNameEn: string;
  architectureNameTh: string;
  architectureDescriptionTh: string;
  themeSummaryEn: string;
  themeSummaryTh: string;
  collectionRange: [number, number];
  homeSectorNameTh: string;
  homeSectorCoords: { lat: number; lon: number };
  theme: FactionHallTheme;
  commanderRig: {
    armorPrimaryHex: string;
    armorSecondaryHex: string;
    trimHex: string;
    visorHex: string;
    capeHex: string;
    emblemStyle: 'iron_crest' | 'neo_visor' | 'titan_crown' | 'void_halo';
    weaponStyle: 'warhammer' | 'ion_rifle' | 'imperial_halberd' | 'void_staff';
    silhouetteScale: number;
  };
  hallLoreSummaryTh: string;
  doctrinalPillarsTh: string[];
}

export interface CollectionUnlockRule {
  kind: 'starter' | 'stat_threshold' | 'faction_victory' | 'medals_unlocked';
  statKey?: keyof CareerCombatStats;
  target?: number;
  factionId?: FactionId;
}

export interface CollectionImageItem {
  assetId: string;
  index: number;
  factionId: FactionId;
  imagePath: string;
  titleTh: string;
  titleEn: string;
  descriptionTh: string;
  rarity: CollectionRarity;
  frameStyleTh: string;
  unlockConditionTh: string;
  unlockRule: CollectionUnlockRule;
}

export interface MilitaryTrophyItem {
  trophyId: string;
  titleTh: string;
  titleEn: string;
  category: TrophyCategoryId;
  categoryLabelTh: string;
  factionAffinity: FactionId | 'ALL_FACTIONS';
  tier: MedalTier;
  meshShape: TrophyMeshShape;
  descriptionTh: string;
  unlockConditionTh: string;
  evaluateProgress: (
    achievements: AchievementsSnapshot,
    honors: MilitaryHonorsSnapshot,
    unlockedCollectionCount: number,
  ) => { current: number; target: number; unlocked: boolean };
}

export interface BattleArchiveRecord {
  matchId: string;
  timestamp: number;
  playerFactionId: FactionId;
  outcome: MatchOutcome;
  mode: GameModeId;
  mapName: string;
  difficulty: AiDifficulty;
  teamCount: number;
  durationSec: number;
  kills: number;
  buildingsDestroyed: number;
  crystalsHarvested: number;
  sectorLat: number;
  sectorLon: number;
}

export interface WarMapBattleMarker {
  id: string;
  lat: number;
  lon: number;
  factionId: FactionId;
  labelTh: string;
  detailTh: string;
  outcome: 'victory' | 'defeat' | 'campaign';
  timestamp: number;
}

export interface FactionHallUnlockNotification {
  id: string;
  kind: 'collection' | 'trophy';
  titleTh: string;
  subtitleTh: string;
  factionId: FactionId | 'ALL_FACTIONS';
  rarityOrTier: string;
  timestamp: number;
}

export interface FactionHallSavePayload {
  schemaVersion: number;
  updatedAt: number;
  unlockedAssetIds: string[];
  pinnedGalleryByFaction: Record<FactionId, string[]>;
  battleArchive: BattleArchiveRecord[];
  seenAssetIds: string[];
  checksum: string;
}

export interface FactionHallSnapshot {
  unlockedAssetIds: string[];
  pinnedGalleryByFaction: Record<FactionId, string[]>;
  battleArchive: BattleArchiveRecord[];
  seenAssetIds: string[];
  unlockedCount: number;
  totalCount: number;
  checksumValid: boolean;
  recoveredFromBackup: boolean;
}

export interface Ue5ClassBlueprintSpec {
  className: string;
  parentClass: string;
  moduleRole: string;
  responsibilityTh: string;
  keyProperties: string[];
}

export const CANONICAL_FACTION_ORDER: FactionId[] = [
  FactionId.IronLegion,
  FactionId.NovaAlliance,
  FactionId.CrystalSyndicate,
  FactionId.PhantomOrder,
];

export const FACTION_HALL_CONFIGS: Record<FactionId, FactionHallConfig> = {
  [FactionId.IronLegion]: {
    factionId: FactionId.IronLegion,
    orderIndex: 1,
    code: 'FACTION 01',
    nameEn: 'IRON REIGN',
    nameTh: 'จักรวรรดิเหล็กกล้า ไอรอนเรน',
    commanderNameEn: 'Marshal Draco Ironclaw',
    commanderNameTh: 'จอมพล เดรโก ไอรอนคลอว์',
    commanderTitleTh: 'ผู้บัญชาการสูงสุดแห่งเตาหลอมสงคราม',
    commanderPortraitPath: '/assets/aistudio/IRON_REIGN_5178005f.png',
    commanderBioTh:
      'ขุนศึกเหล็กผู้ผ่านสมรภูมินับร้อยและสร้างป้อมอุตสาหกรรมขนาดมหึมาบนดาวเถ้าภูเขาไฟ ยึดมั่นในอำนาจการยิงทำลายล้าง ปืนใหญ่ปิดล้อม และเกราะหนักที่ไม่มีวันพังทลาย',
    commanderQuoteTh:
      'เหล็กกล้าไม่เคยอ่อนข้อ และกองทัพไอรอนเรนจะบดขยี้ทุกแนวป้องกันให้เป็นเถ้าถ่าน',
    architectureNameEn: 'Industrial Iron Fortress',
    architectureNameTh: 'ป้อมปราการเหล็กกล้าอุตสาหกรรม',
    architectureDescriptionTh:
      'โถงบัญชาการเหล็กหล่อขนาดยักษ์ เสาเหล็กเสริมโครงถัก พลังงานความร้อนสีแดงเพลิงจากเตาหลอมใต้พื้น และธงตราอสูรเหล็กประจำกองทัพ',
    themeSummaryEn: 'Black Steel · Red Energy · Heavy Industrial',
    themeSummaryTh: 'เหล็กดำ · พลังงานแดงเพลิง · อุตสาหกรรมหนัก',
    collectionRange: [1, 10],
    homeSectorNameTh: 'ป้อมเตาหลอมวัลแคน-ไพรม์',
    homeSectorCoords: { lat: 24, lon: -42 },
    theme: {
      primaryHex: '#dc2626',
      secondaryHex: '#f97316',
      accentHex: '#f87171',
      glowHex: '#ef4444',
      surfaceBg: '#0b0c10',
      panelBg: '#14161d',
      borderHex: 'rgba(239, 68, 68, 0.36)',
      fogHex: '#130b0d',
      floorHex: '#1a181c',
      metalHex: '#2b2d34',
      particleHex: '#fb7185',
    },
    commanderRig: {
      armorPrimaryHex: '#242730',
      armorSecondaryHex: '#464a57',
      trimHex: '#b45309',
      visorHex: '#ef4444',
      capeHex: '#881337',
      emblemStyle: 'iron_crest',
      weaponStyle: 'warhammer',
      silhouetteScale: 1.08,
    },
    hallLoreSummaryTh:
      'หอเกียรติยศของไอรอนเรนสร้างขึ้นภายในแกนกลางโรงหลอมยักษ์ ทุกแผ่นภาพสะสมและถ้วยรางวัลถูกสลักลงบนเหล็กกล้าเสริมแกร่งเพื่อจารึกชัยชนะแห่งสงครามทำลายล้าง',
    doctrinalPillarsTh: [
      'อำนาจปืนใหญ่ปิดล้อมระยะไกลและกองเรือประจัญบานหุ้มเกราะ',
      'แนวป้องกันป้อมปราการหลายชั้นพร้อมม่านพลังงานสีเลือด',
      'เครื่องจักรไททันเกราะหนักที่บดขยี้แนวหน้าศัตรูอย่างไม่หยุดยั้ง',
    ],
  },
  [FactionId.NovaAlliance]: {
    factionId: FactionId.NovaAlliance,
    orderIndex: 2,
    code: 'FACTION 02',
    nameEn: 'NEO CORPS',
    nameTh: 'กองทัพนีโอคอร์ปส',
    commanderNameEn: 'Ren Walker',
    commanderNameTh: 'ผู้บัญชาการ เร็น วอล์กเกอร์',
    commanderTitleTh: 'ผู้นำยุทธศาสตร์กองกำลังไซเบอร์-ออร์บิทัล',
    commanderPortraitPath: '/assets/aistudio/NEO_CORPS_376b5578.png',
    commanderBioTh:
      'อัจฉริยะด้านสงครามเครือข่ายและยุทธวิธีผสานกำลังรบสามมิติ ผสานกองทัพหุ่นยนต์อัจฉริยะ เรือรบวงโคจร และหน่วยรบชุดเกราะเอ็กโซสูทเข้าด้วยกันอย่างแม่นยำ',
    commanderQuoteTh:
      'ข้อมูลที่เหนือกว่า เทคโนโลยีที่แม่นยำกว่า คือหลักประกันแห่งชัยชนะของโลกใหม่',
    architectureNameEn: 'Advanced Military Technology Center',
    architectureNameTh: 'ศูนย์เทคโนโลยีการทหารขั้นสูง',
    architectureDescriptionTh:
      'ห้องบัญชาการไทเทเนียมสีเงิน-น้ำเงินนีออน แผงโฮโลแกรมวิเคราะห์ยุทธศาสตร์รอบทิศทาง และวงแหวนพลังงานควอนตัมใจกลางห้องโถง',
    themeSummaryEn: 'Blue Neon · Titanium · Holographic Technology',
    themeSummaryTh: 'ฟ้านีออน · ไทเทเนียม · โฮโลแกรมยุทธวิธี',
    collectionRange: [11, 20],
    homeSectorNameTh: 'สถานีวงโคจรนีโอ-เมโทรโพลิส',
    homeSectorCoords: { lat: 38, lon: 18 },
    theme: {
      primaryHex: '#0ea5e9',
      secondaryHex: '#38bdf8',
      accentHex: '#7dd3fc',
      glowHex: '#0284c7',
      surfaceBg: '#060c18',
      panelBg: '#0c172a',
      borderHex: 'rgba(56, 189, 248, 0.36)',
      fogHex: '#061121',
      floorHex: '#0e1b30',
      metalHex: '#334155',
      particleHex: '#38bdf8',
    },
    commanderRig: {
      armorPrimaryHex: '#1d4ed8',
      armorSecondaryHex: '#334155',
      trimHex: '#f59e0b',
      visorHex: '#38bdf8',
      capeHex: '#1e3a8a',
      emblemStyle: 'neo_visor',
      weaponStyle: 'ion_rifle',
      silhouetteScale: 1.0,
    },
    hallLoreSummaryTh:
      'ศูนย์บัญชาการนีโอคอร์ปสบันทึกข้อมูลสมรภูมิทุกครั้งด้วยระบบวิเคราะห์โฮโลแกรมความละเอียดสูง พร้อมจัดแสดงประวัติการพัฒนาหุ่นรบและกองเรือออร์บิทัลครบวงจร',
    doctrinalPillarsTh: [
      'การประสานงานกองเรือวงโคจร หน่วยสไนเปอร์ไซเบอร์ และหุ่นรบไอออน',
      'เครือข่ายเรดาร์และเทคโนโลยีป้องกันอัตโนมัติความแม่นยำสูง',
      'ความคล่องตัวทางยุทธวิธีและอำนาจการยิงที่ตอบสนองทันทีทุกแนวรบ',
    ],
  },
  [FactionId.CrystalSyndicate]: {
    factionId: FactionId.CrystalSyndicate,
    orderIndex: 3,
    code: 'FACTION 03',
    nameEn: 'TITAN FEDERATION',
    nameTh: 'สหพันธ์จักรวรรดิไททัน',
    commanderNameEn: 'Aurora Titan',
    commanderNameTh: 'จอมทัพหญิง ออโรร่า ไททัน',
    commanderTitleTh: 'จักรพรรดินีผู้พิทักษ์แกนพลังงานแอมบริออน',
    commanderPortraitPath: '/assets/aistudio/TITAN_FEDERATION_fa1e6fd3.png',
    commanderBioTh:
      'ผู้นำสูงสุดแห่งสหพันธ์ไททัน ผู้ผสานสถาปัตยกรรมวิหารทองคำเข้ากับเทคโนโลยีคริสตัลแอมบริออนบริสุทธิ์ สร้างม่านพลังอิจิสและมหาวิหารรบเคลื่อนที่ที่ยิ่งใหญ่ที่สุดในจักรวาล',
    commanderQuoteTh:
      'แสงแห่งคริสตัลและเกียรติยศแห่งสหพันธ์ จะส่องนำความสงบสุขสู่ดวงดาวทั้งปวง',
    architectureNameEn: 'Crystal Imperial Palace',
    architectureNameTh: 'พระราชวังคริสตัลจักรวรรดิ',
    architectureDescriptionTh:
      'มหาวิหารหินอ่อนขาวประดับทองคำบริสุทธิ์ เสาคริสตัลเรืองแสงสีฟ้า-มรกต และแท่นเกียรติยศจักรวรรดิกลางโถงพระราชวัง',
    themeSummaryEn: 'White · Gold · Blue Crystal',
    themeSummaryTh: 'หินอ่อนขาว · ทองคำจักรวรรดิ · คริสตัลฟ้ามรกต',
    collectionRange: [21, 30],
    homeSectorNameTh: 'นครจักรวรรดิออโรร่า-ซิทาเดล',
    homeSectorCoords: { lat: -14, lon: 66 },
    theme: {
      primaryHex: '#eab308',
      secondaryHex: '#38bdf8',
      accentHex: '#fde047',
      glowHex: '#10b981',
      surfaceBg: '#0c101a',
      panelBg: '#151b2a',
      borderHex: 'rgba(234, 179, 8, 0.42)',
      fogHex: '#101522',
      floorHex: '#1e2436',
      metalHex: '#d4af37',
      particleHex: '#fde68a',
    },
    commanderRig: {
      armorPrimaryHex: '#e2e8f0',
      armorSecondaryHex: '#d4af37',
      trimHex: '#facc15',
      visorHex: '#34d399',
      capeHex: '#1e293b',
      emblemStyle: 'titan_crown',
      weaponStyle: 'imperial_halberd',
      silhouetteScale: 1.02,
    },
    hallLoreSummaryTh:
      'พระราชวังคริสตัลจักรวรรดิเป็นทั้งศูนย์บัญชาการสูงสุดและหอประวัติศาสตร์ศักดิ์สิทธิ์ เก็บรักษาบันทึกการก่อตั้งสหพันธ์ กองเรือวิหารอวกาศ และมหาหุ่นรบไททัน',
    doctrinalPillarsTh: [
      'เกราะสนามพลังคริสตัลและแนวโล่ฟาแลงซ์ที่แข็งแกร่งไร้เทียมทาน',
      'มหาหุ่นรบไททันและเรือประจัญบานวิหารพลังงานแอมบริออน',
      'การควบคุมทรัพยากรคริสตัลและอำนาจการยิงลำแสงพลังงานบริสุทธิ์',
    ],
  },
  [FactionId.PhantomOrder]: {
    factionId: FactionId.PhantomOrder,
    orderIndex: 4,
    code: 'FACTION 04',
    nameEn: 'VOID SYNDICATE',
    nameTh: 'องค์กรเงา วอยด์ซินดิเคต',
    commanderNameEn: 'Nox Eclipse',
    commanderNameTh: 'ราชินีแห่งเงา น็อกซ์ เอคลิปส์',
    commanderTitleTh: 'เจ้าผู้ครองมิติสุริยุปราคาและพลังงานวอยด์',
    commanderPortraitPath: '/assets/aistudio/VOID_SYNDICATE_510e10a6.png',
    commanderBioTh:
      'ผู้นำลึกลับผู้เชี่ยวชาญเทคโนโลยีบิดเบือนกาลอวกาศ ประตูวาร์ปมิติ และหน่วยลอบสังหารไร้เงา เปลี่ยนความมืดของเอกภพให้กลายเป็นอาวุธทำลายล้างที่ศัตรูไม่อาจคาดเดา',
    commanderQuoteTh:
      'เมื่อแสงสุดท้ายดับลง เงาแห่งวอยด์จะเป็นผู้กำหนดชะตากรรมของสมรภูมินี้',
    architectureNameEn: 'Void Shadow Fortress',
    architectureNameTh: 'ป้อมปราการเงาแห่งความว่างเปล่า',
    architectureDescriptionTh:
      'วิหารออบซิเดียนสีดำสนิท ซุ้มประตูโค้งโกธิคแห่งความมืด วงแหวนสุริยุปราคาพลังงานสีม่วงคอสมิก และผลึกวอยด์ลอยตัวรอบห้องโถง',
    themeSummaryEn: 'Black · Purple · Cosmic Energy',
    themeSummaryTh: 'ออบซิเดียนดำ · ม่วงคอสมิก · พลังงานวอยด์',
    collectionRange: [31, 40],
    homeSectorNameTh: 'วิหารสุริยุปราคา ออบซิเดียน-ไนน์',
    homeSectorCoords: { lat: -36, lon: -118 },
    theme: {
      primaryHex: '#a855f7',
      secondaryHex: '#ec4899',
      accentHex: '#d8b4fe',
      glowHex: '#9333ea',
      surfaceBg: '#090612',
      panelBg: '#140d24',
      borderHex: 'rgba(168, 85, 247, 0.42)',
      fogHex: '#0d0718',
      floorHex: '#171029',
      metalHex: '#2e1d49',
      particleHex: '#c084fc',
    },
    commanderRig: {
      armorPrimaryHex: '#181026',
      armorSecondaryHex: '#4c1d95',
      trimHex: '#c084fc',
      visorHex: '#e879f9',
      capeHex: '#2e1065',
      emblemStyle: 'void_halo',
      weaponStyle: 'void_staff',
      silhouetteScale: 1.0,
    },
    hallLoreSummaryTh:
      'ป้อมปราการเงาลอยตัวอยู่ในรอยแยกมิติ บันทึกทุกการเปิดประตูวาร์ป การซุ่มโจมตีในความมืด และพิธีปลุกพลังสุริยุปราคาของกองทัพวอยด์ซินดิเคต',
    doctrinalPillarsTh: [
      'การเปิดประตูวาร์ปข้ามมิติเพื่อส่งกองเรือเงาเข้าตีจุดอ่อนศัตรู',
      'หน่วยลอบสังหารล่องหนและหุ่นรบแมงมุมเงาความเร็วสูง',
      'อาวุธพลังงานซิงกูลาริตี้ที่ดูดกลืนและทำลายโครงสร้างฐานทัพศัตรู',
    ],
  },
};

/**
 * All 40 canonical attached artwork assets mapped strictly to their 4 factions:
 * 01-10: IRON REIGN | 11-20: NEO CORPS | 21-30: TITAN FEDERATION | 31-40: VOID SYNDICATE
 */
export const COLLECTION_GALLERY_ITEMS: CollectionImageItem[] = [
  // ======================== FACTION 01: IRON REIGN (01 - 10) ========================
  {
    assetId: 'COL_01',
    index: 1,
    factionId: FactionId.IronLegion,
    imagePath: '/assets/aistudio/1_0e09d9d2.webp',
    titleTh: 'ห้องยุทธการเหล็กกล้าไอรอนเรน',
    titleEn: 'Iron Reign High Command War Room',
    descriptionTh:
      'จอมพลเดรโกและคณะเสนาธิการวางแผนการรบเหนือโต๊ะโฮโลแกรมสีเลือด ภายในหอบัญชาการที่มองเห็นโรงหลอมและกองเรือรบเหนือขอบฟ้า',
    rarity: 'common',
    frameStyleTh: 'กรอบเหล็กหล่อรมดำตอกหมุด',
    unlockConditionTh: 'ภาพประจำหอเกียรติยศ (ปลดล็อกเริ่มต้น)',
    unlockRule: { kind: 'starter' },
  },
  {
    assetId: 'COL_02',
    index: 2,
    factionId: FactionId.IronLegion,
    imagePath: '/assets/aistudio/2_5ff92319.webp',
    titleTh: 'ป้อมปราการเตาหลอมวัลแคน',
    titleEn: 'Vulcan Smelter Fortress',
    descriptionTh:
      'ฐานอุตสาหกรรมหนักกลางหุบเขาลาวา แหล่งผลิตเหล็กกล้าเสริมแกร่งและพลังงานความร้อนให้กองทัพไอรอนเรนทั้งระบบดาว',
    rarity: 'common',
    frameStyleTh: 'กรอบเหล็กหล่อรมดำตอกหมุด',
    unlockConditionTh: 'ภาพประจำหอเกียรติยศ (ปลดล็อกเริ่มต้น)',
    unlockRule: { kind: 'starter' },
  },
  {
    assetId: 'COL_03',
    index: 3,
    factionId: FactionId.IronLegion,
    imagePath: '/assets/aistudio/3_120c208b.webp',
    titleTh: 'จอมพลเดรโก นำทัพค้อนเพลิง',
    titleEn: 'Marshal Draco — Molten Warhammer Vanguard',
    descriptionTh:
      'จอมพลเดรโก ไอรอนคลอว์ กวัดแกว่งค้อนศึกพลังงานความร้อนนำขบวนกองพันเหล็กกล้าฝ่าทะเลไฟเข้าตีแนวรบศัตรู',
    rarity: 'rare',
    frameStyleTh: 'กรอบเหล็กแดงเพลิงสลักตราอสูร',
    unlockConditionTh: 'สังหารยูนิตศัตรูสะสมครบ 10 ยูนิต',
    unlockRule: { kind: 'stat_threshold', statKey: 'totalKills', target: 10 },
  },
  {
    assetId: 'COL_04',
    index: 4,
    factionId: FactionId.IronLegion,
    imagePath: '/assets/aistudio/4_321bd7f2.webp',
    titleTh: 'กองเรือประจัญบานเหล็กเหินฟ้า',
    titleEn: 'Iron Dreadnought Sky Armada',
    descriptionTh:
      'เรือประจัญบานหุ้มเกราะหนักและฝูงกันชิปไอรอนเรนพุ่งทะยานเหนือสมรภูมิเพื่อระดมยิงปูพรมจากน่านฟ้า',
    rarity: 'rare',
    frameStyleTh: 'กรอบเหล็กแดงเพลิงสลักตราอสูร',
    unlockConditionTh: 'สร้างโครงสร้างฐานทัพสะสมครบ 8 แห่ง',
    unlockRule: { kind: 'stat_threshold', statKey: 'buildingsConstructed', target: 8 },
  },
  {
    assetId: 'COL_05',
    index: 5,
    factionId: FactionId.IronLegion,
    imagePath: '/assets/aistudio/5_846883d9.webp',
    titleTh: 'มหาปืนใหญ่ตีนตะขาบทำลายล้าง',
    titleEn: 'Colossal Siege Rail-Howitzer',
    descriptionTh:
      'ป้อมปืนใหญ่ตีนตะขาบขนาดมหึมาที่ออกแบบมาเพื่อทลายกำแพงป้อมปราการและศูนย์บัญชาการศัตรูจากระยะไกล',
    rarity: 'rare',
    frameStyleTh: 'กรอบเหล็กแดงเพลิงสลักตราอสูร',
    unlockConditionTh: 'ทำลายสิ่งปลูกสร้างศัตรูสะสมครบ 5 แห่ง',
    unlockRule: { kind: 'stat_threshold', statKey: 'buildingsDestroyed', target: 5 },
  },
  {
    assetId: 'COL_06',
    index: 6,
    factionId: FactionId.IronLegion,
    imagePath: '/assets/aistudio/6_acf09c24.webp',
    titleTh: 'หน่วยจั๊กเกอร์นอตและแมงมุมเหล็ก',
    titleEn: 'Rotary Juggernaut & Siege Spider',
    descriptionTh:
      'ขบวนหุ่นรบปืนกลหนักโรตารี่และหุ่นแมงมุมเกราะหนาเคลื่อนพลกลางพายุฝุ่นพร้อมกวาดล้างแนวรับศัตรู',
    rarity: 'epic',
    frameStyleTh: 'กรอบอัลลอยไททันเสริมลายเพลิง',
    unlockConditionTh: 'ฝึกฝนยูนิตสะสมครบ 25 ยูนิต',
    unlockRule: { kind: 'stat_threshold', statKey: 'unitsTrained', target: 25 },
  },
  {
    assetId: 'COL_07',
    index: 7,
    factionId: FactionId.IronLegion,
    imagePath: '/assets/aistudio/7_1270c8e8.webp',
    titleTh: 'กำแพงบาสติออนใต้แสงจันทร์สีเลือด',
    titleEn: 'Blood Moon Bastion Barrier',
    descriptionTh:
      'แนวกำแพงป้อมปราการม่านพลังงานสีแดงและป้อมปืนอัตโนมัติของไอรอนเรนตั้งตระหง่านต้านการบุกยามค่ำคืน',
    rarity: 'epic',
    frameStyleTh: 'กรอบอัลลอยไททันเสริมลายเพลิง',
    unlockConditionTh: 'สร้างโครงสร้างป้องกันฐานสะสมครบ 6 แห่ง',
    unlockRule: { kind: 'stat_threshold', statKey: 'defenseStructuresBuilt', target: 6 },
  },
  {
    assetId: 'COL_08',
    index: 8,
    factionId: FactionId.IronLegion,
    imagePath: '/assets/aistudio/8_8314e54e.webp',
    titleTh: 'โรงหลอมประกอบมหาหุ่นรบไททัน',
    titleEn: 'Molten Titan Assembly Foundry',
    descriptionTh:
      'สายพานการผลิตหุ่นรบยักษ์และรถถังหุ้มเกราะภายในโรงงานหลอมโลหะใต้พิภพที่ทำงานตลอด 24 ชั่วโมง',
    rarity: 'epic',
    frameStyleTh: 'กรอบอัลลอยไททันเสริมลายเพลิง',
    unlockConditionTh: 'เก็บเกี่ยวคริสตัลแอมบริออนสะสมครบ 2,500 หน่วย',
    unlockRule: { kind: 'stat_threshold', statKey: 'crystalsHarvested', target: 2500 },
  },
  {
    assetId: 'COL_09',
    index: 9,
    factionId: FactionId.IronLegion,
    imagePath: '/assets/aistudio/9_09909630.webp',
    titleTh: 'คำสั่งระดมยิงป้อมปราการเหล็ก',
    titleEn: 'Fortress Rampart Artillery Salvo',
    descriptionTh:
      'จอมพลเดรโกสั่งการระดมยิงปืนใหญ่และจรวดทำลายล้างจากเชิงเทินป้อมปราการเพื่อปิดฉากสมรภูมิ',
    rarity: 'legendary',
    frameStyleTh: 'กรอบทองแดง-เหล็กกล้าเกียรติยศสูงสุด',
    unlockConditionTh: 'คว้าชัยชนะในสมรภูมิด้วยฝ่าย IRON REIGN',
    unlockRule: { kind: 'faction_victory', factionId: FactionId.IronLegion },
  },
  {
    assetId: 'COL_10',
    index: 10,
    factionId: FactionId.IronLegion,
    imagePath: '/assets/aistudio/10_20dc0e0d.webp',
    titleTh: 'ไททันดาบเลื่อยปืนใหญ่คู่',
    titleEn: 'Iron Reign Chainsword Colossus',
    descriptionTh:
      'สุดยอดจักรกลสงครามของจักรวรรดิเหล็กกล้า ติดตั้งปืนใหญ่พลาสมาคู่และดาบเลื่อยความร้อนสูงสำหรับบดขยี้ฐานทัพศัตรู',
    rarity: 'legendary',
    frameStyleTh: 'กรอบทองแดง-เหล็กกล้าเกียรติยศสูงสุด',
    unlockConditionTh: 'ทำลายหุ่นรบยักษ์หรือยานเกราะศัตรูสะสมครบ 15 ยูนิต',
    unlockRule: { kind: 'stat_threshold', statKey: 'vehiclesDestroyed', target: 15 },
  },

  // ======================== FACTION 02: NEO CORPS (11 - 20) ========================
  {
    assetId: 'COL_11',
    index: 11,
    factionId: FactionId.NovaAlliance,
    imagePath: '/assets/aistudio/11_9daad79d.webp',
    titleTh: 'สะพานบัญชาการวงโคจรของเร็น วอล์กเกอร์',
    titleEn: 'Ren Walker — Orbital Command Bridge',
    descriptionTh:
      'ผู้บัญชาการ เร็น วอล์กเกอร์ ควบคุมกองเรือวงโคจรและแผนที่ยุทธศาสตร์โฮโลแกรมเหนือดาวเคราะห์โลกใหม่',
    rarity: 'common',
    frameStyleTh: 'กรอบไทเทเนียมตัดแสงฟ้านีออน',
    unlockConditionTh: 'ภาพประจำหอเกียรติยศ (ปลดล็อกเริ่มต้น)',
    unlockRule: { kind: 'starter' },
  },
  {
    assetId: 'COL_12',
    index: 12,
    factionId: FactionId.NovaAlliance,
    imagePath: '/assets/aistudio/12_ed2cd253.webp',
    titleTh: 'อู่ต่อเรือรบอวกาศวงโคจร',
    titleEn: 'Orbital Drydock Shipyard',
    descriptionTh:
      'โครงสร้างอู่ต่อเรือขนาดยักษ์เหนือวงแหวนดาวเคราะห์ แหล่งประกอบกองเรือประจัญบานและยานขับไล่ความเร็วสูงของนีโอคอร์ปส',
    rarity: 'common',
    frameStyleTh: 'กรอบไทเทเนียมตัดแสงฟ้านีออน',
    unlockConditionTh: 'ภาพประจำหอเกียรติยศ (ปลดล็อกเริ่มต้น)',
    unlockRule: { kind: 'starter' },
  },
  {
    assetId: 'COL_13',
    index: 13,
    factionId: FactionId.NovaAlliance,
    imagePath: '/assets/aistudio/13_9e32d6ea.webp',
    titleTh: 'ฐานบัญชาการส่วนหน้านีโอคอร์ปส',
    titleEn: 'Neo Corps Forward Command Core',
    descriptionTh:
      'ศูนย์บัญชาการสนามพร้อมเกราะพลังงานและหอเรดาร์ตรวจจับระยะไกล จุดตั้งมั่นหลักในเขตแนวหน้า',
    rarity: 'rare',
    frameStyleTh: 'กรอบโฮโลแกรมควอนตัมขอบเงิน',
    unlockConditionTh: 'สร้างโครงสร้างฐานทัพสะสมครบ 10 แห่ง',
    unlockRule: { kind: 'stat_threshold', statKey: 'buildingsConstructed', target: 10 },
  },
  {
    assetId: 'COL_14',
    index: 14,
    factionId: FactionId.NovaAlliance,
    imagePath: '/assets/aistudio/14_092f305a.webp',
    titleTh: 'หน่วยสไนเปอร์ไซเบอร์เรลกัน',
    titleEn: 'Cyber-Recon Rail Sniper Overwatch',
    descriptionTh:
      'พลซุ่มยิงเกราะไซเบอร์พร้อมกล้องเล็งควอนตัมคอยสอดแนมและปลิดชีพเป้าหมายสำคัญจากยอดตึกสูง',
    rarity: 'rare',
    frameStyleTh: 'กรอบโฮโลแกรมควอนตัมขอบเงิน',
    unlockConditionTh: 'สังหารยูนิตศัตรูสะสมครบ 20 ยูนิต',
    unlockRule: { kind: 'stat_threshold', statKey: 'totalKills', target: 20 },
  },
  {
    assetId: 'COL_15',
    index: 15,
    factionId: FactionId.NovaAlliance,
    imagePath: '/assets/aistudio/15_78880670.webp',
    titleTh: 'ปฏิบัติการจู่โจมผสานกำลังในเขตเมือง',
    titleEn: 'Urban Combined-Arms Assault',
    descriptionTh:
      'หุ่นรบไอออนเดินเท้าเคียงข้างหน่วยโล่พลังงานและทหารราบยุทธวิธี รุกคืบผ่านซากมหานครภายใต้การยิงสนับสนุน',
    rarity: 'rare',
    frameStyleTh: 'กรอบโฮโลแกรมควอนตัมขอบเงิน',
    unlockConditionTh: 'ใช้สกิลยุทธวิธีพิเศษสะสมครบ 3 ครั้ง',
    unlockRule: { kind: 'stat_threshold', statKey: 'abilitiesCast', target: 3 },
  },
  {
    assetId: 'COL_16',
    index: 16,
    factionId: FactionId.NovaAlliance,
    imagePath: '/assets/aistudio/16_fd79a361.webp',
    titleTh: 'ป้อมโดมเทคโนโลยีและกองพลยานยนต์',
    titleEn: 'Domed Tech Citadel & Garrison Review',
    descriptionTh:
      'ศูนย์วิจัยเทคโนโลยีขนาดใหญ่ที่โอบล้อมด้วยกองพลยานเกราะล้ำยุค เตรียมพร้อมออกปฏิบัติการในทุกภูมิประเทศ',
    rarity: 'epic',
    frameStyleTh: 'กรอบไทเทเนียมเลเซอร์เกรดบัญชาการ',
    unlockConditionTh: 'วิจัยเทคโนโลยีสำเร็จสะสมครบ 4 รายการ',
    unlockRule: { kind: 'stat_threshold', statKey: 'techsCompleted', target: 4 },
  },
  {
    assetId: 'COL_17',
    index: 17,
    factionId: FactionId.NovaAlliance,
    imagePath: '/assets/aistudio/17_f1e75abb.webp',
    titleTh: 'หน่วยจู่โจมเวหาวาลคีรีเอ็กโซสูท',
    titleEn: 'Valkyrie Exo-Striker Aerial Deployment',
    descriptionTh:
      'นักรบเจ็ตแพ็กเอ็กโซสูทพุ่งดิ่งจากฟ้าเข้ายึดพื้นที่ยุทธศาสตร์ด้วยความเร็วเหนือการตั้งรับของศัตรู',
    rarity: 'epic',
    frameStyleTh: 'กรอบไทเทเนียมเลเซอร์เกรดบัญชาการ',
    unlockConditionTh: 'เลื่อนยศยูนิตทหารผ่านศึกสะสมครบ 3 ครั้ง',
    unlockRule: { kind: 'stat_threshold', statKey: 'veteranPromotions', target: 3 },
  },
  {
    assetId: 'COL_18',
    index: 18,
    factionId: FactionId.NovaAlliance,
    imagePath: '/assets/aistudio/18_e3039693.webp',
    titleTh: 'เรือรบไอออนยิงสนับสนุนจากวงโคจร',
    titleEn: 'Orbital Ion Battleship Bombardment',
    descriptionTh:
      'เรือประจัญบานชั้นสูงของนีโอคอร์ปสปล่อยลำแสงไอออนความแม่นยำสูงทำลายแนวปืนใหญ่ศัตรูจากชั้นบรรยากาศ',
    rarity: 'epic',
    frameStyleTh: 'กรอบไทเทเนียมเลเซอร์เกรดบัญชาการ',
    unlockConditionTh: 'ทำลายอากาศยานศัตรูสะสมครบ 5 ลำ',
    unlockRule: { kind: 'stat_threshold', statKey: 'aircraftDestroyed', target: 5 },
  },
  {
    assetId: 'COL_19',
    index: 19,
    factionId: FactionId.NovaAlliance,
    imagePath: '/assets/aistudio/19_87038ff9.webp',
    titleTh: 'โรงงานหุ่นยนต์อัตโนมัติในโดมวงโคจร',
    titleEn: 'Orbital Dome Robotics Fabrication Bay',
    descriptionTh:
      'สายการผลิตยานเกราะลอยตัวและหุ่นยนต์รบอัจฉริยะที่ควบคุมด้วยแขนกลและระบบปัญญาประดิษฐ์ความละเอียดสูง',
    rarity: 'legendary',
    frameStyleTh: 'กรอบควอนตัมแพลทินัมแห่งนีโอคอร์ปส',
    unlockConditionTh: 'เก็บเกี่ยวคริสตัลแอมบริออนสะสมครบ 5,000 หน่วย',
    unlockRule: { kind: 'stat_threshold', statKey: 'crystalsHarvested', target: 5000 },
  },
  {
    assetId: 'COL_20',
    index: 20,
    factionId: FactionId.NovaAlliance,
    imagePath: '/assets/aistudio/20_52e62261.webp',
    titleTh: 'ธงชัยแห่งเร็น วอล์กเกอร์ เหนือนีโอมหานคร',
    titleEn: 'Commander Ren Walker — Triumph Banner',
    descriptionTh:
      'ช่วงเวลาแห่งชัยชนะอันยิ่งใหญ่เมื่อผู้บัญชาการ เร็น วอล์กเกอร์ ปักธงนีโอคอร์ปสเหนือยอดหอคอยแห่งโลกใหม่',
    rarity: 'legendary',
    frameStyleTh: 'กรอบควอนตัมแพลทินัมแห่งนีโอคอร์ปส',
    unlockConditionTh: 'คว้าชัยชนะในสมรภูมิด้วยฝ่าย NEO CORPS',
    unlockRule: { kind: 'faction_victory', factionId: FactionId.NovaAlliance },
  },

  // ======================== FACTION 03: TITAN FEDERATION (21 - 30) ========================
  {
    assetId: 'COL_21',
    index: 21,
    factionId: FactionId.CrystalSyndicate,
    imagePath: '/assets/aistudio/21_26af7f70.webp',
    titleTh: 'โถงลูกโลกโฮโลแกรมพระราชวังคริสตัล',
    titleEn: 'Crystal Imperial Palace — Grand Globe Hall',
    descriptionTh:
      'โถงพระราชวังหินอ่อนและทองคำที่จอมทัพหญิงออโรร่าใช้บัญชาการระบบดาวทั้งหมดของสหพันธ์ไททัน',
    rarity: 'common',
    frameStyleTh: 'กรอบทองคำจักรวรรดิประดับคริสตัลฟ้า',
    unlockConditionTh: 'ภาพประจำหอเกียรติยศ (ปลดล็อกเริ่มต้น)',
    unlockRule: { kind: 'starter' },
  },
  {
    assetId: 'COL_22',
    index: 22,
    factionId: FactionId.CrystalSyndicate,
    imagePath: '/assets/aistudio/22_c4a8cf31.webp',
    titleTh: 'ป้อมซิกกูแรตทองคำและแกนแอมบริออน',
    titleEn: 'Golden Ziggurat Citadel & Ambrion Core',
    descriptionTh:
      'มหาป้อมปราการทรงพีระมิดทองคำที่ผสานผลึกแอมบริออนบริสุทธิ์เป็นแหล่งกำเนิดพลังงานไร้ขีดจำกัด',
    rarity: 'common',
    frameStyleTh: 'กรอบทองคำจักรวรรดิประดับคริสตัลฟ้า',
    unlockConditionTh: 'ภาพประจำหอเกียรติยศ (ปลดล็อกเริ่มต้น)',
    unlockRule: { kind: 'starter' },
  },
  {
    assetId: 'COL_23',
    index: 23,
    factionId: FactionId.CrystalSyndicate,
    imagePath: '/assets/aistudio/23_56d8209e.webp',
    titleTh: 'กองเรือมหาวิหารอวกาศแห่งไททัน',
    titleEn: 'Imperial Cathedral Battleship Armada',
    descriptionTh:
      'กองเรือประจัญบานทองคำทรงมหาวิหารเคลื่อนพลเหนือวงโคจรด้วยพลังงานคริสตัลส่องสว่างทั่วอวกาศ',
    rarity: 'rare',
    frameStyleTh: 'กรอบทองคำสลักลายจักรวรรดิ',
    unlockConditionTh: 'เก็บเกี่ยวคริสตัลแอมบริออนสะสมครบ 1,500 หน่วย',
    unlockRule: { kind: 'stat_threshold', statKey: 'crystalsHarvested', target: 1500 },
  },
  {
    assetId: 'COL_24',
    index: 24,
    factionId: FactionId.CrystalSyndicate,
    imagePath: '/assets/aistudio/24_f968521f.webp',
    titleTh: 'แนวโล่โดมอิจิสและป้อมเลเซอร์มรกต',
    titleEn: 'Aegis Shield Wall & Emerald Laser Batteries',
    descriptionTh:
      'กำแพงป้องกันสนามพลังโดมคริสตัลที่สามารถสะท้อนกระสุนหนักพร้อมป้อมเลเซอร์ตอบโต้ทุกทิศทาง',
    rarity: 'rare',
    frameStyleTh: 'กรอบทองคำสลักลายจักรวรรดิ',
    unlockConditionTh: 'ซ่อมแซมโครงสร้างฐานทัพสะสมครบ 3 ครั้ง',
    unlockRule: { kind: 'stat_threshold', statKey: 'structuresRepaired', target: 3 },
  },
  {
    assetId: 'COL_25',
    index: 25,
    factionId: FactionId.CrystalSyndicate,
    imagePath: '/assets/aistudio/25_659a546c.webp',
    titleTh: 'จอมทัพหญิงออโรร่า บนสะพานเรือธง',
    titleEn: 'Aurora Titan — Flagship Orbital Engagement',
    descriptionTh:
      'ออโรร่า ไททัน บัญชาการรบกลางอวกาศด้วยความสงบเยือกเย็นท่ามกลางแสงลำแสงคริสตัลจากกองเรือประจัญบาน',
    rarity: 'rare',
    frameStyleTh: 'กรอบทองคำสลักลายจักรวรรดิ',
    unlockConditionTh: 'วิจัยเทคโนโลยีสำเร็จสะสมครบ 3 รายการ',
    unlockRule: { kind: 'stat_threshold', statKey: 'techsCompleted', target: 3 },
  },
  {
    assetId: 'COL_26',
    index: 26,
    factionId: FactionId.CrystalSyndicate,
    imagePath: '/assets/aistudio/26_c1a6ad0b.webp',
    titleTh: 'กองพันหุ่นรบคริสตัลทองคำรุกคืบ',
    titleEn: 'Golden Crystal Mechs Vanguard',
    descriptionTh:
      'แถวหน้าหุ่นรบเกราะทองคำและทหารโล่พลังงานของสหพันธ์ไททันเคลื่อนทัพเป็นระเบียบดุจกำแพงเหล็กเคลื่อนที่',
    rarity: 'epic',
    frameStyleTh: 'กรอบคริสตัลจักรวรรดิ 24K',
    unlockConditionTh: 'ฝึกฝนยูนิตสะสมครบ 30 ยูนิต',
    unlockRule: { kind: 'stat_threshold', statKey: 'unitsTrained', target: 30 },
  },
  {
    assetId: 'COL_27',
    index: 27,
    factionId: FactionId.CrystalSyndicate,
    imagePath: '/assets/aistudio/27_fcc0b63d.webp',
    titleTh: 'มหาวิหารจักรกลไททันเคลื่อนที่',
    titleEn: 'Colossal Walking Imperial Cathedral Titan',
    descriptionTh:
      'สุดยอดอาวุธสัญลักษณ์แห่งสหพันธ์ไททัน ป้อมปราการเดินได้ขนาดเท่าภูเขาที่แบกมหาปืนใหญ่คริสตัลไว้บนไหล่',
    rarity: 'epic',
    frameStyleTh: 'กรอบคริสตัลจักรวรรดิ 24K',
    unlockConditionTh: 'ทำลายศูนย์บัญชาการศัตรูสะสมครบ 2 แห่ง',
    unlockRule: { kind: 'stat_threshold', statKey: 'commandCoresDestroyed', target: 2 },
  },
  {
    assetId: 'COL_28',
    index: 28,
    factionId: FactionId.CrystalSyndicate,
    imagePath: '/assets/aistudio/28_4e1e4e01.webp',
    titleTh: 'ขบวนโล่ฟาแลงซ์ใต้ลำแสงออร์บิทัล',
    titleEn: 'Imperial Phalanx & Orbital Support Fire',
    descriptionTh:
      'กองกำลังฟาแลงซ์ตั้งแนวรับอย่างมั่นคงขณะกองเรือบนฟ้าระดมยิงลำแสงคริสตัลกวาดล้างข้าศึกเบื้องหน้า',
    rarity: 'epic',
    frameStyleTh: 'กรอบคริสตัลจักรวรรดิ 24K',
    unlockConditionTh: 'ปลดล็อกเหรียญตราเกียรติยศสะสมครบ 8 เหรียญ',
    unlockRule: { kind: 'medals_unlocked', target: 8 },
  },
  {
    assetId: 'COL_29',
    index: 29,
    factionId: FactionId.CrystalSyndicate,
    imagePath: '/assets/aistudio/29_db9bf4c5.webp',
    titleTh: 'ระเบียงจอมทัพและการระดมพลจักรวรรดิ',
    titleEn: 'Imperial Marshal Terrace Mobilization',
    descriptionTh:
      'ฝูงยานลำเลียงและกองพลหุ่นรบจักรวรรดิทยอยออกเดินทางจากลานพระราชวังเพื่อพิทักษ์ดินแดนชายขอบ',
    rarity: 'legendary',
    frameStyleTh: 'กรอบมงกุฎแอมบริออนระดับจักรพรรดินี',
    unlockConditionTh: 'คว้าชัยชนะในสมรภูมิสะสมครบ 3 ครั้ง',
    unlockRule: { kind: 'stat_threshold', statKey: 'victories', target: 3 },
  },
  {
    assetId: 'COL_30',
    index: 30,
    factionId: FactionId.CrystalSyndicate,
    imagePath: '/assets/aistudio/30_5eab5345.webp',
    titleTh: 'พิธีสวนสนามมหาจักรวรรดิออโรร่า ไททัน',
    titleEn: 'Supreme Commander Aurora — Grand Palace Parade',
    descriptionTh:
      'จอมทัพหญิง ออโรร่า ไททัน รับการถวายความเคารพจากกองทัพจักรวรรดินับหมื่นท่ามกลางแสงอาทิตย์และเสาคริสตัลทองคำ',
    rarity: 'legendary',
    frameStyleTh: 'กรอบมงกุฎแอมบริออนระดับจักรพรรดินี',
    unlockConditionTh: 'คว้าชัยชนะในสมรภูมิด้วยฝ่าย TITAN FEDERATION',
    unlockRule: { kind: 'faction_victory', factionId: FactionId.CrystalSyndicate },
  },

  // ======================== FACTION 04: VOID SYNDICATE (31 - 40) ========================
  {
    assetId: 'COL_31',
    index: 31,
    factionId: FactionId.PhantomOrder,
    imagePath: '/assets/aistudio/31_b87ce1bc.webp',
    titleTh: 'เสาโอเบลิสก์ออบซิเดียนและหอคอยวอยด์',
    titleEn: 'Obsidian Void Obelisk & Cosmic Vortex Spire',
    descriptionTh:
      'โครงสร้างหลักสีดำสนิทที่ดูดซับพลังงานคอสมิกจากรอยแยกมิติเพื่อหล่อเลี้ยงป้อมปราการเงาทั้งเครือข่าย',
    rarity: 'common',
    frameStyleTh: 'กรอบออบซิเดียนเรืองแสงม่วงวอยด์',
    unlockConditionTh: 'ภาพประจำหอเกียรติยศ (ปลดล็อกเริ่มต้น)',
    unlockRule: { kind: 'starter' },
  },
  {
    assetId: 'COL_32',
    index: 32,
    factionId: FactionId.PhantomOrder,
    imagePath: '/assets/aistudio/32_cc60c66a.webp',
    titleTh: 'ราชินีแห่งเงา น็อกซ์ เอคลิปส์ และกองเรือสุริยุปราคา',
    titleEn: 'Shadow Queen Nox Eclipse — Black Sun Armada',
    descriptionTh:
      'น็อกซ์ เอคลิปส์ ยืนตระหง่านเบื้องหน้าสุริยุปราคาสีดำขณะกองเรือล่องหนแห่งวอยด์เคลื่อนทัพปกคลุมท้องฟ้า',
    rarity: 'common',
    frameStyleTh: 'กรอบออบซิเดียนเรืองแสงม่วงวอยด์',
    unlockConditionTh: 'ภาพประจำหอเกียรติยศ (ปลดล็อกเริ่มต้น)',
    unlockRule: { kind: 'starter' },
  },
  {
    assetId: 'COL_33',
    index: 33,
    factionId: FactionId.PhantomOrder,
    imagePath: '/assets/aistudio/33_cc8e0a42.webp',
    titleTh: 'พิธีปลุกพลังวิหารสุริยุปราคา',
    titleEn: 'Nox Eclipse — Void Sanctuary Invocation',
    descriptionTh:
      'ราชินีแห่งเงาปลดปล่อยพลังงานวอยด์สีม่วงเข้มภายในวิหารศักดิ์สิทธิ์เพื่อเปิดเส้นทางมิติสู่สมรภูมิ',
    rarity: 'rare',
    frameStyleTh: 'กรอบโกธิคสุริยุปราคาขอบม่วง',
    unlockConditionTh: 'ใช้สกิลยุทธวิธีพิเศษสะสมครบ 5 ครั้ง',
    unlockRule: { kind: 'stat_threshold', statKey: 'abilitiesCast', target: 5 },
  },
  {
    assetId: 'COL_34',
    index: 34,
    factionId: FactionId.PhantomOrder,
    imagePath: '/assets/aistudio/34_adbfa37a.webp',
    titleTh: 'มหาวิหารโกธิคและบ่อพลังงานซิงกูลาริตี้',
    titleEn: 'Gothic Void Cathedral & Singularity Well',
    descriptionTh:
      'แกนกลางพิธีกรรมและวิทยาศาสตร์มืดของวอยด์ซินดิเคต ที่ซึ่งแรงโน้มถ่วงถูกควบคุมเพื่อสร้างอาวุธทำลายล้าง',
    rarity: 'rare',
    frameStyleTh: 'กรอบโกธิคสุริยุปราคาขอบม่วง',
    unlockConditionTh: 'วิจัยเทคโนโลยีสำเร็จสะสมครบ 5 รายการ',
    unlockRule: { kind: 'stat_threshold', statKey: 'techsCompleted', target: 5 },
  },
  {
    assetId: 'COL_35',
    index: 35,
    factionId: FactionId.PhantomOrder,
    imagePath: '/assets/aistudio/35_daaddeb8.webp',
    titleTh: 'ขุนศึกเคียวอเวจีและกองพันเงา',
    titleEn: 'Abyssal Scythe Warlord & Shadow Legion',
    descriptionTh:
      'หน่วยจู่โจมระยะประชิดติดเคียวพลังงานวอยด์ทะลวงแนวหน้าข้าศึกในเสี้ยววินาทีก่อนที่สัญญาณเตือนภัยจะดังขึ้น',
    rarity: 'rare',
    frameStyleTh: 'กรอบโกธิคสุริยุปราคาขอบม่วง',
    unlockConditionTh: 'สังหารยูนิตศัตรูสะสมครบ 35 ยูนิต',
    unlockRule: { kind: 'stat_threshold', statKey: 'totalKills', target: 35 },
  },
  {
    assetId: 'COL_36',
    index: 36,
    factionId: FactionId.PhantomOrder,
    imagePath: '/assets/aistudio/36_a64733e4.webp',
    titleTh: 'ป้อมปราการลอยฟ้าและฝูงยานสกัดกั้นเงา',
    titleEn: 'Floating Cosmic Void Citadel',
    descriptionTh:
      'ป้อมบัญชาการที่ลอยอยู่เหนือก้อนเมฆมืดพร้อมฝูงยานสกัดกั้นความเร็วสูงที่ไร้ร่องรอยบนจอเรดาร์',
    rarity: 'epic',
    frameStyleTh: 'กรอบผลึกคอสมิกไร้เงา',
    unlockConditionTh: 'สำรวจแผนที่สมรภูมิได้สูงสุดอย่างน้อย 60%',
    unlockRule: { kind: 'stat_threshold', statKey: 'maxFogExploredPct', target: 60 },
  },
  {
    assetId: 'COL_37',
    index: 37,
    factionId: FactionId.PhantomOrder,
    imagePath: '/assets/aistudio/37_9a3058f7.webp',
    titleTh: 'มหาอสูรคริสตัลวอยด์ใต้เงาคราส',
    titleEn: 'Void Crystal Behemoth Under Eclipse',
    descriptionTh:
      'หุ่นรบยักษ์พลังงานมืดของวอยด์ซินดิเคตที่ฉีกทำลายรถถังและป้อมปืนศัตรูด้วยลำแสงบิดเบือนมิติ',
    rarity: 'epic',
    frameStyleTh: 'กรอบผลึกคอสมิกไร้เงา',
    unlockConditionTh: 'ทำลายสิ่งปลูกสร้างศัตรูสะสมครบ 12 แห่ง',
    unlockRule: { kind: 'stat_threshold', statKey: 'buildingsDestroyed', target: 12 },
  },
  {
    assetId: 'COL_38',
    index: 38,
    factionId: FactionId.PhantomOrder,
    imagePath: '/assets/aistudio/38_b4be7a5a.webp',
    titleTh: 'ประตูวาร์ปมิติและการปรากฏกายของกองเรือเงา',
    titleEn: 'Dimensional Warp Gate Fleet Emergence',
    descriptionTh:
      'วงแหวนวาร์ปขนาดมหึมาฉีกท้องฟ้าออกเพื่อส่งกองเรือเงาเข้าปิดล้อมดาวเคราะห์เป้าหมายโดยไม่ทันตั้งตัว',
    rarity: 'epic',
    frameStyleTh: 'กรอบผลึกคอสมิกไร้เงา',
    unlockConditionTh: 'ยิงอาวุธมหาประลัยนิวเคลียร์/ซิงกูลาริตี้ครบ 1 ครั้ง',
    unlockRule: { kind: 'stat_threshold', statKey: 'nukesLaunched', target: 1 },
  },
  {
    assetId: 'COL_39',
    index: 39,
    factionId: FactionId.PhantomOrder,
    imagePath: '/assets/aistudio/39_22f275de.webp',
    titleTh: 'การซุ่มโจมตีในมหาวิหารโดยแมงมุมเงา',
    titleEn: 'Cathedral Ambush — Void Spider & Assassins',
    descriptionTh:
      'หุ่นแมงมุมพลังงานมืดและหน่วยลอบสังหารแฝงตัวกลางซากวิหาร เตรียมปลิดชีพกองกำลังข้าศึกที่หลงเข้ามา',
    rarity: 'legendary',
    frameStyleTh: 'กรอบสุริยุปราคานิรันดร์ระดับตำนาน',
    unlockConditionTh: 'ปลดล็อกเหรียญตราเกียรติยศสะสมครบ 15 เหรียญ',
    unlockRule: { kind: 'medals_unlocked', target: 15 },
  },
  {
    assetId: 'COL_40',
    index: 40,
    factionId: FactionId.PhantomOrder,
    imagePath: '/assets/aistudio/40_fe6acea7.webp',
    titleTh: 'เสานำคริสตัลใต้จันทร์คราสและหน่วยเก็บเกี่ยวเงา',
    titleEn: 'Lunar Eclipse Crystal Conduits',
    descriptionTh:
      'ขบวนรถเก็บเกี่ยวพลังงานวอยด์ดูดซับคริสตัลแอมบริออนใต้แสงจันทร์สุริยุปราคาเพื่อหล่อเลี้ยงจักรวรรดิเงา',
    rarity: 'legendary',
    frameStyleTh: 'กรอบสุริยุปราคานิรันดร์ระดับตำนาน',
    unlockConditionTh: 'คว้าชัยชนะในสมรภูมิด้วยฝ่าย VOID SYNDICATE',
    unlockRule: { kind: 'faction_victory', factionId: FactionId.PhantomOrder },
  },
];

export const MILITARY_TROPHY_CATALOG: MilitaryTrophyItem[] = [
  {
    trophyId: 'TROPHY_FIRST_VICTORY',
    titleTh: 'ถ้วยชัยชนะแห่งโลกใหม่',
    titleEn: 'New Earth Victory Chalice',
    category: 'major_battle',
    categoryLabelTh: 'ถ้วยรางวัลสมรภูมิใหญ่',
    factionAffinity: 'ALL_FACTIONS',
    tier: 'gold',
    meshShape: 'laurel',
    descriptionTh: 'มอบให้ผู้บัญชาการที่นำกองทัพพิชิตชัยชนะครั้งแรกในสมรภูมิจริง',
    unlockConditionTh: 'คว้าชัยชนะในสมรภูมิอย่างน้อย 1 ครั้ง',
    evaluateProgress: (ach) => ({
      current: Math.min(1, ach.stats.victories),
      target: 1,
      unlocked: ach.stats.victories >= 1,
    }),
  },
  {
    trophyId: 'TROPHY_IRON_VANGUARD',
    titleTh: 'เสาโอเบลิสก์ผู้ทำลายแนวรบ',
    titleEn: 'Vanguard Annihilator Obelisk',
    category: 'major_battle',
    categoryLabelTh: 'ถ้วยรางวัลสมรภูมิใหญ่',
    factionAffinity: FactionId.IronLegion,
    tier: 'silver',
    meshShape: 'obelisk',
    descriptionTh: 'จารึกเกียรติยศสำหรับการสังหารกำลังรบข้าศึกจำนวนมหาศาลในสนามรบ',
    unlockConditionTh: 'สังหารยูนิตศัตรูสะสมครบ 50 ยูนิต',
    evaluateProgress: (ach) => ({
      current: Math.min(50, ach.stats.totalKills),
      target: 50,
      unlocked: ach.stats.totalKills >= 50,
    }),
  },
  {
    trophyId: 'TROPHY_CITADEL_BREAKER',
    titleTh: 'แบบจำลองป้อมปราการผู้พิชิต',
    titleEn: 'Citadel Breaker Monolith',
    category: 'major_battle',
    categoryLabelTh: 'ถ้วยรางวัลสมรภูมิใหญ่',
    factionAffinity: FactionId.IronLegion,
    tier: 'gold',
    meshShape: 'citadel',
    descriptionTh: 'สัญลักษณ์แห่งการบุกทลายศูนย์บัญชาการหลักและฐานทัพของข้าศึก',
    unlockConditionTh: 'ทำลายสิ่งปลูกสร้างศัตรูสะสมครบ 20 แห่ง',
    evaluateProgress: (ach) => ({
      current: Math.min(20, ach.stats.buildingsDestroyed),
      target: 20,
      unlocked: ach.stats.buildingsDestroyed >= 20,
    }),
  },
  {
    trophyId: 'TROPHY_CAMPAIGN_RIBBON',
    titleTh: 'มงกุฎยุทธการเนื้อเรื่อง',
    titleEn: 'Campaign Theatre Crown',
    category: 'campaign_award',
    categoryLabelTh: 'รางวัลภารกิจเนื้อเรื่อง',
    factionAffinity: FactionId.NovaAlliance,
    tier: 'gold',
    meshShape: 'crown',
    descriptionTh: 'เครื่องราชอิสริยาภรณ์สำหรับผู้พิชิตยุทธการแคมเปญในพงศาวดารมหาสงคราม',
    unlockConditionTh: 'คว้าชัยชนะในโหมด Campaign ครบ 1 ภารกิจ',
    evaluateProgress: (ach) => ({
      current: Math.min(1, ach.stats.campaignVictories),
      target: 1,
      unlocked: ach.stats.campaignVictories >= 1,
    }),
  },
  {
    trophyId: 'TROPHY_FOUR_EMPIRES',
    titleTh: 'ลูกโลกเอกภาพสี่มหาอำนาจ',
    titleEn: 'Four Empires Sovereign Globe',
    category: 'campaign_award',
    categoryLabelTh: 'รางวัลภารกิจเนื้อเรื่อง',
    factionAffinity: FactionId.CrystalSyndicate,
    tier: 'platinum',
    meshShape: 'globe',
    descriptionTh: 'สุดยอดเครื่องหมายเกียรติยศของผู้ที่นำชัยชนะมาสู่ครบทั้ง 4 ฝ่ายในจักรวาล',
    unlockConditionTh: 'คว้าชัยชนะครบทั้ง 4 ฝ่าย (IRON, NEO, TITAN, VOID)',
    evaluateProgress: (ach) => ({
      current: Math.min(4, ach.stats.factionsWonCount),
      target: 4,
      unlocked: ach.stats.factionsWonCount >= 4,
    }),
  },
  {
    trophyId: 'TROPHY_ARCHIVIST_16',
    titleTh: 'แกนคริสตัลหอจดหมายเหตุ',
    titleEn: 'Grand Archive Crystal Core',
    category: 'rare_collectible',
    categoryLabelTh: 'ของสะสมหายาก',
    factionAffinity: FactionId.CrystalSyndicate,
    tier: 'silver',
    meshShape: 'core',
    descriptionTh: 'คริสตัลบันทึกภาพประวัติศาสตร์สงครามที่รวบรวมจากสมรภูมิของทั้งสี่ฝ่าย',
    unlockConditionTh: 'ปลดล็อกภาพสะสมในแกลเลอรีครบ 16 ภาพจาก 40 ภาพ',
    evaluateProgress: (_ach, _honors, colCount) => ({
      current: Math.min(16, colCount),
      target: 16,
      unlocked: colCount >= 16,
    }),
  },
  {
    trophyId: 'TROPHY_CURATOR_40',
    titleTh: 'มหาศิลาแอมบริออนครบชุด 40 ภาพ',
    titleEn: 'Complete 40-Plate Imperial Relic',
    category: 'rare_collectible',
    categoryLabelTh: 'ของสะสมหายาก',
    factionAffinity: 'ALL_FACTIONS',
    tier: 'platinum',
    meshShape: 'core',
    descriptionTh: 'สมบัติล้ำค่าสูงสุดแห่งพิพิธภัณฑ์กองทัพ มอบให้ผู้รวบรวมภาพประวัติศาสตร์ครบทุกชิ้น',
    unlockConditionTh: 'ปลดล็อกภาพสะสมครบทั้งหมด 40/40 ภาพ',
    evaluateProgress: (_ach, _honors, colCount) => ({
      current: Math.min(40, colCount),
      target: 40,
      unlocked: colCount >= 40,
    }),
  },
  {
    trophyId: 'TROPHY_HEROIC_BLADE',
    titleTh: 'ดาบเกียรติยศวีรบุรุษสมรภูมิ',
    titleEn: 'Heroic Veteran Honor Blade',
    category: 'commander_achievement',
    categoryLabelTh: 'เกียรติประวัติผู้บัญชาการ',
    factionAffinity: FactionId.NovaAlliance,
    tier: 'gold',
    meshShape: 'blade',
    descriptionTh: 'ดาบพิธีการที่มอบให้ผู้บัญชาการผู้ปลุกปั้นหน่วยรบจนก้าวขึ้นสู่ระดับตำนาน',
    unlockConditionTh: 'มียูนิตที่ได้รับการเลื่อนยศทหารผ่านศึกหรือเหรียญกล้าหาญรวม 5 ครั้ง',
    evaluateProgress: (ach, honors) => {
      const total = ach.stats.veteranPromotions + honors.totalHonorsAwarded;
      return {
        current: Math.min(5, total),
        target: 5,
        unlocked: total >= 5,
      };
    },
  },
  {
    trophyId: 'TROPHY_SUPREME_MIND',
    titleTh: 'มงกุฎผู้พิชิตจอมพล AI สูงสุด',
    titleEn: 'Supreme AI Vanquisher Diadem',
    category: 'commander_achievement',
    categoryLabelTh: 'เกียรติประวัติผู้บัญชาการ',
    factionAffinity: FactionId.PhantomOrder,
    tier: 'platinum',
    meshShape: 'crown',
    descriptionTh: 'หลักฐานแห่งอัจฉริยภาพทางยุทธศาสตร์ที่สามารถเอาชนะ Hybrid Supreme AI ได้สำเร็จ',
    unlockConditionTh: 'เอาชนะ AI ระดับ Supreme หรือ Hardcore อย่างน้อย 1 ครั้ง',
    evaluateProgress: (ach) => ({
      current: Math.min(1, ach.stats.supremeAiVictories),
      target: 1,
      unlocked: ach.stats.supremeAiVictories >= 1,
    }),
  },
  {
    trophyId: 'TROPHY_MEDAL_CONSECRATION',
    titleTh: 'แท่นศิลาทำเนียบ 25 เหรียญตรา',
    titleEn: 'Quarter-Century Medal Monolith',
    category: 'commander_achievement',
    categoryLabelTh: 'เกียรติประวัติผู้บัญชาการ',
    factionAffinity: 'ALL_FACTIONS',
    tier: 'gold',
    meshShape: 'obelisk',
    descriptionTh: 'เครื่องหมายเชิดชูเกียรติของผู้ที่ครองเหรียญตราเกียรติยศเกินครึ่งของทำเนียบ 50 เหรียญ',
    unlockConditionTh: 'ปลดล็อกเหรียญตราเกียรติยศอย่างน้อย 25 จาก 50 เหรียญ',
    evaluateProgress: (ach) => ({
      current: Math.min(25, ach.unlockedCount),
      target: 25,
      unlocked: ach.unlockedCount >= 25,
    }),
  },
  {
    trophyId: 'TROPHY_NUCLEAR_RELIC',
    titleTh: 'ปลอกหัวรบนิวเคลียร์-ซิงกูลาริตี้',
    titleEn: 'Decommissioned Strategic Warhead Casing',
    category: 'special_artifact',
    categoryLabelTh: 'วัตถุโบราณและอาวุธพิเศษ',
    factionAffinity: FactionId.PhantomOrder,
    tier: 'gold',
    meshShape: 'warhead',
    descriptionTh: 'ปลอกหุ้มหัวรบมหาประลัยที่ผ่านการปลดชนวนแล้ว เก็บรักษาไว้ในห้องนิรภัยพิพิธภัณฑ์',
    unlockConditionTh: 'ยิงอาวุธมหาประลัยในสมรภูมิอย่างน้อย 1 ครั้ง',
    evaluateProgress: (ach) => ({
      current: Math.min(1, ach.stats.nukesLaunched),
      target: 1,
      unlocked: ach.stats.nukesLaunched >= 1,
    }),
  },
  {
    trophyId: 'TROPHY_AMBRION_TYCOON',
    titleTh: 'ผลึกแอมบริออนบริสุทธิ์ระดับสูงสุด',
    titleEn: 'Pure Ambrion Sovereign Prism',
    category: 'special_artifact',
    categoryLabelTh: 'วัตถุโบราณและอาวุธพิเศษ',
    factionAffinity: FactionId.CrystalSyndicate,
    tier: 'bronze',
    meshShape: 'core',
    descriptionTh: 'ผลึกพลังงานความบริสุทธิ์ 99.9% ที่ขุดค้นได้จากเหมืองแร่กลางแนวหน้า',
    unlockConditionTh: 'เก็บเกี่ยวคริสตัลแอมบริออนสะสมครบ 10,000 หน่วย',
    evaluateProgress: (ach) => ({
      current: Math.min(10000, ach.stats.crystalsHarvested),
      target: 10000,
      unlocked: ach.stats.crystalsHarvested >= 10000,
    }),
  },
];

export const UE5_FACTION_HALL_ARCHITECTURE: Ue5ClassBlueprintSpec[] = [
  {
    className: 'AFactionHallManager',
    parentClass: 'AActor',
    moduleRole: 'Hall Orchestrator & Faction Level Switcher',
    responsibilityTh:
      'ควบคุมการสลับห้องโถงทั้ง 4 ฝ่าย การโหลด Lighting Sublevel การส่งผ่านข้อมูลไปยังจอ UI และกล้องสำรวจ 3 มิติ',
    keyProperties: ['ActiveFactionId', 'HallEnvironmentsMap', 'ActiveCameraPreset', 'OnFactionHallSwitched'],
  },
  {
    className: 'AFactionHallEnvironment',
    parentClass: 'AActor',
    moduleRole: '3D Architectural Stage & PBR Lighting Rig',
    responsibilityTh:
      'บรรจุสถาปัตยกรรมเฉพาะของแต่ละฝ่าย (Iron Fortress, Tech Center, Crystal Palace, Void Fortress) พร้อม Dynamic Lights & Fog',
    keyProperties: ['FactionId', 'ArchitecturalTheme', 'SpotLightRig', 'AmbientParticleSystem'],
  },
  {
    className: 'ACommanderDisplayActor',
    parentClass: 'AActor',
    moduleRole: 'Rotating Inspection Pedestal & Camera Anchor',
    responsibilityTh:
      'แท่นจัดแสดงผู้บัญชาการ 360 องศา รองรับการหมุนด้วยเมาส์ การซูมกล้องตรวจเกราะ และการผสานภาพ Portrait เดิม',
    keyProperties: ['PedestalRotationYaw', 'InspectionCameraSpringArm', 'CommanderPortraitTexture'],
  },
  {
    className: 'ACommanderCharacter',
    parentClass: 'ACharacter',
    moduleRole: '3D Skeletal Mesh Commander with AnimBlueprint',
    responsibilityTh:
      'โมเดล 3D Skeletal Mesh ของจอมพลทั้ง 4 พร้อมระบบแอนิเมชัน Idle, Breathing, Victory และ Presentation',
    keyProperties: ['CommanderSkeletalMesh', 'AnimStateEnum', 'FactionPBRMaterials', 'WeaponAttachmentSocket'],
  },
  {
    className: 'ACollectionGalleryActor',
    parentClass: 'AActor',
    moduleRole: '10-Plate Faction Gallery Wall Controller',
    responsibilityTh:
      'จัดการผนังแกลเลอรีภาพสะสม 10 ภาพประจำฝ่าย (รวม 40 ภาพทั้งเกม) และอัปเดตสถานะปลดล็อก/ภาพที่ปักหมุดแสดงโชว์',
    keyProperties: ['FactionId', 'GalleryFrames[10]', 'PinnedAssetIds', 'HighlightMaterialInstance'],
  },
  {
    className: 'ACollectionFrameActor',
    parentClass: 'AActor',
    moduleRole: 'Individual 3D Museum Artwork Frame',
    responsibilityTh:
      'กรอบภาพ 3 มิติเฉพาะฝ่ายที่โหลด Asset .webp เดิมโดยตรง พร้อมป้าย Rarity และระบบเปิดดูแบบ Full-Screen Lightbox',
    keyProperties: ['AssetId', 'RarityTier', 'ArtworkTextureRef', 'bIsUnlocked', 'FrameMeshStyle'],
  },
  {
    className: 'AMedalDisplayActor',
    parentClass: 'AActor',
    moduleRole: '50-Medal 3D Rotating Showcase Pedestal',
    responsibilityTh:
      'เชื่อมต่อระบบ 50 เหรียญตราเกียรติยศเข้าสู่โถงพิพิธภัณฑ์ แสดงเหรียญ 3 มิติหมุนได้ตามระดับ Bronze/Silver/Gold/Platinum',
    keyProperties: ['LinkedMedalId', 'MaterialTier', 'RotationSpeed', 'UnlockGlowNiagara'],
  },
  {
    className: 'ATrophyDisplayActor',
    parentClass: 'AActor',
    moduleRole: 'Interactive 3D Trophy & Artifact Pedestal',
    responsibilityTh:
      'จัดแสดงถ้วยรางวัลสมรภูมิ รางวัลแคมเปญ ของสะสมหายาก และวัตถุโบราณทางทหารบนแท่นเรืองแสง 3 มิติ',
    keyProperties: ['TrophyId', 'TrophyCategory', 'ArtifactStaticMesh', 'bUnlockedByGameplay'],
  },
  {
    className: 'AWarMapDisplayActor',
    parentClass: 'AActor',
    moduleRole: 'Interactive 3D Holographic War Globe',
    responsibilityTh:
      'แผนที่ยุทธศาสตร์โฮโลแกรม 3 มิติหมุนและซูมได้ แสดงเฉพาะพิกัดสมรภูมิและชัยชนะที่บันทึกจริงของผู้เล่น',
    keyProperties: ['HologramGlobeMesh', 'RecordedBattleMarkers', 'OrbitalScanMaterial', 'ZoomDistance'],
  },
  {
    className: 'UCollectionSubsystem',
    parentClass: 'UGameInstanceSubsystem',
    moduleRole: 'Runtime Collection Validation & Unlock Bus',
    responsibilityTh:
      'ตรวจสอบเงื่อนไขปลดล็อกภาพสะสมทั้ง 40 ภาพและถ้วยรางวัลจากสถิติเกมจริง ป้องกันการปลดล็อกปลอมและส่งแจ้งเตือน',
    keyProperties: ['CollectionRegistry[40]', 'OnCollectionUnlocked', 'SyncFromAchievementStats()'],
  },
  {
    className: 'UFactionDataAsset',
    parentClass: 'UPrimaryDataAsset',
    moduleRole: 'Canonical Faction Visual & Lore Definition',
    responsibilityTh:
      'เก็บข้อมูลหลักของ 4 ฝ่าย (IRON REIGN, NEO CORPS, TITAN FEDERATION, VOID SYNDICATE) ธีมสี สถาปัตยกรรม และช่วงภาพ 1–40',
    keyProperties: ['FactionId', 'ThemePalette', 'ArchitectureConfig', 'CollectionRangeStartEnd'],
  },
  {
    className: 'UCommanderDataAsset',
    parentClass: 'UPrimaryDataAsset',
    moduleRole: 'Commander Identity & Portrait Preservation Asset',
    responsibilityTh:
      'เก็บชื่อ ประวัติ บทพูด พาธภาพ Portrait เดิม และค่า Skeletal/Material Rig ของผู้บัญชาการทั้ง 4 คน',
    keyProperties: ['CommanderName', 'PortraitArtworkPath', 'SkeletalMeshSoftRef', 'VoiceDialogueBank'],
  },
  {
    className: 'UCollectionSaveGame',
    parentClass: 'USaveGame',
    moduleRole: 'Checksum-Protected Persistent Museum Save',
    responsibilityTh:
      'บันทึกภาพสะสมที่ปลดล็อก ภาพปักหมุด และประวัติสมรภูมิถาวร พร้อม FNV-1a Checksum และ Backup Slot กันข้อมูลเสีย',
    keyProperties: ['SchemaVersion', 'UnlockedAssetIds', 'BattleArchiveRecords', 'ChecksumFNV1a'],
  },
  {
    className: 'UAchievementSubsystem',
    parentClass: 'UGameInstanceSubsystem',
    moduleRole: '50-Medal Live Progression Integration',
    responsibilityTh:
      'เชื่อมฐานข้อมูล 50 เหรียญตรา 10 หมวดหมู่เข้ากับหอเกียรติยศ แสดงความคืบหน้าจริงและสถิติอาชีพผู้บัญชาการแบบเรียลไทม์',
    keyProperties: ['MedalDefinitions[50]', 'CareerCombatStats', 'UnlockedMedalIds', 'OnMedalEarned'],
  },
];

// ============================================================================
// Persistent Save Subsystem (UCollectionSubsystem + UCollectionSaveGame)
// ============================================================================

const STORAGE_KEY = 'neon_war_faction_hall_v1';
const BACKUP_STORAGE_KEY = 'neon_war_faction_hall_v1_backup';
const SCHEMA_VERSION = 1;
const MAX_ARCHIVE_RECORDS = 60;

export interface FactionHallStorageBackend {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

function getDefaultStorage(): FactionHallStorageBackend | null {
  if (typeof window !== 'undefined' && window.localStorage) {
    return window.localStorage;
  }
  return null;
}

export function computeFactionHallChecksum(payload: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < payload.length; i += 1) {
    hash ^= payload.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(16).padStart(8, '0');
}

export function getStarterAssetIds(): string[] {
  return COLLECTION_GALLERY_ITEMS.filter((item) => item.unlockRule.kind === 'starter').map(
    (item) => item.assetId,
  );
}

function createDefaultPinnedGallery(): Record<FactionId, string[]> {
  return {
    [FactionId.IronLegion]: ['COL_01', 'COL_02'],
    [FactionId.NovaAlliance]: ['COL_11', 'COL_12'],
    [FactionId.CrystalSyndicate]: ['COL_21', 'COL_22'],
    [FactionId.PhantomOrder]: ['COL_31', 'COL_32'],
  };
}

export function evaluateCollectionItemProgress(
  item: CollectionImageItem,
  achievements: AchievementsSnapshot,
  factionsWon: FactionId[] = [],
): { current: number; target: number; unlocked: boolean } {
  const rule = item.unlockRule;
  if (rule.kind === 'starter') {
    return { current: 1, target: 1, unlocked: true };
  }
  if (rule.kind === 'stat_threshold' && rule.statKey && rule.target) {
    const raw = achievements.stats[rule.statKey] ?? 0;
    return {
      current: Math.min(rule.target, raw),
      target: rule.target,
      unlocked: raw >= rule.target,
    };
  }
  if (rule.kind === 'medals_unlocked' && rule.target) {
    const raw = achievements.unlockedCount;
    return {
      current: Math.min(rule.target, raw),
      target: rule.target,
      unlocked: raw >= rule.target,
    };
  }
  if (rule.kind === 'faction_victory' && rule.factionId) {
    const won =
      factionsWon.includes(rule.factionId) || achievements.stats.factionsWonCount >= 4;
    return {
      current: won ? 1 : 0,
      target: 1,
      unlocked: won,
    };
  }
  return { current: 0, target: 1, unlocked: false };
}

function parseValidatedSave(raw: string | null): FactionHallSavePayload | null {
  if (!raw || raw.length > 128 * 1024) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<FactionHallSavePayload>;
    if (!parsed || typeof parsed !== 'object') return null;
    if (parsed.schemaVersion !== SCHEMA_VERSION) return null;
    if (
      typeof parsed.checksum !== 'string' ||
      !Array.isArray(parsed.unlockedAssetIds) ||
      !Array.isArray(parsed.battleArchive) ||
      !parsed.pinnedGalleryByFaction ||
      typeof parsed.pinnedGalleryByFaction !== 'object'
    ) {
      return null;
    }
    const { checksum, ...rest } = parsed as FactionHallSavePayload;
    const expected = computeFactionHallChecksum(JSON.stringify(rest));
    if (expected !== checksum) return null;
    return parsed as FactionHallSavePayload;
  } catch {
    return null;
  }
}

function createInitialPayload(): FactionHallSavePayload {
  const starterIds = getStarterAssetIds();
  const base: Omit<FactionHallSavePayload, 'checksum'> = {
    schemaVersion: SCHEMA_VERSION,
    updatedAt: Date.now(),
    unlockedAssetIds: starterIds,
    pinnedGalleryByFaction: createDefaultPinnedGallery(),
    battleArchive: [],
    seenAssetIds: [...starterIds],
  };
  return {
    ...base,
    checksum: computeFactionHallChecksum(JSON.stringify(base)),
  };
}

export class FactionHallCollectionManager {
  private storage: FactionHallStorageBackend | null;
  private storageKey: string;
  private backupKey: string;
  private payload: FactionHallSavePayload;
  private checksumValid = true;
  private recoveredFromBackup = false;
  private listeners = new Set<(snap: FactionHallSnapshot) => void>();
  private notificationListeners = new Set<(notif: FactionHallUnlockNotification) => void>();

  constructor(
    storage?: FactionHallStorageBackend | null,
    storageKey = STORAGE_KEY,
    backupKey = BACKUP_STORAGE_KEY,
  ) {
    this.storage = storage === undefined ? getDefaultStorage() : storage;
    this.storageKey = storageKey;
    this.backupKey = backupKey;
    this.payload = this.loadWithRecovery();
  }

  private loadWithRecovery(): FactionHallSavePayload {
    if (!this.storage) {
      this.checksumValid = true;
      this.recoveredFromBackup = false;
      return createInitialPayload();
    }

    const rawPrimary = this.storage.getItem(this.storageKey);
    const validPrimary = parseValidatedSave(rawPrimary);
    if (validPrimary) {
      this.checksumValid = true;
      this.recoveredFromBackup = false;
      // Ensure starter plates always exist
      const starterSet = new Set([...validPrimary.unlockedAssetIds, ...getStarterAssetIds()]);
      validPrimary.unlockedAssetIds = Array.from(starterSet);
      return validPrimary;
    }

    if (rawPrimary) {
      // Primary existed but failed checksum/parse — try backup
      const rawBackup = this.storage.getItem(this.backupKey);
      const validBackup = parseValidatedSave(rawBackup);
      if (validBackup) {
        this.checksumValid = true;
        this.recoveredFromBackup = true;
        this.persistPayload(validBackup);
        return validBackup;
      }
      this.checksumValid = false;
    }

    const fresh = createInitialPayload();
    this.persistPayload(fresh);
    return fresh;
  }

  private persistPayload(next: FactionHallSavePayload): void {
    const base: Omit<FactionHallSavePayload, 'checksum'> = {
      schemaVersion: SCHEMA_VERSION,
      updatedAt: Date.now(),
      unlockedAssetIds: Array.from(new Set([...next.unlockedAssetIds, ...getStarterAssetIds()])),
      pinnedGalleryByFaction: next.pinnedGalleryByFaction,
      battleArchive: next.battleArchive.slice(0, MAX_ARCHIVE_RECORDS),
      seenAssetIds: Array.from(new Set(next.seenAssetIds)),
    };
    const signed: FactionHallSavePayload = {
      ...base,
      checksum: computeFactionHallChecksum(JSON.stringify(base)),
    };
    this.payload = signed;
    this.checksumValid = true;
    if (this.storage) {
      try {
        const serialized = JSON.stringify(signed);
        this.storage.setItem(this.storageKey, serialized);
        this.storage.setItem(this.backupKey, serialized);
      } catch {
        // Ignore storage quota errors gracefully
      }
    }
  }

  private emit(): void {
    const snap = this.getSnapshot();
    for (const listener of this.listeners) {
      listener(snap);
    }
  }

  private emitNotification(notif: FactionHallUnlockNotification): void {
    for (const listener of this.notificationListeners) {
      listener(notif);
    }
  }

  public subscribe(listener: (snap: FactionHallSnapshot) => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  public subscribeNotifications(
    listener: (notif: FactionHallUnlockNotification) => void,
  ): () => void {
    this.notificationListeners.add(listener);
    return () => {
      this.notificationListeners.delete(listener);
    };
  }

  public getSnapshot(): FactionHallSnapshot {
    return {
      unlockedAssetIds: [...this.payload.unlockedAssetIds],
      pinnedGalleryByFaction: {
        [FactionId.IronLegion]: [...(this.payload.pinnedGalleryByFaction[FactionId.IronLegion] ?? [])],
        [FactionId.NovaAlliance]: [...(this.payload.pinnedGalleryByFaction[FactionId.NovaAlliance] ?? [])],
        [FactionId.CrystalSyndicate]: [...(this.payload.pinnedGalleryByFaction[FactionId.CrystalSyndicate] ?? [])],
        [FactionId.PhantomOrder]: [...(this.payload.pinnedGalleryByFaction[FactionId.PhantomOrder] ?? [])],
      },
      battleArchive: [...this.payload.battleArchive],
      seenAssetIds: [...this.payload.seenAssetIds],
      unlockedCount: this.payload.unlockedAssetIds.length,
      totalCount: COLLECTION_GALLERY_ITEMS.length,
      checksumValid: this.checksumValid,
      recoveredFromBackup: this.recoveredFromBackup,
    };
  }

  public getWonFactionsFromArchive(): FactionId[] {
    const set = new Set<FactionId>();
    for (const rec of this.payload.battleArchive) {
      if (rec.outcome === MatchOutcome.Victory) {
        set.add(rec.playerFactionId);
      }
    }
    return Array.from(set);
  }

  /**
   * Synchronizes owned collection items strictly against real gameplay progression.
   * Returns newly unlocked items for live notification banners.
   */
  public syncFromGameplayStats(
    achievements: AchievementsSnapshot,
    extraWonFactions: FactionId[] = [],
  ): CollectionImageItem[] {
    const wonFactions = Array.from(
      new Set([...this.getWonFactionsFromArchive(), ...extraWonFactions]),
    );
    const unlockedSet = new Set(this.payload.unlockedAssetIds);
    const newlyUnlocked: CollectionImageItem[] = [];

    for (const item of COLLECTION_GALLERY_ITEMS) {
      if (unlockedSet.has(item.assetId)) continue;
      const evalResult = evaluateCollectionItemProgress(item, achievements, wonFactions);
      if (evalResult.unlocked) {
        unlockedSet.add(item.assetId);
        newlyUnlocked.push(item);
      }
    }

    if (newlyUnlocked.length > 0) {
      this.persistPayload({
        ...this.payload,
        unlockedAssetIds: Array.from(unlockedSet),
      });
      this.emit();
      for (const item of newlyUnlocked) {
        this.emitNotification({
          id: `col_${item.assetId}_${Date.now()}`,
          kind: 'collection',
          titleTh: `ปลดล็อกภาพสะสมใหม่: ${item.titleTh}`,
          subtitleTh: `${FACTION_HALL_CONFIGS[item.factionId].nameEn} · ภาพที่ #${String(item.index).padStart(2, '0')}`,
          factionId: item.factionId,
          rarityOrTier: item.rarity,
          timestamp: Date.now(),
        });
      }
    }

    return newlyUnlocked;
  }

  public togglePinToHallWall(factionId: FactionId, assetId: string): boolean {
    if (!this.payload.unlockedAssetIds.includes(assetId)) return false;
    const item = COLLECTION_GALLERY_ITEMS.find((c) => c.assetId === assetId);
    if (!item || item.factionId !== factionId) return false;

    const current = [...(this.payload.pinnedGalleryByFaction[factionId] ?? [])];
    const idx = current.indexOf(assetId);
    if (idx >= 0) {
      if (current.length <= 1) return false; // Keep at least 1 display plate mounted
      current.splice(idx, 1);
    } else {
      if (current.length >= 4) {
        current.shift();
      }
      current.push(assetId);
    }

    this.persistPayload({
      ...this.payload,
      pinnedGalleryByFaction: {
        ...this.payload.pinnedGalleryByFaction,
        [factionId]: current,
      },
    });
    this.emit();
    return true;
  }

  public markAssetSeen(assetId: string): void {
    if (this.payload.seenAssetIds.includes(assetId)) return;
    this.persistPayload({
      ...this.payload,
      seenAssetIds: [...this.payload.seenAssetIds, assetId],
    });
    this.emit();
  }

  public recordBattleEntry(
    record: Omit<BattleArchiveRecord, 'matchId' | 'timestamp' | 'sectorLat' | 'sectorLon'>,
  ): BattleArchiveRecord {
    const home = FACTION_HALL_CONFIGS[record.playerFactionId].homeSectorCoords;
    // Deterministic slight sector offset per match count so recorded battles distribute organically on the globe
    const seq = this.payload.battleArchive.length;
    const angle = seq * 2.39996;
    const spread = 12 + (seq % 4) * 9;
    const sectorLat = Math.max(-68, Math.min(68, Math.round(home.lat + Math.sin(angle) * spread)));
    const sectorLon = (((home.lon + Math.cos(angle) * spread * 1.4 + 180) % 360) + 360) % 360 - 180;

    const full: BattleArchiveRecord = {
      ...record,
      matchId: `BATTLE_${Date.now()}_${seq + 1}`,
      timestamp: Date.now(),
      sectorLat,
      sectorLon: Math.round(sectorLon),
    };

    this.persistPayload({
      ...this.payload,
      battleArchive: [full, ...this.payload.battleArchive].slice(0, MAX_ARCHIVE_RECORDS),
    });
    this.emit();
    return full;
  }

  public resetForTests(): void {
    const fresh = createInitialPayload();
    this.persistPayload(fresh);
    this.emit();
  }
}

/**
 * Generates holographic War Map markers strictly from genuine player battle records.
 * Returns an empty array if the player has not completed any recorded matches yet.
 */
export function deriveWarMapMarkers(
  battleArchive: BattleArchiveRecord[],
): WarMapBattleMarker[] {
  return battleArchive.slice(0, 24).map((rec) => {
    const factionCfg = FACTION_HALL_CONFIGS[rec.playerFactionId];
    const isVictory = rec.outcome === MatchOutcome.Victory;
    const isCampaign = rec.mode === GameModeId.Campaign;
    return {
      id: rec.matchId,
      lat: rec.sectorLat,
      lon: rec.sectorLon,
      factionId: rec.playerFactionId,
      labelTh: `${rec.mapName} · ${factionCfg.nameEn}`,
      detailTh: `${isVictory ? 'ชัยชนะ' : 'พ่ายแพ้'} · สังหาร ${rec.kills} · ${rec.teamCount} ทีม`,
      outcome: isCampaign && isVictory ? 'campaign' : isVictory ? 'victory' : 'defeat',
      timestamp: rec.timestamp,
    };
  });
}

export function getFactionCollectionItems(factionId: FactionId): CollectionImageItem[] {
  return COLLECTION_GALLERY_ITEMS.filter((item) => item.factionId === factionId);
}

export const factionHallManager = new FactionHallCollectionManager();
