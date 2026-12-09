import * as THREE from 'three';
import { BUILDING_TEMPLATES, BuildingTypeId } from '../data/buildingTemplates';
import { FactionId } from '../data/factions';
import {
  FACTION_BUILDING_PALETTES,
  FactionBuildingPalette,
  createBuildingContext,
  inferFactionFromColor,
} from './buildings/BuildingKit';
import { buildNovaAllianceBuilding } from './buildings/NovaAllianceBuildings';
import { buildIronLegionBuilding } from './buildings/IronLegionBuildings';
import { buildPhantomOrderBuilding } from './buildings/PhantomOrderBuildings';
import { buildCrystalSyndicateBuilding } from './buildings/CrystalSyndicateBuildings';
import { buildTacticalStructureModel } from './buildings/TacticalStructureModels';

export { FACTION_BUILDING_PALETTES, inferFactionFromColor };
export type { FactionBuildingPalette };

/**
 * Architectural 3D Building Orchestrator
 *
 * Dispatches each structure to one of 4 completely distinct, freshly sculpted
 * faction architectural suites + bespoke Nuclear Command, Special Ability, and Map Control hubs:
 *  - NovaAlliance (NEO CORPS): Parametric High-Tech / Aerospace Modernism
 *  - IronLegion (IRON REIGN): Heavy Industrial Brutalism / Soviet-Dieselpunk Fortress
 *  - PhantomOrder (VOID SYNDICATE): Neo-Gothic Cyberpunk / Deconstructivist Stealth
 *  - CrystalSyndicate (TITAN FEDERATION): Imperial Ziggurat / Classical Colonnade / Art Deco
 */
export function buildArchitecturalBuildingModel(
  typeId: BuildingTypeId,
  teamColorNum: number,
  beamAlpha: THREE.CanvasTexture,
  factionId?: FactionId,
): THREE.Group {
  const tpl = BUILDING_TEMPLATES[typeId];
  const resolvedFaction = factionId ?? tpl?.factionOnly ?? inferFactionFromColor(teamColorNum);
  const ctx = createBuildingContext(resolvedFaction, teamColorNum, beamAlpha);

  if (buildTacticalStructureModel(typeId, ctx)) {
    return ctx.group;
  }

  switch (resolvedFaction) {
    case FactionId.NovaAlliance:
      buildNovaAllianceBuilding(typeId, ctx);
      break;
    case FactionId.IronLegion:
      buildIronLegionBuilding(typeId, ctx);
      break;
    case FactionId.PhantomOrder:
      buildPhantomOrderBuilding(typeId, ctx);
      break;
    case FactionId.CrystalSyndicate:
      buildCrystalSyndicateBuilding(typeId, ctx);
      break;
  }

  return ctx.group;
}
