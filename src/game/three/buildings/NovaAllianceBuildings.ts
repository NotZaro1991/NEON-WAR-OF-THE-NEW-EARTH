import * as THREE from 'three';
import { BuildingTypeId } from '../../data/buildingTemplates';
import {
  BuildingBuildContext,
  buildFactionFortifiedWallAndGate,
  createButtressTubeGeo,
  createChamferedSlabGeo,
  createVaultArchGeo,
} from './BuildingKit';

/**
 * NEO CORPS (NovaAlliance) — Parametric High-Tech / Aerospace Modernism
 * Architectural references: Zaha Hadid sweeping shells, Santiago Calatrava parabolic ribs,
 * Norman Foster geodesic glass domes, cantilevered circular aerospace decks.
 */
export function buildNovaAllianceBuilding(typeId: BuildingTypeId, ctx: BuildingBuildContext): void {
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

  switch (typeId) {
    // 1. COMMAND CORE — Circular Aerospace Rotunda + 4 Sweeping Calatrava Wing Ribs + Sky Halo
    case BuildingTypeId.CommandCore: {
      addFactionPlinth(1.94, 1.94, neonTeam);
      // Circular tiered glazed command rotunda
      addMesh(new THREE.CylinderGeometry(0.84, 0.9, 0.26, 20), archConcrete, 0, 0.34, 0);
      addMesh(new THREE.CylinderGeometry(0.76, 0.78, 0.36, 20), curtainGlass, 0, 0.64, 0);
      // Wide cantilevered aerospace wing-disc roof overhang
      addMesh(new THREE.CylinderGeometry(0.92, 0.74, 0.1, 20), brushedTitanium, 0, 0.86, 0);
      addMesh(new THREE.TorusGeometry(0.88, 0.028, 8, 28), neonCyan, 0, 0.84, 0, group, false).rotation.x = Math.PI / 2;
      // Upper glazed aerospace bridge dome
      addMesh(new THREE.SphereGeometry(0.54, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.52), domeGlass, 0, 0.9, 0);
      // 4 soaring parabolic Calatrava wing buttresses curving up to an orbital halo
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2;
        const rib = createButtressTubeGeo(
          new THREE.Vector3(Math.cos(a) * 0.86, 0.24, Math.sin(a) * 0.86),
          new THREE.Vector3(Math.cos(a) * 0.68, 1.38, Math.sin(a) * 0.68),
          new THREE.Vector3(Math.cos(a) * 0.36, 1.98, Math.sin(a) * 0.36),
          0.055,
          14,
          8,
        );
        addMesh(rib, brushedTitanium, 0, 0, 0);
        const glow = createButtressTubeGeo(
          new THREE.Vector3(Math.cos(a) * 0.82, 0.3, Math.sin(a) * 0.82),
          new THREE.Vector3(Math.cos(a) * 0.64, 1.36, Math.sin(a) * 0.64),
          new THREE.Vector3(Math.cos(a) * 0.34, 1.94, Math.sin(a) * 0.34),
          0.018,
          12,
          5,
        );
        addMesh(glow, neonCyan, 0, 0, 0, group, false);
      }
      // Floating holographic command gyroscope
      const apex = new THREE.Group();
      apex.position.set(0, 1.98, 0);
      const r1 = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.032, 8, 24), neonCyan);
      r1.rotation.x = Math.PI / 2;
      const r2 = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.022, 8, 20), neonTeam);
      r2.rotation.x = Math.PI * 0.35;
      apex.add(r1, r2, new THREE.Mesh(new THREE.IcosahedronGeometry(0.14, 0), neonCyan));
      group.add(apex);
      group.userData.spinPart = apex;
      group.userData.bobPart = apex;
      group.userData.bobBaseY = 1.98;
      group.userData.bobAmp = 0.08;
      addVolumetricBeam(0.32, 0.14, 2.4, 2.9, pal.neonPrimary, 0.34);
      break;
    }

    // 2. POWER REACTOR — Circular Tokamak Fusion Torus + Crystal Containment Dome
    case BuildingTypeId.PowerReactor: {
      addFactionPlinth(1.9, 1.9, neonCyan);
      // 6 sleek radial white-ceramic aerospace support struts
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        const strut = addMesh(new THREE.BoxGeometry(0.14, 0.56, 0.36), archConcrete, Math.cos(a) * 0.68, 0.48, Math.sin(a) * 0.68);
        strut.rotation.y = -a + Math.PI / 2;
        strut.rotation.x = 0.24;
      }
      // Horizontal Tokamak Fusion Torus Ring suspended above plinth
      const tokamak = addMesh(new THREE.TorusGeometry(0.62, 0.19, 12, 28), brushedTitanium, 0, 0.72, 0);
      tokamak.rotation.x = Math.PI / 2;
      const glowRing = addMesh(new THREE.TorusGeometry(0.62, 0.055, 8, 28), neonCyan, 0, 0.9, 0, group, false);
      glowRing.rotation.x = Math.PI / 2;
      // Transparent dome over fusion core
      addMesh(new THREE.SphereGeometry(0.46, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), domeGlass, 0, 0.86, 0);

      const turbineGroup = new THREE.Group();
      turbineGroup.position.set(0, 1.12, 0);
      const tRing = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.032, 8, 24), neonCyan);
      tRing.rotation.x = Math.PI * 0.28;
      turbineGroup.add(tRing);
      group.add(turbineGroup);

      const counterRingGroup = new THREE.Group();
      counterRingGroup.position.set(0, 1.12, 0);
      const cRing = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.026, 8, 22), neonTeam);
      cRing.rotation.x = -Math.PI * 0.32;
      counterRingGroup.add(cRing);
      group.add(counterRingGroup);

      const orb = addMesh(new THREE.OctahedronGeometry(0.22, 1), neonCyan, 0, 1.18, 0, group, false);
      group.userData.bobPart = orb;
      group.userData.bobBaseY = 1.18;
      group.userData.bobAmp = 0.07;
      group.userData.spinPart = turbineGroup;
      group.userData.counterSpinPart = counterRingGroup;
      group.userData.emitSteam = true;
      addVolumetricBeam(0.24, 0.1, 1.9, 2.1, pal.neonPrimary, 0.3);
      break;
    }

    // 3. CRYSTAL REFINERY — 3 Radial Glass Mineral Silos + Cantilevered Plasma Extractor Wing
    case BuildingTypeId.CrystalRefinery: {
      addFactionPlinth(1.92, 1.92, neonGreen);
      addMesh(new THREE.BoxGeometry(1.5, 0.06, 0.78), apronDeck, 0, 0.24, 0.44);
      // 3 Sleek cylindrical glass & titanium mineral storage silos arranged in a sweeping arc
      for (const [sx, sz] of [[-0.54, -0.34], [0, -0.5], [0.54, -0.34]]) {
        addMesh(new THREE.CylinderGeometry(0.23, 0.26, 0.82, 14), curtainGlass, sx, 0.64, sz);
        addMesh(new THREE.CylinderGeometry(0.25, 0.25, 0.1, 14), brushedTitanium, sx, 1.06, sz);
        addMesh(new THREE.TorusGeometry(0.26, 0.025, 6, 18), neonGreen, sx, 0.74, sz, group, false).rotation.x = Math.PI / 2;
      }
      // Swept curved white aerospace extractor canopy extending over harvester dock
      const arc = createButtressTubeGeo(
        new THREE.Vector3(-0.6, 0.96, -0.2),
        new THREE.Vector3(0, 1.56, 0.14),
        new THREE.Vector3(0.6, 0.96, -0.2),
        0.075,
        14,
        8,
      );
      addMesh(arc, archConcrete, 0, 0, 0);
      // Reciprocating crystalline laser-refining piston
      const crusher = new THREE.Group();
      crusher.position.set(0, 0.78, 0.34);
      addMesh(new THREE.CylinderGeometry(0.18, 0.12, 0.32, 12), brushedTitanium, 0, 0, 0, crusher);
      addMesh(new THREE.TorusGeometry(0.22, 0.03, 6, 18), neonGreen, 0, -0.1, 0, crusher, false).rotation.x = Math.PI / 2;
      group.add(crusher);
      group.userData.bobPart = crusher;
      group.userData.bobBaseY = 0.78;
      group.userData.bobAmp = 0.12;
      group.userData.emitSteam = true;
      break;
    }

    // 4. BARRACKS — Curved Parabolic Shell Drop-Pod Pavilion
    case BuildingTypeId.Barracks: {
      addFactionPlinth(1.88, 1.88, neonTeam);
      // Sweeping parabolic shell vault (Calatrava train-station aesthetic)
      addMesh(createVaultArchGeo(0.82, 0.7, 1.48, 0.12), archConcrete, 0, 0.22, 0);
      addMesh(createVaultArchGeo(0.7, 0.62, 1.32, 0.1), curtainGlass, 0, 0.22, 0);
      // 3 external white aero-ribs over the shell
      for (const rz of [-0.52, 0, 0.52]) {
        addMesh(createVaultArchGeo(0.88, 0.8, 0.09, 0.12), brushedTitanium, 0, 0.22, rz);
      }
      // Twin illuminated drop-pod deployment cylinders at front corners
      for (const sx of [-0.56, 0.56]) {
        addMesh(new THREE.CylinderGeometry(0.18, 0.2, 0.42, 12), teamAlloy, sx, 0.44, 0.62);
        addMesh(new THREE.TorusGeometry(0.19, 0.024, 6, 16), neonCyan, sx, 0.64, 0.62, group, false).rotation.x = Math.PI / 2;
      }
      // Rooftop rotating sleek parabolic comms dish
      const dish = new THREE.Group();
      dish.position.set(0, 1.24, -0.15);
      const cup = new THREE.Mesh(new THREE.SphereGeometry(0.26, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.45), brushedTitanium);
      cup.rotation.x = -Math.PI * 0.65;
      dish.add(cup, new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.04, 0.26, 8), neonCyan));
      group.add(dish);
      group.userData.spinPart = dish;
      break;
    }

    // 5. WAR FACTORY — White Parabolic Aero-Ribbed Vehicle Hangar + Precision Laser Gantry
    case BuildingTypeId.WarFactory: {
      addFactionPlinth(1.94, 1.94, neonCyan);
      addMesh(new THREE.BoxGeometry(1.56, 0.06, 1.62), apronDeck, 0, 0.24, 0);
      // Curved glazed aerodynamic side wings
      for (const sx of [-0.68, 0.68]) {
        addMesh(createChamferedSlabGeo(0.36, 1.56, 0.56, 0.12, 0.02), archConcrete, sx, 0.22, 0);
        addMesh(new THREE.BoxGeometry(0.1, 0.34, 1.34), curtainGlass, sx * 0.78, 0.5, 0);
      }
      // 4 sweeping Calatrava white parabolic hangar ribs spanning over vehicle bay
      for (const rz of [-0.6, -0.2, 0.2, 0.6]) {
        addMesh(createVaultArchGeo(0.86, 0.74, 0.1, 0.34), brushedTitanium, 0, 0.22, rz);
      }
      addMesh(createVaultArchGeo(0.76, 0.71, 1.18, 0.34), domeGlass, 0, 0.22, 0);
      // Sliding precision laser-assembler gantry bridge
      const gantryBridge = new THREE.Group();
      gantryBridge.position.set(0, 0.88, 0);
      addMesh(new THREE.BoxGeometry(1.26, 0.09, 0.14), teamAlloy, 0, 0, 0, gantryBridge);
      addMesh(new THREE.BoxGeometry(1.18, 0.04, 0.05), neonCyan, 0, -0.06, 0, gantryBridge, false);
      group.add(gantryBridge);
      group.userData.slidePart = gantryBridge;
      group.userData.slideAxis = 'z';
      group.userData.slideRange = 0.44;
      break;
    }

    // 6. MECH ASSEMBLY — Cylindrical Panoramic Glass Exo-Tower + Helical White Ribs
    case BuildingTypeId.MechAssembly: {
      addFactionPlinth(1.9, 1.9, neonCyan);
      // Tall open-glass cylindrical mech cradle
      addMesh(new THREE.CylinderGeometry(0.68, 0.74, 0.22, 16), archConcrete, 0, 0.32, 0);
      addMesh(new THREE.CylinderGeometry(0.56, 0.6, 1.24, 16, 1, true), domeGlass, 0, 1.04, 0);
      addMesh(new THREE.TorusGeometry(0.62, 0.055, 8, 24), brushedTitanium, 0, 1.66, 0).rotation.x = Math.PI / 2;
      // 4 sweeping curved aero-buttresses framing the glass cylinder
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2 + Math.PI / 4;
        const rib = createButtressTubeGeo(
          new THREE.Vector3(Math.cos(a) * 0.82, 0.26, Math.sin(a) * 0.82),
          new THREE.Vector3(Math.cos(a) * 0.72, 1.1, Math.sin(a) * 0.72),
          new THREE.Vector3(Math.cos(a) * 0.56, 1.72, Math.sin(a) * 0.56),
          0.055,
          12,
          6,
        );
        addMesh(rib, archConcrete, 0, 0, 0);
      }
      // Reciprocating circular holographic exo-frame scan ring
      const scanBar = new THREE.Group();
      scanBar.position.set(0, 1.04, 0);
      addMesh(new THREE.TorusGeometry(0.58, 0.036, 8, 24), neonCyan, 0, 0, 0, scanBar, false).rotation.x = Math.PI / 2;
      group.add(scanBar);
      group.userData.bobPart = scanBar;
      group.userData.bobBaseY = 1.04;
      group.userData.bobAmp = 0.42;
      break;
    }

    // 7. AIRFIELD — Cantilevered Swept-Wing Aerospace Control Tower + Dual Circular VTOL Pads
    case BuildingTypeId.Airfield: {
      addFactionPlinth(1.94, 1.94, neonCyan);
      addMesh(new THREE.BoxGeometry(1.66, 0.05, 1.66), apronDeck, 0, 0.23, 0);
      // Twin illuminated circular VTOL aerospace landing rings
      const runwayLights: THREE.MeshStandardMaterial[] = [];
      for (const lz of [-0.42, 0.42]) {
        const padRing = new THREE.MeshStandardMaterial({
          color: pal.neonPrimary,
          emissive: pal.neonPrimary,
          emissiveIntensity: 1.15,
        });
        runwayLights.push(padRing);
        addMesh(new THREE.TorusGeometry(0.32, 0.025, 6, 22), padRing, -0.28, 0.27, lz, group, false).rotation.x = Math.PI / 2;
      }
      group.userData.runwayLights = runwayLights;
      // Sleek forward-cantilevered white glass ATC tower on right flank
      const stem = addMesh(new THREE.BoxGeometry(0.28, 1.08, 0.42), archConcrete, 0.56, 0.74, -0.2);
      stem.rotation.z = 0.16;
      addMesh(new THREE.CylinderGeometry(0.36, 0.24, 0.28, 12), curtainGlass, 0.48, 1.28, -0.2);
      addMesh(new THREE.CylinderGeometry(0.42, 0.36, 0.08, 12), brushedTitanium, 0.48, 1.44, -0.2);
      // Rotating AESA radome bar
      const radar = new THREE.Group();
      radar.position.set(0.48, 1.6, -0.2);
      addMesh(new THREE.BoxGeometry(0.56, 0.08, 0.09), brushedTitanium, 0, 0, 0, radar);
      addMesh(new THREE.BoxGeometry(0.5, 0.04, 0.11), neonCyan, 0, 0, 0, radar, false);
      group.add(radar);
      group.userData.spinPart = radar;
      break;
    }

    // 8. DRONE HANGAR — Circular Lotus Petal Aero-Launch Pavilion
    case BuildingTypeId.DroneHangar: {
      addFactionPlinth(1.88, 1.88, neonCyan);
      addMesh(new THREE.CylinderGeometry(0.76, 0.84, 0.22, 16), archConcrete, 0, 0.32, 0);
      addMesh(new THREE.TorusGeometry(0.66, 0.032, 6, 24), neonCyan, 0, 0.45, 0, group, false).rotation.x = Math.PI / 2;
      // 4 outward-swept aerodynamic lotus canopy wings
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2 + Math.PI / 4;
        const wing = addMesh(new THREE.BoxGeometry(0.46, 0.08, 0.72), brushedTitanium, Math.cos(a) * 0.58, 0.74, Math.sin(a) * 0.58);
        wing.rotation.y = -a + Math.PI / 2;
        wing.rotation.x = -0.44;
      }
      // Hovering sleek aerospace quad-wing drone
      const idleDrone = new THREE.Group();
      idleDrone.position.set(0, 1.18, 0);
      addMesh(new THREE.SphereGeometry(0.16, 12, 8), brushedTitanium, 0, 0, 0, idleDrone);
      addMesh(new THREE.TorusGeometry(0.32, 0.028, 6, 20), neonCyan, 0, 0, 0, idleDrone, false).rotation.x = Math.PI / 2;
      group.add(idleDrone);
      group.userData.bobPart = idleDrone;
      group.userData.bobBaseY = 1.18;
      group.userData.bobAmp = 0.12;
      group.userData.counterSpinPart = idleDrone;
      const dish = addMesh(new THREE.CylinderGeometry(0.03, 0.05, 0.44, 8), gunmetalSteel, 0.62, 0.76, -0.58);
      group.userData.spinPart = dish;
      break;
    }

    // 9. NAVAL SHIPYARD — Twin Parabolic Suspension-Arch White Marina Drydock
    case BuildingTypeId.NavalShipyard: {
      addFactionPlinth(1.96, 1.96, neonCyan);
      addMesh(new THREE.BoxGeometry(1.22, 0.08, 1.66), waterBasinMat, 0, 0.25, 0);
      // Sleek curved white quayside piers
      for (const sx of [-0.74, 0.74]) {
        addMesh(createChamferedSlabGeo(0.34, 1.72, 0.44, 0.1, 0.02), archConcrete, sx, 0.22, 0);
        addMesh(new THREE.BoxGeometry(0.06, 0.06, 1.54), neonCyan, sx * 0.74, 0.68, 0, group, false);
      }
      // Twin soaring Calatrava white suspension arches spanning the drydock water
      for (const az of [-0.44, 0.44]) {
        addMesh(createVaultArchGeo(0.88, 0.79, 0.1, 0.42), brushedTitanium, 0, 0.22, az);
      }
      const craneArms: THREE.Object3D[] = [];
      for (const [cx, cz] of [[-0.72, -0.45], [0.72, 0.45]]) {
        const arm = new THREE.Group();
        arm.position.set(cx, 0.88, cz);
        addMesh(new THREE.BoxGeometry(0.64, 0.07, 0.09), brushedTitanium, cx < 0 ? 0.26 : -0.26, 0.12, 0, arm);
        group.add(arm);
        craneArms.push(arm);
      }
      group.userData.craneArms = craneArms;
      break;
    }

    // 10. RESEARCH LAB — Full Geodesic Glass Biosphere Quantum Observatory
    case BuildingTypeId.ResearchLab: {
      addFactionPlinth(1.9, 1.9, neonCyan);
      addMesh(new THREE.CylinderGeometry(0.84, 0.88, 0.24, 20), archConcrete, 0, 0.34, 0);
      addMesh(new THREE.SphereGeometry(0.76, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.54), domeGlass, 0, 0.46, 0);
      // 6 sweeping titanium meridian arch ribs across the geodesic glass biosphere
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        const rib = createButtressTubeGeo(
          new THREE.Vector3(Math.cos(a) * 0.82, 0.44, Math.sin(a) * 0.82),
          new THREE.Vector3(Math.cos(a) * 0.6, 1.06, Math.sin(a) * 0.6),
          new THREE.Vector3(0, 1.28, 0),
          0.036,
          12,
          6,
        );
        addMesh(rib, brushedTitanium, 0, 0, 0);
      }
      const orb = addMesh(new THREE.OctahedronGeometry(0.22, 1), neonCyan, 0, 1.46, 0, group, false);
      const ringGroup = new THREE.Group();
      ringGroup.position.set(0, 1.46, 0);
      const r1 = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.03, 8, 24), neonTeam);
      r1.rotation.x = Math.PI * 0.36;
      ringGroup.add(r1);
      group.add(ringGroup);
      group.userData.spinPart = orb;
      group.userData.bobPart = orb;
      group.userData.bobBaseY = 1.46;
      group.userData.bobAmp = 0.08;
      group.userData.counterSpinPart = ringGroup;
      break;
    }

    // 11. DEFENSE TOWER — Sleek Tapered Aerospace Twin-Railgun Pylon Turret
    case BuildingTypeId.DefenseTower: {
      addFactionPlinth(1.12, 1.12, neonCyan);
      addMesh(new THREE.CylinderGeometry(0.28, 0.42, 0.92, 16), archConcrete, 0, 0.64, 0);
      addMesh(new THREE.TorusGeometry(0.36, 0.032, 8, 20), neonCyan, 0, 0.86, 0, group, false).rotation.x = Math.PI / 2;
      const turret = new THREE.Group();
      turret.position.set(0, 1.18, 0);
      addMesh(new THREE.SphereGeometry(0.28, 14, 10), brushedTitanium, 0, 0, 0, turret);
      for (const bx of [-0.11, 0.11]) {
        const rail = addMesh(new THREE.BoxGeometry(0.06, 0.09, 0.92), brushedTitanium, bx, 0.04, 0.42, turret);
        addMesh(new THREE.BoxGeometry(0.025, 0.04, 0.82), neonCyan, bx, 0.04, 0.44, turret, false);
        rail.castShadow = true;
      }
      group.add(turret);
      group.userData.turret = turret;
      break;
    }

    // 12. SUPERWEAPON — Orbital Ion Sky-Lens Cradle & 3 Swept Calatrava Focus Arches
    case BuildingTypeId.Superweapon: {
      addFactionPlinth(1.96, 1.96, neonCyan);
      addMesh(new THREE.CylinderGeometry(0.84, 0.92, 0.32, 20), archConcrete, 0, 0.38, 0);
      // Giant upward-pointing concave orbital sky-lens mirror dish
      addMesh(new THREE.SphereGeometry(0.76, 20, 12, 0, Math.PI * 2, Math.PI * 0.56, Math.PI * 0.44), brushedTitanium, 0, 1.24, 0);
      addMesh(new THREE.TorusGeometry(0.76, 0.045, 8, 28), neonCyan, 0, 1.04, 0, group, false).rotation.x = Math.PI / 2;
      // 3 soaring swept Calatrava emitter arms curving over the dish
      for (let i = 0; i < 3; i++) {
        const a = (i * Math.PI * 2) / 3;
        const arm = createButtressTubeGeo(
          new THREE.Vector3(Math.cos(a) * 0.86, 0.42, Math.sin(a) * 0.86),
          new THREE.Vector3(Math.cos(a) * 0.94, 1.48, Math.sin(a) * 0.94),
          new THREE.Vector3(Math.cos(a) * 0.32, 2.26, Math.sin(a) * 0.32),
          0.075,
          14,
          8,
        );
        addMesh(arm, archConcrete, 0, 0, 0);
      }
      const ionCore = addMesh(new THREE.IcosahedronGeometry(0.24, 1), neonCyan, 0, 1.88, 0, group, false);
      const accelGroup = new THREE.Group();
      accelGroup.position.set(0, 1.88, 0);
      const r1 = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.036, 8, 26), neonTeam);
      r1.rotation.x = Math.PI / 2;
      accelGroup.add(r1);
      group.add(accelGroup);
      group.userData.spinPart = ionCore;
      group.userData.bobPart = ionCore;
      group.userData.bobBaseY = 1.88;
      group.userData.bobAmp = 0.1;
      group.userData.counterSpinPart = accelGroup;
      addVolumetricBeam(0.42, 0.18, 3.2, 3.3, pal.neonPrimary, 0.45);
      break;
    }

    // 13. FORTIFIED WALL & 3-TILE AUTOMATIC GATE
    case BuildingTypeId.FortifiedWall: {
      buildFactionFortifiedWallAndGate(ctx);
      break;
    }

    // 14. ARTILLERY TURRET — Sleek Circular Orbital Rail-Artillery Battery
    case BuildingTypeId.ArtilleryTurret: {
      addFactionPlinth(1.92, 1.92, neonCyan);
      addMesh(new THREE.CylinderGeometry(0.8, 0.9, 0.36, 20), archConcrete, 0, 0.4, 0);
      addMesh(new THREE.TorusGeometry(0.78, 0.036, 8, 24), neonCyan, 0, 0.58, 0, group, false).rotation.x = Math.PI / 2;
      const turretGroup = new THREE.Group();
      turretGroup.position.set(0, 0.88, 0);
      addMesh(new THREE.CylinderGeometry(0.56, 0.64, 0.38, 16), brushedTitanium, 0, 0, 0, turretGroup);
      addMesh(new THREE.SphereGeometry(0.42, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), curtainGlass, 0, 0.18, -0.04, turretGroup);
      for (const bx of [-0.2, 0.2]) {
        const pivot = new THREE.Group();
        pivot.position.set(bx, 0.14, 0.22);
        pivot.rotation.x = -0.36;
        addMesh(new THREE.BoxGeometry(0.11, 0.14, 1.48), brushedTitanium, 0, 0, 0.66, pivot);
        addMesh(new THREE.BoxGeometry(0.04, 0.05, 1.38), neonCyan, 0, 0.08, 0.68, pivot, false);
        turretGroup.add(pivot);
      }
      const lens = addMesh(new THREE.SphereGeometry(0.06, 8, 8), beaconRed, 0, 0.52, 0.12, turretGroup, false);
      blinkBeacons.push(lens);
      group.add(turretGroup);
      group.userData.turret = turretGroup;
      break;
    }

    // 15. TANK OVERCLOCK PLANT — Aerospace Hyper-Loop Superconducting Tunnel
    case BuildingTypeId.TankOverclockPlant: {
      addFactionPlinth(1.94, 1.94, neonGreen);
      addMesh(new THREE.BoxGeometry(1.56, 0.06, 1.58), apronDeck, 0, 0.24, 0);
      for (const gz of [-0.56, -0.18, 0.18, 0.56]) {
        addMesh(createVaultArchGeo(0.84, 0.72, 0.12, 0.24), brushedTitanium, 0, 0.22, gz);
        addMesh(createVaultArchGeo(0.71, 0.66, 0.05, 0.24), neonGreen, 0, 0.22, gz, group, false);
      }
      const turboSpin = new THREE.Group();
      turboSpin.position.set(0, 0.96, 0);
      const tRing = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.036, 8, 24), neonGreen);
      tRing.rotation.x = Math.PI / 2;
      turboSpin.add(tRing, new THREE.Mesh(new THREE.OctahedronGeometry(0.15, 0), neonCyan));
      group.add(turboSpin);
      group.userData.spinPart = turboSpin;
      group.userData.bobPart = turboSpin;
      group.userData.bobBaseY = 0.96;
      group.userData.bobAmp = 0.07;
      break;
    }

    // 16. TACTICAL RADAR & REPAIR DEPOT — Circular Nanite Ring Pad + Swept Aerospace Dish Tower
    case BuildingTypeId.TacticalRadarDepot: {
      addFactionPlinth(1.9, 1.9, neonCyan);
      addMesh(new THREE.CylinderGeometry(0.56, 0.6, 0.08, 20), apronDeck, -0.26, 0.26, 0.24);
      addMesh(new THREE.TorusGeometry(0.44, 0.032, 6, 24), neonGreen, -0.26, 0.31, 0.24, group, false).rotation.x = Math.PI / 2;
      // Sleek curved white telemetry mast on back-right
      addMesh(new THREE.CylinderGeometry(0.28, 0.42, 0.92, 14), archConcrete, 0.42, 0.68, -0.36);
      addMesh(new THREE.CylinderGeometry(0.32, 0.32, 0.24, 14), curtainGlass, 0.42, 1.02, -0.36);
      const radarAssembly = new THREE.Group();
      radarAssembly.position.set(0.42, 1.5, -0.36);
      const dish = new THREE.Mesh(new THREE.SphereGeometry(0.46, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.45), brushedTitanium);
      dish.rotation.x = -Math.PI * 0.66;
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.028, 6, 22), neonCyan);
      rim.rotation.x = Math.PI * 0.18;
      radarAssembly.add(dish, rim);
      group.add(radarAssembly);
      group.userData.spinPart = radarAssembly;
      const droneRing = new THREE.Group();
      droneRing.position.set(-0.26, 0.78, 0.24);
      const rt = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.024, 6, 20), neonGreen);
      rt.rotation.x = Math.PI / 2;
      droneRing.add(rt);
      group.add(droneRing);
      group.userData.counterSpinPart = droneRing;
      break;
    }

    // 17–22. NOVA ALLIANCE 6 EXCLUSIVE SPECIAL RESEARCH BUILDINGS (Parametric Aerospace Sculptures)
    default: {
      addFactionPlinth(1.9, 1.9, neonCyan);
      if (typeId === BuildingTypeId.NovaPlasmaFoundry) {
        // Twin Glazed Spherical Plasma Containment Chambers bridged by an aero-arch
        for (const sx of [-0.46, 0.46]) {
          addMesh(new THREE.CylinderGeometry(0.32, 0.38, 0.44, 16), archConcrete, sx, 0.44, 0);
          addMesh(new THREE.SphereGeometry(0.34, 16, 12), domeGlass, sx, 0.88, 0);
          addMesh(new THREE.SphereGeometry(0.16, 12, 10), neonCyan, sx, 0.88, 0, group, false);
        }
        addMesh(createVaultArchGeo(0.56, 0.48, 0.18, 0.7), brushedTitanium, 0, 0.22, 0);
        const orb = addMesh(new THREE.OctahedronGeometry(0.22, 0), neonCyan, 0, 1.56, 0, group, false);
        group.userData.spinPart = orb;
        group.userData.bobPart = orb;
        group.userData.bobBaseY = 1.56;
      } else if (typeId === BuildingTypeId.NovaRailAccelerator) {
        // Sweeping Twin-Fin Curved Linear Electromagnetic Launch Ramp
        addMesh(createChamferedSlabGeo(1.6, 1.5, 0.3, 0.26, 0.02), archConcrete, 0, 0.22, 0);
        for (const sx of [-0.36, 0.36]) {
          const fin = createButtressTubeGeo(
            new THREE.Vector3(sx, 0.46, 0.56),
            new THREE.Vector3(sx * 0.85, 1.32, 0.02),
            new THREE.Vector3(sx * 0.52, 2.08, -0.52),
            0.08,
            14,
            8,
          );
          addMesh(fin, brushedTitanium, 0, 0, 0);
        }
        const ring = new THREE.Group();
        ring.position.set(0, 1.38, 0);
        const t = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.036, 8, 22), neonCyan);
        t.rotation.x = Math.PI * 0.35;
        ring.add(t);
        group.add(ring);
        group.userData.spinPart = ring;
      } else if (typeId === BuildingTypeId.NovaAegisGrid) {
        // Double-Shell Geodesic Shield Projector Hemisphere
        addMesh(new THREE.CylinderGeometry(0.84, 0.9, 0.26, 20), archConcrete, 0, 0.34, 0);
        addMesh(new THREE.SphereGeometry(0.74, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.54), domeGlass, 0, 0.46, 0);
        const halo = new THREE.Group();
        halo.position.set(0, 1.24, 0);
        const r1 = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.036, 8, 28), neonCyan);
        r1.rotation.x = Math.PI / 2;
        const r2 = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.028, 8, 24), neonTeam);
        r2.rotation.x = Math.PI * 0.34;
        halo.add(r1, r2);
        group.add(halo);
        group.userData.spinPart = halo;
      } else if (typeId === BuildingTypeId.NovaNanoLab) {
        // Cantilevered White Glass Helical DNA / Nano-Fabrication Tower
        for (let i = 0; i < 3; i++) {
          const r = 0.72 - i * 0.16;
          addMesh(new THREE.CylinderGeometry(r, r + 0.04, 0.28, 16), curtainGlass, 0, 0.38 + i * 0.4, 0);
          addMesh(new THREE.CylinderGeometry(r + 0.08, r + 0.04, 0.09, 16), brushedTitanium, 0, 0.54 + i * 0.4, 0);
        }
        const holo = addMesh(new THREE.IcosahedronGeometry(0.24, 1), neonCyan, 0, 1.76, 0, group, false);
        group.userData.spinPart = holo;
        group.userData.bobPart = holo;
        group.userData.bobBaseY = 1.76;
      } else if (typeId === BuildingTypeId.NovaOrbitalUplink) {
        // Slender Swept Satellite Telemetry Spire + Vertical Sky Beam
        addMesh(new THREE.CylinderGeometry(0.42, 0.78, 0.64, 16), archConcrete, 0, 0.54, 0);
        addMesh(new THREE.CylinderGeometry(0.18, 0.38, 1.28, 16), brushedTitanium, 0, 1.44, 0);
        const crown = new THREE.Group();
        crown.position.set(0, 2.08, 0);
        const r = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.036, 8, 24), neonCyan);
        r.rotation.x = Math.PI / 2;
        crown.add(r);
        group.add(crown);
        group.userData.spinPart = crown;
        addVolumetricBeam(0.32, 0.14, 2.7, 2.8, pal.neonPrimary, 0.38);
      } else {
        // NovaOverdriveCore: Suspended Double-Ring Aerospace Energy Portal
        addMesh(createVaultArchGeo(0.86, 0.74, 0.24, 0.32), archConcrete, 0, 0.22, -0.32);
        addMesh(createVaultArchGeo(0.86, 0.74, 0.24, 0.32), archConcrete, 0, 0.22, 0.32);
        const warp = new THREE.Group();
        warp.position.set(0, 1.04, 0);
        const w1 = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.044, 8, 26), neonCyan);
        const w2 = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.032, 8, 22), neonAmber);
        w2.rotation.y = Math.PI / 2;
        warp.add(w1, w2);
        group.add(warp);
        group.userData.spinPart = warp;
      }
      for (const bx of [-0.72, 0.72]) {
        blinkBeacons.push(addMesh(new THREE.SphereGeometry(0.055, 8, 8), neonCyan, bx, 0.78, 0.7, group, false));
      }
      break;
    }
  }
}
