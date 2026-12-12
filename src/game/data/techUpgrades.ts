export enum TechUpgradeId {
  // === 1. Weapons & Firepower (7: +1 Tier 3, +1 Tier 4) ===
  OverchargedCapacitors = 'overcharged_capacitors',
  RailgunAccelerators = 'railgun_accelerators',
  HighExplosiveOrdnance = 'high_explosive_ordnance',
  SmartTargetingMatrix = 'smart_targeting_matrix',
  PlasmaSuperheating = 'plasma_superheating',
  HyperVelocitySabot = 'hyper_velocity_sabot',
  SingularityOverlordProtocol = 'singularity_overlord_protocol',

  // === 2. Armor, Shields & Survivability (6: +1 Tier 3) ===
  CompositeArmor = 'composite_armor',
  ReactiveEraPlating = 'reactive_era_plating',
  AegisShieldHarmonics = 'aegis_shield_harmonics',
  NanobotHullRegen = 'nanobot_hull_regen',
  ReinforcedFortifications = 'reinforced_fortifications',
  CryoPhaseShielding = 'cryo_phase_shielding',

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

  // === 5. Tactical Command, Sensors & Superweapons (6: +1 Tier 4) ===
  LongRangeSatCom = 'long_range_sat_com',
  ArtilleryBallisticsComputer = 'artillery_ballistics_computer',
  NeuralResearchAccelerators = 'neural_research_accelerators',
  IonCapacitorOverdrive = 'ion_capacitor_overdrive',
  EmpCountermeasureSuite = 'emp_countermeasure_suite',
  OmegaAegisAscension = 'omega_aegis_ascension',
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
  tier: 1 | 2 | 3 | 4;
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

export interface TechGraphicSpec {
  id: TechUpgradeId;
  motifKey: string;
  primaryHex: string;
  secondaryHex: string;
  bgHex: string;
  labelEn: string;
}

/**
 * Unique visual graphic specification for each of the 29 technologies.
 * Every single technology has its own dedicated schematic artwork motif and palette (zero duplicates).
 */
export const TECH_GRAPHIC_SPECS: Record<TechUpgradeId, TechGraphicSpec> = {
  // Weapons (7)
  [TechUpgradeId.OverchargedCapacitors]: {
    id: TechUpgradeId.OverchargedCapacitors,
    motifKey: 'capacitor_twin_coils',
    primaryHex: '#FF4E6A',
    secondaryHex: '#FFD166',
    bgHex: '#1d0810',
    labelEn: 'CAPACITOR COIL',
  },
  [TechUpgradeId.RailgunAccelerators]: {
    id: TechUpgradeId.RailgunAccelerators,
    motifKey: 'railgun_magnetic_barrel',
    primaryHex: '#FF6B4A',
    secondaryHex: '#38BDF8',
    bgHex: '#1b0b12',
    labelEn: 'EM RAILGUN',
  },
  [TechUpgradeId.HighExplosiveOrdnance]: {
    id: TechUpgradeId.HighExplosiveOrdnance,
    motifKey: 'he_plasma_warhead',
    primaryHex: '#FF5522',
    secondaryHex: '#FACC15',
    bgHex: '#210c07',
    labelEn: 'HE WARHEAD',
  },
  [TechUpgradeId.SmartTargetingMatrix]: {
    id: TechUpgradeId.SmartTargetingMatrix,
    motifKey: 'ai_reticle_matrix',
    primaryHex: '#F43F5E',
    secondaryHex: '#22D3EE',
    bgHex: '#190914',
    labelEn: 'AI TARGETING',
  },
  [TechUpgradeId.PlasmaSuperheating]: {
    id: TechUpgradeId.PlasmaSuperheating,
    motifKey: 'plasma_furnace_core',
    primaryHex: '#FF2E63',
    secondaryHex: '#FF9E00',
    bgHex: '#24070e',
    labelEn: 'PLASMA CORE',
  },
  [TechUpgradeId.HyperVelocitySabot]: {
    id: TechUpgradeId.HyperVelocitySabot,
    motifKey: 'sabot_mach_dart',
    primaryHex: '#FB7185',
    secondaryHex: '#67E8F9',
    bgHex: '#1e0914',
    labelEn: 'HYPER SABOT T3',
  },
  [TechUpgradeId.SingularityOverlordProtocol]: {
    id: TechUpgradeId.SingularityOverlordProtocol,
    motifKey: 'singularity_blackhole_vortex',
    primaryHex: '#FF1744',
    secondaryHex: '#E879F9',
    bgHex: '#1c0519',
    labelEn: 'SINGULARITY T4',
  },

  // Armor (6)
  [TechUpgradeId.CompositeArmor]: {
    id: TechUpgradeId.CompositeArmor,
    motifKey: 'composite_hex_plates',
    primaryHex: '#38BDF8',
    secondaryHex: '#94A3B8',
    bgHex: '#071625',
    labelEn: 'HEX COMPOSITE',
  },
  [TechUpgradeId.ReactiveEraPlating]: {
    id: TechUpgradeId.ReactiveEraPlating,
    motifKey: 'era_reactive_bricks',
    primaryHex: '#0EA5E9',
    secondaryHex: '#F59E0B',
    bgHex: '#081826',
    labelEn: 'ERA REACTIVE',
  },
  [TechUpgradeId.AegisShieldHarmonics]: {
    id: TechUpgradeId.AegisShieldHarmonics,
    motifKey: 'aegis_dome_waves',
    primaryHex: '#22D3EE',
    secondaryHex: '#818CF8',
    bgHex: '#061a29',
    labelEn: 'AEGIS HARMONIC',
  },
  [TechUpgradeId.NanobotHullRegen]: {
    id: TechUpgradeId.NanobotHullRegen,
    motifKey: 'nanobot_repair_swarm',
    primaryHex: '#2DD4BF',
    secondaryHex: '#4ADE80',
    bgHex: '#061d1e',
    labelEn: 'NANOBOT SWARM',
  },
  [TechUpgradeId.ReinforcedFortifications]: {
    id: TechUpgradeId.ReinforcedFortifications,
    motifKey: 'titanium_bunker_bastion',
    primaryHex: '#60A5FA',
    secondaryHex: '#CBD5E1',
    bgHex: '#0a1628',
    labelEn: 'TITAN BASTION',
  },
  [TechUpgradeId.CryoPhaseShielding]: {
    id: TechUpgradeId.CryoPhaseShielding,
    motifKey: 'cryo_phase_crystal_barrier',
    primaryHex: '#67E8F9',
    secondaryHex: '#E0F2FE',
    bgHex: '#051c2c',
    labelEn: 'CRYO PHASE T3',
  },

  // Economy (5)
  [TechUpgradeId.CrystalExtraction]: {
    id: TechUpgradeId.CrystalExtraction,
    motifKey: 'sonic_crystal_drill',
    primaryHex: '#FBBF24',
    secondaryHex: '#38BDF8',
    bgHex: '#1f1606',
    labelEn: 'SONIC DRILL',
  },
  [TechUpgradeId.FusionGridOptimization]: {
    id: TechUpgradeId.FusionGridOptimization,
    motifKey: 'tokamak_fusion_torus',
    primaryHex: '#F59E0B',
    secondaryHex: '#34D399',
    bgHex: '#1d1405',
    labelEn: 'FUSION TORUS',
  },
  [TechUpgradeId.AutomatedOreSmelting]: {
    id: TechUpgradeId.AutomatedOreSmelting,
    motifKey: 'molten_smelter_crucible',
    primaryHex: '#FB923C',
    secondaryHex: '#FDE047',
    bgHex: '#221105',
    labelEn: 'ORE SMELTER',
  },
  [TechUpgradeId.QuantumCoreRefining]: {
    id: TechUpgradeId.QuantumCoreRefining,
    motifKey: 'quantum_prism_lattice',
    primaryHex: '#E879F9',
    secondaryHex: '#FACC15',
    bgHex: '#1c0b24',
    labelEn: 'QUANTUM PRISM',
  },
  [TechUpgradeId.DeepCrustGeothermal]: {
    id: TechUpgradeId.DeepCrustGeothermal,
    motifKey: 'magma_crust_borehole',
    primaryHex: '#F97316',
    secondaryHex: '#EF4444',
    bgHex: '#230d06',
    labelEn: 'GEOTHERMAL',
  },

  // Production (5)
  [TechUpgradeId.TankAssemblyAutomation]: {
    id: TechUpgradeId.TankAssemblyAutomation,
    motifKey: 'robotic_gantry_arm',
    primaryHex: '#43E68B',
    secondaryHex: '#38BDF8',
    bgHex: '#071d14',
    labelEn: 'TANK GANTRY',
  },
  [TechUpgradeId.RapidInfantryExosuits]: {
    id: TechUpgradeId.RapidInfantryExosuits,
    motifKey: 'exosuit_frame_harness',
    primaryHex: '#34D399',
    secondaryHex: '#FBBF24',
    bgHex: '#071c15',
    labelEn: 'EXOSUIT RIG',
  },
  [TechUpgradeId.AeroDroneFabrication]: {
    id: TechUpgradeId.AeroDroneFabrication,
    motifKey: 'holo_3d_drone_printer',
    primaryHex: '#10B981',
    secondaryHex: '#67E8F9',
    bgHex: '#051b18',
    labelEn: 'AERO PRINTER',
  },
  [TechUpgradeId.ModularConstructionCranes]: {
    id: TechUpgradeId.ModularConstructionCranes,
    motifKey: 'nano_modular_crane',
    primaryHex: '#84CC16',
    secondaryHex: '#FACC15',
    bgHex: '#111d07',
    labelEn: 'NANO CRANE',
  },
  [TechUpgradeId.OverclockedTurboDrives]: {
    id: TechUpgradeId.OverclockedTurboDrives,
    motifKey: 'turbo_plasma_thruster',
    primaryHex: '#22C55E',
    secondaryHex: '#F97316',
    bgHex: '#081d11',
    labelEn: 'TURBO DRIVE',
  },

  // Tactics (6)
  [TechUpgradeId.LongRangeSatCom]: {
    id: TechUpgradeId.LongRangeSatCom,
    motifKey: 'orbital_satcom_dish',
    primaryHex: '#C084FC',
    secondaryHex: '#38BDF8',
    bgHex: '#150c26',
    labelEn: 'ORBIT SATCOM',
  },
  [TechUpgradeId.ArtilleryBallisticsComputer]: {
    id: TechUpgradeId.ArtilleryBallisticsComputer,
    motifKey: 'ballistic_arc_computer',
    primaryHex: '#A855F7',
    secondaryHex: '#FB923C',
    bgHex: '#170a24',
    labelEn: 'BALLISTICS AI',
  },
  [TechUpgradeId.NeuralResearchAccelerators]: {
    id: TechUpgradeId.NeuralResearchAccelerators,
    motifKey: 'neural_synapse_chip',
    primaryHex: '#818CF8',
    secondaryHex: '#22D3EE',
    bgHex: '#0e0f29',
    labelEn: 'NEURAL CORE',
  },
  [TechUpgradeId.IonCapacitorOverdrive]: {
    id: TechUpgradeId.IonCapacitorOverdrive,
    motifKey: 'ion_orbital_spire',
    primaryHex: '#D946EF',
    secondaryHex: '#38BDF8',
    bgHex: '#1e0826',
    labelEn: 'ION SPIRE',
  },
  [TechUpgradeId.EmpCountermeasureSuite]: {
    id: TechUpgradeId.EmpCountermeasureSuite,
    motifKey: 'emp_jammer_rings',
    primaryHex: '#9333EA',
    secondaryHex: '#34D399',
    bgHex: '#140924',
    labelEn: 'EMP COUNTER',
  },
  [TechUpgradeId.OmegaAegisAscension]: {
    id: TechUpgradeId.OmegaAegisAscension,
    motifKey: 'omega_aegis_crown',
    primaryHex: '#FACC15',
    secondaryHex: '#C084FC',
    bgHex: '#1c1028',
    labelEn: 'OMEGA AEGIS T4',
  },
};

/**
 * Computes the strict Data Core cost for any of the 29 technologies (Tier 1–4).
 * Data Core is exclusively dedicated to technology research (never buildings or units).
 */
export function getTechDataCoreCost(tpl: TechUpgradeTemplate): number {
  if (typeof tpl.dataCoreCost === 'number' && tpl.dataCoreCost > 0) {
    return tpl.dataCoreCost;
  }
  const tierBase =
    tpl.tier === 1 ? 135 : tpl.tier === 2 ? 260 : tpl.tier === 3 ? 440 : 720;
  const crystalFactor =
    tpl.tier === 1 ? 1.1 : tpl.tier === 2 ? 1.4 : tpl.tier === 3 ? 1.8 : 2.2;
  return tierBase + Math.round(tpl.crystalCost * crystalFactor);
}

export const TECH_UPGRADES: Record<TechUpgradeId, TechUpgradeTemplate> = {
  // ===== 1. WEAPONS & FIREPOWER (7) =====
  [TechUpgradeId.OverchargedCapacitors]: {
    id: TechUpgradeId.OverchargedCapacitors,
    code: 'WPN-01',
    tier: 1,
    category: 'weapons',
    name: 'ตัวเก็บประจุนีออนโอเวอร์ชาร์จ',
    description: 'เพิ่มพลังโจมตีอาวุธของยูนิตและป้อมปืนทุกกระบอก +18%',
    creditCost: 1100,
    crystalCost: 40,
    researchTime: 42,
    effects: { damagePct: 0.18, turretDamagePct: 0.12 },
  },
  [TechUpgradeId.RailgunAccelerators]: {
    id: TechUpgradeId.RailgunAccelerators,
    code: 'WPN-02',
    tier: 2,
    category: 'weapons',
    name: 'รางเร่งอนุภาคเรลกัน',
    description: 'เพิ่มระยะยิงอาวุธยูนิตทุกชนิด +0.9 ช่อง และพลังโจมตี +10%',
    creditCost: 1650,
    crystalCost: 75,
    researchTime: 75,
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
    creditCost: 1750,
    crystalCost: 85,
    researchTime: 80,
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
    creditCost: 1580,
    crystalCost: 70,
    researchTime: 70,
    effects: { fireRatePct: 0.16 },
  },
  [TechUpgradeId.PlasmaSuperheating]: {
    id: TechUpgradeId.PlasmaSuperheating,
    code: 'WPN-05',
    tier: 3,
    category: 'weapons',
    name: 'เตาเผาพลาสมาอุณหภูมิยิ่งยวด',
    description: 'ขั้นสูง Tier 3: เพิ่มพลังโจมตีทุกอาวุธ +20% และอัตรายิง +10%',
    creditCost: 2600,
    crystalCost: 135,
    researchTime: 120,
    requiresTech: TechUpgradeId.RailgunAccelerators,
    effects: { damagePct: 0.2, fireRatePct: 0.1 },
  },
  [TechUpgradeId.HyperVelocitySabot]: {
    id: TechUpgradeId.HyperVelocitySabot,
    code: 'WPN-06',
    tier: 3,
    category: 'weapons',
    name: 'กระสุนเจาะเกราะความเร็วเหนือเสียง Sabot',
    description: 'ขั้นสูง Tier 3: เพิ่มพลังโจมตี +16%, ระยะยิง +0.8 ช่อง และรัศมีระเบิด +0.35 ช่อง',
    creditCost: 2750,
    crystalCost: 145,
    researchTime: 130,
    requiresTech: TechUpgradeId.HighExplosiveOrdnance,
    effects: { damagePct: 0.16, rangeBonus: 0.8, splashBonus: 0.35 },
  },
  [TechUpgradeId.SingularityOverlordProtocol]: {
    id: TechUpgradeId.SingularityOverlordProtocol,
    code: 'WPN-07',
    tier: 4,
    category: 'weapons',
    name: 'โปรโตคอลเอกภาวะทำลายล้าง Singularity',
    description: 'อภิมหาเทคโนโลยี Tier 4: เพิ่มพลังโจมตี +28%, อัตรายิง +18%, ระยะยิง +1.2 ช่อง และป้อมปืน +25%',
    creditCost: 4200,
    crystalCost: 220,
    researchTime: 175,
    requiresTech: TechUpgradeId.PlasmaSuperheating,
    effects: { damagePct: 0.28, fireRatePct: 0.18, rangeBonus: 1.2, turretDamagePct: 0.25 },
  },

  // ===== 2. ARMOR, SHIELDS & SURVIVABILITY (6) =====
  [TechUpgradeId.CompositeArmor]: {
    id: TechUpgradeId.CompositeArmor,
    code: 'ARM-01',
    tier: 1,
    category: 'armor',
    name: 'เกราะคอมโพสิตเสริมแรง',
    description: 'เพิ่มพลังชีวิตสูงสุดยูนิต +18% และเกราะป้องกัน +5',
    creditCost: 1050,
    crystalCost: 45,
    researchTime: 42,
    effects: { hpPct: 0.18, armorBonus: 5 },
  },
  [TechUpgradeId.ReactiveEraPlating]: {
    id: TechUpgradeId.ReactiveEraPlating,
    code: 'ARM-02',
    tier: 2,
    category: 'armor',
    name: 'เกราะปฏิกิริยา ERA นาโนคาร์บอน',
    description: 'เพิ่มเกราะยูนิต +8 และพลังชีวิต +14% ต้านทานปืนใหญ่และจรวด',
    creditCost: 1720,
    crystalCost: 80,
    researchTime: 75,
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
    creditCost: 1680,
    crystalCost: 85,
    researchTime: 72,
    effects: { shieldPct: 0.3 },
  },
  [TechUpgradeId.NanobotHullRegen]: {
    id: TechUpgradeId.NanobotHullRegen,
    code: 'ARM-04',
    tier: 3,
    category: 'armor',
    name: 'ฝูงนาโนบอตซ่อมตัวถังอัตโนมัติ',
    description: 'ฟื้นฟูพลังชีวิตให้ยูนิตฝ่ายเราทุกหน่วยอย่างต่อเนื่อง +5 HP/วินาที',
    creditCost: 2450,
    crystalCost: 125,
    researchTime: 115,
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
    creditCost: 1150,
    crystalCost: 48,
    researchTime: 46,
    effects: { buildingHpPct: 0.3, buildingArmorBonus: 8 },
  },
  [TechUpgradeId.CryoPhaseShielding]: {
    id: TechUpgradeId.CryoPhaseShielding,
    code: 'ARM-06',
    tier: 3,
    category: 'armor',
    name: 'เกราะเฟสไครโอต้านทานแรงกระแทก',
    description: 'ขั้นสูง Tier 3: เพิ่มพลังชีวิตยูนิต +20%, ม่านพลัง +25% และเกราะป้องกัน +7',
    creditCost: 2680,
    crystalCost: 140,
    researchTime: 125,
    requiresTech: TechUpgradeId.ReactiveEraPlating,
    effects: { hpPct: 0.2, shieldPct: 0.25, armorBonus: 7 },
  },

  // ===== 3. ECONOMY, MINING & ENERGY (5) =====
  [TechUpgradeId.CrystalExtraction]: {
    id: TechUpgradeId.CrystalExtraction,
    code: 'ECO-01',
    tier: 1,
    category: 'economy',
    name: 'หัวขุดสั่นพ้องคริสตัล',
    description: 'เพิ่มผลผลิตเครดิตและคริสตัลจากการเก็บแร่ของรถขุด +12%',
    creditCost: 950,
    crystalCost: 38,
    researchTime: 36,
    effects: { harvestPct: 0.12 },
  },
  [TechUpgradeId.FusionGridOptimization]: {
    id: TechUpgradeId.FusionGridOptimization,
    code: 'ECO-02',
    tier: 1,
    category: 'economy',
    name: 'โครงข่ายฟิวชันจ่ายไฟเสถียร',
    description: 'เพิ่มกำลังการผลิตพลังงานไฟฟ้าของโรงไฟฟ้าทุกแห่ง +25%',
    creditCost: 980,
    crystalCost: 38,
    researchTime: 40,
    effects: { powerOutputPct: 0.25 },
  },
  [TechUpgradeId.AutomatedOreSmelting]: {
    id: TechUpgradeId.AutomatedOreSmelting,
    code: 'ECO-03',
    tier: 2,
    category: 'economy',
    name: 'เตาหลอมอัตโนมัติแรงดันสูง',
    description: 'สร้างรายได้เครดิตอัตโนมัติ +1.8/วิ และเพิ่มผลผลิตเก็บแร่ +8%',
    creditCost: 1620,
    crystalCost: 70,
    researchTime: 72,
    requiresTech: TechUpgradeId.CrystalExtraction,
    effects: { passiveCreditsPerSec: 1.8, harvestPct: 0.08 },
  },
  [TechUpgradeId.QuantumCoreRefining]: {
    id: TechUpgradeId.QuantumCoreRefining,
    code: 'ECO-04',
    tier: 2,
    category: 'economy',
    name: 'การสังเคราะห์ผลึกควอนตัมบริสุทธิ์',
    description: 'สร้างคริสตัลอัตโนมัติ +0.25/วิ เพื่อสนับสนุนกองทัพขั้นสูงและงานวิจัยอย่างจำกัด',
    creditCost: 1740,
    crystalCost: 68,
    researchTime: 78,
    requiresTech: TechUpgradeId.CrystalExtraction,
    effects: { passiveCrystalsPerSec: 0.25 },
  },
  [TechUpgradeId.DeepCrustGeothermal]: {
    id: TechUpgradeId.DeepCrustGeothermal,
    code: 'ECO-05',
    tier: 3,
    category: 'economy',
    name: 'ขุดเจาะพลังงานแมกมาใต้เปลือกดาว',
    description: 'เพิ่มพลังงานไฟฟ้า +30% พร้อมรายได้ +2.6 เครดิต/วิ และ +0.35 คริสตัล/วิ',
    creditCost: 2550,
    crystalCost: 120,
    researchTime: 115,
    requiresTech: TechUpgradeId.FusionGridOptimization,
    effects: { powerOutputPct: 0.3, passiveCreditsPerSec: 2.6, passiveCrystalsPerSec: 0.35 },
  },

  // ===== 4. PRODUCTION & LOGISTICS (5) =====
  [TechUpgradeId.TankAssemblyAutomation]: {
    id: TechUpgradeId.TankAssemblyAutomation,
    code: 'PRD-01',
    tier: 1,
    category: 'production',
    name: 'สายพานแขนกลประกอบรถถังความเร็วสูง',
    description: 'เพิ่มความเร็วผลิตรถถัง ยานเกราะ และหุ่นยนต์รบ +35%',
    creditCost: 1120,
    crystalCost: 48,
    researchTime: 44,
    effects: { tankProdSpeedPct: 0.35 },
  },
  [TechUpgradeId.RapidInfantryExosuits]: {
    id: TechUpgradeId.RapidInfantryExosuits,
    code: 'PRD-02',
    tier: 1,
    category: 'production',
    name: 'ชุดเกราะโครงกระดูกฝึกเร็ว Exosuit',
    description: 'เพิ่มความเร็วฝึกทหารทุกหน่วย +40% และเพิ่มความเร็วเดิน +10%',
    creditCost: 1020,
    crystalCost: 38,
    researchTime: 40,
    effects: { infantryProdSpeedPct: 0.4, moveSpeedPct: 0.1 },
  },
  [TechUpgradeId.AeroDroneFabrication]: {
    id: TechUpgradeId.AeroDroneFabrication,
    code: 'PRD-03',
    tier: 2,
    category: 'production',
    name: 'การพิมพ์ 3 มิติอากาศยานและฝูงโดรน',
    description: 'เพิ่มความเร็วผลิตเครื่องบิน โดรน และกองเรือรบ +38%',
    creditCost: 1620,
    crystalCost: 75,
    researchTime: 72,
    effects: { airProdSpeedPct: 0.38 },
  },
  [TechUpgradeId.ModularConstructionCranes]: {
    id: TechUpgradeId.ModularConstructionCranes,
    code: 'PRD-04',
    tier: 2,
    category: 'production',
    name: 'เครนนาโนก่อสร้างโมดูลาร์',
    description: 'เพิ่มความเร็วสร้างสิ่งก่อสร้างทุกชนิด +45% และผลิตรถถัง +15%',
    creditCost: 1550,
    crystalCost: 68,
    researchTime: 68,
    effects: { buildSpeedPct: 0.45, tankProdSpeedPct: 0.15 },
  },
  [TechUpgradeId.OverclockedTurboDrives]: {
    id: TechUpgradeId.OverclockedTurboDrives,
    code: 'PRD-05',
    tier: 3,
    category: 'production',
    name: 'เครื่องยนต์เทอร์โบพลาสมาโอเวอร์คล็อก',
    description: 'เพิ่มความเร็วเคลื่อนที่ของยูนิตทุกหน่วย +18% และผลิตรถถังเร็วขึ้นอีก +20%',
    creditCost: 2380,
    crystalCost: 115,
    researchTime: 110,
    requiresTech: TechUpgradeId.TankAssemblyAutomation,
    effects: { moveSpeedPct: 0.18, tankProdSpeedPct: 0.2 },
  },

  // ===== 5. TACTICAL COMMAND, SENSORS & SUPERWEAPONS (6) =====
  [TechUpgradeId.LongRangeSatCom]: {
    id: TechUpgradeId.LongRangeSatCom,
    code: 'TAC-01',
    tier: 1,
    category: 'tactics',
    name: 'เครือข่ายดาวเทียมลาดตระเวนวงโคจร',
    description: 'ขยายระยะมองเห็น (Vision) ของยูนิตและสิ่งก่อสร้างทั้งหมด +2.5 ช่อง',
    creditCost: 1020,
    crystalCost: 42,
    researchTime: 40,
    effects: { visionBonus: 2.5 },
  },
  [TechUpgradeId.ArtilleryBallisticsComputer]: {
    id: TechUpgradeId.ArtilleryBallisticsComputer,
    code: 'TAC-02',
    tier: 2,
    category: 'tactics',
    name: 'คอมพิวเตอร์วิถีกระสุนปืนใหญ่พิสัยไกล',
    description: 'เพิ่มระยะยิงป้อมปืนและป้อมปืนใหญ่ +2.0 ช่อง และพลังโจมตีป้อม +22%',
    creditCost: 1680,
    crystalCost: 80,
    researchTime: 74,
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
    creditCost: 1100,
    crystalCost: 48,
    researchTime: 45,
    effects: { researchSpeedPct: 0.4 },
  },
  [TechUpgradeId.IonCapacitorOverdrive]: {
    id: TechUpgradeId.IonCapacitorOverdrive,
    code: 'TAC-04',
    tier: 3,
    category: 'tactics',
    name: 'โอเวอร์ไดรฟ์หอคอยลำแสงไอออน',
    description: 'เร่งความเร็วชาร์จอาวุธมหาประลัย (Superweapon) +45% และเพิ่มระยะมองเห็น +1.5',
    creditCost: 2580,
    crystalCost: 130,
    researchTime: 118,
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
    creditCost: 2720,
    crystalCost: 140,
    researchTime: 125,
    requiresTech: TechUpgradeId.ArtilleryBallisticsComputer,
    effects: { armorBonus: 6, shieldPct: 0.2, fireRatePct: 0.12, moveSpeedPct: 0.1 },
  },
  [TechUpgradeId.OmegaAegisAscension]: {
    id: TechUpgradeId.OmegaAegisAscension,
    code: 'TAC-06',
    tier: 4,
    category: 'tactics',
    name: 'อภิมหาม่านพลังโอเมกาเอจิส Ascension',
    description: 'อภิมหาเทคโนโลยี Tier 4: เพิ่มพลังชีวิต +25%, ม่านพลัง +35%, ฟื้นฟู +6 HP/วิ, ชาร์จนิวเคลียร์ +35% และความเร็ว +15%',
    creditCost: 4400,
    crystalCost: 240,
    researchTime: 185,
    requiresTech: TechUpgradeId.EmpCountermeasureSuite,
    effects: {
      hpPct: 0.25,
      shieldPct: 0.35,
      regenPerSec: 6,
      superweaponChargePct: 0.35,
      moveSpeedPct: 0.15,
    },
  },
};

export const TECH_UPGRADE_LIST: TechUpgradeTemplate[] = [
  // Weapons (7)
  TECH_UPGRADES[TechUpgradeId.OverchargedCapacitors],
  TECH_UPGRADES[TechUpgradeId.SmartTargetingMatrix],
  TECH_UPGRADES[TechUpgradeId.RailgunAccelerators],
  TECH_UPGRADES[TechUpgradeId.HighExplosiveOrdnance],
  TECH_UPGRADES[TechUpgradeId.PlasmaSuperheating],
  TECH_UPGRADES[TechUpgradeId.HyperVelocitySabot],
  TECH_UPGRADES[TechUpgradeId.SingularityOverlordProtocol],
  // Armor (6)
  TECH_UPGRADES[TechUpgradeId.CompositeArmor],
  TECH_UPGRADES[TechUpgradeId.ReinforcedFortifications],
  TECH_UPGRADES[TechUpgradeId.ReactiveEraPlating],
  TECH_UPGRADES[TechUpgradeId.AegisShieldHarmonics],
  TECH_UPGRADES[TechUpgradeId.NanobotHullRegen],
  TECH_UPGRADES[TechUpgradeId.CryoPhaseShielding],
  // Economy (5)
  TECH_UPGRADES[TechUpgradeId.CrystalExtraction],
  TECH_UPGRADES[TechUpgradeId.FusionGridOptimization],
  TECH_UPGRADES[TechUpgradeId.AutomatedOreSmelting],
  TECH_UPGRADES[TechUpgradeId.QuantumCoreRefining],
  TECH_UPGRADES[TechUpgradeId.DeepCrustGeothermal],
  // Production (5)
  TECH_UPGRADES[TechUpgradeId.TankAssemblyAutomation],
  TECH_UPGRADES[TechUpgradeId.RapidInfantryExosuits],
  TECH_UPGRADES[TechUpgradeId.ModularConstructionCranes],
  TECH_UPGRADES[TechUpgradeId.AeroDroneFabrication],
  TECH_UPGRADES[TechUpgradeId.OverclockedTurboDrives],
  // Tactics (6)
  TECH_UPGRADES[TechUpgradeId.LongRangeSatCom],
  TECH_UPGRADES[TechUpgradeId.NeuralResearchAccelerators],
  TECH_UPGRADES[TechUpgradeId.ArtilleryBallisticsComputer],
  TECH_UPGRADES[TechUpgradeId.IonCapacitorOverdrive],
  TECH_UPGRADES[TechUpgradeId.EmpCountermeasureSuite],
  TECH_UPGRADES[TechUpgradeId.OmegaAegisAscension],
];
