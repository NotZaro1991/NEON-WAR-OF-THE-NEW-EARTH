import * as THREE from 'three';
import { FactionId } from '../data/factions';
import { INFANTRY_DIVISIONS, InfantryArchetype60 } from '../data/infantryRoster60';
import { getUnitProfile } from '../data/unitProfiles';
import { UnitTemplate } from '../data/unitTemplates';
import {
  createErgonomicPauldronGeo,
  createSculptedCuirassGeo,
} from './MilitaryEngineeringKit';
import { getUnitTechTextures, UnitTechSurfaceKind } from './UnitTechTextures';
import { FACTION_ULTRA_STYLES } from './UltraUnitRigSystem';

function hexStrToNum(hex: string): number {
  return parseInt(hex.replace('#', ''), 16) || 0x22d3ee;
}

function hashCode(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

/**
 * Builds high-complexity, engineering-referenced composite 3D models for ALL 60 Infantry Units
 * across NOVA FEDERATION, IRON REBELLION, XENOTHRA SWARM, and VOID SYNDICATE.
 * Features sculpted extruded cuirasses, curved ergonomic pauldrons, 3-segment hydraulic exo-legs,
 * glossy clearcoat HUD visors, detailed mechanical weaponry, and full battlefield animation hooks.
 */
export function buildInfantry60UnitModel(
  group: THREE.Group,
  tpl: UnitTemplate,
  archetype: InfantryArchetype60,
  teamColorNum: number,
  neonHaloTex?: THREE.CanvasTexture,
): void {
  const facId = tpl.factionOnly ?? FactionId.NovaAlliance;
  const div = INFANTRY_DIVISIONS[facId];
  const profile = getUnitProfile(tpl.id, facId);
  const secondaryGlow = hexStrToNum(profile.motionDna.secondaryGlowHex);
  const seed = hashCode(tpl.id);

  const isNova = div.id === 'nova_federation';
  const isIron = div.id === 'iron_rebellion';
  const isXeno = div.id === 'xenothra_swarm';
  const isVoid = div.id === 'void_syndicate';

  const tier = tpl.infantryTier ?? 1;
  const isCommander = Boolean(tpl.isCommander);
  const isLarge =
    isCommander ||
    archetype === 'exo_heavy' ||
    archetype === 'bio_brute' ||
    archetype === 'bio_brood';

  const baseScale = isCommander
    ? 1.5
    : archetype === 'bio_brute'
      ? tpl.id === 'XS14'
        ? 1.54
        : 1.4
      : archetype === 'exo_heavy' || archetype === 'bio_brood'
        ? 1.34
        : tier >= 4
          ? 1.16
          : tier === 3
            ? 1.09
            : archetype === 'bio_swarm'
              ? 0.94
              : 1.02;

  // High-contrast faction PBR material palette (matte undersuit vs brushed titanium vs glossy visor)
  const primaryArmorHex = isNova
    ? 0x2b415e
    : isIron
      ? 0x433330
      : isXeno
        ? 0x21402e
        : 0x1d1a38;
  const secondaryArmorHex = isNova
    ? 0x9cb3cc
    : isIron
      ? 0x765445
      : isXeno
        ? 0x386b42
        : 0x443970;
  const darkUnderHex = isXeno ? 0x132418 : 0x121926;

  const ultra = FACTION_ULTRA_STYLES[facId];
  const techKind: UnitTechSurfaceKind = isXeno ? 'bio' : ultra.surfaceKind;
  const tech = getUnitTechTextures(techKind);
  const nScale = isXeno ? 0.92 : ultra.normalScale;
  const techBaseProps = tech
    ? {
        map: tech.map,
        normalMap: tech.normalMap,
        normalScale: new THREE.Vector2(nScale, nScale),
        roughnessMap: tech.roughnessMap,
        metalnessMap: tech.metalnessMap,
      }
    : {};

  const armorMat = new THREE.MeshPhysicalMaterial({
    color: primaryArmorHex,
    roughness: isXeno ? 0.42 : ultra.roughness,
    metalness: isXeno ? 0.24 : ultra.metalness,
    clearcoat: isXeno ? 0.58 : ultra.clearcoat * 0.8,
    clearcoatRoughness: isXeno ? 0.22 : ultra.clearcoatRoughness,
    iridescence: isXeno ? 0.45 : ultra.iridescence,
    iridescenceIOR: ultra.iridescenceIOR,
    envMapIntensity: ultra.envMapIntensity,
    ...techBaseProps,
    ...(tech
      ? {
          emissive: teamColorNum,
          emissiveMap: tech.emissiveMap,
          emissiveIntensity: isVoid ? 0.52 : isXeno ? 0.4 : 0.32,
        }
      : {}),
  });

  const plateMat = new THREE.MeshPhysicalMaterial({
    color: secondaryArmorHex,
    roughness: isXeno ? 0.28 : Math.max(0.14, ultra.roughness - 0.05),
    metalness: isXeno ? 0.34 : Math.min(0.95, ultra.metalness + 0.08),
    clearcoat: isXeno ? 0.72 : ultra.clearcoat,
    clearcoatRoughness: isXeno ? 0.16 : ultra.clearcoatRoughness,
    iridescence: isXeno ? 0.52 : ultra.iridescence,
    iridescenceIOR: ultra.iridescenceIOR,
    envMapIntensity: ultra.envMapIntensity * 1.08,
    ...techBaseProps,
    ...(tech
      ? {
          emissive: secondaryGlow,
          emissiveMap: tech.emissiveMap,
          emissiveIntensity: isVoid ? 0.54 : 0.36,
        }
      : {}),
  });

  // Matte ballistic kevlar / hydraulic rubber undersuit (strong roughness contrast >= 0.40)
  const darkMat = new THREE.MeshStandardMaterial({
    color: darkUnderHex,
    roughness: 0.78,
    metalness: isXeno ? 0.12 : 0.34,
  });

  // Mirror-machined chrome / titanium hydraulic exo-joints
  const servoMetal = new THREE.MeshPhysicalMaterial({
    color: ultra.chromeTrimHex,
    roughness: 0.12,
    metalness: 0.96,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    envMapIntensity: 1.54,
  });

  const weaponMetal = new THREE.MeshPhysicalMaterial({
    color: isXeno ? 0x295232 : 0x233044,
    roughness: 0.24,
    metalness: isXeno ? 0.32 : 0.9,
    clearcoat: 0.65,
    clearcoatRoughness: 0.14,
    envMapIntensity: 1.38,
    ...techBaseProps,
  });

  const visorGlassMat = new THREE.MeshPhysicalMaterial({
    color: teamColorNum,
    emissive: teamColorNum,
    emissiveIntensity: 1.05,
    roughness: 0.05,
    metalness: 0.32,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    iridescence: 0.65,
    iridescenceIOR: 1.48,
    envMapIntensity: 1.6,
  });

  const glowPrimary = new THREE.MeshStandardMaterial({
    color: teamColorNum,
    emissive: teamColorNum,
    emissiveIntensity: 1.25,
    roughness: 0.2,
    metalness: 0.15,
  });
  const glowAccent = new THREE.MeshStandardMaterial({
    color: secondaryGlow,
    emissive: secondaryGlow,
    emissiveIntensity: 1.15,
    roughness: 0.22,
    metalness: 0.15,
  });
  const shieldGlassMat = new THREE.MeshPhysicalMaterial({
    color: isXeno ? 0x34d399 : teamColorNum,
    emissive: isXeno ? 0x22c55e : teamColorNum,
    emissiveIntensity: 0.7,
    transparent: true,
    opacity: 0.5,
    roughness: 0.1,
    metalness: 0.18,
    clearcoat: 1.0,
    side: THREE.DoubleSide,
  });

  const cloakMaterials: THREE.Material[] = tpl.canCloak
    ? [armorMat, plateMat, darkMat, weaponMetal]
    : [];

  const rig = new THREE.Group();
  rig.scale.setScalar(baseScale);
  group.add(rig);

  // Subtle grounded contact disc
  const shadowDisc = new THREE.Mesh(
    new THREE.CircleGeometry(isLarge ? 0.35 : 0.27, 18),
    new THREE.MeshBasicMaterial({
      color: 0x050911,
      transparent: true,
      opacity: 0.44,
      depthWrite: false,
    }),
  );
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.y = 0.015;
  rig.add(shadowDisc);

  // Commander / Medic / Shield Guard glowing ground aura ring
  if (isCommander || tpl.repairAuraRadius || archetype === 'shield_guard') {
    const auraColor = isCommander
      ? 0xffc247
      : archetype === 'medic' || archetype === 'engineer'
        ? 0x43e68b
        : teamColorNum;
    const auraGeo = new THREE.RingGeometry(0.28, 0.38, 24);
    const auraMat = new THREE.MeshBasicMaterial({
      color: auraColor,
      map: neonHaloTex,
      transparent: true,
      opacity: isCommander ? 0.72 : 0.5,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const auraRing = new THREE.Mesh(auraGeo, auraMat);
    auraRing.rotation.x = -Math.PI / 2;
    auraRing.position.y = 0.032;
    rig.add(auraRing);
    group.userData.auraRing = auraRing;
  }

  // ── SPECIAL CASE 1: ENGINEERED HOVERING CYBER-DRONE INFANTRY (VS01, VS10) ──
  if (archetype === 'drone_unit' || (isVoid && archetype === 'shield_guard')) {
    const hoverBody = new THREE.Group();
    hoverBody.position.y = 0.58;

    // Multi-layered armored spherical-octagonal sensor chassis
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 1), armorMat);
    core.castShadow = true;
    hoverBody.add(core);

    const upperCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.21, 0.11, 8), plateMat);
    upperCrown.position.y = 0.13;
    hoverBody.add(upperCrown);

    const lowerVent = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.09, 0.1, 8), darkMat);
    lowerVent.position.y = -0.13;
    hoverBody.add(lowerVent);

    const repulsorGlow = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.05, 0.03, 12), glowPrimary);
    repulsorGlow.position.y = -0.185;
    hoverBody.add(repulsorGlow);

    // Recessed glossy armored optic housing + tri-lens cluster
    const opticBezel = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, 0.07, 12), servoMetal);
    opticBezel.rotation.x = Math.PI / 2;
    opticBezel.position.set(0, 0.02, 0.14);
    hoverBody.add(opticBezel);

    const opticEye = new THREE.Mesh(new THREE.SphereGeometry(0.068, 14, 12), visorGlassMat);
    opticEye.position.set(0, 0.02, 0.16);
    hoverBody.add(opticEye);

    // Swept aerodynamic twin side stabilizer winglets
    for (const sx of [-1, 1]) {
      const wing = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.028, 0.24), plateMat);
      wing.position.set(sx * 0.22, 0.04, -0.04);
      wing.rotation.z = sx * -0.28;
      hoverBody.add(wing);
    }

    // Counter-balanced gyro stabilization shroud ring + 4 vector thrust fins
    const spinRing = new THREE.Group();
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.024, 8, 24), plateMat);
    ring.rotation.x = Math.PI / 2;
    spinRing.add(ring);
    const innerRing = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.012, 6, 20), glowPrimary);
    innerRing.rotation.x = Math.PI / 2;
    spinRing.add(innerRing);
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.07, 0.1), glowAccent);
      fin.position.set(Math.cos(a) * 0.27, 0, Math.sin(a) * 0.27);
      fin.rotation.y = -a;
      spinRing.add(fin);
    }
    hoverBody.add(spinRing);

    const barrelGroup = new THREE.Group();
    for (const sx of [-0.15, 0.15]) {
      const pod = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.06, 0.22), weaponMetal);
      pod.position.set(sx, -0.06, 0.12);
      barrelGroup.add(pod);
      const bbl = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.024, 0.22, 8), servoMetal);
      bbl.rotation.x = Math.PI / 2;
      bbl.position.set(sx, -0.06, 0.26);
      barrelGroup.add(bbl);
      const tip = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.028, 0.05), glowPrimary);
      tip.position.set(sx, -0.06, 0.37);
      barrelGroup.add(tip);
    }
    barrelGroup.userData.restZ = 0;
    hoverBody.add(barrelGroup);

    if (archetype === 'shield_guard') {
      const dome = new THREE.Mesh(
        new THREE.CylinderGeometry(0.34, 0.34, 0.4, 6, 1, true, -Math.PI * 0.42, Math.PI * 0.84),
        shieldGlassMat,
      );
      dome.position.set(0, -0.02, 0.08);
      hoverBody.add(dome);
    }

    rig.add(hoverBody);
    group.userData.hoverBody = hoverBody;
    group.userData.turret = hoverBody;
    group.userData.turretGroup = hoverBody;
    group.userData.barrels = barrelGroup;
    group.userData.barrelGroup = barrelGroup;
    group.userData.spinPart = spinRing;
    group.userData.cloakMaterials = cloakMaterials;
    group.userData.muzzleOffset = new THREE.Vector3(0, 0.58 * baseScale, 0.38 * baseScale);
    return;
  }

  // ── SPECIAL CASE 2: XENOTHRA BIO-MECHANICAL EXOSKELETON CREATURES ────────
  if (isXeno && (archetype === 'bio_swarm' || archetype === 'bio_spitter' || archetype === 'bio_brood')) {
    const legs: THREE.Object3D[] = [];
    const legSpacing = archetype === 'bio_brood' ? 0.18 : 0.14;
    for (const sx of [-legSpacing, legSpacing]) {
      const legPivot = new THREE.Group();
      legPivot.position.set(sx, 0.26, 0);

      const hipSocket = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 6), plateMat);
      legPivot.add(hipSocket);

      const thigh = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.17, 0.09), armorMat);
      thigh.position.set(0, -0.06, -0.04);
      thigh.rotation.x = 0.34;
      legPivot.add(thigh);

      const kneeJoint = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), darkMat);
      kneeJoint.position.set(0, -0.13, -0.06);
      legPivot.add(kneeJoint);

      const shin = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.21, 6), plateMat);
      shin.rotation.x = Math.PI;
      shin.position.set(0, -0.17, 0.02);
      legPivot.add(shin);

      // Rear spur claw
      const spur = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.1, 5), glowPrimary);
      spur.rotation.x = -Math.PI * 0.35;
      spur.position.set(0, -0.22, -0.04);
      legPivot.add(spur);

      rig.add(legPivot);
      legs.push(legPivot);
    }

    const upperBody = new THREE.Group();
    upperBody.position.set(0, 0.3, 0);

    // Layered segmented chitin carapace thorax
    const thorax = new THREE.Mesh(
      new THREE.DodecahedronGeometry(archetype === 'bio_brood' ? 0.23 : 0.17, 1),
      armorMat,
    );
    thorax.scale.set(1.08, 0.82, 1.38);
    thorax.position.set(0, 0.12, 0);
    thorax.castShadow = true;
    upperBody.add(thorax);

    // Overlapping dorsal armor plates
    for (let pi = 0; pi < 3; pi++) {
      const plate = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14 - pi * 0.02, 0.17 - pi * 0.02, 0.06, 6),
        plateMat,
      );
      plate.position.set(0, 0.21 - pi * 0.02, 0.08 - pi * 0.11);
      plate.rotation.x = -0.25;
      upperBody.add(plate);
    }

    // Glowing bio-plasma sac / acid gland
    const sacSize = archetype === 'bio_brood' ? 0.2 : archetype === 'bio_spitter' ? 0.16 : 0.11;
    const sac = new THREE.Mesh(
      new THREE.SphereGeometry(sacSize, 14, 12),
      archetype === 'bio_spitter' ? glowAccent : glowPrimary,
    );
    sac.scale.set(1.0, 0.85, 1.38);
    sac.position.set(0, 0.14, -0.2);
    upperBody.add(sac);

    // Dorsal serrated bio-spines
    const spineCount = archetype === 'bio_brood' ? 5 : 4;
    for (let i = 0; i < spineCount; i++) {
      const spine = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.17, 5), plateMat);
      spine.position.set(0, 0.28 - i * 0.02, 0.1 - i * 0.085);
      spine.rotation.x = -0.48;
      upperBody.add(spine);
    }

    // Armored crest head + serrated mandibles + glowing quad-eyes
    const head = new THREE.Mesh(new THREE.ConeGeometry(0.115, 0.26, 6), plateMat);
    head.rotation.x = Math.PI * 0.45;
    head.position.set(0, 0.18, 0.23);
    upperBody.add(head);

    for (const ex of [-0.048, 0.048]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 6), glowPrimary);
      eye.position.set(ex, 0.21, 0.27);
      upperBody.add(eye);
      const mandible = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.14, 5), weaponMetal);
      mandible.rotation.x = Math.PI * 0.55;
      mandible.rotation.z = ex > 0 ? -0.35 : 0.35;
      mandible.position.set(ex * 1.3, 0.14, 0.31);
      upperBody.add(mandible);
    }

    // Twin Articulated Scythe Forelimbs
    const barrelGroup = new THREE.Group();
    for (const sx of [-0.16, 0.16]) {
      const upperArm = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.16, 0.065), armorMat);
      upperArm.position.set(sx, 0.12, 0.15);
      upperArm.rotation.x = -0.6;
      barrelGroup.add(upperArm);

      const claw = new THREE.Mesh(new THREE.ConeGeometry(0.038, 0.36, 5), plateMat);
      claw.rotation.x = Math.PI * 0.42;
      claw.rotation.z = sx < 0 ? 0.2 : -0.2;
      claw.position.set(sx, 0.11, 0.28);
      barrelGroup.add(claw);

      const edge = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.022, 0.25), glowPrimary);
      edge.position.set(sx, 0.1, 0.31);
      barrelGroup.add(edge);
    }
    barrelGroup.userData.restZ = 0;
    upperBody.add(barrelGroup);

    rig.add(upperBody);
    group.userData.legs = legs;
    group.userData.leftLeg = legs[0];
    group.userData.rightLeg = legs[1];
    group.userData.turret = upperBody;
    group.userData.turretGroup = upperBody;
    group.userData.barrels = barrelGroup;
    group.userData.barrelGroup = barrelGroup;
    group.userData.cloakMaterials = cloakMaterials;
    group.userData.muzzleOffset = new THREE.Vector3(0, 0.44 * baseScale, 0.44 * baseScale);
    return;
  }

  // ── MODERN POWERED-EXOSKELETON BIPEDAL SOLDIER / EXO / CYBER / COMMANDER ──
  const isBulky =
    isIron ||
    archetype === 'exo_heavy' ||
    archetype === 'bio_brute' ||
    archetype === 'heavy_gunner' ||
    isCommander;
  const hipX = isBulky ? 0.12 : 0.092;
  const legW = isBulky ? 0.096 : 0.074;
  const legH = isBulky ? 0.33 : 0.3;

  // 1. Articulated 3-Segment Powered Exoskeleton Legs (Thigh Cuisse + Hydraulic Knee + Greave + Boot)
  const legs: THREE.Object3D[] = [];
  for (const sx of [-hipX, hipX]) {
    const outward = sx > 0 ? 1 : -1;
    const legPivot = new THREE.Group();
    legPivot.position.set(sx, legH, 0);

    // Mechanical hip ball-servo joint
    const hipJoint = new THREE.Mesh(new THREE.CylinderGeometry(legW * 0.48, legW * 0.48, legW * 1.05, 8), servoMetal);
    hipJoint.rotation.z = Math.PI / 2;
    legPivot.add(hipJoint);

    // Armored upper thigh undersuit + exterior beveled thigh cuisse plate
    const thighUnder = new THREE.Mesh(
      new THREE.BoxGeometry(legW * 0.92, legH * 0.46, legW * 1.02),
      darkMat,
    );
    thighUnder.position.y = -legH * 0.24;
    thighUnder.castShadow = true;
    legPivot.add(thighUnder);

    const thighPlate = new THREE.Mesh(
      new THREE.BoxGeometry(legW * 1.12, legH * 0.34, legW * 1.12),
      armorMat,
    );
    thighPlate.position.set(outward * 0.008, -legH * 0.24, 0.01);
    legPivot.add(thighPlate);

    // Exposed mechanical hydraulic knee joint cylinder + angled knee armor pad
    const kneeJoint = new THREE.Mesh(
      new THREE.CylinderGeometry(legW * 0.44, legW * 0.44, legW * 1.14, 10),
      servoMetal,
    );
    kneeJoint.rotation.z = Math.PI / 2;
    kneeJoint.position.set(0, -legH * 0.48, 0.015);
    legPivot.add(kneeJoint);

    const kneePad = new THREE.Mesh(
      new THREE.BoxGeometry(legW * 0.94, legW * 0.78, legW * 0.52),
      plateMat,
    );
    kneePad.position.set(0, -legH * 0.48, legW * 0.62);
    kneePad.rotation.x = 0.22;
    legPivot.add(kneePad);

    // Tapered Armored Shin Greave + Rear Hydraulic Calf Actuator Piston
    const shinGreave = new THREE.Mesh(
      new THREE.BoxGeometry(legW * 1.12, legH * 0.42, legW * 1.18),
      armorMat,
    );
    shinGreave.position.set(0, -legH * 0.72, 0.012);
    shinGreave.castShadow = true;
    legPivot.add(shinGreave);

    const calfPiston = new THREE.Mesh(
      new THREE.CylinderGeometry(0.016, 0.018, legH * 0.42, 6),
      servoMetal,
    );
    calfPiston.position.set(outward * legW * 0.34, -legH * 0.7, -legW * 0.56);
    legPivot.add(calfPiston);

    // Articulated Armored Combat Boot with Toe-Cap & Glowing Stabilizer Trim
    const bootSole = new THREE.Mesh(
      new THREE.BoxGeometry(legW * 1.24, 0.055, legW * 1.68),
      darkMat,
    );
    bootSole.position.set(0, -legH + 0.028, 0.028);
    legPivot.add(bootSole);

    const toeCap = new THREE.Mesh(
      new THREE.BoxGeometry(legW * 1.14, 0.048, legW * 0.78),
      plateMat,
    );
    toeCap.position.set(0, -legH + 0.05, legW * 0.62);
    toeCap.rotation.x = 0.25;
    legPivot.add(toeCap);

    rig.add(legPivot);
    legs.push(legPivot);
  }

  // 2. Armored Tactical Pelvis + Utility Belt + Side Ammo Pouches
  const pelvis = new THREE.Mesh(
    new THREE.BoxGeometry(hipX * 2.45, 0.095, isBulky ? 0.17 : 0.14),
    darkMat,
  );
  pelvis.position.set(0, legH + 0.035, 0);
  rig.add(pelvis);

  const codpiece = new THREE.Mesh(
    new THREE.BoxGeometry(hipX * 1.1, 0.1, 0.05),
    plateMat,
  );
  codpiece.position.set(0, legH + 0.025, (isBulky ? 0.085 : 0.07) + 0.015);
  rig.add(codpiece);

  for (const px of [-hipX * 1.22, hipX * 1.22]) {
    const pouch = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.075, 0.095), armorMat);
    pouch.position.set(px, legH + 0.04, 0.01);
    rig.add(pouch);
  }

  // 3. Articulated Upper Body / Sculpted Ballistic Cuirass (acts as turret for target tracking!)
  const upperBody = new THREE.Group();
  upperBody.position.set(0, legH + 0.08, 0);

  const torsoW = isBulky ? 0.32 : 0.25;
  const torsoH = isBulky ? 0.33 : 0.29;
  const torsoD = isBulky ? 0.22 : 0.17;

  // V-Tapered Beveled Ballistic Cuirass (ExtrudeGeometry)
  const cuirass = new THREE.Mesh(createSculptedCuirassGeo(torsoW, torsoH, torsoD), armorMat);
  cuirass.castShadow = true;
  upperBody.add(cuirass);

  // Layered Sloped Sternum Composite Chest Plate + Armored Gorget Neck Collar
  const chestPlate = new THREE.Mesh(
    new THREE.BoxGeometry(torsoW * 0.78, torsoH * 0.5, 0.055),
    plateMat,
  );
  chestPlate.position.set(0, torsoH * 0.62, torsoD * 0.5 + 0.018);
  chestPlate.rotation.x = -0.14;
  upperBody.add(chestPlate);

  const gorget = new THREE.Mesh(
    new THREE.CylinderGeometry(torsoW * 0.34, torsoW * 0.42, 0.055, 8),
    servoMetal,
  );
  gorget.position.set(0, torsoH + 0.015, 0);
  upperBody.add(gorget);

  // Recessed Illuminated Fusion Reactor Core on Sternum
  const coreHousing = new THREE.Mesh(
    new THREE.CylinderGeometry(0.044, 0.05, 0.032, 6),
    darkMat,
  );
  coreHousing.rotation.x = Math.PI / 2;
  coreHousing.position.set(0, torsoH * 0.64, torsoD * 0.5 + 0.038);
  upperBody.add(coreHousing);

  const chestCore = new THREE.Mesh(
    new THREE.CylinderGeometry(0.03, 0.03, 0.036, 6),
    glowPrimary,
  );
  chestCore.rotation.x = Math.PI / 2;
  chestCore.position.set(0, torsoH * 0.64, torsoD * 0.5 + 0.042);
  upperBody.add(chestCore);

  // 4. Layered Ergonomic Curved Shoulder Pauldrons (ExtrudeGeometry)
  const pauldronSize = isBulky ? 0.14 : 0.105;
  for (const sx of [-1, 1]) {
    const px = sx * (torsoW * 0.5 + pauldronSize * 0.28);
    const pauldron = isXeno
      ? new THREE.Mesh(new THREE.ConeGeometry(pauldronSize * 0.74, pauldronSize * 1.5, 5), plateMat)
      : isVoid
        ? new THREE.Mesh(new THREE.OctahedronGeometry(pauldronSize * 0.74, 0), plateMat)
        : new THREE.Mesh(createErgonomicPauldronGeo(pauldronSize), plateMat);
    pauldron.position.set(px, torsoH * 0.84, 0);
    if (isXeno) {
      pauldron.rotation.z = sx * -0.5;
    } else if (!isVoid && sx < 0) {
      pauldron.scale.x = -1;
    }
    pauldron.castShadow = true;
    upperBody.add(pauldron);

    // Glowing shoulder insignia rail
    const shoulderStripe = new THREE.Mesh(
      new THREE.BoxGeometry(pauldronSize * 0.68, 0.022, pauldronSize * 0.88),
      isCommander ? glowAccent : glowPrimary,
    );
    shoulderStripe.position.set(px + sx * 0.01, torsoH * 0.91, 0);
    shoulderStripe.rotation.z = sx * -0.35;
    upperBody.add(shoulderStripe);
  }

  // 5. Engineered Exo-Spine Power Pack / Fuel Tanks / Dorsal Thrusters
  if (archetype === 'flamer') {
    for (const tx of [-0.07, 0.07]) {
      const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.27, 12), plateMat);
      tank.position.set(tx, torsoH * 0.58, -torsoD * 0.5 - 0.068);
      upperBody.add(tank);
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 8), servoMetal);
      cap.position.set(tx, torsoH * 0.58 + 0.135, -torsoD * 0.5 - 0.068);
      upperBody.add(cap);
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.057, 0.057, 0.042, 12), glowAccent);
      band.position.set(tx, torsoH * 0.65, -torsoD * 0.5 - 0.068);
      upperBody.add(band);
    }
  } else if (archetype === 'exo_heavy' || isCommander) {
    // Heavy Exo-Suit Dual-Turbine Fusion Reactor Pack + Shoulder Hydraulic Exo-Struts
    const pack = new THREE.Mesh(
      new THREE.BoxGeometry(torsoW * 0.82, torsoH * 0.88, 0.14),
      plateMat,
    );
    pack.position.set(0, torsoH * 0.6, -torsoD * 0.5 - 0.072);
    upperBody.add(pack);
    for (const ex of [-0.085, 0.085]) {
      const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.045, 0.16, 8), servoMetal);
      exhaust.position.set(ex, torsoH * 0.96, -torsoD * 0.5 - 0.08);
      exhaust.rotation.x = -0.25;
      upperBody.add(exhaust);
      const exoStrut = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.26, 6), servoMetal);
      exoStrut.position.set(ex * 1.4, torsoH * 0.82, -torsoD * 0.5 - 0.02);
      exoStrut.rotation.z = ex > 0 ? -0.35 : 0.35;
      upperBody.add(exoStrut);
    }
    const reactor = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.06, 12), glowPrimary);
    reactor.rotation.x = Math.PI / 2;
    reactor.position.set(0, torsoH * 0.58, -torsoD * 0.5 - 0.148);
    upperBody.add(reactor);
  } else {
    // Tactical Modular Power Backpack with Twin Cooling Vents & Telemetry Whip
    const pack = new THREE.Mesh(
      new THREE.BoxGeometry(torsoW * 0.68, torsoH * 0.66, 0.105),
      darkMat,
    );
    pack.position.set(0, torsoH * 0.56, -torsoD * 0.5 - 0.052);
    upperBody.add(pack);
    const packPlate = new THREE.Mesh(
      new THREE.BoxGeometry(torsoW * 0.56, torsoH * 0.44, 0.03),
      plateMat,
    );
    packPlate.position.set(0, torsoH * 0.6, -torsoD * 0.5 - 0.102);
    upperBody.add(packPlate);
    const packLight = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.032, 0.025), glowAccent);
    packLight.position.set(0, torsoH * 0.68, -torsoD * 0.5 - 0.115);
    upperBody.add(packLight);
  }

  // 6. Sculpted Modern Ballistic / Cyber / Bio Helmet & Glossy Clearcoat HUD Visor
  const headY = torsoH + 0.11;
  const headGroup = new THREE.Group();
  headGroup.position.set(0, headY, 0);

  if (isVoid) {
    const headMesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.1, 1), plateMat);
    headMesh.scale.set(0.86, 1.14, 1.08);
    headGroup.add(headMesh);
    // Sculpted cyber crown fin
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.075, 0.16), armorMat);
    fin.position.set(0, 0.085, -0.02);
    headGroup.add(fin);
    // Tri-optic glossy cyber visor array
    for (const [ox, oy] of [
      [-0.036, 0.018],
      [0.036, 0.018],
      [0, -0.02],
    ]) {
      const optic = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 6), visorGlassMat);
      optic.position.set(ox, oy, 0.092);
      headGroup.add(optic);
    }
  } else if (isXeno) {
    const headMesh = new THREE.Mesh(new THREE.DodecahedronGeometry(0.112, 1), armorMat);
    headMesh.scale.set(0.98, 0.92, 1.24);
    headGroup.add(headMesh);
    for (const ex of [-0.044, 0.044]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.023, 8, 6), glowAccent);
      eye.position.set(ex, 0.012, 0.108);
      headGroup.add(eye);
    }
    const crest = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.18, 5), plateMat);
    crest.rotation.x = -0.68;
    crest.position.set(0, 0.095, -0.055);
    headGroup.add(crest);
  } else {
    // Rounded ballistic helmet dome + angular brow guard + cheek respirator plates
    const domeR = isBulky ? 0.092 : 0.078;
    const dome = new THREE.Mesh(new THREE.SphereGeometry(domeR, 14, 12), plateMat);
    dome.scale.set(1.0, 0.96, 1.08);
    dome.castShadow = true;
    headGroup.add(dome);

    const brow = new THREE.Mesh(new THREE.BoxGeometry(domeR * 1.92, 0.035, domeR * 1.4), armorMat);
    brow.position.set(0, 0.032, 0.034);
    brow.rotation.x = 0.18;
    headGroup.add(brow);

    // Curved Glossy Clearcoat Tactical HUD Visor
    const visor = new THREE.Mesh(
      new THREE.CylinderGeometry(domeR * 1.04, domeR * 1.02, 0.052, 12, 1, false, -Math.PI * 0.36, Math.PI * 0.72),
      visorGlassMat,
    );
    visor.position.set(0, 0.005, 0.014);
    headGroup.add(visor);

    // Jaw respirator guard & tactical ear-comms cups
    const chin = new THREE.Mesh(new THREE.BoxGeometry(domeR * 1.28, 0.045, domeR * 0.9), darkMat);
    chin.position.set(0, -0.048, 0.046);
    headGroup.add(chin);

    for (const ex of [-domeR * 1.02, domeR * 1.02]) {
      const earPod = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.024, 8), servoMetal);
      earPod.rotation.z = Math.PI / 2;
      earPod.position.set(ex, 0.0, 0);
      headGroup.add(earPod);
    }

    if (isIron) {
      const crest = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.058, 0.16), glowAccent);
      crest.position.set(0, domeR + 0.015, -0.01);
      headGroup.add(crest);
    } else if (archetype === 'sniper' || archetype === 'stealth' || isCommander) {
      const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.009, 0.18, 6), servoMetal);
      antenna.position.set(domeR * 0.96, 0.11, -0.02);
      headGroup.add(antenna);
    }
  }
  upperBody.add(headGroup);

  // 7. Articulated 2-Segment Exo-Arms (Upper Arm + Elbow Servo + Forearm Vambrace)
  const barrelGroup = new THREE.Group();
  const armY = torsoH * 0.64;
  let muzzleZ = 0.46;
  let spinPart: THREE.Object3D | undefined;

  for (const sx of [-1, 1]) {
    const ax = sx * (torsoW * 0.5 + 0.042);
    const upperArm = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.14, 0.072), darkMat);
    upperArm.position.set(ax, armY - 0.02, 0.02);
    upperArm.rotation.x = -0.35;
    upperBody.add(upperArm);

    const elbow = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.074, 8), servoMetal);
    elbow.rotation.z = Math.PI / 2;
    elbow.position.set(ax, armY - 0.07, 0.06);
    upperBody.add(elbow);

    const vambrace = new THREE.Mesh(new THREE.BoxGeometry(0.074, 0.072, 0.15), armorMat);
    vambrace.position.set(ax, armY - 0.06, 0.13);
    upperBody.add(vambrace);
  }

  // 8. Precision Engineered Role-Specific Weapons
  switch (archetype) {
    case 'sniper': {
      // Bullpup Precision Rail Sniper: Receiver + Fluted Barrel + Magnetic Fins + Long Optical Scope + Bipod
      const receiver = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.078, 0.3), weaponMetal);
      receiver.position.set(0.11, armY - 0.02, 0.22);
      barrelGroup.add(receiver);
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.02, 0.5, 8), servoMetal);
      barrel.rotation.x = Math.PI / 2;
      barrel.position.set(0.11, armY - 0.01, 0.52);
      barrelGroup.add(barrel);
      const muzzleBrake = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.032, 0.07), plateMat);
      muzzleBrake.position.set(0.11, armY - 0.01, 0.77);
      barrelGroup.add(muzzleBrake);
      const railGlow = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.02, 0.4), glowPrimary);
      railGlow.position.set(0.11, armY + 0.018, 0.48);
      barrelGroup.add(railGlow);
      const scope = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.18, 8), darkMat);
      scope.rotation.x = Math.PI / 2;
      scope.position.set(0.11, armY + 0.052, 0.24);
      barrelGroup.add(scope);
      const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.017, 0.015, 8), visorGlassMat);
      lens.rotation.x = Math.PI / 2;
      lens.position.set(0.11, armY + 0.052, 0.335);
      barrelGroup.add(lens);
      muzzleZ = 0.78;
      break;
    }

    case 'heavy_gunner': {
      // 6-Barrel Rotary Gatling Autocannon + Barrel Clamps + Ammo Drum
      const housing = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.11, 0.26), weaponMetal);
      housing.position.set(0.14, armY - 0.04, 0.2);
      barrelGroup.add(housing);
      const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.09, 10), plateMat);
      drum.rotation.z = Math.PI / 2;
      drum.position.set(0.14, armY - 0.12, 0.2);
      barrelGroup.add(drum);

      const rotary = new THREE.Group();
      rotary.position.set(0.14, armY - 0.04, 0.44);
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI * 2) / 6;
        const b = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.38, 6), servoMetal);
        b.rotation.x = Math.PI / 2;
        b.position.set(Math.cos(a) * 0.032, Math.sin(a) * 0.032, 0);
        rotary.add(b);
      }
      for (const cz of [-0.04, 0.12]) {
        const clamp = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.046, 0.025, 10), plateMat);
        clamp.rotation.x = Math.PI / 2;
        clamp.position.z = cz;
        rotary.add(clamp);
      }
      const muzzleRing = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.01, 6, 12), glowPrimary);
      muzzleRing.position.z = 0.18;
      rotary.add(muzzleRing);
      barrelGroup.add(rotary);
      spinPart = rotary;
      muzzleZ = 0.64;
      break;
    }

    case 'rocket':
    case 'anti_air': {
      // Shoulder-Mounted Chamfered Quad-Cell Guided Missile Pod + Rear Blast Vent + Targeter
      const pod = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.44), plateMat);
      pod.position.set(0.17, torsoH * 0.94, 0.12);
      barrelGroup.add(pod);
      const vent = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.07, 0.1, 8), darkMat);
      vent.rotation.x = Math.PI / 2;
      vent.position.set(0.17, torsoH * 0.94, -0.14);
      barrelGroup.add(vent);
      const sight = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.055, 0.1), visorGlassMat);
      sight.position.set(0.09, torsoH * 0.96, 0.24);
      barrelGroup.add(sight);

      for (const [rx, ry] of [
        [-0.032, 0.032],
        [0.032, 0.032],
        [-0.032, -0.032],
        [0.032, -0.032],
      ]) {
        const warhead = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.068, 6), glowAccent);
        warhead.rotation.x = Math.PI / 2;
        warhead.position.set(0.17 + rx, torsoH * 0.94 + ry, 0.36);
        barrelGroup.add(warhead);
      }
      if (archetype === 'anti_air') {
        const radar = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.025, 0.032, 10), glowPrimary);
        radar.rotation.x = Math.PI * 0.35;
        radar.position.set(-0.15, torsoH + 0.14, -0.05);
        upperBody.add(radar);
        spinPart = radar;
      }
      muzzleZ = 0.46;
      break;
    }

    case 'medic':
    case 'engineer': {
      // Twin-Prong Nanite Medical/Repair Emitter + Orbiting Multi-Wing Support Drone
      const emitter = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.072, 0.3), weaponMetal);
      emitter.position.set(0.13, armY - 0.02, 0.24);
      barrelGroup.add(emitter);
      for (const px of [-0.024, 0.024]) {
        const prong = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.02, 0.14), servoMetal);
        prong.position.set(0.13 + px, armY - 0.02, 0.43);
        barrelGroup.add(prong);
      }
      const emitterTip = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.052, 0),
        new THREE.MeshStandardMaterial({
          color: 0x43e68b,
          emissive: 0x43e68b,
          emissiveIntensity: 1.5,
        }),
      );
      emitterTip.position.set(0.13, armY - 0.02, 0.48);
      barrelGroup.add(emitterTip);

      const dronePivot = new THREE.Group();
      dronePivot.position.set(0, torsoH + 0.18, 0);
      const miniDrone = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.052, 0),
        new THREE.MeshStandardMaterial({
          color: archetype === 'medic' ? 0x43e68b : 0xffc247,
          emissive: archetype === 'medic' ? 0x22c55e : 0xf59e0b,
          emissiveIntensity: 1.35,
        }),
      );
      miniDrone.position.set(0.24, 0.04, 0);
      dronePivot.add(miniDrone);
      upperBody.add(dronePivot);
      spinPart = dronePivot;
      muzzleZ = 0.5;
      break;
    }

    case 'shield_guard': {
      // Engineered Layered Riot Energy Shield with Armored Frame & Viewport + Compact PDW
      const shieldFrame = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.42, 0.036), plateMat);
      shieldFrame.position.set(-0.16, torsoH * 0.46, 0.24);
      shieldFrame.rotation.y = 0.2;
      upperBody.add(shieldFrame);
      const shieldField = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.36, 0.048), shieldGlassMat);
      shieldField.position.set(-0.16, torsoH * 0.46, 0.25);
      shieldField.rotation.y = 0.2;
      upperBody.add(shieldField);
      const shieldSlit = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.035, 0.055), glowPrimary);
      shieldSlit.position.set(-0.16, torsoH * 0.62, 0.255);
      shieldSlit.rotation.y = 0.2;
      upperBody.add(shieldSlit);

      const gun = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.072, 0.28), weaponMetal);
      gun.position.set(0.14, armY - 0.02, 0.25);
      barrelGroup.add(gun);
      const tip = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.036, 0.06), glowPrimary);
      tip.position.set(0.14, armY - 0.02, 0.4);
      barrelGroup.add(tip);
      muzzleZ = 0.45;
      break;
    }

    case 'flamer': {
      // Thermal Flame Projector with Heat-Shield Shroud + Igniter Pilot Flame
      const nozzleBody = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.052, 0.38, 10), weaponMetal);
      nozzleBody.rotation.x = Math.PI / 2;
      nozzleBody.position.set(0.13, armY - 0.03, 0.29);
      barrelGroup.add(nozzleBody);
      const shroud = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.16, 8), plateMat);
      shroud.rotation.x = Math.PI / 2;
      shroud.position.set(0.13, armY - 0.03, 0.36);
      barrelGroup.add(shroud);
      const pilotFlame = new THREE.Mesh(
        new THREE.ConeGeometry(0.046, 0.12, 8),
        new THREE.MeshStandardMaterial({
          color: 0xff6b35,
          emissive: 0xff4500,
          emissiveIntensity: 1.85,
        }),
      );
      pilotFlame.rotation.x = Math.PI / 2;
      pilotFlame.position.set(0.13, armY - 0.03, 0.52);
      barrelGroup.add(pilotFlame);
      muzzleZ = 0.56;
      break;
    }

    case 'emp_hacker': {
      // Tri-Coil EMP Disruptor Projector + Spinning Cyber Telemetry Halo
      const emitter = new THREE.Mesh(new THREE.BoxGeometry(0.076, 0.082, 0.34), weaponMetal);
      emitter.position.set(0.13, armY - 0.02, 0.25);
      barrelGroup.add(emitter);
      for (const zOff of [0.33, 0.4, 0.47]) {
        const coil = new THREE.Mesh(new THREE.TorusGeometry(0.046, 0.011, 6, 12), glowAccent);
        coil.position.set(0.13, armY - 0.02, zOff);
        barrelGroup.add(coil);
      }
      const halo = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.016, 6, 20), glowPrimary);
      halo.rotation.x = Math.PI / 2;
      halo.position.set(0, torsoH + 0.14, 0);
      upperBody.add(halo);
      spinPart = halo;
      muzzleZ = 0.52;
      break;
    }

    case 'stealth': {
      // Dual Sculpted Energy Phase-Blades + Articulated Armored Stealth Cloak
      for (const sx of [-0.15, 0.15]) {
        const hilt = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.045, 0.12), servoMetal);
        hilt.position.set(sx, armY - 0.02, 0.18);
        barrelGroup.add(hilt);
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.032, 0.36), glowPrimary);
        blade.position.set(sx, armY - 0.02, 0.36);
        barrelGroup.add(blade);
      }
      const cape = new THREE.Mesh(new THREE.BoxGeometry(torsoW * 0.96, 0.38, 0.024), darkMat);
      cape.position.set(0, torsoH * 0.22, -torsoD * 0.5 - 0.055);
      cape.rotation.x = 0.18;
      upperBody.add(cape);
      muzzleZ = 0.54;
      break;
    }

    case 'berserker':
    case 'bio_brute': {
      // Heavy Dual Chain-Ripper Gauntlets / Bio-Scythe Crushers
      for (const sx of [-1, 1]) {
        const wx = sx * (torsoW * 0.5 + 0.065);
        const housing = new THREE.Mesh(
          new THREE.BoxGeometry(0.1, 0.115, 0.36),
          isXeno ? plateMat : weaponMetal,
        );
        housing.position.set(wx, armY - 0.04, 0.27);
        barrelGroup.add(housing);
        const edge = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.068, 0.34), glowAccent);
        edge.position.set(wx, armY - 0.02, 0.34);
        barrelGroup.add(edge);
      }
      muzzleZ = 0.52;
      break;
    }

    case 'exo_heavy':
    case 'plasma_elite': {
      // Twin Hydraulic Arm-Mounted Gauss/Plasma Autocannons + Shoulder Micro-Missile Pods
      for (const sx of [-1, 1]) {
        const wx = sx * (torsoW * 0.5 + 0.068);
        const cannon = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.095, 0.4), weaponMetal);
        cannon.position.set(wx, armY - 0.02, 0.29);
        barrelGroup.add(cannon);
        const bbl = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.028, 0.24, 8), servoMetal);
        bbl.rotation.x = Math.PI / 2;
        bbl.position.set(wx, armY - 0.02, 0.52);
        barrelGroup.add(bbl);
        const core = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.036, 0.36), glowPrimary);
        core.position.set(wx, armY + 0.02, 0.36);
        barrelGroup.add(core);

        // Shoulder micro-missile pack
        const pod = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.12), plateMat);
        pod.position.set(sx * (torsoW * 0.48), torsoH + 0.06, -0.02);
        upperBody.add(pod);
      }
      muzzleZ = 0.6;
      break;
    }

    case 'commander': {
      // Heroic Tier 5 Field Commander: Heavy Rail-Plasma Rifle + Energy Blade + Architectural Holo Standard + Golden Halo
      const mainGun = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.115, 0.46), weaponMetal);
      mainGun.position.set(0.18, armY - 0.02, 0.32);
      barrelGroup.add(mainGun);
      const gunCore = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.046, 0.38), glowPrimary);
      gunCore.position.set(0.18, armY + 0.025, 0.38);
      barrelGroup.add(gunCore);

      const cmdBlade = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.044, 0.42), glowAccent);
      cmdBlade.position.set(-0.18, armY - 0.02, 0.3);
      barrelGroup.add(cmdBlade);

      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.018, 0.56, 8), servoMetal);
      mast.position.set(-0.11, torsoH + 0.18, -torsoD * 0.5 - 0.09);
      upperBody.add(mast);
      const banner = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.28), shieldGlassMat);
      banner.position.set(-0.11, torsoH + 0.3, -torsoD * 0.5 - 0.21);
      banner.rotation.y = Math.PI / 2;
      upperBody.add(banner);

      const cmdHalo = new THREE.Mesh(
        new THREE.TorusGeometry(0.18, 0.018, 8, 22),
        new THREE.MeshStandardMaterial({
          color: 0xffc247,
          emissive: 0xffb703,
          emissiveIntensity: 1.45,
        }),
      );
      cmdHalo.rotation.x = Math.PI / 2;
      cmdHalo.position.set(0, torsoH + 0.26, 0);
      upperBody.add(cmdHalo);
      spinPart = cmdHalo;
      muzzleZ = 0.58;
      break;
    }

    case 'shotgunner':
    case 'grenadier': {
      // Tactical Drum-Fed Breacher / Grenade Launcher with Perforated Barrel Shroud
      const gun = new THREE.Mesh(new THREE.BoxGeometry(0.078, 0.09, 0.36), weaponMetal);
      gun.position.set(0.13, armY - 0.03, 0.26);
      barrelGroup.add(gun);
      const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.085, 10), plateMat);
      drum.rotation.z = Math.PI / 2;
      drum.position.set(0.13, armY - 0.085, 0.24);
      barrelGroup.add(drum);
      const muzzle = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.07, 8), glowAccent);
      muzzle.rotation.x = Math.PI / 2;
      muzzle.position.set(0.13, armY - 0.03, 0.46);
      barrelGroup.add(muzzle);
      muzzleZ = 0.5;
      break;
    }

    default: {
      // Modern Modular Pulse Assault Rifle: Upper/Lower Receiver + Magazine + Reflex Optic + Barrel Shroud
      const len = 0.34 + (seed % 3) * 0.04;
      const receiver = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.072, len * 0.72), weaponMetal);
      receiver.position.set(0.12, armY - 0.02, 0.23);
      barrelGroup.add(receiver);

      const mag = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.09, 0.048), darkMat);
      mag.position.set(0.12, armY - 0.075, 0.26);
      mag.rotation.x = 0.22;
      barrelGroup.add(mag);

      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.018, len * 0.45, 8), servoMetal);
      barrel.rotation.x = Math.PI / 2;
      barrel.position.set(0.12, armY - 0.015, 0.24 + len * 0.44);
      barrelGroup.add(barrel);

      const reflex = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.034, 0.065), plateMat);
      reflex.position.set(0.12, armY + 0.032, 0.23);
      barrelGroup.add(reflex);

      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.02, len * 0.74), glowPrimary);
      rail.position.set(0.12, armY + 0.018, 0.28);
      barrelGroup.add(rail);
      muzzleZ = 0.28 + len * 0.62;
      break;
    }
  }

  barrelGroup.userData.restZ = 0;
  upperBody.add(barrelGroup);
  rig.add(upperBody);

  group.userData.legs = legs;
  group.userData.leftLeg = legs[0];
  group.userData.rightLeg = legs[1];
  group.userData.turret = upperBody;
  group.userData.turretGroup = upperBody;
  group.userData.barrels = barrelGroup;
  group.userData.barrelGroup = barrelGroup;
  if (spinPart) group.userData.spinPart = spinPart;
  group.userData.cloakMaterials = cloakMaterials;
  group.userData.muzzleOffset = new THREE.Vector3(
    0,
    (legH + 0.08 + armY) * baseScale,
    muzzleZ * baseScale,
  );
}
