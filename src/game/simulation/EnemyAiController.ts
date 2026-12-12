import { BUILDING_TEMPLATES, BuildingTypeId } from '../data/buildingTemplates';
import { TECH_UPGRADES, TechUpgradeId } from '../data/techUpgrades';
import {
  FACTION_EXCLUSIVE_UNITS,
  FACTION_INFANTRY_60,
  UnitClassId,
  UNIT_TEMPLATES,
} from '../data/unitTemplates';
import {
  AI_STRATEGY_META,
  AiDashboardSummary,
  AiGoapGoal,
  AiHtnPlanStep,
  AiOperationalState,
  AiSquadState,
  AiStrategicDoctrine,
  AiTeamCommanderTelemetry,
  OpponentArchetype,
} from '../ai/NeonAiTypes';
import {
  FACTION_AI_DOCTRINES,
  getAiDifficultyProfile,
  normalizeAiDifficulty,
} from '../ai/NeonFactionDoctrines';
import {
  AiPerceptionSnapshot,
  NeonCombatAnalyzer,
  NeonReconManager,
  NeonSquadManager,
  NeonStrategicPlanner,
  NeonStrategyEvaluator,
  NeonTacticalDirector,
} from '../ai/NeonHybridAiModules';
import {
  globalAiLearningManager,
  NeonLearningManager,
} from '../ai/NeonPersistentLearning';
import type { GameSimulation } from './GameSimulation';
import {
  MatchOutcome,
  PLAYER_TEAM,
  SimulationEvent,
  TeamIndex,
  TileCoord,
  UnitOrderStatus,
} from './types';

const BUILD_OFFSETS: ReadonlyArray<[number, number]> = [
  [3, 0],
  [-3, 0],
  [0, 3],
  [0, -3],
  [3, 3],
  [-3, 3],
  [3, -3],
  [-3, -3],
  [5, 1],
  [-5, 1],
  [1, 5],
  [1, -5],
  [5, -2],
  [-5, -2],
  [-2, 5],
  [-2, -5],
  [6, 3],
  [-6, 3],
  [3, 6],
  [3, -6],
  [7, 0],
  [-7, 0],
  [0, 7],
  [0, -7],
  [8, 4],
  [-8, 4],
  [4, 8],
  [-4, -8],
];

interface TeamCommanderBrain {
  team: TeamIndex;
  timer: number;
  attackCooldown: number;
  reconCooldown: number;
  doctrine: AiStrategicDoctrine;
  operationalState: AiOperationalState;
  reconManager: NeonReconManager;
  lastObjectives: AiGoapGoal[];
  lastHtnPlan: AiHtnPlanStep[];
  lastSquads: AiSquadState[];
  lastCounterAdviceTh: string;
  lastThreatLevel: number;
  lastMyStrength: number;
  lastEnemyStrength: number;
  lastObservedArchetype: OpponentArchetype;
  lastVisibleUnits: number;
  lastVisibleBuildings: number;
  lastRememberedContacts: number;
  lastScoutedPct: number;
  lastSuspectedBase: TileCoord | null;
  lastDecisionMs: number;
  unitsDestroyed: number;
  unitsLost: number;
  firstContactSec: number | null;
  opponentUsedNuke: boolean;
  flankSideSign: 1 | -1;
  reconSectorCursor: number;
  lastObservedComp: { infantry: number; armor: number; air: number; mech: number };
}

function nowMsPrecise(): number {
  if (typeof performance !== 'undefined' && typeof performance.now === 'function') {
    return performance.now();
  }
  return Date.now();
}

/**
 * AAA Hybrid Supreme AI Commander + Persistent Learning Controller.
 *
 * Architecture:
 * - Supports 1..15 simultaneous AI teams (Teams 2..16) with staggered per-team updates.
 * - Strictly Fog-of-War compliant (NeonReconManager perceives ONLY genuine allied vision + sensor zones).
 * - Fair-Play Economy (ZERO free resource cheating — expands via harvesters, refineries & power grid).
 * - 10 Dynamic Strategic Doctrines (Utility AI + Contextual Bandit Persistent Learning).
 * - 4 Independent Canonical Faction Doctrines (NEO CORPS, IRON REIGN, VOID SYNDICATE, TITAN FEDERATION).
 * - 6 Fair-Play Difficulty Tiers (Recruit -> Supreme AI).
 * - GOAP + HTN planning, StateTree operational director, EQS flanking/retreat, and combined-arms squads.
 */
export class EnemyAiController {
  private readonly sim: GameSimulation;
  private readonly learningManager: NeonLearningManager;
  private readonly brains = new Map<TeamIndex, TeamCommanderBrain>();
  private matchOutcomeRecorded = false;
  /** Optional flag for AI-vs-AI automated test mode where Team 0 is also AI-commanded */
  private aiControlsTeamZero = false;

  constructor(sim: GameSimulation, learningManager: NeonLearningManager = globalAiLearningManager) {
    this.sim = sim;
    this.learningManager = learningManager;
    this.reset();
  }

  setAiControlsTeamZero(enabled: boolean): void {
    this.aiControlsTeamZero = enabled;
    if (enabled && !this.brains.has(PLAYER_TEAM)) {
      this.brains.set(PLAYER_TEAM, this.createTeamBrain(PLAYER_TEAM));
    } else if (!enabled) {
      this.brains.delete(PLAYER_TEAM);
    }
  }

  getLearningManager(): NeonLearningManager {
    return this.learningManager;
  }

  reset(): void {
    this.brains.clear();
    this.matchOutcomeRecorded = false;
    const teamCount = this.sim.getTeamCount();
    const startTeam = this.aiControlsTeamZero ? 0 : 1;
    for (let t = startTeam; t < teamCount; t++) {
      this.brains.set(t, this.createTeamBrain(t));
    }
  }

  private createTeamBrain(team: TeamIndex): TeamCommanderBrain {
    const factionId = this.sim.getTeamInfo(team).factionId;
    const doctrineProfile = FACTION_AI_DOCTRINES[factionId];
    // Pick faction's highest-affinity opening doctrine
    let initialDoctrine = AiStrategicDoctrine.CombinedArms;
    let bestBias = -Infinity;
    for (const [strat, bias] of Object.entries(doctrineProfile.preferredStrategies) as Array<
      [AiStrategicDoctrine, number]
    >) {
      if (bias > bestBias) {
        bestBias = bias;
        initialDoctrine = strat;
      }
    }

    return {
      team,
      // Stagger initial decision ticks cleanly across up to 16 teams
      timer: -(team * 0.14),
      attackCooldown: 14 + (team % 5) * 3.5,
      reconCooldown: 4 + (team % 4) * 2.5,
      doctrine: initialDoctrine,
      operationalState: AiOperationalState.OpeningEconomy,
      reconManager: new NeonReconManager(),
      lastObjectives: [],
      lastHtnPlan: [],
      lastSquads: [],
      lastCounterAdviceTh: 'กำลังวิเคราะห์แนวรบจากหน่วยลาดตระเวน',
      lastThreatLevel: 0,
      lastMyStrength: 0,
      lastEnemyStrength: 0,
      lastObservedArchetype: 'unknown',
      lastVisibleUnits: 0,
      lastVisibleBuildings: 0,
      lastRememberedContacts: 0,
      lastScoutedPct: 5,
      lastSuspectedBase: null,
      lastDecisionMs: 0,
      unitsDestroyed: 0,
      unitsLost: 0,
      firstContactSec: null,
      opponentUsedNuke: false,
      flankSideSign: team % 2 === 0 ? 1 : -1,
      reconSectorCursor: team * 3,
      lastObservedComp: { infantry: 0, armor: 0, air: 0, mech: 0 },
    };
  }

  /**
   * Event-driven hook invoked by GameSimulation to track combat outcomes & nuclear events
   * cleanly without per-frame polling overhead.
   */
  onSimulationEvent(ev: SimulationEvent): void {
    if (ev.type === 'unit_destroyed') {
      const victimBrain = this.brains.get(ev.team);
      if (victimBrain) {
        victimBrain.unitsLost += 1;
      }
      if (ev.killerTeam !== undefined && ev.killerTeam !== null) {
        const killerBrain = this.brains.get(ev.killerTeam);
        if (killerBrain && this.sim.areTeamsHostile(ev.killerTeam, ev.team)) {
          killerBrain.unitsDestroyed += 1;
        }
      }
    } else if (ev.type === 'nuclear_detonation') {
      for (const [team, brain] of this.brains.entries()) {
        if (this.sim.areTeamsHostile(team, ev.team)) {
          brain.opponentUsedNuke = true;
        }
      }
    }
  }

  /**
   * Records match results into Persistent Learning Memory (Contextual Bandit + Opponent Profile).
   */
  onMatchEnded(outcome: MatchOutcome): void {
    if (this.matchOutcomeRecorded || outcome === MatchOutcome.Ongoing) return;
    this.matchOutcomeRecorded = true;

    const difficulty = normalizeAiDifficulty(this.sim.getDifficulty());
    const durationSec = this.sim.getElapsedSeconds();

    for (const [team, brain] of this.brains.entries()) {
      const teamInfo = this.sim.getTeamInfo(team);
      const alliedWithPlayer = this.sim.areTeamsAllied(team, PLAYER_TEAM);
      const won =
        outcome === MatchOutcome.Victory
          ? alliedWithPlayer
          : !alliedWithPlayer && this.sim.isTeamAlive(team);

      this.learningManager.recordMatchOutcome({
        factionId: teamInfo.factionId,
        difficulty,
        primaryStrategy: brain.doctrine,
        opponentArchetype: brain.lastObservedArchetype,
        won,
        durationSec,
        unitsDestroyed: brain.unitsDestroyed,
        unitsLost: brain.unitsLost,
        observedOpponentComposition: brain.lastObservedComp,
        opponentUsedNuke: brain.opponentUsedNuke,
        firstEnemyContactSec: brain.firstContactSec ?? undefined,
      });
    }
  }

  update(dt: number): void {
    const teamCount = this.sim.getTeamCount();
    const diffProfile = getAiDifficultyProfile(this.sim.getDifficulty());
    const startTeam = this.aiControlsTeamZero ? 0 : 1;

    // Scale combat unit cap gracefully in 8–16 team epic wars to guarantee smooth framerate
    const baseCap = 8 + diffProfile.tierIndex * 2;
    const maxCombatUnits =
      teamCount <= 4
        ? baseCap
        : teamCount <= 8
          ? Math.max(6, Math.floor(baseCap * 0.72))
          : Math.max(4, Math.floor(baseCap * 0.5));

    for (let team = startTeam; team < teamCount; team++) {
      if (!this.sim.isTeamAlive(team)) {
        continue;
      }

      let brain = this.brains.get(team);
      if (!brain) {
        brain = this.createTeamBrain(team);
        this.brains.set(team, brain);
      }

      // Fair Play Guarantee: ZERO free resource injection!
      brain.timer += dt;
      brain.attackCooldown = Math.max(0, brain.attackCooldown - dt);
      brain.reconCooldown = Math.max(0, brain.reconCooldown - dt);

      // Staggered interval check (slightly faster cadence in large battles still capped cleanly)
      const effectiveInterval =
        teamCount >= 10
          ? diffProfile.decisionIntervalSec * 1.25
          : diffProfile.decisionIntervalSec;

      if (brain.timer < effectiveInterval) {
        continue;
      }
      brain.timer = 0;

      const tStart = nowMsPrecise();
      this.executeTeamCommanderCycle(brain, maxCombatUnits);
      brain.lastDecisionMs = Number((nowMsPrecise() - tStart).toFixed(3));
    }
  }

  private executeTeamCommanderCycle(brain: TeamCommanderBrain, maxCombatUnits: number): void {
    const team = brain.team;
    const teamInfo = this.sim.getTeamInfo(team);
    const factionDoctrine = FACTION_AI_DOCTRINES[teamInfo.factionId];
    const diffProfile = getAiDifficultyProfile(this.sim.getDifficulty());
    const map = this.sim.getMap();
    const elapsedSeconds = this.sim.getElapsedSeconds();

    const myBuildings = this.sim.getBuildingsForTeam(team);
    const core =
      myBuildings.find((b) => b.typeId === BuildingTypeId.CommandCore) ?? myBuildings[0];
    if (!core) return;
    const baseCenter: TileCoord = {
      col: Math.round(core.col + core.widthTiles * 0.5),
      row: Math.round(core.row + core.heightTiles * 0.5),
    };

    const allUnits = this.sim.getUnits();
    const allBuildings = this.sim.getBuildings();
    const myUnits = allUnits.filter((u) => u.team === team && u.hp > 0);
    const alliedUnits = allUnits.filter((u) => u.hp > 0 && this.sim.areTeamsAllied(u.team, team));
    const alliedBuildings = allBuildings.filter(
      (b) => b.hp > 0 && this.sim.areTeamsAllied(b.team, team),
    );
    const myHarvesters = myUnits.filter((u) => UNIT_TEMPLATES[u.classId]?.isHarvester);
    const myCombatUnits = myUnits.filter((u) => !UNIT_TEMPLATES[u.classId]?.isHarvester);

    // 1. STRICT FOG-OF-WAR PERCEPTION (NeonAIWorldState + NeonReconManager)
    const recon = brain.reconManager.updatePerception(
      team,
      elapsedSeconds,
      map,
      baseCenter,
      alliedUnits,
      alliedBuildings,
      allUnits,
      allBuildings,
      this.sim.getActiveZones(),
      (a, b) => this.sim.areTeamsAllied(a, b),
    );

    if (brain.firstContactSec === null && recon.visibleEnemyUnitsCount > 0) {
      brain.firstContactSec = elapsedSeconds;
    }
    brain.lastObservedComp = {
      infantry: recon.enemyComposition.infantry,
      armor: recon.enemyComposition.armor,
      air: recon.enemyComposition.air,
      mech: recon.enemyComposition.mech,
    };

    const myStrength = myCombatUnits.reduce(
      (sum, u) => sum + NeonCombatAnalyzer.estimateUnitPower(u.classId),
      0,
    );
    const enemyEstimatedStrength = NeonCombatAnalyzer.estimateVisibleEnemyStrength(recon);
    const baseThreatLevel = NeonCombatAnalyzer.computeThreatLevel(recon);
    const economy = this.sim.getEconomy(team);
    const completedTechs = this.sim.getCompletedTechs(team);
    const activeResearch = this.sim.getActiveResearch(team);
    const nuclearCharge = this.sim.getSuperweaponCharge(team);

    const perception: AiPerceptionSnapshot = {
      team,
      factionId: teamInfo.factionId,
      elapsedSeconds,
      baseCenter,
      economy,
      myUnits,
      myCombatUnits,
      myHarvesters,
      myBuildings,
      completedTechs,
      activeResearchId: activeResearch?.upgradeId ?? null,
      nuclearCharge,
      myStrength,
      enemyEstimatedStrength,
      baseThreatLevel,
      recon,
    };

    // 2. UTILITY AI + PERSISTENT BANDIT DOCTRINE SELECTION (10 Doctrines)
    const evalResult = NeonStrategyEvaluator.evaluateBestDoctrine(
      perception,
      factionDoctrine,
      diffProfile,
      this.learningManager,
      brain.doctrine,
    );
    brain.doctrine = evalResult.doctrine;

    // 3. GOAP + HTN STRATEGIC PLANNER
    const plan = NeonStrategicPlanner.buildPlan(perception, brain.doctrine, diffProfile);
    brain.lastObjectives = plan.goals;
    brain.lastHtnPlan = plan.htnSteps;

    // 4. STATETREE OPERATIONAL DIRECTOR
    const opState = NeonTacticalDirector.selectOperationalState(
      perception,
      brain.doctrine,
      diffProfile,
    );
    brain.operationalState = opState;

    // 5. COUNTER-UNIT ANALYSIS
    const counter = NeonCombatAnalyzer.selectCounterPool(
      factionDoctrine,
      recon,
      brain.doctrine,
    );
    brain.lastCounterAdviceTh = counter.labelTh;

    // 6. ECONOMY, BASE CONSTRUCTION & EXPANSION PLANNER (Fair-Play Economy Only)
    this.runEconomyAndConstruction(perception, factionDoctrine, diffProfile, brain.doctrine);

    // 7. TECHNOLOGY RESEARCH EXECUTION
    if (diffProfile.researchEnabled) {
      this.runResearchPlanner(perception, factionDoctrine);
    }

    // 8. PRODUCTION MANAGER (Counter-Unit & Combined-Arms Queueing)
    this.runProductionManager(
      perception,
      factionDoctrine,
      diffProfile,
      counter.pool,
      maxCombatUnits,
    );

    // 9. TACTICAL ABILITIES & STRATEGIC NUCLEAR EXECUTION
    if (diffProfile.abilityUsageEnabled) {
      this.runTacticalAbilities(perception, brain);
    }
    if (
      diffProfile.nuclearEnabled &&
      this.sim.isSuperweaponReady(team) &&
      this.sim.canAffordNuclearWeapon(team) &&
      recon.suspectedEnemyBase
    ) {
      this.sim.fireSuperweapon(recon.suspectedEnemyBase, team);
    }

    // 10. SQUAD MANAGER + EQS FLANKING / RETREAT / RECON / ASSAULT EXECUTION
    this.runTacticalSquadExecution(perception, brain, diffProfile, factionDoctrine);

    // Save live telemetry snapshot for AI Commander Dashboard
    brain.lastThreatLevel = baseThreatLevel;
    brain.lastMyStrength = myStrength;
    brain.lastEnemyStrength = enemyEstimatedStrength;
    brain.lastObservedArchetype = recon.observedArchetype;
    brain.lastVisibleUnits = recon.visibleEnemyUnitsCount;
    brain.lastVisibleBuildings = recon.visibleEnemyBuildingsCount;
    brain.lastRememberedContacts = recon.rememberedEnemies.length;
    brain.lastScoutedPct = recon.scoutedFrontierPct;
    brain.lastSuspectedBase = recon.suspectedEnemyBase;
  }

  private runEconomyAndConstruction(
    state: AiPerceptionSnapshot,
    factionDoctrine: (typeof FACTION_AI_DOCTRINES)[keyof typeof FACTION_AI_DOCTRINES],
    diff: ReturnType<typeof getAiDifficultyProfile>,
    doctrine: AiStrategicDoctrine,
  ): void {
    const { team, economy, myBuildings, baseCenter } = state;
    const hasCompleted = (typeId: BuildingTypeId): boolean =>
      myBuildings.some((b) => b.typeId === typeId && b.isComplete);
    const countType = (typeId: BuildingTypeId): number =>
      myBuildings.filter((b) => b.typeId === typeId).length;

    // Priority 1: Power grid stability
    if (
      economy.lowPower ||
      economy.energyProduced - economy.energyConsumed < 22 ||
      countType(BuildingTypeId.PowerReactor) === 0
    ) {
      if (this.tryBuildNear(team, BuildingTypeId.PowerReactor, baseCenter.col, baseCenter.row)) {
        return;
      }
    }

    // Priority 2: Crystal Refinery (and 2nd expansion refinery for Expansion / high-econ play)
    const desiredRefineries =
      doctrine === AiStrategicDoctrine.Expansion || diff.tierIndex >= 4 ? 2 : 1;
    if (
      countType(BuildingTypeId.CrystalRefinery) < desiredRefineries &&
      hasCompleted(BuildingTypeId.PowerReactor) &&
      (countType(BuildingTypeId.CrystalRefinery) === 0 || state.elapsedSeconds > 75)
    ) {
      if (this.tryBuildNear(team, BuildingTypeId.CrystalRefinery, baseCenter.col, baseCenter.row)) {
        return;
      }
    }

    // Priority 3: Defense perimeter when threatened or playing Turtle / DefensiveCounterattack
    const desiredDefenses =
      doctrine === AiStrategicDoctrine.Turtle ||
      doctrine === AiStrategicDoctrine.DefensiveCounterattack ||
      state.baseThreatLevel >= 40
        ? diff.maxDefenseStructures
        : Math.max(1, Math.floor(diff.maxDefenseStructures * 0.5));

    const currentDefenses =
      countType(BuildingTypeId.DefenseTower) + countType(BuildingTypeId.ArtilleryTurret);
    if (
      currentDefenses < desiredDefenses &&
      hasCompleted(BuildingTypeId.Barracks) &&
      (state.baseThreatLevel >= 35 || economy.credits >= 680)
    ) {
      const defType =
        countType(BuildingTypeId.DefenseTower) >= 2 && hasCompleted(BuildingTypeId.WarFactory)
          ? BuildingTypeId.ArtilleryTurret
          : BuildingTypeId.DefenseTower;
      if (this.tryBuildNear(team, defType, baseCenter.col, baseCenter.row)) {
        return;
      }
    }

    // Priority 4: Follow Faction Doctrine Build Order (Barracks -> WarFactory -> Radar -> ResearchLab -> Airfield -> Mech -> Specialty -> Nuclear)
    for (const bType of factionDoctrine.buildOrderPriority) {
      if (bType === BuildingTypeId.PowerReactor || bType === BuildingTypeId.CrystalRefinery) {
        continue;
      }
      if (bType === factionDoctrine.nuclearBuilding && !diff.nuclearEnabled) {
        continue;
      }
      if (bType === BuildingTypeId.ResearchLab && !diff.researchEnabled) {
        continue;
      }

      const maxAllowed =
        bType === BuildingTypeId.WarFactory && doctrine === AiStrategicDoctrine.MassProduction
          ? 2
          : 1;
      if (countType(bType) >= maxAllowed) continue;

      const tpl = BUILDING_TEMPLATES[bType];
      if (!tpl) continue;
      if (tpl.requires && tpl.requires.some((req) => !hasCompleted(req))) continue;
      if (economy.credits < tpl.creditCost) continue;

      if (this.tryBuildNear(team, bType, baseCenter.col, baseCenter.row)) {
        return;
      }
    }
  }

  private runResearchPlanner(
    state: AiPerceptionSnapshot,
    factionDoctrine: (typeof FACTION_AI_DOCTRINES)[keyof typeof FACTION_AI_DOCTRINES],
  ): void {
    if (state.activeResearchId !== null) return;
    if (!this.sim.hasCompletedBuilding(BuildingTypeId.ResearchLab, state.team)) return;

    for (const techId of factionDoctrine.techPriority) {
      if (state.completedTechs.has(techId)) continue;
      const tpl = TECH_UPGRADES[techId];
      if (!tpl) continue;
      if (tpl.requiresTech && !state.completedTechs.has(tpl.requiresTech)) continue;
      if (this.sim.startResearch(techId, state.team)) {
        return;
      }
    }
  }

  private runProductionManager(
    state: AiPerceptionSnapshot,
    factionDoctrine: (typeof FACTION_AI_DOCTRINES)[keyof typeof FACTION_AI_DOCTRINES],
    diff: ReturnType<typeof getAiDifficultyProfile>,
    counterPool: readonly UnitClassId[],
    maxCombatUnits: number,
  ): void {
    const { team, myHarvesters, myCombatUnits, myBuildings, economy } = state;
    const queue = this.sim.getProductionQueue(team);
    if (queue.length >= 3) return;

    const hasCompleted = (typeId: BuildingTypeId): boolean =>
      myBuildings.some((b) => b.typeId === typeId && b.isComplete);

    // 1. Fair-play economy harvester replacement / scaling
    const queuedHarvesters = queue.filter((q) => q.unitClassId === UnitClassId.NeonHarvester).length;
    if (
      myHarvesters.length + queuedHarvesters < diff.maxHarvesters &&
      hasCompleted(BuildingTypeId.CrystalRefinery) &&
      economy.credits >= UNIT_TEMPLATES[UnitClassId.NeonHarvester].creditCost
    ) {
      if (this.sim.queueUnitProduction(UnitClassId.NeonHarvester, team)) {
        return;
      }
    }

    if (myCombatUnits.length >= maxCombatUnits) return;

    // 2. Build candidate list: counter-unit priority scaled by difficulty counterUnitAccuracy
    const candidates: UnitClassId[] = [];
    const useCounterFirst =
      ((Math.floor(state.elapsedSeconds) + team) % 100) / 100 <= diff.counterUnitAccuracy;

    if (useCounterFirst) {
      candidates.push(...counterPool);
    }

    // Add faction exclusive & infantry roster diversity
    const exclusives = FACTION_EXCLUSIVE_UNITS[state.factionId] ?? [];
    const infantry60 = FACTION_INFANTRY_60[state.factionId] ?? [];
    candidates.push(
      ...factionDoctrine.unitPools.heavyArmor,
      ...factionDoctrine.unitPools.air,
      ...factionDoctrine.unitPools.eliteMech,
      ...exclusives.slice(0, 4),
      ...infantry60.slice(0, 3),
      ...factionDoctrine.unitPools.infantry,
      UnitClassId.StriderInfantry,
    );

    // Rotate starting offset deterministically so AI produces balanced combined-arms instead of 1 unit spam
    const startIdx = (myCombatUnits.length + queue.length + team) % Math.max(1, candidates.length);
    for (let i = 0; i < candidates.length; i++) {
      const classId = candidates[(startIdx + i) % candidates.length];
      const tpl = UNIT_TEMPLATES[classId];
      if (!tpl || tpl.isHarvester) continue;
      if (tpl.factionOnly && tpl.factionOnly !== state.factionId) continue;
      if (!hasCompleted(tpl.producedBy)) continue;
      if (economy.credits < tpl.creditCost || economy.crystals < tpl.crystalCost) continue;
      if (this.sim.queueUnitProduction(classId, team)) {
        return;
      }
    }
  }

  private runTacticalAbilities(
    state: AiPerceptionSnapshot,
    brain: TeamCommanderBrain,
  ): void {
    const statuses = this.sim.getTacticalAbilityStatuses(state.team);
    const map = this.sim.getMap();

    for (const st of statuses) {
      if (!st.ready) continue;

      // Recon/Radar scan when enemy base isn't confirmed yet
      if (
        (st.abilityId === 'tactical_radar' ||
          st.abilityId === 'stealth_scan' ||
          st.abilityId === 'orbital_satellite') &&
        state.elapsedSeconds - brain.reconManager.getLastScanTime() > 45
      ) {
        const scanTarget =
          state.recon.suspectedEnemyBase ??
          brain.reconManager.pickUnexploredReconTarget(map, ++brain.reconSectorCursor);
        if (this.sim.castTacticalAbility(st.abilityId, scanTarget, state.team)) {
          brain.reconManager.markScanTime(state.elapsedSeconds);
          return;
        }
      }

      // Offensive tactical strikes strictly on legitimately seen enemy positions
      const strikeTarget = state.recon.nearestThreatToBase ?? state.recon.suspectedEnemyBase;
      if (strikeTarget) {
        if (this.sim.castTacticalAbility(st.abilityId, strikeTarget, state.team)) {
          return;
        }
      }
    }
  }

  private runTacticalSquadExecution(
    state: AiPerceptionSnapshot,
    brain: TeamCommanderBrain,
    diff: ReturnType<typeof getAiDifficultyProfile>,
    factionDoctrine: (typeof FACTION_AI_DOCTRINES)[keyof typeof FACTION_AI_DOCTRINES],
  ): void {
    const map = this.sim.getMap();
    const attackTarget = state.recon.suspectedEnemyBase ?? state.recon.nearestThreatToBase;
    const retreatPoint = NeonTacticalDirector.computeRetreatRallyPoint(
      map,
      state.baseCenter,
      state.recon.nearestThreatToBase,
    );

    const flankCandidate =
      attackTarget && diff.flankingSkill >= 0.35
        ? NeonTacticalDirector.computeFlankWaypoint(
            map,
            state.baseCenter,
            attackTarget,
            brain.flankSideSign,
          )
        : null;

    const breakdown = NeonSquadManager.buildSquadBreakdown(
      state.myCombatUnits,
      brain.operationalState,
      attackTarget,
      flankCandidate ? { col: flankCandidate.col, row: flankCandidate.row } : null,
      retreatPoint,
      state.recon.nearestThreatToBase,
      diff.retreatMicroEnabled ? diff.retreatHpRatio : 0,
    );
    brain.lastSquads = breakdown.squads;

    // 1. Tactical Retreat Micro for critically damaged units
    if (diff.retreatMicroEnabled && breakdown.retreatingIds.length > 0) {
      this.sim.orderUnitsMove(breakdown.retreatingIds, retreatPoint, false);
    }

    // 2. Immediate Base Defense Intercept
    if (
      brain.operationalState === AiOperationalState.BaseDefense &&
      state.recon.nearestThreatToBase &&
      breakdown.defenseIds.length > 0
    ) {
      this.sim.orderUnitsAttackMove(
        breakdown.defenseIds,
        state.recon.nearestThreatToBase,
        state.team,
      );
      return;
    }

    // 3. Legitimate Fog-of-War Reconnaissance (scout unexplored sectors when enemy base is unknown)
    if (
      !state.recon.suspectedEnemyBase &&
      brain.reconCooldown <= 0 &&
      (breakdown.reconIds.length > 0 || state.myCombatUnits.length >= 2)
    ) {
      const scoutIds =
        breakdown.reconIds.length > 0
          ? breakdown.reconIds
          : state.myCombatUnits
              .filter((u) => u.status === UnitOrderStatus.Idle)
              .slice(0, 2)
              .map((u) => u.id);

      if (scoutIds.length > 0) {
        const exploreTarget = brain.reconManager.pickUnexploredReconTarget(
          map,
          ++brain.reconSectorCursor,
        );
        this.sim.orderUnitsAttackMove(scoutIds, exploreTarget, state.team);
        brain.reconCooldown = Math.max(8, 20 - diff.reconPriority * 10);
      }
    }

    // 4. Coordinated Offensive Assault / Flank Envelopment / Siege Push
    const minAttackForce = Math.max(
      3,
      this.sim.getTeamCount() >= 10
        ? Math.floor(diff.attackSquadMinSize * 0.65)
        : diff.attackSquadMinSize,
    );

    if (brain.attackCooldown > 0 || state.myCombatUnits.length < minAttackForce) {
      return;
    }

    // Choose legitimate target: discovered enemy base/contact OR unexplored frontier push
    const primaryTarget =
      attackTarget ??
      brain.reconManager.pickUnexploredReconTarget(map, ++brain.reconSectorCursor);

    const idleOrReadyVanguard = [...breakdown.vanguardIds, ...breakdown.siegeIds];
    let launched = false;

    if (idleOrReadyVanguard.length > 0) {
      launched =
        this.sim.orderUnitsAttackMove(idleOrReadyVanguard, primaryTarget, state.team) || launched;
    }

    if (breakdown.flankerIds.length > 0) {
      const shouldFlank =
        flankCandidate !== null &&
        (brain.doctrine === AiStrategicDoctrine.Flanking ||
          factionDoctrine.flankTendency >= 0.6 ||
          diff.flankingSkill >= 0.7);
      const flankTarget = shouldFlank
        ? { col: flankCandidate!.col, row: flankCandidate!.row }
        : primaryTarget;
      launched =
        this.sim.orderUnitsAttackMove(breakdown.flankerIds, flankTarget, state.team) || launched;
      // Alternate flank axis between waves so encirclement hits different angles
      brain.flankSideSign = brain.flankSideSign === 1 ? -1 : 1;
    }

    if (launched) {
      brain.attackCooldown = diff.attackCooldownSec;
    }
  }

  private tryBuildNear(
    team: TeamIndex,
    typeId: BuildingTypeId,
    originCol: number,
    originRow: number,
  ): boolean {
    for (const [dc, dr] of BUILD_OFFSETS) {
      const col = originCol + dc;
      const row = originRow + dr;
      if (this.sim.placeBuilding(typeId, col, row, 0, team)) {
        return true;
      }
    }
    return false;
  }

  /**
   * Returns live structured telemetry for a specific AI team (used by AI Commander Dashboard & tests).
   */
  getTeamTelemetry(team: TeamIndex): AiTeamCommanderTelemetry | null {
    const brain = this.brains.get(team);
    if (!brain) return null;
    const teamInfo = this.sim.getTeamInfo(team);
    const factionDoc = FACTION_AI_DOCTRINES[teamInfo.factionId];
    const diffProfile = getAiDifficultyProfile(this.sim.getDifficulty());
    const economy = this.sim.getEconomy(team);
    const myUnits = this.sim.getUnitsForTeam(team);
    const myBuildings = this.sim.getBuildingsForTeam(team);
    const activeRes = this.sim.getActiveResearch(team);

    return {
      teamIndex: team,
      teamNameTh: teamInfo.nameTh,
      factionId: teamInfo.factionId,
      factionNameEn: factionDoc.factionNameEn,
      commanderTh: factionDoc.commanderTh,
      difficulty: diffProfile.id,
      difficultyLabelTh: diffProfile.labelTh,
      doctrine: brain.doctrine,
      doctrineNameTh: AI_STRATEGY_META[brain.doctrine].nameTh,
      operationalState: brain.operationalState,
      threatLevel: brain.lastThreatLevel,
      militaryStrength: brain.lastMyStrength,
      enemyEstimatedStrength: brain.lastEnemyStrength,
      economyCredits: Math.round(economy.credits),
      economyCrystals: Math.round(economy.crystals),
      harvesterCount: myUnits.filter((u) => UNIT_TEMPLATES[u.classId]?.isHarvester).length,
      refineryCount: myBuildings.filter((b) => b.typeId === BuildingTypeId.CrystalRefinery).length,
      lowPower: economy.lowPower,
      techCount: this.sim.getCompletedTechs(team).size,
      activeResearchName: activeRes ? TECH_UPGRADES[activeRes.upgradeId]?.name ?? null : null,
      nuclearChargePct: Math.round(this.sim.getSuperweaponCharge(team) * 100),
      activeObjectives: brain.lastObjectives,
      htnPlan: brain.lastHtnPlan,
      squads: brain.lastSquads,
      reconIntel: {
        visibleEnemyUnits: brain.lastVisibleUnits,
        visibleEnemyBuildings: brain.lastVisibleBuildings,
        rememberedContacts: brain.lastRememberedContacts,
        observedArchetype: brain.lastObservedArchetype,
        scoutedFrontierPct: brain.lastScoutedPct,
        suspectedEnemyBase: brain.lastSuspectedBase,
      },
      counterRecommendationTh: brain.lastCounterAdviceTh,
      lastDecisionMs: brain.lastDecisionMs,
    };
  }

  /**
   * Returns complete AI Commander Dashboard telemetry across all active AI teams + Persistent Learning summary.
   */
  getDashboardSummary(): AiDashboardSummary {
    const teams: AiTeamCommanderTelemetry[] = [];
    let cpuSum = 0;

    for (const team of this.brains.keys()) {
      if (!this.sim.isTeamAlive(team)) continue;
      const telemetry = this.getTeamTelemetry(team);
      if (telemetry) {
        teams.push(telemetry);
        cpuSum += telemetry.lastDecisionMs;
      }
    }

    return {
      difficulty: normalizeAiDifficulty(this.sim.getDifficulty()),
      aiTeamCount: teams.length,
      avgDecisionCpuMs:
        teams.length > 0 ? Number((cpuSum / teams.length).toFixed(3)) : 0,
      fairPlayFogEnforced: true,
      zeroFreeResourceCheat: true,
      teams,
      learning: this.learningManager.getSummary(),
    };
  }
}
