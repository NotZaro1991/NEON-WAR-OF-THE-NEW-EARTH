import { BiomeId } from '../data/biomes';
import { BuildingTypeId } from '../data/buildingTemplates';
import { FactionId } from '../data/factions';
import { MapSizeId } from '../data/mapPresets';
import { UnitHonorComputedBonuses, UnitHonorStatusId } from '../data/militaryHonors';
import { TechUpgradeId } from '../data/techUpgrades';
import { UnitClassId, WeaponType } from '../data/unitTemplates';
import { WeatherType } from '../data/weather';
import { PowerGridState } from './PowerGridSubsystem';

/**
 * Supports up to 16 teams (0 = Player Team 1, 1..15 = AI Teams 2..16).
 */
export type TeamIndex = number;
export const PLAYER_TEAM: TeamIndex = 0;

export enum AiDifficulty {
  Recruit = 'Recruit',
  Soldier = 'Soldier',
  Veteran = 'Veteran',
  Commander = 'Commander',
  General = 'General',
  SupremeAI = 'SupremeAI',
  // Legacy aliases preserved for backward compatibility with existing saves, campaigns & tests
  Standard = 'Standard',
  Hard = 'Hard',
  Brutal = 'Brutal',
}

export enum TileType {
  Basalt = 'basalt',
  Ash = 'ash',
  Road = 'road',
  Crystal = 'crystal',
  Ridge = 'ridge',
  Chasm = 'chasm',
  OutpostPad = 'outpost_pad',
  River = 'river',
  Lava = 'lava',
  Crater = 'crater',
}

export type NaturalPropKind =
  | 'mountain'
  | 'boulder'
  | 'tree'
  | 'alien_tree'
  | 'grass'
  | 'crater_rim'
  | 'bridge_span'
  | 'ruin_pillar'
  | 'ancient_arch'
  | 'ancient_pyramid'
  | 'alien_obelisk'
  | 'lava_vent'
  | 'comm_tower'
  | 'supply_crate'
  | 'wreckage'
  | 'crystal_monolith'
  | 'water_reed'
  | 'street_lamp';

export interface NaturalMapProp {
  kind: NaturalPropKind;
  col: number;
  row: number;
  scale: number;
  rotation: number;
  variant: number;
}

export enum StructureType {
  CommandOutpost = 'command_outpost',
  RelaySpire = 'relay_spire',
  PowerPylon = 'power_pylon',
  CrystalSilo = 'crystal_silo',
}

export interface TileCoord {
  col: number;
  row: number;
}

export interface WorldPoint {
  x: number;
  y: number;
}

export interface GridTile {
  col: number;
  row: number;
  type: TileType;
  elevation: number;
  baseWalkable: boolean;
  walkable: boolean;
  movementCost: number;
  crystalDensity: number;
  maxCrystalDensity: number;
  variant: number;
  occupiedByBuildingId: string | null;
  /** Team index permitted to pathfind through this tile via an unlocked automatic 3-tile gate */
  autoGateTeam?: TeamIndex | null;
}

export interface TeamSpawnSite {
  teamIndex: TeamIndex;
  col: number;
  row: number;
  crystalCol: number;
  crystalRow: number;
}

export interface BattlefieldLandmark {
  id: string;
  type: StructureType;
  name: string;
  col: number;
  row: number;
  widthTiles: number;
  heightTiles: number;
  accent: 'blue' | 'green' | 'crimson';
}

export interface BattlefieldMap {
  cols: number;
  rows: number;
  sizeId: MapSizeId;
  biomeId: BiomeId;
  seed: number;
  tiles: GridTile[];
  landmarks: BattlefieldLandmark[];
  naturalProps: NaturalMapProp[];
  spawns: TeamSpawnSite[];
  sectorName: string;
}

export enum GameModeId {
  Skirmish = 'skirmish',
  Campaign = 'campaign',
}

export enum FormationType {
  Line = 'line',
  Wedge = 'wedge',
  Box = 'box',
  Spread = 'spread',
}

export enum CoverLevel {
  None = 'none',
  Light = 'light',
  Heavy = 'heavy',
  HighGround = 'high_ground',
}

export type AllianceGroupId = 1 | 2 | 3 | 4 | 5;

export interface MatchConfig {
  mapSizeId: MapSizeId;
  biomeId: BiomeId;
  seed: number;
  teamCount: number; // 2..16
  playerFactionId: FactionId;
  /** Optional index into TEAM_PALETTE for the player's chosen team color (defaults to 0) */
  playerTeamColorIndex?: number;
  /** Optional per-team Alliance Group (1..5); teams sharing the same number fight as allies */
  teamAlliances?: AllianceGroupId[];
  /** Optional per-team explicit FactionId overrides configured in War Room / Skirmish */
  teamFactions?: FactionId[];
  /** Optional per-team explicit TEAM_PALETTE color indices configured in War Room */
  teamColorIndices?: number[];
  /** 'random' rotates/randomizes AI factions across all 4 factions, or picks a fixed faction */
  aiFactionMode: 'random' | FactionId;
  difficulty: AiDifficulty;
  gameMode?: GameModeId;
  campaignMissionId?: string;
}

export interface TeamInfo {
  teamIndex: TeamIndex;
  nameTh: string;
  factionId: FactionId;
  colorHex: string;
  colorNum: number;
  isPlayer: boolean;
  /** Alliance side number (1..5) when configured; undefined in classic FFA */
  allianceGroup?: AllianceGroupId;
  alive: boolean;
  unitCount: number;
  buildingCount: number;
}

export enum FacingDirection {
  North = 0,
  NorthEast = 1,
  East = 2,
  SouthEast = 3,
  South = 4,
  SouthWest = 5,
  West = 6,
  NorthWest = 7,
}

export enum UnitOrderStatus {
  Idle = 'พร้อมรบ',
  Moving = 'เคลื่อนที่',
  Attacking = 'กำลังโจมตี',
  AttackMoving = 'บุกโจมตี',
  Harvesting = 'กำลังขุดแร่',
  Returning = 'ขนแร่กลับฐาน',
}

export enum UnitStance {
  Aggressive = 'Aggressive',
  Defensive = 'Defensive',
  HoldFire = 'HoldFire',
}

export enum VeterancyRank {
  Rookie = 0,
  Veteran = 1,
  Elite = 2,
  Heroic = 3,
}

export interface UnitState {
  id: string;
  callsign: string;
  classId: UnitClassId;
  team: TeamIndex;
  factionId: FactionId;
  col: number;
  row: number;
  hp: number;
  maxHp: number;
  shield: number;
  maxShield: number;
  shieldRechargeDelay: number;
  selected: boolean;
  status: UnitOrderStatus;
  stance: UnitStance;
  facing: FacingDirection;
  path: TileCoord[];
  vx: number;
  vy: number;
  controlGroup: number | null;
  targetEntityId: string | null;
  attackMoveGoal: TileCoord | null;
  attackCooldownRemaining: number;
  xp: number;
  kills: number;
  rank: VeterancyRank;
  cargo: number;
  harvestTarget: TileCoord | null;
  homeRefineryId: string | null;
  /** True while harvester is tipping its hydraulic dump bed and pouring 3D ore at a refinery */
  isUnloading?: boolean;
  /** 0..1 hydraulic dump bed unloading progress */
  unloadProgress?: number;
  /** True while harvester is actively scooping mineral ore at a crystal field */
  isLoadingOre?: boolean;
  isRepairing: boolean;
  empDebuffRemaining: number;
  /** Hybrid Tactical Logistics & Battlefield Cover */
  ammo: number;
  maxAmmo: number;
  fuel: number;
  maxFuel: number;
  cover: CoverLevel;
  formation: FormationType;
  isResupplying: boolean;
  /** Military Honors & Unit Medal Progression (capped <= 10% total stat boost) */
  honorMedals?: string[];
  honorStatuses?: UnitHonorStatusId[];
  honorBonuses?: UnitHonorComputedBonuses;
  survivalTimeSec?: number;
  structuresDestroyed?: number;
  defensiveKills?: number;
  assists?: number;
}

export interface BuildingState {
  id: string;
  typeId: BuildingTypeId;
  team: TeamIndex;
  factionId: FactionId;
  col: number;
  row: number;
  widthTiles: number;
  heightTiles: number;
  rotation: number;
  hp: number;
  maxHp: number;
  buildProgress: number;
  isComplete: boolean;
  selected: boolean;
  attackCooldownRemaining: number;
  targetEntityId: string | null;
  superweaponCharge: number;
  isRepairing: boolean;
  /** True when a 3-tile FortifiedWall section has been converted into an automatic blast gate */
  isGate?: boolean;
  /** True when a converted gate is currently opened so units can pass through */
  gateOpen?: boolean;
  /** True when the player manually locks the gate closed (disables automatic proximity opening) */
  gateLocked?: boolean;
  /** Shared identifier linking all 3 tiles of a monumental automatic gate */
  gateGroupId?: string;
  /** Architectural segment role inside a 3-tile gate assembly */
  gateRole?: 'left' | 'center' | 'right';
  /** Remaining hold-open timer (seconds) after the last friendly unit leaves the sensor zone */
  gateAutoHoldRemaining?: number;
  /** Map Control & tactical building upgrade tier (1..3, upgraded with Data Core) */
  upgradeLevel?: 1 | 2 | 3;
}

export interface ActiveTacticalZone {
  id: string;
  team: TeamIndex;
  kind:
    | 'shield_dome'
    | 'radar_reveal'
    | 'stealth_scan'
    | 'satellite_reveal'
    | 'ecm_jam'
    | 'nuclear_fallout'
    | 'nucleus_overload';
  col: number;
  row: number;
  radius: number;
  remainingSeconds: number;
  totalDuration: number;
  colorNum: number;
}

export interface TacticalAbilityStatus {
  abilityId: string;
  unlocked: boolean;
  ready: boolean;
  cooldownRemaining: number;
  cooldownTotal: number;
  canAfford: boolean;
  upgradeLevel: 1 | 2 | 3;
}

export interface TacticalSuperWeaponStatus {
  id: 'nuclear' | 'nucleus' | 'radar';
  state: 'ready' | 'cooldown' | 'insufficient_energy' | 'disabled';
  cooldownRemaining: number;
  cooldownTotal: number;
  chargePct: number; // 0..1
  creditCost: number;
  quantumCoreCost: number;
  activeRemaining: number;
  reasonTh?: string;
}

export interface ProductionJob {
  id: string;
  unitClassId: UnitClassId;
  remainingTime: number;
  totalTime: number;
}

export interface ResearchJob {
  upgradeId: TechUpgradeId;
  remainingTime: number;
  totalTime: number;
}

export interface TeamEconomy {
  credits: number;
  crystals: number;
  alloy: number;
  bioMass: number;
  dataCores: number;
  quantumCores: number;
  energyProduced: number;
  energyConsumed: number;
  lowPower: boolean;
  powerGrid?: PowerGridState;
  unitCount: number;
  unitCap: number;
}

export enum FogVisibility {
  Unexplored = 0,
  Explored = 1,
  Visible = 2,
}

export enum MatchOutcome {
  Ongoing = 'Ongoing',
  Victory = 'Victory',
  Defeat = 'Defeat',
}

export interface MatchStats {
  unitsProduced: number;
  buildingsBuilt: number;
  enemiesDestroyed: number;
  crystalsHarvested: number;
}

/**
 * 20 minutes Day (0..1200s) + 20 minutes Night (1200..2400s) = 2400s full cycle.
 */
export interface DayNightState {
  /** Current position in 2400-second cycle (0..2400) */
  cycleSeconds: number;
  /** True when in 0..1200s (Day), False when 1200..2400s (Night) */
  isDay: boolean;
  /** Seconds remaining in current 20-minute phase */
  phaseRemainingSeconds: number;
  /** Normalized daylight intensity 0 (midnight) .. 1 (noon) with smooth dawn/dusk transitions */
  daylightFactor: number;
  /** Thai phase label: เช้า / กลางวัน / พลบค่ำ / กลางคืน */
  phaseLabelTh: string;
  /** Current simulation clock speed multiplier for Day/Night cycle (1 = real 20m/20m) */
  cycleSpeedMultiplier: number;
}

export interface WeatherState {
  type: WeatherType;
  nameTh: string;
  shortNameTh: string;
  effectBadgeTh: string;
  /** Smooth visual intensity 0..1 as weather fades in/out */
  intensity: number;
  /** Seconds remaining in current weather condition */
  remainingSeconds: number;
  totalDurationSeconds: number;
  /** Brief flash intensity 0..1 during Ion Storm lightning discharges */
  lightningFlash: number;
}

export interface MoveCommandFeedback {
  id: number;
  col: number;
  row: number;
  timestamp: number;
  valid: boolean;
  queued: boolean;
  kind: 'move' | 'attack' | 'ion';
}

export interface CameraViewport {
  /** Center tile col/row and visible half-extents in tile coordinates */
  centerCol: number;
  centerRow: number;
  halfWidthTiles: number;
  halfHeightTiles: number;
  zoom: number;
}

export interface PlacementValidation {
  valid: boolean;
  reason?: string;
  tiles: Array<{ col: number; row: number; ok: boolean }>;
}

export interface WallLineValidation {
  valid: boolean;
  reason?: string;
  tiles: Array<{ col: number; row: number; ok: boolean; rotation: number }>;
  validCount: number;
  totalCredits: number;
  totalCrystals: number;
}

export interface SimulationSnapshot {
  config: MatchConfig;
  sectorName: string;
  elapsedSeconds: number;
  dayNight: DayNightState;
  weather: WeatherState;
  paused: boolean;
  outcome: MatchOutcome;
  stats: MatchStats;
  economy: TeamEconomy;
  teams: TeamInfo[];
  units: UnitState[];
  buildings: BuildingState[];
  selectedUnitIds: string[];
  selectedBuildingId: string | null;
  inspectedEnemyUnitId: string | null;
  inspectedEnemyBuildingId: string | null;
  hoveredUnitId: string | null;
  hoveredBuildingId: string | null;
  hoveredTile: TileCoord | null;
  productionQueue: ProductionJob[];
  completedTechs: TechUpgradeId[];
  activeResearch: ResearchJob | null;
  superweaponReady: boolean;
  superweaponCharge: number;
  nuclearBuildingBuilt: boolean;
  nuclearCanAfford: boolean;
  tacticalAbilities: TacticalAbilityStatus[];
  tacticalSuperWeapons: Record<'nuclear' | 'nucleus' | 'radar', TacticalSuperWeaponStatus>;
  nucleusOverloadRemaining: number;
  activeZones: ActiveTacticalZone[];
  lastCommand: MoveCommandFeedback | null;
  fogVersion: number;
  statusBanner: string | null;
  rallyPoint: TileCoord | null;
  activeFormation: FormationType;
}

export type SimulationEvent =
  | { type: 'selection_changed'; selectedIds: string[]; selectedBuildingId: string | null }
  | {
      type: 'move_ordered';
      unitIds: string[];
      target: TileCoord;
      valid: boolean;
      queued: boolean;
      kind: 'move' | 'attack' | 'ion';
    }
  | { type: 'units_stopped'; unitIds: string[] }
  | { type: 'control_group_assigned'; group: number; unitIds: string[] }
  | { type: 'control_group_recalled'; group: number; unitIds: string[] }
  | {
      type: 'weapon_fired';
      attackerId: string;
      team: TeamIndex;
      fromCol: number;
      fromRow: number;
      toCol: number;
      toRow: number;
      weaponType: WeaponType;
      color: number;
      splashRadius: number;
    }
  | {
      type: 'explosion';
      col: number;
      row: number;
      size: 'small' | 'medium' | 'large' | 'building' | 'ion';
      color: number;
    }
  | {
      type: 'unit_damaged';
      unitId: string;
      classId: UnitClassId;
      team: TeamIndex;
      hpRatio: number;
      col: number;
      row: number;
    }
  | {
      type: 'unit_destroyed';
      unitId: string;
      classId: UnitClassId;
      team: TeamIndex;
      killerTeam: TeamIndex | null;
      killerUnitId?: string;
      killerClassId?: UnitClassId;
      col: number;
      row: number;
    }
  | { type: 'building_placed'; buildingId: string; typeId: BuildingTypeId; team: TeamIndex }
  | { type: 'building_complete'; buildingId: string; typeId: BuildingTypeId; team: TeamIndex }
  | { type: 'unit_trained'; unitId: string; classId: UnitClassId; team: TeamIndex }
  | { type: 'crystal_harvested'; team: TeamIndex; unitId: string; col: number; row: number; amount: number }
  | { type: 'crystal_deposited'; team: TeamIndex; credits: number; crystals: number; col: number; row: number }
  | { type: 'tech_completed'; upgradeId: TechUpgradeId; team: TeamIndex }
  | { type: 'weather_changed'; weatherType: WeatherType; nameTh: string }
  | { type: 'lightning_strike'; col: number; row: number; radius: number }
  | {
      type: 'unit_promoted';
      unitId: string;
      team: TeamIndex;
      col: number;
      row: number;
      rank: VeterancyRank;
      kills: number;
    }
  | {
      type: 'repair_toggled';
      entityId: string;
      entityKind: 'building' | 'unit';
      active: boolean;
      col: number;
      row: number;
      team: TeamIndex;
    }
  | {
      type: 'repair_completed';
      entityId: string;
      entityKind: 'building' | 'unit';
      col: number;
      row: number;
      team: TeamIndex;
    }
  | {
      type: 'wall_gate_changed';
      buildingId: string;
      isGate: boolean;
      open: boolean;
      locked?: boolean;
      auto?: boolean;
      col: number;
      row: number;
      team: TeamIndex;
    }
  | {
      type: 'nuclear_detonation';
      col: number;
      row: number;
      radius: number;
      team: TeamIndex;
      factionId: FactionId;
      color: number;
    }
  | {
      type: 'tactical_ability_cast';
      abilityId: string;
      effectId: string;
      col: number;
      row: number;
      radius: number;
      duration: number;
      team: TeamIndex;
      color: number;
    }
  | {
      type: 'building_upgraded';
      buildingId: string;
      typeId: BuildingTypeId;
      level: 1 | 2 | 3;
      team: TeamIndex;
      col: number;
      row: number;
    }
  | {
      type: 'building_destroyed';
      buildingId: string;
      typeId: BuildingTypeId;
      team: TeamIndex;
      killerTeam?: TeamIndex;
      col: number;
      row: number;
      widthTiles: number;
      heightTiles: number;
      color: number;
    }
  | {
      type: 'unit_medal_awarded';
      unitId: string;
      classId: UnitClassId;
      team: TeamIndex;
      factionId: FactionId;
      medalId: string;
      medalNameTh: string;
      medalNameEn: string;
      summaryTh: string;
      col: number;
      row: number;
    }
  | { type: 'match_ended'; outcome: MatchOutcome }
  | { type: 'simulation_reset'; config: MatchConfig };
