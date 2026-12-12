import * as THREE from 'three';
import { GameSettings } from '../data/gameSettings';
import { WeaponType } from '../data/unitTemplates';
import { neonShaderUniforms } from './ProceduralModels';

/**
 * Material Parameter Collection (MPC):
 * Centralized live uniform state controlling global energy pulse, glow intensity,
 * storm charge, and daylight balance across shaders & emissive VFX.
 */
export const mpcUniforms = {
  uTime: neonShaderUniforms.uTime,
  uEnergyIntensity: neonShaderUniforms.uGlowBoost,
  uPulseSpeed: neonShaderUniforms.uPulseSpeed,
  uStormCharge: { value: 0 },
  uDaylight: { value: 1 },
};

/**
 * 5-stage progressive burning intensity for damaged units & structures:
 * 0 = Intact (>= 82% HP)
 * 1 = Light scorch & sparks (65%..82% HP) — ไฟไหม้เล็กน้อย
 * 2 = Moderate active flame & smoke (45%..65% HP) — ไฟลุกปานกลาง
 * 3 = Heavy roaring fire & thick black smoke (22%..45% HP) — ไฟไหม้รุนแรง
 * 4 = Critical inferno / ammo cook-off right before explosion (< 22% HP) — วิกฤตใกล้ระเบิด
 */
export type BurnStage = 0 | 1 | 2 | 3 | 4;

export interface ProgressiveFireSpec {
  stage: BurnStage;
  /** 0..1 continuous fire intensity */
  intensity: number;
  /** Seconds between volumetric fire/smoke emissions */
  emitInterval: number;
  flameCount: number;
  smokeCount: number;
  emberCount: number;
  flameScale: number;
  rigScale: number;
  labelTh: string;
}

export function computeBurnStage(hpRatio: number): BurnStage {
  if (hpRatio >= 0.82) return 0;
  if (hpRatio >= 0.65) return 1;
  if (hpRatio >= 0.45) return 2;
  if (hpRatio >= 0.22) return 3;
  return 4;
}

export function getProgressiveFireSpec(hpRatio: number): ProgressiveFireSpec {
  const clamped = Math.max(0, Math.min(1, hpRatio));
  const stage = computeBurnStage(clamped);
  if (stage === 0) {
    return {
      stage: 0,
      intensity: 0,
      emitInterval: 99,
      flameCount: 0,
      smokeCount: 0,
      emberCount: 0,
      flameScale: 0,
      rigScale: 0,
      labelTh: 'ปกติ',
    };
  }
  const intensity = Math.max(0.12, Math.min(1, (0.82 - clamped) / 0.78));
  if (stage === 1) {
    return {
      stage: 1,
      intensity,
      emitInterval: 0.68,
      flameCount: 1,
      smokeCount: 1,
      emberCount: 2,
      flameScale: 0.34,
      rigScale: 0.35 + intensity * 0.35,
      labelTh: 'ไฟไหม้เล็กน้อย',
    };
  }
  if (stage === 2) {
    return {
      stage: 2,
      intensity,
      emitInterval: 0.44,
      flameCount: 2,
      smokeCount: 1,
      emberCount: 4,
      flameScale: 0.58,
      rigScale: 0.62 + intensity * 0.4,
      labelTh: 'ไฟลุกปานกลาง',
    };
  }
  if (stage === 3) {
    return {
      stage: 3,
      intensity,
      emitInterval: 0.27,
      flameCount: 3,
      smokeCount: 2,
      emberCount: 6,
      flameScale: 0.86,
      rigScale: 0.95 + intensity * 0.45,
      labelTh: 'ไฟไหม้รุนแรง',
    };
  }
  return {
    stage: 4,
    intensity,
    emitInterval: 0.16,
    flameCount: 4,
    smokeCount: 3,
    emberCount: 10,
    flameScale: 1.18,
    rigScale: 1.32 + intensity * 0.42,
    labelTh: 'วิกฤตใกล้ระเบิด',
  };
}

export type ExplosionTier = 'small' | 'medium' | 'large' | 'massive' | 'nuclear';

export interface ExplosionTierSpec {
  tier: ExplosionTier;
  scale: number;
  sparkCount: number;
  sparkSpeed: number;
  flameCount: number;
  fireballCount: number;
  smokeCount: number;
  shardCount: number;
  blastPower: number;
  shockwaveRadius: number;
  flashScale: number;
  decalRadius: number;
  lightIntensity: number;
  lightDistance: number;
  persistentFireDuration: number;
  persistentFireRadius: number;
  allowFireSpread: boolean;
}

export function getExplosionTierSpec(tier: ExplosionTier): ExplosionTierSpec {
  switch (tier) {
    case 'small':
      return {
        tier,
        scale: 0.62,
        sparkCount: 16,
        sparkSpeed: 4.4,
        flameCount: 3,
        fireballCount: 2,
        smokeCount: 2,
        shardCount: 4,
        blastPower: 4.2,
        shockwaveRadius: 1.15,
        flashScale: 1.15,
        decalRadius: 0.9,
        lightIntensity: 4.5,
        lightDistance: 6.5,
        persistentFireDuration: 0,
        persistentFireRadius: 0,
        allowFireSpread: false,
      };
    case 'medium':
      return {
        tier,
        scale: 1.0,
        sparkCount: 34,
        sparkSpeed: 6.8,
        flameCount: 6,
        fireballCount: 7,
        smokeCount: 6,
        shardCount: 14,
        blastPower: 6.4,
        shockwaveRadius: 2.35,
        flashScale: 2.25,
        decalRadius: 1.85,
        lightIntensity: 9.5,
        lightDistance: 11.5,
        persistentFireDuration: 15,
        persistentFireRadius: 0.72,
        allowFireSpread: false,
      };
    case 'large':
      return {
        tier,
        scale: 1.45,
        sparkCount: 56,
        sparkSpeed: 9.2,
        flameCount: 10,
        fireballCount: 13,
        smokeCount: 11,
        shardCount: 24,
        blastPower: 8.6,
        shockwaveRadius: 3.8,
        flashScale: 3.6,
        decalRadius: 2.85,
        lightIntensity: 15.0,
        lightDistance: 16.5,
        persistentFireDuration: 24,
        persistentFireRadius: 1.25,
        allowFireSpread: true,
      };
    case 'massive':
      return {
        tier,
        scale: 1.95,
        sparkCount: 84,
        sparkSpeed: 12.6,
        flameCount: 14,
        fireballCount: 18,
        smokeCount: 15,
        shardCount: 30,
        blastPower: 11.0,
        shockwaveRadius: 5.6,
        flashScale: 5.8,
        decalRadius: 4.6,
        lightIntensity: 22.0,
        lightDistance: 22.0,
        persistentFireDuration: 28,
        persistentFireRadius: 1.75,
        allowFireSpread: true,
      };
    case 'nuclear':
    default:
      return {
        tier: 'nuclear',
        scale: 2.6,
        sparkCount: 112,
        sparkSpeed: 16.0,
        flameCount: 20,
        fireballCount: 24,
        smokeCount: 20,
        shardCount: 38,
        blastPower: 13.5,
        shockwaveRadius: 9.5,
        flashScale: 9.2,
        decalRadius: 6.8,
        lightIntensity: 36.0,
        lightDistance: 34.0,
        persistentFireDuration: 34,
        persistentFireRadius: 2.4,
        allowFireSpread: true,
      };
  }
}

export interface WindVector {
  x: number;
  z: number;
  speed: number;
}

/**
 * Computes smoothly animated battlefield wind vector based on elapsed time and weather intensity.
 * Drives volumetric smoke drift, leaning flames, and drifting sparks/ash.
 */
export function computeWindVector(timeSec: number, weatherStrength = 1.0): WindVector {
  const baseAngle = 0.58 + Math.sin(timeSec * 0.14) * 0.34;
  const gust = 0.72 + Math.sin(timeSec * 0.62) * 0.24 + Math.cos(timeSec * 1.45) * 0.12;
  const speed = Math.max(0.25, gust * weatherStrength * 1.35);
  return {
    x: Math.cos(baseAngle) * speed,
    z: Math.sin(baseAngle) * speed,
    speed,
  };
}

export type WreckageKind = 'vehicle' | 'mech' | 'aircraft' | 'wall' | 'tower' | 'building';

interface ActiveBeam {
  group: THREE.Group;
  age: number;
  life: number;
  baseScale: number;
}

interface ActiveRibbon {
  headMesh: THREE.Mesh;
  ribbonMesh: THREE.Mesh;
  ribbonPositions: Float32Array;
  history: THREE.Vector3[];
  start: THREE.Vector3;
  end: THREE.Vector3;
  arcHeight: number;
  age: number;
  duration: number;
  colorHex: number;
  weaponType: WeaponType;
  isMissile: boolean;
  splashRadius: number;
  impacted: boolean;
  fadeAge: number;
  fadeLife: number;
}

interface ActiveDecal {
  mesh: THREE.Mesh;
  age: number;
  maxAge: number;
  baseOpacity: number;
}

interface ActiveBlastFlash {
  mesh: THREE.Mesh;
  age: number;
  life: number;
  startScale: number;
  endScale: number;
}

interface ActiveShockwave {
  mesh: THREE.Mesh;
  age: number;
  life: number;
  startRadius: number;
  endRadius: number;
  baseOpacity: number;
  riseSpeed: number;
}

interface PooledDynamicLight {
  light: THREE.PointLight;
  active: boolean;
  age: number;
  life: number;
  peakIntensity: number;
  flicker: boolean;
  seed: number;
}

interface PersistentFireZone {
  x: number;
  z: number;
  radius: number;
  age: number;
  duration: number;
  baseIntensity: number;
  emitTimer: number;
  spreadTimer: number;
  allowSpread: boolean;
  generation: number;
  glowMesh: THREE.Mesh;
  seed: number;
}

interface BattlefieldWreckage {
  group: THREE.Group;
  x: number;
  z: number;
  age: number;
  maxAge: number;
  baseY: number;
  emberMaterials: THREE.MeshStandardMaterial[];
}

interface ActiveTacticalEffect {
  group: THREE.Group;
  kind: 'nuclear_mushroom' | 'shield_dome' | 'scan_ring' | 'beam_pillar';
  age: number;
  life: number;
  radius: number;
  shockRing?: THREE.Mesh;
  dustRing?: THREE.Mesh;
  stemMesh?: THREE.Mesh;
  capMesh?: THREE.Mesh;
  crownMesh?: THREE.Mesh;
  domeMesh?: THREE.Mesh;
  scanDisc?: THREE.Mesh;
}

type FluidPuffKind = 'fireball' | 'flame' | 'damage_smoke' | 'ember_smoke' | 'shock_mist';

interface ActiveFluidPuff {
  mesh: THREE.Mesh;
  active: boolean;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  age: number;
  life: number;
  startScale: number;
  endScale: number;
  rotSpeed: number;
  kind: FluidPuffKind;
  seed: number;
}

const MAX_NIAGARA_PARTICLES = 840;
const MAX_CHAOS_SHARDS = 320;
const MAX_FLUID_PUFFS = 320;
const MAX_DECALS = 112;
const MAX_DYNAMIC_LIGHTS = 6;
const MAX_PERSISTENT_FIRES = 22;
const MAX_WRECKAGE = 26;
const RIBBON_SEGMENTS = 12;

const _dummy = new THREE.Object3D();
const _color = new THREE.Color();
const _tmpA = new THREE.Vector3();
const _tmpB = new THREE.Vector3();
const _tmpDir = new THREE.Vector3();
const _tmpSide = new THREE.Vector3();
const _up = new THREE.Vector3(0, 1, 0);

function createScorchDecalTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const cx = size * 0.5;
  const cy = size * 0.5;

  const grad = ctx.createRadialGradient(cx, cy, 8, cx, cy, cx);
  grad.addColorStop(0.0, 'rgba(8, 6, 6, 0.94)');
  grad.addColorStop(0.32, 'rgba(20, 14, 12, 0.82)');
  grad.addColorStop(0.62, 'rgba(32, 22, 16, 0.42)');
  grad.addColorStop(1.0, 'rgba(0, 0, 0, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = 'rgba(12, 10, 10, 0.65)';
  for (let i = 0; i < 22; i++) {
    const ang = (i / 22) * Math.PI * 2 + (i % 3) * 0.12;
    const r0 = 14 + (i % 4) * 5;
    const r1 = 68 + (i % 5) * 11;
    ctx.lineWidth = 2 + (i % 3);
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(ang) * r0, cy + Math.sin(ang) * r0);
    ctx.lineTo(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1);
    ctx.stroke();
  }

  const ember = ctx.createRadialGradient(cx, cy, 2, cx, cy, 42);
  ember.addColorStop(0.0, 'rgba(255, 145, 42, 0.45)');
  ember.addColorStop(0.5, 'rgba(195, 62, 16, 0.22)');
  ember.addColorStop(1.0, 'rgba(0, 0, 0, 0.0)');
  ctx.fillStyle = ember;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createBulletDecalTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const cx = 64;
  const cy = 64;

  const grad = ctx.createRadialGradient(cx, cy, 3, cx, cy, 56);
  grad.addColorStop(0.0, 'rgba(10, 12, 18, 0.88)');
  grad.addColorStop(0.45, 'rgba(26, 20, 18, 0.5)');
  grad.addColorStop(1.0, 'rgba(0, 0, 0, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createSmokePuffTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, size, size);
  const lobes: Array<[number, number, number, number]> = [
    [64, 64, 50, 0.76],
    [46, 56, 34, 0.54],
    [82, 58, 32, 0.52],
    [58, 80, 34, 0.48],
    [72, 44, 30, 0.44],
  ];
  for (const [lx, ly, lr, alpha] of lobes) {
    const g = ctx.createRadialGradient(lx, ly, 4, lx, ly, lr);
    g.addColorStop(0, `rgba(255,255,255,${alpha})`);
    g.addColorStop(0.55, `rgba(220,225,235,${alpha * 0.55})`);
    g.addColorStop(1, 'rgba(200,205,215,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(lx, ly, lr, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Procedural roaring flame tongue sprite texture with white-hot core, orange body, and flickering crimson tips.
 */
export function createFlameSpriteTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, size, size);

  // Outer glowing crimson-orange halo
  const outer = ctx.createRadialGradient(64, 80, 6, 64, 68, 56);
  outer.addColorStop(0.0, 'rgba(255, 245, 190, 0.98)');
  outer.addColorStop(0.28, 'rgba(255, 165, 32, 0.92)');
  outer.addColorStop(0.62, 'rgba(235, 68, 14, 0.58)');
  outer.addColorStop(1.0, 'rgba(120, 12, 0, 0.0)');
  ctx.fillStyle = outer;
  ctx.beginPath();
  ctx.ellipse(64, 72, 42, 52, 0, 0, Math.PI * 2);
  ctx.fill();

  // Rising teardrop flame tongues
  const tongues: Array<[number, number, number, number, string]> = [
    [64, 54, 24, 44, 'rgba(255, 190, 48, 0.85)'],
    [50, 64, 15, 32, 'rgba(255, 120, 20, 0.72)'],
    [79, 62, 14, 30, 'rgba(255, 108, 18, 0.72)'],
    [64, 82, 16, 26, 'rgba(255, 255, 225, 0.96)'],
  ];
  for (const [tx, ty, rx, ry, col] of tongues) {
    const g = ctx.createRadialGradient(tx, ty + ry * 0.25, 2, tx, ty, Math.max(rx, ry));
    g.addColorStop(0.0, col);
    g.addColorStop(0.65, 'rgba(255, 92, 14, 0.32)');
    g.addColorStop(1.0, 'rgba(255, 40, 0, 0.0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(tx, ty, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Unified AAA Combat VFX Pipeline for WebGL/Three.js:
 * - Niagara System (Pooled InstancedMesh Sparks, Embers, Plasma Droplets)
 * - Niagara Beam (Multi-layer Core + Plasma Sheath + Electric Arc)
 * - Niagara Ribbon (Live 3D Tapered Trails for Missiles, Shells, Plasma Bolts)
 * - Progressive Unit/Building Burning Fire System (Stages 1..4: Light -> Moderate -> Heavy -> Critical Inferno)
 * - Hit Ignition Bursts (Immediate flames & sparks on weapon impact)
 * - Multi-stage Cinematic Explosions (Flash core + Multi-wave fireballs + Mushroom smoke + Chaos Fracture + Scorch Decals)
 */
export class CinematicVfxSystem {
  readonly root = new THREE.Group();
  private readonly beamGroup = new THREE.Group();
  private readonly ribbonGroup = new THREE.Group();
  private readonly decalGroup = new THREE.Group();
  private readonly fluidGroup = new THREE.Group();
  private readonly flashGroup = new THREE.Group();
  private readonly shockwaveGroup = new THREE.Group();
  private readonly wreckageGroup = new THREE.Group();
  private readonly fireGlowGroup = new THREE.Group();
  private readonly lightGroup = new THREE.Group();

  // 1. Niagara Particle System Pool
  private readonly particleMesh: THREE.InstancedMesh;
  private readonly pActive = new Uint8Array(MAX_NIAGARA_PARTICLES);
  private readonly px = new Float32Array(MAX_NIAGARA_PARTICLES);
  private readonly py = new Float32Array(MAX_NIAGARA_PARTICLES);
  private readonly pz = new Float32Array(MAX_NIAGARA_PARTICLES);
  private readonly pvx = new Float32Array(MAX_NIAGARA_PARTICLES);
  private readonly pvy = new Float32Array(MAX_NIAGARA_PARTICLES);
  private readonly pvz = new Float32Array(MAX_NIAGARA_PARTICLES);
  private readonly pAge = new Float32Array(MAX_NIAGARA_PARTICLES);
  private readonly pLife = new Float32Array(MAX_NIAGARA_PARTICLES);
  private readonly pSize = new Float32Array(MAX_NIAGARA_PARTICLES);
  private readonly pGravity = new Float32Array(MAX_NIAGARA_PARTICLES);
  private particleCursor = 0;

  // 2. Chaos Physics Fracture Debris Pool
  private readonly chaosMesh: THREE.InstancedMesh;
  private readonly cActive = new Uint8Array(MAX_CHAOS_SHARDS);
  private readonly cx = new Float32Array(MAX_CHAOS_SHARDS);
  private readonly cy = new Float32Array(MAX_CHAOS_SHARDS);
  private readonly cz = new Float32Array(MAX_CHAOS_SHARDS);
  private readonly cvx = new Float32Array(MAX_CHAOS_SHARDS);
  private readonly cvy = new Float32Array(MAX_CHAOS_SHARDS);
  private readonly cvz = new Float32Array(MAX_CHAOS_SHARDS);
  private readonly crx = new Float32Array(MAX_CHAOS_SHARDS);
  private readonly cry = new Float32Array(MAX_CHAOS_SHARDS);
  private readonly crz = new Float32Array(MAX_CHAOS_SHARDS);
  private readonly cvrx = new Float32Array(MAX_CHAOS_SHARDS);
  private readonly cvry = new Float32Array(MAX_CHAOS_SHARDS);
  private readonly cvrz = new Float32Array(MAX_CHAOS_SHARDS);
  private readonly cAge = new Float32Array(MAX_CHAOS_SHARDS);
  private readonly cLife = new Float32Array(MAX_CHAOS_SHARDS);
  private readonly cScale = new Float32Array(MAX_CHAOS_SHARDS);
  private chaosCursor = 0;

  // 3. Niagara Fluids Volumetric Smoke, Flames & Fireballs Pool
  private readonly fluidPuffs: ActiveFluidPuff[] = [];
  private readonly smokeTex: THREE.CanvasTexture;
  readonly flameTex: THREE.CanvasTexture;
  private readonly fluidGeo: THREE.PlaneGeometry;
  private fluidCursor = 0;

  // 4. Explosion Incandescent Flash Spheres & Shockwave Rings
  private readonly blastFlashes: ActiveBlastFlash[] = [];
  private readonly flashGeo: THREE.SphereGeometry;
  private readonly shockwaves: ActiveShockwave[] = [];
  private readonly shockwaveGeo: THREE.RingGeometry;

  // 5. Pooled Dynamic Explosion & Fire Lighting (capped at 6 PointLights for crisp 60 FPS)
  private readonly dynamicLights: PooledDynamicLight[] = [];
  private lightCursor = 0;

  // 6. Persistent Battlefield Fires & Charred Destruction Wreckage
  private readonly persistentFires: PersistentFireZone[] = [];
  private readonly wreckageList: BattlefieldWreckage[] = [];
  private readonly fireGlowGeo: THREE.CircleGeometry;
  private readonly sharedCharredMat: THREE.MeshStandardMaterial;
  private readonly sharedRubbleMat: THREE.MeshStandardMaterial;
  private readonly sharedRubbleGeo: THREE.BoxGeometry;
  private readonly sharedHullGeo: THREE.BoxGeometry;
  private readonly sharedBarrelGeo: THREE.CylinderGeometry;

  // 7. Niagara Beams, Ribbons, Decals & Tactical 3D VFX
  private readonly beams: ActiveBeam[] = [];
  private readonly ribbons: ActiveRibbon[] = [];
  private readonly decals: ActiveDecal[] = [];
  private readonly tacticalEffects: ActiveTacticalEffect[] = [];
  private readonly tacticalGroup = new THREE.Group();
  private readonly scorchTex: THREE.CanvasTexture;
  private readonly bulletTex: THREE.CanvasTexture;
  private readonly decalGeo: THREE.PlaneGeometry;

  private settings: GameSettings;

  constructor(settings: GameSettings) {
    this.settings = settings;
    this.root.add(this.decalGroup);
    this.root.add(this.fireGlowGroup);
    this.root.add(this.wreckageGroup);
    this.root.add(this.beamGroup);
    this.root.add(this.ribbonGroup);
    this.root.add(this.fluidGroup);
    this.root.add(this.flashGroup);
    this.root.add(this.shockwaveGroup);
    this.root.add(this.tacticalGroup);
    this.root.add(this.lightGroup);

    // Pooled Dynamic PointLights for explosions & roaring fires (shadow-free for peak WebGL framerate)
    for (let i = 0; i < MAX_DYNAMIC_LIGHTS; i++) {
      const light = new THREE.PointLight(0xff8c2b, 0, 12, 2);
      light.castShadow = false;
      light.visible = false;
      light.position.set(0, -100, 0);
      this.lightGroup.add(light);
      this.dynamicLights.push({
        light,
        active: false,
        age: 0,
        life: 0.4,
        peakIntensity: 0,
        flicker: false,
        seed: i * 1.73,
      });
    }

    // Shared geometries & materials for shockwaves, fire reflections, and persistent wreckage
    this.shockwaveGeo = new THREE.RingGeometry(0.74, 1.0, 36);
    this.shockwaveGeo.rotateX(-Math.PI / 2);

    this.fireGlowGeo = new THREE.CircleGeometry(1.0, 22);
    this.fireGlowGeo.rotateX(-Math.PI / 2);

    this.sharedCharredMat = new THREE.MeshStandardMaterial({
      color: 0x1b1e24,
      roughness: 0.92,
      metalness: 0.35,
      flatShading: true,
    });
    this.sharedRubbleMat = new THREE.MeshStandardMaterial({
      color: 0x262a33,
      roughness: 0.95,
      metalness: 0.18,
      flatShading: true,
    });
    this.sharedRubbleGeo = new THREE.BoxGeometry(0.45, 0.28, 0.38);
    this.sharedHullGeo = new THREE.BoxGeometry(0.85, 0.32, 1.05);
    this.sharedBarrelGeo = new THREE.CylinderGeometry(0.055, 0.065, 0.85, 6);

    // Niagara Particle InstancedMesh (additive glowing sparks/embers)
    const sparkGeo = new THREE.OctahedronGeometry(0.085, 0);
    const sparkMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.96,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
    });
    this.particleMesh = new THREE.InstancedMesh(sparkGeo, sparkMat, MAX_NIAGARA_PARTICLES);
    this.particleMesh.frustumCulled = false;
    this.particleMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    _dummy.position.set(0, -100, 0);
    _dummy.scale.set(0.0001, 0.0001, 0.0001);
    _dummy.updateMatrix();
    for (let i = 0; i < MAX_NIAGARA_PARTICLES; i++) {
      this.particleMesh.setMatrixAt(i, _dummy.matrix);
      this.particleMesh.setColorAt(i, _color.setHex(0x38bdf8));
    }
    this.particleMesh.instanceMatrix.needsUpdate = true;
    if (this.particleMesh.instanceColor) this.particleMesh.instanceColor.needsUpdate = true;
    this.root.add(this.particleMesh);

    // Chaos Physics Fractured Hull Shards InstancedMesh
    const shardGeo = new THREE.DodecahedronGeometry(0.145, 0);
    const shardMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.42,
      metalness: 0.8,
      flatShading: true,
    });
    this.chaosMesh = new THREE.InstancedMesh(shardGeo, shardMat, MAX_CHAOS_SHARDS);
    this.chaosMesh.frustumCulled = false;
    this.chaosMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    for (let i = 0; i < MAX_CHAOS_SHARDS; i++) {
      this.chaosMesh.setMatrixAt(i, _dummy.matrix);
      this.chaosMesh.setColorAt(i, _color.setHex(0x283244));
    }
    this.chaosMesh.instanceMatrix.needsUpdate = true;
    if (this.chaosMesh.instanceColor) this.chaosMesh.instanceColor.needsUpdate = true;
    this.root.add(this.chaosMesh);

    // Niagara Fluids volumetric smoke, flames & fireball sprite pool
    this.smokeTex = createSmokePuffTexture();
    this.flameTex = createFlameSpriteTexture();
    this.fluidGeo = new THREE.PlaneGeometry(1, 1);
    for (let i = 0; i < MAX_FLUID_PUFFS; i++) {
      const mat = new THREE.MeshBasicMaterial({
        map: this.smokeTex,
        color: 0x22262e,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(this.fluidGeo, mat);
      mesh.visible = false;
      mesh.renderOrder = 14;
      this.fluidGroup.add(mesh);
      this.fluidPuffs.push({
        mesh,
        active: false,
        x: 0,
        y: 0,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        age: 0,
        life: 1,
        startScale: 0.4,
        endScale: 1.5,
        rotSpeed: 0.5,
        kind: 'damage_smoke',
        seed: Math.random() * 10,
      });
    }

    this.flashGeo = new THREE.SphereGeometry(0.55, 14, 12);

    // Decal shared textures & plane geometry
    this.scorchTex = createScorchDecalTexture();
    this.bulletTex = createBulletDecalTexture();
    this.decalGeo = new THREE.PlaneGeometry(1, 1);
    this.decalGeo.rotateX(-Math.PI / 2);
  }

  updateSettings(settings: GameSettings): void {
    this.settings = settings;
    const glowScale = Math.max(0.25, Math.min(1.25, settings.vfxGlowScale ?? 0.65));
    mpcUniforms.uEnergyIntensity.value = Math.max(0.12, settings.mpcEnergyIntensity * glowScale * 0.45);
    if (!settings.decalsEnabled && this.decals.length > 0) {
      this.clearDecals();
    }
  }

  clearMapDecals(): void {
    this.clearDecals();
    this.clearBattlefieldResidue();
  }

  /** Clears persistent fires, charred wreckage, shockwaves, and dynamic lights on match reset. */
  clearBattlefieldResidue(): void {
    for (const f of this.persistentFires) {
      this.fireGlowGroup.remove(f.glowMesh);
      (f.glowMesh.material as THREE.Material).dispose();
    }
    this.persistentFires.length = 0;

    for (const w of this.wreckageList) {
      this.wreckageGroup.remove(w.group);
      for (const m of w.emberMaterials) m.dispose();
    }
    this.wreckageList.length = 0;

    for (const sw of this.shockwaves) {
      this.shockwaveGroup.remove(sw.mesh);
      (sw.mesh.material as THREE.Material).dispose();
    }
    this.shockwaves.length = 0;

    for (const dl of this.dynamicLights) {
      dl.active = false;
      dl.light.intensity = 0;
      dl.light.visible = false;
    }
  }

  private clearDecals(): void {
    for (const d of this.decals) {
      this.decalGroup.remove(d.mesh);
      (d.mesh.material as THREE.Material).dispose();
    }
    this.decals.length = 0;
  }

  /** Triggers a pooled dynamic PointLight for realistic explosion illumination and fire reflections. */
  triggerDynamicLight(
    x: number,
    y: number,
    z: number,
    colorHex: number,
    peakIntensity: number,
    distance: number,
    lifeSec: number,
    flicker = false,
  ): void {
    const slot = this.dynamicLights[this.lightCursor];
    this.lightCursor = (this.lightCursor + 1) % MAX_DYNAMIC_LIGHTS;
    slot.active = true;
    slot.age = 0;
    slot.life = Math.max(0.12, lifeSec);
    slot.peakIntensity = peakIntensity;
    slot.flicker = flicker;
    slot.light.color.setHex(colorHex);
    slot.light.distance = distance;
    slot.light.position.set(x, y, z);
    slot.light.intensity = peakIntensity;
    slot.light.visible = true;
  }

  /** Spawns an expanding ground shockwave distortion or dust blast ring. */
  spawnShockwaveRing(
    x: number,
    y: number,
    z: number,
    startRadius: number,
    endRadius: number,
    colorHex: number,
    lifeSec = 0.55,
    baseOpacity = 0.72,
    riseSpeed = 0.15,
  ): void {
    const mat = new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: baseOpacity,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
    });
    const mesh = new THREE.Mesh(this.shockwaveGeo, mat);
    mesh.position.set(x, y, z);
    mesh.scale.set(startRadius, 1, startRadius);
    mesh.renderOrder = 15;
    this.shockwaveGroup.add(mesh);
    this.shockwaves.push({
      mesh,
      age: 0,
      life: lifeSec,
      startRadius,
      endRadius,
      baseOpacity,
      riseSpeed,
    });
  }

  /**
   * Spawns a persistent battlefield fire zone that burns with animated flames, black & grey volumetric smoke,
   * flying embers, ground fire reflection glow, gradual decay, and probabilistic fire spread.
   */
  spawnPersistentFire(
    x: number,
    z: number,
    radius = 0.9,
    durationSec = 18,
    baseIntensity = 1.0,
    allowSpread = true,
    generation = 0,
  ): void {
    if (!this.settings.niagaraFluidsEnabled) return;
    // Prevent stacking identical fires right on top of each other
    for (const existing of this.persistentFires) {
      const dx = existing.x - x;
      const dz = existing.z - z;
      if (dx * dx + dz * dz < 0.75) {
        existing.age = Math.max(0, existing.age - 4.0);
        existing.baseIntensity = Math.min(1.25, Math.max(existing.baseIntensity, baseIntensity));
        return;
      }
    }

    while (this.persistentFires.length >= MAX_PERSISTENT_FIRES) {
      const oldest = this.persistentFires.shift();
      if (oldest) {
        this.fireGlowGroup.remove(oldest.glowMesh);
        (oldest.glowMesh.material as THREE.Material).dispose();
      }
    }

    const glowMat = new THREE.MeshBasicMaterial({
      color: 0xff6e1a,
      transparent: true,
      opacity: 0.34,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    const glowMesh = new THREE.Mesh(this.fireGlowGeo, glowMat);
    glowMesh.position.set(x, 0.045, z);
    glowMesh.scale.setScalar(Math.max(0.7, radius * 1.45));
    glowMesh.renderOrder = 4;
    this.fireGlowGroup.add(glowMesh);

    this.persistentFires.push({
      x,
      z,
      radius,
      age: 0,
      duration: Math.max(6, durationSec),
      baseIntensity,
      emitTimer: 0,
      spreadTimer: 3.2 + Math.random() * 2.5,
      allowSpread: allowSpread && generation < 2,
      generation,
      glowMesh,
      seed: Math.random() * 20,
    });

    // Flickering warm firelight illuminating nearby armor & structures
    this.triggerDynamicLight(
      x,
      0.85,
      z,
      0xff7b24,
      5.5 * baseIntensity,
      8.5 + radius * 2.5,
      Math.min(7.5, durationSec * 0.45),
      true,
    );
  }

  /**
   * Chaos Destruction Persistent Wreckage:
   * Spawns charred smoking vehicle hulks, collapsed wall slabs, toppled defense towers,
   * or ruined military building foundations that remain on the battlefield after destruction.
   */
  spawnDestructionWreckage(
    x: number,
    z: number,
    kind: WreckageKind,
    scale = 1.0,
    accentColorHex = 0xff7a18,
  ): void {
    if (!this.settings.chaosPhysicsEnabled) return;

    while (this.wreckageList.length >= MAX_WRECKAGE) {
      const oldest = this.wreckageList.shift();
      if (oldest) {
        this.wreckageGroup.remove(oldest.group);
        for (const m of oldest.emberMaterials) m.dispose();
      }
    }

    const group = new THREE.Group();
    group.position.set(x, 0.02, z);
    group.rotation.y = Math.random() * Math.PI * 2;
    const emberMaterials: THREE.MeshStandardMaterial[] = [];

    const makeEmberMat = () => {
      const m = new THREE.MeshStandardMaterial({
        color: 0x2a140d,
        emissive: new THREE.Color(0xff5a12),
        emissiveIntensity: 1.55,
        roughness: 0.78,
        metalness: 0.25,
      });
      emberMaterials.push(m);
      return m;
    };

    if (kind === 'wall') {
      // Collapsed broken concrete/armor barrier segments
      for (let i = 0; i < 4; i++) {
        const slab = new THREE.Mesh(this.sharedRubbleGeo, this.sharedRubbleMat);
        const ang = (i / 4) * Math.PI * 2 + Math.random() * 0.4;
        slab.position.set(Math.cos(ang) * 0.26 * scale, 0.11, Math.sin(ang) * 0.26 * scale);
        slab.rotation.set((Math.random() - 0.5) * 0.7, Math.random() * Math.PI, (Math.random() - 0.5) * 0.8);
        slab.scale.set(0.75 * scale, 0.7 + Math.random() * 0.5, 0.75 * scale);
        group.add(slab);
      }
      const coreGlow = new THREE.Mesh(this.sharedRubbleGeo, makeEmberMat());
      coreGlow.scale.set(0.45 * scale, 0.2, 0.45 * scale);
      coreGlow.position.y = 0.08;
      group.add(coreGlow);
    } else if (kind === 'building' || kind === 'tower') {
      // Collapsed military structure foundation + shattered perimeter walls + glowing burning interior
      const count = kind === 'building' ? 7 : 5;
      const spread = kind === 'building' ? 0.68 * scale : 0.42 * scale;
      for (let i = 0; i < count; i++) {
        const chunk = new THREE.Mesh(
          i % 2 === 0 ? this.sharedRubbleGeo : this.sharedHullGeo,
          i % 3 === 0 ? this.sharedCharredMat : this.sharedRubbleMat,
        );
        const ang = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.35;
        const dist = (0.35 + Math.random() * 0.65) * spread;
        chunk.position.set(Math.cos(ang) * dist, 0.14 + Math.random() * 0.14, Math.sin(ang) * dist);
        chunk.rotation.set(
          (Math.random() - 0.5) * 0.85,
          Math.random() * Math.PI * 2,
          (Math.random() - 0.5) * 0.85,
        );
        const s = (0.65 + Math.random() * 0.65) * scale;
        chunk.scale.set(s * 0.85, s * 0.72, s * 0.85);
        group.add(chunk);
      }
      if (kind === 'tower') {
        const fallenPylon = new THREE.Mesh(this.sharedBarrelGeo, this.sharedCharredMat);
        fallenPylon.position.set(0.25 * scale, 0.14, 0.1 * scale);
        fallenPylon.rotation.set(Math.PI * 0.46, 0.3, 0.4);
        fallenPylon.scale.setScalar(1.25 * scale);
        group.add(fallenPylon);
      }
      // Burning building interior ember core
      const interior = new THREE.Mesh(this.sharedHullGeo, makeEmberMat());
      interior.scale.set(0.72 * scale, 0.22, 0.72 * scale);
      interior.position.y = 0.08;
      group.add(interior);
    } else {
      // Charred armored vehicle / mech / crashed aircraft hull + broken tilted gun barrel
      const hull = new THREE.Mesh(this.sharedHullGeo, this.sharedCharredMat);
      hull.position.set(0, 0.13 * scale, 0);
      hull.rotation.set((Math.random() - 0.5) * 0.22, 0, (Math.random() - 0.5) * 0.34);
      hull.scale.setScalar(0.88 * scale);
      group.add(hull);

      const emberCrack = new THREE.Mesh(this.sharedRubbleGeo, makeEmberMat());
      emberCrack.position.set(0, 0.22 * scale, 0);
      emberCrack.scale.set(0.68 * scale, 0.3, 0.68 * scale);
      group.add(emberCrack);

      const brokenBarrel = new THREE.Mesh(this.sharedBarrelGeo, this.sharedRubbleMat);
      brokenBarrel.position.set(0.22 * scale, 0.2 * scale, 0.15 * scale);
      brokenBarrel.rotation.set(Math.PI * 0.42, 0.4, (Math.random() - 0.5) * 0.6);
      brokenBarrel.scale.setScalar(0.85 * scale);
      group.add(brokenBarrel);
    }

    this.wreckageGroup.add(group);
    this.wreckageList.push({
      group,
      x,
      z,
      age: 0,
      maxAge: kind === 'building' ? 40 : 28,
      baseY: 0.02,
      emberMaterials,
    });

    // Pair wreckage with persistent burning fire & smoke
    this.spawnPersistentFire(
      x,
      z,
      kind === 'building' ? 1.35 * scale : 0.78 * scale,
      kind === 'building' ? 24 : 15,
      kind === 'building' ? 1.15 : 0.85,
      kind === 'building' || kind === 'tower',
      0,
    );
    this.spawnChaosFracture(
      x,
      z,
      kind === 'building' ? 22 : kind === 'wall' ? 14 : 12,
      accentColorHex,
      kind === 'building' ? 8.8 : 6.2,
    );
  }

  /** Niagara System: Emit burst of glowing sparks, embers, or plasma droplets */
  emitParticles(
    x: number,
    y: number,
    z: number,
    baseCount: number,
    colorHex: number,
    speed = 4.2,
    gravity = -9.5,
    sizeScale = 1.0,
    lifeSec = 0.48,
  ): void {
    const count = Math.max(1, Math.round(baseCount * this.settings.particleDensity));
    _color.setHex(colorHex);
    for (let n = 0; n < count; n++) {
      const idx = this.particleCursor;
      this.particleCursor = (this.particleCursor + 1) % MAX_NIAGARA_PARTICLES;

      const theta = Math.random() * Math.PI * 2;
      const elev = (Math.random() * 0.85 + 0.15) * (Math.PI * 0.48);
      const spd = speed * (0.45 + Math.random() * 0.85);

      this.pActive[idx] = 1;
      this.px[idx] = x + (Math.random() - 0.5) * 0.22;
      this.py[idx] = y + (Math.random() - 0.5) * 0.14;
      this.pz[idx] = z + (Math.random() - 0.5) * 0.22;
      this.pvx[idx] = Math.cos(theta) * Math.cos(elev) * spd;
      this.pvy[idx] = Math.sin(elev) * spd;
      this.pvz[idx] = Math.sin(theta) * Math.cos(elev) * spd;
      this.pAge[idx] = 0;
      this.pLife[idx] = lifeSec * (0.65 + Math.random() * 0.6);
      this.pSize[idx] = sizeScale * (0.65 + Math.random() * 0.75);
      this.pGravity[idx] = gravity;
      this.particleMesh.setColorAt(idx, _color);
    }
    if (this.particleMesh.instanceColor) {
      this.particleMesh.instanceColor.needsUpdate = true;
    }
  }

  /** Spawns a short-lived blinding incandescent explosion core sphere */
  private spawnBlastFlash(x: number, y: number, z: number, colorHex: number, endScale: number, life: number): void {
    const mat = new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.96,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
    });
    const mesh = new THREE.Mesh(this.flashGeo, mat);
    mesh.position.set(x, y, z);
    mesh.scale.setScalar(0.28);
    mesh.renderOrder = 16;
    this.flashGroup.add(mesh);
    this.blastFlashes.push({
      mesh,
      age: 0,
      life,
      startScale: 0.28,
      endScale,
    });
  }

  /** Niagara Beam: Multi-layer core + plasma sheath + jagged electric arc */
  spawnNiagaraBeam(
    fromX: number,
    fromY: number,
    fromZ: number,
    toX: number,
    toY: number,
    toZ: number,
    colorHex: number,
    width = 0.065,
    duration = 0.24,
    withElectricArc = true,
  ): void {
    const start = new THREE.Vector3(fromX, fromY, fromZ);
    const end = new THREE.Vector3(toX, toY, toZ);
    const dir = end.clone().sub(start);
    const len = Math.max(0.15, dir.length());

    const group = new THREE.Group();

    const coreGeo = new THREE.CylinderGeometry(width * 0.45, width * 0.45, len, 6);
    coreGeo.rotateX(Math.PI / 2);
    const coreMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.98,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
    });
    const core = new THREE.Mesh(coreGeo, coreMat);
    core.position.copy(start).addScaledVector(dir, 0.5);
    core.lookAt(end);
    group.add(core);

    const sheathGeo = new THREE.CylinderGeometry(width * 1.55, width * 1.15, len, 8);
    sheathGeo.rotateX(Math.PI / 2);
    const sheathMat = new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
    });
    const sheath = new THREE.Mesh(sheathGeo, sheathMat);
    sheath.position.copy(core.position);
    sheath.lookAt(end);
    group.add(sheath);

    if (withElectricArc) {
      const segs = Math.max(5, Math.min(12, Math.round(len * 2.2)));
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= segs; i++) {
        const t = i / segs;
        const p = start.clone().lerp(end, t);
        if (i > 0 && i < segs) {
          const jitter = width * 3.8;
          p.x += (Math.random() - 0.5) * jitter;
          p.y += (Math.random() - 0.5) * jitter;
          p.z += (Math.random() - 0.5) * jitter;
        }
        pts.push(p);
      }
      const arcGeo = new THREE.BufferGeometry().setFromPoints(pts);
      const arcMat = new THREE.LineBasicMaterial({
        color: colorHex,
        transparent: true,
        opacity: 0.92,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      group.add(new THREE.Line(arcGeo, arcMat));
    }

    const flareGeo = new THREE.SphereGeometry(width * 2.6, 8, 8);
    const flareMat = new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
    });
    const muzzleFlare = new THREE.Mesh(flareGeo, flareMat);
    muzzleFlare.position.copy(start);
    group.add(muzzleFlare);

    const impactFlare = new THREE.Mesh(flareGeo, flareMat.clone());
    impactFlare.position.copy(end);
    impactFlare.scale.setScalar(1.45);
    group.add(impactFlare);

    this.beamGroup.add(group);
    this.beams.push({ group, age: 0, life: duration, baseScale: 1 });

    // Muzzle flash + burning impact sparks & flame burst
    this.emitParticles(fromX, fromY, fromZ, 6, colorHex, 3.0, -4, 0.78, 0.25);
    this.emitParticles(toX, toY, toZ, 12, colorHex, 5.2, -8.5, 1.0, 0.36);
    this.emitParticles(toX, toY + 0.1, toZ, 6, 0xff922b, 3.6, -6.5, 0.85, 0.42);
    this.spawnDecal(toX, toZ, 0.78, 'bullet');
  }

  /**
   * Weapon-Specific AAA VFX Dispatcher:
   * Routes all 11 weapon classes (Machine Gun, Autocannon, Laser, Plasma, Railgun, Missile,
   * Artillery/Explosive, Ion, Quantum, EMP, Torpedo) with distinct visual identity & faction tint.
   */
  spawnWeaponVfx(
    fromX: number,
    fromY: number,
    fromZ: number,
    toX: number,
    toY: number,
    toZ: number,
    colorHex: number,
    weaponType: WeaponType,
    splashRadius = 0,
  ): void {
    if (weaponType === WeaponType.Laser) {
      this.spawnNiagaraBeam(fromX, fromY, fromZ, toX, toY, toZ, colorHex, 0.052, 0.19, false);
      return;
    }

    if (weaponType === WeaponType.Ion) {
      this.spawnNiagaraBeam(fromX, fromY, fromZ, toX, toY, toZ, colorHex, 0.088, 0.28, true);
      this.spawnShockwaveRing(toX, 0.14, toZ, 0.25, 1.55, colorHex, 0.34, 0.65, 0.3);
      return;
    }

    if (weaponType === WeaponType.Railgun) {
      // Hypervelocity tungsten railgun needle beam + concentric Mach sonic shockwave rings along trajectory
      this.spawnNiagaraBeam(fromX, fromY, fromZ, toX, toY, toZ, colorHex, 0.068, 0.3, true);
      this.emitParticles(fromX, fromY, fromZ, 12, 0xffffff, 5.2, -3.5, 0.85, 0.22);
      this.emitParticles(toX, toY, toZ, 18, 0xfff0b8, 7.6, -10.5, 1.05, 0.42);
      for (let s = 1; s <= 3; s++) {
        const frac = s * 0.24;
        const rx = fromX + (toX - fromX) * frac;
        const ry = fromY + (toY - fromY) * frac;
        const rz = fromZ + (toZ - fromZ) * frac;
        this.spawnShockwaveRing(rx, Math.max(0.18, ry), rz, 0.16, 0.72 + s * 0.15, colorHex, 0.26, 0.72, 0.05);
      }
      this.triggerDynamicLight(fromX, fromY + 0.3, fromZ, colorHex, 4.2, 6.5, 0.16, false);
      return;
    }

    if (weaponType === WeaponType.Quantum) {
      // Prismatic void beam + phase distortion shockwave
      this.spawnNiagaraBeam(fromX, fromY, fromZ, toX, toY, toZ, colorHex, 0.095, 0.32, true);
      this.spawnShockwaveRing(toX, 0.18, toZ, 0.3, 2.0, colorHex, 0.4, 0.78, 0.45);
      this.emitParticles(toX, toY + 0.15, toZ, 16, colorHex, 6.2, -3.0, 1.1, 0.5);
      return;
    }

    if (weaponType === WeaponType.EMP) {
      // High-voltage electromagnetic pulse arc + expanding blue/cyan disruption ring
      this.spawnNiagaraBeam(fromX, fromY, fromZ, toX, toY, toZ, 0x38bdf8, 0.065, 0.26, true);
      this.spawnShockwaveRing(toX, 0.14, toZ, 0.35, Math.max(2.2, splashRadius * 1.4), 0x38bdf8, 0.48, 0.85, 0.25);
      this.emitParticles(toX, toY + 0.15, toZ, 16, 0x7dd3fc, 5.4, -4.5, 0.9, 0.42);
      return;
    }

    // Kinetic (Machine Gun), Autocannon, Plasma, Missile, Explosive (Artillery), Torpedo -> tailored 3D Ribbon Projectiles
    this.spawnNiagaraRibbonProjectile(
      fromX,
      fromY,
      fromZ,
      toX,
      toY,
      toZ,
      colorHex,
      weaponType,
      splashRadius,
    );
  }

  /** Niagara Ribbon: Flying projectile/missile/plasma/artillery/torpedo with live 3D tapered glowing trail */
  spawnNiagaraRibbonProjectile(
    fromX: number,
    fromY: number,
    fromZ: number,
    toX: number,
    toY: number,
    toZ: number,
    colorHex: number,
    weaponType: WeaponType,
    splashRadius = 0,
  ): void {
    const start = new THREE.Vector3(fromX, fromY, fromZ);
    const end = new THREE.Vector3(toX, toY, toZ);
    const dist = Math.max(0.4, start.distanceTo(end));
    const isArtillery = weaponType === WeaponType.Explosive;
    const isPlasma = weaponType === WeaponType.Plasma;
    const isTorpedo = weaponType === WeaponType.Torpedo;
    const isMachineGun = weaponType === WeaponType.Kinetic || weaponType === WeaponType.Autocannon;
    const isMissile =
      isArtillery ||
      weaponType === WeaponType.Missile ||
      splashRadius > 0.4;

    const speed = isArtillery
      ? 12.2
      : weaponType === WeaponType.Missile
        ? 15.0
        : isTorpedo
          ? 13.5
          : isPlasma
            ? 19.5
            : isMachineGun
              ? 30.0
              : 24.0;
    const duration = Math.max(0.1, Math.min(0.95, dist / speed));
    const arcHeight = isArtillery
      ? Math.min(3.8, 0.85 + dist * 0.34)
      : weaponType === WeaponType.Missile
        ? Math.min(2.2, 0.45 + dist * 0.2)
        : isTorpedo
          ? 0.04
          : Math.min(0.38, dist * 0.045);

    const headGeo = isMissile
      ? new THREE.ConeGeometry(isArtillery ? 0.11 : 0.085, isArtillery ? 0.38 : 0.34, 6)
      : isPlasma
        ? new THREE.SphereGeometry(0.135, 8, 8)
        : new THREE.SphereGeometry(isMachineGun ? 0.065 : 0.088, 6, 6);
    if (isMissile) headGeo.rotateX(Math.PI / 2);
    const headMat = new THREE.MeshBasicMaterial({
      color: isPlasma ? colorHex : isMachineGun ? 0xffe49e : 0xffffff,
      toneMapped: false,
    });
    const headMesh = new THREE.Mesh(headGeo, headMat);
    headMesh.position.copy(start);
    this.ribbonGroup.add(headMesh);

    const vertCount = (RIBBON_SEGMENTS + 1) * 2;
    const ribbonPositions = new Float32Array(vertCount * 3);
    const colors = new Float32Array(vertCount * 3);
    const indices: number[] = [];
    const baseCol = new THREE.Color(isMachineGun ? 0xffcb66 : isTorpedo ? 0x38bdf8 : colorHex);
    for (let i = 0; i <= RIBBON_SEGMENTS; i++) {
      const fade = 1 - i / RIBBON_SEGMENTS;
      const vi = i * 2;
      for (let s = 0; s < 2; s++) {
        colors[(vi + s) * 3] = baseCol.r * fade;
        colors[(vi + s) * 3 + 1] = baseCol.g * fade;
        colors[(vi + s) * 3 + 2] = baseCol.b * fade;
      }
      if (i < RIBBON_SEGMENTS) {
        const a = vi;
        const b = vi + 1;
        const c = vi + 2;
        const d = vi + 3;
        indices.push(a, b, c, b, d, c);
      }
    }

    const ribbonGeo = new THREE.BufferGeometry();
    ribbonGeo.setAttribute('position', new THREE.BufferAttribute(ribbonPositions, 3));
    ribbonGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    ribbonGeo.setIndex(indices);

    const ribbonMat = new THREE.MeshBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.94,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
      toneMapped: false,
    });
    const ribbonMesh = new THREE.Mesh(ribbonGeo, ribbonMat);
    ribbonMesh.frustumCulled = false;
    this.ribbonGroup.add(ribbonMesh);

    const history: THREE.Vector3[] = [];
    for (let i = 0; i <= RIBBON_SEGMENTS; i++) {
      history.push(start.clone());
    }

    this.ribbons.push({
      headMesh,
      ribbonMesh,
      ribbonPositions,
      history,
      start,
      end,
      arcHeight,
      age: 0,
      duration,
      colorHex,
      weaponType,
      isMissile,
      splashRadius,
      impacted: false,
      fadeAge: 0,
      fadeLife: isMissile ? 0.36 : isPlasma ? 0.24 : 0.14,
    });

    // Weapon-specific muzzle flash signature
    if (isArtillery) {
      this.spawnBlastFlash(fromX, fromY, fromZ, 0xffd27a, 0.95, 0.14);
      this.emitFluidPlume(fromX, fromY, fromZ, 'shock_mist', 2, 0x94a3b8, 0.65);
      this.emitParticles(fromX, fromY, fromZ, 10, 0xffb347, 4.4, -6, 0.95, 0.26);
    } else if (isPlasma) {
      this.emitParticles(fromX, fromY, fromZ, 8, colorHex, 3.6, -2.5, 0.92, 0.28);
    } else if (isTorpedo) {
      this.emitFluidPlume(fromX, 0.12, fromZ, 'shock_mist', 2, 0x7dd3fc, 0.55);
    } else {
      this.emitParticles(fromX, fromY, fromZ, 6, 0xffc864, 3.6, -4.5, 0.82, 0.18);
      this.emitParticles(fromX, fromY, fromZ, 3, colorHex, 2.6, -4.0, 0.68, 0.2);
    }
  }

  /**
   * Instant hit-ignition fire & sparks burst whenever a unit or structure is struck in combat.
   * Escalates visibly from minor impact flare (intact) to violent fire eruption (heavily damaged).
   */
  triggerHitIgnition(
    x: number,
    y: number,
    z: number,
    weaponType: WeaponType,
    targetHpRatio: number,
    colorHex: number,
  ): void {
    const spec = getProgressiveFireSpec(targetHpRatio);
    const isHeavyWeapon =
      weaponType === WeaponType.Explosive ||
      weaponType === WeaponType.Missile ||
      weaponType === WeaponType.Plasma ||
      weaponType === WeaponType.Railgun;

    // Immediate fiery sparks on armor strike
    const sparkCount = (isHeavyWeapon ? 10 : 6) + spec.stage * 3;
    this.emitParticles(x, y, z, sparkCount, 0xff9f2e, 4.4 + spec.stage * 0.7, -9.0, 0.85 + spec.intensity * 0.4, 0.38);
    if (weaponType === WeaponType.Laser || weaponType === WeaponType.Ion || weaponType === WeaponType.Plasma) {
      this.emitParticles(x, y, z, 6, colorHex, 4.2, -5.0, 0.85, 0.3);
    }

    // Impact flame flare-up: small flash on healthy targets, roaring flame eruption on burning targets
    const flareCount = Math.max(1, spec.stage >= 2 ? 2 : 1);
    const flameScale = 0.35 + spec.intensity * 0.55 + (isHeavyWeapon ? 0.22 : 0);
    this.emitFluidPlume(x, y, z, 'flame', flareCount, 0xff8b24, flameScale);
    if (spec.stage >= 2 || isHeavyWeapon) {
      this.emitFluidPlume(x, y + 0.12, z, 'ember_smoke', 1, 0x20242c, 0.45 + spec.intensity * 0.45);
    }
  }

  /**
   * Continuous progressive burning fire emitter for damaged units & structures.
   * Scales smoothly from Stage 1 (light smoke & tiny flame) -> Stage 2 (moderate flames)
   * -> Stage 3 (heavy roaring blaze + thick black smoke) -> Stage 4 (critical inferno & cook-off sparks).
   */
  emitProgressiveUnitFire(
    x: number,
    y: number,
    z: number,
    hpRatio: number,
    radiusScale = 1.0,
  ): ProgressiveFireSpec {
    const spec = getProgressiveFireSpec(hpRatio);
    if (spec.stage === 0) return spec;

    const spread = 0.22 * radiusScale * (0.65 + spec.intensity * 0.7);
    const fx = x + (Math.random() - 0.5) * spread;
    const fz = z + (Math.random() - 0.5) * spread;

    // 1. Rising flame tongues (intensify with stage 1..4)
    if (spec.flameCount > 0) {
      this.emitFluidPlume(
        fx,
        y,
        fz,
        'flame',
        spec.flameCount,
        spec.stage >= 4 ? 0xfff0a6 : spec.stage === 3 ? 0xff9b28 : 0xff6b1a,
        spec.flameScale * radiusScale,
      );
    }

    // 2. Curling smoke (gray wisps at Stage 1 -> thick dark soot smoke at Stage 3-4)
    if (spec.smokeCount > 0) {
      this.emitFluidPlume(
        fx,
        y + 0.16 * radiusScale,
        fz,
        spec.stage >= 3 ? 'ember_smoke' : 'damage_smoke',
        spec.smokeCount,
        spec.stage >= 3 ? 0x12151b : 0x2c333f,
        (0.55 + spec.intensity * 0.65) * radiusScale,
      );
    }

    // 3. Hot glowing sparks & rising embers
    if (spec.emberCount > 0) {
      const emberColor = spec.stage >= 4 && Math.random() < 0.45 ? 0xfff3b0 : 0xff7b1c;
      this.emitParticles(
        fx,
        y + 0.08,
        fz,
        spec.emberCount,
        emberColor,
        2.2 + spec.stage * 0.85,
        spec.stage >= 3 ? -4.2 : -6.8,
        0.52 + spec.intensity * 0.55,
        0.48 + spec.intensity * 0.32,
      );
    }

    // 4. Stage 4 Critical Inferno: occasional mini cook-off flash right before explosion
    if (spec.stage === 4 && Math.random() < 0.35) {
      this.spawnBlastFlash(fx, y + 0.15, fz, 0xffaa33, 0.72 * radiusScale, 0.16);
    }

    return spec;
  }

  /** Decal System: Persistent ground burn, crater scorch, or bullet impact */
  spawnDecal(x: number, z: number, radius: number, kind: 'scorch' | 'bullet'): void {
    if (!this.settings.decalsEnabled) return;

    while (this.decals.length >= MAX_DECALS) {
      const oldest = this.decals.shift();
      if (oldest) {
        this.decalGroup.remove(oldest.mesh);
        (oldest.mesh.material as THREE.Material).dispose();
      }
    }

    const baseOpacity = kind === 'scorch' ? 0.86 : 0.58;
    const mat = new THREE.MeshBasicMaterial({
      map: kind === 'scorch' ? this.scorchTex : this.bulletTex,
      transparent: true,
      opacity: baseOpacity,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -3,
      polygonOffsetUnits: -3,
    });
    const mesh = new THREE.Mesh(this.decalGeo, mat);
    mesh.position.set(x, 0.032 + (this.decals.length % 6) * 0.0005, z);
    mesh.rotation.y = Math.random() * Math.PI * 2;
    const s = radius * (0.85 + Math.random() * 0.35);
    mesh.scale.set(s, 1, s);
    mesh.renderOrder = 3;
    this.decalGroup.add(mesh);

    this.decals.push({
      mesh,
      age: 0,
      maxAge: kind === 'scorch' ? 58 : 24,
      baseOpacity,
    });
  }

  /** Chaos Physics: Launch fractured 3D metallic armor chunks with gravity & bounce */
  spawnChaosFracture(
    x: number,
    z: number,
    shardCount: number,
    accentColorHex: number,
    blastPower = 6.5,
  ): void {
    if (!this.settings.chaosPhysicsEnabled) return;
    const count = Math.max(3, Math.round(shardCount * this.settings.particleDensity));
    for (let i = 0; i < count; i++) {
      const idx = this.chaosCursor;
      this.chaosCursor = (this.chaosCursor + 1) % MAX_CHAOS_SHARDS;

      const ang = Math.random() * Math.PI * 2;
      const horiz = blastPower * (0.35 + Math.random() * 0.85);
      const upVel = blastPower * (0.65 + Math.random() * 0.85);

      this.cActive[idx] = 1;
      this.cx[idx] = x + (Math.random() - 0.5) * 0.45;
      this.cy[idx] = 0.25 + Math.random() * 0.45;
      this.cz[idx] = z + (Math.random() - 0.5) * 0.45;
      this.cvx[idx] = Math.cos(ang) * horiz;
      this.cvy[idx] = upVel;
      this.cvz[idx] = Math.sin(ang) * horiz;
      this.crx[idx] = Math.random() * Math.PI * 2;
      this.cry[idx] = Math.random() * Math.PI * 2;
      this.crz[idx] = Math.random() * Math.PI * 2;
      this.cvrx[idx] = (Math.random() - 0.5) * 14;
      this.cvry[idx] = (Math.random() - 0.5) * 14;
      this.cvrz[idx] = (Math.random() - 0.5) * 14;
      this.cAge[idx] = 0;
      this.cLife[idx] = 2.0 + Math.random() * 1.4;
      this.cScale[idx] = 0.58 + Math.random() * 1.1;

      if (i % 4 === 0) {
        _color.setHex(accentColorHex);
      } else if (i % 4 === 1) {
        _color.setHex(0xff7a18);
      } else if (i % 4 === 2) {
        _color.setHex(0xffbe3b);
      } else {
        _color.setHex(0x283244);
      }
      this.chaosMesh.setColorAt(idx, _color);
    }
    if (this.chaosMesh.instanceColor) {
      this.chaosMesh.instanceColor.needsUpdate = true;
    }
  }

  /** Niagara Fluids: Emit rising volumetric flames, fireballs, curling black smoke, or shock mist */
  emitFluidPlume(
    x: number,
    y: number,
    z: number,
    kind: FluidPuffKind,
    baseCount = 4,
    tintHex?: number,
    scaleMultiplier = 1.0,
  ): void {
    if (!this.settings.niagaraFluidsEnabled) return;
    const count = Math.max(1, Math.round(baseCount * this.settings.particleDensity));
    for (let i = 0; i < count; i++) {
      const puff = this.fluidPuffs[this.fluidCursor];
      this.fluidCursor = (this.fluidCursor + 1) % MAX_FLUID_PUFFS;

      puff.active = true;
      puff.kind = kind;
      puff.age = 0;
      puff.seed = Math.random() * 12;

      const spread =
        kind === 'fireball'
          ? 0.62 * scaleMultiplier
          : kind === 'shock_mist'
            ? 0.85 * scaleMultiplier
            : kind === 'flame'
              ? 0.24 * scaleMultiplier
              : 0.22 * scaleMultiplier;
      puff.x = x + (Math.random() - 0.5) * spread;
      puff.y = y + Math.random() * 0.22;
      puff.z = z + (Math.random() - 0.5) * spread;

      if (kind === 'fireball') {
        const ang = Math.random() * Math.PI * 2;
        const spd = (0.7 + Math.random() * 1.8) * scaleMultiplier;
        puff.vx = Math.cos(ang) * spd;
        puff.vy = (1.6 + Math.random() * 2.1) * Math.max(0.75, scaleMultiplier);
        puff.vz = Math.sin(ang) * spd;
        puff.life = 1.05 + Math.random() * 0.6;
        puff.startScale = (0.62 + Math.random() * 0.4) * scaleMultiplier;
        puff.endScale = (2.35 + Math.random() * 0.9) * scaleMultiplier;
        puff.rotSpeed = (Math.random() - 0.5) * 2.4;
      } else if (kind === 'flame') {
        // Lick of active roaring fire rising swiftly from burning hull
        puff.vx = (Math.random() - 0.5) * 0.42;
        puff.vy = 1.25 + Math.random() * 1.15;
        puff.vz = (Math.random() - 0.5) * 0.42;
        puff.life = 0.36 + Math.random() * 0.26;
        puff.startScale = (0.48 + Math.random() * 0.24) * scaleMultiplier;
        puff.endScale = (0.95 + Math.random() * 0.38) * scaleMultiplier;
        puff.rotSpeed = (Math.random() - 0.5) * 2.8;
      } else if (kind === 'shock_mist') {
        const ang = Math.random() * Math.PI * 2;
        const spd = (2.0 + Math.random() * 2.4) * scaleMultiplier;
        puff.vx = Math.cos(ang) * spd;
        puff.vy = 0.35 + Math.random() * 0.65;
        puff.vz = Math.sin(ang) * spd;
        puff.life = 0.78 + Math.random() * 0.38;
        puff.startScale = 0.65 * scaleMultiplier;
        puff.endScale = 2.9 * scaleMultiplier;
        puff.rotSpeed = (Math.random() - 0.5) * 1.6;
      } else if (kind === 'ember_smoke') {
        // Dense black soot smoke column rising above heavy blaze
        puff.vx = (Math.random() - 0.5) * 0.42;
        puff.vy = 1.2 + Math.random() * 0.85;
        puff.vz = (Math.random() - 0.5) * 0.42;
        puff.life = 1.45 + Math.random() * 0.7;
        puff.startScale = (0.34 + Math.random() * 0.18) * scaleMultiplier;
        puff.endScale = (1.65 + Math.random() * 0.65) * scaleMultiplier;
        puff.rotSpeed = (Math.random() - 0.5) * 1.6;
      } else {
        // Light curling gray damage smoke
        puff.vx = (Math.random() - 0.5) * 0.35;
        puff.vy = 0.92 + Math.random() * 0.72;
        puff.vz = (Math.random() - 0.5) * 0.35;
        puff.life = 1.2 + Math.random() * 0.65;
        puff.startScale = (0.28 + Math.random() * 0.14) * scaleMultiplier;
        puff.endScale = (1.25 + Math.random() * 0.45) * scaleMultiplier;
        puff.rotSpeed = (Math.random() - 0.5) * 1.4;
      }

      const mat = puff.mesh.material as THREE.MeshBasicMaterial;
      if (kind === 'flame') {
        mat.map = this.flameTex;
        mat.color.setHex(tintHex ?? 0xffa834);
        mat.blending = THREE.AdditiveBlending;
        mat.toneMapped = false;
        puff.mesh.renderOrder = 16;
      } else if (kind === 'fireball') {
        mat.map = this.smokeTex;
        mat.color.setHex(tintHex ?? 0xff9b36);
        mat.blending = THREE.NormalBlending;
        mat.toneMapped = true;
        puff.mesh.renderOrder = 15;
      } else if (kind === 'shock_mist') {
        mat.map = this.smokeTex;
        mat.color.setHex(tintHex ?? 0x94a3b8);
        mat.blending = THREE.NormalBlending;
        mat.toneMapped = true;
        puff.mesh.renderOrder = 13;
      } else {
        mat.map = this.smokeTex;
        mat.color.setHex(tintHex ?? (kind === 'ember_smoke' ? 0x12151b : 0x262c36));
        mat.blending = THREE.NormalBlending;
        mat.toneMapped = true;
        puff.mesh.renderOrder = 14;
      }
      mat.needsUpdate = true;
      puff.mesh.visible = true;
    }
  }

  /**
   * AAA Multi-Tier Cinematic Explosion System:
   * - Small (infantry), Medium (vehicles/artillery), Large (buildings/installations), Massive/Ion (special weapons)
   * - Dynamic blast PointLight illumination (intensified at night)
   * - White-hot incandescent blast flash sphere
   * - Expanding shockwave distortion ring + ground dust wave
   * - Multi-wave fireballs, flames & billowing black/grey volumetric smoke
   * - Chaos Physics bouncing burning armor shards + persistent ground fire & scorch crater
   */
  triggerExplosion(
    x: number,
    z: number,
    size: 'small' | 'medium' | 'large' | 'ion',
    colorHex: number,
  ): void {
    const tier: ExplosionTier = size === 'ion' ? 'massive' : size;
    const spec = getExplosionTierSpec(tier);

    // 1. Dynamic environmental blast light (illuminates nearby terrain, units & buildings)
    this.triggerDynamicLight(
      x,
      1.15,
      z,
      size === 'ion' ? colorHex : 0xffa63a,
      spec.lightIntensity,
      spec.lightDistance,
      size === 'ion' ? 0.72 : size === 'large' ? 0.55 : 0.38,
      false,
    );

    // 2. Instant white-hot core detonation flash
    this.spawnBlastFlash(
      x,
      0.48,
      z,
      size === 'ion' ? 0xe9d5ff : 0xfff4cc,
      spec.flashScale,
      size === 'ion' ? 0.44 : size === 'large' ? 0.3 : 0.21,
    );

    // 3. Expanding shockwave distortion ring + radial ground dust wave
    this.spawnShockwaveRing(
      x,
      0.16,
      z,
      0.24,
      spec.shockwaveRadius,
      size === 'ion' ? colorHex : 0xffcc80,
      size === 'ion' ? 0.65 : size === 'large' ? 0.52 : 0.38,
      size === 'small' ? 0.48 : 0.76,
      0.22,
    );
    if (size !== 'small') {
      this.spawnShockwaveRing(
        x,
        0.09,
        z,
        0.32,
        spec.shockwaveRadius * 1.28,
        0xcbd5e1,
        0.62,
        0.34,
        0.06,
      );
    }

    // 4. Fiery orange/yellow ember & faction-tinted spark eruption
    this.emitParticles(x, 0.5, z, spec.sparkCount, 0xff9b28, spec.sparkSpeed, -10.5, size === 'ion' ? 1.85 : 1.25, 0.75);
    this.emitParticles(x, 0.44, z, Math.ceil(spec.sparkCount * 0.45), colorHex, spec.sparkSpeed * 0.84, -11, 1.05, 0.58);

    // 5. Blazing core flames + rising fireball + billowing black/grey smoke + ground dust
    this.emitFluidPlume(x, 0.3, z, 'flame', spec.flameCount, size === 'ion' ? 0xd8b4fe : 0xffb347, spec.scale * 1.15);
    this.emitFluidPlume(x, 0.36, z, 'fireball', spec.fireballCount, size === 'ion' ? 0xa855f7 : 0xff8a24, spec.scale);
    this.emitFluidPlume(x, 0.58, z, 'ember_smoke', spec.smokeCount, 0x111419, spec.scale);
    this.emitFluidPlume(x, 0.16, z, 'shock_mist', Math.max(2, Math.ceil(spec.smokeCount * 0.7)), 0x94a3b8, spec.scale);

    // 6. Chaos Physics debris shards & persistent crater scorch decal
    this.spawnChaosFracture(x, z, spec.shardCount, colorHex, spec.blastPower);
    this.spawnDecal(x, z, spec.decalRadius, 'scorch');

    // 7. Persistent & spreading battlefield fires for Medium/Large/Massive blasts
    if (spec.persistentFireDuration > 0) {
      this.spawnPersistentFire(
        x,
        z,
        spec.persistentFireRadius,
        spec.persistentFireDuration,
        size === 'ion' ? 1.2 : size === 'large' ? 1.05 : 0.78,
        spec.allowFireSpread,
        0,
      );
    }
  }

  /**
   * AAA Cinematic 3D Nuclear Weapon Detonation:
   * - Blinding thermal double-flash + intense dynamic light wash
   * - Expanding ground Mach-stem dust wave + shockwave distortion ring
   * - Incandescent rising fiery column + multi-tier toroidal mushroom cap & anvil crown
   * - Ring of persistent burning craters & spreading ground fires
   */
  triggerNuclearDetonation(x: number, z: number, radius: number, colorHex: number): void {
    const r = Math.max(4.8, radius);
    const spec = getExplosionTierSpec('nuclear');

    // 1. Massive dynamic illumination wash across battlefield
    this.triggerDynamicLight(x, 3.2, z, 0xfff2c2, spec.lightIntensity, Math.max(spec.lightDistance, r * 4.2), 1.85, false);
    this.triggerDynamicLight(x, 1.4, z, colorHex, spec.lightIntensity * 0.7, r * 3.4, 2.6, true);

    // 2. Blinding thermal double flash
    this.spawnBlastFlash(x, 0.95, z, 0xfffbe6, r * 1.55, 0.68);
    this.spawnBlastFlash(x, 0.65, z, colorHex, r * 1.18, 0.98);

    // 3. Multi-ring supersonic shockwave + Mach ground dust wave
    this.spawnShockwaveRing(x, 0.24, z, 0.6, r * 1.75, 0xfff5d6, 1.15, 0.92, 0.35);
    this.spawnShockwaveRing(x, 0.12, z, 0.8, r * 2.15, 0xe2e8f0, 1.55, 0.52, 0.12);

    // 4. Massive spark, ember & Chaos fracture storm
    this.emitParticles(x, 0.7, z, spec.sparkCount, 0xffb347, spec.sparkSpeed, -10.0, 2.25, 1.25);
    this.emitParticles(x, 0.9, z, 72, colorHex, 13.5, -9.2, 1.95, 1.08);
    this.spawnChaosFracture(x, z, spec.shardCount, colorHex, spec.blastPower);

    // 5. Multi-layer rising fireball + dense dark mushroom smoke + ground dust blast
    this.emitFluidPlume(x, 0.45, z, 'flame', spec.flameCount, 0xffa62b, 2.45);
    this.emitFluidPlume(x, 1.8, z, 'fireball', spec.fireballCount, colorHex, 2.75);
    this.emitFluidPlume(x, 3.5, z, 'ember_smoke', spec.smokeCount, 0x161922, 3.0);
    this.emitFluidPlume(x, 0.28, z, 'shock_mist', 18, 0xe2e8f0, 2.7);
    this.spawnDecal(x, z, Math.max(spec.decalRadius, r * 1.05), 'scorch');

    // 6. Ignite ground zero + ring of persistent spreading nuclear fires
    this.spawnPersistentFire(x, z, 2.4, 34, 1.3, true, 0);
    for (let f = 0; f < 4; f++) {
      const ang = (f / 4) * Math.PI * 2 + Math.random() * 0.4;
      const dist = r * 0.42;
      this.spawnPersistentFire(
        x + Math.cos(ang) * dist,
        z + Math.sin(ang) * dist,
        1.35,
        24,
        1.0,
        true,
        1,
      );
    }

    // 7. Sculpted 3D Multi-Tier Mushroom Cloud + Mach Dust Skirt + Shockwave Torus
    const group = new THREE.Group();
    group.position.set(x, 0.1, z);

    const shockRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.0, 0.2, 12, 46),
      new THREE.MeshBasicMaterial({
        color: colorHex,
        transparent: true,
        opacity: 0.94,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    shockRing.rotation.x = Math.PI / 2;
    shockRing.position.y = 0.28;
    group.add(shockRing);

    const dustRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.92, 0.28, 10, 38),
      new THREE.MeshBasicMaterial({
        color: 0xd6d3d1,
        transparent: true,
        opacity: 0.62,
        depthWrite: false,
      }),
    );
    dustRing.rotation.x = Math.PI / 2;
    dustRing.position.y = 0.22;
    group.add(dustRing);

    const stemMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.62, 1.32, 3.9, 16, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0xff7b29,
        transparent: true,
        opacity: 0.82,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    stemMesh.position.y = 1.75;
    group.add(stemMesh);

    const capMesh = new THREE.Mesh(
      new THREE.SphereGeometry(2.0, 20, 14),
      new THREE.MeshBasicMaterial({
        color: colorHex,
        transparent: true,
        opacity: 0.86,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    capMesh.scale.set(1.42, 0.68, 1.42);
    capMesh.position.y = 3.5;
    group.add(capMesh);

    const crownMesh = new THREE.Mesh(
      new THREE.TorusGeometry(1.65, 0.55, 12, 32),
      new THREE.MeshBasicMaterial({
        color: 0xffa042,
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    crownMesh.rotation.x = Math.PI / 2;
    crownMesh.position.y = 3.15;
    group.add(crownMesh);

    this.tacticalGroup.add(group);
    this.tacticalEffects.push({
      group,
      kind: 'nuclear_mushroom',
      age: 0,
      life: 5.6,
      radius: r,
      shockRing,
      dustRing,
      stemMesh,
      capMesh,
      crownMesh,
    });
  }

  /**
   * 3D Tactical Ability VFX for Faction Special Skills & Map Control Active Scans.
   */
  triggerTacticalAbilityVfx(
    effectId: string,
    x: number,
    z: number,
    radius: number,
    duration: number,
    colorHex: number,
  ): void {
    const r = Math.max(2.5, radius);

    if (effectId === 'base_shield' || effectId === 'sanctuary_forcefield') {
      const group = new THREE.Group();
      group.position.set(x, 0.08, z);

      const domeMesh = new THREE.Mesh(
        new THREE.SphereGeometry(r, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.5),
        new THREE.MeshBasicMaterial({
          color: colorHex,
          transparent: true,
          opacity: 0.24,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      );
      group.add(domeMesh);

      const rim = new THREE.Mesh(
        new THREE.RingGeometry(r * 0.94, r * 1.02, 48),
        new THREE.MeshBasicMaterial({
          color: colorHex,
          transparent: true,
          opacity: 0.78,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      );
      rim.rotation.x = -Math.PI / 2;
      group.add(rim);

      this.tacticalGroup.add(group);
      this.tacticalEffects.push({
        group,
        kind: 'shield_dome',
        age: 0,
        life: Math.max(4, duration),
        radius: r,
        domeMesh,
      });
      this.emitParticles(x, 0.5, z, 28, colorHex, 5.2, -2.5, 1.1, 0.85);
      return;
    }

    if (effectId === 'energy_cannon') {
      const group = new THREE.Group();
      group.position.set(x, 0.08, z);
      const pillar = new THREE.Mesh(
        new THREE.CylinderGeometry(r * 0.35, r * 0.52, 26, 16, 1, true),
        new THREE.MeshBasicMaterial({
          color: colorHex,
          transparent: true,
          opacity: 0.86,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      );
      pillar.position.y = 13;
      group.add(pillar);
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(r * 0.3, r * 0.95, 36),
        new THREE.MeshBasicMaterial({
          color: colorHex,
          transparent: true,
          opacity: 0.85,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      );
      ring.rotation.x = -Math.PI / 2;
      group.add(ring);

      this.tacticalGroup.add(group);
      this.tacticalEffects.push({
        group,
        kind: 'beam_pillar',
        age: 0,
        life: 2.2,
        radius: r,
        shockRing: ring,
        stemMesh: pillar,
      });
      this.spawnBlastFlash(x, 0.7, z, colorHex, r * 1.15, 0.45);
      this.emitParticles(x, 0.5, z, 52, colorHex, 10.5, -8.5, 1.5, 0.8);
      this.spawnDecal(x, z, r * 0.75, 'scorch');
      return;
    }

    if (effectId === 'airstrike' || effectId === 'siege_barrage') {
      const salvoCount = effectId === 'siege_barrage' ? 7 : 5;
      for (let i = 0; i < salvoCount; i++) {
        const ang = (i / salvoCount) * Math.PI * 2 + 0.3;
        const dist = (i === 0 ? 0 : 0.45 + (i % 3) * 0.22) * r;
        const tx = x + Math.cos(ang) * dist;
        const tz = z + Math.sin(ang) * dist;
        this.spawnNiagaraRibbonProjectile(
          tx - 5.5,
          13.5,
          tz - 4.5,
          tx,
          0.35,
          tz,
          colorHex,
          WeaponType.Explosive,
          1.8,
        );
      }
      this.spawnBlastFlash(x, 0.5, z, 0xffd27a, r * 0.85, 0.38);
      return;
    }

    if (effectId === 'drop_reinforcements' || effectId === 'phantom_strike') {
      for (let i = 0; i < 4; i++) {
        const ang = (i / 4) * Math.PI * 2;
        const tx = x + Math.cos(ang) * 1.4;
        const tz = z + Math.sin(ang) * 1.4;
        this.spawnNiagaraBeam(tx, 14, tz, tx, 0.2, tz, colorHex, 0.16, 0.55, true);
      }
      this.spawnBlastFlash(x, 0.6, z, colorHex, r * 0.9, 0.42);
      this.emitParticles(x, 0.4, z, 40, colorHex, 7.5, -6.5, 1.25, 0.7);
      return;
    }

    // Radar Sweep, Quantum Stealth Scan, Satellite Uplink Reveal, EMP Shockwave, ECM Jamming
    const group = new THREE.Group();
    group.position.set(x, 0.12, z);

    const shockRing = new THREE.Mesh(
      new THREE.RingGeometry(0.86, 1.0, 48),
      new THREE.MeshBasicMaterial({
        color: colorHex,
        transparent: true,
        opacity: 0.88,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    shockRing.rotation.x = -Math.PI / 2;
    group.add(shockRing);

    const scanDisc = new THREE.Mesh(
      new THREE.CircleGeometry(1.0, 40),
      new THREE.MeshBasicMaterial({
        color: colorHex,
        transparent: true,
        opacity: 0.14,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    scanDisc.rotation.x = -Math.PI / 2;
    scanDisc.position.y = -0.02;
    group.add(scanDisc);

    this.tacticalGroup.add(group);
    this.tacticalEffects.push({
      group,
      kind: 'scan_ring',
      age: 0,
      life: Math.min(8, Math.max(2.6, duration * 0.45)),
      radius: r,
      shockRing,
      scanDisc,
    });
    this.emitParticles(x, 0.4, z, 28, colorHex, 6.2, -3.5, 1.1, 0.7);
  }

  /**
   * Crystal mining fracture burst when harvesters extract Nuclear Crystals.
   */
  triggerCrystalShatter(x: number, z: number, colorHex = 0x34ff9a): void {
    this.emitParticles(x, 0.44, z, 9, colorHex, 3.2, -6.8, 0.78, 0.42);
    this.emitParticles(x, 0.36, z, 5, 0xb8ffdf, 2.4, -4.5, 0.55, 0.34);
  }

  update(
    dt: number,
    camera: THREE.Camera,
    windX = 0.55,
    windZ = 0.22,
    daylightFactor = mpcUniforms.uDaylight.value,
  ): void {
    // Boost firelight & explosion illumination noticeably at dusk/night for cinematic contrast
    const nightLightBoost = 1.65 - 0.65 * Math.max(0, Math.min(1, daylightFactor));

    // 1. Update Niagara Particles (with subtle wind drift on light rising embers)
    let pDirty = false;
    for (let i = 0; i < MAX_NIAGARA_PARTICLES; i++) {
      if (this.pActive[i] === 0) continue;
      pDirty = true;
      this.pAge[i] += dt;
      if (this.pAge[i] >= this.pLife[i]) {
        this.pActive[i] = 0;
        _dummy.position.set(0, -100, 0);
        _dummy.scale.set(0.0001, 0.0001, 0.0001);
        _dummy.updateMatrix();
        this.particleMesh.setMatrixAt(i, _dummy.matrix);
        continue;
      }

      this.pvy[i] += this.pGravity[i] * dt;
      const windInfluence = this.pGravity[i] > -6 ? 0.55 : 0.14;
      this.px[i] += (this.pvx[i] + windX * windInfluence) * dt;
      this.py[i] += this.pvy[i] * dt;
      this.pz[i] += (this.pvz[i] + windZ * windInfluence) * dt;
      if (this.py[i] < 0.05) {
        this.py[i] = 0.05;
        this.pvy[i] *= -0.35;
        this.pvx[i] *= 0.65;
        this.pvz[i] *= 0.65;
      }

      const t = this.pAge[i] / this.pLife[i];
      const sc = this.pSize[i] * (1 - t * 0.82);
      _dummy.position.set(this.px[i], this.py[i], this.pz[i]);
      _dummy.scale.set(sc * 0.72, sc * 1.5, sc * 0.72);
      _dummy.rotation.set(this.pAge[i] * 8, this.pAge[i] * 6, 0);
      _dummy.updateMatrix();
      this.particleMesh.setMatrixAt(i, _dummy.matrix);
    }
    if (pDirty) {
      this.particleMesh.instanceMatrix.needsUpdate = true;
    }

    // 2. Update Chaos Physics Fracture Debris (3D gravity, bounce, tumble)
    let cDirty = false;
    for (let i = 0; i < MAX_CHAOS_SHARDS; i++) {
      if (this.cActive[i] === 0) continue;
      cDirty = true;
      this.cAge[i] += dt;
      if (this.cAge[i] >= this.cLife[i]) {
        this.cActive[i] = 0;
        _dummy.position.set(0, -100, 0);
        _dummy.scale.set(0.0001, 0.0001, 0.0001);
        _dummy.updateMatrix();
        this.chaosMesh.setMatrixAt(i, _dummy.matrix);
        continue;
      }

      this.cvy[i] -= 19.5 * dt;
      this.cx[i] += this.cvx[i] * dt;
      this.cy[i] += this.cvy[i] * dt;
      this.cz[i] += this.cvz[i] * dt;

      if (this.cy[i] < 0.08) {
        this.cy[i] = 0.08;
        if (Math.abs(this.cvy[i]) > 1.2) {
          this.cvy[i] = -this.cvy[i] * 0.42;
          this.cvx[i] *= 0.64;
          this.cvz[i] *= 0.64;
          this.cvrx[i] *= 0.6;
          this.cvry[i] *= 0.6;
          this.cvrz[i] *= 0.6;
        } else {
          this.cvy[i] = 0;
          this.cvx[i] *= 0.82;
          this.cvz[i] *= 0.82;
          this.cvrx[i] *= 0.7;
          this.cvry[i] *= 0.7;
          this.cvrz[i] *= 0.7;
        }
      }

      this.crx[i] += this.cvrx[i] * dt;
      this.cry[i] += this.cvry[i] * dt;
      this.crz[i] += this.cvrz[i] * dt;

      const t = this.cAge[i] / this.cLife[i];
      const shrink = t > 0.72 ? Math.max(0.01, 1 - (t - 0.72) / 0.28) : 1;
      const sc = this.cScale[i] * shrink;
      _dummy.position.set(this.cx[i], this.cy[i], this.cz[i]);
      _dummy.rotation.set(this.crx[i], this.cry[i], this.crz[i]);
      _dummy.scale.set(sc * 1.15, sc * 0.52, sc * 0.85);
      _dummy.updateMatrix();
      this.chaosMesh.setMatrixAt(i, _dummy.matrix);
    }
    if (cDirty) {
      this.chaosMesh.instanceMatrix.needsUpdate = true;
    }

    // 3. Update Niagara Beams
    for (let i = this.beams.length - 1; i >= 0; i--) {
      const b = this.beams[i];
      b.age += dt;
      if (b.age >= b.life) {
        this.beamGroup.remove(b.group);
        b.group.traverse((obj) => {
          if ((obj as THREE.Mesh).geometry) (obj as THREE.Mesh).geometry.dispose();
          const m = (obj as THREE.Mesh).material;
          if (Array.isArray(m)) m.forEach((mm) => mm.dispose());
          else if (m) m.dispose();
        });
        this.beams.splice(i, 1);
        continue;
      }
      const fade = 1 - b.age / b.life;
      b.group.traverse((obj) => {
        const m = (obj as THREE.Mesh).material as THREE.Material | undefined;
        if (m && 'opacity' in m) {
          (m as THREE.MeshBasicMaterial).opacity = fade * 0.95;
        }
      });
    }

    // 4. Update Niagara Ribbons (projectiles, missiles, plasma, artillery, torpedoes)
    for (let i = this.ribbons.length - 1; i >= 0; i--) {
      const r = this.ribbons[i];
      if (!r.impacted) {
        r.age += dt;
        const progress = Math.min(1, r.age / r.duration);
        _tmpA.lerpVectors(r.start, r.end, progress);
        _tmpA.y += Math.sin(progress * Math.PI) * r.arcHeight;

        const prev = r.history[0];
        if (prev.distanceToSquared(_tmpA) > 0.0001) {
          r.headMesh.lookAt(_tmpA);
        }
        r.headMesh.position.copy(_tmpA);

        for (let k = RIBBON_SEGMENTS; k >= 1; k--) {
          r.history[k].copy(r.history[k - 1]);
        }
        r.history[0].copy(_tmpA);

        if (r.isMissile && Math.random() < 0.55) {
          this.emitFluidPlume(_tmpA.x, _tmpA.y, _tmpA.z, 'damage_smoke', 1, 0x333b48, 0.72);
        } else if (r.weaponType === WeaponType.Torpedo && Math.random() < 0.65) {
          this.emitFluidPlume(_tmpA.x, 0.1, _tmpA.z, 'shock_mist', 1, 0x7dd3fc, 0.45);
        }

        if (progress >= 1) {
          r.impacted = true;
          r.headMesh.visible = false;
          const isPlasma = r.weaponType === WeaponType.Plasma;
          const isArtillery = r.weaponType === WeaponType.Explosive;
          this.emitParticles(
            r.end.x,
            r.end.y,
            r.end.z,
            r.isMissile ? 18 : isPlasma ? 14 : 8,
            isPlasma ? r.colorHex : 0xff9b28,
            r.isMissile ? 6.4 : 4.2,
            isPlasma ? -6.5 : -9,
            r.isMissile ? 1.2 : 0.85,
            0.4,
          );
          if (r.isMissile) {
            this.spawnBlastFlash(r.end.x, r.end.y, r.end.z, 0xffd27a, isArtillery ? 1.9 : 1.45, 0.2);
            this.spawnShockwaveRing(
              r.end.x,
              0.14,
              r.end.z,
              0.2,
              Math.max(1.3, r.splashRadius * 1.15),
              isArtillery ? 0xffbb66 : r.colorHex,
              0.38,
              0.68,
              0.15,
            );
            this.emitFluidPlume(r.end.x, r.end.y, r.end.z, 'flame', isArtillery ? 4 : 3, 0xff9b28, isArtillery ? 1.15 : 0.95);
            this.emitFluidPlume(r.end.x, r.end.y, r.end.z, 'fireball', isArtillery ? 4 : 3, r.colorHex, isArtillery ? 1.05 : 0.85);
            this.spawnDecal(r.end.x, r.end.z, Math.max(1.1, r.splashRadius * 0.95), 'scorch');
          } else if (isPlasma) {
            this.spawnBlastFlash(r.end.x, r.end.y, r.end.z, r.colorHex, 1.1, 0.16);
            this.spawnShockwaveRing(r.end.x, 0.14, r.end.z, 0.18, 1.15, r.colorHex, 0.3, 0.62, 0.2);
            this.spawnDecal(r.end.x, r.end.z, 0.85, 'scorch');
          } else {
            this.emitFluidPlume(r.end.x, r.end.y, r.end.z, 'flame', 1, 0xffa030, 0.48);
            this.spawnDecal(r.end.x, r.end.z, 0.65, 'bullet');
          }
        }
      } else {
        r.fadeAge += dt;
        const fade = Math.max(0, 1 - r.fadeAge / r.fadeLife);
        (r.ribbonMesh.material as THREE.MeshBasicMaterial).opacity = fade * 0.9;
        if (r.fadeAge >= r.fadeLife) {
          this.ribbonGroup.remove(r.headMesh);
          this.ribbonGroup.remove(r.ribbonMesh);
          r.headMesh.geometry.dispose();
          (r.headMesh.material as THREE.Material).dispose();
          r.ribbonMesh.geometry.dispose();
          (r.ribbonMesh.material as THREE.Material).dispose();
          this.ribbons.splice(i, 1);
          continue;
        }
      }

      const baseHalfW =
        r.isMissile ? 0.145 : r.weaponType === WeaponType.Plasma ? 0.115 : 0.07;
      for (let k = 0; k <= RIBBON_SEGMENTS; k++) {
        const cur = r.history[k];
        const next = r.history[Math.min(RIBBON_SEGMENTS, k + 1)];
        const prev = r.history[Math.max(0, k - 1)];
        _tmpDir.subVectors(prev, next);
        if (_tmpDir.lengthSq() < 0.00001) _tmpDir.set(0, 0, 1);
        else _tmpDir.normalize();
        _tmpSide.crossVectors(_tmpDir, _up);
        if (_tmpSide.lengthSq() < 0.001) _tmpSide.set(1, 0, 0);
        else _tmpSide.normalize();

        const halfW = baseHalfW * (1 - k / (RIBBON_SEGMENTS + 1));
        _tmpB.copy(cur).addScaledVector(_tmpSide, halfW);
        const vi = k * 6;
        r.ribbonPositions[vi] = _tmpB.x;
        r.ribbonPositions[vi + 1] = _tmpB.y;
        r.ribbonPositions[vi + 2] = _tmpB.z;

        _tmpB.copy(cur).addScaledVector(_tmpSide, -halfW);
        r.ribbonPositions[vi + 3] = _tmpB.x;
        r.ribbonPositions[vi + 4] = _tmpB.y;
        r.ribbonPositions[vi + 5] = _tmpB.z;
      }
      (r.ribbonMesh.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
    }

    // 5. Update Niagara Fluids Volumetric Smoke, Flames & Fireballs (with live wind advection!)
    for (const puff of this.fluidPuffs) {
      if (!puff.active) continue;
      puff.age += dt;
      if (puff.age >= puff.life) {
        puff.active = false;
        puff.mesh.visible = false;
        continue;
      }
      const t = puff.age / puff.life;
      const curlAmp = puff.kind === 'flame' ? 0.24 : 0.42;
      const curlX = Math.sin(puff.age * 4.4 + puff.seed) * curlAmp;
      const curlZ = Math.cos(puff.age * 3.8 + puff.seed) * curlAmp;

      // Smoke & mist bend visibly with battlefield wind; flames lean gently in wind direction
      const windFactor =
        puff.kind === 'damage_smoke' || puff.kind === 'ember_smoke'
          ? 0.95 + t * 0.9
          : puff.kind === 'shock_mist'
            ? 0.55
            : puff.kind === 'fireball'
              ? 0.35 + t * 0.55
              : 0.25;

      puff.x += (puff.vx + curlX + windX * windFactor) * dt;
      puff.y += puff.vy * dt;
      puff.z += (puff.vz + curlZ + windZ * windFactor) * dt;
      puff.vx *= 0.96;
      puff.vz *= 0.96;

      const scale = puff.startScale + (puff.endScale - puff.startScale) * Math.pow(t, 0.72);
      puff.mesh.position.set(puff.x, puff.y, puff.z);
      puff.mesh.quaternion.copy(camera.quaternion);
      puff.mesh.rotateZ(puff.age * puff.rotSpeed + puff.seed);
      if (puff.kind === 'flame') {
        const flicker = 0.88 + Math.sin(puff.age * 28 + puff.seed) * 0.14;
        puff.mesh.scale.set(scale * 0.85 * flicker, scale * 1.42 * flicker, 1);
      } else {
        puff.mesh.scale.set(scale, scale, 1);
      }

      const mat = puff.mesh.material as THREE.MeshBasicMaterial;
      if (puff.kind === 'flame') {
        if (t < 0.3) {
          mat.color.setRGB(1.0, 0.92 - t * 0.8, 0.65 - t * 1.6);
        } else {
          const s = (t - 0.3) / 0.7;
          mat.color.setRGB(1.0 - s * 0.15, 0.68 * (1 - s) + 0.16 * s, 0.14 * (1 - s));
        }
        const env = t < 0.18 ? t / 0.18 : 1 - (t - 0.18) / 0.82;
        mat.opacity = env * 0.94;
      } else if (puff.kind === 'fireball') {
        if (t < 0.22) {
          mat.color.setRGB(1.0, 0.85 - t * 0.9, 0.45 - t * 1.2);
        } else if (t < 0.48) {
          const s = (t - 0.22) / 0.26;
          mat.color.setRGB(1.0 - s * 0.12, 0.62 * (1 - s) + 0.22 * s, 0.18 * (1 - s));
        } else {
          const s = Math.min(1, (t - 0.48) / 0.35);
          mat.color.setRGB(0.82 * (1 - s) + 0.12 * s, 0.22 * (1 - s) + 0.13 * s, 0.06 * (1 - s) + 0.16 * s);
        }
        mat.opacity = Math.sin(Math.min(1, t * 1.08) * Math.PI) * 0.9;
      } else if (puff.kind === 'shock_mist') {
        mat.opacity = (1 - t) * 0.38;
      } else if (puff.kind === 'ember_smoke') {
        const env = t < 0.18 ? t / 0.18 : 1 - (t - 0.18) / 0.82;
        mat.opacity = env * 0.68;
      } else {
        const env = t < 0.2 ? t / 0.2 : 1 - (t - 0.2) / 0.8;
        mat.opacity = env * 0.52;
      }
    }

    // 6. Update Explosion Core Flash Spheres
    for (let i = this.blastFlashes.length - 1; i >= 0; i--) {
      const f = this.blastFlashes[i];
      f.age += dt;
      if (f.age >= f.life) {
        this.flashGroup.remove(f.mesh);
        (f.mesh.material as THREE.Material).dispose();
        this.blastFlashes.splice(i, 1);
        continue;
      }
      const t = f.age / f.life;
      const sc = f.startScale + (f.endScale - f.startScale) * Math.pow(t, 0.45);
      f.mesh.scale.setScalar(sc);
      const mat = f.mesh.material as THREE.MeshBasicMaterial;
      mat.opacity = Math.pow(1 - t, 1.6) * 0.95;
    }

    // 7. Update Shockwave Distortion & Ground Dust Rings
    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      sw.age += dt;
      if (sw.age >= sw.life) {
        this.shockwaveGroup.remove(sw.mesh);
        (sw.mesh.material as THREE.Material).dispose();
        this.shockwaves.splice(i, 1);
        continue;
      }
      const t = sw.age / sw.life;
      const r = sw.startRadius + (sw.endRadius - sw.startRadius) * Math.pow(t, 0.52);
      sw.mesh.scale.set(r, 1, r);
      sw.mesh.position.y += sw.riseSpeed * dt;
      (sw.mesh.material as THREE.MeshBasicMaterial).opacity = Math.pow(1 - t, 1.45) * sw.baseOpacity;
    }

    // 8. Update Pooled Dynamic Lights (explosion flash decay + flickering firelights)
    for (const dl of this.dynamicLights) {
      if (!dl.active) continue;
      dl.age += dt;
      if (dl.age >= dl.life) {
        dl.active = false;
        dl.light.intensity = 0;
        dl.light.visible = false;
        continue;
      }
      const t = dl.age / dl.life;
      if (dl.flicker) {
        const wave = 0.72 + Math.sin(dl.age * 17 + dl.seed) * 0.18 + Math.cos(dl.age * 29 + dl.seed) * 0.1;
        const env = 1 - Math.pow(t, 1.5);
        dl.light.intensity = dl.peakIntensity * env * wave * nightLightBoost;
      } else {
        dl.light.intensity = dl.peakIntensity * Math.pow(1 - t, 2.0) * nightLightBoost;
      }
    }

    // 9. Update Persistent Battlefield Fires & Realistic Fire Spread
    for (let i = this.persistentFires.length - 1; i >= 0; i--) {
      const fire = this.persistentFires[i];
      fire.age += dt;
      if (fire.age >= fire.duration) {
        this.fireGlowGroup.remove(fire.glowMesh);
        (fire.glowMesh.material as THREE.Material).dispose();
        this.persistentFires.splice(i, 1);
        continue;
      }

      const remaining = 1 - fire.age / fire.duration;
      const curIntensity = fire.baseIntensity * Math.pow(remaining, 0.65);

      // Flickering warm firelight bounce on surrounding ground
      const glowFlicker = 0.76 + Math.sin(fire.age * 14 + fire.seed) * 0.18 + Math.cos(fire.age * 23 + fire.seed) * 0.08;
      (fire.glowMesh.material as THREE.MeshBasicMaterial).opacity =
        Math.min(0.55, 0.34 * curIntensity * glowFlicker * nightLightBoost);
      const glowScale = Math.max(0.45, fire.radius * (1.2 + 0.4 * remaining) * (0.94 + glowFlicker * 0.08));
      fire.glowMesh.scale.setScalar(glowScale);

      fire.emitTimer -= dt;
      if (fire.emitTimer <= 0) {
        fire.emitTimer = 0.19 + (1 - remaining) * 0.32;
        const ox = fire.x + (Math.random() - 0.5) * fire.radius * 0.85;
        const oz = fire.z + (Math.random() - 0.5) * fire.radius * 0.85;

        if (remaining > 0.22) {
          this.emitFluidPlume(
            ox,
            0.16,
            oz,
            'flame',
            remaining > 0.55 ? 2 : 1,
            remaining > 0.6 ? 0xffb347 : 0xff6b1a,
            (0.48 + curIntensity * 0.52) * Math.min(1.4, fire.radius),
          );
        }
        // Alternate thick black soot smoke and grey ash smoke
        this.emitFluidPlume(
          ox,
          0.34,
          oz,
          remaining > 0.42 ? 'ember_smoke' : 'damage_smoke',
          1,
          remaining > 0.42 ? 0x13161d : 0x3b4250,
          (0.65 + curIntensity * 0.55) * Math.min(1.5, fire.radius),
        );
        if (Math.random() < 0.55 * remaining) {
          this.emitParticles(
            ox,
            0.22,
            oz,
            remaining > 0.5 ? 3 : 1,
            0xff8c2b,
            2.1 + curIntensity * 1.4,
            -3.2,
            0.55 + curIntensity * 0.35,
            0.65,
          );
        }
      }

      // Realistic Fire Spread: strong burning pockets periodically ignite adjacent debris/ground
      if (fire.allowSpread && remaining > 0.5 && curIntensity >= 0.65) {
        fire.spreadTimer -= dt;
        if (fire.spreadTimer <= 0) {
          fire.spreadTimer = 4.6 + Math.random() * 3.5;
          fire.allowSpread = false; // Each pocket spreads at most once to stay controlled
          if (this.persistentFires.length < MAX_PERSISTENT_FIRES - 2) {
            const ang = Math.atan2(windZ, windX) + (Math.random() - 0.5) * 1.4;
            const spreadDist = 1.35 + Math.random() * 1.15;
            this.spawnPersistentFire(
              fire.x + Math.cos(ang) * spreadDist,
              fire.z + Math.sin(ang) * spreadDist,
              Math.max(0.55, fire.radius * 0.72),
              fire.duration * 0.68,
              fire.baseIntensity * 0.78,
              fire.generation < 1,
              fire.generation + 1,
            );
          }
        }
      }
    }

    // 10. Update Persistent Battlefield Wreckage (embers cool down & ruins eventually sink cleanly)
    for (let i = this.wreckageList.length - 1; i >= 0; i--) {
      const w = this.wreckageList[i];
      w.age += dt;
      if (w.age >= w.maxAge) {
        this.wreckageGroup.remove(w.group);
        for (const m of w.emberMaterials) m.dispose();
        this.wreckageList.splice(i, 1);
        continue;
      }
      const coolRatio = Math.max(0, 1 - w.age / (w.maxAge * 0.65));
      for (const m of w.emberMaterials) {
        m.emissiveIntensity = coolRatio * (1.2 + Math.sin(w.age * 7.5 + w.x) * 0.32);
      }
      if (w.age > w.maxAge * 0.85) {
        const sinkT = (w.age - w.maxAge * 0.85) / (w.maxAge * 0.15);
        w.group.position.y = w.baseY - sinkT * 0.45;
      }
    }

    // 11. Slowly fade old ground decals so battlefield stays crisp
    for (let i = this.decals.length - 1; i >= 0; i--) {
      const d = this.decals[i];
      d.age += dt;
      if (d.age >= d.maxAge) {
        this.decalGroup.remove(d.mesh);
        (d.mesh.material as THREE.Material).dispose();
        this.decals.splice(i, 1);
      } else if (d.age > d.maxAge * 0.75) {
        const rem = 1 - (d.age - d.maxAge * 0.75) / (d.maxAge * 0.25);
        (d.mesh.material as THREE.MeshBasicMaterial).opacity = d.baseOpacity * rem;
      }
    }

    // 12. Update 3D Nuclear Mushroom Clouds, Shield Domes, Orbital Beams & Tactical Scan Rings
    for (let i = this.tacticalEffects.length - 1; i >= 0; i--) {
      const fx = this.tacticalEffects[i];
      fx.age += dt;
      if (fx.age >= fx.life) {
        this.tacticalGroup.remove(fx.group);
        fx.group.traverse((obj) => {
          const m = obj as THREE.Mesh;
          if (m.geometry) m.geometry.dispose();
          if (Array.isArray(m.material)) m.material.forEach((mm) => mm.dispose());
          else if (m.material) m.material.dispose();
        });
        this.tacticalEffects.splice(i, 1);
        continue;
      }
      const t = fx.age / fx.life;
      if (fx.kind === 'nuclear_mushroom') {
        const ringExpand = 0.5 + Math.pow(t, 0.52) * fx.radius * 1.55;
        if (fx.shockRing) {
          fx.shockRing.scale.set(ringExpand, ringExpand, 1);
          (fx.shockRing.material as THREE.MeshBasicMaterial).opacity = Math.max(0, (1 - t * 1.35) * 0.94);
        }
        if (fx.dustRing) {
          const dustExpand = 0.65 + Math.pow(t, 0.6) * fx.radius * 1.25;
          fx.dustRing.scale.set(dustExpand, dustExpand, 1);
          (fx.dustRing.material as THREE.MeshBasicMaterial).opacity = Math.max(0, (1 - t * 1.1) * 0.58);
        }
        const rise = 0.42 + Math.pow(t, 0.6) * 2.45;
        if (fx.stemMesh) {
          fx.stemMesh.scale.set(1 + t * 0.6, rise, 1 + t * 0.6);
          fx.stemMesh.position.y = 1.45 * rise;
          (fx.stemMesh.material as THREE.MeshBasicMaterial).opacity = Math.max(0, (1 - t) * 0.8);
        }
        if (fx.capMesh) {
          const capScale = 0.55 + Math.pow(t, 0.48) * (fx.radius * 0.46);
          fx.capMesh.scale.set(capScale * 1.42, capScale * 0.66, capScale * 1.42);
          fx.capMesh.position.y = 2.75 * rise + 0.85;
          (fx.capMesh.material as THREE.MeshBasicMaterial).opacity = Math.max(0, (1 - t * 0.9) * 0.86);
        }
        if (fx.crownMesh) {
          const crownScale = 0.65 + Math.pow(t, 0.52) * (fx.radius * 0.42);
          fx.crownMesh.scale.set(crownScale, crownScale, 1 + t * 0.5);
          fx.crownMesh.position.y = 2.42 * rise + 0.6;
          fx.crownMesh.rotation.z = fx.age * 0.6;
          (fx.crownMesh.material as THREE.MeshBasicMaterial).opacity = Math.max(0, (1 - t * 0.95) * 0.72);
        }
      } else if (fx.kind === 'shield_dome') {
        const pulse = 0.2 + Math.sin(fx.age * 3.8) * 0.05;
        const fade = t > 0.85 ? (1 - t) / 0.15 : 1;
        if (fx.domeMesh) {
          (fx.domeMesh.material as THREE.MeshBasicMaterial).opacity = pulse * fade;
        }
      } else if (fx.kind === 'beam_pillar') {
        const fade = 1 - t;
        if (fx.stemMesh) {
          fx.stemMesh.scale.set(0.5 + fade * 0.9, 1, 0.5 + fade * 0.9);
          (fx.stemMesh.material as THREE.MeshBasicMaterial).opacity = fade * 0.9;
        }
        if (fx.shockRing) {
          const s = 0.5 + t * 1.6;
          fx.shockRing.scale.set(s, s, 1);
          (fx.shockRing.material as THREE.MeshBasicMaterial).opacity = fade * 0.82;
        }
      } else if (fx.kind === 'scan_ring') {
        const expand = Math.min(1, t * 2.4) * fx.radius;
        const fade = 1 - t;
        if (fx.shockRing) {
          fx.shockRing.scale.set(expand, expand, 1);
          (fx.shockRing.material as THREE.MeshBasicMaterial).opacity = fade * 0.88;
        }
        if (fx.scanDisc) {
          fx.scanDisc.scale.set(expand, expand, 1);
          (fx.scanDisc.material as THREE.MeshBasicMaterial).opacity = fade * 0.16;
        }
      }
    }
  }

  dispose(): void {
    this.clearDecals();
    this.clearBattlefieldResidue();
    for (const b of this.beams) {
      b.group.traverse((obj) => {
        if ((obj as THREE.Mesh).geometry) (obj as THREE.Mesh).geometry.dispose();
        const m = (obj as THREE.Mesh).material;
        if (Array.isArray(m)) m.forEach((mm) => mm.dispose());
        else if (m) m.dispose();
      });
    }
    this.beams.length = 0;

    for (const r of this.ribbons) {
      r.headMesh.geometry.dispose();
      (r.headMesh.material as THREE.Material).dispose();
      r.ribbonMesh.geometry.dispose();
      (r.ribbonMesh.material as THREE.Material).dispose();
    }
    this.ribbons.length = 0;

    for (const f of this.blastFlashes) {
      this.flashGroup.remove(f.mesh);
      (f.mesh.material as THREE.Material).dispose();
    }
    this.blastFlashes.length = 0;
    for (const fx of this.tacticalEffects) {
      this.tacticalGroup.remove(fx.group);
      fx.group.traverse((obj) => {
        const m = obj as THREE.Mesh;
        if (m.geometry) m.geometry.dispose();
        if (Array.isArray(m.material)) m.material.forEach((mm) => mm.dispose());
        else if (m.material) m.material.dispose();
      });
    }
    this.tacticalEffects.length = 0;
    this.flashGeo.dispose();
    this.shockwaveGeo.dispose();
    this.fireGlowGeo.dispose();
    this.sharedCharredMat.dispose();
    this.sharedRubbleMat.dispose();
    this.sharedRubbleGeo.dispose();
    this.sharedHullGeo.dispose();
    this.sharedBarrelGeo.dispose();

    this.particleMesh.geometry.dispose();
    (this.particleMesh.material as THREE.Material).dispose();
    this.chaosMesh.geometry.dispose();
    (this.chaosMesh.material as THREE.Material).dispose();
    for (const puff of this.fluidPuffs) {
      (puff.mesh.material as THREE.Material).dispose();
    }
    this.fluidGeo.dispose();
    this.smokeTex.dispose();
    this.flameTex.dispose();
    this.scorchTex.dispose();
    this.bulletTex.dispose();
    this.decalGeo.dispose();
  }
}
