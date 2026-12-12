import { BuildingTypeId } from '../data/buildingTemplates';
import { FactionId } from '../data/factions';
import { TechUpgradeId } from '../data/techUpgrades';
import { UnitClassId } from '../data/unitTemplates';
import { AiDifficulty } from '../simulation/types';
import {
  AiDifficultyProfile,
  AiStrategicDoctrine,
  CanonicalAiDifficulty,
  FactionAiDoctrineProfile,
} from './NeonAiTypes';

/**
 * Normalizes any AiDifficulty (including legacy Standard/Hard/Brutal) into the 6 canonical AAA tiers.
 */
export function normalizeAiDifficulty(difficulty: AiDifficulty): CanonicalAiDifficulty {
  switch (difficulty) {
    case AiDifficulty.Recruit:
      return AiDifficulty.Recruit;
    case AiDifficulty.Soldier:
    case AiDifficulty.Standard:
      return AiDifficulty.Soldier;
    case AiDifficulty.Veteran:
      return AiDifficulty.Veteran;
    case AiDifficulty.Commander:
    case AiDifficulty.Hard:
      return AiDifficulty.Commander;
    case AiDifficulty.General:
      return AiDifficulty.General;
    case AiDifficulty.SupremeAI:
    case AiDifficulty.Brutal:
      return AiDifficulty.SupremeAI;
    default:
      return AiDifficulty.Soldier;
  }
}

export const CANONICAL_DIFFICULTY_ORDER: readonly CanonicalAiDifficulty[] = [
  AiDifficulty.Recruit,
  AiDifficulty.Soldier,
  AiDifficulty.Veteran,
  AiDifficulty.Commander,
  AiDifficulty.General,
  AiDifficulty.SupremeAI,
];

/**
 * 6 AAA AI Difficulty Tiers.
 * Fair Play Guarantee: Difficulty NEVER injects free resources or bypasses economy rules.
 * Scaling happens purely via decision cadence, planning depth, threat analysis,
 * counter-unit precision, squad flanking/retreat micro, recon usage, and persistent learning weight.
 */
export const AI_DIFFICULTY_PROFILES: Record<CanonicalAiDifficulty, AiDifficultyProfile> = {
  [AiDifficulty.Recruit]: {
    id: AiDifficulty.Recruit,
    tierIndex: 1,
    labelTh: 'พลทหารใหม่ (Recruit)',
    labelEn: 'Recruit',
    descriptionTh: 'จังหวะตัดสินใจช้า เน้นป้องกันพื้นฐาน ไม่ใช้แผนโอบล้อมหรืออาวุธนิวเคลียร์',
    decisionIntervalSec: 3.4,
    maxPlanDepth: 2,
    aggressionFactor: 0.42,
    economyEfficiency: 0.55,
    counterUnitAccuracy: 0.2,
    flankingSkill: 0.0,
    retreatMicroEnabled: false,
    retreatHpRatio: 0.0,
    reconPriority: 0.25,
    researchEnabled: false,
    abilityUsageEnabled: false,
    nuclearEnabled: false,
    learningWeight: 0.0,
    attackSquadMinSize: 5,
    attackCooldownSec: 34,
    maxHarvesters: 2,
    maxDefenseStructures: 2,
  },
  [AiDifficulty.Soldier]: {
    id: AiDifficulty.Soldier,
    tierIndex: 2,
    labelTh: 'ทหารแนวหน้า (Soldier)',
    labelEn: 'Soldier',
    descriptionTh: 'บริหารเศรษฐกิจและแนวรบสมดุล วิจัยพื้นฐาน เหมาะกับสมรภูมิมาตรฐาน',
    decisionIntervalSec: 2.3,
    maxPlanDepth: 3,
    aggressionFactor: 0.58,
    economyEfficiency: 0.72,
    counterUnitAccuracy: 0.42,
    flankingSkill: 0.22,
    retreatMicroEnabled: false,
    retreatHpRatio: 0.0,
    reconPriority: 0.45,
    researchEnabled: true,
    abilityUsageEnabled: false,
    nuclearEnabled: false,
    learningWeight: 0.15,
    attackSquadMinSize: 6,
    attackCooldownSec: 26,
    maxHarvesters: 3,
    maxDefenseStructures: 3,
  },
  [AiDifficulty.Veteran]: {
    id: AiDifficulty.Veteran,
    tierIndex: 3,
    labelTh: 'ทหารผ่านศึก (Veteran)',
    labelEn: 'Veteran',
    descriptionTh: 'ลาดตระเวนเปิดแผนที่ แก้ทางยูนิตศัตรูได้แม่นยำ และจัดหมู่รบผสมเหล่า',
    decisionIntervalSec: 1.65,
    maxPlanDepth: 4,
    aggressionFactor: 0.7,
    economyEfficiency: 0.84,
    counterUnitAccuracy: 0.65,
    flankingSkill: 0.48,
    retreatMicroEnabled: true,
    retreatHpRatio: 0.24,
    reconPriority: 0.65,
    researchEnabled: true,
    abilityUsageEnabled: true,
    nuclearEnabled: false,
    learningWeight: 0.35,
    attackSquadMinSize: 6,
    attackCooldownSec: 21,
    maxHarvesters: 4,
    maxDefenseStructures: 4,
  },
  [AiDifficulty.Commander]: {
    id: AiDifficulty.Commander,
    tierIndex: 4,
    labelTh: 'ผู้บัญชาการ (Commander)',
    labelEn: 'Commander',
    descriptionTh: 'วางแผน GOAP+HTN เต็มรูปแบบ โอบล้อมตีปีก ถอยร่นรวมพล และใช้สกิลยุทธวิธี',
    decisionIntervalSec: 1.2,
    maxPlanDepth: 5,
    aggressionFactor: 0.82,
    economyEfficiency: 0.92,
    counterUnitAccuracy: 0.8,
    flankingSkill: 0.72,
    retreatMicroEnabled: true,
    retreatHpRatio: 0.3,
    reconPriority: 0.8,
    researchEnabled: true,
    abilityUsageEnabled: true,
    nuclearEnabled: true,
    learningWeight: 0.6,
    attackSquadMinSize: 7,
    attackCooldownSec: 16,
    maxHarvesters: 5,
    maxDefenseStructures: 5,
  },
  [AiDifficulty.General]: {
    id: AiDifficulty.General,
    tierIndex: 5,
    labelTh: 'นายพลยุทธศาสตร์ (General)',
    labelEn: 'General',
    descriptionTh: 'เปลี่ยนหลักนิยมสงคราม 10 รูปแบบตามสถานการณ์ ประสานทัพหลายแนวรบอย่างดุดัน',
    decisionIntervalSec: 0.9,
    maxPlanDepth: 6,
    aggressionFactor: 0.92,
    economyEfficiency: 0.98,
    counterUnitAccuracy: 0.9,
    flankingSkill: 0.88,
    retreatMicroEnabled: true,
    retreatHpRatio: 0.34,
    reconPriority: 0.92,
    researchEnabled: true,
    abilityUsageEnabled: true,
    nuclearEnabled: true,
    learningWeight: 0.82,
    attackSquadMinSize: 7,
    attackCooldownSec: 13,
    maxHarvesters: 6,
    maxDefenseStructures: 6,
  },
  [AiDifficulty.SupremeAI]: {
    id: AiDifficulty.SupremeAI,
    tierIndex: 6,
    labelTh: 'จอมพลเอไอสูงสุด (Supreme AI)',
    labelEn: 'Supreme AI',
    descriptionTh: 'Hybrid Supreme AI เต็มพิกัด ใช้ระบบเรียนรู้ถาวร วิเคราะห์พฤติกรรมคู่ต่อสู้ และปิดเกมอย่างเฉียบขาด',
    decisionIntervalSec: 0.65,
    maxPlanDepth: 7,
    aggressionFactor: 1.0,
    economyEfficiency: 1.0,
    counterUnitAccuracy: 0.98,
    flankingSkill: 1.0,
    retreatMicroEnabled: true,
    retreatHpRatio: 0.36,
    reconPriority: 1.0,
    researchEnabled: true,
    abilityUsageEnabled: true,
    nuclearEnabled: true,
    learningWeight: 1.0,
    attackSquadMinSize: 6,
    attackCooldownSec: 11,
    maxHarvesters: 6,
    maxDefenseStructures: 7,
  },
};

export function getAiDifficultyProfile(difficulty: AiDifficulty): AiDifficultyProfile {
  return AI_DIFFICULTY_PROFILES[normalizeAiDifficulty(difficulty)];
}

/**
 * 4 Independent Canonical Faction AI Doctrines (Data Asset Specs).
 * Strictly preserves canonical faction names & leaders:
 * - NEO CORPS (ผู้บัญชาการ เร็น วอล์กเกอร์)
 * - IRON REIGN (จอมพล เดรโก ไอรอนคลอว์)
 * - VOID SYNDICATE (ราชินีแห่งเงา น็อกซ์ เอคลิปส์)
 * - TITAN FEDERATION (จอมทัพหญิง ออโรร่า ไททัน)
 */
export const FACTION_AI_DOCTRINES: Record<FactionId, FactionAiDoctrineProfile> = {
  [FactionId.NovaAlliance]: {
    factionId: FactionId.NovaAlliance,
    factionNameEn: 'NEO CORPS',
    factionNameTh: 'กองทัพนีโอคอร์ปส',
    commanderTh: 'ผู้บัญชาการ เร็น วอล์กเกอร์',
    archetypeLabelTh: 'สงครามรบผสมเหล่าแม่นยำ (Combined Arms)',
    archetypeLabelEn: 'Balanced Combined Arms & Precision Lasers',
    doctrineSummaryTh:
      'เน้นการจัดรูปขบวนรบผสมเหล่า ทหารราบ ยานเกราะ และอากาศยานเลเซอร์ ประสานการบุกอย่างมีวินัยและใช้โครงข่ายเรดาร์ข่าวกรอง',
    preferredStrategies: {
      [AiStrategicDoctrine.CombinedArms]: 22,
      [AiStrategicDoctrine.AdaptiveHybridWarfare]: 16,
      [AiStrategicDoctrine.Expansion]: 12,
      [AiStrategicDoctrine.Technology]: 10,
      [AiStrategicDoctrine.DefensiveCounterattack]: 8,
      [AiStrategicDoctrine.Flanking]: 7,
      [AiStrategicDoctrine.MassProduction]: 5,
      [AiStrategicDoctrine.Rush]: 4,
      [AiStrategicDoctrine.SiegeWarfare]: 3,
      [AiStrategicDoctrine.Turtle]: 2,
    },
    buildOrderPriority: [
      BuildingTypeId.PowerReactor,
      BuildingTypeId.CrystalRefinery,
      BuildingTypeId.Barracks,
      BuildingTypeId.WarFactory,
      BuildingTypeId.RadarStation,
      BuildingTypeId.ResearchLab,
      BuildingTypeId.DefenseTower,
      BuildingTypeId.Airfield,
      BuildingTypeId.MechAssembly,
      BuildingTypeId.NovaTacticalOps,
      BuildingTypeId.NovaPlasmaFoundry,
      BuildingTypeId.NovaNuclearCommand,
    ],
    techPriority: [
      TechUpgradeId.CrystalExtraction,
      TechUpgradeId.OverchargedCapacitors,
      TechUpgradeId.SmartTargetingMatrix,
      TechUpgradeId.CompositeArmor,
      TechUpgradeId.RailgunAccelerators,
      TechUpgradeId.LongRangeSatCom,
      TechUpgradeId.TankAssemblyAutomation,
    ],
    nuclearBuilding: BuildingTypeId.NovaNuclearCommand,
    tacticalOpsBuilding: BuildingTypeId.NovaTacticalOps,
    specialtyBuildings: [
      BuildingTypeId.NovaPlasmaFoundry,
      BuildingTypeId.NovaAegisGrid,
      BuildingTypeId.NovaRailAccelerator,
    ],
    unitPools: {
      scout: [UnitClassId.NovaPulseBuggy, UnitClassId.SpecterSkimmer, UnitClassId.N02],
      infantry: [UnitClassId.StriderInfantry, UnitClassId.NovaRailSniper, UnitClassId.N01],
      antiArmor: [UnitClassId.NovaBeamTank, UnitClassId.AegisTank, UnitClassId.N06],
      antiAir: [UnitClassId.NovaInterceptor, UnitClassId.ValkyrieDrone, UnitClassId.N10],
      heavyArmor: [UnitClassId.AegisTank, UnitClassId.NovaBeamTank, UnitClassId.N07],
      siege: [UnitClassId.PrismCrawler, UnitClassId.N08, UnitClassId.NovaIonMech],
      air: [UnitClassId.NovaInterceptor, UnitClassId.ValkyrieDrone, UnitClassId.N11],
      eliteMech: [UnitClassId.NovaIonMech, UnitClassId.VanguardWalker, UnitClassId.ApexExperimental],
    },
    nuclearReadinessBias: 1.0,
    flankTendency: 0.62,
    techPriorityWeight: 0.72,
  },

  [FactionId.IronLegion]: {
    factionId: FactionId.IronLegion,
    factionNameEn: 'IRON REIGN',
    factionNameTh: 'จักรวรรดิเหล็กไหล',
    commanderTh: 'จอมพล เดรโก ไอรอนคลอว์',
    archetypeLabelTh: 'มหาอำนาจเกราะหนัก ปืนใหญ่ และนิวเคลียร์ (Heavy Siege)',
    archetypeLabelEn: 'Heavy Siege Warfare, Dreadnoughts & Nuclear Supremacy',
    doctrineSummaryTh:
      'เน้นเกราะหนัก ป้อมปราการแน่นหนา ปืนใหญ่ทำลายพื้นที่ สงครามปิดล้อม การโต้กลับที่รุนแรง และเร่งสร้างขีปนาวุธนิวเคลียร์ยุทธศาสตร์',
    preferredStrategies: {
      [AiStrategicDoctrine.SiegeWarfare]: 24,
      [AiStrategicDoctrine.DefensiveCounterattack]: 18,
      [AiStrategicDoctrine.MassProduction]: 15,
      [AiStrategicDoctrine.Turtle]: 13,
      [AiStrategicDoctrine.CombinedArms]: 9,
      [AiStrategicDoctrine.AdaptiveHybridWarfare]: 8,
      [AiStrategicDoctrine.Expansion]: 6,
      [AiStrategicDoctrine.Rush]: 3,
      [AiStrategicDoctrine.Technology]: 2,
      [AiStrategicDoctrine.Flanking]: 0,
    },
    buildOrderPriority: [
      BuildingTypeId.PowerReactor,
      BuildingTypeId.CrystalRefinery,
      BuildingTypeId.Barracks,
      BuildingTypeId.WarFactory,
      BuildingTypeId.DefenseTower,
      BuildingTypeId.ArtilleryTurret,
      BuildingTypeId.ResearchLab,
      BuildingTypeId.MechAssembly,
      BuildingTypeId.IronSiegeCommand,
      BuildingTypeId.IronSmelterForge,
      BuildingTypeId.Airfield,
      BuildingTypeId.IronNuclearSilo,
    ],
    techPriority: [
      TechUpgradeId.CompositeArmor,
      TechUpgradeId.HighExplosiveOrdnance,
      TechUpgradeId.ReactiveEraPlating,
      TechUpgradeId.AutomatedOreSmelting,
      TechUpgradeId.ArtilleryBallisticsComputer,
      TechUpgradeId.ReinforcedFortifications,
      TechUpgradeId.HyperVelocitySabot,
    ],
    nuclearBuilding: BuildingTypeId.IronNuclearSilo,
    tacticalOpsBuilding: BuildingTypeId.IronSiegeCommand,
    specialtyBuildings: [
      BuildingTypeId.IronSmelterForge,
      BuildingTypeId.IronSiegeMunitions,
      BuildingTypeId.IronBunkerNetwork,
    ],
    unitPools: {
      scout: [UnitClassId.IronRocketHalftrack, UnitClassId.SpecterSkimmer, UnitClassId.I02],
      infantry: [UnitClassId.IronHeavyTrooper, UnitClassId.StriderInfantry, UnitClassId.I01],
      antiArmor: [UnitClassId.IronSiegeTank, UnitClassId.IronRocketHalftrack, UnitClassId.I06],
      antiAir: [UnitClassId.IronRocketHalftrack, UnitClassId.IronGunship, UnitClassId.I10],
      heavyArmor: [UnitClassId.IronSiegeTank, UnitClassId.AegisTank, UnitClassId.I07],
      siege: [UnitClassId.IronHowitzer, UnitClassId.PrismCrawler, UnitClassId.I08],
      air: [UnitClassId.IronGunship, UnitClassId.ValkyrieDrone, UnitClassId.I11],
      eliteMech: [UnitClassId.VanguardWalker, UnitClassId.ApexExperimental, UnitClassId.I14],
    },
    nuclearReadinessBias: 1.4,
    flankTendency: 0.35,
    techPriorityWeight: 0.62,
  },

  [FactionId.PhantomOrder]: {
    factionId: FactionId.PhantomOrder,
    factionNameEn: 'VOID SYNDICATE',
    factionNameTh: 'สมาพันธ์เงาสุญญากาศ',
    commanderTh: 'ราชินีแห่งเงา น็อกซ์ เอคลิปส์',
    archetypeLabelTh: 'โดรนล่องหน โอบล้อมซุ่มโจมตี และสงครามอิเล็กทรอนิกส์ (Stealth Flanking)',
    archetypeLabelEn: 'Stealth Drones, Flanking Ambushes & Mobility Superiority',
    doctrineSummaryTh:
      'เน้นความเร็วสูง โดรนสังหาร ยูนิตล่องหน การบุกสายฟ้าแลบ โอบล้อมตีปีกแนวหลัง และสกัดกั้นระบบศัตรูด้วยสงครามอิเล็กทรอนิกส์',
    preferredStrategies: {
      [AiStrategicDoctrine.Flanking]: 24,
      [AiStrategicDoctrine.Rush]: 19,
      [AiStrategicDoctrine.AdaptiveHybridWarfare]: 17,
      [AiStrategicDoctrine.MassProduction]: 11,
      [AiStrategicDoctrine.Expansion]: 9,
      [AiStrategicDoctrine.CombinedArms]: 7,
      [AiStrategicDoctrine.Technology]: 6,
      [AiStrategicDoctrine.DefensiveCounterattack]: 4,
      [AiStrategicDoctrine.SiegeWarfare]: 1,
      [AiStrategicDoctrine.Turtle]: -4,
    },
    buildOrderPriority: [
      BuildingTypeId.PowerReactor,
      BuildingTypeId.CrystalRefinery,
      BuildingTypeId.Barracks,
      BuildingTypeId.DroneHangar,
      BuildingTypeId.WarFactory,
      BuildingTypeId.ReconTower,
      BuildingTypeId.ResearchLab,
      BuildingTypeId.Airfield,
      BuildingTypeId.VoidShadowConduit,
      BuildingTypeId.VoidCloakMatrix,
      BuildingTypeId.MechAssembly,
      BuildingTypeId.VoidSingularityVault,
    ],
    techPriority: [
      TechUpgradeId.OverclockedTurboDrives,
      TechUpgradeId.AeroDroneFabrication,
      TechUpgradeId.EmpCountermeasureSuite,
      TechUpgradeId.SmartTargetingMatrix,
      TechUpgradeId.PlasmaSuperheating,
      TechUpgradeId.RapidInfantryExosuits,
      TechUpgradeId.SingularityOverlordProtocol,
    ],
    nuclearBuilding: BuildingTypeId.VoidSingularityVault,
    tacticalOpsBuilding: BuildingTypeId.VoidShadowConduit,
    specialtyBuildings: [
      BuildingTypeId.VoidCloakMatrix,
      BuildingTypeId.VoidEmpRelay,
      BuildingTypeId.VoidWarpFactory,
    ],
    unitPools: {
      scout: [UnitClassId.PhantomShadowBike, UnitClassId.SpecterSkimmer, UnitClassId.V02],
      infantry: [UnitClassId.PhantomAssassin, UnitClassId.StealthCommando, UnitClassId.V01],
      antiArmor: [UnitClassId.PhantomEmpTank, UnitClassId.PhantomMirageWalker, UnitClassId.V06],
      antiAir: [UnitClassId.PhantomWraithJet, UnitClassId.ValkyrieDrone, UnitClassId.V10],
      heavyArmor: [UnitClassId.PhantomEmpTank, UnitClassId.AegisTank, UnitClassId.V07],
      siege: [UnitClassId.PhantomMirageWalker, UnitClassId.PrismCrawler, UnitClassId.V08],
      air: [UnitClassId.PhantomWraithJet, UnitClassId.ValkyrieDrone, UnitClassId.V11],
      eliteMech: [UnitClassId.PhantomMirageWalker, UnitClassId.ApexExperimental, UnitClassId.V14],
    },
    nuclearReadinessBias: 0.95,
    flankTendency: 0.96,
    techPriorityWeight: 0.74,
  },

  [FactionId.CrystalSyndicate]: {
    factionId: FactionId.CrystalSyndicate,
    factionNameEn: 'TITAN FEDERATION',
    factionNameTh: 'สหพันธ์ไททันคริสตัล',
    commanderTh: 'จอมทัพหญิง ออโรร่า ไททัน',
    archetypeLabelTh: 'สุดยอดเทคโนโลยีคริสตัล โล่พลังงาน และไททันยักษ์ (Tech Superiority)',
    archetypeLabelEn: 'Crystal Energy Tech, Shield Systems & Elite Titans',
    doctrineSummaryTh:
      'เน้นเศรษฐกิจคริสตัลแอมบริออน การวิจัยเทคโนโลยีขั้นสูงอย่างรวดเร็ว โล่พลังงานฟื้นฟู และกองทัพไททันระดับหัวกะทิที่เหนือกว่าด้านเทคโนโลยี',
    preferredStrategies: {
      [AiStrategicDoctrine.Technology]: 25,
      [AiStrategicDoctrine.Expansion]: 18,
      [AiStrategicDoctrine.CombinedArms]: 14,
      [AiStrategicDoctrine.AdaptiveHybridWarfare]: 13,
      [AiStrategicDoctrine.Turtle]: 11,
      [AiStrategicDoctrine.SiegeWarfare]: 9,
      [AiStrategicDoctrine.DefensiveCounterattack]: 8,
      [AiStrategicDoctrine.MassProduction]: 4,
      [AiStrategicDoctrine.Flanking]: 3,
      [AiStrategicDoctrine.Rush]: -3,
    },
    buildOrderPriority: [
      BuildingTypeId.PowerReactor,
      BuildingTypeId.CrystalRefinery,
      BuildingTypeId.Barracks,
      BuildingTypeId.ResearchLab,
      BuildingTypeId.WarFactory,
      BuildingTypeId.DefenseTower,
      BuildingTypeId.MechAssembly,
      BuildingTypeId.TitanAegisSanctum,
      BuildingTypeId.TitanCrystalConduit,
      BuildingTypeId.Airfield,
      BuildingTypeId.TitanQuantumVault,
      BuildingTypeId.TitanSolarNukeSpire,
    ],
    techPriority: [
      TechUpgradeId.CrystalExtraction,
      TechUpgradeId.NeuralResearchAccelerators,
      TechUpgradeId.AegisShieldHarmonics,
      TechUpgradeId.QuantumCoreRefining,
      TechUpgradeId.CryoPhaseShielding,
      TechUpgradeId.NanobotHullRegen,
      TechUpgradeId.OmegaAegisAscension,
    ],
    nuclearBuilding: BuildingTypeId.TitanSolarNukeSpire,
    tacticalOpsBuilding: BuildingTypeId.TitanAegisSanctum,
    specialtyBuildings: [
      BuildingTypeId.TitanCrystalConduit,
      BuildingTypeId.TitanQuantumVault,
      BuildingTypeId.TitanAiMainframe,
    ],
    unitPools: {
      scout: [UnitClassId.CrystalShardSkimmer, UnitClassId.SpecterSkimmer, UnitClassId.T02],
      infantry: [UnitClassId.CrystalChemTrooper, UnitClassId.StriderInfantry, UnitClassId.T01],
      antiArmor: [UnitClassId.CrystalObeliskTank, UnitClassId.CrystalBioWalker, UnitClassId.T06],
      antiAir: [UnitClassId.CrystalSporeShip, UnitClassId.ValkyrieDrone, UnitClassId.T10],
      heavyArmor: [UnitClassId.CrystalObeliskTank, UnitClassId.ShieldAegisCarrier, UnitClassId.T07],
      siege: [UnitClassId.PrismCrawler, UnitClassId.CrystalObeliskTank, UnitClassId.T08],
      air: [UnitClassId.CrystalSporeShip, UnitClassId.ValkyrieDrone, UnitClassId.T11],
      eliteMech: [UnitClassId.CrystalBioWalker, UnitClassId.ApexExperimental, UnitClassId.T14],
    },
    nuclearReadinessBias: 1.12,
    flankTendency: 0.48,
    techPriorityWeight: 0.96,
  },
};
