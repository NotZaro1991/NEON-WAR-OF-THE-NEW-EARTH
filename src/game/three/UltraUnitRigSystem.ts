import * as THREE from 'three';
import { FactionId } from '../data/factions';
import { UnitCategory, UnitTemplate } from '../data/unitTemplates';
import { getUnitTechTextures, UnitTechSurfaceKind } from './UnitTechTextures';

export type FactionSilhouetteArch =
  | 'aero_delta'
  | 'siege_bastion'
  | 'stealth_chevron'
  | 'quantum_halo';

export interface FactionUltraStyle {
  factionId: FactionId;
  codename: string;
  surfaceKind: UnitTechSurfaceKind;
  silhouetteArch: FactionSilhouetteArch;
  /** Primary engineered armor finish (ceramic / black steel / obsidian / anodized titanium) */
  primaryHex: number;
  /** Secondary structural sub-frame alloy */
  secondaryHex: number;
  /** Polished chrome / titanium / bronze / gold mechanical accents */
  chromeTrimHex: number;
  /** Primary energy core & thruster plasma glow */
  accentGlowHex: number;
  /** Inner hot reactor plasma color */
  reactorCoreHex: number;
  /** PBR surface parameters */
  metalness: number;
  roughness: number;
  clearcoat: number;
  clearcoatRoughness: number;
  iridescence: number;
  iridescenceIOR: number;
  envMapIntensity: number;
  normalScale: number;
}

/**
 * Four completely distinct AAA futuristic military visual identities:
 * - NEO CORPS (NovaAlliance): Aerospace White Ceramic, Brushed Titanium, Mirror Chrome, Cyan Plasma
 * - IRON REIGN (IronLegion): Forged Black Steel, Heavy Gunmetal, Machined Bronze, Molten Amber-Crimson
 * - VOID SYNDICATE (PhantomOrder): Stealth Obsidian Carbon, Dark Chrome, Iridescent Phase-Coat, Violet Plasma
 * - TITAN FEDERATION (CrystalSyndicate): Anodized Emerald Titanium, Burnished Gold Alloy, Quantum Crystal Glow
 */
export const FACTION_ULTRA_STYLES: Record<FactionId, FactionUltraStyle> = {
  [FactionId.NovaAlliance]: {
    factionId: FactionId.NovaAlliance,
    codename: 'NEO-TITANIUM MK.IX',
    surfaceKind: 'ceramic_titan',
    silhouetteArch: 'aero_delta',
    primaryHex: 0xbccad8,
    secondaryHex: 0x39495e,
    chromeTrimHex: 0xdce5f0,
    accentGlowHex: 0x22d3ee,
    reactorCoreHex: 0x38bdf8,
    metalness: 0.68,
    roughness: 0.38,
    clearcoat: 0.26,
    clearcoatRoughness: 0.34,
    iridescence: 0.05,
    iridescenceIOR: 1.32,
    envMapIntensity: 1.15,
    normalScale: 0.94,
  },
  [FactionId.IronLegion]: {
    factionId: FactionId.IronLegion,
    codename: 'FORGED GUNMETAL-BLK',
    surfaceKind: 'forged_steel',
    silhouetteArch: 'siege_bastion',
    primaryHex: 0x2a3038,
    secondaryHex: 0x4b5563,
    chromeTrimHex: 0xb8844c,
    accentGlowHex: 0xf97316,
    reactorCoreHex: 0xfb923c,
    metalness: 0.84,
    roughness: 0.46,
    clearcoat: 0.12,
    clearcoatRoughness: 0.48,
    iridescence: 0.0,
    iridescenceIOR: 1.3,
    envMapIntensity: 1.12,
    normalScale: 1.06,
  },
  [FactionId.PhantomOrder]: {
    factionId: FactionId.PhantomOrder,
    codename: 'OBSIDIAN MATTE-X',
    surfaceKind: 'obsidian_stealth',
    silhouetteArch: 'stealth_chevron',
    primaryHex: 0x1d1a2e,
    secondaryHex: 0x332a52,
    chromeTrimHex: 0x8e9bb0,
    accentGlowHex: 0xa855f7,
    reactorCoreHex: 0xc084fc,
    metalness: 0.72,
    roughness: 0.36,
    clearcoat: 0.34,
    clearcoatRoughness: 0.26,
    iridescence: 0.28,
    iridescenceIOR: 1.44,
    envMapIntensity: 1.18,
    normalScale: 0.96,
  },
  [FactionId.CrystalSyndicate]: {
    factionId: FactionId.CrystalSyndicate,
    codename: 'ANODIZED TITAN-AU',
    surfaceKind: 'quantum_alloy',
    silhouetteArch: 'quantum_halo',
    primaryHex: 0x1e443c,
    secondaryHex: 0xb58d3c,
    chromeTrimHex: 0xe6cb7a,
    accentGlowHex: 0x10b981,
    reactorCoreHex: 0x34d399,
    metalness: 0.78,
    roughness: 0.35,
    clearcoat: 0.28,
    clearcoatRoughness: 0.28,
    iridescence: 0.14,
    iridescenceIOR: 1.38,
    envMapIntensity: 1.16,
    normalScale: 0.98,
  },
};

export interface UltraMaterialOpts {
  color: number;
  surfaceKind: UnitTechSurfaceKind;
  metalness?: number;
  roughness?: number;
  clearcoat?: number;
  clearcoatRoughness?: number;
  iridescence?: number;
  iridescenceIOR?: number;
  envMapIntensity?: number;
  normalScale?: number;
  emissiveHex?: number;
  emissiveIntensity?: number;
}

/**
 * Builds a Physically Based `MeshPhysicalMaterial` with 512px normal/roughness/metalness/emissive maps,
 * clearcoat ceramic/stealth reflection, and metallic IBL envMapIntensity.
 */
export function createUltraArmorMaterial(opts: UltraMaterialOpts): THREE.MeshPhysicalMaterial {
  const tech = getUnitTechTextures(opts.surfaceKind);
  const nScale = opts.normalScale ?? 0.78;
  return new THREE.MeshPhysicalMaterial({
    color: opts.color,
    metalness: opts.metalness ?? 0.76,
    roughness: opts.roughness ?? 0.28,
    clearcoat: opts.clearcoat ?? 0.52,
    clearcoatRoughness: opts.clearcoatRoughness ?? 0.18,
    iridescence: opts.iridescence ?? 0,
    iridescenceIOR: opts.iridescenceIOR ?? 1.38,
    envMapIntensity: opts.envMapIntensity ?? 1.28,
    ...(tech
      ? {
          map: tech.map,
          normalMap: tech.normalMap,
          normalScale: new THREE.Vector2(nScale, nScale),
          roughnessMap: tech.roughnessMap,
          metalnessMap: tech.metalnessMap,
          ...(opts.emissiveHex !== undefined
            ? {
                emissive: opts.emissiveHex,
                emissiveMap: tech.emissiveMap,
                emissiveIntensity: opts.emissiveIntensity ?? 0.35,
              }
            : {}),
        }
      : {}),
  });
}

export interface FactionPbrPalette {
  primaryArmor: THREE.MeshPhysicalMaterial;
  secondaryAlloy: THREE.MeshPhysicalMaterial;
  chromeHydraulic: THREE.MeshPhysicalMaterial;
  stealthCanopy: THREE.MeshPhysicalMaterial;
  ventDark: THREE.MeshStandardMaterial;
}

const paletteCache = new Map<string, FactionPbrPalette>();

/**
 * Resolves the faction visual style from either an explicit FactionId, template.factionOnly,
 * or team color heuristic so even universal units inherit crisp faction-grade PBR identity.
 */
export function resolveUnitFactionId(
  tpl: Pick<UnitTemplate, 'factionOnly'>,
  explicitFactionId?: FactionId,
  teamColorNum?: number,
): FactionId {
  if (explicitFactionId && FACTION_ULTRA_STYLES[explicitFactionId]) {
    return explicitFactionId;
  }
  if (tpl.factionOnly && FACTION_ULTRA_STYLES[tpl.factionOnly]) {
    return tpl.factionOnly;
  }
  if (teamColorNum !== undefined) {
    const c = new THREE.Color(teamColorNum);
    const hsl = { h: 0, s: 0, l: 0 };
    c.getHSL(hsl);
    if (hsl.h > 0.68 && hsl.h < 0.88) return FactionId.PhantomOrder;
    if (hsl.h >= 0.25 && hsl.h <= 0.48) return FactionId.CrystalSyndicate;
    if (hsl.h < 0.12 || hsl.h >= 0.92) return FactionId.IronLegion;
  }
  return FactionId.NovaAlliance;
}

/**
 * Returns a GPU-cached `FactionPbrPalette` per `(factionId, teamColorNum)` so hundreds of RTS
 * units share heavy `MeshPhysicalMaterial` shader programs without memory bloat.
 */
export function getFactionUltraMaterialPalette(
  factionId: FactionId,
  teamColorNum: number,
): FactionPbrPalette {
  const key = `${factionId}_${teamColorNum}`;
  const cached = paletteCache.get(key);
  if (cached) return cached;

  const st = FACTION_ULTRA_STYLES[factionId];
  // Subtle blend of team color into primary armor so player/enemy teams remain instantly readable
  const blendedPrimary = new THREE.Color(st.primaryHex).lerp(new THREE.Color(teamColorNum), 0.22);
  const blendedSecondary = new THREE.Color(st.secondaryHex).lerp(new THREE.Color(teamColorNum), 0.14);

  const palette: FactionPbrPalette = {
    primaryArmor: createUltraArmorMaterial({
      color: blendedPrimary.getHex(),
      surfaceKind: st.surfaceKind,
      metalness: st.metalness,
      roughness: st.roughness,
      clearcoat: st.clearcoat,
      clearcoatRoughness: st.clearcoatRoughness,
      iridescence: st.iridescence,
      iridescenceIOR: st.iridescenceIOR,
      envMapIntensity: st.envMapIntensity,
      normalScale: st.normalScale,
      // Realistic Sci-Fi Military armor: eliminate body-wide neon glow (88% reduction)
      emissiveHex: st.accentGlowHex,
      emissiveIntensity: 0.04,
    }),
    secondaryAlloy: createUltraArmorMaterial({
      color: blendedSecondary.getHex(),
      surfaceKind: st.surfaceKind,
      metalness: Math.min(0.95, st.metalness + 0.08),
      roughness: Math.min(0.55, st.roughness + 0.1),
      clearcoat: st.clearcoat * 0.6,
      clearcoatRoughness: st.clearcoatRoughness + 0.08,
      iridescence: st.iridescence * 0.45,
      envMapIntensity: st.envMapIntensity * 0.92,
      normalScale: st.normalScale * 0.85,
    }),
    chromeHydraulic: new THREE.MeshPhysicalMaterial({
      color: st.chromeTrimHex,
      metalness: 0.96,
      roughness: 0.11,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      envMapIntensity: 1.55,
    }),
    stealthCanopy: new THREE.MeshPhysicalMaterial({
      color: 0x081a2c,
      metalness: 0.38,
      roughness: 0.06,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      iridescence: Math.max(0.35, st.iridescence),
      iridescenceIOR: 1.5,
      envMapIntensity: 1.6,
    }),
    ventDark: new THREE.MeshStandardMaterial({
      color: 0x0b1018,
      metalness: 0.75,
      roughness: 0.65,
    }),
  };

  palette.primaryArmor.userData.sharedResource = true;
  palette.secondaryAlloy.userData.sharedResource = true;
  palette.chromeHydraulic.userData.sharedResource = true;
  palette.stealthCanopy.userData.sharedResource = true;
  palette.ventDark.userData.sharedResource = true;

  paletteCache.set(key, palette);
  return palette;
}

// ---------------------------------------------------------------------------
// Shared Reusable Modular Geometries (zero redundant geometry allocation!)
// ---------------------------------------------------------------------------
interface SharedUltraGeos {
  reactorCore: THREE.OctahedronGeometry;
  reactorRing: THREE.TorusGeometry;
  reactorCage: THREE.CylinderGeometry;
  armorFlap: THREE.BoxGeometry;
  hydraulicRod: THREE.CylinderGeometry;
  hydraulicSleeve: THREE.CylinderGeometry;
  thrusterNozzle: THREE.CylinderGeometry;
  thrusterCone: THREE.ConeGeometry;
  thrusterInnerCone: THREE.ConeGeometry;
  chargeCoilRing: THREE.TorusGeometry;
  aeroWinglet: THREE.BoxGeometry;
  siegeStack: THREE.CylinderGeometry;
  stealthPrism: THREE.OctahedronGeometry;
  quantumArc: THREE.TorusGeometry;
}

let sharedGeos: SharedUltraGeos | null = null;

function getSharedUltraGeos(): SharedUltraGeos {
  if (sharedGeos) return sharedGeos;
  sharedGeos = {
    reactorCore: new THREE.OctahedronGeometry(0.11, 1),
    reactorRing: new THREE.TorusGeometry(0.155, 0.022, 8, 20),
    reactorCage: new THREE.CylinderGeometry(0.16, 0.18, 0.06, 8),
    armorFlap: new THREE.BoxGeometry(0.055, 0.16, 0.28),
    hydraulicRod: new THREE.CylinderGeometry(0.016, 0.016, 0.24, 8),
    hydraulicSleeve: new THREE.CylinderGeometry(0.028, 0.028, 0.13, 8),
    thrusterNozzle: new THREE.CylinderGeometry(0.058, 0.072, 0.09, 10),
    thrusterCone: new THREE.ConeGeometry(0.062, 0.34, 10, 1, true),
    thrusterInnerCone: new THREE.ConeGeometry(0.032, 0.22, 8, 1, true),
    chargeCoilRing: new THREE.TorusGeometry(0.068, 0.014, 6, 14),
    aeroWinglet: new THREE.BoxGeometry(0.28, 0.026, 0.18),
    siegeStack: new THREE.CylinderGeometry(0.034, 0.044, 0.24, 8),
    stealthPrism: new THREE.OctahedronGeometry(0.075, 0),
    quantumArc: new THREE.TorusGeometry(0.24, 0.018, 8, 22, Math.PI * 1.15),
  };
  // Orient thruster cones so local -Z points aft (exhaust plume projects backward)
  sharedGeos.thrusterNozzle.rotateX(Math.PI / 2);
  sharedGeos.thrusterCone.rotateX(-Math.PI / 2);
  sharedGeos.thrusterCone.translate(0, 0, -0.17);
  sharedGeos.thrusterInnerCone.rotateX(-Math.PI / 2);
  sharedGeos.thrusterInnerCone.translate(0, 0, -0.11);
  for (const geo of Object.values(sharedGeos)) {
    geo.userData.sharedResource = true;
  }
  return sharedGeos;
}

export interface ArticulatedArmorFlap {
  pivot: THREE.Object3D;
  axis: 'x' | 'y' | 'z';
  restAngle: number;
  combatAngle: number;
}

export interface FloatingPhasePart {
  mesh: THREE.Object3D;
  baseY: number;
  phaseOffset: number;
  amplitude: number;
}

export interface UltraRigRuntime {
  factionId: FactionId;
  silhouetteArch: FactionSilhouetteArch;
  rigRoot: THREE.Group;
  reactorCores: THREE.Object3D[];
  reactorRings: THREE.Object3D[];
  reactorMat: THREE.MeshStandardMaterial;
  armorFlaps: ArticulatedArmorFlap[];
  thrusterCones: THREE.Object3D[];
  thrusterMat: THREE.MeshBasicMaterial;
  chargeCoils: THREE.Object3D[];
  chargeMat: THREE.MeshStandardMaterial;
  floatingParts: FloatingPhasePart[];
  /** Smooth animated state variables [0..1] */
  combatDeploy: number;
  engineThrottle: number;
  baseReactorEmissive: number;
  baseRigY: number;
  isInfantry: boolean;
  isAircraft: boolean;
  isExperimental: boolean;
}

export interface UltraRigAnimInput {
  dt: number;
  timeSec: number;
  speed: number;
  isMoving: boolean;
  isInCombat: boolean;
  recoil: number;
  turnRate?: number;
  isSelected?: boolean;
  lodDetail?: 'hero' | 'high' | 'medium' | 'far';
  /** Realistic Sci-Fi Military lighting scale for unit reactor/sensor emissives */
  emissiveScale?: number;
}

/**
 * Attaches modular ultra-futuristic precision-engineered mechanical assemblies onto ANY 3D unit
 * (Infantry, Vehicle, Artillery, Walker/Mech, Aircraft, Drone, Naval, Superweapon):
 * - Animated Glowing Reactor Core Chamber + Counter-Rotating Containment Ring
 * - Articulated Combat-Deploying Armor Flaps / Thermal Louver Vents
 * - Polished Chrome Hydraulic Stabilizer Struts
 * - Distinct 4-Faction Silhouette Architecture (Aero Delta / Siege Bastion / Stealth Chevron / Quantum Halo)
 * - Dynamic Engine Plasma Thruster Exhaust Cones (startup/cruise/afterburner/shutdown)
 * - Weapon Energy Charge Coils
 */
export function applyUltraFuturisticUnitRig(
  group: THREE.Group,
  tpl: UnitTemplate,
  factionId: FactionId,
  teamColorNum: number,
): UltraRigRuntime {
  // Prevent double-rigging if called twice
  if (group.userData.ultraRig) {
    return group.userData.ultraRig as UltraRigRuntime;
  }

  const st = FACTION_ULTRA_STYLES[factionId];
  const palette = getFactionUltraMaterialPalette(factionId, teamColorNum);
  const geos = getSharedUltraGeos();

  const isInfantry = tpl.category === UnitCategory.Infantry;
  const isAircraft = Boolean(tpl.isAircraft) || tpl.category === UnitCategory.Aircraft || tpl.category === UnitCategory.Drone;
  const isExperimental = tpl.category === UnitCategory.Experimental || tpl.category === UnitCategory.Special;
  const isWalker = tpl.category === UnitCategory.Walker;

  // Mount onto hoverBody if aircraft/hover unit so rig moves seamlessly with flight bob/bank
  const mountParent = (group.userData.hoverBody as THREE.Object3D | undefined) ?? group;

  // Compute accurate local bounds of the mount target
  mountParent.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(mountParent);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  if (box.isEmpty()) {
    size.set(0.7, 0.55, 0.85);
    center.set(0, 0.28, 0);
  } else {
    box.getSize(size);
    box.getCenter(center);
    // Convert world-space center back into mountParent local space if nested
    if (mountParent !== group) {
      mountParent.worldToLocal(center);
    }
  }

  // Clamp reasonable footprint dimensions so miniature infantry & colossal titans both scale gracefully
  const w = THREE.MathUtils.clamp(size.x, 0.28, 2.4);
  const h = THREE.MathUtils.clamp(size.y, 0.28, 2.6);
  const l = THREE.MathUtils.clamp(size.z, 0.3, 2.8);
  const unitScale = isInfantry
    ? THREE.MathUtils.clamp(Math.max(w, h) * 0.58, 0.32, 0.56)
    : THREE.MathUtils.clamp(Math.max(w, l) * 0.62, 0.62, 1.55);

  const rigRoot = new THREE.Group();
  rigRoot.name = `UltraRig_${st.codename}`;
  const baseRigY = 0;

  // Lightweight per-unit emissive materials calibrated to Realistic Sci-Fi Military (75-85% glow reduction)
  // Special/Experimental units retain slightly stronger reactor core prominence than standard units
  const baseReactorEmissive = isExperimental ? 0.54 : 0.34;
  const reactorMat = new THREE.MeshStandardMaterial({
    color: st.reactorCoreHex,
    emissive: st.reactorCoreHex,
    emissiveIntensity: baseReactorEmissive,
    roughness: 0.22,
    metalness: 0.24,
  });

  const chargeMat = new THREE.MeshStandardMaterial({
    color: st.accentGlowHex,
    emissive: st.accentGlowHex,
    emissiveIntensity: isExperimental ? 0.32 : 0.2,
    roughness: 0.28,
    metalness: 0.35,
  });

  const thrusterMat = new THREE.MeshBasicMaterial({
    color: st.accentGlowHex,
    transparent: true,
    opacity: 0.38,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  const thrusterInnerMat = new THREE.MeshBasicMaterial({
    color: 0xe6f2ff,
    transparent: true,
    opacity: 0.46,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  const reactorCores: THREE.Object3D[] = [];
  const reactorRings: THREE.Object3D[] = [];
  const armorFlaps: ArticulatedArmorFlap[] = [];
  const thrusterCones: THREE.Object3D[] = [];
  const chargeCoils: THREE.Object3D[] = [];
  const floatingParts: FloatingPhasePart[] = [];

  // =========================================================================
  // 1. ANIMATED ENERGY REACTOR CORE CHAMBER
  // =========================================================================
  const reactorY = isInfantry
    ? center.y + h * 0.16
    : isWalker
      ? center.y + h * 0.22
      : center.y + h * 0.34;
  const reactorZ = isInfantry ? center.z - l * 0.24 : center.z - l * 0.16;

  const reactorMount = new THREE.Group();
  reactorMount.position.set(center.x, reactorY, reactorZ);
  reactorMount.scale.setScalar(unitScale * (isInfantry ? 0.52 : 0.74));

  const cage = new THREE.Mesh(geos.reactorCage, palette.chromeHydraulic);
  reactorMount.add(cage);

  const coreMesh = new THREE.Mesh(geos.reactorCore, reactorMat);
  coreMesh.position.y = 0.04;
  reactorMount.add(coreMesh);
  reactorCores.push(coreMesh);

  const outerRing = new THREE.Mesh(geos.reactorRing, palette.chromeHydraulic);
  outerRing.rotation.x = Math.PI / 2;
  outerRing.position.y = 0.045;
  reactorMount.add(outerRing);
  reactorRings.push(outerRing);

  // Superweapons / Experimental / Mechs get a dual-axis counter-rotating inner flux ring
  if (!isInfantry) {
    const innerRing = new THREE.Mesh(geos.reactorRing, chargeMat);
    innerRing.scale.setScalar(0.76);
    innerRing.position.y = 0.05;
    reactorMount.add(innerRing);
    reactorRings.push(innerRing);
  }
  rigRoot.add(reactorMount);

  // =========================================================================
  // 2. ARTICULATED COMBAT-DEPLOYING ARMOR FLAPS + CHROME HYDRAULIC STRUTS
  // =========================================================================
  const flapOffsetX = Math.max(0.14, w * 0.44);
  const flapY = isInfantry ? center.y + h * 0.2 : center.y + h * 0.14;
  const flapZ = center.z - l * 0.04;
  const flapScale = unitScale * (isInfantry ? 0.46 : 0.78);

  for (const side of [-1, 1] as const) {
    const pivot = new THREE.Group();
    pivot.position.set(center.x + side * flapOffsetX, flapY, flapZ);

    const plate = new THREE.Mesh(geos.armorFlap, palette.primaryArmor);
    plate.scale.setScalar(flapScale);
    plate.position.set(side * 0.025 * flapScale, 0.03 * flapScale, 0);
    pivot.add(plate);

    // Chrome hydraulic micro-piston coupling the armor flap to the chassis
    const rod = new THREE.Mesh(geos.hydraulicRod, palette.chromeHydraulic);
    rod.scale.setScalar(flapScale * 0.72);
    rod.rotation.z = side * 0.65;
    rod.position.set(-side * 0.04 * flapScale, -0.02 * flapScale, 0);
    pivot.add(rod);

    // Inner thermal vent glow strip revealed as the armor flap deploys in combat
    const glowStrip = new THREE.Mesh(geos.chargeCoilRing, chargeMat);
    glowStrip.scale.set(flapScale * 0.55, flapScale * 0.55, flapScale * 0.55);
    glowStrip.rotation.y = Math.PI / 2;
    glowStrip.position.set(-side * 0.02 * flapScale, 0.02 * flapScale, 0);
    pivot.add(glowStrip);
    chargeCoils.push(glowStrip);

    const restAngle = side * 0.12;
    const combatAngle = side * (isInfantry ? 0.42 : 0.64);
    pivot.rotation.z = restAngle;
    rigRoot.add(pivot);
    armorFlaps.push({
      pivot,
      axis: 'z',
      restAngle,
      combatAngle,
    });
  }

  // Twin rear-flank chrome hydraulic suspension struts on vehicles, walkers, naval & superheavy units
  if (!isInfantry) {
    for (const side of [-1, 1] as const) {
      const sleeve = new THREE.Mesh(geos.hydraulicSleeve, palette.secondaryAlloy);
      sleeve.scale.setScalar(unitScale * 0.78);
      sleeve.position.set(center.x + side * w * 0.36, center.y - h * 0.08, center.z + l * 0.16);
      sleeve.rotation.z = side * 0.28;
      rigRoot.add(sleeve);

      const piston = new THREE.Mesh(geos.hydraulicRod, palette.chromeHydraulic);
      piston.scale.setScalar(unitScale * 0.78);
      piston.position.set(center.x + side * w * 0.34, center.y + h * 0.04, center.z + l * 0.16);
      piston.rotation.z = side * 0.28;
      rigRoot.add(piston);
    }
  }

  // =========================================================================
  // 3. FOUR DISTINCT FACTION SILHOUETTE ARCHITECTURES
  // =========================================================================
  const archScale = unitScale * (isInfantry ? 0.5 : 0.92);

  if (st.silhouetteArch === 'aero_delta') {
    // NEO CORPS: Swept aerospace titanium-ceramic delta stabilizer winglets + cyan tip pylons
    for (const side of [-1, 1] as const) {
      const wing = new THREE.Mesh(geos.aeroWinglet, palette.primaryArmor);
      wing.scale.set(archScale * 0.95, archScale * 0.9, archScale * 1.1);
      wing.position.set(
        center.x + side * (w * 0.48 + 0.04 * archScale),
        center.y + h * 0.24,
        center.z - l * 0.2,
      );
      wing.rotation.y = side * -0.44;
      wing.rotation.z = side * 0.22;
      rigRoot.add(wing);

      const chromeRib = new THREE.Mesh(geos.hydraulicRod, palette.chromeHydraulic);
      chromeRib.scale.set(archScale * 0.65, archScale * 0.85, archScale * 0.65);
      chromeRib.rotation.z = Math.PI / 2;
      chromeRib.position.set(
        center.x + side * (w * 0.42),
        center.y + h * 0.26,
        center.z - l * 0.18,
      );
      rigRoot.add(chromeRib);
    }
  } else if (st.silhouetteArch === 'siege_bastion') {
    // IRON REIGN: Twin heavy angled forged-steel turbo-exhaust stacks + armored dorsal roll-bar
    for (const side of [-1, 1] as const) {
      const stack = new THREE.Mesh(geos.siegeStack, palette.secondaryAlloy);
      stack.scale.setScalar(archScale * 0.92);
      stack.position.set(
        center.x + side * w * 0.34,
        center.y + h * 0.36,
        center.z - l * 0.32,
      );
      stack.rotation.x = -0.34;
      stack.rotation.z = side * -0.18;
      rigRoot.add(stack);

      const collar = new THREE.Mesh(geos.chargeCoilRing, palette.chromeHydraulic);
      collar.scale.setScalar(archScale * 0.62);
      collar.rotation.x = Math.PI / 2 - 0.34;
      collar.position.set(
        center.x + side * w * 0.36,
        center.y + h * 0.45,
        center.z - l * 0.36,
      );
      rigRoot.add(collar);
    }
  } else if (st.silhouetteArch === 'stealth_chevron') {
    // VOID SYNDICATE: Razor stealth swept obsidian chevrons + floating levitating phase prisms
    for (const side of [-1, 1] as const) {
      const chevron = new THREE.Mesh(geos.aeroWinglet, palette.primaryArmor);
      chevron.scale.set(archScale * 1.05, archScale * 0.62, archScale * 1.25);
      chevron.position.set(
        center.x + side * (w * 0.46),
        center.y + h * 0.28,
        center.z - l * 0.16,
      );
      chevron.rotation.y = side * 0.56;
      chevron.rotation.z = side * -0.34;
      rigRoot.add(chevron);

      const prism = new THREE.Mesh(geos.stealthPrism, reactorMat);
      prism.scale.setScalar(archScale * 0.68);
      const baseY = center.y + h * 0.44;
      prism.position.set(
        center.x + side * (w * 0.52),
        baseY,
        center.z - l * 0.24,
      );
      rigRoot.add(prism);
      floatingParts.push({
        mesh: prism,
        baseY,
        phaseOffset: side > 0 ? 0 : Math.PI,
        amplitude: 0.045 * archScale,
      });
    }
  } else {
    // TITAN FEDERATION: Golden quantum orbital halo arc + hovering emerald crystal crest
    const haloArc = new THREE.Mesh(geos.quantumArc, palette.chromeHydraulic);
    haloArc.scale.setScalar(archScale * 1.15);
    haloArc.position.set(center.x, center.y + h * 0.34, center.z - l * 0.22);
    haloArc.rotation.z = -0.075 * Math.PI;
    rigRoot.add(haloArc);

    const crest = new THREE.Mesh(geos.stealthPrism, reactorMat);
    crest.scale.set(archScale * 0.62, archScale * 1.15, archScale * 0.62);
    const baseY = center.y + h * 0.56;
    crest.position.set(center.x, baseY, center.z - l * 0.22);
    rigRoot.add(crest);
    floatingParts.push({
      mesh: crest,
      baseY,
      phaseOffset: 0.7,
      amplitude: 0.05 * archScale,
    });
  }

  // =========================================================================
  // 4. ENGINE THRUSTER NOZZLES & DYNAMIC PLASMA EXHAUST CONES
  // =========================================================================
  const thrusterCount = isAircraft || isExperimental ? 2 : isInfantry ? 1 : 2;
  const thrusterScale = unitScale * (isInfantry ? 0.38 : isAircraft ? 1.15 : 0.76);
  const thrusterY = isInfantry ? center.y + h * 0.14 : center.y + h * 0.04;
  const thrusterZ = center.z - l * 0.48;

  for (let i = 0; i < thrusterCount; i++) {
    const tx =
      thrusterCount === 1
        ? center.x
        : center.x + (i === 0 ? -1 : 1) * Math.max(0.11, w * 0.24);

    const nozzle = new THREE.Mesh(geos.thrusterNozzle, palette.chromeHydraulic);
    nozzle.scale.setScalar(thrusterScale);
    nozzle.position.set(tx, thrusterY, thrusterZ);
    rigRoot.add(nozzle);

    const plumeGroup = new THREE.Group();
    plumeGroup.position.set(tx, thrusterY, thrusterZ - 0.03 * thrusterScale);

    const outerCone = new THREE.Mesh(geos.thrusterCone, thrusterMat);
    outerCone.scale.setScalar(thrusterScale);
    plumeGroup.add(outerCone);

    const innerCone = new THREE.Mesh(geos.thrusterInnerCone, thrusterInnerMat);
    innerCone.scale.setScalar(thrusterScale);
    plumeGroup.add(innerCone);

    // Start in idle warm state
    plumeGroup.scale.set(0.65, 0.65, isAircraft ? 0.85 : 0.32);
    rigRoot.add(plumeGroup);
    thrusterCones.push(plumeGroup);
  }

  // =========================================================================
  // 5. WEAPON ENERGY CHARGE COIL COLLAR (near muzzle / turret barrel)
  // =========================================================================
  const barrelGroup = group.userData.barrelGroup as THREE.Object3D | undefined;
  const muzzleOffset = group.userData.muzzleOffset as THREE.Vector3 | undefined;
  if (barrelGroup && !isInfantry) {
    const coil = new THREE.Mesh(geos.chargeCoilRing, chargeMat);
    coil.scale.setScalar(unitScale * 0.72);
    coil.position.set(0, 0, 0.24 * unitScale);
    barrelGroup.add(coil);
    chargeCoils.push(coil);
  } else if (muzzleOffset && !isInfantry) {
    const coil = new THREE.Mesh(geos.chargeCoilRing, chargeMat);
    coil.scale.setScalar(unitScale * 0.66);
    coil.position.set(
      center.x,
      THREE.MathUtils.clamp(muzzleOffset.y, center.y, center.y + h * 0.5),
      center.z + l * 0.42,
    );
    rigRoot.add(coil);
    chargeCoils.push(coil);
  }

  mountParent.add(rigRoot);

  const runtime: UltraRigRuntime = {
    factionId,
    silhouetteArch: st.silhouetteArch,
    rigRoot,
    reactorCores,
    reactorRings,
    reactorMat,
    armorFlaps,
    thrusterCones,
    thrusterMat,
    chargeCoils,
    chargeMat,
    floatingParts,
    combatDeploy: 0,
    engineThrottle: isAircraft ? 0.65 : 0.22,
    baseReactorEmissive,
    baseRigY,
    isInfantry,
    isAircraft,
    isExperimental,
  };

  group.userData.ultraRig = runtime;
  group.userData.factionUltraId = factionId;
  return runtime;
}

/**
 * Zero-allocation real-time mechanical animation controller for every ultra-futuristic unit rig.
 * Drives:
 * 1. Combat/Movement Mode transformation (hinged armor flaps opening + charge coils flaring)
 * 2. Reactor Core spin-up & harmonic plasma glow pulse
 * 3. Realistic Engine Startup / Throttle Cruise / Shutdown thruster plume dynamics
 * 4. Hydraulic chassis suspension pitch/roll reaction to acceleration, turning, and recoil
 * 5. Distance-aware LOD throttling for smooth large-scale battles
 */
export function animateUltraUnitRig(
  model: THREE.Object3D,
  input: UltraRigAnimInput,
): void {
  const rig = model.userData.ultraRig as UltraRigRuntime | undefined;
  if (!rig) return;

  const dt = Math.min(0.1, Math.max(0.001, input.dt));
  const t = input.timeSec;
  const lod = input.lodDetail ?? 'high';

  // 1. Smooth Combat Mode Transformation blend [0 = cruise, 1 = combat deployed]
  const targetDeploy = input.isInCombat || input.recoil > 0.08 ? 1.0 : 0.0;
  const deployRate = targetDeploy > rig.combatDeploy ? 4.8 : 2.6;
  rig.combatDeploy = THREE.MathUtils.clamp(
    rig.combatDeploy + (targetDeploy - rig.combatDeploy) * Math.min(1, dt * deployRate),
    0,
    1,
  );

  // 2. Smooth Engine Startup / Cruise / Shutdown Throttle [0.16 idle .. 1.0 afterburner]
  const idleFloor = rig.isAircraft ? 0.56 : 0.16;
  const speedRatio = THREE.MathUtils.clamp(input.speed * 0.42, 0, 1);
  const targetThrottle = input.isMoving
    ? Math.max(idleFloor + 0.32, speedRatio)
    : input.isInCombat
      ? idleFloor + 0.18
      : idleFloor;
  const throttleRate = targetThrottle > rig.engineThrottle ? 5.2 : 2.4;
  rig.engineThrottle = THREE.MathUtils.clamp(
    rig.engineThrottle + (targetThrottle - rig.engineThrottle) * Math.min(1, dt * throttleRate),
    0.1,
    1.15,
  );

  // 3. Reactor Core Rotation & Energy Pulse (always active, lightweight)
  const spinSpeed = 1.45 + rig.combatDeploy * 4.2 + rig.engineThrottle * 1.3;
  for (let i = 0; i < rig.reactorCores.length; i++) {
    const core = rig.reactorCores[i];
    core.rotation.y += dt * spinSpeed;
    core.rotation.x = Math.sin(t * 2.4 + i) * 0.25;
  }

  const emissiveScale = THREE.MathUtils.clamp(input.emissiveScale ?? 1.0, 0.15, 2.5);
  const harmonicPulse = 0.88 + Math.sin(t * (3.2 + rig.combatDeploy * 3.4)) * 0.12;
  rig.reactorMat.emissiveIntensity =
    rig.baseReactorEmissive *
    emissiveScale *
    harmonicPulse *
    (1 + rig.combatDeploy * 0.45 + input.recoil * 0.55);

  // 4. Engine Thruster Exhaust Cones (subtle realistic afterburner plume without hiding hull silhouette)
  const thrusterFlicker = 0.92 + Math.sin(t * 24.0) * 0.08;
  const coneLen = (0.16 + rig.engineThrottle * (rig.isAircraft ? 1.15 : 0.78)) * thrusterFlicker;
  const coneRad = 0.46 + rig.engineThrottle * 0.38;
  rig.thrusterMat.opacity = THREE.MathUtils.clamp(
    (0.14 + rig.engineThrottle * 0.34) * Math.min(1.35, 0.65 + emissiveScale * 0.35),
    0.1,
    0.58,
  );
  for (let i = 0; i < rig.thrusterCones.length; i++) {
    const cone = rig.thrusterCones[i];
    cone.scale.set(coneRad, coneRad, coneLen);
  }

  // Far LOD skips micro mechanical joints & suspension to keep hundreds of units silky-smooth
  if (lod === 'far') return;

  // 5. Counter-Rotating Containment Flux Rings
  for (let i = 0; i < rig.reactorRings.length; i++) {
    const ring = rig.reactorRings[i];
    const dir = i % 2 === 0 ? 1 : -1;
    ring.rotation.z += dt * spinSpeed * 0.85 * dir;
    if (i > 0) {
      ring.rotation.x += dt * spinSpeed * 0.55;
    }
  }

  // 6. Articulated Combat Armor Flaps & Thermal Louvers
  for (let i = 0; i < rig.armorFlaps.length; i++) {
    const flap = rig.armorFlaps[i];
    const angle = THREE.MathUtils.lerp(flap.restAngle, flap.combatAngle, rig.combatDeploy);
    if (flap.axis === 'z') flap.pivot.rotation.z = angle;
    else if (flap.axis === 'x') flap.pivot.rotation.x = angle;
    else flap.pivot.rotation.y = angle;
  }

  // 7. Weapon Energy Charge Coils Surge (restrained AAA military glow)
  const baseCharge = rig.isExperimental ? 0.3 : 0.18;
  const chargeGlow =
    (baseCharge +
      rig.combatDeploy * 0.28 +
      input.recoil * 0.65 +
      (input.isSelected ? 0.08 : 0)) *
    emissiveScale;
  rig.chargeMat.emissiveIntensity = chargeGlow;
  const coilScalePulse = 1 + rig.combatDeploy * 0.08 + input.recoil * 0.14;
  for (let i = 0; i < rig.chargeCoils.length; i++) {
    rig.chargeCoils[i].rotation.z += dt * (1.2 + rig.combatDeploy * 3.8);
    if (lod === 'hero' || lod === 'high') {
      rig.chargeCoils[i].scale.y = rig.chargeCoils[i].scale.x * coilScalePulse;
    }
  }

  // 8. Floating Stealth Prisms / Quantum Crystal Crests
  for (let i = 0; i < rig.floatingParts.length; i++) {
    const fp = rig.floatingParts[i];
    fp.mesh.position.y = fp.baseY + Math.sin(t * 3.2 + fp.phaseOffset) * fp.amplitude;
    fp.mesh.rotation.y += dt * (1.6 + rig.combatDeploy * 2.5);
  }

  // 9. Hydraulic Suspension Pitch & Banking Reaction
  if (!rig.isInfantry) {
    const targetPitch =
      (input.isMoving ? (rig.isAircraft ? 0.065 : -0.028 * rig.engineThrottle) : 0) -
      input.recoil * 0.075;
    const targetRoll = THREE.MathUtils.clamp((input.turnRate ?? 0) * 0.16, -0.14, 0.14);
    const suspendBounce = input.isMoving && !rig.isAircraft ? Math.sin(t * 14) * 0.008 : 0;
    rig.rigRoot.rotation.x += (targetPitch - rig.rigRoot.rotation.x) * Math.min(1, dt * 10);
    rig.rigRoot.rotation.z += (targetRoll - rig.rigRoot.rotation.z) * Math.min(1, dt * 8);
    rig.rigRoot.position.y = rig.baseRigY + suspendBounce;
  }
}
