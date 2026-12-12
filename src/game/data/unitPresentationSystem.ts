import { FactionId } from './factions';
import { TECH_UPGRADES, TechUpgradeId } from './techUpgrades';
import { ALL_120_FACTION_UNITS, getAaaUnitProfile, getUnitProfile } from './unitProfiles';
import {
  FACTION_INFANTRY_60,
  FACTION_ROSTER_60,
  UNIT_TEMPLATES,
  UnitCategory,
  UnitClassId,
} from './unitTemplates';

export type PresentationUnitCategoryId =
  | 'all'
  | 'infantry'
  | 'heavy_infantry'
  | 'elite_soldiers'
  | 'tanks'
  | 'mechs'
  | 'artillery'
  | 'aircraft'
  | 'drones'
  | 'special_units'
  | 'commanders';

export interface PresentationCategoryMeta {
  id: PresentationUnitCategoryId;
  labelEn: string;
  labelTh: string;
  shortLabel: string;
}

export const PRESENTATION_UNIT_CATEGORIES: readonly PresentationCategoryMeta[] = [
  { id: 'all', labelEn: 'All Units', labelTh: 'ยูนิตทั้งหมด', shortLabel: 'ทั้งหมด' },
  { id: 'infantry', labelEn: 'Infantry', labelTh: 'ทหารราบ', shortLabel: 'ทหารราบ' },
  { id: 'heavy_infantry', labelEn: 'Heavy Infantry', labelTh: 'ทหารเกราะหนัก', shortLabel: 'เกราะหนัก' },
  { id: 'elite_soldiers', labelEn: 'Elite Soldiers', labelTh: 'หน่วยรบชั้นยอด', shortLabel: 'หน่วยชั้นยอด' },
  { id: 'tanks', labelEn: 'Tanks', labelTh: 'รถถัง', shortLabel: 'รถถัง' },
  { id: 'mechs', labelEn: 'Mechs', labelTh: 'หุ่นรบจักรกล', shortLabel: 'หุ่นรบ' },
  { id: 'artillery', labelEn: 'Artillery', labelTh: 'ปืนใหญ่', shortLabel: 'ปืนใหญ่' },
  { id: 'aircraft', labelEn: 'Aircraft', labelTh: 'อากาศยาน', shortLabel: 'อากาศยาน' },
  { id: 'drones', labelEn: 'Drones', labelTh: 'โดรนอัตโนมัติ', shortLabel: 'โดรน' },
  { id: 'special_units', labelEn: 'Special Units', labelTh: 'หน่วยพิเศษ', shortLabel: 'หน่วยพิเศษ' },
  { id: 'commanders', labelEn: 'Commanders', labelTh: 'ผู้บัญชาการ', shortLabel: 'ผู้บัญชาการ' },
];

export interface FactionPresentationTheme {
  factionId: FactionId;
  code: string;
  nameEn: 'NEO CORPS' | 'IRON REIGN' | 'VOID SYNDICATE' | 'TITAN FEDERATION';
  nameTh: string;
  commanderNameTh: string;
  commanderNameEn: string;
  legacyAliasEn: string;
  paletteTitle: string;
  paletteTitleTh: string;
  emissiveHex: string;
  secondaryHex: string;
  metallicHex: string;
  surfaceBgHex: string;
  surfaceElevatedHex: string;
  borderHex: string;
  rimLightHex: number;
  keyLightHex: number;
  holoRingHex: number;
  armorMaterialLabel: string;
  architecturalStyle: string;
  combatDoctrine: string;
  commanderUnitId: UnitClassId;
  sampleUnitIds: readonly UnitClassId[];
}

/**
 * Canonical four original factions of NEON WAR OF THE NEW EARTH:
 * - NEO CORPS — กองทัพนีโอคอร์ปส (ผู้บัญชาการ เร็น วอล์กเกอร์)
 * - IRON REIGN — จักรวรรดิเหล็กไหล (จอมพล เดรโก ไอรอนคลอว์)
 * - VOID SYNDICATE — สมาพันธ์เงาสุญญากาศ (ราชินีแห่งเงา น็อกซ์ เอคลิปส์)
 * - TITAN FEDERATION — สหพันธ์ไททันคริสตัล (จอมทัพหญิง ออโรร่า ไททัน)
 */
export const FACTION_PRESENTATION_THEMES: Record<FactionId, FactionPresentationTheme> = {
  [FactionId.NovaAlliance]: {
    factionId: FactionId.NovaAlliance,
    code: '01',
    nameEn: 'NEO CORPS',
    nameTh: 'กองทัพนีโอคอร์ปส',
    commanderNameTh: 'ผู้บัญชาการ เร็น วอล์กเกอร์',
    commanderNameEn: 'Commander Ren Walker',
    legacyAliasEn: 'NEO CORPS · กองทัพนีโอคอร์ปส',
    paletteTitle: 'Blue / Silver',
    paletteTitleTh: 'น้ำเงิน / เงินไทเทเนียม',
    emissiveHex: '#38BDF8',
    secondaryHex: '#E2E8F0',
    metallicHex: '#94A3B8',
    surfaceBgHex: '#070E19',
    surfaceElevatedHex: '#0D1829',
    borderHex: 'rgba(56, 189, 248, 0.34)',
    rimLightHex: 0x38bdf8,
    keyLightHex: 0xf4f8ff,
    holoRingHex: 0x38bdf8,
    armorMaterialLabel: 'เกราะไทเทเนียมขัดเงินและเซรามิกคอมโพสิต',
    architecturalStyle: 'โครงสร้างเหล็กกล้าลบมุม เลนส์เล็งความแม่นยำสูง และแถบสัญญาณสีฟ้าไซอัน',
    combatDoctrine: 'กองทัพผสมผสานความแม่นยำสูง โล่พลังงานเสริมแรง และการครองน่านฟ้าด้วยยาน VTOL',
    commanderUnitId: UnitClassId.N15,
    sampleUnitIds: [UnitClassId.NF01, UnitClassId.NF12, UnitClassId.N01, UnitClassId.N05, UnitClassId.N07, UnitClassId.N15],
  },
  [FactionId.IronLegion]: {
    factionId: FactionId.IronLegion,
    code: '02',
    nameEn: 'IRON REIGN',
    nameTh: 'จักรวรรดิเหล็กไหล',
    commanderNameTh: 'จอมพล เดรโก ไอรอนคลอว์',
    commanderNameEn: 'Marshal Draco Ironclaw',
    legacyAliasEn: 'IRON REIGN · จักรวรรดิเหล็กไหล',
    paletteTitle: 'Red / Black',
    paletteTitleTh: 'แดงชาด / ดำเหล็กกล้า',
    emissiveHex: '#EF4444',
    secondaryHex: '#27272A',
    metallicHex: '#71717A',
    surfaceBgHex: '#0B090B',
    surfaceElevatedHex: '#151013',
    borderHex: 'rgba(239, 68, 68, 0.36)',
    rimLightHex: 0xef4444,
    keyLightHex: 0xffe8e0,
    holoRingHex: 0xef4444,
    armorMaterialLabel: 'เหล็กกล้าคาร์บอนดำและแกนพลังงานความร้อนสูง',
    architecturalStyle: 'เกราะหนักสีดำด้าน ช่องเซนเซอร์แสงแดง และข้อต่อไฮดรอลิกสายตีป้อม',
    combatDoctrine: 'ยานเกราะหนักอัตโนมัติ การระดมยิงปืนใหญ่ความร้อน และกองทัพจักรกลประสานเครือข่าย',
    commanderUnitId: UnitClassId.I15,
    sampleUnitIds: [UnitClassId.IR01, UnitClassId.IR13, UnitClassId.I01, UnitClassId.I05, UnitClassId.I06, UnitClassId.I15],
  },
  [FactionId.PhantomOrder]: {
    factionId: FactionId.PhantomOrder,
    code: '03',
    nameEn: 'VOID SYNDICATE',
    nameTh: 'สมาพันธ์เงาสุญญากาศ',
    commanderNameTh: 'ราชินีแห่งเงา น็อกซ์ เอคลิปส์',
    commanderNameEn: 'Queen of Shadows Nox Eclipse',
    legacyAliasEn: 'VOID SYNDICATE · สมาพันธ์เงาสุญญากาศ',
    paletteTitle: 'Purple / Obsidian',
    paletteTitleTh: 'ม่วงสุญญากาศ / ดำออบซิเดียน',
    emissiveHex: '#A855F7',
    secondaryHex: '#E879F9',
    metallicHex: '#C084FC',
    surfaceBgHex: '#0D0816',
    surfaceElevatedHex: '#171026',
    borderHex: 'rgba(168, 85, 247, 0.38)',
    rimLightHex: 0xa855f7,
    keyLightHex: 0xf5e8ff,
    holoRingHex: 0xa855f7,
    armorMaterialLabel: 'เกราะออบซิเดียนล่องหนและปริซึมคลื่น EMP สีม่วง',
    architecturalStyle: 'โครงสร้างเงาสีออบซิเดียน เครื่องกำเนิดสนามพรางตัว และวงแหวนลอยตัว',
    combatDoctrine: 'การซุ่มโจมตีพรางตัว ก่อกวนระบบอิเล็กทรอนิกส์ EMP และโจมตีจุดตายด้วยความเร็วสูง',
    commanderUnitId: UnitClassId.V15,
    sampleUnitIds: [UnitClassId.VS01, UnitClassId.VS15, UnitClassId.V01, UnitClassId.V05, UnitClassId.V07, UnitClassId.V15],
  },
  [FactionId.CrystalSyndicate]: {
    factionId: FactionId.CrystalSyndicate,
    code: '04',
    nameEn: 'TITAN FEDERATION',
    nameTh: 'สหพันธ์ไททันคริสตัล',
    commanderNameTh: 'จอมทัพหญิง ออโรร่า ไททัน',
    commanderNameEn: 'Female Commander Aurora Titan',
    legacyAliasEn: 'TITAN FEDERATION · สหพันธ์ไททันคริสตัล',
    paletteTitle: 'Emerald / Gold',
    paletteTitleTh: 'เขียวมรกต / ทองไทเทเนียม',
    emissiveHex: '#10B981',
    secondaryHex: '#FACC15',
    metallicHex: '#6EE7B7',
    surfaceBgHex: '#06120E',
    surfaceElevatedHex: '#0B1E18',
    borderHex: 'rgba(16, 185, 129, 0.36)',
    rimLightHex: 0x10b981,
    keyLightHex: 0xe6fff5,
    holoRingHex: 0x10b981,
    armorMaterialLabel: 'เกราะไทเทเนียมทองคำและผลึกมรกตฟื้นฟูตัวเอง',
    architecturalStyle: 'ท่อพลังงานผลึกมรกต เกราะอัลลอยด์ทองคำขาว และวงแหวนคลื่นประสานพลัง',
    combatDoctrine: 'เกราะฟื้นฟูพลังชีวิตอัตโนมัติ เศรษฐกิจผลึกความเร็วสูง และอาวุธอนุภาคควอนตัม',
    commanderUnitId: UnitClassId.T15,
    sampleUnitIds: [UnitClassId.XS01, UnitClassId.XS14, UnitClassId.T01, UnitClassId.T05, UnitClassId.T06, UnitClassId.T15],
  },
};

export const FACTION_PRESENTATION_LIST: readonly FactionPresentationTheme[] = [
  FACTION_PRESENTATION_THEMES[FactionId.NovaAlliance],
  FACTION_PRESENTATION_THEMES[FactionId.IronLegion],
  FACTION_PRESENTATION_THEMES[FactionId.PhantomOrder],
  FACTION_PRESENTATION_THEMES[FactionId.CrystalSyndicate],
];

const COMMANDER_UNIT_IDS = new Set<UnitClassId>([
  UnitClassId.N15,
  UnitClassId.I15,
  UnitClassId.T15,
  UnitClassId.V15,
  UnitClassId.NF15,
  UnitClassId.IR15,
  UnitClassId.XS15,
  UnitClassId.VS15,
  UnitClassId.OrbitalDreadnought,
]);

const SPECIAL_PRESENTATION_IDS = new Set<UnitClassId>([
  UnitClassId.NeonHarvester,
  UnitClassId.StealthCommando,
  UnitClassId.TeslaHoverTank,
  UnitClassId.ShieldAegisCarrier,
  UnitClassId.OrbitalDreadnought,
]);

/**
 * Maps every unit in the roster into one of the 10 standardized AAA Presentation Categories.
 */
export function resolvePresentationCategory(unitClassId: UnitClassId): Exclude<PresentationUnitCategoryId, 'all'> {
  const tpl = UNIT_TEMPLATES[unitClassId];
  if (!tpl) return 'infantry';

  if (COMMANDER_UNIT_IDS.has(unitClassId)) return 'commanders';
  if (SPECIAL_PRESENTATION_IDS.has(unitClassId) || tpl.category === UnitCategory.Special) {
    return 'special_units';
  }
  if (tpl.category === UnitCategory.Drone || unitClassId === UnitClassId.N10 || unitClassId === UnitClassId.I10 || unitClassId === UnitClassId.V10 || unitClassId === UnitClassId.T10) {
    return 'drones';
  }
  if (tpl.isAircraft || tpl.category === UnitCategory.Aircraft) return 'aircraft';
  if (tpl.category === UnitCategory.Artillery || unitClassId === UnitClassId.N06 || unitClassId === UnitClassId.I06 || unitClassId === UnitClassId.V06 || unitClassId === UnitClassId.T06) {
    return 'artillery';
  }
  if (tpl.category === UnitCategory.Walker || tpl.category === UnitCategory.Experimental) {
    return 'mechs';
  }

  // Infantry breakdown: Infantry / Heavy Infantry / Elite Soldiers
  if (tpl.isInfantry60 || tpl.category === UnitCategory.Infantry) {
    const tier = tpl.infantryTier ?? 1;
    if (tier >= 4) return 'elite_soldiers';
    if (tier === 2 || tier === 3) {
      if (tpl.maxHp >= 220 || tpl.armor >= 6) return 'heavy_infantry';
      return 'infantry';
    }
    return 'infantry';
  }

  if (tpl.isNaval || tpl.category === UnitCategory.Naval) {
    return 'special_units';
  }

  return 'tanks';
}

export function getPresentationCategoryMeta(unitClassId: UnitClassId): PresentationCategoryMeta {
  const catId = resolvePresentationCategory(unitClassId);
  return PRESENTATION_UNIT_CATEGORIES.find((c) => c.id === catId) ?? PRESENTATION_UNIT_CATEGORIES[1];
}

export interface VeteranLevelSpec {
  level: 1 | 2 | 3 | 4;
  rankEn: string;
  rankTh: string;
  xpCurrent: number;
  xpNext: number;
  hpMult: number;
  shieldMult: number;
  damageMult: number;
  armorBonus: number;
  speedMult: number;
  rangeBonus: number;
}

export const VETERAN_LEVELS: readonly VeteranLevelSpec[] = [
  {
    level: 1,
    rankEn: 'Level 1 · Standard',
    rankTh: 'ระดับ 1 · ประจำการ',
    xpCurrent: 120,
    xpNext: 500,
    hpMult: 1.0,
    shieldMult: 1.0,
    damageMult: 1.0,
    armorBonus: 0,
    speedMult: 1.0,
    rangeBonus: 0,
  },
  {
    level: 2,
    rankEn: 'Level 2 · Veteran',
    rankTh: 'ระดับ 2 · ทหารผ่านศึก',
    xpCurrent: 680,
    xpNext: 1200,
    hpMult: 1.15,
    shieldMult: 1.12,
    damageMult: 1.14,
    armorBonus: 2,
    speedMult: 1.04,
    rangeBonus: 0.3,
  },
  {
    level: 3,
    rankEn: 'Level 3 · Elite',
    rankTh: 'ระดับ 3 · ชั้นยอด',
    xpCurrent: 1750,
    xpNext: 2400,
    hpMult: 1.32,
    shieldMult: 1.26,
    damageMult: 1.3,
    armorBonus: 5,
    speedMult: 1.08,
    rangeBonus: 0.7,
  },
  {
    level: 4,
    rankEn: 'Level 4 · Heroic',
    rankTh: 'ระดับ 4 · วีรบุรุษสมรภูมิ',
    xpCurrent: 3600,
    xpNext: 3600,
    hpMult: 1.5,
    shieldMult: 1.45,
    damageMult: 1.48,
    armorBonus: 8,
    speedMult: 1.12,
    rangeBonus: 1.2,
  },
];

export interface EquipmentModuleItem {
  slot: string;
  name: string;
  detail: string;
}

export function getUnitEquipmentLoadout(unitClassId: UnitClassId, factionId: FactionId): EquipmentModuleItem[] {
  const spec = getAaaUnitProfile(unitClassId, factionId);
  const theme = FACTION_PRESENTATION_THEMES[factionId];
  return [
    {
      slot: 'อาวุธประจำหน่วย',
      name: spec.weaponConfiguration.primaryWeaponName,
      detail: `${spec.weaponConfiguration.weaponSystemType} · ${spec.weaponConfiguration.fireMode} · ${spec.weaponConfiguration.muzzleCount} ลำกล้อง`,
    },
    {
      slot: 'เกราะป้องกันและโครงสร้าง',
      name: `${spec.unitClass.armorLabelTh} (${spec.pbrMaterials.primaryFinishTh})`,
      detail: `ค่าเกราะพื้นฐาน ${spec.combatStatistics.armor} · ${theme.armorMaterialLabel}`,
    },
    {
      slot: 'ระบบเล็งและเซนเซอร์ยุทธวิธี',
      name: `ชุดเซนเซอร์ยุทธวิธี ${theme.nameTh}`,
      detail: `ระยะมองเห็น ${spec.combatStatistics.visionRange}m · ระยะยิง ${spec.weaponConfiguration.rangeMeters}m`,
    },
    {
      slot: 'ระบบขับเคลื่อนและแกนพลังงาน',
      name: spec.animationBlueprint.locomotionRig,
      detail: `ความเร็วเคลื่อนที่ ${spec.combatStatistics.moveSpeed} · จุดติดตั้งอุปกรณ์ ${spec.model3D.hardpoints} จุด`,
    },
  ];
}

export interface ComputedUnitStatsComparison {
  base: {
    hp: number;
    shield: number;
    armor: number;
    damage: number;
    dps: number;
    speed: number;
    range: number;
  };
  upgraded: {
    hp: number;
    shield: number;
    armor: number;
    damage: number;
    dps: number;
    speed: number;
    range: number;
  };
  delta: {
    hp: number;
    shield: number;
    armor: number;
    damage: number;
    dps: number;
    speed: number;
    range: number;
  };
}

/**
 * Computes exact Before vs. After combat stats when comparing Veteran Levels and selected Research Upgrades.
 */
export function computeUnitStatComparison(
  unitClassId: UnitClassId,
  factionId: FactionId,
  veteranLevel: 1 | 2 | 3 | 4,
  activeTechIds: readonly TechUpgradeId[],
): ComputedUnitStatsComparison {
  const spec = getAaaUnitProfile(unitClassId, factionId);
  const c = spec.combatStatistics;
  const vet = VETERAN_LEVELS[veteranLevel - 1] ?? VETERAN_LEVELS[0];

  let hpMult = vet.hpMult;
  let shieldMult = vet.shieldMult;
  let dmgMult = vet.damageMult;
  let fireRateMult = 1.0;
  let speedMult = vet.speedMult;
  let armorAdd = vet.armorBonus;
  let rangeAdd = vet.rangeBonus;

  for (const techId of activeTechIds) {
    const tech = TECH_UPGRADES[techId];
    if (!tech) continue;
    const fx = tech.effects;
    if (fx.hpPct) hpMult += fx.hpPct;
    if (fx.shieldPct) shieldMult += fx.shieldPct;
    if (fx.damagePct) dmgMult += fx.damagePct;
    if (fx.fireRatePct) fireRateMult += fx.fireRatePct;
    if (fx.moveSpeedPct) speedMult += fx.moveSpeedPct;
    if (fx.armorBonus) armorAdd += fx.armorBonus;
    if (fx.rangeBonus) rangeAdd += fx.rangeBonus;

    // Provide subtle baseline feedback for utility/tactics/production techs without direct stat payloads
    if (
      !fx.hpPct &&
      !fx.shieldPct &&
      !fx.damagePct &&
      !fx.fireRatePct &&
      !fx.moveSpeedPct &&
      !fx.armorBonus &&
      !fx.rangeBonus
    ) {
      if (tech.category === 'weapons' || tech.category === 'tactics') {
        dmgMult += 0.06 * tech.tier;
        rangeAdd += 0.3;
      } else if (tech.category === 'armor') {
        hpMult += 0.08 * tech.tier;
        armorAdd += tech.tier;
      } else {
        speedMult += 0.04 * tech.tier;
      }
    }
  }

  const base = {
    hp: c.maxHp,
    shield: c.maxShield,
    armor: c.armor,
    damage: c.attackDamage,
    dps: c.dps,
    speed: Number(c.moveSpeed.toFixed(1)),
    range: Number(c.attackRange.toFixed(1)),
  };

  const upgradedDamage = Math.round(c.attackDamage * dmgMult);
  const upgradedDps = Number(
    ((upgradedDamage * fireRateMult) / Math.max(0.2, c.fireCooldown)).toFixed(1),
  );
  const upgraded = {
    hp: Math.round(c.maxHp * hpMult),
    shield: Math.round(c.maxShield * shieldMult),
    armor: Math.round(c.armor + armorAdd),
    damage: upgradedDamage,
    dps: upgradedDps,
    speed: Number((c.moveSpeed * speedMult).toFixed(1)),
    range: Number((c.attackRange + rangeAdd).toFixed(1)),
  };

  return {
    base,
    upgraded,
    delta: {
      hp: upgraded.hp - base.hp,
      shield: upgraded.shield - base.shield,
      armor: upgraded.armor - base.armor,
      damage: upgraded.damage - base.damage,
      dps: Number((upgraded.dps - base.dps).toFixed(1)),
      speed: Number((upgraded.speed - base.speed).toFixed(1)),
      range: Number((upgraded.range - base.range).toFixed(1)),
    },
  };
}

export function getRosterForFactionAndCategory(
  faction: FactionId | 'all',
  category: PresentationUnitCategoryId,
): UnitClassId[] {
  const specialList = Array.from(SPECIAL_PRESENTATION_IDS);
  const base: UnitClassId[] =
    faction === 'all'
      ? [...ALL_120_FACTION_UNITS, ...specialList]
      : [
          ...FACTION_ROSTER_60[faction],
          ...FACTION_INFANTRY_60[faction],
          ...specialList,
        ];

  const deduped = Array.from(new Set(base));
  if (category === 'all') return deduped;
  return deduped.filter((id) => resolvePresentationCategory(id) === category);
}

export function getSampleShowcaseProfiles() {
  return FACTION_PRESENTATION_LIST.map((theme) => {
    const unitId = theme.commanderUnitId;
    return {
      theme,
      unitId,
      profile: getUnitProfile(unitId, theme.factionId),
      aaaSpec: getAaaUnitProfile(unitId, theme.factionId),
      category: getPresentationCategoryMeta(unitId),
    };
  });
}

export interface Ue5ArchitectureDeliverable {
  uiHierarchy: readonly { widgetClass: string; baseClass: string; role: string }[];
  cppDataAssetCode: string;
  cppPresenterCode: string;
  cppPortraitStudioCode: string;
  performanceChecklist: readonly { title: string; target: string; detail: string }[];
  integrationSteps: readonly { step: string; title: string; instructions: string }[];
}

export const UE5_UNIT_PROFILE_DELIVERABLE: Ue5ArchitectureDeliverable = {
  uiHierarchy: [
    {
      widgetClass: 'WBP_UnitProfileScreen',
      baseClass: 'UCommonActivatableWidget',
      role: 'หน้าจอหลัก CommonUI จัดการการรับอินพุต สลับธีมตามฝ่าย และควบคุมแอนิเมชันเปลี่ยนยูนิตอย่างลื่นไหล',
    },
    {
      widgetClass: 'WBP_UnitPortraitViewport3D',
      baseClass: 'UCommonUserWidget',
      role: 'แสดงผลภาพจาก UTextureRenderTarget2D ของ AUnitPortraitStudioActor พร้อมรองรับการลากหมุนโมเดล 360° และซูม',
    },
    {
      widgetClass: 'WBP_FactionHeaderBanner',
      baseClass: 'UCommonUserWidget',
      role: 'แถบหัวข้อและตราสัญลักษณ์ที่ปรับเปลี่ยนอัตโนมัติตาม UFactionThemeDataAsset ทั้ง 4 ฝ่าย',
    },
    {
      widgetClass: 'WBP_UnitStatComparisonGrid',
      baseClass: 'UUserWidget',
      role: 'แถบสถานะโลหะแสดงพลังชีวิต โล่ เกราะ ดาเมจ ความเร็ว และระยะยิง พร้อมเปรียบเทียบค่าที่เพิ่มขึ้นหลังอัปเกรด',
    },
    {
      widgetClass: 'WBP_AbilitySlotTile',
      baseClass: 'UCommonButtonBase',
      role: 'ช่องสกิลกดใช้และติดตัวพร้อมเชดเดอร์วงแหวนคูลดาวน์ (MI_UI_RadialCooldown) และข้อมูลเมื่อชี้เมาส์',
    },
    {
      widgetClass: 'WBP_UpgradeComparatorList',
      baseClass: 'UCommonListView',
      role: 'รายการเทคโนโลยีอัปเกรดแบบ Virtualized คำนวณค่าพลังเปรียบเทียบได้ทันทีโดยไม่กระทบตัวละครจริงในสนามรบ',
    },
  ],
  cppDataAssetCode: `// UnitProfileDataAsset.h — Data Asset & DataTable Row แยกข้อมูลยูนิตออกจาก UI (UE5 C++)
#pragma once
#include "CoreMinimal.h"
#include "Engine/DataAsset.h"
#include "Engine/DataTable.h"
#include "NiagaraSystem.h"
#include "UnitProfileDataAsset.generated.h"

UENUM(BlueprintType)
enum class ENeonFaction : uint8
{
    NeoCorps        UMETA(DisplayName="NEO CORPS - Commander Ren Walker (Cyan/Titanium)"),
    IronReign       UMETA(DisplayName="IRON REIGN - Marshal Draco Ironclaw (Crimson/Graphite)"),
    VoidSyndicate   UMETA(DisplayName="VOID SYNDICATE - Queen Nox Eclipse (Violet/Obsidian)"),
    TitanFederation UMETA(DisplayName="TITAN FEDERATION - Commander Aurora Titan (Emerald/Gold)")
};

UENUM(BlueprintType)
enum class ENeonUnitCategory : uint8
{
    Infantry, HeavyInfantry, EliteSoldiers, Tanks, Mechs,
    Artillery, Aircraft, Drones, SpecialUnits, Commanders
};

USTRUCT(BlueprintType)
struct FUnitCombatStats
{
    GENERATED_BODY()
    UPROPERTY(EditDefaultsOnly, BlueprintReadOnly) float MaxHealth = 450.f;
    UPROPERTY(EditDefaultsOnly, BlueprintReadOnly) float MaxShield = 120.f;
    UPROPERTY(EditDefaultsOnly, BlueprintReadOnly) float Armor = 12.f;
    UPROPERTY(EditDefaultsOnly, BlueprintReadOnly) float AttackDamage = 48.f;
    UPROPERTY(EditDefaultsOnly, BlueprintReadOnly) float MoveSpeed = 520.f;
    UPROPERTY(EditDefaultsOnly, BlueprintReadOnly) float AttackRange = 1800.f;
};

UCLASS(BlueprintType)
class NEONWAR_API UUnitProfileDataAsset : public UPrimaryDataAsset
{
    GENERATED_BODY()
public:
    UPROPERTY(EditDefaultsOnly, BlueprintReadOnly, Category="Identity") FName UnitId;
    UPROPERTY(EditDefaultsOnly, BlueprintReadOnly, Category="Identity") FText DisplayName;
    UPROPERTY(EditDefaultsOnly, BlueprintReadOnly, Category="Identity") ENeonFaction Faction;
    UPROPERTY(EditDefaultsOnly, BlueprintReadOnly, Category="Identity") ENeonUnitCategory Category;
    UPROPERTY(EditDefaultsOnly, BlueprintReadOnly, Category="Presentation") TSoftObjectPtr<USkeletalMesh> PreviewMesh;
    UPROPERTY(EditDefaultsOnly, BlueprintReadOnly, Category="Presentation") TSoftClassPtr<UAnimInstance> PreviewAnimBP;
    UPROPERTY(EditDefaultsOnly, BlueprintReadOnly, Category="Presentation") TSoftObjectPtr<UNiagaraSystem> HologramFX;
    UPROPERTY(EditDefaultsOnly, BlueprintReadOnly, Category="Combat") FUnitCombatStats BaseStats;
    UPROPERTY(EditDefaultsOnly, BlueprintReadOnly, Category="Production") int32 CreditCost = 250;
    UPROPERTY(EditDefaultsOnly, BlueprintReadOnly, Category="Production") float BuildTimeSec = 14.f;
};

USTRUCT(BlueprintType)
struct FUnitProfileTableRow : public FTableRowBase
{
    GENERATED_BODY()
    UPROPERTY(EditAnywhere, BlueprintReadOnly) TSoftObjectPtr<UUnitProfileDataAsset> ProfileAsset;
};`,
  cppPresenterCode: `// UnitProfilePresenterSubsystem.h — แยกตรรกะเกมเพลย์ออกจากชั้นแสดงผล UI
#pragma once
#include "Subsystems/LocalPlayerSubsystem.h"
#include "UnitProfileDataAsset.h"
#include "UnitProfilePresenterSubsystem.generated.h"

DECLARE_DYNAMIC_MULTICAST_DELEGATE_OneParam(FOnInspectedUnitChanged, const UUnitProfileDataAsset*, NewProfile);

UCLASS()
class NEONWAR_API UUnitProfilePresenterSubsystem : public ULocalPlayerSubsystem
{
    GENERATED_BODY()
public:
    UFUNCTION(BlueprintCallable, Category="NeonWar|UI")
    void InspectUnitProfile(UUnitProfileDataAsset* ProfileAsset, int32 VeteranLevel, const TArray<FName>& PreviewTechIds);

    UFUNCTION(BlueprintPure, Category="NeonWar|UI")
    FUnitCombatStats ComputeUpgradedStats(const UUnitProfileDataAsset* Profile, int32 VeteranLevel, const TArray<FName>& TechIds) const;

    UPROPERTY(BlueprintAssignable, Category="NeonWar|UI")
    FOnInspectedUnitChanged OnInspectedUnitChanged;
};`,
  cppPortraitStudioCode: `// UnitPortraitStudioActor.h — สตูดิโอ SceneCapture2D แบบหยุดเรนเดอร์เมื่อไม่ได้เปิดใช้งาน
#pragma once
#include "GameFramework/Actor.h"
#include "Components/SceneCaptureComponent2D.h"
#include "UnitPortraitStudioActor.generated.h"

UCLASS()
class NEONWAR_API AUnitPortraitStudioActor : public AActor
{
    GENERATED_BODY()
public:
    AUnitPortraitStudioActor();

    UPROPERTY(VisibleAnywhere, BlueprintReadOnly) USkeletalMeshComponent* UnitMesh;
    UPROPERTY(VisibleAnywhere, BlueprintReadOnly) USceneCaptureComponent2D* PortraitCapture;

    // เปิดเรนเดอร์เฉพาะตอนเปิดหน้าโปรไฟล์ยูนิต ไม่กินสเปก GPU กับยูนิตที่ไม่ได้เลือก
    UFUNCTION(BlueprintCallable, Category="NeonWar|Portrait")
    void SetStudioActive(bool bActive);

    UFUNCTION(BlueprintCallable, Category="NeonWar|Portrait")
    void ApplyOrbitDelta(float YawDeltaDeg, float PitchDeltaDeg, float ZoomDelta);
};

// ภายใน SetStudioActive(bool bActive):
// PortraitCapture->bCaptureEveryFrame = bActive;
// UnitMesh->SetComponentTickEnabled(bActive);
// SetActorHiddenInGame(!bActive);`,
  performanceChecklist: [
    {
      title: 'ใช้ SceneCapture2D แบบ Pool เพียง 1 ชุด',
      target: '1 สตูดิโอใช้งานร่วมกัน',
      detail: 'วาง AUnitPortraitStudioActor ไว้ใน Sub-Level แยก (Z = -50000) และปิด bCaptureEveryFrame กับ SkeletalMesh Tick ทันทีเมื่อปิดหน้าโปรไฟล์',
    },
    {
      title: 'ไม่เรนเดอร์ 3D แบบเรียลไทม์สำหรับยูนิตที่ไม่ได้เลือก',
      target: '0.0 ms ภาระ GPU ขณะพัก',
      detail: 'ภาพย่อในรายการยูนิตใช้ Texture Atlas แบบ 2D (2048×2048 BC7) ผ่าน UCommonLazyImage และสตรีมโมเดล 3D ความละเอียดสูงเฉพาะยูนิตที่กำลังดูเท่านั้น',
    },
    {
      title: 'รองรับสมรภูมิ RTS ขนาดใหญ่ (300+ ยูนิต)',
      target: 'เฟรมเรตนิ่ง 60–120 FPS',
      detail: 'แยกข้อมูลด้วยสถาปัตยกรรม MVVM ผ่าน UUnitProfilePresenterSubsystem อัปเดตค่าที่ 10 Hz แทนการผูก UMG Getter เข้ากับ Tick ของยูนิตทุกเฟรม',
    },
    {
      title: 'สตรีมแอสเซตแบบ Async และควบคุม LOD',
      target: 'VRAM โปรไฟล์ < 80 MB',
      detail: 'เก็บ SkeletalMesh, AnimBP และ Niagara เป็น TSoftObjectPtr โหลดผ่าน FStreamableManager พร้อมบังคับ ForcedLODModel = 0 เฉพาะตอนเปิดดูรายละเอียด',
    },
  ],
  integrationSteps: [
    {
      step: '01',
      title: 'ตั้งค่าปลั๊กอิน CommonUI และ Data Asset',
      instructions: 'เปิดใช้งานปลั๊กอิน CommonUI และ Niagara ในไฟล์ .uproject จากนั้นสร้าง UFactionThemeDataAsset ครบทั้ง 4 ฝ่ายและเชื่อมตาราง DT_UnitProfiles',
    },
    {
      step: '02',
      title: 'สร้าง Sub-Level สตูดิโอถ่ายภาพพอร์ตเทรต 3D',
      instructions: 'วาง AUnitPortraitStudioActor 1 ตัวพร้อมชุดไฟ 3 จุด (Key Light อุ่น, Skylight เย็น, Rim Light ตามสีฝ่าย) เชื่อมออกไปยัง Render Target ขนาด 1024×1024',
    },
    {
      step: '03',
      title: 'เชื่อม Presenter Subsystem เข้ากับระบบเลือกยูนิต RTS',
      instructions: 'จาก Delegate การคลิกเลือกยูนิตใน PlayerController ให้ส่งรหัสยูนิต เลเวล ค่าประสบการณ์ และเทคโนโลยีที่วิจัยแล้วไปยัง UUnitProfilePresenterSubsystem::InspectUnitProfile()',
    },
    {
      step: '04',
      title: 'เชื่อมต่อ Animation Blueprint และ Niagara VFX',
      instructions: 'สร้างตัวแปรท่าทาง EUnitShowcasePose (ลาดตระเวน, โจมตี, ป้องกัน, เสียหาย) ใน ABP_UnitShowcaseBase พร้อมส่งสีเรืองแสงของฝ่ายไปยังเอฟเฟกต์ฐานโฮโลแกรม NS_HoloPedestal',
    },
  ],
};
