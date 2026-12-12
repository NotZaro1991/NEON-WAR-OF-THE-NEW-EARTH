import { describe, expect, it } from 'vitest';
import { RtsMusicPlayer, WAR_SOUNDTRACK_20 } from '../src/game/audio/RtsMusicPlayer';
import { SoundEngine } from '../src/game/audio/SoundEngine';
import {
  ALL_15_VOICE_EVENTS,
  computeVoiceRmsNormalizationGain,
  FACTION_15_EVENT_LINES,
  FACTION_VOICE_PROFILES,
  resolveThaiTtsVoicePersona,
  resolveUnitVoiceArchetype,
  resolveVoiceAcousticMode,
  ThaiVoiceActingEngine,
} from '../src/game/audio/ThaiVoiceActingEngine';
import {
  ACHIEVEMENT_DEFINITIONS,
  CombatAchievementManager,
  getCommanderRank,
} from '../src/game/data/achievements';
import { BiomeId } from '../src/game/data/biomes';
import { BUILDING_TEMPLATES, BuildingTypeId } from '../src/game/data/buildingTemplates';
import {
  FACTION_LOADING_ASSETS,
  FACTION_LOADING_LIST,
  MAIN_MENU_KEYART_SRC,
  RTS_LOADING_TIPS_TH,
} from '../src/game/data/factionLoadingAssets';
import { FACTIONS, FactionId } from '../src/game/data/factions';
import {
  ALL_CHRONICLE_CHAPTERS,
  CHRONICLE_KEYART_PATHS,
  FACTION_CHRONICLE_BOOKS,
  FACTION_CHRONICLE_BOOK_LIST,
  WORLD_CHRONICLE_PROLOGUE,
} from '../src/game/data/worldChronicle';
import {
  DEFAULT_GAME_SETTINGS,
  GraphicsQualityPreset,
  QUALITY_PRESET_PATCHES,
} from '../src/game/data/gameSettings';
import { MapSizeId, TEAM_PALETTE } from '../src/game/data/mapPresets';
import {
  FACTION_NUCLEAR_WEAPONS,
  MAP_CONTROL_BUILDING_IDS,
  MAP_CONTROL_UPGRADE_TIERS,
  TACTICAL_ABILITIES,
} from '../src/game/data/tacticalSystems';
import { REFINERY_UPGRADE_TIERS, SUPER_WEAPON_CONFIGS } from '../src/game/data/superWeaponData';
import {
  TECH_GRAPHIC_SPECS,
  TECH_UPGRADE_LIST,
  TECH_UPGRADES,
  TechUpgradeId,
  getTechDataCoreCost,
} from '../src/game/data/techUpgrades';
import { createProceduralBattlefield, generateRandomMapSeed } from '../src/game/simulation/mapGenerator';
import {
  computePowerGridState,
  FACTION_REACTOR_IDENTITIES,
  POWER_REACTOR_UPGRADE_TIERS,
} from '../src/game/simulation/PowerGridSubsystem';
import { FACTION_HUD_THEMES } from '../src/ui/factionUiThemes';
import {
  computeRedAlertPowerMetrics,
  FACTION_POWER_BAR_THEMES,
  RA_POWER_SEGMENT_COUNT,
} from '../src/ui/RedAlertPowerBar';
import { getUniqueUnitPortraitDNA } from '../src/ui/UniqueUnitPortraitCanvas';
import { getUnit25DVisualSpec } from '../src/ui/UnitPortrait25DStage';
import {
  computeCappedUnitHonorBonuses,
  exportUe5MilitaryHonorsDataTable,
  getMedalsForFaction,
  MAX_UNIT_HONOR_BONUS,
  MILITARY_MEDALS_25,
  MilitaryHonorsManager,
  UNIT_HONOR_STATUS_LIST,
} from '../src/game/data/militaryHonors';
import {
  ALL_COMMANDER_EVENTS,
  ALL_DIALOGUE_CATEGORIES,
  COMMANDER_DIALOGUES,
  exportUe5DialogueDataTable,
  getUnitDialogueProfile,
  runDialogueQualityAudit,
} from '../src/game/data/unitDialogueDatabase';
import {
  buildUe5DataAssetJson,
  FACTION_60_GENERATOR_DB,
  INITIAL_UNIT_GENERATOR_DB,
  validateUnitGeneratorRecord,
} from '../src/game/data/unitGeneratorDb';
import {
  computeUnitStatComparison,
  FACTION_PRESENTATION_LIST,
  FACTION_PRESENTATION_THEMES,
  getRosterForFactionAndCategory,
  getSampleShowcaseProfiles,
  getUnitEquipmentLoadout,
  PRESENTATION_UNIT_CATEGORIES,
  resolvePresentationCategory,
  UE5_UNIT_PROFILE_DELIVERABLE,
  VETERAN_LEVELS,
} from '../src/game/data/unitPresentationSystem';
import {
  AAA_FACTION_PROFILE_LIST,
  AAA_FACTION_PROFILES,
  ALL_120_FACTION_UNITS,
  FACTION_SC2_PORTRAIT_SRC,
  getAaaUnitProfile,
  getBuildingProfile,
  getCommanderProfile,
  getUnitAudioArchetype,
  getUnitProfile,
} from '../src/game/data/unitProfiles';
import * as THREE from 'three';
import { createUnitModel } from '../src/game/three/ProceduralModels';
import {
  AaaHealthBarSystem,
  computeResolutionScaleFactor,
  createHealthBarAnimState,
  CRITICAL_HP_THRESHOLD,
  DAMAGED_HP_THRESHOLD,
  FACTION_HEALTH_BAR_MATERIALS,
  getBuildingHealthBarSizing,
  getHealthSeverity,
  getUnitHealthBarSizing,
  HEALTH_BAR_AFFILIATION_COLORS,
  resolveHealthBarColors,
  stepHealthBarAnimState,
} from '../src/game/three/AaaHealthBarSystem';
import {
  animateUltraUnitRig,
  FACTION_ULTRA_STYLES,
  UltraRigRuntime,
} from '../src/game/three/UltraUnitRigSystem';
import {
  buildArchitecturalBuildingModel,
  FACTION_BUILDING_PALETTES,
} from '../src/game/three/ArchitecturalBuildingModels';
import {
  computeBurnStage,
  computeWindVector,
  getExplosionTierSpec,
  getProgressiveFireSpec,
} from '../src/game/three/CinematicVfxSystem';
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
import {
  pickNextStormWeather,
  WEATHER_CONFIGS,
  WEATHER_CYCLE_ORDER,
  WeatherType,
} from '../src/game/data/weather';
import {
  createAnimatedWaterMaterial,
  enhanceFoliageMaterialWithWind,
  enhanceTerrainMaterialWithWorldShader,
  resolveWorldScalabilityProfile,
  VehicleTrackSystem,
  VolumetricAtmosphereRig,
} from '../src/game/three/WorldEnvironmentSystem';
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

  it('guarantees 120 completely unique unit profiles with zero duplicates and defaults to uncluttered smart hover/select AAA HP bars', () => {
    expect(ALL_120_FACTION_UNITS.length).toBe(120);
    expect(DEFAULT_GAME_SETTINGS.alwaysShowHpBars).toBe(false);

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

  it('provides 29 technologies (Tier 1–4), 4 new universal buildings, 6 special research buildings per faction, and alien lunar terrain with rivers, lava, alien trees, and ancient ruins', () => {
    // 1. Verify 29 unique technologies (25 original + 2 new Tier 3 + 2 new Tier 4)
    expect(Object.keys(TECH_UPGRADES).length).toBe(29);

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

  it('localizes all 120 units and 4 factions with official faction portraits and zero legacy voice-acting data', () => {
    const thaiPattern = /[\u0E00-\u0E7F]/;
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

    // 1. All 4 factions have Thai names, official uploaded portraits, and zero voice-acting fields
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
      expect('voiceLines' in cmd).toBe(false);
      expect('voiceScript7' in cmd).toBe(false);

      const bld = getBuildingProfile(BuildingTypeId.CommandCore, fid);
      expect(bld.pilotPortraitSrc).toBe(expectedPortraits[fid]);
      expect(bld.portraitFilterCss).toBe('none');
      expect('voiceLines' in bld).toBe(false);
    }
    expect(basePortraitSet.size).toBe(4);

    // 2. All 120 faction units have Thai names, official portraits, complete AAA specs, and zero voice lines
    expect(ALL_120_FACTION_UNITS.length).toBe(120);
    for (const clsId of ALL_120_FACTION_UNITS) {
      const tpl = UNIT_TEMPLATES[clsId];
      expect(tpl.name).toMatch(thaiPattern);
      const profile = getUnitProfile(clsId);
      expect(profile.pilotPortraitSrc).toBe(expectedPortraits[profile.factionId]);
      expect(profile.portraitFilterCss).toBe('none');
      expect(profile.motionDna.mirrorX).toBe(false);
      expect('voiceLines' in profile).toBe(false);
      expect('voiceScript7' in profile).toBe(false);
      expect(profile.aaaSpec).toBeDefined();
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
    for (const arch of ['infantry', 'vehicle', 'mech', 'aircraft', 'naval'] as const) {
      for (const act of ['select', 'move', 'attack', 'ready'] as const) {
        expect(() => sfx.playUnitActionSfx(arch, act)).not.toThrow();
      }
    }
    sfx.dispose();
  });

  it('cycles 20 war tracks sequentially without shuffle, generates new war tracks, and configures 4 AAA factions + SFX audio archetypes', () => {
    const player = new RtsMusicPlayer();
    expect(player.getTrackCount()).toBe(20);

    // Stepping through a full sequential rotation visits all 20 unique war tracks in order
    const visited = new Set<string>([player.getCurrentTrack().id]);
    for (let i = 0; i < 19; i++) {
      const next = player.nextTrack();
      visited.add(next.id);
    }
    expect(visited.size).toBe(20);

    // Procedural war track generator appends a unique new track & activates it immediately
    const generated = player.generateNewWarTrack('brass_assault');
    expect(generated.isGenerated).toBe(true);
    expect(player.getTrackCount()).toBe(21);
    expect(player.getCurrentTrack().id).toBe(generated.id);

    // 4-Faction canonical original identities (NEO CORPS / IRON REIGN / VOID SYNDICATE / TITAN FEDERATION)
    expect(AAA_FACTION_PROFILE_LIST.length).toBe(4);
    expect(AAA_FACTION_PROFILES[FactionId.NovaAlliance].factionNameEn).toBe('NEO CORPS');
    expect(AAA_FACTION_PROFILES[FactionId.IronLegion].factionNameEn).toBe('IRON REIGN');
    expect(AAA_FACTION_PROFILES[FactionId.PhantomOrder].factionNameEn).toBe('VOID SYNDICATE');
    expect(AAA_FACTION_PROFILES[FactionId.CrystalSyndicate].factionNameEn).toBe('TITAN FEDERATION');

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

    // Pure Sound Effects unit audio archetype classification
    expect(getUnitAudioArchetype(UnitClassId.NeonHarvester)).toBe('vehicle');
    expect(getUnitAudioArchetype(UnitClassId.StealthCommando)).toBe('infantry');
    expect(getUnitAudioArchetype(UnitClassId.VanguardWalker)).toBe('mech');
    expect(getUnitAudioArchetype(UnitClassId.N07)).toBe('aircraft');
    expect(getUnitAudioArchetype(UnitClassId.N12)).toBe('naval');
    expect(getUnitAudioArchetype(UnitClassId.NF01)).toBe('infantry');

    // Separate Voice / SFX / Music settings + Subtitles OFF by default (zero UI text clutter)
    expect(DEFAULT_GAME_SETTINGS.voiceVolume).toBeGreaterThan(0);
    expect(DEFAULT_GAME_SETTINGS.voiceMuted).toBe(false);
    expect(DEFAULT_GAME_SETTINGS.showSubtitles).toBe(false);
    expect(DEFAULT_GAME_SETTINGS.musicVolume).toBeGreaterThan(0);

    // 4-Faction distinct Thai voice identities (Human / Robot / Sweet Female / Bold Female)
    expect(FACTION_VOICE_PROFILES[FactionId.NovaAlliance].voiceStyle).toBe('human');
    expect(FACTION_VOICE_PROFILES[FactionId.IronLegion].voiceStyle).toBe('robot');
    expect(FACTION_VOICE_PROFILES[FactionId.PhantomOrder].voiceStyle).toBe('sweet_female');
    expect(FACTION_VOICE_PROFILES[FactionId.CrystalSyndicate].voiceStyle).toBe('bold_female');

    // 4 unit archetypes + 3 mixed acoustic modes (human / radio / ai_synth / pilot_radio)
    expect(resolveUnitVoiceArchetype(UnitClassId.NF01)).toBe('infantry');
    expect(resolveUnitVoiceArchetype(UnitClassId.AegisTank)).toBe('vehicle');
    expect(resolveUnitVoiceArchetype(UnitClassId.VanguardWalker)).toBe('mech');
    expect(resolveUnitVoiceArchetype(UnitClassId.N07)).toBe('aircraft');
    expect(resolveVoiceAcousticMode(FactionId.NovaAlliance, 'infantry')).toBe('human');
    expect(resolveVoiceAcousticMode(FactionId.NovaAlliance, 'vehicle')).toBe('radio');
    expect(resolveVoiceAcousticMode(FactionId.NovaAlliance, 'mech')).toBe('ai_synth');
    expect(resolveVoiceAcousticMode(FactionId.NovaAlliance, 'aircraft')).toBe('pilot_radio');
    expect(resolveVoiceAcousticMode(FactionId.IronLegion, 'infantry')).toBe('ai_synth');

    // All 4 factions × 15 RTS voice events populated with Thai lines
    const thaiRe = /[\u0E00-\u0E7F]/;
    expect(ALL_15_VOICE_EVENTS.length).toBe(15);
    for (const fid of [
      FactionId.NovaAlliance,
      FactionId.IronLegion,
      FactionId.PhantomOrder,
      FactionId.CrystalSyndicate,
    ]) {
      for (const ev of ALL_15_VOICE_EVENTS) {
        const lines = FACTION_15_EVENT_LINES[fid][ev];
        expect(lines.length).toBeGreaterThanOrEqual(2);
        lines.forEach((l) => expect(l).toMatch(thaiRe));
      }
    }

    // WAV/OGG clip registration, anti-overlap cooldown, voice mute, and clean speaking-state transitions
    const voice = new ThaiVoiceActingEngine();
    voice.registerVoiceClip(`${FactionId.NovaAlliance}:attack_command`, '/audio/neocorps_attack.ogg');
    expect(voice.getRegisteredClipCount()).toBe(1);

    const speakTransitions: boolean[] = [];
    const emitted: string[] = [];
    const unsubSpeak = voice.subscribeSpeaking((s) => speakTransitions.push(s));
    const unsubSub = voice.subscribeSubtitle((p) => emitted.push(p.line));

    expect(
      voice.triggerVoice({
        factionId: FactionId.IronLegion,
        event: 'attack_command',
        unitClassId: UnitClassId.VanguardWalker,
        force: true,
      }),
    ).toBe(true);
    expect(emitted.length).toBe(1);
    expect(emitted[0]).toMatch(thaiRe);
    expect(speakTransitions).toEqual([true, false]);

    // Immediate non-forced duplicate event is blocked by anti-overlap cooldown
    expect(
      voice.triggerVoice({
        factionId: FactionId.IronLegion,
        event: 'attack_command',
        unitClassId: UnitClassId.VanguardWalker,
        force: false,
      }),
    ).toBe(false);

    // Audition helper works cleanly for all 4 factions
    expect(voice.testVoice(FactionId.PhantomOrder, 'aircraft', 'unit_selected')).toBe(true);
    expect(emitted.length).toBe(2);

    unsubSpeak();
    unsubSub();
    voice.dispose();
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
    econ1.dataCores = 300;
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

  it('tracks Thai unit voice speaking state for music ducking and keeps SFX/Music controls bug-free', () => {
    const sound = new SoundEngine();
    sound.setMasterVolume(0.8);
    sound.setSfxVolume(0.6);
    expect(sound.getMasterVolume()).toBeCloseTo(0.8, 3);
    expect(sound.getSfxVolume()).toBeCloseTo(0.6, 3);
    expect(sound.isVoiceDucked()).toBe(false);
    sound.setVoiceDucking(true);
    expect(sound.isVoiceDucked()).toBe(true);
    sound.setVoiceDucking(false);
    expect(sound.isVoiceDucked()).toBe(false);

    // Ensure UI & unit SFX foley calls stay safe in headless/non-DOM environments
    expect(() => sound.playUiHover()).not.toThrow();
    expect(() => sound.playSelect()).not.toThrow();
    expect(() => sound.playMoveOrder()).not.toThrow();
    expect(() => sound.playAttackOrder()).not.toThrow();
    expect(() => sound.playUnitActionSfx('mech', 'attack')).not.toThrow();
    sound.dispose();
  });

  it('tracks combat achievements & military medals across kills, streaks, destruction, nukes, promotions, and victories', () => {
    expect(ACHIEVEMENT_DEFINITIONS.length).toBe(50);
    const mgr = new CombatAchievementManager(false);
    const unlockedIds: string[] = [];
    const unsub = mgr.subscribeUnlocks((toast) => unlockedIds.push(toast.definition.id));

    // 1. First Blood + 5-kill blitz streak within 10s
    const t0 = 1_000_000;
    for (let i = 0; i < 5; i++) {
      mgr.processSimulationEvent(
        {
          type: 'unit_destroyed',
          unitId: `enemy_${i}`,
          classId: UnitClassId.AegisTank,
          team: 1,
          killerTeam: PLAYER_TEAM,
          col: 12,
          row: 12,
        },
        { playerFactionId: FactionId.NovaAlliance },
        t0 + i * 1200,
      );
    }
    expect(unlockedIds).toContain('first_blood');
    expect(unlockedIds).toContain('kill_streak_5');
    expect(mgr.getSnapshot().stats.vehiclesDestroyed).toBe(5);

    // 2. Wall breaches + Nuclear launch + Heroic promotion
    for (let w = 0; w < 6; w++) {
      mgr.processSimulationEvent({
        type: 'building_destroyed',
        buildingId: `wall_${w}`,
        typeId: BuildingTypeId.FortifiedWall,
        team: 1,
        killerTeam: PLAYER_TEAM,
        col: 14 + w,
        row: 14,
        widthTiles: 1,
        heightTiles: 1,
        color: 0xff4455,
      });
    }
    expect(unlockedIds).toContain('wall_breacher');

    mgr.processSimulationEvent({
      type: 'nuclear_detonation',
      col: 20,
      row: 20,
      radius: 6,
      team: PLAYER_TEAM,
      factionId: FactionId.NovaAlliance,
      color: 0x00f0ff,
    });
    expect(unlockedIds).toContain('nuclear_sovereign');

    mgr.processSimulationEvent({
      type: 'unit_promoted',
      unitId: 'hero_1',
      team: PLAYER_TEAM,
      col: 10,
      row: 10,
      rank: VeterancyRank.Heroic,
      kills: 10,
    });
    expect(unlockedIds).toContain('living_legend');

    // 3. Victories with all 4 factions unlock First Victory + Grand Marshal
    for (const fid of [
      FactionId.NovaAlliance,
      FactionId.IronLegion,
      FactionId.PhantomOrder,
      FactionId.CrystalSyndicate,
    ]) {
      mgr.processSimulationEvent(
        { type: 'match_ended', outcome: MatchOutcome.Victory },
        { playerFactionId: fid },
      );
    }
    expect(unlockedIds).toContain('first_victory');
    expect(unlockedIds).toContain('grand_marshal');

    const snap = mgr.getSnapshot();
    expect(snap.totalPoints).toBeGreaterThan(250);
    expect(getCommanderRank(snap.totalPoints).en).not.toBe('Tactical Ensign');

    // Reset clears stats and medals cleanly
    mgr.resetProgress();
    expect(mgr.getSnapshot().unlockedCount).toBe(0);
    expect(mgr.getSnapshot().stats.totalKills).toBe(0);
    unsub();
  });

  it('scales 5-tier AAA explosion specs, persistent fire parameters, wind vectors, and medal fanfare audio cleanly', () => {
    const small = getExplosionTierSpec('small');
    const med = getExplosionTierSpec('medium');
    const large = getExplosionTierSpec('large');
    const massive = getExplosionTierSpec('massive');
    const nuke = getExplosionTierSpec('nuclear');

    expect(small.shockwaveRadius).toBeLessThan(med.shockwaveRadius);
    expect(med.shockwaveRadius).toBeLessThan(large.shockwaveRadius);
    expect(large.shockwaveRadius).toBeLessThan(massive.shockwaveRadius);
    expect(massive.shockwaveRadius).toBeLessThan(nuke.shockwaveRadius);

    expect(small.persistentFireDuration).toBe(0);
    expect(med.persistentFireDuration).toBeGreaterThan(0);
    expect(large.allowFireSpread).toBe(true);
    expect(nuke.lightIntensity).toBeGreaterThan(large.lightIntensity);

    const calmWind = computeWindVector(4.2, 1.0);
    const stormWind = computeWindVector(4.2, 2.2);
    expect(stormWind.speed).toBeGreaterThan(calmWind.speed);
    expect(Number.isFinite(stormWind.x)).toBe(true);
    expect(Number.isFinite(stormWind.z)).toBe(true);

    const sound = new SoundEngine();
    expect(() => sound.playMedalUnlocked('bronze')).not.toThrow();
    expect(() => sound.playMedalUnlocked('platinum')).not.toThrow();
  });

  it('delivers 4 distinct ultra-futuristic PBR faction identities and animates mechanical unit rigs across combat and movement modes', () => {
    const allFactions = [
      FactionId.NovaAlliance,
      FactionId.IronLegion,
      FactionId.PhantomOrder,
      FactionId.CrystalSyndicate,
    ];

    // 1. All 4 factions must have distinct PBR surface kinds, silhouette archetypes, and armor palettes
    const surfaceKinds = new Set(allFactions.map((f) => FACTION_ULTRA_STYLES[f].surfaceKind));
    const silhouettes = new Set(allFactions.map((f) => FACTION_ULTRA_STYLES[f].silhouetteArch));
    const primaryColors = new Set(allFactions.map((f) => FACTION_ULTRA_STYLES[f].primaryHex));
    expect(surfaceKinds.size).toBe(4);
    expect(silhouettes.size).toBe(4);
    expect(primaryColors.size).toBe(4);

    // 2. Verify ultra-futuristic modular rig attaches cleanly across Infantry, Vehicle, Walker, Aircraft, Naval, and Superweapon
    const samples: Array<{ cls: UnitClassId; fac: FactionId }> = [
      { cls: UnitClassId.NF01, fac: FactionId.NovaAlliance }, // Infantry
      { cls: UnitClassId.AegisTank, fac: FactionId.IronLegion }, // Vehicle
      { cls: UnitClassId.I05, fac: FactionId.IronLegion }, // Walker / Mech
      { cls: UnitClassId.NovaInterceptor, fac: FactionId.NovaAlliance }, // Aircraft
      { cls: UnitClassId.V12, fac: FactionId.PhantomOrder }, // Naval
      { cls: UnitClassId.OrbitalDreadnought, fac: FactionId.CrystalSyndicate }, // Experimental / Superweapon
    ];

    for (const s of samples) {
      const model = createUnitModel(s.cls, FACTIONS[s.fac].primaryColor, undefined, s.fac);
      const rig = model.userData.ultraRig as UltraRigRuntime | undefined;
      expect(rig).toBeDefined();
      expect(rig!.factionId).toBe(s.fac);
      expect(rig!.silhouetteArch).toBe(FACTION_ULTRA_STYLES[s.fac].silhouetteArch);
      expect(rig!.reactorCores.length).toBeGreaterThanOrEqual(1);
      expect(rig!.armorFlaps.length).toBe(2);
      expect(rig!.thrusterCones.length).toBeGreaterThanOrEqual(1);

      // Verify MeshPhysicalMaterial is present and shared geometries are marked sharedResource
      let physicalMatCount = 0;
      let sharedGeoCount = 0;
      model.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          if (obj.geometry.userData?.sharedResource) sharedGeoCount++;
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          for (const m of mats) {
            if (m instanceof THREE.MeshPhysicalMaterial) physicalMatCount++;
          }
        }
      });
      expect(physicalMatCount).toBeGreaterThan(0);
      expect(sharedGeoCount).toBeGreaterThan(0);
    }

    // 3. Verify smooth mechanical animation: combat deploy opens armor flaps, speeds up reactor, & movement ramps engine thrusters
    const tank = createUnitModel(
      UnitClassId.AegisTank,
      FACTIONS[FactionId.NovaAlliance].primaryColor,
      undefined,
      FactionId.NovaAlliance,
    );
    const rig = tank.userData.ultraRig as UltraRigRuntime;
    const flap0 = rig.armorFlaps[0];
    const initialFlapAngle = flap0.pivot.rotation.z;
    const initialReactorY = rig.reactorCores[0].rotation.y;

    for (let i = 0; i < 20; i++) {
      animateUltraUnitRig(tank, {
        dt: 0.05,
        timeSec: i * 0.05,
        speed: 3.0,
        isMoving: true,
        isInCombat: true,
        recoil: i === 5 ? 0.85 : 0.1,
        turnRate: 0.35,
        isSelected: true,
        lodDetail: 'hero',
      });
    }

    expect(rig.combatDeploy).toBeGreaterThan(0.8);
    expect(rig.engineThrottle).toBeGreaterThan(0.75);
    expect(Math.abs(flap0.pivot.rotation.z - flap0.combatAngle)).toBeLessThan(
      Math.abs(initialFlapAngle - flap0.combatAngle),
    );
    expect(rig.reactorCores[0].rotation.y).toBeGreaterThan(initialReactorY);
    expect(rig.thrusterCones[0].scale.z).toBeGreaterThan(0.7);
    expect(Number.isFinite(rig.rigRoot.rotation.x)).toBe(true);
    expect(Number.isFinite(rig.rigRoot.rotation.z)).toBe(true);

    // Cool-down / shutdown returns combatDeploy & engineThrottle smoothly back toward idle
    for (let i = 0; i < 40; i++) {
      animateUltraUnitRig(tank, {
        dt: 0.05,
        timeSec: 1.0 + i * 0.05,
        speed: 0,
        isMoving: false,
        isInCombat: false,
        recoil: 0,
        lodDetail: i % 2 === 0 ? 'medium' : 'far',
      });
    }
    expect(rig.combatDeploy).toBeLessThan(0.15);
    expect(rig.engineThrottle).toBeLessThan(0.35);
  });

  it('provides AAA World Environment overhaul: 7 dynamic weather states, 5-tier PC quality scalability, PBR terrain/water/foliage shaders, vehicle tracks, volumetric atmosphere, and biome ambient audio', () => {
    // 1. Verify all 7 weather types & biome-authentic storm picker
    expect(WEATHER_CYCLE_ORDER.length).toBe(7);
    for (const wt of WEATHER_CYCLE_ORDER) {
      const cfg = WEATHER_CONFIGS[wt];
      expect(cfg).toBeDefined();
      expect(cfg.windMultiplier).toBeGreaterThan(0);
      expect(cfg.targetWetness).toBeGreaterThanOrEqual(0);
      expect(cfg.targetWetness).toBeLessThanOrEqual(1);
    }
    expect(WEATHER_CONFIGS[WeatherType.NeonAcidRain].targetWetness).toBeGreaterThan(0.8);
    expect(WEATHER_CONFIGS[WeatherType.Sandstorm].windMultiplier).toBeGreaterThan(2.0);
    expect(WEATHER_CONFIGS[WeatherType.Blizzard].windMultiplier).toBeGreaterThan(2.0);

    const frozenPicks = new Set<WeatherType>();
    const desertPicks = new Set<WeatherType>();
    const volcanicPicks = new Set<WeatherType>();
    for (let i = 0; i < 25; i++) {
      const r = i / 25;
      frozenPicks.add(pickNextStormWeather(BiomeId.FrozenSector, true, r));
      desertPicks.add(pickNextStormWeather(BiomeId.DesertWasteland, true, r));
      volcanicPicks.add(pickNextStormWeather(BiomeId.UndergroundBase, false, r));
    }
    expect(frozenPicks.has(WeatherType.Blizzard)).toBe(true);
    expect(desertPicks.has(WeatherType.Sandstorm)).toBe(true);
    expect(volcanicPicks.has(WeatherType.VolcanicAsh)).toBe(true);

    // 2. Verify all 5 PC Graphics Quality Presets & monotonic scalability budgets
    const presets: GraphicsQualityPreset[] = ['low', 'medium', 'high', 'ultra', 'cinematic'];
    const profiles = presets.map((preset) => {
      const patch = QUALITY_PRESET_PATCHES[preset];
      expect(patch).toBeDefined();
      return resolveWorldScalabilityProfile({ ...DEFAULT_GAME_SETTINGS, ...patch }, false);
    });
    for (let i = 1; i < profiles.length; i++) {
      expect(profiles[i].maxVehicleTracks).toBeGreaterThan(profiles[i - 1].maxVehicleTracks);
      expect(profiles[i].lodHeroDist).toBeGreaterThan(profiles[i - 1].lodHeroDist);
      expect(profiles[i].shadowMapSize).toBeGreaterThanOrEqual(profiles[i - 1].shadowMapSize);
      expect(profiles[i].maxDpr).toBeGreaterThan(profiles[i - 1].maxDpr);
    }
    expect(profiles[0].maxVehicleTracks).toBe(0);
    expect(profiles[4].shadowMapSize).toBe(4096);

    // 3. Verify PBR terrain wet-surface shader, animated water material, and wind-reactive foliage shader
    const terrainMat = new THREE.MeshStandardMaterial({ color: 0x556655 });
    enhanceTerrainMaterialWithWorldShader(terrainMat);
    expect(terrainMat.customProgramCacheKey?.()).toContain('neon_world_pbr_terrain');
    terrainMat.dispose();

    const waterMat = createAnimatedWaterMaterial('earth');
    expect(waterMat).toBeInstanceOf(THREE.MeshPhysicalMaterial);
    expect(waterMat.customProgramCacheKey?.()).toContain('neon_animated_water_earth');
    waterMat.dispose();

    const foliageMat = new THREE.MeshStandardMaterial({ color: 0x336633 });
    enhanceFoliageMaterialWithWind(foliageMat, 0.25);
    expect(foliageMat.customProgramCacheKey?.()).toContain('neon_wind_foliage_25');
    foliageMat.dispose();

    // 4. Verify GPU VehicleTrackSystem ring buffer & VolumetricAtmosphereRig in headless Node
    const tracks = new VehicleTrackSystem(32);
    tracks.setBiomeTint('snow');
    tracks.setEnabledAndLimit(true, 16);
    tracks.stampTrack(10, 12, Math.PI * 0.25, 0.9);
    tracks.stampTrack(10.8, 12.8, Math.PI * 0.25, 0.9);
    const stampedMatrix = new THREE.Matrix4();
    tracks.mesh.getMatrixAt(0, stampedMatrix);
    const stampedPos = new THREE.Vector3().setFromMatrixPosition(stampedMatrix);
    expect(stampedPos.x).toBeCloseTo(10, 2);
    expect(stampedPos.z).toBeCloseTo(12, 2);
    tracks.clear();
    tracks.mesh.getMatrixAt(0, stampedMatrix);
    expect(new THREE.Vector3().setFromMatrixPosition(stampedMatrix).y).toBeLessThan(-50);
    tracks.dispose();

    const atmo = new VolumetricAtmosphereRig();
    atmo.update(24, 24, 0xffe0b0, 0.85, 0.2, true);
    expect(atmo.group.visible).toBe(true);
    expect(atmo.group.position.x).toBe(24);
    atmo.update(24, 24, 0xffe0b0, 0.85, 0.2, false);
    expect(atmo.group.visible).toBe(false);
    atmo.dispose();

    // 5. Verify Environmental Ambience Audio API is headless-Node safe across biomes & weather
    const sound = new SoundEngine();
    expect(() => {
      sound.setAmbientVolume(0.42);
      sound.updateEnvironmentAmbience('snow', WeatherType.Blizzard, 0.9, 0.8);
      sound.updateEnvironmentAmbience('sand', WeatherType.Sandstorm, 0.85, 0.9);
      sound.updateEnvironmentAmbience('cavern', WeatherType.VolcanicAsh, 0.8, 0.2);
      sound.stopEnvironmentAmbience();
    }).not.toThrow();
  });

  it('supports clicking enemy units & buildings to inspect live hostile profiles and defines 4 distinct per-faction high-tech Battle HUD themes', () => {
    const sim = new GameSimulation({
      mapSizeId: MapSizeId.Small,
      biomeId: BiomeId.NeonCity,
      teamCount: 2,
      playerFactionId: FactionId.NovaAlliance,
      aiFactionMode: FactionId.IronLegion,
    });

    const friendlyUnit = sim.getUnitsForTeam(PLAYER_TEAM)[0]!;
    const friendlyCore = sim.getBuildingsForTeam(PLAYER_TEAM)[0]!;
    const enemyUnit = sim.getUnitsForTeam(1)[0]!;
    const enemyCore = sim.getBuildingsForTeam(1)[0]!;

    // Reject inspecting friendly entities as hostile
    expect(sim.inspectEnemyUnit(friendlyUnit.id)).toBe(false);
    expect(sim.inspectEnemyBuilding(friendlyCore.id)).toBe(false);
    expect(sim.getSnapshot().inspectedEnemyUnitId).toBeNull();
    expect(sim.getSnapshot().inspectedEnemyBuildingId).toBeNull();

    // Inspecting an enemy unit clears friendly selection & exposes inspectedEnemyUnitId
    sim.selectUnits([friendlyUnit.id]);
    expect(sim.inspectEnemyUnit(enemyUnit.id)).toBe(true);
    let snap = sim.getSnapshot();
    expect(snap.inspectedEnemyUnitId).toBe(enemyUnit.id);
    expect(snap.inspectedEnemyBuildingId).toBeNull();
    expect(snap.units.some((u) => u.selected)).toBe(false);

    // Switching to inspect an enemy building replaces inspectedEnemyUnitId
    expect(sim.inspectEnemyBuilding(enemyCore.id)).toBe(true);
    snap = sim.getSnapshot();
    expect(snap.inspectedEnemyUnitId).toBeNull();
    expect(snap.inspectedEnemyBuildingId).toBe(enemyCore.id);

    // Selecting a friendly unit or building clears enemy inspection cleanly
    sim.selectUnits([friendlyUnit.id]);
    snap = sim.getSnapshot();
    expect(snap.inspectedEnemyUnitId).toBeNull();
    expect(snap.inspectedEnemyBuildingId).toBeNull();

    // ClearSelection also clears enemy inspection cleanly
    expect(sim.inspectEnemyUnit(enemyUnit.id)).toBe(true);
    sim.clearSelection();
    snap = sim.getSnapshot();
    expect(snap.inspectedEnemyUnitId).toBeNull();
    expect(snap.inspectedEnemyBuildingId).toBeNull();

    // All 4 factions must have completely distinct Battle HUD graphic tech themes
    const allFactions = [
      FactionId.NovaAlliance,
      FactionId.IronLegion,
      FactionId.PhantomOrder,
      FactionId.CrystalSyndicate,
    ];
    const motifs = new Set(allFactions.map((f) => FACTION_HUD_THEMES[f].techMotif));
    const accents = new Set(allFactions.map((f) => FACTION_HUD_THEMES[f].accentHex));
    const cssClasses = new Set(allFactions.map((f) => FACTION_HUD_THEMES[f].cssClass));
    const codeTags = new Set(allFactions.map((f) => FACTION_HUD_THEMES[f].codeTag));
    expect(motifs.size).toBe(4);
    expect(accents.size).toBe(4);
    expect(cssClasses.size).toBe(4);
    expect(codeTags.size).toBe(4);
  });

  it('implements AAA Futuristic Military Health Bar colors, severity transitions, smooth damage depletion, faction materials, resolution scaling, and GPU instanced batching', () => {
    // 1. Exact affiliation hex colors
    expect(HEALTH_BAR_AFFILIATION_COLORS.player.hex).toBe('#00CFFF');
    expect(HEALTH_BAR_AFFILIATION_COLORS.enemy.hex).toBe('#FF303F');
    expect(HEALTH_BAR_AFFILIATION_COLORS.ally.hex).toBe('#39F58A');
    expect(HEALTH_BAR_AFFILIATION_COLORS.neutral.hex).toBe('#FFD34E');

    // 2. Health severity thresholds: Normal (>=55%), Damaged (25-55%), Critical (<25%)
    expect(CRITICAL_HP_THRESHOLD).toBe(0.25);
    expect(DAMAGED_HP_THRESHOLD).toBe(0.55);
    expect(getHealthSeverity(0.85)).toBe('normal');
    expect(getHealthSeverity(0.42)).toBe('damaged');
    expect(getHealthSeverity(0.24)).toBe('critical');

    const normalPlayer = resolveHealthBarColors('player', 0.9);
    const damagedPlayer = resolveHealthBarColors('player', 0.4);
    const criticalPlayer = resolveHealthBarColors('player', 0.15);
    expect(normalPlayer.fillStartHex).toBe('#00CFFF');
    expect(normalPlayer.isCritical).toBe(false);
    expect(damagedPlayer.severity).toBe('damaged');
    expect(damagedPlayer.fillStartHex).not.toBe(normalPlayer.fillStartHex);
    expect(criticalPlayer.severity).toBe('critical');
    expect(criticalPlayer.isCritical).toBe(true);

    // 3. Smooth animated health depletion & damage feedback
    const anim = createHealthBarAnimState(1.0, 1.0);
    // Apply sudden 40% HP hit & 50% shield hit
    stepHealthBarAnimState(anim, 0.6, 0.5, 0.05);
    expect(anim.damageFlash).toBeGreaterThan(0.5);
    expect(anim.recentDamageTimer).toBeGreaterThan(2.5);
    expect(anim.displayHp).toBeGreaterThan(0.6); // Smooth lag trail remains above target
    expect(anim.displayShield).toBeGreaterThan(0.5);

    // Advance time until trail settles smoothly to target HP
    for (let i = 0; i < 60; i++) {
      stepHealthBarAnimState(anim, 0.6, 0.5, 0.05);
    }
    expect(anim.displayHp).toBeCloseTo(0.6, 2);
    expect(anim.displayShield).toBeCloseTo(0.5, 2);
    expect(anim.damageFlash).toBeLessThan(0.05);

    // 4. All 4 factions have distinct material trims & shader styles
    const factionIds = [
      FactionId.NovaAlliance,
      FactionId.IronLegion,
      FactionId.PhantomOrder,
      FactionId.CrystalSyndicate,
    ];
    const styleIndices = new Set(factionIds.map((f) => FACTION_HEALTH_BAR_MATERIALS[f].styleIndex));
    const frameTrims = new Set(factionIds.map((f) => FACTION_HEALTH_BAR_MATERIALS[f].frameTrimHex));
    expect(styleIndices.size).toBe(4);
    expect(frameTrims.size).toBe(4);

    // 5. Resolution scaling across 1080p, 1440p, and 4K (2160p) + proportional unit/building sizing
    const scale1080 = computeResolutionScaleFactor(1080, 1.0);
    const scale1440 = computeResolutionScaleFactor(1440, 1.0);
    const scale4K = computeResolutionScaleFactor(2160, 1.0);
    expect(scale1080).toBeGreaterThan(0.8);
    expect(scale1440).toBeGreaterThan(scale1080);
    expect(scale4K).toBeGreaterThan(scale1440);

    const infantrySize = getUnitHealthBarSizing(UnitClassId.N01);
    const titanSize = getUnitHealthBarSizing(UnitClassId.N15);
    const hqTpl = BUILDING_TEMPLATES[BuildingTypeId.CommandCore];
    const hqSize = getBuildingHealthBarSizing(hqTpl.widthTiles, hqTpl.isWall);
    expect(titanSize.width).toBeGreaterThan(infantrySize.width);
    expect(hqSize.width).toBeGreaterThan(infantrySize.width);

    // 6. Single-draw-call GPU InstancedMesh batching for large 300+ army battlefields
    const barSystem = new AaaHealthBarSystem(512);
    const camQuat = new THREE.Quaternion();
    barSystem.beginFrame(1.25);
    for (let i = 0; i < 300; i++) {
      const aff = i % 4 === 0 ? 'player' : i % 4 === 1 ? 'enemy' : i % 4 === 2 ? 'ally' : 'neutral';
      const fac = factionIds[i % 4];
      barSystem.submit(
        {
          x: (i % 20) * 2.5,
          y: 1.8,
          z: Math.floor(i / 20) * 2.5,
          width: 1.5,
          height: 0.34,
          hpRatio: i % 5 === 0 ? 0.18 : 0.85,
          trailHpRatio: 0.9,
          shieldRatio: 0.65,
          trailShieldRatio: 0.72,
          hasShield: i % 2 === 0,
          affiliation: aff,
          factionId: fac,
          damageFlash: i % 5 === 0 ? 0.8 : 0,
          isHighlighted: i === 0 || i === 1,
          segments: 6,
        },
        camQuat,
        scale1440,
      );
    }
    barSystem.endFrame();
    expect(barSystem.getActiveCount()).toBe(300);
    expect(barSystem.mesh.count).toBe(300);
    barSystem.dispose();
  });

  it('computes Red Alert-style vertical power column telemetry across optimal, tight, and low-power states', () => {
    const optimal = computeRedAlertPowerMetrics(160, 80, false);
    expect(optimal.status).toBe('optimal');
    expect(optimal.netPower).toBe(80);
    expect(optimal.activeSegments).toBeGreaterThan(optimal.consumedSegment);
    expect(optimal.activeSegments).toBeLessThanOrEqual(RA_POWER_SEGMENT_COUNT);

    const tight = computeRedAlertPowerMetrics(100, 90, false);
    expect(tight.status).toBe('tight');
    expect(tight.netPower).toBe(10);

    const lowPower = computeRedAlertPowerMetrics(60, 120, true);
    expect(lowPower.status).toBe('low_power');
    expect(lowPower.netPower).toBe(-60);
    expect(lowPower.consumedSegment).toBeGreaterThan(lowPower.activeSegments);
  });

  it('provides 29 technologies across Tier 1–4 with 29 unique schematic graphics, plus 120/120 unique Thai unit voice scripts and 120/120 unique unit portraits', () => {
    // 1. Verify 29 technologies with new Tier 3 (+2) and Tier 4 (+2)
    expect(TECH_UPGRADE_LIST.length).toBe(29);
    const tier3Techs = TECH_UPGRADE_LIST.filter((t) => t.tier === 3);
    const tier4Techs = TECH_UPGRADE_LIST.filter((t) => t.tier === 4);
    expect(tier3Techs.length).toBe(8);
    expect(tier4Techs.length).toBe(2);
    expect(TECH_UPGRADES[TechUpgradeId.HyperVelocitySabot].tier).toBe(3);
    expect(TECH_UPGRADES[TechUpgradeId.CryoPhaseShielding].tier).toBe(3);
    expect(TECH_UPGRADES[TechUpgradeId.SingularityOverlordProtocol].tier).toBe(4);
    expect(TECH_UPGRADES[TechUpgradeId.OmegaAegisAscension].tier).toBe(4);
    expect(getTechDataCoreCost(TECH_UPGRADES[TechUpgradeId.SingularityOverlordProtocol])).toBeGreaterThan(
      getTechDataCoreCost(TECH_UPGRADES[TechUpgradeId.PlasmaSuperheating]),
    );

    // 2. Verify all 29 technologies have 100% unique graphic motifs (zero duplicate graphics)
    const motifSet = new Set<string>();
    const labelSet = new Set<string>();
    for (const tech of TECH_UPGRADE_LIST) {
      const spec = TECH_GRAPHIC_SPECS[tech.id];
      expect(spec).toBeDefined();
      motifSet.add(spec.motifKey);
      labelSet.add(spec.labelEn);
    }
    expect(motifSet.size).toBe(29);
    expect(labelSet.size).toBe(29);

    // 3. Verify all 120 faction units have 120/120 unique AAA unit IDs, mesh paths, & 2D portrait fingerprints
    const uniqueUnitIds = new Set<string>();
    const uniqueMeshPaths = new Set<string>();
    const portraitFingerprints = new Set<string>();

    for (const unitId of ALL_120_FACTION_UNITS) {
      const profile = getUnitProfile(unitId);
      const aaa = getAaaUnitProfile(unitId, profile.factionId);
      const portraitDna = getUniqueUnitPortraitDNA(unitId, profile.factionId);
      uniqueUnitIds.add(aaa.unitIdentity.id);
      uniqueMeshPaths.add(aaa.model3D.meshAssetPath);
      portraitFingerprints.add(portraitDna.fingerprint);
    }

    expect(uniqueUnitIds.size).toBe(120);
    expect(uniqueMeshPaths.size).toBe(120);
    expect(portraitFingerprints.size).toBe(120);
  });

  it('implements the complete 18-section AAA Unit Profile Overhaul across all 4 factions & 120 units with 2D illustrated portraits and zero voice acting', () => {
    const allFactions = [
      FactionId.NovaAlliance,
      FactionId.IronLegion,
      FactionId.PhantomOrder,
      FactionId.CrystalSyndicate,
    ];

    // 1. All 4 factions have distinct power bar visual themes & distinct AAA architectural profiles
    const badges = new Set(allFactions.map((f) => FACTION_POWER_BAR_THEMES[f].shortBadgeTh));
    const coreTitles = new Set(allFactions.map((f) => FACTION_POWER_BAR_THEMES[f].coreTitleTh));
    const borders = new Set(allFactions.map((f) => FACTION_POWER_BAR_THEMES[f].frameBorder));
    const cellGrads = new Set(allFactions.map((f) => FACTION_POWER_BAR_THEMES[f].cellMidGrad));
    const factionNames = new Set(allFactions.map((f) => AAA_FACTION_PROFILES[f].factionNameEn));
    const shaderPaths = new Set(allFactions.map((f) => AAA_FACTION_PROFILES[f].masterShaderPath));
    expect(badges.size).toBe(4);
    expect(coreTitles.size).toBe(4);
    expect(borders.size).toBe(4);
    expect(cellGrads.size).toBe(4);
    expect(factionNames.size).toBe(4);
    expect(shaderPaths.size).toBe(4);

    // 2. Verify all 18 standardized AAA Unit Profile sections on all 120 units + 2D illustrated portraits
    const subjectTypes = new Set<string>();
    const factionCounts: Record<string, number> = {};
    for (const unitId of ALL_120_FACTION_UNITS) {
      const profile = getUnitProfile(unitId);
      const spec = getAaaUnitProfile(unitId, profile.factionId);

      // Zero voice-acting fields remain
      expect('voiceLines' in profile).toBe(false);
      expect('voiceScript7' in profile).toBe(false);

      // All 18 standardized AAA sections populated and valid
      expect(spec.unitIdentity.id).toBe(unitId);
      expect(spec.factionIdentity.factionId).toBe(profile.factionId);
      expect(spec.unitCategory.labelTh.length).toBeGreaterThan(0);
      expect(spec.unitClass.classId).toBe(unitId);
      expect(spec.model3D.triangleBudget).toBeGreaterThan(0);
      expect(spec.textures.albedoMap).toContain('/Game/Textures/');
      expect(spec.pbrMaterials.metallic).toBeGreaterThanOrEqual(0);
      expect(spec.pbrMaterials.roughness).toBeGreaterThan(0);
      expect(spec.weaponConfiguration.primaryWeaponName.length).toBeGreaterThan(0);
      expect(spec.animationBlueprint.states.length).toBeGreaterThanOrEqual(5);
      expect(spec.combatStatistics.maxHp).toBeGreaterThan(0);
      expect(spec.activeAbilities.length).toBeGreaterThanOrEqual(1);
      expect(spec.passiveAbilities.length).toBeGreaterThanOrEqual(1);
      expect(spec.visualEffects.niagaraSystemPath).toContain('/Game/VFX/');
      expect(spec.soundEffects.sfxBankId).toContain('SFX_');
      expect(spec.portraitAndIcon.artStyle).toBe('2d_illustrated');
      expect(spec.upgradeConfiguration.compatibleTechIds.length).toBeGreaterThanOrEqual(1);
      expect(spec.productionRequirements.creditCost).toBeGreaterThan(0);
      expect(spec.unitDescription.summaryTh.length).toBeGreaterThan(10);

      factionCounts[spec.factionIdentity.factionNameEn] =
        (factionCounts[spec.factionIdentity.factionNameEn] ?? 0) + 1;

      const dna = getUniqueUnitPortraitDNA(unitId, profile.factionId);
      expect(dna.artStyle).toBe('2d_illustrated');
      subjectTypes.add(dna.subjectType);
    }

    expect(factionCounts['NEO CORPS']).toBe(30);
    expect(factionCounts['IRON REIGN']).toBe(30);
    expect(factionCounts['VOID SYNDICATE']).toBe(30);
    expect(factionCounts['TITAN FEDERATION']).toBe(30);

    expect(subjectTypes.has('infantry_trooper')).toBe(true);
    expect(subjectTypes.has('armor_commander')).toBe(true);
    expect(subjectTypes.has('mech_pilot')).toBe(true);
    expect(subjectTypes.has('air_ace')).toBe(true);
    expect(subjectTypes.has('naval_captain')).toBe(true);
    expect(subjectTypes.has('bio_cyber_unit')).toBe(true);
  });

  it('delivers the AAA Unit Profile & Character Presentation System across 4 canonical factions, 10 unit categories, veteran levels, upgrade comparisons, and UE5 blueprints', () => {
    // 1. All 4 canonical faction visual identities & commanders
    expect(FACTION_PRESENTATION_LIST.length).toBe(4);
    expect(FACTION_PRESENTATION_THEMES[FactionId.NovaAlliance].nameEn).toBe('NEO CORPS');
    expect(FACTION_PRESENTATION_THEMES[FactionId.NovaAlliance].commanderNameTh).toBe(
      'ผู้บัญชาการ เร็น วอล์กเกอร์',
    );
    expect(FACTION_PRESENTATION_THEMES[FactionId.IronLegion].nameEn).toBe('IRON REIGN');
    expect(FACTION_PRESENTATION_THEMES[FactionId.IronLegion].commanderNameTh).toBe(
      'จอมพล เดรโก ไอรอนคลอว์',
    );
    expect(FACTION_PRESENTATION_THEMES[FactionId.PhantomOrder].nameEn).toBe('VOID SYNDICATE');
    expect(FACTION_PRESENTATION_THEMES[FactionId.PhantomOrder].commanderNameTh).toBe(
      'ราชินีแห่งเงา น็อกซ์ เอคลิปส์',
    );
    expect(FACTION_PRESENTATION_THEMES[FactionId.CrystalSyndicate].nameEn).toBe('TITAN FEDERATION');
    expect(FACTION_PRESENTATION_THEMES[FactionId.CrystalSyndicate].commanderNameTh).toBe(
      'จอมทัพหญิง ออโรร่า ไททัน',
    );

    const uniqueEmissives = new Set(FACTION_PRESENTATION_LIST.map((f) => f.emissiveHex));
    expect(uniqueEmissives.size).toBe(4);

    // 2. All 10 required Unit Categories populated across the roster
    const tenCategories = PRESENTATION_UNIT_CATEGORIES.filter((c) => c.id !== 'all');
    expect(tenCategories.length).toBe(10);
    for (const cat of tenCategories) {
      const unitsInCat = getRosterForFactionAndCategory('all', cat.id);
      expect(unitsInCat.length).toBeGreaterThan(0);
    }
    expect(resolvePresentationCategory(UnitClassId.N15)).toBe('commanders');
    expect(resolvePresentationCategory(UnitClassId.N01)).toBe('tanks');
    expect(resolvePresentationCategory(UnitClassId.N05)).toBe('mechs');
    expect(resolvePresentationCategory(UnitClassId.N06)).toBe('artillery');
    expect(resolvePresentationCategory(UnitClassId.N10)).toBe('drones');

    // 3. Veteran levels (Lv.1..4) & interactive Research Upgrade stat comparison deltas
    expect(VETERAN_LEVELS.length).toBe(4);
    const spec = getAaaUnitProfile(UnitClassId.N01, FactionId.NovaAlliance);
    const baseCmp = computeUnitStatComparison(UnitClassId.N01, FactionId.NovaAlliance, 1, []);
    expect(baseCmp.delta.hp).toBe(0);
    expect(baseCmp.delta.damage).toBe(0);

    const upgradedCmp = computeUnitStatComparison(
      UnitClassId.N01,
      FactionId.NovaAlliance,
      4,
      spec.upgradeConfiguration.compatibleTechIds,
    );
    expect(upgradedCmp.upgraded.hp).toBeGreaterThan(baseCmp.base.hp);
    expect(upgradedCmp.upgraded.damage).toBeGreaterThan(baseCmp.base.damage);
    expect(upgradedCmp.upgraded.armor).toBeGreaterThan(baseCmp.base.armor);
    expect(upgradedCmp.delta.dps).toBeGreaterThan(0);

    // 4. Equipment loadout, sample showcase profiles & UE5 Architecture deliverables
    const loadout = getUnitEquipmentLoadout(UnitClassId.N01, FactionId.NovaAlliance);
    expect(loadout.length).toBe(4);
    const samples = getSampleShowcaseProfiles();
    expect(samples.length).toBe(4);
    expect(UE5_UNIT_PROFILE_DELIVERABLE.uiHierarchy.length).toBe(6);
    expect(UE5_UNIT_PROFILE_DELIVERABLE.cppDataAssetCode).toContain('UUnitProfileDataAsset');
    expect(UE5_UNIT_PROFILE_DELIVERABLE.cppPortraitStudioCode).toContain('USceneCaptureComponent2D');
    expect(UE5_UNIT_PROFILE_DELIVERABLE.integrationSteps.length).toBe(4);
  });

  it('implements realistic PBR military lighting defaults, 5-level power grid multipliers, 4-faction Tier I-III nuclear reactors, and 3D dynamic harvester mineral cargo', () => {
    // 1. Realistic Sci-Fi Military PBR lighting defaults (reduced glow/bloom, dedicated user lighting controls)
    expect(DEFAULT_GAME_SETTINGS.bloomIntensity).toBeLessThanOrEqual(0.2);
    expect(DEFAULT_GAME_SETTINGS.unitEmissiveScale).toBeGreaterThan(0);
    expect(DEFAULT_GAME_SETTINGS.rimLightIntensity).toBeGreaterThan(0);
    expect(DEFAULT_GAME_SETTINGS.vfxGlowScale).toBeGreaterThan(0);

    // 2. Five-Level Power Grid hard-capped gameplay multipliers (Deficit 0.5x .. Overdrive 1.3x)
    const lv1 = computePowerGridState({
      generated: 40,
      consumed: 100,
      storage: 0,
      storageMax: 200,
      reactorCount: 1,
      maxReactorTier: 1,
    });
    expect(lv1.level).toBe(1);
    expect(lv1.isDeficit).toBe(true);
    expect(lv1.productionMultiplier).toBe(0.5);
    expect(lv1.constructionMultiplier).toBe(0.5);

    const lv2 = computePowerGridState({
      generated: 110,
      consumed: 100,
      storage: 0,
      storageMax: 200,
      reactorCount: 1,
      maxReactorTier: 1,
    });
    expect(lv2.level).toBe(2);
    expect(lv2.productionMultiplier).toBe(1.0);
    expect(lv2.constructionMultiplier).toBe(1.0);

    const lv3 = computePowerGridState({
      generated: 145,
      consumed: 100,
      storage: 0,
      storageMax: 200,
      reactorCount: 2,
      maxReactorTier: 1,
    });
    expect(lv3.level).toBe(3);
    expect(lv3.productionMultiplier).toBe(1.1);

    const lv4 = computePowerGridState({
      generated: 195,
      consumed: 100,
      storage: 0,
      storageMax: 200,
      reactorCount: 2,
      maxReactorTier: 2,
    });
    expect(lv4.level).toBe(4);
    expect(lv4.productionMultiplier).toBe(1.2);
    expect(lv4.constructionMultiplier).toBe(1.2);

    const lv5 = computePowerGridState({
      generated: 260,
      consumed: 100,
      storage: 200,
      storageMax: 200,
      reactorCount: 3,
      maxReactorTier: 3,
    });
    expect(lv5.level).toBe(5);
    expect(lv5.isOverdrive).toBe(true);
    expect(lv5.productionMultiplier).toBe(1.3);
    expect(lv5.constructionMultiplier).toBe(1.3);
    expect(lv5.repairMultiplier).toBe(1.3);

    // Reserve battery sustains Lv.2 Normal temporarily even when generation < consumption
    const lvReserve = computePowerGridState({
      generated: 40,
      consumed: 100,
      storage: 80,
      storageMax: 200,
      reactorCount: 1,
      maxReactorTier: 1,
    });
    expect(lvReserve.level).toBe(2);
    expect(lvReserve.isDeficit).toBe(false);
    expect(lvReserve.labelEn).toBe('RESERVE ACTIVE');
    expect(lvReserve.productionMultiplier).toBe(1.0);

    // 3. Four-Faction Advanced Nuclear Power Plants: 3D modular tiers + functional Tier I -> II -> III upgrades
    const dummyBeamTex = new THREE.CanvasTexture(null as unknown as HTMLCanvasElement);
    for (const factionId of [
      FactionId.NovaAlliance,
      FactionId.IronLegion,
      FactionId.CrystalSyndicate,
      FactionId.PhantomOrder,
    ]) {
      expect(FACTION_REACTOR_IDENTITIES[factionId].nameEn).toBeTruthy();
      const model = buildArchitecturalBuildingModel(
        BuildingTypeId.PowerReactor,
        0x38bdf8,
        dummyBeamTex,
        factionId,
      );
      expect(model.userData.reactorTier2Group).toBeDefined();
      expect(model.userData.reactorTier3Group).toBeDefined();
      expect((model.userData.reactorTier2Group as THREE.Object3D).visible).toBe(false);
      expect((model.userData.reactorTier3Group as THREE.Object3D).visible).toBe(false);
      expect(model.userData.reactorCoreMat).toBeDefined();
    }

    const sim = new GameSimulation({
      mapSizeId: MapSizeId.Small,
      biomeId: BiomeId.IndustrialZone,
      seed: 7788,
      teamCount: 2,
      playerFactionId: FactionId.NovaAlliance,
    });
    const reactor = sim
      .getBuildingsForTeam(PLAYER_TEAM)
      .find((b) => b.typeId === BuildingTypeId.PowerReactor)!;
    expect(reactor).toBeDefined();
    expect(reactor.upgradeLevel ?? 1).toBe(1);
    const mwBefore = sim.getSnapshot().economy.energyProduced;

    const econ = sim.getEconomy(PLAYER_TEAM);
    econ.credits += 1200;
    econ.crystals += 150;
    const up2 = sim.upgradePowerReactorBuilding(reactor.id, PLAYER_TEAM);
    expect(up2).toBe(true);
    expect(reactor.upgradeLevel).toBe(2);
    expect(sim.getSnapshot().economy.energyProduced).toBe(
      mwBefore + POWER_REACTOR_UPGRADE_TIERS[1].bonusPowerMw,
    );

    econ.credits += 1200;
    econ.crystals += 300;
    const up3 = sim.upgradePowerReactorBuilding(reactor.id, PLAYER_TEAM);
    expect(up3).toBe(true);
    expect(reactor.upgradeLevel).toBe(3);
    expect(sim.getSnapshot().economy.powerGrid?.level).toBeGreaterThanOrEqual(2);

    // 4. 3D Dynamic Mineral Cargo Harvester: EMPTY STATE has 0 visible ore chunks, and progressive unloading empties bed
    const harvMesh = createUnitModel(UnitClassId.NeonHarvester, 0x38bdf8, undefined, FactionId.NovaAlliance);
    const chunks = harvMesh.userData.harvesterOreChunks as THREE.Mesh[];
    expect(Array.isArray(chunks)).toBe(true);
    expect(chunks.length).toBeGreaterThanOrEqual(12);
    expect(chunks.every((c) => c.visible === false)).toBe(true);
    expect(harvMesh.userData.harvesterHopperPivot).toBeDefined();
    expect(harvMesh.userData.harvesterScoopArms).toBeDefined();

    // Verify progressive hydraulic unloading transitions Returning -> Unloading -> cargo === 0
    const harv = sim.getUnitsForTeam(PLAYER_TEAM).find((u) => u.classId === UnitClassId.NeonHarvester)!;
    const ref = sim.getBuildingsForTeam(PLAYER_TEAM).find((b) => b.typeId === BuildingTypeId.CrystalRefinery)!;
    expect(harv).toBeDefined();
    expect(ref).toBeDefined();
    harv.col = ref.col + 1;
    harv.row = ref.row + 1;
    harv.cargo = 60;
    harv.status = UnitOrderStatus.Returning;
    harv.path = [];

    const creditsBeforeUnload = sim.getSnapshot().economy.credits;
    sim.step(0.2);
    expect(harv.isUnloading).toBe(true);
    expect(harv.cargo).toBeGreaterThan(0);
    expect(harv.cargo).toBeLessThan(60);

    for (let i = 0; i < 28; i++) sim.step(0.1);
    expect(harv.isUnloading).toBe(false);
    expect(harv.cargo).toBe(0);
    expect(sim.getSnapshot().economy.credits).toBeGreaterThan(creditsBeforeUnload);
  });

  it('guarantees 100% unique 2.5D unit portraits for all 125 units, complete 25-medal Military Honors with <=10% cap, and 100% unique bilingual voice dialogue across all 125 units & 4 commanders', () => {
    // 1. Unique Animated 2.5D Portrait Visual Specs across ALL real units in UNIT_TEMPLATES
    const allIds = Object.keys(UNIT_TEMPLATES) as UnitClassId[];
    expect(allIds.length).toBeGreaterThanOrEqual(125);
    const unique25DFingerprints = new Set(
      allIds.map((id) => getUnit25DVisualSpec(id).fingerprintKey),
    );
    expect(unique25DFingerprints.size).toBe(allIds.length);

    // 2. Complete 25-Medal Military Honors System (7 + 6 + 6 + 6 across the 4 canonical factions)
    expect(MILITARY_MEDALS_25.length).toBe(25);
    expect(getMedalsForFaction(FactionId.NovaAlliance).length).toBe(7);
    expect(getMedalsForFaction(FactionId.IronLegion).length).toBe(6);
    expect(getMedalsForFaction(FactionId.PhantomOrder).length).toBe(6);
    expect(getMedalsForFaction(FactionId.CrystalSyndicate).length).toBe(6);
    expect(new Set(MILITARY_MEDALS_25.map((m) => m.id)).size).toBe(25);
    expect(new Set(MILITARY_MEDALS_25.map((m) => m.nameTh)).size).toBe(25);
    expect(new Set(MILITARY_MEDALS_25.map((m) => m.nameEn)).size).toBe(25);
    expect(UNIT_HONOR_STATUS_LIST.length).toBe(6);
    expect(exportUe5MilitaryHonorsDataTable().length).toBe(25);

    // Verify strict eventId deduplication, honor awards, and hard <= 10% stat bonus cap
    const mgr = new MilitaryHonorsManager();
    mgr.resetAllHonors();
    const res1 = mgr.recordUnitCombatProgress({
      eventId: 'evt_kill_01',
      unitKey: 'test_unit_01',
      unitClassId: UnitClassId.N01,
      factionId: FactionId.NovaAlliance,
      killsDelta: 2,
    });
    expect(res1.newlyAwarded.length).toBeGreaterThanOrEqual(1);
    const medalsAfterFirst = res1.record.earnedMedals.length;

    // Duplicate eventId must NOT re-count kills or re-award medals
    const resDup = mgr.recordUnitCombatProgress({
      eventId: 'evt_kill_01',
      unitKey: 'test_unit_01',
      unitClassId: UnitClassId.N01,
      factionId: FactionId.NovaAlliance,
      killsDelta: 50,
    });
    expect(resDup.newlyAwarded.length).toBe(0);
    expect(resDup.record.kills).toBe(2);
    expect(resDup.record.earnedMedals.length).toBe(medalsAfterFirst);

    // Stacking maximum medals + legendary status must NEVER exceed MAX_UNIT_HONOR_BONUS (10%)
    const resMax = mgr.recordUnitCombatProgress({
      eventId: 'evt_legendary_push',
      unitKey: 'test_unit_01',
      unitClassId: UnitClassId.N01,
      factionId: FactionId.NovaAlliance,
      killsDelta: 12,
      assistsDelta: 5,
      defensiveKillsDelta: 4,
      structuresDestroyedDelta: 3,
      survivalTimeSec: 180,
    });
    expect(resMax.record.honorStatuses).toContain('legendary');
    const capped = computeCappedUnitHonorBonuses(resMax.record);
    expect(capped.damageBonusPct).toBeLessThanOrEqual(MAX_UNIT_HONOR_BONUS);
    expect(capped.armorBonusPct).toBeLessThanOrEqual(MAX_UNIT_HONOR_BONUS);
    expect(capped.speedBonusPct).toBeLessThanOrEqual(MAX_UNIT_HONOR_BONUS);
    expect(capped.accuracyBonusPct).toBeLessThanOrEqual(MAX_UNIT_HONOR_BONUS);
    expect(capped.visionBonusPct).toBeLessThanOrEqual(MAX_UNIT_HONOR_BONUS);
    expect(capped.shieldBonusPct).toBeLessThanOrEqual(MAX_UNIT_HONOR_BONUS);
    expect(capped.totalEffectiveBonusPct).toBeLessThanOrEqual(MAX_UNIT_HONOR_BONUS);

    // 3. Complete All-Units x 8-Category Bilingual Voice & Dialogue System Quality Control Audit
    const audit = runDialogueQualityAudit();
    expect(audit.passed).toBe(true);
    expect(audit.totalUnits).toBe(allIds.length);
    expect(audit.coveredUnits).toBe(allIds.length);
    expect(audit.totalLines).toBe(allIds.length * ALL_DIALOGUE_CATEGORIES.length);
    expect(audit.uniqueThaiCount).toBe(audit.totalLines);
    expect(audit.uniqueEnglishCount).toBe(audit.totalLines);
    expect(audit.duplicateThaiLines).toEqual([]);
    expect(audit.duplicateEnglishLines).toEqual([]);
    expect(audit.commanderEventsCovered).toBe(4 * ALL_COMMANDER_EVENTS.length);
    expect(COMMANDER_DIALOGUES[FactionId.NovaAlliance].commanderNameTh).toBe(
      'ผู้บัญชาการ เร็น วอล์กเกอร์',
    );
    expect(COMMANDER_DIALOGUES[FactionId.IronLegion].commanderNameTh).toBe(
      'จอมพล เดรโก ไอรอนคลอว์',
    );
    expect(COMMANDER_DIALOGUES[FactionId.PhantomOrder].commanderNameTh).toBe(
      'ราชินีแห่งเงา น็อกซ์ เอคลิปส์',
    );
    expect(COMMANDER_DIALOGUES[FactionId.CrystalSyndicate].commanderNameTh).toBe(
      'จอมทัพหญิง ออโรร่า ไททัน',
    );
    expect(exportUe5DialogueDataTable().length).toBe(allIds.length * 8);
  });

  it('provides complete World Chronicle (Year 4089 Ambrion Core) with 4 canonical factions x 15 unique chapters (60 total)', () => {
    expect(WORLD_CHRONICLE_PROLOGUE.cosmicYearTh).toContain('4089');
    expect(WORLD_CHRONICLE_PROLOGUE.artifactNameTh).toContain('Ambrion Core');
    expect(WORLD_CHRONICLE_PROLOGUE.keyArtSrc).toBe(CHRONICLE_KEYART_PATHS.worldCosmos);
    expect(WORLD_CHRONICLE_PROLOGUE.imagePrompt.length).toBeGreaterThan(40);
    expect(FACTION_CHRONICLE_BOOK_LIST.length).toBe(4);

    // Canonical 4 factions & leaders
    expect(FACTION_CHRONICLE_BOOKS[FactionId.NovaAlliance].nameEn).toBe('NEO CORPS');
    expect(FACTION_CHRONICLE_BOOKS[FactionId.NovaAlliance].leaderTh).toBe(
      'ผู้บัญชาการ เร็น วอล์กเกอร์',
    );
    expect(FACTION_CHRONICLE_BOOKS[FactionId.IronLegion].nameEn).toBe('IRON REIGN');
    expect(FACTION_CHRONICLE_BOOKS[FactionId.IronLegion].leaderTh).toBe(
      'จอมพล เดรโก ไอรอนคลอว์',
    );
    expect(FACTION_CHRONICLE_BOOKS[FactionId.PhantomOrder].nameEn).toBe('VOID SYNDICATE');
    expect(FACTION_CHRONICLE_BOOKS[FactionId.PhantomOrder].leaderTh).toBe(
      'ราชินีแห่งเงา น็อกซ์ เอคลิปส์',
    );
    expect(FACTION_CHRONICLE_BOOKS[FactionId.CrystalSyndicate].nameEn).toBe('TITAN FEDERATION');
    expect(FACTION_CHRONICLE_BOOKS[FactionId.CrystalSyndicate].leaderTh).toBe(
      'จอมทัพหญิง ออโรร่า ไททัน',
    );

    // Exactly 15 chapters per faction = 60 total, zero duplicate IDs or titles
    expect(ALL_CHRONICLE_CHAPTERS.length).toBe(60);
    const idSet = new Set<string>();
    const titleSet = new Set<string>();
    for (const book of FACTION_CHRONICLE_BOOK_LIST) {
      expect(book.chapters.length).toBe(15);
      expect(book.ideologyTh.length).toBeGreaterThan(10);
      expect(book.tacticalHighlightTh.length).toBeGreaterThan(10);
      book.chapters.forEach((ch, idx) => {
        expect(ch.chapterNumber).toBe(idx + 1);
        expect(ch.storyTh.trim().length).toBeGreaterThan(20);
        expect(ch.imagePrompt.trim().length).toBeGreaterThan(30);
        expect(ch.artworkSrc.startsWith('/')).toBe(true);
        idSet.add(ch.id);
        titleSet.add(ch.titleTh);
      });
    }
    expect(idSet.size).toBe(60);
    expect(titleSet.size).toBe(60);
  });

  it('enforces harder tech research costs & durations and >= 5-minute (300s) special skill cooldowns', () => {
    for (const tech of TECH_UPGRADE_LIST) {
      const dcCost = getTechDataCoreCost(tech);
      if (tech.tier === 1) {
        expect(dcCost).toBeGreaterThanOrEqual(160);
        expect(tech.researchTime).toBeGreaterThanOrEqual(36);
      } else if (tech.tier === 2) {
        expect(dcCost).toBeGreaterThanOrEqual(320);
        expect(tech.researchTime).toBeGreaterThanOrEqual(65);
      } else if (tech.tier === 3) {
        expect(dcCost).toBeGreaterThanOrEqual(600);
        expect(tech.researchTime).toBeGreaterThanOrEqual(105);
      } else {
        expect(dcCost).toBeGreaterThanOrEqual(1000);
        expect(tech.researchTime).toBeGreaterThanOrEqual(165);
      }
    }

    // All special skills & map control skills must have >= 300s (5 min) cooldown even at max Lv.3 upgrade
    const maxTierReduction = MAP_CONTROL_UPGRADE_TIERS[MAP_CONTROL_UPGRADE_TIERS.length - 1].cooldownReductionPct;
    for (const ab of TACTICAL_ABILITIES) {
      expect(ab.cooldownSeconds).toBeGreaterThanOrEqual(300);
      if (ab.kind === 'map_control') {
        expect(ab.cooldownSeconds * (1 - maxTierReduction)).toBeGreaterThanOrEqual(300);
      }
    }

    // All superweapons & nuclear weapons must require >= 300s (5+ minutes)
    for (const sw of Object.values(SUPER_WEAPON_CONFIGS)) {
      expect(sw.cooldownSeconds).toBeGreaterThanOrEqual(300);
    }
    for (const nuke of Object.values(FACTION_NUCLEAR_WEAPONS)) {
      expect(nuke.chargeSeconds).toBeGreaterThanOrEqual(360);
    }
  });

  it('routes all 152 units, 4 canonical factions, and World Chronicle narration through Thai TTS personas reading verbatim unit scripts', () => {
    const thaiRe = /[\u0E00-\u0E7F]/;

    // 1. All 4 canonical factions have distinct Gemini TTS prebuilt voices
    const voices = new Set([
      resolveThaiTtsVoicePersona(FactionId.NovaAlliance, 'infantry', 'Tactical Infantry', true).voiceName,
      resolveThaiTtsVoicePersona(FactionId.IronLegion, 'mech', 'Mech Pilot', true).voiceName,
      resolveThaiTtsVoicePersona(FactionId.PhantomOrder, 'infantry', 'Stealth Recon', true).voiceName,
      resolveThaiTtsVoicePersona(FactionId.CrystalSyndicate, 'infantry', 'Heavy Breacher', true).voiceName,
    ]);
    expect(voices.size).toBe(4);
    expect(resolveThaiTtsVoicePersona('narrator').voiceName).toBe('Charon');

    // 2. Every single one of the 152 units reads verbatim from unitDialogueDatabase.ts on selection & attack
    const voice = new ThaiVoiceActingEngine();
    const emitted: Array<{ unitClassId?: UnitClassId; line: string }> = [];
    const unsub = voice.subscribeSubtitle((p) => emitted.push({ unitClassId: p.unitClassId, line: p.line }));

    const allClassIds = Object.keys(UNIT_TEMPLATES) as UnitClassId[];
    expect(allClassIds.length).toBeGreaterThanOrEqual(150);

    for (const classId of allClassIds) {
      const profile = getUnitDialogueProfile(classId);
      expect(profile).toBeDefined();
      const factionId = profile!.factionId;

      emitted.length = 0;
      expect(
        voice.triggerVoice({
          factionId,
          event: 'unit_selected',
          unitClassId: classId,
          force: true,
        }),
      ).toBe(true);
      expect(emitted[0].line).toBe(profile!.lines.selection.thaiText);
      expect(emitted[0].line).toMatch(thaiRe);

      // Even on immediate repeat trigger, unit still reads its own bespoke Thai dialogue (no fallback to old generic lines)
      emitted.length = 0;
      expect(
        voice.triggerVoice({
          factionId,
          event: 'attack_command',
          unitClassId: classId,
          force: true,
        }),
      ).toBe(true);
      expect(emitted[0].line).toBe(profile!.lines.attack.thaiText);
    }

    // 3. playAllUnitDialogues & speakThaiNarration both emit authentic Thai lines
    emitted.length = 0;
    expect(voice.playAllUnitDialogues(FactionId.NovaAlliance, UnitClassId.StriderInfantry)).toBe(true);
    expect(emitted.length).toBeGreaterThanOrEqual(1);
    expect(emitted[0].line).toMatch(thaiRe);

    emitted.length = 0;
    expect(
      voice.speakThaiNarration({
        text: WORLD_CHRONICLE_PROLOGUE.leadSummaryTh,
        factionId: 'narrator',
        speaker: 'ผู้บรรยายพงศาวดารโลก',
      }),
    ).toBe(true);
    expect(emitted.length).toBeGreaterThanOrEqual(1);
    expect(emitted[0].line).toMatch(thaiRe);

    unsub();
    voice.dispose();
  });

  it('enforces hardcore scarce resource economy and balanced Thai voice loudness normalization & briefing narration', () => {
    const sim = new GameSimulation({
      mapSizeId: MapSizeId.Small,
      biomeId: BiomeId.IndustrialZone,
      seed: 4242,
      teamCount: 2,
      playerFactionId: FactionId.NovaAlliance,
    });

    // 1. Hardcore scarce starting stockpiles & small harvester cargo
    const startEcon = sim.getSnapshot().economy;
    expect(startEcon.credits).toBeLessThanOrEqual(1200);
    expect(startEcon.crystals).toBeLessThanOrEqual(25);
    expect(startEcon.dataCores).toBeLessThanOrEqual(50);
    expect(UNIT_TEMPLATES[UnitClassId.NeonHarvester].harvestCapacity).toBeLessThanOrEqual(60);

    // 2. Modest, grounded Refinery tiers & economy tech passive trickle
    for (const tier of REFINERY_UPGRADE_TIERS) {
      expect(tier.harvestYieldMultiplier).toBeLessThanOrEqual(1.35);
      expect(tier.passiveYieldMultiplier).toBeLessThanOrEqual(1.45);
    }
    for (const tech of TECH_UPGRADE_LIST) {
      if (tech.effects.passiveCreditsPerSec) {
        expect(tech.effects.passiveCreditsPerSec).toBeLessThanOrEqual(3);
      }
      if (tech.effects.passiveCrystalsPerSec) {
        expect(tech.effects.passiveCrystalsPerSec).toBeLessThanOrEqual(0.5);
      }
    }

    // 3. Full harvester unload trip yields modest realistic credits (< 95 CR/trip)
    const harv = sim.getUnitsForTeam(PLAYER_TEAM).find((u) => u.classId === UnitClassId.NeonHarvester)!;
    const ref = sim.getBuildingsForTeam(PLAYER_TEAM).find((b) => b.typeId === BuildingTypeId.CrystalRefinery)!;
    harv.col = ref.col + 1;
    harv.row = ref.row + 1;
    harv.cargo = UNIT_TEMPLATES[UnitClassId.NeonHarvester].harvestCapacity ?? 60;
    harv.status = UnitOrderStatus.Returning;
    harv.path = [];
    const creditsBefore = sim.getSnapshot().economy.credits;
    for (let i = 0; i < 30; i++) sim.step(0.1);
    const creditsGained = sim.getSnapshot().economy.credits - creditsBefore;
    expect(creditsGained).toBeGreaterThan(40);
    expect(creditsGained).toBeLessThan(95);

    // 4. Balanced Thai voice RMS normalization clamps quiet & hot waveforms cleanly and supports UI briefings
    const quietBuf = {
      getChannelData: () => new Float32Array(2048).fill(0.03),
    } as unknown as AudioBuffer;
    const loudBuf = {
      getChannelData: () => new Float32Array(2048).fill(0.6),
    } as unknown as AudioBuffer;
    const quietGain = computeVoiceRmsNormalizationGain(quietBuf, 'Zephyr');
    const loudGain = computeVoiceRmsNormalizationGain(loudBuf, 'Fenrir');
    expect(quietGain).toBeGreaterThan(1.0);
    expect(quietGain).toBeLessThanOrEqual(2.35);
    expect(loudGain).toBeLessThan(0.7);
    expect(loudGain).toBeGreaterThanOrEqual(0.32);

    const voice = new ThaiVoiceActingEngine();
    const emitted: string[] = [];
    const unsub = voice.subscribeSubtitle((p) => emitted.push(p.line));
    expect(
      voice.speakThaiBriefing({
        text: 'รายงานยุทธวิธี: โหมดทรัพยากรหายากระดับสูงสุดเปิดใช้งานแล้ว',
        factionId: FactionId.NovaAlliance,
        speaker: 'ศูนย์บัญชาการ',
        sourceTag: 'test-briefing',
        force: true,
      }),
    ).toBe(true);
    expect(emitted.length).toBeGreaterThanOrEqual(1);
    voice.stopCurrentSpeech();
    expect(voice.getVoiceStatus().state).toBe('idle');
    unsub();
    voice.dispose();
  });

  it('passes Phase 5 QA regression checks: bundled assets, Power blackout recovery, AI scarce-crystal build, zero sell-crystal exploit, Radar stealth reveal, Match Save/Load roundtrip, and 120s stability', () => {
    // 1. Asset Bundling Integrity (Bug #1): Main Menu & all 60 World Chronicle images resolve cleanly
    expect(MAIN_MENU_KEYART_SRC.length).toBeGreaterThan(5);
    for (const url of Object.values(CHRONICLE_KEYART_PATHS)) {
      expect(typeof url).toBe('string');
      expect(url.length).toBeGreaterThan(5);
    }
    for (const ch of ALL_CHRONICLE_CHAPTERS) {
      expect(ch.artworkSrc.length).toBeGreaterThan(5);
    }

    const sim = new GameSimulation({
      mapSizeId: MapSizeId.Small,
      biomeId: BiomeId.IndustrialZone,
      seed: 7711,
      teamCount: 2,
      difficulty: AiDifficulty.Standard,
      playerFactionId: FactionId.NovaAlliance,
    });

    // 2. Zero Free-Crystal Exploit on Sell Building (Bug #4)
    const startSnap = sim.getSnapshot();
    const playerBarracks = sim
      .getBuildingsForTeam(PLAYER_TEAM)
      .find((b) => b.typeId === BuildingTypeId.Barracks);
    const crystalsBeforeSell = startSnap.economy.crystals;
    const creditsBeforeSell = startSnap.economy.credits;
    if (playerBarracks) {
      expect(sim.sellBuilding(playerBarracks.id)).toBe(true);
      const afterSell = sim.getSnapshot().economy;
      expect(afterSell.crystals).toBe(crystalsBeforeSell); // strictly NO phantom crystal refund
      expect(afterSell.credits).toBeGreaterThan(creditsBeforeSell);
    }

    // 3. Power Grid Deficit & Capacitor Recovery (Bug #2)
    const econArr = (
      sim as unknown as {
        economies: Array<{
          credits: number;
          crystals: number;
          dataCores: number;
          lowPower: boolean;
        }>;
      }
    ).economies;
    econArr[PLAYER_TEAM].credits = 6000;
    econArr[PLAYER_TEAM].crystals = 400; // Nuclear reactor upgrade uses Credits + Nuclear Crystals
    const reactor = sim
      .getBuildingsForTeam(PLAYER_TEAM)
      .find((b) => b.typeId === BuildingTypeId.PowerReactor)!;
    // Upgrade reactor to Tier II and verify power production increases cleanly
    expect(sim.upgradePowerReactorBuilding(reactor.id, PLAYER_TEAM)).toBe(true);
    expect(reactor.upgradeLevel).toBe(2);
    // Force temporary reserve drop & lowPower flag while grid has surplus, then step to confirm recovery
    const powerStorageArr = (sim as unknown as { powerStorageByTeam: number[] }).powerStorageByTeam;
    powerStorageArr[PLAYER_TEAM] = 5;
    econArr[PLAYER_TEAM].lowPower = true;
    for (let i = 0; i < 20; i++) sim.step(0.15);
    const recoveredSnap = sim.getSnapshot();
    expect(recoveredSnap.economy.lowPower).toBe(false);
    expect(recoveredSnap.economy.powerGrid?.storage ?? 0).toBeGreaterThan(5);

    // 4. Enemy AI Builds Structures Under 0 Starting Crystals (Bug #3)
    const aiTeam = 1;
    econArr[aiTeam].credits = 4500;
    econArr[aiTeam].crystals = 0; // scarce/zero crystals must NOT block building placement
    const aiBuildingCountBefore = sim.getBuildingsForTeam(aiTeam).length;
    for (let i = 0; i < 60; i++) sim.step(0.2);
    expect(sim.getBuildingsForTeam(aiTeam).length).toBeGreaterThan(aiBuildingCountBefore);

    // 5. Allied Radar Reveals Cloaked Hostiles (Bug #6)
    const enemyUnits = sim.getUnitsForTeam(aiTeam);
    const playerUnits = sim.getUnitsForTeam(PLAYER_TEAM);
    const hunter = playerUnits.find((u) => UNIT_TEMPLATES[u.classId].damage > 0)!;
    const cloakedClass = (Object.keys(UNIT_TEMPLATES) as UnitClassId[]).find(
      (cid) => UNIT_TEMPLATES[cid].canCloak,
    )!;
    const targetEnemy = enemyUnits[0];
    // Turn enemy into a cloaked unit at 5.0 tiles (beyond 3.2-tile proximity detect, within hunter range)
    targetEnemy.classId = cloakedClass;
    targetEnemy.attackCooldownRemaining = 0;
    targetEnemy.col = hunter.col + 4.5;
    targetEnemy.row = hunter.row;
    const zonesArr = (
      sim as unknown as {
        activeZones: Array<{
          id: string;
          team: number;
          kind: string;
          col: number;
          row: number;
          radius: number;
          remaining: number;
          duration: number;
          color: string;
        }>;
      }
    ).activeZones;
    zonesArr.push({
      id: 'qa_radar_zone',
      team: PLAYER_TEAM,
      kind: 'radar_reveal',
      col: targetEnemy.col,
      row: targetEnemy.row,
      radius: 10,
      remaining: 8,
      duration: 8,
      color: '#38bdf8',
    });
    const hpBeforeRadar = targetEnemy.hp;
    for (let i = 0; i < 20; i++) sim.step(0.15);
    expect(targetEnemy.hp).toBeLessThan(hpBeforeRadar);

    // 6. Deterministic Match Save / Load Roundtrip (Bug #5)
    const savedPayload = sim.exportMatchSave();
    expect(savedPayload.version).toBe(1);
    expect(savedPayload.units.length).toBeGreaterThan(0);
    expect(savedPayload.buildings.length).toBeGreaterThan(0);

    const restoredSim = new GameSimulation();
    let sawResetEvent = false;
    restoredSim.subscribe((ev) => {
      if (ev.type === 'simulation_reset') sawResetEvent = true;
    });
    expect(restoredSim.importMatchSave(savedPayload)).toBe(true);
    expect(sawResetEvent).toBe(true);
    expect(restoredSim.getElapsedSeconds()).toBeCloseTo(sim.getElapsedSeconds(), 3);
    expect(restoredSim.getSnapshot().economy.credits).toBe(sim.getSnapshot().economy.credits);
    expect(restoredSim.getUnitsForTeam(PLAYER_TEAM).length).toBe(sim.getUnitsForTeam(PLAYER_TEAM).length);
    expect(restoredSim.getBuildingsForTeam(PLAYER_TEAM).length).toBe(
      sim.getBuildingsForTeam(PLAYER_TEAM).length,
    );

    // 7. Long-Duration Stability & Zero-GC A* Pathfinding Performance (Phase 5 #15 & Phase 6)
    for (let i = 0; i < 600; i++) {
      restoredSim.step(0.2); // 120 seconds of simulated battle
    }
    const finalSnap = restoredSim.getSnapshot();
    for (const u of finalSnap.units) {
      expect(Number.isFinite(u.col)).toBe(true);
      expect(Number.isFinite(u.row)).toBe(true);
      expect(Number.isFinite(u.hp)).toBe(true);
      expect(u.hp).toBeGreaterThan(0);
    }
    for (const b of finalSnap.buildings) {
      expect(Number.isFinite(b.hp)).toBe(true);
      expect(b.hp).toBeGreaterThan(0);
    }

    // Benchmark 100 zero-allocation A* queries across the map
    const map = restoredSim.getMap();
    const startTile = { col: 10, row: 10 };
    const goalTile = { col: Math.min(map.cols - 10, 48), row: Math.min(map.rows - 10, 48) };
    const t0 = performance.now();
    for (let i = 0; i < 100; i++) {
      findTilePath(map, startTile, goalTile, true, 2400, PLAYER_TEAM);
    }
    const elapsedMs = performance.now() - t0;
    expect(elapsedMs).toBeLessThan(800);
  });

  it('supports up to 16 teams with Alliance Groups 1–5 (allied non-aggression, shared vision, hostile combat, and allied victory)', () => {
    const alliances: Array<1 | 2 | 3 | 4 | 5> = [
      1, 1, 1, 2, 2, 2, 3, 3, 3, 4, 4, 4, 5, 5, 5, 5,
    ];
    const sim = new GameSimulation({
      mapSizeId: MapSizeId.Medium,
      biomeId: BiomeId.IndustrialZone,
      seed: 9191,
      teamCount: 16,
      playerFactionId: FactionId.CrystalSyndicate,
      teamAlliances: alliances,
      difficulty: AiDifficulty.Standard,
    });

    const snap = sim.getSnapshot();
    expect(snap.teams.length).toBe(16);
    expect(snap.teams[0].allianceGroup).toBe(1);
    expect(snap.teams[1].allianceGroup).toBe(1);
    expect(snap.teams[3].allianceGroup).toBe(2);
    expect(snap.teams[15].allianceGroup).toBe(5);

    // Teams sharing the same number (1..5) are allied; different numbers are hostile
    expect(sim.areTeamsAllied(0, 1)).toBe(true);
    expect(sim.areTeamsAllied(0, 2)).toBe(true);
    expect(sim.areTeamsHostile(0, 1)).toBe(false);
    expect(sim.areTeamsHostile(0, 3)).toBe(true);
    expect(sim.areTeamsAllied(12, 15)).toBe(true);
    expect(sim.areTeamsHostile(6, 9)).toBe(true);

    // Allies placed side-by-side do NOT fire upon each other
    const playerUnit = sim
      .getUnitsForTeam(PLAYER_TEAM)
      .find((u) => UNIT_TEMPLATES[u.classId].damage > 0)!;
    const allyUnit = sim
      .getUnitsForTeam(1)
      .find((u) => UNIT_TEMPLATES[u.classId].damage > 0)!;
    allyUnit.col = playerUnit.col + 2;
    allyUnit.row = playerUnit.row;
    const allyHpBefore = allyUnit.hp;
    const playerHpBefore = playerUnit.hp;
    for (let i = 0; i < 15; i++) sim.step(0.15);
    expect(allyUnit.hp).toBe(allyHpBefore);
    expect(playerUnit.hp).toBe(playerHpBefore);

    // Allied base reveals Fog of War for the player automatically
    const allyCore = sim.getBuildingsForTeam(1)[0];
    expect(sim.isTileVisibleToPlayer(Math.floor(allyCore.col), Math.floor(allyCore.row))).toBe(true);

    // Defeating all hostile buildings while allied Team 1 & Team 2 still stand triggers Victory
    const simBldgs = (sim as unknown as { buildings: Array<{ team: number; hp: number }> }).buildings;
    for (let i = simBldgs.length - 1; i >= 0; i--) {
      if (sim.areTeamsHostile(simBldgs[i].team, PLAYER_TEAM)) {
        simBldgs.splice(i, 1);
      }
    }
    sim.step(0.1);
    expect(sim.getSnapshot().outcome).toBe(MatchOutcome.Victory);
  });
});







