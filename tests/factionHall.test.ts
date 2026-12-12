import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { ACHIEVEMENT_DEFINITIONS, AchievementsSnapshot } from '../src/game/data/achievements';
import {
  CANONICAL_FACTION_ORDER,
  COLLECTION_GALLERY_ITEMS,
  computeFactionHallChecksum,
  deriveWarMapMarkers,
  FACTION_HALL_CONFIGS,
  FactionHallCollectionManager,
  FactionHallStorageBackend,
  getFactionCollectionItems,
  MILITARY_TROPHY_CATALOG,
  UE5_FACTION_HALL_ARCHITECTURE,
} from '../src/game/data/factionHallData';
import { FactionId } from '../src/game/data/factions';
import { MilitaryHonorsSnapshot } from '../src/game/data/militaryHonors';
import { AiDifficulty, GameModeId, MatchOutcome } from '../src/game/simulation/types';

function createMemoryStorage(): FactionHallStorageBackend & { dump: Map<string, string> } {
  const dump = new Map<string, string>();
  return {
    dump,
    getItem: (k) => dump.get(k) ?? null,
    setItem: (k, v) => {
      dump.set(k, v);
    },
    removeItem: (k) => {
      dump.delete(k);
    },
  };
}

function createEmptyAchievementsSnapshot(
  overrides: Partial<AchievementsSnapshot['stats']> = {},
  unlockedCount = 0,
): AchievementsSnapshot {
  const stats: AchievementsSnapshot['stats'] = {
    totalKills: 0,
    bestKillStreak: 0,
    vehiclesDestroyed: 0,
    aircraftDestroyed: 0,
    navalDestroyed: 0,
    mechsDestroyed: 0,
    buildingsDestroyed: 0,
    commandCoresDestroyed: 0,
    wallsDestroyed: 0,
    buildingsConstructed: 0,
    unitsTrained: 0,
    crystalsHarvested: 0,
    techsCompleted: 0,
    abilitiesCast: 0,
    veteranPromotions: 0,
    heroicPromotions: 0,
    nukesLaunched: 0,
    victories: 0,
    factionsWonCount: 0,
    defenseStructuresBuilt: 0,
    baseDefenseKills: 0,
    structuresRepaired: 0,
    maxFogExploredPct: 0,
    reconOperations: 0,
    campaignVictories: 0,
    multiTeamMatchesPlayed: 0,
    alliedVictories: 0,
    eightTeamVictories: 0,
    grandWarRoomMatches: 0,
    multiTeamVictories: 0,
    supremeAiVictories: 0,
    medalsUnlockedTotal: unlockedCount,
    ...overrides,
  };
  const unlocked: AchievementsSnapshot['unlocked'] = {};
  for (const def of ACHIEVEMENT_DEFINITIONS.slice(0, unlockedCount)) {
    unlocked[def.id] = { id: def.id, unlockedAt: Date.now() };
  }
  return {
    unlocked,
    factionsWon: [],
    stats,
    totalPoints: unlockedCount * 100,
    maxPoints: 5000,
    unlockedCount,
    totalCount: ACHIEVEMENT_DEFINITIONS.length,
    commanderRankTh: 'ผู้บัญชาการฝึกหัด',
    commanderRankEn: 'Cadet Commander',
  };
}

function createEmptyHonorsSnapshot(totalHonorsAwarded = 0): MilitaryHonorsSnapshot {
  return {
    unlockedGlobalMedalIds: [],
    totalMedals: 40,
    unlockedCount: 0,
    unitRecords: [],
    warHeroes: [],
    legendaryUnits: [],
    factionUnlockCounts: {
      [FactionId.IronLegion]: { unlocked: 0, total: 10 },
      [FactionId.NovaAlliance]: { unlocked: 0, total: 10 },
      [FactionId.CrystalSyndicate]: { unlocked: 0, total: 10 },
      [FactionId.PhantomOrder]: { unlocked: 0, total: 10 },
    },
    totalHonorsAwarded,
  };
}

describe('AAA Faction Hall & Commander Collection System', () => {
  it('configures exactly 4 canonical factions with their commanders and architectures', () => {
    expect(CANONICAL_FACTION_ORDER).toHaveLength(4);
    expect(FACTION_HALL_CONFIGS[FactionId.IronLegion].nameEn).toBe('IRON REIGN');
    expect(FACTION_HALL_CONFIGS[FactionId.IronLegion].commanderNameEn).toBe(
      'Marshal Draco Ironclaw',
    );
    expect(FACTION_HALL_CONFIGS[FactionId.NovaAlliance].nameEn).toBe('NEO CORPS');
    expect(FACTION_HALL_CONFIGS[FactionId.NovaAlliance].commanderNameEn).toBe('Ren Walker');
    expect(FACTION_HALL_CONFIGS[FactionId.CrystalSyndicate].nameEn).toBe('TITAN FEDERATION');
    expect(FACTION_HALL_CONFIGS[FactionId.CrystalSyndicate].commanderNameEn).toBe('Aurora Titan');
    expect(FACTION_HALL_CONFIGS[FactionId.PhantomOrder].nameEn).toBe('VOID SYNDICATE');
    expect(FACTION_HALL_CONFIGS[FactionId.PhantomOrder].commanderNameEn).toBe('Nox Eclipse');
  });

  it('verifies all 44 attached local image assets physically exist in public/assets/aistudio', () => {
    const publicRoot = path.resolve(process.cwd(), 'public');

    // 4 existing commander portraits
    for (const fId of CANONICAL_FACTION_ORDER) {
      const rel = FACTION_HALL_CONFIGS[fId].commanderPortraitPath.replace(/^\//, '');
      const abs = path.join(publicRoot, rel);
      expect(fs.existsSync(abs), `Missing portrait asset: ${rel}`).toBe(true);
    }

    // 40 numbered collection images (1-10, 11-20, 21-30, 31-40)
    expect(COLLECTION_GALLERY_ITEMS).toHaveLength(40);
    const seenIds = new Set<string>();
    const seenIndices = new Set<number>();
    const seenPaths = new Set<string>();

    for (const item of COLLECTION_GALLERY_ITEMS) {
      expect(seenIds.has(item.assetId)).toBe(false);
      expect(seenIndices.has(item.index)).toBe(false);
      expect(seenPaths.has(item.imagePath)).toBe(false);
      seenIds.add(item.assetId);
      seenIndices.add(item.index);
      seenPaths.add(item.imagePath);

      const rel = item.imagePath.replace(/^\//, '');
      const abs = path.join(publicRoot, rel);
      expect(fs.existsSync(abs), `Missing gallery asset #${item.index}: ${rel}`).toBe(true);
    }

    // Exact canonical 10-image ranges per faction
    expect(getFactionCollectionItems(FactionId.IronLegion).map((i) => i.index)).toEqual([
      1, 2, 3, 4, 5, 6, 7, 8, 9, 10,
    ]);
    expect(getFactionCollectionItems(FactionId.NovaAlliance).map((i) => i.index)).toEqual([
      11, 12, 13, 14, 15, 16, 17, 18, 19, 20,
    ]);
    expect(getFactionCollectionItems(FactionId.CrystalSyndicate).map((i) => i.index)).toEqual([
      21, 22, 23, 24, 25, 26, 27, 28, 29, 30,
    ]);
    expect(getFactionCollectionItems(FactionId.PhantomOrder).map((i) => i.index)).toEqual([
      31, 32, 33, 34, 35, 36, 37, 38, 39, 40,
    ]);
  });

  it('validates real gameplay unlocks, blocks pinning locked items, and persists with backup corruption recovery', () => {
    const storage = createMemoryStorage();
    const mgr = new FactionHallCollectionManager(storage, 'test_hall', 'test_hall_bak');

    const initial = mgr.getSnapshot();
    // 2 starter plates per faction = 8 unlocked initially
    expect(initial.unlockedCount).toBe(8);
    expect(initial.checksumValid).toBe(true);
    expect(mgr.togglePinToHallWall(FactionId.IronLegion, 'COL_03')).toBe(false); // Locked!

    // Simulate real combat stats unlocking COL_03 (10 kills) & COL_09 (Iron Reign victory)
    const notifications: string[] = [];
    mgr.subscribeNotifications((n) => notifications.push(n.titleTh));
    const newlyUnlocked = mgr.syncFromGameplayStats(
      createEmptyAchievementsSnapshot({ totalKills: 15, victories: 1 }),
      [FactionId.IronLegion],
    );
    expect(newlyUnlocked.some((i) => i.assetId === 'COL_03')).toBe(true);
    expect(newlyUnlocked.some((i) => i.assetId === 'COL_09')).toBe(true);
    expect(notifications.length).toBeGreaterThanOrEqual(2);

    // Pinning now succeeds for unlocked item
    expect(mgr.togglePinToHallWall(FactionId.IronLegion, 'COL_03')).toBe(true);
    expect(mgr.getSnapshot().pinnedGalleryByFaction[FactionId.IronLegion]).toContain('COL_03');

    // Corrupt primary save and verify automatic recovery from backup slot
    const rawPrimary = storage.getItem('test_hall')!;
    expect(computeFactionHallChecksum(rawPrimary)).toHaveLength(8);
    storage.setItem('test_hall', '{"schemaVersion":1,"checksum":"deadbeef","unlockedAssetIds":[]}');

    const recoveredMgr = new FactionHallCollectionManager(storage, 'test_hall', 'test_hall_bak');
    const recoveredSnap = recoveredMgr.getSnapshot();
    expect(recoveredSnap.recoveredFromBackup).toBe(true);
    expect(recoveredSnap.checksumValid).toBe(true);
    expect(recoveredSnap.unlockedAssetIds).toContain('COL_03');
    expect(recoveredSnap.unlockedAssetIds).toContain('COL_09');
  });

  it('records real battles into archive and generates war map markers strictly from real matches', () => {
    const storage = createMemoryStorage();
    const mgr = new FactionHallCollectionManager(storage, 'test_war', 'test_war_bak');

    // Honest zero-state: 0 recorded battles => 0 war map markers
    expect(deriveWarMapMarkers(mgr.getSnapshot().battleArchive)).toHaveLength(0);

    mgr.recordBattleEntry({
      playerFactionId: FactionId.NovaAlliance,
      outcome: MatchOutcome.Victory,
      mode: GameModeId.Campaign,
      mapName: 'Neo Metropolis Core',
      difficulty: AiDifficulty.SupremeAI,
      teamCount: 4,
      durationSec: 420,
      kills: 38,
      buildingsDestroyed: 9,
      crystalsHarvested: 3200,
    });

    const markers = deriveWarMapMarkers(mgr.getSnapshot().battleArchive);
    expect(markers).toHaveLength(1);
    expect(markers[0].outcome).toBe('campaign');
    expect(markers[0].factionId).toBe(FactionId.NovaAlliance);
  });

  it('evaluates 3D trophies from real career metrics and documents all 14 UE5 architecture classes', () => {
    const emptyAch = createEmptyAchievementsSnapshot();
    const emptyHonors = createEmptyHonorsSnapshot();
    const firstVictoryTrophy = MILITARY_TROPHY_CATALOG.find(
      (t) => t.trophyId === 'TROPHY_FIRST_VICTORY',
    )!;
    expect(firstVictoryTrophy.evaluateProgress(emptyAch, emptyHonors, 8).unlocked).toBe(false);

    const wonAch = createEmptyAchievementsSnapshot({ victories: 1 });
    expect(firstVictoryTrophy.evaluateProgress(wonAch, emptyHonors, 8).unlocked).toBe(true);

    const expectedUe5Classes = [
      'AFactionHallManager',
      'AFactionHallEnvironment',
      'ACommanderDisplayActor',
      'ACommanderCharacter',
      'ACollectionGalleryActor',
      'ACollectionFrameActor',
      'AMedalDisplayActor',
      'ATrophyDisplayActor',
      'AWarMapDisplayActor',
      'UCollectionSubsystem',
      'UFactionDataAsset',
      'UCommanderDataAsset',
      'UCollectionSaveGame',
      'UAchievementSubsystem',
    ];
    const actualNames = UE5_FACTION_HALL_ARCHITECTURE.map((c) => c.className);
    expect(actualNames).toEqual(expectedUe5Classes);
  });
});
