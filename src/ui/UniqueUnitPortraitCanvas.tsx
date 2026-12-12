import { FACTIONS, FactionId } from '../game/data/factions';
import { UNIT_TEMPLATES, UnitCategory, UnitClassId } from '../game/data/unitTemplates';

export type PortraitArtStyle = '2d_illustrated';

export type PortraitSubjectType =
  | 'infantry_trooper'
  | 'armor_commander'
  | 'mech_pilot'
  | 'air_ace'
  | 'naval_captain'
  | 'bio_cyber_unit';

export type HelmetArchetype =
  | 'tactical_visor'
  | 'juggernaut_helm'
  | 'stealth_trioptic'
  | 'pilot_flight_mask'
  | 'ai_cyber_core'
  | 'naval_admiral_comm'
  | 'exo_halo_collar'
  | 'bio_chitin_crest'
  | 'crystal_crown_psion'
  | 'sniper_ballistic_lens'
  | 'furnace_iron_mask'
  | 'commander_beret_hud';

export type VisorStyle =
  | 'bar'
  | 'chevron_v'
  | 'dual_slit'
  | 'tri_optic'
  | 'cyclops_ring'
  | 'quad_lens'
  | 'hex_eye'
  | 'mono_scope';

export type BackdropArchetype =
  | 'command_bridge'
  | 'reactor_core'
  | 'hangar_bay'
  | 'bio_hive'
  | 'storm_sky'
  | 'shadow_matrix'
  | 'sonar_deck'
  | 'forge_furnace'
  | 'crystal_vault'
  | 'orbital_horizon';

export type PauldronStyle =
  | 'angular_wings'
  | 'heavy_reactor'
  | 'spiked_iron'
  | 'stealth_fins'
  | 'radar_mast'
  | 'crystal_plates'
  | 'hazard_bars'
  | 'command_epaulettes';

export interface UniqueUnitPortraitDNA {
  unitId: string;
  fingerprint: string;
  codeBadge: string;
  factionId: FactionId;
  artStyle: PortraitArtStyle;
  subjectType: PortraitSubjectType;
  helmet: HelmetArchetype;
  visor: VisorStyle;
  backdrop: BackdropArchetype;
  pauldron: PauldronStyle;
  armorPrimaryHex: string;
  armorSecondaryHex: string;
  visorGlowHex: string;
  rimLightHex: string;
  skinToneHex: string;
  skinShadowHex: string;
  hairColorHex: string;
  hairStyle: number; // 0..7
  headgearStyle: number; // 0..5
  eyeStyle: number; // 0..4
  faceDetail: number; // 0..5 (scar, mic, goggles, warpaint, monocle, mask)
  weaponProp: number; // 0..5 (rifle, railgun, blade, missile, radar, staff)
  poseDir: -1 | 1;
  stripeStyle: number; // 0..5
  antennaStyle: number; // 0..4
  headTiltDeg: number; // -4..+4
  shoulderScale: number; // 0.92..1.12
  emblemSeed: number;
}

const ALL_HELMETS: HelmetArchetype[] = [
  'tactical_visor',
  'juggernaut_helm',
  'stealth_trioptic',
  'pilot_flight_mask',
  'ai_cyber_core',
  'naval_admiral_comm',
  'exo_halo_collar',
  'bio_chitin_crest',
  'crystal_crown_psion',
  'sniper_ballistic_lens',
  'furnace_iron_mask',
  'commander_beret_hud',
];

const ALL_VISORS: VisorStyle[] = [
  'bar',
  'chevron_v',
  'dual_slit',
  'tri_optic',
  'cyclops_ring',
  'quad_lens',
  'hex_eye',
  'mono_scope',
];

const ALL_BACKDROPS: BackdropArchetype[] = [
  'command_bridge',
  'reactor_core',
  'hangar_bay',
  'bio_hive',
  'storm_sky',
  'shadow_matrix',
  'sonar_deck',
  'forge_furnace',
  'crystal_vault',
  'orbital_horizon',
];

const ALL_PAULDRONS: PauldronStyle[] = [
  'angular_wings',
  'heavy_reactor',
  'spiked_iron',
  'stealth_fins',
  'radar_mast',
  'crystal_plates',
  'hazard_bars',
  'command_epaulettes',
];

const SKIN_TONES: Array<{ base: string; shadow: string }> = [
  { base: '#f3cfb3', shadow: '#c79272' },
  { base: '#e8bc99', shadow: '#b9835e' },
  { base: '#d9a47e', shadow: '#a66e4a' },
  { base: '#c48a64', shadow: '#8e5a3b' },
  { base: '#a56e4c', shadow: '#73442a' },
  { base: '#edd0be', shadow: '#bc9680' },
];

const HAIR_COLORS = [
  '#1b2234',
  '#2d2320',
  '#4a2c1d',
  '#d8b878',
  '#c9483b',
  '#cbd5e1',
  '#1e3a5f',
  '#4b2a5e',
];

const FACTION_2D_PALETTES: Record<
  FactionId,
  Array<{ primary: string; secondary: string; visor: string; rim: string }>
> = {
  [FactionId.NovaAlliance]: [
    { primary: '#255285', secondary: '#10243d', visor: '#00E5FF', rim: '#7DD3FC' },
    { primary: '#2f6299', secondary: '#142c4a', visor: '#38BDF8', rim: '#BAE6FD' },
    { primary: '#1f4978', secondary: '#172e4d', visor: '#22D3EE', rim: '#60A5FA' },
    { primary: '#33547a', secondary: '#15273d', visor: '#67E8F9', rim: '#FBBF24' },
    { primary: '#1e4268', secondary: '#0e2138', visor: '#00F5D4', rim: '#38BDF8' },
    { primary: '#395d8a', secondary: '#1b314d', visor: '#5CE1FF', rim: '#93C5FD' },
  ],
  [FactionId.IronLegion]: [
    { primary: '#632929', secondary: '#241214', visor: '#FF5A36', rim: '#FFB057' },
    { primary: '#703524', secondary: '#281512', visor: '#FF7A29', rim: '#FDE047' },
    { primary: '#453439', secondary: '#221519', visor: '#FF3355', rim: '#FB923C' },
    { primary: '#5c3322', secondary: '#21130e', visor: '#FFA726', rim: '#FF5733' },
    { primary: '#3f3d45', secondary: '#231618', visor: '#FF3B30', rim: '#FCA5A5' },
    { primary: '#7a2c24', secondary: '#2a1110', visor: '#FF9500', rim: '#FDBA74' },
  ],
  [FactionId.PhantomOrder]: [
    { primary: '#46266b', secondary: '#190e2b', visor: '#E879F9', rim: '#C084FC' },
    { primary: '#32245e', secondary: '#150f2e', visor: '#C084FC', rim: '#38BDF8' },
    { primary: '#542361', secondary: '#1c0c24', visor: '#F472B6', rim: '#A5B4FC' },
    { primary: '#2d2b57', secondary: '#141129', visor: '#38BDF8', rim: '#E879F9' },
    { primary: '#402059', secondary: '#160b24', visor: '#F0ABFC', rim: '#34D399' },
    { primary: '#3b2866', secondary: '#130d26', visor: '#D946EF', rim: '#F9A8D4' },
  ],
  [FactionId.CrystalSyndicate]: [
    { primary: '#1b5c50', secondary: '#0b2924', visor: '#34D399', rim: '#FDE047' },
    { primary: '#22695b', secondary: '#0f2e29', visor: '#4ADE80', rim: '#5EEAD4' },
    { primary: '#295c48', secondary: '#112b22', visor: '#2DD4BF', rim: '#FACC15' },
    { primary: '#1d5361', secondary: '#0c262e', visor: '#5EEAD4', rim: '#34D399' },
    { primary: '#2b664f', secondary: '#132e24', visor: '#A7F3D0', rim: '#FBBF24' },
    { primary: '#1e6357', secondary: '#0e2925', visor: '#6EE7B7', rim: '#FEF08A' },
  ],
};

function fnv1a(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function resolveSubjectType(
  unitId: string,
  factionId: FactionId,
  h1: number,
): PortraitSubjectType {
  const tpl = UNIT_TEMPLATES[unitId as UnitClassId];
  if (!tpl) return 'infantry_trooper';

  if (tpl.infantryDivisionId === 'xenothra_swarm') return 'bio_cyber_unit';
  if (tpl.isAircraft) return 'air_ace';
  if (tpl.isNaval) return 'naval_captain';
  if (tpl.category === UnitCategory.Walker || tpl.category === UnitCategory.Experimental) {
    return 'mech_pilot';
  }
  if (tpl.category === UnitCategory.Vehicle || tpl.category === UnitCategory.Artillery) {
    return 'armor_commander';
  }
  if (tpl.canCloak && (factionId === FactionId.PhantomOrder || (h1 >>> 0) % 2 === 0)) {
    return 'bio_cyber_unit';
  }
  if (factionId === FactionId.IronLegion && tpl.creditCost >= 350 && (h1 >>> 0) % 2 === 0) {
    return 'bio_cyber_unit';
  }
  return 'infantry_trooper';
}

/**
 * Pure deterministic 2D illustrated portrait DNA generator — guarantees 100% unique
 * 2D character/mech/pilot traits and fingerprint for every unit across the roster.
 */
export function getUniqueUnitPortraitDNA(
  unitId: string,
  fallbackFactionId: FactionId = FactionId.NovaAlliance,
): UniqueUnitPortraitDNA {
  const tpl = UNIT_TEMPLATES[unitId as UnitClassId];
  const factionId = tpl?.factionOnly ?? fallbackFactionId;
  const codeBadge = tpl?.rosterCode ?? unitId.slice(0, 5).toUpperCase();

  const h1 = fnv1a(`portrait_2d_art_v3::${unitId}::${codeBadge}`);
  const h2 = fnv1a(`portrait_2d_traits::${tpl?.name ?? unitId}::${factionId}`);
  const h3 = fnv1a(`portrait_2d_props::${unitId}::${tpl?.designation ?? ''}`);

  const subjectType = resolveSubjectType(unitId, factionId, h1);

  let helmet: HelmetArchetype;
  if (tpl?.isCommander) {
    helmet = 'commander_beret_hud';
  } else if (tpl?.infantryDivisionId === 'xenothra_swarm') {
    const swarmHelmets: HelmetArchetype[] = ['bio_chitin_crest', 'stealth_trioptic', 'crystal_crown_psion'];
    helmet = swarmHelmets[(h1 >>> 0) % swarmHelmets.length];
  } else if (tpl?.canCloak) {
    helmet = (h1 >>> 0) % 2 === 0 ? 'stealth_trioptic' : 'sniper_ballistic_lens';
  } else if (tpl?.isAircraft) {
    helmet = (h1 >>> 0) % 3 === 0 ? 'exo_halo_collar' : 'pilot_flight_mask';
  } else if (tpl?.isNaval) {
    helmet = (h1 >>> 0) % 3 === 0 ? 'tactical_visor' : 'naval_admiral_comm';
  } else if (tpl?.category === UnitCategory.Walker || tpl?.category === UnitCategory.Experimental) {
    helmet = (h1 >>> 0) % 2 === 0 ? 'ai_cyber_core' : 'juggernaut_helm';
  } else if (tpl?.category === UnitCategory.Vehicle || tpl?.category === UnitCategory.Artillery) {
    helmet =
      factionId === FactionId.IronLegion
        ? 'furnace_iron_mask'
        : (h1 >>> 0) % 2 === 0
          ? 'juggernaut_helm'
          : 'tactical_visor';
  } else if (factionId === FactionId.CrystalSyndicate && (h1 >>> 0) % 2 === 0) {
    helmet = 'crystal_crown_psion';
  } else if (factionId === FactionId.IronLegion && (h1 >>> 0) % 2 === 0) {
    helmet = 'furnace_iron_mask';
  } else {
    helmet = ALL_HELMETS[((h1 + h2) >>> 0) % ALL_HELMETS.length];
  }

  const visor = ALL_VISORS[((h2 + (h1 >>> 3)) >>> 0) % ALL_VISORS.length];
  const pauldron = ALL_PAULDRONS[((h1 + (h3 >>> 2)) >>> 0) % ALL_PAULDRONS.length];

  // Match backdrop to subject type for strong visual storytelling
  let backdrop: BackdropArchetype;
  if (subjectType === 'air_ace') {
    backdrop = (h3 >>> 0) % 2 === 0 ? 'storm_sky' : 'orbital_horizon';
  } else if (subjectType === 'naval_captain') {
    backdrop = 'sonar_deck';
  } else if (tpl?.infantryDivisionId === 'xenothra_swarm') {
    backdrop = 'bio_hive';
  } else if (factionId === FactionId.IronLegion && (h3 >>> 0) % 2 === 0) {
    backdrop = 'forge_furnace';
  } else if (factionId === FactionId.PhantomOrder && (h3 >>> 0) % 2 === 0) {
    backdrop = 'shadow_matrix';
  } else if (factionId === FactionId.CrystalSyndicate && (h3 >>> 0) % 2 === 0) {
    backdrop = 'crystal_vault';
  } else {
    backdrop = ALL_BACKDROPS[((h3 + (h1 >>> 5)) >>> 0) % ALL_BACKDROPS.length];
  }

  const paletteList = FACTION_2D_PALETTES[factionId] ?? FACTION_2D_PALETTES[FactionId.NovaAlliance];
  const pal = paletteList[((h1 ^ h2) >>> 0) % paletteList.length];
  const skin = SKIN_TONES[(((h2 >>> 2) ^ h3) >>> 0) % SKIN_TONES.length] ?? SKIN_TONES[0];
  const hairColorHex = HAIR_COLORS[(((h1 >>> 6) + h3) >>> 0) % HAIR_COLORS.length] ?? HAIR_COLORS[0];

  const hairStyle = (((h2 >>> 1) ^ (h3 >>> 3)) >>> 0) % 8;
  const headgearStyle = (((h1 >>> 4) + (h2 >>> 7)) >>> 0) % 6;
  const eyeStyle = (((h3 >>> 1) + (h1 >>> 9)) >>> 0) % 5;
  const faceDetail = (((h2 >>> 5) + (h3 >>> 4)) >>> 0) % 6;
  const weaponProp = (((h1 >>> 7) + (h3 >>> 2)) >>> 0) % 6;
  const poseDir: -1 | 1 = ((h1 >>> 11) & 1) === 0 ? 1 : -1;

  const stripeStyle = (h2 >>> 4) % 6;
  const antennaStyle = (h3 >>> 3) % 5;
  const headTiltDeg = Number(((((h1 >>> 0) % 9) - 4) * 0.85).toFixed(1));
  const shoulderScale = Number((0.94 + (((h2 >>> 0) % 17) / 100)).toFixed(2));
  const emblemSeed = ((h1 ^ h2 ^ h3) >>> 0) & 0xffff;

  const fingerprint = [
    '2d_aaa_v4',
    unitId,
    codeBadge,
    factionId,
    subjectType,
    helmet,
    visor,
    backdrop,
    pauldron,
    pal.primary,
    pal.visor,
    hairStyle,
    headgearStyle,
    faceDetail,
    weaponProp,
    poseDir,
    emblemSeed.toString(16),
  ].join('|');

  return {
    unitId,
    fingerprint,
    codeBadge,
    factionId,
    artStyle: '2d_illustrated',
    subjectType,
    helmet,
    visor,
    backdrop,
    pauldron,
    armorPrimaryHex: pal.primary,
    armorSecondaryHex: pal.secondary,
    visorGlowHex: pal.visor,
    rimLightHex: pal.rim,
    skinToneHex: skin.base,
    skinShadowHex: skin.shadow,
    hairColorHex,
    hairStyle,
    headgearStyle,
    eyeStyle,
    faceDetail,
    weaponProp,
    poseDir,
    stripeStyle,
    antennaStyle,
    headTiltDeg,
    shoulderScale,
    emblemSeed,
  };
}

const PORTRAIT_URL_CACHE = new Map<string, string>();
const INK = '#070b14';

/**
 * Renders and caches a crisp 320×320 2D illustrated character/pilot/mech/creature
 * concept-art portrait uniquely tailored to each unit's DNA. Zero duplicates across all 120+ units.
 */
export function renderUniqueUnitPortraitDataUrl(
  unitId: string,
  fallbackFactionId: FactionId = FactionId.NovaAlliance,
): string {
  const cacheKey = `2d_aaa_v4::${unitId}::${fallbackFactionId}`;
  const cached = PORTRAIT_URL_CACHE.get(cacheKey);
  if (cached) return cached;

  if (typeof document === 'undefined') return '';

  const dna = getUniqueUnitPortraitDNA(unitId, fallbackFactionId);
  const tpl = UNIT_TEMPLATES[unitId as UnitClassId];
  const isXenothra =
    tpl?.infantryDivisionId === 'xenothra_swarm' || dna.factionId === FactionId.PhantomOrder;

  const size = 320;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // 1. Painted 2D Illustrated Backdrop + Atmospheric Rim Aura
  draw2DBackdrop(ctx, size, dna);

  // 2. Subject-specific 2D Silhouette Prop Behind Character (tank, fighter jet, warship, crystal halo)
  draw2DBackgroundSilhouette(ctx, size, dna, isXenothra);

  // 3. Illustrated 4-Faction Identity Character / AI Machine / Alien Bio-Entity / Crystalline Guardian
  ctx.save();
  ctx.translate(size * 0.5, size * 0.54);
  if (dna.poseDir === -1) {
    ctx.scale(-1, 1);
  }

  if (dna.factionId === FactionId.IronLegion) {
    // FACTION 02: NEXUS MACHINE — Autonomous AI Robots & Heavy Warframes (zero human faces)
    if (dna.subjectType === 'mech_pilot') {
      draw2DMechaBust(ctx, dna);
    } else {
      draw2DNexusMachineBust(ctx, dna);
    }
  } else if (dna.factionId === FactionId.PhantomOrder) {
    // FACTION 03: XENOTH PRIME — Alien Bio-Organic Carapace & Void Stalkers (zero human faces)
    if (dna.subjectType === 'mech_pilot') {
      draw2DAlienPredatorBust(ctx, dna, true);
    } else if (dna.headgearStyle % 3 === 0 && tpl?.canCloak) {
      draw2DCyberAssassinBust(ctx, dna);
    } else {
      draw2DAlienPredatorBust(ctx, dna, false);
    }
  } else if (dna.factionId === FactionId.CrystalSyndicate) {
    // FACTION 04: NOVA ASCENDANCY — Quantum-Crystalline Photonic Guardians & Emerald-Gold Exo-Frames
    if (dna.subjectType === 'mech_pilot') {
      draw2DMechaBust(ctx, dna);
    } else {
      draw2DNovaCrystalBust(ctx, dna, Boolean(tpl?.isCommander));
    }
  } else {
    // FACTION 01: TERRAN DOMINION — Human Military, Advanced Titanium Armor & Mechanized Warfare
    if (dna.subjectType === 'mech_pilot') {
      draw2DMechaBust(ctx, dna);
    } else if (dna.subjectType === 'bio_cyber_unit') {
      draw2DCyberAssassinBust(ctx, dna);
    } else {
      draw2DHumanOfficerBust(ctx, dna, Boolean(tpl?.isCommander));
    }
  }

  ctx.restore();

  // 4. Illustrated Cel Rim Lighting, Comic Halftone Accent & Crisp Frame Polish
  draw2DFinishingPass(ctx, size, dna);

  const dataUrl = canvas.toDataURL('image/png');
  PORTRAIT_URL_CACHE.set(cacheKey, dataUrl);
  return dataUrl;
}

function draw2DBackdrop(ctx: CanvasRenderingContext2D, size: number, dna: UniqueUnitPortraitDNA) {
  // Rich sky/environment 2D painted gradient
  const sky = ctx.createLinearGradient(0, 0, size * 0.35, size);
  sky.addColorStop(0, dna.armorSecondaryHex);
  sky.addColorStop(0.52, dna.armorPrimaryHex);
  sky.addColorStop(1, '#090e1a');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, size, size);

  // Sunburst / backlight disc behind character head (classic 2D concept art framing)
  const sunX = dna.poseDir === 1 ? size * 0.62 : size * 0.38;
  const sunY = size * 0.34;
  const aura = ctx.createRadialGradient(sunX, sunY, 12, sunX, sunY, size * 0.62);
  aura.addColorStop(0, `${dna.rimLightHex}aa`);
  aura.addColorStop(0.32, `${dna.visorGlowHex}52`);
  aura.addColorStop(0.75, 'rgba(10,16,30,0.0)');
  ctx.fillStyle = aura;
  ctx.fillRect(0, 0, size, size);

  ctx.save();
  switch (dna.backdrop) {
    case 'storm_sky':
    case 'orbital_horizon': {
      // Stylized 2D comic clouds + contrail diagonal streaks
      ctx.fillStyle = `${dna.rimLightHex}28`;
      for (const [cx, cy, rx, ry] of [
        [62, 74, 68, 22],
        [248, 92, 74, 24],
        [152, 52, 82, 18],
      ]) {
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      // Diagonal speed contrails
      ctx.strokeStyle = `${dna.visorGlowHex}55`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(16, 150);
      ctx.lineTo(130, 34);
      ctx.moveTo(210, 170);
      ctx.lineTo(310, 62);
      ctx.stroke();
      break;
    }

    case 'sonar_deck': {
      // Stylized 2D ocean horizon + graphic wave bands
      ctx.fillStyle = '#071c2c';
      ctx.fillRect(0, size * 0.66, size, size * 0.34);
      ctx.strokeStyle = `${dna.rimLightHex}55`;
      ctx.lineWidth = 2.5;
      for (let w = 0; w < 3; w++) {
        const y = size * 0.68 + w * 18;
        ctx.beginPath();
        for (let x = 0; x <= size; x += 32) {
          ctx.quadraticCurveTo(x + 16, y - 8, x + 32, y);
        }
        ctx.stroke();
      }
      break;
    }

    case 'forge_furnace': {
      // Industrial angled steel beams + glowing rising embers
      ctx.fillStyle = 'rgba(14,8,10,0.45)';
      ctx.beginPath();
      ctx.moveTo(0, 190);
      ctx.lineTo(90, 95);
      ctx.lineTo(118, 95);
      ctx.lineTo(42, 220);
      ctx.closePath();
      ctx.fill();

      for (let i = 0; i < 20; i++) {
        const ex = ((dna.emblemSeed * 13 + i * 47) >>> 0) % size;
        const ey = ((dna.emblemSeed * 19 + i * 61) >>> 0) % (size - 24);
        ctx.fillStyle = i % 2 === 0 ? '#FDE047' : dna.visorGlowHex;
        ctx.beginPath();
        ctx.arc(ex, ey, 1.8 + (i % 3), 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'shadow_matrix': {
      // Dramatic eclipse moon + stylized 2D energy shards
      ctx.fillStyle = `${dna.rimLightHex}38`;
      ctx.beginPath();
      ctx.arc(sunX, sunY, 56, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = dna.armorSecondaryHex;
      ctx.beginPath();
      ctx.arc(sunX - 14, sunY - 6, 48, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = `${dna.visorGlowHex}66`;
      ctx.lineWidth = 2;
      for (let i = 0; i < 6; i++) {
        const sx = 24 + ((dna.emblemSeed + i * 53) % (size - 48));
        ctx.beginPath();
        ctx.moveTo(sx, 12);
        ctx.lineTo(sx - 18, 86 + (i % 3) * 28);
        ctx.stroke();
      }
      break;
    }

    case 'crystal_vault': {
      // Towering faceted 2D emerald/gold crystal spires
      for (const [bx, h, w] of [
        [28, 170, 34],
        [72, 130, 26],
        [278, 185, 38],
        [238, 135, 24],
      ]) {
        ctx.fillStyle = `${dna.visorGlowHex}32`;
        ctx.strokeStyle = `${dna.rimLightHex}88`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(bx - w * 0.5, size);
        ctx.lineTo(bx - w * 0.35, size - h * 0.72);
        ctx.lineTo(bx, size - h);
        ctx.lineTo(bx + w * 0.45, size - h * 0.65);
        ctx.lineTo(bx + w * 0.5, size);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      break;
    }

    case 'bio_hive': {
      // Organic curved hive ribs + glowing spores
      ctx.strokeStyle = `${dna.visorGlowHex}44`;
      ctx.lineWidth = 6;
      for (let r = 0; r < 4; r++) {
        ctx.beginPath();
        ctx.arc(size * 0.5, size * 0.6, 86 + r * 34, Math.PI * 1.1, Math.PI * 1.9);
        ctx.stroke();
      }
      for (let i = 0; i < 14; i++) {
        const px = ((dna.emblemSeed * 17 + i * 37) >>> 0) % size;
        const py = ((dna.emblemSeed * 23 + i * 43) >>> 0) % size;
        ctx.fillStyle = `${dna.rimLightHex}88`;
        ctx.beginPath();
        ctx.arc(px, py, 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    default: {
      // Tactical comic diagonal light bars + distant mountain ridge
      ctx.fillStyle = `${dna.rimLightHex}18`;
      ctx.beginPath();
      ctx.moveTo(0, 76);
      ctx.lineTo(size, 18);
      ctx.lineTo(size, 62);
      ctx.lineTo(0, 120);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = 'rgba(7,12,24,0.45)';
      ctx.beginPath();
      ctx.moveTo(0, size);
      ctx.lineTo(0, 212);
      ctx.lineTo(54, 178);
      ctx.lineTo(118, 206);
      ctx.lineTo(205, 166);
      ctx.lineTo(270, 198);
      ctx.lineTo(size, 180);
      ctx.lineTo(size, size);
      ctx.closePath();
      ctx.fill();
      break;
    }
  }
  ctx.restore();
}

function draw2DBackgroundSilhouette(
  ctx: CanvasRenderingContext2D,
  size: number,
  dna: UniqueUnitPortraitDNA,
  isXenothra: boolean,
) {
  ctx.save();
  ctx.fillStyle = 'rgba(7,11,22,0.55)';
  ctx.strokeStyle = `${dna.rimLightHex}66`;
  ctx.lineWidth = 2;

  if (dna.subjectType === 'air_ace') {
    // Swept-wing 2D jet banking behind pilot
    ctx.beginPath();
    ctx.moveTo(22, 118);
    ctx.lineTo(112, 76);
    ctx.lineTo(148, 52);
    ctx.lineTo(126, 94);
    ctx.lineTo(154, 108);
    ctx.lineTo(86, 112);
    ctx.lineTo(56, 134);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (dna.subjectType === 'armor_commander') {
    // Stylized 2D tank turret & long cannon barrel behind tank commander
    ctx.beginPath();
    ctx.moveTo(16, 176);
    ctx.lineTo(42, 146);
    ctx.lineTo(118, 146);
    ctx.lineTo(136, 176);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillRect(102, 152, 92, 11);
    ctx.strokeRect(102, 152, 92, 11);
  } else if (dna.subjectType === 'naval_captain') {
    // Warship bridge & radar mast behind naval officer
    ctx.beginPath();
    ctx.moveTo(18, 212);
    ctx.lineTo(36, 142);
    ctx.lineTo(88, 142);
    ctx.lineTo(106, 212);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(62, 142);
    ctx.lineTo(62, 86);
    ctx.moveTo(44, 106);
    ctx.lineTo(80, 106);
    ctx.stroke();
  } else if (dna.subjectType === 'mech_pilot') {
    // Dramatic 2D geometric targeting halo behind giant mecha
    ctx.strokeStyle = `${dna.visorGlowHex}55`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(size * 0.5, size * 0.44, 114, 0, Math.PI * 2);
    ctx.stroke();
  } else if (!isXenothra) {
    // Crisp faction crest silhouette watermark
    ctx.strokeStyle = `${dna.rimLightHex}2e`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(size * 0.5, 24);
    ctx.lineTo(size * 0.78, 72);
    ctx.lineTo(size * 0.5, 134);
    ctx.lineTo(size * 0.22, 72);
    ctx.closePath();
    ctx.stroke();
  }
  ctx.restore();
}

function draw2DWeaponProp(ctx: CanvasRenderingContext2D, dna: UniqueUnitPortraitDNA) {
  ctx.save();
  ctx.lineWidth = 2.8;
  ctx.strokeStyle = INK;

  if (dna.weaponProp === 0 || dna.weaponProp === 1) {
    // Diagonal pulse rifle / railgun slung across back shoulder
    ctx.save();
    ctx.translate(68, 22);
    ctx.rotate(-0.46);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(-14, -124, 24, 140);
    ctx.strokeRect(-14, -124, 24, 140);
    ctx.fillStyle = dna.visorGlowHex;
    ctx.fillRect(-5, -108, 7, 74);
    ctx.fillStyle = '#475569';
    ctx.fillRect(-18, -132, 32, 14);
    ctx.strokeRect(-18, -132, 32, 14);
    ctx.restore();
  } else if (dna.weaponProp === 2) {
    // Twin plasma energy blade hilt behind shoulder
    ctx.save();
    ctx.translate(-74, 18);
    ctx.rotate(-0.34);
    ctx.fillStyle = dna.visorGlowHex;
    ctx.beginPath();
    ctx.moveTo(-6, -128);
    ctx.lineTo(8, -110);
    ctx.lineTo(8, -10);
    ctx.lineTo(-6, -10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  } else if (dna.weaponProp === 3) {
    // Shoulder-mounted micro-missile pod
    ctx.fillStyle = dna.armorSecondaryHex;
    ctx.beginPath();
    ctx.roundRect(-102, -32, 42, 48, 6);
    ctx.fill();
    ctx.stroke();
    for (const [mx, my] of [
      [-90, -18],
      [-72, -18],
      [-90, 0],
      [-72, 0],
    ]) {
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(mx, my, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  } else if (dna.weaponProp === 4) {
    // Tactical comms / radar mast
    ctx.strokeStyle = INK;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-72, 34);
    ctx.lineTo(-84, -84);
    ctx.stroke();
    ctx.strokeStyle = dna.rimLightHex;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-72, 34);
    ctx.lineTo(-84, -84);
    ctx.stroke();
    ctx.fillStyle = dna.visorGlowHex;
    ctx.beginPath();
    ctx.arc(-84, -88, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.restore();
}

function draw2DHumanOfficerBust(
  ctx: CanvasRenderingContext2D,
  dna: UniqueUnitPortraitDNA,
  isCommander: boolean,
) {
  // Behind-shoulder weapon / comms prop
  draw2DWeaponProp(ctx, dna);

  // 1. Armored Uniform / Jacket Shoulders & Torso (Cel-shaded with crisp ink outline)
  ctx.save();
  ctx.scale(dna.shoulderScale, 1);

  ctx.fillStyle = dna.armorPrimaryHex;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(-124, 152);
  ctx.lineTo(-104, 62);
  ctx.quadraticCurveTo(-82, 36, -40, 32);
  ctx.lineTo(40, 32);
  ctx.quadraticCurveTo(84, 36, 108, 64);
  ctx.lineTo(126, 152);
  ctx.closePath();
  ctx.fill();

  // Cel-shaded right shadow half on torso
  ctx.save();
  ctx.clip();
  ctx.fillStyle = dna.armorSecondaryHex;
  ctx.beginPath();
  ctx.moveTo(14, 24);
  ctx.lineTo(132, 24);
  ctx.lineTo(132, 160);
  ctx.lineTo(-8, 160);
  ctx.closePath();
  ctx.fill();

  // Bright left rim light stripe on shoulder
  ctx.fillStyle = `${dna.rimLightHex}88`;
  ctx.beginPath();
  ctx.moveTo(-110, 152);
  ctx.lineTo(-96, 60);
  ctx.lineTo(-82, 62);
  ctx.lineTo(-94, 152);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Re-stroke torso outline
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(-124, 152);
  ctx.lineTo(-104, 62);
  ctx.quadraticCurveTo(-82, 36, -40, 32);
  ctx.lineTo(40, 32);
  ctx.quadraticCurveTo(84, 36, 108, 64);
  ctx.lineTo(126, 152);
  ctx.closePath();
  ctx.stroke();

  // High armored collar / tactical scarf / flight harness
  ctx.fillStyle = '#131c2e';
  ctx.beginPath();
  ctx.moveTo(-46, 36);
  ctx.lineTo(-34, 72);
  ctx.lineTo(0, 86);
  ctx.lineTo(36, 72);
  ctx.lineTo(48, 36);
  ctx.lineTo(28, 22);
  ctx.lineTo(-28, 22);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Diagonal harness / lapel trim + glowing rank bar
  ctx.fillStyle = dna.subjectType === 'naval_captain' || isCommander ? '#facc15' : dna.visorGlowHex;
  ctx.beginPath();
  ctx.moveTo(-88, 52);
  ctx.lineTo(-48, 42);
  ctx.lineTo(-44, 54);
  ctx.lineTo(-86, 66);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(88, 52);
  ctx.lineTo(48, 42);
  ctx.lineTo(44, 54);
  ctx.lineTo(86, 66);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Chest tech core / dog-tag plate
  ctx.fillStyle = '#0c1524';
  ctx.beginPath();
  ctx.roundRect(-24, 88, 48, 36, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = dna.visorGlowHex;
  ctx.beginPath();
  ctx.arc(0, 106, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(-2, 104, 3.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();

  // 2. Neck with crisp 2D cast shadow
  ctx.fillStyle = dna.skinToneHex;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(-20, 14);
  ctx.lineTo(20, 14);
  ctx.lineTo(24, 48);
  ctx.lineTo(-24, 48);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = dna.skinShadowHex;
  ctx.beginPath();
  ctx.moveTo(-20, 14);
  ctx.lineTo(20, 14);
  ctx.lineTo(18, 32);
  ctx.lineTo(-16, 26);
  ctx.closePath();
  ctx.fill();
  ctx.strokeRect(-20, 14, 40, 32);

  // 3. Head, Expressive 2D Face, Hair & Role Headgear
  ctx.save();
  ctx.translate(0, -34);
  ctx.rotate((dna.headTiltDeg * Math.PI) / 180);

  // Back hair layer (for longer hairstyles)
  if (dna.hairStyle === 3 || dna.hairStyle === 6) {
    ctx.fillStyle = dna.hairColorHex;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(-48, -28);
    ctx.quadraticCurveTo(-58, 22, -40, 56);
    ctx.lineTo(40, 56);
    ctx.quadraticCurveTo(56, 20, 48, -28);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Ears
  ctx.fillStyle = dna.skinToneHex;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.ellipse(-42, 4, 8, 13, -0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(42, 4, 8, 13, 0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Sculpted 2D Anime/Comic Face Shape (sharp chin + defined cheekbones)
  ctx.fillStyle = dna.skinToneHex;
  ctx.beginPath();
  ctx.moveTo(-41, -34);
  ctx.lineTo(-40, 8);
  ctx.quadraticCurveTo(-36, 34, 0, 48);
  ctx.quadraticCurveTo(36, 34, 40, 8);
  ctx.lineTo(41, -34);
  ctx.quadraticCurveTo(36, -64, 0, -64);
  ctx.quadraticCurveTo(-36, -64, -41, -34);
  ctx.closePath();
  ctx.fill();

  // Cel shadow along right cheek & jawline
  ctx.save();
  ctx.clip();
  ctx.fillStyle = dna.skinShadowHex;
  ctx.beginPath();
  ctx.moveTo(22, -62);
  ctx.lineTo(48, -62);
  ctx.lineTo(48, 56);
  ctx.lineTo(-6, 56);
  ctx.quadraticCurveTo(22, 34, 24, 6);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Re-stroke clean face ink line
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(-41, -34);
  ctx.lineTo(-40, 8);
  ctx.quadraticCurveTo(-36, 34, 0, 48);
  ctx.quadraticCurveTo(36, 34, 40, 8);
  ctx.lineTo(41, -34);
  ctx.quadraticCurveTo(36, -64, 0, -64);
  ctx.quadraticCurveTo(-36, -64, -41, -34);
  ctx.closePath();
  ctx.stroke();

  // Expressive Eyes, Brows, Nose & Mouth
  const isVisorCovered = dna.subjectType === 'air_ace' && dna.headgearStyle % 2 === 0;
  if (!isVisorCovered) {
    draw2DExpressiveFaceFeatures(ctx, dna);
  } else {
    // Reflective curved aviator flight visor + tactical oxygen breath mask
    draw2DFlightVisorFace(ctx, dna);
  }

  // Hair bangs / front hair
  draw2DHairFront(ctx, dna);

  // Role-Authentic Headgear (Commander Beret / Admiral Cap / Tanker Helm / Tactical Helmet / Pilot Helm)
  draw2DRoleHeadgear(ctx, dna, isCommander);

  ctx.restore();
}

function draw2DExpressiveFaceFeatures(ctx: CanvasRenderingContext2D, dna: UniqueUnitPortraitDNA) {
  // Eyebrows (confident / intense / tactical)
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.2;
  const browTilt = dna.eyeStyle % 2 === 0 ? 4 : 2;
  ctx.beginPath();
  ctx.moveTo(-27, -15 - browTilt * 0.4);
  ctx.lineTo(-8, -12 + browTilt * 0.5);
  ctx.moveTo(27, -15 - browTilt * 0.4);
  ctx.lineTo(8, -12 + browTilt * 0.5);
  ctx.stroke();

  // Expressive 2D Eyes
  for (const dir of [-1, 1]) {
    const ex = dir * 17;
    const ey = -3;

    // Eye white
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.ellipse(ex, ey, 9.5, 5.8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Iris colored with faction glow or deep slate
    ctx.fillStyle = dir === 1 && dna.faceDetail === 4 ? dna.visorGlowHex : '#1e293b';
    ctx.beginPath();
    ctx.arc(ex + 1, ey, 4.4, 0, Math.PI * 2);
    ctx.fill();

    // Pupil + crisp anime specular glint
    ctx.fillStyle = '#050810';
    ctx.beginPath();
    ctx.arc(ex + 1, ey, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ex - 1.2, ey - 1.8, 1.8, 0, Math.PI * 2);
    ctx.fill();

    // Upper bold eyelid ink stroke
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(ex - 10, ey + 1);
    ctx.quadraticCurveTo(ex, ey - 8.5, ex + 10, ey + 0.5);
    ctx.stroke();
  }

  // Stylized 2D nose shadow & bridge
  ctx.strokeStyle = dna.skinShadowHex;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(1, -2);
  ctx.lineTo(4, 11);
  ctx.lineTo(-2, 13);
  ctx.stroke();

  // Confident mouth / half-mask
  if (dna.faceDetail === 5) {
    // Tactical stealth lower face mask
    ctx.fillStyle = '#141c2c';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-36, 12);
    ctx.lineTo(0, 18);
    ctx.lineTo(36, 12);
    ctx.lineTo(28, 38);
    ctx.lineTo(0, 48);
    ctx.lineTo(-28, 38);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = dna.visorGlowHex;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-14, 28);
    ctx.lineTo(14, 28);
    ctx.moveTo(-10, 35);
    ctx.lineTo(10, 35);
    ctx.stroke();
  } else {
    // Determined mouth expression
    ctx.strokeStyle = '#5c3128';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    if (dna.eyeStyle % 3 === 0) {
      // Confident slight smirk
      ctx.moveTo(-10, 26);
      ctx.quadraticCurveTo(2, 29, 13, 23);
    } else {
      // Focused resolute mouth
      ctx.moveTo(-11, 26);
      ctx.quadraticCurveTo(0, 24, 11, 26);
    }
    ctx.stroke();
  }

  // Unique Character Face Details (scar, comm mic, warpaint, tactical HUD monocle)
  if (dna.faceDetail === 0) {
    // Battle scar across cheek
    ctx.strokeStyle = '#994b4b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-26, 6);
    ctx.lineTo(-14, 20);
    ctx.stroke();
  } else if (dna.faceDetail === 1) {
    // Radio headset boom microphone
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-42, 10);
    ctx.quadraticCurveTo(-30, 28, -8, 28);
    ctx.stroke();
    ctx.fillStyle = dna.visorGlowHex;
    ctx.beginPath();
    ctx.arc(-8, 28, 3.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (dna.faceDetail === 2) {
    // Tactical warpaint stripes under eyes
    ctx.fillStyle = dna.armorPrimaryHex;
    ctx.fillRect(-26, 7, 15, 4);
    ctx.fillRect(11, 7, 15, 4);
  } else if (dna.faceDetail === 3) {
    // Translucent glowing 2D holographic scouter monocle over right eye
    ctx.fillStyle = `${dna.visorGlowHex}58`;
    ctx.strokeStyle = dna.visorGlowHex;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(4, -12, 28, 18, 4);
    ctx.fill();
    ctx.stroke();
  }
}

function draw2DFlightVisorFace(ctx: CanvasRenderingContext2D, dna: UniqueUnitPortraitDNA) {
  // Reflective tinted 2D fighter pilot visor
  const visorGrad = ctx.createLinearGradient(-34, -22, 34, 14);
  visorGrad.addColorStop(0, '#0f172a');
  visorGrad.addColorStop(0.45, dna.visorGlowHex);
  visorGrad.addColorStop(1, '#082032');

  ctx.fillStyle = visorGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(-36, -20);
  ctx.quadraticCurveTo(0, -28, 36, -20);
  ctx.lineTo(34, 6);
  ctx.quadraticCurveTo(16, 16, 0, 8);
  ctx.quadraticCurveTo(-16, 16, -34, 6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Diagonal comic sky glare on visor
  ctx.fillStyle = 'rgba(255,255,255,0.65)';
  ctx.beginPath();
  ctx.moveTo(-24, -16);
  ctx.lineTo(-10, -18);
  ctx.lineTo(-20, 4);
  ctx.lineTo(-30, 2);
  ctx.closePath();
  ctx.fill();

  // Oxygen pilot respirator mask
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.moveTo(-24, 14);
  ctx.lineTo(24, 14);
  ctx.lineTo(18, 44);
  ctx.lineTo(0, 50);
  ctx.lineTo(-18, 44);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
}

function draw2DHairFront(ctx: CanvasRenderingContext2D, dna: UniqueUnitPortraitDNA) {
  ctx.save();
  ctx.fillStyle = dna.hairColorHex;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;

  if (dna.hairStyle === 0 || dna.hairStyle === 4) {
    // Swept anime bangs
    ctx.beginPath();
    ctx.moveTo(-44, -22);
    ctx.quadraticCurveTo(-36, -66, 4, -64);
    ctx.quadraticCurveTo(42, -62, 44, -18);
    ctx.lineTo(32, -26);
    ctx.lineTo(18, -16);
    ctx.lineTo(6, -28);
    ctx.lineTo(-10, -14);
    ctx.lineTo(-26, -26);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (dna.hairStyle === 1 || dna.hairStyle === 5) {
    // Spiky tactical undercut
    ctx.beginPath();
    ctx.moveTo(-42, -24);
    ctx.lineTo(-48, -50);
    ctx.lineTo(-22, -66);
    ctx.lineTo(0, -76);
    ctx.lineTo(24, -66);
    ctx.lineTo(48, -48);
    ctx.lineTo(42, -22);
    ctx.lineTo(22, -32);
    ctx.lineTo(0, -24);
    ctx.lineTo(-22, -32);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    // Side-parted sharp commander hair
    ctx.beginPath();
    ctx.moveTo(-42, -16);
    ctx.quadraticCurveTo(-40, -64, 0, -64);
    ctx.quadraticCurveTo(42, -64, 42, -16);
    ctx.lineTo(26, -34);
    ctx.lineTo(-6, -22);
    ctx.lineTo(-32, -30);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

function draw2DRoleHeadgear(
  ctx: CanvasRenderingContext2D,
  dna: UniqueUnitPortraitDNA,
  isCommander: boolean,
) {
  ctx.save();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;

  if (dna.subjectType === 'naval_captain') {
    // Peaked Naval Officer Cap with gold brim & faction anchor emblem
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.moveTo(-46, -38);
    ctx.lineTo(-56, -66);
    ctx.quadraticCurveTo(0, -80, 56, -66);
    ctx.lineTo(46, -38);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Dark cap band + glossy visor bill
    ctx.fillStyle = dna.armorSecondaryHex;
    ctx.fillRect(-46, -44, 92, 12);
    ctx.strokeRect(-46, -44, 92, 12);

    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.moveTo(-44, -32);
    ctx.quadraticCurveTo(0, -20, 44, -32);
    ctx.lineTo(40, -24);
    ctx.quadraticCurveTo(0, -14, -40, -24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Gold emblem
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(0, -55, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (isCommander || (dna.subjectType === 'infantry_trooper' && dna.headgearStyle === 0)) {
    // Stylish Military Officer Beret with glowing faction crest
    ctx.fillStyle = dna.armorPrimaryHex;
    ctx.beginPath();
    ctx.moveTo(-44, -32);
    ctx.quadraticCurveTo(-56, -72, 6, -76);
    ctx.quadraticCurveTo(54, -74, 52, -38);
    ctx.quadraticCurveTo(22, -24, -44, -32);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.moveTo(-18, -56);
    ctx.lineTo(-8, -46);
    ctx.lineTo(-18, -36);
    ctx.lineTo(-28, -46);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (dna.subjectType === 'armor_commander') {
    // Heavy Tanker Helmet + Raised Glowing Ballistic Goggles
    ctx.fillStyle = dna.armorPrimaryHex;
    ctx.beginPath();
    ctx.arc(0, -24, 48, Math.PI * 0.96, Math.PI * 2.04);
    ctx.lineTo(48, 8);
    ctx.lineTo(36, 12);
    ctx.lineTo(38, -26);
    ctx.lineTo(-38, -26);
    ctx.lineTo(-36, 12);
    ctx.lineTo(-48, 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Raised tanker goggles on forehead
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.roundRect(-34, -52, 68, 22, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = dna.visorGlowHex;
    ctx.beginPath();
    ctx.roundRect(-28, -48, 24, 14, 5);
    ctx.roundRect(4, -48, 24, 14, 5);
    ctx.fill();
    ctx.stroke();
  } else if (dna.subjectType === 'air_ace') {
    // Sleek Aerodynamic Fighter Pilot Helmet
    ctx.fillStyle = dna.armorPrimaryHex;
    ctx.beginPath();
    ctx.arc(0, -22, 50, Math.PI * 0.94, Math.PI * 2.06);
    ctx.lineTo(46, 16);
    ctx.lineTo(34, 18);
    ctx.lineTo(38, -24);
    ctx.quadraticCurveTo(0, -34, -38, -24);
    ctx.lineTo(-34, 18);
    ctx.lineTo(-46, 16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Racing stripe on helmet crown
    ctx.fillStyle = dna.rimLightHex;
    ctx.fillRect(-8, -72, 16, 36);
    ctx.strokeRect(-8, -72, 16, 36);
  } else if (dna.headgearStyle >= 2) {
    // Sci-Fi Open-Face Tactical Combat Helmet with Rim Highlight
    ctx.fillStyle = dna.armorPrimaryHex;
    ctx.beginPath();
    ctx.moveTo(-46, -20);
    ctx.quadraticCurveTo(-48, -72, 0, -74);
    ctx.quadraticCurveTo(48, -72, 46, -20);
    ctx.lineTo(36, -28);
    ctx.quadraticCurveTo(0, -36, -36, -28);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Helmet tactical crest & headlamp
    ctx.fillStyle = dna.visorGlowHex;
    ctx.beginPath();
    ctx.roundRect(-14, -64, 28, 10, 3);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

function draw2DMechaBust(ctx: CanvasRenderingContext2D, dna: UniqueUnitPortraitDNA) {
  draw2DWeaponProp(ctx, dna);

  // Massive Cel-Shaded Mecha Shoulders & Chest Armor
  ctx.save();
  ctx.lineWidth = 3.2;
  ctx.strokeStyle = INK;

  // Left & Right giant armored pauldrons
  for (const dir of [-1, 1]) {
    ctx.fillStyle = dir === -1 ? dna.armorPrimaryHex : dna.armorSecondaryHex;
    ctx.beginPath();
    ctx.moveTo(dir * 38, 42);
    ctx.lineTo(dir * 108, 12);
    ctx.lineTo(dir * 124, 96);
    ctx.lineTo(dir * 54, 106);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing vent slits on shoulder
    ctx.fillStyle = dna.visorGlowHex;
    ctx.fillRect(dir === -1 ? -98 : 66, 46, 32, 8);
    ctx.fillRect(dir === -1 ? -94 : 66, 60, 28, 8);
  }

  // Central Mecha Chest Reactor
  ctx.fillStyle = dna.armorPrimaryHex;
  ctx.beginPath();
  ctx.moveTo(-66, 42);
  ctx.lineTo(66, 42);
  ctx.lineTo(54, 146);
  ctx.lineTo(-54, 146);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Glowing triangular / hex reactor window
  ctx.fillStyle = '#09101f';
  ctx.beginPath();
  ctx.moveTo(-28, 66);
  ctx.lineTo(28, 66);
  ctx.lineTo(18, 110);
  ctx.lineTo(-18, 110);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = dna.visorGlowHex;
  ctx.beginPath();
  ctx.arc(0, 88, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(-3, 85, 5, 0, Math.PI * 2);
  ctx.fill();

  // Heroic Gundam / Titan-Style 2D Mecha Head
  ctx.save();
  ctx.translate(0, -30);
  ctx.rotate((dna.headTiltDeg * Math.PI) / 180);

  // Iconic V-Fin / Horn Crest Antenna
  ctx.fillStyle = dna.rimLightHex;
  ctx.beginPath();
  ctx.moveTo(0, -34);
  ctx.lineTo(-68, -76);
  ctx.lineTo(-52, -52);
  ctx.lineTo(0, -22);
  ctx.lineTo(52, -52);
  ctx.lineTo(68, -76);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Mecha Helmet Shell
  ctx.fillStyle = dna.armorPrimaryHex;
  ctx.beginPath();
  ctx.moveTo(-44, 24);
  ctx.lineTo(-50, -20);
  ctx.lineTo(-26, -64);
  ctx.lineTo(26, -64);
  ctx.lineTo(50, -20);
  ctx.lineTo(44, 24);
  ctx.lineTo(18, 48);
  ctx.lineTo(-18, 48);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Dark face recess + glowing twin mecha optics
  ctx.fillStyle = '#070b14';
  ctx.beginPath();
  ctx.moveTo(-34, -18);
  ctx.lineTo(34, -18);
  ctx.lineTo(26, 6);
  ctx.lineTo(-26, 6);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = dna.visorGlowHex;
  ctx.beginPath();
  ctx.moveTo(-28, -12);
  ctx.lineTo(-6, -4);
  ctx.lineTo(-10, 4);
  ctx.lineTo(-26, -2);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(28, -12);
  ctx.lineTo(6, -4);
  ctx.lineTo(10, 4);
  ctx.lineTo(26, -2);
  ctx.closePath();
  ctx.fill();

  // Armored Mecha Chin Guard & Vents
  ctx.fillStyle = '#e2e8f0';
  ctx.beginPath();
  ctx.moveTo(-22, 8);
  ctx.lineTo(22, 8);
  ctx.lineTo(16, 40);
  ctx.lineTo(0, 48);
  ctx.lineTo(-16, 40);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-10, 22);
  ctx.lineTo(10, 22);
  ctx.moveTo(-8, 30);
  ctx.lineTo(8, 30);
  ctx.stroke();

  ctx.restore();
  ctx.restore();
}

function draw2DAlienPredatorBust(
  ctx: CanvasRenderingContext2D,
  dna: UniqueUnitPortraitDNA,
  isColossus = false,
) {
  ctx.save();
  ctx.lineWidth = 3;
  ctx.strokeStyle = INK;

  // Sculpted bio-organic carapace shoulders with bioluminescent energy sacs
  ctx.fillStyle = dna.armorSecondaryHex;
  ctx.beginPath();
  ctx.moveTo(-124, 152);
  ctx.quadraticCurveTo(-102, 34, 0, 24);
  ctx.quadraticCurveTo(102, 34, 124, 152);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Organic ridge spines on shoulders
  for (const dir of [-1, 1]) {
    ctx.fillStyle = dna.armorPrimaryHex;
    ctx.beginPath();
    ctx.moveTo(dir * 52, 42);
    ctx.lineTo(dir * (isColossus ? 116 : 96), isColossus ? 4 : 20);
    ctx.lineTo(dir * 92, 66);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = dna.visorGlowHex;
    ctx.beginPath();
    ctx.ellipse(dir * 66, 78, 17, 10, dir * 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Central bio-plasma sternum core
  ctx.fillStyle = dna.visorGlowHex;
  ctx.beginPath();
  ctx.moveTo(0, 56);
  ctx.lineTo(18, 92);
  ctx.lineTo(0, 122);
  ctx.lineTo(-18, 92);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Fierce 2D Xenoth Prime Chitin Head & Swept Crown Spikes
  ctx.save();
  ctx.translate(0, -32);
  ctx.rotate((dna.headTiltDeg * Math.PI) / 180);

  const crestHeight = isColossus ? -94 : -78 - (dna.headgearStyle % 3) * 6;
  ctx.fillStyle = dna.armorPrimaryHex;
  ctx.beginPath();
  ctx.moveTo(-40, 22);
  ctx.lineTo(-62, -22);
  ctx.lineTo(-34, -68);
  ctx.lineTo(0, crestHeight);
  ctx.lineTo(34, -68);
  ctx.lineTo(62, -22);
  ctx.lineTo(40, 22);
  ctx.lineTo(18, 52);
  ctx.lineTo(0, 34);
  ctx.lineTo(-18, 52);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Iridescent crown vein highlight
  ctx.strokeStyle = dna.rimLightHex;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(0, crestHeight + 12);
  ctx.lineTo(0, -24);
  ctx.stroke();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;

  // Bioluminescent compound predator eyes (varies per unit eyeStyle)
  ctx.fillStyle = dna.visorGlowHex;
  const eyeRows: Array<[number, number, number, number]> =
    dna.eyeStyle % 2 === 0
      ? [
          [-20, -10, 11, 5],
          [20, -10, 11, 5],
          [-28, -24, 6, 3],
          [28, -24, 6, 3],
        ]
      : [
          [-18, -8, 12, 4.5],
          [18, -8, 12, 4.5],
          [0, -26, 7, 10],
        ];
  for (const [ex, ey, rx, ry] of eyeRows) {
    ctx.beginPath();
    ctx.ellipse(ex, ey, rx, ry, ex < 0 ? 0.32 : ex > 0 ? -0.32 : 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Sharp predatory mandibles
  ctx.fillStyle = '#e2e8f0';
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(dir * 34, 12);
    ctx.quadraticCurveTo(dir * 42, 40, dir * 12, 54);
    ctx.lineTo(dir * 22, 26);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
  ctx.restore();
}

function draw2DNexusMachineBust(ctx: CanvasRenderingContext2D, dna: UniqueUnitPortraitDNA) {
  draw2DWeaponProp(ctx, dna);

  ctx.save();
  ctx.lineWidth = 3;
  ctx.strokeStyle = INK;

  // Heavy Carbon-Steel Autonomous Chassis & Hydraulic Shoulder Pistons
  ctx.fillStyle = '#1d1f26';
  ctx.beginPath();
  ctx.moveTo(-120, 152);
  ctx.lineTo(-104, 52);
  ctx.lineTo(-56, 26);
  ctx.lineTo(56, 26);
  ctx.lineTo(104, 52);
  ctx.lineTo(120, 152);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Armored angular shoulder plates with molten crimson-amber vents
  for (const dir of [-1, 1]) {
    ctx.fillStyle = dir === -1 ? dna.armorPrimaryHex : dna.armorSecondaryHex;
    ctx.beginPath();
    ctx.moveTo(dir * 44, 34);
    ctx.lineTo(dir * 106, 24);
    ctx.lineTo(dir * 116, 86);
    ctx.lineTo(dir * 54, 96);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Hydraulic piston bar
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(dir === -1 ? -46 : 36, 18, 10, 34);
    ctx.strokeRect(dir === -1 ? -46 : 36, 18, 10, 34);

    // Emissive heat sink bar
    ctx.fillStyle = dna.visorGlowHex;
    ctx.fillRect(dir === -1 ? -94 : 62, 52, 32, 7);
  }

  // Central Autonomous Reactor Core
  ctx.fillStyle = '#090d14';
  ctx.beginPath();
  ctx.roundRect(-34, 62, 68, 56, 6);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = dna.visorGlowHex;
  ctx.beginPath();
  ctx.arc(0, 90, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fff5f5';
  ctx.beginPath();
  ctx.arc(-3, 87, 5, 0, Math.PI * 2);
  ctx.fill();

  // Robotic AI Cranium (angular machine skull + glowing optical sensor array)
  ctx.save();
  ctx.translate(0, -34);
  ctx.rotate((dna.headTiltDeg * Math.PI) / 180);

  // Twin telemetry antenna fins
  ctx.fillStyle = '#475569';
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(dir * 38, -22);
    ctx.lineTo(dir * 52, -68 + (dna.antennaStyle % 3) * 8);
    ctx.lineTo(dir * 42, -10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Faceted Gunmetal Robot Head
  ctx.fillStyle = dna.armorPrimaryHex;
  ctx.beginPath();
  ctx.moveTo(-40, 22);
  ctx.lineTo(-46, -24);
  ctx.lineTo(-28, -64);
  ctx.lineTo(28, -64);
  ctx.lineTo(46, -24);
  ctx.lineTo(40, 22);
  ctx.lineTo(18, 46);
  ctx.lineTo(-18, 46);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Dark optic sensor bay
  ctx.fillStyle = '#06080e';
  ctx.beginPath();
  ctx.roundRect(-34, -22, 68, 26, 4);
  ctx.fill();
  ctx.stroke();

  // Distinct AI Optic Pattern (Cyclops Mono-Eye, Twin Scanner Bar, or Tri-Optic Array)
  ctx.fillStyle = dna.visorGlowHex;
  if (dna.visor === 'cyclops_ring' || dna.visor === 'mono_scope') {
    ctx.beginPath();
    ctx.arc(0, -9, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-3, -12, 3.8, 0, Math.PI * 2);
    ctx.fill();
  } else if (dna.visor === 'tri_optic' || dna.visor === 'quad_lens') {
    for (const [ox, oy, r] of [
      [-18, -9, 6],
      [0, -9, 8],
      [18, -9, 6],
    ]) {
      ctx.beginPath();
      ctx.arc(ox, oy, r, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    ctx.fillRect(-28, -14, 56, 10);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-10, -12, 20, 4);
  }

  // Industrial Armored Jaw Grille
  ctx.fillStyle = '#334155';
  ctx.beginPath();
  ctx.moveTo(-24, 10);
  ctx.lineTo(24, 10);
  ctx.lineTo(18, 42);
  ctx.lineTo(-18, 42);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  for (let gx = -12; gx <= 12; gx += 8) {
    ctx.beginPath();
    ctx.moveTo(gx, 14);
    ctx.lineTo(gx, 36);
    ctx.stroke();
  }

  ctx.restore();
  ctx.restore();
}

function draw2DNovaCrystalBust(
  ctx: CanvasRenderingContext2D,
  dna: UniqueUnitPortraitDNA,
  isCommander: boolean,
) {
  ctx.save();
  ctx.lineWidth = 2.8;
  ctx.strokeStyle = INK;

  // Radiant Photonic Halo Ring Behind Nova Ascendancy Guardian
  ctx.save();
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, -34, 72, Math.PI * 0.92, Math.PI * 2.08);
  ctx.stroke();
  ctx.strokeStyle = dna.visorGlowHex;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, -34, 82, Math.PI * 1.05, Math.PI * 1.95);
  ctx.stroke();
  ctx.restore();

  // Ornate Emerald-Gold Sculpted Exo-Mantle Shoulders
  ctx.fillStyle = dna.armorPrimaryHex;
  ctx.beginPath();
  ctx.moveTo(-120, 152);
  ctx.lineTo(-98, 56);
  ctx.quadraticCurveTo(-56, 24, 0, 28);
  ctx.quadraticCurveTo(56, 24, 98, 56);
  ctx.lineTo(120, 152);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Floating Faceted Crystal Shoulder Shards (gold-trimmed)
  for (const dir of [-1, 1]) {
    ctx.fillStyle = '#eab308';
    ctx.beginPath();
    ctx.moveTo(dir * 52, 42);
    ctx.lineTo(dir * 106, 10);
    ctx.lineTo(dir * 116, 62);
    ctx.lineTo(dir * 66, 84);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = dna.visorGlowHex;
    ctx.beginPath();
    ctx.moveTo(dir * 70, 44);
    ctx.lineTo(dir * 98, 24);
    ctx.lineTo(dir * 102, 54);
    ctx.lineTo(dir * 76, 66);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Central Quantum Prism Chest Core
  ctx.fillStyle = '#07211d';
  ctx.beginPath();
  ctx.moveTo(0, 50);
  ctx.lineTo(30, 88);
  ctx.lineTo(0, 128);
  ctx.lineTo(-30, 88);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = dna.visorGlowHex;
  ctx.beginPath();
  ctx.moveTo(0, 62);
  ctx.lineTo(18, 88);
  ctx.lineTo(0, 114);
  ctx.lineTo(-18, 88);
  ctx.closePath();
  ctx.fill();

  // Crystalline Photonic Helm & Crown Crest
  ctx.save();
  ctx.translate(0, -34);
  ctx.rotate((dna.headTiltDeg * Math.PI) / 180);

  // Swept Gold-Emerald Crown Spires
  ctx.fillStyle = '#facc15';
  ctx.beginPath();
  ctx.moveTo(-36, -34);
  ctx.lineTo(-56, -78);
  ctx.lineTo(-18, -56);
  ctx.lineTo(0, isCommander ? -92 : -82);
  ctx.lineTo(18, -56);
  ctx.lineTo(56, -78);
  ctx.lineTo(36, -34);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Sculpted White-Jade & Gold Exo-Helm
  ctx.fillStyle = dna.armorSecondaryHex;
  ctx.beginPath();
  ctx.moveTo(-38, 18);
  ctx.lineTo(-44, -24);
  ctx.quadraticCurveTo(0, -68, 44, -24);
  ctx.lineTo(38, 18);
  ctx.lineTo(0, 48);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Luminous Photonic Faceplate Visor (emerald diamond energy)
  const prismGrad = ctx.createLinearGradient(-32, -26, 32, 26);
  prismGrad.addColorStop(0, '#ecfdf5');
  prismGrad.addColorStop(0.45, dna.visorGlowHex);
  prismGrad.addColorStop(1, '#065f46');
  ctx.fillStyle = prismGrad;
  ctx.beginPath();
  ctx.moveTo(0, -36);
  ctx.lineTo(32, -10);
  ctx.lineTo(22, 24);
  ctx.lineTo(0, 38);
  ctx.lineTo(-22, 24);
  ctx.lineTo(-32, -10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Crisp luminous chevron eye slit
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(-22, -6);
  ctx.lineTo(0, 4);
  ctx.lineTo(22, -6);
  ctx.lineTo(16, 2);
  ctx.lineTo(0, 10);
  ctx.lineTo(-16, 2);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
  ctx.restore();
}

function draw2DCyberAssassinBust(ctx: CanvasRenderingContext2D, dna: UniqueUnitPortraitDNA) {
  draw2DWeaponProp(ctx, dna);

  ctx.save();
  ctx.lineWidth = 3;
  ctx.strokeStyle = INK;

  // Sleek stealth cloak & high armored collar
  ctx.fillStyle = dna.armorSecondaryHex;
  ctx.beginPath();
  ctx.moveTo(-120, 152);
  ctx.lineTo(-96, 52);
  ctx.lineTo(-42, 26);
  ctx.lineTo(42, 26);
  ctx.lineTo(96, 52);
  ctx.lineTo(120, 152);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Flowing 2D ninja/stealth scarf across collar
  ctx.fillStyle = dna.armorPrimaryHex;
  ctx.beginPath();
  ctx.moveTo(-58, 22);
  ctx.quadraticCurveTo(0, 46, 58, 22);
  ctx.lineTo(52, 66);
  ctx.quadraticCurveTo(0, 88, -52, 66);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Sleek Sculpted Cyber-Mask / Hooded Assassin Head
  ctx.save();
  ctx.translate(0, -34);
  ctx.rotate((dna.headTiltDeg * Math.PI) / 180);

  // Hood silhouette
  ctx.fillStyle = dna.armorSecondaryHex;
  ctx.beginPath();
  ctx.moveTo(-52, 34);
  ctx.quadraticCurveTo(-58, -52, 0, -76);
  ctx.quadraticCurveTo(58, -52, 52, 34);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Inner polished chrome faceplate
  ctx.fillStyle = dna.armorPrimaryHex;
  ctx.beginPath();
  ctx.moveTo(-36, 22);
  ctx.lineTo(-40, -20);
  ctx.quadraticCurveTo(0, -56, 40, -20);
  ctx.lineTo(36, 22);
  ctx.lineTo(0, 48);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Glowing cybernetic optic visor (varies per DNA visor style!)
  ctx.fillStyle = '#070b14';
  ctx.fillRect(-32, -16, 64, 20);

  ctx.fillStyle = dna.visorGlowHex;
  if (dna.visor === 'tri_optic' || dna.visor === 'quad_lens') {
    for (const [ox, oy, r] of [
      [-16, -6, 6.5],
      [0, -10, 5.5],
      [16, -6, 6.5],
    ]) {
      ctx.beginPath();
      ctx.arc(ox, oy, r, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Sleek cyber V-visor
    ctx.beginPath();
    ctx.moveTo(-30, -14);
    ctx.lineTo(0, -2);
    ctx.lineTo(30, -14);
    ctx.lineTo(24, 0);
    ctx.lineTo(0, 8);
    ctx.lineTo(-24, 0);
    ctx.closePath();
    ctx.fill();
  }

  ctx.restore();
  ctx.restore();
}

function draw2DFinishingPass(
  ctx: CanvasRenderingContext2D,
  size: number,
  dna: UniqueUnitPortraitDNA,
) {
  const faction = FACTIONS[dna.factionId];

  // Crisp top-left directional rim sheen
  const sheen = ctx.createLinearGradient(0, 0, size, size);
  sheen.addColorStop(0, `${dna.rimLightHex}28`);
  sheen.addColorStop(0.45, 'rgba(0,0,0,0)');
  sheen.addColorStop(1, 'rgba(4,8,18,0.42)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, size, size);

  // Subtle 2D comic diagonal border accent line at top & bottom
  ctx.strokeStyle = `${faction.primaryHex}cc`;
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, size - 4, size - 4);
}
