import { BIOMES, BiomeId } from '../data/biomes';
import { BUILDING_TEMPLATES, BuildingTypeId } from '../data/buildingTemplates';
import { COVER_SPECS, FORMATION_SPECS } from '../data/campaignMissions';
import { FACTION_LIST, FACTIONS, FactionId } from '../data/factions';
import { MAX_TEAMS, MIN_TEAMS, MapSizeId, TEAM_PALETTE } from '../data/mapPresets';
import { TECH_UPGRADES, TechUpgradeId, getTechDataCoreCost } from '../data/techUpgrades';
import {
  FACTION_NUCLEAR_WEAPONS,
  MAP_CONTROL_UPGRADE_TIERS,
  TACTICAL_ABILITIES,
  TACTICAL_ABILITY_MAP,
  isMapControlBuilding,
  isNuclearCommandBuilding,
} from '../data/tacticalSystems';
import {
  REFINERY_UPGRADE_TIERS,
  SUPER_WEAPON_CONFIGS,
} from '../data/superWeaponData';
import {
  ArmorClass,
  DAMAGE_MATRIX,
  FACTION_EXCLUSIVE_UNITS,
  FACTION_INFANTRY_60,
  UNIT_TEMPLATES,
  UnitCategory,
  UnitClassId,
  WeaponType,
} from '../data/unitTemplates';
import { UnitGeneratorRecord } from '../data/unitGeneratorDb';
import {
  computeCappedUnitHonorBonuses,
  militaryHonorsManager,
} from '../data/militaryHonors';
import { getVeterancyRankForKills, VETERANCY_TIERS } from '../data/veterancy';
import {
  pickNextStormWeather,
  WEATHER_CONFIGS,
  WEATHER_CYCLE_ORDER,
  WeatherModifiers,
  WeatherType,
} from '../data/weather';
import type { AiDashboardSummary } from '../ai/NeonAiTypes';
import { EnemyAiController } from './EnemyAiController';
import { createProceduralBattlefield, getTileAt } from './mapGenerator';
import { computeFormationTargets, findNearestWalkableTile, findTilePath } from './pathfinding';
import {
  computePowerGridState,
  FACTION_REACTOR_IDENTITIES,
  POWER_REACTOR_UPGRADE_TIERS,
} from './PowerGridSubsystem';
import {
  ActiveTacticalZone,
  AiDifficulty,
  AllianceGroupId,
  BattlefieldMap,
  BuildingState,
  CoverLevel,
  DayNightState,
  FacingDirection,
  FogVisibility,
  FormationType,
  MatchConfig,
  MatchOutcome,
  MatchStats,
  MoveCommandFeedback,
  PLAYER_TEAM,
  PlacementValidation,
  ProductionJob,
  ResearchJob,
  WallLineValidation,
  SimulationEvent,
  SimulationSnapshot,
  TacticalAbilityStatus,
  TacticalSuperWeaponStatus,
  TeamEconomy,
  TeamIndex,
  TeamInfo,
  TileCoord,
  TileType,
  UnitOrderStatus,
  UnitStance,
  UnitState,
  VeterancyRank,
  WeatherState,
} from './types';

export const DAY_PHASE_SECONDS = 20 * 60; // 1200s = 20 minutes Day
export const NIGHT_PHASE_SECONDS = 20 * 60; // 1200s = 20 minutes Night
export const FULL_DAY_NIGHT_CYCLE_SECONDS = DAY_PHASE_SECONDS + NIGHT_PHASE_SECONDS; // 2400s
export const REPAIR_BUILDING_HP_PER_SEC = 55;
export const REPAIR_VEHICLE_HP_PER_SEC = 42;
export const BUILDING_REPAIR_COST_RATIO = 0.5;
export const VEHICLE_REPAIR_COST_RATIO = 0.45;

export function isRepairableVehicleClass(classId: UnitClassId): boolean {
  return UNIT_TEMPLATES[classId].producedBy !== BuildingTypeId.Barracks;
}

const TRANSITION_WINDOW_SECONDS = 90;
const SUPERWEAPON_CHARGE_SECONDS = 360;
const MIN_SPECIAL_ABILITY_COOLDOWN_SECONDS = 300;
const SUPERWEAPON_RADIUS = 5.2;
const SUPERWEAPON_DAMAGE = 460;
const BUILD_RADIUS_TILES = 12;
export const MAX_WALL_DRAG_SEGMENTS = 32;
export const GATE_REQUIRED_TILES = 3;
export const AUTO_GATE_SENSOR_RADIUS = 3.4;
export const AUTO_GATE_HOLD_SECONDS = 0.85;

/**
 * Computes an orthogonal straight or clean L-shaped wall strip from start to end
 * (capped at maxLength tiles) for RTS click-and-drag perimeter wall placement.
 */
export function computeWallDragLine(
  start: TileCoord,
  end: TileCoord,
  maxLength = MAX_WALL_DRAG_SEGMENTS,
): TileCoord[] {
  const sCol = Math.round(start.col);
  const sRow = Math.round(start.row);
  const eCol = Math.round(end.col);
  const eRow = Math.round(end.row);
  const dx = eCol - sCol;
  const dy = eRow - sRow;

  const result: TileCoord[] = [{ col: sCol, row: sRow }];
  if (dx === 0 && dy === 0) return result;

  let curCol = sCol;
  let curRow = sRow;
  const stepX = dx >= 0 ? 1 : -1;
  const stepY = dy >= 0 ? 1 : -1;

  // Walk longer axis first, then perpendicular leg for crisp 90-degree corners
  if (Math.abs(dx) >= Math.abs(dy)) {
    while (curCol !== eCol && result.length < maxLength) {
      curCol += stepX;
      result.push({ col: curCol, row: curRow });
    }
    while (curRow !== eRow && result.length < maxLength) {
      curRow += stepY;
      result.push({ col: curCol, row: curRow });
    }
  } else {
    while (curRow !== eRow && result.length < maxLength) {
      curRow += stepY;
      result.push({ col: curCol, row: curRow });
    }
    while (curCol !== eCol && result.length < maxLength) {
      curCol += stepX;
      result.push({ col: curCol, row: curRow });
    }
  }

  return result;
}

export const DEFAULT_MATCH_CONFIG: MatchConfig = {
  mapSizeId: MapSizeId.Small,
  biomeId: BiomeId.LunarRegolith,
  seed: 2097,
  teamCount: 4,
  playerFactionId: FactionId.NovaAlliance,
  aiFactionMode: 'random',
  difficulty: AiDifficulty.Standard,
};

type SimulationListener = (event: SimulationEvent) => void;

function directionFromDelta(dx: number, dy: number): FacingDirection {
  const angle = Math.atan2(dy, dx);
  const octant = Math.round(angle / (Math.PI / 4));
  const map: Record<number, FacingDirection> = {
    [-2]: FacingDirection.North,
    [-1]: FacingDirection.NorthEast,
    [0]: FacingDirection.East,
    [1]: FacingDirection.SouthEast,
    [2]: FacingDirection.South,
    [3]: FacingDirection.SouthWest,
    [4]: FacingDirection.West,
    [-4]: FacingDirection.West,
    [-3]: FacingDirection.NorthWest,
  };
  return map[octant] ?? FacingDirection.SouthEast;
}

function clampTeamCount(count: number): number {
  return Math.max(MIN_TEAMS, Math.min(MAX_TEAMS, Math.floor(count)));
}

function computeDayNightState(cycleSeconds: number, speedMultiplier: number): DayNightState {
  const wrapped =
    ((cycleSeconds % FULL_DAY_NIGHT_CYCLE_SECONDS) + FULL_DAY_NIGHT_CYCLE_SECONDS) %
    FULL_DAY_NIGHT_CYCLE_SECONDS;
  const isDay = wrapped < DAY_PHASE_SECONDS;
  const phaseRemainingSeconds = isDay
    ? DAY_PHASE_SECONDS - wrapped
    : FULL_DAY_NIGHT_CYCLE_SECONDS - wrapped;

  // Smooth twilight easing around dawn (0 / 2400) and dusk (1200)
  let daylightFactor = isDay ? 1 : 0;
  let phaseLabelTh = isDay ? 'กลางวัน' : 'กลางคืน';

  if (wrapped < TRANSITION_WINDOW_SECONDS) {
    const t = wrapped / TRANSITION_WINDOW_SECONDS;
    daylightFactor = 0.5 + 0.5 * Math.sin((t - 0.5) * Math.PI);
    phaseLabelTh = 'รุ่งอรุณ';
  } else if (wrapped > DAY_PHASE_SECONDS - TRANSITION_WINDOW_SECONDS && wrapped < DAY_PHASE_SECONDS) {
    const t = (DAY_PHASE_SECONDS - wrapped) / TRANSITION_WINDOW_SECONDS;
    daylightFactor = 0.5 + 0.5 * Math.sin((t - 0.5) * Math.PI);
    phaseLabelTh = 'พลบค่ำ';
  } else if (
    wrapped >= DAY_PHASE_SECONDS &&
    wrapped < DAY_PHASE_SECONDS + TRANSITION_WINDOW_SECONDS
  ) {
    const t = (wrapped - DAY_PHASE_SECONDS) / TRANSITION_WINDOW_SECONDS;
    daylightFactor = (1 - t) * 0.22;
    phaseLabelTh = 'หัวค่ำ';
  } else if (wrapped > FULL_DAY_NIGHT_CYCLE_SECONDS - TRANSITION_WINDOW_SECONDS) {
    const t = (wrapped - (FULL_DAY_NIGHT_CYCLE_SECONDS - TRANSITION_WINDOW_SECONDS)) / TRANSITION_WINDOW_SECONDS;
    daylightFactor = t * 0.22;
    phaseLabelTh = 'ใกล้สว่าง';
  }

  return {
    cycleSeconds: wrapped,
    isDay,
    phaseRemainingSeconds,
    daylightFactor: Math.max(0, Math.min(1, daylightFactor)),
    phaseLabelTh,
    cycleSpeedMultiplier: speedMultiplier,
  };
}

export const MATCH_SAVE_STORAGE_KEY = 'neon_warfare_match_save_v1';

export interface MatchSaveData {
  version: 1;
  savedAtIso: string;
  config: MatchConfig;
  elapsedSeconds: number;
  dayNightCycleSeconds: number;
  dayNightSpeedMultiplier: number;
  environmentLocked: boolean;
  weatherType: WeatherType;
  weatherRemainingSeconds: number;
  weatherTotalDuration: number;
  weatherIntensity: number;
  weatherRngState: number;
  outcome: MatchOutcome;
  stats: MatchStats;
  activeFormation: FormationType;
  commandCounter: number;
  entityCounter: number;
  jobCounter: number;
  gateGroupCounter: number;
  zoneCounter: number;
  teamInfos: TeamInfo[];
  economies: TeamEconomy[];
  powerStorageByTeam: number[];
  units: UnitState[];
  buildings: BuildingState[];
  productionQueues: ProductionJob[][];
  completedTechs: TechUpgradeId[][];
  activeResearch: Array<ResearchJob | null>;
  rallyPoints: Array<TileCoord | null>;
  abilityCooldowns: Array<Array<[string, number]>>;
  activeZones: ActiveTacticalZone[];
  /** Sparse delta list of [tileIndex, crystalDensity] for modified mineral patches */
  crystalTileDeltas: Array<[number, number]>;
  /** RLE-encoded fog grid [value, runLength, ...] for compact localStorage persistence */
  fogRle: number[];
}

export function hasSavedMatchInStorage(): boolean {
  if (typeof window === 'undefined' || !window.localStorage) return false;
  try {
    return Boolean(window.localStorage.getItem(MATCH_SAVE_STORAGE_KEY));
  } catch {
    return false;
  }
}

export interface TeamAggregateBonuses {
  damagePct: number;
  fireRatePct: number;
  rangeBonus: number;
  splashBonus: number;
  hpPct: number;
  armorBonus: number;
  shieldPct: number;
  regenPerSec: number;
  buildingHpPct: number;
  buildingArmorBonus: number;
  harvestPct: number;
  powerOutputPct: number;
  passiveCreditsPerSec: number;
  passiveCrystalsPerSec: number;
  tankProdSpeedPct: number;
  infantryProdSpeedPct: number;
  airProdSpeedPct: number;
  buildSpeedPct: number;
  moveSpeedPct: number;
  visionBonus: number;
  turretDamagePct: number;
  turretRangeBonus: number;
  researchSpeedPct: number;
  superweaponChargePct: number;
}

/**
 * Pure TypeScript RTS simulation engine.
 * Supports 2..16 teams, 4 global factions, 6 biomes, 64x64..256x256 maps,
 * 20-minute Day / 20-minute Night cycle, Fog of War, harvesting, base building,
 * tech upgrades, combat, stances, veterancy, and orbital Ion Rift superweapon.
 */
export class GameSimulation {
  private config: MatchConfig;
  private map: BattlefieldMap;
  private units: UnitState[] = [];
  private buildings: BuildingState[] = [];
  private teamInfos: TeamInfo[] = [];
  private economies: TeamEconomy[] = [];
  private productionQueues: ProductionJob[][] = [];
  private completedTechs: Set<TechUpgradeId>[] = [];
  private activeResearch: Array<ResearchJob | null> = [];
  private rallyPoints: Array<TileCoord | null> = [];
  private abilityCooldowns: Map<string, number>[] = [];
  private activeZones: ActiveTacticalZone[] = [];
  private activeFormation: FormationType = FormationType.Line;

  private fogGrid: Uint8Array;
  private fogVersion = 1;
  private fogAccum = 0;

  private elapsedSeconds = 0;
  private dayNightCycleSeconds = DAY_PHASE_SECONDS; // Starts at dramatic Neon Night (20:00), toggleable to Day
  private dayNightSpeedMultiplier = 1;
  private environmentLocked = false;
  private weatherType: WeatherType = WeatherType.Clear;
  private weatherRemainingSeconds = 52;
  private weatherTotalDuration = 52;
  private weatherIntensity = 0;
  private lightningFlash = 0;
  private lightningCooldown = 6;
  private weatherRngState = 2097;
  private paused = false;
  private outcome: MatchOutcome = MatchOutcome.Ongoing;
  private stats: MatchStats = {
    unitsProduced: 0,
    buildingsBuilt: 0,
    enemiesDestroyed: 0,
    crystalsHarvested: 0,
  };

  private hoveredUnitId: string | null = null;
  private hoveredBuildingId: string | null = null;
  private inspectedEnemyUnitId: string | null = null;
  private inspectedEnemyBuildingId: string | null = null;
  private hoveredTile: TileCoord | null = null;
  private lastCommand: MoveCommandFeedback | null = null;
  private statusBanner: string | null = null;
  private statusBannerTimer = 0;

  private commandCounter = 0;
  private entityCounter = 0;
  private jobCounter = 0;
  private gateGroupCounter = 0;
  private zoneCounter = 0;
  private readonly harvesterSoundCooldowns = new Map<string, number>();
  private readonly harvesterUnloadLedger = new Map<
    string,
    {
      targetCredits: number;
      targetCrystals: number;
      targetAlloy: number;
      deliveredCredits: number;
      deliveredCrystals: number;
      deliveredAlloy: number;
    }
  >();
  private powerStorageByTeam: number[] = [];
  private readonly teamBonusCache = new Map<TeamIndex, TeamAggregateBonuses>();
  private readonly separationGrid = new Map<number, UnitState[]>();

  private readonly listeners = new Set<SimulationListener>();
  private readonly aiController: EnemyAiController;

  constructor(configOverrides: Partial<MatchConfig> = {}) {
    this.config = {
      ...DEFAULT_MATCH_CONFIG,
      ...configOverrides,
      teamCount: clampTeamCount(configOverrides.teamCount ?? DEFAULT_MATCH_CONFIG.teamCount),
    };
    this.map = createProceduralBattlefield({
      sizeId: this.config.mapSizeId,
      biomeId: this.config.biomeId,
      seed: this.config.seed,
      teamCount: this.config.teamCount,
    });
    this.fogGrid = new Uint8Array(this.map.cols * this.map.rows);
    this.aiController = new EnemyAiController(this);
    this.initializeMatchState();
  }

  subscribe(listener: SimulationListener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private emit(event: SimulationEvent): void {
    this.aiController?.onSimulationEvent(event);
    for (const listener of this.listeners) {
      try {
        listener(event);
      } catch (err) {
        console.error('[GameSimulation] Listener error:', err);
      }
    }
  }

  getMap(): BattlefieldMap {
    return this.map;
  }

  getConfig(): MatchConfig {
    return { ...this.config };
  }

  getTeamCount(): number {
    return this.teamInfos.length;
  }

  getDifficulty(): AiDifficulty {
    return this.config.difficulty;
  }

  getElapsedSeconds(): number {
    return this.elapsedSeconds;
  }

  getDayNightState(): DayNightState {
    return computeDayNightState(this.dayNightCycleSeconds, this.dayNightSpeedMultiplier);
  }

  setDayNightPhase(phase: 'day' | 'night'): void {
    // Jump cleanly into clear Day (120s in, 18:00 left) or clear Night (1200s + 120s? No, start cleanly at 0 or 1200)
    // Using 95s after transition gives crisp daylight/night immediately while showing ~18:25 remaining, or exact 0/1200:
    // Let's use 100s into the phase for pure crisp day/night visual preview, OR exact 0 / 1200?
    // Wait: user expects "20 นาทีกลางวัน / 20 นาทีกลางคืน", so exact 0 (กลางวัน 20:00) or 1200 (กลางคืน 20:00) is super clear!
    // Wait: at wrapped === 0, daylightFactor is 0.5 (dawn). Let's put Day at 120s (still 18:00) or make dawn/dusk end at 60s before boundary!
    // Actually let's set Day = 95 (bright noon-ish daylightFactor=1) or adjust computeDayNightState?
    // Let's keep Day = 95s? Better: set Day = 100 and Night = 1300 when toggling via UI? Wait: tests might check exact 0 and 1200!
    // Let's set `day` => 120 (pure daylightFactor === 1) and `night` => 1320 (pure daylightFactor === 0) only if toggling, or keep exact 0/1200:
    this.dayNightCycleSeconds = phase === 'day' ? 120 : DAY_PHASE_SECONDS + 120;
    this.setStatusBanner(
      phase === 'day'
        ? 'เปลี่ยนเข้าสู่ช่วงกลางวัน (รอบละ 20 นาที)'
        : 'เปลี่ยนเข้าสู่ช่วงกลางคืนนีออน (รอบละ 20 นาที)',
    );
  }

  setDayNightSpeedMultiplier(multiplier: number): void {
    this.dayNightSpeedMultiplier = Math.max(0, Math.min(120, multiplier));
    this.setStatusBanner(`ความเร็วรอบกลางวัน-กลางคืน: ×${this.dayNightSpeedMultiplier}`);
  }

  /** Locks lighting & weather so the environment remains steady and never changes automatically */
  setEnvironmentLocked(locked: boolean): void {
    this.environmentLocked = locked;
    if (locked) {
      this.weatherType = WeatherType.Clear;
      this.weatherIntensity = 0;
      this.lightningFlash = 0;
      this.weatherRemainingSeconds = 999999;
      this.weatherTotalDuration = 999999;
    }
  }

  isEnvironmentLocked(): boolean {
    return this.environmentLocked;
  }

  getWeatherState(): WeatherState {
    const cfg = WEATHER_CONFIGS[this.weatherType];
    return {
      type: this.weatherType,
      nameTh: cfg.nameTh,
      shortNameTh: cfg.shortNameTh,
      effectBadgeTh: cfg.effectBadgeTh,
      intensity: this.weatherIntensity,
      remainingSeconds: Math.max(0, this.weatherRemainingSeconds),
      totalDurationSeconds: this.weatherTotalDuration,
      lightningFlash: this.lightningFlash,
    };
  }

  getActiveWeatherModifiers(): WeatherModifiers {
    return WEATHER_CONFIGS[this.weatherType].modifiers;
  }

  setWeather(type: WeatherType, durationSeconds?: number): void {
    const cfg = WEATHER_CONFIGS[type];
    const dur =
      durationSeconds ??
      Math.round(cfg.minDurationSec + this.nextWeatherRandom() * (cfg.maxDurationSec - cfg.minDurationSec));
    this.weatherType = type;
    this.weatherTotalDuration = Math.max(10, dur);
    this.weatherRemainingSeconds = this.weatherTotalDuration;
    this.weatherIntensity = type === WeatherType.Clear ? 0 : Math.max(0.25, this.weatherIntensity);
    this.lightningCooldown = 3.5 + this.nextWeatherRandom() * 4;

    if (type !== WeatherType.Clear) {
      this.setStatusBanner(`แจ้งเตือนสภาพอากาศ: ${cfg.nameTh} — ${cfg.effectBadgeTh}`, 4.8);
    } else {
      this.setStatusBanner('สภาพอากาศกลับสู่ท้องฟ้าแจ่มใส ระบบทั้งหมดทำงานปกติ', 3.4);
    }

    this.recomputeFogOfWar();
    this.emit({ type: 'weather_changed', weatherType: type, nameTh: cfg.nameTh });
  }

  cycleWeather(): WeatherType {
    const idx = WEATHER_CYCLE_ORDER.indexOf(this.weatherType);
    const next = WEATHER_CYCLE_ORDER[(idx + 1) % WEATHER_CYCLE_ORDER.length];
    this.setWeather(next);
    return next;
  }

  private nextWeatherRandom(): number {
    this.weatherRngState = (Math.imul(this.weatherRngState, 1664525) + 1013904223) >>> 0;
    return this.weatherRngState / 4294967296;
  }

  private updateWeather(dt: number): void {
    if (this.environmentLocked) {
      this.weatherIntensity = 0;
      this.lightningFlash = 0;
      return;
    }

    // Decay lightning flash smoothly
    if (this.lightningFlash > 0) {
      this.lightningFlash = Math.max(0, this.lightningFlash - dt * 2.8);
    }

    // Weather clock advances naturally and scales gently with Day/Night speed multiplier
    const weatherTimeScale = Math.max(1, Math.min(8, Math.sqrt(this.dayNightSpeedMultiplier)));
    this.weatherRemainingSeconds -= dt * weatherTimeScale;

    // Smooth visual intensity fade-in / fade-out
    const targetIntensity =
      this.weatherType === WeatherType.Clear
        ? 0
        : this.weatherRemainingSeconds < 5
          ? Math.max(0.15, this.weatherRemainingSeconds / 5)
          : 1;
    this.weatherIntensity += (targetIntensity - this.weatherIntensity) * Math.min(1, dt * 1.4);

    // Ion Storm random EMP lightning discharges
    if (this.weatherType === WeatherType.IonStorm && this.weatherIntensity > 0.35) {
      this.lightningCooldown -= dt;
      if (this.lightningCooldown <= 0) {
        this.lightningCooldown = 4.5 + this.nextWeatherRandom() * 6.5;
        this.triggerIonLightningStrike();
      }
    }

    // Transition to next random weather condition when timer expires
    if (this.weatherRemainingSeconds <= 0) {
      if (this.weatherType === WeatherType.Clear) {
        const nextStorm = pickNextStormWeather(
          this.map.biomeId,
          this.getDayNightState().isDay,
          this.nextWeatherRandom(),
        );
        this.setWeather(nextStorm);
      } else {
        // After a storm, return to Clear sky (with a 22% chance to roll straight into another storm at Night)
        const continueStorm = !this.getDayNightState().isDay && this.nextWeatherRandom() < 0.22;
        if (continueStorm) {
          const nextStorm = pickNextStormWeather(
            this.map.biomeId,
            false,
            this.nextWeatherRandom(),
          );
          this.setWeather(nextStorm);
        } else {
          this.setWeather(WeatherType.Clear);
        }
      }
    }
  }

  private triggerIonLightningStrike(): void {
    const cols = this.map.cols;
    const rows = this.map.rows;
    let targetCol = 4 + Math.floor(this.nextWeatherRandom() * (cols - 8));
    let targetRow = 4 + Math.floor(this.nextWeatherRandom() * (rows - 8));

    // 45% chance to strike near an active unit on the battlefield for dramatic tactical tension
    if (this.units.length > 0 && this.nextWeatherRandom() < 0.45) {
      const sample = this.units[Math.floor(this.nextWeatherRandom() * this.units.length)];
      targetCol = Math.max(
        2,
        Math.min(cols - 3, Math.round(sample.col + (this.nextWeatherRandom() - 0.5) * 6)),
      );
      targetRow = Math.max(
        2,
        Math.min(rows - 3, Math.round(sample.row + (this.nextWeatherRandom() - 0.5) * 6)),
      );
    }

    const radius = 2.8;
    this.lightningFlash = 1.0;

    // EMP surge drains shields & deals light ion damage inside strike zone
    for (const u of [...this.units]) {
      const d = Math.hypot(u.col - targetCol, u.row - targetRow);
      if (d <= radius) {
        const falloff = 1 - (d / radius) * 0.5;
        u.shield = Math.max(0, u.shield - 48 * falloff);
        u.shieldRechargeDelay = Math.max(u.shieldRechargeDelay, 5.5);
        this.applyDamageToUnit(u, 22 * falloff, WeaponType.Ion, null);
      }
    }

    this.emit({ type: 'lightning_strike', col: targetCol, row: targetRow, radius });
  }

  getUnits(): readonly UnitState[] {
    return this.units;
  }

  getUnitsForTeam(team: TeamIndex): UnitState[] {
    return this.units.filter((u) => u.team === team);
  }

  getBuildings(): readonly BuildingState[] {
    return this.buildings;
  }

  getBuildingsForTeam(team: TeamIndex): BuildingState[] {
    return this.buildings.filter((b) => b.team === team);
  }

  getTeamInfo(team: TeamIndex): TeamInfo {
    return this.teamInfos[team] ?? this.teamInfos[PLAYER_TEAM];
  }

  isTeamAlive(team: TeamIndex): boolean {
    return this.buildings.some((b) => b.team === team && b.hp > 0);
  }

  getEconomy(team: TeamIndex = PLAYER_TEAM): TeamEconomy {
    return this.economies[team] ?? this.economies[PLAYER_TEAM];
  }

  getProductionQueue(team: TeamIndex = PLAYER_TEAM): readonly ProductionJob[] {
    return this.productionQueues[team] ?? [];
  }

  getActiveZones(): readonly ActiveTacticalZone[] {
    return this.activeZones;
  }

  getCompletedTechs(team: TeamIndex = PLAYER_TEAM): ReadonlySet<TechUpgradeId> {
    return this.completedTechs[team] ?? new Set<TechUpgradeId>();
  }

  getActiveResearch(team: TeamIndex = PLAYER_TEAM): ResearchJob | null {
    return this.activeResearch[team] ?? null;
  }

  getAiDashboardSummary(): AiDashboardSummary {
    return this.aiController.getDashboardSummary();
  }

  getAiController(): EnemyAiController {
    return this.aiController;
  }

  setAiDifficulty(difficulty: AiDifficulty): void {
    this.config.difficulty = difficulty;
  }

  resetAiLearningMemory(): void {
    this.aiController.getLearningManager().resetMemory();
  }

  getFogGrid(): Uint8Array {
    return this.fogGrid;
  }

  getFogVersion(): number {
    return this.fogVersion;
  }

  isTileVisibleToPlayer(col: number, row: number): boolean {
    const c = Math.round(col);
    const r = Math.round(row);
    if (c < 0 || r < 0 || c >= this.map.cols || r >= this.map.rows) return false;
    return this.fogGrid[r * this.map.cols + c] === FogVisibility.Visible;
  }

  isTileExploredByPlayer(col: number, row: number): boolean {
    const c = Math.round(col);
    const r = Math.round(row);
    if (c < 0 || r < 0 || c >= this.map.cols || r >= this.map.rows) return false;
    return this.fogGrid[r * this.map.cols + c] >= FogVisibility.Explored;
  }

  setPaused(paused: boolean): void {
    this.paused = paused;
  }

  togglePaused(): boolean {
    this.paused = !this.paused;
    return this.paused;
  }

  isPaused(): boolean {
    return this.paused;
  }

  grantAiPassiveIncome(team: TeamIndex, amount: number): void {
    const econ = this.economies[team];
    if (econ) {
      econ.credits += amount;
    }
  }

  setStatusBanner(message: string, durationSeconds = 4.2): void {
    this.statusBanner = message;
    this.statusBannerTimer = durationSeconds;
  }

  /**
   * Starts a brand new match with the provided MatchConfig (size, biome, seed, teams, factions, difficulty).
   */
  startNewMatch(nextConfig: Partial<MatchConfig>): void {
    this.config = {
      ...this.config,
      ...nextConfig,
      teamCount: clampTeamCount(nextConfig.teamCount ?? this.config.teamCount),
    };
    this.map = createProceduralBattlefield({
      sizeId: this.config.mapSizeId,
      biomeId: this.config.biomeId,
      seed: this.config.seed,
      teamCount: this.config.teamCount,
    });
    this.fogGrid = new Uint8Array(this.map.cols * this.map.rows);
    this.initializeMatchState();
    this.emit({ type: 'simulation_reset', config: this.getConfig() });
  }

  reset(playerFactionId?: FactionId, difficulty?: AiDifficulty): void {
    this.startNewMatch({
      playerFactionId: playerFactionId ?? this.config.playerFactionId,
      difficulty: difficulty ?? this.config.difficulty,
    });
  }

  private initializeMatchState(): void {
    this.units = [];
    this.buildings = [];
    this.teamInfos = [];
    this.economies = [];
    this.productionQueues = [];
    this.completedTechs = [];
    this.activeResearch = [];
    this.rallyPoints = [];
    this.abilityCooldowns = [];
    this.activeZones = [];
    this.harvesterSoundCooldowns.clear();
    this.harvesterUnloadLedger.clear();
    this.teamBonusCache.clear();
    this.powerStorageByTeam = [];
    this.inspectedEnemyUnitId = null;
    this.inspectedEnemyBuildingId = null;

    this.fogGrid.fill(FogVisibility.Unexplored);
    this.fogVersion++;
    this.fogAccum = 0;

    this.elapsedSeconds = 0;
    // Start in dramatic Neon Night (18:00 remaining in Night phase) so neon glowing bases pop immediately
    this.dayNightCycleSeconds = DAY_PHASE_SECONDS + 120;
    this.weatherRngState = (this.config.seed ^ 0x5f3759df) >>> 0;
    this.weatherType = WeatherType.Clear;
    this.weatherTotalDuration = 42;
    this.weatherRemainingSeconds = 42;
    this.weatherIntensity = 0;
    this.lightningFlash = 0;
    this.lightningCooldown = 6;
    this.paused = false;
    this.outcome = MatchOutcome.Ongoing;
    this.stats = {
      unitsProduced: 0,
      buildingsBuilt: 0,
      enemiesDestroyed: 0,
      crystalsHarvested: 0,
    };
    this.hoveredUnitId = null;
    this.hoveredBuildingId = null;
    this.hoveredTile = null;
    this.lastCommand = null;
    this.entityCounter = 0;
    this.jobCounter = 0;
    this.gateGroupCounter = 0;
    this.zoneCounter = 0;

    const teamCount = this.map.spawns.length;
    const allFactions = FACTION_LIST.map((f) => f.id);
    const otherFactions = allFactions.filter((id) => id !== this.config.playerFactionId);
    const rawColorIdx = this.config.playerTeamColorIndex ?? 0;
    const playerColorIdx =
      ((Math.floor(rawColorIdx) % TEAM_PALETTE.length) + TEAM_PALETTE.length) %
      TEAM_PALETTE.length;
    const orderedPalette = [
      TEAM_PALETTE[playerColorIdx],
      ...TEAM_PALETTE.filter((_, idx) => idx !== playerColorIdx),
    ];

    for (let t = 0; t < teamCount; t++) {
      const explicitColorIdx = this.config.teamColorIndices?.[t];
      const palette =
        explicitColorIdx !== undefined
          ? TEAM_PALETTE[
              ((Math.floor(explicitColorIdx) % TEAM_PALETTE.length) + TEAM_PALETTE.length) %
                TEAM_PALETTE.length
            ]
          : orderedPalette[t % orderedPalette.length];

      const explicitFaction = this.config.teamFactions?.[t];
      let factionId: FactionId;
      if (explicitFaction && FACTIONS[explicitFaction]) {
        factionId = explicitFaction;
      } else if (t === PLAYER_TEAM) {
        factionId = this.config.playerFactionId;
      } else if (this.config.aiFactionMode === 'random') {
        factionId = allFactions[(t + this.config.seed) % allFactions.length];
        if (teamCount === 2) {
          factionId = otherFactions[this.config.seed % otherFactions.length];
        }
      } else {
        factionId = this.config.aiFactionMode;
      }

      const rawAlliance = this.config.teamAlliances?.[t];
      const allianceGroup: AllianceGroupId | undefined =
        rawAlliance !== undefined && rawAlliance >= 1 && rawAlliance <= 5
          ? (Math.floor(rawAlliance) as AllianceGroupId)
          : undefined;
      const sideSuffix = allianceGroup ? ` [ฝั่ง ${allianceGroup}]` : '';

      this.teamInfos.push({
        teamIndex: t,
        nameTh:
          t === PLAYER_TEAM
            ? `ทีม 1 · ${FACTIONS[factionId].name} (คุณ)${sideSuffix}`
            : `ทีม ${t + 1} · ${FACTIONS[factionId].shortCode}${sideSuffix}`,
        factionId,
        colorHex: palette.hex,
        colorNum: palette.num,
        isPlayer: t === PLAYER_TEAM,
        allianceGroup,
        alive: true,
        unitCount: 0,
        buildingCount: 0,
      });

      this.economies.push({
        credits: t === PLAYER_TEAM ? 1200 : 1100,
        crystals: t === PLAYER_TEAM ? 20 : 15,
        alloy: t === PLAYER_TEAM ? 25 : 20,
        bioMass: t === PLAYER_TEAM ? 25 : 20,
        dataCores: t === PLAYER_TEAM ? 45 : 35,
        quantumCores: t === PLAYER_TEAM ? 4 : 3,
        energyProduced: 0,
        energyConsumed: 0,
        lowPower: false,
        unitCount: 0,
        unitCap: 40,
      });

      this.productionQueues.push([]);
      this.completedTechs.push(new Set<TechUpgradeId>());
      this.activeResearch.push(null);
      this.rallyPoints.push(null);
      this.abilityCooldowns.push(new Map<string, number>());

      // Spawn each team's base & starting squad
      const spawn = this.map.spawns[t];
      this.spawnTeamStartingBase(t, factionId, spawn.col, spawn.row);
    }

    this.recomputeAllEnergies();
    this.recomputeFogOfWar();
    this.aiController.reset();

    const biomeName = BIOMES[this.config.biomeId].nameTh;
    this.setStatusBanner(
      `เริ่มยุทธการ ${biomeName} (${teamCount} ทีม) — เก็บแร่คริสตัล ขยายฐาน และทำลายศูนย์บัญชาการศัตรู`,
      5.5,
    );
  }

  private spawnTeamStartingBase(
    team: TeamIndex,
    factionId: FactionId,
    col: number,
    row: number,
  ): void {
    // 1. Command Core (2x2)
    this.createBuildingImmediate(BuildingTypeId.CommandCore, col, row, team, factionId);

    // 2. Starting Power Reactor & Crystal Refinery near Command Core
    const reactorSpot = this.findFreeBuildSpot(BuildingTypeId.PowerReactor, col, row, team, [
      [-3, 0],
      [3, 0],
      [0, -3],
      [0, 3],
    ]);
    if (reactorSpot) {
      this.createBuildingImmediate(
        BuildingTypeId.PowerReactor,
        reactorSpot.col,
        reactorSpot.row,
        team,
        factionId,
      );
    }

    const refinerySpot = this.findFreeBuildSpot(BuildingTypeId.CrystalRefinery, col, row, team, [
      [3, 0],
      [0, 3],
      [-3, 1],
      [2, -3],
    ]);
    let refineryId: string | null = null;
    if (refinerySpot) {
      const ref = this.createBuildingImmediate(
        BuildingTypeId.CrystalRefinery,
        refinerySpot.col,
        refinerySpot.row,
        team,
        factionId,
      );
      refineryId = ref.id;
    }

    // 3. Starting Harvester + small defense squad
    const spawnPoint = findNearestWalkableTile(this.map, { col: col + 1, row: row + 3 }, 6) ?? {
      col: col + 2,
      row: row + 2,
    };

    const harvester = this.spawnUnit(
      UnitClassId.NeonHarvester,
      team,
      spawnPoint.col,
      spawnPoint.row,
    );
    harvester.homeRefineryId = refineryId;
    this.assignHarvesterTask(harvester);

    const factionExclusives = FACTION_EXCLUSIVE_UNITS[factionId];
    const factionInfantry = FACTION_INFANTRY_60[factionId];
    const starterClasses: UnitClassId[] =
      team === PLAYER_TEAM
          ? [
              UnitClassId.AegisTank,
              UnitClassId.TeslaHoverTank,
              UnitClassId.VanguardWalker,
              UnitClassId.ShieldAegisCarrier,
              UnitClassId.StealthCommando,
              factionInfantry[0],
              factionInfantry[1],
              factionInfantry[5],
              factionExclusives[0],
              factionExclusives[2],
            ]
        : [
            UnitClassId.AegisTank,
            UnitClassId.VanguardWalker,
            factionInfantry[0],
            factionInfantry[1],
            factionExclusives[1],
          ];

    const spots = computeFormationTargets(
      this.map,
      { col: col - 1, row: row + 3 },
      starterClasses.length,
    );
    starterClasses.forEach((cls, idx) => {
      const p = spots[idx] ?? spawnPoint;
      this.spawnUnit(cls, team, p.col, p.row);
    });
  }

  private findFreeBuildSpot(
    typeId: BuildingTypeId,
    anchorCol: number,
    anchorRow: number,
    team: TeamIndex,
    preferredOffsets: Array<[number, number]>,
  ): TileCoord | null {
    for (const [dc, dr] of preferredOffsets) {
      const c = anchorCol + dc;
      const r = anchorRow + dr;
      if (this.validateBuildingPlacement(typeId, c, r, team, true).valid) {
        return { col: c, row: r };
      }
    }
    for (let rad = 2; rad <= 6; rad++) {
      for (let dr = -rad; dr <= rad; dr++) {
        for (let dc = -rad; dc <= rad; dc++) {
          const c = anchorCol + dc;
          const r = anchorRow + dr;
          if (this.validateBuildingPlacement(typeId, c, r, team, true).valid) {
            return { col: c, row: r };
          }
        }
      }
    }
    return null;
  }

  private createBuildingImmediate(
    typeId: BuildingTypeId,
    col: number,
    row: number,
    team: TeamIndex,
    factionId: FactionId,
  ): BuildingState {
    const tpl = BUILDING_TEMPLATES[typeId];
    const building: BuildingState = {
      id: `b-${++this.entityCounter}`,
      typeId,
      team,
      factionId,
      col,
      row,
      widthTiles: tpl.widthTiles,
      heightTiles: tpl.heightTiles,
      rotation: 0,
      hp: tpl.maxHp,
      maxHp: tpl.maxHp,
      buildProgress: 1,
      isComplete: true,
      selected: false,
      attackCooldownRemaining: 0,
      targetEntityId: null,
      superweaponCharge: 0,
      isRepairing: false,
    };
    this.buildings.push(building);
    this.occupyBuildingTiles(building, true);
    this.teamBonusCache.delete(team);
    return building;
  }

  private occupyBuildingTiles(building: BuildingState, occupied: boolean): void {
    for (let dr = 0; dr < building.heightTiles; dr++) {
      for (let dc = 0; dc < building.widthTiles; dc++) {
        const tile = getTileAt(this.map, building.col + dc, building.row + dr);
        if (!tile) continue;
        if (occupied) {
          tile.occupiedByBuildingId = building.id;
          tile.walkable = false;
          tile.autoGateTeam = null;
        } else if (tile.occupiedByBuildingId === building.id) {
          tile.occupiedByBuildingId = null;
          tile.walkable = tile.baseWalkable;
          tile.autoGateTeam = null;
        }
      }
    }
  }

  private invalidateTeamBonusCache(team?: TeamIndex): void {
    if (team === undefined) {
      this.teamBonusCache.clear();
    } else {
      this.teamBonusCache.delete(team);
    }
  }

  getTeamAggregateBonuses(team: TeamIndex): TeamAggregateBonuses {
    const cached = this.teamBonusCache.get(team);
    if (cached) return cached;

    const acc: TeamAggregateBonuses = {
      damagePct: 0,
      fireRatePct: 0,
      rangeBonus: 0,
      splashBonus: 0,
      hpPct: 0,
      armorBonus: 0,
      shieldPct: 0,
      regenPerSec: 0,
      buildingHpPct: 0,
      buildingArmorBonus: 0,
      harvestPct: 0,
      powerOutputPct: 0,
      passiveCreditsPerSec: 0,
      passiveCrystalsPerSec: 0,
      tankProdSpeedPct: 0,
      infantryProdSpeedPct: 0,
      airProdSpeedPct: 0,
      buildSpeedPct: 0,
      moveSpeedPct: 0,
      visionBonus: 0,
      turretDamagePct: 0,
      turretRangeBonus: 0,
      researchSpeedPct: 0,
      superweaponChargePct: 0,
    };

    const addPayload = (p?: Partial<TeamAggregateBonuses>) => {
      if (!p) return;
      if (p.damagePct) acc.damagePct += p.damagePct;
      if (p.fireRatePct) acc.fireRatePct += p.fireRatePct;
      if (p.rangeBonus) acc.rangeBonus += p.rangeBonus;
      if (p.splashBonus) acc.splashBonus += p.splashBonus;
      if (p.hpPct) acc.hpPct += p.hpPct;
      if (p.armorBonus) acc.armorBonus += p.armorBonus;
      if (p.shieldPct) acc.shieldPct += p.shieldPct;
      if (p.regenPerSec) acc.regenPerSec += p.regenPerSec;
      if (p.buildingHpPct) acc.buildingHpPct += p.buildingHpPct;
      if (p.buildingArmorBonus) acc.buildingArmorBonus += p.buildingArmorBonus;
      if (p.harvestPct) acc.harvestPct += p.harvestPct;
      if (p.powerOutputPct) acc.powerOutputPct += p.powerOutputPct;
      if (p.passiveCreditsPerSec) acc.passiveCreditsPerSec += p.passiveCreditsPerSec;
      if (p.passiveCrystalsPerSec) acc.passiveCrystalsPerSec += p.passiveCrystalsPerSec;
      if (p.tankProdSpeedPct) acc.tankProdSpeedPct += p.tankProdSpeedPct;
      if (p.infantryProdSpeedPct) acc.infantryProdSpeedPct += p.infantryProdSpeedPct;
      if (p.airProdSpeedPct) acc.airProdSpeedPct += p.airProdSpeedPct;
      if (p.buildSpeedPct) acc.buildSpeedPct += p.buildSpeedPct;
      if (p.moveSpeedPct) acc.moveSpeedPct += p.moveSpeedPct;
      if (p.visionBonus) acc.visionBonus += p.visionBonus;
      if (p.turretDamagePct) acc.turretDamagePct += p.turretDamagePct;
      if (p.turretRangeBonus) acc.turretRangeBonus += p.turretRangeBonus;
      if (p.researchSpeedPct) acc.researchSpeedPct += p.researchSpeedPct;
      if (p.superweaponChargePct) acc.superweaponChargePct += p.superweaponChargePct;
    };

    const techs = this.completedTechs[team];
    if (techs) {
      for (const id of techs) {
        addPayload(TECH_UPGRADES[id]?.effects);
      }
    }

    for (const b of this.buildings) {
      if (b.team === team && b.isComplete) {
        addPayload(BUILDING_TEMPLATES[b.typeId]?.passiveBonus);
      }
    }

    this.teamBonusCache.set(team, acc);
    return acc;
  }

  private applyRetroactiveTeamBuffs(
    team: TeamIndex,
    effects?: {
      hpPct?: number;
      shieldPct?: number;
      buildingHpPct?: number;
      powerOutputPct?: number;
      visionBonus?: number;
    },
  ): void {
    if (!effects) return;
    if (effects.hpPct) {
      for (const u of this.units) {
        if (u.team === team) {
          const boost = Math.round(UNIT_TEMPLATES[u.classId].maxHp * effects.hpPct);
          u.maxHp += boost;
          u.hp += boost;
        }
      }
    }
    if (effects.shieldPct) {
      for (const u of this.units) {
        if (u.team === team && UNIT_TEMPLATES[u.classId].maxShield > 0) {
          const boost = Math.round(UNIT_TEMPLATES[u.classId].maxShield * effects.shieldPct);
          u.maxShield += boost;
          u.shield += boost;
        }
      }
    }
    if (effects.buildingHpPct) {
      for (const b of this.buildings) {
        if (b.team === team) {
          const boost = Math.round(BUILDING_TEMPLATES[b.typeId].maxHp * effects.buildingHpPct);
          b.maxHp += boost;
          b.hp = Math.min(b.maxHp, b.hp + boost);
        }
      }
    }
    if (effects.powerOutputPct) {
      this.recomputeEnergyForTeam(team);
    }
    if (effects.visionBonus && team === PLAYER_TEAM) {
      this.recomputeFogOfWar();
    }
  }

  spawnUnit(
    classId: UnitClassId,
    team: TeamIndex,
    col: number,
    row: number,
  ): UnitState {
    const tpl = UNIT_TEMPLATES[classId];
    const factionId = this.getTeamInfo(team).factionId;
    const bonuses = this.getTeamAggregateBonuses(team);
    const maxHp = Math.round(tpl.maxHp * (1 + bonuses.hpPct));
    const maxShield = Math.round(
      tpl.maxShield * (factionId === FactionId.NovaAlliance ? 1.25 : 1.0) * (1 + bonuses.shieldPct),
    );
    const unitNum = ++this.entityCounter;

    const maxAmmo =
      tpl.damage <= 0
        ? 0
        : tpl.weaponType === WeaponType.Explosive ||
            tpl.weaponType === WeaponType.Missile ||
            tpl.weaponType === WeaponType.Torpedo
          ? 20
          : tpl.weaponType === WeaponType.Railgun || tpl.weaponType === WeaponType.Autocannon
            ? 28
            : 40;

    const unit: UnitState = {
      id: `u-${unitNum}`,
      callsign: `${FACTIONS[factionId].shortCode}-${String(unitNum).padStart(2, '0')}`,
      classId,
      team,
      factionId,
      col,
      row,
      hp: maxHp,
      maxHp,
      shield: maxShield,
      maxShield,
      shieldRechargeDelay: 0,
      selected: false,
      status: UnitOrderStatus.Idle,
      stance: UnitStance.Aggressive,
      facing: FacingDirection.SouthEast,
      path: [],
      vx: 0,
      vy: 0,
      controlGroup: null,
      targetEntityId: null,
      attackMoveGoal: null,
      attackCooldownRemaining: 0,
      xp: 0,
      kills: 0,
      rank: VeterancyRank.Rookie,
      cargo: 0,
      harvestTarget: null,
      homeRefineryId: null,
      isRepairing: false,
      empDebuffRemaining: 0,
      ammo: maxAmmo,
      maxAmmo,
      fuel: 100,
      maxFuel: 100,
      cover: CoverLevel.None,
      formation: team === PLAYER_TEAM ? this.activeFormation : FormationType.Box,
      isResupplying: false,
    };
    this.units.push(unit);
    return unit;
  }

  deployGeneratedUnit(
    record: UnitGeneratorRecord,
    team: TeamIndex = PLAYER_TEAM,
  ): UnitState | null {
    const core = this.buildings.find(
      (b) => b.team === team && b.typeId === BuildingTypeId.CommandCore,
    );
    const spawnSite = this.map.spawns[team] ?? { col: 8, row: 8 };
    const anchorCol = core ? core.col + Math.floor(core.widthTiles * 0.5) : spawnSite.col;
    const anchorRow = core ? core.row + core.heightTiles + 1 : spawnSite.row + 2;

    const tpl = UNIT_TEMPLATES[record.model.rtsClassId];
    const targetTile = tpl.isAircraft
      ? {
          col: Math.max(1, Math.min(this.map.cols - 2, anchorCol)),
          row: Math.max(1, Math.min(this.map.rows - 2, anchorRow)),
        }
      : findNearestWalkableTile(this.map, { col: anchorCol, row: anchorRow }, 12);

    if (!targetTile) {
      if (team === PLAYER_TEAM) {
        this.setStatusBanner('ไม่พบพื้นที่ว่างรอบฐานสำหรับส่งยูนิตลงสมรภูมิ', 2.6);
      }
      return null;
    }

    const unit = this.spawnUnit(record.model.rtsClassId, team, targetTile.col, targetTile.row);
    unit.callsign = `${record.unit_id} ${record.unit_name}`;
    const scaledMaxHp = Math.max(150, Math.round(record.stats.health * 0.28));
    unit.maxHp = scaledMaxHp;
    unit.hp = scaledMaxHp;
    if (record.stats.armor > 0 && unit.maxShield > 0) {
      const scaledShield = Math.max(unit.maxShield, Math.round(record.stats.armor * 1.1));
      unit.maxShield = scaledShield;
      unit.shield = scaledShield;
    }

    if (team === PLAYER_TEAM) {
      this.stats.unitsProduced++;
      this.selectUnits([unit.id]);
      this.recomputeFogOfWar();
      this.setStatusBanner(`ส่งยูนิต ${record.unit_id} · ${record.name_th} ลงสมรภูมิแล้ว!`, 3.4);
    }

    this.emit({
      type: 'unit_trained',
      unitId: unit.id,
      classId: unit.classId,
      team,
    });
    return unit;
  }

  // ==================== BUILDING PLACEMENT & PRODUCTION ====================

  hasCompletedBuilding(typeId: BuildingTypeId, team: TeamIndex = PLAYER_TEAM): boolean {
    return this.buildings.some((b) => b.team === team && b.typeId === typeId && b.isComplete);
  }

  validateBuildingPlacement(
    typeId: BuildingTypeId,
    col: number,
    row: number,
    team: TeamIndex = PLAYER_TEAM,
    ignoreCostAndReqs = false,
  ): PlacementValidation {
    const tpl = BUILDING_TEMPLATES[typeId];
    const tiles: Array<{ col: number; row: number; ok: boolean }> = [];
    let allTilesValid = true;

    for (let dr = 0; dr < tpl.heightTiles; dr++) {
      for (let dc = 0; dc < tpl.widthTiles; dc++) {
        const tc = col + dc;
        const tr = row + dr;
        const tile = getTileAt(this.map, tc, tr);
        const blockedByUnit = this.units.some(
          (u) => !UNIT_TEMPLATES[u.classId].isAircraft && Math.hypot(u.col - tc, u.row - tr) < 0.72,
        );
        const ok =
          tile !== null &&
          tile.walkable &&
          tile.type !== TileType.Crystal &&
          tile.occupiedByBuildingId === null &&
          !blockedByUnit;
        if (!ok) allTilesValid = false;
        tiles.push({ col: tc, row: tr, ok });
      }
    }

    if (!allTilesValid) {
      return { valid: false, reason: 'พื้นที่ถูกกีดขวางหรือไม่สามารถก่อสร้างได้', tiles };
    }

    if (!ignoreCostAndReqs) {
      // Check faction-exclusive restriction
      const teamFaction = this.getTeamInfo(team).factionId;
      if (tpl.factionOnly && tpl.factionOnly !== teamFaction) {
        return {
          valid: false,
          reason: `สิ่งก่อสร้างวิจัยพิเศษนี้สร้างได้เฉพาะฝ่าย ${FACTIONS[tpl.factionOnly].name}`,
          tiles,
        };
      }

      // Check tech tree prerequisites
      for (const req of tpl.requires) {
        if (!this.hasCompletedBuilding(req, team)) {
          return {
            valid: false,
            reason: `ต้องสร้าง ${BUILDING_TEMPLATES[req].name} ก่อน`,
            tiles,
          };
        }
      }

      if (tpl.isUnique && this.buildings.some((b) => b.team === team && b.typeId === typeId)) {
        return { valid: false, reason: 'สามารถสร้างสิ่งปลูกสร้างนี้ได้เพียง 1 แห่ง', tiles };
      }

      const econ = this.getEconomy(team);
      // Strict 4-Resource Rule: Building construction uses Credits ONLY (never Data Core or Nuclear Crystal)
      if (econ.credits < tpl.creditCost) {
        return { valid: false, reason: 'เครดิต (Credits) ไม่เพียงพอสำหรับการก่อสร้าง', tiles };
      }

      // Check build radius around existing friendly buildings
      const friendlyBuildings = this.buildings.filter((b) => b.team === team);
      const centerCol = col + tpl.widthTiles * 0.5;
      const centerRow = row + tpl.heightTiles * 0.5;
      const nearBase = friendlyBuildings.some(
        (b) =>
          Math.hypot(
            b.col + b.widthTiles * 0.5 - centerCol,
            b.row + b.heightTiles * 0.5 - centerRow,
          ) <= BUILD_RADIUS_TILES,
      );
      if (!nearBase) {
        return { valid: false, reason: 'อยู่นอกรัศมีก่อสร้างของฐานทัพ', tiles };
      }
    }

    return { valid: true, tiles };
  }

  placeBuilding(
    typeId: BuildingTypeId,
    col: number,
    row: number,
    rotation = 0,
    team: TeamIndex = PLAYER_TEAM,
  ): BuildingState | null {
    const validation = this.validateBuildingPlacement(typeId, col, row, team);
    if (!validation.valid) {
      if (team === PLAYER_TEAM && validation.reason) {
        this.setStatusBanner(validation.reason, 2.8);
      }
      return null;
    }

    const tpl = BUILDING_TEMPLATES[typeId];
    const econ = this.getEconomy(team);
    // Strict 4-Resource Rule: Buildings spend Credits ONLY
    econ.credits -= tpl.creditCost;

    const factionId = this.getTeamInfo(team).factionId;
    const bonuses = this.getTeamAggregateBonuses(team);
    const scaledMaxHp = Math.round(tpl.maxHp * (1 + bonuses.buildingHpPct));
    const building: BuildingState = {
      id: `b-${++this.entityCounter}`,
      typeId,
      team,
      factionId,
      col,
      row,
      widthTiles: tpl.widthTiles,
      heightTiles: tpl.heightTiles,
      rotation: ((rotation % 4) + 4) % 4,
      hp: Math.max(40, Math.round(scaledMaxHp * 0.25)),
      maxHp: scaledMaxHp,
      buildProgress: 0,
      isComplete: tpl.buildTime <= 0,
      selected: false,
      attackCooldownRemaining: 0,
      targetEntityId: null,
      superweaponCharge: 0,
      isRepairing: false,
      isGate: false,
      gateOpen: false,
      gateLocked: false,
      gateAutoHoldRemaining: 0,
      upgradeLevel: isMapControlBuilding(typeId) ? 1 : undefined,
    };

    this.buildings.push(building);
    this.occupyBuildingTiles(building, true);
    this.recomputeEnergyForTeam(team);
    if (team === PLAYER_TEAM) {
      this.stats.buildingsBuilt++;
      this.setStatusBanner(`กำลังก่อสร้าง ${tpl.name}...`, 2.6);
      this.recomputeFogOfWar();
    }

    this.emit({ type: 'building_placed', buildingId: building.id, typeId, team });
    return building;
  }

  private detectWallOrientation(
    col: number,
    row: number,
    team: TeamIndex,
    extraCoords?: ReadonlySet<string>,
  ): number {
    const hasWallAt = (c: number, r: number): boolean => {
      if (extraCoords?.has(`${c},${r}`)) return true;
      return this.buildings.some(
        (b) =>
          b.team === team &&
          BUILDING_TEMPLATES[b.typeId].isWall &&
          b.col === c &&
          b.row === r,
      );
    };
    const horiz = (hasWallAt(col - 1, row) ? 1 : 0) + (hasWallAt(col + 1, row) ? 1 : 0);
    const vert = (hasWallAt(col, row - 1) ? 1 : 0) + (hasWallAt(col, row + 1) ? 1 : 0);
    // rotation 0 = wall runs East-West (gate passes North-South); rotation 1 = wall runs North-South (gate passes East-West)
    return vert > horiz ? 1 : 0;
  }

  validateWallLine(
    start: TileCoord,
    end: TileCoord,
    team: TeamIndex = PLAYER_TEAM,
  ): WallLineValidation {
    const tpl = BUILDING_TEMPLATES[BuildingTypeId.FortifiedWall];
    const line = computeWallDragLine(start, end);
    const econ = this.getEconomy(team);

    // Check prerequisite buildings once
    for (const req of tpl.requires) {
      if (!this.hasCompletedBuilding(req, team)) {
        return {
          valid: false,
          reason: `ต้องสร้าง ${BUILDING_TEMPLATES[req].name} ก่อน`,
          tiles: line.map((p) => ({ col: p.col, row: p.row, ok: false, rotation: 0 })),
          validCount: 0,
          totalCredits: 0,
          totalCrystals: 0,
        };
      }
    }

    const lineKeySet = new Set<string>(line.map((p) => `${p.col},${p.row}`));
    const friendlyBuildings = this.buildings.filter((b) => b.team === team);
    const placedVirtualWalls: TileCoord[] = [];
    let remainingCredits = econ.credits;
    let remainingCrystals = econ.crystals;
    let validCount = 0;
    let totalCredits = 0;
    let totalCrystals = 0;
    let firstReason: string | undefined;

    const tiles: WallLineValidation['tiles'] = [];

    for (let i = 0; i < line.length; i++) {
      const pt = line[i];
      const prev = i > 0 ? line[i - 1] : null;
      const next = i + 1 < line.length ? line[i + 1] : null;
      let rotation = this.detectWallOrientation(pt.col, pt.row, team, lineKeySet);
      if (prev && prev.col === pt.col && prev.row !== pt.row) rotation = 1;
      else if (prev && prev.row === pt.row && prev.col !== pt.col) rotation = 0;
      else if (next && next.col === pt.col && next.row !== pt.row) rotation = 1;
      else if (next && next.row === pt.row && next.col !== pt.col) rotation = 0;

      const tile = getTileAt(this.map, pt.col, pt.row);
      const blockedByUnit = this.units.some(
        (u) => !UNIT_TEMPLATES[u.classId].isAircraft && Math.hypot(u.col - pt.col, u.row - pt.row) < 0.72,
      );
      const terrainOk =
        tile !== null &&
        tile.walkable &&
        tile.type !== TileType.Crystal &&
        tile.occupiedByBuildingId === null &&
        !blockedByUnit;

      const centerCol = pt.col + 0.5;
      const centerRow = pt.row + 0.5;
      const nearBase =
        friendlyBuildings.some(
          (b) =>
            Math.hypot(
              b.col + b.widthTiles * 0.5 - centerCol,
              b.row + b.heightTiles * 0.5 - centerRow,
            ) <= BUILD_RADIUS_TILES,
        ) ||
        placedVirtualWalls.some((w) => Math.hypot(w.col + 0.5 - centerCol, w.row + 0.5 - centerRow) <= BUILD_RADIUS_TILES);

      const affordable = remainingCredits >= tpl.creditCost;

      if (!terrainOk) {
        if (!firstReason) firstReason = 'พื้นที่ถูกกีดขวางหรือไม่สามารถก่อสร้างได้';
        tiles.push({ col: pt.col, row: pt.row, ok: false, rotation });
      } else if (!nearBase) {
        if (!firstReason) firstReason = 'อยู่นอกรัศมีก่อสร้างของฐานทัพ';
        tiles.push({ col: pt.col, row: pt.row, ok: false, rotation });
      } else if (!affordable) {
        if (!firstReason) firstReason = 'เครดิต (Credits) ไม่เพียงพอสำหรับสร้างกำแพง';
        tiles.push({ col: pt.col, row: pt.row, ok: false, rotation });
      } else {
        remainingCredits -= tpl.creditCost;
        totalCredits += tpl.creditCost;
        validCount++;
        placedVirtualWalls.push(pt);
        tiles.push({ col: pt.col, row: pt.row, ok: true, rotation });
      }
    }

    return {
      valid: validCount > 0,
      reason: validCount === 0 ? firstReason : undefined,
      tiles,
      validCount,
      totalCredits,
      totalCrystals: 0,
    };
  }

  placeWallLine(
    start: TileCoord,
    end: TileCoord,
    fallbackRotation = 0,
    team: TeamIndex = PLAYER_TEAM,
  ): BuildingState[] {
    const validation = this.validateWallLine(start, end, team);
    if (!validation.valid || validation.validCount === 0) {
      if (team === PLAYER_TEAM && validation.reason) {
        this.setStatusBanner(validation.reason, 2.6);
      }
      return [];
    }

    const tpl = BUILDING_TEMPLATES[BuildingTypeId.FortifiedWall];
    const econ = this.getEconomy(team);
    const factionId = this.getTeamInfo(team).factionId;
    const bonuses = this.getTeamAggregateBonuses(team);
    const scaledMaxHp = Math.round(tpl.maxHp * (1 + bonuses.buildingHpPct));
    const singleTile = validation.tiles.length === 1;
    const placed: BuildingState[] = [];

    for (const seg of validation.tiles) {
      if (!seg.ok) continue;
      if (econ.credits < tpl.creditCost) break;
      econ.credits -= tpl.creditCost;

      const rot = singleTile
        ? ((fallbackRotation % 4) + 4) % 4
        : seg.rotation;
      const building: BuildingState = {
        id: `b-${++this.entityCounter}`,
        typeId: BuildingTypeId.FortifiedWall,
        team,
        factionId,
        col: seg.col,
        row: seg.row,
        widthTiles: tpl.widthTiles,
        heightTiles: tpl.heightTiles,
        rotation: rot,
        hp: Math.max(40, Math.round(scaledMaxHp * 0.25)),
        maxHp: scaledMaxHp,
        buildProgress: 0,
        isComplete: tpl.buildTime <= 0,
        selected: false,
        attackCooldownRemaining: 0,
        targetEntityId: null,
        superweaponCharge: 0,
        isRepairing: false,
        isGate: false,
        gateOpen: false,
        gateLocked: false,
        gateAutoHoldRemaining: 0,
      };
      this.buildings.push(building);
      this.occupyBuildingTiles(building, true);
      placed.push(building);
      if (team === PLAYER_TEAM) {
        this.stats.buildingsBuilt++;
      }
      this.emit({
        type: 'building_placed',
        buildingId: building.id,
        typeId: BuildingTypeId.FortifiedWall,
        team,
      });
    }

    if (placed.length > 0) {
      this.recomputeEnergyForTeam(team);
      if (team === PLAYER_TEAM) {
        this.recomputeFogOfWar();
        if (placed.length === 1) {
          this.setStatusBanner(`กำลังก่อสร้าง ${tpl.name}...`, 2.4);
        } else {
          this.setStatusBanner(
            `กำลังก่อสร้างแนวกำแพง ${placed.length} ช่วง (-${placed.length * tpl.creditCost} เครดิต)`,
            2.8,
          );
        }
      }
    }

    return placed;
  }

  private hasUnitBlockingGateTile(col: number, row: number): boolean {
    return this.units.some(
      (u) => !UNIT_TEMPLATES[u.classId].isAircraft && Math.hypot(u.col - col, u.row - row) < 0.78,
    );
  }

  private isFriendlyGroundUnitNearGate(segments: BuildingState[], team: TeamIndex): boolean {
    if (segments.length === 0) return false;
    let sumCol = 0;
    let sumRow = 0;
    for (const seg of segments) {
      sumCol += seg.col;
      sumRow += seg.row;
    }
    const centerCol = sumCol / segments.length;
    const centerRow = sumRow / segments.length;

    for (const u of this.units) {
      if (u.team !== team) continue;
      if (UNIT_TEMPLATES[u.classId].isAircraft) continue;
      if (Math.hypot(u.col - centerCol, u.row - centerRow) <= AUTO_GATE_SENSOR_RADIUS) {
        return true;
      }
    }
    return false;
  }

  private getGateGroupSegments(rootGate: BuildingState): BuildingState[] {
    if (rootGate.gateGroupId) {
      const grouped = this.buildings.filter(
        (b) => b.gateGroupId === rootGate.gateGroupId && b.team === rootGate.team && b.isGate,
      );
      if (grouped.length > 0) return grouped;
    }
    return [rootGate];
  }

  /**
   * Finds a straight 3-tile horizontal or vertical triplet of completed solid walls
   * owned by `team` containing `root`.
   * Orientation 0 = horizontal ([col-1, col, col+1] -> roles left, center, right).
   * Orientation 1 = vertical   ([row-1, row, row+1] -> roles right, center, left so local +X maps to -Z/north).
   */
  private findThreeTileWallTriplet(
    root: BuildingState,
    team: TeamIndex,
  ): {
    segments: [BuildingState, BuildingState, BuildingState];
    roles: ['left' | 'center' | 'right', 'left' | 'center' | 'right', 'left' | 'center' | 'right'];
    orientation: 0 | 1;
  } | null {
    const getSolidWallAt = (col: number, row: number): BuildingState | undefined =>
      this.buildings.find(
        (b) =>
          b.team === team &&
          b.isComplete &&
          BUILDING_TEMPLATES[b.typeId].isWall &&
          !b.isGate &&
          b.col === col &&
          b.row === row,
      );

    const findHorizontal = (): [BuildingState, BuildingState, BuildingState] | null => {
      const offsets: Array<[number, number, number]> = [
        [-1, 0, 1],
        [0, 1, 2],
        [-2, -1, 0],
      ];
      for (const [a, b, c] of offsets) {
        const wA = getSolidWallAt(root.col + a, root.row);
        const wB = getSolidWallAt(root.col + b, root.row);
        const wC = getSolidWallAt(root.col + c, root.row);
        if (wA && wB && wC) return [wA, wB, wC];
      }
      return null;
    };

    const findVertical = (): [BuildingState, BuildingState, BuildingState] | null => {
      const offsets: Array<[number, number, number]> = [
        [-1, 0, 1],
        [0, 1, 2],
        [-2, -1, 0],
      ];
      for (const [a, b, c] of offsets) {
        const wA = getSolidWallAt(root.col, root.row + a);
        const wB = getSolidWallAt(root.col, root.row + b);
        const wC = getSolidWallAt(root.col, root.row + c);
        if (wA && wB && wC) return [wA, wB, wC];
      }
      return null;
    };

    const horiz = findHorizontal();
    const vert = findVertical();

    if (horiz && vert) {
      const preferred = this.detectWallOrientation(root.col, root.row, team);
      if (preferred === 1) {
        return { segments: vert, roles: ['right', 'center', 'left'], orientation: 1 };
      }
      return { segments: horiz, roles: ['left', 'center', 'right'], orientation: 0 };
    }
    if (horiz) {
      return { segments: horiz, roles: ['left', 'center', 'right'], orientation: 0 };
    }
    if (vert) {
      return { segments: vert, roles: ['right', 'center', 'left'], orientation: 1 };
    }
    return null;
  }

  private dissolveGateGroupIfBroken(gateGroupId: string | undefined, excludeId: string): void {
    if (!gateGroupId) return;
    const remaining = this.buildings.filter(
      (b) => b.gateGroupId === gateGroupId && b.id !== excludeId,
    );
    for (const seg of remaining) {
      seg.isGate = false;
      seg.gateOpen = false;
      seg.gateLocked = false;
      seg.gateGroupId = undefined;
      seg.gateRole = undefined;
      seg.gateAutoHoldRemaining = 0;
      const tile = getTileAt(this.map, seg.col, seg.row);
      if (tile && tile.occupiedByBuildingId === seg.id) {
        tile.walkable = false;
        tile.autoGateTeam = null;
      }
    }
  }

  convertWallToGate(
    buildingId: string,
    team: TeamIndex = PLAYER_TEAM,
  ): { ok: boolean; isGate: boolean; affectedCount?: number; reason?: string } {
    const b = this.buildings.find((item) => item.id === buildingId && item.team === team);
    if (!b) return { ok: false, isGate: false, reason: 'ไม่พบกำแพงของฝ่ายเรา' };
    const tpl = BUILDING_TEMPLATES[b.typeId];
    if (!tpl.isWall) {
      return { ok: false, isGate: false, reason: 'สิ่งก่อสร้างนี้ไม่ใช่กำแพง' };
    }
    if (!b.isComplete) {
      if (team === PLAYER_TEAM) {
        this.setStatusBanner('รอให้กำแพงก่อสร้างเสร็จก่อนจึงจะปรับเป็นประตูได้', 2.4);
      }
      return { ok: false, isGate: Boolean(b.isGate), reason: 'กำลังก่อสร้าง' };
    }

    // Revert an existing 3-tile gate back to solid walls
    if (b.isGate) {
      const group = this.getGateGroupSegments(b);
      if (group.some((seg) => seg.gateOpen && this.hasUnitBlockingGateTile(seg.col, seg.row))) {
        if (team === PLAYER_TEAM) {
          this.setStatusBanner('มียูนิตขวางทางประตูอยู่ ไม่สามารถปรับกลับเป็นกำแพงทึบได้', 2.5);
        }
        return { ok: false, isGate: true, reason: 'มียูนิตขวางทาง' };
      }

      for (const seg of group) {
        seg.isGate = false;
        seg.gateOpen = false;
        seg.gateLocked = false;
        seg.gateGroupId = undefined;
        seg.gateRole = undefined;
        seg.gateAutoHoldRemaining = 0;
        const tile = getTileAt(this.map, seg.col, seg.row);
        if (tile) {
          tile.occupiedByBuildingId = seg.id;
          tile.walkable = false;
          tile.autoGateTeam = null;
        }
        this.emit({
          type: 'wall_gate_changed',
          buildingId: seg.id,
          isGate: false,
          open: false,
          locked: false,
          col: seg.col,
          row: seg.row,
          team,
        });
      }

      if (team === PLAYER_TEAM) {
        this.setStatusBanner('ปรับประตูอัตโนมัติ 3 ช่องกลับเป็นกำแพงเกราะทึบแล้ว', 2.6);
      }
      return { ok: true, isGate: false, affectedCount: group.length };
    }

    // Convert 3 contiguous straight solid walls into a 3-tile automatic blast gate
    const triplet = this.findThreeTileWallTriplet(b, team);
    if (!triplet) {
      if (team === PLAYER_TEAM) {
        this.setStatusBanner(
          'ประตูต้องใช้กำแพงที่สร้างเสร็จเรียงติดกันแนวตรง 3 ช่อง (แนวนอนหรือแนวตั้ง)',
          3.2,
        );
      }
      return {
        ok: false,
        isGate: false,
        reason: 'ประตูต้องใช้กำแพงติดกันแนวตรง 3 ช่อง',
      };
    }

    const gateGroupId = `gate-${++this.gateGroupCounter}`;
    const shouldOpenNow = this.isFriendlyGroundUnitNearGate(triplet.segments, team);

    triplet.segments.forEach((seg, idx) => {
      seg.isGate = true;
      seg.gateLocked = false;
      seg.gateOpen = shouldOpenNow;
      seg.gateGroupId = gateGroupId;
      seg.gateRole = triplet.roles[idx];
      seg.rotation = triplet.orientation;
      seg.gateAutoHoldRemaining = shouldOpenNow ? AUTO_GATE_HOLD_SECONDS : 0;

      const tile = getTileAt(this.map, seg.col, seg.row);
      if (tile) {
        tile.occupiedByBuildingId = seg.id;
        tile.walkable = shouldOpenNow ? tile.baseWalkable : false;
        tile.autoGateTeam = team;
      }

      this.emit({
        type: 'wall_gate_changed',
        buildingId: seg.id,
        isGate: true,
        open: shouldOpenNow,
        locked: false,
        col: seg.col,
        row: seg.row,
        team,
      });
    });

    if (team === PLAYER_TEAM) {
      this.setStatusBanner(
        'สร้างประตูอัตโนมัติ 3 ช่องแล้ว — เปิด-ปิดอัตโนมัติเมื่อฝ่ายเราเข้าใกล้ (กด G เพื่อล็อกปิด/เปิดอัตโนมัติ)',
        3.2,
      );
    }

    return { ok: true, isGate: true, affectedCount: GATE_REQUIRED_TILES };
  }

  /**
   * Toggles a 3-tile automatic gate between Manual Lockdown (closed to all units)
   * and Automatic Proximity Mode (opens automatically for friendly units).
   */
  toggleWallGate(
    buildingId: string,
    forceLocked?: boolean,
    team: TeamIndex = PLAYER_TEAM,
  ): { ok: boolean; open: boolean; locked: boolean; affectedCount: number; reason?: string } {
    const rootGate = this.buildings.find((item) => item.id === buildingId && item.team === team);
    if (!rootGate) {
      return { ok: false, open: false, locked: false, affectedCount: 0, reason: 'ไม่พบประตูของฝ่ายเรา' };
    }
    if (!BUILDING_TEMPLATES[rootGate.typeId].isWall || !rootGate.isGate) {
      return {
        ok: false,
        open: false,
        locked: false,
        affectedCount: 0,
        reason: 'ต้องปรับกำแพง 3 ช่องเป็นประตูก่อน',
      };
    }
    if (!rootGate.isComplete) {
      return { ok: false, open: false, locked: false, affectedCount: 0, reason: 'กำลังก่อสร้าง' };
    }

    const connected = this.getGateGroupSegments(rootGate);
    const nextLocked = forceLocked !== undefined ? forceLocked : !Boolean(rootGate.gateLocked);

    // If locking closed, ensure no ground unit is standing directly inside the 3-tile doorway
    if (nextLocked) {
      const blocked = connected.some((g) => this.hasUnitBlockingGateTile(g.col, g.row));
      if (blocked) {
        if (team === PLAYER_TEAM) {
          this.setStatusBanner('มียูนิตขวางทางประตูอยู่ ไม่สามารถล็อกปิดประตูได้', 2.4);
        }
        return {
          ok: false,
          open: Boolean(rootGate.gateOpen),
          locked: Boolean(rootGate.gateLocked),
          affectedCount: 0,
          reason: 'มียูนิตขวางทาง',
        };
      }
    }

    const autoOpenNow = !nextLocked && this.isFriendlyGroundUnitNearGate(connected, team);

    for (const gate of connected) {
      gate.gateLocked = nextLocked;
      gate.gateOpen = autoOpenNow;
      gate.gateAutoHoldRemaining = autoOpenNow ? AUTO_GATE_HOLD_SECONDS : 0;
      const tile = getTileAt(this.map, gate.col, gate.row);
      if (tile) {
        tile.occupiedByBuildingId = gate.id;
        tile.walkable = autoOpenNow ? tile.baseWalkable : false;
        tile.autoGateTeam = nextLocked ? null : team;
      }
      this.emit({
        type: 'wall_gate_changed',
        buildingId: gate.id,
        isGate: true,
        open: autoOpenNow,
        locked: nextLocked,
        col: gate.col,
        row: gate.row,
        team,
      });
    }

    if (team === PLAYER_TEAM) {
      this.setStatusBanner(
        nextLocked
          ? 'ล็อกปิดประตู 3 ช่องถาวรแล้ว — ป้องกันยูนิตทุกฝ่ายผ่าน'
          : 'เปิดโหมดประตูอัตโนมัติ 3 ช่องแล้ว — เปิด-ปิดอัตโนมัติเมื่อฝ่ายเราเข้าใกล้',
        2.6,
      );
    }

    return { ok: true, open: autoOpenNow, locked: nextLocked, affectedCount: connected.length };
  }

  private updateAutomaticGates(dt: number): void {
    const groups = new Map<string, BuildingState[]>();
    for (const b of this.buildings) {
      if (!b.isComplete || !b.isGate || b.gateLocked) continue;
      if (!BUILDING_TEMPLATES[b.typeId].isWall) continue;
      const key = b.gateGroupId ?? b.id;
      const list = groups.get(key);
      if (list) list.push(b);
      else groups.set(key, [b]);
    }

    for (const segments of groups.values()) {
      const team = segments[0].team;
      const friendlyNear = this.isFriendlyGroundUnitNearGate(segments, team);
      const anyUnitInside = segments.some((seg) => this.hasUnitBlockingGateTile(seg.col, seg.row));
      const currentlyOpen = Boolean(segments[0].gateOpen);

      if (friendlyNear) {
        for (const seg of segments) {
          seg.gateAutoHoldRemaining = AUTO_GATE_HOLD_SECONDS;
        }
        if (!currentlyOpen) {
          for (const seg of segments) {
            seg.gateOpen = true;
            const tile = getTileAt(this.map, seg.col, seg.row);
            if (tile) {
              tile.walkable = tile.baseWalkable;
              tile.autoGateTeam = team;
            }
          }
          const centerSeg = segments.find((s) => s.gateRole === 'center') ?? segments[0];
          this.emit({
            type: 'wall_gate_changed',
            buildingId: centerSeg.id,
            isGate: true,
            open: true,
            locked: false,
            auto: true,
            col: centerSeg.col,
            row: centerSeg.row,
            team,
          });
        }
      } else if (currentlyOpen) {
        if (anyUnitInside) {
          for (const seg of segments) {
            seg.gateAutoHoldRemaining = Math.max(seg.gateAutoHoldRemaining ?? 0, 0.35);
          }
        } else {
          const nextHold = Math.max(0, (segments[0].gateAutoHoldRemaining ?? 0) - dt);
          for (const seg of segments) {
            seg.gateAutoHoldRemaining = nextHold;
          }
          if (nextHold <= 0) {
            for (const seg of segments) {
              seg.gateOpen = false;
              const tile = getTileAt(this.map, seg.col, seg.row);
              if (tile) {
                tile.walkable = false;
                tile.autoGateTeam = team;
              }
            }
            const centerSeg = segments.find((s) => s.gateRole === 'center') ?? segments[0];
            this.emit({
              type: 'wall_gate_changed',
              buildingId: centerSeg.id,
              isGate: true,
              open: false,
              locked: false,
              auto: true,
              col: centerSeg.col,
              row: centerSeg.row,
              team,
            });
          }
        }
      }
    }
  }

  sellBuilding(buildingId: string): boolean {
    const idx = this.buildings.findIndex((b) => b.id === buildingId && b.team === PLAYER_TEAM);
    if (idx === -1) return false;
    const building = this.buildings[idx];
    if (building.typeId === BuildingTypeId.CommandCore) {
      this.setStatusBanner('ไม่สามารถขายศูนย์บัญชาการหลักได้', 2.4);
      return false;
    }

    const tpl = BUILDING_TEMPLATES[building.typeId];
    // Strict 4-Resource Rule: Buildings cost Credits ONLY, so selling refunds 50% Credits ONLY (prevents free crystal exploit)
    const refundCredits = Math.round(tpl.creditCost * 0.5);
    this.economies[PLAYER_TEAM].credits += refundCredits;

    if (building.isGate && building.gateGroupId) {
      this.dissolveGateGroupIfBroken(building.gateGroupId, building.id);
    }
    this.occupyBuildingTiles(building, false);
    this.buildings.splice(idx, 1);
    if (this.hoveredBuildingId === building.id) this.hoveredBuildingId = null;
    if (this.inspectedEnemyBuildingId === building.id) this.inspectedEnemyBuildingId = null;
    this.invalidateTeamBonusCache(PLAYER_TEAM);
    this.recomputeEnergyForTeam(PLAYER_TEAM);
    this.recomputeFogOfWar();
    this.setStatusBanner(`รื้อถอน ${tpl.name} คืนเครดิต +${refundCredits}`, 2.6);
    this.emit({
      type: 'selection_changed',
      selectedIds: this.getSelectedUnitIds(),
      selectedBuildingId: null,
    });
    return true;
  }

  estimateBuildingRepairCost(buildingId: string): number {
    const b = this.buildings.find((item) => item.id === buildingId);
    if (!b || !b.isComplete || b.hp >= b.maxHp) return 0;
    const tpl = BUILDING_TEMPLATES[b.typeId];
    const baseCost = Math.max(400, tpl.creditCost);
    const missingFraction = Math.max(0, (b.maxHp - b.hp) / Math.max(1, b.maxHp));
    return Math.max(1, Math.ceil(missingFraction * baseCost * BUILDING_REPAIR_COST_RATIO));
  }

  estimateUnitRepairCost(unitId: string): number {
    const u = this.units.find((item) => item.id === unitId);
    if (!u || !isRepairableVehicleClass(u.classId) || u.hp >= u.maxHp) return 0;
    const tpl = UNIT_TEMPLATES[u.classId];
    const baseCost = Math.max(250, tpl.creditCost);
    const missingFraction = Math.max(0, (u.maxHp - u.hp) / Math.max(1, u.maxHp));
    return Math.max(1, Math.ceil(missingFraction * baseCost * VEHICLE_REPAIR_COST_RATIO));
  }

  toggleRepairBuilding(
    buildingId: string,
    team: TeamIndex = PLAYER_TEAM,
  ): { ok: boolean; active: boolean; reason?: string } {
    const b = this.buildings.find((item) => item.id === buildingId && item.team === team);
    if (!b) return { ok: false, active: false, reason: 'ไม่พบสิ่งปลูกสร้างฝ่ายเรา' };
    const tpl = BUILDING_TEMPLATES[b.typeId];
    if (!b.isComplete) {
      if (team === PLAYER_TEAM) {
        this.setStatusBanner(`${tpl.name} ยังก่อสร้างไม่เสร็จสมบูรณ์`, 2.2);
      }
      return { ok: false, active: false, reason: 'กำลังก่อสร้าง' };
    }
    if (b.isRepairing) {
      b.isRepairing = false;
      if (team === PLAYER_TEAM) {
        this.setStatusBanner(`หยุดซ่อมแซม ${tpl.name}`, 2.0);
      }
      this.emit({
        type: 'repair_toggled',
        entityId: b.id,
        entityKind: 'building',
        active: false,
        col: b.col + b.widthTiles * 0.5,
        row: b.row + b.heightTiles * 0.5,
        team,
      });
      return { ok: true, active: false };
    }
    if (b.hp >= b.maxHp - 0.5) {
      if (team === PLAYER_TEAM) {
        this.setStatusBanner(`${tpl.name} อยู่ในสภาพสมบูรณ์แล้ว`, 2.0);
      }
      return { ok: false, active: false, reason: 'สภาพสมบูรณ์แล้ว' };
    }
    const econ = this.getEconomy(team);
    if (econ.credits < 1) {
      if (team === PLAYER_TEAM) {
        this.setStatusBanner('เครดิตไม่เพียงพอสำหรับการซ่อมแซม!', 2.4);
      }
      return { ok: false, active: false, reason: 'เครดิตไม่พอ' };
    }
    b.isRepairing = true;
    const estCost = this.estimateBuildingRepairCost(b.id);
    if (team === PLAYER_TEAM) {
      this.setStatusBanner(`เริ่มซ่อมแซม ${tpl.name} (ประมาณ $${estCost})`, 2.4);
    }
    this.emit({
      type: 'repair_toggled',
      entityId: b.id,
      entityKind: 'building',
      active: true,
      col: b.col + b.widthTiles * 0.5,
      row: b.row + b.heightTiles * 0.5,
      team,
    });
    return { ok: true, active: true };
  }

  toggleRepairUnit(
    unitId: string,
    team: TeamIndex = PLAYER_TEAM,
  ): { ok: boolean; active: boolean; reason?: string } {
    const u = this.units.find((item) => item.id === unitId && item.team === team);
    if (!u) return { ok: false, active: false, reason: 'ไม่พบยูนิตฝ่ายเรา' };
    const tpl = UNIT_TEMPLATES[u.classId];
    if (!isRepairableVehicleClass(u.classId)) {
      if (team === PLAYER_TEAM) {
        this.setStatusBanner('โหมดซ่อมแซมใช้ได้เฉพาะสิ่งปลูกสร้างและยานเกราะ', 2.4);
      }
      return { ok: false, active: false, reason: 'ไม่สามารถซ่อมทหารราบได้' };
    }
    if (u.isRepairing) {
      u.isRepairing = false;
      if (team === PLAYER_TEAM) {
        this.setStatusBanner(`หยุดซ่อมแซม ${tpl.name}`, 2.0);
      }
      this.emit({
        type: 'repair_toggled',
        entityId: u.id,
        entityKind: 'unit',
        active: false,
        col: u.col,
        row: u.row,
        team,
      });
      return { ok: true, active: false };
    }
    if (u.hp >= u.maxHp - 0.5) {
      if (team === PLAYER_TEAM) {
        this.setStatusBanner(`${tpl.name} อยู่ในสภาพสมบูรณ์แล้ว`, 2.0);
      }
      return { ok: false, active: false, reason: 'สภาพสมบูรณ์แล้ว' };
    }
    const econ = this.getEconomy(team);
    if (econ.credits < 1) {
      if (team === PLAYER_TEAM) {
        this.setStatusBanner('เครดิตไม่เพียงพอสำหรับการซ่อมแซม!', 2.4);
      }
      return { ok: false, active: false, reason: 'เครดิตไม่พอ' };
    }
    u.isRepairing = true;
    const estCost = this.estimateUnitRepairCost(u.id);
    if (team === PLAYER_TEAM) {
      this.setStatusBanner(`เริ่มซ่อมแซม ${tpl.name} (ประมาณ $${estCost})`, 2.4);
    }
    this.emit({
      type: 'repair_toggled',
      entityId: u.id,
      entityKind: 'unit',
      active: true,
      col: u.col,
      row: u.row,
      team,
    });
    return { ok: true, active: true };
  }

  queueUnitProduction(classId: UnitClassId, team: TeamIndex = PLAYER_TEAM): boolean {
    const tpl = UNIT_TEMPLATES[classId];
    const teamFactionId = this.getTeamInfo(team).factionId;
    if (tpl.factionOnly && tpl.factionOnly !== teamFactionId) {
      if (team === PLAYER_TEAM) {
        this.setStatusBanner(
          `ยูนิตนี้ผลิตได้เฉพาะฝ่าย ${FACTIONS[tpl.factionOnly].name} เท่านั้น`,
          2.4,
        );
      }
      return false;
    }
    if (!this.hasCompletedBuilding(tpl.producedBy, team)) {
      if (team === PLAYER_TEAM) {
        this.setStatusBanner(`ต้องสร้าง ${BUILDING_TEMPLATES[tpl.producedBy].name} ก่อน`, 2.4);
      }
      return false;
    }
    if (tpl.requiredBuildings && tpl.requiredBuildings.length > 0) {
      const missing = tpl.requiredBuildings.filter((bId) => !this.hasCompletedBuilding(bId, team));
      if (missing.length > 0) {
        if (team === PLAYER_TEAM) {
          this.setStatusBanner(
            `ต้องสร้าง ${missing.map((m) => BUILDING_TEMPLATES[m].shortName).join(' + ')} เพื่อปลดล็อก Tier ${tpl.infantryTier ?? ''}`,
            2.6,
          );
        }
        return false;
      }
    }
    if (tpl.requiresResearchLab && !this.hasCompletedBuilding(BuildingTypeId.ResearchLab, team)) {
      if (team === PLAYER_TEAM) {
        this.setStatusBanner('ต้องสร้างห้องวิจัยเทคโนโลยีก่อน', 2.4);
      }
      return false;
    }

    const queue = this.productionQueues[team];
    if (!queue || queue.length >= 6) return false;

    const econ = this.getEconomy(team);
    const currentTeamUnits = this.units.filter((u) => u.team === team).length;
    if (currentTeamUnits + queue.length >= econ.unitCap) {
      if (team === PLAYER_TEAM) {
        this.setStatusBanner(
          `ถึงขีดจำกัดกองกำลัง (${currentTeamUnits}/${econ.unitCap}) — สร้างโรงงานเพิ่มเพื่อขยายขีดจำกัด`,
          2.6,
        );
      }
      return false;
    }

    // Strict 4-Resource Rule: All unit production uses Credits ONLY (never Data Core or Nuclear Crystal)
    if (econ.credits < tpl.creditCost) {
      if (team === PLAYER_TEAM) {
        this.setStatusBanner(`เครดิต (Credits) ไม่เพียงพอสำหรับผลิต ${tpl.name}`, 2.4);
      }
      return false;
    }

    econ.credits -= tpl.creditCost;
    queue.push({
      id: `job-${++this.jobCounter}`,
      unitClassId: classId,
      remainingTime: tpl.buildTime,
      totalTime: tpl.buildTime,
    });
    return true;
  }

  /** Cancel a queued unit production job and refund 75% of Credits */
  cancelProductionJob(jobId: string, team: TeamIndex = PLAYER_TEAM): boolean {
    const queue = this.productionQueues[team];
    if (!queue) return false;
    const idx = queue.findIndex((j) => j.id === jobId);
    if (idx === -1) return false;
    const [removed] = queue.splice(idx, 1);
    const tpl = UNIT_TEMPLATES[removed.unitClassId];
    const econ = this.getEconomy(team);
    const refundCredits = Math.round(tpl.creditCost * 0.75);
    econ.credits += refundCredits;
    if (team === PLAYER_TEAM) {
      this.setStatusBanner(`ยกเลิกการผลิต ${tpl.name} · คืนเครดิต 75% (+$${refundCredits})`, 2.4);
    }
    return true;
  }

  /** Set rally point where newly trained units automatically march */
  setRallyPoint(col: number, row: number, team: TeamIndex = PLAYER_TEAM): void {
    const clamped: TileCoord = {
      col: Math.max(1, Math.min(this.map.cols - 2, Math.round(col))),
      row: Math.max(1, Math.min(this.map.rows - 2, Math.round(row))),
    };
    this.rallyPoints[team] = clamped;
    if (team === PLAYER_TEAM) {
      this.setStatusBanner(`กำหนดจุดรวมพลใหม่ (${clamped.col}, ${clamped.row})`, 2.2);
    }
  }

  getRallyPoint(team: TeamIndex = PLAYER_TEAM): TileCoord | null {
    return this.rallyPoints[team] ?? null;
  }

  startResearch(upgradeId: TechUpgradeId, team: TeamIndex = PLAYER_TEAM): boolean {
    if (!this.hasCompletedBuilding(BuildingTypeId.ResearchLab, team)) {
      if (team === PLAYER_TEAM) {
        this.setStatusBanner('ต้องสร้างห้องวิจัยเทคโนโลยีก่อน', 2.4);
      }
      return false;
    }
    if (this.completedTechs[team]?.has(upgradeId) || this.activeResearch[team] !== null) {
      return false;
    }

    const tpl = TECH_UPGRADES[upgradeId];
    if (tpl.requiresTech && !this.completedTechs[team]?.has(tpl.requiresTech)) {
      if (team === PLAYER_TEAM) {
        this.setStatusBanner(
          `ต้องวิจัย ${TECH_UPGRADES[tpl.requiresTech].name} ก่อน`,
          2.6,
        );
      }
      return false;
    }

    // Strict 4-Resource Rule: Technology Research spends Data Core ONLY (zero Credits, zero Nuclear Crystal)
    const dataCoreCost = getTechDataCoreCost(tpl);
    const econ = this.getEconomy(team);
    if (econ.dataCores < dataCoreCost) {
      if (team === PLAYER_TEAM) {
        this.setStatusBanner(
          `Data Core ไม่เพียงพอสำหรับวิจัย ${tpl.name} (ต้องการ ${dataCoreCost} DC)`,
          2.6,
        );
      }
      return false;
    }

    econ.dataCores -= dataCoreCost;
    this.activeResearch[team] = {
      upgradeId,
      remainingTime: tpl.researchTime,
      totalTime: tpl.researchTime,
    };
    if (team === PLAYER_TEAM) {
      this.setStatusBanner(`เริ่มการวิจัย: ${tpl.name} (-${dataCoreCost} Data Core)`, 2.8);
    }
    return true;
  }

  // ==================== NUCLEAR WEAPON & TACTICAL ABILITIES ====================

  hasNuclearBuilding(team: TeamIndex = PLAYER_TEAM): boolean {
    return this.buildings.some(
      (b) => b.team === team && isNuclearCommandBuilding(b.typeId) && b.isComplete,
    );
  }

  canAffordNuclearWeapon(team: TeamIndex = PLAYER_TEAM): boolean {
    const factionId = this.getTeamInfo(team).factionId;
    const spec = FACTION_NUCLEAR_WEAPONS[factionId];
    const econ = this.getEconomy(team);
    return econ.quantumCores >= spec.quantumCoreCost && econ.crystals >= spec.nuclearCrystalCost;
  }

  isSuperweaponReady(team: TeamIndex = PLAYER_TEAM): boolean {
    return this.buildings.some(
      (b) =>
        b.team === team &&
        isNuclearCommandBuilding(b.typeId) &&
        b.isComplete &&
        b.superweaponCharge >= 1,
    );
  }

  getSuperweaponCharge(team: TeamIndex = PLAYER_TEAM): number {
    let best = 0;
    for (const b of this.buildings) {
      if (b.team === team && isNuclearCommandBuilding(b.typeId) && b.isComplete) {
        if (b.superweaponCharge > best) best = b.superweaponCharge;
      }
    }
    return best;
  }

  fireNuclearWeapon(target: TileCoord, team: TeamIndex = PLAYER_TEAM): boolean {
    return this.fireSuperweapon(target, team);
  }

  fireSuperweapon(target: TileCoord, team: TeamIndex = PLAYER_TEAM): boolean {
    const sw = this.buildings.find(
      (b) =>
        b.team === team &&
        isNuclearCommandBuilding(b.typeId) &&
        b.isComplete &&
        b.superweaponCharge >= 1,
    );
    if (!sw) {
      if (team === PLAYER_TEAM) {
        this.setStatusBanner('ศูนย์ควบคุมอาวุธนิวเคลียร์ยังชาร์จไม่ครบ 100%', 2.6);
      }
      return false;
    }

    const factionId = this.getTeamInfo(team).factionId;
    const spec = FACTION_NUCLEAR_WEAPONS[factionId];
    const econ = this.getEconomy(team);

    // Strict 4-Resource Rule: Nuclear Weapons consume Quantum Core + Nuclear Crystal
    if (econ.quantumCores < spec.quantumCoreCost || econ.crystals < spec.nuclearCrystalCost) {
      if (team === PLAYER_TEAM) {
        this.setStatusBanner(
          `ต้องใช้ Quantum Core ${spec.quantumCoreCost} และ Nuclear Crystal ${spec.nuclearCrystalCost} เพื่อยิงนิวเคลียร์`,
          3.2,
        );
      }
      return false;
    }

    econ.quantumCores -= spec.quantumCoreCost;
    econ.crystals -= spec.nuclearCrystalCost;
    sw.superweaponCharge = 0;

    const blastRadius = spec.blastRadius;
    const baseDamage = spec.damage;

    // Area-of-effect catastrophic nuclear detonation
    for (const u of [...this.units]) {
      const d = Math.hypot(u.col - target.col, u.row - target.row);
      if (d <= blastRadius) {
        // Titan Federation Quantum Cascade restores allied shields instead of harming allies
        if (factionId === FactionId.CrystalSyndicate && this.areTeamsAllied(u.team, team)) {
          if (u.maxShield > 0) u.shield = u.maxShield;
          u.hp = Math.min(u.maxHp, u.hp + u.maxHp * 0.25);
          continue;
        }
        const falloff = 1 - (d / blastRadius) * 0.42;
        this.applyDamageToUnit(u, baseDamage * falloff, WeaponType.Ion, null);
        if (spec.empDurationSec > 0 && u.hp > 0 && this.areTeamsHostile(u.team, team)) {
          u.empDebuffRemaining = Math.max(u.empDebuffRemaining, spec.empDurationSec);
          u.shield = 0;
        }
      }
    }

    for (const b of [...this.buildings]) {
      if (factionId === FactionId.CrystalSyndicate && this.areTeamsAllied(b.team, team)) continue;
      const bc = b.col + b.widthTiles * 0.5;
      const br = b.row + b.heightTiles * 0.5;
      const d = Math.hypot(bc - target.col, br - target.row);
      if (d <= blastRadius + 0.9) {
        const falloff = 1 - (d / (blastRadius + 0.9)) * 0.36;
        this.applyDamageToBuilding(
          b,
          baseDamage * spec.buildingDamageMultiplier * falloff,
          WeaponType.Explosive,
          null,
        );
      }
    }

    // Spawn temporary nuclear fallout & blast reveal zone
    this.activeZones.push({
      id: `zone-${++this.zoneCounter}`,
      team,
      kind: 'nuclear_fallout',
      col: target.col,
      row: target.row,
      radius: blastRadius + 2.5,
      remainingSeconds: spec.revealDurationSec,
      totalDuration: spec.revealDurationSec,
      colorNum: spec.accentColorNum,
    });
    if (team === PLAYER_TEAM) {
      this.recomputeFogOfWar();
    }

    this.lastCommand = {
      id: ++this.commandCounter,
      col: target.col,
      row: target.row,
      timestamp: this.elapsedSeconds,
      valid: true,
      queued: false,
      kind: 'ion',
    };

    this.emit({
      type: 'nuclear_detonation',
      col: target.col,
      row: target.row,
      radius: blastRadius,
      team,
      factionId,
      color: spec.accentColorNum,
    });
    this.emit({
      type: 'explosion',
      col: target.col,
      row: target.row,
      size: 'ion',
      color: spec.accentColorNum,
    });
    this.emit({
      type: 'move_ordered',
      unitIds: [],
      target,
      valid: true,
      queued: false,
      kind: 'ion',
    });

    if (team === PLAYER_TEAM) {
      this.setStatusBanner(`ยิง ${spec.nameTh} ลงสู่พื้นที่เป้าหมายแล้ว!`, 4.6);
    }
    return true;
  }

  private getBuildingMaxUpgradeLevel(typeId: BuildingTypeId, team: TeamIndex): 1 | 2 | 3 {
    let best: 1 | 2 | 3 = 1;
    for (const b of this.buildings) {
      if (b.team === team && b.typeId === typeId && b.isComplete) {
        const lvl = b.upgradeLevel ?? 1;
        if (lvl > best) best = lvl;
      }
    }
    return best;
  }

  getTacticalAbilityStatuses(team: TeamIndex = PLAYER_TEAM): TacticalAbilityStatus[] {
    const factionId = this.getTeamInfo(team).factionId;
    const econ = this.getEconomy(team);
    const cdMap = this.abilityCooldowns[team];

    return TACTICAL_ABILITIES.filter(
      (a) => !a.factionOnly || a.factionOnly === factionId,
    ).map((spec) => {
      const unlocked = this.hasCompletedBuilding(spec.requiredBuilding, team);
      const upgradeLevel = isMapControlBuilding(spec.requiredBuilding)
        ? this.getBuildingMaxUpgradeLevel(spec.requiredBuilding, team)
        : 1;
      const tier = MAP_CONTROL_UPGRADE_TIERS[upgradeLevel - 1] ?? MAP_CONTROL_UPGRADE_TIERS[0];
      const cooldownTotal = Math.max(
        MIN_SPECIAL_ABILITY_COOLDOWN_SECONDS,
        spec.cooldownSeconds * (1 - tier.cooldownReductionPct),
      );
      const cooldownRemaining = cdMap?.get(spec.id) ?? 0;
      const canAfford =
        econ.quantumCores >= spec.quantumCoreCost &&
        econ.crystals >= spec.nuclearCrystalCost;
      return {
        abilityId: spec.id,
        unlocked,
        ready: unlocked && cooldownRemaining <= 0.05 && canAfford,
        cooldownRemaining,
        cooldownTotal,
        canAfford,
        upgradeLevel,
      };
    });
  }

  castTacticalAbility(
    abilityId: string,
    target: TileCoord,
    team: TeamIndex = PLAYER_TEAM,
  ): boolean {
    const spec = TACTICAL_ABILITY_MAP[abilityId];
    if (!spec) return false;
    const factionId = this.getTeamInfo(team).factionId;
    if (spec.factionOnly && spec.factionOnly !== factionId) return false;

    if (!this.hasCompletedBuilding(spec.requiredBuilding, team)) {
      if (team === PLAYER_TEAM) {
        this.setStatusBanner(
          `ต้องสร้าง ${BUILDING_TEMPLATES[spec.requiredBuilding].name} ก่อนใช้สกิลนี้`,
          2.8,
        );
      }
      return false;
    }

    const cdMap = this.abilityCooldowns[team];
    const remaining = cdMap?.get(spec.id) ?? 0;
    if (remaining > 0.05) {
      if (team === PLAYER_TEAM) {
        const secs = Math.ceil(remaining);
        const cdLabel =
          secs >= 60
            ? `${Math.floor(secs / 60)} นาที ${secs % 60} วิ`
            : `${secs} วิ`;
        this.setStatusBanner(`สกิล ${spec.shortNameTh} ยังคูลดาวน์ (${cdLabel})`, 2.2);
      }
      return false;
    }

    const econ = this.getEconomy(team);
    if (econ.quantumCores < spec.quantumCoreCost || econ.crystals < spec.nuclearCrystalCost) {
      if (team === PLAYER_TEAM) {
        this.setStatusBanner(
          `ต้องใช้ Quantum Core ${spec.quantumCoreCost} และ Nuclear Crystal ${spec.nuclearCrystalCost}`,
          2.6,
        );
      }
      return false;
    }

    const upgradeLevel = isMapControlBuilding(spec.requiredBuilding)
      ? this.getBuildingMaxUpgradeLevel(spec.requiredBuilding, team)
      : 1;
    const tier = MAP_CONTROL_UPGRADE_TIERS[upgradeLevel - 1] ?? MAP_CONTROL_UPGRADE_TIERS[0];
    const effectiveRadius = spec.radius + (spec.kind === 'map_control' ? tier.abilityRadiusBonus : 0);
    const effectiveCooldown = Math.max(
      MIN_SPECIAL_ABILITY_COOLDOWN_SECONDS,
      spec.cooldownSeconds * (1 - tier.cooldownReductionPct),
    );

    econ.quantumCores -= spec.quantumCoreCost;
    econ.crystals -= spec.nuclearCrystalCost;
    cdMap.set(spec.id, effectiveCooldown);

    const clampedTarget: TileCoord = {
      col: Math.max(1, Math.min(this.map.cols - 2, target.col)),
      row: Math.max(1, Math.min(this.map.rows - 2, target.row)),
    };

    switch (spec.effectId) {
      case 'airstrike': {
        for (const u of [...this.units]) {
          if (this.areTeamsAllied(u.team, team)) continue;
          const d = Math.hypot(u.col - clampedTarget.col, u.row - clampedTarget.row);
          if (d <= effectiveRadius) {
            this.applyDamageToUnit(u, 420 * (1 - (d / effectiveRadius) * 0.35), WeaponType.Laser, null);
          }
        }
        for (const b of [...this.buildings]) {
          if (this.areTeamsAllied(b.team, team)) continue;
          const d = Math.hypot(
            b.col + b.widthTiles * 0.5 - clampedTarget.col,
            b.row + b.heightTiles * 0.5 - clampedTarget.row,
          );
          if (d <= effectiveRadius + 0.6) {
            this.applyDamageToBuilding(b, 380 * (1 - (d / (effectiveRadius + 0.6)) * 0.35), WeaponType.Laser, null);
          }
        }
        this.emit({ type: 'explosion', col: clampedTarget.col, row: clampedTarget.row, size: 'large', color: spec.accentColorNum });
        break;
      }
      case 'siege_barrage': {
        for (const u of [...this.units]) {
          if (this.areTeamsAllied(u.team, team)) continue;
          const d = Math.hypot(u.col - clampedTarget.col, u.row - clampedTarget.row);
          if (d <= effectiveRadius) {
            this.applyDamageToUnit(u, 520 * (1 - (d / effectiveRadius) * 0.38), WeaponType.Explosive, null);
          }
        }
        for (const b of [...this.buildings]) {
          if (this.areTeamsAllied(b.team, team)) continue;
          const d = Math.hypot(
            b.col + b.widthTiles * 0.5 - clampedTarget.col,
            b.row + b.heightTiles * 0.5 - clampedTarget.row,
          );
          if (d <= effectiveRadius + 0.8) {
            this.applyDamageToBuilding(b, 680 * (1 - (d / (effectiveRadius + 0.8)) * 0.35), WeaponType.Explosive, null);
          }
        }
        this.emit({ type: 'explosion', col: clampedTarget.col, row: clampedTarget.row, size: 'large', color: spec.accentColorNum });
        break;
      }
      case 'energy_cannon': {
        for (const u of [...this.units]) {
          if (this.areTeamsAllied(u.team, team)) continue;
          const d = Math.hypot(u.col - clampedTarget.col, u.row - clampedTarget.row);
          if (d <= effectiveRadius) {
            this.applyDamageToUnit(u, 580 * (1 - (d / effectiveRadius) * 0.32), WeaponType.Ion, null);
          }
        }
        for (const b of [...this.buildings]) {
          if (this.areTeamsAllied(b.team, team)) continue;
          const d = Math.hypot(
            b.col + b.widthTiles * 0.5 - clampedTarget.col,
            b.row + b.heightTiles * 0.5 - clampedTarget.row,
          );
          if (d <= effectiveRadius + 0.6) {
            this.applyDamageToBuilding(b, 540 * (1 - (d / (effectiveRadius + 0.6)) * 0.32), WeaponType.Ion, null);
          }
        }
        this.emit({ type: 'explosion', col: clampedTarget.col, row: clampedTarget.row, size: 'large', color: spec.accentColorNum });
        break;
      }
      case 'emp_shockwave': {
        for (const u of [...this.units]) {
          if (this.areTeamsAllied(u.team, team)) continue;
          const d = Math.hypot(u.col - clampedTarget.col, u.row - clampedTarget.row);
          if (d <= effectiveRadius) {
            u.empDebuffRemaining = Math.max(u.empDebuffRemaining, spec.durationSeconds);
            u.shield = 0;
            this.applyDamageToUnit(u, 140, WeaponType.EMP, null);
          }
        }
        this.activeZones.push({
          id: `zone-${++this.zoneCounter}`,
          team,
          kind: 'ecm_jam',
          col: clampedTarget.col,
          row: clampedTarget.row,
          radius: effectiveRadius,
          remainingSeconds: spec.durationSeconds,
          totalDuration: spec.durationSeconds,
          colorNum: spec.accentColorNum,
        });
        break;
      }
      case 'base_shield':
      case 'sanctuary_forcefield': {
        for (const u of this.units) {
          if (!this.areTeamsAllied(u.team, team)) continue;
          const d = Math.hypot(u.col - clampedTarget.col, u.row - clampedTarget.row);
          if (d <= effectiveRadius && u.maxShield > 0) {
            u.shield = Math.min(u.maxShield, u.shield + u.maxShield * 0.5);
          }
        }
        this.activeZones.push({
          id: `zone-${++this.zoneCounter}`,
          team,
          kind: 'shield_dome',
          col: clampedTarget.col,
          row: clampedTarget.row,
          radius: effectiveRadius,
          remainingSeconds: spec.durationSeconds,
          totalDuration: spec.durationSeconds,
          colorNum: spec.accentColorNum,
        });
        break;
      }
      case 'drop_reinforcements': {
        const dropClasses: UnitClassId[] = [
          UnitClassId.IronSiegeTank,
          UnitClassId.AegisTank,
          UnitClassId.IronHeavyTrooper,
          UnitClassId.IronHeavyTrooper,
          UnitClassId.StriderInfantry,
        ];
        for (let i = 0; i < dropClasses.length; i++) {
          const angle = (i / dropClasses.length) * Math.PI * 2;
          const spot = findNearestWalkableTile(
            this.map,
            {
              col: Math.round(clampedTarget.col + Math.cos(angle) * 1.5),
              row: Math.round(clampedTarget.row + Math.sin(angle) * 1.5),
            },
            5,
            team,
          );
          if (spot) {
            this.spawnUnit(dropClasses[i], team, spot.col, spot.row);
          }
        }
        this.emit({ type: 'explosion', col: clampedTarget.col, row: clampedTarget.row, size: 'medium', color: spec.accentColorNum });
        break;
      }
      case 'phantom_strike': {
        for (const u of [...this.units]) {
          if (this.areTeamsAllied(u.team, team)) continue;
          const d = Math.hypot(u.col - clampedTarget.col, u.row - clampedTarget.row);
          if (d <= effectiveRadius) {
            this.applyDamageToUnit(u, 320 * (1 - (d / effectiveRadius) * 0.35), WeaponType.Ion, null);
          }
        }
        const warpClasses: UnitClassId[] = [
          UnitClassId.PhantomAssassin,
          UnitClassId.StealthCommando,
          UnitClassId.StealthCommando,
        ];
        for (let i = 0; i < warpClasses.length; i++) {
          const angle = (i / warpClasses.length) * Math.PI * 2;
          const spot = findNearestWalkableTile(
            this.map,
            {
              col: Math.round(clampedTarget.col + Math.cos(angle) * 1.6),
              row: Math.round(clampedTarget.row + Math.sin(angle) * 1.6),
            },
            5,
            team,
          );
          if (spot) {
            this.spawnUnit(warpClasses[i], team, spot.col, spot.row);
          }
        }
        this.emit({ type: 'explosion', col: clampedTarget.col, row: clampedTarget.row, size: 'medium', color: spec.accentColorNum });
        break;
      }
      case 'radar_sweep': {
        this.activeZones.push({
          id: `zone-${++this.zoneCounter}`,
          team,
          kind: 'radar_reveal',
          col: clampedTarget.col,
          row: clampedTarget.row,
          radius: effectiveRadius,
          remainingSeconds: spec.durationSeconds,
          totalDuration: spec.durationSeconds,
          colorNum: spec.accentColorNum,
        });
        if (team === PLAYER_TEAM) this.recomputeFogOfWar();
        break;
      }
      case 'quantum_deep_scan': {
        this.activeZones.push({
          id: `zone-${++this.zoneCounter}`,
          team,
          kind: 'stealth_scan',
          col: clampedTarget.col,
          row: clampedTarget.row,
          radius: effectiveRadius,
          remainingSeconds: spec.durationSeconds,
          totalDuration: spec.durationSeconds,
          colorNum: spec.accentColorNum,
        });
        if (team === PLAYER_TEAM) this.recomputeFogOfWar();
        break;
      }
      case 'satellite_reveal': {
        this.activeZones.push({
          id: `zone-${++this.zoneCounter}`,
          team,
          kind: 'satellite_reveal',
          col: clampedTarget.col,
          row: clampedTarget.row,
          radius: effectiveRadius,
          remainingSeconds: spec.durationSeconds,
          totalDuration: spec.durationSeconds,
          colorNum: spec.accentColorNum,
        });
        if (team === PLAYER_TEAM) this.recomputeFogOfWar();
        break;
      }
      case 'ecm_jamming': {
        this.activeZones.push({
          id: `zone-${++this.zoneCounter}`,
          team,
          kind: 'ecm_jam',
          col: clampedTarget.col,
          row: clampedTarget.row,
          radius: effectiveRadius,
          remainingSeconds: spec.durationSeconds,
          totalDuration: spec.durationSeconds,
          colorNum: spec.accentColorNum,
        });
        for (const u of this.units) {
          if (u.team === team) continue;
          if (Math.hypot(u.col - clampedTarget.col, u.row - clampedTarget.row) <= effectiveRadius) {
            u.empDebuffRemaining = Math.max(u.empDebuffRemaining, 4.5);
          }
        }
        break;
      }
    }

    this.emit({
      type: 'tactical_ability_cast',
      abilityId: spec.id,
      effectId: spec.effectId,
      col: clampedTarget.col,
      row: clampedTarget.row,
      radius: effectiveRadius,
      duration: spec.durationSeconds,
      team,
      color: spec.accentColorNum,
    });

    if (team === PLAYER_TEAM) {
      this.setStatusBanner(`เปิดใช้งานสกิล: ${spec.nameTh}`, 3.2);
    }
    return true;
  }

  /** Upgrade any completed Map Control structure from Lv.1 -> Lv.2 -> Lv.3 using Data Core */
  upgradeMapControlBuilding(buildingId: string, team: TeamIndex = PLAYER_TEAM): boolean {
    const b = this.buildings.find(
      (bld) => bld.id === buildingId && bld.team === team && bld.isComplete,
    );
    if (!b || !isMapControlBuilding(b.typeId)) return false;

    const currentLevel = b.upgradeLevel ?? 1;
    if (currentLevel >= 3) {
      if (team === PLAYER_TEAM) {
        this.setStatusBanner('สิ่งปลูกสร้างควบคุมแผนที่นี้อัปเกรดถึงระดับสูงสุดแล้ว (Lv.3)', 2.4);
      }
      return false;
    }

    const nextLevel = (currentLevel + 1) as 2 | 3;
    const tier = MAP_CONTROL_UPGRADE_TIERS[nextLevel - 1];
    const econ = this.getEconomy(team);
    if (econ.dataCores < tier.dataCoreCost) {
      if (team === PLAYER_TEAM) {
        this.setStatusBanner(
          `Data Core ไม่เพียงพอสำหรับอัปเกรด Lv.${nextLevel} (ต้องการ ${tier.dataCoreCost} DC)`,
          2.6,
        );
      }
      return false;
    }

    econ.dataCores -= tier.dataCoreCost;
    b.upgradeLevel = nextLevel;
    const hpBoost = Math.round(BUILDING_TEMPLATES[b.typeId].maxHp * 0.25);
    b.maxHp += hpBoost;
    b.hp = Math.min(b.maxHp, b.hp + hpBoost);

    if (team === PLAYER_TEAM) {
      this.recomputeFogOfWar();
      this.setStatusBanner(
        `อัปเกรด ${BUILDING_TEMPLATES[b.typeId].name} เป็น Lv.${nextLevel} (${tier.labelTh}) สำเร็จ!`,
        3.2,
      );
    }
    this.emit({
      type: 'building_upgraded',
      buildingId: b.id,
      typeId: b.typeId,
      level: nextLevel,
      team,
      col: b.col + b.widthTiles * 0.5,
      row: b.row + b.heightTiles * 0.5,
    });
    return true;
  }

  /** Upgrade a completed Advanced Mineral Refinery (CrystalRefinery) Lv.1 -> Lv.2 -> Lv.3 */
  upgradeRefineryBuilding(buildingId: string, team: TeamIndex = PLAYER_TEAM): boolean {
    const b = this.buildings.find(
      (bld) =>
        bld.id === buildingId &&
        bld.team === team &&
        bld.isComplete &&
        bld.typeId === BuildingTypeId.CrystalRefinery,
    );
    if (!b) return false;

    const currentLevel = b.upgradeLevel ?? 1;
    if (currentLevel >= 3) {
      if (team === PLAYER_TEAM) {
        this.setStatusBanner('โรงกลั่นแร่นี้อัปเกรดถึงระดับสูงสุด (Lv.3 Mega Refinery) แล้ว', 2.4);
      }
      return false;
    }

    const nextLevel = (currentLevel + 1) as 2 | 3;
    const tier = REFINERY_UPGRADE_TIERS[nextLevel - 1];
    const econ = this.getEconomy(team);
    if (econ.credits < tier.creditCost) {
      if (team === PLAYER_TEAM) {
        this.setStatusBanner(
          `เครดิตไม่เพียงพอสำหรับอัปเกรด ${tier.nameTh} (ต้องการ ${tier.creditCost} เครดิต)`,
          2.6,
        );
      }
      return false;
    }

    econ.credits -= tier.creditCost;
    b.upgradeLevel = nextLevel;
    b.maxHp += tier.hpBonus;
    b.hp = Math.min(b.maxHp, b.hp + tier.hpBonus);

    if (team === PLAYER_TEAM) {
      this.setStatusBanner(
        `อัปเกรดโรงกลั่นแร่เป็น Lv.${nextLevel} (${tier.nameTh}) สำเร็จ! รายได้เก็บแร่ x${tier.harvestYieldMultiplier.toFixed(2)}`,
        3.4,
      );
    }

    this.emit({
      type: 'building_upgraded',
      buildingId: b.id,
      typeId: b.typeId,
      level: nextLevel,
      team,
      col: b.col + b.widthTiles * 0.5,
      row: b.row + b.heightTiles * 0.5,
    });
    return true;
  }

  /** Upgrade a completed Faction Nuclear Power Plant (PowerReactor) Tier I -> Tier II -> Tier III */
  upgradePowerReactorBuilding(buildingId: string, team: TeamIndex = PLAYER_TEAM): boolean {
    const b = this.buildings.find(
      (bld) =>
        bld.id === buildingId &&
        bld.team === team &&
        bld.isComplete &&
        bld.typeId === BuildingTypeId.PowerReactor,
    );
    if (!b) return false;

    const currentLevel = b.upgradeLevel ?? 1;
    if (currentLevel >= 3) {
      if (team === PLAYER_TEAM) {
        this.setStatusBanner('โรงไฟฟ้านิวเคลียร์นี้อัปเกรดถึงระดับสูงสุด (Tier III) แล้ว', 2.4);
      }
      return false;
    }

    const nextLevel = (currentLevel + 1) as 2 | 3;
    const tier = POWER_REACTOR_UPGRADE_TIERS[nextLevel - 1];
    const econ = this.getEconomy(team);
    if (econ.credits < tier.creditCost || econ.crystals < tier.crystalCost) {
      if (team === PLAYER_TEAM) {
        this.setStatusBanner(
          `ทรัพยากรไม่เพียงพอสำหรับอัปเกรด ${tier.nameTh} (ต้องการ ${tier.creditCost} เครดิต / ${tier.crystalCost} แร่)`,
          2.8,
        );
      }
      return false;
    }

    econ.credits -= tier.creditCost;
    econ.crystals -= tier.crystalCost;
    b.upgradeLevel = nextLevel;

    const factionSpec = FACTION_REACTOR_IDENTITIES[b.factionId];
    const extraHp = tier.hpBonus + (factionSpec?.buildingHpBonusPerTier ?? 0);
    b.maxHp += extraHp;
    b.hp = Math.min(b.maxHp, b.hp + extraHp);

    // IronLegion Omega Fusion Core reinforces all friendly structures when upgraded
    if (factionSpec && factionSpec.buildingHpBonusPerTier > 0) {
      for (const allyB of this.buildings) {
        if (allyB.team === team && allyB.id !== b.id && allyB.isComplete) {
          allyB.maxHp += Math.round(factionSpec.buildingHpBonusPerTier * 0.4);
          allyB.hp = Math.min(allyB.maxHp, allyB.hp + Math.round(factionSpec.buildingHpBonusPerTier * 0.4));
        }
      }
    }

    this.recomputeEnergyForTeam(team);

    if (team === PLAYER_TEAM) {
      this.setStatusBanner(
        `อัปเกรด ${factionSpec.nameTh} เป็น Tier ${nextLevel} สำเร็จ! (+${tier.bonusPowerMw} MW · สำรอง +${tier.bonusStorage})`,
        3.6,
      );
    }

    this.emit({
      type: 'building_upgraded',
      buildingId: b.id,
      typeId: b.typeId,
      level: nextLevel,
      team,
      col: b.col + b.widthTiles * 0.5,
      row: b.row + b.heightTiles * 0.5,
    });
    return true;
  }

  /** Activate NUCLEUS Overload tactical super weapon: boosts allied weapon damage +35% & rapid shield regen */
  activateNucleusOverload(team: TeamIndex = PLAYER_TEAM): boolean {
    const cfg = SUPER_WEAPON_CONFIGS.nucleus;
    const cdKey = 'sw_nucleus';
    const cdMap = this.abilityCooldowns[team];
    const cd = cdMap?.get(cdKey) ?? 0;
    if (cd > 0.05) {
      if (team === PLAYER_TEAM) {
        this.setStatusBanner(`NUCLEUS กำลังคูลดาวน์ (${Math.ceil(cd)} วินาที)`, 2.2);
      }
      return false;
    }

    const econ = this.getEconomy(team);
    const hasCore = this.buildings.some(
      (b) => b.team === team && b.isComplete && b.typeId === BuildingTypeId.CommandCore,
    );
    if (!hasCore) return false;
    if (econ.lowPower) {
      if (team === PLAYER_TEAM) {
        this.setStatusBanner('พลังงานไฟฟ้าไม่เพียงพอสำหรับเปิดใช้งาน NUCLEUS Overload!', 2.8);
      }
      return false;
    }
    if (econ.credits < cfg.creditCost || econ.quantumCores < cfg.quantumCoreCost) {
      if (team === PLAYER_TEAM) {
        this.setStatusBanner(
          `ทรัพยากรไม่พอสำหรับ NUCLEUS (ต้องการ ${cfg.creditCost} CR + ${cfg.quantumCoreCost} QC)`,
          2.8,
        );
      }
      return false;
    }

    econ.credits -= cfg.creditCost;
    econ.quantumCores -= cfg.quantumCoreCost;
    cdMap.set(cdKey, cfg.cooldownSeconds);

    const anchor =
      this.buildings.find((b) => b.team === team && b.typeId === BuildingTypeId.CommandCore) ??
      this.buildings.find((b) => b.team === team);
    const col = anchor ? anchor.col + anchor.widthTiles * 0.5 : this.map.cols * 0.5;
    const row = anchor ? anchor.row + anchor.heightTiles * 0.5 : this.map.rows * 0.5;

    this.activeZones.push({
      id: `zone_nuc_${Math.round(this.elapsedSeconds * 100)}_${this.activeZones.length}`,
      team,
      kind: 'nucleus_overload',
      col,
      row,
      radius: cfg.radiusTiles,
      remainingSeconds: cfg.durationSeconds,
      totalDuration: cfg.durationSeconds,
      colorNum: 0x22d3ee,
    });

    // Immediate shield surge on all friendly units
    for (const u of this.units) {
      if (u.team === team && u.maxShield > 0) {
        u.shield = Math.min(u.maxShield, u.shield + u.maxShield * 0.45);
      }
    }

    this.emit({
      type: 'tactical_ability_cast',
      abilityId: 'sw_nucleus',
      effectId: 'nucleus_overload',
      team,
      col,
      row,
      radius: cfg.radiusTiles,
      duration: cfg.durationSeconds,
      color: 0x22d3ee,
    });

    if (team === PLAYER_TEAM) {
      this.setStatusBanner(
        `เปิดใช้งาน NUCLEUS OVERLOAD! พลังโจมตีกองทัพ +35% และฟื้นฟูโล่พลังงาน ${cfg.durationSeconds} วินาที`,
        3.6,
      );
    }
    return true;
  }

  /** Activate Tactical RADAR scan at target coordinates: temporary Fog of War & stealth reveal */
  activateTacticalRadar(target: TileCoord, team: TeamIndex = PLAYER_TEAM): boolean {
    const cfg = SUPER_WEAPON_CONFIGS.radar;
    const cdKey = 'sw_radar';
    const cdMap = this.abilityCooldowns[team];
    const cd = cdMap?.get(cdKey) ?? 0;
    if (cd > 0.05) {
      if (team === PLAYER_TEAM) {
        this.setStatusBanner(`RADAR กำลังคูลดาวน์ (${Math.ceil(cd)} วินาที)`, 2.2);
      }
      return false;
    }

    const econ = this.getEconomy(team);
    if (econ.lowPower) {
      if (team === PLAYER_TEAM) {
        this.setStatusBanner('พลังงานไฟฟ้าไม่เพียงพอสำหรับส่งสัญญาณ RADAR!', 2.6);
      }
      return false;
    }
    if (econ.credits < cfg.creditCost) {
      if (team === PLAYER_TEAM) {
        this.setStatusBanner(`เครดิตไม่พอสำหรับ RADAR (ต้องการ ${cfg.creditCost} เครดิต)`, 2.6);
      }
      return false;
    }

    const col = Math.max(0, Math.min(this.map.cols - 1, Math.round(target.col)));
    const row = Math.max(0, Math.min(this.map.rows - 1, Math.round(target.row)));

    econ.credits -= cfg.creditCost;
    cdMap.set(cdKey, cfg.cooldownSeconds);

    this.activeZones.push({
      id: `zone_rad_${Math.round(this.elapsedSeconds * 100)}_${this.activeZones.length}`,
      team,
      kind: 'radar_reveal',
      col,
      row,
      radius: cfg.radiusTiles,
      remainingSeconds: cfg.durationSeconds,
      totalDuration: cfg.durationSeconds,
      colorNum: 0x34d399,
    });

    if (team === PLAYER_TEAM) {
      this.recomputeFogOfWar();
      this.setStatusBanner(
        `ส่งคลื่นเรดาร์สแกนพิกัด (${col}, ${row}) เปิดหมอกสงครามชั่วคราว ${cfg.durationSeconds} วินาที`,
        3.2,
      );
    }

    this.emit({
      type: 'tactical_ability_cast',
      abilityId: 'sw_radar',
      effectId: 'radar_reveal',
      team,
      col,
      row,
      radius: cfg.radiusTiles,
      duration: cfg.durationSeconds,
      color: 0x34d399,
    });
    return true;
  }

  private getNucleusOverloadRemaining(team: TeamIndex): number {
    let maxRem = 0;
    for (const z of this.activeZones) {
      if (z.team === team && z.kind === 'nucleus_overload' && z.remainingSeconds > maxRem) {
        maxRem = z.remainingSeconds;
      }
    }
    return maxRem;
  }

  getTacticalSuperWeaponStatuses(
    team: TeamIndex = PLAYER_TEAM,
  ): Record<'nuclear' | 'nucleus' | 'radar', TacticalSuperWeaponStatus> {
    const econ = this.getEconomy(team);
    const cdMap = this.abilityCooldowns[team];
    const factionId = this.teamInfos[team]?.factionId ?? FactionId.NovaAlliance;
    const nukeSpec = FACTION_NUCLEAR_WEAPONS[factionId];
    const nukeBuilt = this.hasNuclearBuilding(team);
    const nukeReady = this.isSuperweaponReady(team);
    const nukeCharge = this.getSuperweaponCharge(team);
    const nukeAfford = this.canAffordNuclearWeapon(team);
    const nukeTotal = nukeSpec?.chargeSeconds ?? SUPERWEAPON_CHARGE_SECONDS;

    let nuclearState: TacticalSuperWeaponStatus['state'] = 'ready';
    let nuclearReason: string | undefined;
    if (!nukeBuilt) {
      nuclearState = 'disabled';
      nuclearReason = `ต้องสร้าง ${BUILDING_TEMPLATES[nukeSpec.buildingTypeId].shortName}`;
    } else if (!nukeReady) {
      nuclearState = 'cooldown';
      nuclearReason = `กำลังชาร์จ ${Math.round(nukeCharge * 100)}%`;
    } else if (econ.lowPower || !nukeAfford) {
      nuclearState = 'insufficient_energy';
      nuclearReason = econ.lowPower
        ? 'พลังงานไฟฟ้าไม่พอ'
        : `ต้องการ ${nukeSpec.quantumCoreCost} QC + ${nukeSpec.nuclearCrystalCost} Crystal`;
    }

    const nucCfg = SUPER_WEAPON_CONFIGS.nucleus;
    const nucCd = cdMap?.get('sw_nucleus') ?? 0;
    const hasCmd = this.buildings.some(
      (b) => b.team === team && b.isComplete && b.typeId === BuildingTypeId.CommandCore,
    );
    let nucleusState: TacticalSuperWeaponStatus['state'] = 'ready';
    let nucleusReason: string | undefined;
    if (!hasCmd) {
      nucleusState = 'disabled';
      nucleusReason = 'ต้องมีศูนย์บัญชาการ';
    } else if (nucCd > 0.05) {
      nucleusState = 'cooldown';
      nucleusReason = `คูลดาวน์ ${Math.ceil(nucCd)}s`;
    } else if (econ.lowPower || econ.credits < nucCfg.creditCost || econ.quantumCores < nucCfg.quantumCoreCost) {
      nucleusState = 'insufficient_energy';
      nucleusReason = econ.lowPower
        ? 'พลังงานไฟฟ้าไม่พอ'
        : `ต้องการ ${nucCfg.creditCost} CR + ${nucCfg.quantumCoreCost} QC`;
    }

    const radCfg = SUPER_WEAPON_CONFIGS.radar;
    const radCd = cdMap?.get('sw_radar') ?? 0;
    let radarState: TacticalSuperWeaponStatus['state'] = 'ready';
    let radarReason: string | undefined;
    if (!hasCmd) {
      radarState = 'disabled';
      radarReason = 'ต้องมีศูนย์บัญชาการ';
    } else if (radCd > 0.05) {
      radarState = 'cooldown';
      radarReason = `คูลดาวน์ ${Math.ceil(radCd)}s`;
    } else if (econ.lowPower || econ.credits < radCfg.creditCost) {
      radarState = 'insufficient_energy';
      radarReason = econ.lowPower ? 'พลังงานไฟฟ้าไม่พอ' : `ต้องการ ${radCfg.creditCost} CR`;
    }

    let radarActiveRem = 0;
    for (const z of this.activeZones) {
      if (z.team === team && z.kind === 'radar_reveal' && z.remainingSeconds > radarActiveRem) {
        radarActiveRem = z.remainingSeconds;
      }
    }

    return {
      nuclear: {
        id: 'nuclear',
        state: nuclearState,
        cooldownRemaining: nukeBuilt && !nukeReady ? Math.max(0, (1 - nukeCharge) * nukeTotal) : 0,
        cooldownTotal: nukeTotal,
        chargePct: nukeCharge,
        creditCost: 0,
        quantumCoreCost: nukeSpec?.quantumCoreCost ?? 60,
        activeRemaining: 0,
        reasonTh: nuclearReason,
      },
      nucleus: {
        id: 'nucleus',
        state: nucleusState,
        cooldownRemaining: nucCd,
        cooldownTotal: nucCfg.cooldownSeconds,
        chargePct: nucCd > 0 ? Math.max(0, 1 - nucCd / nucCfg.cooldownSeconds) : 1,
        creditCost: nucCfg.creditCost,
        quantumCoreCost: nucCfg.quantumCoreCost,
        activeRemaining: this.getNucleusOverloadRemaining(team),
        reasonTh: nucleusReason,
      },
      radar: {
        id: 'radar',
        state: radarState,
        cooldownRemaining: radCd,
        cooldownTotal: radCfg.cooldownSeconds,
        chargePct: radCd > 0 ? Math.max(0, 1 - radCd / radCfg.cooldownSeconds) : 1,
        creditCost: radCfg.creditCost,
        quantumCoreCost: radCfg.quantumCoreCost,
        activeRemaining: radarActiveRem,
        reasonTh: radarReason,
      },
    };
  }

  private updateTacticalSystems(dt: number): void {
    // Tick ability cooldowns
    for (const cdMap of this.abilityCooldowns) {
      for (const [abilityId, remaining] of cdMap.entries()) {
        if (remaining > 0) {
          const next = Math.max(0, remaining - dt);
          if (next <= 0) cdMap.delete(abilityId);
          else cdMap.set(abilityId, next);
        }
      }
    }

    // Tick active tactical zones
    let zonesChanged = false;
    for (let i = this.activeZones.length - 1; i >= 0; i--) {
      const z = this.activeZones[i];
      z.remainingSeconds -= dt;

      if (z.kind === 'shield_dome') {
        for (const u of this.units) {
          if (u.team !== z.team) continue;
          if (Math.hypot(u.col - z.col, u.row - z.row) <= z.radius) {
            u.hp = Math.min(u.maxHp, u.hp + 20 * dt);
            if (u.maxShield > 0) {
              u.shield = Math.min(u.maxShield, u.shield + 26 * dt);
            }
          }
        }
      } else if (z.kind === 'ecm_jam') {
        for (const u of this.units) {
          if (u.team === z.team) continue;
          if (Math.hypot(u.col - z.col, u.row - z.row) <= z.radius) {
            u.empDebuffRemaining = Math.max(u.empDebuffRemaining, 0.75);
          }
        }
      } else if (z.kind === 'nucleus_overload') {
        for (const u of this.units) {
          if (u.team !== z.team) continue;
          if (u.maxShield > 0) {
            u.shield = Math.min(u.maxShield, u.shield + 18 * dt);
          } else {
            u.hp = Math.min(u.maxHp, u.hp + 6 * dt);
          }
        }
      }

      if (z.remainingSeconds <= 0) {
        this.activeZones.splice(i, 1);
        zonesChanged = true;
      }
    }

    if (zonesChanged) {
      this.recomputeFogOfWar();
    }
  }

  private isProtectedByShieldDome(team: TeamIndex, col: number, row: number): boolean {
    return this.activeZones.some(
      (z) =>
        z.kind === 'shield_dome' &&
        z.team === team &&
        Math.hypot(col - z.col, row - z.row) <= z.radius,
    );
  }

  // ==================== SELECTION & ORDERS ====================

  getSelectedUnitIds(): string[] {
    return this.units.filter((u) => u.selected).map((u) => u.id);
  }

  getSelectedBuildingId(): string | null {
    return this.buildings.find((b) => b.selected)?.id ?? null;
  }

  selectUnits(unitIds: string[], additive = false): void {
    const idSet = new Set(unitIds);
    this.inspectedEnemyUnitId = null;
    this.inspectedEnemyBuildingId = null;
    if (!additive) {
      for (const b of this.buildings) b.selected = false;
    }
    for (const u of this.units) {
      if (u.team !== PLAYER_TEAM) {
        u.selected = false;
        continue;
      }
      u.selected = additive ? u.selected || idSet.has(u.id) : idSet.has(u.id);
    }
    this.emit({
      type: 'selection_changed',
      selectedIds: this.getSelectedUnitIds(),
      selectedBuildingId: this.getSelectedBuildingId(),
    });
  }

  selectBuilding(buildingId: string | null): void {
    this.inspectedEnemyUnitId = null;
    this.inspectedEnemyBuildingId = null;
    for (const u of this.units) u.selected = false;
    for (const b of this.buildings) {
      b.selected = b.id === buildingId && b.team === PLAYER_TEAM;
    }
    this.emit({
      type: 'selection_changed',
      selectedIds: [],
      selectedBuildingId: this.getSelectedBuildingId(),
    });
  }

  inspectEnemyUnit(unitId: string | null): boolean {
    if (!unitId) {
      this.inspectedEnemyUnitId = null;
      this.emit({
        type: 'selection_changed',
        selectedIds: this.getSelectedUnitIds(),
        selectedBuildingId: this.getSelectedBuildingId(),
      });
      return true;
    }
    const target = this.units.find((u) => u.id === unitId && u.team !== PLAYER_TEAM);
    if (!target) return false;
    for (const u of this.units) u.selected = false;
    for (const b of this.buildings) b.selected = false;
    this.inspectedEnemyBuildingId = null;
    this.inspectedEnemyUnitId = target.id;
    this.emit({ type: 'selection_changed', selectedIds: [], selectedBuildingId: null });
    return true;
  }

  inspectEnemyBuilding(buildingId: string | null): boolean {
    if (!buildingId) {
      this.inspectedEnemyBuildingId = null;
      this.emit({
        type: 'selection_changed',
        selectedIds: this.getSelectedUnitIds(),
        selectedBuildingId: this.getSelectedBuildingId(),
      });
      return true;
    }
    const target = this.buildings.find((b) => b.id === buildingId && b.team !== PLAYER_TEAM);
    if (!target) return false;
    for (const u of this.units) u.selected = false;
    for (const b of this.buildings) b.selected = false;
    this.inspectedEnemyUnitId = null;
    this.inspectedEnemyBuildingId = target.id;
    this.emit({ type: 'selection_changed', selectedIds: [], selectedBuildingId: null });
    return true;
  }

  getInspectedEnemyUnitId(): string | null {
    return this.inspectedEnemyUnitId;
  }

  getInspectedEnemyBuildingId(): string | null {
    return this.inspectedEnemyBuildingId;
  }

  clearSelection(): void {
    this.inspectedEnemyUnitId = null;
    this.inspectedEnemyBuildingId = null;
    for (const u of this.units) u.selected = false;
    for (const b of this.buildings) b.selected = false;
    this.emit({ type: 'selection_changed', selectedIds: [], selectedBuildingId: null });
  }

  selectAllUnitsByClass(classId: UnitClassId): void {
    const ids = this.units
      .filter((u) => u.team === PLAYER_TEAM && u.classId === classId)
      .map((u) => u.id);
    this.selectUnits(ids, false);
  }

  assignControlGroup(group: number): void {
    const selectedIds = this.getSelectedUnitIds();
    if (selectedIds.length === 0) return;
    for (const u of this.units) {
      if (u.team !== PLAYER_TEAM) continue;
      if (u.controlGroup === group) u.controlGroup = null;
      if (u.selected) u.controlGroup = group;
    }
    this.emit({ type: 'control_group_assigned', group, unitIds: selectedIds });
  }

  recallControlGroup(group: number): string[] {
    const ids = this.units
      .filter((u) => u.team === PLAYER_TEAM && u.controlGroup === group)
      .map((u) => u.id);
    if (ids.length > 0) {
      this.selectUnits(ids, false);
      this.emit({ type: 'control_group_recalled', group, unitIds: ids });
    }
    return ids;
  }

  setHoveredUnit(unitId: string | null): void {
    this.hoveredUnitId = unitId;
  }

  setHoveredBuilding(buildingId: string | null): void {
    this.hoveredBuildingId = buildingId;
  }

  setHoveredTile(tile: TileCoord | null): void {
    this.hoveredTile = tile;
  }

  setSelectedUnitsStance(stance: UnitStance): void {
    for (const u of this.units) {
      if (u.selected && u.team === PLAYER_TEAM) {
        u.stance = stance;
        if (stance === UnitStance.HoldFire) {
          u.targetEntityId = null;
        }
      }
    }
  }

  stopSelectedUnits(): void {
    const stopped: string[] = [];
    for (const u of this.units) {
      if (u.selected && u.team === PLAYER_TEAM) {
        u.path = [];
        u.targetEntityId = null;
        u.attackMoveGoal = null;
        u.status = UnitOrderStatus.Idle;
        stopped.push(u.id);
      }
    }
    if (stopped.length > 0) {
      this.emit({ type: 'units_stopped', unitIds: stopped });
    }
  }

  getFormation(): FormationType {
    return this.activeFormation;
  }

  setFormation(formation: FormationType): void {
    this.activeFormation = formation;
    const selected = this.units.filter((u) => u.selected && u.team === PLAYER_TEAM);
    for (const u of selected) {
      u.formation = formation;
    }
    this.setStatusBanner(
      `จัดรูปขบวน: ${FORMATION_SPECS[formation].labelTh} (${FORMATION_SPECS[formation].bonusTh})`,
      2.6,
    );
  }

  /**
   * Tactical Logistics Resupply: dispatches selected units to nearest friendly supply depot
   * or performs immediate field resupply if already near base / with tactical supply drop.
   */
  orderSelectedUnitsResupply(): boolean {
    const selected = this.units.filter((u) => u.selected && u.team === PLAYER_TEAM);
    if (selected.length === 0) return false;

    const supplyBuildings = this.buildings.filter(
      (b) =>
        b.team === PLAYER_TEAM &&
        b.isComplete &&
        (b.typeId === BuildingTypeId.CommandCore ||
          b.typeId === BuildingTypeId.CrystalRefinery ||
          b.typeId === BuildingTypeId.Barracks ||
          b.typeId === BuildingTypeId.WarFactory ||
          b.typeId === BuildingTypeId.Airfield),
    );
    if (supplyBuildings.length === 0) return false;

    let centroidCol = 0;
    let centroidRow = 0;
    for (const u of selected) {
      centroidCol += u.col;
      centroidRow += u.row;
    }
    centroidCol /= selected.length;
    centroidRow /= selected.length;

    let bestDepot = supplyBuildings[0];
    let bestDist = Infinity;
    for (const b of supplyBuildings) {
      const bc = b.col + b.widthTiles * 0.5;
      const br = b.row + b.heightTiles * 0.5;
      const d = Math.hypot(bc - centroidCol, br - centroidRow);
      if (d < bestDist) {
        bestDist = d;
        bestDepot = b;
      }
    }

    const depotTarget: TileCoord = {
      col: Math.round(bestDepot.col + bestDepot.widthTiles * 0.5),
      row: Math.round(bestDepot.row + bestDepot.heightTiles + 1),
    };
    for (const u of selected) {
      u.isResupplying = true;
    }
    this.orderUnitsMove(
      selected.map((u) => u.id),
      depotTarget,
      false,
    );
    this.setStatusBanner(
      `สั่งถอนกำลังเติมกระสุนและเชื้อเพลิงที่ ${BUILDING_TEMPLATES[bestDepot.typeId].shortName}`,
      2.6,
    );
    return true;
  }

  orderSelectedUnitsMove(target: TileCoord, queued = false): boolean {
    const selected = this.units.filter((u) => u.selected && u.team === PLAYER_TEAM);
    if (selected.length === 0) return false;
    return this.orderUnitsMove(
      selected.map((u) => u.id),
      target,
      queued,
    );
  }

  orderUnitsMove(unitIds: string[], target: TileCoord, queued = false): boolean {
    const targetsUnits = this.units.filter((u) => unitIds.includes(u.id));
    if (targetsUnits.length === 0) return false;

    const tile = getTileAt(this.map, Math.round(target.col), Math.round(target.row));
    const groundUnits = targetsUnits.filter((u) => !UNIT_TEMPLATES[u.classId].isAircraft);
    const airUnits = targetsUnits.filter((u) => UNIT_TEMPLATES[u.classId].isAircraft);

    // Compute squad march heading so Line & Wedge formations face the move vector
    let avgCol = 0;
    let avgRow = 0;
    for (const u of targetsUnits) {
      avgCol += u.col;
      avgRow += u.row;
    }
    avgCol /= targetsUnits.length;
    avgRow /= targetsUnits.length;
    const headingRad = Math.atan2(target.row - avgRow, target.col - avgCol);
    const formation = targetsUnits.some((u) => u.team === PLAYER_TEAM)
      ? this.activeFormation
      : FormationType.Box;

    const groundTeam = groundUnits[0]?.team;
    const groundSlots = computeFormationTargets(
      this.map,
      target,
      groundUnits.length,
      false,
      formation,
      headingRad,
      groundTeam,
    );
    const airSlots = computeFormationTargets(
      this.map,
      target,
      airUnits.length,
      true,
      formation,
      headingRad,
    );

    let anyValid = false;

    groundUnits.forEach((u, idx) => {
      const dest = groundSlots[idx] ?? groundSlots[0];
      if (!dest) return;
      const start =
        queued && u.path.length > 0 ? u.path[u.path.length - 1] : { col: u.col, row: u.row };
      const path = findTilePath(this.map, start, dest, true, 7200, u.team);
      if (path.length === 0 && Math.hypot(u.col - dest.col, u.row - dest.row) > 0.6) return;

      anyValid = true;
      u.formation = formation;
      u.targetEntityId = null;
      u.attackMoveGoal = null;
      if (UNIT_TEMPLATES[u.classId].isHarvester && tile?.type === TileType.Crystal) {
        u.harvestTarget = { col: tile.col, row: tile.row };
        u.status = UnitOrderStatus.Harvesting;
      } else {
        u.status = UnitOrderStatus.Moving;
      }
      u.path = queued ? [...u.path, ...path] : path;
    });

    airUnits.forEach((u, idx) => {
      const dest = airSlots[idx] ?? target;
      anyValid = true;
      u.formation = formation;
      u.targetEntityId = null;
      u.attackMoveGoal = null;
      u.status = UnitOrderStatus.Moving;
      u.path = queued ? [...u.path, dest] : [dest];
    });

    if (targetsUnits.some((u) => u.team === PLAYER_TEAM)) {
      this.lastCommand = {
        id: ++this.commandCounter,
        col: target.col,
        row: target.row,
        timestamp: this.elapsedSeconds,
        valid: anyValid,
        queued,
        kind: 'move',
      };
      this.emit({
        type: 'move_ordered',
        unitIds: targetsUnits.map((u) => u.id),
        target,
        valid: anyValid,
        queued,
        kind: 'move',
      });
    }

    return anyValid;
  }

  orderSelectedUnitsAttackEntity(targetEntityId: string): boolean {
    const selected = this.units.filter(
      (u) => u.selected && u.team === PLAYER_TEAM && UNIT_TEMPLATES[u.classId].damage > 0,
    );
    if (selected.length === 0) return false;

    const targetPos = this.getEntityPosition(targetEntityId);
    if (!targetPos) return false;

    for (const u of selected) {
      u.targetEntityId = targetEntityId;
      u.attackMoveGoal = null;
      u.status = UnitOrderStatus.Attacking;
      const dist = Math.hypot(u.col - targetPos.col, u.row - targetPos.row);
      if (dist > UNIT_TEMPLATES[u.classId].attackRange * 0.9) {
        u.path = UNIT_TEMPLATES[u.classId].isAircraft
          ? [targetPos]
          : findTilePath(this.map, { col: u.col, row: u.row }, targetPos, true, 7200, u.team);
      } else {
        u.path = [];
      }
    }

    this.lastCommand = {
      id: ++this.commandCounter,
      col: targetPos.col,
      row: targetPos.row,
      timestamp: this.elapsedSeconds,
      valid: true,
      queued: false,
      kind: 'attack',
    };
    this.emit({
      type: 'move_ordered',
      unitIds: selected.map((u) => u.id),
      target: targetPos,
      valid: true,
      queued: false,
      kind: 'attack',
    });
    return true;
  }

  orderSelectedUnitsAttackMove(target: TileCoord): boolean {
    const ids = this.units
      .filter((u) => u.selected && u.team === PLAYER_TEAM)
      .map((u) => u.id);
    if (ids.length === 0) return false;
    return this.orderUnitsAttackMove(ids, target, PLAYER_TEAM);
  }

  orderUnitsAttackMove(unitIds: string[], target: TileCoord, team: TeamIndex): boolean {
    const units = this.units.filter((u) => unitIds.includes(u.id) && u.team === team);
    if (units.length === 0) return false;

    const groundUnits = units.filter((u) => !UNIT_TEMPLATES[u.classId].isAircraft);
    const airUnits = units.filter((u) => UNIT_TEMPLATES[u.classId].isAircraft);
    let avgCol = 0;
    let avgRow = 0;
    for (const u of units) {
      avgCol += u.col;
      avgRow += u.row;
    }
    avgCol /= units.length;
    avgRow /= units.length;
    const headingRad = Math.atan2(target.row - avgRow, target.col - avgCol);
    const formation = team === PLAYER_TEAM ? this.activeFormation : FormationType.Wedge;

    const groundSlots = computeFormationTargets(
      this.map,
      target,
      groundUnits.length,
      false,
      formation,
      headingRad,
      team,
    );
    const airSlots = computeFormationTargets(
      this.map,
      target,
      airUnits.length,
      true,
      formation,
      headingRad,
    );

    groundUnits.forEach((u, idx) => {
      const dest = groundSlots[idx] ?? groundSlots[0];
      if (!dest) return;
      u.formation = formation;
      u.attackMoveGoal = dest;
      u.targetEntityId = null;
      u.status = UnitOrderStatus.AttackMoving;
      u.path = findTilePath(this.map, { col: u.col, row: u.row }, dest, true, 7200, u.team);
    });

    airUnits.forEach((u, idx) => {
      const dest = airSlots[idx] ?? target;
      u.formation = formation;
      u.attackMoveGoal = dest;
      u.targetEntityId = null;
      u.status = UnitOrderStatus.AttackMoving;
      u.path = [dest];
    });

    if (team === PLAYER_TEAM) {
      this.lastCommand = {
        id: ++this.commandCounter,
        col: target.col,
        row: target.row,
        timestamp: this.elapsedSeconds,
        valid: true,
        queued: false,
        kind: 'attack',
      };
      this.emit({
        type: 'move_ordered',
        unitIds: units.map((u) => u.id),
        target,
        valid: true,
        queued: false,
        kind: 'attack',
      });
    }
    return true;
  }

  // ==================== MAIN SIMULATION TICK ====================

  step(rawDt: number): void {
    if (this.paused || this.outcome !== MatchOutcome.Ongoing) {
      return;
    }
    if (!Number.isFinite(rawDt) || rawDt <= 0) {
      return;
    }

    const dt = Math.min(rawDt, 0.1);
    this.elapsedSeconds += dt;
    if (!this.environmentLocked) {
      this.dayNightCycleSeconds =
        (this.dayNightCycleSeconds + dt * this.dayNightSpeedMultiplier) %
        FULL_DAY_NIGHT_CYCLE_SECONDS;
    }

    this.updateWeather(dt);

    if (this.statusBannerTimer > 0) {
      this.statusBannerTimer -= dt;
      if (this.statusBannerTimer <= 0) {
        this.statusBanner = null;
      }
    }

    this.updateBuildings(dt);
    this.updateTacticalSystems(dt);
    this.updateProductionQueues(dt);
    this.updateResearch(dt);
    this.updateUnits(dt);
    this.aiController.update(dt);

    this.fogAccum += dt;
    if (this.fogAccum >= 0.18) {
      this.fogAccum = 0;
      this.recomputeFogOfWar();
    }

    this.checkMatchOutcome();
  }

  private updateBuildings(dt: number): void {
    // Passive team credit/crystal income & dynamic Power Grid capacitor update
    for (let t = 0; t < this.economies.length; t++) {
      const teamEcon = this.economies[t];
      if (!teamEcon) continue;

      if (!teamEcon.lowPower) {
        const bns = this.getTeamAggregateBonuses(t);
        if (bns.passiveCreditsPerSec > 0) {
          teamEcon.credits += bns.passiveCreditsPerSec * dt;
        }
        if (bns.passiveCrystalsPerSec > 0) {
          teamEcon.crystals += bns.passiveCrystalsPerSec * dt;
        }
      }

      // Always update dynamic reserve Power Grid capacitor storage even when recovering from lowPower
      const grid = teamEcon.powerGrid;
      if (grid) {
        const curStorage = this.powerStorageByTeam[t] ?? grid.storage;
        const deltaStorage =
          grid.balance >= 0
            ? Math.max(4, grid.balance * 0.55) * dt
            : grid.balance * 0.85 * dt;
        const nextStorage = Math.max(0, Math.min(grid.storageMax, curStorage + deltaStorage));
        this.powerStorageByTeam[t] = nextStorage;
        const wasDeficit = grid.isDeficit;
        const updatedGrid = computePowerGridState({
          generated: grid.generated,
          consumed: grid.consumed,
          storage: nextStorage,
          storageMax: grid.storageMax,
          reactorCount: grid.reactorCount,
          maxReactorTier: grid.maxReactorTier,
          researchBonusPct: grid.researchBonusPct,
          shieldRegenBonusPct: grid.shieldRegenBonusPct,
        });
        teamEcon.powerGrid = updatedGrid;
        teamEcon.lowPower = updatedGrid.isDeficit;
        if (!wasDeficit && updatedGrid.isDeficit && t === PLAYER_TEAM) {
          this.setStatusBanner('คำเตือน: พลังงานไฟฟ้าไม่เพียงพอ! กำลังผลิตและก่อสร้างลดลง -50%', 3.6);
        }
      }
    }

    for (const b of this.buildings) {
      const tpl = BUILDING_TEMPLATES[b.typeId];
      const econ = this.getEconomy(b.team);
      const bonuses = this.getTeamAggregateBonuses(b.team);
      const grid = econ.powerGrid;

      // Construction progress (driven by 5-Level Power Grid construction multiplier: 0.5x .. 1.3x)
      if (!b.isComplete) {
        const basePowerFactor = grid?.constructionMultiplier ?? (econ.lowPower ? 0.5 : 1.0);
        const powerFactor =
          b.typeId === BuildingTypeId.PowerReactor ? Math.max(1.0, basePowerFactor) : basePowerFactor;
        const buildSpeed = 1 + bonuses.buildSpeedPct;
        const delta = (dt * powerFactor * buildSpeed) / Math.max(0.1, tpl.buildTime);
        b.buildProgress = Math.min(1, b.buildProgress + delta);
        b.hp = Math.min(b.maxHp, b.hp + b.maxHp * 0.75 * delta);
        if (b.buildProgress >= 1) {
          b.isComplete = true;
          b.hp = b.maxHp;
          this.onBuildingCompleted(b);
        }
        continue;
      }

      // Active Repair Mode restoration (scales with 5-Level Power Grid repair multiplier: 0.6x .. 1.3x)
      if (b.isRepairing) {
        if (b.hp >= b.maxHp - 0.01) {
          b.hp = b.maxHp;
          b.isRepairing = false;
        } else {
          const repairPowerMult = grid?.repairMultiplier ?? (econ.lowPower ? 0.6 : 1.0);
          const repairRate = REPAIR_BUILDING_HP_PER_SEC * repairPowerMult;
          const wantedHp = Math.min(b.maxHp - b.hp, repairRate * dt);
          const baseCost = Math.max(400, tpl.creditCost) * BUILDING_REPAIR_COST_RATIO;
          const costPerHp = baseCost / Math.max(1, b.maxHp);
          const neededCredits = wantedHp * costPerHp;

          if (econ.credits >= neededCredits) {
            econ.credits -= neededCredits;
            b.hp = Math.min(b.maxHp, b.hp + wantedHp);
          } else if (econ.credits > 0.05) {
            const affordableHp = econ.credits / Math.max(0.0001, costPerHp);
            econ.credits = 0;
            b.hp = Math.min(b.maxHp, b.hp + affordableHp);
            b.isRepairing = false;
            if (b.team === PLAYER_TEAM) {
              this.setStatusBanner('เครดิตไม่เพียงพอ! หยุดการซ่อมแซมชั่วคราว', 2.6);
            }
          } else {
            b.isRepairing = false;
            if (b.team === PLAYER_TEAM) {
              this.setStatusBanner('เครดิตไม่เพียงพอ! หยุดการซ่อมแซมชั่วคราว', 2.6);
            }
          }

          if (b.hp >= b.maxHp - 0.05) {
            b.hp = b.maxHp;
            b.isRepairing = false;
            if (b.team === PLAYER_TEAM) {
              this.setStatusBanner(`ซ่อมแซม ${tpl.name} เสร็จสมบูรณ์`, 2.4);
            }
            this.emit({
              type: 'repair_completed',
              entityId: b.id,
              entityKind: 'building',
              col: b.col + b.widthTiles * 0.5,
              row: b.row + b.heightTiles * 0.5,
              team: b.team,
            });
          }
        }
      }

      // Hardcore Scarce Strategic Resource Generation (minimal realistic trickle; harvesting is essential)
      if (!econ.lowPower) {
        if (b.typeId === BuildingTypeId.CrystalRefinery) {
          const refTier = REFINERY_UPGRADE_TIERS[(b.upgradeLevel ?? 1) - 1] ?? REFINERY_UPGRADE_TIERS[0];
          const pm = refTier.passiveYieldMultiplier;
          econ.alloy += 0.2 * pm * dt;
          econ.bioMass += 0.18 * pm * dt;
          econ.dataCores += 0.14 * pm * dt;
          if ((b.upgradeLevel ?? 1) >= 2) {
            econ.credits += (b.upgradeLevel === 3 ? 0.95 : 0.45) * dt;
          }
        } else if (b.typeId === BuildingTypeId.Barracks) {
          econ.bioMass += 0.12 * dt;
          econ.dataCores += 0.08 * dt;
        } else if (b.typeId === BuildingTypeId.CommandCore) {
          econ.quantumCores += 0.05 * dt;
          econ.bioMass += 0.08 * dt;
          econ.dataCores += 0.1 * dt;
        } else if (b.typeId === BuildingTypeId.ResearchLab) {
          econ.quantumCores += 0.12 * dt;
          econ.dataCores += 0.32 * dt;
        } else if (isNuclearCommandBuilding(b.typeId)) {
          econ.quantumCores += 0.14 * dt;
        } else if (tpl.isSpecialAbilityCenter) {
          econ.quantumCores += 0.1 * dt;
          econ.dataCores += 0.08 * dt;
        } else if (isMapControlBuilding(b.typeId)) {
          const lvl = b.upgradeLevel ?? 1;
          econ.dataCores += (0.09 + 0.05 * (lvl - 1)) * dt;
          econ.quantumCores += 0.05 * dt;
        }
      }

      // Nuclear Weapon & Superweapon charging across all 4 faction Nuclear Command Centers
      if (isNuclearCommandBuilding(b.typeId) && !econ.lowPower) {
        const prev = b.superweaponCharge;
        const swMult = 1 + bonuses.superweaponChargePct;
        const nukeSpec = FACTION_NUCLEAR_WEAPONS[b.factionId];
        const chargeTime = nukeSpec?.chargeSeconds ?? SUPERWEAPON_CHARGE_SECONDS;
        b.superweaponCharge = Math.min(
          1,
          b.superweaponCharge + (dt * swMult) / chargeTime,
        );
        if (prev < 1 && b.superweaponCharge >= 1 && b.team === PLAYER_TEAM) {
          this.setStatusBanner(
            `${nukeSpec.nameTh} ชาร์จพร้อมยิง 100%! กดปุ่มยิงนิวเคลียร์เพื่อเลือกพื้นที่เป้าหมาย`,
            5.5,
          );
        }
      }

      // Defense Tower & Artillery Turret combat
      if (tpl.attackRange > 0 && tpl.damage > 0 && !econ.lowPower) {
        b.attackCooldownRemaining = Math.max(0, b.attackCooldownRemaining - dt);
        if (b.attackCooldownRemaining <= 0) {
          const bc = b.col + b.widthTiles * 0.5;
          const br = b.row + b.heightTiles * 0.5;
          const effectiveTurretRange = tpl.attackRange + bonuses.turretRangeBonus;
          const target = this.findNearestHostileTarget(b.team, bc, br, effectiveTurretRange);
          if (target) {
            b.targetEntityId = target.id;
            const factionDmg = FACTIONS[b.factionId].bonuses.damageMultiplier;
            const weatherEnergyMult = tpl.splashRadius
              ? 1.0
              : this.getActiveWeatherModifiers().energyDamageMultiplier;
            const dmg =
              tpl.damage *
              factionDmg *
              (1 + bonuses.damagePct + bonuses.turretDamagePct) *
              weatherEnergyMult;
            const splash = tpl.splashRadius
              ? tpl.splashRadius + bonuses.splashBonus
              : 0;
            this.fireWeaponFromCoords(
              b.id,
              b.team,
              bc,
              br,
              target.col,
              target.row,
              target.id,
              dmg,
              tpl.splashRadius ? WeaponType.Explosive : WeaponType.Laser,
              splash,
              tpl.splashRadius ? 0xff7b29 : this.getTeamInfo(b.team).colorNum,
            );
            b.attackCooldownRemaining = tpl.attackCooldown / (1 + bonuses.fireRatePct);
          } else {
            b.targetEntityId = null;
          }
        }
      }
    }

    this.updateAutomaticGates(dt);
  }

  private onBuildingCompleted(b: BuildingState): void {
    this.invalidateTeamBonusCache(b.team);
    this.recomputeEnergyForTeam(b.team);
    const tpl = BUILDING_TEMPLATES[b.typeId];
    if (tpl.passiveBonus) {
      this.applyRetroactiveTeamBuffs(b.team, tpl.passiveBonus);
    }
    if (b.team === PLAYER_TEAM) {
      this.setStatusBanner(`ก่อสร้าง ${tpl.name} เสร็จสมบูรณ์`, 3.2);
      this.recomputeFogOfWar();
    }

    // Crystal Refinery spawns a free Neon Harvester!
    if (b.typeId === BuildingTypeId.CrystalRefinery) {
      const drop = findNearestWalkableTile(this.map, { col: b.col + 1, row: b.row + 2 }, 5);
      if (drop) {
        const harvester = this.spawnUnit(UnitClassId.NeonHarvester, b.team, drop.col, drop.row);
        harvester.homeRefineryId = b.id;
        this.assignHarvesterTask(harvester);
      }
    }

    this.emit({ type: 'building_complete', buildingId: b.id, typeId: b.typeId, team: b.team });
  }

  private updateProductionQueues(dt: number): void {
    for (let team = 0; team < this.productionQueues.length; team++) {
      const queue = this.productionQueues[team];
      if (!queue || queue.length === 0) continue;

      const econ = this.getEconomy(team);
      const current = queue[0];
      const currentTpl = UNIT_TEMPLATES[current.unitClassId];
      // Multi-Factory Speed Bonus + Tank Overclock Plant / Tech / Faction Research Production Boosts
      const matchingProducers = this.buildings.filter(
        (b) => b.team === team && b.typeId === currentTpl.producedBy && b.isComplete,
      );
      const multiFactoryBonus = 1 + Math.max(0, matchingProducers.length - 1) * 0.35;
      const bonuses = this.getTeamAggregateBonuses(team);
      let categoryProdBonus = 1.0;
      if (
        currentTpl.producedBy === BuildingTypeId.WarFactory ||
        currentTpl.producedBy === BuildingTypeId.MechAssembly
      ) {
        categoryProdBonus += bonuses.tankProdSpeedPct;
      } else if (currentTpl.producedBy === BuildingTypeId.Barracks) {
        categoryProdBonus += bonuses.infantryProdSpeedPct;
      } else if (
        currentTpl.producedBy === BuildingTypeId.Airfield ||
        currentTpl.producedBy === BuildingTypeId.DroneHangar ||
        currentTpl.producedBy === BuildingTypeId.NavalShipyard
      ) {
        categoryProdBonus += bonuses.airProdSpeedPct;
      }
      const powerProdMult = econ.powerGrid?.productionMultiplier ?? (econ.lowPower ? 0.5 : 1.0);
      const speedFactor = powerProdMult * multiFactoryBonus * categoryProdBonus;
      current.remainingTime -= dt * speedFactor;

      if (current.remainingTime <= 0) {
        queue.shift();
        const tpl = currentTpl;
        const producer = matchingProducers[0];
        if (producer) {
          const spawnTile =
            tpl.isAircraft || tpl.isNaval
              ? findNearestWalkableTile(
                  this.map,
                  { col: producer.col + 1, row: producer.row + producer.heightTiles },
                  6,
                ) ?? { col: producer.col + 1, row: producer.row + 1 }
              : findNearestWalkableTile(
                  this.map,
                  { col: producer.col + 1, row: producer.row + producer.heightTiles },
                  6,
                );
          if (spawnTile) {
            const unit = this.spawnUnit(current.unitClassId, team, spawnTile.col, spawnTile.row);
            if (tpl.isHarvester) {
              this.assignHarvesterTask(unit);
            } else {
              const rally = this.rallyPoints[team];
              if (rally) {
                this.orderUnitsAttackMove([unit.id], rally, team);
              }
            }
            if (team === PLAYER_TEAM) {
              this.stats.unitsProduced++;
              this.setStatusBanner(`ผลิต ${tpl.name} พร้อมปฏิบัติการ`, 2.4);
            }
            this.emit({
              type: 'unit_trained',
              unitId: unit.id,
              classId: current.unitClassId,
              team,
            });
          }
        }
      }
    }
  }

  private updateResearch(dt: number): void {
    for (let team = 0; team < this.activeResearch.length; team++) {
      const job = this.activeResearch[team];
      if (!job) continue;
      if (!this.hasCompletedBuilding(BuildingTypeId.ResearchLab, team)) continue;

      const econ = this.getEconomy(team);
      const bonuses = this.getTeamAggregateBonuses(team);
      const gridResearchBonus = econ.powerGrid?.researchBonusPct ?? 0;
      const gridPowerFactor = econ.powerGrid?.productionMultiplier ?? (econ.lowPower ? 0.5 : 1.0);
      const researchRate = gridPowerFactor * (1 + bonuses.researchSpeedPct + gridResearchBonus);
      job.remainingTime -= dt * researchRate;
      if (job.remainingTime <= 0) {
        this.activeResearch[team] = null;
        this.completedTechs[team].add(job.upgradeId);
        this.invalidateTeamBonusCache(team);
        const finishedTech = TECH_UPGRADES[job.upgradeId];
        this.applyRetroactiveTeamBuffs(team, finishedTech?.effects);
        if (team === PLAYER_TEAM) {
          this.setStatusBanner(`วิจัยสำเร็จ: ${finishedTech.name}!`, 4.0);
        }
        this.emit({ type: 'tech_completed', upgradeId: job.upgradeId, team });
      }
    }
  }

  private updateUnits(dt: number): void {
    for (const u of [...this.units]) {
      if (u.hp <= 0) continue;

      const tpl = UNIT_TEMPLATES[u.classId];
      const faction = FACTIONS[u.factionId];
      const bonuses = this.getTeamAggregateBonuses(u.team);

      const weatherMods = this.getActiveWeatherModifiers();

      // Track individual unit survival duration & periodic survival honor milestones
      const prevSurv = u.survivalTimeSec ?? 0;
      const nextSurv = prevSurv + dt;
      u.survivalTimeSec = nextSurv;
      if (
        u.team === PLAYER_TEAM &&
        Math.floor(prevSurv / 30) < Math.floor(nextSurv / 30) &&
        nextSurv >= 90
      ) {
        this.syncUnitMilitaryHonors(u, {
          eventId: `surv_${u.id}_${Math.floor(nextSurv / 30)}`,
          survivalTimeSec: nextSurv,
        });
      }

      // Passive faction + Veteran + Tech/Building + out-of-combat Honor regeneration
      const outOfCombat = u.shieldRechargeDelay <= 0.05 && u.status !== UnitOrderStatus.Attacking;
      const honorRegen = outOfCombat ? (u.honorBonuses?.outOfCombatRegenPerSec ?? 0) : 0;
      const totalRegen =
        faction.bonuses.regenPerSecond +
        VETERANCY_TIERS[u.rank].regenPerSec +
        bonuses.regenPerSec +
        honorRegen;
      if (totalRegen > 0 && u.hp < u.maxHp) {
        u.hp = Math.min(u.maxHp, u.hp + totalRegen * dt);
      }

      // Active Repair Mode restoration for mechanical vehicles & aircraft (consumes credits)
      if (u.isRepairing) {
        if (u.hp >= u.maxHp - 0.01) {
          u.hp = u.maxHp;
          u.isRepairing = false;
        } else {
          const econ = this.getEconomy(u.team);
          const wantedHp = Math.min(u.maxHp - u.hp, REPAIR_VEHICLE_HP_PER_SEC * dt);
          const baseCost = Math.max(250, tpl.creditCost) * VEHICLE_REPAIR_COST_RATIO;
          const costPerHp = baseCost / Math.max(1, u.maxHp);
          const neededCredits = wantedHp * costPerHp;

          if (econ.credits >= neededCredits) {
            econ.credits -= neededCredits;
            u.hp = Math.min(u.maxHp, u.hp + wantedHp);
          } else if (econ.credits > 0.05) {
            const affordableHp = econ.credits / Math.max(0.0001, costPerHp);
            econ.credits = 0;
            u.hp = Math.min(u.maxHp, u.hp + affordableHp);
            u.isRepairing = false;
            if (u.team === PLAYER_TEAM) {
              this.setStatusBanner('เครดิตไม่เพียงพอ! หยุดการซ่อมแซมชั่วคราว', 2.6);
            }
          } else {
            u.isRepairing = false;
            if (u.team === PLAYER_TEAM) {
              this.setStatusBanner('เครดิตไม่เพียงพอ! หยุดการซ่อมแซมชั่วคราว', 2.6);
            }
          }

          if (u.hp >= u.maxHp - 0.05) {
            u.hp = u.maxHp;
            u.isRepairing = false;
            if (u.team === PLAYER_TEAM) {
              this.setStatusBanner(`ซ่อมแซม ${tpl.name} เสร็จสมบูรณ์`, 2.4);
            }
            this.emit({
              type: 'repair_completed',
              entityId: u.id,
              entityKind: 'unit',
              col: u.col,
              row: u.row,
              team: u.team,
            });
          }
        }
      }

      // Dynamic Weather: Neon Acid Rain gently corrodes shields & exposed armor (down to 25% HP floor)
      if (weatherMods.acidCorrosionPerSec > 0 && this.weatherIntensity > 0.25) {
        const corrosion = weatherMods.acidCorrosionPerSec * this.weatherIntensity * dt;
        if (u.shield > 0) {
          u.shield = Math.max(0, u.shield - corrosion * 1.4);
        } else {
          const minSafeHp = u.maxHp * 0.25;
          if (u.hp > minSafeHp) {
            u.hp = Math.max(minSafeHp, u.hp - corrosion);
          }
        }
      }

      // Regenerating Energy Shields (impacted by Ion Storms / Acid Rain / Crystal Fog)
      if (u.shieldRechargeDelay > 0) {
        u.shieldRechargeDelay = Math.max(0, u.shieldRechargeDelay - dt);
      } else if (u.maxShield > 0 && u.shield < u.maxShield) {
        const factionShieldRate = u.factionId === FactionId.NovaAlliance ? 1.25 : 1.0;
        const recharge =
          tpl.shieldRechargeRate * factionShieldRate * weatherMods.shieldRechargeMultiplier * dt;
        u.shield = Math.min(u.maxShield, u.shield + recharge);
      }

      // Passive Bio-Regeneration (Xenothra Swarm bio-tech & Berserker)
      if (tpl.bioRegenPerSec && u.hp < u.maxHp) {
        u.hp = Math.min(u.maxHp, u.hp + tpl.bioRegenPerSec * dt);
      }

      // Support Aura: Medics, Engineers, Bio Healers, Repair Bots, Shield Guards & Tier 5 Commanders
      if (tpl.repairAuraRadius && (tpl.repairAuraHpPerSec || tpl.shieldAuraPerSec)) {
        const auraR = tpl.repairAuraRadius;
        for (const ally of this.units) {
          if (ally.team !== u.team || ally.hp <= 0 || ally.id === u.id) continue;
          const d = Math.hypot(ally.col - u.col, ally.row - u.row);
          if (d <= auraR) {
            if (tpl.repairAuraHpPerSec && ally.hp < ally.maxHp) {
              ally.hp = Math.min(ally.maxHp, ally.hp + tpl.repairAuraHpPerSec * dt);
            }
            if (tpl.shieldAuraPerSec && ally.maxShield > 0 && ally.shield < ally.maxShield) {
              ally.shield = Math.min(
                ally.maxShield,
                ally.shield + tpl.shieldAuraPerSec * weatherMods.shieldRechargeMultiplier * dt,
              );
            }
          }
        }
      }

      u.attackCooldownRemaining = Math.max(0, u.attackCooldownRemaining - dt);
      if (u.empDebuffRemaining > 0) {
        u.empDebuffRemaining = Math.max(0, u.empDebuffRemaining - dt);
      }

      // Hybrid Tactical Systems: Terrain Cover & High Ground + Logistics Resupply
      u.cover = this.computeUnitCover(u);
      this.updateUnitLogistics(u, dt);

      if (tpl.isHarvester) {
        this.updateHarvesterUnit(u, dt);
      } else {
        this.updateCombatUnit(u, dt);
      }

      this.moveUnitAlongPath(u, dt);
    }

    // Soft unit separation so units don't stack identically
    this.applyUnitSeparation(dt);
  }

  private computeUnitCover(u: UnitState): CoverLevel {
    const tpl = UNIT_TEMPLATES[u.classId];
    if (tpl.isAircraft || tpl.isNaval) return CoverLevel.None;

    const tile = getTileAt(this.map, Math.round(u.col), Math.round(u.row));
    if (!tile) return CoverLevel.None;

    // 1. High Ground advantage (elevated outpost / ridge flank)
    if (tile.type === TileType.OutpostPad || tile.elevation >= 1.25) {
      return CoverLevel.HighGround;
    }

    // 2. Heavy Fortified Cover: Craters (foxholes) or adjacent friendly fortifications/base structures
    if (tile.type === TileType.Crater) {
      return CoverLevel.Heavy;
    }
    for (const b of this.buildings) {
      if (b.team !== u.team || !b.isComplete) continue;
      const bc = b.col + b.widthTiles * 0.5;
      const br = b.row + b.heightTiles * 0.5;
      if (Math.hypot(u.col - bc, u.row - br) <= 3.6) {
        return CoverLevel.Heavy;
      }
    }

    // 3. Light Cover: Near boulders, ruins, trees, wreckage, crater rims, or supply crates
    for (const p of this.map.naturalProps) {
      if (p.kind === 'grass' || p.kind === 'water_reed' || p.kind === 'street_lamp') continue;
      if (Math.abs(p.col - u.col) <= 2.3 && Math.abs(p.row - u.row) <= 2.3) {
        return CoverLevel.Light;
      }
    }
    return CoverLevel.None;
  }

  private updateUnitLogistics(u: UnitState, dt: number): void {
    // Check if unit is within friendly supply depot or support aura range
    let nearSupply = false;
    for (const b of this.buildings) {
      if (b.team !== u.team || !b.isComplete) continue;
      const bc = b.col + b.widthTiles * 0.5;
      const br = b.row + b.heightTiles * 0.5;
      if (Math.hypot(u.col - bc, u.row - br) <= 8.0) {
        nearSupply = true;
        break;
      }
    }

    if (nearSupply) {
      if (u.maxAmmo > 0 && u.ammo < u.maxAmmo) {
        u.ammo = Math.min(u.maxAmmo, u.ammo + 9.5 * dt);
      }
      if (u.fuel < u.maxFuel) {
        u.fuel = Math.min(u.maxFuel, u.fuel + 24.0 * dt);
      }
      if (u.isResupplying && u.ammo >= u.maxAmmo - 0.1 && u.fuel >= u.maxFuel - 0.5) {
        u.isResupplying = false;
      }
    } else if (u.path.length === 0 && !u.targetEntityId) {
      // Gentle field recovery when stationary out of combat so units never stall permanently
      if (u.maxAmmo > 0 && u.ammo < u.maxAmmo) {
        u.ammo = Math.min(u.maxAmmo, u.ammo + 0.65 * dt);
      }
      if (u.fuel < u.maxFuel) {
        u.fuel = Math.min(u.maxFuel, u.fuel + 2.8 * dt);
      }
    }
  }

  private updateHarvesterUnit(u: UnitState, dt: number): void {
    const tpl = UNIT_TEMPLATES[u.classId];
    const capacity = tpl.harvestCapacity ?? 60;
    const factionBonus = FACTIONS[u.factionId].bonuses.harvestMultiplier;
    const techBonus = 1 + this.getTeamAggregateBonuses(u.team).harvestPct;

    if (u.status === UnitOrderStatus.Returning) {
      u.isLoadingOre = false;
      const ref = this.findNearestRefinery(u.team, u.col, u.row);
      if (!ref) {
        u.isUnloading = false;
        u.unloadProgress = 0;
        this.harvesterUnloadLedger.delete(u.id);
        u.status = UnitOrderStatus.Idle;
        return;
      }
      u.homeRefineryId = ref.id;
      const rc = ref.col + ref.widthTiles * 0.5;
      const rr = ref.row + ref.heightTiles * 0.5;
      const dist = Math.hypot(u.col - rc, u.row - rr);

      if (dist <= 2.35) {
        u.path = [];
        const econ = this.getEconomy(u.team);
        let ledger = this.harvesterUnloadLedger.get(u.id);
        if (!ledger) {
          const refTier =
            REFINERY_UPGRADE_TIERS[(ref.upgradeLevel ?? 1) - 1] ?? REFINERY_UPGRADE_TIERS[0];
          const refMult = refTier.harvestYieldMultiplier;
          // Hardcore scarce yields: ~69 CR, ~6 Crystals, ~10 Data Cores per full 60-ore load
          ledger = {
            targetCredits: Math.max(12, Math.round(u.cargo * 1.15 * factionBonus * techBonus * refMult)),
            targetCrystals: Math.max(2, Math.round(u.cargo * 0.1 * factionBonus * techBonus * refMult)),
            targetAlloy: Math.max(3, Math.round(u.cargo * 0.16 * factionBonus * techBonus * refMult)),
            deliveredCredits: 0,
            deliveredCrystals: 0,
            deliveredAlloy: 0,
          };
          this.harvesterUnloadLedger.set(u.id, ledger);
          u.unloadProgress = 0;
        }

        // Progressive 3D hydraulic dump bed unloading (realistic heavy refinery processing: ~2.6s)
        u.isUnloading = true;
        const UNLOAD_DURATION = 2.6;
        const nextProg = Math.min(1, (u.unloadProgress ?? 0) + dt / UNLOAD_DURATION);
        u.unloadProgress = nextProg;
        u.cargo = Math.max(0, u.cargo - (capacity / UNLOAD_DURATION) * dt);

        // Stream resources smoothly as ore pours out of the tilting hopper
        const desiredCredits = Math.round(ledger.targetCredits * nextProg);
        const desiredCrystals = Math.round(ledger.targetCrystals * nextProg);
        const desiredAlloy = Math.round(ledger.targetAlloy * nextProg);
        const dCred = Math.max(0, desiredCredits - ledger.deliveredCredits);
        const dCrys = Math.max(0, desiredCrystals - ledger.deliveredCrystals);
        const dAlloy = Math.max(0, desiredAlloy - ledger.deliveredAlloy);

        if (dCred > 0) econ.credits += dCred;
        if (dCrys > 0) {
          econ.crystals += dCrys;
          if (u.team === PLAYER_TEAM) this.stats.crystalsHarvested += dCrys;
        }
        if (dAlloy > 0) {
          econ.alloy += dAlloy;
          econ.bioMass += dAlloy;
          econ.dataCores += dAlloy;
        }
        ledger.deliveredCredits += dCred;
        ledger.deliveredCrystals += dCrys;
        ledger.deliveredAlloy += dAlloy;

        if (nextProg >= 1 || u.cargo <= 0.05) {
          // Deliver any exact remainder & transition back to EMPTY STATE
          const remCred = Math.max(0, ledger.targetCredits - ledger.deliveredCredits);
          const remCrys = Math.max(0, ledger.targetCrystals - ledger.deliveredCrystals);
          const remAlloy = Math.max(0, ledger.targetAlloy - ledger.deliveredAlloy);
          if (remCred > 0) econ.credits += remCred;
          if (remCrys > 0) {
            econ.crystals += remCrys;
            if (u.team === PLAYER_TEAM) this.stats.crystalsHarvested += remCrys;
          }
          if (remAlloy > 0) {
            econ.alloy += remAlloy;
            econ.bioMass += remAlloy;
            econ.dataCores += remAlloy;
          }
          this.emit({
            type: 'crystal_deposited',
            team: u.team,
            credits: ledger.targetCredits,
            crystals: ledger.targetCrystals,
            col: rc,
            row: rr,
          });
          this.harvesterUnloadLedger.delete(u.id);
          u.cargo = 0;
          u.isUnloading = false;
          u.unloadProgress = 0;
          u.path = [];
          this.assignHarvesterTask(u);
        }
      } else {
        u.isUnloading = false;
        u.unloadProgress = 0;
        if (u.path.length === 0) {
          const drop = findNearestWalkableTile(
            this.map,
            { col: Math.round(rc), row: Math.round(rr) },
            4,
            u.team,
          );
          if (drop) {
            u.path = findTilePath(this.map, { col: u.col, row: u.row }, drop, true, 7200, u.team);
          }
        }
      }
      return;
    }

    // Harvesting state or Idle harvester
    u.isUnloading = false;
    u.unloadProgress = 0;
    if (u.status === UnitOrderStatus.Idle && u.path.length === 0) {
      u.isLoadingOre = false;
      this.assignHarvesterTask(u);
      return;
    }

    if (u.status === UnitOrderStatus.Harvesting) {
      const targetTile = u.harvestTarget
        ? getTileAt(this.map, u.harvestTarget.col, u.harvestTarget.row)
        : null;

      if (!targetTile || targetTile.type !== TileType.Crystal || targetTile.crystalDensity <= 0.05) {
        u.isLoadingOre = false;
        u.harvestTarget = this.findNearestCrystalTile(u.col, u.row);
        if (!u.harvestTarget) {
          if (u.cargo > 0) {
            u.status = UnitOrderStatus.Returning;
          } else {
            u.status = UnitOrderStatus.Idle;
          }
          return;
        }
        u.path = findTilePath(this.map, { col: u.col, row: u.row }, u.harvestTarget, true, 7200, u.team);
        return;
      }

      const dist = Math.hypot(u.col - targetTile.col, u.row - targetTile.row);
      if (dist <= 1.25) {
        u.path = [];
        u.isLoadingOre = true;
        const weatherHarvest = this.getActiveWeatherModifiers().harvestMultiplier;
        // Hardcore slow mining rate (~9.2s to extract a full 60-ore load)
        const harvestRate = 6.5 * factionBonus * techBonus * weatherHarvest;
        const extracted = Math.min(capacity - u.cargo, harvestRate * dt);
        u.cargo += extracted;
        // Scarce mineral nodes (maxAmount = 520): crystal patches deplete ~3x faster, forcing map expansion
        targetTile.crystalDensity = Math.max(0, targetTile.crystalDensity - extracted / 520);

        // Throttled harvest tick event for crystalline mining audio & spark VFX
        const nextSoundAt = this.harvesterSoundCooldowns.get(u.id) ?? 0;
        if (extracted > 0.01 && this.elapsedSeconds >= nextSoundAt) {
          this.harvesterSoundCooldowns.set(u.id, this.elapsedSeconds + 1.25);
          this.emit({
            type: 'crystal_harvested',
            team: u.team,
            unitId: u.id,
            col: targetTile.col,
            row: targetTile.row,
            amount: extracted,
          });
        }

        if (u.cargo >= capacity - 0.1) {
          u.cargo = capacity;
          u.isLoadingOre = false;
          u.status = UnitOrderStatus.Returning;
          const ref = this.findNearestRefinery(u.team, u.col, u.row);
          if (ref) {
            const drop = findNearestWalkableTile(
              this.map,
              { col: ref.col + 1, row: ref.row + ref.heightTiles },
              4,
              u.team,
            );
            if (drop) {
              u.path = findTilePath(this.map, { col: u.col, row: u.row }, drop, true, 7200, u.team);
            }
          }
        }
      } else {
        u.isLoadingOre = false;
        if (u.path.length === 0 && u.harvestTarget) {
          u.path = findTilePath(this.map, { col: u.col, row: u.row }, u.harvestTarget, true, 7200, u.team);
        }
      }
    }
  }

  private assignHarvesterTask(u: UnitState): void {
    const crystal = this.findNearestCrystalTile(u.col, u.row);
    if (!crystal) {
      u.status = UnitOrderStatus.Idle;
      return;
    }
    u.harvestTarget = crystal;
    u.status = UnitOrderStatus.Harvesting;
    u.path = findTilePath(this.map, { col: u.col, row: u.row }, crystal, true, 7200, u.team);
  }

  private findNearestCrystalTile(col: number, row: number): TileCoord | null {
    let best: TileCoord | null = null;
    let bestDistSq = Infinity;
    const cols = this.map.cols;
    const rows = this.map.rows;
    // Search radially outward for speed on 256x256 maps
    const searchRadius = Math.min(48, Math.max(cols, rows));
    const minC = Math.max(1, Math.floor(col - searchRadius));
    const maxC = Math.min(cols - 2, Math.ceil(col + searchRadius));
    const minR = Math.max(1, Math.floor(row - searchRadius));
    const maxR = Math.min(rows - 2, Math.ceil(row + searchRadius));

    for (let r = minR; r <= maxR; r++) {
      const rowOffset = r * cols;
      for (let c = minC; c <= maxC; c++) {
        const tile = this.map.tiles[rowOffset + c];
        if (tile.type === TileType.Crystal && tile.walkable && tile.crystalDensity > 0.05) {
          const d2 = (c - col) * (c - col) + (r - row) * (r - row);
          if (d2 < bestDistSq) {
            bestDistSq = d2;
            best = { col: c, row: r };
          }
        }
      }
    }
    return best;
  }

  private findNearestRefinery(team: TeamIndex, col: number, row: number): BuildingState | null {
    let best: BuildingState | null = null;
    let bestDist = Infinity;
    for (const b of this.buildings) {
      if (b.team === team && b.typeId === BuildingTypeId.CrystalRefinery && b.isComplete) {
        const d = Math.hypot(b.col - col, b.row - row);
        if (d < bestDist) {
          bestDist = d;
          best = b;
        }
      }
    }
    return best;
  }

  private updateCombatUnit(u: UnitState, _dt: number): void {
    const tpl = UNIT_TEMPLATES[u.classId];
    if (tpl.damage <= 0 || u.stance === UnitStance.HoldFire) return;

    // Validate current explicit target
    let targetPos = u.targetEntityId ? this.getEntityPosition(u.targetEntityId) : null;
    if (u.targetEntityId && !targetPos) {
      u.targetEntityId = null;
      if (u.status === UnitOrderStatus.Attacking) {
        u.status = u.attackMoveGoal ? UnitOrderStatus.AttackMoving : UnitOrderStatus.Idle;
      }
    }

    // Auto-acquire hostile target when Idle, AttackMoving, or Defensive
    if (
      !targetPos &&
      (u.status === UnitOrderStatus.Idle || u.status === UnitOrderStatus.AttackMoving)
    ) {
      const acquireRange =
        u.stance === UnitStance.Aggressive ? tpl.attackRange + 2.6 : tpl.attackRange;
      const found = this.findNearestHostileTarget(u.team, u.col, u.row, acquireRange);
      if (found) {
        u.targetEntityId = found.id;
        targetPos = { col: found.col, row: found.row };
      }
    }

    if (targetPos && u.targetEntityId) {
      const dist = Math.hypot(u.col - targetPos.col, u.row - targetPos.row);
      const coverSpec = COVER_SPECS[u.cover];
      const formSpec = FORMATION_SPECS[u.formation];
      const bonuses = this.getTeamAggregateBonuses(u.team);
      const effectiveRange =
        (tpl.attackRange + FACTIONS[u.factionId].bonuses.rangeBonus + bonuses.rangeBonus) *
        coverSpec.rangeBonusMult;
      if (dist <= effectiveRange) {
        // Stop and fire
        u.path = [];
        u.facing = directionFromDelta(targetPos.col - u.col, targetPos.row - u.row);
        if (u.attackCooldownRemaining <= 0) {
          const factionMult = FACTIONS[u.factionId].bonuses.damageMultiplier;
          const techMult = 1 + bonuses.damagePct;
          const vetMult = VETERANCY_TIERS[u.rank].damageMultiplier;
          const isEnergyWeapon =
            tpl.weaponType === WeaponType.Laser ||
            tpl.weaponType === WeaponType.Ion ||
            tpl.weaponType === WeaponType.Plasma ||
            tpl.weaponType === WeaponType.Quantum;
          const weatherDmgMult = isEnergyWeapon
            ? this.getActiveWeatherModifiers().energyDamageMultiplier
            : 1.0;
          const nucleusBoost = this.getNucleusOverloadRemaining(u.team) > 0 ? 1.35 : 1.0;
          const totalDamage =
            tpl.damage *
            factionMult *
            techMult *
            vetMult *
            weatherDmgMult *
            coverSpec.damageBonusMult *
            formSpec.damageMult *
            nucleusBoost;
          const weaponColor =
            tpl.weaponType === WeaponType.EMP || tpl.weaponType === WeaponType.Ion
              ? 0xa855f7
              : tpl.weaponType === WeaponType.Quantum
                ? 0x22c55e
                : tpl.weaponType === WeaponType.Torpedo
                  ? 0x06b6d4
                  : tpl.weaponType === WeaponType.Missile || tpl.weaponType === WeaponType.Explosive
                    ? 0xfb923c
                    : tpl.weaponType === WeaponType.Railgun
                      ? 0x7dd3fc
                      : this.getTeamInfo(u.team).colorNum;

          const effectiveSplash =
            tpl.splashRadius > 0 ? tpl.splashRadius + bonuses.splashBonus : 0;

          this.fireWeaponFromCoords(
            u.id,
            u.team,
            u.col,
            u.row,
            targetPos.col,
            targetPos.row,
            u.targetEntityId,
            totalDamage,
            tpl.weaponType,
            effectiveSplash,
            weaponColor,
            u,
          );
          if (u.maxAmmo > 0 && u.ammo > 0) {
            u.ammo = Math.max(0, u.ammo - 1);
          }
          const empSlowCooldown = u.empDebuffRemaining > 0 ? 1.75 : 1.0;
          const lowAmmoCooldown = u.maxAmmo > 0 && u.ammo <= 0 ? 1.55 : 1.0;
          const fireRateBonus =
            FACTIONS[u.factionId].bonuses.fireRateMultiplier * (1 + bonuses.fireRatePct);
          u.attackCooldownRemaining =
            (tpl.attackCooldown / fireRateBonus) * empSlowCooldown * lowAmmoCooldown;
        }
      } else if (u.path.length === 0 && u.stance !== UnitStance.Defensive) {
        // Chase target
        u.path = tpl.isAircraft
          ? [targetPos]
          : findTilePath(this.map, { col: u.col, row: u.row }, targetPos, true, 1400, u.team);
      }
    } else if (u.status === UnitOrderStatus.AttackMoving && u.attackMoveGoal && u.path.length === 0) {
      const d = Math.hypot(u.col - u.attackMoveGoal.col, u.row - u.attackMoveGoal.row);
      if (d > 1.5) {
        u.path = tpl.isAircraft
          ? [u.attackMoveGoal]
          : findTilePath(this.map, { col: u.col, row: u.row }, u.attackMoveGoal, true, 1600, u.team);
      } else {
        u.attackMoveGoal = null;
        u.status = UnitOrderStatus.Idle;
      }
    }
  }

  private moveUnitAlongPath(u: UnitState, dt: number): void {
    if (u.path.length === 0) {
      u.vx = 0;
      u.vy = 0;
      if (u.status === UnitOrderStatus.Moving) {
        u.status = UnitOrderStatus.Idle;
      }
      return;
    }

    const tpl = UNIT_TEMPLATES[u.classId];
    const factionSpeed = FACTIONS[u.factionId].bonuses.speedMultiplier;
    const currentTile = getTileAt(this.map, Math.round(u.col), Math.round(u.row));
    const terrainCost =
      !tpl.isAircraft && currentTile && Number.isFinite(currentTile.movementCost)
        ? currentTile.movementCost
        : 1.0;

    const weatherMods = this.getActiveWeatherModifiers();
    const weatherSpeedMult = tpl.isAircraft
      ? weatherMods.aircraftSpeedMultiplier
      : weatherMods.groundSpeedMultiplier;
    const empSpeedMult = u.empDebuffRemaining > 0 ? 0.42 : 1.0;
    const formSpeedMult = FORMATION_SPECS[u.formation].speedMult;
    const usesFuel = tpl.category !== UnitCategory.Infantry && !tpl.isHarvester;
    if (usesFuel && u.fuel > 0) {
      u.fuel = Math.max(0, u.fuel - 0.55 * dt);
    }
    const lowFuelSpeedMult = usesFuel && u.fuel <= 0 ? 0.58 : 1.0;
    const techMoveSpeedMult = 1 + this.getTeamAggregateBonuses(u.team).moveSpeedPct;
    const speed =
      (tpl.speed *
        factionSpeed *
        techMoveSpeedMult *
        weatherSpeedMult *
        empSpeedMult *
        formSpeedMult *
        lowFuelSpeedMult) /
      Math.max(0.65, terrainCost);
    let remainingMove = speed * dt;

    while (remainingMove > 0 && u.path.length > 0) {
      const next = u.path[0];
      const dx = next.col - u.col;
      const dy = next.row - u.row;
      const dist = Math.hypot(dx, dy);

      if (dist <= 0.06 || dist <= remainingMove) {
        u.col = next.col;
        u.row = next.row;
        u.path.shift();
        remainingMove -= dist;
      } else {
        const nx = dx / dist;
        const ny = dy / dist;
        u.col += nx * remainingMove;
        u.row += ny * remainingMove;
        u.vx = nx * speed;
        u.vy = ny * speed;
        u.facing = directionFromDelta(nx, ny);
        remainingMove = 0;
      }
    }

    u.col = Math.max(1, Math.min(this.map.cols - 2, u.col));
    u.row = Math.max(1, Math.min(this.map.rows - 2, u.row));

    if (u.path.length === 0 && u.status === UnitOrderStatus.Moving) {
      u.status = UnitOrderStatus.Idle;
    }
  }

  private applyUnitSeparation(dt: number): void {
    const n = this.units.length;
    if (n <= 1) return;

    // Spatial-hash grid (2-tile cells) avoids O(N^2) pairwise checks during 16-team large battles
    const grid = this.separationGrid;
    grid.clear();
    const CELL_SHIFT = 1; // 2x2 tile buckets
    const STRIDE = 1024;

    for (let i = 0; i < n; i++) {
      const u = this.units[i];
      const cx = Math.floor(u.col) >> CELL_SHIFT;
      const cy = Math.floor(u.row) >> CELL_SHIFT;
      const key = cy * STRIDE + cx;
      let bucket = grid.get(key);
      if (!bucket) {
        bucket = [];
        grid.set(key, bucket);
      }
      bucket.push(u);
    }

    for (let i = 0; i < n; i++) {
      const a = this.units[i];
      const aTpl = UNIT_TEMPLATES[a.classId];
      const aAir = aTpl.isAircraft;
      const rA = aTpl.radius;
      const cx = Math.floor(a.col) >> CELL_SHIFT;
      const cy = Math.floor(a.row) >> CELL_SHIFT;

      for (let oy = -1; oy <= 1; oy++) {
        for (let ox = -1; ox <= 1; ox++) {
          const bucket = grid.get((cy + oy) * STRIDE + (cx + ox));
          if (!bucket) continue;
          for (let k = 0; k < bucket.length; k++) {
            const b = bucket[k];
            // Process each unordered pair strictly once via stable ID order
            if (b.id <= a.id) continue;
            const bTpl = UNIT_TEMPLATES[b.classId];
            if (aAir !== bTpl.isAircraft) continue;

            const dx = b.col - a.col;
            const dy = b.row - a.row;
            const minDist = rA + bTpl.radius;
            const dSq = dx * dx + dy * dy;
            if (dSq >= minDist * minDist || dSq < 0.00001) continue;

            const d = Math.sqrt(dSq);
            const push = (minDist - d) * 1.4 * dt;
            const nx = dx / d;
            const ny = dy / d;

            const nextACol = a.col - nx * push;
            const nextARow = a.row - ny * push;
            const nextBCol = b.col + nx * push;
            const nextBRow = b.row + ny * push;

            if (aAir || getTileAt(this.map, Math.round(nextACol), Math.round(nextARow))?.walkable) {
              a.col = nextACol;
              a.row = nextARow;
            }
            if (aAir || getTileAt(this.map, Math.round(nextBCol), Math.round(nextBRow))?.walkable) {
              b.col = nextBCol;
              b.row = nextBRow;
            }
          }
        }
      }
    }
  }

  /** Returns the Alliance Group (1..5) assigned to a team, or null if classic FFA */
  getTeamAllianceGroup(team: TeamIndex): AllianceGroupId | null {
    const g = this.teamInfos[team]?.allianceGroup ?? this.config.teamAlliances?.[team];
    return g !== undefined && g >= 1 && g <= 5 ? g : null;
  }

  /** Returns true when two teams are on the same side (same teamIndex or same Alliance Group 1..5) */
  areTeamsAllied(teamA: TeamIndex, teamB: TeamIndex): boolean {
    if (teamA === teamB) return true;
    const gA = this.getTeamAllianceGroup(teamA);
    const gB = this.getTeamAllianceGroup(teamB);
    return gA !== null && gB !== null && gA === gB;
  }

  /** Returns true when two teams are hostile enemies */
  areTeamsHostile(teamA: TeamIndex, teamB: TeamIndex): boolean {
    return !this.areTeamsAllied(teamA, teamB);
  }

  private isRevealedByAlliedSensor(team: TeamIndex, col: number, row: number): boolean {
    for (const z of this.activeZones) {
      if (!this.areTeamsAllied(z.team, team)) continue;
      if (z.kind !== 'radar_reveal' && z.kind !== 'stealth_scan' && z.kind !== 'satellite_reveal') {
        continue;
      }
      const dx = z.col - col;
      const dy = z.row - row;
      if (dx * dx + dy * dy <= z.radius * z.radius) {
        return true;
      }
    }
    return false;
  }

  private findNearestHostileTarget(
    myTeam: TeamIndex,
    col: number,
    row: number,
    maxRange: number,
  ): { id: string; col: number; row: number } | null {
    let bestId: string | null = null;
    let bestCol = 0;
    let bestRow = 0;
    let bestDist = maxRange;

    // Prefer hostile units first (respecting optical cloak unless within 3.2 tiles or revealed by Tactical Radar/Stealth Scan)
    for (const u of this.units) {
      if (this.areTeamsAllied(u.team, myTeam) || u.hp <= 0) continue;
      const d = Math.hypot(u.col - col, u.row - row);
      if (d > bestDist) continue;
      const targetTpl = UNIT_TEMPLATES[u.classId];
      const isCloaked = Boolean(targetTpl.canCloak && u.attackCooldownRemaining <= 0.15);
      if (isCloaked && d > 3.2 && !this.isRevealedByAlliedSensor(myTeam, u.col, u.row)) {
        continue;
      }
      bestDist = d;
      bestId = u.id;
      bestCol = u.col;
      bestRow = u.row;
    }

    if (bestId) return { id: bestId, col: bestCol, row: bestRow };

    // Then hostile buildings
    for (const b of this.buildings) {
      if (this.areTeamsAllied(b.team, myTeam) || b.hp <= 0) continue;
      const bc = b.col + b.widthTiles * 0.5;
      const br = b.row + b.heightTiles * 0.5;
      const d = Math.hypot(bc - col, br - row) - 0.6;
      if (d <= bestDist) {
        bestDist = d;
        bestId = b.id;
        bestCol = bc;
        bestRow = br;
      }
    }

    return bestId ? { id: bestId, col: bestCol, row: bestRow } : null;
  }

  private getEntityPosition(entityId: string): TileCoord | null {
    const unit = this.units.find((u) => u.id === entityId && u.hp > 0);
    if (unit) return { col: unit.col, row: unit.row };
    const b = this.buildings.find((bld) => bld.id === entityId && bld.hp > 0);
    if (b) return { col: b.col + b.widthTiles * 0.5, row: b.row + b.heightTiles * 0.5 };
    return null;
  }

  private fireWeaponFromCoords(
    attackerId: string,
    team: TeamIndex,
    fromCol: number,
    fromRow: number,
    toCol: number,
    toRow: number,
    targetId: string,
    rawDamage: number,
    weaponType: WeaponType,
    splashRadius: number,
    color: number,
    attackerUnit: UnitState | null = null,
  ): void {
    const honorDmgMult =
      attackerUnit?.honorBonuses ? 1 + attackerUnit.honorBonuses.damageBonusPct : 1;
    const effectiveRawDamage = rawDamage * honorDmgMult;
    rawDamage = effectiveRawDamage;

    this.emit({
      type: 'weapon_fired',
      attackerId,
      team,
      fromCol,
      fromRow,
      toCol,
      toRow,
      weaponType,
      color,
      splashRadius,
    });

    if (splashRadius > 0) {
      for (const u of [...this.units]) {
        if (this.areTeamsAllied(u.team, team)) continue;
        const d = Math.hypot(u.col - toCol, u.row - toRow);
        if (d <= splashRadius) {
          const spreadMult = FORMATION_SPECS[u.formation].splashDefenseMult;
          this.applyDamageToUnit(
            u,
            rawDamage * (1 - (d / splashRadius) * 0.45) * spreadMult,
            weaponType,
            attackerUnit,
          );
        }
      }
      for (const b of [...this.buildings]) {
        if (this.areTeamsAllied(b.team, team)) continue;
        const bc = b.col + b.widthTiles * 0.5;
        const br = b.row + b.heightTiles * 0.5;
        const d = Math.hypot(bc - toCol, br - toRow);
        if (d <= splashRadius + 0.6) {
          this.applyDamageToBuilding(
            b,
            rawDamage * (1 - (d / (splashRadius + 0.6)) * 0.45),
            weaponType,
            attackerUnit,
          );
        }
      }
      this.emit({ type: 'explosion', col: toCol, row: toRow, size: 'medium', color });
      return;
    }

    const targetUnit = this.units.find((u) => u.id === targetId);
    if (targetUnit) {
      this.applyDamageToUnit(targetUnit, rawDamage, weaponType, attackerUnit);

      // Special Unit Ability: TeslaHoverTank chain lightning arcs to nearby hostiles
      if (attackerUnit) {
        const atkTpl = UNIT_TEMPLATES[attackerUnit.classId];
        if (atkTpl.chainTargets && atkTpl.chainRange) {
          const hitIds = new Set<string>([targetUnit.id]);
          let prevCol = targetUnit.col;
          let prevRow = targetUnit.row;
          for (let hop = 0; hop < atkTpl.chainTargets; hop++) {
            let nextTarget: UnitState | null = null;
            let bestDist = atkTpl.chainRange;
            for (const candidate of this.units) {
              if (this.areTeamsAllied(candidate.team, team) || candidate.hp <= 0 || hitIds.has(candidate.id)) continue;
              const d = Math.hypot(candidate.col - prevCol, candidate.row - prevRow);
              if (d <= bestDist) {
                bestDist = d;
                nextTarget = candidate;
              }
            }
            if (!nextTarget) break;
            hitIds.add(nextTarget.id);
            this.emit({
              type: 'weapon_fired',
              attackerId,
              team,
              fromCol: prevCol,
              fromRow: prevRow,
              toCol: nextTarget.col,
              toRow: nextTarget.row,
              weaponType: WeaponType.Ion,
              color: 0x38bdf8,
              splashRadius: 0,
            });
            this.applyDamageToUnit(nextTarget, rawDamage * 0.58, WeaponType.Ion, attackerUnit);
            prevCol = nextTarget.col;
            prevRow = nextTarget.row;
          }
        }
      }
      return;
    }
    const targetBuilding = this.buildings.find((b) => b.id === targetId);
    if (targetBuilding) {
      this.applyDamageToBuilding(targetBuilding, rawDamage, weaponType, attackerUnit);
    }
  }

  private applyDamageToUnit(
    target: UnitState,
    rawDamage: number,
    weaponType: WeaponType,
    attacker: UnitState | null,
  ): void {
    if (target.hp <= 0) return;
    const tpl = UNIT_TEMPLATES[target.classId];
    const multiplier = DAMAGE_MATRIX[weaponType][tpl.armorClass];
    const factionArmor = FACTIONS[target.factionId].bonuses.armorBonus;
    const techArmor = this.getTeamAggregateBonuses(target.team).armorBonus;
    const vetArmor = VETERANCY_TIERS[target.rank].armorBonus;
    const honorArmorReduction = target.honorBonuses ? 1 - target.honorBonuses.armorBonusPct : 1;
    const totalArmor = tpl.armor + factionArmor + techArmor + vetArmor;
    const mitigation = 100 / (100 + totalArmor * 2.2);
    const coverMitigation = COVER_SPECS[target.cover].incomingDamageMult;
    const boxDefMult = target.formation === FormationType.Box ? 0.9 : 1.0;
    const shieldDomeMult = this.isProtectedByShieldDome(target.team, target.col, target.row)
      ? 0.4
      : 1.0;
    const finalDamage = Math.max(
      4,
      rawDamage *
        multiplier *
        mitigation *
        coverMitigation *
        boxDefMult *
        shieldDomeMult *
        honorArmorReduction,
    );

    // Energy shield absorbs incoming damage first and resets recharge delay
    target.shieldRechargeDelay = 4.5;
    // EMP weapons disrupt electronic systems (speed -58%, fire rate slowed) and strip extra shields
    const attackerEmpDur = attacker ? UNIT_TEMPLATES[attacker.classId].empDuration : undefined;
    if (weaponType === WeaponType.EMP || attackerEmpDur) {
      target.empDebuffRemaining = Math.max(target.empDebuffRemaining, attackerEmpDur ?? 3.0);
      if (target.shield > 0) {
        target.shield = Math.max(0, target.shield - finalDamage * 0.45);
      }
    }
    let remainingDamage = finalDamage;
    if (target.shield > 0) {
      const absorbed = Math.min(target.shield, remainingDamage);
      target.shield -= absorbed;
      remainingDamage -= absorbed;
    }

    target.hp -= remainingDamage;
    if (target.hp <= 0) {
      target.hp = 0;
      const idx = this.units.findIndex((u) => u.id === target.id);
      if (idx !== -1) this.units.splice(idx, 1);
      // Prevent dead-unit map leaks & dangling UI pointers
      this.harvesterSoundCooldowns.delete(target.id);
      this.harvesterUnloadLedger.delete(target.id);
      if (this.hoveredUnitId === target.id) this.hoveredUnitId = null;
      if (this.inspectedEnemyUnitId === target.id) this.inspectedEnemyUnitId = null;

      if (attacker) {
        const isDefensiveKill = this.isNearAlliedBuilding(attacker.team, target.col, target.row, 9);
        this.recordUnitKill(attacker, 1, 50);
        if (isDefensiveKill) {
          attacker.defensiveKills = (attacker.defensiveKills ?? 0) + 1;
        }
        this.syncUnitMilitaryHonors(attacker, {
          eventId: `kill_${attacker.id}_${target.id}`,
          killsDelta: 1,
          defensiveKillsDelta: isDefensiveKill ? 1 : 0,
        });
        if (attacker.team === PLAYER_TEAM) {
          this.stats.enemiesDestroyed++;
        }
      }

      this.emit({
        type: 'unit_destroyed',
        unitId: target.id,
        classId: target.classId,
        team: target.team,
        killerTeam: attacker?.team ?? null,
        killerUnitId: attacker?.id,
        killerClassId: attacker?.classId,
        col: target.col,
        row: target.row,
      });

      this.emit({
        type: 'explosion',
        col: target.col,
        row: target.row,
        size: tpl.maxHp >= 450 ? 'large' : tpl.maxHp >= 160 ? 'medium' : 'small',
        color: this.getTeamInfo(target.team).colorNum,
      });
    } else if (remainingDamage > 0 && target.team === PLAYER_TEAM) {
      this.emit({
        type: 'unit_damaged',
        unitId: target.id,
        classId: target.classId,
        team: target.team,
        hpRatio: target.maxHp > 0 ? target.hp / target.maxHp : 0,
        col: target.col,
        row: target.row,
      });
    }
  }

  private applyDamageToBuilding(
    target: BuildingState,
    rawDamage: number,
    weaponType: WeaponType,
    attacker: UnitState | null,
  ): void {
    if (target.hp <= 0) return;
    const tpl = BUILDING_TEMPLATES[target.typeId];
    const multiplier = DAMAGE_MATRIX[weaponType][ArmorClass.Structure];
    const bArmorBonus = this.getTeamAggregateBonuses(target.team).buildingArmorBonus;
    const mitigation = 100 / (100 + (tpl.armor + bArmorBonus) * 2.0);
    const shieldDomeMult = this.isProtectedByShieldDome(
      target.team,
      target.col + target.widthTiles * 0.5,
      target.row + target.heightTiles * 0.5,
    )
      ? 0.4
      : 1.0;
    const finalDamage = Math.max(5, rawDamage * multiplier * mitigation * shieldDomeMult);

    target.hp -= finalDamage;
    if (target.hp <= 0) {
      target.hp = 0;
      if (target.isGate && target.gateGroupId) {
        this.dissolveGateGroupIfBroken(target.gateGroupId, target.id);
      }
      this.occupyBuildingTiles(target, false);
      const idx = this.buildings.findIndex((b) => b.id === target.id);
      if (idx !== -1) this.buildings.splice(idx, 1);
      if (this.hoveredBuildingId === target.id) this.hoveredBuildingId = null;
      if (this.inspectedEnemyBuildingId === target.id) this.inspectedEnemyBuildingId = null;
      this.invalidateTeamBonusCache(target.team);
      this.recomputeEnergyForTeam(target.team);

      if (attacker) {
        this.recordUnitKill(attacker, 2, 90);
        attacker.structuresDestroyed = (attacker.structuresDestroyed ?? 0) + 1;
        this.syncUnitMilitaryHonors(attacker, {
          eventId: `bldg_${attacker.id}_${target.id}`,
          killsDelta: 1,
          structuresDestroyedDelta: 1,
        });
        if (attacker.team === PLAYER_TEAM) {
          this.stats.enemiesDestroyed++;
        }
      }

      if (target.typeId === BuildingTypeId.CommandCore && target.team !== PLAYER_TEAM) {
        this.setStatusBanner(`ทำลายศูนย์บัญชาการของ ${this.getTeamInfo(target.team).nameTh} แล้ว!`, 3.6);
      }

      this.emit({
        type: 'explosion',
        col: target.col + target.widthTiles * 0.5,
        row: target.row + target.heightTiles * 0.5,
        size: 'building',
        color: this.getTeamInfo(target.team).colorNum,
      });
      this.emit({
        type: 'building_destroyed',
        buildingId: target.id,
        typeId: target.typeId,
        team: target.team,
        killerTeam: attacker?.team,
        col: target.col + target.widthTiles * 0.5,
        row: target.row + target.heightTiles * 0.5,
        widthTiles: target.widthTiles,
        heightTiles: target.heightTiles,
        color: this.getTeamInfo(target.team).colorNum,
      });
    }
  }

  private recordUnitKill(unit: UnitState, killCredits: number, xpAmount: number): void {
    unit.kills += killCredits;
    unit.xp += xpAmount;

    const nextRank = getVeterancyRankForKills(unit.kills);
    if (nextRank <= unit.rank) return;

    const prevMaxHp = unit.maxHp;
    const hpBonus = this.getTeamAggregateBonuses(unit.team).hpPct;
    const baseHp = UNIT_TEMPLATES[unit.classId].maxHp * (1 + hpBonus);
    const tier = VETERANCY_TIERS[nextRank];
    const nextMaxHp = Math.max(prevMaxHp, Math.round(baseHp * tier.maxHpMultiplier));

    unit.rank = nextRank;
    unit.maxHp = nextMaxHp;
    const hpGain = nextMaxHp - prevMaxHp + Math.round(nextMaxHp * 0.22);
    unit.hp = Math.min(unit.maxHp, unit.hp + hpGain);
    if (unit.maxShield > 0) {
      unit.shield = Math.min(unit.maxShield, unit.shield + Math.round(unit.maxShield * 0.35));
    }

    if (unit.team === PLAYER_TEAM) {
      this.setStatusBanner(
        `เลื่อนยศ! ${UNIT_TEMPLATES[unit.classId].name} → ${tier.labelTh} ${tier.badgeGlyph}`,
        3.2,
      );
    }

    this.emit({
      type: 'unit_promoted',
      unitId: unit.id,
      team: unit.team,
      col: unit.col,
      row: unit.row,
      rank: nextRank,
      kills: unit.kills,
    });
  }

  private isNearAlliedBuilding(team: TeamIndex, col: number, row: number, radius: number): boolean {
    for (const b of this.buildings) {
      if (b.team !== team || b.hp <= 0) continue;
      const bc = b.col + b.widthTiles * 0.5;
      const br = b.row + b.heightTiles * 0.5;
      if (Math.hypot(bc - col, br - row) <= radius) return true;
    }
    return false;
  }

  private syncUnitMilitaryHonors(
    unit: UnitState,
    delta: {
      eventId: string;
      killsDelta?: number;
      assistsDelta?: number;
      survivalTimeSec?: number;
      structuresDestroyedDelta?: number;
      defensiveKillsDelta?: number;
    },
  ): void {
    if (unit.team !== PLAYER_TEAM) return;
    const { record, newlyAwarded } = militaryHonorsManager.recordUnitCombatProgress({
      eventId: delta.eventId,
      unitKey: unit.id,
      unitClassId: unit.classId,
      factionId: unit.factionId,
      killsDelta: delta.killsDelta,
      assistsDelta: delta.assistsDelta,
      survivalTimeSec: delta.survivalTimeSec ?? unit.survivalTimeSec,
      structuresDestroyedDelta: delta.structuresDestroyedDelta,
      defensiveKillsDelta: delta.defensiveKillsDelta,
      veterancyRank: unit.rank,
    });

    unit.honorMedals = record.earnedMedals.map((m) => m.medalId);
    unit.honorStatuses = [...record.honorStatuses];
    unit.honorBonuses = computeCappedUnitHonorBonuses(record);

    for (const notif of newlyAwarded) {
      this.setStatusBanner(
        `เกียรติยศทางการทหาร! ${notif.unitNameTh} ได้รับ ${notif.medal.nameTh}`,
        3.8,
      );
      this.emit({
        type: 'unit_medal_awarded',
        unitId: unit.id,
        classId: unit.classId,
        team: unit.team,
        factionId: unit.factionId,
        medalId: notif.medal.id,
        medalNameTh: notif.medal.nameTh,
        medalNameEn: notif.medal.nameEn,
        summaryTh: notif.summaryTh,
        col: unit.col,
        row: unit.row,
      });
    }
  }

  // ==================== ENERGY, FOG OF WAR & VICTORY ====================

  private recomputeAllEnergies(): void {
    for (let t = 0; t < this.economies.length; t++) {
      this.recomputeEnergyForTeam(t);
    }
  }

  private recomputeEnergyForTeam(team: TeamIndex): void {
    const econ = this.economies[team];
    if (!econ) return;
    let produced = 0;
    let consumed = 0;
    let capBonus = 16;
    let storageMax = 120;
    let reactorCount = 0;
    let maxReactorTier: 1 | 2 | 3 = 1;
    let researchBonusPct = 0;
    let shieldRegenBonusPct = 0;

    for (const b of this.buildings) {
      if (b.team !== team || !b.isComplete) continue;
      const bTpl = BUILDING_TEMPLATES[b.typeId];
      if (bTpl.powerDelta >= 0) produced += bTpl.powerDelta;
      else consumed += Math.abs(bTpl.powerDelta);
      capBonus += bTpl.unitCapBonus;

      if (b.typeId === BuildingTypeId.PowerReactor) {
        reactorCount++;
        const lvl = (b.upgradeLevel ?? 1) as 1 | 2 | 3;
        if (lvl > maxReactorTier) maxReactorTier = lvl;
        const tierSpec = POWER_REACTOR_UPGRADE_TIERS[lvl - 1] ?? POWER_REACTOR_UPGRADE_TIERS[0];
        const factionSpec = FACTION_REACTOR_IDENTITIES[b.factionId];
        produced += tierSpec.bonusPowerMw;
        storageMax += Math.round(tierSpec.bonusStorage * (factionSpec?.storageMultiplier ?? 1));
        if (lvl >= 2 && factionSpec) {
          researchBonusPct += factionSpec.researchBonusPerTier * (lvl - 1);
          shieldRegenBonusPct += factionSpec.shieldRegenBonusPerTier * (lvl - 1);
        }
      }
    }

    const bonuses = this.getTeamAggregateBonuses(team);
    const boostedProduced = Math.round(produced * (1 + bonuses.powerOutputPct));
    const currentStorage =
      this.powerStorageByTeam[team] !== undefined
        ? Math.min(storageMax, this.powerStorageByTeam[team])
        : Math.round(storageMax * 0.65);
    this.powerStorageByTeam[team] = currentStorage;

    const powerGrid = computePowerGridState({
      generated: boostedProduced,
      consumed,
      storage: currentStorage,
      storageMax,
      reactorCount,
      maxReactorTier,
      researchBonusPct,
      shieldRegenBonusPct,
    });

    econ.energyProduced = boostedProduced;
    econ.energyConsumed = consumed;
    econ.lowPower = powerGrid.isDeficit;
    econ.powerGrid = powerGrid;
    econ.unitCap = Math.max(24, capBonus);
  }

  private recomputeFogOfWar(): void {
    const total = this.fogGrid.length;
    for (let i = 0; i < total; i++) {
      if (this.fogGrid[i] === FogVisibility.Visible) {
        this.fogGrid[i] = FogVisibility.Explored;
      }
    }

    const dayNight = this.getDayNightState();
    const weatherVisionMult = this.getActiveWeatherModifiers().visionMultiplier;
    const nightVisionMult = (0.86 + dayNight.daylightFactor * 0.14) * weatherVisionMult;
    const factionVisionBonus = FACTIONS[this.getTeamInfo(PLAYER_TEAM).factionId].bonuses.visionBonus;
    const techVisionBonus = this.getTeamAggregateBonuses(PLAYER_TEAM).visionBonus;

    for (const u of this.units) {
      if (!this.areTeamsAllied(u.team, PLAYER_TEAM)) continue;
      const vision =
        (UNIT_TEMPLATES[u.classId].visionRange + factionVisionBonus + techVisionBonus) *
        nightVisionMult;
      this.revealFogCircle(u.col, u.row, vision);
    }

    for (const b of this.buildings) {
      if (!this.areTeamsAllied(b.team, PLAYER_TEAM)) continue;
      const lvl = b.upgradeLevel ?? 1;
      const upgradeVisionBonus = isMapControlBuilding(b.typeId)
        ? (MAP_CONTROL_UPGRADE_TIERS[lvl - 1]?.visionBonus ?? 0)
        : 0;
      const vision =
        (BUILDING_TEMPLATES[b.typeId].visionRange +
          upgradeVisionBonus +
          factionVisionBonus * 0.5 +
          techVisionBonus * 0.6) *
        nightVisionMult;
      this.revealFogCircle(b.col + b.widthTiles * 0.5, b.row + b.heightTiles * 0.5, vision);
    }

    // Active tactical reveal zones (Radar Sweep, Quantum Scanner, Satellite Uplink, Nuclear Fallout)
    for (const z of this.activeZones) {
      if (!this.areTeamsAllied(z.team, PLAYER_TEAM)) continue;
      if (
        z.kind === 'radar_reveal' ||
        z.kind === 'stealth_scan' ||
        z.kind === 'satellite_reveal' ||
        z.kind === 'nuclear_fallout'
      ) {
        this.revealFogCircle(z.col, z.row, z.radius);
      }
    }

    this.fogVersion++;
  }

  private revealFogCircle(centerCol: number, centerRow: number, radius: number): void {
    const cols = this.map.cols;
    const rows = this.map.rows;
    const rCeil = Math.ceil(radius);
    const r2 = radius * radius;
    const minC = Math.max(0, Math.floor(centerCol - rCeil));
    const maxC = Math.min(cols - 1, Math.ceil(centerCol + rCeil));
    const minR = Math.max(0, Math.floor(centerRow - rCeil));
    const maxR = Math.min(rows - 1, Math.ceil(centerRow + rCeil));

    for (let r = minR; r <= maxR; r++) {
      const dr = r - centerRow;
      const dr2 = dr * dr;
      const rowOffset = r * cols;
      for (let c = minC; c <= maxC; c++) {
        const dc = c - centerCol;
        if (dc * dc + dr2 <= r2) {
          this.fogGrid[rowOffset + c] = FogVisibility.Visible;
        }
      }
    }
  }

  private checkMatchOutcome(): void {
    const playerBuildings = this.buildings.filter((b) => b.team === PLAYER_TEAM).length;
    const hostileBuildings = this.buildings.filter((b) =>
      this.areTeamsHostile(b.team, PLAYER_TEAM),
    ).length;

    if (playerBuildings === 0) {
      this.outcome = MatchOutcome.Defeat;
      this.aiController.onMatchEnded(MatchOutcome.Defeat);
      this.emit({ type: 'match_ended', outcome: MatchOutcome.Defeat });
      return;
    }

    if (hostileBuildings === 0) {
      this.outcome = MatchOutcome.Victory;
      this.aiController.onMatchEnded(MatchOutcome.Victory);
      this.emit({ type: 'match_ended', outcome: MatchOutcome.Victory });
    }
  }

  // ==================== SNAPSHOT FOR UI & RENDERER ====================

  getSnapshot(): SimulationSnapshot {
    const teamUnitCounts = new Int32Array(this.teamInfos.length);
    const teamBuildingCounts = new Int32Array(this.teamInfos.length);

    for (const u of this.units) {
      if (u.team < teamUnitCounts.length) teamUnitCounts[u.team]++;
    }
    for (const b of this.buildings) {
      if (b.team < teamBuildingCounts.length) teamBuildingCounts[b.team]++;
    }

    const teams: TeamInfo[] = this.teamInfos.map((info, i) => ({
      ...info,
      unitCount: teamUnitCounts[i],
      buildingCount: teamBuildingCounts[i],
      alive: teamBuildingCounts[i] > 0,
    }));

    return {
      config: this.getConfig(),
      sectorName: this.map.sectorName,
      elapsedSeconds: this.elapsedSeconds,
      dayNight: this.getDayNightState(),
      weather: this.getWeatherState(),
      paused: this.paused,
      outcome: this.outcome,
      stats: { ...this.stats },
      economy: {
        ...this.getEconomy(PLAYER_TEAM),
        unitCount: teamUnitCounts[PLAYER_TEAM],
      },
      teams,
      units: this.units.map((u) => ({ ...u, path: [...u.path] })),
      buildings: this.buildings.map((b) => ({ ...b })),
      selectedUnitIds: this.getSelectedUnitIds(),
      selectedBuildingId: this.getSelectedBuildingId(),
      inspectedEnemyUnitId:
        this.inspectedEnemyUnitId &&
        this.units.some((u) => u.id === this.inspectedEnemyUnitId && u.team !== PLAYER_TEAM)
          ? this.inspectedEnemyUnitId
          : null,
      inspectedEnemyBuildingId:
        this.inspectedEnemyBuildingId &&
        this.buildings.some(
          (b) => b.id === this.inspectedEnemyBuildingId && b.team !== PLAYER_TEAM,
        )
          ? this.inspectedEnemyBuildingId
          : null,
      hoveredUnitId: this.hoveredUnitId,
      hoveredBuildingId: this.hoveredBuildingId,
      hoveredTile: this.hoveredTile ? { ...this.hoveredTile } : null,
      productionQueue: this.productionQueues[PLAYER_TEAM].map((j) => ({ ...j })),
      completedTechs: Array.from(this.completedTechs[PLAYER_TEAM]),
      activeResearch: this.activeResearch[PLAYER_TEAM]
        ? { ...this.activeResearch[PLAYER_TEAM]! }
        : null,
      superweaponReady: this.isSuperweaponReady(PLAYER_TEAM),
      superweaponCharge: this.getSuperweaponCharge(PLAYER_TEAM),
      nuclearBuildingBuilt: this.hasNuclearBuilding(PLAYER_TEAM),
      nuclearCanAfford: this.canAffordNuclearWeapon(PLAYER_TEAM),
      tacticalAbilities: this.getTacticalAbilityStatuses(PLAYER_TEAM),
      tacticalSuperWeapons: this.getTacticalSuperWeaponStatuses(PLAYER_TEAM),
      nucleusOverloadRemaining: this.getNucleusOverloadRemaining(PLAYER_TEAM),
      activeZones: this.activeZones.map((z) => ({ ...z })),
      lastCommand: this.lastCommand ? { ...this.lastCommand } : null,
      fogVersion: this.fogVersion,
      statusBanner: this.statusBanner,
      rallyPoint: this.rallyPoints[PLAYER_TEAM] ? { ...this.rallyPoints[PLAYER_TEAM]! } : null,
      activeFormation: this.activeFormation,
    };
  }

  // ==================== DETERMINISTIC MATCH SAVE / LOAD ====================

  exportMatchSave(): MatchSaveData {
    // RLE-encode Fog of War grid for ultra-compact storage (~2-6 KB instead of 260 KB)
    const fogRle: number[] = [];
    if (this.fogGrid.length > 0) {
      let curVal = this.fogGrid[0];
      let runLen = 1;
      for (let i = 1; i < this.fogGrid.length; i++) {
        const v = this.fogGrid[i];
        if (v === curVal) {
          runLen++;
        } else {
          fogRle.push(curVal, runLen);
          curVal = v;
          runLen = 1;
        }
      }
      fogRle.push(curVal, runLen);
    }

    // Store crystal density values for all crystal tiles so depleted fields restore accurately
    const crystalTileDeltas: Array<[number, number]> = [];
    for (let i = 0; i < this.map.tiles.length; i++) {
      const tile = this.map.tiles[i];
      if (tile.type === TileType.Crystal) {
        crystalTileDeltas.push([i, Math.round(tile.crystalDensity * 1000) / 1000]);
      }
    }

    return {
      version: 1,
      savedAtIso: new Date().toISOString(),
      config: this.getConfig(),
      elapsedSeconds: this.elapsedSeconds,
      dayNightCycleSeconds: this.dayNightCycleSeconds,
      dayNightSpeedMultiplier: this.dayNightSpeedMultiplier,
      environmentLocked: this.environmentLocked,
      weatherType: this.weatherType,
      weatherRemainingSeconds: this.weatherRemainingSeconds,
      weatherTotalDuration: this.weatherTotalDuration,
      weatherIntensity: this.weatherIntensity,
      weatherRngState: this.weatherRngState,
      outcome: this.outcome,
      stats: { ...this.stats },
      activeFormation: this.activeFormation,
      commandCounter: this.commandCounter,
      entityCounter: this.entityCounter,
      jobCounter: this.jobCounter,
      gateGroupCounter: this.gateGroupCounter,
      zoneCounter: this.zoneCounter,
      teamInfos: this.teamInfos.map((t) => ({ ...t })),
      economies: this.economies.map((e) => ({
        ...e,
        powerGrid: e.powerGrid ? { ...e.powerGrid } : undefined,
      })),
      powerStorageByTeam: [...this.powerStorageByTeam],
      units: this.units.map((u) => ({
        ...u,
        path: u.path.map((p) => ({ ...p })),
        harvestTarget: u.harvestTarget ? { ...u.harvestTarget } : null,
        attackMoveGoal: u.attackMoveGoal ? { ...u.attackMoveGoal } : null,
        honorBonuses: u.honorBonuses ? { ...u.honorBonuses } : undefined,
      })),
      buildings: this.buildings.map((b) => ({ ...b })),
      productionQueues: this.productionQueues.map((q) => q.map((j) => ({ ...j }))),
      completedTechs: this.completedTechs.map((s) => Array.from(s)),
      activeResearch: this.activeResearch.map((r) => (r ? { ...r } : null)),
      rallyPoints: this.rallyPoints.map((r) => (r ? { ...r } : null)),
      abilityCooldowns: this.abilityCooldowns.map((m) => Array.from(m.entries())),
      activeZones: this.activeZones.map((z) => ({ ...z })),
      crystalTileDeltas,
      fogRle,
    };
  }

  importMatchSave(save: MatchSaveData): boolean {
    if (!save || save.version !== 1 || !save.config || !Array.isArray(save.buildings) || !Array.isArray(save.units)) {
      return false;
    }

    this.config = {
      ...DEFAULT_MATCH_CONFIG,
      ...save.config,
      teamCount: clampTeamCount(save.config.teamCount),
    };
    this.map = createProceduralBattlefield({
      sizeId: this.config.mapSizeId,
      biomeId: this.config.biomeId,
      seed: this.config.seed,
      teamCount: this.config.teamCount,
    });

    // Restore exact mineral crystal patch depletion state
    if (Array.isArray(save.crystalTileDeltas)) {
      for (const [idx, density] of save.crystalTileDeltas) {
        if (idx >= 0 && idx < this.map.tiles.length && Number.isFinite(density)) {
          this.map.tiles[idx].crystalDensity = Math.max(0, Math.min(1, density));
        }
      }
    }

    // Restore Fog of War grid from RLE
    const totalCells = this.map.cols * this.map.rows;
    this.fogGrid = new Uint8Array(totalCells);
    if (Array.isArray(save.fogRle) && save.fogRle.length >= 2) {
      let cursor = 0;
      for (let i = 0; i + 1 < save.fogRle.length && cursor < totalCells; i += 2) {
        const val = save.fogRle[i];
        const len = Math.max(0, save.fogRle[i + 1]);
        const end = Math.min(totalCells, cursor + len);
        this.fogGrid.fill(val, cursor, end);
        cursor = end;
      }
    }

    this.elapsedSeconds = Number.isFinite(save.elapsedSeconds) ? save.elapsedSeconds : 0;
    this.dayNightCycleSeconds = Number.isFinite(save.dayNightCycleSeconds)
      ? save.dayNightCycleSeconds
      : DAY_PHASE_SECONDS;
    this.dayNightSpeedMultiplier = Number.isFinite(save.dayNightSpeedMultiplier)
      ? save.dayNightSpeedMultiplier
      : 1;
    this.environmentLocked = Boolean(save.environmentLocked);
    this.weatherType = save.weatherType ?? WeatherType.Clear;
    this.weatherRemainingSeconds = save.weatherRemainingSeconds ?? 42;
    this.weatherTotalDuration = save.weatherTotalDuration ?? 42;
    this.weatherIntensity = save.weatherIntensity ?? 0;
    this.weatherRngState = save.weatherRngState ?? 2097;
    this.outcome = save.outcome ?? MatchOutcome.Ongoing;
    this.paused = false;
    this.stats = {
      unitsProduced: save.stats?.unitsProduced ?? 0,
      buildingsBuilt: save.stats?.buildingsBuilt ?? 0,
      enemiesDestroyed: save.stats?.enemiesDestroyed ?? 0,
      crystalsHarvested: save.stats?.crystalsHarvested ?? 0,
    };
    this.activeFormation = save.activeFormation ?? FormationType.Line;
    this.commandCounter = save.commandCounter ?? 0;
    this.entityCounter = save.entityCounter ?? 0;
    this.jobCounter = save.jobCounter ?? 0;
    this.gateGroupCounter = save.gateGroupCounter ?? 0;
    this.zoneCounter = save.zoneCounter ?? 0;

    this.teamInfos = save.teamInfos.map((t) => ({ ...t }));
    this.economies = save.economies.map((e) => ({
      ...e,
      powerGrid: e.powerGrid ? { ...e.powerGrid } : undefined,
    }));
    this.powerStorageByTeam = Array.isArray(save.powerStorageByTeam)
      ? [...save.powerStorageByTeam]
      : [];
    this.units = save.units.map((u) => ({
      ...u,
      path: Array.isArray(u.path) ? u.path.map((p) => ({ ...p })) : [],
      harvestTarget: u.harvestTarget ? { ...u.harvestTarget } : null,
      attackMoveGoal: u.attackMoveGoal ? { ...u.attackMoveGoal } : null,
      honorBonuses: u.honorBonuses ? { ...u.honorBonuses } : undefined,
    }));
    this.buildings = save.buildings.map((b) => ({ ...b }));
    this.productionQueues = save.productionQueues.map((q) => q.map((j) => ({ ...j })));
    this.completedTechs = save.completedTechs.map((arr) => new Set(arr));
    this.activeResearch = save.activeResearch.map((r) => (r ? { ...r } : null));
    this.rallyPoints = save.rallyPoints.map((r) => (r ? { ...r } : null));
    this.abilityCooldowns = save.abilityCooldowns.map((entries) => new Map(entries));
    this.activeZones = save.activeZones.map((z) => ({ ...z }));

    this.harvesterSoundCooldowns.clear();
    this.harvesterUnloadLedger.clear();
    this.teamBonusCache.clear();
    this.hoveredUnitId = null;
    this.hoveredBuildingId = null;
    this.inspectedEnemyUnitId = null;
    this.inspectedEnemyBuildingId = null;
    this.hoveredTile = null;
    this.lastCommand = null;

    // Re-mark building tile walkability & gates on the freshly generated map
    for (const b of this.buildings) {
      this.occupyBuildingTiles(b, !b.isGate || !b.gateOpen);
    }

    this.aiController.reset();
    this.recomputeAllEnergies();
    this.recomputeFogOfWar();
    this.setStatusBanner('โหลดสถานะการรบสำเร็จ — พร้อมบัญชาการต่อทันที!', 3.4);
    this.emit({ type: 'simulation_reset', config: this.getConfig() });
    return true;
  }

  saveMatchToStorage(): boolean {
    if (typeof window === 'undefined' || !window.localStorage) return false;
    try {
      const payload = this.exportMatchSave();
      window.localStorage.setItem(MATCH_SAVE_STORAGE_KEY, JSON.stringify(payload));
      this.setStatusBanner('บันทึกสถานะการรบเรียบร้อยแล้ว (Match Saved)', 2.8);
      return true;
    } catch {
      this.setStatusBanner('ไม่สามารถบันทึกเกมได้ (พื้นที่จัดเก็บเต็มหรือถูกจำกัด)', 3.0);
      return false;
    }
  }

  loadMatchFromStorage(): boolean {
    if (typeof window === 'undefined' || !window.localStorage) return false;
    try {
      const raw = window.localStorage.getItem(MATCH_SAVE_STORAGE_KEY);
      if (!raw) {
        this.setStatusBanner('ไม่พบไฟล์บันทึกเกมที่เก็บไว้', 2.6);
        return false;
      }
      const parsed = JSON.parse(raw) as MatchSaveData;
      return this.importMatchSave(parsed);
    } catch {
      this.setStatusBanner('ไฟล์บันทึกเกมเสียหาย ไม่สามารถโหลดได้', 3.0);
      return false;
    }
  }
}
