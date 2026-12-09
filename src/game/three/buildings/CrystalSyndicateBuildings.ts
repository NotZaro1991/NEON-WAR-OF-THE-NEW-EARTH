import * as THREE from 'three';
import { BuildingTypeId } from '../../data/buildingTemplates';
import {
  BuildingBuildContext,
  buildFactionFortifiedWallAndGate,
  createButtressTubeGeo,
  createTrapezoidBastionGeo,
} from './BuildingKit';

/**
 * TITAN FEDERATION (CrystalSyndicate) — Neo-Classical Imperial Ziggurat / Art Deco Monumentalism
 * Architectural references: Mesopotamian Stepped Ziggurats, Egyptian Pylon Temples,
 * Classical Fluted Colonnades, Art Deco Golden Crowns, Emerald Sanctuary Obelisks.
 */
export function buildCrystalSyndicateBuilding(
  typeId: BuildingTypeId,
  ctx: BuildingBuildContext,
): void {
  const {
    group,
    pal,
    archConcrete,
    darkConcrete,
    brushedTitanium,
    gunmetalSteel,
    teamAlloy,
    curtainGlass,
    domeGlass,
    apronDeck,
    hazardSteel,
    waterBasinMat,
    neonTeam,
    neonGreen,
    neonCyan,
    neonAmber,
    beaconRed,
    blinkBeacons,
    addMesh,
    addFactionPlinth,
    addVolumetricBeam,
  } = ctx;

  /** Helper: places a classical fluted sandstone-and-gold temple column */
  const addImperialColumn = (x: number, yBase: number, z: number, height: number, radius = 0.085) => {
    addMesh(new THREE.BoxGeometry(radius * 2.5, 0.06, radius * 2.5), brushedTitanium, x, yBase + 0.03, z);
    addMesh(new THREE.CylinderGeometry(radius * 0.9, radius, height, 10), archConcrete, x, yBase + height * 0.5 + 0.06, z);
    addMesh(new THREE.BoxGeometry(radius * 2.6, 0.07, radius * 2.6), brushedTitanium, x, yBase + height + 0.09, z);
  };

  switch (typeId) {
    // 1. COMMAND CORE — Grand 4-Tier Imperial Ziggurat Palace + Gilded Art Deco Sun Crown
    case BuildingTypeId.CommandCore: {
      addFactionPlinth(1.94, 1.94, neonGreen);
      // Monumental 4-stepped sandstone & royal gold ziggurat pyramid tiers
      addMesh(new THREE.BoxGeometry(1.66, 0.28, 1.66), archConcrete, 0, 0.39, 0);
      addMesh(new THREE.BoxGeometry(1.68, 0.05, 1.68), brushedTitanium, 0, 0.54, 0);
      addMesh(new THREE.BoxGeometry(1.34, 0.28, 1.34), darkConcrete, 0, 0.69, 0);
      addMesh(new THREE.BoxGeometry(1.36, 0.06, 1.36), brushedTitanium, 0, 0.84, 0);
      addMesh(new THREE.BoxGeometry(1.02, 0.28, 1.02), archConcrete, 0, 0.99, 0);
      addMesh(new THREE.BoxGeometry(0.96, 0.24, 0.96), curtainGlass, 0, 1.24, 0);
      addMesh(new THREE.BoxGeometry(0.76, 0.14, 0.76), brushedTitanium, 0, 1.42, 0);
      // Front Grand Temple Colonnade Staircase Porch
      for (const sx of [-0.52, -0.18, 0.18, 0.52]) {
        addImperialColumn(sx, 0.24, 0.84, 0.44, 0.065);
      }
      addMesh(new THREE.BoxGeometry(1.26, 0.09, 0.22), brushedTitanium, 0, 0.78, 0.84);
      // Floating Rotating Gilded Sun-Disc & Emerald Crystal Capstone
      const apex = new THREE.Group();
      apex.position.set(0, 1.94, 0);
      const sunRing = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.045, 8, 24), brushedTitanium);
      const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), neonGreen);
      apex.add(sunRing, crystal);
      group.add(apex);
      group.userData.spinPart = apex;
      group.userData.bobPart = apex;
      group.userData.bobBaseY = 1.94;
      group.userData.bobAmp = 0.09;
      addVolumetricBeam(0.32, 0.14, 2.5, 2.95, pal.neonPrimary, 0.36);
      break;
    }

    // 2. POWER REACTOR — Classical Circular Imperial Colonnade Shrine + Golden Astrolabe
    case BuildingTypeId.PowerReactor: {
      addFactionPlinth(1.9, 1.9, neonGreen);
      // Circular stepped temple floor
      addMesh(new THREE.CylinderGeometry(0.82, 0.88, 0.16, 16), archConcrete, 0, 0.32, 0);
      // 8 Fluted Classical Sandstone-and-Gold Columns in a circular peristyle
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        addImperialColumn(Math.cos(a) * 0.68, 0.38, Math.sin(a) * 0.68, 0.72, 0.062);
      }
      // Circular gilded temple entablature crown ring
      addMesh(new THREE.TorusGeometry(0.68, 0.085, 8, 24), brushedTitanium, 0, 1.22, 0).rotation.x = Math.PI / 2;
      addMesh(new THREE.SphereGeometry(0.52, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.48), domeGlass, 0, 1.22, 0);

      // Levitating radiant emerald crystal spire + golden astrolabe rings
      const orb = addMesh(new THREE.OctahedronGeometry(0.28, 0), neonGreen, 0, 1.04, 0, group, false);
      const turbineGroup = new THREE.Group();
      turbineGroup.position.set(0, 1.04, 0);
      const r1 = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.036, 8, 24), brushedTitanium);
      r1.rotation.x = Math.PI * 0.3;
      turbineGroup.add(r1);
      group.add(turbineGroup);
      const counterRingGroup = new THREE.Group();
      counterRingGroup.position.set(0, 1.56, 0);
      const r2 = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.028, 8, 22), neonAmber);
      r2.rotation.x = Math.PI / 2;
      counterRingGroup.add(r2);
      group.add(counterRingGroup);

      group.userData.bobPart = orb;
      group.userData.bobBaseY = 1.04;
      group.userData.bobAmp = 0.08;
      group.userData.spinPart = turbineGroup;
      group.userData.counterSpinPart = counterRingGroup;
      group.userData.emitSteam = true;
      addVolumetricBeam(0.24, 0.12, 2.0, 2.2, pal.neonPrimary, 0.32);
      break;
    }

    // 3. CRYSTAL REFINERY — Monumental Egyptian Twin-Pylon Treasury + Emerald Extraction Obelisk
    case BuildingTypeId.CrystalRefinery: {
      addFactionPlinth(1.92, 1.92, neonGreen);
      addMesh(new THREE.BoxGeometry(1.52, 0.06, 0.78), apronDeck, 0, 0.27, 0.44);
      // Twin massive sloping sandstone Egyptian temple pylons at rear
      for (const sx of [-0.52, 0.52]) {
        addMesh(createTrapezoidBastionGeo(0.62, 0.44, 1.08, 0.72), archConcrete, sx, 0.25, -0.34);
        addMesh(new THREE.BoxGeometry(0.5, 0.09, 0.78), brushedTitanium, sx, 1.34, -0.34);
        addMesh(new THREE.ConeGeometry(0.2, 0.28, 4), brushedTitanium, sx, 1.52, -0.34).rotation.y = Math.PI / 4;
      }
      // Gilded bridge lintel spanning the twin temple pylons
      addMesh(new THREE.BoxGeometry(1.38, 0.22, 0.44), darkConcrete, 0, 1.06, -0.34);
      addMesh(new THREE.TorusGeometry(0.24, 0.042, 8, 20), brushedTitanium, 0, 1.28, -0.14);
      // Reciprocating gilded crystal-refining obelisk over harvester basin
      const crusher = new THREE.Group();
      crusher.position.set(0, 0.78, 0.38);
      addMesh(new THREE.CylinderGeometry(0.14, 0.22, 0.44, 4), brushedTitanium, 0, 0.06, 0, crusher).rotation.y = Math.PI / 4;
      addMesh(new THREE.OctahedronGeometry(0.18, 0), neonGreen, 0, -0.16, 0, crusher, false);
      group.add(crusher);
      group.userData.bobPart = crusher;
      group.userData.bobBaseY = 0.78;
      group.userData.bobAmp = 0.12;
      group.userData.emitSteam = true;
      break;
    }

    // 4. BARRACKS — Neo-Classical Imperial Colonnade Parthenon Garrison
    case BuildingTypeId.Barracks: {
      addFactionPlinth(1.9, 1.9, neonGreen);
      // Classical sandstone temple sanctum cella + Art Deco stepped roof
      addMesh(new THREE.BoxGeometry(1.24, 0.62, 1.24), darkConcrete, 0, 0.56, -0.06);
      // Perimeter colonnade of 8 fluted sandstone-and-gold columns
      for (const sx of [-0.66, -0.22, 0.22, 0.66]) {
        addImperialColumn(sx, 0.25, 0.68, 0.64, 0.062);
        addImperialColumn(sx, 0.25, -0.68, 0.64, 0.062);
      }
      // Grand tiered classical temple entablature + stepped gilded roof
      addMesh(new THREE.BoxGeometry(1.66, 0.14, 1.62), archConcrete, 0, 1.04, 0);
      addMesh(new THREE.BoxGeometry(1.42, 0.14, 1.38), brushedTitanium, 0, 1.18, 0);
      addMesh(new THREE.BoxGeometry(0.96, 0.12, 0.96), archConcrete, 0, 1.3, 0);
      const dish = new THREE.Group();
      dish.position.set(0, 1.56, 0);
      addMesh(new THREE.TorusGeometry(0.28, 0.04, 8, 20), brushedTitanium, 0, 0, 0, dish);
      addMesh(new THREE.OctahedronGeometry(0.14, 0), neonGreen, 0, 0, 0, dish, false);
      group.add(dish);
      group.userData.spinPart = dish;
      break;
    }

    // 5. WAR FACTORY — Babylonian Ishtar-Gate Triumphal Assembly Hall
    case BuildingTypeId.WarFactory: {
      addFactionPlinth(1.94, 1.94, neonGreen);
      addMesh(new THREE.BoxGeometry(1.52, 0.06, 1.62), apronDeck, 0, 0.27, 0);
      // Massive stepped Babylonian twin flank towers with gilded crenels
      for (const sx of [-0.68, 0.68]) {
        addMesh(new THREE.BoxGeometry(0.46, 0.78, 1.58), archConcrete, sx, 0.64, 0);
        addMesh(new THREE.BoxGeometry(0.4, 0.22, 1.44), darkConcrete, sx, 1.14, 0);
        addMesh(new THREE.BoxGeometry(0.44, 0.08, 1.5), brushedTitanium, sx, 1.28, 0);
        for (const cz of [-0.52, 0, 0.52]) {
          addMesh(new THREE.BoxGeometry(0.16, 0.16, 0.16), brushedTitanium, sx, 1.4, cz);
        }
      }
      // Grand triumphal golden lintel arch over front bay
      addMesh(new THREE.BoxGeometry(1.66, 0.24, 0.34), archConcrete, 0, 1.24, 0.62);
      addMesh(new THREE.BoxGeometry(1.56, 0.08, 0.38), neonGreen, 0, 1.16, 0.62, group, false);
      // Sliding gilded assembly chariot beam
      const gantryBridge = new THREE.Group();
      gantryBridge.position.set(0, 1.0, 0);
      addMesh(new THREE.BoxGeometry(1.26, 0.1, 0.18), brushedTitanium, 0, 0, 0, gantryBridge);
      addMesh(new THREE.BoxGeometry(1.16, 0.04, 0.06), neonGreen, 0, -0.06, 0, gantryBridge, false);
      group.add(gantryBridge);
      group.userData.slidePart = gantryBridge;
      group.userData.slideAxis = 'z';
      group.userData.slideRange = 0.44;
      break;
    }

    // 6. MECH ASSEMBLY — Four-Obelisk Imperial Colossus Cradle
    case BuildingTypeId.MechAssembly: {
      addFactionPlinth(1.94, 1.94, neonGreen);
      addMesh(new THREE.BoxGeometry(1.44, 0.08, 1.44), apronDeck, 0, 0.28, 0);
      // 4 Tall tapered sandstone-and-gold Egyptian obelisks at the corners
      for (const sx of [-0.66, 0.66]) {
        for (const sz of [-0.66, 0.66]) {
          const ob = addMesh(new THREE.CylinderGeometry(0.1, 0.2, 1.52, 4), archConcrete, sx, 1.02, sz);
          ob.rotation.y = Math.PI / 4;
          const cap = addMesh(new THREE.ConeGeometry(0.12, 0.24, 4), brushedTitanium, sx, 1.9, sz);
          cap.rotation.y = Math.PI / 4;
          addMesh(new THREE.OctahedronGeometry(0.06, 0), neonGreen, sx, 2.08, sz, group, false);
        }
      }
      // Reciprocating gilded square resonance scanner frame
      const scanBar = new THREE.Group();
      scanBar.position.set(0, 1.06, 0);
      addMesh(new THREE.BoxGeometry(1.16, 0.06, 0.08), neonGreen, 0, 0, -0.56, scanBar, false);
      addMesh(new THREE.BoxGeometry(1.16, 0.06, 0.08), neonGreen, 0, 0, 0.56, scanBar, false);
      addMesh(new THREE.BoxGeometry(0.08, 0.06, 1.16), neonGreen, -0.56, 0, 0, scanBar, false);
      addMesh(new THREE.BoxGeometry(0.08, 0.06, 1.16), neonGreen, 0.56, 0, 0, scanBar, false);
      group.add(scanBar);
      group.userData.bobPart = scanBar;
      group.userData.bobBaseY = 1.06;
      group.userData.bobAmp = 0.42;
      break;
    }

    // 7. AIRFIELD — Imperial Sun-Terrace Pad + Art Deco Chrysler Spire ATC
    case BuildingTypeId.Airfield: {
      addFactionPlinth(1.94, 1.94, neonGreen);
      addMesh(new THREE.BoxGeometry(1.66, 0.06, 1.66), apronDeck, 0, 0.27, 0);
      const runwayLights: THREE.MeshStandardMaterial[] = [];
      for (let i = 0; i < 4; i++) {
        const lm = new THREE.MeshStandardMaterial({
          color: pal.neonPrimary,
          emissive: pal.neonPrimary,
          emissiveIntensity: 1.2,
        });
        runwayLights.push(lm);
        addMesh(new THREE.BoxGeometry(0.28, 0.03, 0.1), lm, -0.26, 0.31, -0.6 + i * 0.4, group, false);
      }
      group.userData.runwayLights = runwayLights;
      // Stepped Art Deco Chrysler-style sandstone-and-gold control spire
      addMesh(new THREE.BoxGeometry(0.56, 0.52, 0.56), archConcrete, 0.52, 0.54, -0.2);
      addMesh(new THREE.BoxGeometry(0.44, 0.38, 0.44), curtainGlass, 0.52, 0.98, -0.2);
      addMesh(new THREE.BoxGeometry(0.38, 0.24, 0.38), brushedTitanium, 0.52, 1.28, -0.2);
      addMesh(new THREE.ConeGeometry(0.22, 0.44, 4), brushedTitanium, 0.52, 1.62, -0.2).rotation.y = Math.PI / 4;
      const radar = new THREE.Group();
      radar.position.set(0.52, 1.92, -0.2);
      addMesh(new THREE.TorusGeometry(0.24, 0.032, 8, 18), brushedTitanium, 0, 0, 0, radar);
      addMesh(new THREE.OctahedronGeometry(0.1, 0), neonGreen, 0, 0, 0, radar, false);
      group.add(radar);
      group.userData.spinPart = radar;
      break;
    }

    // 8. DRONE HANGAR — Imperial Amphitheater Sun-Temple Pad + Golden Disc Drone
    case BuildingTypeId.DroneHangar: {
      addFactionPlinth(1.9, 1.9, neonGreen);
      // Circular tiered classical amphitheater bowl
      addMesh(new THREE.CylinderGeometry(0.8, 0.88, 0.16, 16), archConcrete, 0, 0.33, 0);
      addMesh(new THREE.CylinderGeometry(0.64, 0.72, 0.14, 16), darkConcrete, 0, 0.48, 0);
      addMesh(new THREE.TorusGeometry(0.66, 0.04, 8, 24), brushedTitanium, 0, 0.56, 0).rotation.x = Math.PI / 2;
      // 4 perimeter classical golden torch columns
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2 + Math.PI / 4;
        addImperialColumn(Math.cos(a) * 0.72, 0.26, Math.sin(a) * 0.72, 0.62, 0.06);
      }
      const idleDrone = new THREE.Group();
      idleDrone.position.set(0, 1.2, 0);
      addMesh(new THREE.CylinderGeometry(0.28, 0.24, 0.1, 12), brushedTitanium, 0, 0, 0, idleDrone);
      addMesh(new THREE.OctahedronGeometry(0.14, 0), neonGreen, 0, 0.08, 0, idleDrone, false);
      group.add(idleDrone);
      group.userData.bobPart = idleDrone;
      group.userData.bobBaseY = 1.2;
      group.userData.bobAmp = 0.11;
      group.userData.counterSpinPart = idleDrone;
      const dish = addMesh(new THREE.CylinderGeometry(0.04, 0.06, 0.48, 8), brushedTitanium, 0.62, 0.86, -0.58);
      group.userData.spinPart = dish;
      break;
    }

    // 9. NAVAL SHIPYARD — Grand Imperial Aqueduct Colonnade Harbor
    case BuildingTypeId.NavalShipyard: {
      addFactionPlinth(1.96, 1.96, neonGreen);
      addMesh(new THREE.BoxGeometry(1.18, 0.08, 1.66), waterBasinMat, 0, 0.27, 0);
      // Twin classical sandstone colonnade aqueduct quays flanking the emerald harbor
      for (const sx of [-0.74, 0.74]) {
        addMesh(new THREE.BoxGeometry(0.36, 0.24, 1.72), archConcrete, sx, 0.36, 0);
        for (const cz of [-0.62, -0.2, 0.2, 0.62]) {
          addImperialColumn(sx, 0.48, cz, 0.56, 0.055);
        }
        addMesh(new THREE.BoxGeometry(0.36, 0.12, 1.68), brushedTitanium, sx, 1.14, 0);
      }
      const craneArms: THREE.Object3D[] = [];
      for (const [cx, cz] of [[-0.72, -0.32], [0.72, 0.32]]) {
        const arm = new THREE.Group();
        arm.position.set(cx, 1.24, cz);
        addMesh(new THREE.BoxGeometry(0.68, 0.09, 0.11), brushedTitanium, cx < 0 ? 0.26 : -0.26, 0.08, 0, arm);
        group.add(arm);
        craneArms.push(arm);
      }
      group.userData.craneArms = craneArms;
      break;
    }

    // 10. RESEARCH LAB — Imperial Ziggurat Observatory + Gold-Ribbed Royal Dome
    case BuildingTypeId.ResearchLab: {
      addFactionPlinth(1.92, 1.92, neonGreen);
      addMesh(new THREE.BoxGeometry(1.62, 0.34, 1.62), archConcrete, 0, 0.42, 0);
      addMesh(new THREE.BoxGeometry(1.36, 0.26, 1.36), darkConcrete, 0, 0.72, 0);
      addMesh(new THREE.SphereGeometry(0.58, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.54), domeGlass, 0, 0.84, 0);
      // 4 gilded Art Deco dome arches
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2;
        const rib = createButtressTubeGeo(
          new THREE.Vector3(Math.cos(a) * 0.62, 0.84, Math.sin(a) * 0.62),
          new THREE.Vector3(Math.cos(a) * 0.44, 1.36, Math.sin(a) * 0.44),
          new THREE.Vector3(0, 1.5, 0),
          0.045,
          10,
          6,
        );
        addMesh(rib, brushedTitanium, 0, 0, 0);
      }
      const orb = addMesh(new THREE.OctahedronGeometry(0.22, 0), neonGreen, 0, 1.68, 0, group, false);
      const ringGroup = new THREE.Group();
      ringGroup.position.set(0, 1.68, 0);
      const r1 = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.036, 8, 22), brushedTitanium);
      r1.rotation.x = Math.PI * 0.34;
      ringGroup.add(r1);
      group.add(ringGroup);
      group.userData.spinPart = orb;
      group.userData.bobPart = orb;
      group.userData.bobBaseY = 1.68;
      group.userData.bobAmp = 0.08;
      group.userData.counterSpinPart = ringGroup;
      break;
    }

    // 11. DEFENSE TOWER — Imperial Fluted Sandstone & Gold Sun-Cannon Pillar
    case BuildingTypeId.DefenseTower: {
      addFactionPlinth(1.14, 1.14, neonGreen);
      addMesh(new THREE.BoxGeometry(0.84, 0.28, 0.84), archConcrete, 0, 0.38, 0);
      addMesh(new THREE.CylinderGeometry(0.32, 0.38, 0.68, 12), archConcrete, 0, 0.84, 0);
      addMesh(new THREE.BoxGeometry(0.76, 0.1, 0.76), brushedTitanium, 0, 1.2, 0);
      const turret = new THREE.Group();
      turret.position.set(0, 1.4, 0);
      addMesh(new THREE.CylinderGeometry(0.28, 0.34, 0.3, 8), brushedTitanium, 0, 0, 0, turret);
      const barrel = addMesh(new THREE.CylinderGeometry(0.075, 0.11, 0.92, 8), brushedTitanium, 0, 0.04, 0.48, turret);
      barrel.rotation.x = Math.PI / 2;
      addMesh(new THREE.OctahedronGeometry(0.11, 0), neonGreen, 0, 0.04, 0.94, turret, false);
      group.add(turret);
      group.userData.turret = turret;
      break;
    }

    // 12. SUPERWEAPON — Great Stepped Pyramid of Power + Levitating Emerald Ascension Capstone
    case BuildingTypeId.Superweapon: {
      addFactionPlinth(1.96, 1.96, neonGreen);
      // Monumental 4-stepped sandstone-and-gold Great Pyramid
      const tiers = [
        { s: 1.72, h: 0.28, y: 0.38, mat: archConcrete },
        { s: 1.4, h: 0.28, y: 0.66, mat: darkConcrete },
        { s: 1.08, h: 0.28, y: 0.94, mat: archConcrete },
        { s: 0.76, h: 0.26, y: 1.21, mat: brushedTitanium },
      ];
      for (const t of tiers) {
        addMesh(new THREE.BoxGeometry(t.s, t.h, t.s), t.mat, 0, t.y, 0);
        addMesh(new THREE.BoxGeometry(t.s + 0.04, 0.04, t.s + 0.04), neonGreen, 0, t.y + t.h * 0.45, 0, group, false);
      }
      // Floating Great Emerald Pyramidion Capstone + Counter-Rotating Golden Solar Rings
      const ionCore = new THREE.Group();
      ionCore.position.set(0, 1.88, 0);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.56, 4), neonGreen);
      cap.rotation.y = Math.PI / 4;
      ionCore.add(cap);
      group.add(ionCore);
      const accelGroup = new THREE.Group();
      accelGroup.position.set(0, 1.74, 0);
      const r1 = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.048, 8, 24), brushedTitanium);
      r1.rotation.x = Math.PI / 2;
      accelGroup.add(r1);
      group.add(accelGroup);
      group.userData.spinPart = ionCore;
      group.userData.bobPart = ionCore;
      group.userData.bobBaseY = 1.88;
      group.userData.bobAmp = 0.12;
      group.userData.counterSpinPart = accelGroup;
      addVolumetricBeam(0.44, 0.18, 3.2, 3.35, pal.neonPrimary, 0.46);
      break;
    }

    // 13. FORTIFIED WALL & 3-TILE AUTOMATIC GATE
    case BuildingTypeId.FortifiedWall: {
      buildFactionFortifiedWallAndGate(ctx);
      break;
    }

    // 14. ARTILLERY TURRET — Imperial Stepped Ziggurat Fortress + Gilded Twin Solar Cannons
    case BuildingTypeId.ArtilleryTurret: {
      addFactionPlinth(1.94, 1.94, neonAmber);
      addMesh(new THREE.BoxGeometry(1.68, 0.34, 1.68), archConcrete, 0, 0.42, 0);
      addMesh(new THREE.BoxGeometry(1.36, 0.24, 1.36), darkConcrete, 0, 0.72, 0);
      addMesh(new THREE.BoxGeometry(1.24, 0.08, 1.24), brushedTitanium, 0, 0.88, 0);
      const turretGroup = new THREE.Group();
      turretGroup.position.set(0, 1.06, 0);
      addMesh(new THREE.CylinderGeometry(0.52, 0.62, 0.42, 8), brushedTitanium, 0, 0, 0, turretGroup);
      for (const bx of [-0.21, 0.21]) {
        const pivot = new THREE.Group();
        pivot.position.set(bx, 0.16, 0.22);
        pivot.rotation.x = -0.34;
        const tube = addMesh(new THREE.CylinderGeometry(0.07, 0.095, 1.48, 10), gunmetalSteel, 0, 0, 0.68, pivot);
        tube.rotation.x = Math.PI / 2;
        addMesh(new THREE.CylinderGeometry(0.11, 0.11, 0.36, 8), brushedTitanium, 0, 0, 1.32, pivot).rotation.x = Math.PI / 2;
        addMesh(new THREE.BoxGeometry(0.04, 0.04, 1.12), neonGreen, 0, 0.09, 0.66, pivot, false);
        turretGroup.add(pivot);
      }
      blinkBeacons.push(addMesh(new THREE.OctahedronGeometry(0.08, 0), beaconRed, 0, 0.42, 0.1, turretGroup, false));
      group.add(turretGroup);
      group.userData.turret = turretGroup;
      break;
    }

    // 15. TANK OVERCLOCK PLANT — Imperial Triumphal Colonnade Avenue + Golden Sun-Arch
    case BuildingTypeId.TankOverclockPlant: {
      addFactionPlinth(1.94, 1.94, neonGreen);
      addMesh(new THREE.BoxGeometry(1.56, 0.06, 1.58), apronDeck, 0, 0.27, 0);
      for (const sx of [-0.7, 0.7]) {
        for (const cz of [-0.54, 0, 0.54]) {
          addImperialColumn(sx, 0.26, cz, 0.84, 0.072);
        }
        addMesh(new THREE.BoxGeometry(0.28, 0.14, 1.54), brushedTitanium, sx, 1.24, 0);
      }
      addMesh(new THREE.BoxGeometry(1.66, 0.18, 0.34), archConcrete, 0, 1.38, 0);
      const turboSpin = new THREE.Group();
      turboSpin.position.set(0, 0.96, 0);
      const tRing = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.045, 8, 22), brushedTitanium);
      tRing.rotation.x = Math.PI / 2;
      turboSpin.add(tRing, new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), neonGreen));
      group.add(turboSpin);
      group.userData.spinPart = turboSpin;
      group.userData.bobPart = turboSpin;
      group.userData.bobBaseY = 0.96;
      group.userData.bobAmp = 0.07;
      break;
    }

    // 16. TACTICAL RADAR & REPAIR DEPOT — Terraced Emerald Sanctum Pad + Art Deco Sun-Dish Spire
    case BuildingTypeId.TacticalRadarDepot: {
      addFactionPlinth(1.92, 1.92, neonGreen);
      addMesh(new THREE.BoxGeometry(1.06, 0.07, 0.96), apronDeck, -0.28, 0.27, 0.26);
      addMesh(new THREE.TorusGeometry(0.38, 0.036, 8, 20), neonGreen, -0.28, 0.32, 0.26, group, false).rotation.x = Math.PI / 2;
      // Stepped Art Deco sandstone & gold spire on rear-right
      addMesh(new THREE.BoxGeometry(0.86, 0.54, 0.86), archConcrete, 0.38, 0.52, -0.34);
      addMesh(new THREE.BoxGeometry(0.66, 0.42, 0.66), darkConcrete, 0.38, 0.98, -0.34);
      addMesh(new THREE.BoxGeometry(0.56, 0.12, 0.56), brushedTitanium, 0.38, 1.24, -0.34);
      const radarAssembly = new THREE.Group();
      radarAssembly.position.set(0.38, 1.62, -0.34);
      const dish = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.044, 8, 22), brushedTitanium);
      dish.rotation.x = Math.PI * 0.22;
      radarAssembly.add(dish, new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), neonGreen));
      group.add(radarAssembly);
      group.userData.spinPart = radarAssembly;
      const droneRing = new THREE.Group();
      droneRing.position.set(-0.28, 0.78, 0.26);
      const rt = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.028, 8, 20), neonGreen);
      rt.rotation.x = Math.PI / 2;
      droneRing.add(rt);
      group.add(droneRing);
      group.userData.counterSpinPart = droneRing;
      break;
    }

    // 17–22. CRYSTAL SYNDICATE 6 EXCLUSIVE SPECIAL RESEARCH BUILDINGS (Imperial Ziggurat & Art Deco Monuments)
    default: {
      addFactionPlinth(1.92, 1.92, neonGreen);
      if (typeId === BuildingTypeId.TitanQuantumVault) {
        // Stepped Gold-Crowned Imperial Treasury Vault + Rotating Shield Halo
        addMesh(new THREE.BoxGeometry(1.62, 0.42, 1.62), archConcrete, 0, 0.46, 0);
        addMesh(new THREE.BoxGeometry(1.24, 0.42, 1.24), darkConcrete, 0, 0.88, 0);
        addMesh(new THREE.SphereGeometry(0.54, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), brushedTitanium, 0, 1.08, 0);
        const halo = new THREE.Group();
        halo.position.set(0, 1.48, 0);
        const r = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.04, 8, 24), neonGreen);
        r.rotation.x = Math.PI / 2;
        halo.add(r);
        group.add(halo);
        group.userData.spinPart = halo;
      } else if (typeId === BuildingTypeId.TitanAiMainframe) {
        // Art Deco Stepped Golden Skyscraper Oracle Tower
        for (let i = 0; i < 3; i++) {
          const s = 1.48 - i * 0.34;
          addMesh(new THREE.BoxGeometry(s, 0.36, s), i % 2 === 0 ? archConcrete : curtainGlass, 0, 0.42 + i * 0.38, 0);
          addMesh(new THREE.BoxGeometry(s + 0.06, 0.06, s + 0.06), brushedTitanium, 0, 0.62 + i * 0.38, 0);
        }
        const holo = addMesh(new THREE.OctahedronGeometry(0.24, 0), neonGreen, 0, 1.84, 0, group, false);
        group.userData.spinPart = holo;
        group.userData.bobPart = holo;
        group.userData.bobBaseY = 1.84;
      } else if (typeId === BuildingTypeId.TitanCrystalConduit) {
        // Twin Egyptian Gold-Capped Obelisk Conduits + Spinning Emerald Astrolabe
        addMesh(new THREE.BoxGeometry(1.62, 0.32, 1.44), archConcrete, 0, 0.4, 0);
        for (const sx of [-0.52, 0.52]) {
          addMesh(new THREE.CylinderGeometry(0.14, 0.24, 1.42, 4), archConcrete, sx, 1.18, 0).rotation.y = Math.PI / 4;
          addMesh(new THREE.ConeGeometry(0.15, 0.28, 4), brushedTitanium, sx, 2.02, 0).rotation.y = Math.PI / 4;
        }
        const ring = new THREE.Group();
        ring.position.set(0, 1.38, 0);
        const t = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.04, 8, 22), neonGreen);
        t.rotation.x = Math.PI * 0.32;
        ring.add(t);
        group.add(ring);
        group.userData.spinPart = ring;
      } else if (typeId === BuildingTypeId.TitanParticleForge) {
        // Dual Classical Temple Rotundas Flanking a Suspended Emerald Sun-Core
        for (const sx of [-0.48, 0.48]) {
          addMesh(new THREE.CylinderGeometry(0.32, 0.38, 0.72, 12), archConcrete, sx, 0.62, 0);
          addMesh(new THREE.SphereGeometry(0.3, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), brushedTitanium, sx, 0.98, 0);
        }
        const core = addMesh(new THREE.OctahedronGeometry(0.26, 0), neonGreen, 0, 1.46, 0, group, false);
        group.userData.spinPart = core;
        group.userData.bobPart = core;
        group.userData.bobBaseY = 1.46;
      } else if (typeId === BuildingTypeId.TitanBioRegenSpire) {
        // Monumental Imperial Lotus Obelisk Spire + Jade Healing Sky Beam
        addMesh(new THREE.BoxGeometry(1.48, 0.36, 1.48), archConcrete, 0, 0.42, 0);
        addMesh(new THREE.CylinderGeometry(0.24, 0.48, 1.36, 8), brushedTitanium, 0, 1.28, 0);
        const crown = new THREE.Group();
        crown.position.set(0, 2.04, 0);
        const r = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.04, 8, 22), neonGreen);
        r.rotation.x = Math.PI / 2;
        crown.add(r, new THREE.Mesh(new THREE.OctahedronGeometry(0.2, 0), neonAmber));
        group.add(crown);
        group.userData.spinPart = crown;
        addVolumetricBeam(0.34, 0.16, 2.7, 2.85, pal.neonPrimary, 0.4);
      } else {
        // TitanTitanFoundry: Grand Monumental Triumphal Golden Portal Archway
        for (const sx of [-0.66, 0.66]) {
          addMesh(createTrapezoidBastionGeo(0.52, 0.38, 1.28, 1.44), archConcrete, sx, 0.26, 0);
          addMesh(new THREE.BoxGeometry(0.44, 0.1, 1.48), brushedTitanium, sx, 1.56, 0);
        }
        addMesh(new THREE.BoxGeometry(1.72, 0.24, 0.62), brushedTitanium, 0, 1.66, 0);
        const warp = new THREE.Group();
        warp.position.set(0, 1.06, 0);
        warp.add(new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.048, 8, 24), neonGreen));
        group.add(warp);
        group.userData.spinPart = warp;
      }
      for (const bx of [-0.72, 0.72]) {
        blinkBeacons.push(addMesh(new THREE.OctahedronGeometry(0.06, 0), neonAmber, bx, 0.8, 0.7, group, false));
      }
      break;
    }
  }
}
