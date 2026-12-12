import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { FactionId } from '../src/game/data/factions';
import {
  ALL_16_LOADING_ARTWORKS,
  FACTION_LOADING_DATABASE,
  LOADING_PIPELINE_STAGES,
  UE5_LOADING_ARCHITECTURE_SPEC,
  ULoadingProgressSubsystem,
  ULoadingScreenManager,
  ULoadingScreenSubsystem,
  ULoadingTipManager,
} from '../src/game/loading/CinematicLoadingSystem';
import { GameSimulation } from '../src/game/simulation/GameSimulation';
import { PLAYER_TEAM } from '../src/game/simulation/types';

const PUBLIC_ROOT = path.resolve(process.cwd(), 'public');

describe('AAA Cinematic Dynamic Loading Screen System', () => {
  it('maps exactly 16 original attached loading artworks strictly 4 per faction (1-4, 5-8, 9-12, 13-16) and verifies every file exists on disk', () => {
    expect(ALL_16_LOADING_ARTWORKS).toHaveLength(16);

    const expectedRanges: ReadonlyArray<{
      factionId: FactionId;
      code: string;
      leaderEn: string;
      numbers: number[];
    }> = [
      {
        factionId: FactionId.IronLegion,
        code: 'IRON REIGN',
        leaderEn: 'Marshal Draco Ironclaw',
        numbers: [1, 2, 3, 4],
      },
      {
        factionId: FactionId.NovaAlliance,
        code: 'NEO CORPS',
        leaderEn: 'Commander Ren Walker',
        numbers: [5, 6, 7, 8],
      },
      {
        factionId: FactionId.CrystalSyndicate,
        code: 'TITAN FEDERATION',
        leaderEn: 'General Aurora Titan',
        numbers: [9, 10, 11, 12],
      },
      {
        factionId: FactionId.PhantomOrder,
        code: 'VOID SYNDICATE',
        leaderEn: 'Shadow Queen Nox Eclipse',
        numbers: [13, 14, 15, 16],
      },
    ];

    const seenSrcs = new Set<string>();
    const seenIds = new Set<string>();

    for (const spec of expectedRanges) {
      const data = FACTION_LOADING_DATABASE[spec.factionId];
      expect(data.factionCode).toBe(spec.code);
      expect(data.leaderNameEn).toBe(spec.leaderEn);
      expect(data.artworks).toHaveLength(4);
      expect(data.artworks.map((a) => a.imageNumber)).toEqual(spec.numbers);

      // Verify existing commander portrait exists on disk
      const portraitAbs = path.join(PUBLIC_ROOT, data.leaderPortraitSrc.replace(/^\//, ''));
      expect(fs.existsSync(portraitAbs), `Missing portrait: ${portraitAbs}`).toBe(true);
      expect(fs.statSync(portraitAbs).size).toBeGreaterThan(1000);

      for (const art of data.artworks) {
        expect(art.factionId).toBe(spec.factionId);
        expect(art.factionCode).toBe(spec.code);
        expect(seenSrcs.has(art.src)).toBe(false);
        expect(seenIds.has(art.artworkId)).toBe(false);
        seenSrcs.add(art.src);
        seenIds.add(art.artworkId);

        const artAbs = path.join(PUBLIC_ROOT, art.src.replace(/^\//, ''));
        expect(fs.existsSync(artAbs), `Missing loading artwork: ${artAbs}`).toBe(true);
        expect(fs.statSync(artAbs).size).toBeGreaterThan(1000);
      }
    }

    expect(seenSrcs.size).toBe(16);
    expect(seenIds.size).toBe(16);
  });

  it('strictly enforces faction isolation across 240 randomized selections (zero cross-faction leaks)', () => {
    const manager = new ULoadingScreenManager();
    const factions: FactionId[] = [
      FactionId.IronLegion,
      FactionId.NovaAlliance,
      FactionId.CrystalSyndicate,
      FactionId.PhantomOrder,
    ];

    for (const factionId of factions) {
      const validIds = new Set(FACTION_LOADING_DATABASE[factionId].artworks.map((a) => a.artworkId));
      const observedIds = new Set<string>();
      for (let matchIdx = 0; matchIdx < 60; matchIdx++) {
        const sid = `match_${factionId}_${matchIdx}`;
        const picked = manager.selectRandomArtworkForFaction(factionId, sid);
        expect(picked.factionId).toBe(factionId);
        expect(validIds.has(picked.artworkId)).toBe(true);
        observedIds.add(picked.artworkId);
        manager.releaseSession(sid);
      }
      // Across 60 matches, randomization should surface multiple distinct artworks
      expect(observedIds.size).toBeGreaterThanOrEqual(3);
    }
  });

  it('prevents duplicate image selection within the same loading session and avoids repeating previous match image', () => {
    const manager = new ULoadingScreenManager();

    // 4 consecutive pulls in the same session must yield all 4 unique faction artworks
    const sessionPicks = new Set<string>();
    for (let i = 0; i < 4; i++) {
      const art = manager.selectRandomArtworkForFaction(FactionId.PhantomOrder, 'session_a');
      expect(art.factionId).toBe(FactionId.PhantomOrder);
      expect(sessionPicks.has(art.artworkId)).toBe(false);
      sessionPicks.add(art.artworkId);
    }
    expect(sessionPicks.size).toBe(4);
    manager.releaseSession('session_a');

    // Consecutive match sessions for the same faction should never repeat the previous match's opening artwork
    manager.resetHistory();
    let prevId: string | null = null;
    for (let m = 0; m < 12; m++) {
      const sid = `consecutive_${m}`;
      const art = manager.selectRandomArtworkForFaction(FactionId.IronLegion, sid);
      if (prevId !== null) {
        expect(art.artworkId).not.toBe(prevId);
      }
      prevId = art.artworkId;
      manager.releaseSession(sid);
    }
  });

  it('recovers gracefully from missing or failed images strictly within the same faction without black screen', () => {
    const manager = new ULoadingScreenManager();
    const factionArtworks = manager.getFactionArtworks(FactionId.NovaAlliance);
    const failed = new Set<string>([factionArtworks[0].artworkId, factionArtworks[1].artworkId]);

    const fallback = manager.resolveFallbackArtwork(FactionId.NovaAlliance, failed);
    expect(fallback).not.toBeNull();
    expect(fallback?.factionId).toBe(FactionId.NovaAlliance);
    expect(failed.has(fallback!.artworkId)).toBe(false);

    // If all 4 fail, returns null so UI switches to styled faction gradient fallback (never another faction's art)
    const allFailed = new Set(factionArtworks.map((a) => a.artworkId));
    expect(manager.resolveFallbackArtwork(FactionId.NovaAlliance, allFailed)).toBeNull();
  });

  it('executes all 11 real loading stages monotonically, blocks premature completion, and validates live GameSimulation readiness', async () => {
    expect(LOADING_PIPELINE_STAGES).toHaveLength(11);
    const progressSub = new ULoadingProgressSubsystem('test_pipeline_01');
    const observedPercents: number[] = [];
    const seenReadyBeforeStage10: boolean[] = [];

    const unsub = progressSub.subscribe((snap) => {
      observedPercents.push(snap.percent);
      if (snap.stage < 10) {
        seenReadyBeforeStage10.push(snap.readinessValidated);
      }
    });

    // Must refuse Stage 11 completion before Stage 10 validates readiness
    expect(progressSub.completeStageEleven()).toBe(false);

    const sim = new GameSimulation();
    const afterStage10 = await progressSub.executeStagesOneThroughTen(
      {
        onLoadWorldAssets: () => {
          sim.startNewMatch({
            playerFactionId: FactionId.CrystalSyndicate,
            teamCount: 4,
          });
        },
        onValidateReadiness: () => {
          const units = sim.getUnits();
          const buildings = sim.getBuildings();
          const playerBuildings = sim.getBuildingsForTeam(PLAYER_TEAM);
          return {
            valid: playerBuildings.length > 0 && buildings.length >= 2 && units.length > 0,
            unitCount: units.length,
            buildingCount: buildings.length,
            teamCount: sim.getConfig().teamCount,
          };
        },
      },
      0,
    );

    unsub();

    // Monotonic percentage increase
    for (let i = 1; i < observedPercents.length; i++) {
      expect(observedPercents[i]).toBeGreaterThanOrEqual(observedPercents[i - 1]);
    }
    expect(seenReadyBeforeStage10.every((v) => v === false)).toBe(true);
    expect(afterStage10.readinessValidated).toBe(true);
    expect(afterStage10.completedStages).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(afterStage10.readinessReport?.valid).toBe(true);
    expect(afterStage10.readinessReport?.teamCount).toBe(4);
    expect(afterStage10.isComplete).toBe(false);

    // Stage 11 transitions to 100% and marks complete
    expect(progressSub.completeStageEleven()).toBe(true);
    const finalSnap = progressSub.getSnapshot();
    expect(finalSnap.stage).toBe(11);
    expect(finalSnap.percent).toBe(100);
    expect(finalSnap.isComplete).toBe(true);
    expect(finalSnap.completedStages).toHaveLength(11);
  });

  it('refuses readiness and surfaces error when Stage 10 validation fails', async () => {
    const progressSub = new ULoadingProgressSubsystem('test_pipeline_fail');
    const snap = await progressSub.executeStagesOneThroughTen(
      {
        onValidateReadiness: () => ({
          valid: false,
          unitCount: 0,
          buildingCount: 0,
          teamCount: 0,
          reason: 'Simulated world validation failure',
        }),
      },
      0,
    );

    expect(snap.readinessValidated).toBe(false);
    expect(snap.errorMessage).toContain('Simulated world validation failure');
    expect(progressSub.completeStageEleven()).toBe(false);
  });

  it('prevents duplicate active loading screen instances and cleans up cleanly on cancellation', () => {
    const subsystem = new ULoadingScreenSubsystem();
    const first = subsystem.beginSession(FactionId.IronLegion);
    expect(first.created).toBe(true);
    expect(subsystem.isActive()).toBe(true);

    // Second beginSession while active must return existing session instead of duplicating
    const duplicateAttempt = subsystem.beginSession(FactionId.NovaAlliance);
    expect(duplicateAttempt.created).toBe(false);
    expect(duplicateAttempt.session.sessionId).toBe(first.session.sessionId);

    // Cycling artwork within active session remains strictly within Iron Reign
    const cycled = subsystem.cycleArtworkWithinSession(first.session.sessionId);
    expect(cycled).not.toBeNull();
    expect(cycled?.factionId).toBe(FactionId.IronLegion);
    expect(cycled?.artworkId).not.toBe(first.session.initialArtwork.artworkId);

    // Cancellation releases session cleanly so a new loading session can begin
    expect(subsystem.cancelSession(first.session.sessionId)).toBe(true);
    expect(subsystem.isActive()).toBe(false);
    expect(first.session.progressSubsystem.getSnapshot().cancelled).toBe(true);

    const fresh = subsystem.beginSession(FactionId.NovaAlliance);
    expect(fresh.created).toBe(true);
    expect(fresh.session.factionId).toBe(FactionId.NovaAlliance);
    subsystem.endSession(fresh.session.sessionId);
    expect(subsystem.isActive()).toBe(false);
  });

  it('rotates faction-specific intelligence tips without duplicates within a session', () => {
    const tipMgr = new ULoadingTipManager();
    const seen = new Set<string>();
    for (let i = 0; i < 4; i++) {
      const tip = tipMgr.getNextTip(FactionId.CrystalSyndicate, 'tip_session_1');
      expect(seen.has(tip.id)).toBe(false);
      seen.add(tip.id);
    }
    expect(seen.size).toBe(4);
    tipMgr.releaseSession('tip_session_1');
  });

  it('documents all 7 required UE5 C++ subsystems and all 6 required UMG widgets', () => {
    const classNames = UE5_LOADING_ARCHITECTURE_SPEC.cppClasses.map((c) => c.className);
    expect(classNames).toEqual([
      'ULoadingScreenSubsystem',
      'ULoadingScreenManager',
      'ULoadingArtworkData',
      'UFactionLoadingData',
      'ULoadingProgressSubsystem',
      'ULoadingTipManager',
      'ULoadingAudioManager',
    ]);

    const widgetNames = UE5_LOADING_ARCHITECTURE_SPEC.umgWidgets.map((w) => w.widgetName);
    expect(widgetNames).toEqual([
      'WBP_CinematicLoadingScreen',
      'WBP_LoadingProgress',
      'WBP_FactionIdentity',
      'WBP_CommanderProfile',
      'WBP_LoadingIntelligence',
      'WBP_LoadingTransition',
    ]);

    expect(UE5_LOADING_ARCHITECTURE_SPEC.targetCinematicDurationSeconds.min).toBe(40);
    expect(UE5_LOADING_ARCHITECTURE_SPEC.targetCinematicDurationSeconds.max).toBe(60);
  });
});
