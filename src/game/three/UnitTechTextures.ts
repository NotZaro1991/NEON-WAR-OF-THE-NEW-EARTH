import * as THREE from 'three';

/**
 * High-resolution 512x512 procedural PBR surface variants:
 * - 4 distinct Ultra-Futuristic Faction material philosophies:
 *   - 'ceramic_titan'   (NEO CORPS: aerospace ceramic-white & brushed titanium composite)
 *   - 'forged_steel'    (IRON REIGN: heavy forged black steel, tungsten rivets & thermal louvers)
 *   - 'obsidian_stealth'(VOID SYNDICATE: diagonal stealth carbon-weave & razor phase seams)
 *   - 'quantum_alloy'   (TITAN FEDERATION: anodized emerald titanium & golden quantum filigree)
 * - Backwards-compatible legacy aliases ('armor' | 'cyber' | 'bio')
 */
export type UnitTechSurfaceKind =
  | 'armor'
  | 'cyber'
  | 'bio'
  | 'ceramic_titan'
  | 'forged_steel'
  | 'obsidian_stealth'
  | 'quantum_alloy';

export interface UnitTechTextureSet {
  /** Diffuse/albedo micro-detail & panel shading (SRGB) */
  map: THREE.CanvasTexture;
  /** True tangent-space normal map derived via Sobel gradient from panel heightfield (Linear) */
  normalMap: THREE.CanvasTexture;
  /** Heightfield bump map preserved for backwards compatibility (Linear) */
  bumpMap: THREE.CanvasTexture;
  /** Per-pixel PBR roughness variation: smooth ceramic/chrome panels vs matte panel seams (Linear) */
  roughnessMap: THREE.CanvasTexture;
  /** Per-pixel PBR metalness variation: bare machined chrome fasteners vs coated armor plates (Linear) */
  metalnessMap: THREE.CanvasTexture;
  /** Micro-circuit / energy conduit / thermal vent emissive mask (SRGB) */
  emissiveMap: THREE.CanvasTexture;
}

const TEX_SIZE = 512;
const cache = new Map<UnitTechSurfaceKind, UnitTechTextureSet>();

function makeCanvas(size = TEX_SIZE): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  return [c, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  repeat = 1,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Converts a grayscale heightfield canvas into a crisp OpenGL tangent-space Normal Map
 * using a 3x3 Sobel operator with wrap-around tiling so seams tile seamlessly.
 */
function heightCanvasToNormalCanvas(
  heightCanvas: HTMLCanvasElement,
  strength = 2.6,
): HTMLCanvasElement {
  const w = heightCanvas.width;
  const h = heightCanvas.height;
  const srcCtx = heightCanvas.getContext('2d')!;
  const src = srcCtx.getImageData(0, 0, w, h).data;

  const outCanvas = document.createElement('canvas');
  outCanvas.width = w;
  outCanvas.height = h;
  const outCtx = outCanvas.getContext('2d')!;
  const outImg = outCtx.createImageData(w, h);
  const dst = outImg.data;

  const sample = (x: number, y: number): number => {
    const wx = ((x % w) + w) % w;
    const wy = ((y % h) + h) % h;
    return src[(wy * w + wx) * 4] / 255;
  };

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const tl = sample(x - 1, y - 1);
      const t = sample(x, y - 1);
      const tr = sample(x + 1, y - 1);
      const l = sample(x - 1, y);
      const r = sample(x + 1, y);
      const bl = sample(x - 1, y + 1);
      const b = sample(x, y + 1);
      const br = sample(x + 1, y + 1);

      const dx = (tr + 2 * r + br - (tl + 2 * l + bl)) * strength;
      const dy = (bl + 2 * b + br - (tl + 2 * t + tr)) * strength;

      let nx = -dx;
      let ny = -dy;
      let nz = 1.0;
      const invLen = 1.0 / Math.hypot(nx, ny, nz);
      nx *= invLen;
      ny *= invLen;
      nz *= invLen;

      const idx = (y * w + x) * 4;
      dst[idx] = Math.round((nx * 0.5 + 0.5) * 255);
      dst[idx + 1] = Math.round((ny * 0.5 + 0.5) * 255);
      dst[idx + 2] = Math.round((nz * 0.5 + 0.5) * 255);
      dst[idx + 3] = 255;
    }
  }

  outCtx.putImageData(outImg, 0, 0);
  return outCanvas;
}

function drawBrushedMicroGrain(
  dCtx: CanvasRenderingContext2D,
  rCtx: CanvasRenderingContext2D,
  intensity = 0.04,
  horizontal = true,
): void {
  const count = 220;
  for (let i = 0; i < count; i++) {
    const pos = ((i * 73) % TEX_SIZE);
    const len = 48 + ((i * 37) % 160);
    const off = ((i * 119) % TEX_SIZE);
    dCtx.fillStyle = i % 2 === 0 ? `rgba(255,255,255,${intensity})` : `rgba(12,18,28,${intensity * 1.15})`;
    rCtx.fillStyle = i % 2 === 0 ? 'rgba(95,95,95,0.22)' : 'rgba(175,175,175,0.22)';
    if (horizontal) {
      dCtx.fillRect(off, pos, len, 1);
      rCtx.fillRect(off, pos, len, 1);
    } else {
      dCtx.fillRect(pos, off, 1, len);
      rCtx.fillRect(pos, off, 1, len);
    }
  }
}

/**
 * 1. NEO CORPS ('ceramic_titan'):
 * Precision aerospace ceramic composite & brushed titanium interlocking armor,
 * machined chamfer bevels, polished chrome micro-bolts, and clean plasma conduit traces.
 */
function buildCeramicTitanTextures(): UnitTechTextureSet {
  const [diffC, dCtx] = makeCanvas();
  const [bumpC, bCtx] = makeCanvas();
  const [roughC, rCtx] = makeCanvas();
  const [metalC, mCtx] = makeCanvas();
  const [emissC, eCtx] = makeCanvas();

  dCtx.fillStyle = '#edf3fa';
  dCtx.fillRect(0, 0, TEX_SIZE, TEX_SIZE);
  bCtx.fillStyle = '#929292';
  bCtx.fillRect(0, 0, TEX_SIZE, TEX_SIZE);
  rCtx.fillStyle = '#4c4c4c'; // Smooth high-gloss aerospace ceramic
  rCtx.fillRect(0, 0, TEX_SIZE, TEX_SIZE);
  mCtx.fillStyle = '#9e9e9e'; // Semi-metallic ceramic-titanium composite
  mCtx.fillRect(0, 0, TEX_SIZE, TEX_SIZE);
  eCtx.fillStyle = '#000000';
  eCtx.fillRect(0, 0, TEX_SIZE, TEX_SIZE);

  drawBrushedMicroGrain(dCtx, rCtx, 0.032, true);

  // Precision stepped aerospace hull panels with 45-degree corner chamfers
  const panels: Array<[number, number, number, number, string, string, string]> = [
    [14, 14, 232, 232, '#f6fafe', '#c8c8c8', '#3c3c3c'],
    [262, 14, 236, 148, '#e3edf8', '#b8b8b8', '#525252'],
    [262, 178, 236, 152, '#edf4fc', '#c2c2c2', '#444444'],
    [14, 262, 232, 236, '#e7f0f9', '#bebebe', '#484848'],
    [262, 346, 236, 152, '#dbe6f4', '#aeaeae', '#5c5c5c'],
  ];

  for (const [x, y, w, h, dFill, bFill, rFill] of panels) {
    const c = 16;
    const drawChamfer = (ctx: CanvasRenderingContext2D) => {
      ctx.beginPath();
      ctx.moveTo(x + c, y);
      ctx.lineTo(x + w - c, y);
      ctx.lineTo(x + w, y + c);
      ctx.lineTo(x + w, y + h - c);
      ctx.lineTo(x + w - c, y + h);
      ctx.lineTo(x + c, y + h);
      ctx.lineTo(x, y + h - c);
      ctx.lineTo(x, y + c);
      ctx.closePath();
    };

    drawChamfer(dCtx);
    dCtx.fillStyle = dFill;
    dCtx.fill();
    dCtx.strokeStyle = '#6c809a';
    dCtx.lineWidth = 3.5;
    dCtx.stroke();

    // Specular edge bevel highlight
    dCtx.strokeStyle = 'rgba(255,255,255,0.85)';
    dCtx.lineWidth = 1.5;
    dCtx.strokeRect(x + 8, y + 8, w - 16, h - 16);

    drawChamfer(bCtx);
    bCtx.fillStyle = bFill;
    bCtx.fill();
    bCtx.strokeStyle = '#242424';
    bCtx.lineWidth = 5;
    bCtx.stroke();

    drawChamfer(rCtx);
    rCtx.fillStyle = rFill;
    rCtx.fill();
    rCtx.strokeStyle = '#c8c8c8';
    rCtx.lineWidth = 5;
    rCtx.stroke();

    // Bare chrome machined perimeter seam
    drawChamfer(mCtx);
    mCtx.strokeStyle = '#ffffff';
    mCtx.lineWidth = 4;
    mCtx.stroke();

    // Precision recessed titanium hex-bolts at corners
    for (const [bx, by] of [
      [x + 18, y + 18],
      [x + w - 18, y + 18],
      [x + 18, y + h - 18],
      [x + w - 18, y + h - 18],
    ]) {
      dCtx.fillStyle = '#94a7bd';
      dCtx.beginPath();
      dCtx.arc(bx, by, 4.5, 0, Math.PI * 2);
      dCtx.fill();
      bCtx.fillStyle = '#f2f2f2';
      bCtx.beginPath();
      bCtx.arc(bx, by, 4.5, 0, Math.PI * 2);
      bCtx.fill();
      mCtx.fillStyle = '#ffffff';
      mCtx.beginPath();
      mCtx.arc(bx, by, 5, 0, Math.PI * 2);
      mCtx.fill();
    }
  }

  // Aerospace micro-intake cooling louver bank
  for (let i = 0; i < 6; i++) {
    const ly = 36 + i * 17;
    dCtx.fillStyle = '#7c90aa';
    dCtx.fillRect(292, ly, 168, 7);
    bCtx.fillStyle = '#282828';
    bCtx.fillRect(292, ly, 168, 7);
    rCtx.fillStyle = '#d0d0d0';
    rCtx.fillRect(292, ly, 168, 7);
    mCtx.fillStyle = '#f0f0f0';
    mCtx.fillRect(292, ly - 2, 168, 2);
  }

  // Clean plasma conduit circuit lines (emissive)
  eCtx.strokeStyle = '#ffffff';
  eCtx.lineWidth = 3;
  eCtx.beginPath();
  eCtx.moveTo(0, 254);
  eCtx.lineTo(254, 254);
  eCtx.lineTo(254, 512);
  eCtx.moveTo(254, 170);
  eCtx.lineTo(512, 170);
  eCtx.moveTo(46, 254);
  eCtx.lineTo(46, 128);
  eCtx.lineTo(132, 128);
  eCtx.stroke();

  // Micro energy capacitor nodes
  for (const [nx, ny] of [
    [254, 254],
    [132, 128],
    [388, 170],
    [254, 384],
  ]) {
    eCtx.fillStyle = '#ffffff';
    eCtx.beginPath();
    eCtx.arc(nx, ny, 6, 0, Math.PI * 2);
    eCtx.fill();
  }

  const normalC = heightCanvasToNormalCanvas(bumpC, 3.0);
  return {
    map: finalizeTexture(diffC, true),
    normalMap: finalizeTexture(normalC, false),
    bumpMap: finalizeTexture(bumpC, false),
    roughnessMap: finalizeTexture(roughC, false),
    metalnessMap: finalizeTexture(metalC, false),
    emissiveMap: finalizeTexture(emissC, true),
  };
}

/**
 * 2. IRON REIGN ('forged_steel'):
 * Heavy forged black steel & reactive tungsten armor plates, chunky industrial rivets,
 * bolted blast ribs, welded seams, and glowing thermal furnace exhaust slats.
 */
function buildForgedSteelTextures(): UnitTechTextureSet {
  const [diffC, dCtx] = makeCanvas();
  const [bumpC, bCtx] = makeCanvas();
  const [roughC, rCtx] = makeCanvas();
  const [metalC, mCtx] = makeCanvas();
  const [emissC, eCtx] = makeCanvas();

  dCtx.fillStyle = '#b4bcc6';
  dCtx.fillRect(0, 0, TEX_SIZE, TEX_SIZE);
  bCtx.fillStyle = '#787878';
  bCtx.fillRect(0, 0, TEX_SIZE, TEX_SIZE);
  rCtx.fillStyle = '#7e7e7e'; // Forged satin-rough gunmetal
  rCtx.fillRect(0, 0, TEX_SIZE, TEX_SIZE);
  mCtx.fillStyle = '#e6e6e6'; // Very high metallic forged steel
  mCtx.fillRect(0, 0, TEX_SIZE, TEX_SIZE);
  eCtx.fillStyle = '#000000';
  eCtx.fillRect(0, 0, TEX_SIZE, TEX_SIZE);

  // Subtle hammered steel & grit texture
  for (let i = 0; i < 420; i++) {
    const x = (i * 89) % TEX_SIZE;
    const y = (i * 151) % TEX_SIZE;
    const s = 4 + (i % 10);
    dCtx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.045)' : 'rgba(10,12,16,0.08)';
    dCtx.fillRect(x, y, s, s);
    rCtx.fillStyle = i % 2 === 0 ? 'rgba(110,110,110,0.35)' : 'rgba(195,195,195,0.32)';
    rCtx.fillRect(x, y, s, s);
    bCtx.fillStyle = i % 2 === 0 ? 'rgba(165,165,165,0.2)' : 'rgba(90,90,90,0.2)';
    bCtx.fillRect(x, y, s, s);
  }

  // Heavy ERA (Explosive Reactive Armor) brick blocks across upper half
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 3; col++) {
      const x = 14 + col * 164;
      const y = 14 + row * 116;
      const w = 150;
      const h = 100;
      dCtx.fillStyle = (row + col) % 2 === 0 ? '#cdd4dc' : '#bcc5cf';
      dCtx.fillRect(x, y, w, h);
      dCtx.strokeStyle = '#3a424d';
      dCtx.lineWidth = 6;
      dCtx.strokeRect(x, y, w, h);

      // Machined worn steel edge highlight
      dCtx.strokeStyle = 'rgba(245,248,252,0.58)';
      dCtx.lineWidth = 2;
      dCtx.strokeRect(x + 4, y + 4, w - 8, h - 8);

      bCtx.fillStyle = '#d4d4d4';
      bCtx.fillRect(x + 3, y + 3, w - 6, h - 6);
      bCtx.strokeStyle = '#141414';
      bCtx.lineWidth = 7;
      bCtx.strokeRect(x, y, w, h);

      rCtx.fillStyle = '#686868';
      rCtx.fillRect(x + 6, y + 6, w - 12, h - 12);
      mCtx.fillStyle = '#ffffff';
      mCtx.strokeStyle = '#ffffff';
      mCtx.lineWidth = 4;
      mCtx.strokeRect(x + 4, y + 4, w - 8, h - 8);

      // Heavy forged corner rivets
      for (const [rx, ry] of [
        [x + 14, y + 14],
        [x + w - 14, y + 14],
        [x + 14, y + h - 14],
        [x + w - 14, y + h - 14],
      ]) {
        dCtx.fillStyle = '#7c8694';
        dCtx.beginPath();
        dCtx.arc(rx, ry, 5.5, 0, Math.PI * 2);
        dCtx.fill();
        bCtx.fillStyle = '#ffffff';
        bCtx.beginPath();
        bCtx.arc(rx, ry, 5.5, 0, Math.PI * 2);
        bCtx.fill();
      }
    }
  }

  // Lower heavy blast-shield plate + industrial thermal furnace radiator slats
  dCtx.fillStyle = '#aeb7c2';
  dCtx.fillRect(14, 258, 484, 240);
  dCtx.strokeStyle = '#2d333c';
  dCtx.lineWidth = 6;
  dCtx.strokeRect(14, 258, 484, 240);
  bCtx.fillStyle = '#bcbcbc';
  bCtx.fillRect(18, 262, 476, 232);

  // Diagonal industrial warning chevron band (subtle dark/light metal etching)
  dCtx.save();
  dCtx.beginPath();
  dCtx.rect(24, 268, 464, 26);
  dCtx.clip();
  dCtx.fillStyle = '#8b95a3';
  dCtx.fillRect(24, 268, 464, 26);
  dCtx.fillStyle = '#474f5c';
  for (let sx = -24; sx < 520; sx += 36) {
    dCtx.beginPath();
    dCtx.moveTo(sx, 294);
    dCtx.lineTo(sx + 16, 294);
    dCtx.lineTo(sx + 32, 268);
    dCtx.lineTo(sx + 16, 268);
    dCtx.closePath();
    dCtx.fill();
  }
  dCtx.restore();

  // Heavy recessed furnace cooling louver vents (emissive glow inside vents!)
  for (let i = 0; i < 7; i++) {
    const vy = 316 + i * 24;
    dCtx.fillStyle = '#2c313a';
    dCtx.fillRect(42, vy, 200, 12);
    dCtx.fillRect(270, vy, 200, 12);
    bCtx.fillStyle = '#181818';
    bCtx.fillRect(42, vy, 200, 12);
    bCtx.fillRect(270, vy, 200, 12);
    rCtx.fillStyle = '#e0e0e0';
    rCtx.fillRect(42, vy, 200, 12);
    rCtx.fillRect(270, vy, 200, 12);
    // Warm furnace slit glow on central vents
    if (i >= 1 && i <= 5) {
      eCtx.fillStyle = '#e8e8e8';
      eCtx.fillRect(52, vy + 4, 180, 4);
      eCtx.fillRect(280, vy + 4, 180, 4);
    }
  }

  const normalC = heightCanvasToNormalCanvas(bumpC, 3.4);
  return {
    map: finalizeTexture(diffC, true),
    normalMap: finalizeTexture(normalC, false),
    bumpMap: finalizeTexture(bumpC, false),
    roughnessMap: finalizeTexture(roughC, false),
    metalnessMap: finalizeTexture(metalC, false),
    emissiveMap: finalizeTexture(emissC, true),
  };
}

/**
 * 3. VOID SYNDICATE ('obsidian_stealth'):
 * Stealth obsidian carbon-fiber weave, radar-absorbent triangular stealth facets,
 * razor clearcoat seams, and glowing phase-circuit veins.
 */
function buildObsidianStealthTextures(): UnitTechTextureSet {
  const [diffC, dCtx] = makeCanvas();
  const [bumpC, bCtx] = makeCanvas();
  const [roughC, rCtx] = makeCanvas();
  const [metalC, mCtx] = makeCanvas();
  const [emissC, eCtx] = makeCanvas();

  dCtx.fillStyle = '#bcc4dc';
  dCtx.fillRect(0, 0, TEX_SIZE, TEX_SIZE);
  bCtx.fillStyle = '#828282';
  bCtx.fillRect(0, 0, TEX_SIZE, TEX_SIZE);
  rCtx.fillStyle = '#404040'; // Ultra-sleek glossy stealth clearcoat
  rCtx.fillRect(0, 0, TEX_SIZE, TEX_SIZE);
  mCtx.fillStyle = '#cccccc';
  mCtx.fillRect(0, 0, TEX_SIZE, TEX_SIZE);
  eCtx.fillStyle = '#000000';
  eCtx.fillRect(0, 0, TEX_SIZE, TEX_SIZE);

  // Diagonal precision carbon-fiber micro-weave
  const cell = 16;
  for (let y = 0; y < TEX_SIZE; y += cell) {
    for (let x = 0; x < TEX_SIZE; x += cell) {
      const alt = ((x + y) / cell) % 2 === 0;
      dCtx.fillStyle = alt ? '#cdd4ea' : '#9ca5c2';
      dCtx.fillRect(x, y, cell - 1, cell - 1);
      bCtx.fillStyle = alt ? '#9c9c9c' : '#6c6c6c';
      bCtx.fillRect(x, y, cell - 1, cell - 1);
      rCtx.fillStyle = alt ? '#343434' : '#626262';
      rCtx.fillRect(x, y, cell - 1, cell - 1);
    }
  }

  // Faceted stealth diamond / chevron radar-absorbent panel cuts
  const drawChevronPath = (ctx: CanvasRenderingContext2D) => {
    ctx.beginPath();
    ctx.moveTo(0, 128);
    ctx.lineTo(128, 0);
    ctx.lineTo(256, 128);
    ctx.lineTo(384, 0);
    ctx.lineTo(512, 128);
    ctx.moveTo(0, 384);
    ctx.lineTo(128, 256);
    ctx.lineTo(256, 384);
    ctx.lineTo(384, 256);
    ctx.lineTo(512, 384);
    ctx.moveTo(128, 0);
    ctx.lineTo(128, 512);
    ctx.moveTo(384, 0);
    ctx.lineTo(384, 512);
  };

  dCtx.strokeStyle = '#404866';
  dCtx.lineWidth = 6;
  drawChevronPath(dCtx);
  dCtx.stroke();

  bCtx.strokeStyle = '#1a1a1a';
  bCtx.lineWidth = 7;
  drawChevronPath(bCtx);
  bCtx.stroke();

  rCtx.strokeStyle = '#b4b4b4';
  rCtx.lineWidth = 6;
  drawChevronPath(rCtx);
  rCtx.stroke();

  mCtx.strokeStyle = '#ffffff';
  mCtx.lineWidth = 4;
  drawChevronPath(mCtx);
  mCtx.stroke();

  // Razor neon phase-energy stealth traces
  eCtx.strokeStyle = '#ffffff';
  eCtx.lineWidth = 2.8;
  drawChevronPath(eCtx);
  eCtx.stroke();

  // Central phase-diamond emitter nodes
  for (const [cx, cy] of [
    [128, 128],
    [384, 128],
    [256, 256],
    [128, 384],
    [384, 384],
  ]) {
    eCtx.fillStyle = '#ffffff';
    eCtx.beginPath();
    eCtx.moveTo(cx, cy - 11);
    eCtx.lineTo(cx + 11, cy);
    eCtx.lineTo(cx, cy + 11);
    eCtx.lineTo(cx - 11, cy);
    eCtx.closePath();
    eCtx.fill();

    bCtx.fillStyle = '#ececec';
    bCtx.beginPath();
    bCtx.moveTo(cx, cy - 14);
    bCtx.lineTo(cx + 14, cy);
    bCtx.lineTo(cx, cy + 14);
    bCtx.lineTo(cx - 14, cy);
    bCtx.closePath();
    bCtx.fill();
  }

  const normalC = heightCanvasToNormalCanvas(bumpC, 3.1);
  return {
    map: finalizeTexture(diffC, true),
    normalMap: finalizeTexture(normalC, false),
    bumpMap: finalizeTexture(bumpC, false),
    roughnessMap: finalizeTexture(roughC, false),
    metalnessMap: finalizeTexture(metalC, false),
    emissiveMap: finalizeTexture(emissC, true),
  };
}

/**
 * 4. TITAN FEDERATION ('quantum_alloy'):
 * Brushed anodized titanium plates, concentric geometric quantum coil inlays,
 * faceted crystalline hexagonal cells, and luminous emerald-gold energy filigree.
 */
function buildQuantumAlloyTextures(): UnitTechTextureSet {
  const [diffC, dCtx] = makeCanvas();
  const [bumpC, bCtx] = makeCanvas();
  const [roughC, rCtx] = makeCanvas();
  const [metalC, mCtx] = makeCanvas();
  const [emissC, eCtx] = makeCanvas();

  dCtx.fillStyle = '#d4e2e0';
  dCtx.fillRect(0, 0, TEX_SIZE, TEX_SIZE);
  bCtx.fillStyle = '#848484';
  bCtx.fillRect(0, 0, TEX_SIZE, TEX_SIZE);
  rCtx.fillStyle = '#505050';
  rCtx.fillRect(0, 0, TEX_SIZE, TEX_SIZE);
  mCtx.fillStyle = '#dcdcdc';
  mCtx.fillRect(0, 0, TEX_SIZE, TEX_SIZE);
  eCtx.fillStyle = '#000000';
  eCtx.fillRect(0, 0, TEX_SIZE, TEX_SIZE);

  drawBrushedMicroGrain(dCtx, rCtx, 0.036, false);

  // Hexagonal quantum crystalline armor lattice
  const r = 46;
  const dx = r * 1.5;
  const dy = r * Math.sqrt(3);
  for (let row = -1; row < TEX_SIZE / dy + 2; row++) {
    for (let col = -1; col < TEX_SIZE / dx + 2; col++) {
      const cx = col * dx;
      const cy = row * dy + (col % 2 === 0 ? 0 : dy * 0.5);

      const drawHex = (ctx: CanvasRenderingContext2D, rad: number) => {
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = (Math.PI / 3) * i;
          const hx = cx + Math.cos(a) * rad;
          const hy = cy + Math.sin(a) * rad;
          if (i === 0) ctx.moveTo(hx, hy);
          else ctx.lineTo(hx, hy);
        }
        ctx.closePath();
      };

      drawHex(dCtx, r - 3);
      dCtx.fillStyle = (row + col) % 3 === 0 ? '#e5f0ed' : '#c6dad6';
      dCtx.fill();
      dCtx.strokeStyle = '#5f7d78';
      dCtx.lineWidth = 3;
      dCtx.stroke();

      drawHex(bCtx, r - 4);
      bCtx.fillStyle = (row + col) % 3 === 0 ? '#d2d2d2' : '#adadad';
      bCtx.fill();
      bCtx.strokeStyle = '#222222';
      bCtx.lineWidth = 5;
      bCtx.stroke();

      drawHex(rCtx, r - 4);
      rCtx.fillStyle = (row + col) % 3 === 0 ? '#383838' : '#5e5e5e';
      rCtx.fill();

      // Inner quantum filigree ring on accent hexes
      if ((row + col) % 3 === 0) {
        drawHex(eCtx, r * 0.52);
        eCtx.strokeStyle = '#ffffff';
        eCtx.lineWidth = 2.4;
        eCtx.stroke();

        mCtx.strokeStyle = '#ffffff';
        mCtx.lineWidth = 3;
        drawHex(mCtx, r * 0.65);
        mCtx.stroke();
      }
    }
  }

  // Twin horizontal quantum bus rails
  for (const ry of [128, 384]) {
    dCtx.fillStyle = '#eff6f2';
    dCtx.fillRect(0, ry - 9, TEX_SIZE, 18);
    bCtx.fillStyle = '#e8e8e8';
    bCtx.fillRect(0, ry - 9, TEX_SIZE, 18);
    mCtx.fillStyle = '#ffffff';
    mCtx.fillRect(0, ry - 9, TEX_SIZE, 18);
    eCtx.fillStyle = '#ffffff';
    eCtx.fillRect(0, ry - 2, TEX_SIZE, 4);
  }

  const normalC = heightCanvasToNormalCanvas(bumpC, 3.0);
  return {
    map: finalizeTexture(diffC, true),
    normalMap: finalizeTexture(normalC, false),
    bumpMap: finalizeTexture(bumpC, false),
    roughnessMap: finalizeTexture(roughC, false),
    metalnessMap: finalizeTexture(metalC, false),
    emissiveMap: finalizeTexture(emissC, true),
  };
}

/**
 * Legacy 'bio' organic chitin carapace texture upgraded to 512x512 with true Sobel Normal Map.
 */
function buildBioTextures(): UnitTechTextureSet {
  const [diffC, dCtx] = makeCanvas();
  const [bumpC, bCtx] = makeCanvas();
  const [roughC, rCtx] = makeCanvas();
  const [metalC, mCtx] = makeCanvas();
  const [emissC, eCtx] = makeCanvas();

  dCtx.fillStyle = '#cad8cc';
  dCtx.fillRect(0, 0, TEX_SIZE, TEX_SIZE);
  bCtx.fillStyle = '#747474';
  bCtx.fillRect(0, 0, TEX_SIZE, TEX_SIZE);
  rCtx.fillStyle = '#5c5c5c';
  rCtx.fillRect(0, 0, TEX_SIZE, TEX_SIZE);
  mCtx.fillStyle = '#4a4a4a';
  mCtx.fillRect(0, 0, TEX_SIZE, TEX_SIZE);
  eCtx.fillStyle = '#000000';
  eCtx.fillRect(0, 0, TEX_SIZE, TEX_SIZE);

  for (let row = 0; row < 10; row++) {
    for (let col = 0; col < 10; col++) {
      const cx = col * 56 + (row % 2 === 0 ? 28 : 0);
      const cy = row * 54 + 26;
      const grad = dCtx.createRadialGradient(cx, cy - 8, 4, cx, cy, 34);
      grad.addColorStop(0, '#eef7ee');
      grad.addColorStop(0.7, '#b5cbb8');
      grad.addColorStop(1, '#58705e');
      dCtx.fillStyle = grad;
      dCtx.beginPath();
      dCtx.ellipse(cx, cy, 30, 24, 0, 0, Math.PI * 2);
      dCtx.fill();

      const bGrad = bCtx.createRadialGradient(cx, cy - 6, 3, cx, cy, 32);
      bGrad.addColorStop(0, '#ededed');
      bGrad.addColorStop(0.72, '#9a9a9a');
      bGrad.addColorStop(1, '#262626');
      bCtx.fillStyle = bGrad;
      bCtx.beginPath();
      bCtx.ellipse(cx, cy, 30, 24, 0, 0, Math.PI * 2);
      bCtx.fill();
    }
  }

  eCtx.strokeStyle = '#ffffff';
  eCtx.lineWidth = 3;
  for (let i = 0; i < 6; i++) {
    const startY = 38 + i * 86;
    eCtx.beginPath();
    eCtx.moveTo(0, startY);
    eCtx.bezierCurveTo(140, startY - 24, 340, startY + 26, TEX_SIZE, startY - 6);
    eCtx.stroke();
  }

  const normalC = heightCanvasToNormalCanvas(bumpC, 2.8);
  return {
    map: finalizeTexture(diffC, true),
    normalMap: finalizeTexture(normalC, false),
    bumpMap: finalizeTexture(bumpC, false),
    roughnessMap: finalizeTexture(roughC, false),
    metalnessMap: finalizeTexture(metalC, false),
    emissiveMap: finalizeTexture(emissC, true),
  };
}

/**
 * Returns cached 512x512 procedural PBR surface textures (albedo + tangent-space normal +
 * bump + roughness + metalness + emissive micro-circuits) for the given surface kind.
 * Safely returns null in headless Node environments without DOM canvas support.
 */
export function getUnitTechTextures(kind: UnitTechSurfaceKind): UnitTechTextureSet | null {
  if (typeof document === 'undefined') return null;

  // Map legacy aliases to upgraded high-res PBR sets while preserving distinct look
  const resolvedKind: UnitTechSurfaceKind =
    kind === 'armor'
      ? 'ceramic_titan'
      : kind === 'cyber'
        ? 'obsidian_stealth'
        : kind;

  const existing = cache.get(resolvedKind);
  if (existing) return existing;

  let set: UnitTechTextureSet;
  if (resolvedKind === 'ceramic_titan') set = buildCeramicTitanTextures();
  else if (resolvedKind === 'forged_steel') set = buildForgedSteelTextures();
  else if (resolvedKind === 'obsidian_stealth') set = buildObsidianStealthTextures();
  else if (resolvedKind === 'quantum_alloy') set = buildQuantumAlloyTextures();
  else set = buildBioTextures();

  cache.set(resolvedKind, set);
  return set;
}
