import { describe, expect, it } from 'vitest';
import { RtsMusicPlayer, WAR_SOUNDTRACK_20 } from '../src/game/audio/RtsMusicPlayer';
import { SoundEngine } from '../src/game/audio/SoundEngine';
import {
  ALL_15_RTS_VOICE_EVENTS,
  FACTION_15_EVENT_VOICE_BANK,
  FACTION_UNIT_BATTLE_DUB_BANK,
  FACTION_VOICE_IDENTITIES,
  resolveAcousticMode,
  roleToUnitArchetype,
  RtsVoiceCategory,
  ThaiRtsVoiceEngine,
} from '../src/game/audio/ThaiRtsVoiceEngine';
import { BiomeId } from '../src/game/data/biomes';
import { BUILDING_TEMPLATES, BuildingTypeId } from '../src/game/data/buildingTemplates';
import {
  FACTION_LOADING_ASSETS,
  FACTION_LOADING_LIST,
  MAIN_MENU_KEYART_SRC,
  RTS_LOADING_TIPS_TH,
} from '../src/game/data/factionLoadingAssets';
import { FACTIONS, FactionId } from '../src/game/data/factions';
import { DEFAULT_GAME_SETTINGS, QUALITY_PRESET_PATCHES } from '../src/game/data/gameSettings';
import { MapSizeId, TEAM_PALETTE } from '../src/game/data/mapPresets';
import {
  FACTION_NUCLEAR_WEAPONS,
  MAP_CONTROL_BUILDING_IDS,
  MAP_CONTROL_UPGRADE_TIERS,
  TACTICAL_ABILITIES,
} from '../src/game/data/tacticalSystems';
import { TECH_UPGRADES, TechUpgradeId, getTechDataCoreCost } from '../src/game/data/techUpgrades';
import { createProceduralBattlefield, generateRandomMapSeed } from '../src/game/simulation/mapGenerator';
import { FACTION_HUD_THEMES } from '../src/ui/factionUiThemes';
import {
  buildUe5DataAssetJson,
  FACTION_60_GENERATOR_DB,
  INITIAL_UNIT_GENERATOR_DB,
  validateUnitGeneratorRecord,
} from '../src/game/data/unitGeneratorDb';
import {
  ALL_120_FACTION_UNITS,
  FACTION_SC2_PORTRAIT_SRC,
  getBuildingProfile,
  getCommanderProfile,
  getUnitProfile,
  getUnitVoiceRole,
} from '../src/game/data/unitProfiles';
import * as THREE from 'three';
import {
  buildArchitecturalBuildingModel,
  FACTION_BUILDING_PALETTES,
} from '../src/game/three/ArchitecturalBuildingModels';
import { computeBurnStage, getProgressiveFireSpec } from '../src/game/three/CinematicVfxSystem';
import { getUnitVisualDNA } from '../src/game/three/UnitPortraitStudio3D';
import {
  ArmorClass,
  DAMAGE_MATRIX,
  FACTION_EXCLUSIVE_UNITS,
  FACTION_INFANTRY_60,
  UNIT_TEMPLATES,
  UnitCategory,
  UnitClassId,
  WeaponType,
} from '../src/game/data/unitTemplates';
import { VETERANCY_TIERS } from '../src/game/data/veterancy';
import { WeatherType } from '../src/game/data/weather';
import {
  computeWallDragLine,
  DAY_PHASE_SECONDS,
  FULL_DAY_NIGHT_CYCLE_SECONDS,
  GameSimulation,
  GATE_REQUIRED_TILES,
  NIGHT_PHASE_SECONDS,
} from '../src/game/simulation/GameSimulation';
import { findTilePath } from '../src/game/simulation/pathfinding';
import {
  AiDifficulty,
  MatchOutcome,
  PLAYER_TEAM,
  TileType,
  UnitOrderStatus,
  UnitStance,
  VeterancyRank,
} from '../src/game/simulation/types';

describe('GameSimulation (16 Teams, 4 Factions, 20m/20m Day-Night Cycle)', () => {
  it('spawns up to 16 independent teams with bases, harvesters, and distinct colors', () => {
    const sim = new GameSimulation({
      mapSizeId: MapSizeId.Medium,
      biomeId: BiomeId.IndustrialZone,
      seed: 7777,
      teamCount: 16,
      playerFactionId: FactionId.NovaAlliance,
      aiFactionMode: 'random',
      difficulty: AiDifficulty.Standard,
    });

    const snap = sim.getSnapshot();
    expect(snap.teams.length).toBe(16);
    expect(snap.teams.every((t) => t.alive)).toBe(true);

    // Every team should have a Command Core and starting units
    for (let t = 0; t < 16; t++) {
      const teamBuildings = snap.buildings.filter((b) => b.team === t);
      const teamUnits = snap.units.filter((u) => u.team === t);
      expect(teamBuildings.some((b) => b.typeId === BuildingTypeId.CommandCore)).toBe(true);
      expect(teamUnits.length).toBeGreaterThanOrEqual(4);
    }
  });

  it('cycles 20 minutes Day (1200s) and 20 minutes Night (1200s) accurately', () => {
    expect(DAY_PHASE_SECONDS).toBe(1200);
    expect(NIGHT_PHASE_SECONDS).toBe(1200);
    expect(FULL_DAY_NIGHT_CYCLE_SECONDS).toBe(2400);

    const sim = new GameSimulation();
    sim.setDayNightPhase('day');
    const dayState = sim.getDayNightState();
    expect(dayState.isDay).toBe(true);
    expect(dayState.daylightFactor).toBeGreaterThan(0.9);

    // Advance 1200 seconds (20 minutes) at 60x speed to enter Night phase
    sim.setDayNightSpeedMultiplier(60);
    for (let i = 0; i < 200; i++) {
      sim.step(0.1);
    }
    const nightState = sim.getDayNightState();
    expect(nightState.isDay).toBe(false);
    expect(nightState.daylightFactor).toBeLessThan(0.1);
  });

  it('supports building placement, unit production, stances, and tech research', () => {
    const sim = new GameSimulation({
      mapSizeId: MapSizeId.Small,
      biomeId: BiomeId.NeonCity,
      teamCount: 2,
      playerFactionId: FactionId.IronLegion,
    });

    const core = sim
      .getBuildingsForTeam(PLAYER_TEAM)
      .find((b) => b.typeId === BuildingTypeId.CommandCore)!;

    // Find valid spot near Command Core for Barracks
    let placed = null;
    for (let dc = -5; dc <= 5 && !placed; dc++) {
      for (let dr = -5; dr <= 5 && !placed; dr++) {
        const res = sim.validateBuildingPlacement(
          BuildingTypeId.Barracks,
          core.col + dc,
          core.row + dr,
          PLAYER_TEAM,
        );
        if (res.valid) {
          placed = sim.placeBuilding(BuildingTypeId.Barracks, core.col + dc, core.row + dr);
        }
      }
    }
    expect(placed).not.toBeNull();

    // Advance simulation until Barracks completes
    for (let i = 0; i < 90; i++) {
      sim.step(0.1);
    }
    expect(sim.hasCompletedBuilding(BuildingTypeId.Barracks, PLAYER_TEAM)).toBe(true);

    // Queue infantry
    const queued = sim.queueUnitProduction(UnitClassId.StriderInfantry, PLAYER_TEAM);
    expect(queued).toBe(true);

    // Select a unit and switch stance
    const myUnits = sim.getUnitsForTeam(PLAYER_TEAM);
    sim.selectUnits([myUnits[0].id]);
    sim.setSelectedUnitsStance(UnitStance.Defensive);
    expect(sim.getUnitsForTeam(PLAYER_TEAM)[0].stance).toBe(UnitStance.Defensive);

    // Verify research fails without Research Lab
    expect(sim.startResearch(TechUpgradeId.CompositeArmor, PLAYER_TEAM)).toBe(false);
  });

  it('allows harvesters to mine Neon Crystals and deliver credits to Refinery', () => {
    const sim = new GameSimulation({
      mapSizeId: MapSizeId.Small,
      biomeId: BiomeId.ToxicZone,
      teamCount: 2,
      playerFactionId: FactionId.CrystalSyndicate,
    });

    const startCredits = sim.getEconomy(PLAYER_TEAM).credits;
    let deposited = false;
    sim.subscribe((ev) => {
      if (ev.type === 'crystal_deposited' && ev.team === PLAYER_TEAM) {
        deposited = true;
      }
    });

    // Step up to 45 seconds of game time
    for (let i = 0; i < 450 && !deposited; i++) {
      sim.step(0.1);
    }

    expect(deposited).toBe(true);
    expect(sim.getEconomy(PLAYER_TEAM).credits).toBeGreaterThan(startCredits);
  });

  it('orders units to move and updates Thai order status', () => {
    const sim = new GameSimulation({ teamCount: 2 });
    const unit = sim
      .getUnitsForTeam(PLAYER_TEAM)
      .find((u) => u.classId === UnitClassId.AegisTank)!;
    sim.selectUnits([unit.id]);
    const ok = sim.orderSelectedUnitsMove({ col: unit.col + 4, row: unit.row });
    expect(ok).toBe(true);
    expect(unit.status).toBe(UnitOrderStatus.Moving);

    for (let i = 0; i < 60; i++) sim.step(0.1);
    expect(sim.getSnapshot().outcome).toBe(MatchOutcome.Ongoing);
  });

  it('triggers dynamic weather automatically and modifies shield recharge & unit performance', () => {
    const sim = new GameSimulation({
      mapSizeId: MapSizeId.Small,
      biomeId: BiomeId.NeonCity,
      teamCount: 2,
      playerFactionId: FactionId.NovaAlliance,
    });

    // Advance past initial Clear sky window so a random storm occurs automatically
    let weatherChanged = false;
    sim.subscribe((ev) => {
      if (ev.type === 'weather_changed') weatherChanged = true;
    });
    for (let i = 0; i < 500; i++) {
      sim.step(0.1);
    }
    expect(weatherChanged).toBe(true);

    // Measure shield recharge rate during Clear sky vs Ion Storm (-75% shield recharge)
    const unit = sim
      .getUnitsForTeam(PLAYER_TEAM)
      .find((u) => u.classId === UnitClassId.AegisTank)!;
    expect(unit.maxShield).toBeGreaterThan(0);

    sim.setWeather(WeatherType.Clear, 60);
    unit.shield = 20;
    unit.shieldRechargeDelay = 0;
    for (let i = 0; i < 20; i++) sim.step(0.1);
    const clearGain = unit.shield - 20;

    sim.setWeather(WeatherType.IonStorm, 60);
    unit.shield = 20;
    unit.shieldRechargeDelay = 0;
    for (let i = 0; i < 20; i++) sim.step(0.1);
    const ionGain = unit.shield - 20;

    expect(clearGain).toBeGreaterThan(ionGain * 2);

    // Verify Neon Acid Rain slows movement & corrodes exposed shields
    sim.setWeather(WeatherType.NeonAcidRain, 60);
    expect(sim.getActiveWeatherModifiers().groundSpeedMultiplier).toBeLessThan(1);
    expect(sim.getActiveWeatherModifiers().harvestMultiplier).toBeGreaterThan(1);
  });

  it('generates realistic Snow, Earth, and Sand biomes and activates Special Unit abilities', () => {
    for (const biomeId of [BiomeId.FrozenSector, BiomeId.EarthBadlands, BiomeId.DesertWasteland]) {
      const sim = new GameSimulation({
        mapSizeId: MapSizeId.Small,
        biomeId,
        teamCount: 2,
        playerFactionId: FactionId.NovaAlliance,
      });
      const playerUnits = sim.getUnitsForTeam(PLAYER_TEAM);
      expect(playerUnits.some((u) => u.classId === UnitClassId.TeslaHoverTank)).toBe(true);
      expect(playerUnits.some((u) => u.classId === UnitClassId.ShieldAegisCarrier)).toBe(true);
      expect(playerUnits.some((u) => u.classId === UnitClassId.StealthCommando)).toBe(true);

      // Verify ShieldAegisCarrier repair & shield aura heals a damaged nearby ally
      const carrier = playerUnits.find((u) => u.classId === UnitClassId.ShieldAegisCarrier)!;
      const tank = playerUnits.find((u) => u.classId === UnitClassId.AegisTank)!;
      tank.col = carrier.col + 1;
      tank.row = carrier.row;
      tank.hp = tank.maxHp * 0.5;
      tank.shield = 10;
      const hpBefore = tank.hp;
      const shieldBefore = tank.shield;
      for (let i = 0; i < 15; i++) sim.step(0.1);
      expect(tank.hp).toBeGreaterThan(hpBefore);
      expect(tank.shield).toBeGreaterThan(shieldBefore);
    }
  });

  it('promotes units through Veteran, Elite, and Heroic ranks based on kills and applies damage & armor bonuses', () => {
    const sim = new GameSimulation({
      mapSizeId: MapSizeId.Small,
      biomeId: BiomeId.NeonCity,
      teamCount: 2,
      playerFactionId: FactionId.NovaAlliance,
      aiFactionMode: FactionId.NovaAlliance,
    });
    sim.setWeather(WeatherType.Clear, 120);

    const hero = sim
      .getUnitsForTeam(PLAYER_TEAM)
      .find((u) => u.classId === UnitClassId.AegisTank)!;
    const rookiePeer = sim.spawnUnit(
      UnitClassId.AegisTank,
      PLAYER_TEAM,
      hero.col + 1,
      hero.row,
    );

    expect(hero.kills).toBe(0);
    expect(hero.rank).toBe(VeterancyRank.Rookie);

    const promotedRanks: VeterancyRank[] = [];
    sim.subscribe((ev) => {
      if (ev.type === 'unit_promoted' && ev.unitId === hero.id) {
        promotedRanks.push(ev.rank);
      }
    });

    // Feed 7 weak enemy infantry one by one in front of our tank so it achieves 7 kills -> Heroic
    for (let k = 0; k < 7; k++) {
      const victim = sim.spawnUnit(
        UnitClassId.StriderInfantry,
        1,
        hero.col + 2,
        hero.row,
      );
      victim.hp = 1;
      victim.shield = 0;
      victim.stance = UnitStance.HoldFire;
      rookiePeer.stance = UnitStance.HoldFire;
      hero.stance = UnitStance.Aggressive;
      hero.targetEntityId = victim.id;
      hero.attackCooldownRemaining = 0;
      sim.step(0.1);
    }

    expect(hero.kills).toBe(7);
    expect(hero.rank).toBe(VeterancyRank.Heroic);
    expect(promotedRanks).toEqual([
      VeterancyRank.Veteran,
      VeterancyRank.Elite,
      VeterancyRank.Heroic,
    ]);
    expect(VETERANCY_TIERS[VeterancyRank.Heroic].damageMultiplier).toBeGreaterThan(1.5);
    expect(VETERANCY_TIERS[VeterancyRank.Heroic].armorBonus).toBeGreaterThan(10);

    // 1. Verify Veteran Damage Bonus: Heroic tank deals significantly more damage per shot than Rookie twin
    for (const u of sim.getUnitsForTeam(PLAYER_TEAM)) {
      if (u.id !== hero.id && u.id !== rookiePeer.id) {
        u.stance = UnitStance.HoldFire;
        u.targetEntityId = null;
      }
    }
    const targetForHero = sim.spawnUnit(UnitClassId.AegisTank, 1, hero.col + 2, hero.row);
    const targetForRookie = sim.spawnUnit(
      UnitClassId.AegisTank,
      1,
      rookiePeer.col + 2,
      rookiePeer.row + 1,
    );
    targetForHero.shield = 0;
    targetForRookie.shield = 0;
    targetForHero.stance = UnitStance.HoldFire;
    targetForRookie.stance = UnitStance.HoldFire;

    const hpBeforeHeroShot = targetForHero.hp;
    const hpBeforeRookieShot = targetForRookie.hp;

    hero.targetEntityId = targetForHero.id;
    hero.attackCooldownRemaining = 0;
    rookiePeer.stance = UnitStance.Aggressive;
    rookiePeer.targetEntityId = targetForRookie.id;
    rookiePeer.attackCooldownRemaining = 0;
    sim.step(0.1);

    const heroDealt = hpBeforeHeroShot - targetForHero.hp;
    const rookieDealt = hpBeforeRookieShot - targetForRookie.hp;
    expect(heroDealt).toBeGreaterThan(rookieDealt * 1.45);

    // 2. Verify Veteran Armor Bonus: identical attacker deals less damage to Heroic tank than to Rookie tank
    const enemyShooterA = sim.spawnUnit(UnitClassId.AegisTank, 1, hero.col - 2, hero.row);
    const enemyShooterB = sim.spawnUnit(
      UnitClassId.AegisTank,
      1,
      rookiePeer.col - 2,
      rookiePeer.row,
    );
    hero.shield = 0;
    rookiePeer.shield = 0;
    hero.stance = UnitStance.HoldFire;
    rookiePeer.stance = UnitStance.HoldFire;
    const heroHpBeforeHit = hero.hp;
    const rookieHpBeforeHit = rookiePeer.hp;

    enemyShooterA.targetEntityId = hero.id;
    enemyShooterA.attackCooldownRemaining = 0;
    enemyShooterB.targetEntityId = rookiePeer.id;
    enemyShooterB.attackCooldownRemaining = 0;
    sim.step(0.1);

    const damageToHeroic = heroHpBeforeHit - hero.hp;
    const damageToRookie = rookieHpBeforeHit - rookiePeer.hp;
    expect(damageToHeroic).toBeLessThan(damageToRookie);
  });

  it('repairs damaged buildings and mechanical vehicles by consuming credits while rejecting biological infantry', () => {
    const sim = new GameSimulation({
      mapSizeId: MapSizeId.Small,
      biomeId: BiomeId.NeonCity,
      teamCount: 2,
      playerFactionId: FactionId.NovaAlliance,
    });

    const core = sim
      .getBuildingsForTeam(PLAYER_TEAM)
      .find((b) => b.typeId === BuildingTypeId.CommandCore)!;
    const tank = sim
      .getUnitsForTeam(PLAYER_TEAM)
      .find((u) => u.classId === UnitClassId.AegisTank)!;
    const infantry = sim
      .getUnitsForTeam(PLAYER_TEAM)
      .find((u) => UNIT_TEMPLATES[u.classId].category === UnitCategory.Infantry)!;

    // Damage Command Core, Aegis Tank, and Infantry
    core.hp = Math.round(core.maxHp * 0.5);
    tank.hp = Math.round(tank.maxHp * 0.5);
    infantry.hp = Math.round(infantry.maxHp * 0.5);

    // Infantry cannot be repaired via structural/vehicle Repair Mode
    expect(sim.toggleRepairUnit(infantry.id, PLAYER_TEAM).ok).toBe(false);
    expect(infantry.isRepairing).toBe(false);

    // Activate repair on both Command Core and Aegis Tank
    const startCredits = sim.getEconomy(PLAYER_TEAM).credits;
    const bRes = sim.toggleRepairBuilding(core.id, PLAYER_TEAM);
    const uRes = sim.toggleRepairUnit(tank.id, PLAYER_TEAM);
    expect(bRes).toEqual({ ok: true, active: true });
    expect(uRes).toEqual({ ok: true, active: true });
    expect(core.isRepairing).toBe(true);
    expect(tank.isRepairing).toBe(true);

    let completedCount = 0;
    let depositedCredits = 0;
    sim.subscribe((ev) => {
      if (ev.type === 'repair_completed' && ev.team === PLAYER_TEAM) {
        completedCount++;
      } else if (ev.type === 'crystal_deposited' && ev.team === PLAYER_TEAM) {
        depositedCredits += ev.credits;
      }
    });

    // Step simulation until repairs finish
    for (let i = 0; i < 250; i++) {
      sim.step(0.1);
    }

    expect(core.hp).toBe(core.maxHp);
    expect(tank.hp).toBe(tank.maxHp);
    expect(core.isRepairing).toBe(false);
    expect(tank.isRepairing).toBe(false);
    expect(completedCount).toBe(2);
    expect(sim.getEconomy(PLAYER_TEAM).credits).toBeLessThan(startCredits + depositedCredits - 100);

    // Verify repair pauses automatically when credits run out (stop harvesters so credits stay at 5)
    for (const u of sim.getUnitsForTeam(PLAYER_TEAM)) {
      if (u.classId === UnitClassId.NeonHarvester) {
        sim.selectUnits([u.id]);
        sim.stopSelectedUnits();
        u.harvestTarget = null;
        u.cargo = 0;
      }
    }
    core.hp = Math.round(core.maxHp * 0.25);
    sim.getEconomy(PLAYER_TEAM).credits = 5;
    expect(sim.toggleRepairBuilding(core.id, PLAYER_TEAM).ok).toBe(true);
    for (let i = 0; i < 30; i++) {
      sim.step(0.1);
    }
    expect(sim.getEconomy(PLAYER_TEAM).credits).toBe(0);
    expect(core.isRepairing).toBe(false);
    expect(core.hp).toBeGreaterThan(Math.round(core.maxHp * 0.25));
    expect(core.hp).toBeLessThan(core.maxHp);
  });

  it('validates all 12 NEON WARFARE Unit Generator blueprints (NW-001..NW-012) and deploys custom units to RTS battlefield', () => {
    expect(INITIAL_UNIT_GENERATOR_DB.length).toBe(12);
    expect(INITIAL_UNIT_GENERATOR_DB[0].unit_id).toBe('NW-001');
    expect(INITIAL_UNIT_GENERATOR_DB[11].unit_id).toBe('NW-012');

    for (const unit of INITIAL_UNIT_GENERATOR_DB) {
      const validation = validateUnitGeneratorRecord(unit);
      expect(validation.valid).toBe(true);
      expect(validation.errors).toEqual([]);
      expect(validation.warnings).toEqual([]);

      const jsonText = buildUe5DataAssetJson(unit);
      const parsed = JSON.parse(jsonText);
      expect(parsed.unit_id).toBe(unit.unit_id);
      expect(parsed.camera.rts).toBe(true);
      expect(parsed.camera.showcase).toBe(true);
      expect(parsed.model.mesh).toMatch(/^SM_/);
    }

    const sim = new GameSimulation({
      mapSizeId: MapSizeId.Small,
      biomeId: BiomeId.NeonCity,
      teamCount: 2,
      playerFactionId: FactionId.NovaAlliance,
    });

    const beforeCount = sim.getUnitsForTeam(PLAYER_TEAM).length;
    const titanBlueprint = INITIAL_UNIT_GENERATOR_DB[0]; // NW-001 TITAN TANK
    const omegaBlueprint = INITIAL_UNIT_GENERATOR_DB[11]; // NW-012 OMEGA

    const deployedTitan = sim.deployGeneratedUnit(titanBlueprint, PLAYER_TEAM);
    expect(deployedTitan).not.toBeNull();
    expect(deployedTitan!.callsign).toBe(`${titanBlueprint.unit_id} ${titanBlueprint.unit_name}`);
    expect(deployedTitan!.selected).toBe(true);
    expect(deployedTitan!.maxHp).toBeGreaterThanOrEqual(150);

    const deployedOmega = sim.deployGeneratedUnit(omegaBlueprint, PLAYER_TEAM);
    expect(deployedOmega).not.toBeNull();
    expect(deployedOmega!.callsign).toBe(`${omegaBlueprint.unit_id} ${omegaBlueprint.unit_name}`);
    expect(deployedOmega!.maxHp).toBeGreaterThan(deployedTitan!.maxHp);
    expect(sim.getUnitsForTeam(PLAYER_TEAM).length).toBe(beforeCount + 2);
  });

  it('generates biome-authentic natural map features (mountains, rivers, craters, boulders, trees, grass) and valid GameSettings presets', () => {
    const biomesToCheck = [
      BiomeId.EarthBadlands,
      BiomeId.FrozenSector,
      BiomeId.DesertWasteland,
      BiomeId.ToxicZone,
      BiomeId.NeonCity,
    ];

    for (const biomeId of biomesToCheck) {
      const sim = new GameSimulation({
        mapSizeId: MapSizeId.Small,
        biomeId,
        seed: 2026,
        teamCount: 2,
        playerFactionId: FactionId.NovaAlliance,
      });
      const map = sim.getMap();
      const riverCount = map.tiles.filter((t) => t.type === TileType.River).length;
      const craterCount = map.tiles.filter((t) => t.type === TileType.Crater).length;

      expect(riverCount).toBeGreaterThan(0);
      expect(craterCount).toBeGreaterThan(0);
      expect(map.naturalProps.length).toBeGreaterThan(30);

      const propKinds = new Set(map.naturalProps.map((p) => p.kind));
      expect(propKinds.has('mountain')).toBe(true);
      expect(propKinds.has('crater_rim')).toBe(true);
      expect(propKinds.has('boulder')).toBe(true);
      if (biomeId === BiomeId.EarthBadlands || biomeId === BiomeId.FrozenSector) {
        expect(propKinds.has('tree')).toBe(true);
        expect(propKinds.has('grass')).toBe(true);
      }

      // Ensure player spawn tiles remain walkable across generated maps
      const playerSpawn = map.spawns[0];
      expect(map.tiles[playerSpawn.row * map.cols + playerSpawn.col].baseWalkable).toBe(true);
    }

    // Verify GameSettings defaults & quality presets (Post Process, Niagara, Decals, Chaos Physics, Fluids)
    expect(DEFAULT_GAME_SETTINGS.postProcessBloom).toBe(true);
    expect(DEFAULT_GAME_SETTINGS.bloomIntensity).toBeLessThanOrEqual(0.3);
    expect(DEFAULT_GAME_SETTINGS.mpcEnergyIntensity).toBeLessThanOrEqual(0.8);
    expect(DEFAULT_GAME_SETTINGS.showUnitSelectionBar).toBe(true);
    expect(QUALITY_PRESET_PATCHES.low.postProcessBloom).toBe(false);
    expect(QUALITY_PRESET_PATCHES.cinematic.niagaraFluidsEnabled).toBe(true);
    expect(QUALITY_PRESET_PATCHES.cinematic.chaosPhysicsEnabled).toBe(true);
    expect(QUALITY_PRESET_PATCHES.cinematic.decalsEnabled).toBe(true);
  });

  it('provides 15 unique units per faction (60 total: 6 ground, 5 air, 4 naval) with exact spec stats and enforces faction-only production', () => {
    const allFactions = [
      FactionId.NovaAlliance,
      FactionId.IronLegion,
      FactionId.PhantomOrder,
      FactionId.CrystalSyndicate,
    ];
    const seen = new Set<UnitClassId>();

    for (const fid of allFactions) {
      const list = FACTION_EXCLUSIVE_UNITS[fid];
      expect(list.length).toBe(15);
      let groundCount = 0;
      let airCount = 0;
      let navalCount = 0;
      for (const clsId of list) {
        expect(seen.has(clsId)).toBe(false);
        seen.add(clsId);
        const tpl = UNIT_TEMPLATES[clsId];
        expect(tpl.factionOnly).toBe(fid);
        if (tpl.isNaval) navalCount++;
        else if (tpl.isAircraft) airCount++;
        else groundCount++;
      }
      expect(groundCount).toBe(6);
      expect(airCount).toBe(5);
      expect(navalCount).toBe(4);
    }
    expect(seen.size).toBe(60);

    // Verify exact blueprint spec stats for representative units from all 4 factions
    expect(UNIT_TEMPLATES[UnitClassId.N01]).toMatchObject({
      maxHp: 1800,
      damage: 220,
      attackRange: 7,
      creditCost: 1200,
    });
    expect(UNIT_TEMPLATES[UnitClassId.I15]).toMatchObject({
      maxHp: 7500,
      damage: 120,
      attackRange: 3,
      creditCost: 5500,
      isNaval: true,
    });
    expect(UNIT_TEMPLATES[UnitClassId.V10]).toMatchObject({
      maxHp: 200,
      damage: 65,
      attackRange: 4,
      creditCost: 400,
      isAircraft: true,
    });
    expect(UNIT_TEMPLATES[UnitClassId.T06]).toMatchObject({
      maxHp: 1200,
      damage: 480,
      attackRange: 14,
      creditCost: 2100,
    });

    const sim = new GameSimulation({
      mapSizeId: MapSizeId.Small,
      biomeId: BiomeId.NeonCity,
      teamCount: 2,
      playerFactionId: FactionId.NovaAlliance,
    });
    const core = sim.getBuildingsForTeam(PLAYER_TEAM).find((b) => b.typeId === BuildingTypeId.CommandCore)!;
    sim.getEconomy(PLAYER_TEAM).credits = 20000;
    sim.getEconomy(PLAYER_TEAM).crystals = 2000;

    // Helper to place a building near Command Core
    const placeNearCore = (bType: BuildingTypeId): boolean => {
      for (let dc = -9; dc <= 9; dc++) {
        for (let dr = -9; dr <= 9; dr++) {
          if (sim.placeBuilding(bType, core.col + dc, core.row + dr, 0, PLAYER_TEAM)) {
            return true;
          }
        }
      }
      return false;
    };

    // Build PowerReactor + WarFactory first so power stays green and prerequisites unlock
    expect(placeNearCore(BuildingTypeId.PowerReactor)).toBe(true);
    expect(placeNearCore(BuildingTypeId.PowerReactor)).toBe(true);
    expect(placeNearCore(BuildingTypeId.WarFactory)).toBe(true);
    for (let i = 0; i < 120; i++) sim.step(0.1);

    // Then place and finish MechAssembly + DroneHangar + NavalShipyard + ResearchLab
    for (const bType of [
      BuildingTypeId.MechAssembly,
      BuildingTypeId.DroneHangar,
      BuildingTypeId.NavalShipyard,
      BuildingTypeId.ResearchLab,
    ]) {
      expect(placeNearCore(bType)).toBe(true);
    }
    for (let i = 0; i < 180; i++) sim.step(0.1);

    // NEO CORPS CAN produce N01 Aegis MBT & N12 Trident Destroyer, CANNOT produce I01 Juggernaut Tank
    expect(sim.queueUnitProduction(UnitClassId.N01, PLAYER_TEAM)).toBe(true);
    expect(sim.queueUnitProduction(UnitClassId.N12, PLAYER_TEAM)).toBe(true);
    expect(sim.queueUnitProduction(UnitClassId.I01, PLAYER_TEAM)).toBe(false);

    // Verify 75% refund when cancelling a queued unit
    const queueBefore = sim.getProductionQueue(PLAYER_TEAM);
    expect(queueBefore.length).toBeGreaterThanOrEqual(2);
    const jobToCancel = queueBefore[queueBefore.length - 1];
    const creditsBeforeCancel = sim.getEconomy(PLAYER_TEAM).credits;
    const expectedRefund = Math.round(UNIT_TEMPLATES[jobToCancel.unitClassId].creditCost * 0.75);
    expect(sim.cancelProductionJob(jobToCancel.id, PLAYER_TEAM)).toBe(true);
    expect(sim.getEconomy(PLAYER_TEAM).credits).toBe(creditsBeforeCancel + expectedRefund);

    // Verify Unit Cap increases with CommandCore/production structures and Rally Point works
    expect(sim.getEconomy(PLAYER_TEAM).unitCap).toBeGreaterThanOrEqual(24);
    sim.setRallyPoint(core.col + 4, core.row + 4);
    expect(sim.getSnapshot().rallyPoint).toEqual({ col: core.col + 4, row: core.row + 4 });
  });

  it('applies 8-weapon x 6-armor DAMAGE_MATRIX counters and EMP speed/cooldown debuff', () => {
    expect(DAMAGE_MATRIX[WeaponType.Plasma][ArmorClass.Heavy]).toBe(1.25);
    expect(DAMAGE_MATRIX[WeaponType.Autocannon][ArmorClass.Light]).toBe(1.3);
    expect(DAMAGE_MATRIX[WeaponType.Missile][ArmorClass.Air]).toBe(1.5);
    expect(DAMAGE_MATRIX[WeaponType.Torpedo][ArmorClass.Naval]).toBe(1.5);
    expect(DAMAGE_MATRIX[WeaponType.Railgun][ArmorClass.Heavy]).toBe(1.35);

    const sim = new GameSimulation({
      mapSizeId: MapSizeId.Small,
      biomeId: BiomeId.NeonCity,
      teamCount: 2,
      playerFactionId: FactionId.PhantomOrder,
      aiFactionMode: FactionId.IronLegion,
    });
    sim.setWeather(WeatherType.Clear, 120);

    const empTank = sim.spawnUnit(UnitClassId.V01, PLAYER_TEAM, 14, 14);
    const enemyHeavy = sim.spawnUnit(UnitClassId.I01, 1, 17, 14);
    enemyHeavy.stance = UnitStance.HoldFire;
    empTank.stance = UnitStance.Aggressive;
    empTank.targetEntityId = enemyHeavy.id;
    empTank.attackCooldownRemaining = 0;

    expect(enemyHeavy.empDebuffRemaining).toBe(0);
    sim.step(0.1);
    expect(enemyHeavy.empDebuffRemaining).toBeGreaterThan(0);

    // Also verify all 60 faction units exist in Unit Generator Studio database and pass validation
    expect(FACTION_60_GENERATOR_DB.length).toBe(60);
    for (const rec of FACTION_60_GENERATOR_DB) {
      const check = validateUnitGeneratorRecord(rec);
      expect(check.valid).toBe(true);
    }
  });

  it('locks environment lighting and weather steady when environmentLocked is enabled', () => {
    const sim = new GameSimulation({
      mapSizeId: MapSizeId.Small,
      biomeId: BiomeId.NeonCity,
      teamCount: 2,
      playerFactionId: FactionId.NovaAlliance,
    });
    sim.setDayNightPhase('day');
    sim.setEnvironmentLocked(true);

    const initialCycle = sim.getDayNightState().cycleSeconds;
    const initialDaylight = sim.getDayNightState().daylightFactor;
    let weatherChanged = false;
    sim.subscribe((ev) => {
      if (ev.type === 'weather_changed') weatherChanged = true;
    });

    for (let i = 0; i < 600; i++) {
      sim.step(0.1);
    }

    expect(sim.isEnvironmentLocked()).toBe(true);
    expect(sim.getDayNightState().cycleSeconds).toBe(initialCycle);
    expect(sim.getDayNightState().daylightFactor).toBe(initialDaylight);
    expect(sim.getWeatherState().type).toBe(WeatherType.Clear);
    expect(sim.getWeatherState().intensity).toBe(0);
    expect(weatherChanged).toBe(false);
  });

  it('provides 20 unique shuffled war soundtrack tracks, emits crystal_harvested events, and populates expanded 3D map objects', () => {
    expect(WAR_SOUNDTRACK_20.length).toBe(20);
    const ids = new Set(WAR_SOUNDTRACK_20.map((t) => t.id));
    const titles = new Set(WAR_SOUNDTRACK_20.map((t) => t.title));
    expect(ids.size).toBe(20);
    expect(titles.size).toBe(20);
    for (const track of WAR_SOUNDTRACK_20) {
      expect(track.bpm).toBeGreaterThanOrEqual(110);
      expect(track.bpm).toBeLessThanOrEqual(150);
      expect(track.bassPattern.length).toBe(16);
      expect(track.leadPattern.length).toBe(16);
      expect(track.timpaniSteps.length).toBeGreaterThan(0);
    }

    const sim = new GameSimulation({
      mapSizeId: MapSizeId.Small,
      biomeId: BiomeId.EarthBadlands,
      seed: 2097,
      teamCount: 4,
      playerFactionId: FactionId.NovaAlliance,
    });

    const propKinds = new Set(sim.getMap().naturalProps.map((p) => p.kind));
    expect(propKinds.has('ruin_pillar')).toBe(true);
    expect(propKinds.has('supply_crate')).toBe(true);
    expect(propKinds.has('wreckage')).toBe(true);
    expect(propKinds.has('comm_tower')).toBe(true);
    expect(propKinds.has('crystal_monolith')).toBe(true);

    let harvestTicks = 0;
    sim.subscribe((ev) => {
      if (ev.type === 'crystal_harvested' && ev.team === PLAYER_TEAM) {
        harvestTicks++;
      }
    });

    // Step simulation so the starting Harvester reaches the nearby crystal field and mines
    for (let i = 0; i < 240; i++) {
      sim.step(0.1);
    }
    expect(harvestTicks).toBeGreaterThan(0);
  });

  it('registers all 60 Infantry Expansion units (4 divisions x 15 units, Tier 1-5) with tier unlock and ability logic', () => {
    const divisions = [
      FactionId.NovaAlliance,
      FactionId.IronLegion,
      FactionId.CrystalSyndicate,
      FactionId.PhantomOrder,
    ];
    let totalInfantry = 0;
    for (const fac of divisions) {
      const list = FACTION_INFANTRY_60[fac];
      expect(list.length).toBe(15);
      totalInfantry += list.length;
      const tiers = new Set(list.map((id) => UNIT_TEMPLATES[id].infantryTier));
      expect(tiers).toEqual(new Set([1, 2, 3, 4, 5]));
      for (const id of list) {
        const tpl = UNIT_TEMPLATES[id];
        expect(tpl.isInfantry60).toBe(true);
        expect(tpl.producedBy).toBe(BuildingTypeId.Barracks);
        expect(tpl.maxHp).toBeGreaterThan(0);
        expect(tpl.damage).toBeGreaterThan(0);
      }
    }
    expect(totalInfantry).toBe(60);

    // Verify Tier 1-5 unlock enforcement & specialty resource economy (Xenothra Swarm Bio-Mass)
    const sim = new GameSimulation({
      mapSizeId: MapSizeId.Small,
      biomeId: BiomeId.IndustrialZone,
      seed: 4040,
      teamCount: 2,
      playerFactionId: FactionId.CrystalSyndicate,
    });
    const core = sim
      .getBuildingsForTeam(PLAYER_TEAM)
      .find((b) => b.typeId === BuildingTypeId.CommandCore)!;

    // Without Barracks, Tier 1 Swarmling cannot be queued
    expect(sim.queueUnitProduction(UnitClassId.XS01, PLAYER_TEAM)).toBe(false);

    // Place and finish Barracks
    let placed = null;
    for (let dc = -5; dc <= 5 && !placed; dc++) {
      for (let dr = -5; dr <= 5 && !placed; dr++) {
        if (
          sim.validateBuildingPlacement(BuildingTypeId.Barracks, core.col + dc, core.row + dr, PLAYER_TEAM)
            .valid
        ) {
          placed = sim.placeBuilding(BuildingTypeId.Barracks, core.col + dc, core.row + dr);
        }
      }
    }
    expect(placed).not.toBeNull();
    for (let i = 0; i < 90; i++) sim.step(0.1);

    // Tier 1 Swarmling queues cleanly using Credits ONLY (strict 4-resource rule); Tier 5 Hive Overlord remains locked
    const econBefore = sim.getSnapshot().economy;
    expect(sim.queueUnitProduction(UnitClassId.XS01, PLAYER_TEAM)).toBe(true);
    const econAfter = sim.getSnapshot().economy;
    expect(econAfter.credits).toBeLessThan(econBefore.credits);
    expect(econAfter.dataCores).toBe(econBefore.dataCores);
    expect(econAfter.crystals).toBe(econBefore.crystals);
    expect(sim.queueUnitProduction(UnitClassId.XS15, PLAYER_TEAM)).toBe(false);
  });

  it('guarantees 120 completely unique unit profiles with zero duplicates and enables vivid red HP bars by default', () => {
    expect(ALL_120_FACTION_UNITS.length).toBe(120);
    expect(DEFAULT_GAME_SETTINGS.alwaysShowHpBars).toBe(true);

    const pilotNames = new Set<string>();
    const dnaCodes = new Set<string>();
    const commChannels = new Set<string>();
    const squadrons = new Set<string>();
    const profileNums = new Set<number>();
    const studioTags = new Set<string>();

    for (const id of ALL_120_FACTION_UNITS) {
      const p = getUnitProfile(id);
      const v = getUnitVisualDNA(id, 0);
      pilotNames.add(p.pilotNameTh);
      dnaCodes.add(p.motionDna.dnaCode);
      commChannels.add(p.commChannel);
      squadrons.add(p.squadronTh);
      if (p.profileNumber !== null) profileNums.add(p.profileNumber);
      studioTags.add(v.signatureTag);
    }

    expect(pilotNames.size).toBe(120);
    expect(dnaCodes.size).toBe(120);
    expect(commChannels.size).toBe(120);
    expect(squadrons.size).toBe(120);
    expect(profileNums.size).toBe(120);
    expect(studioTags.size).toBe(120);
  });

  it('provides 25 technologies, 4 new universal buildings, 6 special research buildings per faction, and alien lunar terrain with rivers, lava, alien trees, and ancient ruins', () => {
    // 1. Verify 25 unique technologies
    expect(Object.keys(TECH_UPGRADES).length).toBe(25);

    // 2. Verify 4 new universal buildings + 24 faction-exclusive special research buildings (6 per faction)
    expect(BUILDING_TEMPLATES[BuildingTypeId.FortifiedWall].isWall).toBe(true);
    expect(BUILDING_TEMPLATES[BuildingTypeId.ArtilleryTurret].splashRadius).toBeGreaterThan(0);
    expect(BUILDING_TEMPLATES[BuildingTypeId.TankOverclockPlant].passiveBonus?.tankProdSpeedPct).toBeGreaterThan(0);
    expect(BUILDING_TEMPLATES[BuildingTypeId.TacticalRadarDepot].passiveBonus?.visionBonus).toBeGreaterThan(0);

    const allBuildings = Object.values(BUILDING_TEMPLATES);
    for (const faction of [
      FactionId.NovaAlliance,
      FactionId.IronLegion,
      FactionId.PhantomOrder,
      FactionId.CrystalSyndicate,
    ]) {
      const factionResearch = allBuildings.filter(
        (b) => b.factionOnly === faction && b.category === 'faction_research',
      );
      const factionSpecialOps = allBuildings.filter(
        (b) => b.factionOnly === faction && b.category === 'special_ops',
      );
      expect(factionResearch.length).toBe(6);
      expect(factionSpecialOps.length).toBe(2);
    }

    // 3. Verify LunarRegolith biome map includes rivers, lava, alien trees, and ancient civilization ruins
    const sim = new GameSimulation({
      mapSizeId: MapSizeId.Small,
      biomeId: BiomeId.LunarRegolith,
      teamCount: 2,
      playerFactionId: FactionId.NovaAlliance,
      seed: 2097,
    });

    const map = sim.getMap();
    let riverCount = 0;
    let lavaCount = 0;
    for (const tile of map.tiles) {
      if (tile.type === TileType.River) riverCount++;
      if (tile.type === TileType.Lava) lavaCount++;
    }
    expect(riverCount).toBeGreaterThan(0);
    expect(lavaCount).toBeGreaterThan(0);

    const propKinds = new Set(map.naturalProps.map((p) => p.kind));
    expect(propKinds.has('alien_tree')).toBe(true);
    expect(
      propKinds.has('ancient_pyramid') || propKinds.has('ancient_arch') || propKinds.has('alien_obelisk'),
    ).toBe(true);

    // 4. Verify faction-only building enforcement: NovaAlliance cannot place IronLegion special research building
    const core = sim.getBuildingsForTeam(PLAYER_TEAM).find((b) => b.typeId === BuildingTypeId.CommandCore)!;
    const ironCheck = sim.validateBuildingPlacement(
      BuildingTypeId.IronSmelterForge,
      core.col + 3,
      core.row + 3,
      PLAYER_TEAM,
    );
    expect(ironCheck.valid).toBe(false);
    expect(ironCheck.reason).toContain('เฉพาะฝ่าย');
  });

  it('enforces 3-tile automatic blast gates (auto-open for friendlies, blocks enemies, manual lock) and distinct 4-faction building palettes', () => {
    // 0. Verify all 4 factions have completely distinct building architectural palettes
    const factions = [
      FactionId.NovaAlliance,
      FactionId.IronLegion,
      FactionId.PhantomOrder,
      FactionId.CrystalSyndicate,
    ];
    const concreteColors = new Set(factions.map((f) => FACTION_BUILDING_PALETTES[f].archConcrete));
    const titaniumColors = new Set(factions.map((f) => FACTION_BUILDING_PALETTES[f].brushedTitanium));
    const glassColors = new Set(factions.map((f) => FACTION_BUILDING_PALETTES[f].curtainGlassColor));
    const neonColors = new Set(factions.map((f) => FACTION_BUILDING_PALETTES[f].neonPrimary));
    expect(concreteColors.size).toBe(4);
    expect(titaniumColors.size).toBe(4);
    expect(glassColors.size).toBe(4);
    expect(neonColors.size).toBe(4);

    // 1. Verify straight & L-shaped orthogonal drag path computation
    const straight = computeWallDragLine({ col: 10, row: 10 }, { col: 15, row: 10 });
    expect(straight.length).toBe(6);
    expect(straight[0]).toEqual({ col: 10, row: 10 });
    expect(straight[5]).toEqual({ col: 15, row: 10 });

    const corner = computeWallDragLine({ col: 10, row: 10 }, { col: 13, row: 12 });
    expect(corner.length).toBe(6);
    expect(corner[corner.length - 1]).toEqual({ col: 13, row: 12 });

    // 2. Place walls near player Command Core and move all starting units far away so sensor starts clear
    const sim = new GameSimulation({
      mapSizeId: MapSizeId.Small,
      biomeId: BiomeId.LunarRegolith,
      teamCount: 2,
      playerFactionId: FactionId.NovaAlliance,
      seed: 2097,
    });
    const core = sim
      .getBuildingsForTeam(PLAYER_TEAM)
      .find((b) => b.typeId === BuildingTypeId.CommandCore)!;

    // Move player starting units away from wall test strip so we cleanly control proximity triggers
    for (const u of sim.getUnitsForTeam(PLAYER_TEAM)) {
      u.col = Math.max(2, core.col - 10);
      u.row = Math.max(2, core.row - 10);
      u.path = [];
      u.harvestTarget = null;
      u.status = UnitOrderStatus.Idle;
      u.stance = UnitStance.HoldFire;
    }

    // Find a clear 4-tile horizontal span near the base (with walkable north & south rows for path test)
    let start: { col: number; row: number } | null = null;
    const map = sim.getMap();
    for (let dr = 3; dr <= 9 && !start; dr++) {
      for (let dc = -4; dc <= 4 && !start; dc++) {
        const s = { col: core.col + dc, row: core.row + dr };
        const e = { col: s.col + 3, row: s.row };
        const v = sim.validateWallLine(s, e, PLAYER_TEAM);
        const northTile = map.tiles[(s.row - 1) * map.cols + (s.col + 1)];
        const southTile = map.tiles[(s.row + 1) * map.cols + (s.col + 1)];
        if (v.validCount === 4 && northTile?.walkable && southTile?.walkable) {
          start = s;
        }
      }
    }
    expect(start).not.toBeNull();

    // 2a. A 2-tile wall line CANNOT be converted into a gate (requires 3 contiguous tiles)
    const twoWalls = sim.placeWallLine(start!, { col: start!.col + 1, row: start!.row }, 0, PLAYER_TEAM);
    expect(twoWalls.length).toBe(2);
    for (let i = 0; i < 40; i++) sim.step(0.1);
    expect(twoWalls[0].isComplete).toBe(true);
    const failTwoTile = sim.convertWallToGate(twoWalls[0].id, PLAYER_TEAM);
    expect(failTwoTile.ok).toBe(false);
    expect(failTwoTile.isGate).toBe(false);

    // 2b. Extend with a 3rd contiguous wall tile and finish construction
    const thirdWall = sim.placeBuilding(
      BuildingTypeId.FortifiedWall,
      start!.col + 2,
      start!.row,
      0,
      PLAYER_TEAM,
    );
    expect(thirdWall).not.toBeNull();
    // Cannot convert while 3rd tile is still constructing
    expect(sim.convertWallToGate(twoWalls[1].id, PLAYER_TEAM).ok).toBe(false);

    for (let i = 0; i < 40; i++) sim.step(0.1);
    expect(thirdWall!.isComplete).toBe(true);

    // Ensure starting units stay away from the gate
    for (const u of sim.getUnitsForTeam(PLAYER_TEAM)) {
      u.col = Math.max(2, core.col - 10);
      u.row = Math.max(2, core.row - 10);
      u.path = [];
    }

    // 3. Convert the 3 contiguous wall tiles into a unified 3-tile automatic gate
    const conv = sim.convertWallToGate(twoWalls[1].id, PLAYER_TEAM);
    expect(conv.ok).toBe(true);
    expect(conv.isGate).toBe(true);
    expect(conv.affectedCount).toBe(GATE_REQUIRED_TILES);

    const gateSegs = [twoWalls[0], twoWalls[1], thirdWall!];
    expect(gateSegs.every((g) => g.isGate)).toBe(true);
    expect(gateSegs.every((g) => !g.gateLocked)).toBe(true);
    expect(gateSegs[0].gateGroupId).toBeTruthy();
    expect(gateSegs[1].gateGroupId).toBe(gateSegs[0].gateGroupId);
    expect(gateSegs[2].gateGroupId).toBe(gateSegs[0].gateGroupId);
    expect(gateSegs.map((g) => g.gateRole)).toEqual(['left', 'center', 'right']);

    const gateTiles = gateSegs.map((g) => map.tiles[g.row * map.cols + g.col]);
    // Gate starts closed standby with autoGateTeam = PLAYER_TEAM so friendly A* routes right through
    expect(gateSegs.every((g) => !g.gateOpen)).toBe(true);
    expect(gateTiles.every((t) => !t.walkable && t.autoGateTeam === PLAYER_TEAM)).toBe(true);

    // Friendly pathfinder can route directly through the closed automatic gate
    const northPos = { col: twoWalls[1].col, row: twoWalls[1].row - 1 };
    const southPos = { col: twoWalls[1].col, row: twoWalls[1].row + 1 };
    const friendlyPath = findTilePath(map, northPos, southPos, false, 1200, PLAYER_TEAM);
    expect(friendlyPath.length).toBeGreaterThan(0);

    // 4. Enemy unit approaching the gate does NOT trigger it to open
    const enemyTank = sim.spawnUnit(UnitClassId.AegisTank, 1, twoWalls[1].col, twoWalls[1].row + 1);
    enemyTank.stance = UnitStance.HoldFire;
    for (let i = 0; i < 6; i++) sim.step(0.1);
    expect(gateSegs.every((g) => !g.gateOpen)).toBe(true);
    expect(gateTiles.every((t) => !t.walkable)).toBe(true);
    // Remove enemy away before friendly test
    enemyTank.col = map.cols - 3;
    enemyTank.row = map.rows - 3;

    // 5. Friendly ground unit approaching automatically opens all 3 gate tiles
    const friendlyTank = sim.spawnUnit(
      UnitClassId.AegisTank,
      PLAYER_TEAM,
      twoWalls[1].col,
      twoWalls[1].row - 2,
    );
    friendlyTank.stance = UnitStance.HoldFire;
    sim.step(0.1);
    expect(gateSegs.every((g) => g.gateOpen)).toBe(true);
    expect(gateTiles.every((t) => t.walkable)).toBe(true);

    // 6. When friendly unit moves away beyond sensor radius, gate closes automatically after hold delay
    friendlyTank.col = Math.max(2, core.col - 10);
    friendlyTank.row = Math.max(2, core.row - 10);
    for (let i = 0; i < 15; i++) sim.step(0.1);
    expect(gateSegs.every((g) => !g.gateOpen)).toBe(true);
    expect(gateTiles.every((t) => !t.walkable)).toBe(true);

    // 7. Manual Lockdown closes and blocks even friendly units from triggering auto-open
    const lockRes = sim.toggleWallGate(twoWalls[1].id, true, PLAYER_TEAM);
    expect(lockRes.ok).toBe(true);
    expect(lockRes.locked).toBe(true);
    expect(lockRes.affectedCount).toBe(3);
    expect(gateTiles.every((t) => t.autoGateTeam === null)).toBe(true);

    friendlyTank.col = twoWalls[1].col;
    friendlyTank.row = twoWalls[1].row - 1;
    sim.step(0.1);
    expect(gateSegs.every((g) => !g.gateOpen)).toBe(true);

    // Unlocking back to Auto mode immediately detects the nearby friendly unit and opens all 3 tiles
    const unlockRes = sim.toggleWallGate(twoWalls[1].id, false, PLAYER_TEAM);
    expect(unlockRes.ok).toBe(true);
    expect(unlockRes.locked).toBe(false);
    expect(unlockRes.open).toBe(true);
    expect(gateSegs.every((g) => g.gateOpen)).toBe(true);

    // Cannot manually lock while a ground unit stands physically inside the doorway
    friendlyTank.col = twoWalls[1].col;
    friendlyTank.row = twoWalls[1].row;
    const blockedLock = sim.toggleWallGate(twoWalls[1].id, true, PLAYER_TEAM);
    expect(blockedLock.ok).toBe(false);
    expect(gateSegs[1].gateOpen).toBe(true);
  });

  it('builds completely distinct architectural 3D models per faction for every universal building and preserves animation & gate hooks', () => {
    const factions = [
      FactionId.NovaAlliance,
      FactionId.IronLegion,
      FactionId.PhantomOrder,
      FactionId.CrystalSyndicate,
    ];
    const factionColors: Record<FactionId, number> = {
      [FactionId.NovaAlliance]: 0x00f0ff,
      [FactionId.IronLegion]: 0xff2e3b,
      [FactionId.PhantomOrder]: 0xc026d3,
      [FactionId.CrystalSyndicate]: 0x10b981,
    };
    const dummyBeamTex = new THREE.Texture() as unknown as THREE.CanvasTexture;

    const getGeometrySignature = (group: THREE.Group): string => {
      let meshCount = 0;
      let totalVertices = 0;
      const geoTypes = new Map<string, number>();
      group.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          meshCount++;
          const g = obj.geometry;
          const pos = g.getAttribute('position');
          if (pos) totalVertices += pos.count;
          geoTypes.set(g.type, (geoTypes.get(g.type) ?? 0) + 1);
        }
      });
      const typeSummary = [...geoTypes.entries()]
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([k, v]) => `${k}:${v}`)
        .join(',');
      return `${meshCount}|${totalVertices}|${typeSummary}`;
    };

    const allTypes = Object.values(BuildingTypeId);
    const universalTypes = allTypes.filter((t) => !BUILDING_TEMPLATES[t].factionOnly);
    const exclusiveTypes = allTypes.filter((t) => Boolean(BUILDING_TEMPLATES[t].factionOnly));

    expect(universalTypes.length).toBe(21);
    expect(exclusiveTypes.length).toBe(32);

    // Every universal building must produce 4 completely distinct 3D models across the 4 factions
    for (const typeId of universalTypes) {
      const signatures = new Set<string>();
      for (const faction of factions) {
        const model = buildArchitecturalBuildingModel(typeId, factionColors[faction], dummyBeamTex, faction);
        const sig = getGeometrySignature(model);
        const meshCount = Number(sig.split('|')[0]);
        expect(meshCount).toBeGreaterThanOrEqual(8);
        signatures.add(sig);

        // Verify critical animation hooks per building type
        if (typeId === BuildingTypeId.CommandCore || typeId === BuildingTypeId.PowerReactor) {
          expect(model.userData.spinPart).toBeDefined();
        }
        if (
          typeId === BuildingTypeId.DefenseTower ||
          typeId === BuildingTypeId.ArtilleryTurret
        ) {
          expect(model.userData.turret).toBeDefined();
        }
        if (typeId === BuildingTypeId.Superweapon) {
          expect(model.userData.volumetricBeam).toBeDefined();
          expect(model.userData.spinPart).toBeDefined();
        }
        if (typeId === BuildingTypeId.FortifiedWall) {
          expect(model.userData.wallSolidCore).toBeDefined();
          expect(model.userData.gateAssembly).toBeDefined();
          expect(model.userData.gateLeftGroup).toBeDefined();
          expect(model.userData.gateCenterGroup).toBeDefined();
          expect(model.userData.gateRightGroup).toBeDefined();
          expect(model.userData.gateLeftDoor).toBeDefined();
          expect(model.userData.gateCenterLeafL).toBeDefined();
          expect(model.userData.gateCenterLeafR).toBeDefined();
          expect(model.userData.gateRightDoor).toBeDefined();
          expect(model.userData.gateEnergyField).toBeDefined();
          expect(model.userData.gateStatusMat).toBeDefined();
          expect(model.userData.gateFactionAccent).toBeDefined();
          expect(model.userData.gateOpenProgress).toBe(0);
        }
      }
      expect(signatures.size).toBe(4);
    }

    // All 32 faction-exclusive buildings must build cleanly with rich architectural detail
    for (const typeId of exclusiveTypes) {
      const faction = BUILDING_TEMPLATES[typeId].factionOnly!;
      const model = buildArchitecturalBuildingModel(typeId, factionColors[faction], dummyBeamTex, faction);
      const meshCount = Number(getGeometrySignature(model).split('|')[0]);
      expect(meshCount).toBeGreaterThanOrEqual(8);
    }
  });

  it('localizes all 120 units and 4 factions to Thai with 7 RTS voice categories and uses the 4 official uploaded faction portraits everywhere', () => {
    const thaiPattern = /[\u0E00-\u0E7F]/;
    const all7Categories: RtsVoiceCategory[] = [
      'ready',
      'select',
      'move',
      'attack',
      'defend',
      'underFire',
      'banter',
    ];
    const expectedPortraits: Record<FactionId, string> = {
      [FactionId.NovaAlliance]: '/assets/aistudio/NEO_CORPS_376b5578.png',
      [FactionId.IronLegion]: '/assets/aistudio/IRON_REIGN_5178005f.png',
      [FactionId.PhantomOrder]: '/assets/aistudio/VOID_SYNDICATE_510e10a6.png',
      [FactionId.CrystalSyndicate]: '/assets/aistudio/TITAN_FEDERATION_fa1e6fd3.png',
    };
    const allFactions: FactionId[] = [
      FactionId.NovaAlliance,
      FactionId.IronLegion,
      FactionId.PhantomOrder,
      FactionId.CrystalSyndicate,
    ];

    // 1. All 4 factions have Thai names, official uploaded portraits, and 7 commander voice lines
    const basePortraitSet = new Set<string>();
    for (const fid of allFactions) {
      expect(FACTIONS[fid].name).toMatch(thaiPattern);
      const src = FACTION_SC2_PORTRAIT_SRC[fid];
      expect(src).toBe(expectedPortraits[fid]);
      expect(FACTION_LOADING_ASSETS[fid].portraitSrc).toBe(expectedPortraits[fid]);
      basePortraitSet.add(src);

      const cmd = getCommanderProfile(fid);
      expect(cmd.pilotPortraitSrc).toBe(expectedPortraits[fid]);
      expect(cmd.portraitFilterCss).toBe('none');
      expect(cmd.motionDna.mirrorX).toBe(false);
      expect(cmd.voiceScript7.length).toBe(7);
      for (const cat of all7Categories) {
        expect(cmd.voiceLines[cat]).toMatch(thaiPattern);
      }

      const bld = getBuildingProfile(BuildingTypeId.CommandCore, fid);
      expect(bld.pilotPortraitSrc).toBe(expectedPortraits[fid]);
      expect(bld.portraitFilterCss).toBe('none');
    }
    expect(basePortraitSet.size).toBe(4);

    // 2. All 120 faction units have Thai names, use their faction's uploaded portrait cleanly, and have all 7 Thai RTS voice categories
    expect(ALL_120_FACTION_UNITS.length).toBe(120);
    for (const clsId of ALL_120_FACTION_UNITS) {
      const tpl = UNIT_TEMPLATES[clsId];
      expect(tpl.name).toMatch(thaiPattern);
      const profile = getUnitProfile(clsId);
      expect(profile.pilotPortraitSrc).toBe(expectedPortraits[profile.factionId]);
      expect(profile.portraitFilterCss).toBe('none');
      expect(profile.motionDna.mirrorX).toBe(false);
      expect(profile.voiceScript7.length).toBe(7);
      for (const cat of all7Categories) {
        expect(profile.voiceLines[cat]).toMatch(thaiPattern);
      }
    }
  });

  it('escalates unit burning fire smoothly from light to critical inferno and supports all realistic combat SoundEngine effects', () => {
    const intact = getProgressiveFireSpec(1.0);
    const light = getProgressiveFireSpec(0.74);
    const moderate = getProgressiveFireSpec(0.55);
    const heavy = getProgressiveFireSpec(0.32);
    const critical = getProgressiveFireSpec(0.12);

    expect(computeBurnStage(0.95)).toBe(0);
    expect([intact.stage, light.stage, moderate.stage, heavy.stage, critical.stage]).toEqual([
      0, 1, 2, 3, 4,
    ]);

    // Intensity, flame scale, rig scale, and ember counts must strictly escalate from intact -> critical
    expect(intact.intensity).toBe(0);
    expect(light.intensity).toBeGreaterThan(0);
    expect(moderate.intensity).toBeGreaterThan(light.intensity);
    expect(heavy.intensity).toBeGreaterThan(moderate.intensity);
    expect(critical.intensity).toBeGreaterThan(heavy.intensity);

    expect(critical.flameScale).toBeGreaterThan(heavy.flameScale);
    expect(heavy.flameScale).toBeGreaterThan(moderate.flameScale);
    expect(moderate.flameScale).toBeGreaterThan(light.flameScale);

    expect(critical.rigScale).toBeGreaterThan(heavy.rigScale);
    expect(heavy.rigScale).toBeGreaterThan(moderate.rigScale);
    expect(moderate.rigScale).toBeGreaterThan(light.rigScale);

    expect(critical.emitInterval).toBeLessThan(heavy.emitInterval);
    expect(heavy.emitInterval).toBeLessThan(moderate.emitInterval);
    expect(moderate.emitInterval).toBeLessThan(light.emitInterval);

    // SoundEngine realistic combat synthesis methods execute safely across all weapon classes & explosion tiers
    const sfx = new SoundEngine();
    for (const wt of Object.values(WeaponType)) {
      expect(() => sfx.playWeaponFire(wt)).not.toThrow();
      expect(() => sfx.playImpactHit(wt)).not.toThrow();
    }
    expect(() => sfx.playFireCrackle(0.25)).not.toThrow();
    expect(() => sfx.playFireCrackle(0.95)).not.toThrow();
    for (const sz of ['small', 'medium', 'large', 'building', 'ion'] as const) {
      expect(() => sfx.playExplosion(sz)).not.toThrow();
    }
    sfx.dispose();
  });

  it('cycles 20 war tracks in shuffled order, generates new war tracks, and configures AI male/female voices + 4 faction loading heroes', () => {
    const player = new RtsMusicPlayer();
    expect(player.getTrackCount()).toBe(20);
    const shuffleOrder = player.getShuffleOrder();
    expect(shuffleOrder.length).toBe(20);
    expect(new Set(shuffleOrder).size).toBe(20);

    // Stepping through a full shuffled rotation visits all 20 unique war tracks
    const visited = new Set<string>([player.getCurrentTrack().id]);
    for (let i = 0; i < 19; i++) {
      const next = player.nextRandomTrack();
      visited.add(next.id);
    }
    expect(visited.size).toBe(20);

    // Procedural war track generator appends a unique new track & activates it immediately
    const generated = player.generateNewWarTrack('brass_assault');
    expect(generated.isGenerated).toBe(true);
    expect(player.getTrackCount()).toBe(21);
    expect(player.getCurrentTrack().id).toBe(generated.id);

    // 4-Faction distinct AAA Thai voice identities (Human / Robot / Sweet Female / Bold Female)
    expect(FACTION_VOICE_IDENTITIES[FactionId.NovaAlliance].voiceStyle).toBe('human');
    expect(FACTION_VOICE_IDENTITIES[FactionId.IronLegion].voiceStyle).toBe('robot');
    expect(FACTION_VOICE_IDENTITIES[FactionId.PhantomOrder].voiceStyle).toBe('sweet_female');
    expect(FACTION_VOICE_IDENTITIES[FactionId.CrystalSyndicate].voiceStyle).toBe('bold_female');

    // Loading screen hero portraits & menu key art cover all 4 factions
    expect(MAIN_MENU_KEYART_SRC).toContain('/src/assets/images/');
    expect(FACTION_LOADING_LIST.length).toBe(4);
    expect(RTS_LOADING_TIPS_TH.length).toBeGreaterThanOrEqual(4);
    expect(FACTION_LOADING_ASSETS[FactionId.NovaAlliance].callsignEn).toBe('NEO CORPS');
    expect(FACTION_LOADING_ASSETS[FactionId.IronLegion].callsignEn).toBe('IRON REIGN');
    expect(FACTION_LOADING_ASSETS[FactionId.PhantomOrder].callsignEn).toBe('VOID SYNDICATE');
    expect(FACTION_LOADING_ASSETS[FactionId.CrystalSyndicate].callsignEn).toBe('TITAN FEDERATION');
    const uniquePortraits = new Set(FACTION_LOADING_LIST.map((a) => a.portraitSrc));
    expect(uniquePortraits.size).toBe(4);

    // All 4 factions x 15 RTS voice command events have Thai multi-variation banks
    const thaiPattern = /[\u0E00-\u0E7F]/;
    expect(ALL_15_RTS_VOICE_EVENTS.length).toBe(15);
    for (const fid of [
      FactionId.NovaAlliance,
      FactionId.IronLegion,
      FactionId.PhantomOrder,
      FactionId.CrystalSyndicate,
    ]) {
      for (const ev of ALL_15_RTS_VOICE_EVENTS) {
        const lines = FACTION_15_EVENT_VOICE_BANK[fid][ev];
        expect(lines.length).toBeGreaterThanOrEqual(2);
        lines.forEach((l) => expect(l).toMatch(thaiPattern));
      }
    }

    // Per-faction in-game unit Thai dubbing bank covers all 4 factions x 7 categories with distinct lines
    const allCategories: RtsVoiceCategory[] = [
      'ready',
      'select',
      'move',
      'attack',
      'defend',
      'underFire',
      'banter',
    ];
    const attackLines = new Set<string>();
    for (const fid of [
      FactionId.NovaAlliance,
      FactionId.IronLegion,
      FactionId.PhantomOrder,
      FactionId.CrystalSyndicate,
    ]) {
      for (const cat of allCategories) {
        const lines = FACTION_UNIT_BATTLE_DUB_BANK[fid][cat];
        expect(lines.length).toBeGreaterThanOrEqual(2);
        lines.forEach((l) => expect(l).toMatch(thaiPattern));
      }
      attackLines.add(FACTION_UNIT_BATTLE_DUB_BANK[fid].attack[0]);
    }
    expect(attackLines.size).toBe(4);

    // Unit voice role & archetype acoustic mode classification
    expect(getUnitVoiceRole(UnitClassId.NeonHarvester)).toBe('harvester');
    expect(getUnitVoiceRole(UnitClassId.StealthCommando)).toBe('stealth');
    expect(getUnitVoiceRole(UnitClassId.VanguardWalker)).toBe('mech');
    expect(getUnitVoiceRole(UnitClassId.N07)).toBe('air');
    expect(getUnitVoiceRole(UnitClassId.N12)).toBe('naval');
    expect(getUnitVoiceRole(UnitClassId.NF01)).toBe('infantry');
    expect(roleToUnitArchetype('infantry')).toBe('infantry');
    expect(roleToUnitArchetype('tank')).toBe('vehicle');
    expect(roleToUnitArchetype('mech')).toBe('mech');
    expect(roleToUnitArchetype('air')).toBe('aircraft');
    expect(resolveAcousticMode(FactionId.NovaAlliance, 'infantry')).toBe('human');
    expect(resolveAcousticMode(FactionId.NovaAlliance, 'vehicle')).toBe('radio');
    expect(resolveAcousticMode(FactionId.NovaAlliance, 'mech')).toBe('ai_synth');
    expect(resolveAcousticMode(FactionId.NovaAlliance, 'aircraft')).toBe('pilot_radio');
    expect(resolveAcousticMode(FactionId.IronLegion, 'infantry')).toBe('ai_synth');

    // Triggering 15-event RTS voice emits subtitle payload & honors voice mute
    const voiceEngine = new ThaiRtsVoiceEngine();
    const captured: Array<{
      factionId: FactionId;
      event: string;
      line: string;
      acousticMode: string;
    }> = [];
    const unsub = voiceEngine.subscribe((ev) => {
      captured.push({
        factionId: ev.factionId,
        event: ev.event,
        line: ev.line,
        acousticMode: ev.acousticMode,
      });
    });
    voiceEngine.triggerVoiceEvent({
      factionId: FactionId.IronLegion,
      event: 'attack_command',
      unitRole: 'mech',
      force: true,
    });
    expect(captured.length).toBe(1);
    expect(captured[0].factionId).toBe(FactionId.IronLegion);
    expect(captured[0].event).toBe('attack_command');
    expect(captured[0].acousticMode).toBe('ai_synth');
    expect(captured[0].line).toMatch(thaiPattern);

    // Anti-overlap cooldown blocks immediate non-forced repeat
    const spamBlocked = voiceEngine.triggerVoiceEvent({
      factionId: FactionId.IronLegion,
      event: 'attack_command',
      unitRole: 'mech',
      force: false,
    });
    expect(spamBlocked).toBe(false);

    // Voice mute suppresses audio playback while keeping Thai subtitle events alive
    expect(voiceEngine.isVoiceMuted()).toBe(false);
    voiceEngine.setVoiceMuted(true);
    expect(voiceEngine.isVoiceMuted()).toBe(true);
    const subtitleEventOk = voiceEngine.triggerVoiceEvent({
      factionId: FactionId.PhantomOrder,
      event: 'critical_health',
      unitRole: 'infantry',
      force: true,
    });
    unsub();
    expect(subtitleEventOk).toBe(true);
    expect(captured.length).toBe(2);
    expect(captured[1].event).toBe('critical_health');
    expect(captured[1].factionId).toBe(FactionId.PhantomOrder);
  });

  it('enforces strict 4-resource roles (Credits for build/units, Data Core for tech/upgrades, Quantum Core + Nuclear Crystal for nukes/skills)', () => {
    const sim = new GameSimulation({
      mapSizeId: MapSizeId.Small,
      biomeId: BiomeId.IndustrialZone,
      seed: 4242,
      teamCount: 2,
      playerFactionId: FactionId.NovaAlliance,
    });

    const core = sim.getBuildings().find((b) => b.team === PLAYER_TEAM && b.typeId === BuildingTypeId.CommandCore)!;
    const findBuildSpot = (typeId: BuildingTypeId) => {
      for (let dr = -10; dr <= 10; dr++) {
        for (let dc = -10; dc <= 10; dc++) {
          if (sim.validateBuildingPlacement(typeId, core.col + dc, core.row + dr, PLAYER_TEAM).valid) {
            return { col: core.col + dc, row: core.row + dr };
          }
        }
      }
      return null;
    };

    // 1. Building placement deducts Credits ONLY — never Data Core, Quantum Core, or Nuclear Crystal
    const beforeBuild = sim.getSnapshot().economy;
    const reactorSpot = findBuildSpot(BuildingTypeId.PowerReactor)!;
    expect(reactorSpot).not.toBeNull();
    const reactor = sim.placeBuilding(BuildingTypeId.PowerReactor, reactorSpot.col, reactorSpot.row, PLAYER_TEAM);
    expect(reactor).not.toBeNull();
    const afterBuild = sim.getSnapshot().economy;
    expect(afterBuild.credits).toBe(beforeBuild.credits - BUILDING_TEMPLATES[BuildingTypeId.PowerReactor].creditCost);
    expect(afterBuild.dataCores).toBe(beforeBuild.dataCores);
    expect(afterBuild.quantumCores).toBe(beforeBuild.quantumCores);
    expect(afterBuild.crystals).toBe(beforeBuild.crystals);

    // Build Barracks & WarFactory, wait for them to complete, then build ResearchLab
    const econ1 = (sim as unknown as { economies: Array<{ credits: number; dataCores: number }> }).economies[PLAYER_TEAM];
    econ1.credits = 5000;
    const barracksSpot = findBuildSpot(BuildingTypeId.Barracks)!;
    expect(barracksSpot).not.toBeNull();
    expect(sim.placeBuilding(BuildingTypeId.Barracks, barracksSpot.col, barracksSpot.row, PLAYER_TEAM)).not.toBeNull();
    const factorySpot = findBuildSpot(BuildingTypeId.WarFactory)!;
    expect(factorySpot).not.toBeNull();
    expect(sim.placeBuilding(BuildingTypeId.WarFactory, factorySpot.col, factorySpot.row, PLAYER_TEAM)).not.toBeNull();
    for (let i = 0; i < 160; i++) sim.step(0.1);

    const labSpot = findBuildSpot(BuildingTypeId.ResearchLab)!;
    expect(labSpot).not.toBeNull();
    expect(sim.placeBuilding(BuildingTypeId.ResearchLab, labSpot.col, labSpot.row, PLAYER_TEAM)).not.toBeNull();
    for (let i = 0; i < 160; i++) sim.step(0.1);

    // 2. Unit production deducts Credits ONLY — never Data Core or Nuclear Crystal
    const beforeUnit = sim.getSnapshot().economy;
    expect(sim.queueUnitProduction(UnitClassId.StriderInfantry, PLAYER_TEAM)).toBe(true);
    const afterUnit = sim.getSnapshot().economy;
    expect(afterUnit.credits).toBe(beforeUnit.credits - UNIT_TEMPLATES[UnitClassId.StriderInfantry].creditCost);
    expect(afterUnit.dataCores).toBe(beforeUnit.dataCores);
    expect(afterUnit.crystals).toBe(beforeUnit.crystals);

    // 3. Tech research deducts Data Core ONLY — never Credits or Nuclear Crystal
    const techId = TechUpgradeId.OverchargedCapacitors;
    const expectedDc = getTechDataCoreCost(TECH_UPGRADES[techId]);
    const beforeTech = sim.getSnapshot().economy;
    expect(beforeTech.dataCores).toBeGreaterThanOrEqual(expectedDc);
    expect(sim.startResearch(techId, PLAYER_TEAM)).toBe(true);
    const afterTech = sim.getSnapshot().economy;
    expect(afterTech.dataCores).toBeCloseTo(beforeTech.dataCores - expectedDc, 3);
    expect(afterTech.credits).toBe(beforeTech.credits);
    expect(afterTech.crystals).toBe(beforeTech.crystals);
  });

  it('supports faction Nuclear Weapons, Special Ability buildings, and upgradeable Map Control structures', () => {
    const sim = new GameSimulation({
      mapSizeId: MapSizeId.Small,
      biomeId: BiomeId.LunarRegolith,
      seed: 8811,
      teamCount: 2,
      playerFactionId: FactionId.NovaAlliance,
    });

    const core = sim.getBuildings().find((b) => b.team === PLAYER_TEAM && b.typeId === BuildingTypeId.CommandCore)!;
    const enemyCore = sim.getBuildings().find((b) => b.team !== PLAYER_TEAM && b.typeId === BuildingTypeId.CommandCore)!;

    // Give generous resources for testing all tactical buildings & skills
    const econ = (sim as unknown as { economies: Array<{ credits: number; dataCores: number; quantumCores: number; crystals: number }> }).economies[PLAYER_TEAM];
    econ.credits = 20000;
    econ.dataCores = 600;
    econ.quantumCores = 200;
    econ.crystals = 600;

    const placeNearCore = (typeId: BuildingTypeId) => {
      for (let r = 3; r <= 14; r++) {
        for (let dr = -r; dr <= r; dr++) {
          for (let dc = -r; dc <= r; dc++) {
            if (sim.validateBuildingPlacement(typeId, core.col + dc, core.row + dr, PLAYER_TEAM).valid) {
              return sim.placeBuilding(typeId, core.col + dc, core.row + dr, PLAYER_TEAM);
            }
          }
        }
      }
      return null;
    };

    // Build Power, Barracks, WarFactory -> then ResearchLab -> then RadarStation, NovaTacticalOps, NovaNuclearCommand
    expect(placeNearCore(BuildingTypeId.PowerReactor)).not.toBeNull();
    expect(placeNearCore(BuildingTypeId.PowerReactor)).not.toBeNull();
    expect(placeNearCore(BuildingTypeId.Barracks)).not.toBeNull();
    expect(placeNearCore(BuildingTypeId.WarFactory)).not.toBeNull();
    for (let i = 0; i < 180; i++) sim.step(0.1);

    expect(placeNearCore(BuildingTypeId.ResearchLab)).not.toBeNull();
    for (let i = 0; i < 180; i++) sim.step(0.1);

    const radar = placeNearCore(BuildingTypeId.RadarStation);
    const tacOps = placeNearCore(BuildingTypeId.NovaTacticalOps);
    const nukeCmd = placeNearCore(BuildingTypeId.NovaNuclearCommand);
    expect(radar).not.toBeNull();
    expect(tacOps).not.toBeNull();
    expect(nukeCmd).not.toBeNull();
    for (let i = 0; i < 240; i++) sim.step(0.1);

    // 1. Map Control upgrade Lv.1 -> Lv.2 -> Lv.3 consumes Data Core ONLY
    const dcBeforeUp = sim.getSnapshot().economy.dataCores;
    const crBeforeUp = sim.getSnapshot().economy.credits;
    expect(sim.upgradeMapControlBuilding(radar!.id, PLAYER_TEAM)).toBe(true);
    expect(radar!.upgradeLevel).toBe(2);
    expect(sim.getSnapshot().economy.dataCores).toBeCloseTo(
      dcBeforeUp - MAP_CONTROL_UPGRADE_TIERS[1].dataCoreCost,
      2,
    );
    expect(sim.getSnapshot().economy.credits).toBe(crBeforeUp);
    expect(sim.upgradeMapControlBuilding(radar!.id, PLAYER_TEAM)).toBe(true);
    expect(radar!.upgradeLevel).toBe(3);
    expect(sim.upgradeMapControlBuilding(radar!.id, PLAYER_TEAM)).toBe(false);

    // 2. Cast Faction Special Ability (Airstrike) + Map Control Ability (Radar Sweep) & verify cooldown + QC/Crystal cost
    const qcBeforeSkill = econ.quantumCores;
    const cryBeforeSkill = econ.crystals;
    const targetCoord = { col: enemyCore.col, row: enemyCore.row };
    expect(sim.castTacticalAbility('ability_nova_airstrike', targetCoord, PLAYER_TEAM)).toBe(true);
    expect(econ.quantumCores).toBeLessThan(qcBeforeSkill);
    expect(econ.crystals).toBeLessThan(cryBeforeSkill);
    // Cannot recast immediately while on cooldown
    expect(sim.castTacticalAbility('ability_nova_airstrike', targetCoord, PLAYER_TEAM)).toBe(false);
    expect(sim.castTacticalAbility('map_radar_sweep', targetCoord, PLAYER_TEAM)).toBe(true);

    // 3. Charge Nuclear Command Center to 100%, launch nuclear strike, verify event & enemy damage
    nukeCmd!.superweaponCharge = 1;
    let nukeDetonated = false;
    sim.subscribe((ev) => {
      if (ev.type === 'nuclear_detonation' && ev.team === PLAYER_TEAM) nukeDetonated = true;
    });
    const enemyHpBefore = enemyCore.hp;
    const qcBeforeNuke = econ.quantumCores;
    const cryBeforeNuke = econ.crystals;
    const nukeSpec = FACTION_NUCLEAR_WEAPONS[FactionId.NovaAlliance];
    expect(sim.fireSuperweapon(targetCoord, PLAYER_TEAM)).toBe(true);
    expect(nukeDetonated).toBe(true);
    expect(enemyCore.hp).toBeLessThan(enemyHpBefore);
    expect(econ.quantumCores).toBeCloseTo(qcBeforeNuke - nukeSpec.quantumCoreCost, 2);
    expect(econ.crystals).toBeCloseTo(cryBeforeNuke - nukeSpec.nuclearCrystalCost, 2);

    // Verify all 5 Map Control structures & 12 Tactical Abilities & 4 Distinct HUD Themes exist
    expect(MAP_CONTROL_BUILDING_IDS.length).toBe(5);
    expect(TACTICAL_ABILITIES.length).toBe(12);
    expect(new Set(Object.values(FACTION_HUD_THEMES).map((t) => t.cssClass)).size).toBe(4);
  });

  it('randomizes spawn positions safely per map seed away from lava/mountains/rivers and stays deterministic for identical seeds', () => {
    const seeds = [1101, 2202, 3303, 4404, 5505, 6606];
    const playerSpawnPositions = new Set<string>();

    for (const seed of seeds) {
      const mapA = createProceduralBattlefield({
        sizeId: MapSizeId.Small,
        biomeId: BiomeId.LunarRegolith,
        seed,
        teamCount: 4,
      });
      const mapB = createProceduralBattlefield({
        sizeId: MapSizeId.Small,
        biomeId: BiomeId.LunarRegolith,
        seed,
        teamCount: 4,
      });

      // Identical seed must be deterministic
      expect(mapA.spawns).toEqual(mapB.spawns);

      const p0 = mapA.spawns[0];
      playerSpawnPositions.add(`${p0.col},${p0.row}`);

      // Every spawn pad (7x7 around spawn center) must be walkable and free of lava/chasm/ridge/river
      for (const sp of mapA.spawns) {
        for (let dr = -3; dr <= 3; dr++) {
          for (let dc = -3; dc <= 3; dc++) {
            const t = mapA.tiles[(sp.row + dr) * mapA.cols + (sp.col + dc)];
            expect(t.walkable).toBe(true);
            expect(t.type).not.toBe(TileType.Lava);
            expect(t.type).not.toBe(TileType.Chasm);
            expect(t.type).not.toBe(TileType.Ridge);
            expect(t.type).not.toBe(TileType.River);
          }
        }
      }

      // Balanced inter-base spacing between all 4 teams
      for (let i = 0; i < mapA.spawns.length; i++) {
        for (let j = i + 1; j < mapA.spawns.length; j++) {
          const dist = Math.hypot(
            mapA.spawns[i].col - mapA.spawns[j].col,
            mapA.spawns[i].row - mapA.spawns[j].row,
          );
          expect(dist).toBeGreaterThanOrEqual(24);
        }
      }
    }

    // Player 0 must NOT spawn at a fixed corner across different seeds
    expect(playerSpawnPositions.size).toBeGreaterThanOrEqual(4);
    expect(generateRandomMapSeed()).toBeGreaterThanOrEqual(1000);
  });

  it('applies custom playerTeamColorIndex to PLAYER_TEAM while keeping all AI team colors distinct', () => {
    const chosenIdx = 4; // อำพันทอง
    const sim = new GameSimulation({
      mapSizeId: MapSizeId.Small,
      biomeId: BiomeId.NeonCity,
      seed: 4201,
      teamCount: 6,
      playerFactionId: FactionId.NovaAlliance,
      playerTeamColorIndex: chosenIdx,
    });
    const teams = sim.getSnapshot().teams;
    expect(teams).toHaveLength(6);
    expect(teams[PLAYER_TEAM].colorHex).toBe(TEAM_PALETTE[chosenIdx].hex);
    expect(teams[PLAYER_TEAM].colorNum).toBe(TEAM_PALETTE[chosenIdx].num);
    const uniqueColors = new Set(teams.map((t) => t.colorHex));
    expect(uniqueColors.size).toBe(6);
    for (let i = 1; i < teams.length; i++) {
      expect(teams[i].colorHex).not.toBe(TEAM_PALETTE[chosenIdx].hex);
    }
  });
});


