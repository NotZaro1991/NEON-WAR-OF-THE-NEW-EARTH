import * as THREE from 'three';
import { FACTIONS, FactionId } from '../data/factions';
import { UnitArchetype60 } from '../data/factionRoster60';
import { getUnitProfile } from '../data/unitProfiles';
import { UnitTemplate, WeaponType } from '../data/unitTemplates';
import { getUnitTechTextures, UnitTechSurfaceKind } from './UnitTechTextures';
import { FACTION_ULTRA_STYLES } from './UltraUnitRigSystem';
import {
  addEngineeredTurretHardware,
  buildEngineeredMainGunBarrel,
  buildEngineeredTrackedChassis,
  createErgonomicPauldronGeo,
  createIfvHullGeo,
  createSculptedCuirassGeo,
  createStealthTurretGeo,
} from './MilitaryEngineeringKit';

interface FactionVisualStyle {
  hullColor: number;
  plateColor: number;
  trimColor: number;
  accentColor: number;
  roughness: number;
  metalness: number;
  bulkScale: number;
}

const FACTION_VISUALS: Record<FactionId, FactionVisualStyle> = {
  [FactionId.NovaAlliance]: {
    // 01 NEO CORPS: Sleek White-Ceramic / Slate / Cyan Precision Tech
    hullColor: 0x1e2c44,
    plateColor: 0xd8e3ef,
    trimColor: 0x22d3ee,
    accentColor: 0x38bdf8,
    roughness: 0.28,
    metalness: 0.76,
    bulkScale: 1.0,
  },
  [FactionId.IronLegion]: {
    // 02 IRON REIGN: Heavy Gunmetal / Dark Steel / Crimson-Amber Siege Armor
    hullColor: 0x212026,
    plateColor: 0x5c6473,
    trimColor: 0xef4444,
    accentColor: 0xf59e0b,
    roughness: 0.48,
    metalness: 0.82,
    bulkScale: 1.14,
  },
  [FactionId.PhantomOrder]: {
    // 03 VOID SYNDICATE: Angular Obsidian / Dark Chrome / Violet Stealth
    hullColor: 0x151126,
    plateColor: 0x364156,
    trimColor: 0xa855f7,
    accentColor: 0xc084fc,
    roughness: 0.22,
    metalness: 0.88,
    bulkScale: 0.96,
  },
  [FactionId.CrystalSyndicate]: {
    // 04 TITAN FEDERATION: Titanium / Deep Emerald / Gold Quantum AI
    hullColor: 0x192c27,
    plateColor: 0xc5d2dc,
    trimColor: 0x22c55e,
    accentColor: 0xfacc15,
    roughness: 0.26,
    metalness: 0.84,
    bulkScale: 1.05,
  },
};

function hexToNum(hex: string, fallback: number): number {
  const clean = hex.replace('#', '');
  const parsed = Number.parseInt(clean, 16);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function makeMat(
  color: number,
  roughness: number,
  metalness: number,
  emissive = 0x000000,
  emissiveIntensity = 0,
  techKind?: UnitTechSurfaceKind,
  circuitGlowColor?: number,
  circuitIntensity = 0.28,
  clearcoat = 0.45,
  clearcoatRoughness = 0.18,
  iridescence = 0,
  envMapIntensity = 1.28,
  normalScale = 0.82,
): THREE.MeshPhysicalMaterial {
  const tech = techKind ? getUnitTechTextures(techKind) : null;
  const useCircuit = Boolean(tech && circuitGlowColor !== undefined && emissive === 0x000000);
  return new THREE.MeshPhysicalMaterial({
    color,
    roughness,
    metalness,
    clearcoat,
    clearcoatRoughness,
    iridescence,
    iridescenceIOR: 1.42,
    envMapIntensity,
    emissive: useCircuit ? circuitGlowColor : emissive,
    emissiveIntensity: useCircuit ? circuitIntensity : emissiveIntensity,
    ...(tech
      ? {
          map: tech.map,
          normalMap: tech.normalMap,
          normalScale: new THREE.Vector2(normalScale, normalScale),
          roughnessMap: tech.roughnessMap,
          metalnessMap: tech.metalnessMap,
          ...(useCircuit ? { emissiveMap: tech.emissiveMap } : {}),
        }
      : {}),
  });
}

function makeGlowMat(color: number, intensity = 0.78): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color,
    emissive: color,
    emissiveIntensity: intensity,
    roughness: 0.18,
    metalness: 0.35,
  });
}



/**
 * Adds profile-matched signature accessories onto turrets (Tri-Optic stealth visor,
 * precision laser rangefinder, heavy armor cheek plates, or quantum halo).
 */
function addProfileTurretAccents(
  turretGroup: THREE.Group,
  hudOverlay: string,
  bulk: number,
  plateMat: THREE.Material,
  darkMetal: THREE.Material,
  glowProfile: THREE.Material,
): THREE.Object3D | null {
  let spinPart: THREE.Object3D | null = null;
  if (hudOverlay === 'stealth_trioptic') {
    // Signature 3-lens triangular stealth sensor pod on turret brow
    for (const [ox, oy] of [
      [0, 0.16],
      [-0.07, 0.11],
      [0.07, 0.11],
    ]) {
      const lens = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), glowProfile);
      lens.position.set(ox, oy, 0.26);
      turretGroup.add(lens);
    }
  } else if (hudOverlay === 'quantum_orbit') {
    const qRing = new THREE.Mesh(new THREE.TorusGeometry(0.28 * bulk, 0.022, 8, 20), glowProfile);
    qRing.rotation.x = Math.PI / 2;
    qRing.position.set(0, 0.22, -0.02);
    turretGroup.add(qRing);
    spinPart = qRing;
  } else if (hudOverlay === 'heavy_brackets') {
    for (const sx of [-0.28 * bulk, 0.28 * bulk]) {
      const cheek = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.18, 0.42), plateMat);
      cheek.position.set(sx, 0.02, 0.04);
      turretGroup.add(cheek);
    }
  } else {
    // Precision commander optic mast + radio whip antenna
    const opticMast = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.14, 8), darkMetal);
    opticMast.position.set(0.14 * bulk, 0.2, -0.1);
    turretGroup.add(opticMast);
    const opticGlow = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.04, 0.05), glowProfile);
    opticGlow.position.set(0.14 * bulk, 0.24, -0.06);
    turretGroup.add(opticGlow);
  }
  return spinPart;
}

/**
 * Builds detailed, profile-matched, multi-part 3D models for all 60 NEON WARFARE units
 * across 15 distinct archetypes (6 Ground/Mech + 5 Air/Drone + 4 Naval) × 4 Factions.
 * Synchronizes each unit's exact Unit Profile DNA (secondary glow, HUD hardware, weapon silhouette)
 * and populates ALL battlefield & portrait animation hooks (turret, barrels, legs, wheels, spinPart, hoverBody).
 */
export function buildRoster60UnitModel(
  group: THREE.Group,
  tpl: UnitTemplate,
  archetype: UnitArchetype60,
  teamColorNum: number,
): void {
  const facId = tpl.factionOnly ?? FactionId.NovaAlliance;
  const style = FACTION_VISUALS[facId];
  const profile = getUnitProfile(tpl.id, facId);

  const primaryGlowColor = teamColorNum || FACTIONS[facId].primaryColor;
  const profileSecondaryColor = hexToNum(profile.motionDna.secondaryGlowHex, style.accentColor);

  const ultra = FACTION_ULTRA_STYLES[facId];
  const techKind: UnitTechSurfaceKind = ultra.surfaceKind;
  const hullMat = makeMat(
    style.hullColor,
    ultra.roughness,
    ultra.metalness,
    0x000000,
    0,
    techKind,
    primaryGlowColor,
    0.3,
    ultra.clearcoat * 0.72,
    ultra.clearcoatRoughness + 0.05,
    ultra.iridescence * 0.8,
    ultra.envMapIntensity,
    ultra.normalScale,
  );
  const plateMat = makeMat(
    style.plateColor,
    Math.max(0.14, ultra.roughness - 0.04),
    Math.min(0.94, ultra.metalness + 0.04),
    0x000000,
    0,
    techKind,
    profileSecondaryColor,
    0.38,
    ultra.clearcoat,
    ultra.clearcoatRoughness,
    ultra.iridescence,
    ultra.envMapIntensity * 1.06,
    ultra.normalScale,
  );
  const darkMetal = makeMat(
    0x141923,
    0.44,
    0.84,
    0x000000,
    0,
    techKind,
    undefined,
    0,
    0.25,
    0.35,
    0,
    1.18,
    0.72,
  );
  const gunmetal = makeMat(
    ultra.chromeTrimHex,
    0.16,
    0.94,
    0x000000,
    0,
    techKind,
    undefined,
    0,
    0.85,
    0.1,
    ultra.iridescence * 0.35,
    1.48,
    0.6,
  );
  const glowPrimary = makeGlowMat(primaryGlowColor, 0.92);
  const glowAccent = makeGlowMat(style.accentColor, 0.86);
  const glowProfile = makeGlowMat(profileSecondaryColor, 0.96);
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x071e30,
    roughness: 0.05,
    metalness: 0.42,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    iridescence: Math.max(0.38, ultra.iridescence),
    iridescenceIOR: 1.5,
    envMapIntensity: 1.62,
    emissive: profileSecondaryColor,
    emissiveIntensity: 0.42,
  });

  const cloakMaterials: THREE.Material[] = tpl.canCloak ? [hullMat, plateMat, darkMetal] : [];
  const bulk = style.bulkScale;
  const isTitan = facId === FactionId.CrystalSyndicate;
  const isVoid = facId === FactionId.PhantomOrder;
  const isIron = facId === FactionId.IronLegion;
  const isThermal = tpl.rosterCode === 'I03' || tpl.rosterCode === 'I10';
  const isEmp = tpl.weaponType === WeaponType.EMP;
  const isQuantum = tpl.weaponType === WeaponType.Quantum;
  const isRailgun = tpl.weaponType === WeaponType.Railgun;
  const isTwinHeavy = tpl.rosterCode === 'I02' || isIron;

  let spinPartRef: THREE.Object3D | null = null;
  let turretRef: THREE.Object3D | null = null;
  let barrelsRef: THREE.Object3D | null = null;
  let legsRef: THREE.Object3D[] | null = null;
  let wheelsRef: THREE.Object3D[] | null = null;

  switch (archetype) {
    // ── 01. MAIN BATTLE TANK (Aegis MBT / Juggernaut / Phantom Tank / Titan Prime) ──
    case 'mbt': {
      buildEngineeredTrackedChassis({
        group,
        width: 0.8,
        length: 1.14,
        bulk,
        isIron,
        isVoid,
        isTitan,
        hullMat,
        plateMat,
        darkMetal,
        gunmetal,
        glowPrimary,
        glowProfile,
      });

      const turretGroup = new THREE.Group();
      turretGroup.position.set(0, 0.43, -0.02);

      // Armored turret race ring collar
      const turretRing = new THREE.Mesh(
        new THREE.CylinderGeometry(0.27 * bulk, 0.31 * bulk, 0.06, 12),
        gunmetal,
      );
      turretRing.position.y = -0.04;
      turretGroup.add(turretRing);

      // Multi-faceted beveled composite MBT turret (Leopard 2A8 / PL-01 / KF51 engineering)
      const turretVariant = isVoid
        ? 'stealth_hex'
        : isTitan
          ? 'quantum_oct'
          : isIron
            ? 'siege_heavy'
            : 'arrowhead';
      const turretBody = new THREE.Mesh(
        createStealthTurretGeo(0.6 * bulk, 0.72, 0.23, turretVariant),
        hullMat,
      );
      turretBody.position.set(0, -0.02, 0.02);
      turretBody.castShadow = true;
      turretGroup.add(turretBody);

      // Composite roof applique cap + sloped armored gun mantlet
      const turretCap = new THREE.Mesh(new THREE.BoxGeometry(0.42 * bulk, 0.055, 0.44), plateMat);
      turretCap.position.set(0, 0.12, -0.04);
      turretGroup.add(turretCap);

      const mantlet = new THREE.Mesh(new THREE.BoxGeometry(0.28 * bulk, 0.15, 0.18), gunmetal);
      mantlet.position.set(0, 0.02, 0.34);
      turretGroup.add(mantlet);

      // Engineering turret hardware: autoloader bustle, smoke dischargers, APS radar tiles, CITV optics, antennas
      addEngineeredTurretHardware(
        turretGroup,
        0.6,
        0.72,
        bulk,
        plateMat,
        gunmetal,
        darkMetal,
        glowProfile,
        glowPrimary,
        glassMat,
      );

      const barrelGroup = new THREE.Group();
      if (isEmp) {
        // Void Phantom EMP twin-coil disruptor cannon with shrouded breech & induction rings
        buildEngineeredMainGunBarrel(
          barrelGroup,
          0.74,
          0.044,
          0,
          0.02,
          0.26,
          gunmetal,
          plateMat,
          glowProfile,
        );
        for (const cz of [0.46, 0.66, 0.84]) {
          const coil = new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.017, 6, 14), glowProfile);
          coil.position.set(0, 0.02, cz);
          barrelGroup.add(coil);
        }
        const tipOrb = new THREE.Mesh(new THREE.OctahedronGeometry(0.068, 1), glowPrimary);
        tipOrb.position.set(0, 0.02, 1.02);
        barrelGroup.add(tipOrb);
      } else if (isQuantum || isTitan) {
        // Titan Prime dual-shroud Quantum accelerator cannon + recoil sleeve
        buildEngineeredMainGunBarrel(
          barrelGroup,
          0.86,
          0.044,
          0,
          0.02,
          0.24,
          gunmetal,
          plateMat,
          glowProfile,
        );
        for (const bx of [-0.082, 0.082]) {
          const shroud = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.072, 0.84), plateMat);
          shroud.position.set(bx, 0.02, 0.64);
          barrelGroup.add(shroud);
        }
        const focusCollar = new THREE.Mesh(new THREE.TorusGeometry(0.092, 0.016, 6, 14), glowPrimary);
        focusCollar.position.set(0, 0.02, 0.94);
        barrelGroup.add(focusCollar);
      } else if (isIron) {
        // Juggernaut 180mm Heavy Siege Cannon (bore evacuator, recoil rams, muzzle brake) + coax autocannon
        buildEngineeredMainGunBarrel(
          barrelGroup,
          0.94,
          0.064,
          0,
          0.025,
          0.24,
          gunmetal,
          plateMat,
          glowAccent,
        );
        const coax = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.02, 0.42, 6), darkMetal);
        coax.rotation.x = Math.PI / 2;
        coax.position.set(0.11, 0.025, 0.48);
        barrelGroup.add(coax);
      } else {
        // Aegis MBT Precision Rail-Plasma Smoothbore Cannon with lateral cooling fins
        buildEngineeredMainGunBarrel(
          barrelGroup,
          0.92,
          0.05,
          0,
          0.02,
          0.24,
          gunmetal,
          plateMat,
          glowProfile,
        );
        for (const sx of [-0.076, 0.076]) {
          const fin = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.058, 0.64), plateMat);
          fin.position.set(sx, 0.02, 0.6);
          barrelGroup.add(fin);
        }
      }
      turretGroup.add(barrelGroup);

      spinPartRef = addProfileTurretAccents(
        turretGroup,
        profile.motionDna.hudOverlay,
        bulk,
        plateMat,
        darkMetal,
        glowProfile,
      );

      group.add(turretGroup);
      turretRef = turretGroup;
      barrelsRef = barrelGroup;
      group.userData.muzzleOffset = new THREE.Vector3(0, 0.46, 1.14);
      break;
    }

    // ── 02. INFANTRY FIGHTING VEHICLE / APC (Lynx / Ironclad / Nightshade / Guardian) ──
    case 'ifv': {
      wheelsRef = [];
      for (const sx of [-0.34 * bulk, 0.34 * bulk]) {
        const outward = sx > 0 ? 1 : -1;
        for (const sz of [-0.36, 0, 0.36]) {
          const wheelGroup = new THREE.Group();
          wheelGroup.position.set(sx, 0.148, sz);
          const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.148, 0.148, 0.13, 12), darkMetal);
          tire.rotation.z = Math.PI / 2;
          wheelGroup.add(tire);
          const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.088, 0.142, 8), gunmetal);
          rim.rotation.z = Math.PI / 2;
          wheelGroup.add(rim);
          const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.156, 6), plateMat);
          hub.rotation.z = Math.PI / 2;
          wheelGroup.add(hub);
          group.add(wheelGroup);
          wheelsRef.push(wheelGroup);

          // Armored wheel-well arch mudguard
          const arch = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.04, 0.28), plateMat);
          arch.position.set(sx + outward * 0.01, 0.31, sz);
          group.add(arch);
        }
      }

      // Extruded Mine-Resistant V-Hull APC/IFV Armored Body (Boxer / Patria / Stryker engineering)
      const body = new THREE.Mesh(createIfvHullGeo(0.58 * bulk, 1.04, 0.32), hullMat);
      body.position.set(0, 0.15, 0);
      body.castShadow = true;
      group.add(body);

      const armorTop = new THREE.Mesh(new THREE.BoxGeometry(0.5 * bulk, 0.065, 0.72), plateMat);
      armorTop.position.set(0, 0.48, -0.08);
      group.add(armorTop);

      // Raked Ballistic Armored Windshield + Front Headlamps & Tow Hooks
      const visor = new THREE.Mesh(new THREE.BoxGeometry(0.44 * bulk, 0.11, 0.14), glassMat);
      visor.position.set(0, 0.37, 0.4);
      visor.rotation.x = -0.34;
      group.add(visor);

      for (const hx of [-0.21 * bulk, 0.21 * bulk]) {
        const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.032, 0.035), glowProfile);
        lamp.position.set(hx, 0.28, 0.52);
        group.add(lamp);
      }

      // Side Composite Armor Flanks + Troop Observation Ports + Diagnostic Neon Rail
      for (const sx of [-1, 1]) {
        const slat = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.12, 0.74), plateMat);
        slat.position.set(sx * (0.31 * bulk), 0.35, -0.06);
        group.add(slat);
        const sideGlow = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.032, 0.68), glowPrimary);
        sideGlow.position.set(sx * (0.335 * bulk), 0.35, -0.06);
        group.add(sideGlow);
      }

      // Rear Hydraulic Troop Ramp + Twin Whip Antennas
      const ramp = new THREE.Mesh(new THREE.BoxGeometry(0.44 * bulk, 0.22, 0.06), gunmetal);
      ramp.position.set(0, 0.28, -0.52);
      ramp.rotation.x = 0.18;
      group.add(ramp);
      for (const ax of [-0.2 * bulk, 0.2 * bulk]) {
        const whip = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.01, 0.38, 5), darkMetal);
        whip.position.set(ax, 0.68, -0.42);
        group.add(whip);
      }

      // Unmanned Remote Weapon Station (RWS) Turret
      const turretGroup = new THREE.Group();
      turretGroup.position.set(0, 0.54, 0.04);
      const pod = new THREE.Mesh(createStealthTurretGeo(0.36 * bulk, 0.42, 0.17, 'arrowhead'), plateMat);
      turretGroup.add(pod);

      // EO/IR Panoramic Sight Mast + Smoke Dischargers
      const sensor = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.085, 0.11), gunmetal);
      sensor.position.set(0.12 * bulk, 0.13, 0.04);
      turretGroup.add(sensor);
      const sensorLens = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.045, 0.03), glassMat);
      sensorLens.position.set(0.12 * bulk, 0.13, 0.1);
      turretGroup.add(sensorLens);

      const barrelGroup = new THREE.Group();
      for (const bx of [-0.068, 0.068]) {
        const jacket = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.056, 0.24), plateMat);
        jacket.position.set(bx, 0.01, 0.24);
        barrelGroup.add(jacket);
        const ac = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.028, 0.62, 8), gunmetal);
        ac.rotation.x = Math.PI / 2;
        ac.position.set(bx, 0.01, 0.42);
        barrelGroup.add(ac);
        const flashTip = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.024, 0.08, 6), glowProfile);
        flashTip.rotation.x = Math.PI / 2;
        flashTip.position.set(bx, 0.01, 0.74);
        barrelGroup.add(flashTip);
      }
      turretGroup.add(barrelGroup);
      group.add(turretGroup);
      turretRef = turretGroup;
      barrelsRef = barrelGroup;
      group.userData.muzzleOffset = new THREE.Vector3(0, 0.56, 0.78);
      break;
    }

    // ── 03. TANK DESTROYER / RAILGUN / CRUSHER / QUANTUM (Railbreaker / Crusher / Reaper / Quantum) ──
    case 'destroyer_tank': {
      buildEngineeredTrackedChassis({
        group,
        width: 0.78,
        length: 1.18,
        bulk,
        isIron,
        isVoid,
        isTitan,
        hullMat,
        plateMat,
        darkMetal,
        gunmetal,
        glowPrimary,
        glowProfile,
      });

      // Low-profile sloped armored casemate superstructure
      const casemate = new THREE.Mesh(
        createStealthTurretGeo(0.66 * bulk, 0.86, 0.14, 'siege_heavy'),
        plateMat,
      );
      casemate.position.set(0, 0.38, -0.04);
      group.add(casemate);

      const turretGroup = new THREE.Group();
      turretGroup.position.set(0, 0.49, -0.06);
      const housingVariant = isVoid
        ? 'stealth_hex'
        : isTitan
          ? 'quantum_oct'
          : isIron
            ? 'siege_heavy'
            : 'arrowhead';
      const housing = new THREE.Mesh(
        createStealthTurretGeo(0.54 * bulk, 0.66, 0.21, housingVariant),
        hullMat,
      );
      turretGroup.add(housing);

      addEngineeredTurretHardware(
        turretGroup,
        0.54,
        0.66,
        bulk,
        plateMat,
        gunmetal,
        darkMetal,
        glowProfile,
        glowPrimary,
        glassMat,
      );

      const barrelGroup = new THREE.Group();
      if (isTwinHeavy && !isRailgun && !isQuantum) {
        // I02 Crusher: Massive Twin 155mm Heavy Siege Cannons with recoil cylinders & bore evacuators
        for (const bx of [-0.115, 0.115]) {
          buildEngineeredMainGunBarrel(
            barrelGroup,
            0.96,
            0.052,
            bx,
            0.02,
            0.22,
            gunmetal,
            plateMat,
            glowAccent,
          );
        }
        const breechBlock = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 0.2), gunmetal);
        breechBlock.position.set(0, 0.02, 0.24);
        barrelGroup.add(breechBlock);
      } else if (isQuantum) {
        // T03 Quantum Destroyer: Floating crystal prism + machined structural rails + rotating accelerator ring
        const breechCollar = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.26), gunmetal);
        breechCollar.position.set(0, 0.03, 0.24);
        barrelGroup.add(breechCollar);
        const prism = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), glowProfile);
        prism.scale.set(0.85, 0.85, 4.0);
        prism.position.set(0, 0.03, 0.66);
        barrelGroup.add(prism);
        for (const bx of [-0.105, 0.105]) {
          const strut = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.068, 1.08), plateMat);
          strut.position.set(bx, 0.03, 0.62);
          barrelGroup.add(strut);
        }
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.195, 0.022, 8, 18), glowPrimary);
        ring.position.set(0, 0.03, 0.64);
        barrelGroup.add(ring);
        spinPartRef = ring;
      } else {
        // N03 Railbreaker / V03 Reaper: Ultra-long twin-rail electromagnetic accelerator with capacitor fins
        const capacitorBlock = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.15, 0.3), plateMat);
        capacitorBlock.position.set(0, 0.02, 0.24);
        barrelGroup.add(capacitorBlock);
        for (const bx of [-0.072, 0.072]) {
          const railBar = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.078, 1.2), gunmetal);
          railBar.position.set(bx, 0.02, 0.66);
          barrelGroup.add(railBar);
          const rib = new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.034, 0.88), plateMat);
          rib.position.set(bx, 0.062, 0.62);
          barrelGroup.add(rib);
        }
        const energyCore = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.042, 1.16), glowProfile);
        energyCore.position.set(0, 0.02, 0.64);
        barrelGroup.add(energyCore);
        for (const cz of [0.34, 0.58, 0.84, 1.08]) {
          const coil = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.118, 0.044), glowPrimary);
          coil.position.set(0, 0.02, cz);
          barrelGroup.add(coil);
        }
      }
      turretGroup.add(barrelGroup);

      const extraSpin = addProfileTurretAccents(
        turretGroup,
        profile.motionDna.hudOverlay,
        bulk,
        plateMat,
        darkMetal,
        glowProfile,
      );
      if (!spinPartRef) spinPartRef = extraSpin;

      group.add(turretGroup);
      turretRef = turretGroup;
      barrelsRef = barrelGroup;
      group.userData.muzzleOffset = new THREE.Vector3(0, 0.53, 1.22);
      break;
    }

    // ── 04. ANTI-AIR / THERMAL FLAME TANK / EMP DISRUPTOR (Sentinel AA / Hellhound / Blackout / Aegis Grid) ──
    case 'aa_vehicle': {
      buildEngineeredTrackedChassis({
        group,
        width: 0.72,
        length: 1.02,
        bulk,
        isIron,
        isVoid,
        isTitan,
        hullMat,
        plateMat,
        darkMetal,
        gunmetal,
        glowPrimary,
        glowProfile,
      });

      const turretGroup = new THREE.Group();
      turretGroup.position.set(0, 0.44, -0.02);
      const mount = new THREE.Mesh(
        createStealthTurretGeo(0.52 * bulk, 0.56, 0.2, 'quantum_oct'),
        plateMat,
      );
      turretGroup.add(mount);

      // Rear fire-control electronics bustle + whip antenna
      const fcsBox = new THREE.Mesh(new THREE.BoxGeometry(0.38 * bulk, 0.15, 0.2), gunmetal);
      fcsBox.position.set(0, 0.04, -0.32);
      turretGroup.add(fcsBox);
      const whip = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.01, 0.4, 5), darkMetal);
      whip.position.set(-0.18 * bulk, 0.26, -0.34);
      turretGroup.add(whip);

      const barrelGroup = new THREE.Group();
      if (isThermal) {
        // I03 Hellhound Thermal Flame Tank: Armored Dual Pressurized Fuel Tanks + Shrouded Flame Projector
        const fuelMat = makeMat(0xb45309, 0.32, 0.7, 0xf97316, 0.26);
        for (const fx of [-0.26, 0.26]) {
          const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.56, 12), fuelMat);
          tank.rotation.x = Math.PI / 2;
          tank.position.set(fx, 0.05, -0.12);
          turretGroup.add(tank);
          for (const bz of [-0.26, -0.12, 0.02]) {
            const band = new THREE.Mesh(new THREE.CylinderGeometry(0.118, 0.118, 0.04, 12), darkMetal);
            band.rotation.x = Math.PI / 2;
            band.position.set(fx, 0.05, bz);
            turretGroup.add(band);
          }
        }
        buildEngineeredMainGunBarrel(
          barrelGroup,
          0.74,
          0.062,
          0,
          0.04,
          0.16,
          gunmetal,
          plateMat,
          glowAccent,
        );
        const pilotFlame = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.2, 8), glowAccent);
        pilotFlame.rotation.x = Math.PI / 2;
        pilotFlame.position.set(0, 0.04, 0.96);
        barrelGroup.add(pilotFlame);
      } else if (isEmp) {
        // V04 Blackout EMP Disruptor: Tri-Strut Dielectric Spire + 3 Induction Toroids + Discharge Orb
        const empSpire = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.105, 0.62, 10), gunmetal);
        empSpire.position.set(0, 0.36, 0);
        barrelGroup.add(empSpire);
        for (let si = 0; si < 3; si++) {
          const ang = (si * Math.PI * 2) / 3;
          const strut = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.56, 0.04), plateMat);
          strut.position.set(Math.cos(ang) * 0.14, 0.3, Math.sin(ang) * 0.14);
          strut.rotation.z = Math.cos(ang) * 0.16;
          strut.rotation.x = -Math.sin(ang) * 0.16;
          barrelGroup.add(strut);
        }
        for (const cy of [0.24, 0.42, 0.58]) {
          const torus = new THREE.Mesh(new THREE.TorusGeometry(0.17 - cy * 0.1, 0.022, 8, 16), glowProfile);
          torus.rotation.x = Math.PI / 2;
          torus.position.set(0, cy, 0);
          barrelGroup.add(torus);
        }
        const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.105, 1), glowPrimary);
        orb.position.set(0, 0.72, 0);
        barrelGroup.add(orb);
        spinPartRef = barrelGroup;
      } else {
        // N04 Sentinel AA / T04 Aegis Grid: Hydraulic Elevation Rams + Twin 4-Cell SAM Pods + Coax Flak + AESA Radar
        for (const sx of [-0.27, 0.27]) {
          const pod = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.21, 0.5), gunmetal);
          pod.position.set(sx, 0.14, 0.06);
          pod.rotation.x = -0.34;
          barrelGroup.add(pod);
          const podArmor = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.05, 0.46), plateMat);
          podArmor.position.set(sx, 0.24, 0.04);
          podArmor.rotation.x = -0.34;
          barrelGroup.add(podArmor);
          // Hydraulic elevation ram under each SAM pod
          const ram = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.22, 6), plateMat);
          ram.position.set(sx, 0.04, 0.14);
          ram.rotation.x = 0.25;
          barrelGroup.add(ram);
          // 4 visible glowing missile warheads inside each pod
          for (const mx of [-0.044, 0.044]) {
            for (const my of [-0.044, 0.044]) {
              const tip = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.085, 6), glowProfile);
              tip.rotation.x = Math.PI / 2 - 0.34;
              tip.position.set(sx + mx, 0.2 + my, 0.32);
              barrelGroup.add(tip);
            }
          }
        }
        // Coax twin rapid-fire radar-guided flak barrels
        for (const bx of [-0.06, 0.06]) {
          const flak = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.026, 0.54, 6), gunmetal);
          flak.rotation.x = Math.PI / 2 - 0.26;
          flak.position.set(bx, 0.14, 0.34);
          barrelGroup.add(flak);
        }
        const radarGroup = new THREE.Group();
        radarGroup.position.set(0, 0.32, -0.1);
        const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.055, 0.16, 8), darkMetal);
        mast.position.y = -0.08;
        const dish = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 0.045), glowAccent);
        const dishBack = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.11, 0.06), plateMat);
        dishBack.position.z = -0.032;
        radarGroup.add(mast, dish, dishBack);
        turretGroup.add(radarGroup);
        spinPartRef = radarGroup;
      }

      turretGroup.add(barrelGroup);
      group.add(turretGroup);
      turretRef = turretGroup;
      barrelsRef = barrelGroup;
      group.userData.muzzleOffset = new THREE.Vector3(0, 0.68, 0.48);
      break;
    }

    // ── 05. HEAVY MECH WALKER (Atlas / Goliath / Wraith / Colossus Mech) ──
    case 'mech': {
      const leftLeg = new THREE.Group();
      leftLeg.position.set(-0.25 * bulk, 0.6, 0);
      const rightLeg = new THREE.Group();
      rightLeg.position.set(0.25 * bulk, 0.6, 0);

      for (const leg of [leftLeg, rightLeg]) {
        // Articulated 3-segment hydraulic mech leg with exposed actuators & twin-toe armored foot
        const hipJoint = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.16, 10), gunmetal);
        hipJoint.rotation.z = Math.PI / 2;
        leg.add(hipJoint);
        const thigh = new THREE.Mesh(new THREE.BoxGeometry(0.18 * bulk, 0.34, 0.22), plateMat);
        thigh.position.set(0, -0.15, 0.04);
        thigh.rotation.x = -0.2;
        leg.add(thigh);
        const thighPiston = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.28, 6), gunmetal);
        thighPiston.position.set(0, -0.14, -0.08);
        thighPiston.rotation.x = -0.16;
        leg.add(thighPiston);

        const kneeDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.082, 0.2 * bulk, 10), gunmetal);
        kneeDrum.rotation.z = Math.PI / 2;
        kneeDrum.position.set(0, -0.27, 0.09);
        leg.add(kneeDrum);
        const kneeGlow = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.055, 0.055), glowProfile);
        kneeGlow.position.set(0, -0.27, 0.165);
        leg.add(kneeGlow);

        const shin = new THREE.Mesh(new THREE.BoxGeometry(0.15 * bulk, 0.38, 0.2), hullMat);
        shin.position.set(0, -0.41, -0.02);
        shin.rotation.x = 0.16;
        leg.add(shin);
        const shinGuard = new THREE.Mesh(new THREE.BoxGeometry(0.18 * bulk, 0.26, 0.07), plateMat);
        shinGuard.position.set(0, -0.39, 0.09);
        leg.add(shinGuard);
        const calfPiston = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.032, 0.3, 6), gunmetal);
        calfPiston.position.set(0, -0.4, -0.12);
        leg.add(calfPiston);

        // Articulated twin-toe armored foot + rear heel spur
        for (const tx of [-0.068 * bulk, 0.068 * bulk]) {
          const toe = new THREE.Mesh(new THREE.BoxGeometry(0.095 * bulk, 0.075, 0.26), darkMetal);
          toe.position.set(tx, -0.56, 0.1);
          leg.add(toe);
        }
        const heel = new THREE.Mesh(new THREE.BoxGeometry(0.16 * bulk, 0.075, 0.16), gunmetal);
        heel.position.set(0, -0.56, -0.08);
        leg.add(heel);
      }
      group.add(leftLeg, rightLeg);
      legsRef = [leftLeg, rightLeg];

      // Armored Pelvis Waist Ring + Hip Actuator Housing
      const pelvis = new THREE.Mesh(new THREE.BoxGeometry(0.46 * bulk, 0.16, 0.36), gunmetal);
      pelvis.position.set(0, 0.61, 0);
      group.add(pelvis);
      const waistRing = new THREE.Mesh(new THREE.CylinderGeometry(0.19 * bulk, 0.22 * bulk, 0.1, 10), darkMetal);
      waistRing.position.set(0, 0.72, 0);
      group.add(waistRing);

      const turretGroup = new THREE.Group();
      turretGroup.position.set(0, 0.74, 0);

      // Sculpted V-Tapered Heavy Ballistic Mech Cuirass
      const torso = new THREE.Mesh(createSculptedCuirassGeo(0.62 * bulk, 0.46, 0.48), hullMat);
      torso.castShadow = true;
      turretGroup.add(torso);

      const chestArmor = new THREE.Mesh(new THREE.BoxGeometry(0.46 * bulk, 0.3, 0.14), plateMat);
      chestArmor.position.set(0, 0.24, 0.24);
      chestArmor.rotation.x = -0.12;
      turretGroup.add(chestArmor);

      // Rear Fusion Turbine Backpack + Twin Vertical Heat Exchanger Vents
      const reactorPack = new THREE.Mesh(new THREE.BoxGeometry(0.42 * bulk, 0.36, 0.24), gunmetal);
      reactorPack.position.set(0, 0.24, -0.32);
      turretGroup.add(reactorPack);
      for (const vx of [-0.14 * bulk, 0.14 * bulk]) {
        const vent = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.068, 0.24, 8), darkMetal);
        vent.position.set(vx, 0.42, -0.34);
        turretGroup.add(vent);
        const ventGlow = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.04, 8), glowPrimary);
        ventGlow.position.set(vx, 0.54, -0.34);
        turretGroup.add(ventGlow);
      }

      // Armored Mech Head + Glossy Clearcoat Visor + Comms Antenna
      const head = new THREE.Mesh(
        isVoid
          ? new THREE.ConeGeometry(0.16, 0.22, 4)
          : new THREE.BoxGeometry(0.26 * bulk, 0.17, 0.24),
        plateMat,
      );
      head.position.set(0, 0.52, 0.06);
      turretGroup.add(head);
      const visor = new THREE.Mesh(new THREE.BoxGeometry(0.22 * bulk, 0.072, 0.08), glassMat);
      visor.position.set(0, 0.52, 0.165);
      turretGroup.add(visor);
      const visorGlow = new THREE.Mesh(new THREE.BoxGeometry(0.18 * bulk, 0.032, 0.03), glowProfile);
      visorGlow.position.set(0, 0.52, 0.2);
      turretGroup.add(visorGlow);

      // Recessed Glowing Chest Reactor Core
      const reactorCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.05, 10), gunmetal);
      reactorCollar.rotation.x = Math.PI / 2;
      reactorCollar.position.set(0, 0.26, 0.31);
      turretGroup.add(reactorCollar);
      const reactor = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.06, 10), glowPrimary);
      reactor.rotation.x = Math.PI / 2;
      reactor.position.set(0, 0.26, 0.33);
      turretGroup.add(reactor);

      // Curved Ergonomic Layered Shoulder Pauldrons + Shoulder Micro-Missile Pod
      for (const sx of [-1, 1]) {
        const pauldron = new THREE.Mesh(createErgonomicPauldronGeo(0.28 * bulk), plateMat);
        pauldron.position.set(sx * (0.39 * bulk), 0.38, -0.01);
        if (sx < 0) pauldron.scale.x = -1;
        turretGroup.add(pauldron);
        const strip = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.055, 0.34), glowAccent);
        strip.position.set(sx * (0.43 * bulk), 0.45, -0.01);
        turretGroup.add(strip);
      }

      // Shoulder-mounted 4-cell tactical micro-missile pod
      const missilePod = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, 0.24), gunmetal);
      missilePod.position.set(-0.28 * bulk, 0.56, -0.06);
      turretGroup.add(missilePod);
      for (const mx of [-0.04, 0.04]) {
        for (const my of [-0.035, 0.035]) {
          const tip = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.06, 6), glowAccent);
          tip.rotation.x = Math.PI / 2;
          tip.position.set(-0.28 * bulk + mx, 0.56 + my, 0.08);
          turretGroup.add(tip);
        }
      }

      // Twin Engineered Arm Weapon Pods with Forearm Armor & Recoiling Cannons
      const barrelGroup = new THREE.Group();
      for (const sx of [-0.47 * bulk, 0.47 * bulk]) {
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.17, 0.44), gunmetal);
        arm.position.set(sx, 0.18, 0.2);
        barrelGroup.add(arm);
        const armGuard = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.065, 0.38), plateMat);
        armGuard.position.set(sx, 0.27, 0.22);
        barrelGroup.add(armGuard);
        buildEngineeredMainGunBarrel(
          barrelGroup,
          0.54,
          0.042,
          sx,
          0.18,
          0.32,
          gunmetal,
          plateMat,
          glowProfile,
        );
      }
      turretGroup.add(barrelGroup);

      if (isTitan) {
        const halo = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.024, 8, 22), glowProfile);
        halo.position.set(0, 0.32, -0.42);
        turretGroup.add(halo);
        spinPartRef = halo;
      }

      group.add(turretGroup);
      turretRef = turretGroup;
      barrelsRef = barrelGroup;
      group.userData.muzzleOffset = new THREE.Vector3(0, 0.92, 0.92);
      break;
    }

    // ── 06. SELF-PROPELLED ARTILLERY (Warden / Doombringer / Nightfall / Genesis) ──
    case 'artillery': {
      buildEngineeredTrackedChassis({
        group,
        width: 0.8,
        length: 1.28,
        bulk,
        isIron,
        isVoid,
        isTitan,
        hullMat,
        plateMat,
        darkMetal,
        gunmetal,
        glowPrimary,
        glowProfile,
      });

      // Heavy Rear Hydraulic Recoil Stabilizer Spades + Actuator Cylinders
      for (const sx of [-0.32, 0.32]) {
        const spade = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.24, 0.12), plateMat);
        spade.position.set(sx, 0.13, -0.74);
        spade.rotation.x = -0.38;
        group.add(spade);
        const footPad = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.05, 0.18), darkMetal);
        footPad.position.set(sx, 0.03, -0.78);
        group.add(footPad);
        const hydroPiston = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.034, 0.28, 6), gunmetal);
        hydroPiston.rotation.x = Math.PI / 2 - 0.35;
        hydroPiston.position.set(sx, 0.22, -0.64);
        group.add(hydroPiston);
      }

      const turretGroup = new THREE.Group();
      turretGroup.position.set(0, 0.44, -0.2);

      // Rear-Mounted Beveled SPG Turret Superstructure
      const breech = new THREE.Mesh(
        createStealthTurretGeo(0.58 * bulk, 0.66, 0.28, 'siege_heavy'),
        plateMat,
      );
      turretGroup.add(breech);

      addEngineeredTurretHardware(
        turretGroup,
        0.58,
        0.66,
        bulk,
        plateMat,
        gunmetal,
        darkMetal,
        glowProfile,
        glowPrimary,
        glassMat,
      );

      // Armored Elevation Trunnion Cradle + Elevated 155mm Long-Range Siege Cannon
      const barrelGroup = new THREE.Group();
      barrelGroup.rotation.x = -0.46; // Elevated ballistic arc
      const cradle = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.2, 0.34), gunmetal);
      cradle.position.set(0, 0.08, 0.26);
      barrelGroup.add(cradle);
      buildEngineeredMainGunBarrel(
        barrelGroup,
        1.34,
        0.068,
        0,
        0.08,
        0.18,
        gunmetal,
        plateMat,
        glowProfile,
      );
      turretGroup.add(barrelGroup);

      group.add(turretGroup);
      turretRef = turretGroup;
      barrelsRef = barrelGroup;
      group.userData.muzzleOffset = new THREE.Vector3(0, 1.12, 1.02);
      break;
    }

    // ── 07. FIGHTER JET / INTERCEPTOR (Falcon X / Warhawk / Nightwing / Phoenix) ──
    case 'fighter': {
      const airGroup = new THREE.Group();
      airGroup.position.y = 1.75;

      const fuselage = new THREE.Mesh(new THREE.ConeGeometry(0.18, 1.32, 6), hullMat);
      fuselage.rotation.x = Math.PI / 2;
      airGroup.add(fuselage);

      const spine = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.11, 0.72), plateMat);
      spine.position.set(0, 0.08, -0.08);
      airGroup.add(spine);

      const canopy = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.1, 0.4), glassMat);
      canopy.position.set(0, 0.12, 0.2);
      airGroup.add(canopy);

      // Swept main wings + forward canards
      const wing = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.045, 0.42), plateMat);
      wing.position.set(0, 0, -0.1);
      airGroup.add(wing);
      const canard = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.03, 0.14), hullMat);
      canard.position.set(0, 0.01, 0.34);
      airGroup.add(canard);

      for (const sx of [-0.46, 0.46]) {
        const fin = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.26, 0.36), hullMat);
        fin.position.set(sx, 0.13, -0.36);
        fin.rotation.z = sx > 0 ? -0.35 : 0.35;
        airGroup.add(fin);
        const wingTrim = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.032, 0.065), glowProfile);
        wingTrim.position.set(sx * 1.08, 0.028, 0.06);
        airGroup.add(wingTrim);
        // Underwing missile rails
        const missile = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.34, 6), glowPrimary);
        missile.rotation.x = Math.PI / 2;
        missile.position.set(sx * 0.9, -0.055, 0.02);
        airGroup.add(missile);
      }

      // Twin vectoring jet afterburners
      for (const sx of [-0.11, 0.11]) {
        const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.08, 0.18, 8), darkMetal);
        nozzle.rotation.x = Math.PI / 2;
        nozzle.position.set(sx, 0, -0.62);
        airGroup.add(nozzle);
        const flame = new THREE.Mesh(new THREE.ConeGeometry(0.058, 0.22, 8), glowAccent);
        flame.rotation.x = -Math.PI / 2;
        flame.position.set(sx, 0, -0.78);
        airGroup.add(flame);
      }

      group.add(airGroup);
      group.userData.hoverBody = airGroup;
      group.userData.muzzleOffset = new THREE.Vector3(0, 1.72, 0.68);
      break;
    }

    // ── 08. HEAVY BOMBER (Spectra / Thunderbolt / Raven / Helios) ──
    case 'bomber': {
      const airGroup = new THREE.Group();
      airGroup.position.y = 1.92;

      const wingSpan = new THREE.Mesh(new THREE.ConeGeometry(0.96, 1.2, 3), hullMat);
      wingSpan.rotation.x = Math.PI / 2;
      wingSpan.scale.set(1.24, 1, 0.16);
      airGroup.add(wingSpan);

      const spine = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.2, 1.14), plateMat);
      spine.position.set(0, 0.07, 0.04);
      airGroup.add(spine);

      const cockpit = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.11, 0.32), glassMat);
      cockpit.position.set(0, 0.16, 0.38);
      airGroup.add(cockpit);

      const bombBay = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.06, 0.6), glowProfile);
      bombBay.position.set(0, -0.06, -0.02);
      airGroup.add(bombBay);

      // Leading-edge neon accent strips + twin heavy engine pods
      for (const sx of [-0.4, 0.4]) {
        const engine = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 0.48, 8), gunmetal);
        engine.rotation.x = Math.PI / 2;
        engine.position.set(sx, 0.05, -0.36);
        airGroup.add(engine);
        const exhaust = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.22, 8), glowAccent);
        exhaust.rotation.x = -Math.PI / 2;
        exhaust.position.set(sx, 0.05, -0.68);
        airGroup.add(exhaust);
        const trim = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.03, 0.08), glowPrimary);
        trim.position.set(sx * 1.45, 0.04, -0.18);
        airGroup.add(trim);
      }

      group.add(airGroup);
      group.userData.hoverBody = airGroup;
      group.userData.muzzleOffset = new THREE.Vector3(0, 1.82, 0.52);
      break;
    }

    // ── 09. ASSAULT GUNSHIP (Viper / Raptor / Ghost Talon / Cerberus) ──
    case 'gunship': {
      const airGroup = new THREE.Group();
      airGroup.position.y = 1.62;

      const body = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.28, 1.1), hullMat);
      airGroup.add(body);
      const canopy = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.17, 0.36), glassMat);
      canopy.position.set(0, 0.05, 0.56);
      airGroup.add(canopy);
      const tailBoom = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.68), plateMat);
      tailBoom.position.set(0, 0.04, -0.8);
      airGroup.add(tailBoom);
      const tailFin = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.26, 0.18), plateMat);
      tailFin.position.set(0, 0.14, -1.08);
      airGroup.add(tailFin);

      // Chin-mounted articulated turret gun
      const turretGroup = new THREE.Group();
      turretGroup.position.set(0, -0.15, 0.54);
      const chinGun = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.034, 0.34, 6), gunmetal);
      chinGun.rotation.x = Math.PI / 2;
      chinGun.position.z = 0.16;
      turretGroup.add(chinGun);
      airGroup.add(turretGroup);
      turretRef = turretGroup;

      // Stub weapon wings with rocket pods
      for (const sx of [-0.48, 0.48]) {
        const stub = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.065, 0.26), plateMat);
        stub.position.set(sx, -0.02, 0.08);
        airGroup.add(stub);
        const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.4, 8), gunmetal);
        pod.rotation.x = Math.PI / 2;
        pod.position.set(sx * 1.24, -0.09, 0.12);
        airGroup.add(pod);
        const tip = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.05, 0.12), glowProfile);
        tip.position.set(sx * 1.24, -0.09, 0.34);
        airGroup.add(tip);
      }

      // Coaxial spinning rotor assembly
      const rotorGroup = new THREE.Group();
      rotorGroup.position.set(0, 0.24, 0.04);
      const blade1 = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.022, 0.085), darkMetal);
      const blade2 = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.022, 1.44), darkMetal);
      const rotorHub = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.11, 0.13, 8), glowAccent);
      rotorGroup.add(blade1, blade2, rotorHub);
      airGroup.add(rotorGroup);
      spinPartRef = rotorGroup;

      group.add(airGroup);
      group.userData.hoverBody = airGroup;
      group.userData.muzzleOffset = new THREE.Vector3(0, 1.5, 0.72);
      break;
    }

    // ── 10. SCOUT / SWARM DRONE (Nano / Furnace / Swarm Specter / Oracle) ──
    case 'drone': {
      const airGroup = new THREE.Group();
      airGroup.position.y = 1.48;

      const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 1), hullMat);
      core.scale.set(1.15, 0.64, 1.28);
      airGroup.add(core);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.032, 8, 18), glowProfile);
      ring.rotation.x = Math.PI / 2;
      airGroup.add(ring);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 10), isThermal ? glowAccent : glowPrimary);
      eye.position.set(0, 0, 0.24);
      airGroup.add(eye);

      const rotorGroup = new THREE.Group();
      for (const ang of [0, Math.PI / 2, Math.PI, (Math.PI * 3) / 2]) {
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.028, 0.38), plateMat);
        arm.position.set(Math.sin(ang) * 0.25, 0.04, Math.cos(ang) * 0.25);
        arm.rotation.y = ang;
        rotorGroup.add(arm);
        const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.04, 8), glowAccent);
        pod.position.set(Math.sin(ang) * 0.42, 0.04, Math.cos(ang) * 0.42);
        rotorGroup.add(pod);
      }
      airGroup.add(rotorGroup);
      spinPartRef = rotorGroup;

      group.add(airGroup);
      group.userData.hoverBody = airGroup;
      group.userData.muzzleOffset = new THREE.Vector3(0, 1.44, 0.38);
      break;
    }

    // ── 11. VTOL STRIKE / EW AIRCRAFT (Valkyrie / Banshee / Eclipse / Seraph) ──
    case 'vtol': {
      const airGroup = new THREE.Group();
      airGroup.position.y = 1.72;

      const fuselage = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.26, 1.1), hullMat);
      airGroup.add(fuselage);
      const canopy = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.13, 0.36), glassMat);
      canopy.position.set(0, 0.15, 0.3);
      airGroup.add(canopy);
      const crossWing = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.055, 0.3), plateMat);
      crossWing.position.set(0, 0.04, -0.04);
      airGroup.add(crossWing);

      // Twin ducted VTOL tilt-rotors on wingtips
      const rotorGroup = new THREE.Group();
      for (const sx of [-0.68, 0.68]) {
        const duct = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.04, 8, 16), plateMat);
        duct.rotation.x = Math.PI / 2;
        duct.position.set(sx, 0.02, -0.04);
        airGroup.add(duct);
        const fanGlow = new THREE.Mesh(new THREE.CircleGeometry(0.15, 14), glowProfile);
        fanGlow.rotation.x = -Math.PI / 2;
        fanGlow.position.set(sx, 0.02, -0.04);
        airGroup.add(fanGlow);
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.022, 0.055), darkMetal);
        blade.position.set(sx, 0.045, -0.04);
        rotorGroup.add(blade);
      }
      airGroup.add(rotorGroup);
      spinPartRef = rotorGroup;

      const bellyPod = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.13, 0.48), glowPrimary);
      bellyPod.position.set(0, -0.15, 0.16);
      airGroup.add(bellyPod);

      group.add(airGroup);
      group.userData.hoverBody = airGroup;
      group.userData.muzzleOffset = new THREE.Vector3(0, 1.56, 0.64);
      break;
    }

    // ── 12. BATTLESHIP / DREADNOUGHT (Leviathan / Dreadnought / Dark Leviathan / Worldbreaker) ──
    case 'battleship': {
      const shipGroup = new THREE.Group();
      shipGroup.position.y = 0.08;

      const hull = new THREE.Mesh(new THREE.BoxGeometry(0.78 * bulk, 0.28, 1.62), hullMat);
      hull.position.set(0, 0.16, -0.05);
      shipGroup.add(hull);
      const deckPlate = new THREE.Mesh(new THREE.BoxGeometry(0.68 * bulk, 0.06, 1.48), plateMat);
      deckPlate.position.set(0, 0.31, -0.04);
      shipGroup.add(deckPlate);
      const bow = new THREE.Mesh(new THREE.ConeGeometry(0.47 * bulk, 0.68, 4), plateMat);
      bow.rotation.x = Math.PI / 2;
      bow.rotation.y = Math.PI / 4;
      bow.scale.set(1, 1, 0.44);
      bow.position.set(0, 0.17, 0.98);
      shipGroup.add(bow);
      const wakeLine = new THREE.Mesh(new THREE.BoxGeometry(0.86 * bulk, 0.04, 1.7), glowPrimary);
      wakeLine.position.set(0, 0.04, 0.06);
      shipGroup.add(wakeLine);

      // Multi-tier Command Bridge Superstructure + Radar Mast
      const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.46, 0.44), plateMat);
      bridge.position.set(0, 0.52, -0.32);
      shipGroup.add(bridge);
      const upperBridge = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.2, 0.28), hullMat);
      upperBridge.position.set(0, 0.82, -0.34);
      shipGroup.add(upperBridge);
      const bridgeGlass = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.1, 0.12), glowProfile);
      bridgeGlass.position.set(0, 0.64, -0.11);
      shipGroup.add(bridgeGlass);

      const radarMast = new THREE.Group();
      radarMast.position.set(0, 0.98, -0.34);
      const radarBar = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.06, 0.04), glowAccent);
      radarMast.add(radarBar);
      shipGroup.add(radarMast);
      spinPartRef = radarMast;

      // Main Articulated Multi-Barrel Naval Turret
      const turretGroup = new THREE.Group();
      turretGroup.position.set(0, 0.4, 0.34);
      const tBase = new THREE.Mesh(new THREE.BoxGeometry(0.5 * bulk, 0.22, 0.54), plateMat);
      turretGroup.add(tBase);
      const barrelGroup = new THREE.Group();
      const barrelXs = isIron ? [-0.15, -0.05, 0.05, 0.15] : [-0.11, 0, 0.11];
      for (const bx of barrelXs) {
        const gun = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.042, 0.92, 8), gunmetal);
        gun.rotation.x = Math.PI / 2;
        gun.position.set(bx, 0.03, 0.56);
        barrelGroup.add(gun);
        const railGlow = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.018, 0.72), glowProfile);
        railGlow.position.set(bx, 0.068, 0.52);
        barrelGroup.add(railGlow);
      }
      turretGroup.add(barrelGroup);
      shipGroup.add(turretGroup);

      // Secondary aft turret
      const aftTurret = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.16, 0.36), gunmetal);
      aftTurret.position.set(0, 0.38, -0.68);
      shipGroup.add(aftTurret);

      group.add(shipGroup);
      group.userData.hoverBody = shipGroup;
      turretRef = turretGroup;
      barrelsRef = barrelGroup;
      group.userData.muzzleOffset = new THREE.Vector3(0, 0.52, 1.32);
      break;
    }

    // ── 13. DESTROYER WARSHIP (Trident / Mauler / Silent Fang / Stormguard) ──
    case 'destroyer_ship': {
      const shipGroup = new THREE.Group();
      shipGroup.position.y = 0.08;

      const hull = new THREE.Mesh(new THREE.BoxGeometry(0.56 * bulk, 0.22, 1.36), hullMat);
      hull.position.set(0, 0.14, 0);
      shipGroup.add(hull);
      const bow = new THREE.Mesh(new THREE.ConeGeometry(0.35 * bulk, 0.58, 4), plateMat);
      bow.rotation.x = Math.PI / 2;
      bow.rotation.y = Math.PI / 4;
      bow.scale.set(1, 1, 0.42);
      bow.position.set(0, 0.14, 0.88);
      shipGroup.add(bow);
      const wake = new THREE.Mesh(new THREE.BoxGeometry(0.62 * bulk, 0.038, 1.44), glowPrimary);
      wake.position.set(0, 0.03, 0.08);
      shipGroup.add(wake);

      const superStruct = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.36, 0.46), plateMat);
      superStruct.position.set(0, 0.39, -0.14);
      shipGroup.add(superStruct);
      const bridgeWin = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.08, 0.1), glassMat);
      bridgeWin.position.set(0, 0.48, 0.08);
      shipGroup.add(bridgeWin);

      // Vertical Missile Launch VLS Deck with glowing missile cells
      const vlsDeck = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.08, 0.36), glowProfile);
      vlsDeck.position.set(0, 0.28, 0.34);
      shipGroup.add(vlsDeck);

      const turretGroup = new THREE.Group();
      turretGroup.position.set(0, 0.32, 0.62);
      const tHead = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.15, 0.28), gunmetal);
      turretGroup.add(tHead);
      const barrelGroup = new THREE.Group();
      const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.036, 0.56, 8), gunmetal);
      rail.rotation.x = Math.PI / 2;
      rail.position.set(0, 0.02, 0.34);
      barrelGroup.add(rail);
      turretGroup.add(barrelGroup);
      shipGroup.add(turretGroup);

      group.add(shipGroup);
      group.userData.hoverBody = shipGroup;
      turretRef = turretGroup;
      barrelsRef = barrelGroup;
      group.userData.muzzleOffset = new THREE.Vector3(0, 0.42, 1.15);
      break;
    }

    // ── 14. STEALTH SUBMARINE (Neptune / Abyss Hunter / Abyss Ghost / Deep Oracle) ──
    case 'submarine': {
      const subGroup = new THREE.Group();
      subGroup.position.y = 0.12;

      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 1.22, 12), hullMat);
      body.rotation.x = Math.PI / 2;
      subGroup.add(body);
      const nose = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), plateMat);
      nose.position.z = 0.61;
      nose.scale.set(1, 0.85, 1.32);
      subGroup.add(nose);
      const tail = new THREE.Mesh(new THREE.ConeGeometry(0.21, 0.44, 10), darkMetal);
      tail.rotation.x = -Math.PI / 2;
      tail.position.z = -0.8;
      subGroup.add(tail);

      // Twin glowing bow torpedo ports
      for (const tx of [-0.09, 0.09]) {
        const port = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.08, 8), glowProfile);
        port.rotation.x = Math.PI / 2;
        port.position.set(tx, -0.02, 0.86);
        subGroup.add(port);
      }

      // Conning tower sail + periscope mast + hydroplanes
      const sail = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.3, 0.4), plateMat);
      sail.position.set(0, 0.25, 0.14);
      subGroup.add(sail);
      const periscope = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.22, 6), glowAccent);
      periscope.position.set(0, 0.46, 0.18);
      subGroup.add(periscope);
      const planes = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.035, 0.15), gunmetal);
      planes.position.set(0, 0.24, 0.18);
      subGroup.add(planes);
      const torpedoGlow = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.05, 0.88), glowPrimary);
      torpedoGlow.position.set(0, 0.04, 0.16);
      subGroup.add(torpedoGlow);

      group.add(subGroup);
      group.userData.hoverBody = subGroup;
      group.userData.muzzleOffset = new THREE.Vector3(0, 0.2, 0.94);
      break;
    }

    // ── 15. FLAGSHIP AIRCRAFT / DRONE CARRIER (Horizon / Iron Fortress / Shadow Ark / Genesis) ──
    case 'carrier': {
      const shipGroup = new THREE.Group();
      shipGroup.position.y = 0.1;

      const lowerHull = new THREE.Mesh(new THREE.BoxGeometry(0.88 * bulk, 0.26, 1.92), hullMat);
      lowerHull.position.set(0, 0.14, 0);
      shipGroup.add(lowerHull);
      const flightDeck = new THREE.Mesh(new THREE.BoxGeometry(1.18 * bulk, 0.08, 2.06), plateMat);
      flightDeck.position.set(0, 0.32, 0.04);
      shipGroup.add(flightDeck);

      // Illuminated catapult runway lines
      for (const rx of [-0.26, 0.12]) {
        const runway = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.02, 1.8), glowProfile);
        runway.position.set(rx, 0.37, 0.06);
        shipGroup.add(runway);
      }

      // Starboard Island Control Tower
      const island = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.52, 0.58), hullMat);
      island.position.set(0.43 * bulk, 0.58, -0.22);
      shipGroup.add(island);
      const bridgeWindow = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.1, 0.36), glassMat);
      bridgeWindow.position.set(0.43 * bulk, 0.72, -0.14);
      shipGroup.add(bridgeWindow);

      // Spinning Fleet Radar atop Island
      const radarGroup = new THREE.Group();
      radarGroup.position.set(0.43 * bulk, 0.94, -0.22);
      const dish = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.085, 0.045), glowPrimary);
      radarGroup.add(dish);
      shipGroup.add(radarGroup);
      spinPartRef = radarGroup;

      // 3 Parked Micro Strike Aircraft on the Flight Deck
      for (const [dx, dz] of [
        [-0.24, 0.56],
        [-0.24, 0.04],
        [-0.24, -0.48],
      ]) {
        const miniDrone = new THREE.Mesh(new THREE.ConeGeometry(0.115, 0.25, 3), glowAccent);
        miniDrone.rotation.x = Math.PI / 2;
        miniDrone.scale.set(1.2, 1, 0.25);
        miniDrone.position.set(dx, 0.4, dz);
        shipGroup.add(miniDrone);
      }

      group.add(shipGroup);
      group.userData.hoverBody = shipGroup;
      group.userData.muzzleOffset = new THREE.Vector3(0, 0.66, 1.04);
      break;
    }
  }

  // Sync ALL animation & portrait rigging hooks so BOTH NeonBattlefield3D and UnitPortraitStudio3D drive them identically
  if (turretRef) {
    group.userData.turret = turretRef;
    group.userData.turretGroup = turretRef;
  }
  if (barrelsRef) {
    group.userData.barrels = barrelsRef;
    group.userData.barrelGroup = barrelsRef;
  }
  if (legsRef) {
    group.userData.legs = legsRef;
    group.userData.leftLeg = legsRef[0];
    group.userData.rightLeg = legsRef[1];
  }
  if (wheelsRef) {
    group.userData.wheels = wheelsRef;
  }
  if (spinPartRef) {
    group.userData.spinPart = spinPartRef;
    group.userData.rotorGroup = spinPartRef;
  }
  if (cloakMaterials.length > 0) {
    group.userData.cloakMaterials = cloakMaterials;
  }
}
