import { BuildingTypeId } from '../data/buildingTemplates';
import { FactionId } from '../data/factions';
import { TechUpgradeId } from '../data/techUpgrades';
import { UnitClassId } from '../data/unitTemplates';
import { AiDifficulty, TeamIndex, TileCoord } from '../simulation/types';

/**
 * 10 Dynamic Strategic Warfare Doctrines evaluated by Utility AI + Contextual Bandit Learning.
 */
export enum AiStrategicDoctrine {
  Rush = 'Rush',
  Turtle = 'Turtle',
  Expansion = 'Expansion',
  Technology = 'Technology',
  MassProduction = 'MassProduction',
  Flanking = 'Flanking',
  SiegeWarfare = 'SiegeWarfare',
  DefensiveCounterattack = 'DefensiveCounterattack',
  CombinedArms = 'CombinedArms',
  AdaptiveHybridWarfare = 'AdaptiveHybridWarfare',
}

export const ALL_AI_STRATEGIES: readonly AiStrategicDoctrine[] = [
  AiStrategicDoctrine.Rush,
  AiStrategicDoctrine.Turtle,
  AiStrategicDoctrine.Expansion,
  AiStrategicDoctrine.Technology,
  AiStrategicDoctrine.MassProduction,
  AiStrategicDoctrine.Flanking,
  AiStrategicDoctrine.SiegeWarfare,
  AiStrategicDoctrine.DefensiveCounterattack,
  AiStrategicDoctrine.CombinedArms,
  AiStrategicDoctrine.AdaptiveHybridWarfare,
];

export const AI_STRATEGY_META: Record<
  AiStrategicDoctrine,
  { nameTh: string; nameEn: string; summaryTh: string; colorHex: string }
> = {
  [AiStrategicDoctrine.Rush]: {
    nameTh: 'จู่โจมสายฟ้าแลบ (Rush)',
    nameEn: 'Lightning Rush',
    summaryTh: 'เร่งผลิตกำลังรบเร็ว กดดันแนวหน้าและโรงสกัดแร่ศัตรูก่อนตั้งตัว',
    colorHex: '#FB7185',
  },
  [AiStrategicDoctrine.Turtle]: {
    nameTh: 'ป้อมปราการเหล็ก (Turtle)',
    nameEn: 'Fortified Bastion',
    summaryTh: 'เสริมแนวป้อมปืน กำแพง และพลังงานแน่นหนา รอสะสมกำลังเหนือกว่า',
    colorHex: '#94A3B8',
  },
  [AiStrategicDoctrine.Expansion]: {
    nameTh: 'ขยายฐานทรัพยากร (Expansion)',
    nameEn: 'Economic Expansion',
    summaryTh: 'เร่งเพิ่มรถขุดแร่ โรงสกัด และยึดแหล่งแร่แอมบริออนเพื่อครองเศรษฐกิจ',
    colorHex: '#34D399',
  },
  [AiStrategicDoctrine.Technology]: {
    nameTh: 'ปฏิวัติเทคโนโลยี (Technology)',
    nameEn: 'Tech Supremacy',
    summaryTh: 'มุ่งหน้าวิจัยเทคโนโลยีขั้นสูง ปลดล็อกยูนิตหุ่นรบ อากาศยาน และอาวุธพลังงาน',
    colorHex: '#38BDF8',
  },
  [AiStrategicDoctrine.MassProduction]: {
    nameTh: 'ระดมกำลังพลมหาศาล (Mass Production)',
    nameEn: 'Mass Production',
    summaryTh: 'ขยายสายการผลิตหลายโรงงาน ส่งคลื่นกองทัพต่อเนื่องทุกทิศทาง',
    colorHex: '#FBBF24',
  },
  [AiStrategicDoctrine.Flanking]: {
    nameTh: 'โอบล้อมตีปีก (Flanking)',
    nameEn: 'Flanking Envelopment',
    summaryTh: 'แบ่งหมู่รบเร็วอ้อมปีกโจมตีจุดอ่อน เศรษฐกิจ และแนวหลังข้าศึก',
    colorHex: '#A78BFA',
  },
  [AiStrategicDoctrine.SiegeWarfare]: {
    nameTh: 'สงครามปิดล้อม (Siege Warfare)',
    nameEn: 'Siege Warfare',
    summaryTh: 'ระดมยานเกราะหนัก ปืนใหญ่ระยะไกล และนิวเคลียร์เพื่อทลายป้อมศัตรู',
    colorHex: '#FB923C',
  },
  [AiStrategicDoctrine.DefensiveCounterattack]: {
    nameTh: 'ตั้งรับโต้กลับเด็ดขาด (Counterattack)',
    nameEn: 'Defensive Counterattack',
    summaryTh: 'ดูดซับแรงบุกด้วยแนวป้องกันแล้วปล่อยกำลังหลักโต้กลับทันที',
    colorHex: '#60A5FA',
  },
  [AiStrategicDoctrine.CombinedArms]: {
    nameTh: 'รบผสมเหล่า (Combined Arms)',
    nameEn: 'Combined Arms',
    summaryTh: 'ผสานทหารราบ ยานเกราะ หุ่นรบ และอากาศยานสนับสนุนกันอย่างลงตัว',
    colorHex: '#22D3EE',
  },
  [AiStrategicDoctrine.AdaptiveHybridWarfare]: {
    nameTh: 'ยุทธศาสตร์ลูกผสมปรับตัว (Adaptive Hybrid)',
    nameEn: 'Adaptive Hybrid Warfare',
    summaryTh: 'วิเคราะห์รูปแบบข้าศึกแบบเรียลไทม์และแก้ทางด้วยข้อมูลการเรียนรู้ถาวร',
    colorHex: '#F472B6',
  },
};

/**
 * Operational StateTree states executed by NeonTacticalDirector.
 */
export enum AiOperationalState {
  OpeningEconomy = 'OpeningEconomy',
  Reconnaissance = 'Reconnaissance',
  FortifyingBase = 'FortifyingBase',
  TechEscalation = 'TechEscalation',
  ForceBuildup = 'ForceBuildup',
  CoordinatedAssault = 'CoordinatedAssault',
  FlankManeuver = 'FlankManeuver',
  SiegeOperation = 'SiegeOperation',
  BaseDefense = 'BaseDefense',
  TacticalRetreat = 'TacticalRetreat',
  NuclearEscalation = 'NuclearEscalation',
}

export type CanonicalAiDifficulty =
  | AiDifficulty.Recruit
  | AiDifficulty.Soldier
  | AiDifficulty.Veteran
  | AiDifficulty.Commander
  | AiDifficulty.General
  | AiDifficulty.SupremeAI;

/**
 * 6-Tier AAA Difficulty Profile — scales intelligence, planning depth, tactical micro,
 * counter-unit accuracy, and persistent learning weight (ZERO free resource cheating).
 */
export interface AiDifficultyProfile {
  id: CanonicalAiDifficulty;
  tierIndex: number; // 1..6
  labelTh: string;
  labelEn: string;
  descriptionTh: string;
  decisionIntervalSec: number;
  maxPlanDepth: number;
  aggressionFactor: number;
  economyEfficiency: number;
  counterUnitAccuracy: number; // 0..1 probability of choosing optimal hard counter
  flankingSkill: number; // 0..1
  retreatMicroEnabled: boolean;
  retreatHpRatio: number;
  reconPriority: number; // 0..1
  researchEnabled: boolean;
  abilityUsageEnabled: boolean;
  nuclearEnabled: boolean;
  learningWeight: number; // 0..1 influence of persistent bandit memory
  attackSquadMinSize: number;
  attackCooldownSec: number;
  maxHarvesters: number;
  maxDefenseStructures: number;
}

export interface FactionAiDoctrineProfile {
  factionId: FactionId;
  factionNameEn: string;
  factionNameTh: string;
  commanderTh: string;
  archetypeLabelTh: string;
  archetypeLabelEn: string;
  doctrineSummaryTh: string;
  preferredStrategies: Record<AiStrategicDoctrine, number>; // Base utility bias (-10..+25)
  buildOrderPriority: readonly BuildingTypeId[];
  techPriority: readonly TechUpgradeId[];
  nuclearBuilding: BuildingTypeId;
  tacticalOpsBuilding: BuildingTypeId;
  specialtyBuildings: readonly BuildingTypeId[];
  unitPools: {
    scout: readonly UnitClassId[];
    infantry: readonly UnitClassId[];
    antiArmor: readonly UnitClassId[];
    antiAir: readonly UnitClassId[];
    heavyArmor: readonly UnitClassId[];
    siege: readonly UnitClassId[];
    air: readonly UnitClassId[];
    eliteMech: readonly UnitClassId[];
  };
  nuclearReadinessBias: number; // 0.5..1.5
  flankTendency: number; // 0..1
  techPriorityWeight: number; // 0..1
}

export type OpponentArchetype =
  | 'unknown'
  | 'rusher'
  | 'armor_heavy'
  | 'air_dominant'
  | 'mech_tech'
  | 'turtle_siege'
  | 'balanced';

export interface AiSpottedEnemyRecord {
  entityId: string;
  team: TeamIndex;
  kind: 'unit' | 'building';
  classOrTypeId: string;
  col: number;
  row: number;
  hpRatio: number;
  lastSeenAtSec: number;
  isCommandCore?: boolean;
  isRefinery?: boolean;
  isAir?: boolean;
  isHeavy?: boolean;
  isMech?: boolean;
}

export interface AiReconIntel {
  visibleEnemyUnitsCount: number;
  visibleEnemyBuildingsCount: number;
  rememberedEnemies: AiSpottedEnemyRecord[];
  suspectedEnemyBase: TileCoord | null;
  nearestThreatToBase: TileCoord | null;
  nearestThreatDist: number;
  enemyComposition: {
    infantry: number;
    armor: number;
    air: number;
    mech: number;
    buildings: number;
  };
  observedArchetype: OpponentArchetype;
  scoutedFrontierPct: number;
  lastReconScanAtSec: number;
}

export interface AiGoapGoal {
  id: string;
  titleTh: string;
  priority: number; // 0..100
  status: 'active' | 'queued' | 'completed';
}

export interface AiHtnPlanStep {
  id: string;
  taskTh: string;
  domain: 'economy' | 'production' | 'research' | 'defense' | 'recon' | 'combat' | 'nuclear';
  status: 'executing' | 'pending' | 'blocked';
}

export type AiSquadRole = 'vanguard' | 'flanker' | 'siege' | 'defense' | 'recon';

export interface AiSquadState {
  squadId: string;
  role: AiSquadRole;
  unitIds: string[];
  targetTile: TileCoord | null;
  missionLabelTh: string;
  avgHpRatio: number;
  retreating: boolean;
}

export interface AiEqsCandidate {
  col: number;
  row: number;
  score: number;
  purpose: 'flank' | 'staging' | 'retreat' | 'siege';
}

export interface AiStrategyBanditStats {
  strategy: AiStrategicDoctrine;
  trials: number;
  wins: number;
  emaReward: number; // -1..+1
  confidence: number; // 0..1
  lastUpdatedAt: number;
}

export interface AiOpponentProfile {
  matchesObserved: number;
  avgEarlyPressureSec: number;
  observedRushRate: number;
  observedAirRatio: number;
  observedArmorRatio: number;
  observedMechRatio: number;
  observedNukeRate: number;
  dominantArchetype: OpponentArchetype;
}

export interface AiMatchLearningRecord {
  matchId: string;
  timestamp: number;
  factionId: FactionId;
  difficulty: CanonicalAiDifficulty;
  primaryStrategy: AiStrategicDoctrine;
  opponentArchetype: OpponentArchetype;
  won: boolean;
  rewardScore: number;
  durationSec: number;
  unitsDestroyed: number;
  unitsLost: number;
}

export interface AiPersistentMemorySave {
  schemaVersion: number;
  checksum: string;
  updatedAt: number;
  totalMatches: number;
  totalWins: number;
  strategyBandits: Record<string, AiStrategyBanditStats>; // key = `${factionId}::${strategy}`
  opponentProfile: AiOpponentProfile;
  recentMatches: AiMatchLearningRecord[];
}

export interface AiTeamCommanderTelemetry {
  teamIndex: TeamIndex;
  teamNameTh: string;
  factionId: FactionId;
  factionNameEn: string;
  commanderTh: string;
  difficulty: CanonicalAiDifficulty;
  difficultyLabelTh: string;
  doctrine: AiStrategicDoctrine;
  doctrineNameTh: string;
  operationalState: AiOperationalState;
  threatLevel: number; // 0..100
  militaryStrength: number;
  enemyEstimatedStrength: number;
  economyCredits: number;
  economyCrystals: number;
  harvesterCount: number;
  refineryCount: number;
  lowPower: boolean;
  techCount: number;
  activeResearchName: string | null;
  nuclearChargePct: number;
  activeObjectives: AiGoapGoal[];
  htnPlan: AiHtnPlanStep[];
  squads: AiSquadState[];
  reconIntel: {
    visibleEnemyUnits: number;
    visibleEnemyBuildings: number;
    rememberedContacts: number;
    observedArchetype: OpponentArchetype;
    scoutedFrontierPct: number;
    suspectedEnemyBase: TileCoord | null;
  };
  counterRecommendationTh: string;
  lastDecisionMs: number;
}

export interface AiLearningDashboardSummary {
  schemaVersion: number;
  storageKey: string;
  backupHealthy: boolean;
  checksumValid: boolean;
  recoveredFromBackup: boolean;
  payloadBytes: number;
  maxPayloadBytes: number;
  totalMatches: number;
  totalWins: number;
  winRatePct: number;
  avgConfidencePct: number;
  opponentProfile: AiOpponentProfile;
  topStrategies: Array<{
    key: string;
    factionId: FactionId;
    strategy: AiStrategicDoctrine;
    trials: number;
    winRatePct: number;
    emaReward: number;
    confidence: number;
  }>;
  recentMatches: AiMatchLearningRecord[];
}

export interface AiDashboardSummary {
  difficulty: CanonicalAiDifficulty;
  aiTeamCount: number;
  avgDecisionCpuMs: number;
  fairPlayFogEnforced: boolean;
  zeroFreeResourceCheat: boolean;
  teams: AiTeamCommanderTelemetry[];
  learning: AiLearningDashboardSummary;
}

/**
 * Structured UE5 C++ / Blueprint Architecture Blueprint Specification for export & reference.
 */
export const UE5_HYBRID_SUPREME_AI_SPEC = {
  project: 'NEON WAR OF THE NEW EARTH',
  architecture: 'HYBRID SUPREME AI + PERSISTENT LEARNING',
  coreCppClasses: [
    { name: 'ANeonAICommander', parent: 'AAIController', role: 'Top-level strategic commander per AI faction team' },
    { name: 'UNeonAIWorldState', parent: 'UObject', role: 'Strict Fog-of-War compliant battlefield state perception snapshot' },
    { name: 'UNeonStrategyEvaluator', parent: 'UObject', role: 'Utility AI + Contextual Multi-Armed Bandit scorer for 10 warfare doctrines' },
    { name: 'UNeonStrategicPlanner', parent: 'UObject', role: 'GOAP + HTN hierarchical military objective and task planner' },
    { name: 'UNeonTacticalDirector', parent: 'UActorComponent', role: 'StateTree operational state machine + EQS flank/retreat evaluator' },
    { name: 'UNeonSquadManager', parent: 'UActorComponent', role: 'Combined-arms squad formation, flanking, focus fire & tactical retreat' },
    { name: 'UNeonCombatAnalyzer', parent: 'UObject', role: 'Counter-unit matrix & threat strength ratio calculator' },
    { name: 'UNeonEconomyPlanner', parent: 'UObject', role: 'Fair-play harvester, refinery, power grid & expansion planner' },
    { name: 'UNeonReconManager', parent: 'UObject', role: 'Fog-of-War memory decay, scout dispatch & tactical radar sweeps' },
    { name: 'UNeonLearningManager', parent: 'UGameInstanceSubsystem', role: 'Contextual bandit updater, opponent profiler & EMA reward tracker' },
    { name: 'UNeonLearningSaveGame', parent: 'USaveGame', role: 'Versioned, checksum-validated persistent memory with backup recovery' },
  ],
  dataAssets: [
    'DA_AI_Doctrine_NeoCorps',
    'DA_AI_Doctrine_IronReign',
    'DA_AI_Doctrine_VoidSyndicate',
    'DA_AI_Doctrine_TitanFederation',
  ],
  stateTreeAssets: ['ST_NeonCommander_Operations', 'ST_NeonSquad_Tactics'],
  eqsQueries: ['EQS_FlankApproach', 'EQS_SiegeStandOff', 'EQS_SafeRetreatRally', 'EQS_ExpansionCrystalSite'],
} as const;
