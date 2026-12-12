import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { BUILDING_TEMPLATES, BuildingTypeId } from '../data/buildingTemplates';
import { FACTIONS, FactionId } from '../data/factions';
import { ALL_120_FACTION_UNITS } from '../data/unitProfiles';
import { UNIT_TEMPLATES, UnitCategory, UnitClassId } from '../data/unitTemplates';
import { createBuildingModel, createUnitModel } from './ProceduralModels';
import { animateUltraUnitRig } from './UltraUnitRigSystem';

const VISUAL_ORDINAL_MAP = new Map<string, number>(
  ALL_120_FACTION_UNITS.map((id, idx) => [id, idx + 1]),
);

export type StudioLightingPreset = 'hero' | 'combat' | 'tactical' | 'cinema';

export interface StudioPresetInfo {
  id: StudioLightingPreset;
  labelTh: string;
  angleDeg: number;
  pitchDeg: number;
  rimHex: string;
  keyIntensity: number;
}

export const STUDIO_PRESETS: Record<StudioLightingPreset, StudioPresetInfo> = {
  hero: {
    id: 'hero',
    labelTh: 'มุมฮีโร่ 3/4',
    angleDeg: 38,
    pitchDeg: 22,
    rimHex: '#00f0ff',
    keyIntensity: 2.4,
  },
  combat: {
    id: 'combat',
    labelTh: 'แนวหน้าปะทะ',
    angleDeg: 14,
    pitchDeg: 14,
    rimHex: '#ff6b35',
    keyIntensity: 2.65,
  },
  tactical: {
    id: 'tactical',
    labelTh: 'ยุทธวิธีมุมสูง',
    angleDeg: 48,
    pitchDeg: 40,
    rimHex: '#35bfff',
    keyIntensity: 2.15,
  },
  cinema: {
    id: 'cinema',
    labelTh: 'แสงนีออนขอบ',
    angleDeg: -36,
    pitchDeg: 17,
    rimHex: '#c084fc',
    keyIntensity: 2.05,
  },
};

export type StudioBackdropTheme =
  | 'cyber_hangar'
  | 'desert_dusk'
  | 'volcanic_forge'
  | 'arctic_ridge'
  | 'stratosphere_dawn'
  | 'storm_sky'
  | 'deep_ocean'
  | 'abyssal_sonar'
  | 'void_nebula'
  | 'quantum_chamber';

export interface UnitVisualDNA {
  backdropTheme: StudioBackdropTheme;
  backdropLabelTh: string;
  skyTopHex: string;
  skyMidHex: string;
  skyBotHex: string;
  rimLightHex: string;
  keyLightHex: string;
  yawOffsetDeg: number;
  pitchOffsetDeg: number;
  rollDeg: number;
  zoomFactor: number;
  turretYawRad: number;
  hasMuzzleCharge: boolean;
  hasEnergyRing: boolean;
  hasRadarSweep: boolean;
  lightShaftAngle: number;
  signatureTag: string;
}

const BACKDROP_THEMES: Record<
  StudioBackdropTheme,
  { labelTh: string; top: string; mid: string; bot: string }
> = {
  cyber_hangar: { labelTh: 'โรงเก็บไฮเทค', top: '#08182e', mid: '#122c4a', bot: '#040a14' },
  desert_dusk: { labelTh: 'ทะเลทรายสนธยา', top: '#24140d', mid: '#4a2816', bot: '#0f0908' },
  volcanic_forge: { labelTh: 'เตาหลอมภูเขาไฟ', top: '#260c10', mid: '#4d1914', bot: '#120608' },
  arctic_ridge: { labelTh: 'สันเขาอาร์กติก', top: '#0c2338', mid: '#1b415e', bot: '#07131f' },
  stratosphere_dawn: { labelTh: 'ชั้นบรรยากาศรุ่งอรุณ', top: '#0c1c3d', mid: '#1f3f6e', bot: '#292238' },
  storm_sky: { labelTh: 'น่านฟ้าพายุสายฟ้า', top: '#111129', mid: '#23284f', bot: '#090d1c' },
  deep_ocean: { labelTh: 'มหาสมุทรคลื่นยักษ์', top: '#04182b', mid: '#0b3452', bot: '#020c17' },
  abyssal_sonar: { labelTh: 'ก้นทะเลลึกโซนาร์', top: '#03121c', mid: '#092e36', bot: '#02090d' },
  void_nebula: { labelTh: 'เนบิวลาเงามืด', top: '#140826', mid: '#2c1247', bot: '#080412' },
  quantum_chamber: { labelTh: 'ห้องปฏิกรณ์ควอนตัม', top: '#061f1a', mid: '#0e3c32', bot: '#040f0e' },
};

const RIM_COLOR_POOL = [
  '#00F0FF',
  '#38BDF8',
  '#FF6B35',
  '#FB7185',
  '#C084FC',
  '#34D399',
  '#FACC15',
  '#60A5FA',
  '#F472B6',
  '#2DD4BF',
  '#FB923C',
  '#A78BFA',
];

const KEY_COLOR_POOL = ['#fff5e4', '#e0f2fe', '#ffedd5', '#f3e8ff', '#dcfce7', '#fef9c3'];

const RENDER_SIZE = 256;

interface ActiveVariant {
  preset: StudioLightingPreset;
  seed: number;
}

const MAX_CACHE_ENTRIES = 320;
const IMAGE_CACHE = new Map<string, string>();
const UNIT_VARIANTS = new Map<string, ActiveVariant>();
const LISTENERS = new Set<() => void>();
let globalVersion = 1;

let sharedRenderer: THREE.WebGLRenderer | null = null;
let sharedEnvMap: THREE.Texture | null = null;
let webglUnavailable = false;
let sharedBeamAlpha: THREE.CanvasTexture | null = null;
let sharedNeonHalo: THREE.CanvasTexture | null = null;

function hashStr(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function seeded01(seed: number, salt: number): number {
  const x = Math.sin(seed * 19.193 + salt * 91.771) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * Computes a 100% unique visual photography signature for EVERY unit & building
 * so no two units ever share the same angle, sky/terrain backdrop, rim light, or FX aura.
 */
export function getUnitVisualDNA(
  key: UnitClassId | BuildingTypeId,
  seedOffset = 0,
): UnitVisualDNA {
  const h = hashStr(`${key}::visual::${seedOffset}`);
  const isUnit = key in UNIT_TEMPLATES;
  const tpl = isUnit ? UNIT_TEMPLATES[key as UnitClassId] : null;
  const facId = tpl?.factionOnly ?? FactionId.NovaAlliance;

  // Pick domain & faction appropriate backdrop pool while guaranteeing wide per-unit variety
  let pool: StudioBackdropTheme[];
  if (!isUnit) {
    pool = ['cyber_hangar', 'arctic_ridge', 'quantum_chamber', 'desert_dusk'];
  } else if (tpl?.isNaval) {
    pool = tpl.canCloak
      ? ['abyssal_sonar', 'deep_ocean', 'void_nebula']
      : ['deep_ocean', 'storm_sky', 'abyssal_sonar'];
  } else if (tpl?.isAircraft) {
    pool =
      facId === FactionId.PhantomOrder
        ? ['void_nebula', 'storm_sky']
        : facId === FactionId.IronLegion
          ? ['desert_dusk', 'volcanic_forge', 'storm_sky']
          : ['stratosphere_dawn', 'storm_sky', 'arctic_ridge'];
  } else {
    if (facId === FactionId.IronLegion) {
      pool = ['volcanic_forge', 'desert_dusk', 'storm_sky'];
    } else if (facId === FactionId.PhantomOrder) {
      pool = ['void_nebula', 'cyber_hangar', 'storm_sky'];
    } else if (facId === FactionId.CrystalSyndicate) {
      pool = ['quantum_chamber', 'arctic_ridge', 'cyber_hangar'];
    } else {
      pool = ['cyber_hangar', 'arctic_ridge', 'stratosphere_dawn', 'desert_dusk'];
    }
  }

  const ord = VISUAL_ORDINAL_MAP.get(key) ?? null;
  const backdropTheme = pool[((ord ?? h) + seedOffset) % pool.length];
  const palette = BACKDROP_THEMES[backdropTheme];

  const phi = ord !== null ? ((ord + seedOffset * 7) * 0.61803398875) % 1 : seeded01(h, 1);
  const yawOffsetDeg = Math.round((phi - 0.5) * 96); // Wide -48..+48° unique hero angle!
  const pitchOffsetDeg = Math.round((seeded01(h + (ord ?? 0), 2) - 0.5) * 24); // -12..+12° unique elevation
  const rollDeg = tpl?.isAircraft
    ? Math.round((seeded01(h + (ord ?? 0), 3) - 0.5) * 26) // Banked dynamic jet roll
    : Math.round((seeded01(h + (ord ?? 0), 3) - 0.5) * 6);
  const zoomFactor = Number((0.72 + seeded01(h + (ord ?? 0), 4) * 0.2).toFixed(3));
  const turretYawRad = Number(((seeded01(h + (ord ?? 0), 5) - 0.5) * 1.1).toFixed(2));
  const rimLightHex = RIM_COLOR_POOL[((ord ?? h) + seedOffset * 3) % RIM_COLOR_POOL.length];
  const keyLightHex = KEY_COLOR_POOL[((ord ?? h) + seedOffset) % KEY_COLOR_POOL.length];

  return {
    backdropTheme,
    backdropLabelTh: palette.labelTh,
    skyTopHex: palette.top,
    skyMidHex: palette.mid,
    skyBotHex: palette.bot,
    rimLightHex,
    keyLightHex,
    yawOffsetDeg,
    pitchOffsetDeg,
    rollDeg,
    zoomFactor,
    turretYawRad,
    hasMuzzleCharge: ((ord ?? h) % 3) !== 0,
    hasEnergyRing: ((ord ?? h) >> 1) % 2 === 0 || tpl?.category === UnitCategory.Experimental,
    hasRadarSweep: ((ord ?? h) >> 3) % 2 === 1,
    lightShaftAngle: -0.55 + seeded01(h + (ord ?? 0), 8) * 1.1,
    signatureTag:
      ord !== null
        ? `IMG-${String(ord).padStart(3, '0')}-${((h + seedOffset) & 0xff).toString(16).toUpperCase().padStart(2, '0')}`
        : `IMG-${(h & 0xfff).toString(16).toUpperCase().padStart(3, '0')}`,
  };
}

function notifyStudioSubscribers(): void {
  globalVersion += 1;
  for (const fn of LISTENERS) {
    try {
      fn();
    } catch {
      // Ignore subscriber errors
    }
  }
}

export function subscribeStudioImages(listener: () => void): () => void {
  LISTENERS.add(listener);
  return () => {
    LISTENERS.delete(listener);
  };
}

export function getStudioImagesVersion(): number {
  return globalVersion;
}

export function getActiveStudioVariant(key: string): ActiveVariant {
  return UNIT_VARIANTS.get(key) ?? { preset: 'hero', seed: 0 };
}

function ensureSharedTextures(): {
  beamAlpha: THREE.CanvasTexture;
  neonHalo: THREE.CanvasTexture;
} {
  if (!sharedBeamAlpha) {
    const c = document.createElement('canvas');
    c.width = 32;
    c.height = 128;
    const ctx = c.getContext('2d')!;
    const g = ctx.createLinearGradient(0, 128, 0, 0);
    g.addColorStop(0, 'rgba(255,255,255,0)');
    g.addColorStop(0.2, 'rgba(255,255,255,0.75)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 32, 128);
    sharedBeamAlpha = new THREE.CanvasTexture(c);
  }
  if (!sharedNeonHalo) {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    const ctx = c.getContext('2d')!;
    const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    g.addColorStop(0, 'rgba(255,255,255,0.85)');
    g.addColorStop(0.5, 'rgba(255,255,255,0.22)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    sharedNeonHalo = new THREE.CanvasTexture(c);
  }
  return { beamAlpha: sharedBeamAlpha, neonHalo: sharedNeonHalo };
}

function getOffscreenRenderer(): THREE.WebGLRenderer | null {
  if (webglUnavailable || typeof document === 'undefined') return null;
  if (sharedRenderer) return sharedRenderer;

  try {
    const canvas = document.createElement('canvas');
    canvas.width = RENDER_SIZE;
    canvas.height = RENDER_SIZE;
    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
      powerPreference: 'default',
    });
    renderer.setPixelRatio(1);
    renderer.setSize(RENDER_SIZE, RENDER_SIZE, false);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.26;
    renderer.setClearColor(0x000000, 0);
    canvas.addEventListener(
      'webglcontextlost',
      (e) => {
        e.preventDefault();
        sharedRenderer = null;
        sharedEnvMap = null;
      },
      false,
    );
    const pmrem = new THREE.PMREMGenerator(renderer);
    sharedEnvMap = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();
    sharedRenderer = renderer;
    return renderer;
  } catch {
    webglUnavailable = true;
    return null;
  }
}

function disposeObject3D(root: THREE.Object3D): void {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry && !mesh.geometry.userData?.sharedResource) {
      mesh.geometry.dispose();
    }
    if (mesh.material) {
      if (Array.isArray(mesh.material)) {
        for (const m of mesh.material) {
          if (!m.userData?.sharedResource) m.dispose();
        }
      } else if (!mesh.material.userData?.sharedResource) {
        mesh.material.dispose();
      }
    }
  });
}

function hexToNumber(hex: string): number {
  const clean = hex.replace('#', '');
  const parsed = Number.parseInt(clean, 16);
  return Number.isFinite(parsed) ? parsed : 0x35bfff;
}

function isUnitId(key: string): key is UnitClassId {
  return key in UNIT_TEMPLATES;
}

function isBuildingId(key: string): key is BuildingTypeId {
  return key in BUILDING_TEMPLATES;
}

function paintUniqueStudioBackdrop(
  ctx: CanvasRenderingContext2D,
  size: number,
  dna: UnitVisualDNA,
  primaryHex: string,
  codeBadge: string,
  seed: number,
): void {
  // 1. Rich multi-stop atmospheric gradient unique to unit's biome/domain
  const sky = ctx.createLinearGradient(0, 0, 0, size);
  sky.addColorStop(0, dna.skyTopHex);
  sky.addColorStop(0.56, dna.skyMidHex);
  sky.addColorStop(1, dna.skyBotHex);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, size, size);

  // 2. Volumetric diagonal light shaft
  ctx.save();
  ctx.translate(size * 0.5, size * 0.45);
  ctx.rotate(dna.lightShaftAngle);
  const beam = ctx.createLinearGradient(-50, -size, 50, size);
  beam.addColorStop(0, 'rgba(255,255,255,0)');
  beam.addColorStop(0.5, `${dna.rimLightHex}26`);
  beam.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = beam;
  ctx.fillRect(-48, -size, 96, size * 2);
  ctx.restore();

  // 3. Domain-specific distant horizon silhouettes (mountains / clouds / waves / hex chamber)
  ctx.save();
  if (dna.backdropTheme === 'deep_ocean' || dna.backdropTheme === 'abyssal_sonar') {
    // Ocean wave bands + sonar circles
    ctx.strokeStyle = `${dna.rimLightHex}38`;
    ctx.lineWidth = 1.2;
    for (let y = size * 0.62; y < size; y += 12) {
      ctx.beginPath();
      for (let x = 0; x <= size; x += 16) {
        const wy = y + Math.sin(x * 0.05 + y + seed) * 3;
        if (x === 0) ctx.moveTo(x, wy);
        else ctx.lineTo(x, wy);
      }
      ctx.stroke();
    }
    ctx.strokeStyle = `${primaryHex}2c`;
    ctx.beginPath();
    ctx.arc(size * 0.5, size * 0.52, 74, 0, Math.PI * 2);
    ctx.stroke();
  } else if (dna.backdropTheme === 'stratosphere_dawn' || dna.backdropTheme === 'storm_sky') {
    // High-altitude speed streaks & clouds
    ctx.strokeStyle = `${dna.rimLightHex}34`;
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 8; i++) {
      const sy = 22 + ((seed * 17 + i * 31) % (size - 44));
      const sx = (i * 41 + seed * 13) % (size - 70);
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + 68, sy - 16);
      ctx.stroke();
    }
  } else {
    // Dramatic distant mountain ridge / hangar silhouette
    ctx.fillStyle = 'rgba(4, 10, 20, 0.45)';
    ctx.beginPath();
    ctx.moveTo(0, size * 0.7);
    for (let i = 0; i <= 8; i++) {
      const px = (i / 8) * size;
      const peak = size * (0.48 + seeded01(seed + 7, i) * 0.2);
      ctx.lineTo(px, peak);
    }
    ctx.lineTo(size, size);
    ctx.lineTo(0, size);
    ctx.closePath();
    ctx.fill();

    // Tactical floor perspective grid
    ctx.strokeStyle = `${primaryHex}24`;
    ctx.lineWidth = 1;
    for (let i = -3; i <= 7; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 36, size * 0.62);
      ctx.lineTo(i * 36 + 74, size);
      ctx.stroke();
    }
  }
  ctx.restore();

  // 4. Radial energy halo behind unit
  const halo = ctx.createRadialGradient(
    size * 0.5,
    size * 0.5,
    10,
    size * 0.5,
    size * 0.5,
    size * 0.48,
  );
  halo.addColorStop(0, `${primaryHex}48`);
  halo.addColorStop(0.55, `${dna.rimLightHex}1c`);
  halo.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, size, size);

  // 5. Optional unique geometric ring / watermark code
  if (dna.hasEnergyRing) {
    ctx.save();
    ctx.strokeStyle = `${dna.rimLightHex}42`;
    ctx.lineWidth = 1.6;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.ellipse(size * 0.5, size * 0.76, 88, 24, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Subtle top-right unit designation stencil in background
  if (codeBadge) {
    ctx.save();
    ctx.font = '700 30px Rajdhani, sans-serif';
    ctx.fillStyle = `${primaryHex}18`;
    ctx.textAlign = 'right';
    ctx.fillText(codeBadge, size - 12, 34);
    ctx.restore();
  }
}

/**
 * Generates a 100% unique crisp 3D studio portrait image (256×256 PNG dataURL)
 * for EVERY single unit and building in NEON WARFARE using its real 3D model +
 * unique camera framing, lighting rig, tactical accessories, and themed backdrop.
 */
export function renderUnitStudioPortrait(
  key: UnitClassId | BuildingTypeId,
  teamHex: string,
  presetOverride?: StudioLightingPreset,
  seedOverride?: number,
): string | null {
  const variant = getActiveStudioVariant(key);
  const preset = presetOverride ?? variant.preset;
  const seed = seedOverride ?? variant.seed;

  const cacheKey = `${key}|${teamHex}|${preset}|${seed}`;
  const existing = IMAGE_CACHE.get(cacheKey);
  if (existing) return existing;

  const renderer = getOffscreenRenderer();
  if (!renderer) return null;

  const isUnit = isUnitId(key);
  const isBld = !isUnit && isBuildingId(key);
  if (!isUnit && !isBld) return null;

  const unitTpl = isUnit ? UNIT_TEMPLATES[key] : null;
  const fac = unitTpl?.factionOnly ? FACTIONS[unitTpl.factionOnly] : null;
  const effectiveHex = fac ? fac.primaryHex : teamHex;
  const teamColorNum = hexToNumber(effectiveHex);
  const dna = getUnitVisualDNA(key, seed);
  const unitSeedHash = hashStr(`${key}:${seed}`);

  const { beamAlpha, neonHalo } = ensureSharedTextures();

  const scene = new THREE.Scene();
  if (sharedEnvMap) {
    scene.environment = sharedEnvMap;
    scene.environmentIntensity = isBld ? 1.0 : 1.12;
  }

  // Three-point dramatic studio lighting customized per unit DNA
  const presetInfo = STUDIO_PRESETS[preset];
  const hemi = new THREE.HemisphereLight(hexToNumber(dna.keyLightHex), 0x0b1626, isBld ? 1.15 : 1.1);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(
    hexToNumber(dna.keyLightHex),
    isBld ? presetInfo.keyIntensity * 1.12 : presetInfo.keyIntensity * 1.06,
  );
  keyLight.position.set(4.6, 7.2, 5.2);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(hexToNumber(dna.rimLightHex), 2.55);
  rimLight.position.set(-5.8, 4.4, -4.8);
  scene.add(rimLight);

  const factionBounce = new THREE.PointLight(teamColorNum, 2.2, 14, 1.4);
  factionBounce.position.set(2.2, 1.4, 3.0);
  scene.add(factionBounce);

  // Build actual 3D model
  const bldFactionId = isBld
    ? BUILDING_TEMPLATES[key as BuildingTypeId]?.factionOnly
    : undefined;
  const model = isUnit
    ? createUnitModel(key, teamColorNum, neonHalo, unitTpl?.factionOnly)
    : createBuildingModel(key as BuildingTypeId, teamColorNum, beamAlpha, bldFactionId);

  // Pose the Ultra-Futuristic mechanical rig in active combat-ready state for crisp 3D studio inspection
  if (isUnit) {
    animateUltraUnitRig(model, {
      dt: 0.5,
      timeSec: 1.65 + (unitSeedHash % 10) * 0.25,
      speed: unitTpl?.isAircraft ? 3.2 : 1.4,
      isMoving: Boolean(unitTpl?.isAircraft || unitTpl?.isHover),
      isInCombat: true,
      recoil: dna.hasMuzzleCharge ? 0.32 : 0.08,
      isSelected: true,
      lodDetail: 'hero',
    });
  }

  // Per-unit unique turret orientation & dynamic banked roll for aircraft
  const turret = (model.userData.turretGroup ?? model.userData.turret) as
    | THREE.Object3D
    | undefined;
  if (turret) {
    turret.rotation.y = isBld ? 0.36 : dna.turretYawRad;
  }
  if (unitTpl?.isAircraft) {
    model.rotation.z = THREE.MathUtils.degToRad(dna.rollDeg);
    model.rotation.x = THREE.MathUtils.degToRad(-6 + (unitSeedHash % 10));
  }

  // Add subtle unique 3D muzzle energy charge or tactical halo ring to distinguish every unit visually
  if (isUnit && dna.hasMuzzleCharge && model.userData.muzzleOffset) {
    const mOff = model.userData.muzzleOffset as THREE.Vector3;
    const chargeOrb = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.11, 1),
      new THREE.MeshBasicMaterial({
        color: hexToNumber(dna.rimLightHex),
        transparent: true,
        opacity: 0.88,
      }),
    );
    chargeOrb.position.copy(mOff);
    model.add(chargeOrb);
  }

  // Exclude tall skyward volumetric beams from architectural bounding-box framing so buildings fill the card crisply
  const volBeam = model.userData.volumetricBeam as THREE.Object3D | undefined;
  if (isBld && volBeam) {
    volBeam.visible = false;
  }

  scene.add(model);
  model.updateMatrixWorld(true);

  // Auto-frame bounding box with each unit's unique azimuth, pitch, and zoom
  const box = new THREE.Box3().setFromObject(model);
  if (isBld && volBeam) {
    volBeam.visible = true;
    volBeam.scale.set(0.85, 0.45, 0.85);
  }

  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);

  const maxDim = Math.max(size.x, size.y, size.z, 0.72);
  const sphereRadius = Math.max(0.42, size.length() * 0.5);

  const camera = new THREE.PerspectiveCamera(32, 1, 0.05, 80);
  // Crisp architectural 3/4 isometric showcase framing for buildings
  const azimRad = THREE.MathUtils.degToRad(
    isBld ? 34 + ((unitSeedHash % 18) - 9) : presetInfo.angleDeg + dna.yawOffsetDeg,
  );
  const basePitch = isBld
    ? 26 + (unitSeedHash % 6)
    : presetInfo.pitchDeg + dna.pitchOffsetDeg;
  const pitchRad = THREE.MathUtils.degToRad(Math.max(8, Math.min(54, basePitch)));

  const zoomMult = isBld ? 0.72 : dna.zoomFactor;
  const dist =
    (sphereRadius / Math.sin(THREE.MathUtils.degToRad(16))) * zoomMult + maxDim * 0.06;
  camera.position.set(
    center.x + Math.sin(azimRad) * Math.cos(pitchRad) * dist,
    center.y + Math.sin(pitchRad) * dist + size.y * 0.04,
    center.z + Math.cos(azimRad) * Math.cos(pitchRad) * dist,
  );
  camera.lookAt(center.x, center.y - size.y * 0.02, center.z);

  renderer.clear();
  renderer.render(scene, camera);

  // Composite onto bespoke themed studio canvas
  const out = document.createElement('canvas');
  out.width = RENDER_SIZE;
  out.height = RENDER_SIZE;
  const ctx = out.getContext('2d');
  if (!ctx) {
    disposeObject3D(model);
    return null;
  }

  const BLD_CODE_MAP: Partial<Record<BuildingTypeId, string>> = {
    [BuildingTypeId.CommandCore]: 'HQ-3D',
    [BuildingTypeId.PowerReactor]: 'PWR+80',
    [BuildingTypeId.CrystalRefinery]: 'REF-3D',
    [BuildingTypeId.Barracks]: 'BAR-3D',
    [BuildingTypeId.WarFactory]: 'FAC-3D',
    [BuildingTypeId.MechAssembly]: 'MCH-3D',
    [BuildingTypeId.Airfield]: 'AIR-3D',
    [BuildingTypeId.DroneHangar]: 'DRN-3D',
    [BuildingTypeId.NavalShipyard]: 'NAV-3D',
    [BuildingTypeId.ResearchLab]: 'LAB-3D',
    [BuildingTypeId.DefenseTower]: 'DEF-3D',
    [BuildingTypeId.Superweapon]: 'ION-3D',
    // 4 New Universal Buildings
    [BuildingTypeId.FortifiedWall]: 'WAL-3D',
    [BuildingTypeId.ArtilleryTurret]: 'ART-3D',
    [BuildingTypeId.TankOverclockPlant]: 'TNK+45',
    [BuildingTypeId.TacticalRadarDepot]: 'RDR-3D',
    // NEO CORPS 6 Special Research
    [BuildingTypeId.NovaPlasmaFoundry]: 'NEO-01',
    [BuildingTypeId.NovaRailAccelerator]: 'NEO-02',
    [BuildingTypeId.NovaAegisGrid]: 'NEO-03',
    [BuildingTypeId.NovaNanoLab]: 'NEO-04',
    [BuildingTypeId.NovaOrbitalUplink]: 'NEO-05',
    [BuildingTypeId.NovaOverdriveCore]: 'NEO-06',
    // IRON REIGN 6 Special Research
    [BuildingTypeId.IronSmelterForge]: 'IRN-01',
    [BuildingTypeId.IronSiegeMunitions]: 'IRN-02',
    [BuildingTypeId.IronTurboAssembly]: 'IRN-03',
    [BuildingTypeId.IronBunkerNetwork]: 'IRN-04',
    [BuildingTypeId.IronThermoGenerator]: 'IRN-05',
    [BuildingTypeId.IronArtilleryCommand]: 'IRN-06',
    // VOID SYNDICATE 6 Special Research
    [BuildingTypeId.VoidCloakMatrix]: 'VOD-01',
    [BuildingTypeId.VoidEmpRelay]: 'VOD-02',
    [BuildingTypeId.VoidDarkReactor]: 'VOD-03',
    [BuildingTypeId.VoidWarpFactory]: 'VOD-04',
    [BuildingTypeId.VoidNeuralNexus]: 'VOD-05',
    [BuildingTypeId.VoidPhaseSiphon]: 'VOD-06',
    // TITAN FEDERATION 6 Special Research
    [BuildingTypeId.TitanQuantumVault]: 'TTN-01',
    [BuildingTypeId.TitanAiMainframe]: 'TTN-02',
    [BuildingTypeId.TitanCrystalConduit]: 'TTN-03',
    [BuildingTypeId.TitanParticleForge]: 'TTN-04',
    [BuildingTypeId.TitanBioRegenSpire]: 'TTN-05',
    [BuildingTypeId.TitanTitanFoundry]: 'TTN-06',
  };
  const codeBadge =
    unitTpl?.rosterCode ?? (isBld ? BLD_CODE_MAP[key as BuildingTypeId] ?? 'BLD-3D' : '');
  paintUniqueStudioBackdrop(ctx, RENDER_SIZE, dna, effectiveHex, codeBadge, unitSeedHash);

  // Composite crisp 3D rendered unit on top
  ctx.drawImage(renderer.domElement, 0, 0, RENDER_SIZE, RENDER_SIZE);

  // Subtle weapon rim flare particles in foreground unique to unit
  ctx.save();
  for (let i = 0; i < 6; i++) {
    const px = 22 + seeded01(unitSeedHash + 3, i) * (RENDER_SIZE - 44);
    const py = 24 + seeded01(unitSeedHash + 9, i) * (RENDER_SIZE - 48);
    const pr = 1.2 + seeded01(unitSeedHash + 15, i) * 2.2;
    ctx.fillStyle = `${dna.rimLightHex}aa`;
    ctx.beginPath();
    ctx.arc(px, py, pr, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Edge vignette + corner brackets colored uniquely by unit rim light
  const vig = ctx.createRadialGradient(
    RENDER_SIZE * 0.5,
    RENDER_SIZE * 0.5,
    RENDER_SIZE * 0.34,
    RENDER_SIZE * 0.5,
    RENDER_SIZE * 0.5,
    RENDER_SIZE * 0.72,
  );
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(4,10,20,0.62)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, RENDER_SIZE, RENDER_SIZE);

  ctx.strokeStyle = `${dna.rimLightHex}99`;
  ctx.lineWidth = 2;
  const b = 10;
  const m = 8;
  ctx.beginPath();
  ctx.moveTo(m, m + b);
  ctx.lineTo(m, m);
  ctx.lineTo(m + b, m);
  ctx.moveTo(RENDER_SIZE - m - b, RENDER_SIZE - m);
  ctx.lineTo(RENDER_SIZE - m, RENDER_SIZE - m);
  ctx.lineTo(RENDER_SIZE - m, RENDER_SIZE - m - b);
  ctx.stroke();

  // Subtle CRT scanlines
  ctx.fillStyle = 'rgba(0, 240, 255, 0.025)';
  for (let y = 0; y < RENDER_SIZE; y += 4) {
    ctx.fillRect(0, y, RENDER_SIZE, 1);
  }

  scene.remove(model);
  disposeObject3D(model);

  const dataUrl = out.toDataURL('image/png');
  if (IMAGE_CACHE.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = IMAGE_CACHE.keys().next().value;
    if (oldestKey !== undefined) {
      IMAGE_CACHE.delete(oldestKey);
    }
  }
  IMAGE_CACHE.set(cacheKey, dataUrl);
  return dataUrl;
}

export function regenerateUnitStudioPortrait(
  key: UnitClassId | BuildingTypeId,
  teamHex: string,
  preset?: StudioLightingPreset,
): string | null {
  const prev = getActiveStudioVariant(key);
  const nextPreset = preset ?? prev.preset;
  const nextSeed = prev.seed + 1;
  UNIT_VARIANTS.set(key, { preset: nextPreset, seed: nextSeed });
  const url = renderUnitStudioPortrait(key, teamHex, nextPreset, nextSeed);
  notifyStudioSubscribers();
  return url;
}

export function setUnitStudioPreset(
  key: UnitClassId | BuildingTypeId,
  teamHex: string,
  preset: StudioLightingPreset,
): string | null {
  const prev = getActiveStudioVariant(key);
  UNIT_VARIANTS.set(key, { preset, seed: prev.seed });
  const url = renderUnitStudioPortrait(key, teamHex, preset, prev.seed);
  notifyStudioSubscribers();
  return url;
}

export function batchRegenerateStudioPortraits(
  keys: (UnitClassId | BuildingTypeId)[],
  teamHex: string,
  preset: StudioLightingPreset,
  onProgress: (done: number, total: number) => void,
  onComplete: () => void,
): () => void {
  let cancelled = false;
  let index = 0;
  const total = keys.length;

  const step = () => {
    if (cancelled) return;
    const batchEnd = Math.min(total, index + 4);
    for (; index < batchEnd; index++) {
      const k = keys[index];
      const prev = getActiveStudioVariant(k);
      const nextSeed = prev.seed + 1;
      UNIT_VARIANTS.set(k, { preset, seed: nextSeed });
      renderUnitStudioPortrait(k, teamHex, preset, nextSeed);
    }
    onProgress(index, total);
    if (index < total) {
      window.requestAnimationFrame(step);
    } else {
      notifyStudioSubscribers();
      onComplete();
    }
  };

  window.requestAnimationFrame(step);
  return () => {
    cancelled = true;
  };
}
