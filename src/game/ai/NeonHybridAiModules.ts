import { BuildingTypeId, BUILDING_TEMPLATES } from '../data/buildingTemplates';
import { FactionId } from '../data/factions';
import { TechUpgradeId, TECH_UPGRADES } from '../data/techUpgrades';
import { UnitCategory, UnitClassId, UNIT_TEMPLATES } from '../data/unitTemplates';
import { getTileAt } from '../simulation/mapGenerator';
import {
  ActiveTacticalZone,
  BattlefieldMap,
  BuildingState,
  TeamEconomy,
  TeamIndex,
  TileCoord,
  UnitState,
} from '../simulation/types';
import {
  ALL_AI_STRATEGIES,
  AiDifficultyProfile,
  AiEqsCandidate,
  AiGoapGoal,
  AiHtnPlanStep,
  AiOperationalState,
  AiReconIntel,
  AiSpottedEnemyRecord,
  AiSquadState,
  AiStrategicDoctrine,
  FactionAiDoctrineProfile,
  OpponentArchetype,
} from './NeonAiTypes';
import { NeonLearningManager } from './NeonPersistentLearning';

const MEMORY_STALE_SECONDS = 48;

export interface AiPerceptionSnapshot {
  team: TeamIndex;
  factionId: FactionId;
  elapsedSeconds: number;
  baseCenter: TileCoord;
  economy: TeamEconomy;
  myUnits: UnitState[];
  myCombatUnits: UnitState[];
  myHarvesters: UnitState[];
  myBuildings: BuildingState[];
  completedTechs: ReadonlySet<TechUpgradeId>;
  activeResearchId: TechUpgradeId | null;
  nuclearCharge: number;
  myStrength: number;
  enemyEstimatedStrength: number;
  baseThreatLevel: number; // 0..100
  recon: AiReconIntel;
}

/**
 * NeonReconManager — Strictly Fog-of-War Compliant Intelligence & Recon Memory.
 * Fair Play Rule: NEVER reads enemy units or buildings outside genuine allied vision radius
 * or active allied sensor zones. Respects stealth/optical cloak!
 */
export class NeonReconManager {
  private readonly remembered = new Map<string, AiSpottedEnemyRecord>();
  private readonly visitedSectors = new Set<string>();
  private lastScanAtSec = -999;

  reset(): void {
    this.remembered.clear();
    this.visitedSectors.clear();
    this.lastScanAtSec = -999;
  }

  markScanTime(elapsedSec: number): void {
    this.lastScanAtSec = elapsedSec;
  }

  getLastScanTime(): number {
    return this.lastScanAtSec;
  }

  /**
   * Builds strictly Fog-of-War compliant enemy intelligence for `team`.
   */
  updatePerception(
    team: TeamIndex,
    elapsedSeconds: number,
    map: BattlefieldMap,
    baseCenter: TileCoord,
    alliedUnits: readonly UnitState[],
    alliedBuildings: readonly BuildingState[],
    allUnits: readonly UnitState[],
    allBuildings: readonly BuildingState[],
    activeZones: readonly ActiveTacticalZone[],
    areTeamsAllied: (a: TeamIndex, b: TeamIndex) => boolean,
  ): AiReconIntel {
    // 1. Collect genuine allied vision emitters (units + completed buildings + active sensor zones)
    const sensors: Array<{ col: number; row: number; rSq: number; detectsCloak: boolean }> = [];

    for (const u of alliedUnits) {
      if (u.hp <= 0) continue;
      const r = Math.max(4, UNIT_TEMPLATES[u.classId]?.visionRange ?? 7);
      sensors.push({ col: u.col, row: u.row, rSq: r * r, detectsCloak: false });
      const secKey = `${Math.floor(u.col / 8)},${Math.floor(u.row / 8)}`;
      this.visitedSectors.add(secKey);
    }

    for (const b of alliedBuildings) {
      if (b.hp <= 0) continue;
      const r = Math.max(6, BUILDING_TEMPLATES[b.typeId]?.visionRange ?? 9);
      const bc = b.col + b.widthTiles * 0.5;
      const br = b.row + b.heightTiles * 0.5;
      const isRadar =
        b.typeId === BuildingTypeId.RadarStation ||
        b.typeId === BuildingTypeId.TacticalRadarDepot ||
        b.typeId === BuildingTypeId.QuantumScanner ||
        b.typeId === BuildingTypeId.SatelliteUplink ||
        b.typeId === BuildingTypeId.ReconTower;
      sensors.push({ col: bc, row: br, rSq: r * r, detectsCloak: isRadar });
      const secKey = `${Math.floor(bc / 8)},${Math.floor(br / 8)}`;
      this.visitedSectors.add(secKey);
    }

    for (const z of activeZones) {
      if (!areTeamsAllied(z.team, team)) continue;
      if (
        z.kind === 'radar_reveal' ||
        z.kind === 'stealth_scan' ||
        z.kind === 'satellite_reveal' ||
        z.kind === 'nuclear_fallout'
      ) {
        sensors.push({
          col: z.col,
          row: z.row,
          rSq: z.radius * z.radius,
          detectsCloak: true,
        });
      }
    }

    const canSee = (col: number, row: number, isCloaked: boolean): boolean => {
      for (const s of sensors) {
        const dx = s.col - col;
        const dy = s.row - row;
        const dSq = dx * dx + dy * dy;
        if (dSq <= s.rSq) {
          if (!isCloaked || s.detectsCloak || dSq <= 3.2 * 3.2) {
            return true;
          }
        }
      }
      return false;
    };

    // 2. Scan ONLY legitimately visible enemy units & buildings
    let visibleEnemyUnitsCount = 0;
    let visibleEnemyBuildingsCount = 0;
    const seenNowIds = new Set<string>();

    for (const u of allUnits) {
      if (u.hp <= 0 || areTeamsAllied(u.team, team)) continue;
      const tpl = UNIT_TEMPLATES[u.classId];
      const isCloaked = Boolean(tpl?.canCloak && u.attackCooldownRemaining <= 0.15);
      if (!canSee(u.col, u.row, isCloaked)) continue;

      visibleEnemyUnitsCount++;
      seenNowIds.add(u.id);
      this.remembered.set(u.id, {
        entityId: u.id,
        team: u.team,
        kind: 'unit',
        classOrTypeId: u.classId,
        col: u.col,
        row: u.row,
        hpRatio: u.hp / Math.max(1, u.maxHp),
        lastSeenAtSec: elapsedSeconds,
        isAir: tpl?.category === UnitCategory.Aircraft || tpl?.category === UnitCategory.Drone,
        isHeavy: tpl?.category === UnitCategory.Vehicle || tpl?.category === UnitCategory.Artillery,
        isMech:
          tpl?.category === UnitCategory.Walker || tpl?.category === UnitCategory.Experimental,
      });
    }

    for (const b of allBuildings) {
      if (b.hp <= 0 || areTeamsAllied(b.team, team)) continue;
      const bc = b.col + b.widthTiles * 0.5;
      const br = b.row + b.heightTiles * 0.5;
      if (!canSee(bc, br, false)) continue;

      visibleEnemyBuildingsCount++;
      seenNowIds.add(b.id);
      this.remembered.set(b.id, {
        entityId: b.id,
        team: b.team,
        kind: 'building',
        classOrTypeId: b.typeId,
        col: bc,
        row: br,
        hpRatio: b.hp / Math.max(1, b.maxHp),
        lastSeenAtSec: elapsedSeconds,
        isCommandCore: b.typeId === BuildingTypeId.CommandCore,
        isRefinery: b.typeId === BuildingTypeId.CrystalRefinery,
      });
    }

    // 3. Prune stale contacts & contacts in areas currently visible where entity is gone
    const activeContacts: AiSpottedEnemyRecord[] = [];
    for (const [id, rec] of this.remembered.entries()) {
      const age = elapsedSeconds - rec.lastSeenAtSec;
      if (age > MEMORY_STALE_SECONDS) {
        this.remembered.delete(id);
        continue;
      }
      if (!seenNowIds.has(id) && age > 1.5 && canSee(rec.col, rec.row, false)) {
        // We are actively looking at its last position and it is no longer there
        this.remembered.delete(id);
        continue;
      }
      activeContacts.push(rec);
    }

    // 4. Aggregate composition, nearest threat to base, and suspected enemy base (strictly from seen intel)
    const comp = { infantry: 0, armor: 0, air: 0, mech: 0, buildings: 0 };
    let nearestThreatToBase: TileCoord | null = null;
    let nearestThreatDist = Infinity;
    let suspectedEnemyBase: TileCoord | null = null;
    let bestBasePriority = -1;

    for (const rec of activeContacts) {
      const dist = Math.hypot(rec.col - baseCenter.col, rec.row - baseCenter.row);
      if (rec.kind === 'unit') {
        if (rec.isAir) comp.air++;
        else if (rec.isMech) comp.mech++;
        else if (rec.isHeavy) comp.armor++;
        else comp.infantry++;

        if (dist < nearestThreatDist) {
          nearestThreatDist = dist;
          nearestThreatToBase = { col: Math.round(rec.col), row: Math.round(rec.row) };
        }
      } else {
        comp.buildings++;
        const prio = rec.isCommandCore ? 100 : rec.isRefinery ? 65 : 40;
        if (prio > bestBasePriority) {
          bestBasePriority = prio;
          suspectedEnemyBase = { col: Math.round(rec.col), row: Math.round(rec.row) };
        }
      }
    }

    const totalUnitContacts = comp.infantry + comp.armor + comp.air + comp.mech;
    let observedArchetype: OpponentArchetype = 'unknown';
    if (totalUnitContacts >= 2 || comp.buildings >= 2) {
      if (elapsedSeconds < 115 && nearestThreatDist < 24 && totalUnitContacts >= 3) {
        observedArchetype = 'rusher';
      } else if (comp.air >= 2 && comp.air / Math.max(1, totalUnitContacts) >= 0.33) {
        observedArchetype = 'air_dominant';
      } else if (comp.mech >= 2 && comp.mech / Math.max(1, totalUnitContacts) >= 0.28) {
        observedArchetype = 'mech_tech';
      } else if (comp.armor >= 3 && comp.armor / Math.max(1, totalUnitContacts) >= 0.45) {
        observedArchetype = 'armor_heavy';
      } else if (comp.buildings >= 4 && totalUnitContacts <= 2) {
        observedArchetype = 'turtle_siege';
      } else {
        observedArchetype = 'balanced';
      }
    }

    const totalSectors = Math.max(1, Math.ceil(map.cols / 8) * Math.ceil(map.rows / 8));
    const scoutedFrontierPct = Math.min(
      100,
      Math.round((this.visitedSectors.size / totalSectors) * 100),
    );

    return {
      visibleEnemyUnitsCount,
      visibleEnemyBuildingsCount,
      rememberedEnemies: activeContacts,
      suspectedEnemyBase,
      nearestThreatToBase,
      nearestThreatDist,
      enemyComposition: comp,
      observedArchetype,
      scoutedFrontierPct,
      lastReconScanAtSec: this.lastScanAtSec,
    };
  }

  /**
   * Computes a legitimate unexplored patrol coordinate on the map (without peeking at hidden spawns).
   */
  pickUnexploredReconTarget(map: BattlefieldMap, seedOffset: number): TileCoord {
    const sectorsX = Math.max(2, Math.floor(map.cols / 8));
    const sectorsY = Math.max(2, Math.floor(map.rows / 8));

    // Try unvisited sectors deterministically rotated by seedOffset
    const total = sectorsX * sectorsY;
    for (let i = 0; i < total; i++) {
      const idx = (i + seedOffset * 7) % total;
      const sx = idx % sectorsX;
      const sy = Math.floor(idx / sectorsX);
      if (this.visitedSectors.has(`${sx},${sy}`)) continue;
      const col = Math.min(map.cols - 3, Math.max(2, sx * 8 + 4));
      const row = Math.min(map.rows - 3, Math.max(2, sy * 8 + 4));
      if (getTileAt(map, col, row)?.walkable) {
        return { col, row };
      }
    }

    // Fallback: map center patrol
    return { col: Math.floor(map.cols / 2), row: Math.floor(map.rows / 2) };
  }
}

/**
 * NeonCombatAnalyzer & ThreatAnalyzer — Computes force power, threat level, and counter-unit picks.
 */
export class NeonCombatAnalyzer {
  static estimateUnitPower(classId: UnitClassId): number {
    const tpl = UNIT_TEMPLATES[classId];
    if (!tpl || tpl.isHarvester) return 0;
    return Math.round((tpl.maxHp + tpl.maxShield) * 0.1 + tpl.damage * 1.4);
  }

  static computeThreatLevel(recon: AiReconIntel): number {
    let threat = 0;
    if (recon.nearestThreatDist < 12) threat += 58;
    else if (recon.nearestThreatDist < 20) threat += 34;
    else if (recon.nearestThreatDist < 32) threat += 15;

    threat += Math.min(35, recon.visibleEnemyUnitsCount * 5.5);
    threat += Math.min(18, recon.enemyComposition.mech * 6 + recon.enemyComposition.air * 4);
    return Math.max(0, Math.min(100, Math.round(threat)));
  }

  static estimateVisibleEnemyStrength(recon: AiReconIntel): number {
    const c = recon.enemyComposition;
    return c.infantry * 18 + c.armor * 42 + c.air * 38 + c.mech * 68 + c.buildings * 24;
  }

  /**
   * Selects the best counter unit pool + Thai tactical counter advisory based on observed enemy intel.
   */
  static selectCounterPool(
    doctrine: FactionAiDoctrineProfile,
    recon: AiReconIntel,
    strategy: AiStrategicDoctrine,
  ): { pool: readonly UnitClassId[]; labelTh: string } {
    const c = recon.enemyComposition;

    if (c.air >= 2 && c.air >= c.armor) {
      return {
        pool: doctrine.unitPools.antiAir,
        labelTh: 'แก้ทางอากาศยานข้าศึก (ส่งหน่วยต่อสู้อากาศยาน)',
      };
    }
    if (c.mech >= 2) {
      return {
        pool: doctrine.unitPools.antiArmor,
        labelTh: 'แก้ทางหุ่นรบยักษ์ (ระดมยานเกราะเจาะเกราะหนัก)',
      };
    }
    if (c.armor >= 3) {
      return {
        pool: [...doctrine.unitPools.antiArmor, ...doctrine.unitPools.air],
        labelTh: 'แก้ทางกองยานเกราะหนัก (ยูนิตเจาะเกราะ + โจมตีทางอากาศ)',
      };
    }
    if (strategy === AiStrategicDoctrine.SiegeWarfare) {
      return {
        pool: [...doctrine.unitPools.siege, ...doctrine.unitPools.heavyArmor],
        labelTh: 'จัดทัพปิดล้อมระยะไกล (ปืนใหญ่ + เกราะหนัก)',
      };
    }
    if (strategy === AiStrategicDoctrine.Flanking || strategy === AiStrategicDoctrine.Rush) {
      return {
        pool: [...doctrine.unitPools.scout, ...doctrine.unitPools.infantry, ...doctrine.unitPools.air],
        labelTh: 'จัดทัพเคลื่อนที่เร็วโอบล้อมตีปีก',
      };
    }
    if (strategy === AiStrategicDoctrine.Technology) {
      return {
        pool: [...doctrine.unitPools.eliteMech, ...doctrine.unitPools.air, ...doctrine.unitPools.heavyArmor],
        labelTh: 'จัดทัพเทคโนโลยีชั้นสูง (ไททัน + อากาศยาน)',
      };
    }

    return {
      pool: [
        ...doctrine.unitPools.infantry,
        ...doctrine.unitPools.heavyArmor,
        ...doctrine.unitPools.air,
      ],
      labelTh: 'จัดทัพรบผสมเหล่าสมดุล (Combined Arms)',
    };
  }
}

/**
 * NeonStrategyEvaluator — Utility AI + Persistent Contextual Bandit Evaluator for all 10 Doctrines.
 */
export class NeonStrategyEvaluator {
  static evaluateBestDoctrine(
    state: AiPerceptionSnapshot,
    factionDoctrine: FactionAiDoctrineProfile,
    difficulty: AiDifficultyProfile,
    learning: NeonLearningManager,
    currentDoctrine: AiStrategicDoctrine,
  ): { doctrine: AiStrategicDoctrine; scores: Record<AiStrategicDoctrine, number> } {
    const scores = {} as Record<AiStrategicDoctrine, number>;
    const oppArchetype =
      state.recon.observedArchetype !== 'unknown'
        ? state.recon.observedArchetype
        : learning.getOpponentProfile().dominantArchetype;

    const earlyGame = state.elapsedSeconds < 130;
    const midGame = state.elapsedSeconds >= 130 && state.elapsedSeconds < 320;
    const lateGame = state.elapsedSeconds >= 320;
    const richEcon = state.economy.credits > 1300 || state.myHarvesters.length >= 3;
    const outgunned = state.enemyEstimatedStrength > state.myStrength * 1.25;
    const superiorForce = state.myStrength > Math.max(90, state.enemyEstimatedStrength * 1.35);

    for (const strat of ALL_AI_STRATEGIES) {
      let score = 45 + (factionDoctrine.preferredStrategies[strat] ?? 0);

      // Hysteresis stability so AI doesn't thrash between doctrines every second
      if (strat === currentDoctrine) score += 7;

      // Situational Utility AI curves
      switch (strat) {
        case AiStrategicDoctrine.Rush:
          score += earlyGame ? 16 : -14;
          score += difficulty.aggressionFactor * 12;
          break;
        case AiStrategicDoctrine.Turtle:
          score += state.baseThreatLevel > 55 ? 20 : -4;
          score += outgunned ? 12 : -5;
          break;
        case AiStrategicDoctrine.Expansion:
          score += state.myHarvesters.length < difficulty.maxHarvesters ? 15 : -6;
          score += state.baseThreatLevel < 30 ? 10 : -14;
          break;
        case AiStrategicDoctrine.Technology:
          score += midGame ? 14 : lateGame ? 10 : 4;
          score += state.completedTechs.size < 4 ? 10 : -4;
          score += factionDoctrine.techPriorityWeight * 12;
          if (state.baseThreatLevel > 65) score -= 18;
          break;
        case AiStrategicDoctrine.MassProduction:
          score += richEcon ? 16 : -6;
          score += midGame ? 10 : 4;
          break;
        case AiStrategicDoctrine.Flanking:
          score += difficulty.flankingSkill * 16;
          score += state.recon.suspectedEnemyBase ? 11 : -4;
          break;
        case AiStrategicDoctrine.SiegeWarfare:
          score += lateGame ? 18 : midGame ? 8 : -10;
          score += state.recon.enemyComposition.buildings >= 3 ? 14 : 0;
          break;
        case AiStrategicDoctrine.DefensiveCounterattack:
          score += state.baseThreatLevel >= 40 ? 22 : 2;
          score += outgunned ? 10 : 0;
          break;
        case AiStrategicDoctrine.CombinedArms:
          score += state.myCombatUnits.length >= 6 ? 14 : 5;
          score += superiorForce ? 8 : 2;
          break;
        case AiStrategicDoctrine.AdaptiveHybridWarfare:
          score += difficulty.learningWeight * 18;
          score += oppArchetype !== 'unknown' ? 10 : 0;
          break;
      }

      // Persistent Contextual Bandit Bonus
      score += learning.getStrategyUtilityBonus(
        state.factionId,
        strat,
        oppArchetype,
        difficulty.learningWeight,
      );

      scores[strat] = Math.round(score);
    }

    let bestDoctrine = currentDoctrine;
    let bestScore = -Infinity;
    for (const strat of ALL_AI_STRATEGIES) {
      if (scores[strat] > bestScore) {
        bestScore = scores[strat];
        bestDoctrine = strat;
      }
    }

    return { doctrine: bestDoctrine, scores };
  }
}

/**
 * NeonStrategicPlanner — GOAP Goals + HTN Hierarchical Military Task Planner.
 */
export class NeonStrategicPlanner {
  static buildPlan(
    state: AiPerceptionSnapshot,
    doctrine: AiStrategicDoctrine,
    difficulty: AiDifficultyProfile,
  ): { goals: AiGoapGoal[]; htnSteps: AiHtnPlanStep[] } {
    const goals: AiGoapGoal[] = [];
    const htnSteps: AiHtnPlanStep[] = [];

    // 1. Survival / Base Defense Goal
    if (state.baseThreatLevel >= 38) {
      goals.push({
        id: 'goal_defend_base',
        titleTh: 'สกัดกั้นกองกำลังข้าศึกที่ประชิดฐานทัพ',
        priority: 98,
        status: 'active',
      });
      htnSteps.push({
        id: 'htn_defend_intercept',
        taskTh: 'ระดมหมู่ป้องกันฐานสกัดเป้าหมายภัยคุกคามทันที',
        domain: 'defense',
        status: 'executing',
      });
    }

    // 2. Fair-Play Economy & Power Grid Goal
    if (state.economy.lowPower) {
      goals.push({
        id: 'goal_restore_power',
        titleTh: 'ขยายเตาปฏิกรณ์พลังงานแก้ภาวะไฟตก',
        priority: 92,
        status: 'active',
      });
      htnSteps.push({
        id: 'htn_build_reactor',
        taskTh: 'ก่อสร้าง Power Reactor เพิ่มกำลังไฟฟ้า',
        domain: 'economy',
        status: 'executing',
      });
    }

    if (state.myHarvesters.length < difficulty.maxHarvesters) {
      goals.push({
        id: 'goal_expand_economy',
        titleTh: `ขยายกองรถขุดแร่แอมบริออน (${state.myHarvesters.length}/${difficulty.maxHarvesters})`,
        priority: doctrine === AiStrategicDoctrine.Expansion ? 86 : 74,
        status: 'active',
      });
      htnSteps.push({
        id: 'htn_train_harvester',
        taskTh: 'ผลิตรถขุดแร่ Neon Harvester และโรงสกัดเพิ่มเติม',
        domain: 'economy',
        status: 'executing',
      });
    }

    // 3. Reconnaissance Goal (Fog-of-War Compliant)
    if (!state.recon.suspectedEnemyBase && state.recon.visibleEnemyUnitsCount === 0) {
      goals.push({
        id: 'goal_recon_map',
        titleTh: 'ส่งหน่วยลาดตระเวนเปิดหมอกสงครามค้นหาฐานศัตรู',
        priority: 78,
        status: 'active',
      });
      htnSteps.push({
        id: 'htn_dispatch_scout',
        taskTh: 'ส่งหน่วยเร็วสำรวจเซกเตอร์ที่ยังไม่เปิดแผนที่',
        domain: 'recon',
        status: 'executing',
      });
    }

    // 4. Technology Research Goal
    if (difficulty.researchEnabled && state.completedTechs.size < 6) {
      goals.push({
        id: 'goal_tech_upgrade',
        titleTh: `วิจัยเทคโนโลยีสงคราม (${state.completedTechs.size} สำเร็จ)`,
        priority: doctrine === AiStrategicDoctrine.Technology ? 84 : 62,
        status: state.activeResearchId ? 'active' : 'queued',
      });
      htnSteps.push({
        id: 'htn_research_tech',
        taskTh: state.activeResearchId
          ? `กำลังวิจัย ${TECH_UPGRADES[state.activeResearchId]?.name ?? state.activeResearchId}`
          : 'เตรียม Data Core สำหรับเทคโนโลยีลำดับถัดไป',
        domain: 'research',
        status: state.activeResearchId ? 'executing' : 'pending',
      });
    }

    // 5. Offensive / Flank / Siege Operation Goal
    if (state.myCombatUnits.length >= difficulty.attackSquadMinSize) {
      const opTitle =
        doctrine === AiStrategicDoctrine.Flanking
          ? 'จัดหมู่ตีปีกโอบล้อมเศรษฐกิจข้าศึก'
          : doctrine === AiStrategicDoctrine.SiegeWarfare
            ? 'ระดมกำลังปิดล้อมทลายแนวป้อมปราการ'
            : 'เปิดปฏิบัติการรุกผสมเหล่าประสานงาน';
      goals.push({
        id: 'goal_offensive_push',
        titleTh: opTitle,
        priority: 82,
        status: 'active',
      });
      htnSteps.push({
        id: 'htn_launch_assault',
        taskTh: `${opTitle} (${state.myCombatUnits.length} ยูนิตพร้อมรบ)`,
        domain: 'combat',
        status: 'executing',
      });
    } else {
      goals.push({
        id: 'goal_force_buildup',
        titleTh: `สะสมกำลังพลรบผสมเหล่า (${state.myCombatUnits.length}/${difficulty.attackSquadMinSize})`,
        priority: 72,
        status: 'active',
      });
      htnSteps.push({
        id: 'htn_produce_counter_units',
        taskTh: 'ผลิตยูนิตแก้ทางตามข่าวกรองแนวหน้า',
        domain: 'production',
        status: 'executing',
      });
    }

    // 6. Strategic Nuclear Escalation Goal
    if (difficulty.nuclearEnabled && state.nuclearCharge > 0) {
      goals.push({
        id: 'goal_nuclear_strike',
        titleTh: `เตรียมการยิงนิวเคลียร์ยุทธศาสตร์ (${Math.round(state.nuclearCharge * 100)}%)`,
        priority: state.nuclearCharge >= 1 ? 95 : 64,
        status: state.nuclearCharge >= 1 ? 'active' : 'queued',
      });
      htnSteps.push({
        id: 'htn_nuclear_target',
        taskTh:
          state.nuclearCharge >= 1
            ? 'ล็อกพิกัดฐานศัตรูที่ตรวจพบเพื่อปล่อยนิวเคลียร์'
            : 'ชาร์จพลังงานศูนย์นิวเคลียร์ยุทธศาสตร์',
        domain: 'nuclear',
        status: state.nuclearCharge >= 1 ? 'executing' : 'pending',
      });
    }

    goals.sort((a, b) => b.priority - a.priority);
    return {
      goals: goals.slice(0, difficulty.maxPlanDepth),
      htnSteps: htnSteps.slice(0, difficulty.maxPlanDepth),
    };
  }
}

/**
 * NeonTacticalDirector — StateTree Operational Transitions + EQS Flank / Retreat Point Evaluator.
 */
export class NeonTacticalDirector {
  static selectOperationalState(
    state: AiPerceptionSnapshot,
    doctrine: AiStrategicDoctrine,
    difficulty: AiDifficultyProfile,
  ): AiOperationalState {
    if (state.baseThreatLevel >= 45) {
      return AiOperationalState.BaseDefense;
    }
    if (difficulty.nuclearEnabled && state.nuclearCharge >= 1 && state.recon.suspectedEnemyBase) {
      return AiOperationalState.NuclearEscalation;
    }
    if (state.elapsedSeconds < 42 && state.myCombatUnits.length < 4) {
      return AiOperationalState.OpeningEconomy;
    }
    if (!state.recon.suspectedEnemyBase && state.recon.visibleEnemyUnitsCount === 0) {
      return AiOperationalState.Reconnaissance;
    }
    if (state.myCombatUnits.length >= difficulty.attackSquadMinSize) {
      if (doctrine === AiStrategicDoctrine.Flanking && difficulty.flankingSkill >= 0.45) {
        return AiOperationalState.FlankManeuver;
      }
      if (doctrine === AiStrategicDoctrine.SiegeWarfare) {
        return AiOperationalState.SiegeOperation;
      }
      return AiOperationalState.CoordinatedAssault;
    }
    if (doctrine === AiStrategicDoctrine.Technology && state.activeResearchId) {
      return AiOperationalState.TechEscalation;
    }
    if (doctrine === AiStrategicDoctrine.Turtle) {
      return AiOperationalState.FortifyingBase;
    }
    return AiOperationalState.ForceBuildup;
  }

  /**
   * EQS Tactical Position Evaluator — computes walkable flank waypoint perpendicular to base->target axis.
   */
  static computeFlankWaypoint(
    map: BattlefieldMap,
    from: TileCoord,
    target: TileCoord,
    sideSign: 1 | -1,
  ): AiEqsCandidate {
    const dx = target.col - from.col;
    const dy = target.row - from.row;
    const dist = Math.max(1, Math.hypot(dx, dy));
    // Perpendicular offset 35% of distance (clamped 6..14 tiles)
    const offset = Math.max(6, Math.min(14, dist * 0.35));
    const midCol = from.col + dx * 0.62 + (-dy / dist) * offset * sideSign;
    const midRow = from.row + dy * 0.62 + (dx / dist) * offset * sideSign;

    const clampedCol = Math.max(2, Math.min(map.cols - 3, Math.round(midCol)));
    const clampedRow = Math.max(2, Math.min(map.rows - 3, Math.round(midRow)));
    const tile = getTileAt(map, clampedCol, clampedRow);

    if (tile?.walkable) {
      return { col: clampedCol, row: clampedRow, score: 92, purpose: 'flank' };
    }

    // Spiral fallback around flank candidate
    for (let r = 1; r <= 4; r++) {
      for (let dc = -r; dc <= r; dc++) {
        for (let dr = -r; dr <= r; dr++) {
          const nc = Math.max(2, Math.min(map.cols - 3, clampedCol + dc));
          const nr = Math.max(2, Math.min(map.rows - 3, clampedRow + dr));
          if (getTileAt(map, nc, nr)?.walkable) {
            return { col: nc, row: nr, score: 80 - r * 5, purpose: 'flank' };
          }
        }
      }
    }

    return { col: target.col, row: target.row, score: 50, purpose: 'flank' };
  }

  /**
   * EQS Safe Retreat Rally Point near own base away from threat vector.
   */
  static computeRetreatRallyPoint(
    map: BattlefieldMap,
    baseCenter: TileCoord,
    threatTile: TileCoord | null,
  ): TileCoord {
    if (!threatTile) return baseCenter;
    const dx = baseCenter.col - threatTile.col;
    const dy = baseCenter.row - threatTile.row;
    const dist = Math.max(1, Math.hypot(dx, dy));
    const col = Math.max(2, Math.min(map.cols - 3, Math.round(baseCenter.col + (dx / dist) * 4)));
    const row = Math.max(2, Math.min(map.rows - 3, Math.round(baseCenter.row + (dy / dist) * 4)));
    return getTileAt(map, col, row)?.walkable ? { col, row } : baseCenter;
  }
}

/**
 * NeonSquadManager — Groups combat units into structured tactical squads for dashboard telemetry & coordination.
 */
export class NeonSquadManager {
  static buildSquadBreakdown(
    combatUnits: readonly UnitState[],
    opState: AiOperationalState,
    attackTarget: TileCoord | null,
    flankTarget: TileCoord | null,
    retreatTarget: TileCoord,
    threatTarget: TileCoord | null,
    retreatHpRatio: number,
  ): {
    squads: AiSquadState[];
    retreatingIds: string[];
    reconIds: string[];
    defenseIds: string[];
    vanguardIds: string[];
    flankerIds: string[];
    siegeIds: string[];
  } {
    const retreatingIds: string[] = [];
    const reconIds: string[] = [];
    const defenseIds: string[] = [];
    const vanguardIds: string[] = [];
    const flankerIds: string[] = [];
    const siegeIds: string[] = [];

    for (const u of combatUnits) {
      const hpRatio = u.hp / Math.max(1, u.maxHp);
      if (retreatHpRatio > 0 && hpRatio <= retreatHpRatio && combatUnits.length >= 4) {
        retreatingIds.push(u.id);
        continue;
      }

      const tpl = UNIT_TEMPLATES[u.classId];
      if (!tpl) continue;

      if (opState === AiOperationalState.BaseDefense && threatTarget) {
        defenseIds.push(u.id);
        continue;
      }

      if (
        reconIds.length < 2 &&
        (tpl.speed >= 4.2 || tpl.category === UnitCategory.Drone)
      ) {
        reconIds.push(u.id);
      } else if (tpl.category === UnitCategory.Artillery || tpl.attackRange >= 7.5) {
        siegeIds.push(u.id);
      } else if (
        (tpl.speed >= 3.6 || tpl.category === UnitCategory.Aircraft) &&
        flankerIds.length < Math.ceil(combatUnits.length * 0.35)
      ) {
        flankerIds.push(u.id);
      } else {
        vanguardIds.push(u.id);
      }
    }

    const avgHp = (ids: string[]): number => {
      if (ids.length === 0) return 0;
      const idSet = new Set(ids);
      let sum = 0;
      let count = 0;
      for (const u of combatUnits) {
        if (idSet.has(u.id)) {
          sum += u.hp / Math.max(1, u.maxHp);
          count++;
        }
      }
      return count > 0 ? Number((sum / count).toFixed(2)) : 0;
    };

    const squads: AiSquadState[] = [];
    if (vanguardIds.length > 0) {
      squads.push({
        squadId: 'SQ-VANGUARD',
        role: 'vanguard',
        unitIds: vanguardIds,
        targetTile: attackTarget,
        missionLabelTh: attackTarget ? 'หมู่จู่โจมหลัก (เข้าตีแนวหน้า)' : 'รวมพลเตรียมบุก',
        avgHpRatio: avgHp(vanguardIds),
        retreating: false,
      });
    }
    if (flankerIds.length > 0) {
      squads.push({
        squadId: 'SQ-FLANK',
        role: 'flanker',
        unitIds: flankerIds,
        targetTile: flankTarget ?? attackTarget,
        missionLabelTh: flankTarget ? 'หมู่โอบล้อมตีปีก (Flank Maneuver)' : 'คุ้มกันปีก',
        avgHpRatio: avgHp(flankerIds),
        retreating: false,
      });
    }
    if (siegeIds.length > 0) {
      squads.push({
        squadId: 'SQ-SIEGE',
        role: 'siege',
        unitIds: siegeIds,
        targetTile: attackTarget,
        missionLabelTh: 'หมู่ปืนใหญ่ปิดล้อมระยะไกล',
        avgHpRatio: avgHp(siegeIds),
        retreating: false,
      });
    }
    if (defenseIds.length > 0) {
      squads.push({
        squadId: 'SQ-DEFENSE',
        role: 'defense',
        unitIds: defenseIds,
        targetTile: threatTarget,
        missionLabelTh: 'หมู่ป้องกันฐานทัพฉุกเฉิน',
        avgHpRatio: avgHp(defenseIds),
        retreating: false,
      });
    }
    if (reconIds.length > 0) {
      squads.push({
        squadId: 'SQ-RECON',
        role: 'recon',
        unitIds: reconIds,
        targetTile: attackTarget,
        missionLabelTh: 'หมู่ลาดตระเวนข่าวกรอง',
        avgHpRatio: avgHp(reconIds),
        retreating: false,
      });
    }
    if (retreatingIds.length > 0) {
      squads.push({
        squadId: 'SQ-RETREAT',
        role: 'defense',
        unitIds: retreatingIds,
        targetTile: retreatTarget,
        missionLabelTh: 'หมู่ถอยร่นฟื้นฟูกำลัง (Tactical Retreat)',
        avgHpRatio: avgHp(retreatingIds),
        retreating: true,
      });
    }

    return {
      squads,
      retreatingIds,
      reconIds,
      defenseIds,
      vanguardIds,
      flankerIds,
      siegeIds,
    };
  }
}
