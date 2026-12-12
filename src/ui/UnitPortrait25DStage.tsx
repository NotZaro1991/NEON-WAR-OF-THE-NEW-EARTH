import React, { useEffect, useMemo, useRef, useState } from 'react';
import { FACTIONS, FactionId } from '../game/data/factions';
import {
  getPresentationCategoryMeta,
  resolvePresentationCategory,
} from '../game/data/unitPresentationSystem';
import { UNIT_TEMPLATES, UnitCategory, UnitClassId } from '../game/data/unitTemplates';
import { UnitActionAnimMode } from './AnimatedUnitAction3D';

export type Unit25DArchetype =
  | 'infantry'
  | 'heavy_infantry'
  | 'sniper_recon'
  | 'tank'
  | 'artillery'
  | 'mech'
  | 'aircraft'
  | 'naval'
  | 'drone'
  | 'harvester'
  | 'commander';

export type Unit25DVisorShape =
  | 'slit'
  | 'dual_eye'
  | 't_visor'
  | 'cyclops_lens'
  | 'tri_sensor'
  | 'crown_optic'
  | 'cockpit_canopy';

export type Unit25DWeaponVisual =
  | 'rifle'
  | 'railgun'
  | 'plasma_cannon'
  | 'heavy_gatling'
  | 'dual_cannon'
  | 'missile_pods'
  | 'beam_emitter'
  | 'artillery_howitzer'
  | 'emp_lance'
  | 'harvest_laser'
  | 'naval_battery';

export type Unit25DShoulderVariant =
  | 'pauldron_heavy'
  | 'rocket_rack'
  | 'antenna_array'
  | 'wing_fins'
  | 'crystal_spires'
  | 'shield_projector'
  | 'radar_dish'
  | 'twin_thrusters';

export type Unit25DCamoPattern =
  | 'hazard_stripe'
  | 'hex_mesh'
  | 'tactical_chevron'
  | 'carbon_weave'
  | 'tiger_slate'
  | 'imperial_trim'
  | 'circuit_veins'
  | 'brushed_plate';

export interface Unit25DVisualSpec {
  unitClassId: UnitClassId;
  factionId: FactionId;
  unitName: string;
  callsignStamp: string;
  archetype: Unit25DArchetype;
  chassisStyle: number;
  visorShape: Unit25DVisorShape;
  weaponVisual: Unit25DWeaponVisual;
  shoulderVariant: Unit25DShoulderVariant;
  camoPattern: Unit25DCamoPattern;
  primaryMetalHex: string;
  secondaryMetalHex: string;
  armorShadowHex: string;
  trimAccentHex: string;
  emissiveCoreHex: string;
  backdropTopHex: string;
  backdropBottomHex: string;
  barrelCount: number;
  silhouetteScale: number;
  headTiltDeg: number;
  uniqueSeed: number;
  fingerprintKey: string;
}

function hashStringFNV1a(input: string, seed = 2166136261): number {
  let h = seed >>> 0;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

function seededUnit(seed: number, salt: number): number {
  let x = (seed ^ Math.imul(salt + 1, 0x9e3779b1)) >>> 0;
  x ^= x >>> 16;
  x = Math.imul(x, 0x85ebca6b) >>> 0;
  x ^= x >>> 13;
  x = Math.imul(x, 0xc2b2ae35) >>> 0;
  x ^= x >>> 16;
  return (x >>> 0) / 0xffffffff;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const num = parseInt(clean.length === 3 ? clean.replace(/(.)/g, '$1$1') : clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function shiftHexColor(hex: string, deltaR: number, deltaG: number, deltaB: number): string {
  const [r, g, b] = hexToRgb(hex);
  const clamp = (v: number) => Math.max(12, Math.min(242, Math.round(v)));
  const toHex = (v: number) => clamp(v).toString(16).padStart(2, '0');
  return `#${toHex(r + deltaR)}${toHex(g + deltaG)}${toHex(b + deltaB)}`;
}

const FACTION_METALLIC_BASES: Record<
  FactionId,
  {
    metalPrimary: string[];
    metalSecondary: string[];
    shadow: string;
    trim: string[];
    emissive: string[];
    bgTop: string;
    bgBottom: string;
  }
> = {
  [FactionId.NovaAlliance]: {
    // NEO CORPS — Gunmetal / Titanium Silver + Restrained Cyan-Blue Core
    metalPrimary: ['#465568', '#526277', '#3E4D60', '#5B6C82', '#495A6E'],
    metalSecondary: ['#7A8DA3', '#8A9DB2', '#6C7F94', '#94A6BA'],
    shadow: '#141D28',
    trim: ['#38BDF8', '#60A5FA', '#94A3B8', '#E2E8F0', '#22D3EE'],
    emissive: ['#38BDF8', '#22D3EE', '#7DD3FC', '#60A5FA'],
    bgTop: '#0B1624',
    bgBottom: '#060B12',
  },
  [FactionId.IronLegion]: {
    // IRON REIGN — Forged Dark Steel / Graphite + Restrained Crimson-Amber Core
    metalPrimary: ['#3B3E46', '#464850', '#32353C', '#4D474B', '#3E3A3D'],
    metalSecondary: ['#6E727C', '#7A767A', '#5E626B', '#877B78'],
    shadow: '#141215',
    trim: ['#DC2626', '#EF4444', '#D97706', '#94A3B8', '#B91C1C'],
    emissive: ['#EF4444', '#F97316', '#DC2626', '#F59E0B'],
    bgTop: '#1A1114',
    bgBottom: '#090709',
  },
  [FactionId.PhantomOrder]: {
    // VOID SYNDICATE — Obsidian / Stealth Matte Alloy + Restrained Violet-Silver Core
    metalPrimary: ['#2F2B40', '#38334D', '#272436', '#413B57', '#332F46'],
    metalSecondary: ['#605B7A', '#6E698A', '#534F6B', '#7C7596'],
    shadow: '#100D1A',
    trim: ['#A855F7', '#C084FC', '#818CF8', '#94A3B8', '#9333EA'],
    emissive: ['#A855F7', '#C084FC', '#8B5CF6', '#38BDF8'],
    bgTop: '#151024',
    bgBottom: '#07060F',
  },
  [FactionId.CrystalSyndicate]: {
    // TITAN FEDERATION — Emerald Titanium / Brushed Alloy + Restrained Emerald-Gold Core
    metalPrimary: ['#344B45', '#3E5750', '#2D423D', '#476158', '#384F4A'],
    metalSecondary: ['#6F8A80', '#819A8D', '#627B72', '#95A58E'],
    shadow: '#0E1916',
    trim: ['#10B981', '#EAB308', '#34D399', '#D4AF37', '#CBD5E1'],
    emissive: ['#22C55E', '#34D399', '#FACC15', '#10B981'],
    bgTop: '#0C1B17',
    bgBottom: '#060D0B',
  },
};

const VISOR_SHAPES: readonly Unit25DVisorShape[] = [
  'slit',
  'dual_eye',
  't_visor',
  'cyclops_lens',
  'tri_sensor',
  'crown_optic',
  'cockpit_canopy',
];

const SHOULDER_VARIANTS: readonly Unit25DShoulderVariant[] = [
  'pauldron_heavy',
  'rocket_rack',
  'antenna_array',
  'wing_fins',
  'crystal_spires',
  'shield_projector',
  'radar_dish',
  'twin_thrusters',
];

const CAMO_PATTERNS: readonly Unit25DCamoPattern[] = [
  'hazard_stripe',
  'hex_mesh',
  'tactical_chevron',
  'carbon_weave',
  'tiger_slate',
  'imperial_trim',
  'circuit_veins',
  'brushed_plate',
];

const specCache = new Map<string, Unit25DVisualSpec>();

/**
 * Deterministically builds a 100% unique 2.5D portrait/dossier visual design
 * directly from each unit's exact name, ID, category, weapon, and canonical faction.
 */
export function getUnit25DVisualSpec(
  unitClassId: UnitClassId,
  fallbackFactionId: FactionId = FactionId.NovaAlliance,
): Unit25DVisualSpec {
  const tpl = UNIT_TEMPLATES[unitClassId];
  const factionId = tpl?.factionOnly ?? fallbackFactionId;
  const cacheKey = `${unitClassId}::${factionId}`;
  const cached = specCache.get(cacheKey);
  if (cached) return cached;

  const nameText = tpl?.name ?? String(unitClassId);
  const fullSig = `${unitClassId}|${nameText}|${tpl?.designation ?? ''}|${tpl?.role ?? ''}|${tpl?.rosterCode ?? ''}`;
  const seed = hashStringFNV1a(fullSig);
  const seed2 = hashStringFNV1a(`${nameText}::${unitClassId}::${factionId}`, 0x811c9dc5);

  const presCat = resolvePresentationCategory(unitClassId);
  const lower = `${nameText} ${tpl?.designation ?? ''} ${tpl?.role ?? ''} ${unitClassId}`.toLowerCase();

  let archetype: Unit25DArchetype = 'infantry';
  if (
    unitClassId === UnitClassId.NeonHarvester ||
    /เก็บแร่|harvester|miner|ขุดแร่|วิศวกร|ซ่อม|engineer/.test(lower)
  ) {
    archetype = 'harvester';
  } else if (tpl?.isNaval || tpl?.category === UnitCategory.Naval) {
    archetype = 'naval';
  } else if (tpl?.isAircraft || tpl?.category === UnitCategory.Aircraft) {
    archetype = 'aircraft';
  } else if (presCat === 'drones' || /โดรน|drone|probe|scout_orb|sentinel_bot/.test(lower)) {
    archetype = 'drone';
  } else if (presCat === 'commanders' || /ผู้บัญชาการ|จอมพล|ราชินี|จอมทัพ|commander|hero|apex|leviathan|worldbreaker/.test(lower)) {
    archetype = 'commander';
  } else if (presCat === 'mechs' || /เมค|หุ่นรบ|ไททัน|โกไลแอท|วอล์กเกอร์|mech|walker|titan|colossus|goliath|strider/.test(lower)) {
    archetype = 'mech';
  } else if (presCat === 'artillery' || tpl?.category === UnitCategory.Artillery || /ปืนใหญ่|จรวด|มิสไซล์|artillery|howitzer|mortar|siege|mlrs/.test(lower)) {
    archetype = 'artillery';
  } else if (presCat === 'tanks' || tpl?.category === UnitCategory.Vehicle || /รถถัง|ยานเกราะ|tank|apc|ifv|hover|carrier/.test(lower)) {
    archetype = 'tank';
  } else if (
    tpl?.canCloak ||
    /สไนเปอร์|ซุ่มยิง|ลอบเร้น|ลาดตระเวน|พรางตัว|เงา|sniper|recon|stealth|ghost|phantom|assassin|shadow/.test(lower)
  ) {
    archetype = 'sniper_recon';
  } else if (
    presCat === 'heavy_infantry' ||
    presCat === 'elite_soldiers' ||
    /หนัก|ทะลวง|เกราะ|ช็อก|จู่โจม|heavy|assault|juggernaut|breacher|vanguard|exo|commando/.test(lower)
  ) {
    archetype = 'heavy_infantry';
  }

  let weaponVisual: Unit25DWeaponVisual = 'rifle';
  if (archetype === 'harvester') {
    weaponVisual = 'harvest_laser';
  } else if (archetype === 'naval') {
    weaponVisual = 'naval_battery';
  } else if (archetype === 'artillery' || /จรวด|ขีปนาวุธ|มิสไซล์|missile|rocket/.test(lower)) {
    weaponVisual = /จรวด|ขีปนาวุธ|มิสไซล์|missile|rocket/.test(lower)
      ? 'missile_pods'
      : 'artillery_howitzer';
  } else if (/เรลกัน|สไนเปอร์|rail|sniper|gauss|marksman/.test(lower)) {
    weaponVisual = 'railgun';
  } else if (/emp|คลื่น|รบกวน|ไซเบอร์|cyber|disrupt|void|shadow/.test(lower)) {
    weaponVisual = 'emp_lance';
  } else if (/เลเซอร์|อนุภาค|ควอนตัม|คริสตัล|beam|laser|prism|quantum|ion/.test(lower)) {
    weaponVisual = 'beam_emitter';
  } else if (/พลาสมา|plasma|fusion|melta|flame|ไฟ/.test(lower)) {
    weaponVisual = 'plasma_cannon';
  } else if (/ปืนกล|แกตลิ่ง|gatling|minigun|vulcan|shredder|flak/.test(lower)) {
    weaponVisual = 'heavy_gatling';
  } else if (archetype === 'tank' || archetype === 'mech' || /คู่|twin|dual|double|heavy/.test(lower)) {
    weaponVisual = 'dual_cannon';
  }

  const palette = FACTION_METALLIC_BASES[factionId] ?? FACTION_METALLIC_BASES[FactionId.NovaAlliance];
  const r1 = seededUnit(seed, 1);
  const r2 = seededUnit(seed, 2);
  const r3 = seededUnit(seed, 3);
  const r4 = seededUnit(seed2, 4);
  const r5 = seededUnit(seed2, 5);
  const r6 = seededUnit(seed, 6);
  const r7 = seededUnit(seed2, 7);

  // Subtle per-unit metallic tone micro-variation so no two units share identical metal tint
  const baseMetal = palette.metalPrimary[Math.floor(r1 * palette.metalPrimary.length)];
  const deltaTone = Math.round((r4 - 0.5) * 26);
  const deltaCool = Math.round((r5 - 0.5) * 18);
  const primaryMetalHex = shiftHexColor(baseMetal, deltaTone, deltaTone + Math.round(deltaCool * 0.4), deltaTone + deltaCool);
  const secondaryMetalHex = shiftHexColor(
    palette.metalSecondary[Math.floor(r2 * palette.metalSecondary.length)],
    Math.round((r6 - 0.5) * 20),
    Math.round((r6 - 0.5) * 18),
    Math.round((r7 - 0.5) * 20),
  );
  const trimAccentHex = palette.trim[Math.floor(r3 * palette.trim.length)];
  const emissiveCoreHex = palette.emissive[Math.floor(r4 * palette.emissive.length)];

  const chassisStyle = seed % 8;
  const visorShape =
    archetype === 'aircraft' || archetype === 'tank' || archetype === 'naval'
      ? 'cockpit_canopy'
      : VISOR_SHAPES[(seed >>> 3) % (VISOR_SHAPES.length - 1)];
  const shoulderVariant = SHOULDER_VARIANTS[(seed2 >>> 2) % SHOULDER_VARIANTS.length];
  const camoPattern = CAMO_PATTERNS[(seed >>> 6) % CAMO_PATTERNS.length];
  const barrelCount =
    weaponVisual === 'dual_cannon' || weaponVisual === 'naval_battery'
      ? 2 + (seed % 2)
      : weaponVisual === 'heavy_gatling' || weaponVisual === 'missile_pods'
        ? 4 + (seed % 3)
        : 1 + (seed % 2);
  const silhouetteScale = Number((0.92 + r6 * 0.16).toFixed(3));
  const headTiltDeg = Number(((r7 - 0.5) * 10).toFixed(2));
  const callsignStamp = (
    tpl?.rosterCode ??
    `${FACTIONS[factionId]?.shortCode ?? 'NW'}-${String((seed % 899) + 100)}`
  ).toUpperCase();

  const fingerprintKey = [
    unitClassId,
    archetype,
    `ch${chassisStyle}`,
    visorShape,
    weaponVisual,
    shoulderVariant,
    camoPattern,
    primaryMetalHex,
    trimAccentHex,
    `b${barrelCount}`,
    `s${seed.toString(16)}`,
  ].join(':');

  const spec: Unit25DVisualSpec = {
    unitClassId,
    factionId,
    unitName: nameText,
    callsignStamp,
    archetype,
    chassisStyle,
    visorShape,
    weaponVisual,
    shoulderVariant,
    camoPattern,
    primaryMetalHex,
    secondaryMetalHex,
    armorShadowHex: palette.shadow,
    trimAccentHex,
    emissiveCoreHex,
    backdropTopHex: palette.bgTop,
    backdropBottomHex: palette.bgBottom,
    barrelCount,
    silhouetteScale,
    headTiltDeg,
    uniqueSeed: seed,
    fingerprintKey,
  };

  specCache.set(cacheKey, spec);
  return spec;
}

function drawPolygon(
  ctx: CanvasRenderingContext2D,
  pts: Array<[number, number]>,
  fill: string | CanvasGradient,
  stroke?: string,
  lineWidth = 1.4,
): void {
  if (pts.length < 3) return;
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i += 1) {
    ctx.lineTo(pts[i][0], pts[i][1]);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
}

function drawCamoDetail(
  ctx: CanvasRenderingContext2D,
  spec: Unit25DVisualSpec,
  x: number,
  y: number,
  w: number,
  h: number,
): void {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  if (spec.camoPattern === 'hazard_stripe') {
    ctx.strokeStyle = `${spec.trimAccentHex}66`;
    ctx.lineWidth = Math.max(2, w * 0.035);
    for (let i = -h; i < w + h; i += Math.max(8, w * 0.14)) {
      ctx.beginPath();
      ctx.moveTo(x + i, y);
      ctx.lineTo(x + i - h * 0.65, y + h);
      ctx.stroke();
    }
  } else if (spec.camoPattern === 'tactical_chevron') {
    ctx.strokeStyle = `${spec.trimAccentHex}72`;
    ctx.lineWidth = Math.max(1.5, w * 0.024);
    for (let row = 0; row < 3; row += 1) {
      const cy = y + h * (0.28 + row * 0.22);
      ctx.beginPath();
      ctx.moveTo(x + w * 0.24, cy - h * 0.08);
      ctx.lineTo(x + w * 0.5, cy + h * 0.08);
      ctx.lineTo(x + w * 0.76, cy - h * 0.08);
      ctx.stroke();
    }
  } else if (spec.camoPattern === 'hex_mesh') {
    ctx.strokeStyle = `${spec.secondaryMetalHex}44`;
    ctx.lineWidth = 1;
    const step = Math.max(7, w * 0.15);
    for (let gx = x; gx < x + w; gx += step) {
      for (let gy = y; gy < y + h; gy += step) {
        ctx.strokeRect(gx, gy, step * 0.72, step * 0.72);
      }
    }
  } else if (spec.camoPattern === 'circuit_veins') {
    ctx.strokeStyle = `${spec.emissiveCoreHex}4A`;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(x + w * 0.2, y + h * 0.18);
    ctx.lineTo(x + w * 0.42, y + h * 0.42);
    ctx.lineTo(x + w * 0.42, y + h * 0.76);
    ctx.moveTo(x + w * 0.8, y + h * 0.22);
    ctx.lineTo(x + w * 0.58, y + h * 0.48);
    ctx.lineTo(x + w * 0.58, y + h * 0.82);
    ctx.stroke();
  } else {
    // Brushed metallic bevel lines
    ctx.strokeStyle = 'rgba(255,255,255,0.11)';
    ctx.lineWidth = 1.1;
    for (let r = 0; r < 4; r += 1) {
      const ly = y + h * (0.2 + r * 0.2);
      ctx.beginPath();
      ctx.moveTo(x + w * 0.1, ly);
      ctx.lineTo(x + w * 0.9, ly);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawMetallicArmorGradient(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  spec: Unit25DVisualSpec,
): CanvasGradient {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  g.addColorStop(0, spec.secondaryMetalHex);
  g.addColorStop(0.42, spec.primaryMetalHex);
  g.addColorStop(0.84, shiftHexColor(spec.primaryMetalHex, -26, -26, -26));
  g.addColorStop(1, spec.armorShadowHex);
  return g;
}

function drawHumanoidOrMechSubject(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  spec: Unit25DVisualSpec,
  t: number,
  actionMode: UnitActionAnimMode,
  compact: boolean,
): void {
  const cx = w * 0.5;
  const cy = compact ? h * 0.58 : h * 0.48;
  const s = Math.min(w, h) * (compact ? 0.44 : 0.34) * spec.silhouetteScale;

  const isMech = spec.archetype === 'mech' || spec.archetype === 'commander';
  const isHeavy = spec.archetype === 'heavy_infantry' || isMech;
  const isRecon = spec.archetype === 'sniper_recon';

  const breathY = Math.sin(t * 2.1 + (spec.uniqueSeed % 9)) * (compact ? 0.6 : 4.2);
  const recoilX =
    actionMode === 'attack' ? Math.sin(t * 16) * (compact ? 1 : 5.5) : 0;
  const shakeX =
    actionMode === 'damaged' ? Math.sin(t * 28) * (compact ? 0.8 : 3.2) : 0;

  ctx.save();
  ctx.translate(cx + recoilX + shakeX, cy + breathY);

  // Subtle rim aura behind silhouette (restrained, realistic studio rim lighting)
  const rim = ctx.createRadialGradient(0, -s * 0.25, s * 0.15, 0, 0, s * 1.38);
  rim.addColorStop(0, `${spec.emissiveCoreHex}26`);
  rim.addColorStop(0.55, `${spec.trimAccentHex}10`);
  rim.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = rim;
  ctx.beginPath();
  ctx.arc(0, -s * 0.1, s * 1.38, 0, Math.PI * 2);
  ctx.fill();

  const bodyGrad = drawMetallicArmorGradient(ctx, -s, -s, s, s, spec);
  const darkMetal = shiftHexColor(spec.primaryMetalHex, -32, -32, -32);
  const brightEdge = `${spec.secondaryMetalHex}CC`;

  // Back-mounted silhouette gear based on shoulderVariant (creates distinctive silhouette per unit)
  if (spec.shoulderVariant === 'rocket_rack' || spec.shoulderVariant === 'twin_thrusters') {
    for (const side of [-1, 1]) {
      drawPolygon(
        ctx,
        [
          [side * s * 0.54, -s * 0.92],
          [side * s * 0.92, -s * 0.84],
          [side * s * 0.86, -s * 0.24],
          [side * s * 0.48, -s * 0.3],
        ],
        darkMetal,
        brightEdge,
        1.2,
      );
      // Missile cells / thruster vents
      for (let i = 0; i < 3; i += 1) {
        ctx.fillStyle =
          spec.shoulderVariant === 'twin_thrusters' ? `${spec.emissiveCoreHex}AA` : '#D97706';
        ctx.beginPath();
        ctx.arc(side * s * (0.65 + i * 0.08), -s * (0.72 - i * 0.08), s * 0.045, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (spec.shoulderVariant === 'wing_fins' || spec.shoulderVariant === 'crystal_spires') {
    for (const side of [-1, 1]) {
      drawPolygon(
        ctx,
        [
          [side * s * 0.44, -s * 0.44],
          [side * s * 1.18, -s * 1.05],
          [side * s * 1.04, -s * 0.36],
          [side * s * 0.56, -s * 0.08],
        ],
        spec.shoulderVariant === 'crystal_spires'
          ? drawMetallicArmorGradient(ctx, 0, -s, side * s, 0, spec)
          : darkMetal,
        `${spec.trimAccentHex}99`,
        1.4,
      );
    }
  } else if (spec.shoulderVariant === 'antenna_array' || spec.shoulderVariant === 'radar_dish') {
    ctx.strokeStyle = spec.secondaryMetalHex;
    ctx.lineWidth = Math.max(1.5, s * 0.032);
    ctx.beginPath();
    ctx.moveTo(-s * 0.56, -s * 0.45);
    ctx.lineTo(-s * 0.72, -s * 1.16);
    ctx.moveTo(s * 0.52, -s * 0.5);
    ctx.lineTo(s * 0.68, -s * 0.98);
    ctx.stroke();
    ctx.fillStyle = spec.emissiveCoreHex;
    ctx.beginPath();
    ctx.arc(-s * 0.72, -s * 1.16, s * 0.045, 0, Math.PI * 2);
    ctx.fill();
  }

  // Broad armored torso & chest chassis (3D beveled plates)
  const shoulderW = isMech ? 1.16 : isHeavy ? 1.04 : isRecon ? 0.78 : 0.88;
  const torsoPts: Array<[number, number]> = [
    [-s * shoulderW, -s * 0.18],
    [-s * (shoulderW * 0.72), -s * 0.52],
    [s * (shoulderW * 0.72), -s * 0.52],
    [s * shoulderW, -s * 0.18],
    [s * (shoulderW * 0.84), s * 0.68],
    [0, s * 0.82],
    [-s * (shoulderW * 0.84), s * 0.68],
  ];
  drawPolygon(ctx, torsoPts, bodyGrad, brightEdge, 1.5);
  drawCamoDetail(ctx, spec, -s * shoulderW * 0.75, -s * 0.42, s * shoulderW * 1.5, s * 0.98);

  // Heavy Pauldrons / Shoulder Armor
  const pauldronScale = isHeavy ? 1.12 : 0.9;
  for (const side of [-1, 1]) {
    const pPts: Array<[number, number]> = [
      [side * s * 0.48, -s * 0.48],
      [side * s * (0.98 * pauldronScale), -s * 0.34],
      [side * s * (1.14 * pauldronScale), s * 0.18],
      [side * s * (0.76 * pauldronScale), s * 0.38],
      [side * s * 0.48, s * 0.12],
    ];
    drawPolygon(
      ctx,
      pPts,
      drawMetallicArmorGradient(ctx, side * s * 0.4, -s * 0.5, side * s * 1.2, s * 0.4, spec),
      `${spec.secondaryMetalHex}DD`,
      1.6,
    );
    // Rim light highlight stroke on top shoulder edge
    ctx.strokeStyle = `${spec.trimAccentHex}B8`;
    ctx.lineWidth = Math.max(1.2, s * 0.028);
    ctx.beginPath();
    ctx.moveTo(side * s * 0.52, -s * 0.44);
    ctx.lineTo(side * s * (0.95 * pauldronScale), -s * 0.3);
    ctx.stroke();
  }

  // Chest Reactor Core / Armor Collar
  drawPolygon(
    ctx,
    [
      [-s * 0.42, -s * 0.36],
      [s * 0.42, -s * 0.36],
      [s * 0.32, s * 0.24],
      [0, s * 0.38],
      [-s * 0.32, s * 0.24],
    ],
    darkMetal,
    `${spec.secondaryMetalHex}88`,
    1.2,
  );

  // Restrained Energy Core / Status Vent in chest
  const corePulse = 0.78 + Math.sin(t * 3.4) * 0.22;
  ctx.save();
  ctx.fillStyle = spec.emissiveCoreHex;
  ctx.globalAlpha = 0.85 * corePulse;
  if (spec.chassisStyle % 3 === 0) {
    drawPolygon(
      ctx,
      [
        [0, -s * 0.16],
        [s * 0.14, 0],
        [0, s * 0.16],
        [-s * 0.14, 0],
      ],
      spec.emissiveCoreHex,
    );
  } else if (spec.chassisStyle % 3 === 1) {
    ctx.fillRect(-s * 0.16, -s * 0.06, s * 0.32, s * 0.11);
  } else {
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.11, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Sculpted Helmet / Mech Head (unique geometry per chassisStyle & visorShape)
  ctx.save();
  ctx.translate(0, -s * 0.62);
  ctx.rotate((spec.headTiltDeg * Math.PI) / 180);

  const headW = isMech ? s * 0.42 : isHeavy ? s * 0.38 : s * 0.33;
  const headH = isMech ? s * 0.4 : s * 0.38;
  const crownPeak = spec.chassisStyle % 2 === 0 ? -headH * 1.05 : -headH * 0.92;
  drawPolygon(
    ctx,
    [
      [-headW * 0.72, -headH * 0.82],
      [0, crownPeak],
      [headW * 0.72, -headH * 0.82],
      [headW, -headH * 0.12],
      [headW * 0.78, headH * 0.66],
      [0, headH * 0.86],
      [-headW * 0.78, headH * 0.66],
      [-headW, -headH * 0.12],
    ],
    drawMetallicArmorGradient(ctx, -headW, -headH, headW, headH, spec),
    `${spec.secondaryMetalHex}EE`,
    1.6,
  );

  // Faceplate / Respirator chin guard
  drawPolygon(
    ctx,
    [
      [-headW * 0.56, headH * 0.16],
      [headW * 0.56, headH * 0.16],
      [headW * 0.4, headH * 0.74],
      [0, headH * 0.82],
      [-headW * 0.4, headH * 0.74],
    ],
    darkMetal,
    'rgba(255,255,255,0.2)',
    1,
  );

  // Restrained Illuminated Visor / Optic Sensor
  ctx.save();
  ctx.shadowColor = spec.emissiveCoreHex;
  ctx.shadowBlur = compact ? 4 : 9;
  ctx.fillStyle = spec.emissiveCoreHex;
  if (spec.visorShape === 'dual_eye') {
    drawPolygon(
      ctx,
      [
        [-headW * 0.62, -headH * 0.12],
        [-headW * 0.14, -headH * 0.02],
        [-headW * 0.22, headH * 0.16],
        [-headW * 0.58, headH * 0.08],
      ],
      spec.emissiveCoreHex,
    );
    drawPolygon(
      ctx,
      [
        [headW * 0.62, -headH * 0.12],
        [headW * 0.14, -headH * 0.02],
        [headW * 0.22, headH * 0.16],
        [headW * 0.58, headH * 0.08],
      ],
      spec.trimAccentHex,
    );
  } else if (spec.visorShape === 't_visor') {
    ctx.fillRect(-headW * 0.64, -headH * 0.14, headW * 1.28, headH * 0.18);
    ctx.fillRect(-headW * 0.12, -headH * 0.06, headW * 0.24, headH * 0.48);
  } else if (spec.visorShape === 'cyclops_lens') {
    ctx.beginPath();
    ctx.arc(0, -headH * 0.04, headW * 0.28, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(-headW * 0.06, -headH * 0.09, headW * 0.08, 0, Math.PI * 2);
    ctx.fill();
  } else if (spec.visorShape === 'tri_sensor') {
    for (const [ox, oy] of [
      [-headW * 0.34, -headH * 0.02],
      [0, -headH * 0.22],
      [headW * 0.34, -headH * 0.02],
    ]) {
      ctx.beginPath();
      ctx.arc(ox, oy, headW * 0.13, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (spec.visorShape === 'crown_optic') {
    drawPolygon(
      ctx,
      [
        [-headW * 0.68, -headH * 0.18],
        [0, -headH * 0.02],
        [headW * 0.68, -headH * 0.18],
        [headW * 0.54, headH * 0.12],
        [0, headH * 0.22],
        [-headW * 0.54, headH * 0.12],
      ],
      spec.emissiveCoreHex,
    );
  } else {
    // Classic angular slit visor
    drawPolygon(
      ctx,
      [
        [-headW * 0.66, -headH * 0.1],
        [headW * 0.66, -headH * 0.1],
        [headW * 0.52, headH * 0.14],
        [-headW * 0.52, headH * 0.14],
      ],
      spec.emissiveCoreHex,
    );
  }
  ctx.restore();
  ctx.restore();

  // Foreground Signature Weapon Silhouette (Right / Diagonal Front)
  ctx.save();
  ctx.translate(s * 0.42, s * 0.26);
  ctx.rotate(-0.24);
  const wLen =
    spec.weaponVisual === 'railgun' || spec.weaponVisual === 'emp_lance' ? s * 1.25 : s * 0.96;
  const wThick =
    spec.weaponVisual === 'heavy_gatling' || spec.weaponVisual === 'plasma_cannon'
      ? s * 0.22
      : s * 0.14;
  drawPolygon(
    ctx,
    [
      [-s * 0.34, -wThick * 0.6],
      [wLen * 0.72, -wThick * 0.5],
      [wLen, -wThick * 0.18],
      [wLen, wThick * 0.24],
      [wLen * 0.64, wThick * 0.6],
      [-s * 0.34, wThick * 0.55],
    ],
    darkMetal,
    brightEdge,
    1.2,
  );
  // Subtle weapon energy rail / muzzle vent
  ctx.fillStyle = actionMode === 'attack' ? '#FFFFFF' : spec.emissiveCoreHex;
  ctx.fillRect(wLen * 0.14, -wThick * 0.14, wLen * 0.58, Math.max(2, wThick * 0.22));
  if (actionMode === 'attack' && !compact) {
    const flash = ctx.createRadialGradient(wLen, 0, 2, wLen, 0, s * 0.44);
    flash.addColorStop(0, '#FFFFFF');
    flash.addColorStop(0.35, `${spec.emissiveCoreHex}CC`);
    flash.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = flash;
    ctx.beginPath();
    ctx.arc(wLen, 0, s * 0.44, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Defend hexagonal energy shield veil
  if (actionMode === 'defend' && !compact) {
    ctx.save();
    ctx.strokeStyle = `${spec.emissiveCoreHex}AA`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < 6; i += 1) {
      const a = (Math.PI / 3) * i - Math.PI / 6;
      const rx = Math.cos(a) * s * 1.28;
      const ry = Math.sin(a) * s * 1.18 - s * 0.12;
      if (i === 0) ctx.moveTo(rx, ry);
      else ctx.lineTo(rx, ry);
    }
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

function drawVehicleAirNavalDroneSubject(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  spec: Unit25DVisualSpec,
  t: number,
  actionMode: UnitActionAnimMode,
  compact: boolean,
): void {
  const cx = w * 0.5;
  const cy = compact ? h * 0.54 : h * 0.46;
  const s = Math.min(w, h) * (compact ? 0.44 : 0.35) * spec.silhouetteScale;

  const hoverY =
    spec.archetype === 'aircraft' || spec.archetype === 'drone'
      ? Math.sin(t * 2.5 + spec.uniqueSeed) * (compact ? 1 : 6.5)
      : Math.sin(t * 1.4) * (compact ? 0.3 : 1.5);
  const recoilX = actionMode === 'attack' ? Math.sin(t * 15) * (compact ? 1 : 4.5) : 0;

  ctx.save();
  ctx.translate(cx + recoilX, cy + hoverY);

  const hullGrad = drawMetallicArmorGradient(ctx, -s * 1.2, -s * 0.7, s * 1.2, s * 0.7, spec);
  const darkMetal = shiftHexColor(spec.primaryMetalHex, -34, -34, -34);
  const edgeStroke = `${spec.secondaryMetalHex}DD`;

  if (spec.archetype === 'aircraft') {
    // 2.5D Swept-Wing Stealth / Gunship / Fighter silhouette
    const wingSweep = 0.85 + (spec.chassisStyle % 4) * 0.14;
    drawPolygon(
      ctx,
      [
        [0, -s * 0.86],
        [s * 0.28, -s * 0.26],
        [s * 1.38 * wingSweep, s * 0.24],
        [s * 1.18 * wingSweep, s * 0.44],
        [s * 0.32, s * 0.28],
        [s * 0.44, s * 0.64],
        [0, s * 0.48],
        [-s * 0.44, s * 0.64],
        [-s * 0.32, s * 0.28],
        [-s * 1.18 * wingSweep, s * 0.44],
        [-s * 1.38 * wingSweep, s * 0.24],
        [-s * 0.28, -s * 0.26],
      ],
      hullGrad,
      edgeStroke,
      1.6,
    );
    drawCamoDetail(ctx, spec, -s * 0.9, -s * 0.2, s * 1.8, s * 0.62);
    // Cockpit canopy
    drawPolygon(
      ctx,
      [
        [0, -s * 0.56],
        [s * 0.14, -s * 0.14],
        [0, s * 0.04],
        [-s * 0.14, -s * 0.14],
      ],
      spec.emissiveCoreHex,
      '#FFFFFF88',
      1,
    );
    // Twin engine afterburners
    for (const side of [-1, 1]) {
      ctx.fillStyle = spec.emissiveCoreHex;
      ctx.beginPath();
      ctx.ellipse(side * s * 0.24, s * 0.56, s * 0.08, s * 0.05, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (spec.archetype === 'naval') {
    // 2.5D Armored Battleship / Carrier Hull
    drawPolygon(
      ctx,
      [
        [-s * 1.32, s * 0.06],
        [-s * 0.92, -s * 0.2],
        [s * 1.02, -s * 0.22],
        [s * 1.42, s * 0.02],
        [s * 1.14, s * 0.44],
        [-s * 1.08, s * 0.44],
      ],
      hullGrad,
      edgeStroke,
      1.6,
    );
    // Superstructure Bridge Tower
    drawPolygon(
      ctx,
      [
        [-s * 0.38, -s * 0.2],
        [-s * 0.24, -s * 0.72],
        [s * 0.26, -s * 0.72],
        [s * 0.44, -s * 0.2],
      ],
      darkMetal,
      edgeStroke,
      1.4,
    );
    // Bridge optic strip
    ctx.fillStyle = spec.emissiveCoreHex;
    ctx.fillRect(-s * 0.2, -s * 0.58, s * 0.42, s * 0.08);
    // Deck Naval Turret Barrels
    for (let b = 0; b < Math.min(3, spec.barrelCount); b += 1) {
      const bx = s * (0.48 + b * 0.24);
      ctx.strokeStyle = spec.secondaryMetalHex;
      ctx.lineWidth = Math.max(2, s * 0.055);
      ctx.beginPath();
      ctx.moveTo(bx, -s * 0.18);
      ctx.lineTo(bx + s * 0.44, -s * 0.36);
      ctx.stroke();
    }
  } else if (spec.archetype === 'drone') {
    // 2.5D Tactical Autonomous Drone / Orbital Orb
    const outerSides = 6 + (spec.chassisStyle % 3);
    const pts: Array<[number, number]> = [];
    for (let i = 0; i < outerSides; i += 1) {
      const a = (Math.PI * 2 * i) / outerSides + t * 0.2;
      const rad = i % 2 === 0 ? s * 0.95 : s * 0.72;
      pts.push([Math.cos(a) * rad, Math.sin(a) * rad * 0.8]);
    }
    drawPolygon(ctx, pts, hullGrad, edgeStroke, 1.5);
    // Central optic core
    ctx.fillStyle = darkMetal;
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = spec.emissiveCoreHex;
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.16, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // 2.5D Tank / Artillery / Harvester Heavy Chassis
    const isArty = spec.archetype === 'artillery';
    const isHarv = spec.archetype === 'harvester';

    // Armored Treads / Hover Skirts
    drawPolygon(
      ctx,
      [
        [-s * 1.18, s * 0.18],
        [-s * 0.96, -s * 0.04],
        [s * 1.04, -s * 0.04],
        [s * 1.24, s * 0.18],
        [s * 1.08, s * 0.56],
        [-s * 1.04, s * 0.56],
      ],
      darkMetal,
      `${spec.secondaryMetalHex}88`,
      1.4,
    );

    // Main Reactive Armor Hull
    drawPolygon(
      ctx,
      [
        [-s * 1.08, s * 0.12],
        [-s * 0.78, -s * 0.24],
        [s * 0.84, -s * 0.24],
        [s * 1.16, s * 0.08],
        [s * 0.94, s * 0.34],
        [-s * 0.94, s * 0.34],
      ],
      hullGrad,
      edgeStroke,
      1.6,
    );
    drawCamoDetail(ctx, spec, -s * 0.85, -s * 0.2, s * 1.7, s * 0.48);

    // Turret / Ore Hopper / Artillery Breech
    drawPolygon(
      ctx,
      [
        [-s * 0.54, -s * 0.22],
        [-s * 0.38, -s * 0.62],
        [s * 0.42, -s * 0.62],
        [s * 0.6, -s * 0.22],
      ],
      drawMetallicArmorGradient(ctx, -s * 0.5, -s * 0.64, s * 0.5, -s * 0.2, spec),
      edgeStroke,
      1.5,
    );

    // Primary Barrels or Harvester Ore Laser Boom
    const barrelAngle = isArty ? -0.58 : isHarv ? 0.18 : -0.14;
    const barrelLen = isArty ? s * 1.28 : isHarv ? s * 0.88 : s * 1.12;
    const count = isHarv ? 1 : Math.min(3, spec.barrelCount);
    ctx.save();
    ctx.translate(s * 0.32, -s * 0.44);
    ctx.rotate(barrelAngle);
    for (let b = 0; b < count; b += 1) {
      const offsetY = (b - (count - 1) / 2) * s * 0.12;
      ctx.fillStyle = darkMetal;
      ctx.strokeStyle = edgeStroke;
      ctx.lineWidth = 1.2;
      ctx.fillRect(0, offsetY - s * 0.045, barrelLen, s * 0.09);
      ctx.strokeRect(0, offsetY - s * 0.045, barrelLen, s * 0.09);
      ctx.fillStyle = spec.emissiveCoreHex;
      ctx.fillRect(barrelLen * 0.18, offsetY - s * 0.014, barrelLen * 0.55, s * 0.028);
    }
    ctx.restore();

    // Sensor / Core Viewport on Hull
    ctx.fillStyle = spec.emissiveCoreHex;
    ctx.fillRect(-s * 0.22, -s * 0.48, s * 0.44, s * 0.08);
  }

  ctx.restore();
}

function paintUnit25DCanvas(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  spec: Unit25DVisualSpec,
  t: number,
  actionMode: UnitActionAnimMode,
  compact: boolean,
): void {
  ctx.clearRect(0, 0, w, h);

  // Layer 0: Deep Studio Tactical Backdrop (No excessive neon glare)
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, spec.backdropTopHex);
  bg.addColorStop(0.55, '#091019');
  bg.addColorStop(1, spec.backdropBottomHex);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle directional studio rim glow
  const rimGrad = ctx.createRadialGradient(
    w * 0.5,
    compact ? h * 0.42 : h * 0.36,
    w * 0.04,
    w * 0.5,
    h * 0.46,
    w * 0.62,
  );
  rimGrad.addColorStop(0, `${spec.emissiveCoreHex}2E`);
  rimGrad.addColorStop(0.45, `${spec.trimAccentHex}12`);
  rimGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = rimGrad;
  ctx.fillRect(0, 0, w, h);

  // Layer 1: Architectural Hangar Grid & Rotating Tactical Ring (stage mode)
  if (!compact) {
    ctx.save();
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
    ctx.lineWidth = 1;
    const grid = 34;
    for (let x = 0; x < w; x += grid) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y < h; y += grid) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Precision Holographic Compass Ring behind hero unit
    const ringR = Math.min(w, h) * 0.34;
    ctx.translate(w * 0.5, h * 0.46);
    ctx.rotate(t * 0.14);
    ctx.strokeStyle = `${spec.trimAccentHex}38`;
    ctx.lineWidth = 1.4;
    ctx.setLineDash([12, 8, 4, 8]);
    ctx.beginPath();
    ctx.arc(0, 0, ringR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.rotate(-t * 0.26);
    ctx.strokeStyle = `${spec.emissiveCoreHex}28`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, 0, ringR * 0.82, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Layer 2: Sculpted 2.5D Unit Subject
  if (
    spec.archetype === 'infantry' ||
    spec.archetype === 'heavy_infantry' ||
    spec.archetype === 'sniper_recon' ||
    spec.archetype === 'mech' ||
    spec.archetype === 'commander'
  ) {
    drawHumanoidOrMechSubject(ctx, w, h, spec, t, actionMode, compact);
  } else {
    drawVehicleAirNavalDroneSubject(ctx, w, h, spec, t, actionMode, compact);
  }

  // Layer 3: Subtle Drifting Sparks / Atmospheric Dust (Stage only)
  if (!compact) {
    ctx.save();
    for (let i = 0; i < 16; i += 1) {
      const px = ((seededUnit(spec.uniqueSeed, 20 + i) * w + t * (10 + (i % 5) * 6)) % w + w) % w;
      const py =
        ((seededUnit(spec.uniqueSeed, 50 + i) * h - t * (12 + (i % 4) * 5)) % h + h) % h;
      const rad = 1 + (i % 3) * 0.7;
      ctx.fillStyle = i % 3 === 0 ? `${spec.emissiveCoreHex}88` : 'rgba(226, 232, 240, 0.25)';
      ctx.beginPath();
      ctx.arc(px, py, rad, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Crisp bottom dark vignette for clean contrast
  const vig = ctx.createLinearGradient(0, h * 0.62, 0, h);
  vig.addColorStop(0, 'rgba(6, 10, 17, 0)');
  vig.addColorStop(1, 'rgba(5, 9, 15, 0.88)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, h * 0.62, w, h * 0.38);

  // Stenciled Unit Callsign on compact badges
  if (compact && w >= 64) {
    ctx.fillStyle = 'rgba(226, 232, 240, 0.78)';
    ctx.font = '700 8px monospace';
    ctx.textAlign = 'right';
    ctx.fillText(spec.callsignStamp, w - 4, h - 4);
  }
}

export interface UnitPortrait25DStageProps {
  unitClassId: UnitClassId;
  factionId?: FactionId;
  variant?: 'stage' | 'thumb' | 'badge';
  actionMode?: UnitActionAnimMode;
  interactiveTilt?: boolean;
  className?: string;
}

export const UnitPortrait25DStage: React.FC<UnitPortrait25DStageProps> = ({
  unitClassId,
  factionId,
  variant = 'stage',
  actionMode = 'idle',
  interactiveTilt = true,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [tilt, setTilt] = useState<{ rx: number; ry: number }>({ rx: 0, ry: 0 });
  const spec = useMemo(
    () => getUnit25DVisualSpec(unitClassId, factionId),
    [unitClassId, factionId],
  );
  const categoryMeta = useMemo(() => getPresentationCategoryMeta(unitClassId), [unitClassId]);
  const isCompact = variant !== 'stage';

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, isCompact ? 1.5 : 2);
    const width = variant === 'stage' ? 960 : variant === 'badge' ? 96 : 120;
    const height = variant === 'stage' ? 560 : variant === 'badge' ? 96 : 92;

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (isCompact) {
      paintUnit25DCanvas(ctx, width, height, spec, 0.4, actionMode, true);
      return;
    }

    let rafId = 0;
    const startMs = performance.now();
    const renderFrame = (now: number) => {
      const elapsedSec = (now - startMs) / 1000;
      paintUnit25DCanvas(ctx, width, height, spec, elapsedSec, actionMode, false);
      rafId = window.requestAnimationFrame(renderFrame);
    };
    rafId = window.requestAnimationFrame(renderFrame);
    return () => window.cancelAnimationFrame(rafId);
  }, [spec, actionMode, isCompact, variant]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!interactiveTilt || isCompact) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
    const ny = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
    setTilt({ rx: -ny * 7, ry: nx * 9 });
  };

  const handleMouseLeave = () => {
    if (!interactiveTilt || isCompact) return;
    setTilt({ rx: 0, ry: 0 });
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`relative overflow-hidden select-none ${className}`}
      style={{
        perspective: isCompact ? undefined : '1100px',
      }}
      aria-label={`ภาพ 2.5D เฉพาะยูนิต ${spec.unitName}`}
    >
      <div
        className="h-full w-full transition-transform duration-200 ease-out"
        style={{
          transform: isCompact
            ? undefined
            : `rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg) scale(1.03)`,
          transformStyle: isCompact ? undefined : 'preserve-3d',
        }}
      >
        <canvas ref={canvasRef} className="block h-full w-full object-cover" />
      </div>

      {!isCompact && (
        <div className="pointer-events-none absolute top-14 right-6 z-10 hidden text-right font-mono text-[10px] tracking-wider text-slate-300/80 sm:block">
          <div>2.5D UNIT RENDER · {spec.callsignStamp}</div>
          <div style={{ color: spec.emissiveCoreHex }}>{categoryMeta.labelTh}</div>
        </div>
      )}
    </div>
  );
};
