import * as THREE from 'three';
import { FactionId } from '../../data/factions';
import {
  BuildingBuildContext,
  createHyperbolicTowerGeo,
  createStealthHexGeo,
  createTrapezoidBastionGeo,
} from './BuildingKit';

/**
 * AAA 4-Faction Advanced Nuclear Power Plant Builder (Tier I / Tier II / Tier III Expandable)
 *
 * Builds four completely distinct faction reactor megastructures with realistic military PBR
 * materials, restrained non-blinding Cherenkov/Plasma/Fusion/Quantum core lighting, animated
 * turbines/rings, and modular Tier II + Tier III visual expansions:
 *
 *  1. NovaAlliance (HUMAN):    Titan Nuclear Reactor — hyperboloid cooling towers + blue-white core
 *  2. PhantomOrder (VOID):     Void Plasma Reactor — floating purple plasma core + containment claws
 *  3. IronLegion (MACHINE):    Omega Fusion Core — heavy robotic armored reactor + red-orange turbine
 *  4. CrystalSyndicate (TITAN): Celestial Zero Reactor — floating quantum core + golden-cyan rings
 */
export function buildFactionNuclearPowerPlant(
  factionId: FactionId,
  ctx: BuildingBuildContext,
): void {
  const {
    group,
    archConcrete,
    darkConcrete,
    brushedTitanium,
    gunmetalSteel,
    teamAlloy,
    domeGlass,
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

  // Dynamic Tier II & Tier III upgrade expansion sub-groups (toggled by building.upgradeLevel in renderer)
  const tier2Group = new THREE.Group();
  tier2Group.name = 'ReactorTier2Expansion';
  tier2Group.visible = false;
  group.add(tier2Group);

  const tier3Group = new THREE.Group();
  tier3Group.name = 'ReactorTier3Expansion';
  tier3Group.visible = false;
  group.add(tier3Group);

  if (factionId === FactionId.NovaAlliance) {
    // =========================================================================
    // FACTION 1 (HUMAN): TITAN NUCLEAR REACTOR
    // Industrial hyperboloid cooling tower + pressurized containment dome + blue-white core
    // =========================================================================
    const cherenkovCoreMat = new THREE.MeshStandardMaterial({
      color: 0x7dd3fc,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.56,
      roughness: 0.2,
      metalness: 0.18,
      toneMapped: true,
    });

    addFactionPlinth(1.94, 1.94, neonCyan);

    // Primary hyperboloid industrial cooling tower (left-rear)
    addMesh(createHyperbolicTowerGeo(0.46, 0.3, 0.36, 1.38, 18), archConcrete, -0.34, 0.24, -0.24);
    addMesh(new THREE.TorusGeometry(0.36, 0.036, 8, 22), brushedTitanium, -0.34, 1.61, -0.24).rotation.x =
      Math.PI / 2;
    addMesh(new THREE.CylinderGeometry(0.28, 0.28, 0.06, 16), cherenkovCoreMat, -0.34, 1.54, -0.24, group, false);

    // Pressurized concrete & titanium containment vessel (right-front)
    addMesh(new THREE.CylinderGeometry(0.44, 0.48, 0.64, 18), darkConcrete, 0.34, 0.56, 0.16);
    addMesh(
      new THREE.SphereGeometry(0.43, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.52),
      brushedTitanium,
      0.34,
      0.88,
      0.16,
    );
    // Viewing glass collar revealing blue-white Cherenkov reactor vessel
    addMesh(new THREE.CylinderGeometry(0.45, 0.45, 0.16, 18), domeGlass, 0.34, 0.72, 0.16);
    const coreVessel = addMesh(
      new THREE.CylinderGeometry(0.24, 0.24, 0.38, 14),
      cherenkovCoreMat,
      0.34,
      0.72,
      0.16,
      group,
      false,
    );

    // High-voltage coolant bridge pipe linking containment dome to cooling tower
    const pipe = addMesh(new THREE.CylinderGeometry(0.085, 0.085, 0.84, 10), gunmetalSteel, 0.0, 0.68, -0.04);
    pipe.rotation.z = Math.PI / 2;
    pipe.rotation.y = 0.52;

    // Rotating cooling exhaust fan atop tower
    const spinPart = new THREE.Group();
    spinPart.position.set(-0.34, 1.58, -0.24);
    for (let i = 0; i < 4; i++) {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.03, 0.08), gunmetalSteel);
      blade.rotation.y = (i * Math.PI) / 4;
      spinPart.add(blade);
    }
    group.add(spinPart);

    // Counter-rotating magnetic coolant ring around containment crown
    const counterSpinPart = new THREE.Group();
    counterSpinPart.position.set(0.34, 1.18, 0.16);
    const magRing = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.026, 8, 22), cherenkovCoreMat);
    magRing.rotation.x = Math.PI / 2;
    counterSpinPart.add(magRing);
    group.add(counterSpinPart);

    // TIER II EXPANSION: Twin secondary cooling tower + armored capacitor battery
    addMesh(
      createHyperbolicTowerGeo(0.32, 0.21, 0.25, 1.06, 14),
      archConcrete,
      0.38,
      0.24,
      -0.46,
      tier2Group,
    );
    addMesh(new THREE.BoxGeometry(0.54, 0.32, 0.32), gunmetalSteel, -0.34, 0.4, 0.48, tier2Group);
    addMesh(new THREE.BoxGeometry(0.46, 0.06, 0.24), cherenkovCoreMat, -0.34, 0.58, 0.48, tier2Group, false);

    // TIER III EXPANSION: Triple orbital arc-stabilizer pylons + crown fusion condenser
    for (let i = 0; i < 3; i++) {
      const a = (i * Math.PI * 2) / 3 + 0.4;
      const pylon = addMesh(
        new THREE.BoxGeometry(0.11, 1.02, 0.14),
        brushedTitanium,
        0.34 + Math.cos(a) * 0.54,
        0.82,
        0.16 + Math.sin(a) * 0.54,
        tier3Group,
      );
      pylon.rotation.y = -a;
      const beacon = addMesh(
        new THREE.SphereGeometry(0.055, 8, 8),
        cherenkovCoreMat,
        0.34 + Math.cos(a) * 0.54,
        1.36,
        0.16 + Math.sin(a) * 0.54,
        tier3Group,
        false,
      );
      blinkBeacons.push(beacon);
    }
    const crownRing = addMesh(
      new THREE.TorusGeometry(0.54, 0.036, 8, 26),
      teamAlloy,
      0.34,
      1.36,
      0.16,
      tier3Group,
    );
    crownRing.rotation.x = Math.PI / 2;

    group.userData.bobPart = coreVessel;
    group.userData.bobBaseY = 0.72;
    group.userData.bobAmp = 0.04;
    group.userData.spinPart = spinPart;
    group.userData.counterSpinPart = counterSpinPart;
    group.userData.emitSteam = true;
    group.userData.reactorCoreMat = cherenkovCoreMat;
    addVolumetricBeam(0.18, 0.08, 1.5, 1.95, 0x38bdf8, 0.16);
  } else if (factionId === FactionId.PhantomOrder) {
    // =========================================================================
    // FACTION 2 (VOID / ALIEN): VOID PLASMA REACTOR
    // Organic-obsidian containment claws + floating purple plasma core
    // =========================================================================
    const voidCoreMat = new THREE.MeshStandardMaterial({
      color: 0xd8b4fe,
      emissive: 0xa855f7,
      emissiveIntensity: 0.62,
      roughness: 0.18,
      metalness: 0.22,
      toneMapped: true,
    });

    addFactionPlinth(1.92, 1.92, neonViolet);
    addMesh(createStealthHexGeo(0.76, 0.76, 0.26), darkConcrete, 0, 0.22, 0);

    // 4 curved obsidian-biomech containment ribs arching inward around floating plasma core
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 + Math.PI / 4;
      const rib = addMesh(
        new THREE.ConeGeometry(0.2, 1.62, 4),
        archConcrete,
        Math.cos(a) * 0.58,
        0.96,
        Math.sin(a) * 0.58,
      );
      rib.rotation.y = -a;
      rib.rotation.z = Math.cos(a) * 0.24;
      rib.rotation.x = -Math.sin(a) * 0.24;

      const vein = addMesh(
        new THREE.BoxGeometry(0.036, 1.18, 0.036),
        voidCoreMat,
        Math.cos(a) * 0.44,
        0.98,
        Math.sin(a) * 0.44,
        group,
        false,
      );
      vein.rotation.z = Math.cos(a) * 0.24;
      vein.rotation.x = -Math.sin(a) * 0.24;
    }

    // Floating Purple Plasma Singularity Core
    const plasmaOrb = addMesh(new THREE.OctahedronGeometry(0.28, 1), voidCoreMat, 0, 1.24, 0, group, false);

    const spinPart = new THREE.Group();
    spinPart.position.set(0, 1.24, 0);
    const r1 = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.028, 6, 18), voidCoreMat);
    r1.rotation.x = Math.PI * 0.34;
    spinPart.add(r1);
    group.add(spinPart);

    const counterSpinPart = new THREE.Group();
    counterSpinPart.position.set(0, 1.24, 0);
    const r2 = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.024, 6, 6), brushedTitanium);
    r2.rotation.x = -Math.PI * 0.38;
    counterSpinPart.add(r2);
    group.add(counterSpinPart);

    // TIER II EXPANSION: Twin levitating phase-resonator obelisks
    for (const sx of [-0.72, 0.72]) {
      addMesh(new THREE.OctahedronGeometry(0.16, 0), archConcrete, sx, 0.88, 0, tier2Group);
      const crystal = addMesh(new THREE.OctahedronGeometry(0.09, 0), voidCoreMat, sx, 1.22, 0, tier2Group, false);
      blinkBeacons.push(crystal);
    }

    // TIER III EXPANSION: Crown void-aperture halo + upper phase needles
    const crownHalo = addMesh(new THREE.TorusGeometry(0.62, 0.034, 6, 6), gunmetalSteel, 0, 1.66, 0, tier3Group);
    crownHalo.rotation.x = Math.PI / 2;
    const crownGlow = addMesh(
      new THREE.TorusGeometry(0.56, 0.022, 6, 18),
      voidCoreMat,
      0,
      1.66,
      0,
      tier3Group,
      false,
    );
    crownGlow.rotation.x = Math.PI / 2;
    addMesh(new THREE.ConeGeometry(0.11, 0.44, 4), voidCoreMat, 0, 1.92, 0, tier3Group, false);

    group.userData.bobPart = plasmaOrb;
    group.userData.bobBaseY = 1.24;
    group.userData.bobAmp = 0.085;
    group.userData.spinPart = spinPart;
    group.userData.counterSpinPart = counterSpinPart;
    group.userData.emitSteam = true;
    group.userData.reactorCoreMat = voidCoreMat;
    addVolumetricBeam(0.18, 0.07, 1.65, 2.0, 0xa855f7, 0.18);
  } else if (factionId === FactionId.IronLegion) {
    // =========================================================================
    // FACTION 3 (MACHINE / IRON REIGN): OMEGA FUSION CORE
    // Heavy robotic forged-steel armored chassis + giant red-orange rotating plasma turbine
    // =========================================================================
    const fusionCoreMat = new THREE.MeshStandardMaterial({
      color: 0xfdba74,
      emissive: 0xf97316,
      emissiveIntensity: 0.62,
      roughness: 0.24,
      metalness: 0.28,
      toneMapped: true,
    });

    addFactionPlinth(1.96, 1.96, neonAmber);

    // Massive octagonal forged-steel armored reactor bastion
    addMesh(createTrapezoidBastionGeo(1.54, 1.32, 0.54, 1.54), darkConcrete, 0, 0.24, 0);
    // Four heavy corner hydraulic blast buttresses with hazard banding
    for (const sx of [-0.62, 0.62]) {
      for (const sz of [-0.62, 0.62]) {
        addMesh(new THREE.BoxGeometry(0.24, 0.92, 0.24), gunmetalSteel, sx, 0.66, sz);
        addMesh(new THREE.BoxGeometry(0.27, 0.09, 0.27), hazardSteel, sx, 0.92, sz);
      }
    }

    // Exposed Armored Fusion Core Drum & Rotating Red-Orange Plasma Turbine
    addMesh(new THREE.CylinderGeometry(0.56, 0.62, 0.34, 12), gunmetalSteel, 0, 0.94, 0);
    const fusionCore = addMesh(
      new THREE.CylinderGeometry(0.32, 0.32, 0.42, 12),
      fusionCoreMat,
      0,
      1.04,
      0,
      group,
      false,
    );

    const spinPart = new THREE.Group();
    spinPart.position.set(0, 1.18, 0);
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 0.48), brushedTitanium);
      fin.position.set(Math.cos(a) * 0.36, 0, Math.sin(a) * 0.36);
      fin.rotation.y = -a;
      spinPart.add(fin);
    }
    const turbineHub = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.04, 8, 20), fusionCoreMat);
    turbineHub.rotation.x = Math.PI / 2;
    spinPart.add(turbineHub);
    group.add(spinPart);

    const counterSpinPart = new THREE.Group();
    counterSpinPart.position.set(0, 1.38, 0);
    const upperRotor = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.032, 6, 16), hazardSteel);
    upperRotor.rotation.x = Math.PI / 2;
    counterSpinPart.add(upperRotor);
    group.add(counterSpinPart);

    // TIER II EXPANSION: Twin angled furnace exhaust stacks + heat radiator banks
    for (const sx of [-0.68, 0.68]) {
      const stack = addMesh(new THREE.CylinderGeometry(0.11, 0.15, 1.18, 10), gunmetalSteel, sx, 1.16, -0.34, tier2Group);
      stack.rotation.z = sx > 0 ? -0.14 : 0.14;
      addMesh(new THREE.CylinderGeometry(0.13, 0.13, 0.08, 10), hazardSteel, sx * 1.06, 1.64, -0.34, tier2Group);
    }

    // TIER III EXPANSION: Heavy robotic induction containment cage + dorsal fusion arc emitter
    for (const sx of [-0.52, 0.52]) {
      const archLeg = addMesh(new THREE.BoxGeometry(0.14, 0.72, 0.18), teamAlloy, sx, 1.48, 0, tier3Group);
      archLeg.rotation.z = sx > 0 ? 0.35 : -0.35;
    }
    addMesh(new THREE.BoxGeometry(0.92, 0.14, 0.24), gunmetalSteel, 0, 1.8, 0, tier3Group);
    const apexBeacon = addMesh(new THREE.CylinderGeometry(0.14, 0.18, 0.16, 8), fusionCoreMat, 0, 1.92, 0, tier3Group, false);
    blinkBeacons.push(apexBeacon);

    group.userData.bobPart = fusionCore;
    group.userData.bobBaseY = 1.04;
    group.userData.bobAmp = 0.035;
    group.userData.spinPart = spinPart;
    group.userData.counterSpinPart = counterSpinPart;
    group.userData.emitSteam = true;
    group.userData.reactorCoreMat = fusionCoreMat;
    addVolumetricBeam(0.2, 0.1, 1.55, 2.05, 0xf97316, 0.17);
  } else {
    // =========================================================================
    // FACTION 4 (QUANTUM / TITAN FEDERATION): CELESTIAL ZERO REACTOR
    // Gilded titanium colonnade + floating golden-cyan zero-point core & astrolabe rings
    // =========================================================================
    const quantumCoreMat = new THREE.MeshStandardMaterial({
      color: 0x6ee7b7,
      emissive: 0x10b981,
      emissiveIntensity: 0.58,
      roughness: 0.18,
      metalness: 0.26,
      toneMapped: true,
    });
    const goldTrimMat = new THREE.MeshStandardMaterial({
      color: 0xd4a437,
      emissive: 0xb45309,
      emissiveIntensity: 0.14,
      roughness: 0.3,
      metalness: 0.88,
    });

    addFactionPlinth(1.92, 1.92, neonGreen);
    // Stepped circular titanium-gold dais
    addMesh(new THREE.CylinderGeometry(0.82, 0.88, 0.18, 16), archConcrete, 0, 0.32, 0);
    addMesh(new THREE.CylinderGeometry(0.68, 0.72, 0.1, 16), goldTrimMat, 0, 0.44, 0);

    // 6 sculpted perimeter quantum emitter columns
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      addMesh(new THREE.CylinderGeometry(0.065, 0.08, 0.84, 8), brushedTitanium, Math.cos(a) * 0.66, 0.84, Math.sin(a) * 0.66);
      addMesh(new THREE.CylinderGeometry(0.085, 0.085, 0.08, 8), goldTrimMat, Math.cos(a) * 0.66, 1.24, Math.sin(a) * 0.66);
    }

    // Floating Zero-Point Quantum Core
    const zeroCore = addMesh(new THREE.OctahedronGeometry(0.27, 0), quantumCoreMat, 0, 1.12, 0, group, false);

    // Dual counter-rotating golden-cyan celestial astrolabe rings
    const spinPart = new THREE.Group();
    spinPart.position.set(0, 1.12, 0);
    const goldRing = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.032, 8, 24), goldTrimMat);
    goldRing.rotation.x = Math.PI * 0.32;
    spinPart.add(goldRing);
    group.add(spinPart);

    const counterSpinPart = new THREE.Group();
    counterSpinPart.position.set(0, 1.12, 0);
    const cyanRing = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.025, 8, 22), quantumCoreMat);
    cyanRing.rotation.x = -Math.PI * 0.36;
    counterSpinPart.add(cyanRing);
    group.add(counterSpinPart);

    // TIER II EXPANSION: Four floating golden-emerald harmonic obelisk pylons
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 + Math.PI / 4;
      addMesh(
        new THREE.ConeGeometry(0.11, 0.64, 4),
        goldTrimMat,
        Math.cos(a) * 0.78,
        0.78,
        Math.sin(a) * 0.78,
        tier2Group,
      );
      const tip = addMesh(
        new THREE.OctahedronGeometry(0.06, 0),
        quantumCoreMat,
        Math.cos(a) * 0.78,
        1.22,
        Math.sin(a) * 0.78,
        tier2Group,
        false,
      );
      blinkBeacons.push(tip);
    }

    // TIER III EXPANSION: Grand gilded celestial zero-point halo crown
    const haloCrown = addMesh(new THREE.TorusGeometry(0.66, 0.04, 8, 28), goldTrimMat, 0, 1.62, 0, tier3Group);
    haloCrown.rotation.x = Math.PI / 2;
    const innerHalo = addMesh(
      new THREE.TorusGeometry(0.56, 0.022, 8, 24),
      quantumCoreMat,
      0,
      1.68,
      0,
      tier3Group,
      false,
    );
    innerHalo.rotation.x = Math.PI / 2;
    addMesh(new THREE.OctahedronGeometry(0.15, 0), goldTrimMat, 0, 1.94, 0, tier3Group);

    group.userData.bobPart = zeroCore;
    group.userData.bobBaseY = 1.12;
    group.userData.bobAmp = 0.08;
    group.userData.spinPart = spinPart;
    group.userData.counterSpinPart = counterSpinPart;
    group.userData.emitSteam = true;
    group.userData.reactorCoreMat = quantumCoreMat;
    addVolumetricBeam(0.18, 0.08, 1.6, 2.0, 0x10b981, 0.16);
  }

  // Expose upgrade expansion sub-groups for real-time Tier I/II/III visual progression in NeonBattlefield3D
  group.userData.reactorTier2Group = tier2Group;
  group.userData.reactorTier3Group = tier3Group;
}
