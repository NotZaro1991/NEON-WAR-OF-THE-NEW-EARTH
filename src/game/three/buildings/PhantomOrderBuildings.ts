import * as THREE from 'three';
import { BuildingTypeId } from '../../data/buildingTemplates';
import {
  BuildingBuildContext,
  buildFactionFortifiedWallAndGate,
  createButtressTubeGeo,
  createPointedArchGeo,
  createStealthHexGeo,
} from './BuildingKit';

/**
 * VOID SYNDICATE (PhantomOrder) — Neo-Gothic Cyberpunk / Deconstructivist Stealth
 * Architectural references: Gothic Cathedrals (pointed lancet arches, flying buttresses, spires),
 * Daniel Libeskind angular shards, F-117 stealth faceted monoliths, floating inverted pyramids.
 */
export function buildPhantomOrderBuilding(typeId: BuildingTypeId, ctx: BuildingBuildContext): void {
  const {
    group,
    pal,
    archConcrete,
    darkConcrete,
    brushedTitanium,
    gunmetalSteel,
    teamAlloy,
    curtainGlass,
    apronDeck,
    waterBasinMat,
    neonTeam,
    neonGreen,
    neonCyan,
    neonViolet,
    beaconRed,
    blinkBeacons,
    addMesh,
    addFactionPlinth,
    addVolumetricBeam,
  } = ctx;

  switch (typeId) {
    // 1. COMMAND CORE — Neo-Gothic Obsidian Stealth Cathedral + Floating Inverted Pyramid
    case BuildingTypeId.CommandCore: {
      addFactionPlinth(1.94, 1.94, neonViolet);
      // Angular hexagonal obsidian nave + pointed gothic crossing arches
      addMesh(createStealthHexGeo(0.84, 0.84, 0.56), darkConcrete, 0, 0.22, 0);
      addMesh(createPointedArchGeo(0.74, 0.14, 1.18, 0.24), archConcrete, 0, 0.26, 0);
      const crossArch = addMesh(createPointedArchGeo(0.74, 0.14, 1.18, 0.24), archConcrete, 0, 0.26, 0);
      crossArch.rotation.y = Math.PI / 2;
      // 4 soaring Gothic flying buttresses rising to needle spires
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2 + Math.PI / 4;
        const buttress = createButtressTubeGeo(
          new THREE.Vector3(Math.cos(a) * 0.86, 0.34, Math.sin(a) * 0.86),
          new THREE.Vector3(Math.cos(a) * 0.62, 1.24, Math.sin(a) * 0.62),
          new THREE.Vector3(Math.cos(a) * 0.24, 1.88, Math.sin(a) * 0.24),
          0.055,
          12,
          4,
        );
        addMesh(buttress, brushedTitanium, 0, 0, 0);
        const spire = addMesh(new THREE.ConeGeometry(0.11, 0.68, 4), gunmetalSteel, Math.cos(a) * 0.68, 1.06, Math.sin(a) * 0.68);
        spire.rotation.y = Math.PI / 4;
      }
      // Levitating Inverted Obsidian Stealth Pyramid Crown
      const apex = new THREE.Group();
      apex.position.set(0, 1.96, 0);
      const invPyr = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.68, 4), brushedTitanium);
      invPyr.rotation.x = Math.PI;
      invPyr.rotation.y = Math.PI / 4;
      const runeRing = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.032, 6, 6), neonCyan);
      runeRing.rotation.x = Math.PI / 2;
      apex.add(invPyr, runeRing);
      group.add(apex);
      group.userData.spinPart = apex;
      group.userData.bobPart = apex;
      group.userData.bobBaseY = 1.96;
      group.userData.bobAmp = 0.1;
      addVolumetricBeam(0.28, 0.12, 2.5, 2.95, pal.neonPrimary, 0.36);
      break;
    }

    // 2. POWER REACTOR — Tri-Spire Dark Matter Obsidian Cage + Levitating Singularity Crystal
    case BuildingTypeId.PowerReactor: {
      addFactionPlinth(1.9, 1.9, neonCyan);
      addMesh(createStealthHexGeo(0.74, 0.74, 0.28), darkConcrete, 0, 0.22, 0);
      // 3 Tall razor-sharp triangular obsidian spires leaning inward like gothic claws
      for (let i = 0; i < 3; i++) {
        const a = (i * Math.PI * 2) / 3;
        const claw = addMesh(new THREE.ConeGeometry(0.24, 1.72, 3), archConcrete, Math.cos(a) * 0.56, 1.02, Math.sin(a) * 0.56);
        claw.rotation.y = -a;
        claw.rotation.z = Math.cos(a) * 0.2;
        claw.rotation.x = -Math.sin(a) * 0.2;
        const vein = addMesh(new THREE.ConeGeometry(0.06, 1.48, 3), neonCyan, Math.cos(a) * 0.44, 1.02, Math.sin(a) * 0.44, group, false);
        vein.rotation.z = Math.cos(a) * 0.2;
        vein.rotation.x = -Math.sin(a) * 0.2;
      }
      const orb = addMesh(new THREE.OctahedronGeometry(0.26, 0), neonCyan, 0, 1.36, 0, group, false);
      const turbineGroup = new THREE.Group();
      turbineGroup.position.set(0, 1.36, 0);
      const r1 = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.032, 6, 6), neonViolet);
      r1.rotation.x = Math.PI * 0.34;
      turbineGroup.add(r1);
      group.add(turbineGroup);

      const counterRingGroup = new THREE.Group();
      counterRingGroup.position.set(0, 1.36, 0);
      const r2 = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.026, 6, 6), neonCyan);
      r2.rotation.x = -Math.PI * 0.38;
      counterRingGroup.add(r2);
      group.add(counterRingGroup);

      group.userData.bobPart = orb;
      group.userData.bobBaseY = 1.36;
      group.userData.bobAmp = 0.09;
      group.userData.spinPart = turbineGroup;
      group.userData.counterSpinPart = counterRingGroup;
      group.userData.emitSteam = true;
      addVolumetricBeam(0.24, 0.1, 2.0, 2.2, pal.neonPrimary, 0.34);
      break;
    }

    // 3. CRYSTAL REFINERY — Pointed Lancet Siphon Cloister + Floating Extraction Prism
    case BuildingTypeId.CrystalRefinery: {
      addFactionPlinth(1.92, 1.92, neonViolet);
      addMesh(createStealthHexGeo(0.72, 0.44, 0.08), apronDeck, 0, 0.22, 0.42);
      // Angular rear gothic vault hall with twin razor crystal towers
      addMesh(createStealthHexGeo(0.8, 0.48, 0.62), darkConcrete, 0, 0.24, -0.34);
      for (const sx of [-0.52, 0.52]) {
        const tower = addMesh(new THREE.ConeGeometry(0.22, 1.34, 4), archConcrete, sx, 0.92, -0.36);
        tower.rotation.y = Math.PI / 4;
        addMesh(new THREE.OctahedronGeometry(0.11, 0), neonGreen, sx, 1.62, -0.36, group, false);
      }
      // Pointed gothic arch extending forward over harvester dock
      addMesh(createPointedArchGeo(0.68, 0.14, 1.16, 0.26), brushedTitanium, 0, 0.24, 0.32);
      const crusher = new THREE.Group();
      crusher.position.set(0, 0.78, 0.32);
      addMesh(new THREE.OctahedronGeometry(0.22, 0), neonGreen, 0, 0, 0, crusher, false);
      addMesh(new THREE.TorusGeometry(0.28, 0.028, 6, 6), neonCyan, 0, 0, 0, crusher, false).rotation.x = Math.PI / 2;
      group.add(crusher);
      group.userData.bobPart = crusher;
      group.userData.bobBaseY = 0.78;
      group.userData.bobAmp = 0.12;
      group.userData.emitSteam = true;
      break;
    }

    // 4. BARRACKS — Neo-Gothic Shadow Abbey + Twin Cathedral Bell-Spires
    case BuildingTypeId.Barracks: {
      addFactionPlinth(1.9, 1.9, neonViolet);
      // Pointed gothic cathedral nave
      addMesh(createPointedArchGeo(0.76, 0.22, 1.06, 1.38), darkConcrete, 0, 0.24, 0);
      addMesh(createPointedArchGeo(0.56, 0.12, 0.86, 1.44), curtainGlass, 0, 0.24, 0);
      // Twin towering gothic needle spires framing the front entrance
      for (const sx of [-0.62, 0.62]) {
        addMesh(new THREE.CylinderGeometry(0.14, 0.22, 0.92, 4), archConcrete, sx, 0.7, 0.42).rotation.y = Math.PI / 4;
        addMesh(new THREE.ConeGeometry(0.18, 0.68, 4), brushedTitanium, sx, 1.5, 0.42).rotation.y = Math.PI / 4;
      }
      const dish = new THREE.Group();
      dish.position.set(0, 1.44, -0.15);
      addMesh(new THREE.OctahedronGeometry(0.18, 0), neonCyan, 0, 0, 0, dish, false);
      addMesh(new THREE.TorusGeometry(0.32, 0.026, 6, 6), neonViolet, 0, 0, 0, dish, false).rotation.x = Math.PI * 0.35;
      group.add(dish);
      group.userData.spinPart = dish;
      break;
    }

    // 5. WAR FACTORY — Gothic Cathedral Vault Stealth Hangar + Phase-Blade Gantry
    case BuildingTypeId.WarFactory: {
      addFactionPlinth(1.94, 1.94, neonViolet);
      addMesh(new THREE.BoxGeometry(1.48, 0.06, 1.62), apronDeck, 0, 0.24, 0);
      // 4 soaring pointed gothic lancet portal arches forming a dramatic cloister vault
      for (const rz of [-0.6, -0.2, 0.2, 0.6]) {
        addMesh(createPointedArchGeo(0.86, 0.16, 1.38, 0.12), archConcrete, 0, 0.24, rz);
        addMesh(createPointedArchGeo(0.72, 0.05, 1.24, 0.06), neonViolet, 0, 0.24, rz, group, false);
      }
      // Sliding obsidian phase-fabricator blade
      const gantryBridge = new THREE.Group();
      gantryBridge.position.set(0, 0.94, 0);
      addMesh(new THREE.BoxGeometry(1.16, 0.08, 0.12), brushedTitanium, 0, 0, 0, gantryBridge);
      addMesh(new THREE.OctahedronGeometry(0.14, 0), neonCyan, 0, -0.08, 0, gantryBridge, false);
      group.add(gantryBridge);
      group.userData.slidePart = gantryBridge;
      group.userData.slideAxis = 'z';
      group.userData.slideRange = 0.46;
      break;
    }

    // 6. MECH ASSEMBLY — Tri-Needle Obsidian Stealth Cage + Triangular Holographic Scanner
    case BuildingTypeId.MechAssembly: {
      addFactionPlinth(1.92, 1.92, neonViolet);
      addMesh(createStealthHexGeo(0.76, 0.76, 0.2), darkConcrete, 0, 0.22, 0);
      // 3 towering razor-sharp triangular needle pylons
      for (let i = 0; i < 3; i++) {
        const a = (i * Math.PI * 2) / 3 + Math.PI / 6;
        const p = addMesh(new THREE.ConeGeometry(0.22, 1.88, 3), archConcrete, Math.cos(a) * 0.66, 1.16, Math.sin(a) * 0.66);
        p.rotation.y = -a;
        addMesh(new THREE.OctahedronGeometry(0.08, 0), neonCyan, Math.cos(a) * 0.66, 2.14, Math.sin(a) * 0.66, group, false);
      }
      const scanBar = new THREE.Group();
      scanBar.position.set(0, 1.08, 0);
      addMesh(new THREE.TorusGeometry(0.56, 0.036, 4, 3), neonCyan, 0, 0, 0, scanBar, false).rotation.x = Math.PI / 2;
      group.add(scanBar);
      group.userData.bobPart = scanBar;
      group.userData.bobBaseY = 1.08;
      group.userData.bobAmp = 0.42;
      break;
    }

    // 7. AIRFIELD — Angular Stealth Hex Flight Pad + Leaning Libeskind Shard Control Spire
    case BuildingTypeId.Airfield: {
      addFactionPlinth(1.94, 1.94, neonViolet);
      addMesh(createStealthHexGeo(0.84, 0.84, 0.07), apronDeck, 0, 0.23, 0);
      const runwayLights: THREE.MeshStandardMaterial[] = [];
      for (let i = 0; i < 4; i++) {
        const lm = new THREE.MeshStandardMaterial({
          color: pal.neonPrimary,
          emissive: pal.neonPrimary,
          emissiveIntensity: 1.25,
        });
        runwayLights.push(lm);
        addMesh(new THREE.ConeGeometry(0.09, 0.04, 3), lm, -0.22, 0.3, -0.58 + i * 0.38, group, false);
      }
      group.userData.runwayLights = runwayLights;
      // Dramatic tilted angular obsidian crystal-shard ATC tower
      const shard = addMesh(new THREE.ConeGeometry(0.32, 1.56, 4), darkConcrete, 0.52, 0.98, -0.2);
      shard.rotation.z = 0.24;
      shard.rotation.y = Math.PI / 4;
      const visor = addMesh(new THREE.ConeGeometry(0.24, 0.44, 4), curtainGlass, 0.44, 1.22, -0.2);
      visor.rotation.z = 0.24;
      visor.rotation.y = Math.PI / 4;
      const radar = new THREE.Group();
      radar.position.set(0.32, 1.78, -0.2);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.026, 4, 6), neonCyan);
      ring.rotation.x = Math.PI * 0.35;
      radar.add(ring, new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), neonViolet));
      group.add(radar);
      group.userData.spinPart = radar;
      break;
    }

    // 8. DRONE HANGAR — Jagged Inverted-Crown Obsidian Launch Dais + Razor Phantom Drone
    case BuildingTypeId.DroneHangar: {
      addFactionPlinth(1.9, 1.9, neonViolet);
      addMesh(createStealthHexGeo(0.78, 0.78, 0.28), darkConcrete, 0, 0.22, 0);
      // 4 outward-pointing gothic obsidian dagger blades
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2 + Math.PI / 4;
        const blade = addMesh(new THREE.ConeGeometry(0.18, 0.92, 3), brushedTitanium, Math.cos(a) * 0.64, 0.68, Math.sin(a) * 0.64);
        blade.rotation.z = -Math.cos(a) * 0.45;
        blade.rotation.x = Math.sin(a) * 0.45;
      }
      const idleDrone = new THREE.Group();
      idleDrone.position.set(0, 1.24, 0);
      const dBody = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.56, 3), brushedTitanium);
      dBody.rotation.x = Math.PI / 2;
      const dGlow = new THREE.Mesh(new THREE.OctahedronGeometry(0.12, 0), neonCyan);
      idleDrone.add(dBody, dGlow);
      group.add(idleDrone);
      group.userData.bobPart = idleDrone;
      group.userData.bobBaseY = 1.24;
      group.userData.bobAmp = 0.12;
      group.userData.counterSpinPart = idleDrone;
      const dish = addMesh(new THREE.ConeGeometry(0.09, 0.62, 4), gunmetalSteel, 0.62, 0.84, -0.56);
      group.userData.spinPart = dish;
      break;
    }

    // 9. NAVAL SHIPYARD — Gothic Pointed-Arch Obsidian Cloister Drydock
    case BuildingTypeId.NavalShipyard: {
      addFactionPlinth(1.96, 1.96, neonViolet);
      addMesh(new THREE.BoxGeometry(1.18, 0.08, 1.66), waterBasinMat, 0, 0.25, 0);
      for (const sx of [-0.72, 0.72]) {
        addMesh(createStealthHexGeo(0.22, 0.84, 0.5), darkConcrete, sx, 0.22, 0);
      }
      // 3 soaring pointed cathedral arches spanning across the violet caustic harbor
      for (const az of [-0.52, 0, 0.52]) {
        addMesh(createPointedArchGeo(0.88, 0.14, 1.32, 0.12), brushedTitanium, 0, 0.22, az);
      }
      const craneArms: THREE.Object3D[] = [];
      for (const [cx, cz] of [[-0.68, -0.35], [0.68, 0.35]]) {
        const arm = new THREE.Group();
        arm.position.set(cx, 0.94, cz);
        const needle = addMesh(new THREE.ConeGeometry(0.08, 0.68, 3), brushedTitanium, cx < 0 ? 0.28 : -0.28, 0.1, 0, arm);
        needle.rotation.z = cx < 0 ? -Math.PI / 2 : Math.PI / 2;
        group.add(arm);
        craneArms.push(arm);
      }
      group.userData.craneArms = craneArms;
      break;
    }

    // 10. RESEARCH LAB — Levitating Inverted Obsidian Pyramid Sanctuary
    case BuildingTypeId.ResearchLab: {
      addFactionPlinth(1.9, 1.9, neonCyan);
      addMesh(createStealthHexGeo(0.84, 0.84, 0.38), darkConcrete, 0, 0.22, 0);
      // 4 angled gothic prism buttress needles pointing inward
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2;
        const p = addMesh(new THREE.ConeGeometry(0.16, 1.06, 4), archConcrete, Math.cos(a) * 0.64, 0.78, Math.sin(a) * 0.64);
        p.rotation.z = Math.cos(a) * 0.24;
        p.rotation.x = -Math.sin(a) * 0.24;
      }
      const orb = new THREE.Group();
      orb.position.set(0, 1.46, 0);
      const inv = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.62, 4), brushedTitanium);
      inv.rotation.x = Math.PI;
      const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), neonCyan);
      core.position.y = 0.22;
      orb.add(inv, core);
      group.add(orb);
      const ringGroup = new THREE.Group();
      ringGroup.position.set(0, 1.46, 0);
      const r1 = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.032, 4, 6), neonViolet);
      r1.rotation.x = Math.PI * 0.36;
      ringGroup.add(r1);
      group.add(ringGroup);
      group.userData.spinPart = orb;
      group.userData.bobPart = orb;
      group.userData.bobBaseY = 1.46;
      group.userData.bobAmp = 0.09;
      group.userData.counterSpinPart = ringGroup;
      break;
    }

    // 11. DEFENSE TOWER — Tall Faceted Obsidian Obelisk of Light Spire
    case BuildingTypeId.DefenseTower: {
      addFactionPlinth(1.12, 1.12, neonCyan);
      const obelisk = addMesh(new THREE.CylinderGeometry(0.16, 0.38, 1.24, 4), darkConcrete, 0, 0.82, 0);
      obelisk.rotation.y = Math.PI / 4;
      const turret = new THREE.Group();
      turret.position.set(0, 1.48, 0);
      // Twin-fang gothic prism emitter crystal
      for (const sx of [-0.14, 0.14]) {
        const fang = addMesh(new THREE.ConeGeometry(0.08, 0.56, 3), brushedTitanium, sx, 0.14, 0.16, turret);
        fang.rotation.x = 0.36;
      }
      addMesh(new THREE.OctahedronGeometry(0.16, 0), neonCyan, 0, 0.12, 0.24, turret, false);
      group.add(turret);
      group.userData.turret = turret;
      break;
    }

    // 12. SUPERWEAPON — Grand Cathedral Void-Rift Singularity Portal Spire
    case BuildingTypeId.Superweapon: {
      addFactionPlinth(1.96, 1.96, neonCyan);
      addMesh(createStealthHexGeo(0.88, 0.88, 0.42), darkConcrete, 0, 0.22, 0);
      // 4 soaring curved gothic obsidian scythe blades reaching skyward
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2;
        const scythe = createButtressTubeGeo(
          new THREE.Vector3(Math.cos(a) * 0.84, 0.44, Math.sin(a) * 0.84),
          new THREE.Vector3(Math.cos(a) * 0.92, 1.48, Math.sin(a) * 0.92),
          new THREE.Vector3(Math.cos(a) * 0.28, 2.38, Math.sin(a) * 0.28),
          0.08,
          12,
          4,
        );
        addMesh(scythe, archConcrete, 0, 0, 0);
      }
      const ionCore = addMesh(new THREE.OctahedronGeometry(0.3, 0), neonCyan, 0, 1.88, 0, group, false);
      const accelGroup = new THREE.Group();
      accelGroup.position.set(0, 1.88, 0);
      const r1 = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.044, 4, 6), neonViolet);
      const r2 = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.032, 4, 6), neonCyan);
      r2.rotation.y = Math.PI / 2;
      accelGroup.add(r1, r2);
      group.add(accelGroup);
      group.userData.spinPart = ionCore;
      group.userData.bobPart = ionCore;
      group.userData.bobBaseY = 1.88;
      group.userData.bobAmp = 0.12;
      group.userData.counterSpinPart = accelGroup;
      addVolumetricBeam(0.44, 0.16, 3.3, 3.35, pal.neonPrimary, 0.46);
      break;
    }

    // 13. FORTIFIED WALL & 3-TILE AUTOMATIC GATE
    case BuildingTypeId.FortifiedWall: {
      buildFactionFortifiedWallAndGate(ctx);
      break;
    }

    // 14. ARTILLERY TURRET — Faceted Hexagonal Stealth Siege Lance Battery
    case BuildingTypeId.ArtilleryTurret: {
      addFactionPlinth(1.92, 1.92, neonViolet);
      addMesh(createStealthHexGeo(0.86, 0.86, 0.48), darkConcrete, 0, 0.22, 0);
      const turretGroup = new THREE.Group();
      turretGroup.position.set(0, 0.88, 0);
      addMesh(createStealthHexGeo(0.58, 0.68, 0.4), archConcrete, 0, -0.1, 0, turretGroup);
      for (const bx of [-0.18, 0.18]) {
        const pivot = new THREE.Group();
        pivot.position.set(bx, 0.18, 0.2);
        pivot.rotation.x = -0.35;
        const lance = addMesh(new THREE.ConeGeometry(0.1, 1.56, 4), brushedTitanium, 0, 0, 0.72, pivot);
        lance.rotation.x = Math.PI / 2;
        addMesh(new THREE.BoxGeometry(0.035, 0.04, 1.24), neonCyan, 0, 0.08, 0.62, pivot, false);
        turretGroup.add(pivot);
      }
      blinkBeacons.push(addMesh(new THREE.OctahedronGeometry(0.08, 0), beaconRed, 0, 0.46, 0.1, turretGroup, false));
      group.add(turretGroup);
      group.userData.turret = turretGroup;
      break;
    }

    // 15. TANK OVERCLOCK PLANT — Gothic Lancet Phase-Weaving Cloister
    case BuildingTypeId.TankOverclockPlant: {
      addFactionPlinth(1.94, 1.94, neonViolet);
      addMesh(new THREE.BoxGeometry(1.5, 0.06, 1.56), apronDeck, 0, 0.24, 0);
      for (const gz of [-0.52, 0, 0.52]) {
        addMesh(createPointedArchGeo(0.82, 0.14, 1.38, 0.12), brushedTitanium, 0, 0.22, gz);
      }
      const turboSpin = new THREE.Group();
      turboSpin.position.set(0, 0.96, 0);
      const tRing = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.036, 4, 6), neonViolet);
      tRing.rotation.x = Math.PI / 2;
      turboSpin.add(tRing, new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), neonCyan));
      group.add(turboSpin);
      group.userData.spinPart = turboSpin;
      group.userData.bobPart = turboSpin;
      group.userData.bobBaseY = 0.96;
      group.userData.bobAmp = 0.08;
      break;
    }

    // 16. TACTICAL RADAR & REPAIR DEPOT — Hexagonal Phase-Repair Sigil + Leaning Needle Spire
    case BuildingTypeId.TacticalRadarDepot: {
      addFactionPlinth(1.9, 1.9, neonViolet);
      addMesh(createStealthHexGeo(0.54, 0.54, 0.07), apronDeck, -0.28, 0.23, 0.24);
      addMesh(new THREE.TorusGeometry(0.42, 0.032, 4, 6), neonGreen, -0.28, 0.31, 0.24, group, false).rotation.x = Math.PI / 2;
      const spire = addMesh(new THREE.ConeGeometry(0.32, 1.44, 4), darkConcrete, 0.42, 0.94, -0.36);
      spire.rotation.y = Math.PI / 4;
      const radarAssembly = new THREE.Group();
      radarAssembly.position.set(0.42, 1.74, -0.36);
      const r1 = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.03, 4, 6), neonCyan);
      r1.rotation.x = Math.PI * 0.26;
      radarAssembly.add(r1, new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), neonViolet));
      group.add(radarAssembly);
      group.userData.spinPart = radarAssembly;
      const droneRing = new THREE.Group();
      droneRing.position.set(-0.28, 0.78, 0.24);
      const rt = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.026, 4, 6), neonGreen);
      rt.rotation.x = Math.PI / 2;
      droneRing.add(rt);
      group.add(droneRing);
      group.userData.counterSpinPart = droneRing;
      break;
    }

    // 17–22. PHANTOM ORDER 6 EXCLUSIVE SPECIAL RESEARCH BUILDINGS (Neo-Gothic Stealth Monoliths)
    default: {
      addFactionPlinth(1.92, 1.92, neonCyan);
      if (typeId === BuildingTypeId.VoidCloakMatrix) {
        // Faceted Stealth Prism Cage with Floating Diamond Cloak Emitter
        addMesh(createStealthHexGeo(0.84, 0.84, 0.36), darkConcrete, 0, 0.22, 0);
        for (let i = 0; i < 4; i++) {
          const a = (i * Math.PI) / 2 + Math.PI / 4;
          addMesh(new THREE.ConeGeometry(0.14, 1.24, 3), brushedTitanium, Math.cos(a) * 0.62, 0.88, Math.sin(a) * 0.62);
        }
        const halo = new THREE.Group();
        halo.position.set(0, 1.28, 0);
        const r = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.036, 4, 6), neonCyan);
        r.rotation.x = Math.PI / 2;
        halo.add(r, new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), neonViolet));
        group.add(halo);
        group.userData.spinPart = halo;
      } else if (typeId === BuildingTypeId.VoidEmpRelay) {
        // Twin Leaning Gothic Dagger Pylons Arcing Ultraviolet Energy
        addMesh(createStealthHexGeo(0.8, 0.76, 0.32), darkConcrete, 0, 0.22, 0);
        for (const sx of [-0.52, 0.52]) {
          const d = addMesh(new THREE.ConeGeometry(0.2, 1.66, 4), archConcrete, sx, 1.06, 0);
          d.rotation.z = sx > 0 ? 0.24 : -0.24;
        }
        const ring = new THREE.Group();
        ring.position.set(0, 1.46, 0);
        const t = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.036, 4, 6), neonCyan);
        t.rotation.x = Math.PI * 0.32;
        ring.add(t);
        group.add(ring);
        group.userData.spinPart = ring;
      } else if (typeId === BuildingTypeId.VoidDarkReactor) {
        // Dual Inverted Obsidian Cones Flanking a Singularity Core
        addMesh(createStealthHexGeo(0.84, 0.76, 0.34), darkConcrete, 0, 0.22, 0);
        for (const sx of [-0.46, 0.46]) {
          const c = addMesh(new THREE.ConeGeometry(0.28, 0.96, 4), brushedTitanium, sx, 1.04, 0);
          c.rotation.x = Math.PI;
        }
        const core = addMesh(new THREE.OctahedronGeometry(0.26, 0), neonCyan, 0, 1.38, 0, group, false);
        group.userData.spinPart = core;
        group.userData.bobPart = core;
        group.userData.bobBaseY = 1.38;
      } else if (typeId === BuildingTypeId.VoidWarpFactory) {
        // Soaring Double Pointed Lancet Warp Gate Portal
        addMesh(createPointedArchGeo(0.86, 0.18, 1.72, 0.22), archConcrete, 0, 0.22, -0.24);
        addMesh(createPointedArchGeo(0.86, 0.18, 1.72, 0.22), archConcrete, 0, 0.22, 0.24);
        const warp = new THREE.Group();
        warp.position.set(0, 1.06, 0);
        warp.add(new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.044, 4, 6), neonCyan));
        group.add(warp);
        group.userData.spinPart = warp;
      } else if (typeId === BuildingTypeId.VoidNeuralNexus) {
        // Stepped Hexagonal Obsidian Cathedral Spire + Floating Mind-Prism
        for (let i = 0; i < 3; i++) {
          const r = 0.78 - i * 0.18;
          addMesh(createStealthHexGeo(r, r, 0.32), i % 2 === 0 ? darkConcrete : archConcrete, 0, 0.22 + i * 0.34, 0);
        }
        const holo = addMesh(new THREE.IcosahedronGeometry(0.24, 0), neonCyan, 0, 1.66, 0, group, false);
        group.userData.spinPart = holo;
        group.userData.bobPart = holo;
        group.userData.bobBaseY = 1.66;
      } else {
        // VoidPhaseSiphon: Tall 4-Sided Needle Obelisk with Ultraviolet Sky Beam
        addMesh(new THREE.CylinderGeometry(0.22, 0.68, 1.68, 4), darkConcrete, 0, 1.08, 0).rotation.y = Math.PI / 4;
        const crown = new THREE.Group();
        crown.position.set(0, 2.04, 0);
        const r = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.036, 4, 6), neonCyan);
        r.rotation.x = Math.PI / 2;
        crown.add(r, new THREE.Mesh(new THREE.OctahedronGeometry(0.2, 0), neonViolet));
        group.add(crown);
        group.userData.spinPart = crown;
        addVolumetricBeam(0.32, 0.14, 2.7, 2.85, pal.neonPrimary, 0.4);
      }
      for (const bx of [-0.72, 0.72]) {
        blinkBeacons.push(addMesh(new THREE.OctahedronGeometry(0.06, 0), neonCyan, bx, 0.78, 0.68, group, false));
      }
      break;
    }
  }
}
