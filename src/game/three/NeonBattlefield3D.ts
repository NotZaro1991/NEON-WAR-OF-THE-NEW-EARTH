import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { SoundEngine } from '../audio/SoundEngine';
import { BIOME_PHOTO_ASSETS } from '../data/biomePhotoAssets';
import { BIOMES, BiomeConfig } from '../data/biomes';
import { BUILDING_TEMPLATES, BuildingTypeId } from '../data/buildingTemplates';
import { FACTIONS } from '../data/factions';
import { DEFAULT_GAME_SETTINGS, GameSettings } from '../data/gameSettings';
import { FACTION_NUCLEAR_WEAPONS, TACTICAL_ABILITY_MAP } from '../data/tacticalSystems';
import { UNIT_TEMPLATES, UnitCategory, WeaponType } from '../data/unitTemplates';
import { VETERANCY_TIERS } from '../data/veterancy';
import { WEATHER_CONFIGS, WeatherType } from '../data/weather';
import {
  GameSimulation,
  isRepairableVehicleClass,
  MAX_WALL_DRAG_SEGMENTS,
} from '../simulation/GameSimulation';
import { POWER_REACTOR_UPGRADE_TIERS } from '../simulation/PowerGridSubsystem';
import {
  BuildingState,
  CameraViewport,
  CoverLevel,
  FogVisibility,
  NaturalMapProp,
  PLAYER_TEAM,
  SimulationEvent,
  TileCoord,
  TileType,
  UnitState,
  VeterancyRank,
} from '../simulation/types';
import {
  CinematicVfxSystem,
  computeWindVector,
  getProgressiveFireSpec,
  mpcUniforms,
  WreckageKind,
} from './CinematicVfxSystem';
import {
  createBuildingModel,
  createFuturisticConstructionRig,
  createProceduralTextureSet,
  createUnitModel,
  NeonBeamTextureSet,
} from './ProceduralModels';
import { createTerrainPbrTextures, TerrainPbrTextureSet } from './TerrainTextures';
import {
  animateUltraUnitRig,
  FACTION_ULTRA_STYLES,
  UltraRigRuntime,
} from './UltraUnitRigSystem';
import {
  AaaHealthBarSystem,
  computeResolutionScaleFactor,
  createHealthBarAnimState,
  getBuildingHealthBarSizing,
  getUnitHealthBarSizing,
  HealthBarAffiliation,
  HealthBarAnimState,
  stepHealthBarAnimState,
} from './AaaHealthBarSystem';
import {
  createAnimatedWaterMaterial,
  enhanceFoliageMaterialWithWind,
  enhanceTerrainMaterialWithWorldShader,
  resolveWorldScalabilityProfile,
  VehicleTrackSystem,
  VolumetricAtmosphereRig,
  worldEnvUniforms,
} from './WorldEnvironmentSystem';

interface ActiveFxItem {
  mesh: THREE.Object3D;
  age: number;
  lifetime: number;
  kind: 'beam' | 'ring' | 'ion_pillar' | 'pulse_marker';
  maxScale: number;
}

interface BuildingVisual {
  root: THREE.Group;
  model: THREE.Group;
  selectRing: THREE.Mesh;
  hpAnim: HealthBarAnimState;
  repairBadge: THREE.Mesh;
  powerBadge?: THREE.Mesh;
  lastPowerMw?: number;
  constructionRig?: THREE.Group;
  burnRig?: THREE.Group;
  typeId: BuildingTypeId;
  damageSmokeAccum: number;
}

interface UnitVisual {
  root: THREE.Group;
  model: THREE.Group;
  selectRing: THREE.Mesh;
  selectBrackets: THREE.Group;
  coverRing: THREE.Mesh;
  hpAnim: HealthBarAnimState;
  rankBadge: THREE.Mesh;
  repairBadge: THREE.Mesh;
  burnRig?: THREE.Group;
  lastRank: VeterancyRank;
  lastCover: CoverLevel;
  team: number;
  recoil: number;
  currentYaw: number;
  turretYaw: number;
  walkCycle: number;
  prevX: number;
  prevZ: number;
  damageSmokeAccum: number;
  dustAccum: number;
  engineTrailAccum: number;
  trackAccum: number;
}

export interface Battlefield3DOptions {
  container: HTMLElement;
  simulation: GameSimulation;
  sound: SoundEngine;
  initialSettings?: GameSettings;
  onViewportChange?: (viewport: CameraViewport) => void;
  onPlacementFinished?: () => void;
  onSuperweaponFired?: () => void;
  onSuperweaponTargetPicked?: (tile: TileCoord) => void;
  onRadarModeChanged?: (active: boolean) => void;
  onAbilityTargetChanged?: (abilityId: string | null) => void;
  onAttackMoveChanged?: (active: boolean) => void;
  onRepairModeChanged?: (active: boolean) => void;
  onTacticalZoomChanged?: (active: boolean) => void;
  onTouchSelectBoxChanged?: (active: boolean) => void;
}

const BASE_FRUSTUM_HEIGHT = 24;
const MIN_ZOOM = 0.18;
const MAX_ZOOM = 2.35;
const CAM_DIST = 48;

function hexToRgbBytes(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const n = parseInt(clean, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function createGratingOverlayTexture(biome: BiomeConfig, maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 256, 256);

  // Subtle dark metallic grating crosshatch inside each tile
  ctx.fillStyle = 'rgba(4, 9, 18, 0.36)';
  for (let i = 28; i < 228; i += 20) {
    ctx.fillRect(i, 28, 7, 200);
    ctx.fillRect(28, i, 200, 6);
  }

  // Outer dark steel bevel frame
  ctx.strokeStyle = 'rgba(10, 18, 32, 0.72)';
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, 248, 248);

  // Subtle low-glare neon micro-circuit edge lines
  ctx.strokeStyle = biome.neonPrimaryHex;
  ctx.globalAlpha = 0.16;
  ctx.lineWidth = 2;
  ctx.strokeRect(12, 12, 232, 232);

  // Corner glow nodes
  ctx.globalAlpha = 0.32;
  ctx.fillStyle = biome.neonSecondaryHex;
  const pts = [
    [12, 12],
    [244, 12],
    [12, 244],
    [244, 244],
  ];
  for (const [x, y] of pts) {
    ctx.fillRect(x - 2.5, y - 2.5, 5, 5);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  return tex;
}

function drawChevronPath(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  halfW: number,
  peakH: number,
  thickness: number,
): void {
  ctx.beginPath();
  ctx.moveTo(cx - halfW, cy + peakH);
  ctx.lineTo(cx, cy - peakH);
  ctx.lineTo(cx + halfW, cy + peakH);
  ctx.lineTo(cx + halfW, cy + peakH + thickness);
  ctx.lineTo(cx, cy - peakH + thickness);
  ctx.lineTo(cx - halfW, cy + peakH + thickness);
  ctx.closePath();
}

function drawFivePointStarPath(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
): void {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = -Math.PI / 2 + (i * Math.PI) / 5;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

function createVeterancyBadgeTexture(rank: VeterancyRank): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 128, 128);

  const cx = 64;
  const cy = 64;

  // Dark metallic hexagonal emblem backing for crisp readability over Snow, Sand, or Night floors
  ctx.save();
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 3;
    const x = cx + Math.cos(a) * 50;
    const y = cy + Math.sin(a) * 50;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = 'rgba(6, 12, 26, 0.88)';
  ctx.fill();

  const accent =
    rank === VeterancyRank.Heroic
      ? '#f43f5e'
      : rank === VeterancyRank.Elite
        ? '#fbbf24'
        : '#38bdf8';
  ctx.shadowColor = accent;
  ctx.shadowBlur = 14;
  ctx.strokeStyle = accent;
  ctx.lineWidth = 4.5;
  ctx.stroke();
  ctx.restore();

  if (rank === VeterancyRank.Veteran) {
    // Single glowing electric-cyan military chevron
    ctx.save();
    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = 16;
    drawChevronPath(ctx, cx, 62, 30, 16, 15);
    ctx.fillStyle = '#38bdf8';
    ctx.fill();
    ctx.strokeStyle = '#e0f2fe';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.restore();
  } else if (rank === VeterancyRank.Elite) {
    // Double stacked radiant-gold military chevrons
    ctx.save();
    ctx.shadowColor = '#fbbf24';
    ctx.shadowBlur = 16;
    for (const offsetY of [48, 72]) {
      drawChevronPath(ctx, cx, offsetY, 31, 14, 13);
      ctx.fillStyle = '#fbbf24';
      ctx.fill();
      ctx.strokeStyle = '#fef9c3';
      ctx.lineWidth = 2.2;
      ctx.stroke();
    }
    ctx.restore();
  } else if (rank === VeterancyRank.Heroic) {
    // Heroic glowing 5-point gold star perched above a crimson-gold chevron bar
    ctx.save();
    ctx.shadowColor = '#f43f5e';
    ctx.shadowBlur = 18;
    drawChevronPath(ctx, cx, 84, 28, 10, 10);
    ctx.fillStyle = '#f43f5e';
    ctx.fill();
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.shadowColor = '#fde047';
    ctx.shadowBlur = 18;
    drawFivePointStarPath(ctx, cx, 50, 26, 11);
    ctx.fillStyle = '#fde047';
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

const REPAIR_CURSOR_READY = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><circle cx="16" cy="16" r="14" fill="rgba(5,20,16,0.82)" stroke="#39ff88" stroke-width="2"/><path d="M21.2 10.8a5 5 0 0 0-6.5 6.5l-5.3 5.3a1.6 1.6 0 0 0 2.2 2.2l5.3-5.3a5 5 0 0 0 6.5-6.5l-2.6 2.6-2.2-2.2 2.6-2.6z" fill="#fbbf24" stroke="#052e16" stroke-width="1"/></svg>`,
)}") 16 16, crosshair`;

const REPAIR_CURSOR_IDLE = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><circle cx="16" cy="16" r="14" fill="rgba(10,16,30,0.78)" stroke="#fbbf24" stroke-width="1.8" stroke-dasharray="4 2"/><path d="M21.2 10.8a5 5 0 0 0-6.5 6.5l-5.3 5.3a1.6 1.6 0 0 0 2.2 2.2l5.3-5.3a5 5 0 0 0 6.5-6.5l-2.6 2.6-2.2-2.2 2.6-2.6z" fill="#94a3b8" stroke="#0f172a" stroke-width="1"/></svg>`,
)}") 16 16, crosshair`;

function createRepairWrenchTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 128, 128);

  const cx = 64;
  const cy = 64;

  // Dark metallic circular emblem with glowing emerald-gold rim
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, 48, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(4, 22, 18, 0.9)';
  ctx.fill();
  ctx.shadowColor = '#39ff88';
  ctx.shadowBlur = 16;
  ctx.strokeStyle = '#39ff88';
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.restore();

  // Crisp golden wrench silhouette inside emblem
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-Math.PI / 4);
  ctx.shadowColor = '#fbbf24';
  ctx.shadowBlur = 14;
  ctx.fillStyle = '#fbbf24';
  ctx.strokeStyle = '#fef9c3';
  ctx.lineWidth = 2.5;

  // Handle
  ctx.beginPath();
  ctx.roundRect(-8, -6, 16, 40, 6);
  ctx.fill();
  ctx.stroke();

  // Wrench jaw head (C-shaped hex grip)
  ctx.beginPath();
  ctx.arc(0, -18, 19, 0.25 * Math.PI, 1.75 * Math.PI);
  ctx.lineTo(8, -14);
  ctx.lineTo(8, -24);
  ctx.lineTo(-8, -24);
  ctx.lineTo(-8, -14);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createPowerOutputBadgeTexture(powerDelta: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 84;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 256, 84);

  const isMainReactor = powerDelta >= 50;
  const accent = isMainReactor ? '#38ff9c' : '#00f0ff';

  // Sleek beveled holographic energy readout plate
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(10, 10, 236, 64, 10);
  ctx.fillStyle = 'rgba(4, 18, 28, 0.9)';
  ctx.fill();
  ctx.shadowColor = accent;
  ctx.shadowBlur = 14;
  ctx.strokeStyle = accent;
  ctx.lineWidth = 3.5;
  ctx.stroke();
  ctx.restore();

  // Inner subtle circuit accent line
  ctx.fillStyle = isMainReactor ? 'rgba(56, 255, 156, 0.16)' : 'rgba(0, 240, 255, 0.14)';
  ctx.fillRect(16, 15, 224, 14);

  // Crisp lightning bolt + MW energy output text
  ctx.save();
  ctx.font = '800 32px "Orbitron", "Rajdhani", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = accent;
  ctx.shadowBlur = 12;
  ctx.fillStyle = '#ffffff';
  ctx.fillText(`⚡ +${powerDelta} MW`, 128, 44);
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Full Three.js 3D Isometric Neon Cyberpunk RTS Renderer.
 * Renders 64x64 up to 256x256 maps, 6 biomes, 16 teams, dynamic 20m/20m Day-Night lighting,
 * DataTexture Fog of War, InstancedMesh biome skyscrapers/crystals, and interactive RTS controls.
 */
export class NeonBattlefield3D {
  private readonly container: HTMLElement;
  private readonly sim: GameSimulation;
  private readonly sound: SoundEngine;
  private readonly onViewportChange?: (viewport: CameraViewport) => void;
  private readonly onPlacementFinished?: () => void;
  private readonly onSuperweaponFired?: () => void;
  private readonly onSuperweaponTargetPicked?: (tile: TileCoord) => void;
  private readonly onRadarModeChanged?: (active: boolean) => void;
  private readonly onAbilityTargetChanged?: (abilityId: string | null) => void;
  private readonly onAttackMoveChanged?: (active: boolean) => void;
  private readonly onRepairModeChanged?: (active: boolean) => void;
  private readonly onTacticalZoomChanged?: (active: boolean) => void;
  private lastZoomBeforeTactical = 1.05;
  private tacticalZoomActive = false;

  private renderer!: THREE.WebGLRenderer;
  private scene!: THREE.Scene;
  private camera!: THREE.OrthographicCamera;
  private pmremGenerator!: THREE.PMREMGenerator;
  private envRT!: THREE.WebGLRenderTarget;
  private isSoftwareGl = false;

  private textures!: NeonBeamTextureSet;
  private rankBadgeTextures = new Map<VeterancyRank, THREE.CanvasTexture>();
  private powerBadgeTextures = new Map<number, THREE.CanvasTexture>();
  private repairWrenchTex: THREE.CanvasTexture | null = null;
  private gratingOverlayTex: THREE.CanvasTexture | null = null;
  private terrainPbr: TerrainPbrTextureSet | null = null;

  // Lighting rig (dynamically updated by 20m/20m Day-Night cycle)
  private sunLight!: THREE.DirectionalLight;
  private rimLight!: THREE.DirectionalLight;
  private hemiLight!: THREE.HemisphereLight;
  private focusNeonLight!: THREE.PointLight;
  private readonly colorTmpA = new THREE.Color();
  private readonly colorTmpB = new THREE.Color();

  // Map-specific groups & DataTextures (rebuilt cleanly on startNewMatch)
  private mapGroup = new THREE.Group();
  private entityGroup = new THREE.Group();
  private fxGroup = new THREE.Group();
  private overlayGroup = new THREE.Group();
  private weatherGroup = new THREE.Group();

  // Dynamic 3D Weather particle systems (zero per-frame allocations)
  private rainLines!: THREE.LineSegments;
  private rainPositions!: Float32Array;
  private rainOffsets!: Float32Array;
  private stormPoints!: THREE.Points;
  private stormPositions!: Float32Array;
  private stormSeeds!: Float32Array;

  private groundPlane!: THREE.Mesh;
  private tileColorTexture: THREE.DataTexture | null = null;
  private fogTexture: THREE.DataTexture | null = null;
  private fogShaderMat: THREE.ShaderMaterial | null = null;
  private fogBuffer: Uint8Array | null = null;
  private lastFogVersion = -1;
  private riverWaterMat: THREE.MeshPhysicalMaterial | null = null;
  private lavaShaderMat: THREE.ShaderMaterial | null = null;
  private lavaLights: THREE.PointLight[] = [];
  private lavaTilePositions: Array<{ col: number; row: number }> = [];
  private lavaEmitAccum = 0;
  private worldWetness = 0;
  private vehicleTracks!: VehicleTrackSystem;
  private atmosphereRig!: VolumetricAtmosphereRig;
  private healthBarSystem!: AaaHealthBarSystem;
  private hoveredUnitId: string | null = null;
  private hoveredBuildingId: string | null = null;
  private alienRuneMat: THREE.MeshStandardMaterial | null = null;
  private commBeaconMat: THREE.MeshStandardMaterial | null = null;
  private monolithCrystalMat: THREE.MeshStandardMaterial | null = null;

  // Living MineralNode crystal instances (Fresnel + Pulse GLSL shader, bobbing, floating shards & 35%–100% depletion scaling)
  private crystalInstMesh: THREE.InstancedMesh | null = null;
  private crystalShardInstMesh: THREE.InstancedMesh | null = null;
  private crystalShaderMat: THREE.ShaderMaterial | null = null;
  private crystalNodeMeta: Array<{
    col: number;
    row: number;
    baseX: number;
    baseY: number;
    baseZ: number;
    rotX: number;
    rotY: number;
    rotZ: number;
    baseScale: number;
    phase: number;
  }> = [];
  private crystalShardMeta: Array<{
    col: number;
    row: number;
    x: number;
    z: number;
    phase: number;
  }> = [];
  private readonly mineralDummy = new THREE.Object3D();

  // Settings, Post-Process Bloom & Cinematic VFX Engine (Niagara, Ribbon, Decal, MPC, Chaos, Fluids)
  private settings: GameSettings;
  private vfx!: CinematicVfxSystem;
  private composer: EffectComposer | null = null;
  private bloomPass: UnrealBloomPass | null = null;

  // Entity visual pools
  private buildingVisuals = new Map<string, BuildingVisual>();
  private unitVisuals = new Map<string, UnitVisual>();
  private activeFx: ActiveFxItem[] = [];

  // Interactive Placement / Superweapon / Hover ghosts
  private placementMode: BuildingTypeId | null = null;
  private placementRotation = 0;
  private placementGhostGroup = new THREE.Group();
  private placementGhostModel: THREE.Group | null = null;
  private placementTileMeshes: THREE.Mesh[] = [];
  private wallDragGhostPool: THREE.Mesh[] = [];
  private isDraggingWallLine = false;
  private wallDragStartTile: TileCoord | null = null;
  private wallDragEndTile: TileCoord | null = null;
  private wallDragLabelEl!: HTMLDivElement;
  private placementRangeRing!: THREE.Mesh;
  private superweaponMode = false;
  private radarTargetMode = false;
  private abilityTargetId: string | null = null;
  private superweaponReticle!: THREE.Mesh;
  private attackMoveMode = false;
  private repairMode = false;
  private repairReticle!: THREE.Mesh;
  private repairSparkAccum = 0;

  // Camera state (tile-space center)
  private camX = 16;
  private camZ = 16;
  private zoom = 1.05;
  private targetZoom = 1.05;
  private cameraShake = 0;
  private cameraShakeTime = 0;

  // Input state
  private readonly keysDown = new Set<string>();
  private pointerScreenX = 0;
  private pointerScreenY = 0;
  private pointerInside = false;
  private isDraggingBox = false;
  private isPanningCamera = false;
  private dragStartX = 0;
  private dragStartY = 0;
  private panLastX = 0;
  private panLastY = 0;
  private lastClickTime = 0;
  private lastClickedUnitId: string | null = null;
  private lastClickedBuildingId: string | null = null;
  private lastBuildingClickTime = 0;
  private marqueeEl!: HTMLDivElement;

  // Multi-touch mobile RTS input state
  private readonly activeTouches = new Map<number, { x: number; y: number }>();
  private touchPrimaryId: number | null = null;
  private touchStartX = 0;
  private touchStartY = 0;
  private touchMoved = false;
  private pinchLastDist = 0;
  private pinchLastMidX = 0;
  private pinchLastMidY = 0;
  private touchSelectBoxMode = false;
  private onTouchSelectBoxChanged?: (active: boolean) => void;

  // Reusable math objects (zero per-frame allocations)
  private readonly raycaster = new THREE.Raycaster();
  private readonly ndcVec = new THREE.Vector2();
  private readonly groundPlaneMath = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  private readonly hitVec = new THREE.Vector3();
  private readonly projVec = new THREE.Vector3();
  private readonly tmpMuzzleVec = new THREE.Vector3();

  // Reusable per-frame collections (zero per-frame heap allocations)
  private readonly unitLookupMap = new Map<string, UnitState>();
  private readonly buildingLookupMap = new Map<string, BuildingState>();
  private readonly aliveBIdSet = new Set<string>();
  private readonly aliveUIdSet = new Set<string>();

  // Loop & lifecycle
  private rafId: number | null = null;
  private swTimerId: number | null = null;
  private lastTimeMs = 0;
  private disposed = false;
  private contextLost = false;
  private renderPaused = false;
  private unsubSim: (() => void) | null = null;
  private resizeObserver: ResizeObserver | null = null;
  private viewportEmitAccum = 0;
  private dayNightUpdateAccum = 1;
  private ambienceUpdateAccum = 1;
  private lastEmittedCamKey = '';

  constructor(options: Battlefield3DOptions) {
    this.container = options.container;
    this.sim = options.simulation;
    this.sound = options.sound;
    this.settings = { ...DEFAULT_GAME_SETTINGS, ...(options.initialSettings ?? {}) };
    this.onViewportChange = options.onViewportChange;
    this.onPlacementFinished = options.onPlacementFinished;
    this.onSuperweaponFired = options.onSuperweaponFired;
    this.onSuperweaponTargetPicked = options.onSuperweaponTargetPicked;
    this.onRadarModeChanged = options.onRadarModeChanged;
    this.onAbilityTargetChanged = options.onAbilityTargetChanged;
    this.onAttackMoveChanged = options.onAttackMoveChanged;
    this.onRepairModeChanged = options.onRepairModeChanged;
    this.onTacticalZoomChanged = options.onTacticalZoomChanged;
    this.onTouchSelectBoxChanged = options.onTouchSelectBoxChanged;

    this.initRendererAndScene();
    this.initWeatherSystems();
    this.initMarqueeOverlay();
    this.initPlacementAndReticleOverlays();
    this.applySettings(this.settings);
    this.rebuildMapWorld();
    this.focusOnPlayerBase();
    this.bindEvents();

    this.unsubSim = this.sim.subscribe((event) => this.handleSimEvent(event));

    this.lastTimeMs = performance.now();
    this.scheduleNextFrame();
  }

  private initRendererAndScene(): void {
    // Probe for software WebGL renderer before constructing heavy options
    const probeCanvas = document.createElement('canvas');
    const probeGl =
      probeCanvas.getContext('webgl2') ||
      probeCanvas.getContext('webgl') ||
      probeCanvas.getContext('experimental-webgl');
    if (probeGl && 'getParameter' in probeGl) {
      const gl = probeGl as WebGLRenderingContext;
      const dbgExt = gl.getExtension('WEBGL_debug_renderer_info');
      const rendererName = String(
        dbgExt ? gl.getParameter(dbgExt.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER),
      );
      this.isSoftwareGl = /swiftshader|llvmpipe|softpipe|mesa|software|basic render/i.test(rendererName);
      // Immediately release the probe WebGL context so browser context slots never leak
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    }

    const width = Math.max(1, this.container.clientWidth);
    const height = Math.max(1, this.container.clientHeight);

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
      alpha: false,
    });
    const isCompactTouch =
      typeof window !== 'undefined' &&
      (window.innerWidth < 1024 ||
        (typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches));
    const scalInit = resolveWorldScalabilityProfile(this.settings, this.isSoftwareGl);
    const maxDpr = this.isSoftwareGl ? 1 : Math.min(scalInit.maxDpr, isCompactTouch ? 1.35 : 1.5);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
    this.renderer.setSize(width, height);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.renderer.shadowMap.enabled = !this.isSoftwareGl && this.settings.shadowsEnabled;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.style.outline = 'none';
    this.renderer.domElement.style.touchAction = 'none';
    this.container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0b0f14);
    this.scene.fog = new THREE.FogExp2(0x0b0f14, 0.0052);

    // Metallic PBR Image-Based Lighting (RoomEnvironment) tuned for chrome, ceramic clearcoat & titanium reflections
    this.pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    this.envRT = this.pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    this.scene.environment = this.envRT.texture;
    this.scene.environmentIntensity = 0.88;

    // Classic Isometric OrthographicCamera
    const aspect = width / height;
    const halfH = BASE_FRUSTUM_HEIGHT * 0.5;
    this.camera = new THREE.OrthographicCamera(
      -halfH * aspect,
      halfH * aspect,
      halfH,
      -halfH,
      0.1,
      720,
    );
    this.camera.zoom = this.zoom;
    this.camera.updateProjectionMatrix();

    // Tiberian Sun atmospheric lighting rig: overcast steel-slate zenith vs weathered olive-ash bounce,
    // warm raking sodium-ochre directional sun casting crisp isometric PCF soft shadows, and furnace rim fill
    this.hemiLight = new THREE.HemisphereLight(0x889fa8, 0x22261e, 0.58);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xffdfb0, 1.55);
    this.sunLight.position.set(42, 62, 28);
    if (!this.isSoftwareGl) {
      const initShadowSize = Math.min(this.settings.shadowMapSize, scalInit.shadowMapSize);
      this.sunLight.castShadow = this.settings.shadowsEnabled;
      this.sunLight.shadow.mapSize.set(initShadowSize, initShadowSize);
      this.sunLight.shadow.camera.near = 4;
      this.sunLight.shadow.camera.far = 165;
      this.sunLight.shadow.camera.left = -34;
      this.sunLight.shadow.camera.right = 34;
      this.sunLight.shadow.camera.top = 34;
      this.sunLight.shadow.camera.bottom = -34;
      this.sunLight.shadow.bias = -0.0005;
      this.sunLight.shadow.normalBias = 0.032;
    }
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    this.rimLight = new THREE.DirectionalLight(0xe2d2be, this.settings.rimLightIntensity ?? 0.48);
    this.rimLight.position.set(-40, 28, -32);
    this.scene.add(this.rimLight);

    // Subtle localized accent fill (reduced 65% to avoid green wash over military armor)
    this.focusNeonLight = new THREE.PointLight(0x34d399, 0.22, 24, 1.8);
    this.focusNeonLight.position.set(16, 9, 16);
    this.scene.add(this.focusNeonLight);

    this.textures = createProceduralTextureSet(this.renderer.capabilities.getMaxAnisotropy());
    this.rankBadgeTextures.set(
      VeterancyRank.Veteran,
      createVeterancyBadgeTexture(VeterancyRank.Veteran),
    );
    this.rankBadgeTextures.set(
      VeterancyRank.Elite,
      createVeterancyBadgeTexture(VeterancyRank.Elite),
    );
    this.rankBadgeTextures.set(
      VeterancyRank.Heroic,
      createVeterancyBadgeTexture(VeterancyRank.Heroic),
    );
    this.repairWrenchTex = createRepairWrenchTexture();

    this.scene.add(this.mapGroup);
    this.scene.add(this.entityGroup);
    this.scene.add(this.fxGroup);
    this.scene.add(this.overlayGroup);

    // Cinematic VFX Engine (Niagara System, Niagara Beam, Niagara Ribbon, Decal, MPC, Chaos Physics, Niagara Fluids)
    this.vfx = new CinematicVfxSystem(this.settings);
    this.scene.add(this.vfx.root);

    // Living Environment Systems (Persistent Vehicle Tire/Tread Tracks + Volumetric Atmospheric Scattering)
    this.vehicleTracks = new VehicleTrackSystem(480);
    this.scene.add(this.vehicleTracks.mesh);
    this.atmosphereRig = new VolumetricAtmosphereRig();
    this.scene.add(this.atmosphereRig.group);
    this.healthBarSystem = new AaaHealthBarSystem(1024);
    this.scene.add(this.healthBarSystem.mesh);

    // Post Process Cinematic Stack (half-res UnrealBloomPass for smooth 60 FPS; skipped on software WebGL)
    if (!this.isSoftwareGl) {
      const composer = new EffectComposer(this.renderer);
      composer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
      composer.setSize(width, height);
      composer.addPass(new RenderPass(this.scene, this.camera));

      const bloomPass = new UnrealBloomPass(
        new THREE.Vector2(Math.max(1, Math.floor(width * 0.5)), Math.max(1, Math.floor(height * 0.5))),
        this.settings.bloomIntensity,
        0.26,
        0.96,
      );
      bloomPass.enabled = this.settings.postProcessBloom;
      composer.addPass(bloomPass);
      composer.addPass(new OutputPass());

      this.composer = composer;
      this.bloomPass = bloomPass;
    }
  }

  private initMarqueeOverlay(): void {
    this.marqueeEl = document.createElement('div');
    this.marqueeEl.style.position = 'absolute';
    this.marqueeEl.style.pointerEvents = 'none';
    this.marqueeEl.style.border = '1.5px solid #22D3EE';
    this.marqueeEl.style.background = 'rgba(34, 211, 238, 0.14)';
    this.marqueeEl.style.boxShadow = '0 0 12px rgba(34, 211, 238, 0.35)';
    this.marqueeEl.style.display = 'none';
    this.marqueeEl.style.zIndex = '15';
    this.container.appendChild(this.marqueeEl);
  }

  private initPlacementAndReticleOverlays(): void {
    this.placementGhostGroup.visible = false;
    this.overlayGroup.add(this.placementGhostGroup);

    // Pre-allocate up to MAX_WALL_DRAG_SEGMENTS ground footprint highlight tiles (supports 2x2 buildings & long wall strips)
    const tileGeo = new THREE.PlaneGeometry(0.94, 0.94);
    for (let i = 0; i < MAX_WALL_DRAG_SEGMENTS; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: 0x39ff88,
        transparent: true,
        opacity: 0.45,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(tileGeo, mat);
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.y = 0.06;
      mesh.visible = false;
      this.placementTileMeshes.push(mesh);
      this.overlayGroup.add(mesh);
    }

    // Pre-allocate lightweight 3D wall ghost segments for zero-GC live drag-to-place perimeter walls
    const wallGhostGeo = new THREE.BoxGeometry(0.92, 0.82, 0.92);
    for (let i = 0; i < MAX_WALL_DRAG_SEGMENTS; i++) {
      const mat = new THREE.MeshStandardMaterial({
        color: 0x39ff88,
        emissive: 0x16a34a,
        emissiveIntensity: 0.55,
        roughness: 0.35,
        metalness: 0.5,
        transparent: true,
        opacity: 0.56,
        depthWrite: false,
      });
      const wallMesh = new THREE.Mesh(wallGhostGeo, mat);
      wallMesh.position.y = 0.44;
      wallMesh.visible = false;
      this.wallDragGhostPool.push(wallMesh);
      this.overlayGroup.add(wallMesh);
    }

    // Floating cursor badge showing wall segment count & credit total while dragging
    this.wallDragLabelEl = document.createElement('div');
    this.wallDragLabelEl.style.position = 'absolute';
    this.wallDragLabelEl.style.pointerEvents = 'none';
    this.wallDragLabelEl.style.display = 'none';
    this.wallDragLabelEl.style.zIndex = '18';
    this.wallDragLabelEl.style.padding = '4px 10px';
    this.wallDragLabelEl.style.borderRadius = '3px';
    this.wallDragLabelEl.style.background = 'rgba(6, 15, 28, 0.92)';
    this.wallDragLabelEl.style.border = '1px solid rgba(53, 191, 255, 0.75)';
    this.wallDragLabelEl.style.color = '#e2f8ff';
    this.wallDragLabelEl.style.fontSize = '12px';
    this.wallDragLabelEl.style.fontWeight = '700';
    this.wallDragLabelEl.style.whiteSpace = 'nowrap';
    this.wallDragLabelEl.style.boxShadow = '0 4px 14px rgba(0, 0, 0, 0.5)';
    this.container.appendChild(this.wallDragLabelEl);

    // Defense Tower range preview ring
    this.placementRangeRing = new THREE.Mesh(
      new THREE.RingGeometry(0.95, 1.0, 48),
      new THREE.MeshBasicMaterial({
        color: 0x22d3ee,
        transparent: true,
        opacity: 0.55,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    this.placementRangeRing.rotation.x = -Math.PI / 2;
    this.placementRangeRing.position.y = 0.08;
    this.placementRangeRing.visible = false;
    this.overlayGroup.add(this.placementRangeRing);

    // Nuclear Weapon & Tactical Ability Targeting Reticle (unit-radius ring scaled dynamically to exact blast/effect radius)
    this.superweaponReticle = new THREE.Mesh(
      new THREE.RingGeometry(0.9, 1.0, 56),
      new THREE.MeshBasicMaterial({
        color: 0xff5a1f,
        transparent: true,
        opacity: 0.88,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    this.superweaponReticle.rotation.x = -Math.PI / 2;
    this.superweaponReticle.position.y = 0.14;
    this.superweaponReticle.visible = false;
    this.overlayGroup.add(this.superweaponReticle);

    // Classic RTS Repair Mode targeting ring
    this.repairReticle = new THREE.Mesh(
      new THREE.RingGeometry(0.86, 1.04, 36),
      new THREE.MeshBasicMaterial({
        color: 0x39ff88,
        transparent: true,
        opacity: 0.9,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    this.repairReticle.rotation.x = -Math.PI / 2;
    this.repairReticle.position.y = 0.13;
    this.repairReticle.visible = false;
    this.overlayGroup.add(this.repairReticle);
  }

  // ==================== MAP WORLD & INSTANCED SCENERY ====================

  private disposeHierarchy(root: THREE.Object3D): void {
    root.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (mesh.geometry && !mesh.geometry.userData?.sharedResource) {
        mesh.geometry.dispose();
      }
      const mat = mesh.material;
      if (Array.isArray(mat)) {
        for (const m of mat) {
          if (!m.userData?.sharedResource) m.dispose();
        }
      } else if (mat && !mat.userData?.sharedResource) {
        mat.dispose();
      }
    });
  }

  private clearGroup(group: THREE.Group): void {
    while (group.children.length > 0) {
      const child = group.children[0];
      group.remove(child);
      this.disposeHierarchy(child);
    }
  }

  private rebuildMapWorld(): void {
    this.clearGroup(this.mapGroup);
    this.clearGroup(this.entityGroup);
    this.clearGroup(this.fxGroup);
    this.buildingVisuals.clear();
    this.unitVisuals.clear();
    this.activeFx = [];
    this.riverWaterMat = null;
    this.lavaShaderMat = null;
    this.lavaLights = [];
    this.lavaTilePositions = [];
    this.alienRuneMat = null;
    this.commBeaconMat = null;
    this.monolithCrystalMat = null;
    this.crystalInstMesh = null;
    this.crystalShardInstMesh = null;
    this.crystalShaderMat = null;
    this.crystalNodeMeta = [];
    this.crystalShardMeta = [];
    this.vfx?.clearMapDecals();

    if (this.tileColorTexture) {
      this.tileColorTexture.dispose();
      this.tileColorTexture = null;
    }
    if (this.fogTexture) {
      this.fogTexture.dispose();
      this.fogTexture = null;
    }
    if (this.gratingOverlayTex) {
      this.gratingOverlayTex.dispose();
      this.gratingOverlayTex = null;
    }
    if (this.terrainPbr) {
      this.terrainPbr.dispose();
      this.terrainPbr = null;
    }

    const map = this.sim.getMap();
    const biome = BIOMES[map.biomeId];
    const { cols, rows } = map;

    // 1. Primary 1024x1024 Photorealistic Satellite PBR Terrain (Diffuse sRGB + Photo-Derived Normal + Roughness)
    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    this.terrainPbr = createTerrainPbrTextures(biome, maxAniso);
    const photoAsset = BIOME_PHOTO_ASSETS[biome.id];
    const repX = Math.max(1, cols / photoAsset.repeatTiles);
    const repY = Math.max(1, rows / photoAsset.repeatTiles);
    this.terrainPbr.diffuseMap.repeat.set(repX, repY);
    this.terrainPbr.normalMap.repeat.set(repX, repY);
    this.terrainPbr.roughnessMap.repeat.set(repX, repY);

    const baseRoughness =
      biome.surfaceType === 'snow'
        ? 0.74
        : biome.surfaceType === 'sand'
          ? 0.92
          : biome.surfaceType === 'earth'
            ? 0.92
            : biome.surfaceType === 'urban'
              ? 0.62
              : biome.surfaceType === 'industrial'
                ? 0.72
                : 0.84;
    const baseMetalness =
      biome.surfaceType === 'urban' ? 0.24 : biome.surfaceType === 'industrial' ? 0.28 : 0.04;
    const normalIntensity =
      biome.surfaceType === 'sand'
        ? 1.25
        : biome.surfaceType === 'earth'
          ? 1.35
          : biome.surfaceType === 'toxic' || biome.surfaceType === 'cavern'
            ? 1.4
            : 1.05;

    const groundGeo = new THREE.PlaneGeometry(cols, rows);
    const groundMat = new THREE.MeshStandardMaterial({
      map: this.terrainPbr.diffuseMap,
      normalMap: this.terrainPbr.normalMap,
      normalScale: new THREE.Vector2(normalIntensity, normalIntensity),
      roughnessMap: this.terrainPbr.roughnessMap,
      roughness: baseRoughness,
      metalness: baseMetalness,
    });
    enhanceTerrainMaterialWithWorldShader(groundMat);
    this.groundPlane = new THREE.Mesh(groundGeo, groundMat);
    this.groundPlane.rotation.x = -Math.PI / 2;
    this.groundPlane.position.set(cols * 0.5, 0, rows * 0.5);
    this.groundPlane.receiveShadow = !this.isSoftwareGl;
    this.mapGroup.add(this.groundPlane);

    // Reset and tint persistent vehicle tire/tread tracks for the active biome
    this.vehicleTracks?.clear();
    this.vehicleTracks?.setBiomeTint(biome.surfaceType);

    // 2. Selective Transparent Tactical Overlay (keeps open ground 100% real satellite photo, tints roads/pads/crystals/chasms)
    const colorData = new Uint8Array(cols * rows * 4);
    const groundRgb = hexToRgbBytes(biome.groundHex);
    const ashRgb = hexToRgbBytes(biome.ashHex);
    const roadRgb = hexToRgbBytes(biome.roadHex);
    const padRgb = hexToRgbBytes(biome.padHex);
    const ridgeRgb = hexToRgbBytes(biome.ridgeHex);
    const chasmRgb = hexToRgbBytes(biome.chasmHex);
    const crystalRgb = hexToRgbBytes(biome.crystalHex);
    const neonPrimaryRgb = hexToRgbBytes(biome.neonPrimaryHex);
    const neonSecondaryRgb = hexToRgbBytes(biome.neonSecondaryHex);

    const ridgeCoords: Array<{ col: number; row: number; variant: number; isBorder: boolean }> = [];
    const crystalCoords: Array<{ col: number; row: number; density: number; variant: number }> = [];
    const padCoords: Array<{ col: number; row: number }> = [];
    const riverCoords: Array<{ col: number; row: number; variant: number }> = [];
    const lavaCoords: Array<{ col: number; row: number; variant: number }> = [];

    const riverBedRgb: [number, number, number] =
      biome.surfaceType === 'snow'
        ? [28, 92, 138]
        : biome.surfaceType === 'toxic'
          ? [18, 92, 54]
          : biome.surfaceType === 'cavern'
            ? [54, 24, 96]
            : biome.surfaceType === 'sand'
              ? [26, 98, 124]
              : [14, 72, 128];

    for (let r = 0; r < rows; r++) {
      // Invert Y row when packing into DataTexture so row 0 maps cleanly to world z = 0
      const texRow = rows - 1 - r;
      for (let c = 0; c < cols; c++) {
        const tile = map.tiles[r * cols + c];
        const idx = (texRow * cols + c) * 4;

        let rgb: [number, number, number] = groundRgb;
        let alpha = 0;

        if (tile.type === TileType.Basalt) {
          // Leave open terrain fully clear so real satellite photography shines without color washout
          alpha = 0;
        } else if (tile.type === TileType.Ash) {
          rgb = ashRgb;
          alpha = biome.isOrganicTerrain ? 42 : 34;
        } else if (tile.type === TileType.Road) {
          const stripe = biome.isOrganicTerrain
            ? (c + r) % 6 === 0
              ? 0.18
              : 0.04
            : (c + r) % 4 === 0
              ? 0.28
              : 0.08;
          rgb = [
            Math.min(255, Math.round(roadRgb[0] * (1 - stripe) + neonPrimaryRgb[0] * stripe)),
            Math.min(255, Math.round(roadRgb[1] * (1 - stripe) + neonPrimaryRgb[1] * stripe)),
            Math.min(255, Math.round(roadRgb[2] * (1 - stripe) + neonPrimaryRgb[2] * stripe)),
          ];
          alpha = biome.isOrganicTerrain ? 168 : 138;
        } else if (tile.type === TileType.OutpostPad) {
          padCoords.push({ col: c, row: r });
          const isEdge =
            c > 1 &&
            r > 1 &&
            c < cols - 2 &&
            r < rows - 2 &&
            (map.tiles[r * cols + c - 1]?.type !== TileType.OutpostPad ||
              map.tiles[r * cols + c + 1]?.type !== TileType.OutpostPad ||
              map.tiles[(r - 1) * cols + c]?.type !== TileType.OutpostPad ||
              map.tiles[(r + 1) * cols + c]?.type !== TileType.OutpostPad);
          if (isEdge) {
            const accent = (c + r) % 2 === 0 ? neonPrimaryRgb : neonSecondaryRgb;
            rgb = [
              Math.round(padRgb[0] * 0.42 + accent[0] * 0.58),
              Math.round(padRgb[1] * 0.42 + accent[1] * 0.58),
              Math.round(padRgb[2] * 0.42 + accent[2] * 0.58),
            ];
            alpha = 215;
          } else {
            rgb = padRgb;
            alpha = 162;
          }
        } else if (tile.type === TileType.Crystal) {
          rgb = [
            Math.round(groundRgb[0] * 0.35 + crystalRgb[0] * 0.65),
            Math.round(groundRgb[1] * 0.35 + crystalRgb[1] * 0.65),
            Math.round(groundRgb[2] * 0.35 + crystalRgb[2] * 0.65),
          ];
          alpha = 148;
          crystalCoords.push({ col: c, row: r, density: tile.crystalDensity, variant: tile.variant });
        } else if (tile.type === TileType.Ridge) {
          rgb = ridgeRgb;
          alpha = 132;
          ridgeCoords.push({
            col: c,
            row: r,
            variant: tile.variant,
            isBorder: c <= 1 || r <= 1 || c >= cols - 2 || r >= rows - 2,
          });
        } else if (tile.type === TileType.River) {
          rgb = riverBedRgb;
          alpha = 228;
          riverCoords.push({ col: c, row: r, variant: tile.variant });
        } else if (tile.type === TileType.Lava) {
          rgb = [68, 18, 8];
          alpha = 242;
          lavaCoords.push({ col: c, row: r, variant: tile.variant });
        } else if (tile.type === TileType.Crater) {
          rgb = [
            Math.max(0, Math.round(groundRgb[0] * 0.34)),
            Math.max(0, Math.round(groundRgb[1] * 0.32)),
            Math.max(0, Math.round(groundRgb[2] * 0.32)),
          ];
          alpha = 185;
        } else if (tile.type === TileType.Chasm) {
          rgb = chasmRgb;
          alpha = 232;
        }

        const jitter = (tile.variant - 0.5) * 10;
        colorData[idx] = Math.max(0, Math.min(255, Math.round(rgb[0] + jitter)));
        colorData[idx + 1] = Math.max(0, Math.min(255, Math.round(rgb[1] + jitter)));
        colorData[idx + 2] = Math.max(0, Math.min(255, Math.round(rgb[2] + jitter)));
        colorData[idx + 3] = alpha;
      }
    }

    this.tileColorTexture = new THREE.DataTexture(colorData, cols, rows, THREE.RGBAFormat);
    this.tileColorTexture.colorSpace = THREE.SRGBColorSpace;
    this.tileColorTexture.magFilter = THREE.LinearFilter;
    this.tileColorTexture.minFilter = THREE.LinearFilter;
    this.tileColorTexture.needsUpdate = true;

    const tacticalOverlayMat = new THREE.MeshStandardMaterial({
      map: this.tileColorTexture,
      transparent: true,
      roughness: biome.isOrganicTerrain ? 0.84 : 0.58,
      metalness: biome.isOrganicTerrain ? 0.08 : 0.38,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const tacticalOverlayMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(cols, rows),
      tacticalOverlayMat,
    );
    tacticalOverlayMesh.rotation.x = -Math.PI / 2;
    tacticalOverlayMesh.position.set(cols * 0.5, 0.015, rows * 0.5);
    this.mapGroup.add(tacticalOverlayMesh);

    // 2a. Photorealistic Animated 3D River / Glacial Stream / Coastline Water Surface
    if (riverCoords.length > 0) {
      const riverGeo = new THREE.PlaneGeometry(1.04, 1.04, 2, 2);
      riverGeo.rotateX(-Math.PI / 2);
      const riverMat = createAnimatedWaterMaterial(biome.surfaceType);
      this.riverWaterMat = riverMat;
      const riverInst = new THREE.InstancedMesh(riverGeo, riverMat, riverCoords.length);
      riverInst.frustumCulled = false;
      const dRiv = new THREE.Object3D();
      riverCoords.forEach((rv, i) => {
        dRiv.position.set(rv.col + 0.5, 0.022, rv.row + 0.5);
        dRiv.updateMatrix();
        riverInst.setMatrixAt(i, dRiv.matrix);
      });
      riverInst.instanceMatrix.needsUpdate = true;
      this.mapGroup.add(riverInst);
    }

    // 2a-2. Animated Flowing Molten Volcanic Lava Shader + Drifting Basalt Crust + Warm PointLights
    if (lavaCoords.length > 0) {
      const lavaGeo = new THREE.PlaneGeometry(1.06, 1.06);
      lavaGeo.rotateX(-Math.PI / 2);
      const lavaShader = new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
        },
        vertexShader: /* glsl */ `
          varying vec2 vWorldXZ;
          varying vec3 vInstTint;
          void main() {
            vec4 instPos = vec4(position, 1.0);
            vInstTint = vec3(1.0, 0.42, 0.08);
            #ifdef USE_INSTANCING
              instPos = instanceMatrix * instPos;
            #endif
            #ifdef USE_INSTANCING_COLOR
              vInstTint = instanceColor;
            #endif
            vec4 worldPos = modelMatrix * instPos;
            vWorldXZ = worldPos.xz;
            gl_Position = projectionMatrix * viewMatrix * worldPos;
          }
        `,
        fragmentShader: /* glsl */ `
          uniform float uTime;
          varying vec2 vWorldXZ;
          varying vec3 vInstTint;

          float hash21(vec2 p) {
            p = fract(p * vec2(123.34, 456.21));
            p += dot(p, p + 45.32);
            return fract(p.x * p.y);
          }

          float vnoise(vec2 p) {
            vec2 i = floor(p);
            vec2 f = fract(p);
            f = f * f * (3.0 - 2.0 * f);
            float a = hash21(i);
            float b = hash21(i + vec2(1.0, 0.0));
            float c = hash21(i + vec2(0.0, 1.0));
            float d = hash21(i + vec2(1.0, 1.0));
            return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
          }

          void main() {
            vec2 flowUv = vWorldXZ * 0.72 + vec2(uTime * 0.24, -uTime * 0.16);
            float n1 = vnoise(flowUv * 1.4);
            float n2 = vnoise(flowUv * 2.9 - vec2(uTime * 0.35, uTime * 0.22));
            float heatRipple = sin(vWorldXZ.x * 2.4 + vWorldXZ.y * 1.9 + uTime * 2.2) * 0.5 + 0.5;
            float magma = clamp(n1 * 0.55 + n2 * 0.35 + heatRipple * 0.18, 0.0, 1.0);

            vec3 darkCrust = vec3(0.14, 0.03, 0.02);
            vec3 deepRed = vec3(0.88, 0.14, 0.02);
            vec3 brightOrange = vec3(1.0, 0.48, 0.06);
            vec3 whiteHot = vec3(1.0, 0.92, 0.52);

            vec3 col = mix(darkCrust, deepRed, smoothstep(0.18, 0.44, magma));
            col = mix(col, brightOrange, smoothstep(0.42, 0.72, magma));
            col = mix(col, whiteHot, smoothstep(0.76, 0.96, magma));
            col *= mix(vec3(1.0), vInstTint * 1.45, 0.25);

            // Radiant molten glow
            gl_FragColor = vec4(col * 1.38, 1.0);
          }
        `,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      });
      this.lavaShaderMat = lavaShader;
      const lavaInst = new THREE.InstancedMesh(lavaGeo, lavaShader, lavaCoords.length);
      lavaInst.frustumCulled = false;

      // Cooled floating dark basalt magma crust islands scattered over molten flow
      const crustGeo = new THREE.DodecahedronGeometry(0.24, 0);
      crustGeo.scale(1.15, 0.22, 0.92);
      const crustMat = new THREE.MeshStandardMaterial({
        color: 0x1c1412,
        roughness: 0.94,
        metalness: 0.12,
        flatShading: true,
      });
      const crustInst = new THREE.InstancedMesh(crustGeo, crustMat, lavaCoords.length);
      crustInst.frustumCulled = false;

      const dLava = new THREE.Object3D();
      const lavaColor = new THREE.Color();
      this.lavaTilePositions = lavaCoords.map((lv) => ({ col: lv.col, row: lv.row }));
      lavaCoords.forEach((lv, i) => {
        dLava.position.set(lv.col + 0.5, 0.024, lv.row + 0.5);
        dLava.rotation.set(0, 0, 0);
        dLava.scale.set(1, 1, 1);
        dLava.updateMatrix();
        lavaInst.setMatrixAt(i, dLava.matrix);

        lavaColor.setHSL(0.04 + lv.variant * 0.055, 0.98, 0.52 + lv.variant * 0.14);
        lavaInst.setColorAt(i, lavaColor);

        const cScale = 0.55 + lv.variant * 0.85;
        dLava.position.set(
          lv.col + 0.25 + lv.variant * 0.5,
          0.036,
          lv.row + 0.25 + ((lv.variant * 3.7) % 0.5),
        );
        dLava.rotation.set(0, lv.variant * Math.PI * 2, 0);
        dLava.scale.set(cScale, cScale, cScale);
        dLava.updateMatrix();
        crustInst.setMatrixAt(i, dLava.matrix);
      });
      lavaInst.instanceMatrix.needsUpdate = true;
      if (lavaInst.instanceColor) lavaInst.instanceColor.needsUpdate = true;
      crustInst.instanceMatrix.needsUpdate = true;
      this.mapGroup.add(lavaInst);
      this.mapGroup.add(crustInst);

      // Warm flickering lava glow PointLights distributed over lava clusters (max 4 lights for 60fps performance)
      const lightStride = Math.max(1, Math.floor(lavaCoords.length / 4));
      for (let li = 0; li < lavaCoords.length && this.lavaLights.length < 4; li += lightStride) {
        const sample = lavaCoords[li];
        const lavaLight = new THREE.PointLight(0xff4f14, 4.2, 12, 1.5);
        lavaLight.position.set(sample.col + 0.5, 1.15, sample.row + 0.5);
        this.mapGroup.add(lavaLight);
        this.lavaLights.push(lavaLight);
      }
    }

    // 2b. Armored Metallic Grating strictly on Outpost Base Pads (preserving full photorealistic ground everywhere else)
    this.gratingOverlayTex = createGratingOverlayTexture(biome, maxAniso);
    if (padCoords.length > 0) {
      const padGeo = new THREE.PlaneGeometry(0.98, 0.98);
      padGeo.rotateX(-Math.PI / 2);
      const padMat = new THREE.MeshStandardMaterial({
        map: this.gratingOverlayTex,
        color: biome.padHex,
        transparent: true,
        opacity: biome.isOrganicTerrain ? 0.8 : 0.52,
        roughness: 0.38,
        metalness: 0.68,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      });
      const padInst = new THREE.InstancedMesh(padGeo, padMat, padCoords.length);
      padInst.frustumCulled = false;
      const dPad = new THREE.Object3D();
      padCoords.forEach((p, idx) => {
        dPad.position.set(p.col + 0.5, 0.025, p.row + 0.5);
        dPad.updateMatrix();
        padInst.setMatrixAt(idx, dPad.matrix);
      });
      padInst.instanceMatrix.needsUpdate = true;
      this.mapGroup.add(padInst);
    }

    // 3. InstancedMesh 3D Biome Scenery + Procedural Natural Resources (Mountains, Craters, Boulders, Trees, Grass)
    this.buildBiomeSceneryInstances(biome, ridgeCoords, map.naturalProps ?? []);

    // 4. InstancedMesh 3D Glowing Neon Crystal Spires
    this.buildCrystalInstances(crystalCoords);

    // 5. Center Strategic Relay Landmark
    for (const lm of map.landmarks) {
      const spireGroup = new THREE.Group();
      const base = new THREE.Mesh(
        new THREE.CylinderGeometry(0.45, 0.65, 0.5, 8),
        new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.7 }),
      );
      base.position.y = 0.25;
      spireGroup.add(base);

      const core = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.42, 0),
        new THREE.MeshStandardMaterial({
          color: biome.neonPrimaryHex,
          emissive: biome.neonPrimaryHex,
          emissiveIntensity: 1.05,
          toneMapped: true,
        }),
      );
      core.position.y = 1.5;
      spireGroup.add(core);
      spireGroup.position.set(lm.col + 0.5, 0, lm.row + 0.5);
      this.mapGroup.add(spireGroup);
    }

    // 6. Real-time GPU GLSL Dynamic Fog of War Shader (soft 5-tap edge filtering + wind-drifting mist, 1 draw call!)
    this.fogBuffer = new Uint8Array(cols * rows * 4);
    this.fogTexture = new THREE.DataTexture(this.fogBuffer, cols, rows, THREE.RGBAFormat);
    this.fogTexture.magFilter = THREE.LinearFilter;
    this.fogTexture.minFilter = THREE.LinearFilter;
    this.fogTexture.needsUpdate = true;

    this.fogShaderMat = new THREE.ShaderMaterial({
      uniforms: {
        uFogTex: { value: this.fogTexture },
        uTexelSize: { value: new THREE.Vector2(1 / cols, 1 / rows) },
        uTime: { value: 0 },
        uFogDensity: { value: this.settings.atmosphericFogDensity ?? 1.0 },
        uWindDir: { value: new THREE.Vector2(0.032, 0.019) },
        uFogTint: { value: new THREE.Color(0x0b1628) },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform sampler2D uFogTex;
        uniform vec2 uTexelSize;
        uniform float uTime;
        uniform float uFogDensity;
        uniform vec2 uWindDir;
        uniform vec3 uFogTint;
        varying vec2 vUv;

        float hash21(vec2 p) {
          p = fract(p * vec2(123.34, 456.21));
          p += dot(p, p + 45.32);
          return fract(p.x * p.y);
        }

        float valueNoise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          float a = hash21(i);
          float b = hash21(i + vec2(1.0, 0.0));
          float c = hash21(i + vec2(0.0, 1.0));
          float d = hash21(i + vec2(1.0, 1.0));
          return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
        }

        void main() {
          // 5-tap smooth kernel eliminates harsh square fog tiles
          vec4 c0 = texture2D(uFogTex, vUv);
          vec4 c1 = texture2D(uFogTex, vUv + vec2(uTexelSize.x * 1.15, 0.0));
          vec4 c2 = texture2D(uFogTex, vUv - vec2(uTexelSize.x * 1.15, 0.0));
          vec4 c3 = texture2D(uFogTex, vUv + vec2(0.0, uTexelSize.y * 1.15));
          vec4 c4 = texture2D(uFogTex, vUv - vec2(0.0, uTexelSize.y * 1.15));
          float rawAlpha = c0.a * 0.44 + (c1.a + c2.a + c3.a + c4.a) * 0.14;

          if (rawAlpha < 0.015) discard;

          // Layered wind-drifting atmospheric mist across explored/unexplored zones
          vec2 driftA = vUv * 22.0 + uWindDir * uTime * 3.4;
          vec2 driftB = vUv * 41.0 - uWindDir.yx * uTime * 2.1;
          float mist = valueNoise(driftA) * 0.62 + valueNoise(driftB) * 0.38;

          float unexploredFactor = smoothstep(0.62, 0.90, rawAlpha);
          float exploredEdge = smoothstep(0.05, 0.48, rawAlpha) * (1.0 - unexploredFactor);

          vec3 baseCol = mix(uFogTint * 1.25, vec3(0.018, 0.028, 0.055), unexploredFactor);
          vec3 mistCol = mix(baseCol, baseCol + vec3(0.055, 0.095, 0.145) * mist, 0.55 + exploredEdge * 0.45);

          float densityScale = clamp(uFogDensity, 0.45, 1.55);
          float finalAlpha = clamp(
            rawAlpha * (0.86 + 0.18 * mist) * mix(0.84, 1.08, (densityScale - 0.45) / 1.1),
            0.0,
            0.94
          );
          gl_FragColor = vec4(mistCol, finalAlpha);
        }
      `,
      transparent: true,
      depthWrite: false,
    });

    const fogMesh = new THREE.Mesh(new THREE.PlaneGeometry(cols, rows), this.fogShaderMat);
    fogMesh.rotation.x = -Math.PI / 2;
    fogMesh.position.set(cols * 0.5, 0.05, rows * 0.5);
    this.mapGroup.add(fogMesh);

    this.lastFogVersion = -1;
    this.updateFogTexture();
  }

  private buildBiomeSceneryInstances(
    biome: BiomeConfig,
    ridges: Array<{ col: number; row: number; variant: number; isBorder: boolean }>,
    naturalProps: NaturalMapProp[],
  ): void {
    const dummy = new THREE.Object3D();

    if (ridges.length > 0) {
      // Convert all perimeter & interior walls/ridges into smaller, natural rocky mountain foothills
      const rockColor =
        biome.surfaceType === 'snow'
          ? 0x6ea9c9
          : biome.surfaceType === 'sand'
            ? 0xa46c3e
            : biome.surfaceType === 'earth'
              ? 0x5c4c3d
              : biome.surfaceType === 'toxic'
                ? 0x263d30
                : 0x333c4f;

      const peakCapColor =
        biome.surfaceType === 'snow'
          ? 0xedf6fc
          : biome.surfaceType === 'sand'
            ? 0xd49d68
            : biome.surfaceType === 'earth'
              ? 0x6c7a52
              : biome.surfaceType === 'toxic'
                ? 0x3b634b
                : 0x4b556b;

      const bodyGeo = new THREE.ConeGeometry(0.64, 1.0, 6);
      const bodyMat = new THREE.MeshStandardMaterial({
        color: rockColor,
        roughness: 0.88,
        metalness: 0.08,
        flatShading: true,
      });

      const capGeo = new THREE.ConeGeometry(0.32, 0.44, 6);
      const capMat = new THREE.MeshStandardMaterial({
        color: peakCapColor,
        roughness: biome.surfaceType === 'snow' ? 0.55 : 0.84,
        metalness: 0.04,
        flatShading: true,
      });

      const bodyInst = new THREE.InstancedMesh(bodyGeo, bodyMat, ridges.length);
      bodyInst.frustumCulled = false;

      const capInst = new THREE.InstancedMesh(capGeo, capMat, ridges.length);
      capInst.frustumCulled = false;

      const tintColor = new THREE.Color();

      ridges.forEach((r, idx) => {
        // Smaller, compact mountain ridge heights (never towering walls blocking sightlines)
        const h = r.isBorder ? 0.65 + r.variant * 0.62 : 0.46 + r.variant * 0.44;
        const wScale = 0.88 + r.variant * 0.34;
        const rotY = r.variant * Math.PI * 2;

        dummy.position.set(r.col + 0.5, h * 0.48, r.row + 0.5);
        dummy.scale.set(wScale, h, wScale);
        dummy.rotation.set(0, rotY, 0);
        dummy.updateMatrix();
        bodyInst.setMatrixAt(idx, dummy.matrix);

        const shade = 0.84 + r.variant * 0.28;
        tintColor.setRGB(shade, shade, shade);
        bodyInst.setColorAt(idx, tintColor);

        dummy.position.set(r.col + 0.5, h * 0.82, r.row + 0.5);
        dummy.scale.set(wScale * 0.88, Math.max(0.28, h * 0.44), wScale * 0.88);
        dummy.rotation.set(0, rotY + 0.35, 0);
        dummy.updateMatrix();
        capInst.setMatrixAt(idx, dummy.matrix);
      });

      bodyInst.instanceMatrix.needsUpdate = true;
      if (bodyInst.instanceColor) bodyInst.instanceColor.needsUpdate = true;
      this.mapGroup.add(bodyInst);

      capInst.instanceMatrix.needsUpdate = true;
      this.mapGroup.add(capInst);
    }

    // Partition procedural biome natural & tactical map props
    const mountains: NaturalMapProp[] = [];
    const craters: NaturalMapProp[] = [];
    const boulders: NaturalMapProp[] = [];
    const trees: NaturalMapProp[] = [];
    const grasses: NaturalMapProp[] = [];
    const bridges: NaturalMapProp[] = [];
    const ruins: NaturalMapProp[] = [];
    const commTowers: NaturalMapProp[] = [];
    const crates: NaturalMapProp[] = [];
    const wreckages: NaturalMapProp[] = [];
    const monoliths: NaturalMapProp[] = [];
    const reeds: NaturalMapProp[] = [];
    const streetLamps: NaturalMapProp[] = [];
    const alienTrees: NaturalMapProp[] = [];
    const ancientPyramids: NaturalMapProp[] = [];
    const ancientArches: NaturalMapProp[] = [];
    const alienObelisks: NaturalMapProp[] = [];
    const lavaVents: NaturalMapProp[] = [];

    for (const p of naturalProps) {
      if (p.kind === 'mountain') mountains.push(p);
      else if (p.kind === 'crater_rim') craters.push(p);
      else if (p.kind === 'boulder') boulders.push(p);
      else if (p.kind === 'tree') trees.push(p);
      else if (p.kind === 'alien_tree') alienTrees.push(p);
      else if (p.kind === 'grass') grasses.push(p);
      else if (p.kind === 'bridge_span') bridges.push(p);
      else if (p.kind === 'ruin_pillar') ruins.push(p);
      else if (p.kind === 'ancient_pyramid') ancientPyramids.push(p);
      else if (p.kind === 'ancient_arch') ancientArches.push(p);
      else if (p.kind === 'alien_obelisk') alienObelisks.push(p);
      else if (p.kind === 'lava_vent') lavaVents.push(p);
      else if (p.kind === 'comm_tower') commTowers.push(p);
      else if (p.kind === 'supply_crate') crates.push(p);
      else if (p.kind === 'wreckage') wreckages.push(p);
      else if (p.kind === 'crystal_monolith') monoliths.push(p);
      else if (p.kind === 'water_reed') reeds.push(p);
      else if (p.kind === 'street_lamp') streetLamps.push(p);
    }

    const propTint = new THREE.Color();

    // A. Compact Natural Mountain Peaks (ภูเขาขนาดกะทัดรัด)
    if (mountains.length > 0) {
      const mColor =
        biome.surfaceType === 'snow'
          ? 0x6ea9c9
          : biome.surfaceType === 'sand'
            ? 0x9f6638
            : biome.surfaceType === 'earth'
              ? 0x52463a
              : biome.surfaceType === 'toxic'
                ? 0x253b2c
                : 0x333c4f;
      const capColor =
        biome.surfaceType === 'snow'
          ? 0xf4f9ff
          : biome.surfaceType === 'sand'
            ? 0xd69f69
            : biome.surfaceType === 'earth'
              ? 0x768557
              : biome.surfaceType === 'toxic'
                ? 0x3b634b
                : 0x4f5d75;

      const peakGeo = new THREE.ConeGeometry(0.72, 1.32, 6);
      const peakMat = new THREE.MeshStandardMaterial({
        color: mColor,
        roughness: 0.88,
        metalness: 0.08,
        flatShading: true,
      });
      const snowGeo = new THREE.ConeGeometry(0.35, 0.56, 6);
      const snowMat = new THREE.MeshStandardMaterial({
        color: capColor,
        roughness: biome.surfaceType === 'snow' ? 0.5 : 0.82,
        flatShading: true,
      });

      const peakInst = new THREE.InstancedMesh(peakGeo, peakMat, mountains.length);
      const capInst = new THREE.InstancedMesh(snowGeo, snowMat, mountains.length);
      peakInst.frustumCulled = false;
      capInst.frustumCulled = false;

      mountains.forEach((m, i) => {
        const s = m.scale * 0.68;
        dummy.position.set(m.col + 0.5, 0.62 * s, m.row + 0.5);
        dummy.scale.set(s * 1.05, s, s * 1.05);
        dummy.rotation.set(0, m.rotation, 0);
        dummy.updateMatrix();
        peakInst.setMatrixAt(i, dummy.matrix);

        const shade = 0.86 + m.variant * 0.24;
        propTint.setRGB(shade, shade, shade);
        peakInst.setColorAt(i, propTint);

        dummy.position.set(m.col + 0.5, 1.12 * s, m.row + 0.5);
        dummy.scale.set(s * 0.96, s * 0.86, s * 0.96);
        dummy.rotation.set(0, m.rotation + 0.3, 0);
        dummy.updateMatrix();
        capInst.setMatrixAt(i, dummy.matrix);
      });
      peakInst.instanceMatrix.needsUpdate = true;
      if (peakInst.instanceColor) peakInst.instanceColor.needsUpdate = true;
      capInst.instanceMatrix.needsUpdate = true;
      this.mapGroup.add(peakInst);
      this.mapGroup.add(capInst);
    }

    // B. Impact Craters (หลุมระเบิด / หลุมอุกกาบาต)
    if (craters.length > 0) {
      const rimGeo = new THREE.TorusGeometry(0.68, 0.14, 6, 14);
      rimGeo.rotateX(Math.PI / 2);
      const rimMat = new THREE.MeshStandardMaterial({
        color: biome.surfaceType === 'snow' ? 0x9ab8cc : biome.surfaceType === 'sand' ? 0x875833 : 0x3b3532,
        roughness: 0.94,
        metalness: 0.04,
        flatShading: true,
      });
      const rimInst = new THREE.InstancedMesh(rimGeo, rimMat, craters.length);
      rimInst.frustumCulled = false;
      craters.forEach((cr, i) => {
        dummy.position.set(cr.col + 0.5, 0.05, cr.row + 0.5);
        dummy.scale.set(cr.scale, 0.55, cr.scale);
        dummy.rotation.set(0, cr.rotation, 0);
        dummy.updateMatrix();
        rimInst.setMatrixAt(i, dummy.matrix);
      });
      rimInst.instanceMatrix.needsUpdate = true;
      this.mapGroup.add(rimInst);
    }

    // C. Natural Boulders & Companion Rock Clusters (ก้อนหินและโขดหิน)
    if (boulders.length > 0) {
      const rockColor =
        biome.surfaceType === 'snow'
          ? 0x7a96ab
          : biome.surfaceType === 'sand'
            ? 0xa47144
            : biome.surfaceType === 'earth'
              ? 0x696159
              : biome.surfaceType === 'toxic'
                ? 0x2c4033
                : 0x3f4756;
      const rockGeo = new THREE.DodecahedronGeometry(0.24, 0);
      const rockMat = new THREE.MeshStandardMaterial({
        color: rockColor,
        roughness: 0.9,
        metalness: 0.08,
        flatShading: true,
      });
      const rockInst = new THREE.InstancedMesh(rockGeo, rockMat, boulders.length);
      const subRockInst = new THREE.InstancedMesh(rockGeo, rockMat, boulders.length);
      rockInst.frustumCulled = false;
      subRockInst.frustumCulled = false;
      boulders.forEach((b, i) => {
        const s = b.scale;
        dummy.position.set(b.col + 0.5, 0.11 * s, b.row + 0.5);
        dummy.scale.set(s * 1.25, s * 0.72, s * 1.05);
        dummy.rotation.set(b.variant * 0.5, b.rotation, b.variant * 0.35);
        dummy.updateMatrix();
        rockInst.setMatrixAt(i, dummy.matrix);

        const shade = 0.82 + b.variant * 0.32;
        propTint.setRGB(shade, shade, shade);
        rockInst.setColorAt(i, propTint);

        // Secondary companion stone beside main boulder
        const offX = Math.cos(b.rotation) * 0.22 * s;
        const offZ = Math.sin(b.rotation) * 0.22 * s;
        dummy.position.set(b.col + 0.5 + offX, 0.065 * s, b.row + 0.5 + offZ);
        dummy.scale.set(s * 0.65, s * 0.45, s * 0.58);
        dummy.rotation.set(b.variant * 0.9, b.rotation + 1.2, 0.2);
        dummy.updateMatrix();
        subRockInst.setMatrixAt(i, dummy.matrix);
        subRockInst.setColorAt(i, propTint);
      });
      rockInst.instanceMatrix.needsUpdate = true;
      subRockInst.instanceMatrix.needsUpdate = true;
      if (rockInst.instanceColor) rockInst.instanceColor.needsUpdate = true;
      if (subRockInst.instanceColor) subRockInst.instanceColor.needsUpdate = true;
      this.mapGroup.add(rockInst);
      this.mapGroup.add(subRockInst);
    }

    // D. Biome-Matched Multi-Tier Trees (ต้นไม้: สนหิมะ / ไม้พุ่ม / ต้นไม้ป่า / พืชเรืองแสง)
    if (trees.length > 0) {
      const isSnow = biome.surfaceType === 'snow';
      const isSand = biome.surfaceType === 'sand';
      const isToxic = biome.surfaceType === 'toxic';

      const trunkGeo = new THREE.CylinderGeometry(0.045, 0.082, 0.38, 6);
      const trunkMat = new THREE.MeshStandardMaterial({
        color: isToxic ? 0x27362e : 0x4b3626,
        roughness: 0.92,
      });
      const leafGeo = isSnow
        ? new THREE.ConeGeometry(0.3, 0.72, 7)
        : isSand
          ? new THREE.CylinderGeometry(0.09, 0.11, 0.52, 6)
          : new THREE.DodecahedronGeometry(0.31, 0);
      const upperLeafGeo = isSnow
        ? new THREE.ConeGeometry(0.22, 0.52, 7)
        : isSand
          ? new THREE.DodecahedronGeometry(0.18, 0)
          : new THREE.DodecahedronGeometry(0.22, 0);
      const leafMat = new THREE.MeshStandardMaterial({
        color: isSnow ? 0x234c42 : isSand ? 0x5c7a3e : isToxic ? 0x2f6b47 : 0x3f632e,
        emissive: isToxic ? 0x15803d : 0x000000,
        emissiveIntensity: isToxic ? 0.55 : 0,
        roughness: 0.84,
        flatShading: true,
      });
      enhanceFoliageMaterialWithWind(leafMat, isSand ? 0.05 : 0.085);

      const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, trees.length);
      const leaves = new THREE.InstancedMesh(leafGeo, leafMat, trees.length);
      const upperLeaves = new THREE.InstancedMesh(upperLeafGeo, leafMat, trees.length);
      trunks.frustumCulled = false;
      leaves.frustumCulled = false;
      upperLeaves.frustumCulled = false;

      const snowCaps = isSnow
        ? new THREE.InstancedMesh(
            new THREE.ConeGeometry(0.17, 0.34, 7),
            new THREE.MeshStandardMaterial({ color: 0xf1f8ff, roughness: 0.55, flatShading: true }),
            trees.length,
          )
        : null;
      if (snowCaps) snowCaps.frustumCulled = false;

      trees.forEach((tr, i) => {
        const sc = tr.scale;
        dummy.position.set(tr.col + 0.5, 0.19 * sc, tr.row + 0.5);
        dummy.scale.set(sc, sc, sc);
        dummy.rotation.set(0, tr.rotation, 0);
        dummy.updateMatrix();
        trunks.setMatrixAt(i, dummy.matrix);

        dummy.position.set(tr.col + 0.5, (isSnow ? 0.54 : isSand ? 0.3 : 0.48) * sc, tr.row + 0.5);
        dummy.scale.set(sc, sc, sc);
        dummy.updateMatrix();
        leaves.setMatrixAt(i, dummy.matrix);

        dummy.position.set(
          tr.col + 0.5 + (isSnow ? 0 : Math.cos(tr.rotation) * 0.06 * sc),
          (isSnow ? 0.86 : isSand ? 0.56 : 0.72) * sc,
          tr.row + 0.5 + (isSnow ? 0 : Math.sin(tr.rotation) * 0.06 * sc),
        );
        dummy.scale.set(sc, sc, sc);
        dummy.rotation.set(0, tr.rotation + 0.5, 0);
        dummy.updateMatrix();
        upperLeaves.setMatrixAt(i, dummy.matrix);

        const tintR = 0.86 + tr.variant * 0.28;
        const tintG = 0.9 + (1 - tr.variant) * 0.22;
        propTint.setRGB(tintR, tintG, 0.92);
        leaves.setColorAt(i, propTint);
        upperLeaves.setColorAt(i, propTint);

        if (snowCaps) {
          dummy.position.set(tr.col + 0.5, 1.04 * sc, tr.row + 0.5);
          dummy.scale.set(sc, sc, sc);
          dummy.updateMatrix();
          snowCaps.setMatrixAt(i, dummy.matrix);
        }
      });

      trunks.instanceMatrix.needsUpdate = true;
      leaves.instanceMatrix.needsUpdate = true;
      upperLeaves.instanceMatrix.needsUpdate = true;
      if (leaves.instanceColor) leaves.instanceColor.needsUpdate = true;
      if (upperLeaves.instanceColor) upperLeaves.instanceColor.needsUpdate = true;
      this.mapGroup.add(trunks);
      this.mapGroup.add(leaves);
      this.mapGroup.add(upperLeaves);
      if (snowCaps) {
        snowCaps.instanceMatrix.needsUpdate = true;
        this.mapGroup.add(snowCaps);
      }
    }

    // E. Low-Profile Grass & Shrub Tufts (หญ้า / พุ่มไม้)
    if (grasses.length > 0) {
      const grassColor =
        biome.surfaceType === 'snow'
          ? 0x70968c
          : biome.surfaceType === 'sand'
            ? 0x8f874a
            : biome.surfaceType === 'toxic'
              ? 0x36a15c
              : biome.surfaceType === 'earth'
                ? 0x527a37
                : 0x3b6e58;
      const grassGeo = new THREE.ConeGeometry(0.14, 0.24, 5);
      const grassMat = new THREE.MeshStandardMaterial({
        color: grassColor,
        roughness: 0.9,
        flatShading: true,
      });
      enhanceFoliageMaterialWithWind(grassMat, 0.14);
      const grassInst = new THREE.InstancedMesh(grassGeo, grassMat, grasses.length);
      grassInst.frustumCulled = false;
      grasses.forEach((g, i) => {
        const s = g.scale;
        dummy.position.set(g.col + 0.5, 0.1 * s, g.row + 0.5);
        dummy.scale.set(s * 1.1, s, s * 1.1);
        dummy.rotation.set(0.12, g.rotation, -0.08);
        dummy.updateMatrix();
        grassInst.setMatrixAt(i, dummy.matrix);
      });
      grassInst.instanceMatrix.needsUpdate = true;
      this.mapGroup.add(grassInst);
    }

    // F. Heavy Riveted Steel Truss Military Bridges (สะพานเหล็กโครงถักทหารข้ามแม่น้ำพร้อมแถบเตือนภัย)
    if (bridges.length > 0) {
      const deckGeo = new THREE.BoxGeometry(1.04, 0.1, 1.04);
      const deckMat = new THREE.MeshStandardMaterial({
        color: 0x2c3239,
        roughness: 0.62,
        metalness: 0.54,
      });
      const railGeo = new THREE.BoxGeometry(0.98, 0.24, 0.09);
      const railMat = new THREE.MeshStandardMaterial({
        color: 0x4b535c,
        roughness: 0.46,
        metalness: 0.76,
      });
      const trussPostGeo = new THREE.BoxGeometry(0.08, 0.42, 0.1);
      const stripGeo = new THREE.BoxGeometry(0.88, 0.045, 0.045);
      const stripMat = new THREE.MeshStandardMaterial({
        color: 0xeab308,
        emissive: 0xd97706,
        emissiveIntensity: 0.72,
        roughness: 0.34,
        metalness: 0.28,
      });

      const deckInst = new THREE.InstancedMesh(deckGeo, deckMat, bridges.length);
      const railInst = new THREE.InstancedMesh(railGeo, railMat, bridges.length * 2);
      const postInst = new THREE.InstancedMesh(trussPostGeo, railMat, bridges.length * 4);
      const stripInst = new THREE.InstancedMesh(stripGeo, stripMat, bridges.length * 2);
      deckInst.frustumCulled = false;
      railInst.frustumCulled = false;
      postInst.frustumCulled = false;
      stripInst.frustumCulled = false;
      deckInst.receiveShadow = !this.isSoftwareGl;
      railInst.castShadow = !this.isSoftwareGl;
      railInst.receiveShadow = !this.isSoftwareGl;
      postInst.castShadow = !this.isSoftwareGl;

      bridges.forEach((br, i) => {
        const cx = br.col + 0.5;
        const cz = br.row + 0.5;
        dummy.position.set(cx, 0.05, cz);
        dummy.scale.set(1, 1, 1);
        dummy.rotation.set(0, br.rotation, 0);
        dummy.updateMatrix();
        deckInst.setMatrixAt(i, dummy.matrix);

        // Two heavy steel girder curbs + vertical truss stanchions flanking the road deck
        const perpX = -Math.sin(br.rotation);
        const perpZ = Math.cos(br.rotation);
        const fwdX = Math.cos(br.rotation);
        const fwdZ = Math.sin(br.rotation);
        for (let side = 0; side < 2; side++) {
          const sign = side === 0 ? -1 : 1;
          const idx2 = i * 2 + side;
          dummy.position.set(cx + perpX * 0.46 * sign, 0.17, cz + perpZ * 0.46 * sign);
          dummy.rotation.set(0, br.rotation, 0);
          dummy.scale.set(1, 1, 1);
          dummy.updateMatrix();
          railInst.setMatrixAt(idx2, dummy.matrix);

          dummy.position.set(cx + perpX * 0.42 * sign, 0.29, cz + perpZ * 0.42 * sign);
          dummy.updateMatrix();
          stripInst.setMatrixAt(idx2, dummy.matrix);

          // Twin vertical steel truss pylons on each side girder
          for (let end = 0; end < 2; end++) {
            const endSign = end === 0 ? -0.34 : 0.34;
            const pIdx = i * 4 + side * 2 + end;
            dummy.position.set(
              cx + perpX * 0.47 * sign + fwdX * endSign,
              0.24,
              cz + perpZ * 0.47 * sign + fwdZ * endSign,
            );
            dummy.rotation.set(0, br.rotation, 0);
            dummy.scale.set(1, 1, 1);
            dummy.updateMatrix();
            postInst.setMatrixAt(pIdx, dummy.matrix);
          }
        }
      });
      deckInst.instanceMatrix.needsUpdate = true;
      railInst.instanceMatrix.needsUpdate = true;
      postInst.instanceMatrix.needsUpdate = true;
      stripInst.instanceMatrix.needsUpdate = true;
      this.mapGroup.add(deckInst);
      this.mapGroup.add(railInst);
      this.mapGroup.add(postInst);
      this.mapGroup.add(stripInst);
    }

    // G. Collapsed Concrete Highway Viaducts & Rebar-Exposed Bunker Ruins (ซากตอม่อทางด่วนและเหล็กเส้นสนิม)
    if (ruins.length > 0) {
      const baseGeo = new THREE.BoxGeometry(0.62, 0.16, 0.62);
      const colGeo = new THREE.BoxGeometry(0.36, 0.88, 0.36);
      const slabGeo = new THREE.BoxGeometry(0.76, 0.14, 0.56);
      const rebarGeo = new THREE.CylinderGeometry(0.014, 0.014, 0.42, 4);
      const rubbleGeo = new THREE.DodecahedronGeometry(0.17, 0);

      const concreteMat = new THREE.MeshStandardMaterial({
        color:
          biome.surfaceType === 'sand'
            ? 0x8f7e69
            : biome.surfaceType === 'snow'
              ? 0x7e8d99
              : 0x5c5952,
        roughness: 0.9,
        metalness: 0.1,
        flatShading: true,
      });
      const rebarMat = new THREE.MeshStandardMaterial({
        color: 0x6b3a24,
        roughness: 0.78,
        metalness: 0.64,
      });

      const baseInst = new THREE.InstancedMesh(baseGeo, concreteMat, ruins.length);
      const colInst = new THREE.InstancedMesh(colGeo, concreteMat, ruins.length);
      const slabInst = new THREE.InstancedMesh(slabGeo, concreteMat, ruins.length);
      const rebarInst = new THREE.InstancedMesh(rebarGeo, rebarMat, ruins.length * 3);
      const rubbleInst = new THREE.InstancedMesh(rubbleGeo, concreteMat, ruins.length);
      baseInst.frustumCulled = false;
      colInst.frustumCulled = false;
      slabInst.frustumCulled = false;
      rebarInst.frustumCulled = false;
      rubbleInst.frustumCulled = false;
      baseInst.castShadow = !this.isSoftwareGl;
      baseInst.receiveShadow = !this.isSoftwareGl;
      colInst.castShadow = !this.isSoftwareGl;
      colInst.receiveShadow = !this.isSoftwareGl;
      slabInst.castShadow = !this.isSoftwareGl;
      slabInst.receiveShadow = !this.isSoftwareGl;
      rubbleInst.castShadow = !this.isSoftwareGl;

      ruins.forEach((rn, i) => {
        const s = rn.scale;
        const cx = rn.col + 0.5;
        const cz = rn.row + 0.5;
        const shade = 0.78 + rn.variant * 0.28;
        propTint.setRGB(shade, shade * 0.98, shade * 0.94);

        dummy.position.set(cx, 0.08 * s, cz);
        dummy.scale.set(s, s, s);
        dummy.rotation.set(0, rn.rotation, 0);
        dummy.updateMatrix();
        baseInst.setMatrixAt(i, dummy.matrix);
        baseInst.setColorAt(i, propTint);

        const colH = (0.62 + rn.variant * 0.52) * s;
        dummy.position.set(cx, 0.12 * s + colH * 0.45, cz);
        dummy.scale.set(s, colH, s);
        dummy.rotation.set((rn.variant - 0.5) * 0.14, rn.rotation, (rn.variant - 0.5) * 0.16);
        dummy.updateMatrix();
        colInst.setMatrixAt(i, dummy.matrix);
        colInst.setColorAt(i, propTint);

        // Broken overhanging concrete highway viaduct cap slab
        const topY = 0.12 * s + colH * 0.88;
        dummy.position.set(cx + Math.cos(rn.rotation) * 0.08 * s, topY, cz + Math.sin(rn.rotation) * 0.08 * s);
        dummy.scale.set(s, s, s);
        dummy.rotation.set(0.18 + (rn.variant - 0.5) * 0.24, rn.rotation, -0.22);
        dummy.updateMatrix();
        slabInst.setMatrixAt(i, dummy.matrix);
        slabInst.setColorAt(i, propTint);

        // 3 exposed twisted rusted steel rebar rods jutting from fractured pier
        for (let k = 0; k < 3; k++) {
          const ang = rn.rotation + k * 2.1;
          dummy.position.set(
            cx + Math.cos(ang) * 0.12 * s,
            topY + 0.14 * s,
            cz + Math.sin(ang) * 0.12 * s,
          );
          dummy.scale.set(s, s * (0.85 + k * 0.22), s);
          dummy.rotation.set(0.35 * (k - 1), ang, 0.28 * (1 - k));
          dummy.updateMatrix();
          rebarInst.setMatrixAt(i * 3 + k, dummy.matrix);
        }

        dummy.position.set(cx + Math.cos(rn.rotation) * 0.3 * s, 0.09 * s, cz + Math.sin(rn.rotation) * 0.3 * s);
        dummy.scale.set(s * 1.15, s * 0.62, s * 0.92);
        dummy.rotation.set(0.3, rn.rotation + 0.8, 0.2);
        dummy.updateMatrix();
        rubbleInst.setMatrixAt(i, dummy.matrix);
        rubbleInst.setColorAt(i, propTint);
      });
      baseInst.instanceMatrix.needsUpdate = true;
      colInst.instanceMatrix.needsUpdate = true;
      slabInst.instanceMatrix.needsUpdate = true;
      rebarInst.instanceMatrix.needsUpdate = true;
      rubbleInst.instanceMatrix.needsUpdate = true;
      if (baseInst.instanceColor) baseInst.instanceColor.needsUpdate = true;
      if (colInst.instanceColor) colInst.instanceColor.needsUpdate = true;
      if (slabInst.instanceColor) slabInst.instanceColor.needsUpdate = true;
      if (rubbleInst.instanceColor) rubbleInst.instanceColor.needsUpdate = true;
      this.mapGroup.add(baseInst, colInst, slabInst, rebarInst, rubbleInst);
    }

    // H. Tactical Radar / Communications Towers (เสาส่งสัญญาณและเรดาร์ทหารพร้อมไฟกะพริบ)
    if (commTowers.length > 0) {
      const padGeo = new THREE.CylinderGeometry(0.28, 0.36, 0.16, 6);
      const mastGeo = new THREE.CylinderGeometry(0.045, 0.12, 1.55, 4);
      const dishGeo = new THREE.ConeGeometry(0.24, 0.14, 8, 1, true);
      const beaconGeo = new THREE.SphereGeometry(0.065, 8, 8);

      const steelMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.45, metalness: 0.72 });
      const dishMat = new THREE.MeshStandardMaterial({
        color: 0xcbd5e1,
        roughness: 0.35,
        metalness: 0.62,
        side: THREE.DoubleSide,
      });
      const beaconMat = new THREE.MeshStandardMaterial({
        color: 0xff3b5c,
        emissive: 0xff2244,
        emissiveIntensity: 1.5,
        roughness: 0.2,
      });
      this.commBeaconMat = beaconMat;

      const padInst = new THREE.InstancedMesh(padGeo, steelMat, commTowers.length);
      const mastInst = new THREE.InstancedMesh(mastGeo, steelMat, commTowers.length);
      const dishInst = new THREE.InstancedMesh(dishGeo, dishMat, commTowers.length);
      const beaconInst = new THREE.InstancedMesh(beaconGeo, beaconMat, commTowers.length);
      padInst.frustumCulled = false;
      mastInst.frustumCulled = false;
      dishInst.frustumCulled = false;
      beaconInst.frustumCulled = false;

      commTowers.forEach((ct, i) => {
        const s = ct.scale;
        const cx = ct.col + 0.5;
        const cz = ct.row + 0.5;

        dummy.position.set(cx, 0.08 * s, cz);
        dummy.scale.set(s, s, s);
        dummy.rotation.set(0, ct.rotation, 0);
        dummy.updateMatrix();
        padInst.setMatrixAt(i, dummy.matrix);

        dummy.position.set(cx, 0.86 * s, cz);
        dummy.scale.set(s, s, s);
        dummy.rotation.set(0, ct.rotation + 0.4, 0);
        dummy.updateMatrix();
        mastInst.setMatrixAt(i, dummy.matrix);

        dummy.position.set(cx + Math.cos(ct.rotation) * 0.14 * s, 1.24 * s, cz + Math.sin(ct.rotation) * 0.14 * s);
        dummy.scale.set(s, s, s);
        dummy.rotation.set(Math.PI * 0.38, ct.rotation, 0);
        dummy.updateMatrix();
        dishInst.setMatrixAt(i, dummy.matrix);

        dummy.position.set(cx, 1.66 * s, cz);
        dummy.scale.set(s, s, s);
        dummy.rotation.set(0, 0, 0);
        dummy.updateMatrix();
        beaconInst.setMatrixAt(i, dummy.matrix);
      });
      padInst.instanceMatrix.needsUpdate = true;
      mastInst.instanceMatrix.needsUpdate = true;
      dishInst.instanceMatrix.needsUpdate = true;
      beaconInst.instanceMatrix.needsUpdate = true;
      this.mapGroup.add(padInst);
      this.mapGroup.add(mastInst);
      this.mapGroup.add(dishInst);
      this.mapGroup.add(beaconInst);
    }

    // I. Military Supply Containers & Ammo Crates (ตู้คอนเทนเนอร์และลังเสบียงทหาร)
    if (crates.length > 0) {
      const boxGeo = new THREE.BoxGeometry(0.46, 0.28, 0.28);
      const smallBoxGeo = new THREE.BoxGeometry(0.24, 0.2, 0.22);
      const crateMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.62,
        metalness: 0.42,
      });
      const mainInst = new THREE.InstancedMesh(boxGeo, crateMat, crates.length);
      const stackInst = new THREE.InstancedMesh(smallBoxGeo, crateMat, crates.length);
      mainInst.frustumCulled = false;
      stackInst.frustumCulled = false;

      const palette = [0x4b5d47, 0x3b4c63, 0x8f6b3e, 0x475569];
      crates.forEach((cr, i) => {
        const s = cr.scale;
        const cx = cr.col + 0.5;
        const cz = cr.row + 0.5;
        propTint.setHex(palette[Math.floor(cr.variant * palette.length) % palette.length]);

        dummy.position.set(cx, 0.14 * s, cz);
        dummy.scale.set(s, s, s);
        dummy.rotation.set(0, cr.rotation, 0);
        dummy.updateMatrix();
        mainInst.setMatrixAt(i, dummy.matrix);
        mainInst.setColorAt(i, propTint);

        // Secondary crate beside or stacked on top
        const stacked = cr.variant > 0.5;
        const offX = stacked ? 0.04 * s : Math.cos(cr.rotation + 1.2) * 0.3 * s;
        const offZ = stacked ? -0.02 * s : Math.sin(cr.rotation + 1.2) * 0.3 * s;
        dummy.position.set(cx + offX, (stacked ? 0.36 : 0.1) * s, cz + offZ);
        dummy.scale.set(s, s, s);
        dummy.rotation.set(0, cr.rotation + 0.35, 0);
        dummy.updateMatrix();
        stackInst.setMatrixAt(i, dummy.matrix);
        propTint.setHex(palette[(Math.floor(cr.variant * 7) + 1) % palette.length]);
        stackInst.setColorAt(i, propTint);
      });
      mainInst.instanceMatrix.needsUpdate = true;
      stackInst.instanceMatrix.needsUpdate = true;
      if (mainInst.instanceColor) mainInst.instanceColor.needsUpdate = true;
      if (stackInst.instanceColor) stackInst.instanceColor.needsUpdate = true;
      this.mapGroup.add(mainInst);
      this.mapGroup.add(stackInst);
    }

    // J. Burned Battlefield Tank Wreckage (ซากรถถังและเศษเกราะจากสมรภูมิ)
    if (wreckages.length > 0) {
      const hullGeo = new THREE.BoxGeometry(0.54, 0.22, 0.72);
      const turretGeo = new THREE.BoxGeometry(0.32, 0.16, 0.36);
      const barrelGeo = new THREE.CylinderGeometry(0.025, 0.03, 0.42, 6);
      barrelGeo.rotateX(Math.PI * 0.5);

      const scorchedMat = new THREE.MeshStandardMaterial({
        color: 0x3b3532,
        roughness: 0.86,
        metalness: 0.48,
        flatShading: true,
      });
      const rustMat = new THREE.MeshStandardMaterial({
        color: 0x5c3c2e,
        roughness: 0.9,
        metalness: 0.36,
      });

      const hullInst = new THREE.InstancedMesh(hullGeo, scorchedMat, wreckages.length);
      const turretInst = new THREE.InstancedMesh(turretGeo, rustMat, wreckages.length);
      const barrelInst = new THREE.InstancedMesh(barrelGeo, scorchedMat, wreckages.length);
      hullInst.frustumCulled = false;
      turretInst.frustumCulled = false;
      barrelInst.frustumCulled = false;

      wreckages.forEach((wk, i) => {
        const s = wk.scale;
        const cx = wk.col + 0.5;
        const cz = wk.row + 0.5;

        dummy.position.set(cx, 0.1 * s, cz);
        dummy.scale.set(s, s, s);
        dummy.rotation.set(0.08 * (wk.variant - 0.5), wk.rotation, 0.12 * (wk.variant - 0.5));
        dummy.updateMatrix();
        hullInst.setMatrixAt(i, dummy.matrix);

        // Askew blown-off turret resting slightly off-center
        const tRot = wk.rotation + 0.75 + wk.variant * 1.4;
        dummy.position.set(cx + Math.cos(tRot) * 0.1 * s, 0.25 * s, cz + Math.sin(tRot) * 0.1 * s);
        dummy.scale.set(s, s, s);
        dummy.rotation.set(0.18, tRot, -0.22);
        dummy.updateMatrix();
        turretInst.setMatrixAt(i, dummy.matrix);

        dummy.position.set(cx + Math.sin(tRot) * 0.28 * s, 0.22 * s, cz + Math.cos(tRot) * 0.28 * s);
        dummy.scale.set(s, s, s);
        dummy.rotation.set(0.28, tRot, 0);
        dummy.updateMatrix();
        barrelInst.setMatrixAt(i, dummy.matrix);
      });
      hullInst.instanceMatrix.needsUpdate = true;
      turretInst.instanceMatrix.needsUpdate = true;
      barrelInst.instanceMatrix.needsUpdate = true;
      this.mapGroup.add(hullInst);
      this.mapGroup.add(turretInst);
      this.mapGroup.add(barrelInst);
    }

    // K. Glowing Crystal Monolith Spires (แท่งผลึกโบราณเรืองแสงใกล้แหล่งแร่)
    if (monoliths.length > 0) {
      const pedGeo = new THREE.CylinderGeometry(0.26, 0.36, 0.2, 6);
      const shardGeo = new THREE.ConeGeometry(0.16, 1.15, 5);
      const pedMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.72, metalness: 0.42 });
      const shardMat = new THREE.MeshStandardMaterial({
        color: biome.crystalHex,
        emissive: biome.crystalHex,
        emissiveIntensity: 0.78,
        roughness: 0.22,
        metalness: 0.28,
        flatShading: true,
      });
      this.monolithCrystalMat = shardMat;

      const pedInst = new THREE.InstancedMesh(pedGeo, pedMat, monoliths.length);
      const shardInst = new THREE.InstancedMesh(shardGeo, shardMat, monoliths.length);
      const subShardInst = new THREE.InstancedMesh(shardGeo, shardMat, monoliths.length);
      pedInst.frustumCulled = false;
      shardInst.frustumCulled = false;
      subShardInst.frustumCulled = false;

      monoliths.forEach((mn, i) => {
        const s = mn.scale;
        const cx = mn.col + 0.5;
        const cz = mn.row + 0.5;

        dummy.position.set(cx, 0.1 * s, cz);
        dummy.scale.set(s, s, s);
        dummy.rotation.set(0, mn.rotation, 0);
        dummy.updateMatrix();
        pedInst.setMatrixAt(i, dummy.matrix);

        dummy.position.set(cx, 0.68 * s, cz);
        dummy.scale.set(s, s, s);
        dummy.rotation.set(0.08, mn.rotation, -0.06);
        dummy.updateMatrix();
        shardInst.setMatrixAt(i, dummy.matrix);

        dummy.position.set(cx + Math.cos(mn.rotation) * 0.18 * s, 0.46 * s, cz + Math.sin(mn.rotation) * 0.18 * s);
        dummy.scale.set(s * 0.65, s * 0.62, s * 0.65);
        dummy.rotation.set(-0.22, mn.rotation + 1.1, 0.18);
        dummy.updateMatrix();
        subShardInst.setMatrixAt(i, dummy.matrix);
      });
      pedInst.instanceMatrix.needsUpdate = true;
      shardInst.instanceMatrix.needsUpdate = true;
      subShardInst.instanceMatrix.needsUpdate = true;
      this.mapGroup.add(pedInst);
      this.mapGroup.add(shardInst);
      this.mapGroup.add(subShardInst);
    }

    // L. Shoreline Water Reeds & Marsh Cattails (กกและพืชริมน้ำ)
    if (reeds.length > 0) {
      const stalkGeo = new THREE.CylinderGeometry(0.018, 0.028, 0.44, 5);
      const stalkMat = new THREE.MeshStandardMaterial({
        color: biome.surfaceType === 'snow' ? 0x6b8f8c : biome.surfaceType === 'toxic' ? 0x22c55e : 0x4d7c3d,
        roughness: 0.88,
      });
      enhanceFoliageMaterialWithWind(stalkMat, 0.16);
      const stalkInst = new THREE.InstancedMesh(stalkGeo, stalkMat, reeds.length * 3);
      stalkInst.frustumCulled = false;

      reeds.forEach((rd, i) => {
        const s = rd.scale;
        const cx = rd.col + 0.5;
        const cz = rd.row + 0.5;
        for (let k = 0; k < 3; k++) {
          const ang = rd.rotation + (k * Math.PI * 2) / 3;
          const dist = 0.08 * s;
          dummy.position.set(cx + Math.cos(ang) * dist, 0.2 * s * (0.85 + k * 0.12), cz + Math.sin(ang) * dist);
          dummy.scale.set(s, s * (0.85 + k * 0.14), s);
          dummy.rotation.set(Math.sin(ang) * 0.18, ang, Math.cos(ang) * 0.18);
          dummy.updateMatrix();
          stalkInst.setMatrixAt(i * 3 + k, dummy.matrix);
        }
      });
      stalkInst.instanceMatrix.needsUpdate = true;
      this.mapGroup.add(stalkInst);
    }

    // M. Industrial Sodium-Amber Floodlight Stanchions (เสาไฟสปอตไลต์แสงโซเดียมริมทางยุทธวิธี)
    if (streetLamps.length > 0) {
      const poleGeo = new THREE.CylinderGeometry(0.032, 0.056, 1.05, 6);
      const armGeo = new THREE.BoxGeometry(0.06, 0.045, 0.3);
      const headGeo = new THREE.BoxGeometry(0.14, 0.05, 0.16);

      const poleMat = new THREE.MeshStandardMaterial({
        color: 0x2c3238,
        roughness: 0.52,
        metalness: 0.76,
      });
      const headMat = new THREE.MeshStandardMaterial({
        color: 0xffe4b5,
        emissive: 0xf59e0b,
        emissiveIntensity: 1.45,
        roughness: 0.2,
      });

      const poleInst = new THREE.InstancedMesh(poleGeo, poleMat, streetLamps.length);
      const armInst = new THREE.InstancedMesh(armGeo, poleMat, streetLamps.length);
      const headInst = new THREE.InstancedMesh(headGeo, headMat, streetLamps.length);
      poleInst.frustumCulled = false;
      armInst.frustumCulled = false;
      headInst.frustumCulled = false;
      poleInst.castShadow = !this.isSoftwareGl;

      streetLamps.forEach((sl, i) => {
        const s = sl.scale;
        const cx = sl.col + 0.5;
        const cz = sl.row + 0.5;
        const dirX = Math.sin(sl.rotation);
        const dirZ = -Math.cos(sl.rotation);

        dummy.position.set(cx, 0.52 * s, cz);
        dummy.scale.set(s, s, s);
        dummy.rotation.set(0, sl.rotation, 0);
        dummy.updateMatrix();
        poleInst.setMatrixAt(i, dummy.matrix);

        dummy.position.set(cx + dirX * 0.13 * s, 1.02 * s, cz + dirZ * 0.13 * s);
        dummy.scale.set(s, s, s);
        dummy.rotation.set(0, sl.rotation, 0);
        dummy.updateMatrix();
        armInst.setMatrixAt(i, dummy.matrix);

        dummy.position.set(cx + dirX * 0.25 * s, 1.0 * s, cz + dirZ * 0.25 * s);
        dummy.scale.set(s, s, s);
        dummy.rotation.set(0, sl.rotation, 0);
        dummy.updateMatrix();
        headInst.setMatrixAt(i, dummy.matrix);
      });
      poleInst.instanceMatrix.needsUpdate = true;
      armInst.instanceMatrix.needsUpdate = true;
      headInst.instanceMatrix.needsUpdate = true;
      this.mapGroup.add(poleInst);
      this.mapGroup.add(armInst);
      this.mapGroup.add(headInst);
    }

    // Shared glowing ancient alien glyph / vein material for ruins & obelisks (Tiberian emerald-amber glow)
    const runeMat = new THREE.MeshStandardMaterial({
      color: 0x34ff6e,
      emissive: 0x16a34a,
      emissiveIntensity: 1.35,
      roughness: 0.25,
      metalness: 0.38,
    });
    this.alienRuneMat = runeMat;

    // N. Mutant Tiberian Spore Blossom Trees (ต้นสปอร์กลายพันธุ์ไทบีเรียนเรืองแสง)
    if (alienTrees.length > 0) {
      const trunkGeo = new THREE.CylinderGeometry(0.065, 0.16, 0.96, 7);
      const canopyGeo = new THREE.DodecahedronGeometry(0.42, 1);
      const sporeRingGeo = new THREE.TorusGeometry(0.28, 0.042, 6, 12);
      sporeRingGeo.rotateX(Math.PI / 2);

      const trunkMat = new THREE.MeshStandardMaterial({
        color: 0x2c2723,
        roughness: 0.9,
        metalness: 0.12,
        flatShading: true,
      });
      const canopyMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: 0x15803d,
        emissiveIntensity: 0.52,
        roughness: 0.62,
        metalness: 0.1,
        flatShading: true,
      });
      enhanceFoliageMaterialWithWind(canopyMat, 0.075);
      const sporeMat = new THREE.MeshStandardMaterial({
        color: 0x86efac,
        emissive: 0x22ff66,
        emissiveIntensity: 1.45,
        roughness: 0.26,
      });

      const trunkInst = new THREE.InstancedMesh(trunkGeo, trunkMat, alienTrees.length);
      const canopyInst = new THREE.InstancedMesh(canopyGeo, canopyMat, alienTrees.length);
      const sporeInst = new THREE.InstancedMesh(sporeRingGeo, sporeMat, alienTrees.length);
      trunkInst.frustumCulled = false;
      canopyInst.frustumCulled = false;
      sporeInst.frustumCulled = false;
      trunkInst.castShadow = !this.isSoftwareGl;
      canopyInst.castShadow = !this.isSoftwareGl;
      canopyInst.receiveShadow = !this.isSoftwareGl;

      const tiberianCanopyPalette = [0x2d6e3e, 0x3b8a48, 0x225a3a, 0x4ca64a, 0x2b7a5c];
      alienTrees.forEach((at, i) => {
        const s = at.scale * 0.9;
        const cx = at.col + 0.5;
        const cz = at.row + 0.5;
        const lean = (at.variant - 0.5) * 0.28;

        dummy.position.set(cx, 0.45 * s, cz);
        dummy.scale.set(s, s, s);
        dummy.rotation.set(lean, at.rotation, lean * 0.8);
        dummy.updateMatrix();
        trunkInst.setMatrixAt(i, dummy.matrix);

        // Bulbous organic spore pod crown
        dummy.position.set(cx + lean * 0.28 * s, 0.88 * s, cz);
        dummy.scale.set(s * (0.92 + at.variant * 0.34), s * 0.68, s * (0.92 + at.variant * 0.34));
        dummy.rotation.set(0.15, at.rotation, -0.1);
        dummy.updateMatrix();
        canopyInst.setMatrixAt(i, dummy.matrix);
        propTint.setHex(
          tiberianCanopyPalette[Math.floor(at.variant * tiberianCanopyPalette.length) % tiberianCanopyPalette.length],
        );
        canopyInst.setColorAt(i, propTint);

        // Glowing radioactive spore vent rim at crown aperture
        dummy.position.set(cx + lean * 0.28 * s, 1.02 * s, cz);
        dummy.scale.set(s * 0.82, s, s * 0.82);
        dummy.rotation.set(0, at.rotation, 0);
        dummy.updateMatrix();
        sporeInst.setMatrixAt(i, dummy.matrix);
      });
      trunkInst.instanceMatrix.needsUpdate = true;
      canopyInst.instanceMatrix.needsUpdate = true;
      if (canopyInst.instanceColor) canopyInst.instanceColor.needsUpdate = true;
      sporeInst.instanceMatrix.needsUpdate = true;
      this.mapGroup.add(trunkInst, canopyInst, sporeInst);
    }

    // O. Ancient Alien Civilization Stepped Pyramids / Ziggurats (พีระมิดอารยธรรมโบราณต่างดาว)
    if (ancientPyramids.length > 0) {
      const tier1Geo = new THREE.BoxGeometry(1.52, 0.34, 1.52);
      const tier2Geo = new THREE.BoxGeometry(1.06, 0.34, 1.06);
      const tier3Geo = new THREE.BoxGeometry(0.62, 0.32, 0.62);
      const capGeo = new THREE.OctahedronGeometry(0.24, 0);
      const stoneMat = new THREE.MeshStandardMaterial({
        color: 0x6b675e,
        roughness: 0.88,
        metalness: 0.14,
        flatShading: true,
      });
      const trimStoneMat = new THREE.MeshStandardMaterial({
        color: 0x4b4a54,
        roughness: 0.82,
        metalness: 0.26,
      });

      const t1Inst = new THREE.InstancedMesh(tier1Geo, stoneMat, ancientPyramids.length);
      const t2Inst = new THREE.InstancedMesh(tier2Geo, trimStoneMat, ancientPyramids.length);
      const t3Inst = new THREE.InstancedMesh(tier3Geo, stoneMat, ancientPyramids.length);
      const capInst = new THREE.InstancedMesh(capGeo, runeMat, ancientPyramids.length);
      t1Inst.frustumCulled = false;
      t2Inst.frustumCulled = false;
      t3Inst.frustumCulled = false;
      capInst.frustumCulled = false;

      ancientPyramids.forEach((ap, i) => {
        const s = ap.scale * 0.82;
        const cx = ap.col + 0.5;
        const cz = ap.row + 0.5;

        dummy.rotation.set(0, ap.rotation, 0);
        dummy.scale.set(s, s, s);
        dummy.position.set(cx, 0.17 * s, cz);
        dummy.updateMatrix();
        t1Inst.setMatrixAt(i, dummy.matrix);

        dummy.position.set(cx, 0.5 * s, cz);
        dummy.updateMatrix();
        t2Inst.setMatrixAt(i, dummy.matrix);

        dummy.position.set(cx, 0.82 * s, cz);
        dummy.updateMatrix();
        t3Inst.setMatrixAt(i, dummy.matrix);

        dummy.position.set(cx, 1.24 * s, cz);
        dummy.rotation.set(0.3, ap.rotation + 0.6, 0.2);
        dummy.updateMatrix();
        capInst.setMatrixAt(i, dummy.matrix);
      });
      t1Inst.instanceMatrix.needsUpdate = true;
      t2Inst.instanceMatrix.needsUpdate = true;
      t3Inst.instanceMatrix.needsUpdate = true;
      capInst.instanceMatrix.needsUpdate = true;
      this.mapGroup.add(t1Inst, t2Inst, t3Inst, capInst);
    }

    // P. Ancient Alien Stone Gateway Arches (ซุ้มประตูอารยธรรมโบราณ)
    if (ancientArches.length > 0) {
      const colGeo = new THREE.BoxGeometry(0.24, 1.18, 0.28);
      const lintelGeo = new THREE.BoxGeometry(1.38, 0.24, 0.34);
      const glyphGeo = new THREE.BoxGeometry(0.86, 0.08, 0.38);
      const archStoneMat = new THREE.MeshStandardMaterial({
        color: 0x5c5b63,
        roughness: 0.86,
        metalness: 0.18,
      });

      const leftColInst = new THREE.InstancedMesh(colGeo, archStoneMat, ancientArches.length);
      const rightColInst = new THREE.InstancedMesh(colGeo, archStoneMat, ancientArches.length);
      const lintelInst = new THREE.InstancedMesh(lintelGeo, archStoneMat, ancientArches.length);
      const glyphInst = new THREE.InstancedMesh(glyphGeo, runeMat, ancientArches.length);
      leftColInst.frustumCulled = false;
      rightColInst.frustumCulled = false;
      lintelInst.frustumCulled = false;
      glyphInst.frustumCulled = false;

      ancientArches.forEach((aa, i) => {
        const s = aa.scale * 0.85;
        const cx = aa.col + 0.5;
        const cz = aa.row + 0.5;
        const dx = Math.cos(aa.rotation) * 0.5 * s;
        const dz = -Math.sin(aa.rotation) * 0.5 * s;

        dummy.scale.set(s, s, s);
        dummy.rotation.set(0, aa.rotation, 0);

        dummy.position.set(cx - dx, 0.59 * s, cz - dz);
        dummy.updateMatrix();
        leftColInst.setMatrixAt(i, dummy.matrix);

        dummy.position.set(cx + dx, 0.59 * s, cz + dz);
        dummy.updateMatrix();
        rightColInst.setMatrixAt(i, dummy.matrix);

        dummy.position.set(cx, 1.24 * s, cz);
        dummy.updateMatrix();
        lintelInst.setMatrixAt(i, dummy.matrix);

        dummy.position.set(cx, 1.24 * s, cz);
        dummy.updateMatrix();
        glyphInst.setMatrixAt(i, dummy.matrix);
      });
      leftColInst.instanceMatrix.needsUpdate = true;
      rightColInst.instanceMatrix.needsUpdate = true;
      lintelInst.instanceMatrix.needsUpdate = true;
      glyphInst.instanceMatrix.needsUpdate = true;
      this.mapGroup.add(leftColInst, rightColInst, lintelInst, glyphInst);
    }

    // Q. Rune-Carved Alien Monolith Obelisks (เสาโอเบลิสก์จารึกต่างดาว)
    if (alienObelisks.length > 0) {
      const obGeo = new THREE.CylinderGeometry(0.11, 0.24, 1.62, 4);
      const bandGeo = new THREE.BoxGeometry(0.32, 0.08, 0.32);
      const obMat = new THREE.MeshStandardMaterial({
        color: 0x262a38,
        roughness: 0.62,
        metalness: 0.45,
        flatShading: true,
      });

      const obInst = new THREE.InstancedMesh(obGeo, obMat, alienObelisks.length);
      const bandInst = new THREE.InstancedMesh(bandGeo, runeMat, alienObelisks.length);
      obInst.frustumCulled = false;
      bandInst.frustumCulled = false;

      alienObelisks.forEach((ao, i) => {
        const s = ao.scale * 0.86;
        const cx = ao.col + 0.5;
        const cz = ao.row + 0.5;
        dummy.scale.set(s, s, s);
        dummy.rotation.set(0.05 * (ao.variant - 0.5), ao.rotation, 0.05 * (ao.variant - 0.5));
        dummy.position.set(cx, 0.81 * s, cz);
        dummy.updateMatrix();
        obInst.setMatrixAt(i, dummy.matrix);

        dummy.position.set(cx, 1.12 * s, cz);
        dummy.updateMatrix();
        bandInst.setMatrixAt(i, dummy.matrix);
      });
      obInst.instanceMatrix.needsUpdate = true;
      bandInst.instanceMatrix.needsUpdate = true;
      this.mapGroup.add(obInst, bandInst);
    }

    // R. Geothermal Volcanic Lava Vents (ปล่องภูเขาไฟลาวา)
    if (lavaVents.length > 0) {
      const coneGeo = new THREE.CylinderGeometry(0.14, 0.36, 0.54, 7);
      const coreGeo = new THREE.SphereGeometry(0.13, 8, 6);
      const coneMat = new THREE.MeshStandardMaterial({
        color: 0x29201d,
        roughness: 0.92,
        metalness: 0.14,
        flatShading: true,
      });
      const coreMat = new THREE.MeshStandardMaterial({
        color: 0xff7b29,
        emissive: 0xff3b00,
        emissiveIntensity: 1.9,
        roughness: 0.25,
      });

      const coneInst = new THREE.InstancedMesh(coneGeo, coneMat, lavaVents.length);
      const coreInst = new THREE.InstancedMesh(coreGeo, coreMat, lavaVents.length);
      coneInst.frustumCulled = false;
      coreInst.frustumCulled = false;

      lavaVents.forEach((lv, i) => {
        const s = lv.scale * 0.86;
        const cx = lv.col + 0.5;
        const cz = lv.row + 0.5;
        dummy.scale.set(s, s, s);
        dummy.rotation.set(0, lv.rotation, 0);
        dummy.position.set(cx, 0.26 * s, cz);
        dummy.updateMatrix();
        coneInst.setMatrixAt(i, dummy.matrix);

        dummy.position.set(cx, 0.52 * s, cz);
        dummy.updateMatrix();
        coreInst.setMatrixAt(i, dummy.matrix);
      });
      coneInst.instanceMatrix.needsUpdate = true;
      coreInst.instanceMatrix.needsUpdate = true;
      this.mapGroup.add(coneInst, coreInst);
    }

    // S. Classic Isometric Industrial Desert Battlefield Polish:
    // Elevated Rust-Bronze Industrial Pipelines & Military Supply Rail Segments along sector perimeters
    if (biome.surfaceType === 'sand' || biome.surfaceType === 'industrial' || biome.surfaceType === 'earth') {
      const pipeRuns: Array<{ x: number; z: number; rotY: number; len: number }> = [];
      const railSegments: Array<{ x: number; z: number; rotY: number }> = [];
      const map = this.sim.getMap();
      const cols = map.cols;
      const rows = map.rows;

      // Deterministic perimeter pipeline conduits along map flanks (zero gameplay path interference)
      for (let i = 4; i < cols - 4; i += 6) {
        pipeRuns.push({ x: i + 0.5, z: 1.4, rotY: 0, len: 5.6 });
        pipeRuns.push({ x: i + 0.5, z: rows - 1.4, rotY: 0, len: 5.6 });
        if (i % 12 === 4) {
          railSegments.push({ x: i + 0.5, z: 2.35, rotY: 0 });
          railSegments.push({ x: i + 0.5, z: rows - 2.35, rotY: 0 });
        }
      }
      for (let j = 6; j < rows - 6; j += 7) {
        pipeRuns.push({ x: 1.4, z: j + 0.5, rotY: Math.PI / 2, len: 6.4 });
        pipeRuns.push({ x: cols - 1.4, z: j + 0.5, rotY: Math.PI / 2, len: 6.4 });
      }

      if (pipeRuns.length > 0) {
        const pipeGeo = new THREE.CylinderGeometry(0.11, 0.11, 1.0, 8);
        pipeGeo.rotateZ(Math.PI / 2);
        const stanchionGeo = new THREE.BoxGeometry(0.16, 0.42, 0.36);
        const rustSteelMat = new THREE.MeshStandardMaterial({
          color: biome.surfaceType === 'sand' ? 0x6b4c38 : 0x454d59,
          roughness: 0.78,
          metalness: 0.55,
        });
        const bronzeSupportMat = new THREE.MeshStandardMaterial({
          color: 0x2e2a28,
          roughness: 0.84,
          metalness: 0.48,
        });

        const pipeInst = new THREE.InstancedMesh(pipeGeo, rustSteelMat, pipeRuns.length);
        const stanchionInst = new THREE.InstancedMesh(stanchionGeo, bronzeSupportMat, pipeRuns.length);
        pipeInst.frustumCulled = false;
        stanchionInst.frustumCulled = false;

        pipeRuns.forEach((p, idx) => {
          dummy.position.set(p.x, 0.38, p.z);
          dummy.rotation.set(0, p.rotY, 0);
          dummy.scale.set(p.len, 1, 1);
          dummy.updateMatrix();
          pipeInst.setMatrixAt(idx, dummy.matrix);

          dummy.position.set(p.x, 0.21, p.z);
          dummy.scale.set(1, 1, 1);
          dummy.updateMatrix();
          stanchionInst.setMatrixAt(idx, dummy.matrix);
        });
        pipeInst.instanceMatrix.needsUpdate = true;
        stanchionInst.instanceMatrix.needsUpdate = true;
        this.mapGroup.add(pipeInst, stanchionInst);
      }

      if (railSegments.length > 0) {
        const railGeo = new THREE.BoxGeometry(5.2, 0.045, 0.48);
        const railMat = new THREE.MeshStandardMaterial({
          color: 0x3b3532,
          roughness: 0.82,
          metalness: 0.58,
        });
        const railInst = new THREE.InstancedMesh(railGeo, railMat, railSegments.length);
        railInst.frustumCulled = false;
        railSegments.forEach((r, idx) => {
          dummy.position.set(r.x, 0.03, r.z);
          dummy.rotation.set(0, r.rotY, 0);
          dummy.scale.set(1, 1, 1);
          dummy.updateMatrix();
          railInst.setMatrixAt(idx, dummy.matrix);
        });
        railInst.instanceMatrix.needsUpdate = true;
        this.mapGroup.add(railInst);
      }
    }
  }

  private buildCrystalInstances(
    crystals: Array<{ col: number; row: number; density: number; variant: number }>,
  ): void {
    if (crystals.length === 0) return;

    const biome = BIOMES[this.sim.getMap().biomeId];
    const crystalColor = new THREE.Color(biome.crystalHex);
    const rimColor = crystalColor.clone().lerp(new THREE.Color(0xb8ffcf), 0.58);
    const blueCrystalTint = new THREE.Color(0x28c7ff);
    const greenCrystalTint = new THREE.Color(0x34ff6e);
    const paleGreenTint = new THREE.Color(0x6dff8e);

    // Custom GLSL Fresnel Rim Glow + Per-Instance Tiberian Riparius (Green) / Vinifera (Blue) Color + Pulse Shader
    const spireGeo = new THREE.ConeGeometry(0.155, 1.04, 6);
    const spireMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uCrystalColor: { value: crystalColor },
        uRimColor: { value: rimColor },
        uEmissionStrength: { value: 0.72 },
      },
      vertexShader: /* glsl */ `
        varying vec3 vWorldNormal;
        varying vec3 vViewDir;
        varying vec3 vInstTint;

        void main() {
          vec4 instPos = vec4(position, 1.0);
          vec3 instNormal = normal;
          vInstTint = vec3(1.0);
          #ifdef USE_INSTANCING
            instPos = instanceMatrix * instPos;
            instNormal = mat3(instanceMatrix) * instNormal;
          #endif
          #ifdef USE_INSTANCING_COLOR
            vInstTint = instanceColor;
          #endif
          vec4 worldPos = modelMatrix * instPos;
          vWorldNormal = normalize(mat3(modelMatrix) * instNormal);
          vViewDir = normalize(cameraPosition - worldPos.xyz);
          gl_Position = projectionMatrix * viewMatrix * worldPos;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        uniform vec3 uCrystalColor;
        uniform vec3 uRimColor;
        uniform float uEmissionStrength;

        varying vec3 vWorldNormal;
        varying vec3 vViewDir;
        varying vec3 vInstTint;

        void main() {
          vec3 N = normalize(vWorldNormal);
          vec3 V = normalize(vViewDir);

          // Crisp Tiberian crystal facet fresnel edge glow
          float fresnel = pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 2.6);
          float pulse = 0.82 + 0.18 * sin(uTime * 2.4);

          vec3 baseCol = mix(uCrystalColor, vInstTint, 0.85);
          vec3 edgeCol = mix(uRimColor, vInstTint * 1.45 + vec3(0.25), 0.65);

          vec3 lightDir = normalize(vec3(0.45, 0.82, 0.35));
          float ndl = max(dot(N, lightDir), 0.0);
          vec3 bodyColor = baseCol * (0.22 + 0.44 * ndl);
          vec3 finalEmission = baseCol * uEmissionStrength * pulse + (edgeCol * fresnel * 1.65);

          gl_FragColor = vec4(bodyColor + finalEmission, 1.0);
        }
      `,
      toneMapped: true,
    });

    // 3 jagged asymmetric spires per crystal tile (authentic Tiberian crystal cluster silhouette)
    const count = crystals.length * 3;
    const inst = new THREE.InstancedMesh(spireGeo, spireMat, count);
    inst.frustumCulled = false;

    // Ground mineral glow halo discs under every crystal cluster so crystal fields illuminate cracked earth
    const haloGeo = new THREE.CircleGeometry(0.48, 12);
    haloGeo.rotateX(-Math.PI / 2);
    const haloMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.24,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const haloInst = new THREE.InstancedMesh(haloGeo, haloMat, crystals.length);
    haloInst.frustumCulled = false;

    const metaList: typeof this.crystalNodeMeta = [];
    const tmpColor = new THREE.Color();
    let ptr = 0;

    crystals.forEach((c, idx) => {
      const s = 0.68 + c.variant * 0.6;
      const phase = c.col * 0.73 + c.row * 1.19 + c.variant * 3.14;
      const isBlueVinifera = c.variant > 0.84;
      tmpColor.copy(
        isBlueVinifera ? blueCrystalTint : c.variant > 0.42 ? greenCrystalTint : paleGreenTint,
      );

      // Ground glow halo
      this.mineralDummy.position.set(c.col + 0.5, 0.032, c.row + 0.5);
      this.mineralDummy.rotation.set(0, c.variant * 6.28, 0);
      this.mineralDummy.scale.setScalar(0.85 + c.variant * 0.4);
      this.mineralDummy.updateMatrix();
      haloInst.setMatrixAt(idx, this.mineralDummy.matrix);
      haloInst.setColorAt(idx, tmpColor);

      // 1. Primary tall central Tiberian crystal spire
      const m1 = {
        col: c.col,
        row: c.row,
        baseX: c.col + 0.46,
        baseY: 0.42 * s,
        baseZ: c.row + 0.48,
        rotX: (c.variant - 0.5) * 0.36,
        rotY: c.variant * 6.28,
        rotZ: (c.variant - 0.5) * 0.28,
        baseScale: s,
        phase,
      };
      metaList.push(m1);
      this.mineralDummy.position.set(m1.baseX, m1.baseY, m1.baseZ);
      this.mineralDummy.rotation.set(m1.rotX, m1.rotY, m1.rotZ);
      this.mineralDummy.scale.setScalar(m1.baseScale);
      this.mineralDummy.updateMatrix();
      inst.setMatrixAt(ptr, this.mineralDummy.matrix);
      inst.setColorAt(ptr, tmpColor);
      ptr++;

      // 2. Secondary outward-angled shard
      const s2 = s * 0.74;
      const m2 = {
        col: c.col,
        row: c.row,
        baseX: c.col + 0.65,
        baseY: 0.3 * s2,
        baseZ: c.row + 0.61,
        rotX: 0.46,
        rotY: c.variant * 3.14 + 1.2,
        rotZ: -0.38,
        baseScale: s2,
        phase: phase + 0.9,
      };
      metaList.push(m2);
      this.mineralDummy.position.set(m2.baseX, m2.baseY, m2.baseZ);
      this.mineralDummy.rotation.set(m2.rotX, m2.rotY, m2.rotZ);
      this.mineralDummy.scale.setScalar(m2.baseScale);
      this.mineralDummy.updateMatrix();
      inst.setMatrixAt(ptr, this.mineralDummy.matrix);
      inst.setColorAt(ptr, tmpColor);
      ptr++;

      // 3. Tertiary counter-splayed needle shard
      const s3 = s * 0.58;
      const m3 = {
        col: c.col,
        row: c.row,
        baseX: c.col + 0.31,
        baseY: 0.24 * s3,
        baseZ: c.row + 0.63,
        rotX: -0.44,
        rotY: c.variant * 4.7 + 2.4,
        rotZ: 0.42,
        baseScale: s3,
        phase: phase + 1.9,
      };
      metaList.push(m3);
      this.mineralDummy.position.set(m3.baseX, m3.baseY, m3.baseZ);
      this.mineralDummy.rotation.set(m3.rotX, m3.rotY, m3.rotZ);
      this.mineralDummy.scale.setScalar(m3.baseScale);
      this.mineralDummy.updateMatrix();
      inst.setMatrixAt(ptr, this.mineralDummy.matrix);
      inst.setColorAt(ptr, tmpColor);
      ptr++;
    });

    // Floating levitating Nuclear Crystal energy shards orbiting above each crystal node
    const shardGeo = new THREE.OctahedronGeometry(0.11, 0);
    const shardMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.86,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const shardInst = new THREE.InstancedMesh(shardGeo, shardMat, crystals.length);
    shardInst.frustumCulled = false;
    const shardMeta: typeof this.crystalShardMeta = [];
    crystals.forEach((c, idx) => {
      const phase = c.col * 0.91 + c.row * 1.37 + c.variant * 4.2;
      shardMeta.push({ col: c.col, row: c.row, x: c.col + 0.5, z: c.row + 0.5, phase });
      const isBlue = c.variant > 0.84;
      tmpColor.copy(isBlue ? blueCrystalTint : greenCrystalTint);
      this.mineralDummy.position.set(c.col + 0.5, 0.95, c.row + 0.5);
      this.mineralDummy.rotation.set(0, phase, 0);
      this.mineralDummy.scale.setScalar(0.8);
      this.mineralDummy.updateMatrix();
      shardInst.setMatrixAt(idx, this.mineralDummy.matrix);
      shardInst.setColorAt(idx, tmpColor);
    });
    shardInst.instanceMatrix.needsUpdate = true;
    if (shardInst.instanceColor) shardInst.instanceColor.needsUpdate = true;

    inst.instanceMatrix.needsUpdate = true;
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    haloInst.instanceMatrix.needsUpdate = true;
    if (haloInst.instanceColor) haloInst.instanceColor.needsUpdate = true;
    this.crystalInstMesh = inst;
    this.crystalShardInstMesh = shardInst;
    this.crystalShaderMat = spireMat;
    this.crystalNodeMeta = metaList;
    this.crystalShardMeta = shardMeta;
    this.mapGroup.add(haloInst);
    this.mapGroup.add(inst);
    this.mapGroup.add(shardInst);
  }

  /**
   * Animates all MineralNode crystal spires & floating Nuclear Crystal shards each frame:
   * - Updates Fresnel/pulse GLSL shader uTime uniform
   * - Gentle vertical bobbing + subtle harmonic spin/vibration
   * - Depletion-driven scaling lerp(0.35, 1.0, currentAmount / maxAmount)
   */
  private updateMineralNodes(elapsedSeconds: number): void {
    const inst = this.crystalInstMesh;
    const mat = this.crystalShaderMat;
    if (!inst || !mat || this.crystalNodeMeta.length === 0) return;

    mat.uniforms.uTime.value = elapsedSeconds;

    const map = this.sim.getMap();
    const tiles = map.tiles;
    const cols = map.cols;
    const bobAmplitude = 0.055;
    const bobFrequency = 2.1;

    for (let i = 0; i < this.crystalNodeMeta.length; i++) {
      const m = this.crystalNodeMeta[i];
      const tile = tiles[m.row * cols + m.col];
      const maxDensity = tile && tile.maxCrystalDensity > 0 ? tile.maxCrystalDensity : 1;
      const ratio = tile ? Math.max(0, Math.min(1, tile.crystalDensity / maxDensity)) : 1;
      const scaleFactor = 0.35 + 0.65 * ratio;
      const offsetY = Math.sin(elapsedSeconds * bobFrequency + m.phase) * bobAmplitude;
      const vib = Math.sin(elapsedSeconds * 5.2 + m.phase) * 0.025;

      this.mineralDummy.position.set(m.baseX, m.baseY * scaleFactor + offsetY, m.baseZ);
      this.mineralDummy.rotation.set(m.rotX + vib, m.rotY + elapsedSeconds * 0.14, m.rotZ - vib);
      this.mineralDummy.scale.setScalar(m.baseScale * scaleFactor);
      this.mineralDummy.updateMatrix();
      inst.setMatrixAt(i, this.mineralDummy.matrix);
    }
    inst.instanceMatrix.needsUpdate = true;

    const shardInst = this.crystalShardInstMesh;
    if (shardInst && this.crystalShardMeta.length > 0) {
      for (let i = 0; i < this.crystalShardMeta.length; i++) {
        const sm = this.crystalShardMeta[i];
        const tile = tiles[sm.row * cols + sm.col];
        const maxDensity = tile && tile.maxCrystalDensity > 0 ? tile.maxCrystalDensity : 1;
        const ratio = tile ? Math.max(0, Math.min(1, tile.crystalDensity / maxDensity)) : 1;
        const sc = ratio <= 0.02 ? 0.0001 : (0.55 + 0.55 * ratio);
        const orbitAng = elapsedSeconds * 1.45 + sm.phase;
        this.mineralDummy.position.set(
          sm.x + Math.cos(orbitAng) * 0.18,
          0.92 * sc + Math.sin(elapsedSeconds * 2.8 + sm.phase) * 0.14,
          sm.z + Math.sin(orbitAng) * 0.18,
        );
        this.mineralDummy.rotation.set(elapsedSeconds * 1.1, orbitAng * 1.5, sm.phase);
        this.mineralDummy.scale.setScalar(sc);
        this.mineralDummy.updateMatrix();
        shardInst.setMatrixAt(i, this.mineralDummy.matrix);
      }
      shardInst.instanceMatrix.needsUpdate = true;
    }
  }

  private updateFogTexture(): void {
    const fogVer = this.sim.getFogVersion();
    if (fogVer === this.lastFogVersion || !this.fogBuffer || !this.fogTexture) return;
    this.lastFogVersion = fogVer;

    const map = this.sim.getMap();
    const fog = this.sim.getFogGrid();
    const { cols, rows } = map;

    for (let r = 0; r < rows; r++) {
      const texRow = rows - 1 - r;
      const srcOffset = r * cols;
      const dstOffset = texRow * cols * 4;
      for (let c = 0; c < cols; c++) {
        const state = fog[srcOffset + c];
        const i = dstOffset + c * 4;
        if (state === FogVisibility.Visible) {
          this.fogBuffer[i] = 0;
          this.fogBuffer[i + 1] = 0;
          this.fogBuffer[i + 2] = 0;
          this.fogBuffer[i + 3] = 0;
        } else if (state === FogVisibility.Explored) {
          this.fogBuffer[i] = 4;
          this.fogBuffer[i + 1] = 10;
          this.fogBuffer[i + 2] = 22;
          this.fogBuffer[i + 3] = 132;
        } else {
          this.fogBuffer[i] = 2;
          this.fogBuffer[i + 1] = 6;
          this.fogBuffer[i + 2] = 14;
          this.fogBuffer[i + 3] = 242;
        }
      }
    }

    this.fogTexture.needsUpdate = true;
  }

  // ==================== PUBLIC CONTROLS FOR REACT HUD ====================

  setPlacementMode(typeId: BuildingTypeId | null): void {
    this.cancelWallLineDrag();
    this.placementMode = typeId;
    this.placementRotation = 0;
    if (typeId) {
      this.superweaponMode = false;
      this.attackMoveMode = false;
      this.onAttackMoveChanged?.(false);
      if (this.repairMode) this.setRepairMode(false);
    }
    this.rebuildPlacementGhostModel();
  }

  private cancelWallLineDrag(): void {
    this.isDraggingWallLine = false;
    this.wallDragStartTile = null;
    this.wallDragEndTile = null;
    for (const m of this.wallDragGhostPool) m.visible = false;
    if (this.wallDragLabelEl) this.wallDragLabelEl.style.display = 'none';
  }

  rotatePlacement(): void {
    if (!this.placementMode) return;
    this.placementRotation = (this.placementRotation + 1) % 4;
    this.sound.playSelect();
  }

  setSuperweaponMode(active: boolean): void {
    this.superweaponMode = active;
    if (active) {
      this.radarTargetMode = false;
      this.onRadarModeChanged?.(false);
      this.abilityTargetId = null;
      this.onAbilityTargetChanged?.(null);
      this.placementMode = null;
      this.rebuildPlacementGhostModel();
      this.attackMoveMode = false;
      this.onAttackMoveChanged?.(false);
      if (this.repairMode) this.setRepairMode(false);
    }
    this.superweaponReticle.visible = active || this.radarTargetMode || this.abilityTargetId !== null;
  }

  setRadarTargetMode(active: boolean): void {
    this.radarTargetMode = active;
    if (active) {
      this.superweaponMode = false;
      this.abilityTargetId = null;
      this.onAbilityTargetChanged?.(null);
      this.placementMode = null;
      this.rebuildPlacementGhostModel();
      this.attackMoveMode = false;
      this.onAttackMoveChanged?.(false);
      if (this.repairMode) this.setRepairMode(false);
    }
    this.superweaponReticle.visible = this.superweaponMode || active || this.abilityTargetId !== null;
    this.onRadarModeChanged?.(active);
  }

  setAbilityTargetMode(abilityId: string | null): void {
    this.abilityTargetId = abilityId;
    if (abilityId) {
      this.superweaponMode = false;
      this.radarTargetMode = false;
      this.onRadarModeChanged?.(false);
      this.placementMode = null;
      this.rebuildPlacementGhostModel();
      this.attackMoveMode = false;
      this.onAttackMoveChanged?.(false);
      if (this.repairMode) this.setRepairMode(false);
    }
    this.superweaponReticle.visible =
      this.superweaponMode || this.radarTargetMode || abilityId !== null;
    this.onAbilityTargetChanged?.(abilityId);
  }

  setAttackMoveMode(active: boolean): void {
    this.attackMoveMode = active;
    if (active) {
      this.placementMode = null;
      this.rebuildPlacementGhostModel();
      this.superweaponMode = false;
      this.abilityTargetId = null;
      this.onAbilityTargetChanged?.(null);
      this.superweaponReticle.visible = false;
      if (this.repairMode) this.setRepairMode(false);
    }
    this.onAttackMoveChanged?.(active);
  }

  setRepairMode(active: boolean): void {
    this.repairMode = active;
    if (active) {
      this.placementMode = null;
      this.rebuildPlacementGhostModel();
      this.superweaponMode = false;
      this.abilityTargetId = null;
      this.onAbilityTargetChanged?.(null);
      this.superweaponReticle.visible = false;
      this.attackMoveMode = false;
      this.onAttackMoveChanged?.(false);
      this.renderer.domElement.style.cursor = REPAIR_CURSOR_IDLE;
    } else {
      this.repairReticle.visible = false;
      this.renderer.domElement.style.cursor = '';
    }
    this.onRepairModeChanged?.(active);
  }

  applySettings(next: GameSettings): void {
    this.settings = { ...next };
    const scal = resolveWorldScalabilityProfile(next, this.isSoftwareGl);

    if (this.renderer) {
      this.renderer.toneMappingExposure = next.exposure;
      const targetDpr = Math.min(window.devicePixelRatio || 1, scal.maxDpr);
      if (Math.abs(this.renderer.getPixelRatio() - targetDpr) > 0.05) {
        this.renderer.setPixelRatio(targetDpr);
        this.handleResize();
      }
      const wantShadows = !this.isSoftwareGl && next.shadowsEnabled;
      this.renderer.shadowMap.enabled = wantShadows;
      if (this.sunLight) {
        this.sunLight.castShadow = wantShadows;
        const targetMapSize = Math.min(next.shadowMapSize, scal.shadowMapSize);
        if (wantShadows && this.sunLight.shadow.mapSize.width !== targetMapSize) {
          this.sunLight.shadow.mapSize.set(targetMapSize, targetMapSize);
          this.sunLight.shadow.map?.dispose();
          this.sunLight.shadow.map = null;
        }
      }
    }
    if (this.bloomPass) {
      this.bloomPass.enabled = next.postProcessBloom;
      this.bloomPass.strength = next.bloomIntensity;
    }
    if (this.rimLight) {
      this.rimLight.intensity = next.rimLightIntensity ?? 0.48;
    }

    worldEnvUniforms.uWindEnabled.value = next.windFoliageEnabled ? 1 : 0;
    worldEnvUniforms.uWetEnabled.value = next.wetSurfacesEnabled ? 1 : 0;
    this.vehicleTracks?.setEnabledAndLimit(next.vehicleTracksEnabled, scal.maxVehicleTracks);
    this.sound.setAmbientVolume(next.ambientAudioVolume);
    this.vfx?.updateSettings(this.settings);
  }

  /** Pauses expensive 3D battlefield rendering while full-screen modals are open. */
  setRenderPaused(paused: boolean): void {
    this.renderPaused = paused;
    if (!paused) {
      this.lastTimeMs = performance.now();
    }
  }

  focusOnTile(col: number, row: number): void {
    const map = this.sim.getMap();
    this.camX = Math.max(0, Math.min(map.cols, col + 0.5));
    this.camZ = Math.max(0, Math.min(map.rows, row + 0.5));
    this.applyCameraTransform();
  }

  focusOnPlayerBase(): void {
    const core = this.sim
      .getBuildingsForTeam(PLAYER_TEAM)
      .find((b) => b.typeId === BuildingTypeId.CommandCore);
    if (core) {
      this.focusOnTile(core.col + 1, core.row + 1);
      return;
    }
    const spawn = this.sim.getMap().spawns[PLAYER_TEAM];
    if (spawn) {
      this.focusOnTile(spawn.col + 1, spawn.row + 1);
    }
  }

  toggleTacticalZoom(): boolean {
    const next = !this.tacticalZoomActive;
    this.tacticalZoomActive = next;
    if (next) {
      this.lastZoomBeforeTactical = Math.max(0.65, this.targetZoom);
      this.targetZoom = 0.24;
    } else {
      this.targetZoom = Math.max(0.75, Math.min(1.65, this.lastZoomBeforeTactical));
    }
    this.onTacticalZoomChanged?.(next);
    return next;
  }

  private rebuildPlacementGhostModel(): void {
    if (this.placementGhostModel) {
      this.placementGhostGroup.remove(this.placementGhostModel);
      this.placementGhostModel = null;
    }
    this.placementGhostGroup.visible = false;
    this.placementRangeRing.visible = false;
    for (const m of this.placementTileMeshes) m.visible = false;
    for (const m of this.wallDragGhostPool) m.visible = false;
    if (this.wallDragLabelEl) this.wallDragLabelEl.style.display = 'none';

    if (!this.placementMode) return;

    const playerTeamInfo = this.sim.getTeamInfo(PLAYER_TEAM);
    const ghost = createBuildingModel(
      this.placementMode,
      playerTeamInfo.colorNum,
      this.textures.beamAlpha,
      playerTeamInfo.factionId,
    );
    ghost.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (mesh.material && !Array.isArray(mesh.material)) {
        const cloned = mesh.material.clone();
        cloned.transparent = true;
        cloned.opacity = 0.62;
        mesh.material = cloned;
      }
    });
    this.placementGhostModel = ghost;
    this.placementGhostGroup.add(ghost);
    this.placementGhostGroup.visible = true;
  }

  // ==================== SIMULATION EVENT FX ====================

  private handleSimEvent(event: SimulationEvent): void {
    if (event.type === 'simulation_reset') {
      this.cancelWallLineDrag();
      this.placementMode = null;
      this.superweaponMode = false;
      this.attackMoveMode = false;
      if (this.repairMode) this.setRepairMode(false);
      this.vfx.clearBattlefieldResidue();
      this.rebuildPlacementGhostModel();
      this.rebuildMapWorld();
      this.focusOnPlayerBase();
      return;
    }

    if (event.type === 'wall_gate_changed') {
      const pulseColor = event.isGate
        ? event.locked
          ? 0xff3b52
          : event.open
            ? 0x39ff88
            : 0x38bdf8
        : 0x35bfff;
      if (!event.auto || this.sim.isTileVisibleToPlayer(event.col, event.row)) {
        this.spawnOrderPulseFx(event.col, event.row, pulseColor);
      }
      if (event.team === PLAYER_TEAM && !event.auto) {
        this.sound.playSelect();
      }
      return;
    }

    if (event.type === 'weapon_fired') {
      const visible =
        this.sim.isTileVisibleToPlayer(event.fromCol, event.fromRow) ||
        this.sim.isTileVisibleToPlayer(event.toCol, event.toRow);
      if (!visible) return;

      // Trigger Attack Animation recoil & compute exact articulated muzzle world position
      let startX = event.fromCol + 0.5;
      let startY = 0.72;
      let startZ = event.fromRow + 0.5;
      const shooterVis = this.unitVisuals.get(event.attackerId);
      if (shooterVis) {
        shooterVis.recoil = 1.0;
        const muzzleOffset = shooterVis.model.userData.muzzleOffset as THREE.Vector3 | undefined;
        const turretObj = shooterVis.model.userData.turret as THREE.Object3D | undefined;
        if (muzzleOffset) {
          this.tmpMuzzleVec.copy(muzzleOffset);
          if (turretObj) {
            turretObj.updateWorldMatrix(true, false);
            this.tmpMuzzleVec.applyMatrix4(turretObj.matrixWorld);
          } else {
            shooterVis.model.updateWorldMatrix(true, false);
            this.tmpMuzzleVec.applyMatrix4(shooterVis.model.matrixWorld);
          }
          startX = this.tmpMuzzleVec.x;
          startY = this.tmpMuzzleVec.y;
          startZ = this.tmpMuzzleVec.z;
        }
      }

      const endX = event.toCol + 0.5;
      const endY = 0.52;
      const endZ = event.toRow + 0.5;

      // Route all 11 weapon classes (Machine Gun, Autocannon, Laser, Plasma, Railgun, Missile, Artillery, Ion, Quantum, EMP, Torpedo)
      this.vfx.spawnWeaponVfx(
        startX,
        startY,
        startZ,
        endX,
        endY,
        endZ,
        event.color,
        event.weaponType,
        event.splashRadius,
      );
      // Instant combat hit-ignition flame flare & metallic/laser impact acoustics on struck target
      const hitTargetHpRatio = this.estimateTargetHpRatioNear(event.toCol, event.toRow);
      this.vfx.triggerHitIgnition(endX, endY, endZ, event.weaponType, hitTargetHpRatio, event.color);
      this.sound.playWeaponFire(event.weaponType);
      this.sound.playImpactHit(event.weaponType);
    } else if (event.type === 'unit_destroyed') {
      if (!this.sim.isTileVisibleToPlayer(event.col, event.row)) return;
      const tpl = UNIT_TEMPLATES[event.classId];
      if (
        tpl &&
        tpl.category !== UnitCategory.Infantry &&
        tpl.category !== UnitCategory.Naval
      ) {
        const wreckKind: WreckageKind =
          tpl.category === UnitCategory.Walker || tpl.category === UnitCategory.Experimental
            ? 'mech'
            : tpl.category === UnitCategory.Aircraft || tpl.category === UnitCategory.Drone
              ? 'aircraft'
              : 'vehicle';
        const wreckScale =
          tpl.category === UnitCategory.Walker || tpl.category === UnitCategory.Experimental
            ? 1.18
            : 0.92;
        this.vfx.spawnDestructionWreckage(
          event.col + 0.5,
          event.row + 0.5,
          wreckKind,
          wreckScale,
          this.sim.getTeamInfo(event.team).colorNum,
        );
      }
    } else if (event.type === 'building_destroyed') {
      if (!this.sim.isTileVisibleToPlayer(event.col, event.row)) return;
      const isWall = event.typeId === BuildingTypeId.FortifiedWall;
      const isTower =
        event.typeId === BuildingTypeId.DefenseTower ||
        event.typeId === BuildingTypeId.ArtilleryTurret;
      const wreckKind: WreckageKind = isWall ? 'wall' : isTower ? 'tower' : 'building';
      const span = Math.max(event.widthTiles, event.heightTiles);
      const wreckScale = isWall ? 0.9 : isTower ? 1.05 : Math.min(1.85, 0.72 * span);
      this.vfx.spawnDestructionWreckage(
        event.col,
        event.row,
        wreckKind,
        wreckScale,
        event.color,
      );
    } else if (event.type === 'explosion') {
      if (event.size !== 'ion' && !this.sim.isTileVisibleToPlayer(event.col, event.row)) return;
      const visualSize = event.size === 'building' ? 'large' : event.size;
      this.spawnExplosionFx(event.col, event.row, visualSize, event.color);
      this.vfx.triggerExplosion(event.col + 0.5, event.row + 0.5, visualSize, event.color);
      if (event.size === 'building') {
        // Extra secondary blast, structural debris sparks, roaring flames & crater scorch when a building collapses
        this.vfx.emitParticles(event.col + 0.5, 0.75, event.row + 0.5, 28, 0xf97316, 6.8, -9.5, 1.15, 0.62);
        this.vfx.emitFluidPlume(event.col + 0.5, 0.55, event.row + 0.5, 'flame', 6, 0xffa62b, 1.65);
        this.vfx.spawnDecal(event.col + 0.5, event.row + 0.5, 2.4, 'scorch');
      }
      this.triggerExplosionShake(event.col + 0.5, event.row + 0.5, event.size);
      this.sound.playExplosion(event.size);
    } else if (event.type === 'nuclear_detonation') {
      this.vfx.triggerNuclearDetonation(
        event.col + 0.5,
        event.row + 0.5,
        event.radius,
        event.color,
      );
      this.triggerExplosionShake(event.col + 0.5, event.row + 0.5, 'ion');
      this.sound.playExplosion('ion');
    } else if (event.type === 'tactical_ability_cast') {
      this.vfx.triggerTacticalAbilityVfx(
        event.effectId,
        event.col + 0.5,
        event.row + 0.5,
        event.radius,
        event.duration,
        event.color,
      );
      if (event.team === PLAYER_TEAM) {
        this.sound.playSelect();
      }
    } else if (event.type === 'crystal_harvested') {
      if (event.team === PLAYER_TEAM || this.sim.isTileVisibleToPlayer(event.col, event.row)) {
        this.vfx.triggerCrystalShatter(event.col + 0.5, event.row + 0.5, 0x34ff9a);
      }
      if (event.team === PLAYER_TEAM) {
        this.sound.playHarvestTick();
      }
    } else if (event.type === 'crystal_deposited') {
      if (event.team === PLAYER_TEAM || this.sim.isTileVisibleToPlayer(event.col, event.row)) {
        this.vfx.emitParticles(event.col, 0.88, event.row, 10, 0xfbbf24, 3.0, -3.5, 0.72, 0.3);
      }
      if (event.team === PLAYER_TEAM) {
        this.sound.playCrystalDeposit();
      }
    } else if (event.type === 'move_ordered' && event.valid) {
      this.spawnOrderPulseFx(
        event.target.col,
        event.target.row,
        event.kind === 'attack' ? 0xf43f5e : event.kind === 'ion' ? 0xa855f7 : 0x39ff88,
      );
      if (event.kind === 'attack') this.sound.playAttackOrder();
      else if (event.kind === 'move') this.sound.playMoveOrder(event.queued);
    } else if (event.type === 'building_placed' && event.team === PLAYER_TEAM) {
      this.sound.playBuildingPlaced();
    } else if (event.type === 'weather_changed') {
      if (event.weatherType !== WeatherType.Clear) {
        this.sound.playWeatherAlert();
      }
    } else if (event.type === 'lightning_strike') {
      this.spawnLightningBoltFx(event.col, event.row, event.radius);
      this.vfx.emitParticles(event.col + 0.5, 0.35, event.row + 0.5, 24, 0xc084fc, 7.5, -10, 1.3, 0.55);
      this.vfx.spawnDecal(event.col + 0.5, event.row + 0.5, 1.85, 'scorch');
      this.sound.playLightningThunder();
    } else if (event.type === 'unit_promoted') {
      if (event.team === PLAYER_TEAM || this.sim.isTileVisibleToPlayer(event.col, event.row)) {
        const tierColor = VETERANCY_TIERS[event.rank].colorNum;
        this.spawnOrderPulseFx(event.col, event.row, tierColor);
        this.spawnExplosionFx(event.col, event.row, 'small', 0xfbbf24);
      }
      if (event.team === PLAYER_TEAM) {
        this.sound.playPromotionFanfare();
      }
    } else if (event.type === 'repair_toggled') {
      if (event.team === PLAYER_TEAM) {
        if (event.active) {
          this.spawnOrderPulseFx(event.col - 0.5, event.row - 0.5, 0x39ff88);
          this.sound.playRepairStart();
        } else {
          this.sound.playSelect();
        }
      }
    } else if (event.type === 'repair_completed') {
      if (event.team === PLAYER_TEAM) {
        this.spawnOrderPulseFx(event.col - 0.5, event.row - 0.5, 0x39ff88);
        this.sound.playRepairComplete();
      }
    } else if (
      (event.type === 'building_complete' ||
        event.type === 'unit_trained' ||
        event.type === 'tech_completed') &&
      event.team === PLAYER_TEAM
    ) {
      this.sound.playReadyChime();
    }
  }

  private initWeatherSystems(): void {
    this.scene.add(this.weatherGroup);

    // 1. 3D Neon Acid Rain Streaks (260 slanted glowing green rain streaks following camera)
    const rainCount = 260;
    this.rainPositions = new Float32Array(rainCount * 6);
    this.rainOffsets = new Float32Array(rainCount * 3);
    for (let i = 0; i < rainCount; i++) {
      this.rainOffsets[i * 3] = (Math.random() - 0.5) * 42;
      this.rainOffsets[i * 3 + 1] = Math.random() * 20;
      this.rainOffsets[i * 3 + 2] = (Math.random() - 0.5) * 42;
    }
    const rainGeo = new THREE.BufferGeometry();
    rainGeo.setAttribute('position', new THREE.BufferAttribute(this.rainPositions, 3));
    const rainMat = new THREE.LineBasicMaterial({
      color: 0x39ff88,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.rainLines = new THREE.LineSegments(rainGeo, rainMat);
    this.rainLines.frustumCulled = false;
    this.rainLines.visible = false;
    this.weatherGroup.add(this.rainLines);

    // 2. 3D Ion Storm Plasma Motes & Crystal Fog Spores (220 glowing particles)
    const moteCount = 220;
    this.stormPositions = new Float32Array(moteCount * 3);
    this.stormSeeds = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i++) {
      this.stormSeeds[i * 3] = (Math.random() - 0.5) * 40;
      this.stormSeeds[i * 3 + 1] = 0.6 + Math.random() * 11;
      this.stormSeeds[i * 3 + 2] = (Math.random() - 0.5) * 40;
    }
    const stormGeo = new THREE.BufferGeometry();
    stormGeo.setAttribute('position', new THREE.BufferAttribute(this.stormPositions, 3));
    const stormMat = new THREE.PointsMaterial({
      color: 0xc084fc,
      size: 0.34,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: false,
    });
    this.stormPoints = new THREE.Points(stormGeo, stormMat);
    this.stormPoints.frustumCulled = false;
    this.stormPoints.visible = false;
    this.weatherGroup.add(this.stormPoints);
  }

  private updateWeatherParticles(dt: number): void {
    const weather = this.sim.getWeatherState();
    const intensity = weather.intensity;
    const biome = BIOMES[this.sim.getMap().biomeId];

    // Acid Rain & Ion Thunderstorm Driving Rain Streaks
    const isAcidRain = weather.type === WeatherType.NeonAcidRain && intensity > 0.03;
    const isIonRain = weather.type === WeatherType.IonStorm && intensity > 0.18;
    const showRain = isAcidRain || isIonRain;
    this.rainLines.visible = showRain;
    if (showRain) {
      const mat = this.rainLines.material as THREE.LineBasicMaterial;
      mat.color.setHex(isAcidRain ? 0x6bffa8 : 0xc4b5fd);
      mat.opacity = Math.min(0.76, intensity * (isAcidRain ? 0.72 : 0.48));
      const count = this.rainOffsets.length / 3;
      const fallSpeed = (isIonRain ? 29 : 24) * dt;
      const windDrift = (isIonRain ? 6.5 : 3.2) * dt;
      for (let i = 0; i < count; i++) {
        const oi = i * 3;
        this.rainOffsets[oi + 1] -= fallSpeed;
        this.rainOffsets[oi] -= windDrift;
        if (this.rainOffsets[oi + 1] < 0) {
          this.rainOffsets[oi + 1] = 18 + Math.random() * 4;
          this.rainOffsets[oi] = (Math.random() - 0.5) * 42;
          this.rainOffsets[oi + 2] = (Math.random() - 0.5) * 42;
        }
        const x = this.camX + this.rainOffsets[oi];
        const y = this.rainOffsets[oi + 1];
        const z = this.camZ + this.rainOffsets[oi + 2];
        const pi = i * 6;
        this.rainPositions[pi] = x;
        this.rainPositions[pi + 1] = y;
        this.rainPositions[pi + 2] = z;
        this.rainPositions[pi + 3] = x - (isIonRain ? 0.46 : 0.24);
        this.rainPositions[pi + 4] = y - 1.35;
        this.rainPositions[pi + 5] = z + 0.14;
      }
      (this.rainLines.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
    }

    // Ion Storm Sparks / Crystal Fog Spores / Blizzard Snowfall / Sandstorm Dust / Volcanic Ash & Embers
    const isIon = weather.type === WeatherType.IonStorm && intensity > 0.03;
    const isFog = weather.type === WeatherType.CrystalFog && intensity > 0.03;
    const isBlizzard = weather.type === WeatherType.Blizzard && intensity > 0.03;
    const isSandstorm = weather.type === WeatherType.Sandstorm && intensity > 0.03;
    const isVolcanicAsh = weather.type === WeatherType.VolcanicAsh && intensity > 0.03;
    const isAmbientSnow = !isIon && !isFog && !isBlizzard && !isSandstorm && !isVolcanicAsh && !showRain && biome.surfaceType === 'snow';
    const isAmbientSand = !isIon && !isFog && !isBlizzard && !isSandstorm && !isVolcanicAsh && !showRain && biome.surfaceType === 'sand';
    const isAmbientEmber = !isIon && !isFog && !isBlizzard && !isSandstorm && !isVolcanicAsh && !showRain && (biome.surfaceType === 'lunar' || biome.surfaceType === 'cavern');
    const showStorm = isIon || isFog || isBlizzard || isSandstorm || isVolcanicAsh || isAmbientSnow || isAmbientSand || isAmbientEmber;
    this.stormPoints.visible = showStorm;
    if (showStorm) {
      const mat = this.stormPoints.material as THREE.PointsMaterial;
      if (isIon) {
        mat.color.setHex(0xc084fc);
        mat.size = 3.8;
        mat.opacity = Math.min(0.85, intensity * 0.78);
      } else if (isFog) {
        mat.color.setHex(0x39ff88);
        mat.size = 4.8;
        mat.opacity = Math.min(0.85, intensity * 0.54);
      } else if (isBlizzard) {
        mat.color.setHex(0xf0f9ff);
        mat.size = 4.2;
        mat.opacity = Math.min(0.92, 0.38 + intensity * 0.56);
      } else if (isSandstorm) {
        mat.color.setHex(0xf59e0b);
        mat.size = 4.6;
        mat.opacity = Math.min(0.78, 0.25 + intensity * 0.52);
      } else if (isVolcanicAsh) {
        mat.color.setHex(0xff7a2f);
        mat.size = 4.0;
        mat.opacity = Math.min(0.88, 0.3 + intensity * 0.58);
      } else if (isAmbientSnow) {
        mat.color.setHex(0xe8f6ff);
        mat.size = 3.2;
        mat.opacity = 0.65;
      } else if (isAmbientEmber) {
        mat.color.setHex(0xff6b2b);
        mat.size = 2.6;
        mat.opacity = 0.42;
      } else {
        mat.color.setHex(0xe6be8a);
        mat.size = 2.8;
        mat.opacity = 0.36;
      }
      const count = this.stormSeeds.length / 3;
      const t = this.sim.getElapsedSeconds();
      const windX = isSandstorm
        ? 13.5
        : isBlizzard
          ? 9.8
          : isIon
            ? 7.5
            : isVolcanicAsh
              ? 4.2
              : isAmbientSand
                ? 5.2
                : isAmbientSnow
                  ? 1.4
                  : 1.6;
      const windY = isBlizzard
        ? -6.8
        : isVolcanicAsh
          ? -2.1
          : isAmbientSnow
            ? -2.4
            : isAmbientEmber
              ? 1.15
              : isIon
                ? 0.4
                : isSandstorm || isAmbientSand
                  ? -0.35
                  : 0.85;
      for (let i = 0; i < count; i++) {
        const si = i * 3;
        this.stormSeeds[si] += windX * dt;
        this.stormSeeds[si + 1] += windY * dt;
        if (this.stormSeeds[si] > 20) this.stormSeeds[si] -= 40;
        if (this.stormSeeds[si + 1] > 11.5) this.stormSeeds[si + 1] = 0.5;
        if (this.stormSeeds[si + 1] < 0.3) this.stormSeeds[si + 1] = 11.4;
        this.stormPositions[si] = this.camX + this.stormSeeds[si];
        this.stormPositions[si + 1] = this.stormSeeds[si + 1] + Math.sin(t * 2.5 + i) * 0.22;
        this.stormPositions[si + 2] = this.camZ + this.stormSeeds[si + 2];
      }
      (this.stormPoints.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
    }
  }

  private spawnLightningBoltFx(col: number, row: number, radius: number): void {
    const cx = col + 0.5;
    const cz = row + 0.5;
    const segments = 10;
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      const y = (1 - t) * 22 + 0.15;
      const jitter = i === 0 || i === segments ? 0 : (1 - Math.abs(t - 0.5)) * 1.4;
      pts.push(
        new THREE.Vector3(
          cx + (Math.random() - 0.5) * jitter,
          y,
          cz + (Math.random() - 0.5) * jitter,
        ),
      );
    }

    const boltGeo = new THREE.BufferGeometry().setFromPoints(pts);
    const boltMat = new THREE.LineBasicMaterial({
      color: 0xe9d5ff,
      transparent: true,
      opacity: 1,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const bolt = new THREE.Line(boltGeo, boltMat);
    this.fxGroup.add(bolt);
    this.activeFx.push({
      mesh: bolt,
      age: 0,
      lifetime: 0.34,
      kind: 'beam',
      maxScale: 1,
    });

    // Ground EMP shockwave ring
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.35, 0.72, 28),
      new THREE.MeshBasicMaterial({
        color: 0xa855f7,
        transparent: true,
        opacity: 0.95,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(cx, 0.18, cz);
    this.fxGroup.add(ring);
    this.activeFx.push({
      mesh: ring,
      age: 0,
      lifetime: 0.55,
      kind: 'ring',
      maxScale: radius * 1.15,
    });
  }

  private spawnExplosionFx(
    col: number,
    row: number,
    size: 'small' | 'medium' | 'large' | 'ion',
    colorNum: number,
  ): void {
    const maxScale = size === 'ion' ? 6.5 : size === 'large' ? 2.4 : size === 'medium' ? 1.5 : 0.95;

    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.35, 0.72, 24),
      new THREE.MeshBasicMaterial({
        color: size === 'ion' ? 0xa855f7 : colorNum,
        transparent: true,
        opacity: 0.95,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(col + 0.5, 0.25, row + 0.5);
    this.fxGroup.add(ring);

    this.activeFx.push({
      mesh: ring,
      age: 0,
      lifetime: size === 'ion' ? 0.95 : 0.36,
      kind: 'ring',
      maxScale,
    });

    if (size === 'ion') {
      const pillar = new THREE.Mesh(
        new THREE.CylinderGeometry(1.6, 2.2, 26, 20, 1, true),
        new THREE.MeshBasicMaterial({
          color: 0xc084fc,
          transparent: true,
          opacity: 0.85,
          blending: THREE.AdditiveBlending,
          side: THREE.DoubleSide,
          depthWrite: false,
        }),
      );
      pillar.position.set(col + 0.5, 13, row + 0.5);
      this.fxGroup.add(pillar);
      this.activeFx.push({
        mesh: pillar,
        age: 0,
        lifetime: 1.05,
        kind: 'ion_pillar',
        maxScale: 1,
      });
    }
  }

  private estimateTargetHpRatioNear(col: number, row: number): number {
    for (const u of this.sim.getUnits()) {
      if (Math.hypot(u.col - col, u.row - row) < 1.35) {
        return Math.max(0, Math.min(1, u.hp / Math.max(1, u.maxHp)));
      }
    }
    for (const b of this.sim.getBuildings()) {
      const bc = b.col + b.widthTiles * 0.5;
      const br = b.row + b.heightTiles * 0.5;
      if (Math.hypot(bc - col, br - row) < Math.max(b.widthTiles, b.heightTiles) * 0.85) {
        return Math.max(0, Math.min(1, b.hp / Math.max(1, b.maxHp)));
      }
    }
    return 0.75;
  }

  private triggerExplosionShake(worldX: number, worldZ: number, size: 'small' | 'medium' | 'large' | 'building' | 'ion'): void {
    const dist = Math.hypot(worldX - this.camX, worldZ - this.camZ);
    const atten = Math.max(0, 1 - dist / 34);
    if (atten <= 0.04) return;
    const base =
      size === 'ion'
        ? 0.52
        : size === 'building'
          ? 0.36
          : size === 'large'
            ? 0.24
            : size === 'medium'
              ? 0.14
              : 0.06;
    this.cameraShake = Math.min(0.62, Math.max(this.cameraShake, base * atten));
  }

  /**
   * Builds a multi-plane 3D flickering fire rig attached directly to burning units & buildings.
   * Uses additive flame tongues + glowing ember core + warm ground reflection disc so flames
   * read unmistakably from isometric RTS angles and scale smoothly from Stage 1 (light) to Stage 4 (critical inferno).
   */
  private createBurningFireRig(baseScale = 1.0): THREE.Group {
    const rig = new THREE.Group();
    const flameMat = new THREE.MeshBasicMaterial({
      map: this.vfx.flameTex,
      color: 0xff9b28,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
      toneMapped: false,
    });
    const planeGeo = new THREE.PlaneGeometry(0.88 * baseScale, 1.24 * baseScale);
    planeGeo.translate(0, 0.56 * baseScale, 0);

    // Three crossed flame planes (0°, 60°, 120°) for rich volumetric silhouette from every camera angle
    for (let i = 0; i < 3; i++) {
      const plane = new THREE.Mesh(planeGeo, flameMat);
      plane.rotation.y = (i * Math.PI) / 3;
      plane.renderOrder = 17;
      rig.add(plane);
    }

    // Inner incandescent heat core
    const coreMat = new THREE.MeshBasicMaterial({
      color: 0xffe49c,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
    });
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.22 * baseScale, 8, 8), coreMat);
    core.position.y = 0.24 * baseScale;
    core.renderOrder = 16;
    rig.add(core);

    // Warm glowing firelight disc cast beneath burning hull
    const glowMat = new THREE.MeshBasicMaterial({
      color: 0xff6a14,
      transparent: true,
      opacity: 0.35,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
      toneMapped: false,
    });
    const glowDisc = new THREE.Mesh(new THREE.CircleGeometry(0.62 * baseScale, 16), glowMat);
    glowDisc.rotation.x = -Math.PI / 2;
    glowDisc.position.y = 0.08;
    glowDisc.renderOrder = 12;
    rig.add(glowDisc);

    rig.userData.flameMat = flameMat;
    rig.userData.coreMat = coreMat;
    rig.userData.glowMat = glowMat;
    return rig;
  }

  private updateBurningFireRig(
    rig: THREE.Group,
    hpRatio: number,
    timeSec: number,
    seed: number,
    yOffset: number,
  ): void {
    const spec = getProgressiveFireSpec(hpRatio);
    if (spec.stage === 0) {
      rig.visible = false;
      return;
    }
    rig.visible = true;
    const freq = 13 + spec.stage * 5.5;
    const flicker = 0.86 + Math.sin(timeSec * freq + seed) * 0.14 + Math.cos(timeSec * (freq * 1.43) + seed * 1.7) * 0.08;
    const widthScale = spec.rigScale * (0.88 + flicker * 0.18);
    const heightScale = spec.rigScale * (0.82 + flicker * 0.36);

    rig.position.set(
      Math.sin(timeSec * 9.5 + seed) * 0.04 * spec.intensity,
      yOffset,
      Math.cos(timeSec * 8.3 + seed) * 0.04 * spec.intensity,
    );
    rig.scale.set(widthScale, heightScale, widthScale);
    rig.rotation.y = Math.sin(timeSec * 3.1 + seed) * 0.35;

    const flameMat = rig.userData.flameMat as THREE.MeshBasicMaterial | undefined;
    const coreMat = rig.userData.coreMat as THREE.MeshBasicMaterial | undefined;
    const glowMat = rig.userData.glowMat as THREE.MeshBasicMaterial | undefined;
    if (flameMat) {
      // Color ramps from orange (Stage 1-2) -> vivid yellow-orange (Stage 3) -> incandescent white-gold inferno (Stage 4)
      if (spec.stage >= 4) {
        flameMat.color.setHex(0xfff1b8);
      } else if (spec.stage === 3) {
        flameMat.color.setHex(0xffb338);
      } else if (spec.stage === 2) {
        flameMat.color.setHex(0xff7d1f);
      } else {
        flameMat.color.setHex(0xe85a14);
      }
      flameMat.opacity = Math.min(0.98, 0.42 + spec.intensity * 0.56);
    }
    if (coreMat) {
      coreMat.opacity = Math.min(0.95, 0.25 + spec.intensity * 0.68);
    }
    if (glowMat) {
      glowMat.opacity = Math.min(0.55, 0.12 + spec.intensity * 0.38) * flicker;
    }
  }

  private spawnOrderPulseFx(col: number, row: number, colorNum: number): void {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.28, 0.44, 24),
      new THREE.MeshBasicMaterial({
        color: colorNum,
        transparent: true,
        opacity: 0.9,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(col + 0.5, 0.08, row + 0.5);
    this.fxGroup.add(ring);

    this.activeFx.push({
      mesh: ring,
      age: 0,
      lifetime: 0.45,
      kind: 'pulse_marker',
      maxScale: 1.6,
    });
  }

  // ==================== ENTITY SYNC ====================

  private resolveTeamAffiliation(team: number): HealthBarAffiliation {
    if (team === PLAYER_TEAM) return 'player';
    if (team < 0) return 'neutral';
    return 'enemy';
  }

  private createSelectionBrackets(radius: number, colorHex: number): THREE.Group {
    const group = new THREE.Group();
    const mat = new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.88,
      side: THREE.DoubleSide,
      depthWrite: false,
      toneMapped: true,
    });
    const armLen = Math.max(0.22, radius * 0.46);
    const thick = 0.055;
    const hGeo = new THREE.PlaneGeometry(armLen, thick);
    const vGeo = new THREE.PlaneGeometry(thick, armLen);

    const corners: Array<[number, number]> = [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ];
    for (const [sx, sz] of corners) {
      const h = new THREE.Mesh(hGeo, mat);
      h.rotation.x = -Math.PI / 2;
      h.position.set(sx * (radius - armLen * 0.5), 0.085, sz * radius);
      group.add(h);

      const v = new THREE.Mesh(vGeo, mat);
      v.rotation.x = -Math.PI / 2;
      v.position.set(sx * radius, 0.085, sz * (radius - armLen * 0.5));
      group.add(v);
    }
    group.visible = false;
    return group;
  }

  private syncEntities(dt: number): void {
    const buildings = this.sim.getBuildings();
    const units = this.sim.getUnits();
    const dayNight = this.sim.getDayNightState();
    const weather = this.sim.getWeatherState();
    const nightBoost = (1.0 + (1 - dayNight.daylightFactor) * 0.75) * this.settings.mpcEnergyIntensity;

    // Material Parameter Collection (MPC) live sync + Living MineralNode crystal animation
    const elapsedSec = this.sim.getElapsedSeconds();
    mpcUniforms.uTime.value = elapsedSec;
    mpcUniforms.uEnergyIntensity.value =
      (0.9 + (1 - dayNight.daylightFactor) * 1.1) * this.settings.mpcEnergyIntensity;
    mpcUniforms.uStormCharge.value = weather.intensity;
    mpcUniforms.uDaylight.value = dayNight.daylightFactor;
    this.updateMineralNodes(elapsedSec);

    // Fast lookup maps for turret targeting (reused per frame, zero heap allocations)
    const unitMap = this.unitLookupMap;
    unitMap.clear();
    for (const u of units) unitMap.set(u.id, u);
    const buildingMap = this.buildingLookupMap;
    buildingMap.clear();
    for (const b of buildings) buildingMap.set(b.id, b);

    // Begin Single-Draw-Call AAA Instanced Health & Shield Bar pass
    const barResScale = computeResolutionScaleFactor(
      this.container.clientHeight || window.innerHeight || 1080,
      this.zoom,
    );
    const inspectedEnemyUnitId = this.sim.getInspectedEnemyUnitId();
    const inspectedEnemyBuildingId = this.sim.getInspectedEnemyBuildingId();
    this.healthBarSystem.beginFrame(elapsedSec);

    // 1. Buildings
    const aliveBIds = this.aliveBIdSet;
    aliveBIds.clear();
    for (const b of buildings) {
      aliveBIds.add(b.id);
      let vis = this.buildingVisuals.get(b.id);
      if (!vis) {
        const root = new THREE.Group();
        const teamColor = this.sim.getTeamInfo(b.team).colorNum;
        const model = createBuildingModel(b.typeId, teamColor, this.textures.beamAlpha, b.factionId);
        root.add(model);

        const ringRadius = Math.max(b.widthTiles, b.heightTiles) * 0.68;
        const selectRing = new THREE.Mesh(
          new THREE.RingGeometry(ringRadius, ringRadius + 0.14, 32),
          new THREE.MeshBasicMaterial({
            color: b.team === PLAYER_TEAM ? 0x22d3ee : 0xf43f5e,
            transparent: true,
            opacity: 0.85,
            side: THREE.DoubleSide,
            depthWrite: false,
            toneMapped: true,
          }),
        );
        selectRing.rotation.x = -Math.PI / 2;
        selectRing.position.y = 0.06;
        selectRing.visible = false;
        root.add(selectRing);

        // Overhead pulsing Repair Wrench indicator for buildings under active repair
        const repairBadge = new THREE.Mesh(
          new THREE.PlaneGeometry(0.62, 0.62),
          new THREE.MeshBasicMaterial({
            map: this.repairWrenchTex,
            transparent: true,
            depthTest: false,
            depthWrite: false,
          }),
        );
        repairBadge.position.set(0, 2.86, 0.02);
        repairBadge.renderOrder = 26;
        repairBadge.visible = false;
        root.add(repairBadge);

        // Floating holographic energy output badge for Power Reactors (+60/+105/+155 MW) & Command Cores (+30 MW)
        const bTpl = BUILDING_TEMPLATES[b.typeId];
        let powerBadge: THREE.Mesh | undefined;
        let initialPowerMw: number | undefined;
        if (bTpl.powerDelta > 0) {
          let effectivePowerMw = bTpl.powerDelta;
          if (b.typeId === BuildingTypeId.PowerReactor) {
            const lvl = (b.upgradeLevel ?? 1) as 1 | 2 | 3;
            const tierSpec = POWER_REACTOR_UPGRADE_TIERS[lvl - 1] ?? POWER_REACTOR_UPGRADE_TIERS[0];
            effectivePowerMw += tierSpec.bonusPowerMw;
          }
          initialPowerMw = effectivePowerMw;
          let pTex = this.powerBadgeTextures.get(effectivePowerMw);
          if (!pTex) {
            pTex = createPowerOutputBadgeTexture(effectivePowerMw);
            this.powerBadgeTextures.set(effectivePowerMw, pTex);
          }
          powerBadge = new THREE.Mesh(
            new THREE.PlaneGeometry(effectivePowerMw >= 50 ? 1.62 : 1.38, effectivePowerMw >= 50 ? 0.54 : 0.46),
            new THREE.MeshBasicMaterial({
              map: pTex,
              transparent: true,
              depthTest: false,
              depthWrite: false,
              toneMapped: false,
            }),
          );
          powerBadge.position.set(0, 2.95, 0.03);
          powerBadge.renderOrder = 25;
          powerBadge.visible = b.isComplete;
          root.add(powerBadge);
        }

        // Futuristic 3D Nano-Constructor Drone Rig while structure is under construction
        let constructionRig: THREE.Group | undefined;
        if (!b.isComplete) {
          constructionRig = createFuturisticConstructionRig(b.widthTiles, b.heightTiles, teamColor);
          root.add(constructionRig);
        }

        this.entityGroup.add(root);
        vis = {
          root,
          model,
          selectRing,
          hpAnim: createHealthBarAnimState(b.hp / Math.max(1, b.maxHp), 0),
          repairBadge,
          powerBadge,
          lastPowerMw: initialPowerMw,
          constructionRig,
          typeId: b.typeId,
          damageSmokeAccum: Math.random() * 0.4,
        };
        this.buildingVisuals.set(b.id, vis);
      }

      const cx = b.col + b.widthTiles * 0.5;
      const cz = b.row + b.heightTiles * 0.5;
      const visibleToPlayer =
        b.team === PLAYER_TEAM ||
        this.sim.isTileExploredByPlayer(Math.floor(cx), Math.floor(cz));
      vis.root.visible = visibleToPlayer;
      if (!visibleToPlayer) continue;

      vis.root.position.set(cx, 0, cz);
      vis.model.rotation.y = (b.rotation * Math.PI) / 2;
      const buildScaleY = b.isComplete ? 1 : 0.25 + b.buildProgress * 0.75;
      vis.model.scale.set(1, buildScaleY, 1);

      const bTime = this.sim.getElapsedSeconds() + (b.col * 0.37 + b.row * 0.29);

      // Animate Futuristic 3D Nano-Constructor Drones & Laser Blueprint Scan Ring during construction
      if (!b.isComplete) {
        if (!vis.constructionRig) {
          const teamColor = this.sim.getTeamInfo(b.team).colorNum;
          vis.constructionRig = createFuturisticConstructionRig(b.widthTiles, b.heightTiles, teamColor);
          vis.root.add(vis.constructionRig);
        }
        const rig = vis.constructionRig;
        const orbitGroup = rig.userData.orbitGroup as THREE.Group | undefined;
        if (orbitGroup) {
          orbitGroup.rotation.y += dt * 2.15;
          orbitGroup.position.y = Math.sin(bTime * 4.2) * 0.08;
        }
        const scanRing = rig.userData.scanRing as THREE.Object3D | undefined;
        const cageH = (rig.userData.cageH as number | undefined) ?? 1.95;
        if (scanRing) {
          scanRing.position.y = 0.18 + Math.max(0, Math.min(1, b.buildProgress)) * (cageH - 0.22);
        }
        const laserBeams = rig.userData.laserBeams as THREE.Mesh[] | undefined;
        if (laserBeams) {
          const pulseOp = 0.52 + Math.sin(bTime * 16) * 0.32;
          for (const lb of laserBeams) {
            (lb.material as THREE.MeshBasicMaterial).opacity = pulseOp;
          }
        }
        if (Math.random() < dt * 3.2) {
          this.vfx.emitParticles(
            cx + (Math.random() - 0.5) * 0.7,
            0.35 + b.buildProgress * 1.2,
            cz + (Math.random() - 0.5) * 0.7,
            2,
            0x00f0ff,
            1.4,
            -2.4,
            0.35,
            0.16,
          );
        }
      } else if (vis.constructionRig) {
        vis.root.remove(vis.constructionRig);
        this.disposeHierarchy(vis.constructionRig);
        vis.constructionRig = undefined;
        this.spawnOrderPulseFx(cx - 0.5, cz - 0.5, 0x38ff9c);
        this.vfx.emitParticles(cx, 0.9, cz, 12, 0x38ff9c, 2.8, -3.5, 0.55, 0.24);
      }

      const spinPart = vis.model.userData.spinPart as THREE.Object3D | undefined;
      if (spinPart) spinPart.rotation.y += dt * 1.45;

      const counterSpin = vis.model.userData.counterSpinPart as THREE.Object3D | undefined;
      if (counterSpin) counterSpin.rotation.z -= dt * 1.85;

      const bobPart = vis.model.userData.bobPart as THREE.Object3D | undefined;
      if (bobPart) {
        const baseY = (vis.model.userData.bobBaseY as number | undefined) ?? bobPart.position.y;
        const amp = (vis.model.userData.bobAmp as number | undefined) ?? 0.08;
        bobPart.position.y = baseY + Math.sin(bTime * 2.6) * amp;
      }

      const slidePart = vis.model.userData.slidePart as THREE.Object3D | undefined;
      if (slidePart) {
        const range = (vis.model.userData.slideRange as number | undefined) ?? 0.45;
        slidePart.position.z = Math.sin(bTime * 1.1) * range;
      }

      const craneArms = vis.model.userData.craneArms as THREE.Object3D[] | undefined;
      if (craneArms) {
        for (let ci = 0; ci < craneArms.length; ci++) {
          craneArms[ci].rotation.y = Math.sin(bTime * 0.8 + ci * Math.PI) * 0.38;
        }
      }

      const runwayLights = vis.model.userData.runwayLights as THREE.MeshStandardMaterial[] | undefined;
      if (runwayLights && runwayLights.length > 0) {
        const activeIdx = Math.floor(bTime * 2.8) % runwayLights.length;
        for (let ri = 0; ri < runwayLights.length; ri++) {
          runwayLights[ri].emissiveIntensity = ri === activeIdx ? 1.55 : 0.32;
        }
      }

      const blinkBeacons = vis.model.userData.blinkBeacons as THREE.Mesh[] | undefined;
      if (blinkBeacons) {
        const pulseOn = Math.sin(bTime * 4.2) > 0.25;
        for (const bm of blinkBeacons) {
          (bm.material as THREE.MeshStandardMaterial).emissiveIntensity = pulseOn ? 1.65 : 0.18;
        }
      }

      // 5-Level Power Grid speed & visual feedback (Level 1 Deficit sparks, Level 3-5 faster machinery, Level 5 Overdrive VFX)
      const teamPowerGrid = this.sim.getEconomy(b.team).powerGrid;
      const powerLevel = teamPowerGrid?.level ?? 2;
      const machineryMult =
        powerLevel === 1 ? 0.42 : powerLevel === 3 ? 1.15 : powerLevel === 4 ? 1.28 : powerLevel === 5 ? 1.48 : 1.0;

      // Toggle Tier II / Tier III modular visual expansions on Nuclear Power Plants
      const reactorTier2 = vis.model.userData.reactorTier2Group as THREE.Group | undefined;
      const reactorTier3 = vis.model.userData.reactorTier3Group as THREE.Group | undefined;
      if (reactorTier2) reactorTier2.visible = b.isComplete && (b.upgradeLevel ?? 1) >= 2;
      if (reactorTier3) reactorTier3.visible = b.isComplete && (b.upgradeLevel ?? 1) >= 3;

      const reactorPlantCoreMat = vis.model.userData.reactorCoreMat as THREE.MeshStandardMaterial | undefined;
      if (reactorPlantCoreMat) {
        const tierBoost = ((b.upgradeLevel ?? 1) - 1) * 0.14;
        const levelScale = powerLevel === 1 ? 0.35 : powerLevel === 5 ? 1.28 : 1.0;
        const uScale = this.settings.unitEmissiveScale ?? 0.85;
        reactorPlantCoreMat.emissiveIntensity =
          (0.48 + tierBoost + Math.sin(bTime * 3.0) * 0.1) * levelScale * uScale;
      }

      // Level 5 Maximum Overdrive blue-gold subtle energy wisps & Level 1 Deficit red electrical warning sparks
      if (b.isComplete) {
        const isFactoryOrReactor =
          b.typeId === BuildingTypeId.PowerReactor ||
          b.typeId === BuildingTypeId.WarFactory ||
          b.typeId === BuildingTypeId.Barracks ||
          b.typeId === BuildingTypeId.CrystalRefinery ||
          b.typeId === BuildingTypeId.MechAssembly;
        if (isFactoryOrReactor && powerLevel === 5 && Math.random() < dt * 0.85) {
          const odColor = Math.random() < 0.55 ? 0x38bdf8 : 0xfbbf24;
          this.vfx.emitParticles(
            cx + (Math.random() - 0.5) * 0.9,
            1.35 + Math.random() * 0.5,
            cz + (Math.random() - 0.5) * 0.9,
            1,
            odColor,
            0.55,
            1.35,
            0.75,
            0.16,
          );
        } else if (isFactoryOrReactor && powerLevel === 1 && Math.random() < dt * 1.35) {
          this.vfx.emitParticles(
            cx + (Math.random() - 0.5) * 0.8,
            0.95 + Math.random() * 0.4,
            cz + (Math.random() - 0.5) * 0.8,
            2,
            0xef4444,
            2.1,
            -3.8,
            0.32,
            0.12,
          );
        }
      }

      // Subtle living cooling steam wisps from completed Power Reactors & Crystal Refineries
      if (b.isComplete && vis.model.userData.emitSteam && Math.random() < dt * 0.55 * machineryMult) {
        this.vfx.emitParticles(cx + (Math.random() - 0.5) * 0.6, 1.85, cz - 0.2, 1, 0xdbeafe, 0.45, 0.9, 1.35, 0.22);
      }

      // AAA Advanced Mineral Refinery living machinery, 3-Tier expansion & Damage Feedback
      if (vis.model.userData.isAdvancedRefinery) {
        const refLevel = b.upgradeLevel ?? 1;
        const tier2Group = vis.model.userData.refineryTier2Group as THREE.Group | undefined;
        const tier3Group = vis.model.userData.refineryTier3Group as THREE.Group | undefined;
        if (tier2Group) tier2Group.visible = b.isComplete && refLevel >= 2;
        if (tier3Group) tier3Group.visible = b.isComplete && refLevel >= 3;

        if (b.isComplete) {
          // 1. Moving ore crystals riding up the sloped Crystal Conveyor System
          const convCrystals = vis.model.userData.refineryConveyorCrystals as
            | Array<{
                mesh: THREE.Mesh;
                offset: number;
                startX: number;
                endX: number;
                startZ: number;
                endZ: number;
                startY: number;
                endY: number;
              }>
            | undefined;
          if (convCrystals) {
            const speed = (0.24 + (refLevel - 1) * 0.08) * machineryMult;
            for (const c of convCrystals) {
              const t = (bTime * speed + c.offset) % 1;
              c.mesh.position.set(
                THREE.MathUtils.lerp(c.startX, c.endX, t),
                THREE.MathUtils.lerp(c.startY, c.endY, t),
                THREE.MathUtils.lerp(c.startZ, c.endZ, t),
              );
              c.mesh.rotation.y = bTime * 2.1 + c.offset * 6.28;
            }
          }

          // 2. Articulated Industrial Robotic Arms lifting & pouring ore
          const roboArms = vis.model.userData.refineryRoboticArms as
            | Array<{ pivot: THREE.Group; forearm: THREE.Group; phase: number }>
            | undefined;
          if (roboArms) {
            for (const arm of roboArms) {
              arm.pivot.rotation.y = Math.sin(bTime * 1.15 * machineryMult + arm.phase) * 0.55;
              arm.forearm.rotation.x = -0.18 + Math.sin(bTime * 2.3 * machineryMult + arm.phase) * 0.28;
            }
          }

          // 3. Restrained Realistic Military Energy Reactor & Molten Smelting Chamber heat
          const smelterMat = vis.model.userData.refinerySmelterMat as
            | THREE.MeshStandardMaterial
            | undefined;
          if (smelterMat) {
            smelterMat.emissiveIntensity =
              (0.58 + Math.sin(bTime * 4.4) * 0.14 + (refLevel - 1) * 0.08) *
              (this.settings.unitEmissiveScale ?? 0.85);
          }
          const reactorMat = vis.model.userData.refineryReactorMat as
            | THREE.MeshStandardMaterial
            | undefined;
          if (reactorMat) {
            reactorMat.emissiveIntensity =
              (0.48 + Math.sin(bTime * 3.1) * 0.14 + (refLevel - 1) * 0.1) *
              (this.settings.unitEmissiveScale ?? 0.85);
          }

          // 4. Industrial Damage Feedback (heavy smoke below 65% HP, electric sparks below 35% HP)
          const hpRatio = b.maxHp > 0 ? b.hp / b.maxHp : 1;
          if (hpRatio < 0.65 && Math.random() < dt * (hpRatio < 0.35 ? 3.2 : 1.4)) {
            this.vfx.emitParticles(
              cx + (Math.random() - 0.5) * 0.9,
              1.15 + Math.random() * 0.5,
              cz + (Math.random() - 0.5) * 0.8,
              1,
              0x334155,
              0.6,
              1.15,
              1.4,
              0.3,
            );
          }
          if (hpRatio < 0.35 && Math.random() < dt * 4.5) {
            const sparkColor = Math.random() < 0.5 ? 0x38bdf8 : 0xfbbf24;
            this.vfx.emitParticles(
              cx + (Math.random() - 0.5) * 1.1,
              0.85 + Math.random() * 0.7,
              cz + (Math.random() - 0.5) * 1.0,
              2,
              sparkColor,
              2.6,
              -4.2,
              0.38,
              0.14,
            );
          }
        }
      }

      const beam = vis.model.userData.volumetricBeam as THREE.Mesh | undefined;
      if (beam && beam.material instanceof THREE.MeshBasicMaterial) {
        beam.material.opacity =
          0.14 + Math.sin(bTime * 2.4) * 0.05 + (1 - dayNight.daylightFactor) * 0.2;
      }

      // Convertible FortifiedWall <-> 3-Tile Monumental Automatic Blast Gate 3D animation
      const wallSolidCore = vis.model.userData.wallSolidCore as THREE.Group | undefined;
      const gateAssembly = vis.model.userData.gateAssembly as THREE.Group | undefined;
      if (wallSolidCore && gateAssembly) {
        const isGate = Boolean(b.isGate);
        wallSolidCore.visible = !isGate;
        gateAssembly.visible = isGate;
        if (isGate) {
          const role = b.gateRole ?? 'center';
          const leftGroup = vis.model.userData.gateLeftGroup as THREE.Group | undefined;
          const centerGroup = vis.model.userData.gateCenterGroup as THREE.Group | undefined;
          const rightGroup = vis.model.userData.gateRightGroup as THREE.Group | undefined;
          if (leftGroup) leftGroup.visible = role === 'left';
          if (centerGroup) centerGroup.visible = role === 'center';
          if (rightGroup) rightGroup.visible = role === 'right';

          const targetOpen = b.gateOpen ? 1 : 0;
          const prevOpen = (vis.model.userData.gateOpenProgress as number | undefined) ?? 0;
          const nextOpen = THREE.MathUtils.damp(prevOpen, targetOpen, 10.5, dt);
          vis.model.userData.gateOpenProgress = nextOpen;

          const leftDoor = vis.model.userData.gateLeftDoor as THREE.Group | undefined;
          if (leftDoor && role === 'left') {
            leftDoor.position.x = 0.16 - nextOpen * 0.44;
            leftDoor.scale.x = Math.max(0.08, 1 - nextOpen * 0.88);
          }

          const centerLeafL = vis.model.userData.gateCenterLeafL as THREE.Group | undefined;
          const centerLeafR = vis.model.userData.gateCenterLeafR as THREE.Group | undefined;
          if (centerLeafL && centerLeafR && role === 'center') {
            centerLeafL.position.x = -0.25 - nextOpen * 0.24;
            centerLeafR.position.x = 0.25 + nextOpen * 0.24;
            const leafScale = Math.max(0.02, 1 - nextOpen * 0.96);
            centerLeafL.scale.x = leafScale;
            centerLeafR.scale.x = leafScale;
            const leafVisible = nextOpen < 0.94;
            centerLeafL.visible = leafVisible;
            centerLeafR.visible = leafVisible;
          }

          const rightDoor = vis.model.userData.gateRightDoor as THREE.Group | undefined;
          if (rightDoor && role === 'right') {
            rightDoor.position.x = -0.16 + nextOpen * 0.44;
            rightDoor.scale.x = Math.max(0.08, 1 - nextOpen * 0.88);
          }

          const accentHex =
            (vis.model.userData.gateFactionAccent as number | undefined) ?? 0x38bdf8;
          const statusHex = b.gateLocked ? 0xff3b52 : b.gateOpen ? 0x39ff88 : accentHex;

          const energyField = vis.model.userData.gateEnergyField as THREE.Mesh | undefined;
          if (energyField && energyField.material instanceof THREE.MeshBasicMaterial) {
            energyField.visible = nextOpen < 0.85;
            energyField.material.opacity = Math.max(0, (1 - nextOpen) * (b.gateLocked ? 0.42 : 0.26));
            energyField.material.color.setHex(b.gateLocked ? 0xff3b52 : accentHex);
          }

          const statusMat = vis.model.userData.gateStatusMat as THREE.MeshStandardMaterial | undefined;
          if (statusMat) {
            statusMat.color.setHex(statusHex);
            statusMat.emissive.setHex(statusHex);
          }
        }
      }

      const turret = vis.model.userData.turret as THREE.Object3D | undefined;
      if (turret) {
        if (b.targetEntityId) {
          const targetU = unitMap.get(b.targetEntityId);
          if (targetU) {
            turret.rotation.y = Math.atan2(targetU.col + 0.5 - cx, targetU.row + 0.5 - cz);
          }
        } else if (b.isComplete) {
          // Smooth idle perimeter patrol sweep when scanning for targets
          turret.rotation.y += dt * 0.55;
        }
      }

      // Restrained Realistic Sci-Fi Military building neon accents (70% glare reduction)
      const neonMats = vis.model.userData.neonMaterials as THREE.MeshStandardMaterial[] | undefined;
      if (neonMats) {
        const bldEmissive = 0.32 * nightBoost * (this.settings.unitEmissiveScale ?? 0.85);
        for (const m of neonMats) {
          m.emissiveIntensity = bldEmissive;
        }
      }

      vis.selectRing.visible = b.selected || b.id === inspectedEnemyBuildingId;
      const hpRatio = Math.max(0, Math.min(1, b.hp / Math.max(1, b.maxHp)));
      stepHealthBarAnimState(vis.hpAnim, hpRatio, 0, dt);

      const isHoveredBld = this.hoveredBuildingId === b.id;
      const isInspectedBld = inspectedEnemyBuildingId === b.id;
      const showHp =
        this.settings.alwaysShowHpBars ||
        b.selected ||
        isHoveredBld ||
        isInspectedBld ||
        vis.hpAnim.recentDamageTimer > 0 ||
        !b.isComplete ||
        b.isRepairing;
      if (showHp) {
        const bTplSize = BUILDING_TEMPLATES[b.typeId];
        const sizing = getBuildingHealthBarSizing(b.widthTiles, bTplSize.isWall);
        this.healthBarSystem.submit(
          {
            x: cx,
            y: bTplSize.isWall ? 1.55 : 2.46,
            z: cz,
            width: sizing.width,
            height: sizing.height,
            hpRatio,
            trailHpRatio: vis.hpAnim.displayHp,
            shieldRatio: 0,
            trailShieldRatio: 0,
            hasShield: false,
            damageFlash: vis.hpAnim.damageFlash,
            segments: sizing.segments,
            affiliation: this.resolveTeamAffiliation(b.team),
            factionId: b.factionId,
            isHighlighted: b.selected || isHoveredBld || isInspectedBld,
          },
          this.camera.quaternion,
          barResScale,
        );
      }

      // Progressive Damage Fire System for Structures (Stage 1 Light -> Stage 4 Critical Inferno before collapse)
      if (b.isComplete && hpRatio < 0.82) {
        const bRadius = Math.max(1.0, (b.widthTiles + b.heightTiles) * 0.48);
        if (!vis.burnRig) {
          vis.burnRig = this.createBurningFireRig(bRadius * 1.15);
          vis.root.add(vis.burnRig);
        }
        this.updateBurningFireRig(vis.burnRig, hpRatio, bTime, b.col * 1.7 + b.row * 2.3, 0.55);

        const fireSpec = getProgressiveFireSpec(hpRatio);
        vis.damageSmokeAccum += dt;
        if (vis.damageSmokeAccum >= fireSpec.emitInterval) {
          vis.damageSmokeAccum = 0;
          this.vfx.emitProgressiveUnitFire(cx, 0.95, cz, hpRatio, bRadius);
          if (fireSpec.stage >= 2 && Math.hypot(cx - this.camX, cz - this.camZ) < 24) {
            this.sound.playFireCrackle(fireSpec.intensity);
          }
        }
      } else if (vis.burnRig) {
        vis.burnRig.visible = false;
      }

      vis.repairBadge.visible = b.isRepairing;
      if (b.isRepairing) {
        vis.repairBadge.quaternion.copy(this.camera.quaternion);
        const pulse = 1.0 + Math.sin(this.sim.getElapsedSeconds() * 6.0) * 0.14;
        vis.repairBadge.scale.set(pulse, pulse, 1);
      }

      // Floating holographic Power Output Badge (dynamically reflects Power Reactor Tier I/II/III upgrades)
      if (vis.powerBadge) {
        const showPower = b.isComplete && (b.team === PLAYER_TEAM || b.typeId === BuildingTypeId.PowerReactor);
        vis.powerBadge.visible = showPower;
        if (showPower) {
          if (b.typeId === BuildingTypeId.PowerReactor) {
            const lvl = (b.upgradeLevel ?? 1) as 1 | 2 | 3;
            const tierSpec = POWER_REACTOR_UPGRADE_TIERS[lvl - 1] ?? POWER_REACTOR_UPGRADE_TIERS[0];
            const currentPowerMw = BUILDING_TEMPLATES[b.typeId].powerDelta + tierSpec.bonusPowerMw;
            if (vis.lastPowerMw !== currentPowerMw) {
              let pTex = this.powerBadgeTextures.get(currentPowerMw);
              if (!pTex) {
                pTex = createPowerOutputBadgeTexture(currentPowerMw);
                this.powerBadgeTextures.set(currentPowerMw, pTex);
              }
              const mat = vis.powerBadge.material as THREE.MeshBasicMaterial;
              mat.map = pTex;
              mat.needsUpdate = true;
              vis.lastPowerMw = currentPowerMw;
            }
          }
          vis.powerBadge.quaternion.copy(this.camera.quaternion);
          const baseBadgeY = b.isRepairing ? 3.45 : 2.92;
          vis.powerBadge.position.y = baseBadgeY + Math.sin(bTime * 2.4) * 0.06;
        }
      }
    }

    for (const [id, vis] of this.buildingVisuals) {
      if (!aliveBIds.has(id)) {
        this.entityGroup.remove(vis.root);
        this.disposeHierarchy(vis.root);
        this.buildingVisuals.delete(id);
      }
    }

    // 2. Units (Movement System, Articulated Turret Rotation, Weapon Recoil, Damage Smoke, Crisp Selection Brackets)
    const aliveUIds = this.aliveUIdSet;
    aliveUIds.clear();
    const timeSec = this.sim.getElapsedSeconds();
    const biomeSurface = BIOMES[this.sim.getMap().biomeId].surfaceType;
    const dustColor =
      biomeSurface === 'snow'
        ? 0xe2f3ff
        : biomeSurface === 'sand'
          ? 0xd6a56e
          : biomeSurface === 'toxic'
            ? 0x39ff88
            : 0x94a3b8;

    for (const u of units) {
      aliveUIds.add(u.id);
      let vis = this.unitVisuals.get(u.id);
      if (!vis) {
        const root = new THREE.Group();
        const teamInfo = this.sim.getTeamInfo(u.team);
        const teamColor = teamInfo.colorNum;
        const spawnTpl = UNIT_TEMPLATES[u.classId];
        const unitFactionId = spawnTpl.factionOnly ?? teamInfo.factionId;
        const modelColor =
          u.team === PLAYER_TEAM && spawnTpl.factionOnly
            ? FACTIONS[spawnTpl.factionOnly].primaryColor
            : teamColor;
        const model = createUnitModel(
          u.classId,
          modelColor,
          this.textures.neonHalo,
          unitFactionId,
        );
        root.add(model);

        const r = spawnTpl.radius * 1.52;
        const selColor = u.team === PLAYER_TEAM ? 0x39ff88 : 0xf43f5e;
        const selectRing = new THREE.Mesh(
          new THREE.RingGeometry(r * 0.86, r * 0.98, 28),
          new THREE.MeshBasicMaterial({
            color: selColor,
            transparent: true,
            opacity: 0.72,
            side: THREE.DoubleSide,
            depthWrite: false,
            toneMapped: true,
          }),
        );
        selectRing.rotation.x = -Math.PI / 2;
        selectRing.position.y = 0.065;
        selectRing.visible = false;
        root.add(selectRing);

        const selectBrackets = this.createSelectionBrackets(r * 1.18, u.team === PLAYER_TEAM ? 0x22d3ee : 0xf43f5e);
        root.add(selectBrackets);

        // Tactical Terrain Cover / High Ground halo ring under ground units
        const coverRing = new THREE.Mesh(
          new THREE.RingGeometry(r * 1.02, r * 1.16, 6),
          new THREE.MeshBasicMaterial({
            color: 0x35bfff,
            transparent: true,
            opacity: 0.7,
            side: THREE.DoubleSide,
            depthWrite: false,
            toneMapped: false,
          }),
        );
        coverRing.rotation.x = -Math.PI / 2;
        coverRing.position.y = 0.055;
        coverRing.visible = false;
        root.add(coverRing);

        const barY = UNIT_TEMPLATES[u.classId].isAircraft ? 2.44 : 1.32;

        // Overhead Veteran Rank Emblem directly above unit health/shield bars
        const rankBadge = new THREE.Mesh(
          new THREE.PlaneGeometry(0.46, 0.46),
          new THREE.MeshBasicMaterial({
            transparent: true,
            depthTest: false,
            depthWrite: false,
          }),
        );
        rankBadge.position.set(0, barY + 0.42, 0.02);
        rankBadge.renderOrder = 25;
        rankBadge.visible = false;
        root.add(rankBadge);

        // Overhead pulsing Repair Wrench badge for vehicles/aircraft under repair
        const repairBadge = new THREE.Mesh(
          new THREE.PlaneGeometry(0.46, 0.46),
          new THREE.MeshBasicMaterial({
            map: this.repairWrenchTex,
            transparent: true,
            depthTest: false,
            depthWrite: false,
          }),
        );
        repairBadge.position.set(0, barY + 0.42, 0.03);
        repairBadge.renderOrder = 26;
        repairBadge.visible = false;
        root.add(repairBadge);

        if (!this.isSoftwareGl) {
          model.traverse((obj) => {
            if (obj instanceof THREE.Mesh) {
              const mat = obj.material as THREE.Material | undefined;
              const isOpaque = !mat || !('transparent' in mat) || !(mat as THREE.MeshStandardMaterial).transparent;
              obj.castShadow = isOpaque;
              obj.receiveShadow = isOpaque;
            }
          });
        }

        const initialYaw = Math.PI - (u.facing * Math.PI) / 4;
        this.entityGroup.add(root);
        vis = {
          root,
          model,
          selectRing,
          selectBrackets,
          coverRing,
          hpAnim: createHealthBarAnimState(
            u.hp / Math.max(1, u.maxHp),
            u.maxShield > 0 ? u.shield / Math.max(1, u.maxShield) : 0,
          ),
          rankBadge,
          repairBadge,
          lastRank: VeterancyRank.Rookie,
          lastCover: CoverLevel.None,
          team: u.team,
          recoil: 0,
          currentYaw: initialYaw,
          turretYaw: 0,
          walkCycle: Math.random() * Math.PI * 2,
          prevX: u.col + 0.5,
          prevZ: u.row + 0.5,
          damageSmokeAccum: Math.random() * 0.45,
          dustAccum: Math.random() * 0.25,
          engineTrailAccum: Math.random() * 0.14,
          trackAccum: Math.random() * 0.18,
        };
        this.unitVisuals.set(u.id, vis);
      }

      const visibleToPlayer =
        u.team === PLAYER_TEAM || this.sim.isTileVisibleToPlayer(u.col, u.row);
      vis.root.visible = visibleToPlayer;
      if (!visibleToPlayer) continue;

      const tpl = UNIT_TEMPLATES[u.classId];
      const worldX = u.col + 0.5;
      const worldZ = u.row + 0.5;
      const moveDist = Math.hypot(worldX - vis.prevX, worldZ - vis.prevZ);
      const speedNow = moveDist / Math.max(0.001, dt);
      vis.prevX = worldX;
      vis.prevZ = worldZ;

      const hoverBob = tpl.isHover ? Math.sin(timeSec * 4.5 + u.col) * 0.065 : 0;
      vis.root.position.set(worldX, hoverBob, worldZ);

      // Movement System: Smooth shortest-angle damped hull yaw
      const targetAngle = (u.facing * Math.PI) / 4;
      const targetYaw = Math.PI - targetAngle;
      let yawDelta = targetYaw - vis.currentYaw;
      while (yawDelta > Math.PI) yawDelta -= Math.PI * 2;
      while (yawDelta < -Math.PI) yawDelta += Math.PI * 2;
      vis.currentYaw += yawDelta * Math.min(1, dt * 11);
      vis.model.rotation.y = vis.currentYaw;

      // Walker leg stride, wheel rotation, hover lean & ground dust sparks
      const isMoving = speedNow > 0.18;
      if (isMoving) {
        vis.walkCycle += dt * (4.5 + speedNow * 2.2);
      }
      const legs = vis.model.userData.legs as THREE.Object3D[] | undefined;
      if (legs && legs.length >= 2) {
        const stride = isMoving ? Math.sin(vis.walkCycle) * 0.42 : 0;
        legs[0].rotation.x += (stride - legs[0].rotation.x) * Math.min(1, dt * 12);
        legs[1].rotation.x += (-stride - legs[1].rotation.x) * Math.min(1, dt * 12);
      }
      const wheels = vis.model.userData.wheels as THREE.Object3D[] | undefined;
      if (wheels && isMoving) {
        for (const w of wheels) {
          w.rotation.x += moveDist * 3.8;
        }
      }
      const hoverBody = vis.model.userData.hoverBody as THREE.Object3D | undefined;
      if (hoverBody) {
        const targetPitch = isMoving ? 0.08 : 0;
        hoverBody.rotation.x += (targetPitch - hoverBody.rotation.x) * Math.min(1, dt * 8);
      }
      if (isMoving && !tpl.isAircraft && !tpl.isHover) {
        vis.dustAccum += dt;
        if (vis.dustAccum >= 0.24) {
          vis.dustAccum = 0;
          this.vfx.emitParticles(worldX, 0.08, worldZ, 1, dustColor, 1.35, -4.5, 0.55, 0.3);
        }
        // Stamp realistic persistent armored tank treads & vehicle tire tracks onto terrain
        if (tpl.category !== UnitCategory.Infantry && tpl.category !== UnitCategory.Naval) {
          vis.trackAccum += moveDist;
          if (vis.trackAccum >= 0.52) {
            vis.trackAccum = 0;
            const trackWidth = THREE.MathUtils.clamp(tpl.radius * 1.65, 0.65, 1.55);
            this.vehicleTracks?.stampTrack(worldX, worldZ, vis.currentYaw, trackWidth);
          }
        }
      }

      // Independent Turret Rotation toward current combat target (unit or building)
      const turret = vis.model.userData.turret as THREE.Object3D | undefined;
      if (turret) {
        let desiredLocalYaw = 0;
        if (u.targetEntityId) {
          const tUnit = unitMap.get(u.targetEntityId);
          const tBld = !tUnit ? buildingMap.get(u.targetEntityId) : undefined;
          let tx: number | null = null;
          let tz: number | null = null;
          if (tUnit) {
            tx = tUnit.col + 0.5;
            tz = tUnit.row + 0.5;
          } else if (tBld) {
            tx = tBld.col + tBld.widthTiles * 0.5;
            tz = tBld.row + tBld.heightTiles * 0.5;
          }
          if (tx !== null && tz !== null) {
            const worldAimYaw = Math.atan2(tx - worldX, tz - worldZ);
            desiredLocalYaw = worldAimYaw - vis.currentYaw;
          }
        }
        let tDelta = desiredLocalYaw - vis.turretYaw;
        while (tDelta > Math.PI) tDelta -= Math.PI * 2;
        while (tDelta < -Math.PI) tDelta += Math.PI * 2;
        vis.turretYaw += tDelta * Math.min(1, dt * 10.5);
        turret.rotation.y = vis.turretYaw;
      }

      // Attack Animation: Barrel Recoil Kickback & Spring Recovery
      if (vis.recoil > 0.001) {
        vis.recoil = Math.max(0, vis.recoil - dt * 5.2);
      }
      const barrels = vis.model.userData.barrels as THREE.Object3D | undefined;
      if (barrels) {
        const restZ = (barrels.userData.restZ as number | undefined) ?? 0;
        barrels.position.z = restZ - vis.recoil * 0.16;
      }

      const spinPart = vis.model.userData.spinPart as THREE.Object3D | undefined;
      if (spinPart) {
        const spinSpeed = vis.model.userData.rotorGroup ? 11.5 : 2.4;
        spinPart.rotation.y += dt * spinSpeed;
      }

      const auraRing = vis.model.userData.auraRing as THREE.Mesh | undefined;
      if (auraRing) {
        auraRing.rotation.z += dt * 0.65;
        const pulse = 0.96 + Math.sin(timeSec * 3.2) * 0.04;
        auraRing.scale.set(pulse, pulse, 1);
      }

      // Ultra-Futuristic Mechanical Rig Animation with 5-tier PC Graphics Scalability LOD
      const scal = resolveWorldScalabilityProfile(this.settings, this.isSoftwareGl);
      const distFromCam = Math.hypot(worldX - this.camX, worldZ - this.camZ);
      const lodDetail =
        u.selected || (this.zoom >= 1.25 && distFromCam < scal.lodHeroDist)
          ? 'hero'
          : this.zoom >= 0.72 && distFromCam < scal.lodHighDist
            ? 'high'
            : distFromCam < scal.lodMediumDist
              ? 'medium'
              : 'far';
      const isInCombat = Boolean(u.targetEntityId) || vis.recoil > 0.06;
      // 3D Dynamic Mineral Cargo System for Harvesters (EMPTY -> LOADING -> LOADED/TRANSPORT -> UNLOADING)
      const harvesterOreChunks = vis.model.userData.harvesterOreChunks as THREE.Mesh[] | undefined;
      if (harvesterOreChunks && harvesterOreChunks.length > 0) {
        const cap = Math.max(1, tpl.harvestCapacity ?? 100);
        const cargoRatio = THREE.MathUtils.clamp(u.cargo / cap, 0, 1);
        const isUnloading = Boolean(u.isUnloading);
        const isLoading = Boolean(u.isLoadingOre);

        // 1. EMPTY vs LOADED 3D Ore Chunks strictly bounded inside open metal dump hopper
        const visibleCount =
          u.cargo <= 0.05 ? 0 : Math.min(harvesterOreChunks.length, Math.max(1, Math.ceil(cargoRatio * harvesterOreChunks.length)));
        const fracStep = cargoRatio * harvesterOreChunks.length;

        for (let ci = 0; ci < harvesterOreChunks.length; ci++) {
          const chunk = harvesterOreChunks[ci];
          const shouldShow = ci < visibleCount;
          chunk.visible = shouldShow;
          if (shouldShow) {
            const basePos = chunk.userData.basePos as THREE.Vector3 | undefined;
            const baseScale = chunk.userData.baseScale as THREE.Vector3 | undefined;
            const fillScale =
              ci === visibleCount - 1 ? THREE.MathUtils.clamp(fracStep - ci, 0.35, 1.0) : 1.0;
            if (baseScale) {
              chunk.scale.set(
                baseScale.x * fillScale,
                baseScale.y * fillScale,
                baseScale.z * fillScale,
              );
            }
            if (basePos) {
              // Subtle realistic transport vibration/jostle strictly inside bed walls (zero clipping)
              const jostleY = isMoving ? Math.sin(timeSec * 14.5 + ci * 1.7) * 0.009 : 0;
              // Slide slightly toward rear tailgate while dump bed is tilted for unloading
              const dumpSlideZ = isUnloading ? -(u.unloadProgress ?? 0) * 0.09 : 0;
              chunk.position.set(basePos.x, basePos.y + jostleY, Math.max(-0.2, basePos.z + dumpSlideZ));
            }
          }
        }

        // 2. Heavy-load Suspension Squat during Transport
        const hChassis = vis.model.userData.harvesterChassisGroup as THREE.Group | undefined;
        if (hChassis) {
          const targetSquat = -cargoRatio * 0.048 + (isMoving ? Math.sin(timeSec * 13) * 0.006 : 0);
          hChassis.position.y = THREE.MathUtils.damp(hChassis.position.y, targetSquat, 9, dt);
        }

        // 3. Articulated Hydraulic Dump Bed Tilt & Rear Tailgate Opening during UNLOADING
        const hopperPivot = vis.model.userData.harvesterHopperPivot as THREE.Group | undefined;
        if (hopperPivot) {
          const targetTilt = isUnloading ? -0.56 : 0;
          hopperPivot.rotation.x = THREE.MathUtils.damp(hopperPivot.rotation.x, targetTilt, 6.5, dt);
        }
        const tailgatePivot = vis.model.userData.harvesterTailgatePivot as THREE.Group | undefined;
        if (tailgatePivot) {
          const targetGate = isUnloading ? 0.68 : 0;
          tailgatePivot.rotation.x = THREE.MathUtils.damp(tailgatePivot.rotation.x, targetGate, 8.0, dt);
        }

        // 4. Articulated Front Hydraulic Scoop Arms during LOADING
        const scoopArms = vis.model.userData.harvesterScoopArms as THREE.Object3D[] | undefined;
        if (scoopArms) {
          for (let ai = 0; ai < scoopArms.length; ai++) {
            const targetDip = isLoading
              ? 0.24 + Math.sin(timeSec * 6.8 + ai * 1.1) * 0.22
              : 0;
            scoopArms[ai].rotation.x = THREE.MathUtils.damp(scoopArms[ai].rotation.x, targetDip, 10, dt);
          }
        }

        // 5. Side Hopper Cargo Status LED & Ore Pouring / Mining Particle VFX
        const cargoLedMat = vis.model.userData.harvesterCargoLedMat as THREE.MeshStandardMaterial | undefined;
        if (cargoLedMat) {
          if (u.cargo <= 0.05) {
            cargoLedMat.emissiveIntensity = 0.02;
          } else if (isUnloading) {
            cargoLedMat.emissive.setHex(0xf59e0b);
            cargoLedMat.emissiveIntensity = 0.45 + Math.sin(timeSec * 10) * 0.15;
          } else if (cargoRatio >= 0.92) {
            cargoLedMat.emissive.setHex(0x34d399);
            cargoLedMat.emissiveIntensity = 0.48;
          } else {
            cargoLedMat.emissive.setHex(0x10b981);
            cargoLedMat.emissiveIntensity = 0.16 + cargoRatio * 0.26;
          }
        }

        if (isUnloading && u.cargo > 0.1 && Math.random() < dt * 11) {
          const backX = worldX - Math.sin(vis.currentYaw) * 0.56;
          const backZ = worldZ - Math.cos(vis.currentYaw) * 0.56;
          this.vfx.emitParticles(backX, 0.42, backZ, 2, 0x34d399, 1.35, -5.8, 0.45, 0.14);
        } else if (isLoading && Math.random() < dt * 5.5) {
          const frontX = worldX + Math.sin(vis.currentYaw) * 0.62;
          const frontZ = worldZ + Math.cos(vis.currentYaw) * 0.62;
          this.vfx.emitParticles(frontX, 0.22, frontZ, 1, 0x2dd4bf, 1.1, -3.5, 0.35, 0.11);
        }
      }

      animateUltraUnitRig(vis.model, {
        dt,
        timeSec,
        speed: speedNow,
        isMoving,
        isInCombat,
        recoil: vis.recoil,
        turnRate: yawDelta,
        isSelected: u.selected,
        lodDetail,
        emissiveScale: this.settings.unitEmissiveScale ?? 0.85,
      });

      // Niagara Plasma Engine Exhaust Trails for moving aircraft, hover vehicles, walkers & experimental titans
      if (
        isMoving &&
        lodDetail !== 'far' &&
        (tpl.isAircraft ||
          tpl.isHover ||
          tpl.category === UnitCategory.Experimental ||
          tpl.category === UnitCategory.Walker)
      ) {
        vis.engineTrailAccum += dt;
        const trailInterval = tpl.isAircraft ? 0.075 : tpl.isHover ? 0.12 : 0.18;
        if (vis.engineTrailAccum >= trailInterval) {
          vis.engineTrailAccum = 0;
          const rig = vis.model.userData.ultraRig as UltraRigRuntime | undefined;
          const trailColor = rig
            ? FACTION_ULTRA_STYLES[rig.factionId].accentGlowHex
            : this.sim.getTeamInfo(u.team).colorNum;
          const backOff = Math.max(0.32, tpl.radius * 0.92);
          const tx = worldX - Math.sin(vis.currentYaw) * backOff;
          const tz = worldZ - Math.cos(vis.currentYaw) * backOff;
          const ty = tpl.isAircraft ? 1.55 : tpl.isHover ? 0.36 + hoverBob : 0.44;
          this.vfx.emitParticles(
            tx,
            ty,
            tz,
            tpl.isAircraft ? 2 : 1,
            trailColor,
            tpl.isAircraft ? 1.4 : 0.85,
            0.35,
            tpl.isAircraft ? 0.32 : 0.24,
            tpl.isAircraft ? 0.28 : 0.2,
          );
        }
      }

      if (tpl.canCloak) {
        const isCloaked = u.attackCooldownRemaining <= 0.15;
        const cloakMaterials = vis.model.userData.cloakMaterials as THREE.Material[] | undefined;
        if (cloakMaterials) {
          for (const cm of cloakMaterials) {
            cm.transparent = isCloaked;
            cm.opacity = isCloaked ? (u.team === PLAYER_TEAM ? 0.42 : 0.14) : 1.0;
          }
        }
      }

      // Crisp 3D Unit Selection Reticle (Ring + 4 Tactical Corner Brackets)
      const isInspectedEnemy = u.id === inspectedEnemyUnitId;
      const isHoveredUnit = this.hoveredUnitId === u.id;
      vis.selectRing.visible = u.selected || isInspectedEnemy;
      vis.selectBrackets.visible = u.selected || isInspectedEnemy;
      if (u.selected || isInspectedEnemy) {
        const selPulse = 1 + Math.sin(timeSec * 5.2) * 0.045;
        vis.selectBrackets.scale.set(selPulse, 1, selPulse);
      }

      const hpRatio = Math.max(0, Math.min(1, u.hp / Math.max(1, u.maxHp)));
      const shieldRatio = u.maxShield > 0 ? Math.max(0, Math.min(1, u.shield / u.maxShield)) : 0;
      stepHealthBarAnimState(vis.hpAnim, hpRatio, shieldRatio, dt);

      const showHp =
        this.settings.alwaysShowHpBars ||
        u.selected ||
        isHoveredUnit ||
        isInspectedEnemy ||
        vis.hpAnim.recentDamageTimer > 0 ||
        u.isRepairing;
      if (showHp) {
        const sizing = getUnitHealthBarSizing(u.classId);
        const barWorldY = (tpl.isAircraft ? 2.44 : 1.32) + hoverBob;
        this.healthBarSystem.submit(
          {
            x: worldX,
            y: barWorldY,
            z: worldZ,
            width: sizing.width,
            height: sizing.height,
            hpRatio,
            trailHpRatio: vis.hpAnim.displayHp,
            shieldRatio,
            trailShieldRatio: vis.hpAnim.displayShield,
            hasShield: u.maxShield > 0,
            damageFlash: vis.hpAnim.damageFlash,
            segments: sizing.segments,
            affiliation: this.resolveTeamAffiliation(u.team),
            factionId: u.factionId,
            isHighlighted: u.selected || isHoveredUnit || isInspectedEnemy,
          },
          this.camera.quaternion,
          barResScale,
        );
      }

      // Progressive Unit Burning Fire System (Stage 1 Light -> Stage 2 Moderate -> Stage 3 Heavy -> Stage 4 Critical Inferno)
      if (hpRatio < 0.82) {
        const unitFireScale = Math.max(0.62, Math.min(1.65, tpl.radius * 1.55));
        const fireY = tpl.isAircraft ? 1.38 : 0.34;
        if (!vis.burnRig) {
          vis.burnRig = this.createBurningFireRig(unitFireScale);
          vis.root.add(vis.burnRig);
        }
        this.updateBurningFireRig(vis.burnRig, hpRatio, timeSec, vis.walkCycle + u.col * 1.3, fireY);

        const fireSpec = getProgressiveFireSpec(hpRatio);
        // Critical Stage 4 thermal hull tremor right before catastrophic detonation
        if (fireSpec.stage === 4) {
          vis.model.position.x = Math.sin(timeSec * 42 + vis.walkCycle) * 0.032;
          vis.model.position.z = Math.cos(timeSec * 38 + vis.walkCycle) * 0.032;
        } else if (vis.model.position.x !== 0 || vis.model.position.z !== 0) {
          vis.model.position.x = 0;
          vis.model.position.z = 0;
        }

        vis.damageSmokeAccum += dt;
        if (vis.damageSmokeAccum >= fireSpec.emitInterval) {
          vis.damageSmokeAccum = 0;
          this.vfx.emitProgressiveUnitFire(worldX, fireY + 0.14, worldZ, hpRatio, unitFireScale);
          if (fireSpec.stage >= 2 && Math.hypot(worldX - this.camX, worldZ - this.camZ) < 22) {
            this.sound.playFireCrackle(fireSpec.intensity);
          }
        }
      } else {
        if (vis.burnRig) vis.burnRig.visible = false;
        if (vis.model.position.x !== 0 || vis.model.position.z !== 0) {
          vis.model.position.x = 0;
          vis.model.position.z = 0;
        }
      }

      // Always display Veteran / Elite / Heroic rank icon above the unit's health bar
      const hasRank = u.rank > VeterancyRank.Rookie;
      vis.rankBadge.visible = hasRank;
      if (hasRank) {
        if (vis.lastRank !== u.rank) {
          const mat = vis.rankBadge.material as THREE.MeshBasicMaterial;
          mat.map = this.rankBadgeTextures.get(u.rank) ?? null;
          mat.needsUpdate = true;
          vis.lastRank = u.rank;
        }
        vis.rankBadge.position.x = u.isRepairing ? -0.26 : 0;
        vis.rankBadge.quaternion.copy(this.camera.quaternion);
        const badgeScale =
          u.rank === VeterancyRank.Heroic
            ? 1.18 + Math.sin(timeSec * 4.8) * 0.08
            : u.rank === VeterancyRank.Elite
              ? 1.08
              : 0.96;
        vis.rankBadge.scale.set(badgeScale, badgeScale, 1);
      }

      vis.repairBadge.visible = u.isRepairing;
      if (u.isRepairing) {
        vis.repairBadge.position.x = hasRank ? 0.26 : 0;
        vis.repairBadge.quaternion.copy(this.camera.quaternion);
        const pulse = 0.98 + Math.sin(timeSec * 6.0) * 0.14;
        vis.repairBadge.scale.set(pulse, pulse, 1);
      }

      // Live 3D Tactical Cover / High-Ground Hex Ring
      const showCover = u.cover !== CoverLevel.None && (u.selected || u.team === PLAYER_TEAM);
      vis.coverRing.visible = showCover;
      if (showCover) {
        if (vis.lastCover !== u.cover) {
          const mat = vis.coverRing.material as THREE.MeshBasicMaterial;
          mat.color.setHex(
            u.cover === CoverLevel.HighGround
              ? 0xffc247
              : u.cover === CoverLevel.Heavy
                ? 0x43e68b
                : 0x35bfff,
          );
          vis.lastCover = u.cover;
        }
        vis.coverRing.rotation.z = timeSec * 0.45;
      }
    }

    // Periodic emerald-gold repair pulse rings on entities currently being repaired
    this.repairSparkAccum += dt;
    if (this.repairSparkAccum >= 0.85) {
      this.repairSparkAccum = 0;
      for (const b of buildings) {
        if (b.team === PLAYER_TEAM && b.isRepairing) {
          this.spawnOrderPulseFx(
            b.col + b.widthTiles * 0.5 - 0.5,
            b.row + b.heightTiles * 0.5 - 0.5,
            0x39ff88,
          );
        }
      }
      for (const u of units) {
        if (u.team === PLAYER_TEAM && u.isRepairing) {
          this.spawnOrderPulseFx(u.col, u.row, 0x39ff88);
        }
      }
    }

    for (const [id, vis] of this.unitVisuals) {
      if (!aliveUIds.has(id)) {
        this.entityGroup.remove(vis.root);
        this.disposeHierarchy(vis.root);
        this.unitVisuals.delete(id);
      }
    }

    // Finalize single-draw-call Instanced Health Bar GPU buffers
    this.healthBarSystem.endFrame();
  }

  // ==================== DAY / NIGHT LIGHTING RIG ====================

  private updateDayNightLighting(): void {
    const dayNight = this.sim.getDayNightState();
    const weather = this.sim.getWeatherState();
    const weatherCfg = WEATHER_CONFIGS[weather.type];
    const biome = BIOMES[this.sim.getMap().biomeId];
    const d = dayNight.daylightFactor; // 0 = Neon Night, 1 = Cyber Day
    const wInt = weather.intensity;
    const flash = weather.lightningFlash;

    // Sky & exponential fog color blend (Day/Night + Weather tint + Lightning flash)
    this.colorTmpA.set(biome.skyNightHex);
    this.colorTmpB.set(biome.skyDayHex);
    this.colorTmpA.lerp(this.colorTmpB, d);

    if (wInt > 0.01) {
      this.colorTmpB.set(weatherCfg.fogTintHex);
      this.colorTmpA.lerp(this.colorTmpB, wInt * 0.48);
    }
    if (flash > 0.01) {
      this.colorTmpB.setHex(0xd8b4fe);
      this.colorTmpA.lerp(this.colorTmpB, flash * 0.55);
    }

    (this.scene.background as THREE.Color).copy(this.colorTmpA);
    const fogUserDensity = this.settings.atmosphericFogDensity ?? 1.0;
    if (this.scene.fog instanceof THREE.FogExp2) {
      this.scene.fog.color.copy(this.colorTmpA);
      this.scene.fog.density = (0.0052 + weatherCfg.fogDensityBoost * wInt) * fogUserDensity;
    }
    if (this.fogShaderMat) {
      this.fogShaderMat.uniforms.uTime.value = performance.now() * 0.001;
      this.fogShaderMat.uniforms.uFogDensity.value = fogUserDensity;
      (this.fogShaderMat.uniforms.uFogTint.value as THREE.Color)
        .copy(this.colorTmpA)
        .multiplyScalar(0.55);
    }

    // Raking Tiberian Sun / Ion-Moon arc across sky with camera-tracking orthographic shadow frustum
    const cycleAngle = (dayNight.cycleSeconds / 2400) * Math.PI * 2;
    this.sunLight.position.set(
      this.camX + Math.cos(cycleAngle) * 52,
      32 + Math.abs(Math.sin(cycleAngle)) * 34,
      this.camZ + Math.sin(cycleAngle) * 38,
    );
    this.sunLight.target.position.set(this.camX, 0, this.camZ);
    this.sunLight.target.updateMatrixWorld();

    // Warm sodium-ochre twilight sun -> eerie ion-indigo moon + storm dimming & lightning flash
    const stormDim = 1 - (1 - weatherCfg.lightDimFactor) * wInt;
    this.colorTmpA.setHex(0x3e629c);
    this.colorTmpB.setHex(0xffdda8);
    this.sunLight.color.copy(this.colorTmpA).lerp(this.colorTmpB, d);
    this.sunLight.intensity = (0.58 + d * 1.65) * stormDim + flash * 2.4;

    // Counter-rim light shifts from warm industrial ochre by day to eerie Tiberian emerald-ion rim by night
    this.colorTmpA.setHex(0x22c55e);
    this.colorTmpB.setHex(0xd97736);
    this.rimLight.color.copy(this.colorTmpA).lerp(this.colorTmpB, d);
    this.rimLight.intensity = (0.36 + d * 0.24) * stormDim;

    // Overcast atmospheric hemisphere ambient fill + scalable PBR IBL intensity
    const scalEnv = resolveWorldScalabilityProfile(this.settings, this.isSoftwareGl);
    this.hemiLight.intensity = (0.36 + d * 0.72) * stormDim + flash * 1.05;
    this.scene.environmentIntensity = (0.56 + d * 0.36) * stormDim * scalEnv.envIntensityBoost;

    // Volumetric Atmospheric Scattering & Sun-Shaft Haze Layer
    const hazeColor =
      wInt > 0.08 && weather.type !== WeatherType.Clear
        ? weatherCfg.accentHex
        : d > 0.45
          ? biome.fogDayHex
          : biome.neonPrimaryHex;
    this.atmosphereRig?.update(
      this.camX,
      this.camZ,
      hazeColor,
      d,
      wInt,
      this.settings.volumetricAtmosphereEnabled && !this.isSoftwareGl,
    );

    // Dynamic ambient glow point light hovering above focused zone (tints to weather accent during storms)
    this.focusNeonLight.position.set(this.camX, 8.5, this.camZ);
    this.colorTmpA.set(biome.neonPrimaryHex);
    if (wInt > 0.05 && weather.type !== WeatherType.Clear) {
      this.colorTmpB.set(weatherCfg.accentHex);
      this.colorTmpA.lerp(this.colorTmpB, wInt * 0.65);
    }
    this.focusNeonLight.color.copy(this.colorTmpA);
    this.focusNeonLight.intensity = 0.22 + (1 - d) * 0.78 + wInt * 0.35 + flash * 1.35;
  }

  // ==================== CAMERA & INTERACTIVE OVERLAYS ====================

  private updateCameraAndControls(dt: number): void {
    const map = this.sim.getMap();
    let moveRight = 0;
    let moveDown = 0;

    if (this.keysDown.has('KeyW') || this.keysDown.has('ArrowUp')) moveDown -= 1;
    if (this.keysDown.has('KeyS') || this.keysDown.has('ArrowDown')) moveDown += 1;
    if (this.keysDown.has('KeyA') || this.keysDown.has('ArrowLeft')) moveRight -= 1;
    if (this.keysDown.has('KeyD') || this.keysDown.has('ArrowRight')) moveRight += 1;

    // Subtle edge scroll when pointer is near viewport rim (only when enabled in GameSettings)
    if (
      this.settings.edgeScroll &&
      this.pointerInside &&
      !this.isDraggingBox &&
      !this.isPanningCamera
    ) {
      const rect = this.renderer.domElement.getBoundingClientRect();
      const edge = 20;
      if (this.pointerScreenX < edge) moveRight -= 0.75;
      else if (this.pointerScreenX > rect.width - edge) moveRight += 0.75;
      if (this.pointerScreenY < edge) moveDown -= 0.75;
      else if (this.pointerScreenY > rect.height - edge) moveDown += 0.75;
    }

    if (moveRight !== 0 || moveDown !== 0) {
      const len = Math.hypot(moveRight, moveDown);
      const panSpeed = ((22 * this.settings.cameraPanSpeed) / this.zoom) * dt;
      const nr = (moveRight / len) * panSpeed;
      const nd = (moveDown / len) * panSpeed;
      // Screen-aligned isometric ground basis: Right = (+1, -1)/sqrt2, Down = (+1, +1)/sqrt2
      const invSqrt2 = Math.SQRT1_2;
      this.camX += (nr + nd) * invSqrt2;
      this.camZ += (-nr + nd) * invSqrt2;
    }

    this.camX = Math.max(0, Math.min(map.cols, this.camX));
    this.camZ = Math.max(0, Math.min(map.rows, this.camZ));
    this.zoom += (this.targetZoom - this.zoom) * Math.min(1, dt * 12);
    if (this.cameraShake > 0.002) {
      this.cameraShakeTime += dt * 46;
      this.cameraShake = Math.max(0, this.cameraShake - dt * 1.45);
    } else {
      this.cameraShake = 0;
    }

    this.applyCameraTransform();

    this.viewportEmitAccum += dt;
    if (this.viewportEmitAccum >= 0.12) {
      this.viewportEmitAccum = 0;
      this.emitViewport();
    }
  }

  private applyCameraTransform(): void {
    this.camera.zoom = this.zoom;
    this.camera.updateProjectionMatrix();
    const shakeX = this.cameraShake > 0 ? Math.sin(this.cameraShakeTime * 1.3) * this.cameraShake : 0;
    const shakeZ = this.cameraShake > 0 ? Math.cos(this.cameraShakeTime * 1.7) * this.cameraShake : 0;
    this.camera.position.set(
      this.camX + CAM_DIST + shakeX,
      CAM_DIST * 0.92 + Math.abs(shakeX) * 0.35,
      this.camZ + CAM_DIST + shakeZ,
    );
    this.camera.lookAt(this.camX + shakeX * 0.45, 0, this.camZ + shakeZ * 0.45);
  }

  private emitViewport(force = false): void {
    if (!this.onViewportChange) return;
    const width = Math.max(1, this.container.clientWidth);
    const height = Math.max(1, this.container.clientHeight);
    const camKey = `${this.camX.toFixed(2)}|${this.camZ.toFixed(2)}|${this.zoom.toFixed(3)}|${width}x${height}`;
    if (!force && camKey === this.lastEmittedCamKey) return;
    this.lastEmittedCamKey = camKey;
    const aspect = width / height;
    const halfH = (BASE_FRUSTUM_HEIGHT * 0.5) / this.zoom;
    this.onViewportChange({
      centerCol: this.camX,
      centerRow: this.camZ,
      halfWidthTiles: halfH * aspect * 1.15,
      halfHeightTiles: halfH * 1.15,
      zoom: this.zoom,
    });
  }

  private updateFx(dt: number): void {
    // Hard cap active transient FX meshes during massive clashes to keep frame times flat
    const MAX_ACTIVE_FX = 160;
    while (this.activeFx.length > MAX_ACTIVE_FX) {
      const oldest = this.activeFx.shift();
      if (oldest) {
        this.fxGroup.remove(oldest.mesh);
        this.disposeHierarchy(oldest.mesh);
      }
    }

    for (let i = this.activeFx.length - 1; i >= 0; i--) {
      const fx = this.activeFx[i];
      fx.age += dt;
      const t = fx.age / fx.lifetime;
      if (t >= 1) {
        this.fxGroup.remove(fx.mesh);
        this.disposeHierarchy(fx.mesh);
        this.activeFx.splice(i, 1);
        continue;
      }

      if (fx.kind === 'ring' || fx.kind === 'pulse_marker') {
        const s = 0.25 + t * fx.maxScale;
        fx.mesh.scale.set(s, s, s);
        const mat = (fx.mesh as THREE.Mesh).material as THREE.MeshBasicMaterial;
        mat.opacity = (1 - t) * 0.9;
      } else if (fx.kind === 'beam' || fx.kind === 'ion_pillar') {
        const mat = (fx.mesh as THREE.Mesh).material as THREE.MeshBasicMaterial;
        mat.opacity = (1 - t) * 0.92;
      }
    }
  }

  private updatePlacementAndReticle(hoveredTile: TileCoord | null): void {
    const targetingActive =
      this.superweaponMode || this.radarTargetMode || this.abilityTargetId !== null;
    if (targetingActive && hoveredTile) {
      let targetRadius = 6.2;
      let targetColor = 0xff5a1f;
      if (this.superweaponMode) {
        const facId = this.sim.getTeamInfo(PLAYER_TEAM).factionId;
        const nukeSpec = FACTION_NUCLEAR_WEAPONS[facId];
        targetRadius = nukeSpec.blastRadius;
        targetColor = nukeSpec.accentColorNum;
      } else if (this.radarTargetMode) {
        targetRadius = 18;
        targetColor = 0x34d399;
      } else if (this.abilityTargetId) {
        const abSpec = TACTICAL_ABILITY_MAP[this.abilityTargetId];
        if (abSpec) {
          targetRadius = abSpec.radius;
          targetColor = abSpec.accentColorNum;
        }
      }
      this.superweaponReticle.visible = true;
      this.superweaponReticle.position.set(hoveredTile.col + 0.5, 0.14, hoveredTile.row + 0.5);
      (this.superweaponReticle.material as THREE.MeshBasicMaterial).color.setHex(targetColor);
      const pulse = targetRadius * (1 + Math.sin(performance.now() * 0.008) * 0.04);
      this.superweaponReticle.scale.set(pulse, pulse, 1);
    } else if (!targetingActive) {
      this.superweaponReticle.visible = false;
    }

    if (this.repairMode) {
      let validTarget = false;
      if (hoveredTile) {
        const hoveredUnit = this.findUnitNearWorld(this.hitVec.x, this.hitVec.z, 'player');
        if (
          hoveredUnit &&
          isRepairableVehicleClass(hoveredUnit.classId) &&
          (hoveredUnit.hp < hoveredUnit.maxHp - 0.5 || hoveredUnit.isRepairing)
        ) {
          validTarget = true;
          const r = UNIT_TEMPLATES[hoveredUnit.classId].radius * 1.7;
          this.repairReticle.visible = true;
          this.repairReticle.position.set(hoveredUnit.col + 0.5, 0.13, hoveredUnit.row + 0.5);
          this.repairReticle.scale.set(r, r, 1);
          (this.repairReticle.material as THREE.MeshBasicMaterial).color.setHex(
            hoveredUnit.isRepairing ? 0xfbbf24 : 0x39ff88,
          );
        } else {
          const hoveredBld = this.findBuildingAtTile(hoveredTile.col, hoveredTile.row, 'player');
          if (
            hoveredBld &&
            hoveredBld.isComplete &&
            (hoveredBld.hp < hoveredBld.maxHp - 0.5 || hoveredBld.isRepairing)
          ) {
            validTarget = true;
            const r = Math.max(hoveredBld.widthTiles, hoveredBld.heightTiles) * 0.78;
            this.repairReticle.visible = true;
            this.repairReticle.position.set(
              hoveredBld.col + hoveredBld.widthTiles * 0.5,
              0.13,
              hoveredBld.row + hoveredBld.heightTiles * 0.5,
            );
            this.repairReticle.scale.set(r, r, 1);
            (this.repairReticle.material as THREE.MeshBasicMaterial).color.setHex(
              hoveredBld.isRepairing ? 0xfbbf24 : 0x39ff88,
            );
          } else {
            this.repairReticle.visible = false;
          }
        }
      } else {
        this.repairReticle.visible = false;
      }
      this.renderer.domElement.style.cursor = validTarget
        ? REPAIR_CURSOR_READY
        : REPAIR_CURSOR_IDLE;
    } else {
      this.repairReticle.visible = false;
    }

    if (!this.placementMode || !hoveredTile) {
      this.placementGhostGroup.visible = false;
      this.placementRangeRing.visible = false;
      for (const m of this.placementTileMeshes) m.visible = false;
      for (const m of this.wallDragGhostPool) m.visible = false;
      if (this.wallDragLabelEl) this.wallDragLabelEl.style.display = 'none';
      return;
    }

    const tpl = BUILDING_TEMPLATES[this.placementMode];

    // Live multi-segment 3D wall strip preview when dragging a wall line
    if (tpl.isWall && this.isDraggingWallLine && this.wallDragStartTile) {
      this.placementGhostGroup.visible = false;
      this.placementRangeRing.visible = false;
      const endTile = this.wallDragEndTile ?? hoveredTile;
      const lineVal = this.sim.validateWallLine(this.wallDragStartTile, endTile, PLAYER_TEAM);

      lineVal.tiles.forEach((seg, idx) => {
        const tileMesh = this.placementTileMeshes[idx];
        if (tileMesh) {
          tileMesh.visible = true;
          tileMesh.position.set(seg.col + 0.5, 0.07, seg.row + 0.5);
          (tileMesh.material as THREE.MeshBasicMaterial).color.setHex(
            seg.ok ? 0x39ff88 : 0xf43f5e,
          );
        }
        const ghostMesh = this.wallDragGhostPool[idx];
        if (ghostMesh) {
          ghostMesh.visible = true;
          ghostMesh.position.set(seg.col + 0.5, 0.44, seg.row + 0.5);
          ghostMesh.rotation.y = (seg.rotation * Math.PI) / 2;
          const gMat = ghostMesh.material as THREE.MeshStandardMaterial;
          gMat.color.setHex(seg.ok ? 0x39ff88 : 0xf43f5e);
          gMat.emissive.setHex(seg.ok ? 0x16a34a : 0xbe123c);
        }
      });

      for (let i = lineVal.tiles.length; i < this.placementTileMeshes.length; i++) {
        this.placementTileMeshes[i].visible = false;
      }
      for (let i = lineVal.tiles.length; i < this.wallDragGhostPool.length; i++) {
        this.wallDragGhostPool[i].visible = false;
      }

      if (this.wallDragLabelEl) {
        this.wallDragLabelEl.style.display = 'block';
        this.wallDragLabelEl.style.left = `${Math.max(12, this.pointerScreenX + 16)}px`;
        this.wallDragLabelEl.style.top = `${Math.max(12, this.pointerScreenY - 34)}px`;
        this.wallDragLabelEl.style.borderColor =
          lineVal.validCount > 0 ? 'rgba(57, 255, 136, 0.8)' : 'rgba(244, 63, 94, 0.85)';
        this.wallDragLabelEl.textContent =
          lineVal.validCount > 0
            ? `แนวกำแพง ${lineVal.validCount} ช่อง · ${lineVal.totalCredits.toLocaleString()} เครดิต${lineVal.validCount >= 3 ? ' (ทำประตูอัตโนมัติ 3 ช่องได้)' : ''}`
            : lineVal.reason ?? 'ไม่สามารถสร้างกำแพงตรงนี้ได้';
      }
      return;
    }

    // Standard single-structure placement preview
    for (const m of this.wallDragGhostPool) m.visible = false;
    if (this.wallDragLabelEl) this.wallDragLabelEl.style.display = 'none';

    const validation = this.sim.validateBuildingPlacement(
      this.placementMode,
      hoveredTile.col,
      hoveredTile.row,
      PLAYER_TEAM,
    );

    const cx = hoveredTile.col + tpl.widthTiles * 0.5;
    const cz = hoveredTile.row + tpl.heightTiles * 0.5;
    this.placementGhostGroup.visible = true;
    this.placementGhostGroup.position.set(cx, 0, cz);
    this.placementGhostGroup.rotation.y = (this.placementRotation * Math.PI) / 2;

    validation.tiles.forEach((tileInfo, idx) => {
      const m = this.placementTileMeshes[idx];
      if (!m) return;
      m.visible = true;
      m.position.set(tileInfo.col + 0.5, 0.07, tileInfo.row + 0.5);
      (m.material as THREE.MeshBasicMaterial).color.setHex(
        tileInfo.ok && validation.valid ? 0x39ff88 : 0xf43f5e,
      );
    });
    for (let i = validation.tiles.length; i < this.placementTileMeshes.length; i++) {
      this.placementTileMeshes[i].visible = false;
    }

    if (tpl.attackRange > 0) {
      this.placementRangeRing.visible = true;
      this.placementRangeRing.position.set(cx, 0.08, cz);
      this.placementRangeRing.scale.set(tpl.attackRange, tpl.attackRange, 1);
    } else {
      this.placementRangeRing.visible = false;
    }
  }

  // ==================== RAYCASTING & INPUT EVENTS ====================

  private screenToTile(clientX: number, clientY: number): TileCoord | null {
    const rect = this.renderer.domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    this.ndcVec.set(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1,
    );
    this.raycaster.setFromCamera(this.ndcVec, this.camera);
    const hit = this.raycaster.ray.intersectPlane(this.groundPlaneMath, this.hitVec);
    if (!hit) return null;
    const map = this.sim.getMap();
    const col = Math.floor(this.hitVec.x);
    const row = Math.floor(this.hitVec.z);
    if (col < 0 || row < 0 || col >= map.cols || row >= map.rows) return null;
    return { col, row };
  }

  private findUnitNearWorld(worldX: number, worldZ: number, teamFilter?: 'player' | 'enemy'): UnitState | null {
    let best: UnitState | null = null;
    let bestDist = 0.85;
    for (const u of this.sim.getUnits()) {
      if (teamFilter === 'player' && u.team !== PLAYER_TEAM) continue;
      if (teamFilter === 'enemy' && u.team === PLAYER_TEAM) continue;
      if (u.team !== PLAYER_TEAM && !this.sim.isTileVisibleToPlayer(u.col, u.row)) continue;
      const d = Math.hypot(u.col + 0.5 - worldX, u.row + 0.5 - worldZ);
      if (d < bestDist) {
        bestDist = d;
        best = u;
      }
    }
    return best;
  }

  private findBuildingAtTile(col: number, row: number, teamFilter?: 'player' | 'enemy'): BuildingState | null {
    for (const b of this.sim.getBuildings()) {
      if (teamFilter === 'player' && b.team !== PLAYER_TEAM) continue;
      if (teamFilter === 'enemy' && b.team === PLAYER_TEAM) continue;
      if (
        col >= b.col &&
        col < b.col + b.widthTiles &&
        row >= b.row &&
        row < b.row + b.heightTiles
      ) {
        return b;
      }
    }
    return null;
  }

  private bindEvents(): void {
    const el = this.renderer.domElement;

    el.addEventListener('contextmenu', this.handleContextMenu);
    el.addEventListener('pointerdown', this.handlePointerDown);
    window.addEventListener('pointermove', this.handlePointerMove);
    window.addEventListener('pointerup', this.handlePointerUp);
    window.addEventListener('pointercancel', this.handlePointerCancel);
    el.addEventListener('pointerenter', this.handlePointerEnter);
    el.addEventListener('pointerleave', this.handlePointerLeave);
    el.addEventListener('wheel', this.handleWheel, { passive: false });
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('blur', this.handleWindowBlur);
    document.addEventListener('visibilitychange', this.handleVisibilityChange);
    el.addEventListener('webglcontextlost', this.handleContextLost, false);
    el.addEventListener('webglcontextrestored', this.handleContextRestored, false);

    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(this.container);
  }

  setTouchSelectBoxMode(active: boolean): void {
    this.touchSelectBoxMode = active;
    if (active) {
      this.cancelWallLineDrag();
      this.placementMode = null;
      this.superweaponMode = false;
      this.repairMode = false;
    }
    this.onTouchSelectBoxChanged?.(active);
  }

  private readonly handlePointerCancel = (e: PointerEvent) => {
    if (e.pointerType === 'touch') {
      this.activeTouches.delete(e.pointerId);
      if (this.touchPrimaryId === e.pointerId) {
        this.touchPrimaryId = null;
        this.isPanningCamera = false;
        this.isDraggingBox = false;
        this.cancelWallLineDrag();
        if (this.marqueeEl) this.marqueeEl.style.display = 'none';
      }
      if (this.activeTouches.size < 2) {
        this.pinchLastDist = 0;
      }
    }
  };

  private readonly handleWindowBlur = () => {
    this.keysDown.clear();
    this.activeTouches.clear();
    this.touchPrimaryId = null;
    this.pinchLastDist = 0;
    this.isPanningCamera = false;
    this.isDraggingBox = false;
    this.cancelWallLineDrag();
    this.pointerInside = false;
    if (this.marqueeEl) this.marqueeEl.style.display = 'none';
  };

  private readonly handleVisibilityChange = () => {
    if (document.hidden) {
      this.handleWindowBlur();
    } else {
      this.lastTimeMs = performance.now();
    }
  };

  private readonly handleContextLost = (e: Event) => {
    e.preventDefault();
    this.contextLost = true;
  };

  private readonly handleContextRestored = () => {
    this.contextLost = false;
    this.lastTimeMs = performance.now();
    if (this.tileColorTexture) this.tileColorTexture.needsUpdate = true;
    if (this.fogTexture) this.fogTexture.needsUpdate = true;
  };

  private readonly handleContextMenu = (e: MouseEvent) => {
    e.preventDefault();
  };

  private readonly handlePointerEnter = () => {
    this.pointerInside = true;
  };

  private readonly handlePointerLeave = () => {
    this.pointerInside = false;
    this.hoveredUnitId = null;
    this.hoveredBuildingId = null;
  };

  private readonly handleWheel = (e: WheelEvent) => {
    e.preventDefault();
    const step = 0.1 * this.settings.zoomSensitivity;
    const factor = e.deltaY > 0 ? Math.max(0.75, 1 - step) : Math.min(1.3, 1 + step);
    this.targetZoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, this.targetZoom * factor));
  };

  private readonly handlePointerDown = (e: PointerEvent) => {
    const rect = this.renderer.domElement.getBoundingClientRect();
    const localX = e.clientX - rect.left;
    const localY = e.clientY - rect.top;

    // ── TOUCH INPUT (MOBILE LANDSCAPE RTS) ──────────────────────────────────
    if (e.pointerType === 'touch') {
      this.activeTouches.set(e.pointerId, { x: e.clientX, y: e.clientY });

      // Two-finger pinch-to-zoom + 2-finger pan
      if (this.activeTouches.size >= 2) {
        const pts = Array.from(this.activeTouches.values());
        this.pinchLastDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
        this.pinchLastMidX = (pts[0].x + pts[1].x) * 0.5;
        this.pinchLastMidY = (pts[0].y + pts[1].y) * 0.5;
        this.isDraggingBox = false;
        this.isPanningCamera = false;
        this.cancelWallLineDrag();
        this.touchMoved = true;
        if (this.marqueeEl) this.marqueeEl.style.display = 'none';
        return;
      }

      // Single-finger touch start
      this.touchPrimaryId = e.pointerId;
      this.touchStartX = e.clientX;
      this.touchStartY = e.clientY;
      this.touchMoved = false;
      this.panLastX = e.clientX;
      this.panLastY = e.clientY;

      const tile = this.screenToTile(e.clientX, e.clientY);
      if (tile) {
        this.sim.setHoveredTile(tile);
        if (this.placementMode && BUILDING_TEMPLATES[this.placementMode].isWall) {
          this.isDraggingWallLine = true;
          this.wallDragStartTile = tile;
          this.wallDragEndTile = tile;
          this.pointerScreenX = localX;
          this.pointerScreenY = localY;
        }
        this.updatePlacementAndReticle(tile);
      }

      if (this.touchSelectBoxMode && !this.isDraggingWallLine) {
        this.isDraggingBox = true;
        this.dragStartX = localX;
        this.dragStartY = localY;
      }
      return;
    }

    // Middle mouse or Space+Left pan
    if (e.button === 1 || (e.button === 0 && this.keysDown.has('Space'))) {
      this.isPanningCamera = true;
      this.panLastX = e.clientX;
      this.panLastY = e.clientY;
      return;
    }

    const tile = this.screenToTile(e.clientX, e.clientY);

    // Right click: cancel build/superweapon OR issue Move/Attack order
    if (e.button === 2) {
      if (this.placementMode) {
        this.setPlacementMode(null);
        this.onPlacementFinished?.();
        return;
      }
      if (this.superweaponMode) {
        this.setSuperweaponMode(false);
        return;
      }
      if (this.abilityTargetId) {
        this.setAbilityTargetMode(null);
        return;
      }
      if (this.attackMoveMode) {
        this.setAttackMoveMode(false);
        return;
      }
      if (this.repairMode) {
        this.setRepairMode(false);
        return;
      }
      if (!tile) return;

      const enemyUnit = this.findUnitNearWorld(this.hitVec.x, this.hitVec.z, 'enemy');
      if (enemyUnit) {
        this.sim.orderSelectedUnitsAttackEntity(enemyUnit.id);
        return;
      }
      const enemyBuilding = this.findBuildingAtTile(tile.col, tile.row, 'enemy');
      if (enemyBuilding && this.sim.isTileExploredByPlayer(tile.col, tile.row)) {
        this.sim.orderSelectedUnitsAttackEntity(enemyBuilding.id);
        return;
      }
      this.sim.orderSelectedUnitsMove(tile, e.shiftKey);
      return;
    }

    if (e.button !== 0) return;

    // Left click in Nuclear Weapon Targeting Mode (triggers confirmation modal when wired)
    if (this.superweaponMode && tile) {
      if (this.onSuperweaponTargetPicked) {
        this.setSuperweaponMode(false);
        this.onSuperweaponTargetPicked(tile);
      } else if (this.sim.fireSuperweapon(tile, PLAYER_TEAM)) {
        this.setSuperweaponMode(false);
        this.onSuperweaponFired?.();
      }
      return;
    }

    // Left click in Tactical Radar Targeting Mode
    if (this.radarTargetMode && tile) {
      if (this.sim.activateTacticalRadar(tile, PLAYER_TEAM)) {
        this.spawnOrderPulseFx(tile.col + 0.5, tile.row + 0.5, 0x34d399);
        this.setRadarTargetMode(false);
      } else {
        this.sound.playInvalid();
      }
      return;
    }

    // Left click in Special Ability / Map Control Targeting Mode
    if (this.abilityTargetId && tile) {
      if (this.sim.castTacticalAbility(this.abilityTargetId, tile, PLAYER_TEAM)) {
        this.setAbilityTargetMode(null);
      }
      return;
    }

    // Left click in Building Placement Mode
    if (this.placementMode && tile) {
      if (BUILDING_TEMPLATES[this.placementMode].isWall) {
        // Begin click-and-drag wall strip placement (releasing mouse commits the full line!)
        this.isDraggingWallLine = true;
        this.wallDragStartTile = tile;
        this.wallDragEndTile = tile;
        this.pointerScreenX = localX;
        this.pointerScreenY = localY;
        this.updatePlacementAndReticle(tile);
        return;
      }

      const placed = this.sim.placeBuilding(
        this.placementMode,
        tile.col,
        tile.row,
        this.placementRotation,
        PLAYER_TEAM,
      );
      if (placed) {
        if (!e.shiftKey) {
          this.setPlacementMode(null);
          this.onPlacementFinished?.();
        }
      } else {
        this.sound.playInvalid();
      }
      return;
    }

    // Left click in Repair Cursor Mode (stays active so player can click multiple damaged assets; right-click or ESC exits)
    if (this.repairMode && tile) {
      const playerUnit = this.findUnitNearWorld(this.hitVec.x, this.hitVec.z, 'player');
      if (playerUnit) {
        const res = this.sim.toggleRepairUnit(playerUnit.id, PLAYER_TEAM);
        if (!res.ok) this.sound.playInvalid();
        return;
      }
      const playerBuilding = this.findBuildingAtTile(tile.col, tile.row, 'player');
      if (playerBuilding) {
        const res = this.sim.toggleRepairBuilding(playerBuilding.id, PLAYER_TEAM);
        if (!res.ok) this.sound.playInvalid();
        return;
      }
      this.sound.playInvalid();
      return;
    }

    // Left click in Attack-Move Mode
    if (this.attackMoveMode && tile) {
      this.sim.orderSelectedUnitsAttackMove(tile);
      this.setAttackMoveMode(false);
      return;
    }

    // Start marquee selection / single click
    this.isDraggingBox = true;
    this.dragStartX = localX;
    this.dragStartY = localY;
  };

  private readonly handlePointerMove = (e: PointerEvent) => {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointerScreenX = e.clientX - rect.left;
    this.pointerScreenY = e.clientY - rect.top;

    // ── TOUCH MOVE (PINCH ZOOM + 1-FINGER PAN / BOX SELECT) ─────────────────
    if (e.pointerType === 'touch') {
      if (!this.activeTouches.has(e.pointerId)) return;
      this.activeTouches.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (this.activeTouches.size >= 2) {
        const pts = Array.from(this.activeTouches.values());
        const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
        const midX = (pts[0].x + pts[1].x) * 0.5;
        const midY = (pts[0].y + pts[1].y) * 0.5;
        if (this.pinchLastDist > 8 && dist > 8) {
          const ratio = dist / this.pinchLastDist;
          this.targetZoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, this.targetZoom * ratio));
        }
        const dx = midX - this.pinchLastMidX;
        const dy = midY - this.pinchLastMidY;
        const unitsPerPx = BASE_FRUSTUM_HEIGHT / (Math.max(1, rect.height) * this.zoom);
        const nr = -dx * unitsPerPx * 1.1;
        const nd = -dy * unitsPerPx * 1.35;
        this.camX += (nr + nd) * Math.SQRT1_2;
        this.camZ += (-nr + nd) * Math.SQRT1_2;

        this.pinchLastDist = dist;
        this.pinchLastMidX = midX;
        this.pinchLastMidY = midY;
        return;
      }

      if (this.touchPrimaryId !== e.pointerId) return;

      // 1-finger touch drag in Wall Placement Mode draws out a continuous wall strip!
      if (this.isDraggingWallLine && this.placementMode && BUILDING_TEMPLATES[this.placementMode].isWall) {
        const tile = this.screenToTile(e.clientX, e.clientY);
        if (tile) {
          this.wallDragEndTile = tile;
          this.sim.setHoveredTile(tile);
          this.updatePlacementAndReticle(tile);
        }
        return;
      }

      if (this.touchSelectBoxMode && this.isDraggingBox) {
        const x = Math.min(this.dragStartX, this.pointerScreenX);
        const y = Math.min(this.dragStartY, this.pointerScreenY);
        const w = Math.abs(this.pointerScreenX - this.dragStartX);
        const h = Math.abs(this.pointerScreenY - this.dragStartY);
        if (w > 8 || h > 8) {
          this.touchMoved = true;
          this.marqueeEl.style.display = 'block';
          this.marqueeEl.style.left = `${x}px`;
          this.marqueeEl.style.top = `${y}px`;
          this.marqueeEl.style.width = `${w}px`;
          this.marqueeEl.style.height = `${h}px`;
        }
        return;
      }

      const totalDist = Math.hypot(e.clientX - this.touchStartX, e.clientY - this.touchStartY);
      if (totalDist > 10) {
        this.touchMoved = true;
        const dx = e.clientX - this.panLastX;
        const dy = e.clientY - this.panLastY;
        const unitsPerPx = BASE_FRUSTUM_HEIGHT / (Math.max(1, rect.height) * this.zoom);
        const nr = -dx * unitsPerPx * 1.15;
        const nd = -dy * unitsPerPx * 1.45;
        this.camX += (nr + nd) * Math.SQRT1_2;
        this.camZ += (-nr + nd) * Math.SQRT1_2;
      }
      this.panLastX = e.clientX;
      this.panLastY = e.clientY;
      return;
    }

    if (this.isPanningCamera) {
      const dx = e.clientX - this.panLastX;
      const dy = e.clientY - this.panLastY;
      this.panLastX = e.clientX;
      this.panLastY = e.clientY;
      const unitsPerPx = BASE_FRUSTUM_HEIGHT / (Math.max(1, rect.height) * this.zoom);
      const nr = -dx * unitsPerPx * 1.15;
      const nd = -dy * unitsPerPx * 1.45;
      this.camX += (nr + nd) * Math.SQRT1_2;
      this.camZ += (-nr + nd) * Math.SQRT1_2;
      return;
    }

    if (this.isDraggingWallLine && this.placementMode && BUILDING_TEMPLATES[this.placementMode].isWall) {
      const tile = this.screenToTile(e.clientX, e.clientY);
      if (tile) {
        this.wallDragEndTile = tile;
        this.sim.setHoveredTile(tile);
        this.updatePlacementAndReticle(tile);
      }
      return;
    }

    if (this.isDraggingBox) {
      const x = Math.min(this.dragStartX, this.pointerScreenX);
      const y = Math.min(this.dragStartY, this.pointerScreenY);
      const w = Math.abs(this.pointerScreenX - this.dragStartX);
      const h = Math.abs(this.pointerScreenY - this.dragStartY);
      if (w > 6 || h > 6) {
        this.marqueeEl.style.display = 'block';
        this.marqueeEl.style.left = `${x}px`;
        this.marqueeEl.style.top = `${y}px`;
        this.marqueeEl.style.width = `${w}px`;
        this.marqueeEl.style.height = `${h}px`;
      }
      return;
    }

    const tile = this.screenToTile(e.clientX, e.clientY);
    this.sim.setHoveredTile(tile);
    if (tile) {
      const hoverUnit = this.findUnitNearWorld(this.hitVec.x, this.hitVec.z);
      if (hoverUnit) {
        this.hoveredUnitId = hoverUnit.id;
        this.hoveredBuildingId = null;
      } else {
        this.hoveredUnitId = null;
        const hoverBld = this.findBuildingAtTile(tile.col, tile.row);
        if (
          hoverBld &&
          (hoverBld.team === PLAYER_TEAM ||
            this.sim.isTileExploredByPlayer(
              Math.floor(hoverBld.col + hoverBld.widthTiles * 0.5),
              Math.floor(hoverBld.row + hoverBld.heightTiles * 0.5),
            ))
        ) {
          this.hoveredBuildingId = hoverBld.id;
        } else {
          this.hoveredBuildingId = null;
        }
      }
    } else {
      this.hoveredUnitId = null;
      this.hoveredBuildingId = null;
    }
    this.updatePlacementAndReticle(tile);
  };

  private readonly handlePointerUp = (e: PointerEvent) => {
    // ── TOUCH RELEASE (TAP SELECT / TAP MOVE / TAP ATTACK / BOX SELECT) ─────
    if (e.pointerType === 'touch') {
      const wasPrimary = this.touchPrimaryId === e.pointerId;
      this.activeTouches.delete(e.pointerId);
      if (this.activeTouches.size < 2) {
        this.pinchLastDist = 0;
      }
      if (!wasPrimary) return;
      this.touchPrimaryId = null;

      // Finish Touch Wall-Line Drag Placement
      if (this.isDraggingWallLine && this.wallDragStartTile) {
        const start = this.wallDragStartTile;
        const end = this.wallDragEndTile ?? this.screenToTile(e.clientX, e.clientY) ?? start;
        this.cancelWallLineDrag();
        const placed = this.sim.placeWallLine(start, end, this.placementRotation, PLAYER_TEAM);
        if (placed.length > 0) {
          this.setPlacementMode(null);
          this.onPlacementFinished?.();
        } else {
          this.sound.playInvalid();
        }
        return;
      }

      const rect = this.renderer.domElement.getBoundingClientRect();

      // Finish Touch Box Selection
      if (this.touchSelectBoxMode && this.isDraggingBox) {
        this.isDraggingBox = false;
        this.marqueeEl.style.display = 'none';
        const endX = e.clientX - rect.left;
        const endY = e.clientY - rect.top;
        if (Math.hypot(endX - this.dragStartX, endY - this.dragStartY) > 10) {
          const minX = Math.min(this.dragStartX, endX);
          const maxX = Math.max(this.dragStartX, endX);
          const minY = Math.min(this.dragStartY, endY);
          const maxY = Math.max(this.dragStartY, endY);

          const selectedIds: string[] = [];
          for (const u of this.sim.getUnitsForTeam(PLAYER_TEAM)) {
            this.projVec.set(u.col + 0.5, 0.4, u.row + 0.5).project(this.camera);
            const sx = (this.projVec.x * 0.5 + 0.5) * rect.width;
            const sy = (-this.projVec.y * 0.5 + 0.5) * rect.height;
            if (sx >= minX && sx <= maxX && sy >= minY && sy <= maxY) {
              selectedIds.push(u.id);
            }
          }
          this.sim.selectUnits(selectedIds, false);
          if (selectedIds.length > 0) this.sound.playSelect();
          // Auto-exit box-select mode so next tap immediately issues Move/Attack!
          this.setTouchSelectBoxMode(false);
          return;
        }
      }

      if (this.touchMoved) return;

      const tile = this.screenToTile(e.clientX, e.clientY);
      if (!tile) return;

      if (this.superweaponMode) {
        if (this.sim.fireSuperweapon(tile, PLAYER_TEAM)) {
          this.setSuperweaponMode(false);
          this.onSuperweaponFired?.();
        }
        return;
      }

      if (this.abilityTargetId) {
        if (this.sim.castTacticalAbility(this.abilityTargetId, tile, PLAYER_TEAM)) {
          this.setAbilityTargetMode(null);
        }
        return;
      }

      if (this.placementMode) {
        const placed = this.sim.placeBuilding(
          this.placementMode,
          tile.col,
          tile.row,
          this.placementRotation,
          PLAYER_TEAM,
        );
        if (placed) {
          this.setPlacementMode(null);
          this.onPlacementFinished?.();
        } else {
          this.sound.playInvalid();
        }
        return;
      }

      if (this.repairMode) {
        const playerUnit = this.findUnitNearWorld(this.hitVec.x, this.hitVec.z, 'player');
        if (playerUnit) {
          const res = this.sim.toggleRepairUnit(playerUnit.id, PLAYER_TEAM);
          if (!res.ok) this.sound.playInvalid();
          return;
        }
        const playerBuilding = this.findBuildingAtTile(tile.col, tile.row, 'player');
        if (playerBuilding) {
          const res = this.sim.toggleRepairBuilding(playerBuilding.id, PLAYER_TEAM);
          if (!res.ok) this.sound.playInvalid();
          return;
        }
        this.sound.playInvalid();
        return;
      }

      if (this.attackMoveMode) {
        this.sim.orderSelectedUnitsAttackMove(tile);
        this.setAttackMoveMode(false);
        return;
      }

      // Smart 1-finger RTS tap:
      // 1) Tap friendly unit -> select (double-tap selects all of same class)
      const friendlyUnit = this.findUnitNearWorld(this.hitVec.x, this.hitVec.z, 'player');
      if (friendlyUnit) {
        const now = performance.now();
        if (this.lastClickedUnitId === friendlyUnit.id && now - this.lastClickTime < 380) {
          this.sim.selectAllUnitsByClass(friendlyUnit.classId);
        } else {
          this.sim.selectUnits([friendlyUnit.id], false);
        }
        this.lastClickedUnitId = friendlyUnit.id;
        this.lastClickTime = now;
        this.sound.playSelect();
        return;
      }

      // 2) Tap friendly building -> select building
      const friendlyBuilding = this.findBuildingAtTile(tile.col, tile.row, 'player');
      if (friendlyBuilding) {
        this.sim.selectBuilding(friendlyBuilding.id);
        this.sound.playSelect();
        return;
      }

      // 3) If player has units selected -> tap enemy attacks, tap ground moves!
      if (this.sim.getSelectedUnitIds().length > 0) {
        const enemyUnit = this.findUnitNearWorld(this.hitVec.x, this.hitVec.z, 'enemy');
        if (enemyUnit) {
          this.sim.orderSelectedUnitsAttackEntity(enemyUnit.id);
          return;
        }
        const enemyBuilding = this.findBuildingAtTile(tile.col, tile.row, 'enemy');
        if (enemyBuilding && this.sim.isTileExploredByPlayer(tile.col, tile.row)) {
          this.sim.orderSelectedUnitsAttackEntity(enemyBuilding.id);
          return;
        }
        this.sim.orderSelectedUnitsMove(tile, false);
        return;
      }

      // 4) No friendly units selected -> tap enemy unit/building to inspect enemy profile & status
      const tappedEnemyUnit = this.findUnitNearWorld(this.hitVec.x, this.hitVec.z, 'enemy');
      if (tappedEnemyUnit) {
        this.sim.inspectEnemyUnit(tappedEnemyUnit.id);
        this.sound.playSelect();
        return;
      }
      const tappedEnemyBld = this.findBuildingAtTile(tile.col, tile.row, 'enemy');
      if (tappedEnemyBld && this.sim.isTileExploredByPlayer(tile.col, tile.row)) {
        this.sim.inspectEnemyBuilding(tappedEnemyBld.id);
        this.sound.playSelect();
        return;
      }

      this.sim.clearSelection();
      return;
    }

    if (this.isPanningCamera) {
      this.isPanningCamera = false;
      return;
    }

    // Commit Desktop Drag-to-Place Wall Line on Left Mouse Release
    if (this.isDraggingWallLine && this.wallDragStartTile) {
      const start = this.wallDragStartTile;
      const end = this.wallDragEndTile ?? this.screenToTile(e.clientX, e.clientY) ?? start;
      this.cancelWallLineDrag();
      const placed = this.sim.placeWallLine(start, end, this.placementRotation, PLAYER_TEAM);
      if (placed.length > 0) {
        if (!e.shiftKey) {
          this.setPlacementMode(null);
          this.onPlacementFinished?.();
        } else {
          const curTile = this.screenToTile(e.clientX, e.clientY);
          this.updatePlacementAndReticle(curTile);
        }
      } else {
        this.sound.playInvalid();
      }
      return;
    }

    if (!this.isDraggingBox) return;
    this.isDraggingBox = false;
    this.marqueeEl.style.display = 'none';

    const rect = this.renderer.domElement.getBoundingClientRect();
    const endX = e.clientX - rect.left;
    const endY = e.clientY - rect.top;
    const dist = Math.hypot(endX - this.dragStartX, endY - this.dragStartY);

    if (dist > 8) {
      // Marquee Box Multi-Unit Selection
      const minX = Math.min(this.dragStartX, endX);
      const maxX = Math.max(this.dragStartX, endX);
      const minY = Math.min(this.dragStartY, endY);
      const maxY = Math.max(this.dragStartY, endY);

      const selectedIds: string[] = [];
      for (const u of this.sim.getUnitsForTeam(PLAYER_TEAM)) {
        this.projVec.set(u.col + 0.5, 0.4, u.row + 0.5).project(this.camera);
        const sx = (this.projVec.x * 0.5 + 0.5) * rect.width;
        const sy = (-this.projVec.y * 0.5 + 0.5) * rect.height;
        if (sx >= minX && sx <= maxX && sy >= minY && sy <= maxY) {
          selectedIds.push(u.id);
        }
      }
      this.sim.selectUnits(selectedIds, e.shiftKey);
      if (selectedIds.length > 0) this.sound.playSelect();
      return;
    }

    // Single Click Pick (Unit or Building)
    const tile = this.screenToTile(e.clientX, e.clientY);
    if (!tile) return;

    const unit = this.findUnitNearWorld(this.hitVec.x, this.hitVec.z, 'player');
    if (unit) {
      const now = performance.now();
      if (this.lastClickedUnitId === unit.id && now - this.lastClickTime < 350) {
        this.sim.selectAllUnitsByClass(unit.classId);
      } else {
        this.sim.selectUnits([unit.id], e.shiftKey);
      }
      this.lastClickedUnitId = unit.id;
      this.lastClickTime = now;
      this.sound.playSelect();
      return;
    }

    const building = this.findBuildingAtTile(tile.col, tile.row, 'player');
    if (building) {
      const now = performance.now();
      if (
        this.lastClickedBuildingId === building.id &&
        now - this.lastBuildingClickTime < 360 &&
        BUILDING_TEMPLATES[building.typeId].isWall &&
        building.isComplete &&
        building.isGate
      ) {
        const res = this.sim.toggleWallGate(building.id, undefined, PLAYER_TEAM);
        if (!res.ok) this.sound.playInvalid();
      }
      this.lastClickedBuildingId = building.id;
      this.lastBuildingClickTime = now;
      this.sim.selectBuilding(building.id);
      this.sound.playSelect();
      return;
    }

    // Left-click enemy unit or explored enemy building -> inspect hostile profile & live status
    const enemyUnit = this.findUnitNearWorld(this.hitVec.x, this.hitVec.z, 'enemy');
    if (enemyUnit) {
      this.sim.inspectEnemyUnit(enemyUnit.id);
      this.sound.playSelect();
      return;
    }
    const enemyBuilding = this.findBuildingAtTile(tile.col, tile.row, 'enemy');
    if (enemyBuilding && this.sim.isTileExploredByPlayer(tile.col, tile.row)) {
      this.sim.inspectEnemyBuilding(enemyBuilding.id);
      this.sound.playSelect();
      return;
    }

    if (!e.shiftKey) {
      this.sim.clearSelection();
    }
  };

  private readonly handleKeyDown = (e: KeyboardEvent) => {
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
    this.keysDown.add(e.code);

    if (e.code === 'Escape') {
      if (this.placementMode) {
        this.setPlacementMode(null);
        this.onPlacementFinished?.();
      } else if (this.superweaponMode) {
        this.setSuperweaponMode(false);
      } else if (this.abilityTargetId) {
        this.setAbilityTargetMode(null);
      } else if (this.attackMoveMode) {
        this.setAttackMoveMode(false);
      } else if (this.repairMode) {
        this.setRepairMode(false);
      } else {
        this.sim.clearSelection();
      }
    } else if (e.code === 'KeyG') {
      // Quick Gate hotkey: toggle Open/Close if selected building is a gate, or convert selected wall into a gate
      const snap = this.sim.getSnapshot();
      const selB = snap.selectedBuildingId
        ? snap.buildings.find((b) => b.id === snap.selectedBuildingId && b.team === PLAYER_TEAM)
        : null;
      if (selB && BUILDING_TEMPLATES[selB.typeId].isWall) {
        if (selB.isGate) {
          const res = this.sim.toggleWallGate(selB.id, undefined, PLAYER_TEAM);
          if (!res.ok) this.sound.playInvalid();
        } else {
          const res = this.sim.convertWallToGate(selB.id, PLAYER_TEAM);
          if (!res.ok) this.sound.playInvalid();
        }
      }
    } else if (e.code === 'KeyE') {
      this.setRepairMode(!this.repairMode);
      this.sound.playSelect();
    } else if (e.code === 'KeyR' && this.placementMode) {
      this.rotatePlacement();
    } else if (e.code === 'KeyS' && !this.keysDown.has('ControlLeft')) {
      // S is also pan-down; use KeyX for Stop Units so WASD panning stays silky smooth!
    } else if (e.code === 'KeyX') {
      this.sim.stopSelectedUnits();
      this.sound.playStop();
    } else if (e.code === 'KeyQ') {
      // Quick Attack-Move toggle (Q avoids colliding with WASD 'A' pan-left!)
      if (this.sim.getSelectedUnitIds().length > 0) {
        this.setAttackMoveMode(!this.attackMoveMode);
      }
    } else if (e.code === 'Tab') {
      e.preventDefault();
      this.toggleTacticalZoom();
      this.sound.playSelect();
    } else if (e.code === 'KeyH') {
      this.focusOnPlayerBase();
    } else if (e.code >= 'Digit0' && e.code <= 'Digit9') {
      const groupNum = Number(e.code.replace('Digit', ''));
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        this.sim.assignControlGroup(groupNum);
        this.sound.playGroupChime();
      } else {
        const ids = this.sim.recallControlGroup(groupNum);
        if (ids.length > 0) this.sound.playSelect();
      }
    }
  };

  private readonly handleKeyUp = (e: KeyboardEvent) => {
    this.keysDown.delete(e.code);
  };

  private handleResize(): void {
    if (this.disposed) return;
    const width = Math.max(1, this.container.clientWidth);
    const height = Math.max(1, this.container.clientHeight);
    const aspect = width / height;
    const halfH = BASE_FRUSTUM_HEIGHT * 0.5;
    this.camera.left = -halfH * aspect;
    this.camera.right = halfH * aspect;
    this.camera.top = halfH;
    this.camera.bottom = -halfH;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
    if (this.composer) {
      this.composer.setPixelRatio(this.renderer.getPixelRatio());
      this.composer.setSize(width, height);
    }
    if (this.bloomPass) {
      this.bloomPass.setSize(
        Math.max(1, Math.floor(width * 0.5)),
        Math.max(1, Math.floor(height * 0.5)),
      );
    }
    this.emitViewport(true);
  }

  // ==================== ANIMATION LOOP ====================

  private scheduleNextFrame(): void {
    if (this.disposed) return;
    if (this.isSoftwareGl) {
      // Software-WebGL fence pacing so UI & browser never starve
      const gl = this.renderer.getContext();
      if (gl instanceof WebGL2RenderingContext) {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        if (sync) {
          gl.flush();
          const poll = () => {
            if (this.disposed) {
              gl.deleteSync(sync);
              return;
            }
            const status = gl.clientWaitSync(sync, 0, 0);
            if (status === gl.TIMEOUT_EXPIRED) {
              this.swTimerId = window.setTimeout(poll, 8);
            } else {
              gl.deleteSync(sync);
              this.swTimerId = window.setTimeout(() => {
                if (!this.disposed) {
                  this.rafId = requestAnimationFrame(this.tick);
                }
              }, 60);
            }
          };
          this.swTimerId = window.setTimeout(poll, 8);
          return;
        }
      }
    }
    this.rafId = requestAnimationFrame(this.tick);
  }

  private readonly tick = (nowMs: number) => {
    if (this.disposed) return;
    try {
      const dt = Math.min(0.08, Math.max(0.001, (nowMs - this.lastTimeMs) / 1000));
      this.lastTimeMs = nowMs;

      if (!document.hidden && !this.contextLost && !this.renderPaused) {
        const simDt = dt * this.settings.gameSpeed;
        this.sim.step(simDt);
        this.updateCameraAndControls(dt);
        this.dayNightUpdateAccum += dt;
        if (this.dayNightUpdateAccum >= 0.2) {
          this.dayNightUpdateAccum = 0;
          this.updateDayNightLighting();
        }
        this.updateWeatherParticles(dt);
        this.updateFogTexture();
        this.syncEntities(dt);
        this.updateFx(dt);
        const weatherState = this.sim.getWeatherState();
        const weatherCfg = WEATHER_CONFIGS[weatherState.type];
        const wind = computeWindVector(nowMs * 0.001, weatherCfg.windMultiplier);
        const dayNightState = this.sim.getDayNightState();
        const activeBiome = BIOMES[this.sim.getMap().biomeId];

        // Smooth physical terrain wetness & rain puddle accumulation / evaporation
        const targetWet = weatherCfg.targetWetness * weatherState.intensity;
        const wetRate = targetWet > this.worldWetness ? 0.16 : 0.055;
        this.worldWetness = THREE.MathUtils.clamp(
          this.worldWetness + (targetWet - this.worldWetness) * Math.min(1, dt * wetRate),
          0,
          1,
        );

        // Update shared world shader uniforms (wet terrain puddles, water ripples, wind foliage)
        worldEnvUniforms.uTime.value = nowMs * 0.001;
        worldEnvUniforms.uWind.value.set(wind.x, wind.z);
        worldEnvUniforms.uWetness.value = this.worldWetness;
        worldEnvUniforms.uDaylight.value = dayNightState.daylightFactor;
        worldEnvUniforms.uStormIntensity.value = weatherState.intensity;
        worldEnvUniforms.uSunDir.value
          .copy(this.sunLight.position)
          .sub(this.sunLight.target.position)
          .normalize();

        // Update procedural biome & weather environmental audio at 4 Hz (instead of 60 Hz)
        this.ambienceUpdateAccum += dt;
        if (this.ambienceUpdateAccum >= 0.25) {
          this.ambienceUpdateAccum = 0;
          this.sound.updateEnvironmentAmbience(
            activeBiome.surfaceType,
            weatherState.type,
            weatherState.intensity,
            dayNightState.daylightFactor,
          );
        }

        this.vfx.update(dt, this.camera, wind.x, wind.z, mpcUniforms.uDaylight.value);

        // Animated river shimmer, flowing GLSL molten lava + rising volcanic embers/smoke + flickering PointLights
        if (this.riverWaterMat) {
          const shimmer = 0.74 + Math.sin(nowMs * 0.0024) * 0.06;
          this.riverWaterMat.opacity = shimmer;
        }
        if (this.lavaShaderMat) {
          this.lavaShaderMat.uniforms.uTime.value = nowMs * 0.001;
          for (let li = 0; li < this.lavaLights.length; li++) {
            this.lavaLights[li].intensity = 3.6 + Math.sin(nowMs * 0.006 + li * 2.1) * 1.1;
          }
          this.lavaEmitAccum += dt;
          if (this.lavaEmitAccum >= 0.24 && this.lavaTilePositions.length > 0) {
            this.lavaEmitAccum = 0;
            const pick = this.lavaTilePositions[Math.floor(Math.random() * this.lavaTilePositions.length)];
            if (this.sim.isTileVisibleToPlayer(pick.col, pick.row)) {
              this.vfx.emitParticles(pick.col + 0.5, 0.16, pick.row + 0.5, 3, 0xff6b1a, 2.2, 1.4, 0.7, 0.65);
              if (Math.random() < 0.45) {
                this.vfx.emitFluidPlume(pick.col + 0.5, 0.2, pick.row + 0.5, 'ember_smoke', 1, 0x261a18, 0.85);
              }
            }
          }
        }
        if (this.alienRuneMat) {
          this.alienRuneMat.emissiveIntensity = 1.05 + Math.sin(nowMs * 0.0026) * 0.45;
        }
        if (this.commBeaconMat) {
          this.commBeaconMat.emissiveIntensity = Math.sin(nowMs * 0.0055) > 0.25 ? 1.8 : 0.2;
        }
        if (this.monolithCrystalMat) {
          this.monolithCrystalMat.emissiveIntensity = 0.68 + Math.sin(nowMs * 0.0028) * 0.22;
        }

        if (this.composer && !this.isSoftwareGl && this.settings.postProcessBloom) {
          this.composer.render();
        } else {
          this.renderer.render(this.scene, this.camera);
        }
      }
    } catch (err) {
      console.error('[NeonBattlefield3D] Frame error recovered:', err);
    } finally {
      this.scheduleNextFrame();
    }
  };

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (this.swTimerId !== null) {
      window.clearTimeout(this.swTimerId);
      this.swTimerId = null;
    }
    if (this.unsubSim) this.unsubSim();
    if (this.resizeObserver) this.resizeObserver.disconnect();

    const el = this.renderer.domElement;
    el.removeEventListener('contextmenu', this.handleContextMenu);
    el.removeEventListener('pointerdown', this.handlePointerDown);
    window.removeEventListener('pointermove', this.handlePointerMove);
    window.removeEventListener('pointerup', this.handlePointerUp);
    window.removeEventListener('pointercancel', this.handlePointerCancel);
    el.removeEventListener('pointerenter', this.handlePointerEnter);
    el.removeEventListener('pointerleave', this.handlePointerLeave);
    el.removeEventListener('wheel', this.handleWheel);
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('blur', this.handleWindowBlur);
    document.removeEventListener('visibilitychange', this.handleVisibilityChange);
    el.removeEventListener('webglcontextlost', this.handleContextLost, false);
    el.removeEventListener('webglcontextrestored', this.handleContextRestored, false);

    this.clearGroup(this.mapGroup);
    this.clearGroup(this.entityGroup);
    this.clearGroup(this.fxGroup);
    this.clearGroup(this.overlayGroup);
    this.clearGroup(this.weatherGroup);
    this.buildingVisuals.clear();
    this.unitVisuals.clear();
    this.activeFx = [];

    this.sound.stopEnvironmentAmbience();
    this.vehicleTracks?.dispose();
    this.atmosphereRig?.dispose();
    this.healthBarSystem?.dispose();
    this.vfx?.dispose();
    this.composer?.dispose();
    this.tileColorTexture?.dispose();
    this.fogTexture?.dispose();
    this.gratingOverlayTex?.dispose();
    this.terrainPbr?.dispose();
    for (const tex of this.rankBadgeTextures.values()) {
      tex.dispose();
    }
    this.rankBadgeTextures.clear();
    for (const tex of this.powerBadgeTextures.values()) {
      tex.dispose();
    }
    this.powerBadgeTextures.clear();
    this.repairWrenchTex?.dispose();
    this.textures.beamAlpha.dispose();
    this.textures.neonHalo.dispose();
    this.textures.deckDiffuse.dispose();
    this.textures.deckRoughness.dispose();
    this.envRT.dispose();
    this.pmremGenerator.dispose();
    this.renderer.dispose();

    if (el.parentNode === this.container) this.container.removeChild(el);
    if (this.marqueeEl.parentNode === this.container) this.marqueeEl.parentNode.removeChild(this.marqueeEl);
    if (this.wallDragLabelEl?.parentNode === this.container) {
      this.wallDragLabelEl.parentNode.removeChild(this.wallDragLabelEl);
    }
  }
}
