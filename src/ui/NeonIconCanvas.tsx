import React, { useMemo, useSyncExternalStore } from 'react';
import { BUILDING_TEMPLATES, BuildingTypeId } from '../game/data/buildingTemplates';
import { FACTIONS, FactionId } from '../game/data/factions';
import { TECH_UPGRADES, TechUpgradeId } from '../game/data/techUpgrades';
import { UNIT_TEMPLATES, UnitClassId } from '../game/data/unitTemplates';
import {
  getStudioImagesVersion,
  renderUnitStudioPortrait,
  StudioLightingPreset,
  subscribeStudioImages,
} from '../game/three/UnitPortraitStudio3D';
import { renderUniqueUnitPortraitDataUrl } from './UniqueUnitPortraitCanvas';

export type NeonIconKey = BuildingTypeId | UnitClassId | TechUpgradeId | 'ion_strike';

interface NeonIconCanvasProps {
  iconKey: NeonIconKey;
  primaryHex?: string;
  className?: string;
  alt?: string;
  studioPreset?: StudioLightingPreset;
  studioSeed?: number;
}

type Pt = [number, number];

const ICON_CACHE = new Map<string, string>();

const DARK_METAL = '#141a30';
const DARK_SIDE = '#0c1124';
const DARK_VIOLET = '#231446';
const CYAN = '#00f3ff';
const MAGENTA = '#ff00ff';
const NEON_GREEN = '#39ff88';
const AMBER = '#fbbf24';
const CRIMSON = '#ff3366';

function drawPoly(
  ctx: CanvasRenderingContext2D,
  pts: Pt[],
  fill?: string,
  stroke?: string,
  lineWidth = 2,
) {
  if (pts.length === 0) return;
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) {
    ctx.lineTo(pts[i][0], pts[i][1]);
  }
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
}

function drawLine(
  ctx: CanvasRenderingContext2D,
  a: Pt,
  b: Pt,
  stroke: string,
  lineWidth = 2,
) {
  ctx.beginPath();
  ctx.moveTo(a[0], a[1]);
  ctx.lineTo(b[0], b[1]);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = 'round';
  ctx.stroke();
}

function drawIsoPrism(
  base: CanvasRenderingContext2D,
  glow: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  h: number,
  outline: string,
  topFill = DARK_METAL,
) {
  const top: Pt[] = [
    [cx, cy - h - ry],
    [cx + rx, cy - h],
    [cx, cy - h + ry],
    [cx - rx, cy - h],
  ];
  const left: Pt[] = [
    [cx - rx, cy - h],
    [cx, cy - h + ry],
    [cx, cy + ry],
    [cx - rx, cy],
  ];
  const right: Pt[] = [
    [cx + rx, cy - h],
    [cx, cy - h + ry],
    [cx, cy + ry],
    [cx + rx, cy],
  ];

  drawPoly(base, left, DARK_SIDE, outline, 1.8);
  drawPoly(base, right, '#10172c', outline, 1.8);
  drawPoly(base, top, topFill, outline, 2.2);

  drawPoly(glow, top, undefined, outline, 4.5);
  drawLine(glow, [cx, cy - h + ry], [cx, cy + ry], outline, 3.5);
}

function drawSpriteContent(
  base: CanvasRenderingContext2D,
  glow: CanvasRenderingContext2D,
  iconKey: NeonIconKey,
  teamHex: string,
) {
  const cyan = CYAN;
  const magenta = MAGENTA;
  const green = NEON_GREEN;

  switch (iconKey) {
    // ── UNITS ──────────────────────────────────────────────────────────────────
    case UnitClassId.AegisTank: {
      // Exact PIL-inspired dual-barrel Cyan/Magenta cyberpunk neon tank (Isometric)
      const hull: Pt[] = [
        [80, 34],
        [124, 58],
        [80, 82],
        [36, 58],
      ];
      const leftTrack: Pt[] = [
        [36, 58],
        [80, 82],
        [80, 91],
        [36, 67],
      ];
      const rightTrack: Pt[] = [
        [124, 58],
        [80, 82],
        [80, 91],
        [124, 67],
      ];
      drawPoly(base, leftTrack, DARK_SIDE, cyan, 1.8);
      drawPoly(base, rightTrack, '#111936', cyan, 1.8);
      drawPoly(base, hull, DARK_METAL, cyan, 2.4);
      drawPoly(glow, hull, undefined, cyan, 5);

      // Turret in dark-violet with glowing Magenta rim
      const turret: Pt[] = [
        [80, 41],
        [100, 52],
        [80, 63],
        [60, 52],
      ];
      drawPoly(base, turret, DARK_VIOLET, magenta, 2.2);
      drawPoly(glow, turret, undefined, magenta, 4.8);

      // Dual parallel glowing Cyan laser barrels
      drawLine(base, [90, 48], [132, 31], cyan, 3.2);
      drawLine(base, [96, 54], [138, 37], cyan, 3.2);
      drawLine(glow, [90, 48], [132, 31], cyan, 6);
      drawLine(glow, [96, 54], [138, 37], cyan, 6);
      // Muzzle sparks
      base.fillStyle = '#ffffff';
      base.beginPath();
      base.arc(132, 31, 2.2, 0, Math.PI * 2);
      base.arc(138, 37, 2.2, 0, Math.PI * 2);
      base.fill();
      break;
    }

    case UnitClassId.StriderInfantry: {
      // Two armored cyberpunk troopers with glowing cyan visors & pulse rifles
      const positions: Pt[] = [
        [62, 58],
        [98, 66],
      ];
      positions.forEach(([x, y], idx) => {
        const accent = idx === 0 ? cyan : teamHex;
        // Legs
        drawLine(base, [x - 5, y + 6], [x - 8, y + 22], accent, 2.6);
        drawLine(base, [x + 4, y + 6], [x + 7, y + 22], accent, 2.6);
        // Exo torso
        drawPoly(
          base,
          [
            [x - 8, y - 10],
            [x + 8, y - 10],
            [x + 6, y + 7],
            [x - 6, y + 7],
          ],
          DARK_METAL,
          accent,
          2,
        );
        // Helmet & visor
        base.fillStyle = DARK_VIOLET;
        base.beginPath();
        base.arc(x, y - 17, 6.5, 0, Math.PI * 2);
        base.fill();
        base.strokeStyle = accent;
        base.lineWidth = 1.8;
        base.stroke();
        drawLine(base, [x - 3, y - 17], [x + 5, y - 17], magenta, 2.2);
        drawLine(glow, [x - 3, y - 17], [x + 5, y - 17], magenta, 4.5);
        // Pulse rifle
        drawLine(base, [x + 4, y - 4], [x + 22, y - 12], cyan, 2.6);
        drawLine(glow, [x + 4, y - 4], [x + 22, y - 12], cyan, 5);
      });
      break;
    }

    case UnitClassId.NeonHarvester: {
      // Armored ore hauler with glowing Neon Green crystal hopper
      drawIsoPrism(base, glow, 80, 74, 42, 22, 18, cyan, DARK_METAL);
      // Glowing green crystal cargo bed
      const hopper: Pt[] = [
        [68, 42],
        [96, 56],
        [78, 66],
        [50, 52],
      ];
      drawPoly(base, hopper, '#0b3822', green, 2.2);
      drawPoly(glow, hopper, undefined, green, 5);
      // Crystal shards inside hopper
      drawPoly(base, [[68, 52], [74, 34], [80, 52]], green, '#b8ffd6', 1.5);
      drawPoly(base, [[78, 56], [85, 40], [90, 56]], green, '#b8ffd6', 1.5);
      // Front mining scoop
      drawLine(base, [104, 68], [126, 78], amberColor(), 3);
      drawLine(glow, [104, 68], [126, 78], green, 5);
      break;
    }

    case UnitClassId.SpecterSkimmer: {
      // Sleek V-wing recon hovercraft with cyan thrusters
      const body: Pt[] = [
        [128, 44],
        [82, 80],
        [40, 62],
        [66, 46],
      ];
      drawPoly(base, body, DARK_METAL, cyan, 2.4);
      drawPoly(glow, body, undefined, cyan, 5);
      const canopy: Pt[] = [
        [102, 48],
        [82, 61],
        [68, 55],
        [86, 45],
      ];
      drawPoly(base, canopy, DARK_VIOLET, magenta, 2);
      drawPoly(glow, canopy, undefined, magenta, 4.5);
      // Thruster trails
      drawLine(base, [46, 66], [24, 76], cyan, 3);
      drawLine(glow, [46, 66], [24, 76], cyan, 6);
      drawLine(base, [58, 72], [36, 82], magenta, 2.5);
      drawLine(glow, [58, 72], [36, 82], magenta, 5);
      break;
    }

    case UnitClassId.VanguardWalker: {
      // Bipedal mech walker with glowing dual arm cannons
      // Legs
      drawLine(base, [68, 62], [58, 86], cyan, 4);
      drawLine(base, [92, 62], [102, 86], cyan, 4);
      drawLine(glow, [68, 62], [58, 86], cyan, 5.5);
      drawLine(glow, [92, 62], [102, 86], cyan, 5.5);
      // Feet pads
      drawLine(base, [48, 86], [66, 86], cyan, 3);
      drawLine(base, [94, 86], [112, 86], cyan, 3);
      // Armored chassis
      drawIsoPrism(base, glow, 80, 58, 22, 13, 20, teamHex, DARK_VIOLET);
      // Visor slit
      drawLine(base, [70, 44], [90, 44], magenta, 3);
      drawLine(glow, [70, 44], [90, 44], magenta, 6);
      // Twin laser pods
      drawLine(base, [56, 46], [36, 36], cyan, 3.2);
      drawLine(base, [104, 46], [124, 36], cyan, 3.2);
      drawLine(glow, [56, 46], [36, 36], cyan, 5.5);
      drawLine(glow, [104, 46], [124, 36], cyan, 5.5);
      break;
    }

    case UnitClassId.PrismCrawler: {
      // Long-range prism artillery crawler with elevated crystal railgun
      drawIsoPrism(base, glow, 78, 76, 40, 20, 14, cyan, DARK_METAL);
      // Elevated prism emitter
      drawLine(base, [66, 56], [126, 22], magenta, 4.5);
      drawLine(glow, [66, 56], [126, 22], magenta, 8);
      drawLine(base, [70, 56], [126, 22], '#ffffff', 1.6);
      // Focusing crystal rings
      base.strokeStyle = cyan;
      base.lineWidth = 2.2;
      base.beginPath();
      base.arc(106, 34, 7, 0, Math.PI * 2);
      base.stroke();
      glow.strokeStyle = cyan;
      glow.lineWidth = 4;
      glow.beginPath();
      glow.arc(106, 34, 7, 0, Math.PI * 2);
      glow.stroke();
      break;
    }

    case UnitClassId.ValkyrieDrone: {
      // Forward-swept stealth jet / gunship
      const wings: Pt[] = [
        [80, 24],
        [136, 62],
        [104, 68],
        [80, 82],
        [56, 68],
        [24, 62],
      ];
      drawPoly(base, wings, DARK_METAL, cyan, 2.4);
      drawPoly(glow, wings, undefined, cyan, 5);
      const fuselage: Pt[] = [
        [80, 20],
        [92, 54],
        [80, 74],
        [68, 54],
      ];
      drawPoly(base, fuselage, DARK_VIOLET, magenta, 2.2);
      drawPoly(glow, fuselage, undefined, magenta, 4.5);
      // Jet afterburners
      drawLine(base, [73, 76], [73, 92], cyan, 3.2);
      drawLine(base, [87, 76], [87, 92], cyan, 3.2);
      drawLine(glow, [73, 76], [73, 92], cyan, 6);
      drawLine(glow, [87, 76], [87, 92], cyan, 6);
      break;
    }

    case UnitClassId.ApexExperimental: {
      // Heavy purple-core experimental super-walker / siege behemoth
      drawIsoPrism(base, glow, 80, 78, 44, 22, 18, magenta, DARK_VIOLET);
      // Glowing violet core pyramid on top
      const core: Pt[] = [
        [80, 22],
        [102, 52],
        [80, 64],
        [58, 52],
      ];
      drawPoly(base, core, '#4c1d95', '#e879f9', 2.4);
      drawPoly(glow, core, undefined, magenta, 6.5);
      // Quad heavy ion barrels
      drawLine(base, [96, 48], [136, 30], cyan, 3.5);
      drawLine(base, [100, 56], [140, 38], cyan, 3.5);
      drawLine(glow, [96, 48], [136, 30], cyan, 6.5);
      drawLine(glow, [100, 56], [140, 38], cyan, 6.5);
      break;
    }

    case UnitClassId.StealthCommando: {
      // Cloaked Ghost Sniper Operative with glowing optic visor & rail-sniper
      const cape: Pt[] = [
        [74, 34],
        [50, 84],
        [78, 86],
        [90, 58],
      ];
      drawPoly(base, cape, '#0f172a', '#38bdf8', 2);
      drawPoly(glow, cape, undefined, '#38bdf8', 4.5);
      // Hood & tri-optic visor
      base.fillStyle = DARK_VIOLET;
      base.beginPath();
      base.arc(76, 30, 10, 0, Math.PI * 2);
      base.fill();
      base.strokeStyle = cyan;
      base.lineWidth = 2;
      base.stroke();
      drawLine(base, [72, 30], [86, 30], cyan, 3);
      drawLine(glow, [72, 30], [86, 30], cyan, 6);
      // Long suppressed ion sniper rifle
      drawLine(base, [74, 52], [136, 30], magenta, 3.2);
      drawLine(glow, [74, 52], [136, 30], magenta, 6.5);
      drawLine(base, [118, 36], [142, 28], '#ffffff', 1.5);
      break;
    }

    case UnitClassId.TeslaHoverTank: {
      // Heavy Tesla Tank with copper coil spire & electric cyan lightning arcs
      drawIsoPrism(base, glow, 80, 80, 42, 21, 16, '#38bdf8', DARK_METAL);
      // Central Tesla tower spire
      drawLine(base, [80, 58], [80, 22], '#94a3b8', 5);
      // Copper insulator coils
      [34, 43, 52].forEach((y) => {
        drawLine(base, [68, y], [92, y], '#f59e0b', 3);
      });
      // Glowing electric plasma sphere
      base.fillStyle = '#e0f2fe';
      base.beginPath();
      base.arc(80, 20, 7, 0, Math.PI * 2);
      base.fill();
      glow.strokeStyle = '#38bdf8';
      glow.lineWidth = 5;
      glow.beginPath();
      glow.arc(80, 20, 10, 0, Math.PI * 2);
      glow.stroke();
      // Jagged chain lightning bolts arcing outward
      drawLine(base, [86, 20], [108, 32], cyan, 2.2);
      drawLine(base, [108, 32], [130, 22], cyan, 2.2);
      drawLine(glow, [86, 20], [108, 32], cyan, 5.5);
      drawLine(glow, [108, 32], [130, 22], cyan, 5.5);
      break;
    }

    case UnitClassId.ShieldAegisCarrier: {
      // Armored Support APC projecting glowing emerald-cyan shield aura dome
      base.strokeStyle = green;
      base.lineWidth = 2.2;
      base.beginPath();
      base.ellipse(80, 62, 54, 30, 0, 0, Math.PI * 2);
      base.stroke();
      glow.strokeStyle = green;
      glow.lineWidth = 5.5;
      glow.beginPath();
      glow.ellipse(80, 62, 54, 30, 0, 0, Math.PI * 2);
      glow.stroke();

      drawIsoPrism(base, glow, 80, 76, 36, 18, 18, cyan, DARK_METAL);
      // Roof emitter crystal
      drawPoly(base, [[80, 24], [90, 40], [80, 50], [70, 40]], '#065f46', green, 2.2);
      drawPoly(glow, [[80, 24], [90, 40], [80, 50], [70, 40]], undefined, green, 6);
      break;
    }

    case UnitClassId.OrbitalDreadnought: {
      // Heavy Sky Dreadnought Battleship with 4 thruster pods & plasma guns
      const hull: Pt[] = [
        [136, 38],
        [98, 72],
        [40, 76],
        [34, 52],
        [82, 30],
      ];
      drawPoly(base, hull, DARK_METAL, cyan, 2.4);
      drawPoly(glow, hull, undefined, cyan, 5.5);
      // Command bridge
      drawIsoPrism(base, glow, 72, 52, 16, 9, 14, magenta, DARK_VIOLET);
      // 4 glowing thruster nacelles underneath
      [
        [52, 74],
        [86, 74],
        [66, 38],
        [102, 36],
      ].forEach(([tx, ty]) => {
        base.fillStyle = cyan;
        base.beginPath();
        base.arc(tx, ty, 5, 0, Math.PI * 2);
        base.fill();
        glow.strokeStyle = magenta;
        glow.lineWidth = 4;
        glow.beginPath();
        glow.arc(tx, ty, 7, 0, Math.PI * 2);
        glow.stroke();
      });
      break;
    }

    // ── 20 FACTION-EXCLUSIVE UNITS (5 PER FACTION) ──────────────────────────
    case UnitClassId.NovaRailSniper: {
      drawPoly(base, [[54, 40], [72, 40], [70, 74], [56, 74]], DARK_METAL, '#38bdf8', 2);
      drawLine(base, [62, 34], [74, 34], '#38bdf8', 3);
      drawLine(base, [64, 52], [138, 32], '#38bdf8', 3.4);
      drawLine(glow, [64, 52], [138, 32], '#38bdf8', 5);
      drawLine(base, [104, 41], [142, 31], '#e0f2fe', 1.5);
      break;
    }
    case UnitClassId.NovaPulseBuggy: {
      drawIsoPrism(base, glow, 78, 76, 36, 17, 13, '#38bdf8', DARK_METAL);
      drawLine(base, [82, 54], [126, 34], '#38bdf8', 3);
      drawLine(base, [86, 58], [130, 38], '#38bdf8', 3);
      drawLine(glow, [82, 54], [126, 34], '#38bdf8', 5);
      break;
    }
    case UnitClassId.NovaIonMech: {
      drawLine(base, [68, 62], [58, 86], '#38bdf8', 3.8);
      drawLine(base, [92, 62], [102, 86], '#38bdf8', 3.8);
      drawIsoPrism(base, glow, 80, 56, 22, 13, 20, '#38bdf8', DARK_METAL);
      drawPoly(base, [[80, 38], [88, 46], [80, 54], [72, 46]], '#0c4a6e', '#7dd3fc', 2);
      drawLine(base, [56, 46], [34, 34], '#38bdf8', 3.2);
      drawLine(base, [104, 46], [126, 34], '#38bdf8', 3.2);
      drawLine(glow, [56, 46], [34, 34], '#38bdf8', 5);
      break;
    }
    case UnitClassId.NovaBeamTank: {
      drawIsoPrism(base, glow, 78, 76, 42, 20, 14, '#38bdf8', DARK_METAL);
      drawLine(base, [76, 54], [132, 28], '#7dd3fc', 4);
      drawLine(glow, [76, 54], [132, 28], '#38bdf8', 6.5);
      base.strokeStyle = '#38bdf8';
      base.lineWidth = 2;
      base.beginPath();
      base.arc(106, 40, 8, 0, Math.PI * 2);
      base.stroke();
      break;
    }
    case UnitClassId.NovaInterceptor: {
      const wing: Pt[] = [[80, 18], [140, 62], [96, 66], [80, 84], [64, 66], [20, 62]];
      drawPoly(base, wing, DARK_METAL, '#38bdf8', 2.2);
      drawPoly(glow, wing, undefined, '#38bdf8', 4.5);
      drawLine(base, [74, 78], [74, 92], '#7dd3fc', 3);
      drawLine(base, [86, 78], [86, 92], '#7dd3fc', 3);
      break;
    }

    case UnitClassId.IronHeavyTrooper: {
      drawPoly(base, [[62, 32], [98, 32], [94, 74], [66, 74]], '#1e293b', AMBER, 2.4);
      drawPoly(glow, [[62, 32], [98, 32], [94, 74], [66, 74]], undefined, AMBER, 4.5);
      drawLine(base, [72, 42], [88, 42], CRIMSON, 3);
      drawLine(base, [94, 48], [132, 38], CRIMSON, 3.6);
      break;
    }
    case UnitClassId.IronRocketHalftrack: {
      drawIsoPrism(base, glow, 78, 78, 40, 19, 15, AMBER, DARK_METAL);
      drawPoly(base, [[58, 40], [92, 28], [102, 48], [68, 58]], '#334155', CRIMSON, 2.2);
      drawLine(base, [96, 34], [132, 20], AMBER, 3);
      drawLine(glow, [96, 34], [132, 20], CRIMSON, 5);
      break;
    }
    case UnitClassId.IronSiegeTank: {
      drawIsoPrism(base, glow, 80, 78, 45, 22, 16, AMBER, DARK_METAL);
      drawIsoPrism(base, glow, 78, 58, 24, 13, 12, CRIMSON, '#292524');
      drawLine(base, [90, 48], [136, 32], AMBER, 3.6);
      drawLine(base, [95, 55], [140, 39], AMBER, 3.6);
      drawLine(glow, [90, 48], [136, 32], CRIMSON, 5.5);
      break;
    }
    case UnitClassId.IronHowitzer: {
      drawIsoPrism(base, glow, 76, 80, 42, 20, 14, AMBER, DARK_METAL);
      drawLine(base, [64, 58], [134, 18], AMBER, 5.2);
      drawLine(glow, [64, 58], [134, 18], CRIMSON, 7);
      drawLine(base, [118, 27], [138, 16], '#fef3c7', 2);
      break;
    }
    case UnitClassId.IronGunship: {
      drawLine(base, [26, 26], [134, 26], '#94a3b8', 3.5);
      drawLine(base, [80, 26], [80, 42], AMBER, 3);
      drawIsoPrism(base, glow, 80, 62, 34, 15, 16, AMBER, DARK_METAL);
      drawLine(base, [104, 60], [134, 56], CRIMSON, 3.2);
      drawLine(glow, [104, 60], [134, 56], AMBER, 5);
      break;
    }

    case UnitClassId.CrystalChemTrooper: {
      drawPoly(base, [[66, 34], [94, 34], [90, 76], [70, 76]], '#064e3b', green, 2.2);
      drawPoly(base, [[52, 40], [64, 40], [64, 66], [52, 66]], '#059669', '#a7f3d0', 1.8);
      drawLine(base, [90, 50], [132, 42], green, 3.4);
      drawLine(glow, [90, 50], [132, 42], green, 5.5);
      break;
    }
    case UnitClassId.CrystalShardSkimmer: {
      const tri: Pt[] = [[132, 46], [76, 82], [36, 56]];
      drawPoly(base, tri, '#064e3b', green, 2.2);
      drawPoly(glow, tri, undefined, green, 4.5);
      drawPoly(base, [[80, 36], [90, 52], [80, 62], [70, 52]], green, '#d1fae5', 1.8);
      break;
    }
    case UnitClassId.CrystalBioWalker: {
      drawLine(base, [66, 62], [56, 86], green, 3.8);
      drawLine(base, [94, 62], [104, 86], green, 3.8);
      drawIsoPrism(base, glow, 80, 58, 24, 13, 18, green, '#064e3b');
      drawPoly(base, [[80, 18], [90, 42], [70, 42]], green, '#d1fae5', 1.8);
      drawLine(glow, [80, 18], [80, 42], green, 5);
      break;
    }
    case UnitClassId.CrystalObeliskTank: {
      drawIsoPrism(base, glow, 80, 80, 42, 20, 14, green, DARK_METAL);
      drawPoly(base, [[80, 14], [94, 58], [80, 68], [66, 58]], '#047857', green, 2.4);
      drawPoly(glow, [[80, 14], [94, 58], [80, 68], [66, 58]], undefined, green, 5.5);
      break;
    }
    case UnitClassId.CrystalSporeShip: {
      base.strokeStyle = green;
      base.lineWidth = 2.4;
      base.beginPath();
      base.ellipse(80, 52, 46, 20, 0, 0, Math.PI * 2);
      base.stroke();
      drawPoly(base, [[80, 26], [96, 52], [80, 72], [64, 52]], '#065f46', green, 2.2);
      drawPoly(glow, [[80, 26], [96, 52], [80, 72], [64, 52]], undefined, green, 5);
      break;
    }

    case UnitClassId.PhantomAssassin: {
      drawPoly(base, [[80, 24], [100, 78], [60, 78]], DARK_VIOLET, '#a855f7', 2.2);
      drawLine(base, [72, 38], [88, 38], magenta, 2.8);
      drawLine(base, [92, 54], [134, 34], '#c084fc', 3.2);
      drawLine(glow, [92, 54], [134, 34], magenta, 5);
      break;
    }
    case UnitClassId.PhantomShadowBike: {
      const bike: Pt[] = [[130, 46], [94, 74], [38, 66], [62, 46]];
      drawPoly(base, bike, DARK_VIOLET, '#a855f7', 2.2);
      drawPoly(glow, bike, undefined, '#a855f7', 4.5);
      drawLine(base, [42, 68], [20, 76], magenta, 3);
      break;
    }
    case UnitClassId.PhantomEmpTank: {
      drawIsoPrism(base, glow, 80, 78, 42, 20, 14, '#a855f7', DARK_VIOLET);
      base.strokeStyle = '#c084fc';
      base.lineWidth = 2.4;
      base.beginPath();
      base.ellipse(80, 46, 22, 10, 0, 0, Math.PI * 2);
      base.stroke();
      glow.strokeStyle = magenta;
      glow.lineWidth = 4.5;
      glow.beginPath();
      glow.ellipse(80, 46, 22, 10, 0, 0, Math.PI * 2);
      glow.stroke();
      break;
    }
    case UnitClassId.PhantomMirageWalker: {
      drawLine(base, [68, 60], [60, 88], '#a855f7', 3.4);
      drawLine(base, [92, 60], [100, 88], '#a855f7', 3.4);
      drawPoly(base, [[80, 22], [102, 58], [58, 58]], DARK_VIOLET, '#c084fc', 2.2);
      drawLine(base, [72, 44], [88, 44], magenta, 3);
      drawLine(glow, [72, 44], [88, 44], magenta, 5);
      break;
    }
    case UnitClassId.PhantomWraithJet: {
      const stealth: Pt[] = [[80, 20], [140, 68], [80, 56], [20, 68]];
      drawPoly(base, stealth, DARK_VIOLET, '#a855f7', 2.2);
      drawPoly(glow, stealth, undefined, '#a855f7', 4.5);
      drawLine(base, [72, 42], [88, 42], magenta, 2.8);
      break;
    }

    // ── BUILDINGS ──────────────────────────────────────────────────────────────
    case BuildingTypeId.CommandCore: {
      // Glowing isometric neon pyramid core
      const baseDiam: Pt[] = [
        [80, 42],
        [128, 66],
        [80, 90],
        [32, 66],
      ];
      drawPoly(base, baseDiam, DARK_METAL, cyan, 2.4);
      drawPoly(base, [[80, 20], [32, 66], [80, 90]], DARK_SIDE, cyan, 2);
      drawPoly(base, [[80, 20], [128, 66], [80, 90]], DARK_VIOLET, magenta, 2);
      drawPoly(glow, [[80, 20], [128, 66], [80, 90], [32, 66]], undefined, cyan, 5);
      drawLine(glow, [80, 20], [80, 90], magenta, 5);
      break;
    }

    case BuildingTypeId.PowerReactor: {
      // Twin neon-green fusion silos with glowing plasma rings
      drawIsoPrism(base, glow, 80, 82, 42, 20, 10, green, DARK_METAL);
      [62, 98].forEach((x) => {
        drawPoly(
          base,
          [
            [x - 12, 32],
            [x + 12, 32],
            [x + 12, 68],
            [x - 12, 68],
          ],
          DARK_SIDE,
          green,
          2,
        );
        // Glowing plasma coils
        [42, 52, 62].forEach((y) => {
          drawLine(base, [x - 12, y], [x + 12, y], green, 2.5);
          drawLine(glow, [x - 12, y], [x + 12, y], green, 5.5);
        });
      });
      break;
    }

    case BuildingTypeId.CrystalRefinery: {
      // Refinery platform + glowing green Neon Crystal silo + landing bay
      drawIsoPrism(base, glow, 80, 82, 46, 22, 14, green, DARK_METAL);
      drawIsoPrism(base, glow, 62, 60, 18, 10, 24, cyan, DARK_VIOLET);
      // Glowing green crystal spire
      drawPoly(base, [[96, 62], [104, 30], [112, 62]], green, '#d1fae5', 2);
      drawPoly(glow, [[96, 62], [104, 30], [112, 62]], undefined, green, 6);
      // Conveyor beam
      drawLine(base, [76, 56], [96, 56], green, 3);
      drawLine(glow, [76, 56], [96, 56], green, 6);
      break;
    }

    case BuildingTypeId.Barracks: {
      // Armored infantry bunker + hologram beacon
      drawIsoPrism(base, glow, 80, 80, 44, 21, 22, cyan, DARK_METAL);
      // Glowing cyan entrance bay
      drawPoly(
        base,
        [
          [88, 70],
          [110, 59],
          [110, 74],
          [88, 85],
        ],
        '#082f49',
        cyan,
        2,
      );
      drawLine(glow, [88, 78], [110, 67], cyan, 5);
      // Roof comm mast
      drawLine(base, [74, 46], [74, 22], magenta, 2.6);
      drawLine(glow, [74, 46], [74, 22], magenta, 5);
      base.fillStyle = magenta;
      base.beginPath();
      base.arc(74, 22, 3.5, 0, Math.PI * 2);
      base.fill();
      break;
    }

    case BuildingTypeId.WarFactory: {
      // Heavy industrial vehicle foundry with glowing bay doors & gantry
      drawIsoPrism(base, glow, 80, 82, 48, 23, 24, cyan, DARK_METAL);
      // Roof gantry stripes
      drawLine(base, [54, 48], [94, 34], magenta, 3);
      drawLine(base, [64, 54], [104, 40], cyan, 3);
      drawLine(glow, [54, 48], [94, 34], magenta, 5.5);
      // Illuminated vehicle exit ramp
      const ramp: Pt[] = [
        [86, 72],
        [116, 57],
        [128, 65],
        [98, 80],
      ];
      drawPoly(base, ramp, '#083344', cyan, 2);
      drawPoly(glow, ramp, undefined, cyan, 4.5);
      break;
    }

    case BuildingTypeId.Airfield: {
      // Isometric neon runway pad with chevron guide lights & control tower
      const pad: Pt[] = [
        [80, 34],
        [136, 62],
        [80, 90],
        [24, 62],
      ];
      drawPoly(base, pad, DARK_METAL, cyan, 2.2);
      drawPoly(glow, pad, undefined, cyan, 4.5);
      // Runway centerline dashes
      drawLine(base, [56, 50], [72, 58], cyan, 3);
      drawLine(base, [84, 64], [100, 72], cyan, 3);
      drawLine(glow, [56, 50], [100, 72], cyan, 5);
      // Control tower
      drawIsoPrism(base, glow, 52, 56, 12, 7, 24, magenta, DARK_VIOLET);
      break;
    }

    case BuildingTypeId.ResearchLab: {
      // Sci-fi tech lab with floating neon-violet hologram sphere
      drawIsoPrism(base, glow, 80, 84, 42, 20, 18, '#a855f7', DARK_METAL);
      // Floating hologram rings + core
      base.strokeStyle = cyan;
      base.lineWidth = 2;
      base.beginPath();
      base.ellipse(80, 38, 20, 9, -0.25, 0, Math.PI * 2);
      base.stroke();
      base.strokeStyle = magenta;
      base.beginPath();
      base.ellipse(80, 38, 20, 9, 0.25, 0, Math.PI * 2);
      base.stroke();
      glow.strokeStyle = magenta;
      glow.lineWidth = 4.5;
      glow.beginPath();
      glow.ellipse(80, 38, 20, 9, 0.25, 0, Math.PI * 2);
      glow.stroke();
      base.fillStyle = '#f0abfc';
      base.beginPath();
      base.arc(80, 38, 6, 0, Math.PI * 2);
      base.fill();
      break;
    }

    case BuildingTypeId.DefenseTower: {
      // Laser obelisk turret glowing Crimson/Magenta
      drawIsoPrism(base, glow, 80, 84, 28, 14, 14, CRIMSON, DARK_METAL);
      const spire: Pt[] = [
        [80, 18],
        [94, 64],
        [80, 72],
        [66, 64],
      ];
      drawPoly(base, spire, DARK_VIOLET, CRIMSON, 2.2);
      drawPoly(glow, spire, undefined, CRIMSON, 5.5);
      // Laser emitter tip
      drawLine(base, [80, 22], [126, 36], CRIMSON, 2.8);
      drawLine(glow, [80, 22], [126, 36], CRIMSON, 6.5);
      break;
    }

    case BuildingTypeId.Superweapon: {
      // Orbital Ion Cannon Spire with vertical plasma column
      drawIsoPrism(base, glow, 80, 86, 42, 20, 16, magenta, DARK_VIOLET);
      // Vertical ion beam charging into sky
      drawLine(base, [80, 62], [80, 10], '#f0abfc', 5);
      drawLine(glow, [80, 62], [80, 10], magenta, 12);
      // 3 orbital emitter petals
      drawLine(base, [56, 64], [70, 34], cyan, 3);
      drawLine(base, [104, 64], [90, 34], cyan, 3);
      drawLine(glow, [56, 64], [70, 34], cyan, 5);
      drawLine(glow, [104, 64], [90, 34], cyan, 5);
      break;
    }

    case BuildingTypeId.MechAssembly: {
      // Heavy Gantry Mech Assembly Bay
      drawIsoPrism(base, glow, 80, 86, 46, 22, 18, cyan, DARK_METAL);
      drawLine(base, [52, 74], [52, 26], '#94a3b8', 5);
      drawLine(base, [108, 74], [108, 26], '#94a3b8', 5);
      drawLine(base, [48, 26], [112, 26], AMBER, 4);
      drawLine(glow, [48, 26], [112, 26], AMBER, 7);
      drawPoly(base, [[70, 42], [90, 42], [94, 66], [66, 66]], DARK_VIOLET, cyan, 2);
      break;
    }

    case BuildingTypeId.DroneHangar: {
      // Hexagonal Drone Launch Pad with Radar
      const hex: Pt[] = [[80, 34], [118, 52], [118, 74], [80, 92], [42, 74], [42, 52]];
      drawPoly(base, hex, DARK_METAL, cyan, 2.2);
      drawPoly(glow, hex, undefined, cyan, 4.5);
      base.strokeStyle = magenta;
      base.lineWidth = 2.4;
      base.beginPath();
      base.ellipse(80, 62, 22, 11, 0, 0, Math.PI * 2);
      base.stroke();
      drawPoly(base, [[80, 46], [90, 56], [80, 62], [70, 56]], DARK_VIOLET, AMBER, 1.8);
      break;
    }

    case BuildingTypeId.NavalShipyard: {
      // Drydock Naval Shipyard with glowing water channel & cranes
      const dock: Pt[] = [[30, 62], [80, 36], [130, 62], [80, 88]];
      drawPoly(base, dock, '#082f49', cyan, 2.2);
      drawPoly(glow, dock, undefined, cyan, 4.8);
      drawLine(base, [46, 56], [46, 22], '#94a3b8', 4);
      drawLine(base, [46, 24], [74, 34], AMBER, 3);
      drawLine(base, [114, 56], [114, 22], '#94a3b8', 4);
      drawLine(base, [114, 24], [86, 34], AMBER, 3);
      drawPoly(base, [[62, 62], [80, 52], [98, 62], [80, 72]], DARK_METAL, '#38bdf8', 2);
      break;
    }

    // ── TECH UPGRADES & SUPERWEAPON ABILITY ────────────────────────────────────
    case TechUpgradeId.CompositeArmor: {
      const shield: Pt[] = [
        [80, 20],
        [114, 34],
        [108, 68],
        [80, 90],
        [52, 68],
        [46, 34],
      ];
      drawPoly(base, shield, DARK_METAL, cyan, 2.8);
      drawPoly(glow, shield, undefined, cyan, 6);
      drawLine(base, [80, 28], [80, 82], magenta, 2.5);
      drawLine(base, [56, 48], [104, 48], magenta, 2.5);
      break;
    }

    case TechUpgradeId.OverchargedCapacitors: {
      const bolt: Pt[] = [
        [88, 16],
        [56, 56],
        [78, 56],
        [68, 92],
        [106, 48],
        [82, 48],
      ];
      drawPoly(base, bolt, '#3b0764', magenta, 2.6);
      drawPoly(glow, bolt, undefined, magenta, 6.5);
      break;
    }

    case TechUpgradeId.CrystalExtraction: {
      drawPoly(base, [[80, 18], [98, 56], [80, 88], [62, 56]], '#064e3b', green, 2.6);
      drawPoly(base, [[54, 42], [66, 66], [56, 86], [42, 66]], '#065f46', green, 2.2);
      drawPoly(base, [[106, 42], [118, 66], [104, 86], [94, 66]], '#065f46', green, 2.2);
      drawPoly(glow, [[80, 18], [98, 56], [80, 88], [62, 56]], undefined, green, 6.5);
      break;
    }

    case 'ion_strike': {
      // Orbital strike reticle + descending ion beam
      drawLine(base, [80, 8], [80, 68], '#ffffff', 4);
      drawLine(glow, [80, 8], [80, 68], magenta, 12);
      base.strokeStyle = cyan;
      base.lineWidth = 2.2;
      base.beginPath();
      base.ellipse(80, 72, 34, 14, 0, 0, Math.PI * 2);
      base.stroke();
      glow.strokeStyle = magenta;
      glow.lineWidth = 5;
      glow.beginPath();
      glow.ellipse(80, 72, 34, 14, 0, 0, Math.PI * 2);
      glow.stroke();
      // Shockwave inner ring
      base.strokeStyle = magenta;
      base.beginPath();
      base.ellipse(80, 72, 16, 7, 0, 0, Math.PI * 2);
      base.stroke();
      break;
    }

    default: {
      // Categorized icon renderer for all 25 Research Technologies
      const techTpl = TECH_UPGRADES[iconKey as TechUpgradeId];
      if (techTpl) {
        if (techTpl.category === 'weapons') {
          // Crosshair + high-energy bolt
          const bolt: Pt[] = [[88, 16], [56, 54], [78, 54], [68, 90], [106, 48], [82, 48]];
          drawPoly(base, bolt, '#3b0a1a', CRIMSON, 2.5);
          drawPoly(glow, bolt, undefined, CRIMSON, 6);
          base.strokeStyle = AMBER;
          base.lineWidth = 2;
          base.beginPath();
          base.arc(80, 54, 30, 0, Math.PI * 2);
          base.stroke();
        } else if (techTpl.category === 'armor') {
          // Hexagonal reinforced shield
          const shield: Pt[] = [[80, 18], [114, 34], [108, 68], [80, 90], [52, 68], [46, 34]];
          drawPoly(base, shield, DARK_METAL, cyan, 2.6);
          drawPoly(glow, shield, undefined, cyan, 6);
          drawLine(base, [80, 26], [80, 82], '#7dd3fc', 2.4);
          drawLine(base, [56, 48], [104, 48], '#7dd3fc', 2.4);
        } else if (techTpl.category === 'economy') {
          // Crystal + energy core
          drawPoly(base, [[80, 18], [100, 54], [80, 88], [60, 54]], '#291d05', AMBER, 2.6);
          drawPoly(glow, [[80, 18], [100, 54], [80, 88], [60, 54]], undefined, AMBER, 6);
          drawPoly(base, [[48, 44], [60, 66], [48, 84], [38, 66]], '#064e3b', green, 2);
          drawPoly(base, [[112, 44], [122, 66], [112, 84], [100, 66]], '#064e3b', green, 2);
        } else if (techTpl.category === 'production') {
          // Gear / rapid assembly chevron
          drawIsoPrism(base, glow, 80, 84, 42, 20, 16, green, DARK_METAL);
          drawLine(base, [56, 56], [80, 32], green, 4);
          drawLine(base, [80, 32], [104, 56], green, 4);
          drawLine(glow, [56, 56], [80, 32], green, 7);
          drawLine(glow, [80, 32], [104, 56], green, 7);
          drawLine(base, [64, 68], [80, 52], AMBER, 3);
          drawLine(base, [80, 52], [96, 68], AMBER, 3);
        } else {
          // Tactical orbital radar / neural node
          base.strokeStyle = magenta;
          base.lineWidth = 2.4;
          base.beginPath();
          base.arc(80, 54, 28, 0, Math.PI * 2);
          base.stroke();
          base.beginPath();
          base.arc(80, 54, 14, 0, Math.PI * 2);
          base.stroke();
          glow.strokeStyle = magenta;
          glow.lineWidth = 5;
          glow.beginPath();
          glow.arc(80, 54, 28, 0, Math.PI * 2);
          glow.stroke();
          drawLine(base, [80, 54], [104, 34], cyan, 3);
          drawLine(glow, [80, 54], [104, 34], cyan, 6);
        }
        break;
      }

      // Parametric icon fallback for new buildings if 3D studio portrait hasn't loaded yet
      const bldTpl = BUILDING_TEMPLATES[iconKey as BuildingTypeId];
      if (bldTpl) {
        const bCol = bldTpl.factionOnly
          ? FACTIONS[bldTpl.factionOnly].primaryHex
          : bldTpl.isDefense
            ? CRIMSON
            : bldTpl.category === 'production'
              ? green
              : cyan;
        drawIsoPrism(base, glow, 80, 84, 42, 20, 22, bCol, DARK_METAL);
        drawLine(base, [80, 56], [80, 20], bCol, 3.5);
        drawLine(glow, [80, 56], [80, 20], bCol, 7);
        break;
      }

      // Parametric 15-archetype icon renderer for all 60 NEON WARFARE units
      const unitTpl = UNIT_TEMPLATES[iconKey as UnitClassId];
      if (unitTpl?.archetype60) {
        const fac = unitTpl.factionOnly ? FACTIONS[unitTpl.factionOnly] : null;
        const pCol = fac ? fac.primaryHex : cyan;
        const aCol = fac ? fac.accentHex : magenta;
        switch (unitTpl.archetype60) {
          case 'mbt': {
            const hull: Pt[] = [[80, 34], [126, 56], [80, 78], [34, 56]];
            drawPoly(base, hull, DARK_METAL, pCol, 2.4);
            drawPoly(glow, hull, undefined, pCol, 4.5);
            drawPoly(base, [[80, 42], [100, 52], [80, 62], [60, 52]], DARK_VIOLET, aCol, 2);
            drawLine(base, [92, 48], [132, 30], pCol, 3.6);
            drawLine(base, [96, 54], [136, 36], pCol, 3.6);
            break;
          }
          case 'ifv': {
            drawIsoPrism(base, glow, 80, 76, 36, 18, 16, pCol, DARK_METAL);
            drawLine(base, [86, 50], [122, 36], aCol, 2.8);
            drawLine(base, [90, 54], [126, 40], aCol, 2.8);
            break;
          }
          case 'destroyer_tank': {
            const body: Pt[] = [[74, 38], [116, 58], [76, 80], [34, 60]];
            drawPoly(base, body, DARK_METAL, pCol, 2.2);
            drawLine(base, [76, 52], [142, 22], aCol, 4.5);
            drawLine(glow, [76, 52], [142, 22], pCol, 7);
            break;
          }
          case 'aa_vehicle': {
            drawIsoPrism(base, glow, 80, 82, 34, 16, 14, pCol, DARK_METAL);
            drawLine(base, [68, 56], [92, 24], aCol, 4);
            drawLine(base, [88, 56], [112, 24], aCol, 4);
            drawLine(glow, [68, 56], [92, 24], pCol, 6);
            break;
          }
          case 'mech': {
            drawLine(base, [66, 58], [58, 92], pCol, 4);
            drawLine(base, [94, 58], [102, 92], pCol, 4);
            drawPoly(base, [[58, 28], [102, 28], [96, 60], [64, 60]], DARK_METAL, pCol, 2.4);
            drawLine(base, [68, 40], [92, 40], aCol, 3.2);
            drawLine(glow, [68, 40], [92, 40], aCol, 5.5);
            drawLine(base, [102, 44], [134, 36], pCol, 3.2);
            break;
          }
          case 'artillery': {
            drawIsoPrism(base, glow, 72, 84, 38, 18, 14, pCol, DARK_METAL);
            drawLine(base, [74, 58], [136, 18], aCol, 5.2);
            drawLine(glow, [74, 58], [136, 18], pCol, 8);
            break;
          }
          case 'fighter': {
            const jet: Pt[] = [[132, 32], [86, 58], [100, 82], [68, 62], [30, 72], [58, 48], [46, 26], [82, 42]];
            drawPoly(base, jet, DARK_METAL, pCol, 2.2);
            drawPoly(glow, jet, undefined, pCol, 4.5);
            drawLine(base, [92, 48], [118, 36], aCol, 2.8);
            break;
          }
          case 'bomber': {
            const wing: Pt[] = [[80, 18], [142, 64], [80, 56], [18, 64]];
            drawPoly(base, wing, DARK_METAL, pCol, 2.4);
            drawPoly(glow, wing, undefined, pCol, 5);
            drawPoly(base, [[80, 32], [94, 52], [80, 62], [66, 52]], DARK_VIOLET, aCol, 2);
            break;
          }
          case 'gunship': {
            drawPoly(base, [[52, 54], [108, 44], [126, 56], [86, 68], [40, 62]], DARK_METAL, pCol, 2.2);
            drawLine(base, [32, 34], [128, 34], aCol, 2.6);
            drawLine(glow, [32, 34], [128, 34], pCol, 5);
            drawLine(base, [80, 34], [80, 48], '#94a3b8', 3);
            break;
          }
          case 'drone': {
            base.strokeStyle = pCol;
            base.lineWidth = 2.6;
            base.beginPath();
            base.ellipse(80, 54, 28, 16, 0, 0, Math.PI * 2);
            base.stroke();
            glow.strokeStyle = pCol;
            glow.lineWidth = 5;
            glow.beginPath();
            glow.ellipse(80, 54, 28, 16, 0, 0, Math.PI * 2);
            glow.stroke();
            drawPoly(base, [[80, 42], [94, 54], [80, 66], [66, 54]], DARK_VIOLET, aCol, 2);
            break;
          }
          case 'vtol': {
            drawPoly(base, [[80, 26], [102, 52], [80, 78], [58, 52]], DARK_METAL, pCol, 2.2);
            base.strokeStyle = aCol;
            base.lineWidth = 2.4;
            base.beginPath();
            base.arc(42, 54, 14, 0, Math.PI * 2);
            base.stroke();
            base.beginPath();
            base.arc(118, 54, 14, 0, Math.PI * 2);
            base.stroke();
            break;
          }
          case 'battleship': {
            const ship: Pt[] = [[24, 64], [106, 36], [138, 44], [116, 64], [44, 82]];
            drawPoly(base, ship, DARK_METAL, pCol, 2.4);
            drawPoly(glow, ship, undefined, pCol, 5);
            drawLine(base, [84, 50], [126, 34], aCol, 3.2);
            drawLine(base, [88, 56], [130, 40], aCol, 3.2);
            drawPoly(base, [[58, 42], [78, 36], [84, 52], [62, 58]], DARK_VIOLET, aCol, 1.8);
            break;
          }
          case 'destroyer_ship': {
            const ship: Pt[] = [[28, 66], [112, 38], [136, 42], [112, 58], [46, 78]];
            drawPoly(base, ship, DARK_METAL, pCol, 2.2);
            drawPoly(glow, ship, undefined, pCol, 4.5);
            drawLine(base, [76, 52], [112, 36], aCol, 3);
            break;
          }
          case 'submarine': {
            base.fillStyle = DARK_METAL;
            base.strokeStyle = pCol;
            base.lineWidth = 2.4;
            base.beginPath();
            base.ellipse(80, 62, 48, 16, -0.18, 0, Math.PI * 2);
            base.fill();
            base.stroke();
            drawPoly(base, [[72, 32], [90, 32], [92, 52], [68, 52]], DARK_VIOLET, aCol, 2);
            drawLine(glow, [44, 66], [116, 54], pCol, 4.5);
            break;
          }
          case 'carrier': {
            const deck: Pt[] = [[20, 62], [98, 28], [142, 46], [64, 84]];
            drawPoly(base, deck, DARK_METAL, pCol, 2.5);
            drawPoly(glow, deck, undefined, pCol, 5);
            drawLine(base, [36, 62], [114, 34], aCol, 2.4);
            drawLine(base, [50, 72], [128, 44], pCol, 2);
            drawPoly(base, [[88, 32], [104, 26], [110, 44], [92, 48]], DARK_VIOLET, aCol, 2);
            break;
          }
        }
      }
      break;
    }
  }
}

function amberColor() {
  return AMBER;
}

function renderNeonIconDataUrl(iconKey: NeonIconKey, primaryHex: string): string {
  const cacheKey = `${iconKey}:${primaryHex}`;
  const existing = ICON_CACHE.get(cacheKey);
  if (existing) return existing;

  if (typeof document === 'undefined') return '';

  const width = 160;
  const height = 104;

  const out = document.createElement('canvas');
  out.width = width;
  out.height = height;
  const ctx = out.getContext('2d');
  if (!ctx) return '';

  // 1. Cyberpunk dark holographic backdrop + subtle isometric grid
  const bgGrad = ctx.createRadialGradient(80, 56, 8, 80, 56, 86);
  bgGrad.addColorStop(0, '#132245');
  bgGrad.addColorStop(0.6, '#0a1228');
  bgGrad.addColorStop(1, '#050914');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Subtle isometric grid lines
  ctx.strokeStyle = 'rgba(0, 243, 255, 0.11)';
  ctx.lineWidth = 1;
  for (let i = -3; i <= 5; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 32, 0);
    ctx.lineTo(i * 32 + 104, height);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(i * 32 + 104, 0);
    ctx.lineTo(i * 32, height);
    ctx.stroke();
  }

  // 2. Two-layer PIL neon compositing: base layer + Gaussian blurred glow layer
  const baseCanvas = document.createElement('canvas');
  baseCanvas.width = width;
  baseCanvas.height = height;
  const baseCtx = baseCanvas.getContext('2d');

  const glowCanvas = document.createElement('canvas');
  glowCanvas.width = width;
  glowCanvas.height = height;
  const glowCtx = glowCanvas.getContext('2d');

  if (baseCtx && glowCtx) {
    drawSpriteContent(baseCtx, glowCtx, iconKey, primaryHex);

    // Composite soft low-glare neon glow underneath
    ctx.save();
    ctx.filter = 'blur(3px)';
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = 0.42;
    ctx.drawImage(glowCanvas, 0, 0);
    ctx.filter = 'blur(1px)';
    ctx.globalAlpha = 0.24;
    ctx.drawImage(glowCanvas, 0, 0);
    ctx.restore();

    // Composite sharp cyberpunk base sprite on top
    ctx.drawImage(baseCanvas, 0, 0);
  }

  // Subtle holographic scanline sheen
  ctx.fillStyle = 'rgba(0, 243, 255, 0.025)';
  for (let y = 0; y < height; y += 4) {
    ctx.fillRect(0, y, width, 1);
  }

  const url = out.toDataURL('image/png');
  ICON_CACHE.set(cacheKey, url);
  return url;
}

export const NeonIconCanvas: React.FC<NeonIconCanvasProps> = ({
  iconKey,
  primaryHex = CYAN,
  className = 'h-14 w-full object-cover',
  alt = '',
  studioPreset,
  studioSeed,
}) => {
  const studioVersion = useSyncExternalStore(
    subscribeStudioImages,
    getStudioImagesVersion,
    getStudioImagesVersion,
  );

  const src = useMemo(() => {
    if (iconKey in UNIT_TEMPLATES) {
      const unitTpl = UNIT_TEMPLATES[iconKey as UnitClassId];
      const matchedFaction = (Object.values(FACTIONS).find(
        (f) => f.primaryHex.toLowerCase() === primaryHex.toLowerCase(),
      )?.id ?? FactionId.NovaAlliance) as FactionId;
      const portrait2d = renderUniqueUnitPortraitDataUrl(
        iconKey,
        unitTpl.factionOnly ?? matchedFaction,
      );
      if (portrait2d) return portrait2d;
    }
    if (iconKey in BUILDING_TEMPLATES) {
      const studio3d = renderUnitStudioPortrait(
        iconKey as BuildingTypeId,
        primaryHex,
        studioPreset,
        studioSeed,
      );
      if (studio3d) return studio3d;
    }
    return renderNeonIconDataUrl(iconKey, primaryHex);
  }, [iconKey, primaryHex, studioPreset, studioSeed, studioVersion]);

  if (!src) return <div className={`bg-slate-950 ${className}`} />;
  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      draggable={false}
      className={className}
    />
  );
};
