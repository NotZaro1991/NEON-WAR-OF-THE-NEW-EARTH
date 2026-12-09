import * as THREE from 'three';
import { FACTIONS, FactionId } from '../../data/factions';
import { getUnitTechTextures } from '../UnitTechTextures';

export interface FactionBuildingPalette {
  archConcrete: number;
  archConcreteRoughness: number;
  archConcreteMetalness: number;
  darkConcrete: number;
  brushedTitanium: number;
  titaniumRoughness: number;
  titaniumMetalness: number;
  gunmetalSteel: number;
  teamAlloyBase: number;
  teamAlloyEmissive: number;
  curtainGlassColor: number;
  curtainGlassEmissive: number;
  domeGlassColor: number;
  domeGlassEmissive: number;
  apronDeck: number;
  hazardSteel: number;
  waterBasinColor: number;
  waterBasinEmissive: number;
  neonPrimary: number;
  neonSecondary: number;
  neonTertiary: number;
  plinthTrim: number;
}

/**
 * 4 completely distinct architectural color & material identities so every faction's base
 * is unmistakable in both geometry silhouette AND material palette:
 * - NovaAlliance (NEO CORPS): Parametric High-Tech Aerospace — Pearl-White Ceramic + Sapphire Cobalt + Electric Cyan
 * - IronLegion (IRON REIGN): Heavy Industrial Brutalism — War-Crimson Plate + Scorched Iron + Molten Forge Orange
 * - PhantomOrder (VOID SYNDICATE): Neo-Gothic Deconstructivist Stealth — Obsidian Indigo + Pitch Void + Ultraviolet
 * - CrystalSyndicate (TITAN FEDERATION): Imperial Ziggurat / Art Deco — Warm Sandstone + Royal Gold + Emerald Jade
 */
export const FACTION_BUILDING_PALETTES: Record<FactionId, FactionBuildingPalette> = {
  [FactionId.NovaAlliance]: {
    archConcrete: 0xe6effa,
    archConcreteRoughness: 0.64,
    archConcreteMetalness: 0.14,
    darkConcrete: 0x173156,
    brushedTitanium: 0xd8e8fa,
    titaniumRoughness: 0.24,
    titaniumMetalness: 0.86,
    gunmetalSteel: 0x162e4d,
    teamAlloyBase: 0x1d6ea8,
    teamAlloyEmissive: 0x22d3ee,
    curtainGlassColor: 0x0b3a66,
    curtainGlassEmissive: 0x38bdf8,
    domeGlassColor: 0x38bdf8,
    domeGlassEmissive: 0x0ea5e9,
    apronDeck: 0xcbd5e1,
    hazardSteel: 0x38bdf8,
    waterBasinColor: 0x0a4d6e,
    waterBasinEmissive: 0x0891b2,
    neonPrimary: 0x00f0ff,
    neonSecondary: 0x38bdf8,
    neonTertiary: 0x7dd3fc,
    plinthTrim: 0x22d3ee,
  },
  [FactionId.IronLegion]: {
    archConcrete: 0x992b2b,
    archConcreteRoughness: 0.72,
    archConcreteMetalness: 0.34,
    darkConcrete: 0x1f1c20,
    brushedTitanium: 0x5f5a62,
    titaniumRoughness: 0.34,
    titaniumMetalness: 0.88,
    gunmetalSteel: 0x24191b,
    teamAlloyBase: 0xc82323,
    teamAlloyEmissive: 0xff5a1f,
    curtainGlassColor: 0x45120c,
    curtainGlassEmissive: 0xff6b2b,
    domeGlassColor: 0xf97316,
    domeGlassEmissive: 0xdc2626,
    apronDeck: 0x473c3c,
    hazardSteel: 0xf59e0b,
    waterBasinColor: 0x4a1d14,
    waterBasinEmissive: 0xea580c,
    neonPrimary: 0xff2e3b,
    neonSecondary: 0xff7a18,
    neonTertiary: 0xfacc15,
    plinthTrim: 0xef4444,
  },
  [FactionId.PhantomOrder]: {
    archConcrete: 0x322256,
    archConcreteRoughness: 0.74,
    archConcreteMetalness: 0.28,
    darkConcrete: 0x0f0a1d,
    brushedTitanium: 0x7a54b5,
    titaniumRoughness: 0.22,
    titaniumMetalness: 0.92,
    gunmetalSteel: 0x1b1033,
    teamAlloyBase: 0x7e22ce,
    teamAlloyEmissive: 0xe879f9,
    curtainGlassColor: 0x2a0c4a,
    curtainGlassEmissive: 0xc084fc,
    domeGlassColor: 0xc084fc,
    domeGlassEmissive: 0x9333ea,
    apronDeck: 0x29203d,
    hazardSteel: 0xe879f9,
    waterBasinColor: 0x2e1065,
    waterBasinEmissive: 0xa855f7,
    neonPrimary: 0xc026d3,
    neonSecondary: 0xa855f7,
    neonTertiary: 0xf472b6,
    plinthTrim: 0xa855f7,
  },
  [FactionId.CrystalSyndicate]: {
    archConcrete: 0xd4bd82,
    archConcreteRoughness: 0.68,
    archConcreteMetalness: 0.2,
    darkConcrete: 0x13382b,
    brushedTitanium: 0xe5bc42,
    titaniumRoughness: 0.24,
    titaniumMetalness: 0.92,
    gunmetalSteel: 0x174534,
    teamAlloyBase: 0x16803c,
    teamAlloyEmissive: 0x22ff88,
    curtainGlassColor: 0x0a3d2b,
    curtainGlassEmissive: 0x34d399,
    domeGlassColor: 0x34d399,
    domeGlassEmissive: 0x10b981,
    apronDeck: 0xa99b72,
    hazardSteel: 0xfacc15,
    waterBasinColor: 0x064e3b,
    waterBasinEmissive: 0x10b981,
    neonPrimary: 0x22ff88,
    neonSecondary: 0xfacc15,
    neonTertiary: 0x4ade80,
    plinthTrim: 0x22c55e,
  },
};

export function inferFactionFromColor(colorNum: number): FactionId {
  const c = new THREE.Color(colorNum);
  let bestFaction = FactionId.NovaAlliance;
  let bestDist = Infinity;
  for (const fac of Object.values(FACTIONS)) {
    const fc = new THREE.Color(fac.primaryColor);
    const d =
      (c.r - fc.r) * (c.r - fc.r) +
      (c.g - fc.g) * (c.g - fc.g) +
      (c.b - fc.b) * (c.b - fc.b);
    if (d < bestDist) {
      bestDist = d;
      bestFaction = fac.id;
    }
  }
  return bestFaction;
}

interface ArchitecturalTextureSuite {
  concreteMap: THREE.CanvasTexture;
  concreteBump: THREE.CanvasTexture;
  curtainMap: THREE.CanvasTexture;
  curtainEmissive: THREE.CanvasTexture;
  apronMap: THREE.CanvasTexture;
  causticWaterMap: THREE.CanvasTexture;
}

let cachedArchSuite: ArchitecturalTextureSuite | null | undefined;

function makeArchCanvas(size: number): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  return c;
}

function finalizeTex(
  canvas: HTMLCanvasElement,
  srgb: boolean,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 4;
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function getArchitecturalTextureSuite(): ArchitecturalTextureSuite | null {
  if (cachedArchSuite !== undefined) return cachedArchSuite;

  const S = 512;
  const concC = makeArchCanvas(S);
  const concBC = makeArchCanvas(S);
  const cwC = makeArchCanvas(S);
  const cwEC = makeArchCanvas(S);
  const apC = makeArchCanvas(S);
  const wC = makeArchCanvas(256);
  if (!concC || !concBC || !cwC || !cwEC || !apC || !wC) {
    cachedArchSuite = null;
    return null;
  }

  // 1. Weathered Poured Bunker Concrete with Formwork Tie-Holes & Rust Drips
  const cCtx = concC.getContext('2d')!;
  const cbCtx = concBC.getContext('2d')!;
  cCtx.fillStyle = '#c4cbd0';
  cCtx.fillRect(0, 0, S, S);
  cbCtx.fillStyle = '#9a9a9a';
  cbCtx.fillRect(0, 0, S, S);

  for (let i = 0; i < 3000; i++) {
    const x = (i * 97) % S;
    const y = (i * 193) % S;
    cCtx.fillStyle =
      i % 4 === 0
        ? 'rgba(255,255,255,0.055)'
        : i % 5 === 0
          ? 'rgba(72,48,30,0.08)'
          : 'rgba(14,18,22,0.09)';
    cCtx.fillRect(x, y, 3, 2);
  }
  for (let y = 0; y < S; y += 64) {
    cCtx.fillStyle = (y / 64) % 2 === 0 ? 'rgba(255,255,255,0.045)' : 'rgba(20,24,28,0.095)';
    cCtx.fillRect(0, y, S, 60);
    cCtx.fillStyle = 'rgba(12,16,20,0.68)';
    cCtx.fillRect(0, y + 60, S, 4);
    cbCtx.fillStyle = '#181818';
    cbCtx.fillRect(0, y + 60, S, 4);
  }
  for (let x = 0; x < S; x += 128) {
    cCtx.fillStyle = 'rgba(12,16,20,0.58)';
    cCtx.fillRect(x, 0, 3.5, S);
    cbCtx.fillStyle = '#1e1e1e';
    cbCtx.fillRect(x, 0, 3.5, S);
    for (let y = 32; y < S; y += 64) {
      for (const ox of [24, 104]) {
        const drip = cCtx.createLinearGradient(x + ox, y, x + ox, y + 26);
        drip.addColorStop(0, 'rgba(84, 48, 26, 0.42)');
        drip.addColorStop(1, 'rgba(84, 48, 26, 0)');
        cCtx.fillStyle = drip;
        cCtx.fillRect(x + ox - 2, y + 2, 4, 24);

        cCtx.fillStyle = 'rgba(14,18,22,0.65)';
        cCtx.beginPath();
        cCtx.arc(x + ox, y, 3.4, 0, Math.PI * 2);
        cCtx.fill();
        cbCtx.fillStyle = '#121212';
        cbCtx.beginPath();
        cbCtx.arc(x + ox, y, 3.8, 0, Math.PI * 2);
        cbCtx.fill();
      }
    }
  }
  const plinthGrad = cCtx.createLinearGradient(0, S - 64, 0, S);
  plinthGrad.addColorStop(0, 'rgba(20,18,14,0)');
  plinthGrad.addColorStop(0.55, 'rgba(20,18,14,0.22)');
  plinthGrad.addColorStop(1, 'rgba(14,14,12,0.52)');
  cCtx.fillStyle = plinthGrad;
  cCtx.fillRect(0, S - 64, S, 64);

  // 2. Fortified Bunker Armored Windows & Recessed Steel Blast Shutters
  const gCtx = cwC.getContext('2d')!;
  const geCtx = cwEC.getContext('2d')!;
  gCtx.fillStyle = '#151c24';
  gCtx.fillRect(0, 0, S, S);
  geCtx.fillStyle = '#000000';
  geCtx.fillRect(0, 0, S, S);

  const floorCount = 8;
  const bayCount = 8;
  const fh = S / floorCount;
  const bw = S / bayCount;
  for (let row = 0; row < floorCount; row++) {
    const fy = row * fh;
    gCtx.fillStyle = '#252c34';
    gCtx.fillRect(0, fy, S, fh * 0.34);
    gCtx.fillStyle = '#48525d';
    gCtx.fillRect(0, fy + fh * 0.3, S, 2.5);
    for (let col = 0; col < bayCount; col++) {
      const bx = col * bw;
      const hash = (row * 17 + col * 31 + row * col * 7) % 11;
      const isLit = hash !== 1 && hash !== 5 && hash !== 8 && hash !== 9;
      const isWarm = hash === 0 || hash === 2 || hash === 7;
      const pGrad = gCtx.createLinearGradient(bx, fy + fh * 0.34, bx, fy + fh);
      pGrad.addColorStop(0, isLit ? (isWarm ? '#7c623c' : '#2d6882') : '#16212c');
      pGrad.addColorStop(0.55, isLit ? (isWarm ? '#4c3b24' : '#183d52') : '#0c141c');
      pGrad.addColorStop(1, '#080e14');
      gCtx.fillStyle = pGrad;
      gCtx.fillRect(bx + 4, fy + fh * 0.34 + 2, bw - 8, fh * 0.66 - 4);
      gCtx.fillStyle = '#1f262e';
      gCtx.fillRect(bx + 3, fy + fh * 0.62, bw - 6, 3.5);
      if (isLit) {
        const eGrad = geCtx.createLinearGradient(bx, fy + fh * 0.34, bx, fy + fh);
        eGrad.addColorStop(0, isWarm ? '#ffca6b' : '#7ae8ff');
        eGrad.addColorStop(0.65, isWarm ? '#9c621c' : '#1e5c78');
        eGrad.addColorStop(1, '#08121a');
        geCtx.fillStyle = eGrad;
        geCtx.fillRect(bx + 6, fy + fh * 0.38, bw - 12, fh * 0.48);
        geCtx.fillStyle = '#000000';
        geCtx.fillRect(bx + 5, fy + fh * 0.62, bw - 10, 4);
      }
      gCtx.fillStyle = '#3c454f';
      gCtx.fillRect(bx, fy, 4.5, fh);
    }
  }

  // 3. Weathered Industrial Military Concrete Apron Deck
  const aCtx = apC.getContext('2d')!;
  aCtx.fillStyle = '#2c3238';
  aCtx.fillRect(0, 0, S, S);
  for (let i = 0; i < 1800; i++) {
    const x = (i * 113) % S;
    const y = (i * 179) % S;
    aCtx.fillStyle = i % 2 === 0 ? 'rgba(0,0,0,0.12)' : 'rgba(255,255,255,0.04)';
    aCtx.fillRect(x, y, 4, 2);
  }
  aCtx.fillStyle = 'rgba(10,12,14,0.22)';
  aCtx.fillRect(0, S * 0.28, S, 26);
  aCtx.fillRect(0, S * 0.68, S, 26);
  aCtx.strokeStyle = 'rgba(10,14,18,0.68)';
  aCtx.lineWidth = 3.5;
  for (let p = 0; p <= S; p += 64) {
    aCtx.beginPath();
    aCtx.moveTo(p, 0);
    aCtx.lineTo(p, S);
    aCtx.stroke();
    aCtx.beginPath();
    aCtx.moveTo(0, p);
    aCtx.lineTo(S, p);
    aCtx.stroke();
  }
  aCtx.fillStyle = '#14181d';
  aCtx.fillRect(0, 0, S, 26);
  aCtx.fillRect(0, S - 26, S, 26);
  aCtx.fillStyle = '#d69e1e';
  for (let x = -32; x < S + 32; x += 34) {
    for (const y0 of [0, S - 26]) {
      aCtx.beginPath();
      aCtx.moveTo(x, y0 + 26);
      aCtx.lineTo(x + 14, y0 + 26);
      aCtx.lineTo(x + 28, y0);
      aCtx.lineTo(x + 14, y0);
      aCtx.closePath();
      aCtx.fill();
    }
  }
  aCtx.fillStyle = 'rgba(218, 212, 196, 0.72)';
  for (let x = 28; x < S - 28; x += 72) {
    aCtx.fillRect(x, S / 2 - 5, 42, 10);
  }

  // 4. Drydock Luminous Caustic Water Texture
  const wCtx = wC.getContext('2d')!;
  const wGrad = wCtx.createLinearGradient(0, 0, 256, 256);
  wGrad.addColorStop(0, '#062c44');
  wGrad.addColorStop(0.5, '#0a4d70');
  wGrad.addColorStop(1, '#052538');
  wCtx.fillStyle = wGrad;
  wCtx.fillRect(0, 0, 256, 256);
  wCtx.strokeStyle = 'rgba(56, 226, 255, 0.42)';
  wCtx.lineWidth = 2.2;
  for (let r = 0; r < 14; r++) {
    const cx = ((r * 73) % 230) + 12;
    const cy = ((r * 127) % 230) + 12;
    wCtx.beginPath();
    wCtx.ellipse(cx, cy, 24 + (r % 3) * 10, 8 + (r % 2) * 5, (r * 0.4) % Math.PI, 0, Math.PI * 2);
    wCtx.stroke();
  }
  wCtx.fillStyle = 'rgba(0, 240, 255, 0.35)';
  wCtx.fillRect(72, 0, 4, 256);
  wCtx.fillRect(180, 0, 4, 256);

  cachedArchSuite = {
    concreteMap: finalizeTex(concC, true, 1.4, 1.4),
    concreteBump: finalizeTex(concBC, false, 1.4, 1.4),
    curtainMap: finalizeTex(cwC, true, 1.2, 1.2),
    curtainEmissive: finalizeTex(cwEC, true, 1.2, 1.2),
    apronMap: finalizeTex(apC, true, 1, 1),
    causticWaterMap: finalizeTex(wC, true, 1, 1),
  };
  return cachedArchSuite;
}

// =============================================================================
// ARCHITECTURAL GEOMETRY PRIMITIVES (4 Distinct Architectural Grammars)
// =============================================================================

/** Chamfered octagonal slab grounded at y = 0. */
export function createChamferedSlabGeo(
  width: number,
  depth: number,
  height: number,
  chamfer: number,
  bevel = 0.025,
): THREE.ExtrudeGeometry {
  const hw = width * 0.5;
  const hd = depth * 0.5;
  const c = Math.min(chamfer, hw * 0.65, hd * 0.65);

  const shape = new THREE.Shape();
  shape.moveTo(-hw + c, -hd);
  shape.lineTo(hw - c, -hd);
  shape.lineTo(hw, -hd + c);
  shape.lineTo(hw, hd - c);
  shape.lineTo(hw - c, hd);
  shape.lineTo(-hw + c, hd);
  shape.lineTo(-hw, hd - c);
  shape.lineTo(-hw, -hd + c);
  shape.closePath();

  const b = Math.min(bevel, height * 0.25);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.02, height - b * 2),
    bevelEnabled: b > 0.002,
    bevelThickness: b,
    bevelSize: b,
    bevelSegments: 2,
    curveSegments: 4,
  });
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, b, 0);
  geo.computeVertexNormals();
  return geo;
}

/** Parametric sweeping vaulted arch extruded along Z (Nova Alliance signature). */
export function createVaultArchGeo(
  outerRadius: number,
  innerRadius: number,
  lengthZ: number,
  heightBoost = 0,
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const segs = 16;
  shape.moveTo(outerRadius, 0);
  if (heightBoost > 0) shape.lineTo(outerRadius, heightBoost);
  for (let i = 0; i <= segs; i++) {
    const a = (i / segs) * Math.PI;
    shape.lineTo(Math.cos(a) * outerRadius, heightBoost + Math.sin(a) * outerRadius);
  }
  shape.lineTo(-outerRadius, 0);
  shape.lineTo(-innerRadius, 0);
  if (heightBoost > 0) shape.lineTo(-innerRadius, heightBoost);
  for (let i = segs; i >= 0; i--) {
    const a = (i / segs) * Math.PI;
    shape.lineTo(Math.cos(a) * innerRadius, heightBoost + Math.sin(a) * innerRadius);
  }
  shape.lineTo(innerRadius, 0);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: lengthZ,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.015,
    bevelSegments: 1,
  });
  geo.translate(0, 0, -lengthZ * 0.5);
  geo.computeVertexNormals();
  return geo;
}

/** Neo-Gothic pointed lancet cathedral arch extruded along Z (Phantom Order signature). */
export function createPointedArchGeo(
  halfSpan: number,
  thickness: number,
  height: number,
  lengthZ: number,
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const innerSpan = Math.max(0.08, halfSpan - thickness);
  const innerH = Math.max(0.14, height - thickness * 1.15);

  shape.moveTo(halfSpan, 0);
  shape.lineTo(halfSpan, height * 0.42);
  shape.quadraticCurveTo(halfSpan * 0.88, height * 0.82, 0, height);
  shape.quadraticCurveTo(-halfSpan * 0.88, height * 0.82, -halfSpan, height * 0.42);
  shape.lineTo(-halfSpan, 0);

  shape.lineTo(-innerSpan, 0);
  shape.lineTo(-innerSpan, innerH * 0.42);
  shape.quadraticCurveTo(-innerSpan * 0.84, innerH * 0.8, 0, innerH);
  shape.quadraticCurveTo(innerSpan * 0.84, innerH * 0.8, innerSpan, innerH * 0.42);
  shape.lineTo(innerSpan, 0);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: lengthZ,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.012,
    bevelSegments: 1,
  });
  geo.translate(0, 0, -lengthZ * 0.5);
  geo.computeVertexNormals();
  return geo;
}

/** Industrial sawtooth roof extruded along X (Iron Legion signature). */
export function createSawtoothRoofGeo(
  widthX: number,
  depthZ: number,
  bays: number,
  toothHeight: number,
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const halfD = depthZ * 0.5;
  const bayLen = depthZ / bays;
  shape.moveTo(-halfD, 0);
  for (let i = 0; i < bays; i++) {
    const z0 = -halfD + i * bayLen;
    shape.lineTo(z0 + bayLen * 0.22, toothHeight);
    shape.lineTo(z0 + bayLen, 0.02);
  }
  shape.lineTo(halfD, 0);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: widthX,
    bevelEnabled: false,
  });
  geo.rotateY(Math.PI / 2);
  geo.translate(-widthX * 0.5, 0, 0);
  geo.computeVertexNormals();
  return geo;
}

/** Sloped Brutalist bunker bastion block (Iron Legion signature — wider at base than roof). */
export function createTrapezoidBastionGeo(
  bottomW: number,
  topW: number,
  height: number,
  depthZ: number,
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-bottomW * 0.5, 0);
  shape.lineTo(bottomW * 0.5, 0);
  shape.lineTo(topW * 0.5, height);
  shape.lineTo(-topW * 0.5, height);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: depthZ,
    bevelEnabled: true,
    bevelThickness: 0.016,
    bevelSize: 0.016,
    bevelSegments: 1,
  });
  geo.translate(0, 0, -depthZ * 0.5);
  geo.computeVertexNormals();
  return geo;
}

/** Authentic hyperbolic cooling tower LatheGeometry. */
export function createHyperbolicTowerGeo(
  baseR: number,
  waistR: number,
  topR: number,
  height: number,
  radialSegments = 20,
): THREE.LatheGeometry {
  const pts: THREE.Vector2[] = [];
  const steps = 14;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const y = t * height;
    const u = (t - 0.68) / 0.68;
    const r =
      t < 0.68
        ? waistR + (baseR - waistR) * u * u
        : waistR + (topR - waistR) * Math.pow((t - 0.68) / 0.32, 1.7);
    pts.push(new THREE.Vector2(Math.max(0.04, r), y));
  }
  const geo = new THREE.LatheGeometry(pts, radialSegments);
  geo.computeVertexNormals();
  return geo;
}

/** Sweeping structural rib, flying buttress, or curved conduit tube. */
export function createButtressTubeGeo(
  p0: THREE.Vector3,
  p1: THREE.Vector3,
  p2: THREE.Vector3,
  radius: number,
  tubularSegments = 14,
  radialSegments = 8,
): THREE.TubeGeometry {
  const curve = new THREE.CatmullRomCurve3([p0, p1, p2]);
  return new THREE.TubeGeometry(curve, tubularSegments, radius, radialSegments, false);
}

/** Sharp diamond / triangular stealth slab grounded at y = 0 (Phantom Order signature). */
export function createStealthHexGeo(
  radiusX: number,
  radiusZ: number,
  height: number,
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, -radiusZ);
  shape.lineTo(radiusX, -radiusZ * 0.34);
  shape.lineTo(radiusX * 0.84, radiusZ * 0.62);
  shape.lineTo(0, radiusZ);
  shape.lineTo(-radiusX * 0.84, radiusZ * 0.62);
  shape.lineTo(-radiusX, -radiusZ * 0.34);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.02, height - 0.03),
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.015,
    bevelSegments: 1,
  });
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, 0.015, 0);
  geo.computeVertexNormals();
  return geo;
}

export function makeNeonMat(hex: number, intensity = 1.05): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color: hex,
    emissive: hex,
    emissiveIntensity: intensity,
    roughness: 0.24,
    metalness: 0.18,
    toneMapped: true,
  });
}

// =============================================================================
// SHARED FACTION BUILDING CONTEXT & 4-STYLE PLINTH / GATE BUILDERS
// =============================================================================

export interface BuildingBuildContext {
  group: THREE.Group;
  faction: FactionId;
  pal: FactionBuildingPalette;
  beamAlpha: THREE.CanvasTexture;
  archConcrete: THREE.MeshStandardMaterial;
  darkConcrete: THREE.MeshStandardMaterial;
  brushedTitanium: THREE.MeshStandardMaterial;
  gunmetalSteel: THREE.MeshStandardMaterial;
  teamAlloy: THREE.MeshStandardMaterial;
  curtainGlass: THREE.MeshPhysicalMaterial;
  domeGlass: THREE.MeshPhysicalMaterial;
  apronDeck: THREE.MeshStandardMaterial;
  hazardSteel: THREE.MeshStandardMaterial;
  waterBasinMat: THREE.MeshStandardMaterial;
  neonTeam: THREE.MeshStandardMaterial;
  neonGreen: THREE.MeshStandardMaterial;
  neonCyan: THREE.MeshStandardMaterial;
  neonViolet: THREE.MeshStandardMaterial;
  neonAmber: THREE.MeshStandardMaterial;
  beaconRed: THREE.MeshStandardMaterial;
  neonMaterials: THREE.MeshStandardMaterial[];
  blinkBeacons: THREE.Mesh[];
  addMesh: (
    geo: THREE.BufferGeometry,
    mat: THREE.Material,
    x?: number,
    y?: number,
    z?: number,
    parent?: THREE.Object3D,
    castShadow?: boolean,
  ) => THREE.Mesh;
  addFactionPlinth: (w: number, d: number, trimMat?: THREE.MeshStandardMaterial) => void;
  addVolumetricBeam: (
    topR: number,
    botR: number,
    height: number,
    yPos: number,
    colorHex: number,
    opacity?: number,
  ) => THREE.Mesh;
}

export function createBuildingContext(
  faction: FactionId,
  teamColorNum: number,
  beamAlpha: THREE.CanvasTexture,
): BuildingBuildContext {
  const group = new THREE.Group();
  const suite = getArchitecturalTextureSuite();
  const armorTech = getUnitTechTextures('armor');
  const pal = FACTION_BUILDING_PALETTES[faction];

  const archConcrete = new THREE.MeshStandardMaterial({
    color: pal.archConcrete,
    map: suite?.concreteMap ?? null,
    bumpMap: suite?.concreteBump ?? null,
    bumpScale: 0.028,
    roughness: pal.archConcreteRoughness,
    metalness: pal.archConcreteMetalness,
  });

  const darkConcrete = new THREE.MeshStandardMaterial({
    color: pal.darkConcrete,
    map: suite?.concreteMap ?? null,
    bumpMap: suite?.concreteBump ?? null,
    bumpScale: 0.032,
    roughness: 0.84,
    metalness: 0.18,
  });

  const brushedTitanium = new THREE.MeshStandardMaterial({
    color: pal.brushedTitanium,
    map: armorTech?.map ?? suite?.concreteMap ?? null,
    bumpMap: armorTech?.bumpMap ?? suite?.concreteBump ?? null,
    bumpScale: 0.022,
    roughnessMap: armorTech?.roughnessMap ?? null,
    roughness: pal.titaniumRoughness,
    metalness: pal.titaniumMetalness,
  });

  const gunmetalSteel = new THREE.MeshStandardMaterial({
    color: pal.gunmetalSteel,
    map: armorTech?.map ?? null,
    bumpMap: armorTech?.bumpMap ?? null,
    bumpScale: 0.022,
    roughness: 0.38,
    metalness: 0.82,
  });

  const teamAlloy = new THREE.MeshStandardMaterial({
    color: new THREE.Color(pal.teamAlloyBase).lerp(new THREE.Color(teamColorNum), 0.28),
    map: armorTech?.map ?? null,
    bumpMap: armorTech?.bumpMap ?? null,
    bumpScale: 0.02,
    roughness: 0.34,
    metalness: 0.78,
    ...(armorTech
      ? {
          emissive: pal.teamAlloyEmissive,
          emissiveMap: armorTech.emissiveMap,
          emissiveIntensity: 0.28,
        }
      : {}),
  });

  const curtainGlass = new THREE.MeshPhysicalMaterial({
    color: pal.curtainGlassColor,
    map: suite?.curtainMap ?? null,
    emissive: pal.curtainGlassEmissive,
    emissiveMap: suite?.curtainEmissive ?? null,
    emissiveIntensity: 0.78,
    roughness: 0.12,
    metalness: 0.36,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
  });

  const domeGlass = new THREE.MeshPhysicalMaterial({
    color: pal.domeGlassColor,
    emissive: pal.domeGlassEmissive,
    emissiveIntensity: 0.38,
    roughness: 0.08,
    metalness: 0.18,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    transparent: true,
    opacity: 0.48,
    depthWrite: false,
  });

  const apronDeck = new THREE.MeshStandardMaterial({
    color: pal.apronDeck,
    map: suite?.apronMap ?? null,
    roughness: 0.78,
    metalness: 0.14,
  });

  const hazardSteel = new THREE.MeshStandardMaterial({
    color: pal.hazardSteel,
    roughness: 0.38,
    metalness: 0.58,
  });

  const waterBasinMat = new THREE.MeshStandardMaterial({
    color: pal.waterBasinColor,
    map: suite?.causticWaterMap ?? null,
    emissive: pal.waterBasinEmissive,
    emissiveMap: suite?.causticWaterMap ?? null,
    emissiveIntensity: 0.68,
    roughness: 0.14,
    metalness: 0.24,
  });

  const neonTeam = makeNeonMat(pal.plinthTrim, 1.08);
  const neonGreen = makeNeonMat(faction === FactionId.IronLegion ? 0xff7a18 : 0x22ff99, 1.08);
  const neonCyan = makeNeonMat(pal.neonPrimary, 1.12);
  const neonViolet = makeNeonMat(pal.neonSecondary, 1.06);
  const neonAmber = makeNeonMat(pal.neonTertiary, 1.02);
  const beaconRed = makeNeonMat(0xff2a4b, 1.22);

  const neonMaterials: THREE.MeshStandardMaterial[] = [
    neonTeam,
    neonGreen,
    neonCyan,
    neonViolet,
    neonAmber,
  ];
  const blinkBeacons: THREE.Mesh[] = [];
  group.userData.neonMaterials = neonMaterials;
  group.userData.blinkBeacons = blinkBeacons;

  const addMesh: BuildingBuildContext['addMesh'] = (
    geo,
    mat,
    x = 0,
    y = 0,
    z = 0,
    parent = group,
    castShadow = true,
  ) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = castShadow;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  };

  /**
   * 4 Distinct Architectural Plinths — every faction's foundation geometry is unmistakable:
   * - NovaAlliance: Wide-chamfered octagonal aerospace hover-terrace with swept corner fins
   * - IronLegion: Heavy sloped brutalist concrete bunker slab with thick blast bumpers & external pipes
   * - PhantomOrder: Sharp faceted obsidian stealth hexagonal dais with 4 angled needle spires
   * - CrystalSyndicate: Stepped imperial sandstone-and-gold ziggurat podium with 4 gilded pyramidion finials
   */
  const addFactionPlinth = (
    w: number,
    d: number,
    trimMat: THREE.MeshStandardMaterial = neonTeam,
  ) => {
    if (faction === FactionId.NovaAlliance) {
      // Parametric Aerospace wide-octagonal terrace deck
      const ch = Math.min(w, d) * 0.26;
      addMesh(createChamferedSlabGeo(w, d, 0.12, ch, 0.025), darkConcrete, 0, 0, 0);
      addMesh(createChamferedSlabGeo(w + 0.04, d + 0.04, 0.032, ch, 0.004), trimMat, 0, 0.08, 0, group, false);
      addMesh(createChamferedSlabGeo(w - 0.12, d - 0.12, 0.1, ch * 0.9, 0.022), archConcrete, 0, 0.11, 0);
      // 4 sleek curved aerodynamic perimeter stanchions
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2 + Math.PI / 4;
        const r = Math.min(w, d) * 0.44;
        const fin = addMesh(new THREE.BoxGeometry(0.07, 0.24, 0.22), brushedTitanium, Math.cos(a) * r, 0.18, Math.sin(a) * r);
        fin.rotation.y = -a + Math.PI / 2;
        fin.rotation.x = -0.25;
      }
    } else if (faction === FactionId.IronLegion) {
      // Heavy Brutalist square armored bunker foundation + corner gusset bumpers + side conduit pipes
      addMesh(createChamferedSlabGeo(w + 0.06, d + 0.06, 0.16, 0.1, 0.02), darkConcrete, 0, 0, 0);
      addMesh(createChamferedSlabGeo(w + 0.07, d + 0.07, 0.038, 0.1, 0.004), trimMat, 0, 0.05, 0, group, false);
      addMesh(createChamferedSlabGeo(w - 0.16, d - 0.16, 0.12, 0.08, 0.018), archConcrete, 0, 0.15, 0);
      const bx = w * 0.44;
      const bz = d * 0.44;
      for (const [cx, cz] of [[-bx, -bz], [bx, -bz], [-bx, bz], [bx, bz]]) {
        addMesh(new THREE.BoxGeometry(0.18, 0.28, 0.18), gunmetalSteel, cx, 0.16, cz);
        addMesh(new THREE.BoxGeometry(0.2, 0.05, 0.2), hazardSteel, cx, 0.1, cz);
      }
      if (w >= 1.25 && d >= 1.25) {
        const pipeGeo = new THREE.CylinderGeometry(0.036, 0.036, Math.max(0.45, d - 0.5), 6);
        pipeGeo.rotateX(Math.PI / 2);
        addMesh(pipeGeo, gunmetalSteel, -w * 0.48, 0.19, 0);
        addMesh(pipeGeo, gunmetalSteel, w * 0.48, 0.19, 0);
      }
    } else if (faction === FactionId.PhantomOrder) {
      // Sharp Deconstructivist Stealth Hexagonal Obsidian Dais + 4 angled gothic needle spires
      addMesh(createStealthHexGeo(w * 0.54, d * 0.54, 0.14), darkConcrete, 0, 0, 0);
      addMesh(createStealthHexGeo(w * 0.56, d * 0.56, 0.032), trimMat, 0, 0.05, 0, group, false);
      addMesh(createStealthHexGeo(w * 0.47, d * 0.47, 0.11), archConcrete, 0, 0.12, 0);
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2 + Math.PI / 4;
        const r = Math.min(w, d) * 0.44;
        const needle = addMesh(new THREE.ConeGeometry(0.075, 0.46, 4), gunmetalSteel, Math.cos(a) * r, 0.28, Math.sin(a) * r);
        needle.rotation.z = -Math.cos(a) * 0.18;
        needle.rotation.x = Math.sin(a) * 0.18;
        addMesh(new THREE.OctahedronGeometry(0.045, 0), trimMat, Math.cos(a) * r, 0.52, Math.sin(a) * r, group, false);
      }
    } else {
      // CrystalSyndicate: Grand 3-Tier Imperial Stepped Ziggurat Sandstone & Gold Temple Podium
      addMesh(new THREE.BoxGeometry(w + 0.04, 0.09, d + 0.04), darkConcrete, 0, 0.045, 0);
      addMesh(new THREE.BoxGeometry(w - 0.04, 0.09, d - 0.04), archConcrete, 0, 0.135, 0);
      addMesh(new THREE.BoxGeometry(w - 0.14, 0.07, d - 0.14), brushedTitanium, 0, 0.215, 0);
      addMesh(new THREE.BoxGeometry(w + 0.05, 0.025, d + 0.05), trimMat, 0, 0.09, 0, group, false);
      // 4 Imperial Gilded Pyramidion Corner Pillars
      const bx = w * 0.44;
      const bz = d * 0.44;
      for (const [cx, cz] of [[-bx, -bz], [bx, -bz], [-bx, bz], [bx, bz]]) {
        addMesh(new THREE.BoxGeometry(0.14, 0.22, 0.14), archConcrete, cx, 0.16, cz);
        const cap = addMesh(new THREE.ConeGeometry(0.1, 0.14, 4), brushedTitanium, cx, 0.34, cz);
        cap.rotation.y = Math.PI / 4;
        addMesh(new THREE.OctahedronGeometry(0.04, 0), trimMat, cx, 0.44, cz, group, false);
      }
    }
  };

  const addVolumetricBeam = (
    topR: number,
    botR: number,
    height: number,
    yPos: number,
    colorHex: number,
    opacity = 0.4,
  ): THREE.Mesh => {
    const beamMat = new THREE.MeshBasicMaterial({
      color: colorHex,
      alphaMap: beamAlpha,
      transparent: true,
      opacity,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(topR, botR, height, 16, 1, true),
      beamMat,
    );
    beam.position.y = yPos;
    group.add(beam);
    group.userData.volumetricBeam = beam;
    return beam;
  };

  return {
    group,
    faction,
    pal,
    beamAlpha,
    archConcrete,
    darkConcrete,
    brushedTitanium,
    gunmetalSteel,
    teamAlloy,
    curtainGlass,
    domeGlass,
    apronDeck,
    hazardSteel,
    waterBasinMat,
    neonTeam,
    neonGreen,
    neonCyan,
    neonViolet,
    neonAmber,
    beaconRed,
    neonMaterials,
    blinkBeacons,
    addMesh,
    addFactionPlinth,
    addVolumetricBeam,
  };
}

/**
 * Builds 4 completely distinct architectural Fortified Wall & 3-Tile Automatic Blast Gate systems
 * while preserving every single NeonBattlefield3D automatic gate animation hook.
 */
export function buildFactionFortifiedWallAndGate(ctx: BuildingBuildContext): void {
  const {
    group,
    faction,
    pal,
    archConcrete,
    darkConcrete,
    brushedTitanium,
    gunmetalSteel,
    teamAlloy,
    curtainGlass,
    hazardSteel,
    neonTeam,
    neonCyan,
    addMesh,
  } = ctx;

  // Shared flush low foundation skirt
  addMesh(createChamferedSlabGeo(0.98, 0.98, 0.1, 0.08, 0.015), darkConcrete, 0, 0, 0);

  // ── 1. SOLID WALL CORE (4 completely different faction silhouettes) ──
  const wallSolidCore = new THREE.Group();
  group.add(wallSolidCore);

  if (faction === FactionId.NovaAlliance) {
    // Parametric Aerospace Curved Energy-Glass Shield Barrier
    addMesh(createChamferedSlabGeo(0.9, 0.9, 0.34, 0.2, 0.02), archConcrete, 0, 0.1, 0, wallSolidCore);
    addMesh(new THREE.CylinderGeometry(0.32, 0.42, 0.44, 8), brushedTitanium, 0, 0.56, 0, wallSolidCore);
    addMesh(new THREE.BoxGeometry(0.96, 0.34, 0.18), curtainGlass, 0, 0.62, 0, wallSolidCore);
    addMesh(new THREE.BoxGeometry(0.18, 0.34, 0.96), curtainGlass, 0, 0.62, 0, wallSolidCore);
    addMesh(new THREE.BoxGeometry(0.96, 0.08, 0.22), brushedTitanium, 0, 0.82, 0, wallSolidCore);
    addMesh(new THREE.BoxGeometry(0.22, 0.08, 0.96), brushedTitanium, 0, 0.82, 0, wallSolidCore);
    addMesh(new THREE.TorusGeometry(0.28, 0.035, 6, 16), neonCyan, 0, 0.9, 0, wallSolidCore, false).rotation.x = Math.PI / 2;
  } else if (faction === FactionId.IronLegion) {
    // Heavy Sloped Brutalist Flak-Concrete Bunker Rampart with Steel Blast Plates
    addMesh(createTrapezoidBastionGeo(0.96, 0.72, 0.66, 0.92), darkConcrete, 0, 0.1, 0, wallSolidCore);
    addMesh(new THREE.BoxGeometry(0.98, 0.18, 0.32), archConcrete, 0, 0.74, 0, wallSolidCore);
    addMesh(new THREE.BoxGeometry(0.32, 0.18, 0.98), archConcrete, 0, 0.74, 0, wallSolidCore);
    for (const sx of [-0.36, 0.36]) {
      for (const sz of [-0.36, 0.36]) {
        addMesh(new THREE.BoxGeometry(0.22, 0.82, 0.22), gunmetalSteel, sx, 0.48, sz, wallSolidCore);
        addMesh(new THREE.BoxGeometry(0.24, 0.08, 0.24), hazardSteel, sx, 0.26, sz, wallSolidCore);
      }
    }
    addMesh(new THREE.BoxGeometry(0.88, 0.06, 0.1), neonCyan, 0, 0.86, 0, wallSolidCore, false);
    addMesh(new THREE.BoxGeometry(0.1, 0.06, 0.88), neonCyan, 0, 0.86, 0, wallSolidCore, false);
  } else if (faction === FactionId.PhantomOrder) {
    // Angular Neo-Gothic Obsidian Stealth Wall with Pointed Lancets & Spires
    addMesh(createStealthHexGeo(0.48, 0.48, 0.56), darkConcrete, 0, 0.1, 0, wallSolidCore);
    addMesh(new THREE.BoxGeometry(0.96, 0.5, 0.22), archConcrete, 0, 0.38, 0, wallSolidCore);
    addMesh(new THREE.BoxGeometry(0.22, 0.5, 0.96), archConcrete, 0, 0.38, 0, wallSolidCore);
    // Tall sharp central gothic obsidian spire + flanking blades
    const spire = addMesh(new THREE.ConeGeometry(0.22, 0.72, 4), brushedTitanium, 0, 0.88, 0, wallSolidCore);
    spire.rotation.y = Math.PI / 4;
    for (const [bx, bz] of [[-0.36, 0], [0.36, 0], [0, -0.36], [0, 0.36]]) {
      addMesh(new THREE.ConeGeometry(0.1, 0.42, 4), gunmetalSteel, bx, 0.8, bz, wallSolidCore);
    }
    addMesh(new THREE.OctahedronGeometry(0.09, 0), neonCyan, 0, 1.24, 0, wallSolidCore, false);
  } else {
    // CrystalSyndicate: Imperial Sandstone & Gold Stepped Crenellated Temple Wall
    addMesh(new THREE.BoxGeometry(0.96, 0.46, 0.96), archConcrete, 0, 0.33, 0, wallSolidCore);
    addMesh(new THREE.BoxGeometry(0.84, 0.24, 0.84), darkConcrete, 0, 0.68, 0, wallSolidCore);
    // Gold Art Deco stepped battlement crenels on all 4 corners
    for (const sx of [-0.34, 0.34]) {
      for (const sz of [-0.34, 0.34]) {
        addMesh(new THREE.BoxGeometry(0.2, 0.22, 0.2), brushedTitanium, sx, 0.88, sz, wallSolidCore);
        const cap = addMesh(new THREE.ConeGeometry(0.13, 0.16, 4), brushedTitanium, sx, 1.07, sz, wallSolidCore);
        cap.rotation.y = Math.PI / 4;
      }
    }
    addMesh(new THREE.BoxGeometry(0.96, 0.08, 0.16), neonTeam, 0, 0.82, 0, wallSolidCore, false);
    addMesh(new THREE.BoxGeometry(0.16, 0.08, 0.96), neonTeam, 0, 0.82, 0, wallSolidCore, false);
  }

  // ── 2. 3-TILE MONUMENTAL AUTOMATIC BLAST GATE ASSEMBLY (4 distinct faction gatehouse architectures) ──
  const gateAssembly = new THREE.Group();
  gateAssembly.visible = false;
  group.add(gateAssembly);

  const gateStatusMat = new THREE.MeshStandardMaterial({
    color: pal.neonPrimary,
    emissive: pal.neonPrimary,
    emissiveIntensity: 1.85,
    roughness: 0.22,
    metalness: 0.15,
  });

  // Armored road threshold deck & laser guidance rails
  addMesh(new THREE.BoxGeometry(0.98, 0.04, 0.96), gunmetalSteel, 0, 0.09, 0, gateAssembly);
  addMesh(new THREE.BoxGeometry(0.94, 0.02, 0.07), gateStatusMat, 0, 0.115, -0.34, gateAssembly, false);
  addMesh(new THREE.BoxGeometry(0.94, 0.02, 0.07), gateStatusMat, 0, 0.115, 0.34, gateAssembly, false);

  const buildPylon = (side: -1 | 1, parent: THREE.Group) => {
    const px = side * 0.34;
    if (faction === FactionId.NovaAlliance) {
      // Swept aerodynamic twin-wing gatehouse pylon
      addMesh(new THREE.CylinderGeometry(0.16, 0.24, 1.44, 8), archConcrete, px, 0.74, 0, parent);
      addMesh(new THREE.CylinderGeometry(0.2, 0.22, 0.24, 8), curtainGlass, px, 1.08, 0, parent);
      addMesh(new THREE.BoxGeometry(0.28, 0.12, 0.74), brushedTitanium, px, 1.44, 0, parent);
      addMesh(new THREE.SphereGeometry(0.08, 8, 8), gateStatusMat, px, 1.56, 0, parent, false);
    } else if (faction === FactionId.IronLegion) {
      // Heavy sloped concrete flak-bunker bastion tower
      addMesh(createTrapezoidBastionGeo(0.44, 0.3, 1.42, 0.72), darkConcrete, px, 0.1, 0, parent);
      addMesh(new THREE.BoxGeometry(0.34, 0.22, 0.74), archConcrete, px, 1.0, 0, parent);
      addMesh(new THREE.BoxGeometry(0.36, 0.12, 0.76), hazardSteel, px, 0.34, 0, parent);
      addMesh(new THREE.BoxGeometry(0.22, 0.08, 0.22), gateStatusMat, px, 1.56, 0, parent, false);
    } else if (faction === FactionId.PhantomOrder) {
      // Tall sharp Neo-Gothic obsidian cathedral spire pylon
      addMesh(new THREE.CylinderGeometry(0.12, 0.24, 1.38, 4), darkConcrete, px, 0.72, 0, parent).rotation.y = Math.PI / 4;
      addMesh(new THREE.ConeGeometry(0.18, 0.56, 4), brushedTitanium, px, 1.66, 0, parent).rotation.y = Math.PI / 4;
      addMesh(new THREE.OctahedronGeometry(0.09, 0), gateStatusMat, px, 2.0, 0, parent, false);
    } else {
      // Monumental Imperial Egyptian/Art-Deco Pylon Tower with Gilded Sun Cap
      addMesh(createTrapezoidBastionGeo(0.42, 0.28, 1.46, 0.68), archConcrete, px, 0.1, 0, parent);
      addMesh(new THREE.BoxGeometry(0.34, 0.1, 0.72), brushedTitanium, px, 1.56, 0, parent);
      addMesh(new THREE.ConeGeometry(0.16, 0.22, 4), brushedTitanium, px, 1.72, 0, parent).rotation.y = Math.PI / 4;
      addMesh(new THREE.OctahedronGeometry(0.08, 0), gateStatusMat, px, 1.88, 0, parent, false);
    }
  };

  // ROLE A: LEFT GATEHOUSE + LEFT SLIDING DOOR WING
  const gateLeftGroup = new THREE.Group();
  gateAssembly.add(gateLeftGroup);
  buildPylon(-1, gateLeftGroup);
  addMesh(new THREE.BoxGeometry(0.88, 0.18, 0.38), gunmetalSteel, 0.08, 1.3, 0, gateLeftGroup);
  addMesh(new THREE.BoxGeometry(0.84, 0.09, 0.44), brushedTitanium, 0.08, 1.42, 0, gateLeftGroup);
  addMesh(new THREE.BoxGeometry(0.76, 0.05, 0.46), gateStatusMat, 0.08, 1.3, 0, gateLeftGroup, false);

  const gateLeftDoor = new THREE.Group();
  gateLeftDoor.position.set(0.16, 0.64, 0);
  addMesh(new THREE.BoxGeometry(0.68, 1.02, 0.22), archConcrete, 0, 0, 0, gateLeftDoor);
  addMesh(new THREE.BoxGeometry(0.64, 0.16, 0.25), teamAlloy, 0, 0.26, 0, gateLeftDoor);
  addMesh(new THREE.BoxGeometry(0.64, 0.14, 0.25), hazardSteel, 0, -0.26, 0, gateLeftDoor);
  addMesh(new THREE.BoxGeometry(0.06, 0.88, 0.26), neonTeam, 0.3, 0, 0, gateLeftDoor, false);
  gateLeftGroup.add(gateLeftDoor);

  // ROLE B: CENTER WIDE ARCHWAY + TWIN SPLIT BLAST DOORS
  const gateCenterGroup = new THREE.Group();
  gateAssembly.add(gateCenterGroup);
  addMesh(new THREE.BoxGeometry(1.04, 0.2, 0.42), gunmetalSteel, 0, 1.3, 0, gateCenterGroup);
  addMesh(new THREE.BoxGeometry(0.96, 0.12, 0.48), brushedTitanium, 0, 1.44, 0, gateCenterGroup);
  // Distinct center arch crest ornament per faction
  if (faction === FactionId.NovaAlliance) {
    addMesh(createVaultArchGeo(0.54, 0.44, 0.32, 0), brushedTitanium, 0, 1.38, 0, gateCenterGroup);
  } else if (faction === FactionId.IronLegion) {
    addMesh(new THREE.BoxGeometry(0.72, 0.28, 0.56), darkConcrete, 0, 1.56, 0, gateCenterGroup);
    addMesh(new THREE.BoxGeometry(0.64, 0.1, 0.6), hazardSteel, 0, 1.52, 0, gateCenterGroup);
  } else if (faction === FactionId.PhantomOrder) {
    addMesh(createPointedArchGeo(0.54, 0.12, 0.68, 0.34), brushedTitanium, 0, 1.32, 0, gateCenterGroup);
  } else {
    addMesh(new THREE.TorusGeometry(0.24, 0.05, 8, 20), brushedTitanium, 0, 1.66, 0, gateCenterGroup);
    addMesh(new THREE.OctahedronGeometry(0.14, 0), gateStatusMat, 0, 1.66, 0, gateCenterGroup, false);
  }
  addMesh(new THREE.BoxGeometry(0.88, 0.07, 0.54), gateStatusMat, 0, 1.3, 0, gateCenterGroup, false);

  const gateCenterLeafL = new THREE.Group();
  gateCenterLeafL.position.set(-0.25, 0.64, 0);
  addMesh(new THREE.BoxGeometry(0.5, 1.02, 0.22), archConcrete, 0, 0, 0, gateCenterLeafL);
  addMesh(new THREE.BoxGeometry(0.46, 0.16, 0.25), teamAlloy, 0, 0.26, 0, gateCenterLeafL);
  addMesh(new THREE.BoxGeometry(0.46, 0.14, 0.25), hazardSteel, 0, -0.26, 0, gateCenterLeafL);
  addMesh(new THREE.BoxGeometry(0.06, 0.88, 0.26), gateStatusMat, 0.22, 0, 0, gateCenterLeafL, false);
  gateCenterGroup.add(gateCenterLeafL);

  const gateCenterLeafR = new THREE.Group();
  gateCenterLeafR.position.set(0.25, 0.64, 0);
  addMesh(new THREE.BoxGeometry(0.5, 1.02, 0.22), archConcrete, 0, 0, 0, gateCenterLeafR);
  addMesh(new THREE.BoxGeometry(0.46, 0.16, 0.25), teamAlloy, 0, 0.26, 0, gateCenterLeafR);
  addMesh(new THREE.BoxGeometry(0.46, 0.14, 0.25), hazardSteel, 0, -0.26, 0, gateCenterLeafR);
  addMesh(new THREE.BoxGeometry(0.06, 0.88, 0.26), gateStatusMat, -0.22, 0, 0, gateCenterLeafR, false);
  gateCenterGroup.add(gateCenterLeafR);

  // ROLE C: RIGHT GATEHOUSE + RIGHT SLIDING DOOR WING
  const gateRightGroup = new THREE.Group();
  gateAssembly.add(gateRightGroup);
  buildPylon(1, gateRightGroup);
  addMesh(new THREE.BoxGeometry(0.88, 0.18, 0.38), gunmetalSteel, -0.08, 1.3, 0, gateRightGroup);
  addMesh(new THREE.BoxGeometry(0.84, 0.09, 0.44), brushedTitanium, -0.08, 1.42, 0, gateRightGroup);
  addMesh(new THREE.BoxGeometry(0.76, 0.05, 0.46), gateStatusMat, -0.08, 1.3, 0, gateRightGroup, false);

  const gateRightDoor = new THREE.Group();
  gateRightDoor.position.set(-0.16, 0.64, 0);
  addMesh(new THREE.BoxGeometry(0.68, 1.02, 0.22), archConcrete, 0, 0, 0, gateRightDoor);
  addMesh(new THREE.BoxGeometry(0.64, 0.16, 0.25), teamAlloy, 0, 0.26, 0, gateRightDoor);
  addMesh(new THREE.BoxGeometry(0.64, 0.14, 0.25), hazardSteel, 0, -0.26, 0, gateRightDoor);
  addMesh(new THREE.BoxGeometry(0.06, 0.88, 0.26), neonTeam, -0.3, 0, 0, gateRightDoor, false);
  gateRightGroup.add(gateRightDoor);

  const gateEnergyMat = new THREE.MeshBasicMaterial({
    color: pal.neonPrimary,
    transparent: true,
    opacity: 0.28,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const gateEnergyField = new THREE.Mesh(new THREE.PlaneGeometry(0.96, 1.02), gateEnergyMat);
  gateEnergyField.position.set(0, 0.64, 0);
  gateAssembly.add(gateEnergyField);

  group.userData.wallSolidCore = wallSolidCore;
  group.userData.gateAssembly = gateAssembly;
  group.userData.gateLeftGroup = gateLeftGroup;
  group.userData.gateCenterGroup = gateCenterGroup;
  group.userData.gateRightGroup = gateRightGroup;
  group.userData.gateLeftDoor = gateLeftDoor;
  group.userData.gateCenterLeafL = gateCenterLeafL;
  group.userData.gateCenterLeafR = gateCenterLeafR;
  group.userData.gateRightDoor = gateRightDoor;
  group.userData.gateEnergyField = gateEnergyField;
  group.userData.gateStatusMat = gateStatusMat;
  group.userData.gateFactionAccent = pal.neonPrimary;
  group.userData.gateOpenProgress = 0;
}
