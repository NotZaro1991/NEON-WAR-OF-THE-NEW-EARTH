import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { MedalTier } from '../game/data/achievements';
import {
  CommanderAnimationState,
  FACTION_HALL_CONFIGS,
  FactionHallConfig,
  MilitaryTrophyItem,
  TrophyMeshShape,
  WarMapBattleMarker,
} from '../game/data/factionHallData';
import { FactionId } from '../game/data/factions';

export type HallStageMode = 'hall_commander' | 'war_map' | 'trophies';
export type HallCameraPreset = 'hall_wide' | 'commander_hero' | 'armor_detail' | 'pedestal_low';

interface FactionHall3DStageProps {
  factionId: FactionId;
  stageMode: HallStageMode;
  animationState: CommanderAnimationState;
  cameraPreset: HallCameraPreset;
  dynamicLighting: boolean;
  autoRotate: boolean;
  warMapMarkers?: WarMapBattleMarker[];
  selectedTrophy?: MilitaryTrophyItem | null;
  selectedTrophyUnlocked?: boolean;
  className?: string;
}

const CAMERA_PRESET_TARGETS: Record<
  HallCameraPreset,
  { radius: number; height: number; lookY: number }
> = {
  hall_wide: { radius: 7.4, height: 2.9, lookY: 1.7 },
  commander_hero: { radius: 4.5, height: 2.1, lookY: 1.65 },
  armor_detail: { radius: 2.9, height: 2.35, lookY: 2.1 },
  pedestal_low: { radius: 4.8, height: 1.15, lookY: 1.55 },
};

const TIER_METAL_PALETTE: Record<
  MedalTier,
  { primary: string; secondary: string; emissive: string; roughness: number; metalness: number }
> = {
  bronze: {
    primary: '#b87333',
    secondary: '#7c4a1d',
    emissive: '#d97706',
    roughness: 0.28,
    metalness: 0.88,
  },
  silver: {
    primary: '#cbd5e1',
    secondary: '#64748b',
    emissive: '#38bdf8',
    roughness: 0.2,
    metalness: 0.94,
  },
  gold: {
    primary: '#eab308',
    secondary: '#b45309',
    emissive: '#facc15',
    roughness: 0.16,
    metalness: 0.96,
  },
  platinum: {
    primary: '#e2e8f0',
    secondary: '#a855f7',
    emissive: '#c084fc',
    roughness: 0.12,
    metalness: 0.98,
  },
};

function detectSoftwareWebGL(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createProceduralFloorTexture(cfg: FactionHallConfig): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = cfg.theme.floorHex;
    ctx.fillRect(0, 0, size, size);

    // Subtle brushed architectural radial tile pattern
    const cx = size / 2;
    const cy = size / 2;
    const grad = ctx.createRadialGradient(cx, cy, 24, cx, cy, size * 0.5);
    grad.addColorStop(0, `${cfg.theme.primaryHex}44`);
    grad.addColorStop(0.45, `${cfg.theme.floorHex}ee`);
    grad.addColorStop(1, '#05070c');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    // Concentric precision rings
    ctx.strokeStyle = `${cfg.theme.primaryHex}66`;
    ctx.lineWidth = 2;
    for (const r of [64, 118, 176, 232]) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Radial spokes
    ctx.strokeStyle = `${cfg.theme.secondaryHex}33`;
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 12; i += 1) {
      const a = (i / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 48, cy + Math.sin(a) * 48);
      ctx.lineTo(cx + Math.cos(a) * 246, cy + Math.sin(a) * 246);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(size / 2, size / 2, 16, size / 2, size / 2, size / 2);
    g.addColorStop(0, 'rgba(0,0,0,0.72)');
    g.addColorStop(0.55, 'rgba(0,0,0,0.32)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

interface CommanderRigHandles {
  root: THREE.Group;
  torsoGroup: THREE.Group;
  headGroup: THREE.Group;
  rightArmGroup: THREE.Group;
  leftArmGroup: THREE.Group;
  capeMesh: THREE.Mesh;
  emblemHalo: THREE.Object3D | null;
}

function buildCommanderCharacterRig(
  cfg: FactionHallConfig,
  trackGeo: <T extends THREE.BufferGeometry>(g: T) => T,
  trackMat: <T extends THREE.Material>(m: T) => T,
): CommanderRigHandles {
  const rig = cfg.commanderRig;
  const root = new THREE.Group();
  root.scale.setScalar(rig.silhouetteScale);

  const primaryArmor = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(rig.armorPrimaryHex),
      metalness: 0.85,
      roughness: 0.24,
      clearcoat: 0.4,
      clearcoatRoughness: 0.2,
    }),
  );
  const secondaryArmor = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(rig.armorSecondaryHex),
      metalness: 0.72,
      roughness: 0.44,
    }),
  );
  const trimMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(rig.trimHex),
      metalness: 0.94,
      roughness: 0.16,
      clearcoat: 0.5,
    }),
  );
  const visorMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(rig.visorHex),
      emissive: new THREE.Color(rig.visorHex),
      emissiveIntensity: 1.4,
      metalness: 0.35,
      roughness: 0.12,
    }),
  );
  const capeMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(rig.capeHex),
      metalness: 0.12,
      roughness: 0.82,
      side: THREE.DoubleSide,
    }),
  );
  const skinMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#d6b296'),
      metalness: 0.05,
      roughness: 0.65,
    }),
  );

  // Legs & heavy armored boots (bottom-center grounded at y = 0)
  const bootGeo = trackGeo(new THREE.BoxGeometry(0.26, 0.22, 0.38));
  const shinGeo = trackGeo(new THREE.CylinderGeometry(0.11, 0.14, 0.64, 12));
  const thighGeo = trackGeo(new THREE.CylinderGeometry(0.145, 0.12, 0.58, 12));
  const kneeGeo = trackGeo(new THREE.OctahedronGeometry(0.1, 0));

  for (const xSign of [-1, 1]) {
    const legX = xSign * 0.22;
    const boot = new THREE.Mesh(bootGeo, secondaryArmor);
    boot.position.set(legX, 0.11, 0.05);
    boot.castShadow = true;
    root.add(boot);

    const shin = new THREE.Mesh(shinGeo, primaryArmor);
    shin.position.set(legX, 0.5, 0);
    shin.castShadow = true;
    root.add(shin);

    const knee = new THREE.Mesh(kneeGeo, trimMat);
    knee.position.set(legX, 0.82, 0.12);
    root.add(knee);

    const thigh = new THREE.Mesh(thighGeo, secondaryArmor);
    thigh.position.set(legX, 1.08, 0);
    thigh.castShadow = true;
    root.add(thigh);
  }

  // Pelvis & tactical utility belt
  const pelvis = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.32, 0.28, 0.28, 12)), secondaryArmor);
  pelvis.position.set(0, 1.38, 0);
  root.add(pelvis);

  const beltBuckle = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.22, 0.14, 0.34)), trimMat);
  beltBuckle.position.set(0, 1.42, 0.14);
  root.add(beltBuckle);

  // Upper Torso Group (pivots for breathing/presentation animations)
  const torsoGroup = new THREE.Group();
  torsoGroup.position.set(0, 1.52, 0);
  root.add(torsoGroup);

  // Sculpted Cuirass Chestplate
  const chest = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.42, 0.3, 0.68, 10)), primaryArmor);
  chest.position.set(0, 0.34, 0);
  chest.scale.set(1.12, 1, 0.78);
  chest.castShadow = true;
  torsoGroup.add(chest);

  // Chest Energy Core & Trim Ribs
  const chestCore = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.12, 1)), visorMat);
  chestCore.position.set(0, 0.42, 0.31);
  chestCore.scale.set(1.1, 1.2, 0.55);
  torsoGroup.add(chestCore);

  const collar = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.26, 0.055, 10, 24)), trimMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.set(0, 0.68, 0);
  torsoGroup.add(collar);

  // Heroic Layered Pauldrons (distinct per faction silhouette)
  const pauldronGeo =
    rig.emblemStyle === 'iron_crest'
      ? trackGeo(new THREE.BoxGeometry(0.38, 0.34, 0.44))
      : rig.emblemStyle === 'void_halo'
        ? trackGeo(new THREE.ConeGeometry(0.26, 0.46, 6))
        : trackGeo(new THREE.SphereGeometry(0.25, 14, 12));

  for (const xSign of [-1, 1]) {
    const pauldron = new THREE.Mesh(pauldronGeo, primaryArmor);
    pauldron.position.set(xSign * 0.54, 0.58, 0);
    if (rig.emblemStyle === 'void_halo') {
      pauldron.rotation.z = -xSign * 0.55;
    } else {
      pauldron.scale.set(1.1, 0.85, 1.15);
    }
    pauldron.castShadow = true;
    torsoGroup.add(pauldron);

    const pauldronRim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.18, 0.032, 8, 18)), trimMat);
    pauldronRim.position.set(xSign * 0.56, 0.52, 0.04);
    pauldronRim.rotation.y = Math.PI / 2;
    torsoGroup.add(pauldronRim);
  }

  // Flowing Commander Cape
  const capeGeo = trackGeo(new THREE.PlaneGeometry(0.92, 1.68, 6, 10));
  const capeMesh = new THREE.Mesh(capeGeo, capeMat);
  capeMesh.position.set(0, -0.18, -0.34);
  capeMesh.rotation.x = 0.14;
  torsoGroup.add(capeMesh);

  // Head & Faction Crest / Visor / Crown / Eclipse Halo
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.84, 0);
  torsoGroup.add(headGroup);

  const head = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.19, 16, 14)),
    rig.emblemStyle === 'iron_crest' ? primaryArmor : skinMat,
  );
  head.scale.set(0.94, 1.08, 0.96);
  head.castShadow = true;
  headGroup.add(head);

  // Helmet / Hair Cap
  const helm = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.205, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.62)),
    primaryArmor,
  );
  helm.position.set(0, 0.03, -0.01);
  headGroup.add(helm);

  // Tactical Visor / Glowing Eyes
  const visor = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.28, 0.075, 0.14)), visorMat);
  visor.position.set(0, 0.02, 0.15);
  headGroup.add(visor);

  let emblemHalo: THREE.Object3D | null = null;
  if (rig.emblemStyle === 'titan_crown') {
    const crown = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.23, 0.19, 0.16, 8, 1, true)), trimMat);
    crown.position.set(0, 0.2, 0);
    headGroup.add(crown);
    emblemHalo = crown;
  } else if (rig.emblemStyle === 'void_halo') {
    const halo = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.46, 0.03, 12, 36)), visorMat);
    halo.position.set(0, 0.12, -0.18);
    headGroup.add(halo);
    emblemHalo = halo;
  } else if (rig.emblemStyle === 'iron_crest') {
    const crest = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.06, 0.24, 0.34)), trimMat);
    crest.position.set(0, 0.22, -0.02);
    headGroup.add(crest);
    emblemHalo = crest;
  }

  // Right Arm + Iconic Faction Weapon
  const rightArmGroup = new THREE.Group();
  rightArmGroup.position.set(0.56, 0.5, 0);
  torsoGroup.add(rightArmGroup);

  const upperArmGeo = trackGeo(new THREE.CylinderGeometry(0.1, 0.09, 0.44, 10));
  const forearmGeo = trackGeo(new THREE.CylinderGeometry(0.095, 0.08, 0.44, 10));

  const rUpper = new THREE.Mesh(upperArmGeo, secondaryArmor);
  rUpper.position.set(0.04, -0.22, 0);
  rUpper.rotation.z = 0.12;
  rightArmGroup.add(rUpper);

  const rFore = new THREE.Mesh(forearmGeo, primaryArmor);
  rFore.position.set(0.08, -0.58, 0.14);
  rFore.rotation.x = -0.45;
  rightArmGroup.add(rFore);

  // Iconic Faction Weapon attached to Right Gauntlet
  const weaponGroup = new THREE.Group();
  weaponGroup.position.set(0.1, -0.74, 0.28);
  rightArmGroup.add(weaponGroup);

  if (rig.weaponStyle === 'warhammer') {
    const shaft = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.038, 0.038, 1.9, 10)), secondaryArmor);
    shaft.position.set(0, 0.35, 0);
    weaponGroup.add(shaft);
    const headBlock = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.52, 0.32, 0.32)), primaryArmor);
    headBlock.position.set(0, 1.24, 0);
    weaponGroup.add(headBlock);
    const moltenEdge = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.56, 0.12, 0.36)), visorMat);
    moltenEdge.position.set(0, 1.24, 0);
    weaponGroup.add(moltenEdge);
  } else if (rig.weaponStyle === 'ion_rifle') {
    const body = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.12, 0.2, 1.15)), secondaryArmor);
    body.position.set(0, 0.06, 0.36);
    weaponGroup.add(body);
    const barrel = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.06, 0.06, 0.92)), visorMat);
    barrel.position.set(0, 0.12, 0.58);
    weaponGroup.add(barrel);
  } else if (rig.weaponStyle === 'imperial_halberd') {
    const pole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.03, 0.03, 2.2, 10)), trimMat);
    pole.position.set(0, 0.55, 0);
    weaponGroup.add(pole);
    const spear = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.24, 0)), visorMat);
    spear.scale.set(0.45, 2.0, 0.28);
    spear.position.set(0, 1.72, 0);
    weaponGroup.add(spear);
  } else {
    // Void Staff
    const staff = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.032, 0.025, 2.1, 10)), primaryArmor);
    staff.position.set(0, 0.5, 0);
    weaponGroup.add(staff);
    const orbRing = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.24, 0.03, 10, 24)), trimMat);
    orbRing.position.set(0, 1.62, 0);
    weaponGroup.add(orbRing);
    const orbCore = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.12, 1)), visorMat);
    orbCore.position.set(0, 1.62, 0);
    weaponGroup.add(orbCore);
  }

  // Left Arm
  const leftArmGroup = new THREE.Group();
  leftArmGroup.position.set(-0.56, 0.5, 0);
  torsoGroup.add(leftArmGroup);

  const lUpper = new THREE.Mesh(upperArmGeo, secondaryArmor);
  lUpper.position.set(-0.04, -0.22, 0);
  lUpper.rotation.z = -0.14;
  leftArmGroup.add(lUpper);

  const lFore = new THREE.Mesh(forearmGeo, primaryArmor);
  lFore.position.set(-0.08, -0.58, 0.1);
  lFore.rotation.x = -0.28;
  leftArmGroup.add(lFore);

  return {
    root,
    torsoGroup,
    headGroup,
    rightArmGroup,
    leftArmGroup,
    capeMesh,
    emblemHalo,
  };
}

function buildFactionArchitectureHall(
  cfg: FactionHallConfig,
  trackGeo: <T extends THREE.BufferGeometry>(g: T) => T,
  trackMat: <T extends THREE.Material>(m: T) => T,
  trackTex: <T extends THREE.Texture>(t: T) => T,
  maxAnisotropy: number,
): { hallGroup: THREE.Group; accentRing: THREE.Mesh; floatingShards: THREE.Object3D[] } {
  const hallGroup = new THREE.Group();
  const floatingShards: THREE.Object3D[] = [];

  // Floor with procedural faction seal texture
  const floorTex = trackTex(createProceduralFloorTexture(cfg));
  floorTex.anisotropy = maxAnisotropy;
  const floorMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: floorTex,
      metalness: 0.58,
      roughness: 0.36,
    }),
  );
  const floor = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(11.5, 11.8, 0.24, 48)), floorMat);
  floor.position.y = -0.12;
  floor.receiveShadow = true;
  hallGroup.add(floor);

  const metalMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(cfg.theme.metalHex),
      metalness: 0.86,
      roughness: 0.26,
      clearcoat: 0.25,
    }),
  );
  const accentMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(cfg.theme.primaryHex),
      emissive: new THREE.Color(cfg.theme.glowHex),
      emissiveIntensity: 1.15,
      metalness: 0.35,
      roughness: 0.2,
    }),
  );
  const secondaryMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(cfg.theme.secondaryHex),
      emissive: new THREE.Color(cfg.theme.secondaryHex),
      emissiveIntensity: 0.6,
      metalness: 0.5,
      roughness: 0.25,
    }),
  );

  // Two-tier central commander pedestal
  const pedBase = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(1.75, 2.05, 0.26, 24)), metalMat);
  pedBase.position.y = 0.13;
  pedBase.receiveShadow = true;
  hallGroup.add(pedBase);

  const pedTop = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(1.38, 1.56, 0.2, 24)), metalMat);
  pedTop.position.y = 0.36;
  pedTop.receiveShadow = true;
  hallGroup.add(pedTop);

  // Illuminated faction accent ring around pedestal
  const accentRing = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(1.52, 0.045, 12, 48)),
    accentMat,
  );
  accentRing.rotation.x = Math.PI / 2;
  accentRing.position.y = 0.45;
  hallGroup.add(accentRing);

  // Soft contact shadow disc on top of pedestal
  const shadowTex = trackTex(createContactShadowTexture());
  const shadowMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.65,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }),
  );
  const contactShadow = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(2.1, 2.1)), shadowMat);
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.472;
  hallGroup.add(contactShadow);

  // Architectural perimeter columns (8 distinct pillars tailored to each faction's style)
  const pillarCount = 8;
  const ringRadius = 6.8;
  for (let i = 0; i < pillarCount; i += 1) {
    const angle = (i / pillarCount) * Math.PI * 2 + Math.PI / 8;
    const px = Math.cos(angle) * ringRadius;
    const pz = Math.sin(angle) * ringRadius;

    const pillarGroup = new THREE.Group();
    pillarGroup.position.set(px, 0, pz);
    pillarGroup.lookAt(0, 0, 0);

    if (cfg.factionId === FactionId.IronLegion) {
      // Industrial Iron Fortress: Ribbed steel columns + crimson forge vents
      const col = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.85, 6.2, 0.85)), metalMat);
      col.position.y = 3.1;
      pillarGroup.add(col);
      const vent = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.32, 4.4, 0.92)), accentMat);
      vent.position.y = 2.9;
      pillarGroup.add(vent);
      const rib = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.1, 0.32, 1.1)), metalMat);
      rib.position.y = 1.1;
      pillarGroup.add(rib);
    } else if (cfg.factionId === FactionId.NovaAlliance) {
      // Advanced Tech Center: Hex titanium pillars + vertical blue neon strips + floating holo panel
      const col = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.4, 0.48, 6.0, 6)), metalMat);
      col.position.y = 3.0;
      pillarGroup.add(col);
      const strip = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.12, 4.8, 0.86)), accentMat);
      strip.position.y = 3.0;
      pillarGroup.add(strip);
      const holoNode = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.24, 0)), secondaryMat);
      holoNode.position.set(0, 4.5, 0.72);
      pillarGroup.add(holoNode);
      floatingShards.push(holoNode);
    } else if (cfg.factionId === FactionId.CrystalSyndicate) {
      // Crystal Imperial Palace: White-marble fluted columns + 24K gold capitals + crystal spire
      const marbleMat = trackMat(
        new THREE.MeshPhysicalMaterial({
          color: new THREE.Color('#e2e8f0'),
          metalness: 0.15,
          roughness: 0.3,
          clearcoat: 0.45,
        }),
      );
      const col = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.38, 0.44, 6.0, 14)), marbleMat);
      col.position.y = 3.0;
      pillarGroup.add(col);
      const cap = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.95, 0.35, 0.95)), metalMat);
      cap.position.y = 5.9;
      pillarGroup.add(cap);
      const crystal = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.32, 0)), secondaryMat);
      crystal.scale.set(0.65, 2.2, 0.65);
      crystal.position.set(0, 3.3, 0.68);
      pillarGroup.add(crystal);
      floatingShards.push(crystal);
    } else {
      // Void Shadow Fortress: Sharp obsidian obelisks + levitating purple singularity shards
      const obelisk = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.18, 0.56, 6.6, 4)), metalMat);
      obelisk.position.y = 3.3;
      pillarGroup.add(obelisk);
      const shard = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.28, 0)), accentMat);
      shard.scale.set(0.7, 1.8, 0.7);
      shard.position.set(0, 4.1, 0.62);
      pillarGroup.add(shard);
      floatingShards.push(shard);
    }

    hallGroup.add(pillarGroup);
  }

  // Dramatic rear centerpiece backdrop arch behind commander
  const backdropRing = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(3.35, 0.12, 16, 64)),
    accentMat,
  );
  backdropRing.position.set(0, 3.25, -4.4);
  hallGroup.add(backdropRing);
  floatingShards.push(backdropRing);

  return { hallGroup, accentRing, floatingShards };
}

function buildTrophyMesh(
  shape: TrophyMeshShape,
  tier: MedalTier,
  unlocked: boolean,
  trackGeo: <T extends THREE.BufferGeometry>(g: T) => T,
  trackMat: <T extends THREE.Material>(m: T) => T,
): THREE.Group {
  const group = new THREE.Group();
  const pal = TIER_METAL_PALETTE[tier];

  const primaryMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(unlocked ? pal.primary : '#334155'),
      metalness: unlocked ? pal.metalness : 0.45,
      roughness: unlocked ? pal.roughness : 0.75,
      clearcoat: unlocked ? 0.55 : 0.05,
      wireframe: !unlocked,
    }),
  );
  const secondaryMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(unlocked ? pal.secondary : '#1e293b'),
      metalness: unlocked ? 0.85 : 0.35,
      roughness: unlocked ? 0.28 : 0.7,
    }),
  );
  const coreMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(unlocked ? pal.emissive : '#475569'),
      emissive: new THREE.Color(unlocked ? pal.emissive : '#0f172a'),
      emissiveIntensity: unlocked ? 1.1 : 0.1,
      metalness: 0.4,
      roughness: 0.18,
    }),
  );

  // Heavy museum plinth
  const plinth = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.85, 1.0, 0.38, 8)), secondaryMat);
  plinth.position.y = 0.19;
  group.add(plinth);

  if (shape === 'crown') {
    const band = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.68, 0.56, 0.48, 8, 1, true)), primaryMat);
    band.position.y = 0.92;
    group.add(band);
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      const spire = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.11, 0.46, 5)), primaryMat);
      spire.position.set(Math.cos(a) * 0.62, 1.32, Math.sin(a) * 0.62);
      group.add(spire);
    }
    const gem = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.24, 0)), coreMat);
    gem.position.y = 1.08;
    group.add(gem);
  } else if (shape === 'blade') {
    const blade = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.18, 1.95, 4)), primaryMat);
    blade.scale.set(1.2, 1, 0.35);
    blade.position.y = 1.6;
    group.add(blade);
    const guard = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.92, 0.12, 0.22)), secondaryMat);
    guard.position.y = 0.72;
    group.add(guard);
    const jewel = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.14, 0)), coreMat);
    jewel.position.set(0, 0.72, 0.1);
    group.add(jewel);
  } else if (shape === 'warhead') {
    const body = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.28, 0.38, 1.3, 16)), primaryMat);
    body.position.y = 1.15;
    group.add(body);
    const nose = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.28, 0.62, 16)), secondaryMat);
    nose.position.y = 2.1;
    group.add(nose);
    const band = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.36, 0.05, 10, 28)), coreMat);
    band.rotation.x = Math.PI / 2;
    band.position.y = 1.35;
    group.add(band);
  } else if (shape === 'globe') {
    const sphere = new THREE.Mesh(trackGeo(new THREE.IcosahedronGeometry(0.66, 2)), primaryMat);
    sphere.position.y = 1.35;
    group.add(sphere);
    const orbit = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.92, 0.04, 10, 42)), coreMat);
    orbit.position.y = 1.35;
    orbit.rotation.x = 0.65;
    group.add(orbit);
  } else if (shape === 'citadel') {
    const tower = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.74, 1.45, 0.74)), primaryMat);
    tower.position.y = 1.1;
    group.add(tower);
    const spire = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.55, 0.72, 4)), secondaryMat);
    spire.rotation.y = Math.PI / 4;
    spire.position.y = 2.18;
    group.add(spire);
    const core = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.24, 1.0, 0.8)), coreMat);
    core.position.y = 1.12;
    group.add(core);
  } else if (shape === 'core') {
    const crystal = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.68, 0)), coreMat);
    crystal.scale.set(0.82, 1.55, 0.82);
    crystal.position.y = 1.45;
    group.add(crystal);
    const halo = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.84, 0.05, 12, 36)), primaryMat);
    halo.position.y = 1.45;
    group.add(halo);
  } else if (shape === 'laurel') {
    const cup = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.62, 0.24, 0.92, 16)), primaryMat);
    cup.position.y = 1.25;
    group.add(cup);
    const stem = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.14, 0.26, 0.48, 12)), secondaryMat);
    stem.position.y = 0.62;
    group.add(stem);
    const wreath = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.68, 0.06, 10, 32)), coreMat);
    wreath.position.y = 1.4;
    group.add(wreath);
  } else {
    // Obelisk
    const shaft = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.2, 0.44, 1.75, 4)), primaryMat);
    shaft.position.y = 1.25;
    group.add(shaft);
    const apex = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.2, 0.38, 4)), coreMat);
    apex.position.y = 2.31;
    group.add(apex);
  }

  return group;
}

function latLonToVector3(latDeg: number, lonDeg: number, radius: number): THREE.Vector3 {
  const phi = THREE.MathUtils.degToRad(90 - latDeg);
  const theta = THREE.MathUtils.degToRad(lonDeg + 180);
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta),
  );
}

export const FactionHall3DStage: React.FC<FactionHall3DStageProps> = ({
  factionId,
  stageMode,
  animationState,
  cameraPreset,
  dynamicLighting,
  autoRotate,
  warMapMarkers = [],
  selectedTrophy = null,
  selectedTrophyUnlocked = false,
  className = '',
}) => {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [webglLost, setWebglLost] = useState(false);

  const animStateRef = useRef<CommanderAnimationState>(animationState);
  animStateRef.current = animationState;

  const presetRef = useRef<HallCameraPreset>(cameraPreset);
  presetRef.current = cameraPreset;

  const autoRotateRef = useRef<boolean>(autoRotate);
  autoRotateRef.current = autoRotate;

  const dynamicLightingRef = useRef<boolean>(dynamicLighting);
  dynamicLightingRef.current = dynamicLighting;

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    setWebglLost(false);

    const isSoftwareGl = detectSoftwareWebGL();
    const cfg = FACTION_HALL_CONFIGS[factionId];
    const width = Math.max(320, host.clientWidth || 720);
    const height = Math.max(260, host.clientHeight || 480);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(cfg.theme.fogHex);
    scene.fog = new THREE.FogExp2(cfg.theme.fogHex, 0.045);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 80);
    camera.position.set(0, 2.6, 7.2);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    host.innerHTML = '';
    host.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglLost(true);
    };
    const onContextRestored = () => {
      setWebglLost(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    // Mandatory studio environment reflections (RoomEnvironment via PMREM)
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmrem.dispose();

    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];
    const textures: THREE.Texture[] = [];

    const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      geometries.push(g);
      return g;
    };
    const trackMat = <T extends THREE.Material>(m: T): T => {
      materials.push(m);
      return m;
    };
    const trackTex = <T extends THREE.Texture>(t: T): T => {
      textures.push(t);
      return t;
    };

    // Balanced three-point studio + faction accent lighting rig
    const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x0f172a, 0.72);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff5e6, 2.2);
    keyLight.position.set(5.5, 8.5, 6.2);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.left = -6;
      keyLight.shadow.camera.right = 6;
      keyLight.shadow.camera.top = 6;
      keyLight.shadow.camera.bottom = -6;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(new THREE.Color(cfg.theme.primaryHex), 4.6, 24, 1.4);
    rimLight.position.set(-4.2, 3.6, -4.4);
    scene.add(rimLight);

    const fillAccentLight = new THREE.PointLight(new THREE.Color(cfg.theme.secondaryHex), 2.8, 22, 1.5);
    fillAccentLight.position.set(4.0, 2.2, 3.2);
    scene.add(fillAccentLight);

    // Build Faction Hall Architectural Stage
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const { hallGroup, accentRing, floatingShards } = buildFactionArchitectureHall(
      cfg,
      trackGeo,
      trackMat,
      trackTex,
      maxAniso,
    );
    scene.add(hallGroup);

    // Ambient faction energy motes (InstancedMesh for crisp GPU performance)
    const particleCount = 48;
    const moteGeo = trackGeo(new THREE.OctahedronGeometry(0.055, 0));
    const moteMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(cfg.theme.particleHex),
        transparent: true,
        opacity: 0.72,
      }),
    );
    const motes = new THREE.InstancedMesh(moteGeo, moteMat, particleCount);
    motes.frustumCulled = false;
    const moteSeeds = Array.from({ length: particleCount }, (_, i) => ({
      angle: (i / particleCount) * Math.PI * 2 + (i % 7) * 0.4,
      radius: 2.0 + (i % 9) * 0.56,
      baseY: 0.6 + (i % 11) * 0.45,
      speed: 0.3 + (i % 5) * 0.14,
      phase: i * 0.73,
    }));
    scene.add(motes);

    // Build mode-specific central focal subject
    const subjectTurntable = new THREE.Group();
    subjectTurntable.position.set(0, 0.46, 0);
    scene.add(subjectTurntable);

    let commanderHandles: CommanderRigHandles | null = null;
    let warGlobeGroup: THREE.Group | null = null;
    let trophyGroup: THREE.Group | null = null;

    if (stageMode === 'hall_commander') {
      commanderHandles = buildCommanderCharacterRig(cfg, trackGeo, trackMat);
      subjectTurntable.add(commanderHandles.root);
    } else if (stageMode === 'war_map') {
      warGlobeGroup = new THREE.Group();
      warGlobeGroup.position.set(0, 1.55, 0);
      subjectTurntable.add(warGlobeGroup);

      const globeRadius = 1.38;
      const globeCoreMat = trackMat(
        new THREE.MeshPhysicalMaterial({
          color: new THREE.Color(cfg.theme.fogHex),
          emissive: new THREE.Color(cfg.theme.primaryHex),
          emissiveIntensity: 0.22,
          metalness: 0.45,
          roughness: 0.22,
          transparent: true,
          opacity: 0.86,
        }),
      );
      const globeCore = new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(globeRadius, 32, 24)),
        globeCoreMat,
      );
      warGlobeGroup.add(globeCore);

      const wireMat = trackMat(
        new THREE.MeshBasicMaterial({
          color: new THREE.Color(cfg.theme.secondaryHex),
          wireframe: true,
          transparent: true,
          opacity: 0.34,
        }),
      );
      const wireCage = new THREE.Mesh(
        trackGeo(new THREE.IcosahedronGeometry(globeRadius * 1.018, 2)),
        wireMat,
      );
      warGlobeGroup.add(wireCage);

      const orbitalRingMat = trackMat(
        new THREE.MeshBasicMaterial({
          color: new THREE.Color(cfg.theme.primaryHex),
          transparent: true,
          opacity: 0.65,
        }),
      );
      const ringA = new THREE.Mesh(
        trackGeo(new THREE.TorusGeometry(globeRadius * 1.32, 0.018, 8, 64)),
        orbitalRingMat,
      );
      ringA.rotation.x = Math.PI / 2.4;
      warGlobeGroup.add(ringA);

      const ringB = new THREE.Mesh(
        trackGeo(new THREE.TorusGeometry(globeRadius * 1.48, 0.014, 8, 64)),
        orbitalRingMat,
      );
      ringB.rotation.x = -Math.PI / 3.1;
      ringB.rotation.y = 0.6;
      warGlobeGroup.add(ringB);

      // Canonical 4 faction home-sector markers
      const homeGeo = trackGeo(new THREE.OctahedronGeometry(0.065, 0));
      for (const fCfg of Object.values(FACTION_HALL_CONFIGS)) {
        const pos = latLonToVector3(
          fCfg.homeSectorCoords.lat,
          fCfg.homeSectorCoords.lon,
          globeRadius * 1.05,
        );
        const pinMat = trackMat(
          new THREE.MeshStandardMaterial({
            color: new THREE.Color(fCfg.theme.primaryHex),
            emissive: new THREE.Color(fCfg.theme.glowHex),
            emissiveIntensity: 1.25,
          }),
        );
        const homePin = new THREE.Mesh(homeGeo, pinMat);
        homePin.position.copy(pos);
        warGlobeGroup.add(homePin);
      }

      // Real recorded battle markers ONLY (zero fabricated pins)
      const battlePinGeo = trackGeo(new THREE.ConeGeometry(0.055, 0.24, 6));
      for (const marker of warMapMarkers) {
        const pos = latLonToVector3(marker.lat, marker.lon, globeRadius * 1.09);
        const colorHex =
          marker.outcome === 'campaign'
            ? '#facc15'
            : marker.outcome === 'victory'
              ? '#34d399'
              : '#fb7185';
        const markerMat = trackMat(
          new THREE.MeshStandardMaterial({
            color: new THREE.Color(colorHex),
            emissive: new THREE.Color(colorHex),
            emissiveIntensity: 1.4,
          }),
        );
        const pin = new THREE.Mesh(battlePinGeo, markerMat);
        pin.position.copy(pos);
        pin.lookAt(0, 0, 0);
        pin.rotateX(-Math.PI / 2);
        warGlobeGroup.add(pin);
      }
    } else if (stageMode === 'trophies') {
      const shape = selectedTrophy?.meshShape ?? 'laurel';
      const tier = selectedTrophy?.tier ?? 'gold';
      trophyGroup = buildTrophyMesh(shape, tier, selectedTrophyUnlocked, trackGeo, trackMat);
      subjectTurntable.add(trophyGroup);
    }

    // 360-degree interactive drag rotation + wheel zoom
    let isDragging = false;
    let lastClientX = 0;
    let lastClientY = 0;
    let targetYaw = 0.2;
    let currentYaw = 0.2;
    let targetPitchOffset = 0;
    let currentPitchOffset = 0;
    let zoomOffset = 0;
    let currentRadius = CAMERA_PRESET_TARGETS[presetRef.current].radius;
    let currentCamY = CAMERA_PRESET_TARGETS[presetRef.current].height;
    let currentLookY = CAMERA_PRESET_TARGETS[presetRef.current].lookY;

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      lastClientX = e.clientX;
      lastClientY = e.clientY;
      renderer.domElement.setPointerCapture(e.pointerId);
      renderer.domElement.style.cursor = 'grabbing';
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - lastClientX;
      const dy = e.clientY - lastClientY;
      lastClientX = e.clientX;
      lastClientY = e.clientY;
      targetYaw += dx * 0.011;
      targetPitchOffset = THREE.MathUtils.clamp(targetPitchOffset + dy * 0.008, -0.7, 1.3);
    };
    const onPointerUp = () => {
      isDragging = false;
      renderer.domElement.style.cursor = 'grab';
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      zoomOffset = THREE.MathUtils.clamp(zoomOffset + e.deltaY * 0.003, -2.0, 2.8);
    };

    renderer.domElement.style.cursor = 'grab';
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointerleave', onPointerUp);
    renderer.domElement.addEventListener('wheel', onWheel, { passive: false });

    const resizeObserver = new ResizeObserver(() => {
      const nextW = Math.max(320, host.clientWidth || 720);
      const nextH = Math.max(260, host.clientHeight || 480);
      camera.aspect = nextW / nextH;
      camera.updateProjectionMatrix();
      renderer.setSize(nextW, nextH);
    });
    resizeObserver.observe(host);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Reusable scratch objects (zero GC in render loop)
    const _dummy = new THREE.Object3D();
    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

    const scheduleAfterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync && gl.deleteSync) gl.deleteSync(sync);
          return;
        }
        const status = sync && gl.getSyncParameter ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync && gl.deleteSync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const tick = () => {
      if (disposed) return;
      const dt = Math.min(clock.getDelta(), 0.08);
      const elapsed = clock.getElapsedTime();

      if (!isDragging && autoRotateRef.current) {
        targetYaw += dt * (stageMode === 'war_map' ? 0.38 : 0.28);
      }

      currentYaw = THREE.MathUtils.damp(currentYaw, targetYaw, 6, dt);
      currentPitchOffset = THREE.MathUtils.damp(currentPitchOffset, targetPitchOffset, 6, dt);

      const preset = CAMERA_PRESET_TARGETS[presetRef.current];
      const desiredRadius = THREE.MathUtils.clamp(
        (stageMode === 'war_map' || stageMode === 'trophies' ? 4.8 : preset.radius) + zoomOffset,
        2.3,
        9.8,
      );
      const desiredHeight =
        (stageMode === 'war_map' || stageMode === 'trophies' ? 2.3 : preset.height) +
        currentPitchOffset;
      const desiredLookY =
        stageMode === 'war_map' ? 1.95 : stageMode === 'trophies' ? 1.6 : preset.lookY;

      currentRadius = THREE.MathUtils.damp(currentRadius, desiredRadius, 5, dt);
      currentCamY = THREE.MathUtils.damp(currentCamY, desiredHeight, 5, dt);
      currentLookY = THREE.MathUtils.damp(currentLookY, desiredLookY, 5, dt);

      // Orbit turntable smoothly around center while keeping architectural hall grounded
      subjectTurntable.rotation.y = currentYaw;
      camera.position.set(
        Math.sin(currentYaw * 0.14) * 0.65,
        currentCamY,
        currentRadius,
      );
      camera.lookAt(0, currentLookY, 0);

      // Dynamic faction lighting modulation
      if (dynamicLightingRef.current) {
        rimLight.intensity = 4.2 + Math.sin(elapsed * 2.1) * 1.1;
        fillAccentLight.intensity = 2.6 + Math.cos(elapsed * 1.7) * 0.7;
        accentRing.rotation.z = elapsed * 0.25;
      } else {
        rimLight.intensity = 3.8;
        fillAccentLight.intensity = 2.4;
      }

      // Animate floating architectural accents
      for (let i = 0; i < floatingShards.length; i += 1) {
        const obj = floatingShards[i];
        obj.rotation.y = elapsed * (0.45 + (i % 3) * 0.12);
      }

      // Animate instanced ambient particles
      for (let i = 0; i < particleCount; i += 1) {
        const s = moteSeeds[i];
        const a = s.angle + elapsed * s.speed * 0.25;
        const y = ((s.baseY + elapsed * s.speed * 0.4) % 5.6) + 0.35;
        _dummy.position.set(Math.cos(a) * s.radius, y, Math.sin(a) * s.radius);
        _dummy.rotation.set(elapsed + s.phase, elapsed * 0.8, 0);
        const sc = 0.7 + Math.sin(elapsed * 2.4 + s.phase) * 0.35;
        _dummy.scale.setScalar(sc);
        _dummy.updateMatrix();
        motes.setMatrixAt(i, _dummy.matrix);
      }
      motes.instanceMatrix.needsUpdate = true;

      // Animate 3D Commander Character according to selected animation state
      if (commanderHandles) {
        const mode = animStateRef.current;
        if (mode === 'breathing') {
          const b = Math.sin(elapsed * 2.2);
          commanderHandles.torsoGroup.position.y = 1.52 + b * 0.028;
          commanderHandles.torsoGroup.scale.set(1 + b * 0.018, 1 + b * 0.012, 1 + b * 0.02);
          commanderHandles.headGroup.rotation.y = Math.sin(elapsed * 0.9) * 0.14;
          commanderHandles.rightArmGroup.rotation.x = THREE.MathUtils.damp(
            commanderHandles.rightArmGroup.rotation.x,
            -0.12 + b * 0.05,
            5,
            dt,
          );
          commanderHandles.leftArmGroup.rotation.z = THREE.MathUtils.damp(
            commanderHandles.leftArmGroup.rotation.z,
            -0.06,
            5,
            dt,
          );
        } else if (mode === 'victory') {
          const pulse = Math.sin(elapsed * 3.4);
          commanderHandles.torsoGroup.position.y = 1.56 + Math.abs(pulse) * 0.04;
          commanderHandles.torsoGroup.scale.setScalar(1.015);
          commanderHandles.rightArmGroup.rotation.x = THREE.MathUtils.damp(
            commanderHandles.rightArmGroup.rotation.x,
            -1.45 + pulse * 0.14,
            6,
            dt,
          );
          commanderHandles.leftArmGroup.rotation.z = THREE.MathUtils.damp(
            commanderHandles.leftArmGroup.rotation.z,
            0.35,
            5,
            dt,
          );
          commanderHandles.headGroup.rotation.x = -0.1;
          commanderHandles.headGroup.rotation.y = Math.sin(elapsed * 1.4) * 0.2;
        } else if (mode === 'presentation') {
          commanderHandles.torsoGroup.position.y = 1.53 + Math.sin(elapsed * 1.8) * 0.015;
          commanderHandles.torsoGroup.scale.setScalar(1);
          commanderHandles.rightArmGroup.rotation.x = THREE.MathUtils.damp(
            commanderHandles.rightArmGroup.rotation.x,
            -0.68 + Math.sin(elapsed * 1.6) * 0.08,
            5,
            dt,
          );
          commanderHandles.leftArmGroup.rotation.z = THREE.MathUtils.damp(
            commanderHandles.leftArmGroup.rotation.z,
            0.22 + Math.sin(elapsed * 1.6) * 0.06,
            5,
            dt,
          );
          commanderHandles.headGroup.rotation.y = Math.sin(elapsed * 1.1) * 0.26;
          commanderHandles.headGroup.rotation.x = 0.02;
        } else {
          // Idle
          commanderHandles.torsoGroup.position.y = 1.52 + Math.sin(elapsed * 1.5) * 0.012;
          commanderHandles.torsoGroup.scale.setScalar(1);
          commanderHandles.rightArmGroup.rotation.x = THREE.MathUtils.damp(
            commanderHandles.rightArmGroup.rotation.x,
            -0.08,
            5,
            dt,
          );
          commanderHandles.leftArmGroup.rotation.z = THREE.MathUtils.damp(
            commanderHandles.leftArmGroup.rotation.z,
            0.0,
            5,
            dt,
          );
          commanderHandles.headGroup.rotation.y = Math.sin(elapsed * 0.65) * 0.08;
          commanderHandles.headGroup.rotation.x = 0;
        }
        commanderHandles.capeMesh.rotation.x = 0.15 + Math.sin(elapsed * 2.0) * 0.05;
        if (commanderHandles.emblemHalo) {
          commanderHandles.emblemHalo.rotation.z = elapsed * 0.6;
        }
      }

      if (warGlobeGroup) {
        warGlobeGroup.position.y = 1.55 + Math.sin(elapsed * 1.6) * 0.06;
      }

      if (trophyGroup) {
        trophyGroup.position.y = Math.sin(elapsed * 1.9) * 0.05;
      }

      renderer.render(scene, camera);
      if (isSoftwareGl) {
        scheduleAfterDraw(tick);
      } else {
        frameId = window.requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointerleave', onPointerUp);
      renderer.domElement.removeEventListener('wheel', onWheel);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);

      envTarget.dispose();
      for (const g of geometries) g.dispose();
      for (const m of materials) m.dispose();
      for (const t of textures) t.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, [factionId, stageMode, selectedTrophy?.trophyId, selectedTrophyUnlocked, warMapMarkers.length]);

  const activeCfg = FACTION_HALL_CONFIGS[factionId];

  return (
    <div className={`relative h-full w-full overflow-hidden select-none ${className}`}>
      <div ref={hostRef} className="h-full w-full" aria-label={`3D Faction Hall ${activeCfg.nameEn}`} />
      {webglLost && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/90 p-6 text-center">
          <img
            src={activeCfg.commanderPortraitPath}
            alt={activeCfg.commanderNameEn}
            referrerPolicy="no-referrer"
            className="mb-3 h-40 w-40 rounded-lg border border-white/15 object-cover"
          />
          <p className="text-sm font-semibold text-white">{activeCfg.architectureNameTh}</p>
          <p className="mt-1 text-xs text-slate-400">
            กำลังกู้คืนมุมมอง 3 มิติ WebGL ของห้องโถง {activeCfg.nameEn}
          </p>
        </div>
      )}
    </div>
  );
};
