import { FactionId } from '../data/factions';

export type PowerGridLevel = 1 | 2 | 3 | 4 | 5;

export interface PowerGridState {
  /** Total MW generated across all completed power structures + reactor upgrades + tech bonuses */
  generated: number;
  /** Total MW consumed across all completed buildings */
  consumed: number;
  /** Net surplus/deficit (generated - consumed) */
  balance: number;
  /** Current reserve capacitor energy storage (0..storageMax) */
  storage: number;
  /** Maximum energy storage capacity (MW-sec reserve) */
  storageMax: number;
  /** Active 5-level Power Grid tier */
  level: PowerGridLevel;
  /** Unit production speed multiplier (hard-capped 0.5 .. 1.3) */
  productionMultiplier: number;
  /** Building construction speed multiplier (hard-capped 0.5 .. 1.3) */
  constructionMultiplier: number;
  /** Building & unit repair speed multiplier (hard-capped 0.6 .. 1.3) */
  repairMultiplier: number;
  /** Research speed multiplier bonus from Quantum/Celestial reactors (capped) */
  researchBonusPct: number;
  /** Shield recharge bonus from Void Plasma reactors (capped) */
  shieldRegenBonusPct: number;
  /** Short Thai status title */
  labelTh: string;
  /** Short English tactical tag */
  labelEn: string;
  /** Compact real-time speed bonus readout (-50% | 100% | +10% | +20% | +30%) */
  boostSummary: string;
  /** True when power balance < 0 and reserve capacitor is depleted */
  isDeficit: boolean;
  /** True when grid reaches Level 5 Maximum Overdrive */
  isOverdrive: boolean;
  /** Count of completed Power Reactors */
  reactorCount: number;
  /** Highest reactor tier among completed reactors (1..3) */
  maxReactorTier: 1 | 2 | 3;
}

export interface PowerReactorUpgradeTierSpec {
  level: 1 | 2 | 3;
  nameTh: string;
  nameEn: string;
  creditCost: number;
  crystalCost: number;
  /** Additional MW generated on top of base PowerReactor (60 MW) */
  bonusPowerMw: number;
  /** Additional reserve power storage capacity */
  bonusStorage: number;
  /** Bonus max HP added to the reactor building */
  hpBonus: number;
  /** Short Thai tactical effect summary */
  effectSummaryTh: string;
}

export const POWER_REACTOR_UPGRADE_TIERS: readonly PowerReactorUpgradeTierSpec[] = [
  {
    level: 1,
    nameTh: 'เตาปฏิกรณ์นิวเคลียร์มาตรฐาน',
    nameEn: 'Tier I Standard Reactor',
    creditCost: 0,
    crystalCost: 0,
    bonusPowerMw: 0,
    bonusStorage: 120,
    hpBonus: 0,
    effectSummaryTh: 'ผลิตไฟฟ้า 60 MW · ความจุสำรอง +120',
  },
  {
    level: 2,
    nameTh: 'เตาปฏิกรณ์นิวเคลียร์ขั้นสูง',
    nameEn: 'Tier II Advanced Reactor',
    creditCost: 520,
    crystalCost: 90,
    bonusPowerMw: 45,
    bonusStorage: 240,
    hpBonus: 260,
    effectSummaryTh: 'ผลิตไฟฟ้า +45 MW · ความจุสำรอง +240 · เกราะ +260 HP',
  },
  {
    level: 3,
    nameTh: 'เตาปฏิกรณ์ฟิวชันมหาประลัย',
    nameEn: 'Tier III Mega Fusion Plant',
    creditCost: 960,
    crystalCost: 190,
    bonusPowerMw: 95,
    bonusStorage: 420,
    hpBonus: 520,
    effectSummaryTh: 'ผลิตไฟฟ้า +95 MW · ความจุสำรอง +420 · เกราะ +520 HP + โบนัสประจำฝ่าย',
  },
] as const;

export interface FactionReactorIdentity {
  factionId: FactionId;
  nameTh: string;
  nameEn: string;
  coreColorHex: string;
  coreColorNum: number;
  passiveBonusTh: string;
  /** Faction specialty passive multiplier per completed Tier II/III reactor (hard-capped in subsystem) */
  storageMultiplier: number;
  shieldRegenBonusPerTier: number;
  buildingHpBonusPerTier: number;
  researchBonusPerTier: number;
}

export const FACTION_REACTOR_IDENTITIES: Record<FactionId, FactionReactorIdentity> = {
  [FactionId.NovaAlliance]: {
    factionId: FactionId.NovaAlliance,
    nameTh: 'เตาปฏิกรณ์นิวเคลียร์ไททัน (Titan Nuclear Reactor)',
    nameEn: 'Titan Nuclear Reactor',
    coreColorHex: '#38bdf8',
    coreColorNum: 0x38bdf8,
    passiveBonusTh: 'เก็บพลังงานสำรอง +45% และรักษาเสถียรภาพโครงข่ายไฟฟ้า',
    storageMultiplier: 1.45,
    shieldRegenBonusPerTier: 0,
    buildingHpBonusPerTier: 0,
    researchBonusPerTier: 0,
  },
  [FactionId.PhantomOrder]: {
    factionId: FactionId.PhantomOrder,
    nameTh: 'เตาปฏิกรณ์พลาสมาวอยด์ (Void Plasma Reactor)',
    nameEn: 'Void Plasma Reactor',
    coreColorHex: '#c084fc',
    coreColorNum: 0xc084fc,
    passiveBonusTh: 'เร่งการฟื้นฟูโล่พลังงานพันธมิตรสูงสุด +20%',
    storageMultiplier: 1.0,
    shieldRegenBonusPerTier: 0.06,
    buildingHpBonusPerTier: 0,
    researchBonusPerTier: 0,
  },
  [FactionId.IronLegion]: {
    factionId: FactionId.IronLegion,
    nameTh: 'แกนฟิวชันโอเมกา (Omega Fusion Core)',
    nameEn: 'Omega Fusion Core',
    coreColorHex: '#fb923c',
    coreColorNum: 0xfb923c,
    passiveBonusTh: 'เพิ่มความทนทานเกราะสิ่งปลูกสร้างและกำลังผลิตสายเครื่องจักร',
    storageMultiplier: 1.15,
    shieldRegenBonusPerTier: 0,
    buildingHpBonusPerTier: 140,
    researchBonusPerTier: 0,
  },
  [FactionId.CrystalSyndicate]: {
    factionId: FactionId.CrystalSyndicate,
    nameTh: 'เตาปฏิกรณ์เซเลสเชียลซีโร่ (Celestial Zero Reactor)',
    nameEn: 'Celestial Zero Reactor',
    coreColorHex: '#34d399',
    coreColorNum: 0x34d399,
    passiveBonusTh: 'เพิ่มประสิทธิภาพงานวิจัยและแกนควอนตัมสูงสุด +20%',
    storageMultiplier: 1.1,
    shieldRegenBonusPerTier: 0,
    buildingHpBonusPerTier: 0,
    researchBonusPerTier: 0.06,
  },
};

export interface ComputePowerGridInput {
  generated: number;
  consumed: number;
  storage: number;
  storageMax: number;
  reactorCount: number;
  maxReactorTier: 1 | 2 | 3;
  researchBonusPct?: number;
  shieldRegenBonusPct?: number;
}

/**
 * Pure, deterministic 5-Level Power Grid state evaluator with strict hard caps:
 * - Level 1 (Deficit, balance < 0 & reserve depleted): Prod 0.5x, Build 0.5x, Repair 0.6x
 * - Level 2 (Normal, balance 0..34):                  Prod 1.0x, Build 1.0x, Repair 1.0x
 * - Level 3 (Production Boost, balance 35..84):       Prod 1.1x, Build 1.0x, Repair 1.05x
 * - Level 4 (Construction Boost, balance 85..149):    Prod 1.2x, Build 1.2x, Repair 1.2x
 * - Level 5 (Maximum Overdrive, balance >= 150):      Prod 1.3x, Build 1.3x, Repair 1.3x
 */
export function computePowerGridState(input: ComputePowerGridInput): PowerGridState {
  const generated = Math.max(0, Math.round(input.generated));
  const consumed = Math.max(0, Math.round(input.consumed));
  const balance = generated - consumed;
  const storageMax = Math.max(100, Math.round(input.storageMax));
  const storage = Math.max(0, Math.min(storageMax, Math.round(input.storage)));

  // If reserve capacitor still holds charge during brief dips, prevent instant blackout until drained
  const effectiveDeficit = balance < 0 && storage <= 0;

  let level: PowerGridLevel = 2;
  let productionMultiplier = 1.0;
  let constructionMultiplier = 1.0;
  let repairMultiplier = 1.0;
  let labelTh = 'พลังงานปกติ';
  let labelEn = 'NORMAL POWER';
  let boostSummary = '100%';

  if (effectiveDeficit) {
    level = 1;
    productionMultiplier = 0.5;
    constructionMultiplier = 0.5;
    repairMultiplier = 0.6;
    labelTh = 'พลังงานไม่เพียงพอ';
    labelEn = 'POWER DEFICIT';
    boostSummary = '-50%';
  } else if (balance >= 150) {
    level = 5;
    productionMultiplier = 1.3;
    constructionMultiplier = 1.3;
    repairMultiplier = 1.3;
    labelTh = 'โอเวอร์ไดรฟ์สูงสุด';
    labelEn = 'MAX OVERDRIVE';
    boostSummary = '+30%';
  } else if (balance >= 85) {
    level = 4;
    productionMultiplier = 1.2;
    constructionMultiplier = 1.2;
    repairMultiplier = 1.2;
    labelTh = 'เร่งก่อสร้างและผลิต';
    labelEn = 'CONSTRUCTION BOOST';
    boostSummary = '+20%';
  } else if (balance >= 35) {
    level = 3;
    productionMultiplier = 1.1;
    constructionMultiplier = 1.0;
    repairMultiplier = 1.05;
    labelTh = 'เร่งการผลิตยูนิต';
    labelEn = 'PRODUCTION BOOST';
    boostSummary = '+10%';
  } else {
    level = 2;
    productionMultiplier = 1.0;
    constructionMultiplier = 1.0;
    repairMultiplier = 1.0;
    labelTh = balance < 0 ? 'ใช้พลังงานสำรอง' : 'พลังงานปกติ';
    labelEn = balance < 0 ? 'RESERVE ACTIVE' : 'NORMAL POWER';
    boostSummary = '100%';
  }

  return {
    generated,
    consumed,
    balance,
    storage,
    storageMax,
    level,
    productionMultiplier,
    constructionMultiplier,
    repairMultiplier,
    researchBonusPct: Math.min(0.2, Math.max(0, input.researchBonusPct ?? 0)),
    shieldRegenBonusPct: Math.min(0.2, Math.max(0, input.shieldRegenBonusPct ?? 0)),
    labelTh,
    labelEn,
    boostSummary,
    isDeficit: effectiveDeficit,
    isOverdrive: level === 5,
    reactorCount: Math.max(0, input.reactorCount),
    maxReactorTier: input.maxReactorTier,
  };
}
