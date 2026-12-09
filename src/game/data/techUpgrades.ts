export enum TechUpgradeId {
  // === 1. Weapons & Firepower (5) ===
  OverchargedCapacitors = 'overcharged_capacitors',
  RailgunAccelerators = 'railgun_accelerators',
  HighExplosiveOrdnance = 'high_explosive_ordnance',
  SmartTargetingMatrix = 'smart_targeting_matrix',
  PlasmaSuperheating = 'plasma_superheating',

  // === 2. Armor, Shields & Survivability (5) ===
  CompositeArmor = 'composite_armor',
  ReactiveEraPlating = 'reactive_era_plating',
  AegisShieldHarmonics = 'aegis_shield_harmonics',
  NanobotHullRegen = 'nanobot_hull_regen',
  ReinforcedFortifications = 'reinforced_fortifications',

  // === 3. Economy, Mining & Energy (5) ===
  CrystalExtraction = 'crystal_extraction',
  FusionGridOptimization = 'fusion_grid_optimization',
  AutomatedOreSmelting = 'automated_ore_smelting',
  QuantumCoreRefining = 'quantum_core_refining',
  DeepCrustGeothermal = 'deep_crust_geothermal',

  // === 4. Production & Logistics (5) ===
  TankAssemblyAutomation = 'tank_assembly_automation',
  RapidInfantryExosuits = 'rapid_infantry_exosuits',
  AeroDroneFabrication = 'aero_drone_fabrication',
  ModularConstructionCranes = 'modular_construction_cranes',
  OverclockedTurboDrives = 'overclocked_turbo_drives',

  // === 5. Tactical Command, Sensors & Superweapons (5) ===
  LongRangeSatCom = 'long_range_sat_com',
  ArtilleryBallisticsComputer = 'artillery_ballistics_computer',
  NeuralResearchAccelerators = 'neural_research_accelerators',
  IonCapacitorOverdrive = 'ion_capacitor_overdrive',
  EmpCountermeasureSuite = 'emp_countermeasure_suite',
}

export type TechCategoryId = 'weapons' | 'armor' | 'economy' | 'production' | 'tactics';

export interface TechCategoryMeta {
  id: TechCategoryId;
  label: string;
  accentHex: string;
}

export const TECH_CATEGORIES: TechCategoryMeta[] = [
  { id: 'weapons', label: 'อาวุธ', accentHex: '#FF4E6A' },
  { id: 'armor', label: 'เกราะ/โล่', accentHex: '#35BFFF' },
  { id: 'economy', label: 'เศรษฐกิจ', accentHex: '#FFC247' },
  { id: 'production', label: 'การผลิต', accentHex: '#43E68B' },
  { id: 'tactics', label: 'ยุทธวิธี', accentHex: '#C084FC' },
];

export interface TechEffectPayload {
  damagePct?: number;
  fireRatePct?: number;
  rangeBonus?: number;
  splashBonus?: number;
  hpPct?: number;
  armorBonus?: number;
  shieldPct?: number;
  regenPerSec?: number;
  buildingHpPct?: number;
  buildingArmorBonus?: number;
  harvestPct?: number;
  powerOutputPct?: number;
  passiveCreditsPerSec?: number;
  passiveCrystalsPerSec?: number;
  tankProdSpeedPct?: number;
  infantryProdSpeedPct?: number;
  airProdSpeedPct?: number;
  buildSpeedPct?: number;
  moveSpeedPct?: number;
  visionBonus?: number;
  turretDamagePct?: number;
  turretRangeBonus?: number;
  researchSpeedPct?: number;
  superweaponChargePct?: number;
}

export interface TechUpgradeTemplate {
  id: TechUpgradeId;
  code: string;
  tier: 1 | 2 | 3;
  category: TechCategoryId;
  name: string;
  description: string;
  creditCost: number;
  crystalCost: number;
  /** Data Core cost — strictly the ONLY resource used for technology research */
  dataCoreCost?: number;
  researchTime: number;
  requiresTech?: TechUpgradeId;
  effects: TechEffectPayload;
}

/**
 * Computes the strict Data Core cost for any of the 25 technologies.
 * Data Core is exclusively dedicated to technology research (never buildings or units).
 */
export function getTechDataCoreCost(tpl: TechUpgradeTemplate): number {
  if (typeof tpl.dataCoreCost === 'number' && tpl.dataCoreCost > 0) {
    return tpl.dataCoreCost;
  }
  const tierBase = tpl.tier === 1 ? 45 : tpl.tier === 2 ? 75 : 115;
  return tierBase + Math.round(tpl.crystalCost * 0.45);
}

export const TECH_UPGRADES: Record<TechUpgradeId, TechUpgradeTemplate> = {
  // ===== 1. WEAPONS & FIREPOWER (5) =====
  [TechUpgradeId.OverchargedCapacitors]: {
    id: TechUpgradeId.OverchargedCapacitors,
    code: 'WPN-01',
    tier: 1,
    category: 'weapons',
    name: 'ตัวเก็บประจุนีออนโอเวอร์ชาร์จ',
    description: 'เพิ่มพลังโจมตีอาวุธของยูนิตและป้อมปืนทุกกระบอก +18%',
    creditCost: 600,
    crystalCost: 40,
    researchTime: 7,
    effects: { damagePct: 0.18, turretDamagePct: 0.12 },
  },
  [TechUpgradeId.RailgunAccelerators]: {
    id: TechUpgradeId.RailgunAccelerators,
    code: 'WPN-02',
    tier: 2,
    category: 'weapons',
    name: 'รางเร่งอนุภาคเรลกัน',
    description: 'เพิ่มระยะยิงอาวุธยูนิตทุกชนิด +0.9 ช่อง และพลังโจมตี +10%',
    creditCost: 780,
    crystalCost: 55,
    researchTime: 9,
    requiresTech: TechUpgradeId.OverchargedCapacitors,
    effects: { rangeBonus: 0.9, damagePct: 0.1 },
  },
  [TechUpgradeId.HighExplosiveOrdnance]: {
    id: TechUpgradeId.HighExplosiveOrdnance,
    code: 'WPN-03',
    tier: 2,
    category: 'weapons',
    name: 'กระสุนหัวรบแรงสูง HE-Plasma',
    description: 'เพิ่มรัศมีระเบิด Splash +0.45 ช่อง และความเสียหายป้อม/ปืนใหญ่ +14%',
    creditCost: 820,
    crystalCost: 60,
    researchTime: 9.5,
    requiresTech: TechUpgradeId.OverchargedCapacitors,
    effects: { splashBonus: 0.45, damagePct: 0.08, turretDamagePct: 0.14 },
  },
  [TechUpgradeId.SmartTargetingMatrix]: {
    id: TechUpgradeId.SmartTargetingMatrix,
    code: 'WPN-04',
    tier: 2,
    category: 'weapons',
    name: 'เมทริกซ์ล็อกเป้าอัจฉริยะ AI',
    description: 'เพิ่มอัตรายิง (Fire Rate) ของยูนิตและป้อมปืน +16%',
    creditCost: 750,
    crystalCost: 50,
    researchTime: 8.5,
    effects: { fireRatePct: 0.16 },
  },
  [TechUpgradeId.PlasmaSuperheating]: {
    id: TechUpgradeId.PlasmaSuperheating,
    code: 'WPN-05',
    tier: 3,
    category: 'weapons',
    name: 'เตาเผาพลาสมาอุณหภูมิยิ่งยวด',
    description: 'ขั้นสุดยอด: เพิ่มพลังโจมตีทุกอาวุธ +20% และอัตรายิง +10%',
    creditCost: 1150,
    crystalCost: 95,
    researchTime: 12,
    requiresTech: TechUpgradeId.RailgunAccelerators,
    effects: { damagePct: 0.2, fireRatePct: 0.1 },
  },

  // ===== 2. ARMOR, SHIELDS & SURVIVABILITY (5) =====
  [TechUpgradeId.CompositeArmor]: {
    id: TechUpgradeId.CompositeArmor,
    code: 'ARM-01',
    tier: 1,
    category: 'armor',
    name: 'เกราะคอมโพสิตเสริมแรง',
    description: 'เพิ่มพลังชีวิตสูงสุดยูนิต +18% และเกราะป้องกัน +5',
    creditCost: 580,
    crystalCost: 35,
    researchTime: 7,
    effects: { hpPct: 0.18, armorBonus: 5 },
  },
  [TechUpgradeId.ReactiveEraPlating]: {
    id: TechUpgradeId.ReactiveEraPlating,
    code: 'ARM-02',
    tier: 2,
    category: 'armor',
    name: 'เกราะปฏิกิริยา ERA นาโนคาร์บอน',
    description: 'เพิ่มเกราะยูนิต +8 และพลังชีวิต +14% ต้านทานปืนใหญ่และจรวด',
    creditCost: 820,
    crystalCost: 55,
    researchTime: 9,
    requiresTech: TechUpgradeId.CompositeArmor,
    effects: { hpPct: 0.14, armorBonus: 8 },
  },
  [TechUpgradeId.AegisShieldHarmonics]: {
    id: TechUpgradeId.AegisShieldHarmonics,
    code: 'ARM-03',
    tier: 2,
    category: 'armor',
    name: 'คลื่นม่านพลังเอจิสฮาร์มอนิก',
    description: 'เพิ่มความจุม่านพลัง (Shield) ของยูนิตทุกหน่วย +30%',
    creditCost: 780,
    crystalCost: 60,
    researchTime: 8.5,
    effects: { shieldPct: 0.3 },
  },
  [TechUpgradeId.NanobotHullRegen]: {
    id: TechUpgradeId.NanobotHullRegen,
    code: 'ARM-04',
    tier: 3,
    category: 'armor',
    name: 'ฝูงนาโนบอตซ่อมตัวถังอัตโนมัติ',
    description: 'ฟื้นฟูพลังชีวิตให้ยูนิตฝ่ายเราทุกหน่วยอย่างต่อเนื่อง +5 HP/วินาที',
    creditCost: 1050,
    crystalCost: 85,
    researchTime: 11,
    requiresTech: TechUpgradeId.AegisShieldHarmonics,
    effects: { regenPerSec: 5 },
  },
  [TechUpgradeId.ReinforcedFortifications]: {
    id: TechUpgradeId.ReinforcedFortifications,
    code: 'ARM-05',
    tier: 1,
    category: 'armor',
    name: 'คอนกรีตไทเทเนียมเสริมฐานทัพ',
    description: 'เพิ่มพลังชีวิตสิ่งก่อสร้าง กำแพง และป้อมปืน +30% และเกราะ +8',
    creditCost: 620,
    crystalCost: 35,
    researchTime: 7.5,
    effects: { buildingHpPct: 0.3, buildingArmorBonus: 8 },
  },

  // ===== 3. ECONOMY, MINING & ENERGY (5) =====
  [TechUpgradeId.CrystalExtraction]: {
    id: TechUpgradeId.CrystalExtraction,
    code: 'ECO-01',
    tier: 1,
    category: 'economy',
    name: 'หัวขุดสั่นพ้องคริสตัล',
    description: 'เพิ่มผลผลิตเครดิตและคริสตัลจากการเก็บแร่ของรถขุด +28%',
    creditCost: 500,
    crystalCost: 25,
    researchTime: 6,
    effects: { harvestPct: 0.28 },
  },
  [TechUpgradeId.FusionGridOptimization]: {
    id: TechUpgradeId.FusionGridOptimization,
    code: 'ECO-02',
    tier: 1,
    category: 'economy',
    name: 'โครงข่ายฟิวชันจ่ายไฟเสถียร',
    description: 'เพิ่มกำลังการผลิตพลังงานไฟฟ้าของโรงไฟฟ้าทุกแห่ง +25%',
    creditCost: 520,
    crystalCost: 25,
    researchTime: 6.5,
    effects: { powerOutputPct: 0.25 },
  },
  [TechUpgradeId.AutomatedOreSmelting]: {
    id: TechUpgradeId.AutomatedOreSmelting,
    code: 'ECO-03',
    tier: 2,
    category: 'economy',
    name: 'เตาหลอมอัตโนมัติแรงดันสูง',
    description: 'สร้างรายได้เครดิตอัตโนมัติ +22/วิ และเพิ่มผลผลิตเก็บแร่ +15%',
    creditCost: 760,
    crystalCost: 45,
    researchTime: 8.5,
    requiresTech: TechUpgradeId.CrystalExtraction,
    effects: { passiveCreditsPerSec: 22, harvestPct: 0.15 },
  },
  [TechUpgradeId.QuantumCoreRefining]: {
    id: TechUpgradeId.QuantumCoreRefining,
    code: 'ECO-04',
    tier: 2,
    category: 'economy',
    name: 'การสังเคราะห์ผลึกควอนตัมบริสุทธิ์',
    description: 'สร้างคริสตัลอัตโนมัติ +3.5/วิ เพื่อสนับสนุนกองทัพขั้นสูงและงานวิจัย',
    creditCost: 820,
    crystalCost: 40,
    researchTime: 9,
    requiresTech: TechUpgradeId.CrystalExtraction,
    effects: { passiveCrystalsPerSec: 3.5 },
  },
  [TechUpgradeId.DeepCrustGeothermal]: {
    id: TechUpgradeId.DeepCrustGeothermal,
    code: 'ECO-05',
    tier: 3,
    category: 'economy',
    name: 'ขุดเจาะพลังงานแมกมาใต้เปลือกดาว',
    description: 'เพิ่มพลังงานไฟฟ้า +30% พร้อมรายได้ +30 เครดิต/วิ และ +2 คริสตัล/วิ',
    creditCost: 1100,
    crystalCost: 80,
    researchTime: 11,
    requiresTech: TechUpgradeId.FusionGridOptimization,
    effects: { powerOutputPct: 0.3, passiveCreditsPerSec: 30, passiveCrystalsPerSec: 2 },
  },

  // ===== 4. PRODUCTION & LOGISTICS (5) =====
  [TechUpgradeId.TankAssemblyAutomation]: {
    id: TechUpgradeId.TankAssemblyAutomation,
    code: 'PRD-01',
    tier: 1,
    category: 'production',
    name: 'สายพานแขนกลประกอบรถถังความเร็วสูง',
    description: 'เพิ่มความเร็วผลิตรถถัง ยานเกราะ และหุ่นยนต์รบ +35%',
    creditCost: 620,
    crystalCost: 35,
    researchTime: 7,
    effects: { tankProdSpeedPct: 0.35 },
  },
  [TechUpgradeId.RapidInfantryExosuits]: {
    id: TechUpgradeId.RapidInfantryExosuits,
    code: 'PRD-02',
    tier: 1,
    category: 'production',
    name: 'ชุดเกราะโครงกระดูกฝึกเร็ว Exosuit',
    description: 'เพิ่มความเร็วฝึกทหารทุกหน่วย +40% และเพิ่มความเร็วเดิน +10%',
    creditCost: 540,
    crystalCost: 25,
    researchTime: 6.5,
    effects: { infantryProdSpeedPct: 0.4, moveSpeedPct: 0.1 },
  },
  [TechUpgradeId.AeroDroneFabrication]: {
    id: TechUpgradeId.AeroDroneFabrication,
    code: 'PRD-03',
    tier: 2,
    category: 'production',
    name: 'การพิมพ์ 3 มิติอากาศยานและฝูงโดรน',
    description: 'เพิ่มความเร็วผลิตเครื่องบิน โดรน และกองเรือรบ +38%',
    creditCost: 760,
    crystalCost: 50,
    researchTime: 8.5,
    effects: { airProdSpeedPct: 0.38 },
  },
  [TechUpgradeId.ModularConstructionCranes]: {
    id: TechUpgradeId.ModularConstructionCranes,
    code: 'PRD-04',
    tier: 2,
    category: 'production',
    name: 'เครนนาโนก่อสร้างโมดูลาร์',
    description: 'เพิ่มความเร็วสร้างสิ่งก่อสร้างทุกชนิด +45% และผลิตรถถัง +15%',
    creditCost: 720,
    crystalCost: 45,
    researchTime: 8,
    effects: { buildSpeedPct: 0.45, tankProdSpeedPct: 0.15 },
  },
  [TechUpgradeId.OverclockedTurboDrives]: {
    id: TechUpgradeId.OverclockedTurboDrives,
    code: 'PRD-05',
    tier: 3,
    category: 'production',
    name: 'เครื่องยนต์เทอร์โบพลาสมาโอเวอร์คล็อก',
    description: 'เพิ่มความเร็วเคลื่อนที่ของยูนิตทุกหน่วย +18% และผลิตรถถังเร็วขึ้นอีก +20%',
    creditCost: 980,
    crystalCost: 75,
    researchTime: 10.5,
    requiresTech: TechUpgradeId.TankAssemblyAutomation,
    effects: { moveSpeedPct: 0.18, tankProdSpeedPct: 0.2 },
  },

  // ===== 5. TACTICAL COMMAND, SENSORS & SUPERWEAPONS (5) =====
  [TechUpgradeId.LongRangeSatCom]: {
    id: TechUpgradeId.LongRangeSatCom,
    code: 'TAC-01',
    tier: 1,
    category: 'tactics',
    name: 'เครือข่ายดาวเทียมลาดตระเวนวงโคจร',
    description: 'ขยายระยะมองเห็น (Vision) ของยูนิตและสิ่งก่อสร้างทั้งหมด +2.5 ช่อง',
    creditCost: 540,
    crystalCost: 30,
    researchTime: 6.5,
    effects: { visionBonus: 2.5 },
  },
  [TechUpgradeId.ArtilleryBallisticsComputer]: {
    id: TechUpgradeId.ArtilleryBallisticsComputer,
    code: 'TAC-02',
    tier: 2,
    category: 'tactics',
    name: 'คอมพิวเตอร์วิถีกระสุนปืนใหญ่พิสัยไกล',
    description: 'เพิ่มระยะยิงป้อมปืนและป้อมปืนใหญ่ +2.0 ช่อง และพลังโจมตีป้อม +22%',
    creditCost: 780,
    crystalCost: 55,
    researchTime: 8.5,
    requiresTech: TechUpgradeId.LongRangeSatCom,
    effects: { turretRangeBonus: 2.0, turretDamagePct: 0.22 },
  },
  [TechUpgradeId.NeuralResearchAccelerators]: {
    id: TechUpgradeId.NeuralResearchAccelerators,
    code: 'TAC-03',
    tier: 1,
    category: 'tactics',
    name: 'ควอนตัมนิวรัลเร่งงานวิจัย',
    description: 'เพิ่มความเร็วในการวิจัยเทคโนโลยีทั้งหมด +40%',
    creditCost: 580,
    crystalCost: 35,
    researchTime: 6,
    effects: { researchSpeedPct: 0.4 },
  },
  [TechUpgradeId.IonCapacitorOverdrive]: {
    id: TechUpgradeId.IonCapacitorOverdrive,
    code: 'TAC-04',
    tier: 3,
    category: 'tactics',
    name: 'โอเวอร์ไดรฟ์หอคอยลำแสงไอออน',
    description: 'เร่งความเร็วชาร์จอาวุธมหาประลัย (Superweapon) +45% และเพิ่มระยะมองเห็น +1.5',
    creditCost: 1120,
    crystalCost: 90,
    researchTime: 11,
    requiresTech: TechUpgradeId.NeuralResearchAccelerators,
    effects: { superweaponChargePct: 0.45, visionBonus: 1.5 },
  },
  [TechUpgradeId.EmpCountermeasureSuite]: {
    id: TechUpgradeId.EmpCountermeasureSuite,
    code: 'TAC-05',
    tier: 3,
    category: 'tactics',
    name: 'ระบบป้องกันคลื่น EMP และควบคุมสนามรบ',
    description: 'เพิ่มเกราะ +6, ม่านพลัง +20%, อัตรายิง +12% และความเร็วเคลื่อนที่ +10%',
    creditCost: 1200,
    crystalCost: 95,
    researchTime: 12,
    requiresTech: TechUpgradeId.ArtilleryBallisticsComputer,
    effects: { armorBonus: 6, shieldPct: 0.2, fireRatePct: 0.12, moveSpeedPct: 0.1 },
  },
};

export const TECH_UPGRADE_LIST: TechUpgradeTemplate[] = [
  // Weapons
  TECH_UPGRADES[TechUpgradeId.OverchargedCapacitors],
  TECH_UPGRADES[TechUpgradeId.SmartTargetingMatrix],
  TECH_UPGRADES[TechUpgradeId.RailgunAccelerators],
  TECH_UPGRADES[TechUpgradeId.HighExplosiveOrdnance],
  TECH_UPGRADES[TechUpgradeId.PlasmaSuperheating],
  // Armor
  TECH_UPGRADES[TechUpgradeId.CompositeArmor],
  TECH_UPGRADES[TechUpgradeId.ReinforcedFortifications],
  TECH_UPGRADES[TechUpgradeId.ReactiveEraPlating],
  TECH_UPGRADES[TechUpgradeId.AegisShieldHarmonics],
  TECH_UPGRADES[TechUpgradeId.NanobotHullRegen],
  // Economy
  TECH_UPGRADES[TechUpgradeId.CrystalExtraction],
  TECH_UPGRADES[TechUpgradeId.FusionGridOptimization],
  TECH_UPGRADES[TechUpgradeId.AutomatedOreSmelting],
  TECH_UPGRADES[TechUpgradeId.QuantumCoreRefining],
  TECH_UPGRADES[TechUpgradeId.DeepCrustGeothermal],
  // Production
  TECH_UPGRADES[TechUpgradeId.TankAssemblyAutomation],
  TECH_UPGRADES[TechUpgradeId.RapidInfantryExosuits],
  TECH_UPGRADES[TechUpgradeId.ModularConstructionCranes],
  TECH_UPGRADES[TechUpgradeId.AeroDroneFabrication],
  TECH_UPGRADES[TechUpgradeId.OverclockedTurboDrives],
  // Tactics
  TECH_UPGRADES[TechUpgradeId.LongRangeSatCom],
  TECH_UPGRADES[TechUpgradeId.NeuralResearchAccelerators],
  TECH_UPGRADES[TechUpgradeId.ArtilleryBallisticsComputer],
  TECH_UPGRADES[TechUpgradeId.IonCapacitorOverdrive],
  TECH_UPGRADES[TechUpgradeId.EmpCountermeasureSuite],
];
