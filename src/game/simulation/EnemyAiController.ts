import { BUILDING_TEMPLATES, BuildingTypeId } from '../data/buildingTemplates';
import {
  FACTION_EXCLUSIVE_UNITS,
  FACTION_INFANTRY_60,
  UnitClassId,
  UNIT_TEMPLATES,
} from '../data/unitTemplates';
import type { GameSimulation } from './GameSimulation';
import { AiDifficulty, PLAYER_TEAM, TeamIndex, UnitOrderStatus } from './types';

interface DifficultyTuning {
  decisionInterval: number;
  attackWaveSize: number;
  maxCombatUnitsBase: number;
  passiveIncomePerSec: number;
  attackDelaySeconds: number;
}

const DIFFICULTY_TUNING: Record<AiDifficulty, DifficultyTuning> = {
  [AiDifficulty.Standard]: {
    decisionInterval: 1.9,
    attackWaveSize: 3,
    maxCombatUnitsBase: 9,
    passiveIncomePerSec: 12,
    attackDelaySeconds: 26,
  },
  [AiDifficulty.Hard]: {
    decisionInterval: 1.35,
    attackWaveSize: 4,
    maxCombatUnitsBase: 12,
    passiveIncomePerSec: 20,
    attackDelaySeconds: 18,
  },
  [AiDifficulty.Brutal]: {
    decisionInterval: 0.95,
    attackWaveSize: 5,
    maxCombatUnitsBase: 15,
    passiveIncomePerSec: 32,
    attackDelaySeconds: 12,
  },
};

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
];

/**
 * Multi-team AI Commander supporting up to 15 simultaneous AI teams (Teams 2..16).
 * Uses staggered per-team decision intervals so 16-team matches run smoothly at 60fps.
 */
export class EnemyAiController {
  private readonly sim: GameSimulation;
  private readonly teamTimers = new Map<TeamIndex, number>();
  private readonly teamAttackCooldowns = new Map<TeamIndex, number>();

  constructor(sim: GameSimulation) {
    this.sim = sim;
    this.reset();
  }

  reset(): void {
    this.teamTimers.clear();
    this.teamAttackCooldowns.clear();
    const teamCount = this.sim.getTeamCount();
    for (let t = 1; t < teamCount; t++) {
      // Stagger initial decision ticks across AI teams
      this.teamTimers.set(t, -(t * 0.16));
      this.teamAttackCooldowns.set(t, 12 + (t % 5) * 3.5);
    }
  }

  update(dt: number): void {
    const teamCount = this.sim.getTeamCount();
    const difficulty = this.sim.getDifficulty();
    const tuning = DIFFICULTY_TUNING[difficulty];

    // Scale per-team cap cleanly so 16-team epic wars stay fast & playable
    const maxCombatUnits =
      teamCount <= 4
        ? tuning.maxCombatUnitsBase
        : teamCount <= 8
          ? Math.max(5, Math.floor(tuning.maxCombatUnitsBase * 0.72))
          : Math.max(4, Math.floor(tuning.maxCombatUnitsBase * 0.5));

    const waveSize = teamCount >= 10 ? Math.max(2, tuning.attackWaveSize - 1) : tuning.attackWaveSize;

    for (let team = 1; team < teamCount; team++) {
      if (!this.sim.isTeamAlive(team)) {
        continue;
      }

      this.sim.grantAiPassiveIncome(team, tuning.passiveIncomePerSec * dt);

      const nextTimer = (this.teamTimers.get(team) ?? 0) + dt;
      const nextAtkCd = Math.max(0, (this.teamAttackCooldowns.get(team) ?? 0) - dt);
      this.teamAttackCooldowns.set(team, nextAtkCd);

      if (nextTimer < tuning.decisionInterval) {
        this.teamTimers.set(team, nextTimer);
        continue;
      }
      this.teamTimers.set(team, 0);

      this.runTeamEconomyAndProduction(team, maxCombatUnits);
      if (this.sim.getElapsedSeconds() >= tuning.attackDelaySeconds && nextAtkCd <= 0) {
        const launched = this.launchAttackWave(team, waveSize);
        if (launched) {
          this.teamAttackCooldowns.set(team, difficulty === AiDifficulty.Brutal ? 11 : 17);
        }
      }
    }
  }

  private runTeamEconomyAndProduction(team: TeamIndex, maxCombatUnits: number): void {
    const buildings = this.sim.getBuildingsForTeam(team);
    const core = buildings.find((b) => b.typeId === BuildingTypeId.CommandCore) ?? buildings[0];
    if (!core) return;

    const econ = this.sim.getEconomy(team);
    const hasCompleted = (typeId: BuildingTypeId): boolean =>
      buildings.some((b) => b.typeId === typeId && b.isComplete);
    const countType = (typeId: BuildingTypeId): number =>
      buildings.filter((b) => b.typeId === typeId).length;

    // 1. Ensure enough power
    if (
      econ.lowPower ||
      econ.energyProduced - econ.energyConsumed < 20 ||
      countType(BuildingTypeId.PowerReactor) === 0
    ) {
      if (this.tryBuildNear(team, BuildingTypeId.PowerReactor, core.col, core.row)) return;
    }

    // 2. Build Crystal Refinery
    if (countType(BuildingTypeId.CrystalRefinery) === 0 && hasCompleted(BuildingTypeId.PowerReactor)) {
      if (this.tryBuildNear(team, BuildingTypeId.CrystalRefinery, core.col, core.row)) return;
    }

    // 3. Build Barracks
    if (countType(BuildingTypeId.Barracks) === 0 && hasCompleted(BuildingTypeId.PowerReactor)) {
      if (this.tryBuildNear(team, BuildingTypeId.Barracks, core.col, core.row)) return;
    }

    // 4. Build War Factory
    if (countType(BuildingTypeId.WarFactory) === 0 && hasCompleted(BuildingTypeId.CrystalRefinery)) {
      if (this.tryBuildNear(team, BuildingTypeId.WarFactory, core.col, core.row)) return;
    }

    // 5. Build Defense Towers (up to 2)
    if (countType(BuildingTypeId.DefenseTower) < 2 && hasCompleted(BuildingTypeId.Barracks)) {
      if (this.tryBuildNear(team, BuildingTypeId.DefenseTower, core.col, core.row)) return;
    }

    // 6. Build Research Lab, Mech Assembly, Drone Hangar, Airfield, and Naval Shipyard
    if (
      countType(BuildingTypeId.DroneHangar) === 0 &&
      hasCompleted(BuildingTypeId.PowerReactor) &&
      econ.credits >= 700
    ) {
      if (this.tryBuildNear(team, BuildingTypeId.DroneHangar, core.col, core.row)) return;
    }

    if (
      countType(BuildingTypeId.MechAssembly) === 0 &&
      hasCompleted(BuildingTypeId.WarFactory) &&
      econ.credits >= 900
    ) {
      if (this.tryBuildNear(team, BuildingTypeId.MechAssembly, core.col, core.row)) return;
    }

    if (
      countType(BuildingTypeId.Airfield) === 0 &&
      hasCompleted(BuildingTypeId.WarFactory) &&
      econ.credits >= 900
    ) {
      if (this.tryBuildNear(team, BuildingTypeId.Airfield, core.col, core.row)) return;
    }

    if (
      countType(BuildingTypeId.ResearchLab) === 0 &&
      hasCompleted(BuildingTypeId.WarFactory) &&
      econ.credits >= 1100
    ) {
      if (this.tryBuildNear(team, BuildingTypeId.ResearchLab, core.col, core.row)) return;
    }

    if (
      countType(BuildingTypeId.NavalShipyard) === 0 &&
      hasCompleted(BuildingTypeId.ResearchLab) &&
      econ.credits >= 1200
    ) {
      if (this.tryBuildNear(team, BuildingTypeId.NavalShipyard, core.col, core.row)) return;
    }

    // 7. Queue Units (including all 15 faction roster units across Ground, Mech, Air, Drone, Naval)
    const queue = this.sim.getProductionQueue(team);
    if (queue.length >= 2) return;

    const units = this.sim.getUnitsForTeam(team);
    const harvesters = units.filter((u) => UNIT_TEMPLATES[u.classId].isHarvester).length;
    const combatUnits = units.length - harvesters;

    if (harvesters < 1 && hasCompleted(BuildingTypeId.WarFactory)) {
      if (this.sim.queueUnitProduction(UnitClassId.NeonHarvester, team)) return;
    }

    if (combatUnits >= maxCombatUnits) return;

    const hasLab = hasCompleted(BuildingTypeId.ResearchLab);
    const hasFactory = hasCompleted(BuildingTypeId.WarFactory);
    const hasMech = hasCompleted(BuildingTypeId.MechAssembly);
    const hasBarracks = hasCompleted(BuildingTypeId.Barracks);
    const hasAirfield = hasCompleted(BuildingTypeId.Airfield);
    const hasDrone = hasCompleted(BuildingTypeId.DroneHangar);
    const hasShipyard = hasCompleted(BuildingTypeId.NavalShipyard);
    const teamFaction = this.sim.getTeamInfo(team).factionId;
    const roster = FACTION_EXCLUSIVE_UNITS[teamFaction];
    const infRoster = FACTION_INFANTRY_60[teamFaction];

    const roll = (combatUnits + team * 3 + Math.floor(this.sim.getElapsedSeconds())) % 20;
    let desired: UnitClassId | null = null;

    if (hasShipyard && hasLab && roll === 19 && econ.credits >= 3600) {
      desired = roster[11]; // Battleship
    } else if (hasShipyard && roll === 18 && econ.credits >= 2500) {
      desired = roster[12]; // Destroyer
    } else if (hasBarracks && hasLab && hasMech && roll === 17 && econ.credits >= 1050) {
      desired = infRoster[14]; // Tier 5 Commander / Warlord / Overlord
    } else if (hasMech && roll === 16 && econ.credits >= 2000) {
      desired = roster[4]; // Faction Heavy Mech
    } else if (hasAirfield && hasLab && roll === 15 && econ.credits >= 2000) {
      desired = roster[7]; // Faction Bomber
    } else if (hasAirfield && roll === 14 && econ.credits >= 1350) {
      desired = roster[6]; // Faction Fighter
    } else if (hasAirfield && roll === 13 && econ.credits >= 1450) {
      desired = roster[8]; // Faction Gunship
    } else if (hasBarracks && hasLab && roll === 12 && econ.credits >= 560) {
      desired = infRoster[11 + (combatUnits % 3)]; // Tier 4 Elite Infantry
    } else if (hasDrone && roll === 11 && econ.credits >= 400) {
      desired = roster[9]; // Faction Scout/Attack Drone
    } else if (hasFactory && hasLab && roll === 10 && econ.credits >= 1500) {
      desired = roster[2]; // Faction Destroyer Tank
    } else if (hasFactory && roll === 9 && econ.credits >= 1200) {
      desired = roster[0]; // Faction MBT
    } else if (hasBarracks && hasFactory && (roll === 8 || roll === 7) && econ.credits >= 360) {
      desired = infRoster[7 + (combatUnits % 4)]; // Tier 3 Heavy Infantry
    } else if (hasFactory && roll === 6 && econ.credits >= 900) {
      desired = roster[3]; // Faction AA Vehicle
    } else if (hasFactory && roll === 5 && econ.credits >= 650) {
      desired = roster[1]; // Faction IFV
    } else if (hasBarracks && (roll === 4 || roll === 3) && econ.credits >= 270) {
      desired = infRoster[3 + (combatUnits % 4)]; // Tier 2 Specialist Infantry
    } else if (hasFactory && roll === 2) {
      desired = UnitClassId.AegisTank;
    } else if (hasBarracks) {
      desired = infRoster[combatUnits % 3]; // Tier 1 Core Infantry
    }

    if (desired) {
      this.sim.queueUnitProduction(desired, team);
    }
  }

  private tryBuildNear(
    team: TeamIndex,
    typeId: BuildingTypeId,
    anchorCol: number,
    anchorRow: number,
  ): boolean {
    const tpl = BUILDING_TEMPLATES[typeId];
    const econ = this.sim.getEconomy(team);
    if (econ.credits < tpl.creditCost || econ.crystals < tpl.crystalCost) {
      return false;
    }

    for (const [dc, dr] of BUILD_OFFSETS) {
      const col = anchorCol + dc;
      const row = anchorRow + dr;
      const validation = this.sim.validateBuildingPlacement(typeId, col, row, team);
      if (validation.valid) {
        return this.sim.placeBuilding(typeId, col, row, 0, team) !== null;
      }
    }
    return false;
  }

  private launchAttackWave(team: TeamIndex, waveSize: number): boolean {
    const units = this.sim.getUnitsForTeam(team);
    const readyUnits = units.filter(
      (u) =>
        !UNIT_TEMPLATES[u.classId].isHarvester &&
        u.status === UnitOrderStatus.Idle,
    );

    if (readyUnits.length < waveSize) {
      return false;
    }

    const myCore = this.sim.getBuildingsForTeam(team)[0];
    const originCol = myCore ? myCore.col : readyUnits[0].col;
    const originRow = myCore ? myCore.row : readyUnits[0].row;

    // Pick nearest living rival building (bias slightly toward Player so player always gets action)
    const rivalBuildings = this.sim.getBuildings().filter((b) => b.team !== team && b.hp > 0);
    if (rivalBuildings.length === 0) return false;

    let bestTarget = rivalBuildings[0];
    let bestScore = Infinity;
    for (const b of rivalBuildings) {
      const dist = Math.hypot(b.col - originCol, b.row - originRow);
      const priorityFactor = b.team === PLAYER_TEAM ? 0.82 : 1.0;
      const score = dist * priorityFactor;
      if (score < bestScore) {
        bestScore = score;
        bestTarget = b;
      }
    }

    const waveIds = readyUnits.slice(0, waveSize + 2).map((u) => u.id);
    this.sim.orderUnitsAttackMove(
      waveIds,
      { col: bestTarget.col, row: bestTarget.row },
      team,
    );
    return true;
  }
}
