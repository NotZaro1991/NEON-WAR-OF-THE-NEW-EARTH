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

interface ActiveTacticalEffect {
  group: THREE.Group;
  kind: 'nuclear_mushroom' | 'shield_dome' | 'scan_ring' | 'beam_pillar';
  age: number;
  life: number;
  radius: number;
  shockRing?: THREE.Mesh;
  stemMesh?: THREE.Mesh;
  capMesh?: THREE.Mesh;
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

const MAX_NIAGARA_PARTICLES = 720;
const MAX_CHAOS_SHARDS = 260;
const MAX_FLUID_PUFFS = 260;
const MAX_DECALS = 96;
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

  // 4. Explosion Incandescent Flash Spheres
  private readonly blastFlashes: ActiveBlastFlash[] = [];
  private readonly flashGeo: THREE.SphereGeometry;

  // 5. Niagara Beams, Ribbons, Decals & Tactical 3D VFX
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
    this.root.add(this.beamGroup);
    this.root.add(this.ribbonGroup);
    this.root.add(this.fluidGroup);
    this.root.add(this.flashGroup);
    this.root.add(this.tacticalGroup);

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
    if (!settings.decalsEnabled && this.decals.length > 0) {
      this.clearDecals();
    }
  }

  clearMapDecals(): void {
    this.clearDecals();
  }

  private clearDecals(): void {
    for (const d of this.decals) {
      this.decalGroup.remove(d.mesh);
      (d.mesh.material as THREE.Material).dispose();
    }
    this.decals.length = 0;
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

  /** Niagara Ribbon: Flying projectile/missile with live 3D tapered glowing trail */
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
    const isMissile =
      weaponType === WeaponType.Explosive ||
      weaponType === WeaponType.Missile ||
      splashRadius > 0.4;
    const speed = isMissile ? 14.5 : 24.0;
    const duration = Math.max(0.12, Math.min(0.85, dist / speed));
    const arcHeight = isMissile ? Math.min(2.6, 0.45 + dist * 0.22) : Math.min(0.45, dist * 0.05);

    const headGeo = isMissile
      ? new THREE.ConeGeometry(0.085, 0.34, 6)
      : new THREE.SphereGeometry(0.088, 6, 6);
    if (isMissile) headGeo.rotateX(Math.PI / 2);
    const headMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      toneMapped: false,
    });
    const headMesh = new THREE.Mesh(headGeo, headMat);
    headMesh.position.copy(start);
    this.ribbonGroup.add(headMesh);

    const vertCount = (RIBBON_SEGMENTS + 1) * 2;
    const ribbonPositions = new Float32Array(vertCount * 3);
    const colors = new Float32Array(vertCount * 3);
    const indices: number[] = [];
    const baseCol = new THREE.Color(colorHex);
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
      isMissile,
      splashRadius,
      impacted: false,
      fadeAge: 0,
      fadeLife: isMissile ? 0.34 : 0.16,
    });

    // Hot orange-yellow muzzle flash burst + weapon tint sparks
    this.emitParticles(fromX, fromY, fromZ, 6, 0xffb347, 3.4, -4, 0.85, 0.22);
    this.emitParticles(fromX, fromY, fromZ, 4, colorHex, 2.8, -4, 0.72, 0.24);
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
   * High-impact cinematic explosion combining:
   * - White-hot incandescent blast flash sphere
   * - Multi-wave fireballs & blazing flames
   * - Billowing dark mushroom smoke column
   * - Shower of fiery embers + plasma sparks
   * - Chaos Physics bouncing burning armor shards
   * - Persistent crater scorch decal
   */
  triggerExplosion(
    x: number,
    z: number,
    size: 'small' | 'medium' | 'large' | 'ion',
    colorHex: number,
  ): void {
    const scale = size === 'ion' ? 1.85 : size === 'large' ? 1.35 : size === 'medium' ? 0.95 : 0.62;

    // 1. Instant white-hot core detonation flash
    this.spawnBlastFlash(
      x,
      0.45,
      z,
      size === 'ion' ? 0xe9d5ff : 0xfff2c2,
      size === 'ion' ? 5.6 : size === 'large' ? 3.2 : size === 'medium' ? 2.1 : 1.15,
      size === 'ion' ? 0.42 : size === 'large' ? 0.28 : 0.2,
    );

    // 2. Fiery orange/yellow ember & spark eruption
    const sparkCount = size === 'ion' ? 76 : size === 'large' ? 48 : size === 'medium' ? 28 : 14;
    const sparkSpeed = size === 'ion' ? 12.2 : size === 'large' ? 8.6 : size === 'medium' ? 6.2 : 4.2;
    this.emitParticles(x, 0.48, z, sparkCount, 0xff9b28, sparkSpeed, -10.5, size === 'ion' ? 1.85 : 1.25, 0.72);
    this.emitParticles(x, 0.42, z, Math.ceil(sparkCount * 0.45), colorHex, sparkSpeed * 0.82, -11, 1.05, 0.56);

    // 3. Blazing core flames + rising fireball + billowing soot mushroom smoke
    const flameCount = size === 'ion' ? 12 : size === 'large' ? 8 : size === 'medium' ? 5 : 3;
    this.emitFluidPlume(x, 0.28, z, 'flame', flameCount, size === 'ion' ? 0xd8b4fe : 0xffb347, scale * 1.15);

    if (size !== 'small') {
      const shards = size === 'ion' ? 26 : size === 'large' ? 20 : 12;
      const blast = size === 'ion' ? 10.2 : size === 'large' ? 7.8 : 5.8;
      this.spawnChaosFracture(x, z, shards, colorHex, blast);

      const fluidCount = size === 'ion' ? 16 : size === 'large' ? 11 : 6;
      this.emitFluidPlume(x, 0.34, z, 'fireball', fluidCount, size === 'ion' ? 0xa855f7 : 0xff8a24, scale);
      this.emitFluidPlume(x, 0.55, z, 'ember_smoke', Math.ceil(fluidCount * 0.75), 0x111419, scale);
      this.emitFluidPlume(x, 0.16, z, 'shock_mist', Math.ceil(fluidCount * 0.65), 0x94a3b8, scale);

      const decalRadius = size === 'ion' ? 4.6 : size === 'large' ? 2.6 : 1.65;
      this.spawnDecal(x, z, decalRadius, 'scorch');
    } else {
      this.emitFluidPlume(x, 0.3, z, 'fireball', 2, 0xff8a24, 0.65);
      this.emitFluidPlume(x, 0.4, z, 'ember_smoke', 2, 0x1a1f27, 0.65);
      this.spawnDecal(x, z, 0.85, 'scorch');
    }
  }

  /**
   * Dramatic 3D Nuclear Weapon Detonation:
   * - Blinding incandescent flash sphere
   * - Rising fiery mushroom stem + billowing glowing mushroom cap
   * - Expanding ground shockwave torus ring
   * - Massive scorch crater, flying glowing debris & billowing dark smoke column
   */
  triggerNuclearDetonation(x: number, z: number, radius: number, colorHex: number): void {
    const r = Math.max(4.5, radius);

    // 1. Blinding thermal flash
    this.spawnBlastFlash(x, 0.9, z, 0xfff8dc, r * 1.45, 0.62);
    this.spawnBlastFlash(x, 0.6, z, colorHex, r * 1.1, 0.9);

    // 2. Massive spark & debris storm
    this.emitParticles(x, 0.6, z, 96, 0xffb347, 15.5, -10.0, 2.2, 1.15);
    this.emitParticles(x, 0.8, z, 64, colorHex, 13.0, -9.2, 1.9, 1.0);
    this.spawnChaosFracture(x, z, 32, colorHex, 12.5);

    // 3. Multi-layer rising fireball + dense mushroom smoke plumes
    this.emitFluidPlume(x, 0.4, z, 'flame', 16, 0xffa62b, 2.3);
    this.emitFluidPlume(x, 1.6, z, 'fireball', 18, colorHex, 2.6);
    this.emitFluidPlume(x, 3.2, z, 'ember_smoke', 16, 0x181c24, 2.8);
    this.emitFluidPlume(x, 0.25, z, 'shock_mist', 14, 0xe2e8f0, 2.5);
    this.spawnDecal(x, z, r * 0.95, 'scorch');

    // 4. Sculpted 3D Mushroom Cloud + Shockwave Ring Group
    const group = new THREE.Group();
    group.position.set(x, 0.1, z);

    const shockRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.0, 0.18, 10, 42),
      new THREE.MeshBasicMaterial({
        color: colorHex,
        transparent: true,
        opacity: 0.92,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    shockRing.rotation.x = Math.PI / 2;
    shockRing.position.y = 0.25;
    group.add(shockRing);

    const stemMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.55, 1.15, 3.6, 14, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0xff7b29,
        transparent: true,
        opacity: 0.78,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    stemMesh.position.y = 1.6;
    group.add(stemMesh);

    const capMesh = new THREE.Mesh(
      new THREE.SphereGeometry(1.85, 18, 14),
      new THREE.MeshBasicMaterial({
        color: colorHex,
        transparent: true,
        opacity: 0.82,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    capMesh.scale.set(1.35, 0.68, 1.35);
    capMesh.position.y = 3.2;
    group.add(capMesh);

    this.tacticalGroup.add(group);
    this.tacticalEffects.push({
      group,
      kind: 'nuclear_mushroom',
      age: 0,
      life: 4.8,
      radius: r,
      shockRing,
      stemMesh,
      capMesh,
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

  update(dt: number, camera: THREE.Camera): void {
    // 1. Update Niagara Particles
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
      this.px[i] += this.pvx[i] * dt;
      this.py[i] += this.pvy[i] * dt;
      this.pz[i] += this.pvz[i] * dt;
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

    // 4. Update Niagara Ribbons (projectiles & missiles)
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

        if (r.isMissile && Math.random() < 0.5) {
          this.emitFluidPlume(_tmpA.x, _tmpA.y, _tmpA.z, 'damage_smoke', 1, 0x333b48, 0.72);
        }

        if (progress >= 1) {
          r.impacted = true;
          r.headMesh.visible = false;
          this.emitParticles(
            r.end.x,
            r.end.y,
            r.end.z,
            r.isMissile ? 16 : 8,
            0xff9b28,
            r.isMissile ? 6.0 : 4.0,
            -9,
            r.isMissile ? 1.15 : 0.8,
            0.38,
          );
          if (r.isMissile) {
            this.spawnBlastFlash(r.end.x, r.end.y, r.end.z, 0xffd27a, 1.45, 0.18);
            this.emitFluidPlume(r.end.x, r.end.y, r.end.z, 'flame', 3, 0xff9b28, 0.95);
            this.emitFluidPlume(r.end.x, r.end.y, r.end.z, 'fireball', 3, r.colorHex, 0.85);
            this.spawnDecal(r.end.x, r.end.z, Math.max(1.0, r.splashRadius * 0.95), 'scorch');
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

      const baseHalfW = r.isMissile ? 0.14 : 0.075;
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

    // 5. Update Niagara Fluids Volumetric Smoke, Flames & Fireballs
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
      puff.x += (puff.vx + curlX) * dt;
      puff.y += puff.vy * dt;
      puff.z += (puff.vz + curlZ) * dt;
      puff.vx *= 0.96;
      puff.vz *= 0.96;

      const scale = puff.startScale + (puff.endScale - puff.startScale) * Math.pow(t, 0.72);
      puff.mesh.position.set(puff.x, puff.y, puff.z);
      puff.mesh.quaternion.copy(camera.quaternion);
      puff.mesh.rotateZ(puff.age * puff.rotSpeed + puff.seed);
      if (puff.kind === 'flame') {
        // Stretch flames vertically so tongues lick upwards realistically
        const flicker = 0.88 + Math.sin(puff.age * 28 + puff.seed) * 0.14;
        puff.mesh.scale.set(scale * 0.85 * flicker, scale * 1.38 * flicker, 1);
      } else {
        puff.mesh.scale.set(scale, scale, 1);
      }

      const mat = puff.mesh.material as THREE.MeshBasicMaterial;
      if (puff.kind === 'flame') {
        // White-yellow hot base -> deep orange -> crimson fade out
        if (t < 0.3) {
          mat.color.setRGB(1.0, 0.92 - t * 0.8, 0.65 - t * 1.6);
        } else {
          const s = (t - 0.3) / 0.7;
          mat.color.setRGB(1.0 - s * 0.15, 0.68 * (1 - s) + 0.16 * s, 0.14 * (1 - s));
        }
        const env = t < 0.18 ? t / 0.18 : 1 - (t - 0.18) / 0.82;
        mat.opacity = env * 0.94;
      } else if (puff.kind === 'fireball') {
        // Thermal ramp: white-gold -> blazing orange -> deep crimson -> dark curling smoke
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
        mat.opacity = env * 0.66;
      } else {
        const env = t < 0.2 ? t / 0.2 : 1 - (t - 0.2) / 0.8;
        mat.opacity = env * 0.5;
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

    // 7. Slowly fade old ground decals so battlefield stays crisp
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

    // 8. Update 3D Nuclear Mushroom Clouds, Shield Domes, Orbital Beams & Tactical Scan Rings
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
        const ringExpand = 0.5 + Math.pow(t, 0.55) * fx.radius * 1.45;
        if (fx.shockRing) {
          fx.shockRing.scale.set(ringExpand, ringExpand, 1);
          (fx.shockRing.material as THREE.MeshBasicMaterial).opacity = Math.max(0, (1 - t * 1.35) * 0.92);
        }
        const rise = 0.4 + Math.pow(t, 0.62) * 2.2;
        if (fx.stemMesh) {
          fx.stemMesh.scale.set(1 + t * 0.55, rise, 1 + t * 0.55);
          fx.stemMesh.position.y = 1.4 * rise;
          (fx.stemMesh.material as THREE.MeshBasicMaterial).opacity = Math.max(0, (1 - t) * 0.78);
        }
        if (fx.capMesh) {
          const capScale = 0.55 + Math.pow(t, 0.5) * (fx.radius * 0.42);
          fx.capMesh.scale.set(capScale * 1.38, capScale * 0.65, capScale * 1.38);
          fx.capMesh.position.y = 2.6 * rise + 0.8;
          (fx.capMesh.material as THREE.MeshBasicMaterial).opacity = Math.max(0, (1 - t * 0.92) * 0.84);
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
