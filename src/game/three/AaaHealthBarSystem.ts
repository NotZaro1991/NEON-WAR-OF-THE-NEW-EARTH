import * as THREE from 'three';
import { FactionId } from '../data/factions';
import { UnitCategory, UnitClassId, UNIT_TEMPLATES } from '../data/unitTemplates';

export type HealthBarAffiliation = 'player' | 'enemy' | 'ally' | 'neutral';
export type HealthBarSeverity = 'normal' | 'damaged' | 'critical';

/**
 * Exact AAA Futuristic Military HUD Affiliation Palette:
 *  - Player:  Electric Cyan (#00CFFF)
 *  - Enemy:   Crimson Red   (#FF303F)
 *  - Ally:    Neon Green    (#39F58A)
 *  - Neutral: Gold Amber    (#FFD34E)
 */
export const HEALTH_BAR_AFFILIATION_COLORS: Record<
  HealthBarAffiliation,
  {
    hex: string;
    num: number;
    glowHex: string;
    trackHex: string;
    labelTh: string;
  }
> = {
  player: {
    hex: '#00CFFF',
    num: 0x00cfff,
    glowHex: 'rgba(0, 207, 255, 0.58)',
    trackHex: '#041a26',
    labelTh: 'ฝ่ายผู้เล่น',
  },
  enemy: {
    hex: '#FF303F',
    num: 0xff303f,
    glowHex: 'rgba(255, 48, 63, 0.62)',
    trackHex: '#26060b',
    labelTh: 'ฝ่ายศัตรู',
  },
  ally: {
    hex: '#39F58A',
    num: 0x39f58a,
    glowHex: 'rgba(57, 245, 138, 0.56)',
    trackHex: '#052214',
    labelTh: 'ฝ่ายพันธมิตร',
  },
  neutral: {
    hex: '#FFD34E',
    num: 0xffd34e,
    glowHex: 'rgba(255, 211, 78, 0.55)',
    trackHex: '#251c05',
    labelTh: 'ฝ่ายเป็นกลาง',
  },
};

export interface FactionHealthBarMaterialSpec {
  factionId: FactionId;
  /** Encoded 0..3 style ID for GPU shader bezel variation */
  styleIndex: number;
  frameMetalHex: string;
  frameMetalNum: number;
  frameTrimHex: string;
  frameTrimNum: number;
  shieldHex: string;
  shieldNum: number;
}

export const FACTION_HEALTH_BAR_MATERIALS: Record<FactionId, FactionHealthBarMaterialSpec> = {
  [FactionId.NovaAlliance]: {
    factionId: FactionId.NovaAlliance,
    styleIndex: 0,
    frameMetalHex: '#0b1c2e',
    frameMetalNum: 0x0b1c2e,
    frameTrimHex: '#38bdf8',
    frameTrimNum: 0x38bdf8,
    shieldHex: '#5ce1ff',
    shieldNum: 0x5ce1ff,
  },
  [FactionId.IronLegion]: {
    factionId: FactionId.IronLegion,
    styleIndex: 1,
    frameMetalHex: '#1f1211',
    frameMetalNum: 0x1f1211,
    frameTrimHex: '#f59e0b',
    frameTrimNum: 0xf59e0b,
    shieldHex: '#38bdf8',
    shieldNum: 0x38bdf8,
  },
  [FactionId.PhantomOrder]: {
    factionId: FactionId.PhantomOrder,
    styleIndex: 2,
    frameMetalHex: '#180d29',
    frameMetalNum: 0x180d29,
    frameTrimHex: '#c084fc',
    frameTrimNum: 0xc084fc,
    shieldHex: '#a78bfa',
    shieldNum: 0xa78bfa,
  },
  [FactionId.CrystalSyndicate]: {
    factionId: FactionId.CrystalSyndicate,
    styleIndex: 3,
    frameMetalHex: '#0e2017',
    frameMetalNum: 0x0e2017,
    frameTrimHex: '#facc15',
    frameTrimNum: 0xfacc15,
    shieldHex: '#67e8f9',
    shieldNum: 0x67e8f9,
  },
};

export const CRITICAL_HP_THRESHOLD = 0.25;
export const DAMAGED_HP_THRESHOLD = 0.55;

export function getHealthSeverity(hpRatio: number): HealthBarSeverity {
  if (hpRatio < CRITICAL_HP_THRESHOLD) return 'critical';
  if (hpRatio < DAMAGED_HP_THRESHOLD) return 'damaged';
  return 'normal';
}

export interface ResolvedHealthColorState {
  severity: HealthBarSeverity;
  isCritical: boolean;
  affiliationHex: string;
  fillStartHex: string;
  fillEndHex: string;
  glowHex: string;
}

/**
 * Resolves the active health fill gradient and glow for any affiliation + HP ratio:
 *  - Normal (>=55%): Full vibrant affiliation color (Cyan / Crimson / Green / Gold)
 *  - Damaged (25%..55%): High-visibility caution shift while retaining affiliation identity
 *  - Critical (<25%): High-alert critical red-orange with urgent warning pulse
 */
export function resolveHealthBarColors(
  affiliation: HealthBarAffiliation,
  hpRatio: number,
): ResolvedHealthColorState {
  const clamped = Math.max(0, Math.min(1, hpRatio));
  const base = HEALTH_BAR_AFFILIATION_COLORS[affiliation];
  const severity = getHealthSeverity(clamped);

  if (severity === 'critical') {
    return {
      severity,
      isCritical: true,
      affiliationHex: base.hex,
      fillStartHex: '#FF1736',
      fillEndHex: '#FF6B4A',
      glowHex: 'rgba(255, 28, 58, 0.85)',
    };
  }

  if (severity === 'damaged') {
    if (affiliation === 'enemy') {
      return {
        severity,
        isCritical: false,
        affiliationHex: base.hex,
        fillStartHex: '#E02235',
        fillEndHex: '#FF7043',
        glowHex: 'rgba(255, 80, 62, 0.65)',
      };
    }
    if (affiliation === 'player') {
      return {
        severity,
        isCritical: false,
        affiliationHex: base.hex,
        fillStartHex: '#00A9E0',
        fillEndHex: '#FFB338',
        glowHex: 'rgba(255, 179, 56, 0.6)',
      };
    }
    if (affiliation === 'ally') {
      return {
        severity,
        isCritical: false,
        affiliationHex: base.hex,
        fillStartHex: '#32D97A',
        fillEndHex: '#FFD24A',
        glowHex: 'rgba(255, 210, 74, 0.58)',
      };
    }
    return {
      severity,
      isCritical: false,
      affiliationHex: base.hex,
      fillStartHex: '#F59E0B',
      fillEndHex: '#FDE047',
      glowHex: 'rgba(245, 158, 11, 0.58)',
    };
  }

  // Normal (>= 55%) — full luminous affiliation gradient
  const endByAffiliation: Record<HealthBarAffiliation, string> = {
    player: '#7CF0FF',
    enemy: '#FF7582',
    ally: '#9DFFC6',
    neutral: '#FFF099',
  };
  return {
    severity,
    isCritical: false,
    affiliationHex: base.hex,
    fillStartHex: base.hex,
    fillEndHex: endByAffiliation[affiliation],
    glowHex: base.glowHex,
  };
}

export interface HealthBarAnimState {
  displayHp: number;
  displayShield: number;
  lastHp: number;
  lastShield: number;
  damageFlash: number;
  recentDamageTimer: number;
}

export function createHealthBarAnimState(hpRatio: number, shieldRatio: number): HealthBarAnimState {
  const hp = Math.max(0, Math.min(1, hpRatio));
  const sh = Math.max(0, Math.min(1, shieldRatio));
  return {
    displayHp: hp,
    displayShield: sh,
    lastHp: hp,
    lastShield: sh,
    damageFlash: 0,
    recentDamageTimer: 0,
  };
}

/**
 * Steps smooth animated health/shield depletion trails & damage impact flash.
 * Frame-rate independent exponential damping for silky 60–240Hz feedback.
 */
export function stepHealthBarAnimState(
  state: HealthBarAnimState,
  targetHp: number,
  targetShield: number,
  dt: number,
): void {
  const clampedHp = Math.max(0, Math.min(1, targetHp));
  const clampedShield = Math.max(0, Math.min(1, targetShield));
  const safeDt = Math.max(0.0001, Math.min(0.15, dt));

  // Trigger hit-flash & brief visibility window on HP or Shield drop
  if (clampedHp < state.lastHp - 0.002) {
    const drop = state.lastHp - clampedHp;
    state.damageFlash = Math.min(1, Math.max(state.damageFlash, 0.55 + drop * 2.2));
    state.recentDamageTimer = 2.6;
  } else if (clampedShield < state.lastShield - 0.005) {
    state.damageFlash = Math.min(1, Math.max(state.damageFlash, 0.35));
    state.recentDamageTimer = Math.max(state.recentDamageTimer, 1.8);
  }

  state.lastHp = clampedHp;
  state.lastShield = clampedShield;

  // Trailing damage bar smoothly drains down; healing catches up rapidly
  if (state.displayHp > clampedHp) {
    const drainFactor = 1 - Math.exp(-3.4 * safeDt);
    state.displayHp = Math.max(clampedHp, state.displayHp - (state.displayHp - clampedHp) * drainFactor);
    if (state.displayHp - clampedHp < 0.002) state.displayHp = clampedHp;
  } else {
    const healFactor = 1 - Math.exp(-10 * safeDt);
    state.displayHp = state.displayHp + (clampedHp - state.displayHp) * healFactor;
  }

  if (state.displayShield > clampedShield) {
    const shDrain = 1 - Math.exp(-4.5 * safeDt);
    state.displayShield = Math.max(
      clampedShield,
      state.displayShield - (state.displayShield - clampedShield) * shDrain,
    );
    if (state.displayShield - clampedShield < 0.002) state.displayShield = clampedShield;
  } else {
    const shCharge = 1 - Math.exp(-10 * safeDt);
    state.displayShield = state.displayShield + (clampedShield - state.displayShield) * shCharge;
  }

  if (state.damageFlash > 0) {
    state.damageFlash = Math.max(0, state.damageFlash - safeDt * 3.8);
  }
  if (state.recentDamageTimer > 0) {
    state.recentDamageTimer = Math.max(0, state.recentDamageTimer - safeDt);
  }
}

/**
 * Computes crisp resolution-aware world-space scale factor across 1080p, 1440p, and 4K displays
 * combined with camera zoom so bars remain razor-sharp and never oversized or illegible.
 */
export function computeResolutionScaleFactor(viewportHeightPx: number, cameraZoom: number): number {
  const h = Math.max(600, viewportHeightPx);
  // Subtle DPI/resolution compensation: 1080p = 1.00, 1440p = 1.06, 2160p (4K) = 1.14
  const resBoost = h >= 2000 ? 1.14 : h >= 1350 ? 1.06 : 1.0;
  // Mild inverse zoom stabilization so zooming far out keeps bars legible without bloating when zoomed in
  const zoomComp = THREE.MathUtils.clamp(Math.pow(1 / Math.max(0.25, cameraZoom), 0.28), 0.78, 1.38);
  return resBoost * zoomComp;
}

export interface EntityBarSizing {
  width: number;
  height: number;
  segments: number;
}

/**
 * Class-proportional sizing for Infantry, Vehicles, Aircraft, Heavy Titans, and Buildings.
 */
export function getUnitHealthBarSizing(classId: UnitClassId): EntityBarSizing {
  const tpl = UNIT_TEMPLATES[classId];
  if (tpl.category === UnitCategory.Experimental || tpl.maxHp >= 2400) {
    return { width: 1.62, height: 0.34, segments: 8 };
  }
  if (tpl.category === UnitCategory.Infantry) {
    return { width: 0.94, height: 0.24, segments: 4 };
  }
  if (tpl.isAircraft || tpl.isNaval || tpl.category === UnitCategory.Walker) {
    return { width: 1.32, height: 0.29, segments: 6 };
  }
  return { width: 1.18, height: 0.27, segments: 6 };
}

export function getBuildingHealthBarSizing(widthTiles: number, isWall?: boolean): EntityBarSizing {
  if (isWall) {
    return { width: 1.05, height: 0.24, segments: 4 };
  }
  if (widthTiles >= 3) {
    return { width: 2.1, height: 0.36, segments: 10 };
  }
  return { width: 1.78, height: 0.33, segments: 8 };
}

export interface HealthBarSubmission {
  x: number;
  y: number;
  z: number;
  width: number;
  height: number;
  hpRatio: number;
  trailHpRatio: number;
  shieldRatio: number;
  trailShieldRatio: number;
  hasShield: boolean;
  damageFlash: number;
  segments: number;
  affiliation: HealthBarAffiliation;
  factionId: FactionId;
  isHighlighted: boolean;
}

const MAX_INSTANCED_HEALTH_BARS = 1024;

const _tmpMatrix = new THREE.Matrix4();
const _tmpPos = new THREE.Vector3();
const _tmpScale = new THREE.Vector3();
const _tmpColor = new THREE.Color();

const AAA_HEALTH_BAR_VERTEX_SHADER = /* glsl */ `
  attribute vec4 aBarHp;        // x: hpRatio, y: trailHp, z: damageFlash, w: segments
  attribute vec4 aBarShield;    // x: shieldRatio, y: trailShield, z: hasShield, w: highlight
  attribute vec4 aBarAffColor;  // rgb: affiliation color, a: factionStyle (0..3)
  attribute vec3 aBarTrimColor; // rgb: faction bezel trim color

  varying vec2 vUv;
  varying vec4 vBarHp;
  varying vec4 vBarShield;
  varying vec4 vBarAffColor;
  varying vec3 vBarTrimColor;

  void main() {
    vUv = uv;
    vBarHp = aBarHp;
    vBarShield = aBarShield;
    vBarAffColor = aBarAffColor;
    vBarTrimColor = aBarTrimColor;
    gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0);
  }
`;

const AAA_HEALTH_BAR_FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  uniform float uTime;

  varying vec2 vUv;
  varying vec4 vBarHp;
  varying vec4 vBarShield;
  varying vec4 vBarAffColor;
  varying vec3 vBarTrimColor;

  // Signed distance to a chamfered futuristic military HUD housing rectangle
  float sdChamferBox(vec2 p, vec2 b, float c) {
    vec2 q = abs(p) - b;
    float box = max(q.x, q.y);
    float diag = (abs(p.x) + abs(p.y) - (b.x + b.y - c)) * 0.70710678;
    return max(box, diag);
  }

  void main() {
    float hp = clamp(vBarHp.x, 0.0, 1.0);
    float trailHp = clamp(vBarHp.y, hp, 1.0);
    float flash = clamp(vBarHp.z, 0.0, 1.0);
    float segments = max(2.0, vBarHp.w);

    float shield = clamp(vBarShield.x, 0.0, 1.0);
    float trailShield = clamp(vBarShield.y, shield, 1.0);
    float hasShield = vBarShield.z;
    float highlighted = vBarShield.w;

    vec3 affColor = vBarAffColor.rgb;
    float styleId = vBarAffColor.a;
    vec3 trimColor = vBarTrimColor;

    // Centered UV in [-0.5, 0.5] with outer margin reserved for subtle neon bloom halo
    vec2 p = vUv - vec2(0.5);
    vec2 frameHalf = vec2(0.455, 0.355);
    float chamfer = styleId > 1.5 ? 0.085 : 0.058;
    float dFrame = sdChamferBox(p, frameHalf, chamfer);

    // Health state thresholds: Normal (>=0.55), Damaged (0.25..0.55), Critical (<0.25)
    float isCritical = step(hp, 0.25);
    float isDamaged = step(hp, 0.55) * (1.0 - isCritical);
    float critPulse = 0.5 + 0.5 * sin(uTime * 11.5);
    float critWave = 0.5 + 0.5 * sin((vUv.x * 26.0 - uTime * 7.5));

    // Dynamic HP color blending by severity while preserving affiliation readability
    vec3 normalTop = mix(affColor, vec3(1.0), 0.34);
    vec3 normalBot = affColor * 0.72;

    vec3 damagedTop = mix(vec3(1.0, 0.72, 0.22), affColor, 0.22);
    vec3 damagedBot = mix(vec3(0.88, 0.34, 0.08), affColor * 0.65, 0.18);

    vec3 critTop = mix(vec3(1.0, 0.24, 0.32), vec3(1.0, 0.62, 0.28), critPulse * 0.45);
    vec3 critBot = vec3(0.68, 0.04, 0.12);

    vec3 barTop = mix(normalTop, damagedTop, isDamaged);
    barTop = mix(barTop, critTop, isCritical);
    vec3 barBot = mix(normalBot, damagedBot, isDamaged);
    barBot = mix(barBot, critBot, isCritical);

    // Subtle outer Neon Bloom Halo around metallic HUD housing
    vec3 bloomColor = mix(affColor, vec3(1.0, 0.12, 0.24), isCritical * (0.55 + 0.45 * critPulse));
    float bloomMask = exp(-max(dFrame, 0.0) * 28.0) * (0.34 + highlighted * 0.24 + isCritical * 0.38 * critPulse + flash * 0.45);

    if (dFrame > 0.0) {
      float alpha = clamp(bloomMask * 0.85, 0.0, 0.82);
      if (alpha < 0.015) discard;
      gl_FragColor = vec4(bloomColor * (1.05 + flash * 0.6), alpha);
      return;
    }

    // Inside chamfered high-tech metallic housing
    float borderMask = smoothstep(-0.045, -0.008, dFrame);

    // Metallic brushed housing gradient (gunmetal titanium with specular top sheen)
    float sheen = smoothstep(0.0, 1.0, vUv.y);
    vec3 housingBase = mix(vec3(0.035, 0.055, 0.085), vec3(0.11, 0.16, 0.22), sheen);
    // Faction-specific metallic housing tint
    housingBase = mix(housingBase, trimColor * 0.18, 0.28);

    // Metallic bevel border with subtle affiliation + faction neon rim
    vec3 rimColor = mix(trimColor, affColor, 0.62);
    rimColor = mix(rimColor, vec3(1.0, 0.18, 0.28), isCritical * (0.55 + 0.45 * critPulse));
    vec3 col = mix(housingBase, rimColor * (0.82 + 0.38 * sheen + highlighted * 0.28), borderMask * 0.88);

    // Corner machined brackets (extra visual crispness on left/right edges)
    float cornerBracket = step(0.40, abs(p.x)) * step(0.24, abs(p.y));
    col = mix(col, mix(affColor, vec3(1.0), 0.35), cornerBracket * 0.42);

    // Inner track bounds (x in [0.068, 0.932])
    float trackLeft = 0.068;
    float trackRight = 0.932;
    float tx = clamp((vUv.x - trackLeft) / (trackRight - trackLeft), 0.0, 1.0);
    float inX = step(trackLeft, vUv.x) * step(vUv.x, trackRight);

    // Vertical split: if unit has shields, upper 24% is dedicated Shield Bar, lower 62% is HP Bar
    float hpMinY = hasShield > 0.5 ? 0.21 : 0.22;
    float hpMaxY = hasShield > 0.5 ? 0.58 : 0.78;
    float shMinY = 0.65;
    float shMaxY = 0.81;

    // --- 1. HEALTH BAR TRACK & FILL ---
    float inHpY = step(hpMinY, vUv.y) * step(vUv.y, hpMaxY);
    float inHpTrack = inX * inHpY;
    if (inHpTrack > 0.5) {
      float localY = clamp((vUv.y - hpMinY) / max(0.001, hpMaxY - hpMinY), 0.0, 1.0);
      // Dark recessed armored track with faint scanline grid
      vec3 trackBg = mix(vec3(0.02, 0.035, 0.06), affColor * 0.12, 0.35);
      // Critical pulsing hazard stripes inside empty track when HP < 25%
      float diagStripe = step(0.5, fract((vUv.x * 18.0 + vUv.y * 6.0) - uTime * 2.2));
      trackBg += vec3(0.45, 0.03, 0.07) * isCritical * diagStripe * (0.3 + 0.7 * critPulse);

      vec3 fillCol = trackBg;

      // Smooth animated trailing damage depletion bar (warm luminous white-amber)
      float inTrail = step(tx, trailHp) * (1.0 - step(tx, hp));
      if (inTrail > 0.5) {
        vec3 trailGrad = mix(vec3(0.95, 0.48, 0.18), vec3(1.0, 0.92, 0.74), localY);
        fillCol = trailGrad;
      }

      // Active Health Fill with vertical gradient + inner core glow + bright leading edge
      if (tx <= hp && hp > 0.001) {
        vec3 grad = mix(barBot, barTop, pow(localY, 0.75));
        // Glossy top bevel highlight
        float topSpec = smoothstep(0.68, 0.96, localY) * 0.35;
        // Center inner energy glow
        float innerGlow = exp(-abs(localY - 0.52) * 5.5) * 0.24;
        // Bright laser tip at current HP edge
        float edgeGlow = smoothstep(0.045, 0.0, abs(tx - hp)) * 0.55;
        fillCol = grad + vec3(1.0) * (topSpec + edgeGlow) + affColor * innerGlow;

        // Critical warning shimmer wave across remaining health
        fillCol += vec3(1.0, 0.25, 0.25) * isCritical * critWave * 0.28;
      }

      // Precision tactical segment tick dividers
      float segPhase = fract(tx * segments);
      float tickLine = (1.0 - step(0.055, segPhase)) * step(0.02, tx) * step(tx, 0.98);
      fillCol = mix(fillCol, vec3(0.02, 0.04, 0.07), tickLine * 0.72);

      // Impact damage flash overlay
      fillCol = mix(fillCol, vec3(1.0, 0.96, 0.92), flash * 0.72);

      col = fillCol;
    }

    // --- 2. DEDICATED ENERGY SHIELD BAR (SEPARATE UPPER TRACK) ---
    if (hasShield > 0.5) {
      float inShY = step(shMinY, vUv.y) * step(vUv.y, shMaxY);
      float inShTrack = inX * inShY;
      if (inShTrack > 0.5) {
        float localY = clamp((vUv.y - shMinY) / max(0.001, shMaxY - shMinY), 0.0, 1.0);
        vec3 shBg = vec3(0.03, 0.07, 0.14);
        vec3 shCol = shBg;

        // Trailing shield drain highlight
        if (tx <= trailShield && tx > shield) {
          shCol = vec3(0.75, 0.92, 1.0);
        }

        // Luminous electric plasma shield fill
        if (tx <= shield && shield > 0.001) {
          float shimmer = 0.88 + 0.12 * sin(vUv.x * 24.0 - uTime * 5.0);
          vec3 shBot = vec3(0.14, 0.56, 0.98);
          vec3 shTop = vec3(0.68, 0.95, 1.0);
          shCol = mix(shBot, shTop, localY) * shimmer;
          shCol += vec3(0.45, 0.85, 1.0) * smoothstep(0.04, 0.0, abs(tx - shield)) * 0.5;
        }
        col = shCol;
      }
    }

    // Subtle overall damage flash kick on the metallic bezel
    col += vec3(1.0, 0.35, 0.35) * flash * 0.28;

    gl_FragColor = vec4(col, 0.96);
  }
`;

/**
 * Ultra-high-performance Single-Draw-Call Instanced GPU Health & Shield Bar Renderer.
 * Renders up to 1,024 AAA Futuristic Military HUD bars with zero per-frame allocations
 * and razor-sharp vector clarity at 1080p, 1440p, and 4K.
 */
export class AaaHealthBarSystem {
  public readonly mesh: THREE.InstancedMesh;
  private readonly material: THREE.ShaderMaterial;
  private readonly maxInstances: number;

  private readonly hpData: Float32Array;
  private readonly shieldData: Float32Array;
  private readonly affColorData: Float32Array;
  private readonly trimColorData: Float32Array;

  private readonly hpAttr: THREE.InstancedBufferAttribute;
  private readonly shieldAttr: THREE.InstancedBufferAttribute;
  private readonly affColorAttr: THREE.InstancedBufferAttribute;
  private readonly trimColorAttr: THREE.InstancedBufferAttribute;

  private activeCount = 0;

  constructor(maxInstances: number = MAX_INSTANCED_HEALTH_BARS) {
    this.maxInstances = maxInstances;
    const geometry = new THREE.PlaneGeometry(1, 1);

    this.hpData = new Float32Array(maxInstances * 4);
    this.shieldData = new Float32Array(maxInstances * 4);
    this.affColorData = new Float32Array(maxInstances * 4);
    this.trimColorData = new Float32Array(maxInstances * 3);

    this.hpAttr = new THREE.InstancedBufferAttribute(this.hpData, 4);
    this.shieldAttr = new THREE.InstancedBufferAttribute(this.shieldData, 4);
    this.affColorAttr = new THREE.InstancedBufferAttribute(this.affColorData, 4);
    this.trimColorAttr = new THREE.InstancedBufferAttribute(this.trimColorData, 3);

    this.hpAttr.setUsage(THREE.DynamicDrawUsage);
    this.shieldAttr.setUsage(THREE.DynamicDrawUsage);
    this.affColorAttr.setUsage(THREE.DynamicDrawUsage);
    this.trimColorAttr.setUsage(THREE.DynamicDrawUsage);

    geometry.setAttribute('aBarHp', this.hpAttr);
    geometry.setAttribute('aBarShield', this.shieldAttr);
    geometry.setAttribute('aBarAffColor', this.affColorAttr);
    geometry.setAttribute('aBarTrimColor', this.trimColorAttr);

    this.material = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
      },
      vertexShader: AAA_HEALTH_BAR_VERTEX_SHADER,
      fragmentShader: AAA_HEALTH_BAR_FRAGMENT_SHADER,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      toneMapped: false,
    });

    this.mesh = new THREE.InstancedMesh(geometry, this.material, maxInstances);
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 22;
    this.mesh.count = 0;
  }

  public beginFrame(timeSec: number): void {
    this.activeCount = 0;
    this.material.uniforms.uTime.value = timeSec;
  }

  public submit(
    sub: HealthBarSubmission,
    cameraQuat: THREE.Quaternion,
    resolutionScale: number,
  ): void {
    const idx = this.activeCount;
    if (idx >= this.maxInstances) return;

    const scaleW = sub.width * resolutionScale;
    const scaleH = sub.height * resolutionScale;

    _tmpPos.set(sub.x, sub.y, sub.z);
    _tmpScale.set(scaleW, scaleH, 1);
    _tmpMatrix.compose(_tmpPos, cameraQuat, _tmpScale);
    this.mesh.setMatrixAt(idx, _tmpMatrix);

    const i4 = idx * 4;
    this.hpData[i4] = sub.hpRatio;
    this.hpData[i4 + 1] = sub.trailHpRatio;
    this.hpData[i4 + 2] = sub.damageFlash;
    this.hpData[i4 + 3] = sub.segments;

    this.shieldData[i4] = sub.shieldRatio;
    this.shieldData[i4 + 1] = sub.trailShieldRatio;
    this.shieldData[i4 + 2] = sub.hasShield ? 1 : 0;
    this.shieldData[i4 + 3] = sub.isHighlighted ? 1 : 0;

    const affSpec = HEALTH_BAR_AFFILIATION_COLORS[sub.affiliation];
    const facSpec = FACTION_HEALTH_BAR_MATERIALS[sub.factionId] ?? FACTION_HEALTH_BAR_MATERIALS[FactionId.NovaAlliance];

    _tmpColor.setHex(affSpec.num);
    this.affColorData[i4] = _tmpColor.r;
    this.affColorData[i4 + 1] = _tmpColor.g;
    this.affColorData[i4 + 2] = _tmpColor.b;
    this.affColorData[i4 + 3] = facSpec.styleIndex;

    const i3 = idx * 3;
    _tmpColor.setHex(facSpec.frameTrimNum);
    this.trimColorData[i3] = _tmpColor.r;
    this.trimColorData[i3 + 1] = _tmpColor.g;
    this.trimColorData[i3 + 2] = _tmpColor.b;

    this.activeCount = idx + 1;
  }

  public endFrame(): void {
    this.mesh.count = this.activeCount;
    this.mesh.visible = this.activeCount > 0;
    if (this.activeCount > 0) {
      this.mesh.instanceMatrix.needsUpdate = true;
      this.hpAttr.needsUpdate = true;
      this.shieldAttr.needsUpdate = true;
      this.affColorAttr.needsUpdate = true;
      this.trimColorAttr.needsUpdate = true;
    }
  }

  public getActiveCount(): number {
    return this.activeCount;
  }

  public dispose(): void {
    this.mesh.geometry.dispose();
    this.material.dispose();
  }
}
