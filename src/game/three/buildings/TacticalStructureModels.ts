import * as THREE from 'three';
import { BuildingTypeId } from '../../data/buildingTemplates';
import { BuildingBuildContext } from './BuildingKit';

/**
 * Bespoke procedural 3D architectural models for:
 *  - 4 Faction-Unique Nuclear Command Centers
 *  - 4 Faction-Unique Special Ability Command Centers
 *  - 5 Map Control Structures (Radar Station, Quantum Scanner, Satellite Uplink, Jamming Station, Recon Tower)
 *
 * Returns true if typeId was handled by this builder.
 */
export function buildTacticalStructureModel(
  typeId: BuildingTypeId,
  ctx: BuildingBuildContext,
): boolean {
  const {
    group,
    archConcrete,
    darkConcrete,
    brushedTitanium,
    gunmetalSteel,
    teamAlloy,
    curtainGlass,
    domeGlass,
    hazardSteel,
    neonTeam,
    neonCyan,
    neonViolet,
    neonAmber,
    neonGreen,
    beaconRed,
    blinkBeacons,
    addMesh,
    addFactionPlinth,
    addVolumetricBeam,
  } = ctx;

  const setSpinner = (obj: THREE.Object3D) => {
    group.userData.radarDish = obj;
  };

  switch (typeId) {
    // ==================== 4 FACTION NUCLEAR COMMAND CENTERS ====================

    case BuildingTypeId.NovaNuclearCommand: {
      // NEO CORPS: Aerospace Orbital Fusion Launch Bay (3x3)
      addFactionPlinth(2.9, 2.9, neonCyan);
      // Sleek octagonal launch housing
      addMesh(new THREE.CylinderGeometry(1.18, 1.38, 0.55, 8), archConcrete, 0, 0.42, 0);
      addMesh(new THREE.CylinderGeometry(0.95, 1.12, 0.45, 8), brushedTitanium, 0, 0.85, 0);
      // Recessed glowing launch shaft
      addMesh(new THREE.CylinderGeometry(0.56, 0.62, 0.36, 16), darkConcrete, 0, 1.06, 0);
      addMesh(new THREE.CylinderGeometry(0.46, 0.46, 0.12, 16), neonCyan, 0, 1.2, 0, group, false);
      // Fusion Warhead Missile Tip poking out of silo
      const warhead = new THREE.Group();
      warhead.position.set(0, 1.48, 0);
      addMesh(new THREE.CylinderGeometry(0.24, 0.32, 0.9, 12), brushedTitanium, 0, 0, 0, warhead);
      addMesh(new THREE.ConeGeometry(0.24, 0.56, 12), neonCyan, 0, 0.72, 0, warhead, false);
      addMesh(new THREE.TorusGeometry(0.32, 0.04, 8, 20), teamAlloy, 0, 0.22, 0, warhead).rotation.x = Math.PI / 2;
      group.add(warhead);
      // 4 Aerodynamic Containment Stabilizer Wings
      for (let i = 0; i < 4; i++) {
        const ang = (i * Math.PI) / 2 + Math.PI / 4;
        const wing = new THREE.Group();
        wing.rotation.y = ang;
        addMesh(new THREE.BoxGeometry(0.26, 1.35, 0.62), archConcrete, 0.92, 0.92, 0, wing);
        addMesh(new THREE.BoxGeometry(0.08, 1.15, 0.66), neonCyan, 0.78, 0.96, 0, wing, false);
        group.add(wing);
      }
      // Rotating orbital telemetry ring
      const ring = addMesh(new THREE.TorusGeometry(1.06, 0.055, 8, 28), neonCyan, 0, 1.65, 0, group, false);
      ring.rotation.x = Math.PI / 2;
      setSpinner(ring);
      addVolumetricBeam(0.22, 0.52, 2.6, 2.2, 0x22d3ee, 0.38);
      return true;
    }

    case BuildingTypeId.IronNuclearSilo: {
      // IRON REIGN: Heavy Brutalist Tsar ICBM Silo Fortress (3x3)
      addFactionPlinth(2.92, 2.92, neonAmber);
      // Sloped concrete bunker armor skirt
      addMesh(new THREE.BoxGeometry(2.65, 0.68, 2.65), darkConcrete, 0, 0.44, 0);
      addMesh(new THREE.BoxGeometry(2.28, 0.42, 2.28), archConcrete, 0, 0.95, 0);
      // Massive split blast doors slightly parted
      addMesh(new THREE.BoxGeometry(0.75, 0.24, 1.48), gunmetalSteel, -0.68, 1.24, 0);
      addMesh(new THREE.BoxGeometry(0.75, 0.24, 1.48), gunmetalSteel, 0.68, 1.24, 0);
      addMesh(new THREE.BoxGeometry(0.14, 0.26, 1.52), hazardSteel, -0.32, 1.25, 0);
      addMesh(new THREE.BoxGeometry(0.14, 0.26, 1.52), hazardSteel, 0.32, 1.25, 0);
      // Heavy Thermobaric Tsar ICBM Warhead
      addMesh(new THREE.CylinderGeometry(0.32, 0.38, 1.28, 12), gunmetalSteel, 0, 1.66, 0);
      addMesh(new THREE.ConeGeometry(0.32, 0.64, 12), teamAlloy, 0, 2.62, 0);
      addMesh(new THREE.TorusGeometry(0.37, 0.05, 8, 16), neonAmber, 0, 2.15, 0, group, false).rotation.x = Math.PI / 2;
      // 4 Exhaust Chimney Stacks + Flashing Red Hazard Beacons
      for (const sx of [-1.06, 1.06]) {
        for (const sz of [-1.06, 1.06]) {
          addMesh(new THREE.CylinderGeometry(0.18, 0.24, 1.3, 8), gunmetalSteel, sx, 0.92, sz);
          addMesh(new THREE.BoxGeometry(0.42, 0.14, 0.42), hazardSteel, sx, 0.56, sz);
          const bcn = addMesh(new THREE.SphereGeometry(0.08, 8, 8), beaconRed, sx, 1.64, sz, group, false);
          blinkBeacons.push(bcn);
        }
      }
      addVolumetricBeam(0.2, 0.45, 2.2, 2.5, 0xff5a1f, 0.34);
      return true;
    }

    case BuildingTypeId.VoidSingularityVault: {
      // VOID SYNDICATE: Gothic Singularity Antimatter Nuke Vault (3x3)
      addFactionPlinth(2.88, 2.88, neonViolet);
      addMesh(new THREE.CylinderGeometry(1.12, 1.38, 0.62, 6), darkConcrete, 0, 0.42, 0);
      // 6 Curved Obsidian Containment Spires arcing over the Singularity Core
      for (let i = 0; i < 6; i++) {
        const ang = (i * Math.PI) / 3;
        const spire = new THREE.Group();
        spire.rotation.y = ang;
        const pillar = addMesh(new THREE.ConeGeometry(0.24, 2.35, 4), archConcrete, 0.92, 1.48, 0, spire);
        pillar.rotation.z = 0.24;
        addMesh(new THREE.BoxGeometry(0.06, 1.65, 0.08), neonViolet, 0.72, 1.35, 0, spire, false);
        group.add(spire);
      }
      // Levitating Dark Singularity Orb + Spinning Containment Gyro
      const gyro = new THREE.Group();
      gyro.position.set(0, 1.92, 0);
      addMesh(new THREE.SphereGeometry(0.38, 16, 16), darkConcrete, 0, 0, 0, gyro);
      const r1 = addMesh(new THREE.TorusGeometry(0.62, 0.05, 8, 24), neonViolet, 0, 0, 0, gyro, false);
      r1.rotation.x = Math.PI / 3;
      const r2 = addMesh(new THREE.TorusGeometry(0.78, 0.04, 8, 24), neonCyan, 0, 0, 0, gyro, false);
      r2.rotation.y = Math.PI / 3;
      group.add(gyro);
      setSpinner(gyro);
      addVolumetricBeam(0.24, 0.62, 2.8, 2.4, 0xa855f7, 0.4);
      return true;
    }

    case BuildingTypeId.TitanSolarNukeSpire: {
      // TITAN FEDERATION: Imperial Ziggurat Quantum Cascade Spire (3x3)
      addFactionPlinth(2.92, 2.92, neonGreen);
      // Stepped golden-sandstone ziggurat tiers
      addMesh(new THREE.BoxGeometry(2.48, 0.46, 2.48), archConcrete, 0, 0.36, 0);
      addMesh(new THREE.BoxGeometry(1.88, 0.48, 1.88), darkConcrete, 0, 0.82, 0);
      addMesh(new THREE.BoxGeometry(1.36, 0.52, 1.36), brushedTitanium, 0, 1.3, 0);
      // Tall Emerald Quantum Crystal Warhead Obelisk
      const obelisk = new THREE.Group();
      obelisk.position.set(0, 2.15, 0);
      addMesh(new THREE.OctahedronGeometry(0.56, 0), neonGreen, 0, 0, 0, obelisk, false);
      const halo = addMesh(new THREE.TorusGeometry(0.86, 0.055, 8, 24), brushedTitanium, 0, 0, 0, obelisk);
      halo.rotation.x = Math.PI / 2;
      group.add(obelisk);
      setSpinner(obelisk);
      // 4 Golden Corner Finials
      for (const sx of [-1.02, 1.02]) {
        for (const sz of [-1.02, 1.02]) {
          addMesh(new THREE.CylinderGeometry(0.12, 0.18, 1.38, 6), brushedTitanium, sx, 0.92, sz);
          addMesh(new THREE.OctahedronGeometry(0.14, 0), neonGreen, sx, 1.72, sz, group, false);
        }
      }
      addVolumetricBeam(0.22, 0.55, 2.9, 2.5, 0x22c55e, 0.42);
      return true;
    }

    // ==================== 4 FACTION SPECIAL ABILITY COMMAND CENTERS ====================

    case BuildingTypeId.NovaTacticalOps: {
      // NEO CORPS: Aerospace Tactical Air-Command & Shield Dome Hub (2x2)
      addFactionPlinth(1.94, 1.94, neonCyan);
      addMesh(new THREE.CylinderGeometry(0.76, 0.88, 0.56, 12), archConcrete, 0, 0.4, 0);
      addMesh(new THREE.SphereGeometry(0.62, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), domeGlass, 0, 0.68, 0);
      // Swept aerospace uplink fins + spinning holo-dish
      const dish = new THREE.Group();
      dish.position.set(0, 1.34, 0);
      addMesh(new THREE.TorusGeometry(0.46, 0.04, 8, 20), neonCyan, 0, 0, 0, dish, false).rotation.x = Math.PI / 2;
      addMesh(new THREE.ConeGeometry(0.28, 0.34, 8), brushedTitanium, 0, 0.22, 0, dish);
      group.add(dish);
      setSpinner(dish);
      return true;
    }

    case BuildingTypeId.IronSiegeCommand: {
      // IRON REIGN: Heavy Artillery & Orbital Drop-Pod Command Bunker (2x2)
      addFactionPlinth(1.96, 1.96, neonAmber);
      addMesh(new THREE.BoxGeometry(1.74, 0.66, 1.74), darkConcrete, 0, 0.44, 0);
      addMesh(new THREE.BoxGeometry(1.32, 0.38, 1.32), archConcrete, 0, 0.92, 0);
      // Twin elevated siege telemetry barrels + rotating radar mast
      const turret = new THREE.Group();
      turret.position.set(0, 1.24, 0);
      addMesh(new THREE.BoxGeometry(0.66, 0.34, 0.72), gunmetalSteel, 0, 0, 0, turret);
      const b1 = addMesh(new THREE.CylinderGeometry(0.08, 0.1, 0.92, 8), brushedTitanium, -0.18, 0.22, 0.34, turret);
      b1.rotation.x = Math.PI / 3;
      const b2 = addMesh(new THREE.CylinderGeometry(0.08, 0.1, 0.92, 8), brushedTitanium, 0.18, 0.22, 0.34, turret);
      b2.rotation.x = Math.PI / 3;
      addMesh(new THREE.BoxGeometry(0.56, 0.08, 0.2), neonAmber, 0, 0.22, -0.18, turret, false);
      group.add(turret);
      setSpinner(turret);
      return true;
    }

    case BuildingTypeId.VoidShadowConduit: {
      // VOID SYNDICATE: Gothic EMP & Phantom Warp Conduit (2x2)
      addFactionPlinth(1.92, 1.92, neonViolet);
      addMesh(new THREE.CylinderGeometry(0.74, 0.92, 0.52, 6), darkConcrete, 0, 0.38, 0);
      for (let i = 0; i < 4; i++) {
        const ang = (i * Math.PI) / 2 + Math.PI / 4;
        const blade = addMesh(new THREE.ConeGeometry(0.18, 1.48, 4), archConcrete, Math.cos(ang) * 0.62, 1.08, Math.sin(ang) * 0.62);
        blade.rotation.y = ang;
      }
      const core = new THREE.Group();
      core.position.set(0, 1.38, 0);
      addMesh(new THREE.OctahedronGeometry(0.32, 0), neonViolet, 0, 0, 0, core, false);
      addMesh(new THREE.TorusGeometry(0.52, 0.04, 8, 18), neonCyan, 0, 0, 0, core, false).rotation.x = Math.PI / 2;
      group.add(core);
      setSpinner(core);
      return true;
    }

    case BuildingTypeId.TitanAegisSanctum: {
      // TITAN FEDERATION: Imperial Emerald Energy Cannon & Sanctuary Hub (2x2)
      addFactionPlinth(1.94, 1.94, neonGreen);
      addMesh(new THREE.BoxGeometry(1.66, 0.44, 1.66), archConcrete, 0, 0.34, 0);
      addMesh(new THREE.CylinderGeometry(0.68, 0.78, 0.46, 8), brushedTitanium, 0, 0.78, 0);
      addMesh(new THREE.SphereGeometry(0.54, 16, 12), domeGlass, 0, 1.18, 0);
      const crown = new THREE.Group();
      crown.position.set(0, 1.46, 0);
      addMesh(new THREE.TorusGeometry(0.6, 0.05, 8, 20), brushedTitanium, 0, 0, 0, crown).rotation.x = Math.PI / 2;
      addMesh(new THREE.OctahedronGeometry(0.24, 0), neonGreen, 0, 0.25, 0, crown, false);
      group.add(crown);
      setSpinner(crown);
      return true;
    }

    // ==================== 5 MAP CONTROL STRUCTURES ====================

    case BuildingTypeId.RadarStation: {
      // Rotating Phased-Array Radar Station (2x2)
      addFactionPlinth(1.88, 1.88, neonTeam);
      addMesh(new THREE.BoxGeometry(1.42, 0.56, 1.42), archConcrete, 0, 0.4, 0);
      addMesh(new THREE.CylinderGeometry(0.34, 0.46, 0.62, 10), gunmetalSteel, 0, 0.96, 0);
      const dish = new THREE.Group();
      dish.position.set(0, 1.44, 0);
      const parabola = addMesh(
        new THREE.CylinderGeometry(0.66, 0.22, 0.26, 14, 1, true),
        brushedTitanium,
        0,
        0.16,
        0,
        dish,
      );
      parabola.rotation.x = Math.PI * 0.36;
      addMesh(new THREE.BoxGeometry(0.08, 0.58, 0.08), neonCyan, 0, 0.32, 0.16, dish, false);
      addMesh(new THREE.SphereGeometry(0.09, 8, 8), neonCyan, 0, 0.56, 0.24, dish, false);
      group.add(dish);
      setSpinner(dish);
      return true;
    }

    case BuildingTypeId.QuantumScanner: {
      // Stealth-Detecting Dual-Ring Quantum Scanner (2x2)
      addFactionPlinth(1.88, 1.88, neonViolet);
      addMesh(new THREE.CylinderGeometry(0.72, 0.86, 0.52, 8), darkConcrete, 0, 0.38, 0);
      addMesh(new THREE.CylinderGeometry(0.42, 0.56, 0.52, 8), curtainGlass, 0, 0.86, 0);
      const scanner = new THREE.Group();
      scanner.position.set(0, 1.46, 0);
      const r1 = addMesh(new THREE.TorusGeometry(0.58, 0.045, 8, 22), neonViolet, 0, 0, 0, scanner, false);
      r1.rotation.x = Math.PI / 2.4;
      const r2 = addMesh(new THREE.TorusGeometry(0.4, 0.04, 8, 18), neonCyan, 0, 0, 0, scanner, false);
      r2.rotation.z = Math.PI / 3;
      addMesh(new THREE.OctahedronGeometry(0.2, 0), neonViolet, 0, 0, 0, scanner, false);
      group.add(scanner);
      setSpinner(scanner);
      return true;
    }

    case BuildingTypeId.SatelliteUplink: {
      // High-Gain Orbital Satellite Uplink Dish (2x2)
      addFactionPlinth(1.94, 1.94, neonAmber);
      addMesh(new THREE.BoxGeometry(1.58, 0.5, 1.58), darkConcrete, 0, 0.38, 0);
      addMesh(new THREE.CylinderGeometry(0.32, 0.5, 0.72, 8), archConcrete, 0, 0.94, 0);
      const uplink = new THREE.Group();
      uplink.position.set(0, 1.5, 0);
      const bigDish = addMesh(new THREE.ConeGeometry(0.82, 0.36, 16, 1, true), brushedTitanium, 0, 0.14, 0, uplink);
      bigDish.rotation.x = Math.PI + 0.35;
      addMesh(new THREE.CylinderGeometry(0.05, 0.07, 0.85, 8), neonAmber, 0, 0.44, 0, uplink, false);
      addMesh(new THREE.SphereGeometry(0.11, 8, 8), neonAmber, 0, 0.86, 0, uplink, false);
      group.add(uplink);
      setSpinner(uplink);
      addVolumetricBeam(0.14, 0.38, 2.2, 2.2, 0xfacc15, 0.32);
      return true;
    }

    case BuildingTypeId.JammingStation: {
      // Twin-Coil ECM Radar Jamming Station (2x2)
      addFactionPlinth(1.88, 1.88, neonAmber);
      addMesh(new THREE.BoxGeometry(1.5, 0.56, 1.5), darkConcrete, 0, 0.4, 0);
      for (const sx of [-0.42, 0.42]) {
        addMesh(new THREE.CylinderGeometry(0.14, 0.2, 1.24, 10), gunmetalSteel, sx, 1.12, 0);
        for (const hy of [0.85, 1.15, 1.45]) {
          addMesh(new THREE.TorusGeometry(0.24, 0.04, 6, 16), neonAmber, sx, hy, 0, group, false).rotation.x = Math.PI / 2;
        }
        addMesh(new THREE.SphereGeometry(0.12, 8, 8), beaconRed, sx, 1.8, 0, group, false);
      }
      const emitter = addMesh(new THREE.TorusGeometry(0.56, 0.035, 6, 20), neonAmber, 0, 1.55, 0, group, false);
      emitter.rotation.x = Math.PI / 2;
      setSpinner(emitter);
      return true;
    }

    case BuildingTypeId.ReconTower: {
      // Tall Perimeter Recon Watchtower (1x1)
      addFactionPlinth(0.96, 0.96, neonTeam);
      addMesh(new THREE.CylinderGeometry(0.22, 0.36, 1.38, 6), archConcrete, 0, 0.8, 0);
      addMesh(new THREE.CylinderGeometry(0.32, 0.28, 0.34, 8), curtainGlass, 0, 1.56, 0);
      const beaconHead = new THREE.Group();
      beaconHead.position.set(0, 1.9, 0);
      addMesh(new THREE.BoxGeometry(0.54, 0.12, 0.14), brushedTitanium, 0, 0, 0, beaconHead);
      addMesh(new THREE.SphereGeometry(0.1, 8, 8), neonCyan, 0, 0.16, 0, beaconHead, false);
      group.add(beaconHead);
      setSpinner(beaconHead);
      return true;
    }

    default:
      return false;
  }
}
