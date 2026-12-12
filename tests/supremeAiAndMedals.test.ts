import { describe, expect, it } from 'vitest';
import {
  ALL_AI_STRATEGIES,
  AiStrategicDoctrine,
  UE5_HYBRID_SUPREME_AI_SPEC,
} from '../src/game/ai/NeonAiTypes';
import {
  AI_DIFFICULTY_PROFILES,
  CANONICAL_DIFFICULTY_ORDER,
  FACTION_AI_DOCTRINES,
  normalizeAiDifficulty,
} from '../src/game/ai/NeonFactionDoctrines';
import { NeonReconManager } from '../src/game/ai/NeonHybridAiModules';
import {
  NeonLearningManager,
  StorageBackend,
} from '../src/game/ai/NeonPersistentLearning';
import {
  ACHIEVEMENT_CATEGORIES,
  ACHIEVEMENT_DEFINITIONS,
  CombatAchievementManager,
  type AchievementCategory,
} from '../src/game/data/achievements';
import { BiomeId } from '../src/game/data/biomes';
import { BuildingTypeId } from '../src/game/data/buildingTemplates';
import { FactionId } from '../src/game/data/factions';
import { MapSizeId } from '../src/game/data/mapPresets';
import { UnitClassId } from '../src/game/data/unitTemplates';
import { GameSimulation } from '../src/game/simulation/GameSimulation';
import {
  AiDifficulty,
  GameModeId,
  MatchOutcome,
  PLAYER_TEAM,
} from '../src/game/simulation/types';

function createMemoryStorage(): StorageBackend & { dump: Map<string, string> } {
  const dump = new Map<string, string>();
  return {
    dump,
    getItem: (k: string) => dump.get(k) ?? null,
    setItem: (k: string, v: string) => {
      dump.set(k, v);
    },
    removeItem: (k: string) => {
      dump.delete(k);
    },
  };
}

describe('AAA 50-Medal Honor & Achievement System (10 Categories)', () => {
  it('defines exactly 50 unique medals across 10 categories (5 each) with full Front/Side/Back specs', () => {
    expect(ACHIEVEMENT_DEFINITIONS.length).toBe(50);

    const uniqueMedalIds = new Set(ACHIEVEMENT_DEFINITIONS.map((m) => m.medalId));
    const uniqueIds = new Set(ACHIEVEMENT_DEFINITIONS.map((m) => m.id));
    expect(uniqueMedalIds.size).toBe(50);
    expect(uniqueIds.size).toBe(50);

    const expectedCategories: AchievementCategory[] = [
      'combat',
      'strategic_command',
      'economy',
      'technology',
      'nuclear',
      'defense',
      'exploration',
      'campaign',
      'multiplayer',
      'legendary',
    ];
    expect(ACHIEVEMENT_CATEGORIES.length).toBe(11); // 'all' + 10 categories

    for (const cat of expectedCategories) {
      const inCat = ACHIEVEMENT_DEFINITIONS.filter((m) => m.category === cat);
      expect(inCat.length).toBe(5);
    }

    for (const medal of ACHIEVEMENT_DEFINITIONS) {
      expect(medal.medalId).toMatch(/^MEDAL_\d{2}$/);
      expect(medal.displayName.length).toBeGreaterThan(3);
      expect(medal.description.length).toBeGreaterThan(5);
      expect(medal.centralIcon.length).toBeGreaterThan(3);
      expect(medal.architecturalDesign.length).toBeGreaterThan(10);
      expect(medal.frontModel.meshProfile).toContain(medal.medalId);
      expect(medal.sideModel.meshProfile).toContain(medal.medalId);
      expect(medal.backModel.meshProfile).toContain(medal.medalId);
      expect(['bronze', 'silver', 'gold', 'platinum']).toContain(medal.materialTier);
    }
  });

  it('unlocks medals across Defense, Exploration, Campaign, Multiplayer & Legendary from real simulation events', () => {
    const mgr = new CombatAchievementManager(false);
    const unlocked: string[] = [];
    mgr.subscribeUnlocks((toast) => unlocked.push(toast.definition.id));

    // Multi-team 16-team War Room match start
    mgr.processSimulationEvent({
      type: 'simulation_reset',
      config: {
        mapSizeId: MapSizeId.Medium,
        biomeId: BiomeId.NeonCity,
        seed: 42,
        teamCount: 16,
        playerFactionId: FactionId.NovaAlliance,
        aiFactionMode: 'random',
        difficulty: AiDifficulty.SupremeAI,
      },
    });
    expect(unlocked).toContain('coalition_initiate');
    expect(unlocked).toContain('sixteen_nation_conqueror');

    // Defense structures + Radar recon operations
    for (let i = 0; i < 6; i++) {
      mgr.processSimulationEvent({
        type: 'building_complete',
        buildingId: `def_${i}`,
        typeId: BuildingTypeId.DefenseTower,
        team: PLAYER_TEAM,
      });
    }
    expect(unlocked).toContain('iron_bastion');

    for (let i = 0; i < 5; i++) {
      mgr.processSimulationEvent({
        type: 'building_complete',
        buildingId: `rad_${i}`,
        typeId: BuildingTypeId.RadarStation,
        team: PLAYER_TEAM,
      });
    }
    expect(unlocked).toContain('radar_network_master');

    // Exploration fog progress
    mgr.recordLiveTelemetry({ fogExploredPct: 92 });
    expect(unlocked).toContain('horizon_scout');
    expect(unlocked).toContain('deep_recon_specialist');
    expect(unlocked).toContain('cartographer_prime');

    // Campaign + Allied + 8+ Team + Supreme AI Victory
    mgr.processSimulationEvent(
      { type: 'match_ended', outcome: MatchOutcome.Victory },
      {
        playerFactionId: FactionId.NovaAlliance,
        teamCount: 8,
        hasAllies: true,
        isCampaign: true,
        difficulty: AiDifficulty.SupremeAI,
      },
    );
    expect(unlocked).toContain('first_victory');
    expect(unlocked).toContain('campaign_vanguard');
    expect(unlocked).toContain('alliance_pact_victor');
    expect(unlocked).toContain('eight_front_survivor');
    expect(unlocked).toContain('supreme_ai_slayer');
  });
});

describe('AAA Hybrid Supreme AI Commander + Persistent Learning', () => {
  it('defines 4 canonical faction doctrines, 10 strategies, 6 fair-play difficulties, and UE5 spec', () => {
    expect(ALL_AI_STRATEGIES.length).toBe(10);
    expect(CANONICAL_DIFFICULTY_ORDER.length).toBe(6);

    // Canonical 4 Factions strictly preserved
    expect(FACTION_AI_DOCTRINES[FactionId.NovaAlliance].factionNameEn).toBe('NEO CORPS');
    expect(FACTION_AI_DOCTRINES[FactionId.IronLegion].factionNameEn).toBe('IRON REIGN');
    expect(FACTION_AI_DOCTRINES[FactionId.PhantomOrder].factionNameEn).toBe('VOID SYNDICATE');
    expect(FACTION_AI_DOCTRINES[FactionId.CrystalSyndicate].factionNameEn).toBe('TITAN FEDERATION');

    // Legacy difficulty normalization preserved
    expect(normalizeAiDifficulty(AiDifficulty.Standard)).toBe(AiDifficulty.Soldier);
    expect(normalizeAiDifficulty(AiDifficulty.Hard)).toBe(AiDifficulty.Commander);
    expect(normalizeAiDifficulty(AiDifficulty.Brutal)).toBe(AiDifficulty.SupremeAI);

    // Difficulty scales intelligence monotonically (faster decision interval, higher counter accuracy & learning weight)
    const recruit = AI_DIFFICULTY_PROFILES[AiDifficulty.Recruit];
    const supreme = AI_DIFFICULTY_PROFILES[AiDifficulty.SupremeAI];
    expect(supreme.decisionIntervalSec).toBeLessThan(recruit.decisionIntervalSec);
    expect(supreme.counterUnitAccuracy).toBeGreaterThan(recruit.counterUnitAccuracy);
    expect(supreme.learningWeight).toBeGreaterThan(recruit.learningWeight);
    expect(UE5_HYBRID_SUPREME_AI_SPEC.coreCppClasses.length).toBe(11);
  });

  it('enforces strict Fog-of-War fair play (AI cannot see hidden enemies outside allied vision)', () => {
    const sim = new GameSimulation({
      mapSizeId: MapSizeId.Medium,
      biomeId: BiomeId.NeonCity,
      seed: 101,
      teamCount: 2,
      playerFactionId: FactionId.NovaAlliance,
      aiFactionMode: FactionId.IronLegion,
      difficulty: AiDifficulty.SupremeAI,
    });

    const recon = new NeonReconManager();
    const aiTeam = 1;
    const aiBuildings = sim.getBuildingsForTeam(aiTeam);
    const aiUnits = sim.getUnitsForTeam(aiTeam);
    const baseCenter = { col: aiBuildings[0].col, row: aiBuildings[0].row };

    // At match start, teams spawn far apart — AI MUST see 0 hidden player units/buildings
    const initialIntel = recon.updatePerception(
      aiTeam,
      1,
      sim.getMap(),
      baseCenter,
      aiUnits,
      aiBuildings,
      sim.getUnits(),
      sim.getBuildings(),
      sim.getActiveZones(),
      (a, b) => sim.areTeamsAllied(a, b),
    );
    expect(initialIntel.visibleEnemyUnitsCount).toBe(0);
    expect(initialIntel.visibleEnemyBuildingsCount).toBe(0);
    expect(initialIntel.suspectedEnemyBase).toBeNull();

    // Now move a legitimate AI scout right next to the player's Command Core — AI should legitimately spot it
    const playerCore = sim.getBuildingsForTeam(PLAYER_TEAM)[0];
    const scout = aiUnits[0];
    scout.col = playerCore.col + 2;
    scout.row = playerCore.row + 2;

    const scoutedIntel = recon.updatePerception(
      aiTeam,
      5,
      sim.getMap(),
      baseCenter,
      aiUnits,
      aiBuildings,
      sim.getUnits(),
      sim.getBuildings(),
      sim.getActiveZones(),
      (a, b) => sim.areTeamsAllied(a, b),
    );
    expect(scoutedIntel.visibleEnemyBuildingsCount).toBeGreaterThan(0);
    expect(scoutedIntel.suspectedEnemyBase).not.toBeNull();
  });

  it('enforces zero free-resource cheating (AI economy never receives magical passive credit injection)', () => {
    const sim = new GameSimulation({
      mapSizeId: MapSizeId.Small,
      biomeId: BiomeId.NeonCity,
      seed: 77,
      teamCount: 2,
      playerFactionId: FactionId.NovaAlliance,
      aiFactionMode: FactionId.CrystalSyndicate,
      difficulty: AiDifficulty.SupremeAI,
    });

    // Remove AI harvesters and freeze AI building placement by setting credits low so no spending happens
    const aiTeam = 1;
    for (const u of sim.getUnitsForTeam(aiTeam)) {
      u.hp = 0; // Remove AI harvesters so no legitimate crystal income can occur
    }
    sim.step(0.1); // Purge dead units
    const econ = sim.getEconomy(aiTeam);
    econ.credits = 50; // Too low to buy anything
    const creditsBefore = econ.credits;

    // Advance 15 seconds with Supreme AI active
    for (let i = 0; i < 150; i++) {
      sim.step(0.1);
    }

    // Credits must NOT have magically increased without harvesters or passive-income buildings
    expect(sim.getEconomy(aiTeam).credits).toBeLessThanOrEqual(creditsBefore + 0.01);
  });

  it('runs AI vs AI automated battle across all 4 canonical factions with live GOAP/HTN/Squad telemetry', () => {
    const sim = new GameSimulation({
      mapSizeId: MapSizeId.Medium,
      biomeId: BiomeId.NeonCity,
      seed: 2026,
      teamCount: 4,
      playerFactionId: FactionId.NovaAlliance,
      teamFactions: [
        FactionId.NovaAlliance,
        FactionId.IronLegion,
        FactionId.PhantomOrder,
        FactionId.CrystalSyndicate,
      ],
      aiFactionMode: 'random',
      difficulty: AiDifficulty.SupremeAI,
      gameMode: GameModeId.Skirmish,
    });

    // Enable AI-vs-AI automated test mode so all 4 canonical factions fight autonomously
    sim.getAiController().setAiControlsTeamZero(true);

    // Simulate 45 seconds of real battle (450 ticks @ 0.1s)
    for (let i = 0; i < 450; i++) {
      sim.step(0.1);
    }

    const dash = sim.getAiDashboardSummary();
    expect(dash.fairPlayFogEnforced).toBe(true);
    expect(dash.zeroFreeResourceCheat).toBe(true);
    expect(dash.teams.length).toBeGreaterThanOrEqual(3);

    for (const t of dash.teams) {
      expect(ALL_AI_STRATEGIES).toContain(t.doctrine);
      expect(t.activeObjectives.length).toBeGreaterThan(0);
      expect(t.htnPlan.length).toBeGreaterThan(0);
    }
  });

  it('persists cross-match contextual bandit learning, adapts strategy weights, and auto-recovers from corruption', () => {
    const storage = createMemoryStorage();
    const key = 'test_supreme_ai_mem';
    const mgr = new NeonLearningManager(key, storage);

    // Train 5 winning matches with IronLegion + SiegeWarfare vs armor_heavy
    for (let i = 0; i < 5; i++) {
      mgr.recordMatchOutcome({
        factionId: FactionId.IronLegion,
        difficulty: AiDifficulty.SupremeAI,
        primaryStrategy: AiStrategicDoctrine.SiegeWarfare,
        opponentArchetype: 'armor_heavy',
        won: true,
        durationSec: 260,
        unitsDestroyed: 28,
        unitsLost: 9,
        observedOpponentComposition: { infantry: 4, armor: 14, air: 2, mech: 1 },
        firstEnemyContactSec: 150,
      });
    }
    // Train 4 losing matches with IronLegion + Rush
    for (let i = 0; i < 4; i++) {
      mgr.recordMatchOutcome({
        factionId: FactionId.IronLegion,
        difficulty: AiDifficulty.SupremeAI,
        primaryStrategy: AiStrategicDoctrine.Rush,
        opponentArchetype: 'armor_heavy',
        won: false,
        durationSec: 180,
        unitsDestroyed: 6,
        unitsLost: 20,
      });
    }

    const siegeBonus = mgr.getStrategyUtilityBonus(
      FactionId.IronLegion,
      AiStrategicDoctrine.SiegeWarfare,
      'armor_heavy',
      1.0,
    );
    const rushBonus = mgr.getStrategyUtilityBonus(
      FactionId.IronLegion,
      AiStrategicDoctrine.Rush,
      'armor_heavy',
      1.0,
    );
    expect(siegeBonus).toBeGreaterThan(rushBonus + 10);

    // Reload from persistent storage cleanly
    const reloaded = new NeonLearningManager(key, storage);
    expect(reloaded.getSummary().totalMatches).toBe(9);
    expect(reloaded.getSummary().checksumValid).toBe(true);
    expect(reloaded.getSummary().payloadBytes).toBeLessThanOrEqual(64 * 1024);

    // Corrupt primary slot & verify seamless automatic recovery from backup slot
    storage.setItem(key, '{corrupted_json_tampered!!!');
    const recovered = new NeonLearningManager(key, storage);
    expect(recovered.getSummary().recoveredFromBackup).toBe(true);
    expect(recovered.getSummary().totalMatches).toBe(9);
    expect(recovered.getSummary().checksumValid).toBe(true);

    // Reset memory cleanly
    recovered.resetMemory();
    expect(recovered.getSummary().totalMatches).toBe(0);
  });

  it('maintains low CPU latency across a 16-team Grand War Room with 15 simultaneous Supreme AI commanders', () => {
    const sim = new GameSimulation({
      mapSizeId: MapSizeId.Large,
      biomeId: BiomeId.NeonCity,
      seed: 1616,
      teamCount: 16,
      playerFactionId: FactionId.NovaAlliance,
      aiFactionMode: 'random',
      difficulty: AiDifficulty.SupremeAI,
    });

    const t0 = performance.now();
    // Run 10 seconds (100 ticks) of 16-team simulation
    for (let i = 0; i < 100; i++) {
      sim.step(0.1);
    }
    const elapsedMs = performance.now() - t0;
    const dash = sim.getAiDashboardSummary();

    expect(dash.aiTeamCount).toBe(15);
    expect(dash.avgDecisionCpuMs).toBeLessThan(25);
    expect(elapsedMs).toBeLessThan(8000);
  });
});
