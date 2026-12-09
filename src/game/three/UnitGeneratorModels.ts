import * as THREE from 'three';
import { GeneratorMaterialConfig, UnitGeneratorRecord } from '../data/unitGeneratorDb';
import { UNIT_TEMPLATES } from '../data/unitTemplates';
import { buildRoster60UnitModel } from './Roster60Models';

export interface RiggedGeneratorUnit {
  root: THREE.Group;
  chassis: THREE.Group;
  turret: THREE.Group;
  barrels: THREE.Group;
  muzzleTips: THREE.Vector3[];
  wheels: THREE.Object3D[];
  legs: THREE.Object3D[];
  rotors: THREE.Object3D[];
  radar: THREE.Object3D | null;
  shieldDome: THREE.Mesh;
  hullMat: THREE.MeshStandardMaterial;
  trimMat: THREE.MeshStandardMaterial;
  coreMat: THREE.MeshStandardMaterial;
  warningMat: THREE.MeshStandardMaterial;
  barrelGlowMat: THREE.MeshStandardMaterial;
  isFlying: boolean;
  baseY: number;
  updateMaterials: (cfg: GeneratorMaterialConfig) => void;
}

export interface IndustrialArmorTextureSet {
  diffuse: THREE.CanvasTexture;
  roughness: THREE.CanvasTexture;
  bump: THREE.CanvasTexture;
  dispose: () => void;
}

/**
 * Generates weathered Industrial Sci-Fi Gunmetal Steel PBR maps (panel seams, rivets, scratches, scorch marks).
 */
export function createIndustrialArmorTextureSet(maxAnisotropy: number): IndustrialArmorTextureSet {
  const size = 256;

  // 1. Albedo / Battle-worn panel plating
  const diffCanvas = document.createElement('canvas');
  diffCanvas.width = size;
  diffCanvas.height = size;
  const dCtx = diffCanvas.getContext('2d')!;
  dCtx.fillStyle = '#c8d1dc';
  dCtx.fillRect(0, 0, size, size);

  // Subtle brushed metal grain
  for (let y = 0; y < size; y += 2) {
    const alpha = 0.03 + ((y * 37) % 13) * 0.004;
    dCtx.fillStyle = y % 4 === 0 ? `rgba(255,255,255,${alpha})` : `rgba(15,23,42,${alpha})`;
    dCtx.fillRect(0, y, size, 1);
  }

  // Armor plate seams
  dCtx.strokeStyle = 'rgba(15, 23, 42, 0.55)';
  dCtx.lineWidth = 3;
  dCtx.strokeRect(4, 4, size - 8, size - 8);
  dCtx.beginPath();
  dCtx.moveTo(0, size * 0.5);
  dCtx.lineTo(size, size * 0.5);
  dCtx.moveTo(size * 0.5, 0);
  dCtx.lineTo(size * 0.5, size);
  dCtx.stroke();

  // Rivets along seams
  dCtx.fillStyle = 'rgba(241, 245, 249, 0.65)';
  const rivetPositions = [18, 56, 96, 160, 200, 238];
  for (const r of rivetPositions) {
    dCtx.beginPath();
    dCtx.arc(r, 14, 2.5, 0, Math.PI * 2);
    dCtx.arc(r, size - 14, 2.5, 0, Math.PI * 2);
    dCtx.arc(14, r, 2.5, 0, Math.PI * 2);
    dCtx.arc(size - 14, r, 2.5, 0, Math.PI * 2);
    dCtx.fill();
  }

  // Subtle metallic wear scratches & oil stains
  dCtx.strokeStyle = 'rgba(255, 255, 255, 0.32)';
  dCtx.lineWidth = 1.2;
  for (let i = 0; i < 24; i++) {
    const x = ((i * 67) % 210) + 20;
    const y = ((i * 93) % 210) + 20;
    dCtx.beginPath();
    dCtx.moveTo(x, y);
    dCtx.lineTo(x + 14 + (i % 10), y + (i % 7) - 3);
    dCtx.stroke();
  }

  const diffuse = new THREE.CanvasTexture(diffCanvas);
  diffuse.colorSpace = THREE.SRGBColorSpace;
  diffuse.wrapS = THREE.RepeatWrapping;
  diffuse.wrapT = THREE.RepeatWrapping;
  diffuse.anisotropy = Math.min(8, maxAnisotropy);

  // 2. Roughness + Bump map (data textures — linear space)
  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d')!;
  rCtx.fillStyle = '#707070';
  rCtx.fillRect(0, 0, size, size);
  rCtx.strokeStyle = '#d8d8d8';
  rCtx.lineWidth = 4;
  rCtx.strokeRect(4, 4, size - 8, size - 8);
  for (let i = 0; i < 36; i++) {
    const x = (i * 53) % size;
    const y = (i * 79) % size;
    rCtx.fillStyle = i % 2 === 0 ? 'rgba(40,40,40,0.45)' : 'rgba(210,210,210,0.35)';
    rCtx.fillRect(x, y, 18, 12);
  }

  const roughness = new THREE.CanvasTexture(roughCanvas);
  roughness.wrapS = THREE.RepeatWrapping;
  roughness.wrapT = THREE.RepeatWrapping;
  roughness.anisotropy = Math.min(8, maxAnisotropy);

  const bump = new THREE.CanvasTexture(roughCanvas);
  bump.wrapS = THREE.RepeatWrapping;
  bump.wrapT = THREE.RepeatWrapping;

  return {
    diffuse,
    roughness,
    bump,
    dispose: () => {
      diffuse.dispose();
      roughness.dispose();
      bump.dispose();
    },
  };
}

function addBox(
  parent: THREE.Object3D,
  w: number,
  h: number,
  d: number,
  mat: THREE.Material,
  x = 0,
  y = 0,
  z = 0,
  rx = 0,
  ry = 0,
  rz = 0,
): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.position.set(x, y, z);
  mesh.rotation.set(rx, ry, rz);
  parent.add(mesh);
  return mesh;
}

function addCyl(
  parent: THREE.Object3D,
  rt: number,
  rb: number,
  h: number,
  seg: number,
  mat: THREE.Material,
  x = 0,
  y = 0,
  z = 0,
  rx = 0,
  ry = 0,
  rz = 0,
): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
  mesh.position.set(x, y, z);
  mesh.rotation.set(rx, ry, rz);
  parent.add(mesh);
  return mesh;
}

/**
 * Builds one of the 12 modular Industrial Sci-Fi NEON WARFARE units (NW-001 .. NW-012)
 * with independent rigged turret, barrels, wheels/legs/rotors, energy cores, and shield dome.
 */
export function buildGeneratorUnitModel(
  unit: UnitGeneratorRecord,
  armorTex: IndustrialArmorTextureSet,
): RiggedGeneratorUnit {
  const root = new THREE.Group();
  const chassis = new THREE.Group();
  const turret = new THREE.Group();
  const barrels = new THREE.Group();

  const cfg = unit.materialConfig;
  const hullMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(cfg.gunmetalHex),
    map: armorTex.diffuse,
    roughnessMap: armorTex.roughness,
    bumpMap: armorTex.bump,
    bumpScale: 0.04 + cfg.battleDamage * 0.09,
    metalness: cfg.metalness,
    roughness: Math.min(0.95, cfg.roughness + cfg.battleDamage * 0.25),
  });

  const trimMat = new THREE.MeshStandardMaterial({
    color: 0x111722,
    metalness: 0.85,
    roughness: 0.42,
  });

  const coreMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(cfg.energyCoreHex),
    emissive: new THREE.Color(cfg.energyCoreHex),
    emissiveIntensity: cfg.emissiveIntensity,
    metalness: 0.2,
    roughness: 0.15,
    toneMapped: false,
  });

  const warningMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(cfg.warningHex),
    emissive: new THREE.Color(cfg.warningHex),
    emissiveIntensity: 1.9,
    metalness: 0.3,
    roughness: 0.25,
    toneMapped: false,
  });

  const barrelGlowMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(cfg.energyCoreHex),
    emissive: new THREE.Color(cfg.energyCoreHex),
    emissiveIntensity: 1.4,
    metalness: 0.3,
    roughness: 0.2,
    toneMapped: false,
  });

  const wheels: THREE.Object3D[] = [];
  const legs: THREE.Object3D[] = [];
  const rotors: THREE.Object3D[] = [];
  let radar: THREE.Object3D | null = null;
  const muzzleTips: THREE.Vector3[] = [];
  let isFlying = false;
  let baseY = 0;

  root.add(chassis);

  const id = unit.unit_id;
  const rtsTpl = UNIT_TEMPLATES[unit.model.rtsClassId];
  const archetype60 = rtsTpl?.archetype60;

  if (archetype60) {
    // Authentic 60-Unit Faction Model (NEO CORPS / IRON REIGN / VOID SYNDICATE / TITAN FEDERATION)
    const rosterHolder = new THREE.Group();
    const sc =
      archetype60 === 'carrier' || archetype60 === 'battleship'
        ? 1.9
        : archetype60 === 'destroyer_ship' || archetype60 === 'submarine'
          ? 2.05
          : archetype60 === 'bomber' || archetype60 === 'fighter'
            ? 2.15
            : 2.35;

    buildRoster60UnitModel(
      rosterHolder,
      rtsTpl,
      archetype60,
      new THREE.Color(cfg.energyCoreHex).getHex(),
    );
    rosterHolder.scale.setScalar(sc);

    isFlying = rtsTpl.isAircraft || Boolean(rtsTpl.isNaval);
    baseY = rtsTpl.isAircraft ? 1.15 : rtsTpl.isNaval ? 0.35 : 0;
    chassis.position.y = baseY;
    chassis.add(rosterHolder);

    const rTurret = (rosterHolder.userData.turretGroup as THREE.Group | undefined) ?? turret;
    const rBarrels = (rosterHolder.userData.barrelGroup as THREE.Group | undefined) ?? barrels;
    if (rTurret === turret) chassis.add(turret);
    if (rBarrels === barrels) rTurret.add(barrels);

    if (rosterHolder.userData.leftLeg) legs.push(rosterHolder.userData.leftLeg as THREE.Object3D);
    if (rosterHolder.userData.rightLeg) legs.push(rosterHolder.userData.rightLeg as THREE.Object3D);
    if (rosterHolder.userData.rotorGroup) rotors.push(rosterHolder.userData.rotorGroup as THREE.Object3D);

    const rawMuzzle = rosterHolder.userData.muzzleOffset as THREE.Vector3 | undefined;
    if (rBarrels !== barrels) {
      muzzleTips.push(new THREE.Vector3(0, 0.04, 0.72));
    } else if (rawMuzzle) {
      muzzleTips.push(rawMuzzle.clone().multiplyScalar(sc));
    } else {
      muzzleTips.push(new THREE.Vector3(0, 0.9, 1.45));
    }

    // Collect Roster60 materials for live PBR updates in 3D Unit Generator Studio
    const glowMats: THREE.MeshStandardMaterial[] = [];
    const armorMats: THREE.MeshStandardMaterial[] = [];
    rosterHolder.traverse((obj) => {
      const m = (obj as THREE.Mesh).material;
      if (m instanceof THREE.MeshStandardMaterial) {
        if (m.emissiveIntensity > 0.35) {
          glowMats.push(m);
        } else {
          armorMats.push(m);
        }
      }
    });

    const shieldDome = new THREE.Mesh(
      new THREE.SphereGeometry(2.55, 24, 18),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(cfg.energyCoreHex),
        transparent: true,
        opacity: 0.22,
        wireframe: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    shieldDome.position.set(0, isFlying ? baseY + 0.5 : 1.05, 0);
    shieldDome.visible = false;
    root.add(shieldDome);

    const updateMaterials = (nextCfg: GeneratorMaterialConfig) => {
      const nextGlow = new THREE.Color(nextCfg.energyCoreHex);
      const nextHull = new THREE.Color(nextCfg.gunmetalHex);
      for (const gm of glowMats) {
        gm.color.copy(nextGlow);
        gm.emissive.copy(nextGlow);
        gm.emissiveIntensity = Math.min(1.6, nextCfg.emissiveIntensity * 0.48);
      }
      for (const am of armorMats) {
        am.metalness = nextCfg.metalness;
        am.roughness = Math.min(0.95, nextCfg.roughness + nextCfg.battleDamage * 0.25);
        if (am.color.getHSL({ h: 0, s: 0, l: 0 }).l < 0.36) {
          am.color.lerp(nextHull, 0.45);
        }
      }
      (shieldDome.material as THREE.MeshBasicMaterial).color.copy(nextGlow);
    };

    return {
      root,
      chassis,
      turret: rTurret,
      barrels: rBarrels,
      muzzleTips,
      wheels,
      legs,
      rotors,
      radar,
      shieldDome,
      hullMat,
      trimMat,
      coreMat,
      warningMat,
      barrelGlowMat,
      isFlying,
      baseY,
      updateMaterials,
    };
  }

  chassis.add(turret);
  turret.add(barrels);

  if (id === 'NW-001' || (!/^NW-0(0[2-9]|1[0-2])$/.test(id) && unit.unit_class === 'GROUND_COMBAT')) {
    // NW-001 TITAN TANK — Heavy Main Battle Tank with twin plasma cannon
    // Twin armored track pods
    for (const sx of [-1.15, 1.15]) {
      addBox(chassis, 0.58, 0.56, 3.05, trimMat, sx, 0.32, 0);
      addBox(chassis, 0.66, 0.16, 3.15, hullMat, sx, 0.62, 0); // Armored mudguard skirt
      // Side warning stripes
      addBox(chassis, 0.04, 0.08, 0.34, warningMat, sx + (sx > 0 ? 0.33 : -0.33), 0.58, 1.1);
      addBox(chassis, 0.04, 0.08, 0.34, warningMat, sx + (sx > 0 ? 0.33 : -0.33), 0.58, -1.1);
      // 5 road wheels per side
      for (let w = -1.1; w <= 1.11; w += 0.55) {
        const wheel = addCyl(chassis, 0.24, 0.24, 0.42, 12, hullMat, sx, 0.24, w, 0, 0, Math.PI / 2);
        wheels.push(wheel);
      }
    }
    // Layered central gunmetal hull + sloped glacis
    addBox(chassis, 1.85, 0.56, 2.75, hullMat, 0, 0.62, 0);
    addBox(chassis, 1.72, 0.26, 0.95, hullMat, 0, 0.78, 1.12, 0.32, 0, 0);
    // Rear energy core reactor + cooling fins
    addBox(chassis, 1.25, 0.32, 0.68, trimMat, 0, 0.95, -0.95);
    addBox(chassis, 0.92, 0.18, 0.44, coreMat, 0, 1.02, -0.95);
    // Headlights
    addBox(chassis, 0.24, 0.08, 0.08, coreMat, -0.62, 0.72, 1.48);
    addBox(chassis, 0.24, 0.08, 0.08, coreMat, 0.62, 0.72, 1.48);

    // Independent Heavy Turret
    turret.position.set(0, 1.12, 0.05);
    addBox(turret, 1.62, 0.52, 1.85, hullMat, 0, 0.12, -0.05);
    addBox(turret, 1.24, 0.22, 1.35, trimMat, 0, 0.44, -0.1);
    addBox(turret, 0.36, 0.26, 0.6, coreMat, 0, 0.24, -0.82); // Turret reactor core
    addBox(turret, 0.22, 0.12, 0.22, warningMat, 0.56, 0.52, -0.45); // Commander beacon

    // Twin Plasma Barrels (with recoil animation on barrels group)
    barrels.position.set(0, 0.18, 0.85);
    for (const bx of [-0.26, 0.26]) {
      addCyl(barrels, 0.11, 0.14, 1.95, 10, trimMat, bx, 0, 0.95, Math.PI / 2, 0, 0);
      addBox(barrels, 0.07, 0.07, 1.45, barrelGlowMat, bx, 0.1, 0.88);
      addBox(barrels, 0.22, 0.22, 0.26, hullMat, bx, 0, 1.92); // Muzzle brake
      muzzleTips.push(new THREE.Vector3(bx, 0, 2.08));
    }
  } else if (id === 'NW-002') {
    // NW-002 IRON CARRIER — 6-Wheeled Armored Troop Transport
    addBox(chassis, 1.78, 0.78, 3.1, hullMat, 0, 0.84, 0);
    addBox(chassis, 1.56, 0.36, 1.05, hullMat, 0, 1.24, 0.82, 0.25, 0, 0); // Sloped cab
    addBox(chassis, 1.32, 0.14, 0.24, coreMat, 0, 1.18, 1.35); // Armored visor slit
    addBox(chassis, 1.42, 0.58, 0.16, trimMat, 0, 0.82, -1.56); // Hydraulic rear ramp
    addBox(chassis, 0.18, 0.12, 0.18, warningMat, -0.68, 1.38, -1.25);
    addBox(chassis, 0.18, 0.12, 0.18, warningMat, 0.68, 1.38, -1.25);
    // 6 heavy rugged wheels
    for (const sx of [-1.02, 1.02]) {
      for (const wz of [-1.05, 0, 1.05]) {
        const wheel = addCyl(chassis, 0.38, 0.38, 0.34, 14, trimMat, sx, 0.38, wz, 0, 0, Math.PI / 2);
        addCyl(wheel, 0.18, 0.18, 0.37, 8, hullMat, 0, 0, 0);
        wheels.push(wheel);
      }
    }
    // Roof remote autocannon turret
    turret.position.set(0, 1.4, -0.15);
    addBox(turret, 0.88, 0.36, 0.96, hullMat, 0, 0.1, 0);
    addBox(turret, 0.24, 0.2, 0.36, coreMat, 0, 0.24, -0.25);
    barrels.position.set(0, 0.14, 0.45);
    addCyl(barrels, 0.07, 0.09, 1.35, 8, trimMat, 0, 0, 0.65, Math.PI / 2, 0, 0);
    addBox(barrels, 0.05, 0.05, 1.0, barrelGlowMat, 0, 0.07, 0.6);
    muzzleTips.push(new THREE.Vector3(0, 0, 1.38));
  } else if (id === 'NW-003') {
    // NW-003 SIEGE BREAKER — Heavy Mobile Artillery with long elevated cannon
    for (const sx of [-1.25, 1.25]) {
      addBox(chassis, 0.62, 0.56, 3.35, trimMat, sx, 0.3, 0);
      addBox(chassis, 0.7, 0.18, 3.4, hullMat, sx, 0.62, 0);
      for (let w = -1.2; w <= 1.21; w += 0.6) {
        wheels.push(addCyl(chassis, 0.24, 0.24, 0.44, 10, hullMat, sx, 0.24, w, 0, 0, Math.PI / 2));
      }
    }
    // Hydraulic rear ground outriggers
    addBox(chassis, 0.36, 0.42, 0.85, warningMat, -0.82, 0.32, -1.85, 0.42, 0, 0);
    addBox(chassis, 0.36, 0.42, 0.85, warningMat, 0.82, 0.32, -1.85, 0.42, 0, 0);
    addBox(chassis, 1.9, 0.66, 2.95, hullMat, 0, 0.68, 0);
    addBox(chassis, 1.1, 0.22, 0.85, coreMat, 0, 1.04, 0.65);

    // Massive Artillery Turret & Elevated Barrel
    turret.position.set(0, 1.15, -0.35);
    addBox(turret, 1.55, 0.72, 1.75, hullMat, 0, 0.25, 0);
    addBox(turret, 1.25, 0.34, 0.56, coreMat, 0, 0.36, -0.78);
    barrels.position.set(0, 0.42, 0.5);
    barrels.rotation.x = -0.36; // Elevated siege trajectory!
    addCyl(barrels, 0.2, 0.26, 2.75, 12, trimMat, 0, 0, 1.35, Math.PI / 2, 0, 0);
    addBox(barrels, 0.14, 0.14, 2.1, barrelGlowMat, 0, 0.22, 1.25);
    addCyl(barrels, 0.28, 0.24, 0.38, 12, hullMat, 0, 0, 2.72, Math.PI / 2, 0, 0);
    muzzleTips.push(new THREE.Vector3(0, 0, 2.95));
  } else if (id === 'NW-004') {
    // NW-004 SKY HUNTER — Anti-Air SAM & Radar Vehicle
    addBox(chassis, 1.72, 0.62, 2.85, hullMat, 0, 0.72, 0);
    addBox(chassis, 1.4, 0.28, 0.85, trimMat, 0, 1.05, 0.85);
    addBox(chassis, 1.1, 0.12, 0.12, coreMat, 0, 1.04, 1.32);
    for (const sx of [-0.98, 0.98]) {
      for (const wz of [-0.95, 0, 0.95]) {
        wheels.push(addCyl(chassis, 0.35, 0.35, 0.3, 12, trimMat, sx, 0.35, wz, 0, 0, Math.PI / 2));
      }
    }
    turret.position.set(0, 1.18, -0.2);
    addBox(turret, 1.2, 0.45, 1.15, hullMat, 0, 0.16, 0);
    // Spinning radar dish on back of turret
    const radarGroup = new THREE.Group();
    radarGroup.position.set(0, 0.75, -0.45);
    addBox(radarGroup, 1.1, 0.36, 0.08, trimMat, 0, 0, 0);
    addBox(radarGroup, 0.92, 0.08, 0.1, coreMat, 0, 0, 0.04);
    turret.add(radarGroup);
    radar = radarGroup;

    // Twin 3-tube SAM missile pods angled upward
    barrels.position.set(0, 0.32, 0.1);
    barrels.rotation.x = -0.42;
    for (const sx of [-0.72, 0.72]) {
      addBox(barrels, 0.48, 0.48, 1.25, hullMat, sx, 0, 0.35);
      addBox(barrels, 0.38, 0.1, 0.1, warningMat, sx, 0.26, 0.35);
      addCyl(barrels, 0.08, 0.08, 1.32, 8, barrelGlowMat, sx, 0.08, 0.4, Math.PI / 2, 0, 0);
      muzzleTips.push(new THREE.Vector3(sx, 0.08, 1.08));
    }
  } else if (id === 'NW-005' || id === 'NW-006') {
    // NW-005 WAR WALKER / NW-006 COLOSSUS — Bipedal Heavy Combat Mechs
    const isColossus = id === 'NW-006';
    const sc = isColossus ? 1.32 : 1.0;

    // Articulated Bipedal Hydraulic Legs
    for (const sx of [-0.72 * sc, 0.72 * sc]) {
      const legGroup = new THREE.Group();
      legGroup.position.set(sx, 1.32 * sc, 0);
      addBox(legGroup, 0.42 * sc, 0.85 * sc, 0.48 * sc, hullMat, 0, -0.35 * sc, 0.12 * sc, 0.22, 0, 0);
      addCyl(legGroup, 0.14 * sc, 0.14 * sc, 0.48 * sc, 10, warningMat, 0, -0.72 * sc, 0.18 * sc, 0, 0, Math.PI / 2); // Knee hydraulic joint
      addBox(legGroup, 0.36 * sc, 0.88 * sc, 0.42 * sc, trimMat, 0, -1.02 * sc, -0.05 * sc, -0.18, 0, 0);
      addBox(legGroup, 0.62 * sc, 0.22 * sc, 1.05 * sc, hullMat, 0, -1.32 * sc, 0.15 * sc); // Armored foot
      chassis.add(legGroup);
      legs.push(legGroup);
    }

    // Pelvis / Waist core
    addBox(chassis, 1.25 * sc, 0.44 * sc, 0.95 * sc, trimMat, 0, 1.38 * sc, 0);

    // Rotating Upper Torso Turret
    turret.position.set(0, 1.65 * sc, 0);
    addBox(turret, 1.75 * sc, 1.05 * sc, 1.48 * sc, hullMat, 0, 0.55 * sc, 0);
    addBox(turret, 0.92 * sc, 0.34 * sc, 0.24 * sc, coreMat, 0, 0.72 * sc, 0.74 * sc); // Glowing cockpit / chest reactor
    addBox(turret, 1.15 * sc, 0.25 * sc, 0.48 * sc, trimMat, 0, 1.15 * sc, -0.15 * sc);
    addBox(turret, 0.24 * sc, 0.16 * sc, 0.24 * sc, warningMat, 0.62 * sc, 1.12 * sc, -0.35 * sc);
    if (isColossus) {
      // Twin Shoulder Missile Racks for Colossus
      for (const sx of [-1.05 * sc, 1.05 * sc]) {
        addBox(turret, 0.52 * sc, 0.58 * sc, 0.85 * sc, trimMat, sx, 1.22 * sc, -0.1 * sc);
        addBox(turret, 0.42 * sc, 0.12 * sc, 0.14 * sc, warningMat, sx, 1.52 * sc, 0.18 * sc);
      }
    }

    // Dual Arm-Mounted Energy / Plasma Cannons
    barrels.position.set(0, 0.52 * sc, 0.2 * sc);
    for (const sx of [-1.18 * sc, 1.18 * sc]) {
      addBox(barrels, 0.42 * sc, 0.44 * sc, 0.95 * sc, hullMat, sx, 0, 0.25 * sc);
      addCyl(barrels, 0.11 * sc, 0.14 * sc, 1.55 * sc, 10, trimMat, sx, 0, 1.25 * sc, Math.PI / 2, 0, 0);
      addBox(barrels, 0.08 * sc, 0.08 * sc, 1.25 * sc, barrelGlowMat, sx, 0.11 * sc, 1.15 * sc);
      muzzleTips.push(new THREE.Vector3(sx, 0, 2.08 * sc));
    }
  } else if (id === 'NW-007' || id === 'NW-008') {
    // NW-007 VULTURE (Gunship) & NW-008 PHANTOM (Stealth VTOL)
    isFlying = true;
    baseY = 1.45;
    chassis.position.y = baseY;

    if (id === 'NW-007') {
      // VULTURE Armored Coaxial Attack Gunship
      addBox(chassis, 0.96, 0.72, 2.65, hullMat, 0, 0, 0);
      addBox(chassis, 0.76, 0.42, 1.15, trimMat, 0, 0.18, 1.25, 0.22, 0, 0); // Armored cockpit nose
      addBox(chassis, 0.64, 0.16, 0.65, coreMat, 0, 0.26, 1.48); // Glowing canopy visor
      addBox(chassis, 0.28, 0.34, 1.75, hullMat, 0, 0.15, -1.95); // Tail boom
      addBox(chassis, 0.08, 0.68, 0.55, warningMat, 0, 0.42, -2.75); // Tail fin
      // Stub weapon wings + rocket pods
      addBox(chassis, 2.9, 0.14, 0.72, hullMat, 0, -0.05, 0.15);
      // Coaxial Twin Main Rotors
      for (const ry of [0.58, 0.82]) {
        const rotorHub = new THREE.Group();
        rotorHub.position.set(0, ry, 0.1);
        addCyl(rotorHub, 0.14, 0.14, 0.18, 8, trimMat, 0, 0, 0);
        addBox(rotorHub, 4.1, 0.04, 0.18, trimMat, 0, 0.05, 0);
        addBox(rotorHub, 0.18, 0.04, 4.1, trimMat, 0, 0.05, 0);
        chassis.add(rotorHub);
        rotors.push(rotorHub);
      }
      turret.position.set(0, -0.35, 0.95);
      barrels.position.set(0, 0, 0.2);
      addCyl(barrels, 0.07, 0.09, 1.05, 8, trimMat, 0, 0, 0.5, Math.PI / 2, 0, 0);
      addBox(barrels, 0.34, 0.3, 0.88, hullMat, -1.15, 0.22, -0.65);
      addBox(barrels, 0.34, 0.3, 0.88, hullMat, 1.15, 0.22, -0.65);
      muzzleTips.push(new THREE.Vector3(0, 0, 1.05));
      muzzleTips.push(new THREE.Vector3(-1.15, 0.22, -0.15));
      muzzleTips.push(new THREE.Vector3(1.15, 0.22, -0.15));
    } else {
      // PHANTOM Stealth VTOL Fighter
      addBox(chassis, 1.15, 0.42, 3.25, hullMat, 0, 0, 0);
      addBox(chassis, 0.72, 0.22, 1.05, coreMat, 0, 0.22, 0.92); // Stealth plasma cockpit
      // Swept stealth delta wings
      addBox(chassis, 3.85, 0.1, 1.15, hullMat, 0, 0, -0.25);
      addBox(chassis, 0.12, 0.65, 0.85, hullMat, -0.78, 0.36, -1.25, 0, 0, -0.25);
      addBox(chassis, 0.12, 0.65, 0.85, hullMat, 0.78, 0.36, -1.25, 0, 0, 0.25);
      // Twin VTOL Ducted Thruster Pods
      for (const sx of [-1.72, 1.72]) {
        const pod = new THREE.Group();
        pod.position.set(sx, -0.05, -0.2);
        addCyl(pod, 0.38, 0.42, 0.48, 12, trimMat, 0, 0, 0);
        addCyl(pod, 0.28, 0.28, 0.14, 12, coreMat, 0, -0.18, 0);
        chassis.add(pod);
        rotors.push(pod);
      }
      turret.position.set(0, -0.24, 0.4);
      barrels.position.set(0, 0, 0.4);
      for (const bx of [-0.45, 0.45]) {
        addCyl(barrels, 0.06, 0.08, 1.25, 8, barrelGlowMat, bx, 0, 0.6, Math.PI / 2, 0, 0);
        muzzleTips.push(new THREE.Vector3(bx, 0, 1.28));
      }
    }
  } else if (id === 'NW-009') {
    // NW-009 SCOUT DRONE — Agile Hover Reconnaissance Drone
    isFlying = true;
    baseY = 1.25;
    chassis.position.y = baseY;
    addCyl(chassis, 0.92, 0.75, 0.36, 8, hullMat, 0, 0, 0);
    addCyl(chassis, 1.15, 1.15, 0.08, 16, trimMat, 0, -0.14, 0);
    addCyl(chassis, 0.56, 0.56, 0.14, 12, coreMat, 0, -0.18, 0);
    const sensorRing = new THREE.Group();
    addBox(sensorRing, 2.2, 0.08, 0.22, trimMat, 0, 0.14, 0);
    addBox(sensorRing, 0.14, 0.14, 0.14, warningMat, 1.05, 0.16, 0);
    addBox(sensorRing, 0.14, 0.14, 0.14, warningMat, -1.05, 0.16, 0);
    chassis.add(sensorRing);
    radar = sensorRing;

    turret.position.set(0, -0.12, 0.55);
    addBox(turret, 0.42, 0.32, 0.42, hullMat, 0, 0, 0);
    addCyl(turret, 0.12, 0.12, 0.2, 10, coreMat, 0, 0, 0.2, Math.PI / 2, 0, 0);
    barrels.position.set(0, -0.12, 0.15);
    addCyl(barrels, 0.05, 0.06, 0.72, 8, barrelGlowMat, 0, 0, 0.36, Math.PI / 2, 0, 0);
    muzzleTips.push(new THREE.Vector3(0, 0, 0.75));
  } else if (id === 'NW-010') {
    // NW-010 SPIDER DRONE — 4-Legged Articulated Tesla Assault Arachnid
    addCyl(chassis, 0.78, 0.62, 0.52, 6, hullMat, 0, 0.92, 0);
    addBox(chassis, 0.52, 0.22, 0.28, warningMat, 0, 0.94, 0.72);
    // 4 articulated spider legs
    const legAngles = [0.65, 2.45, -0.65, -2.45];
    for (const ang of legAngles) {
      const leg = new THREE.Group();
      leg.position.set(Math.cos(ang) * 0.62, 0.92, Math.sin(ang) * 0.62);
      leg.rotation.y = -ang;
      addBox(leg, 0.82, 0.16, 0.18, trimMat, 0.36, 0.15, 0, 0, 0, 0.35);
      addBox(leg, 0.18, 1.05, 0.18, hullMat, 0.82, -0.35, 0, 0, 0, -0.22);
      chassis.add(leg);
      legs.push(leg);
    }
    turret.position.set(0, 1.24, 0);
    addCyl(turret, 0.34, 0.42, 0.46, 10, trimMat, 0, 0.2, 0);
    const coil = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 1), coreMat);
    coil.position.set(0, 0.62, 0);
    turret.add(coil);
    barrels.position.set(0, 0.62, 0.2);
    addCyl(barrels, 0.06, 0.08, 0.75, 8, barrelGlowMat, 0, 0, 0.35, Math.PI / 2, 0, 0);
    muzzleTips.push(new THREE.Vector3(0, 0, 0.78));
  } else if (id === 'NW-011') {
    // NW-011 GHOST — Hover Electronic Warfare & EMP Stealth Unit
    isFlying = true;
    baseY = 0.65;
    chassis.position.y = baseY;
    addBox(chassis, 1.45, 0.44, 2.55, hullMat, 0, 0.18, 0);
    addBox(chassis, 2.35, 0.12, 1.35, trimMat, 0, 0.14, -0.15);
    addBox(chassis, 0.92, 0.1, 1.95, coreMat, 0, 0.42, 0.1);
    turret.position.set(0, 0.56, -0.15);
    const empRing = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.08, 10, 24), coreMat);
    empRing.rotation.x = Math.PI / 2;
    empRing.position.set(0, 0.25, 0);
    turret.add(empRing);
    radar = empRing;
    barrels.position.set(0, 0.16, 0.48);
    addCyl(barrels, 0.08, 0.12, 1.15, 8, barrelGlowMat, 0, 0, 0.55, Math.PI / 2, 0, 0);
    muzzleTips.push(new THREE.Vector3(0, 0, 1.18));
  } else {
    // NW-012 OMEGA — Apex Floating Strategic Super-Weapon Fortress
    isFlying = true;
    baseY = 1.35;
    chassis.position.y = baseY;
    addBox(chassis, 2.65, 0.78, 3.65, hullMat, 0, 0, 0);
    addBox(chassis, 3.45, 0.32, 2.15, trimMat, 0, -0.12, -0.1);
    // Rotating outer Omega containment ring
    const omegaRing = new THREE.Group();
    const torus = new THREE.Mesh(new THREE.TorusGeometry(2.05, 0.11, 10, 32), coreMat);
    torus.rotation.x = Math.PI / 2;
    omegaRing.add(torus);
    addBox(omegaRing, 0.35, 0.26, 0.35, warningMat, 2.05, 0, 0);
    addBox(omegaRing, 0.35, 0.26, 0.35, warningMat, -2.05, 0, 0);
    chassis.add(omegaRing);
    rotors.push(omegaRing);

    // Central Super-Weapon Spire Turret
    turret.position.set(0, 0.58, 0.15);
    addCyl(turret, 0.85, 1.18, 0.82, 8, hullMat, 0, 0.32, 0);
    const coreSphere = new THREE.Mesh(new THREE.OctahedronGeometry(0.56, 1), coreMat);
    coreSphere.position.set(0, 0.96, 0);
    turret.add(coreSphere);
    barrels.position.set(0, 0.38, 0.75);
    for (const bx of [-0.42, 0, 0.42]) {
      const len = bx === 0 ? 2.35 : 1.75;
      addCyl(barrels, 0.12, 0.16, len, 10, trimMat, bx, 0, len * 0.5, Math.PI / 2, 0, 0);
      addBox(barrels, 0.08, 0.08, len * 0.85, barrelGlowMat, bx, 0.12, len * 0.5);
      muzzleTips.push(new THREE.Vector3(bx, 0, len + 0.1));
    }
  }

  // Translucent Energy Shield Dome (toggled by Special state / Shield FX)
  const shieldDome = new THREE.Mesh(
    new THREE.SphereGeometry(2.45, 24, 18),
    new THREE.MeshBasicMaterial({
      color: new THREE.Color(cfg.energyCoreHex),
      transparent: true,
      opacity: 0.22,
      wireframe: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  shieldDome.position.set(0, isFlying ? baseY : 1.0, 0);
  shieldDome.visible = false;
  root.add(shieldDome);

  const updateMaterials = (nextCfg: GeneratorMaterialConfig) => {
    hullMat.color.set(nextCfg.gunmetalHex);
    hullMat.metalness = nextCfg.metalness;
    hullMat.roughness = Math.min(0.95, nextCfg.roughness + nextCfg.battleDamage * 0.25);
    hullMat.bumpScale = 0.04 + nextCfg.battleDamage * 0.1;

    coreMat.color.set(nextCfg.energyCoreHex);
    coreMat.emissive.set(nextCfg.energyCoreHex);
    coreMat.emissiveIntensity = nextCfg.emissiveIntensity;

    barrelGlowMat.color.set(nextCfg.energyCoreHex);
    barrelGlowMat.emissive.set(nextCfg.energyCoreHex);
    barrelGlowMat.emissiveIntensity = Math.max(0.8, nextCfg.emissiveIntensity * 0.65);

    warningMat.color.set(nextCfg.warningHex);
    warningMat.emissive.set(nextCfg.warningHex);

    (shieldDome.material as THREE.MeshBasicMaterial).color.set(nextCfg.energyCoreHex);
  };

  return {
    root,
    chassis,
    turret,
    barrels,
    muzzleTips,
    wheels,
    legs,
    rotors,
    radar,
    shieldDome,
    hullMat,
    trimMat,
    coreMat,
    warningMat,
    barrelGlowMat,
    isFlying,
    baseY,
    updateMaterials,
  };
}
