import * as THREE from 'three';
import { BuildingTypeId } from '../../data/buildingTemplates';
import {
  BuildingBuildContext,
  buildFactionFortifiedWallAndGate,
  createChamferedSlabGeo,
  createHyperbolicTowerGeo,
  createSawtoothRoofGeo,
  createTrapezoidBastionGeo,
} from './BuildingKit';

/**
 * IRON REIGN (IronLegion) — Heavy Industrial Brutalism / Soviet-Dieselpunk Fortress
 * Architectural references: WWII Flak Towers, Heavy Steel Blast Furnaces, Sawtooth Iron Foundries,
 * Sloped Trapezoidal Concrete Bunkers, Smokestacks, Exposed I-Beam Crane Gantries.
 */
export function buildIronLegionBuilding(typeId: BuildingTypeId, ctx: BuildingBuildContext): void {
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
    // 1. COMMAND CORE — Massive Sloped Flak-Fortress Citadel + Quad Corner Gun Bastions
    case BuildingTypeId.CommandCore: {
      addFactionPlinth(1.96, 1.96, neonTeam);
      // Monumental battered concrete bunker monolith
      addMesh(createTrapezoidBastionGeo(1.66, 1.28, 0.78, 1.56), darkConcrete, 0, 0.24, 0);
      addMesh(createTrapezoidBastionGeo(1.22, 0.94, 0.56, 1.18), archConcrete, 0, 1.0, 0);
      // Armored bunker command visor slit glowing furnace orange
      addMesh(new THREE.BoxGeometry(1.04, 0.14, 1.24), curtainGlass, 0, 1.22, 0);
      // 4 Thick square corner flak bastion turrets with hazard steel bands
      for (const sx of [-0.66, 0.66]) {
        for (const sz of [-0.64, 0.64]) {
          addMesh(new THREE.BoxGeometry(0.36, 0.96, 0.36), gunmetalSteel, sx, 0.74, sz);
          addMesh(new THREE.BoxGeometry(0.4, 0.1, 0.4), hazardSteel, sx, 1.08, sz);
          blinkBeacons.push(addMesh(new THREE.BoxGeometry(0.12, 0.08, 0.12), beaconRed, sx, 1.26, sz, group, false));
        }
      }
      // Twin rear iron exhaust chimneys
      for (const sx of [-0.32, 0.32]) {
        addMesh(new THREE.CylinderGeometry(0.09, 0.12, 0.86, 8), gunmetalSteel, sx, 1.58, -0.44);
      }
      // Rotating heavy armored tactical radar turret on fortress roof
      const apex = new THREE.Group();
      apex.position.set(0, 1.84, 0.05);
      addMesh(new THREE.BoxGeometry(0.54, 0.24, 0.32), brushedTitanium, 0, 0, 0, apex);
      addMesh(new THREE.BoxGeometry(0.72, 0.09, 0.08), neonAmber, 0, 0.16, 0, apex, false);
      group.add(apex);
      group.userData.spinPart = apex;
      group.userData.bobPart = apex;
      group.userData.bobBaseY = 1.84;
      group.userData.bobAmp = 0.04;
      addVolumetricBeam(0.28, 0.12, 2.1, 2.75, pal.neonSecondary, 0.28);
      break;
    }

    // 2. POWER REACTOR — Giant Hyperbolic Concrete Cooling Tower + Twin Blast-Furnace Smokestacks
    case BuildingTypeId.PowerReactor: {
      addFactionPlinth(1.94, 1.94, neonAmber);
      // Iconic Brutalist Hyperbolic Cooling Tower (left-rear)
      addMesh(createHyperbolicTowerGeo(0.56, 0.36, 0.44, 1.52, 16), darkConcrete, -0.24, 0.24, -0.18);
      addMesh(new THREE.TorusGeometry(0.44, 0.042, 8, 20), hazardSteel, -0.24, 1.74, -0.18).rotation.x = Math.PI / 2;
      addMesh(new THREE.CylinderGeometry(0.36, 0.36, 0.08, 16), neonAmber, -0.24, 1.64, -0.18, group, false);
      // Heavy armored furnace generator blockhouse (right-front)
      addMesh(createTrapezoidBastionGeo(0.76, 0.62, 0.72, 1.18), archConcrete, 0.44, 0.24, 0.16);
      // Twin riveted black iron smokestacks
      for (const sz of [-0.34, 0.08]) {
        addMesh(new THREE.CylinderGeometry(0.11, 0.15, 1.38, 10), gunmetalSteel, 0.56, 0.94, sz);
        addMesh(new THREE.CylinderGeometry(0.13, 0.13, 0.08, 10), hazardSteel, 0.56, 1.46, sz);
      }
      // Spinning heavy industrial steel turbine flywheel
      const turbineGroup = new THREE.Group();
      turbineGroup.position.set(-0.24, 1.72, -0.18);
      for (let i = 0; i < 4; i++) {
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.05, 0.1), brushedTitanium);
        blade.rotation.y = (i * Math.PI) / 4;
        turbineGroup.add(blade);
      }
      group.add(turbineGroup);
      const counterRingGroup = new THREE.Group();
      counterRingGroup.position.set(0.44, 1.06, 0.42);
      const r = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.036, 6, 16), neonAmber);
      r.rotation.x = Math.PI / 2;
      counterRingGroup.add(r);
      group.add(counterRingGroup);
      const core = addMesh(new THREE.CylinderGeometry(0.16, 0.16, 0.24, 8), neonCyan, 0.44, 1.16, 0.42, group, false);
      group.userData.bobPart = core;
      group.userData.bobBaseY = 1.16;
      group.userData.bobAmp = 0.05;
      group.userData.spinPart = turbineGroup;
      group.userData.counterSpinPart = counterRingGroup;
      group.userData.emitSteam = true;
      addVolumetricBeam(0.32, 0.18, 1.7, 2.35, pal.neonSecondary, 0.26);
      break;
    }

    // 3. CRYSTAL REFINERY — Heavy Blast-Furnace Ore Smelter + Vertical Pile-Driver Crusher
    case BuildingTypeId.CrystalRefinery: {
      addFactionPlinth(1.94, 1.94, neonAmber);
      addMesh(new THREE.BoxGeometry(1.58, 0.08, 0.72), apronDeck, 0, 0.26, 0.48);
      // Heavy sloped iron blast-kiln block
      addMesh(createTrapezoidBastionGeo(1.64, 1.38, 0.78, 0.88), darkConcrete, 0, 0.26, -0.34);
      addMesh(new THREE.BoxGeometry(1.36, 0.16, 0.92), hazardSteel, 0, 0.62, -0.34);
      // 3 tall riveted iron smelter chimneys along back ridge
      for (const sx of [-0.54, 0, 0.54]) {
        addMesh(new THREE.CylinderGeometry(0.11, 0.15, 1.18, 8), gunmetalSteel, sx, 1.24, -0.52);
        addMesh(new THREE.CylinderGeometry(0.13, 0.13, 0.07, 8), neonAmber, sx, 1.76, -0.52, group, false);
      }
      // Heavy steel A-frame hydraulic ore crusher cage over front dock
      for (const sx of [-0.46, 0.46]) {
        addMesh(new THREE.BoxGeometry(0.16, 1.02, 0.16), gunmetalSteel, sx, 0.78, 0.34);
      }
      addMesh(new THREE.BoxGeometry(1.12, 0.16, 0.24), hazardSteel, 0, 1.28, 0.34);
      const crusher = new THREE.Group();
      crusher.position.set(0, 0.76, 0.34);
      addMesh(new THREE.BoxGeometry(0.56, 0.28, 0.42), archConcrete, 0, 0, 0, crusher);
      addMesh(new THREE.BoxGeometry(0.58, 0.07, 0.44), neonAmber, 0, -0.14, 0, crusher, false);
      group.add(crusher);
      group.userData.bobPart = crusher;
      group.userData.bobBaseY = 0.76;
      group.userData.bobAmp = 0.14;
      group.userData.emitSteam = true;
      break;
    }

    // 4. BARRACKS — Heavy Sloped Concrete Garrison Blockhouse + Steel Watchtower
    case BuildingTypeId.Barracks: {
      addFactionPlinth(1.9, 1.9, neonTeam);
      // Squat brutalist reinforced garrison bunker
      addMesh(createTrapezoidBastionGeo(1.64, 1.4, 0.66, 1.48), darkConcrete, 0, 0.26, 0);
      addMesh(new THREE.BoxGeometry(1.44, 0.12, 1.32), archConcrete, 0, 0.94, 0);
      // Recessed glowing armored bunker firing slits on all faces
      addMesh(new THREE.BoxGeometry(1.22, 0.12, 1.52), curtainGlass, 0, 0.64, 0);
      // Heavy blast-shielded troop sally port on front
      addMesh(new THREE.BoxGeometry(0.64, 0.56, 0.28), gunmetalSteel, 0, 0.52, 0.74);
      addMesh(new THREE.BoxGeometry(0.68, 0.09, 0.32), hazardSteel, 0, 0.82, 0.74);
      // Rear-right concrete guard watchtower + rotating armored radar bar
      addMesh(new THREE.BoxGeometry(0.46, 0.82, 0.46), archConcrete, 0.46, 1.06, -0.38);
      const dish = new THREE.Group();
      dish.position.set(0.46, 1.62, -0.38);
      addMesh(new THREE.BoxGeometry(0.52, 0.1, 0.12), gunmetalSteel, 0, 0, 0, dish);
      addMesh(new THREE.BoxGeometry(0.46, 0.05, 0.14), neonCyan, 0, 0, 0, dish, false);
      group.add(dish);
      group.userData.spinPart = dish;
      break;
    }

    // 5. WAR FACTORY — Heavy Sawtooth-Roof Iron Tank Foundry + Overhead Steel Bridge Crane
    case BuildingTypeId.WarFactory: {
      addFactionPlinth(1.96, 1.96, neonAmber);
      addMesh(new THREE.BoxGeometry(1.56, 0.08, 1.64), apronDeck, 0, 0.26, 0);
      // Heavy left & right bunker foundry halls with sawtooth industrial skylights
      addMesh(new THREE.BoxGeometry(0.56, 0.78, 1.62), darkConcrete, -0.62, 0.65, 0);
      addMesh(createSawtoothRoofGeo(0.58, 1.56, 3, 0.28), archConcrete, -0.62, 1.04, 0);
      addMesh(new THREE.BoxGeometry(0.56, 0.78, 1.62), darkConcrete, 0.62, 0.65, 0);
      addMesh(createSawtoothRoofGeo(0.58, 1.56, 3, 0.28), archConcrete, 0.62, 1.04, 0);
      // Twin thick iron foundry chimneys on rear corner
      for (const sx of [-0.72, 0.72]) {
        addMesh(new THREE.CylinderGeometry(0.1, 0.13, 1.48, 8), gunmetalSteel, sx, 1.04, -0.64);
      }
      // Heavy yellow-black industrial overhead traveling crane bridge
      const gantryBridge = new THREE.Group();
      gantryBridge.position.set(0, 1.08, 0);
      addMesh(new THREE.BoxGeometry(1.56, 0.16, 0.22), hazardSteel, 0, 0, 0, gantryBridge);
      addMesh(new THREE.BoxGeometry(0.32, 0.22, 0.26), gunmetalSteel, 0, -0.14, 0, gantryBridge);
      addMesh(new THREE.BoxGeometry(1.48, 0.04, 0.06), neonAmber, 0, 0.1, 0, gantryBridge, false);
      group.add(gantryBridge);
      group.userData.slidePart = gantryBridge;
      group.userData.slideAxis = 'z';
      group.userData.slideRange = 0.48;
      break;
    }

    // 6. MECH ASSEMBLY — Massive Steel I-Beam Open Scaffolding Gantry + Molten Weld Bar
    case BuildingTypeId.MechAssembly: {
      addFactionPlinth(1.94, 1.94, neonAmber);
      addMesh(new THREE.BoxGeometry(1.48, 0.1, 1.48), apronDeck, 0, 0.28, 0);
      // 4 massive braced steel corner crane towers
      for (const sx of [-0.66, 0.66]) {
        for (const sz of [-0.66, 0.66]) {
          addMesh(new THREE.BoxGeometry(0.24, 1.58, 0.24), gunmetalSteel, sx, 1.04, sz);
          addMesh(new THREE.BoxGeometry(0.28, 0.12, 0.28), hazardSteel, sx, 0.56, sz);
        }
      }
      // Heavy riveted top crown girders connecting the 4 gantry towers
      addMesh(new THREE.BoxGeometry(1.58, 0.2, 0.24), archConcrete, 0, 1.78, -0.66);
      addMesh(new THREE.BoxGeometry(1.58, 0.2, 0.24), archConcrete, 0, 1.78, 0.66);
      addMesh(new THREE.BoxGeometry(0.24, 0.2, 1.58), archConcrete, -0.66, 1.78, 0);
      addMesh(new THREE.BoxGeometry(0.24, 0.2, 1.58), archConcrete, 0.66, 1.78, 0);
      // Heavy reciprocating steel welding yoke
      const scanBar = new THREE.Group();
      scanBar.position.set(0, 1.04, 0);
      addMesh(new THREE.BoxGeometry(1.18, 0.12, 0.16), hazardSteel, 0, 0, 0, scanBar);
      addMesh(new THREE.BoxGeometry(1.12, 0.05, 0.06), neonAmber, 0, -0.07, 0, scanBar, false);
      group.add(scanBar);
      group.userData.bobPart = scanBar;
      group.userData.bobBaseY = 1.04;
      group.userData.bobAmp = 0.42;
      break;
    }

    // 7. AIRFIELD — Armored Concrete Assault Runway + Squat Flak ATC Bunker
    case BuildingTypeId.Airfield: {
      addFactionPlinth(1.96, 1.96, neonAmber);
      addMesh(new THREE.BoxGeometry(1.74, 0.06, 1.74), apronDeck, 0, 0.25, 0);
      // Heavy recessed blast-concrete landing runway with chasing amber strobe strips
      const runwayLights: THREE.MeshStandardMaterial[] = [];
      for (let i = 0; i < 4; i++) {
        const lMat = new THREE.MeshStandardMaterial({
          color: 0xff8800,
          emissive: 0xff6600,
          emissiveIntensity: 1.2,
        });
        runwayLights.push(lMat);
        addMesh(new THREE.BoxGeometry(0.22, 0.04, 0.14), lMat, -0.26, 0.29, -0.62 + i * 0.42, group, false);
      }
      group.userData.runwayLights = runwayLights;
      // Squat armored concrete ATC bunker on right side
      addMesh(createTrapezoidBastionGeo(0.68, 0.52, 0.86, 1.24), darkConcrete, 0.56, 0.26, -0.14);
      addMesh(new THREE.BoxGeometry(0.56, 0.16, 1.1), curtainGlass, 0.56, 0.92, -0.14);
      addMesh(new THREE.BoxGeometry(0.64, 0.1, 1.22), hazardSteel, 0.56, 1.12, -0.14);
      const radar = new THREE.Group();
      radar.position.set(0.56, 1.38, -0.14);
      addMesh(new THREE.BoxGeometry(0.56, 0.12, 0.1), gunmetalSteel, 0, 0, 0, radar);
      addMesh(new THREE.BoxGeometry(0.48, 0.04, 0.12), beaconRed, 0, 0, 0, radar, false);
      group.add(radar);
      group.userData.spinPart = radar;
      break;
    }

    // 8. DRONE HANGAR — Heavy Octagonal Concrete Silo Pad + Armored Assault Gunship-Drone
    case BuildingTypeId.DroneHangar: {
      addFactionPlinth(1.9, 1.9, neonAmber);
      addMesh(new THREE.CylinderGeometry(0.82, 0.92, 0.46, 8), darkConcrete, 0, 0.48, 0);
      addMesh(new THREE.CylinderGeometry(0.66, 0.72, 0.14, 8), hazardSteel, 0, 0.74, 0);
      // 4 rugged angled blast deflector shields around launch well
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2;
        const shield = addMesh(new THREE.BoxGeometry(0.52, 0.34, 0.12), archConcrete, Math.cos(a) * 0.72, 0.84, Math.sin(a) * 0.72);
        shield.rotation.y = -a + Math.PI / 2;
        shield.rotation.x = 0.38;
      }
      const idleDrone = new THREE.Group();
      idleDrone.position.set(0, 1.22, 0);
      addMesh(new THREE.BoxGeometry(0.36, 0.14, 0.42), archConcrete, 0, 0, 0, idleDrone);
      addMesh(new THREE.BoxGeometry(0.62, 0.05, 0.12), gunmetalSteel, 0, 0.02, 0, idleDrone);
      addMesh(new THREE.BoxGeometry(0.12, 0.04, 0.36), neonAmber, 0, 0.08, 0, idleDrone, false);
      group.add(idleDrone);
      group.userData.bobPart = idleDrone;
      group.userData.bobBaseY = 1.22;
      group.userData.bobAmp = 0.1;
      group.userData.counterSpinPart = idleDrone;
      const dish = addMesh(new THREE.BoxGeometry(0.14, 0.5, 0.14), gunmetalSteel, 0.64, 0.94, -0.6);
      group.userData.spinPart = dish;
      break;
    }

    // 9. NAVAL SHIPYARD — Heavy Concrete Submarine Bunker Pen + Twin Iron Portal Cranes
    case BuildingTypeId.NavalShipyard: {
      addFactionPlinth(1.96, 1.96, neonAmber);
      addMesh(new THREE.BoxGeometry(1.12, 0.08, 1.66), waterBasinMat, 0, 0.25, 0);
      // Massive heavy-concrete U-boat pen bunker side walls + partial rear blast roof
      for (const sx of [-0.72, 0.72]) {
        addMesh(createTrapezoidBastionGeo(0.46, 0.36, 0.92, 1.72), darkConcrete, sx, 0.24, 0);
        addMesh(new THREE.BoxGeometry(0.4, 0.1, 1.68), hazardSteel, sx, 1.18, 0);
      }
      addMesh(new THREE.BoxGeometry(1.78, 0.22, 0.68), archConcrete, 0, 1.26, -0.5);
      const craneArms: THREE.Object3D[] = [];
      for (const [cx, cz] of [[-0.68, 0.46], [0.68, 0.46]]) {
        const arm = new THREE.Group();
        arm.position.set(cx, 1.28, cz);
        addMesh(new THREE.BoxGeometry(0.68, 0.11, 0.14), hazardSteel, cx < 0 ? 0.28 : -0.28, 0.08, 0, arm);
        group.add(arm);
        craneArms.push(arm);
      }
      group.userData.craneArms = craneArms;
      break;
    }

    // 10. RESEARCH LAB — Brutalist Concrete Ordnance Proving Bunker + High-Voltage Tesla Cage
    case BuildingTypeId.ResearchLab: {
      addFactionPlinth(1.92, 1.92, neonAmber);
      addMesh(createTrapezoidBastionGeo(1.66, 1.42, 0.62, 1.56), darkConcrete, 0, 0.26, 0);
      addMesh(createTrapezoidBastionGeo(1.22, 1.0, 0.46, 1.14), archConcrete, 0, 0.88, 0);
      // 4 steel lightning-arrester pylons surrounding rooftop furnace coil
      for (const sx of [-0.46, 0.46]) {
        for (const sz of [-0.46, 0.46]) {
          addMesh(new THREE.BoxGeometry(0.14, 0.66, 0.14), gunmetalSteel, sx, 1.52, sz);
        }
      }
      const orb = addMesh(new THREE.CylinderGeometry(0.24, 0.28, 0.42, 8), neonAmber, 0, 1.56, 0, group, false);
      const ringGroup = new THREE.Group();
      ringGroup.position.set(0, 1.56, 0);
      const r1 = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.04, 8, 20), hazardSteel);
      r1.rotation.x = Math.PI / 2;
      ringGroup.add(r1);
      group.add(ringGroup);
      group.userData.spinPart = orb;
      group.userData.bobPart = orb;
      group.userData.bobBaseY = 1.56;
      group.userData.bobAmp = 0.06;
      group.userData.counterSpinPart = ringGroup;
      break;
    }

    // 11. DEFENSE TOWER — Squat Concrete Flak Pillbox + Heavy Box-Armored Quad Autocannon
    case BuildingTypeId.DefenseTower: {
      addFactionPlinth(1.16, 1.16, neonTeam);
      addMesh(createTrapezoidBastionGeo(1.04, 0.78, 0.72, 1.04), darkConcrete, 0, 0.24, 0);
      addMesh(new THREE.BoxGeometry(0.84, 0.1, 0.84), hazardSteel, 0, 0.98, 0);
      const turret = new THREE.Group();
      turret.position.set(0, 1.18, 0);
      addMesh(new THREE.BoxGeometry(0.58, 0.36, 0.62), archConcrete, 0, 0, 0, turret);
      addMesh(new THREE.BoxGeometry(0.62, 0.12, 0.24), gunmetalSteel, 0, 0.16, -0.22, turret);
      for (const [bx, by] of [[-0.14, 0.06], [0.14, 0.06], [-0.14, -0.06], [0.14, -0.06]]) {
        const b = addMesh(new THREE.CylinderGeometry(0.036, 0.044, 0.78, 8), gunmetalSteel, bx, by, 0.56, turret);
        b.rotation.x = Math.PI / 2;
      }
      group.add(turret);
      group.userData.turret = turret;
      break;
    }

    // 12. SUPERWEAPON — Colossal ICBM Nuclear Missile Silo Complex + Armored Blast Doors
    case BuildingTypeId.Superweapon: {
      addFactionPlinth(1.96, 1.96, beaconRed);
      // Giant octagonal concrete missile silo bunker
      addMesh(new THREE.CylinderGeometry(0.88, 0.98, 0.66, 8), darkConcrete, 0, 0.56, 0);
      addMesh(new THREE.TorusGeometry(0.72, 0.08, 8, 16), hazardSteel, 0, 0.9, 0).rotation.x = Math.PI / 2;
      // 4 massive open angled steel blast-hatch doors around silo mouth
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2 + Math.PI / 4;
        const door = addMesh(new THREE.BoxGeometry(0.46, 0.68, 0.14), archConcrete, Math.cos(a) * 0.76, 1.18, Math.sin(a) * 0.76);
        door.rotation.y = -a + Math.PI / 2;
        door.rotation.x = -0.34;
      }
      // Exposed towering ICBM warhead missile rising from silo
      const ionCore = new THREE.Group();
      ionCore.position.set(0, 1.62, 0);
      addMesh(new THREE.CylinderGeometry(0.22, 0.26, 1.24, 12), brushedTitanium, 0, -0.1, 0, ionCore);
      addMesh(new THREE.ConeGeometry(0.22, 0.54, 12), teamAlloy, 0, 0.78, 0, ionCore);
      addMesh(new THREE.TorusGeometry(0.25, 0.035, 6, 16), beaconRed, 0, 0.42, 0, ionCore, false).rotation.x = Math.PI / 2;
      group.add(ionCore);
      const accelGroup = new THREE.Group();
      accelGroup.position.set(0, 1.38, 0);
      const collar = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.048, 8, 20), neonAmber);
      collar.rotation.x = Math.PI / 2;
      accelGroup.add(collar);
      group.add(accelGroup);
      group.userData.spinPart = ionCore;
      group.userData.bobPart = ionCore;
      group.userData.bobBaseY = 1.62;
      group.userData.bobAmp = 0.12;
      group.userData.counterSpinPart = accelGroup;
      addVolumetricBeam(0.38, 0.2, 3.0, 3.2, pal.neonPrimary, 0.42);
      break;
    }

    // 13. FORTIFIED WALL & 3-TILE AUTOMATIC GATE
    case BuildingTypeId.FortifiedWall: {
      buildFactionFortifiedWallAndGate(ctx);
      break;
    }

    // 14. ARTILLERY TURRET — Heavy Concrete Gustav Casemate + Twin Oversized Siege Howitzers
    case BuildingTypeId.ArtilleryTurret: {
      addFactionPlinth(1.94, 1.94, neonAmber);
      addMesh(createTrapezoidBastionGeo(1.74, 1.44, 0.58, 1.72), darkConcrete, 0, 0.26, 0);
      addMesh(new THREE.BoxGeometry(1.48, 0.12, 1.48), hazardSteel, 0, 0.86, 0);
      const turretGroup = new THREE.Group();
      turretGroup.position.set(0, 1.04, 0);
      addMesh(createTrapezoidBastionGeo(1.12, 0.92, 0.52, 1.18), archConcrete, 0, -0.1, -0.06, turretGroup);
      for (const bx of [-0.24, 0.24]) {
        const pivot = new THREE.Group();
        pivot.position.set(bx, 0.22, 0.28);
        pivot.rotation.x = -0.32;
        const tube = addMesh(new THREE.CylinderGeometry(0.08, 0.11, 1.56, 10), gunmetalSteel, 0, 0, 0.72, pivot);
        tube.rotation.x = Math.PI / 2;
        addMesh(new THREE.BoxGeometry(0.22, 0.2, 0.28), hazardSteel, 0, 0, 1.48, pivot);
        turretGroup.add(pivot);
      }
      blinkBeacons.push(addMesh(new THREE.BoxGeometry(0.18, 0.1, 0.1), beaconRed, 0, 0.5, 0.12, turretGroup, false));
      group.add(turretGroup);
      group.userData.turret = turretGroup;
      break;
    }

    // 15. TANK OVERCLOCK PLANT — Twin Smokestack Molten Forging Press Hall
    case BuildingTypeId.TankOverclockPlant: {
      addFactionPlinth(1.96, 1.96, neonGreen);
      addMesh(new THREE.BoxGeometry(1.66, 0.08, 1.58), apronDeck, 0, 0.26, 0);
      for (const sx of [-0.66, 0.66]) {
        addMesh(createTrapezoidBastionGeo(0.54, 0.44, 0.86, 1.56), darkConcrete, sx, 0.26, 0);
        addMesh(new THREE.CylinderGeometry(0.09, 0.12, 0.78, 8), gunmetalSteel, sx, 1.38, -0.46);
      }
      // Heavy riveted I-beam overhead truss bridges
      for (const gz of [-0.42, 0.42]) {
        addMesh(new THREE.BoxGeometry(1.56, 0.18, 0.18), hazardSteel, 0, 1.24, gz);
      }
      const turboSpin = new THREE.Group();
      turboSpin.position.set(0, 0.94, 0);
      const tRing = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.055, 6, 16), neonAmber);
      tRing.rotation.x = Math.PI / 2;
      turboSpin.add(tRing, new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.26, 0.26), beaconRed));
      group.add(turboSpin);
      group.userData.spinPart = turboSpin;
      group.userData.bobPart = turboSpin;
      group.userData.bobBaseY = 0.94;
      group.userData.bobAmp = 0.06;
      break;
    }

    // 16. TACTICAL RADAR & REPAIR DEPOT — Concrete Armored Repair Pit + Flak Radar Bunker
    case BuildingTypeId.TacticalRadarDepot: {
      addFactionPlinth(1.94, 1.94, neonAmber);
      addMesh(new THREE.BoxGeometry(1.06, 0.08, 0.98), apronDeck, -0.3, 0.26, 0.26);
      addMesh(new THREE.BoxGeometry(1.1, 0.06, 0.12), hazardSteel, -0.3, 0.3, 0.74);
      addMesh(new THREE.BoxGeometry(1.1, 0.06, 0.12), hazardSteel, -0.3, 0.3, -0.22);
      // Heavy sloped concrete radar bunker
      addMesh(createTrapezoidBastionGeo(0.92, 0.74, 0.96, 0.92), darkConcrete, 0.38, 0.26, -0.34);
      const radarAssembly = new THREE.Group();
      radarAssembly.position.set(0.38, 1.48, -0.34);
      addMesh(new THREE.BoxGeometry(0.84, 0.24, 0.14), gunmetalSteel, 0, 0, 0, radarAssembly);
      addMesh(new THREE.BoxGeometry(0.76, 0.08, 0.16), neonAmber, 0, 0, 0, radarAssembly, false);
      group.add(radarAssembly);
      group.userData.spinPart = radarAssembly;
      const droneRing = new THREE.Group();
      droneRing.position.set(-0.3, 0.76, 0.26);
      const rt = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.032, 6, 16), neonAmber);
      rt.rotation.x = Math.PI / 2;
      droneRing.add(rt);
      group.add(droneRing);
      group.userData.counterSpinPart = droneRing;
      break;
    }

    // 17–22. IRON LEGION 6 EXCLUSIVE SPECIAL RESEARCH BUILDINGS (Brutalist Steel-Foundry Architecture)
    default: {
      addFactionPlinth(1.92, 1.92, neonAmber);
      if (typeId === BuildingTypeId.IronSmelterForge) {
        // Twin Blast Furnace Crucibles + 4 Iron Smokestacks
        addMesh(createTrapezoidBastionGeo(1.66, 1.48, 0.56, 1.56), darkConcrete, 0, 0.26, 0);
        for (const sx of [-0.46, 0.46]) {
          addMesh(new THREE.CylinderGeometry(0.34, 0.4, 0.88, 10), gunmetalSteel, sx, 0.98, 0);
          addMesh(new THREE.TorusGeometry(0.36, 0.048, 6, 16), neonAmber, sx, 1.38, 0, group, false).rotation.x = Math.PI / 2;
        }
        const core = addMesh(new THREE.OctahedronGeometry(0.22, 0), beaconRed, 0, 1.48, 0, group, false);
        group.userData.spinPart = core;
        group.userData.bobPart = core;
        group.userData.bobBaseY = 1.48;
      } else if (typeId === BuildingTypeId.IronSiegeMunitions) {
        // Armored Munitions Bunker with Sawtooth Roof & Exposed Shell Silos
        addMesh(createTrapezoidBastionGeo(1.66, 1.46, 0.68, 1.56), darkConcrete, 0, 0.26, 0);
        addMesh(createSawtoothRoofGeo(1.42, 1.42, 3, 0.34), archConcrete, 0, 0.94, 0);
        for (const sx of [-0.42, 0, 0.42]) {
          addMesh(new THREE.CylinderGeometry(0.16, 0.16, 0.56, 10), hazardSteel, sx, 1.38, -0.32);
          addMesh(new THREE.ConeGeometry(0.16, 0.28, 10), teamAlloy, sx, 1.8, -0.32);
        }
        const holo = addMesh(new THREE.BoxGeometry(0.34, 0.34, 0.34), neonAmber, 0, 1.66, 0.36, group, false);
        group.userData.spinPart = holo;
      } else if (typeId === BuildingTypeId.IronTurboAssembly) {
        // Heavy Steel Bridge-Crane Assembly Yard with Giant Flywheel
        addMesh(new THREE.BoxGeometry(1.64, 0.08, 1.56), apronDeck, 0, 0.26, 0);
        for (const sx of [-0.66, 0.66]) {
          addMesh(new THREE.BoxGeometry(0.44, 1.02, 1.52), darkConcrete, sx, 0.77, 0);
          addMesh(new THREE.BoxGeometry(0.48, 0.12, 1.56), hazardSteel, sx, 1.3, 0);
        }
        addMesh(new THREE.BoxGeometry(1.68, 0.22, 0.36), archConcrete, 0, 1.44, 0);
        const warp = new THREE.Group();
        warp.position.set(0, 1.0, 0);
        warp.add(new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.06, 6, 16), neonAmber));
        group.add(warp);
        group.userData.spinPart = warp;
      } else if (typeId === BuildingTypeId.IronBunkerNetwork) {
        // Star-Fortress Reinforced Flak Dome Bunker
        addMesh(new THREE.CylinderGeometry(0.86, 0.98, 0.62, 8), darkConcrete, 0, 0.56, 0);
        addMesh(new THREE.CylinderGeometry(0.62, 0.78, 0.42, 8), archConcrete, 0, 1.06, 0);
        addMesh(new THREE.BoxGeometry(1.2, 0.14, 1.2), hazardSteel, 0, 0.88, 0);
        const halo = new THREE.Group();
        halo.position.set(0, 1.44, 0);
        const r = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.048, 6, 16), neonAmber);
        r.rotation.x = Math.PI / 2;
        halo.add(r);
        group.add(halo);
        group.userData.spinPart = halo;
      } else if (typeId === BuildingTypeId.IronThermoGenerator) {
        // Giant Hyperbolic Geothermal Furnace Chimney + Molten Flame Beam
        addMesh(createHyperbolicTowerGeo(0.84, 0.52, 0.64, 1.72, 14), darkConcrete, 0, 0.26, 0);
        addMesh(new THREE.TorusGeometry(0.64, 0.055, 8, 20), hazardSteel, 0, 1.96, 0).rotation.x = Math.PI / 2;
        const crown = new THREE.Group();
        crown.position.set(0, 2.02, 0);
        const r = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.044, 6, 18), neonAmber);
        r.rotation.x = Math.PI / 2;
        crown.add(r);
        group.add(crown);
        group.userData.spinPart = crown;
        addVolumetricBeam(0.38, 0.22, 2.5, 2.9, pal.neonSecondary, 0.38);
      } else {
        // IronArtilleryCommand: Heavy Sloped Command Bunker + Twin Long-Range Fire-Control Radar Mast
        addMesh(createTrapezoidBastionGeo(1.66, 1.38, 0.72, 1.56), darkConcrete, 0, 0.26, 0);
        addMesh(createChamferedSlabGeo(1.1, 1.1, 0.36, 0.12, 0.02), archConcrete, 0, 0.98, 0);
        const spinRing = new THREE.Group();
        spinRing.position.set(0, 1.66, 0);
        addMesh(new THREE.BoxGeometry(0.96, 0.26, 0.14), gunmetalSteel, 0, 0, 0, spinRing);
        addMesh(new THREE.BoxGeometry(0.88, 0.08, 0.18), beaconRed, 0, 0, 0, spinRing, false);
        group.add(spinRing);
        group.userData.spinPart = spinRing;
      }
      for (const bx of [-0.74, 0.74]) {
        blinkBeacons.push(addMesh(new THREE.BoxGeometry(0.09, 0.09, 0.09), beaconRed, bx, 0.82, 0.72, group, false));
      }
      break;
    }
  }
}
