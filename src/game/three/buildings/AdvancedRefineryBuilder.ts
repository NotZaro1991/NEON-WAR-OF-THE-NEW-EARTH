import * as THREE from 'three';
import { FactionId } from '../../data/factions';
import {
  BuildingBuildContext,
  createButtressTubeGeo,
  createPointedArchGeo,
  createStealthHexGeo,
  createTrapezoidBastionGeo,
} from './BuildingKit';

export interface RefineryRoboticArmRef {
  pivot: THREE.Group;
  forearm: THREE.Group;
  phase: number;
}

export interface RefineryConveyorCrystalRef {
  mesh: THREE.Mesh;
  offset: number;
  startX: number;
  endX: number;
  startZ: number;
  endZ: number;
  startY: number;
  endY: number;
}

/**
 * AAA Sci-Fi Industrial Advanced Mineral Refinery Builder (All 4 Factions + 3-Tier Visual Upgrades)
 *
 * Includes all 8 canonical industrial components with faction-specific silhouettes & materials:
 *  1. Central Processing Tower (hero centerpiece)
 *  2. Crystal Conveyor System (animated moving ore crystals)
 *  3. Ore Separation Unit (spinning centrifuge drum)
 *  4. Smelting Chamber (glowing molten furnace heat + exhaust stacks)
 *  5. Energy Reactor (pulsating power core)
 *  6. Storage Silos (pressurized mineral silos)
 *  7. Industrial Robotic Arms (articulated articulated ore-handling gantries)
 *  8. Transport Platform (harvester docking apron & guide beacons)
 *
 * Plus dynamic 3-level upgrade expansion sub-groups:
 *  - Lv.1: Basic Refinery (always visible)
 *  - Lv.2: Advanced Refinery (`refineryTier2Group`) — extra silos, elevated gantry, dual cooling stacks
 *  - Lv.3: Mega Refinery (`refineryTier3Group`) — mega crown superstructure, plasma collector rings, 3rd robotic arm
 */
export function buildAdvancedMineralRefinery(
  factionId: FactionId,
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
    neonTeam,
    neonGreen,
    neonCyan,
    neonAmber,
    neonViolet,
    blinkBeacons,
    addMesh,
    addFactionPlinth,
    addVolumetricBeam,
  } = ctx;

  // Faction-specific accent & core materials
  const primaryGlow =
    factionId === FactionId.NovaAlliance
      ? neonCyan
      : factionId === FactionId.IronLegion
        ? neonAmber
        : factionId === FactionId.PhantomOrder
          ? neonViolet
          : neonGreen;

  const secondaryGlow =
    factionId === FactionId.IronLegion
      ? neonTeam
      : factionId === FactionId.CrystalSyndicate
        ? neonAmber
        : neonGreen;

  // Dedicated molten orange smelting chamber material (realistic warm industrial glow)
  const smelterGlowMat = new THREE.MeshStandardMaterial({
    color: 0xff6a1a,
    emissive: 0xff5500,
    emissiveIntensity: 0.65,
    roughness: 0.28,
    metalness: 0.25,
    toneMapped: true,
  });

  // Dedicated pulsating reactor core material (restrained energy core glow)
  const reactorCoreMat = new THREE.MeshStandardMaterial({
    color: pal.neonPrimary,
    emissive: pal.neonPrimary,
    emissiveIntensity: 0.52,
    roughness: 0.22,
    metalness: 0.2,
    toneMapped: true,
  });

  // 0. Foundation Plinth + Reinforced Harvester Transport Platform (Component #8)
  addFactionPlinth(1.96, 1.96, primaryGlow);

  if (factionId === FactionId.PhantomOrder) {
    addMesh(createStealthHexGeo(0.78, 0.42, 0.08), apronDeck, 0, 0.23, 0.5);
  } else {
    addMesh(new THREE.BoxGeometry(1.62, 0.07, 0.72), apronDeck, 0, 0.24, 0.52);
  }
  // Yellow/hazard docking guide strips & perimeter docking lights on Transport Platform
  addMesh(new THREE.BoxGeometry(1.48, 0.02, 0.07), hazardSteel, 0, 0.285, 0.84);
  addMesh(new THREE.BoxGeometry(0.08, 0.025, 0.56), hazardSteel, -0.68, 0.285, 0.54);
  addMesh(new THREE.BoxGeometry(0.08, 0.025, 0.56), hazardSteel, 0.68, 0.285, 0.54);
  for (const bx of [-0.62, -0.22, 0.22, 0.62]) {
    const beacon = addMesh(
      new THREE.CylinderGeometry(0.035, 0.04, 0.06, 8),
      primaryGlow,
      bx,
      0.3,
      0.86,
      group,
      false,
    );
    blinkBeacons.push(beacon);
  }

  // 1. CENTRAL PROCESSING TOWER (Hero Architectural Centerpiece — distinct silhouette per faction)
  if (factionId === FactionId.NovaAlliance) {
    // Parametric Aerospace Central Processing Tower with sweeping Calatrava wing ribs
    addMesh(new THREE.CylinderGeometry(0.36, 0.48, 0.96, 16), archConcrete, 0, 0.72, -0.28);
    addMesh(new THREE.CylinderGeometry(0.3, 0.34, 0.46, 16), curtainGlass, 0, 1.38, -0.28);
    addMesh(new THREE.CylinderGeometry(0.42, 0.28, 0.14, 16), brushedTitanium, 0, 1.66, -0.28);
    addMesh(new THREE.SphereGeometry(0.28, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.52), domeGlass, 0, 1.72, -0.28);
    for (let i = 0; i < 3; i++) {
      const a = (i * Math.PI * 2) / 3 + Math.PI / 6;
      const rib = createButtressTubeGeo(
        new THREE.Vector3(Math.cos(a) * 0.52, 0.26, -0.28 + Math.sin(a) * 0.52),
        new THREE.Vector3(Math.cos(a) * 0.46, 1.15, -0.28 + Math.sin(a) * 0.46),
        new THREE.Vector3(Math.cos(a) * 0.22, 1.9, -0.28 + Math.sin(a) * 0.22),
        0.042,
        10,
        6,
      );
      addMesh(rib, brushedTitanium, 0, 0, 0);
    }
  } else if (factionId === FactionId.IronLegion) {
    // Heavy Mining Foundry Bastion Tower + Armored Steel Gantry Superstructure
    addMesh(createTrapezoidBastionGeo(0.96, 0.72, 1.02, 0.76), darkConcrete, 0, 0.26, -0.32);
    addMesh(new THREE.BoxGeometry(0.78, 0.18, 0.8), hazardSteel, 0, 1.28, -0.32);
    addMesh(new THREE.BoxGeometry(0.56, 0.48, 0.56), gunmetalSteel, 0, 1.6, -0.32);
    addMesh(new THREE.BoxGeometry(0.64, 0.1, 0.64), teamAlloy, 0, 1.86, -0.32);
    // Heavy steel exhaust smokestacks flanking the tower
    for (const sx of [-0.32, 0.32]) {
      addMesh(new THREE.CylinderGeometry(0.085, 0.115, 0.72, 8), gunmetalSteel, sx, 1.98, -0.46);
      addMesh(new THREE.CylinderGeometry(0.1, 0.1, 0.06, 8), neonAmber, sx, 2.34, -0.46, group, false);
    }
  } else if (factionId === FactionId.PhantomOrder) {
    // Quantum Mineral Processing Monolith + Levitating Plasma Halo
    addMesh(createStealthHexGeo(0.54, 0.46, 0.92), darkConcrete, 0, 0.24, -0.32);
    const spire = addMesh(new THREE.ConeGeometry(0.32, 1.25, 6), archConcrete, 0, 1.48, -0.32);
    spire.rotation.y = Math.PI / 6;
    addMesh(createPointedArchGeo(0.62, 0.11, 1.18, 0.2), brushedTitanium, 0, 0.26, -0.1);
    const halo = addMesh(new THREE.TorusGeometry(0.44, 0.032, 8, 6), neonViolet, 0, 1.62, -0.32, group, false);
    halo.rotation.x = Math.PI / 2;
  } else {
    // CrystalSyndicate — Imperial Gilded Twin-Pylon Crystal Refinery Spire
    for (const sx of [-0.34, 0.34]) {
      addMesh(createTrapezoidBastionGeo(0.42, 0.28, 1.24, 0.56), archConcrete, sx, 0.26, -0.32);
      addMesh(new THREE.ConeGeometry(0.17, 0.36, 4), brushedTitanium, sx, 1.66, -0.32).rotation.y = Math.PI / 4;
    }
    addMesh(new THREE.BoxGeometry(0.96, 0.22, 0.44), darkConcrete, 0, 1.22, -0.32);
    addMesh(new THREE.CylinderGeometry(0.18, 0.26, 0.7, 6), brushedTitanium, 0, 1.65, -0.32);
    addMesh(new THREE.OctahedronGeometry(0.22, 0), neonGreen, 0, 2.08, -0.32, group, false);
  }

  // 2. CRYSTAL CONVEYOR SYSTEM (Sloped industrial belt + continuously animated moving ore crystals)
  const conveyorGroup = new THREE.Group();
  // Conveyor bed running from transport apron (front-left) up into ore separation & smelting hub
  const beltBed = addMesh(new THREE.BoxGeometry(0.3, 0.07, 1.06), gunmetalSteel, -0.44, 0.48, 0.14, conveyorGroup);
  beltBed.rotation.x = 0.24;
  // Side guard rails
  for (const gx of [-0.58, -0.3]) {
    const rail = addMesh(new THREE.BoxGeometry(0.035, 0.11, 1.08), hazardSteel, gx, 0.52, 0.14, conveyorGroup);
    rail.rotation.x = 0.24;
  }
  // Conveyor support trestles
  addMesh(new THREE.BoxGeometry(0.28, 0.34, 0.08), darkConcrete, -0.44, 0.36, -0.22, conveyorGroup);
  addMesh(new THREE.BoxGeometry(0.28, 0.2, 0.08), darkConcrete, -0.44, 0.3, 0.48, conveyorGroup);
  group.add(conveyorGroup);

  // 5 Animated Moving Ore Crystals riding up the conveyor belt
  const conveyorCrystals: RefineryConveyorCrystalRef[] = [];
  const crystalGeo = new THREE.OctahedronGeometry(0.085, 0);
  for (let i = 0; i < 5; i++) {
    const cMesh = addMesh(crystalGeo, secondaryGlow, -0.44, 0.5, 0.5, group, false);
    cMesh.scale.set(0.95, 1.25, 0.95);
    conveyorCrystals.push({
      mesh: cMesh,
      offset: i / 5,
      startX: -0.44,
      endX: -0.44,
      startZ: 0.62,
      endZ: -0.32,
      startY: 0.42,
      endY: 0.66,
    });
  }

  // 3. ORE SEPARATION UNIT (Cyclonic rotating centrifuge drum + intake funnel)
  const separatorGroup = new THREE.Group();
  separatorGroup.position.set(-0.48, 0.78, -0.46);
  addMesh(new THREE.CylinderGeometry(0.24, 0.28, 0.52, 12), brushedTitanium, 0, 0, 0, separatorGroup);
  addMesh(new THREE.CylinderGeometry(0.27, 0.27, 0.06, 12), teamAlloy, 0, 0.22, 0, separatorGroup);
  addMesh(new THREE.CylinderGeometry(0.27, 0.27, 0.06, 12), teamAlloy, 0, -0.22, 0, separatorGroup);
  const sepRing = addMesh(new THREE.TorusGeometry(0.28, 0.028, 6, 16), primaryGlow, 0, 0, 0, separatorGroup, false);
  sepRing.rotation.x = Math.PI / 2;
  group.add(separatorGroup);

  // 4. SMELTING CHAMBER (Glowing orange molten furnace core + armored heat grates + flue stack)
  const smelterX = 0.54;
  const smelterZ = -0.34;
  addMesh(new THREE.BoxGeometry(0.56, 0.66, 0.58), darkConcrete, smelterX, 0.58, smelterZ);
  addMesh(new THREE.BoxGeometry(0.6, 0.1, 0.62), gunmetalSteel, smelterX, 0.94, smelterZ);
  // Glowing molten furnace aperture facing front & side
  addMesh(new THREE.BoxGeometry(0.36, 0.32, 0.05), smelterGlowMat, smelterX, 0.58, smelterZ + 0.29, group, false);
  addMesh(new THREE.BoxGeometry(0.05, 0.32, 0.34), smelterGlowMat, smelterX + 0.28, 0.58, smelterZ, group, false);
  // Furnace grate bars over molten glow
  for (const gy of [0.49, 0.58, 0.67]) {
    addMesh(new THREE.BoxGeometry(0.4, 0.028, 0.065), gunmetalSteel, smelterX, gy, smelterZ + 0.305);
  }
  // Thermal chimney venting industrial steam/smoke
  addMesh(new THREE.CylinderGeometry(0.11, 0.15, 0.72, 10), gunmetalSteel, smelterX, 1.32, smelterZ - 0.08);
  addMesh(new THREE.TorusGeometry(0.12, 0.025, 6, 12), smelterGlowMat, smelterX, 1.66, smelterZ - 0.08, group, false).rotation.x = Math.PI / 2;

  // 5. ENERGY REACTOR (Pulsating energy core suspended on central spine)
  const reactorPivot = new THREE.Group();
  reactorPivot.position.set(0, 1.04, 0.16);
  const reactorCore = addMesh(
    factionId === FactionId.IronLegion
      ? new THREE.CylinderGeometry(0.17, 0.17, 0.38, 10)
      : new THREE.OctahedronGeometry(0.22, 1),
    reactorCoreMat,
    0,
    0,
    0,
    reactorPivot,
    false,
  );
  const coilA = addMesh(new THREE.TorusGeometry(0.28, 0.028, 6, 18), primaryGlow, 0, 0, 0, reactorPivot, false);
  coilA.rotation.x = Math.PI / 2;
  const coilB = addMesh(new THREE.TorusGeometry(0.28, 0.022, 6, 18), brushedTitanium, 0, 0, 0, reactorPivot);
  coilB.rotation.y = Math.PI / 4;
  group.add(reactorPivot);

  // 6. STORAGE SILOS (Pressurized mineral storage cylinders with glowing fill rings)
  for (const [sx, sz] of [[-0.68, -0.02], [0.68, 0.12]] as const) {
    addMesh(new THREE.CylinderGeometry(0.19, 0.21, 0.74, 12), curtainGlass, sx, 0.62, sz);
    addMesh(new THREE.CylinderGeometry(0.21, 0.21, 0.09, 12), brushedTitanium, sx, 1.0, sz);
    addMesh(new THREE.CylinderGeometry(0.15, 0.15, 0.44, 10), secondaryGlow, sx, 0.56, sz, group, false);
    addMesh(new THREE.TorusGeometry(0.21, 0.022, 6, 14), primaryGlow, sx, 0.72, sz, group, false).rotation.x = Math.PI / 2;
  }

  // 7. INDUSTRIAL ROBOTIC ARMS (2 articulated hydraulic arms lifting/pouring ore over Transport Platform)
  const roboticArms: RefineryRoboticArmRef[] = [];
  for (const [idx, ax, az] of [
    [0, -0.26, 0.42],
    [1, 0.32, 0.36],
  ] as const) {
    const pivot = new THREE.Group();
    pivot.position.set(ax, 0.36, az);
    // Swivel pedestal
    addMesh(new THREE.CylinderGeometry(0.09, 0.12, 0.18, 8), gunmetalSteel, 0, 0.06, 0, pivot);
    // Upper boom
    const upperBoom = addMesh(new THREE.BoxGeometry(0.08, 0.46, 0.08), hazardSteel, 0, 0.34, -0.05, pivot);
    upperBoom.rotation.x = -0.26;
    // Articulated forearm + magnetic ore claw
    const forearm = new THREE.Group();
    forearm.position.set(0, 0.54, -0.12);
    addMesh(new THREE.BoxGeometry(0.065, 0.065, 0.42), brushedTitanium, 0, 0, 0.18, forearm);
    addMesh(new THREE.BoxGeometry(0.13, 0.08, 0.1), primaryGlow, 0, -0.04, 0.38, forearm, false);
    pivot.add(forearm);
    group.add(pivot);
    roboticArms.push({ pivot, forearm, phase: idx * Math.PI * 0.85 });
  }

  // =========================================================================
  // LEVEL 2 VISUAL UPGRADE EXPANSION (Advanced Refinery — unlocked at Lv.2+)
  // =========================================================================
  const tier2Group = new THREE.Group();
  tier2Group.visible = false;
  // Twin rear heavy mineral silos + armored pressure rings
  for (const sx of [-0.74, 0.74]) {
    addMesh(new THREE.CylinderGeometry(0.22, 0.25, 1.06, 12), archConcrete, sx, 0.78, -0.68, tier2Group);
    addMesh(new THREE.CylinderGeometry(0.24, 0.24, 0.1, 12), teamAlloy, sx, 1.32, -0.68, tier2Group);
    addMesh(new THREE.TorusGeometry(0.25, 0.028, 6, 16), primaryGlow, sx, 1.02, -0.68, tier2Group, false).rotation.x = Math.PI / 2;
    addMesh(new THREE.TorusGeometry(0.25, 0.024, 6, 16), secondaryGlow, sx, 0.64, -0.68, tier2Group, false).rotation.x = Math.PI / 2;
  }
  // Elevated secondary gantry bridge spanning rear silos across central tower
  addMesh(new THREE.BoxGeometry(1.56, 0.11, 0.22), brushedTitanium, 0, 1.24, -0.66, tier2Group);
  addMesh(new THREE.BoxGeometry(1.52, 0.035, 0.04), primaryGlow, 0, 1.3, -0.55, tier2Group, false);
  // Dual pressurized thermal cooling stacks
  for (const sx of [-0.24, 0.24]) {
    addMesh(new THREE.CylinderGeometry(0.09, 0.13, 0.68, 10), gunmetalSteel, sx, 1.56, -0.68, tier2Group);
    addMesh(new THREE.TorusGeometry(0.1, 0.022, 6, 12), smelterGlowMat, sx, 1.88, -0.68, tier2Group, false).rotation.x = Math.PI / 2;
  }
  group.add(tier2Group);

  // =========================================================================
  // LEVEL 3 VISUAL UPGRADE EXPANSION (Mega Refinery — unlocked at Lv.3)
  // =========================================================================
  const tier3Group = new THREE.Group();
  tier3Group.visible = false;
  // Monumental orbital plasma collector crown above Central Processing Tower
  const crown = new THREE.Group();
  crown.position.set(0, 2.24, -0.28);
  const outerRing = addMesh(new THREE.TorusGeometry(0.56, 0.042, 8, 24), primaryGlow, 0, 0, 0, crown, false);
  outerRing.rotation.x = Math.PI / 2;
  const innerRing = addMesh(new THREE.TorusGeometry(0.38, 0.03, 8, 20), secondaryGlow, 0, 0.08, 0, crown, false);
  innerRing.rotation.x = Math.PI * 0.34;
  addMesh(new THREE.OctahedronGeometry(0.19, 0), reactorCoreMat, 0, 0.12, 0, crown, false);
  tier3Group.add(crown);
  // 4 Armored Mega-Refinery corner power pylons with energy conduits
  for (const [px, pz] of [
    [-0.84, 0.36],
    [0.84, 0.36],
    [-0.84, -0.78],
    [0.84, -0.78],
  ] as const) {
    addMesh(new THREE.CylinderGeometry(0.08, 0.12, 1.18, 8), brushedTitanium, px, 0.84, pz, tier3Group);
    addMesh(new THREE.OctahedronGeometry(0.11, 0), primaryGlow, px, 1.48, pz, tier3Group, false);
  }
  // Mega-Refinery vertical volumetric energy beam (only visible at Lv.3)
  const beamGeo = new THREE.CylinderGeometry(0.1, 0.26, 2.1, 12, 1, true);
  const beamMat = new THREE.MeshBasicMaterial({
    color: pal.neonPrimary,
    transparent: true,
    opacity: 0.24,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const megaBeam = new THREE.Mesh(beamGeo, beamMat);
  megaBeam.position.set(0, 3.1, -0.28);
  tier3Group.add(megaBeam);
  group.add(tier3Group);

  // Wire standard + custom refinery animation handles into group.userData
  group.userData.bobPart = reactorPivot;
  group.userData.bobBaseY = 1.04;
  group.userData.bobAmp = 0.08;
  group.userData.spinPart = separatorGroup;
  group.userData.counterSpinPart = crown;
  group.userData.emitSteam = true;
  group.userData.isAdvancedRefinery = true;
  group.userData.refineryConveyorCrystals = conveyorCrystals;
  group.userData.refineryRoboticArms = roboticArms;
  group.userData.refineryReactorCore = reactorCore;
  group.userData.refineryReactorMat = reactorCoreMat;
  group.userData.refinerySmelterMat = smelterGlowMat;
  group.userData.refineryTier2Group = tier2Group;
  group.userData.refineryTier3Group = tier3Group;
}
