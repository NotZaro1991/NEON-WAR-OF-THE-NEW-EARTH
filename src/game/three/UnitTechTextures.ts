import * as THREE from 'three';

export type UnitTechSurfaceKind = 'armor' | 'cyber' | 'bio';

export interface UnitTechTextureBundle {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  emissiveMap: THREE.CanvasTexture;
}

const cachedBundles = new Map<UnitTechSurfaceKind, UnitTechTextureBundle | null>();

function makeCanvas(size: number): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  return c;
}

function configureTex(canvas: HTMLCanvasElement, srgb: boolean, repeat = 1.5): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  tex.anisotropy = 4;
  if (srgb) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.needsUpdate = true;
  return tex;
}

function drawHexGrid(
  ctx: CanvasRenderingContext2D,
  size: number,
  radius: number,
  strokeStyle: string,
  lineWidth: number,
): void {
  const dx = radius * 1.5;
  const dy = radius * Math.sqrt(3);
  ctx.strokeStyle = strokeStyle;
  ctx.lineWidth = lineWidth;
  for (let gx = -radius; gx < size + radius * 2; gx += dx) {
    const colIdx = Math.round(gx / dx);
    const yOff = (colIdx & 1) === 0 ? 0 : dy * 0.5;
    for (let gy = -dy; gy < size + dy; gy += dy) {
      const cx = gx;
      const cy = gy + yOff;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI / 3) * i;
        const px = cx + Math.cos(a) * radius;
        const py = cy + Math.sin(a) * radius;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
    }
  }
}

function buildArmorTechBundle(): UnitTechTextureBundle | null {
  const size = 256;
  const diffC = makeCanvas(size);
  const bumpC = makeCanvas(size);
  const roughC = makeCanvas(size);
  const emisC = makeCanvas(size);
  if (!diffC || !bumpC || !roughC || !emisC) return null;

  const dCtx = diffC.getContext('2d')!;
  const bCtx = bumpC.getContext('2d')!;
  const rCtx = roughC.getContext('2d')!;
  const eCtx = emisC.getContext('2d')!;

  // 1. Weathered rolled-homogeneous-steel base (neutral light steel so team/faction colors tint richly)
  dCtx.fillStyle = '#cfd6dc';
  dCtx.fillRect(0, 0, size, size);

  bCtx.fillStyle = '#989898';
  bCtx.fillRect(0, 0, size, size);

  rCtx.fillStyle = '#848484';
  rCtx.fillRect(0, 0, size, size);

  eCtx.fillStyle = '#000000';
  eCtx.fillRect(0, 0, size, size);

  // Heavy brushed industrial steel grain + subtle mottled weathering
  for (let y = 0; y < size; y += 2) {
    const v = ((y * 53) % 19) * 0.007;
    dCtx.fillStyle = y % 4 === 0 ? `rgba(255,255,255,${0.04 + v})` : `rgba(18,22,26,${0.06 + v})`;
    dCtx.fillRect(0, y, size, 1);
  }

  // Subtle composite mesh texture inside recessed plates
  drawHexGrid(dCtx, size, 12, 'rgba(28, 34, 40, 0.14)', 1);
  drawHexGrid(bCtx, size, 12, 'rgba(62, 62, 62, 0.45)', 1);
  drawHexGrid(rCtx, size, 12, 'rgba(185, 185, 185, 0.42)', 1.1);

  // Heavy bolted Tiberian-era welded armor sub-panels with worn metallic bevel edges
  const drawArmorPlate = (x: number, y: number, w: number, h: number, shade: string) => {
    const ch = 10;
    const trace = (ctx: CanvasRenderingContext2D) => {
      ctx.beginPath();
      ctx.moveTo(x + ch, y);
      ctx.lineTo(x + w - ch, y);
      ctx.lineTo(x + w, y + ch);
      ctx.lineTo(x + w, y + h - ch);
      ctx.lineTo(x + w - ch, y + h);
      ctx.lineTo(x + ch, y + h);
      ctx.lineTo(x, y + h - ch);
      ctx.lineTo(x, y + ch);
      ctx.closePath();
    };

    trace(dCtx);
    dCtx.fillStyle = shade;
    dCtx.fill();
    // Deep oil-darkened weld seam
    dCtx.strokeStyle = 'rgba(12, 16, 20, 0.86)';
    dCtx.lineWidth = 3.2;
    dCtx.stroke();

    // Scuffed bare-metal edge wear along top/left bevels
    dCtx.strokeStyle = 'rgba(244, 248, 250, 0.56)';
    dCtx.lineWidth = 1.3;
    dCtx.strokeRect(x + 4, y + 4, w - 8, h - 8);

    // Subtle basal oil/grime wash along bottom of each armor plate
    const grime = dCtx.createLinearGradient(x, y + h - 24, x, y + h);
    grime.addColorStop(0, 'rgba(24, 20, 16, 0)');
    grime.addColorStop(1, 'rgba(24, 20, 16, 0.28)');
    dCtx.fillStyle = grime;
    dCtx.fillRect(x + 3, y + h - 24, w - 6, 22);

    // Deep weld trench on bump map
    trace(bCtx);
    bCtx.fillStyle = '#c8c8c8';
    bCtx.fill();
    bCtx.strokeStyle = '#141414';
    bCtx.lineWidth = 3.8;
    bCtx.stroke();

    // Brushed plate interior, rougher grime & seam edges
    trace(rCtx);
    rCtx.fillStyle = '#6c6c6c';
    rCtx.fill();
    rCtx.strokeStyle = '#e6e6e6';
    rCtx.lineWidth = 3.8;
    rCtx.stroke();
  };

  drawArmorPlate(6, 6, 118, 118, 'rgba(218, 224, 230, 0.62)');
  drawArmorPlate(132, 6, 118, 118, 'rgba(194, 202, 210, 0.62)');
  drawArmorPlate(6, 132, 118, 118, 'rgba(198, 205, 212, 0.62)');
  drawArmorPlate(132, 132, 118, 118, 'rgba(222, 228, 234, 0.62)');

  // Industrial exhaust & radiator louver vents with soot darkening
  for (let i = 0; i < 4; i++) {
    const vy = 26 + i * 11;
    dCtx.fillStyle = 'rgba(24, 20, 16, 0.24)';
    dCtx.fillRect(152, vy - 2, 78, 9);
    dCtx.fillStyle = 'rgba(12, 14, 18, 0.88)';
    dCtx.fillRect(156, vy, 70, 4.5);
    bCtx.fillStyle = '#101010';
    bCtx.fillRect(156, vy, 70, 5.5);
    rCtx.fillStyle = '#ececec';
    rCtx.fillRect(156, vy, 70, 6);

    dCtx.fillStyle = 'rgba(24, 20, 16, 0.24)';
    dCtx.fillRect(24, 150 + i * 11, 80, 9);
    dCtx.fillStyle = 'rgba(12, 14, 18, 0.88)';
    dCtx.fillRect(28, 152 + i * 11, 72, 4.5);
    bCtx.fillStyle = '#101010';
    bCtx.fillRect(28, 152 + i * 11, 72, 5.5);
  }

  // Subtle industrial amber-black hazard caution maintenance strip inside lower-right panel
  dCtx.save();
  dCtx.beginPath();
  dCtx.rect(144, 224, 94, 11);
  dCtx.clip();
  dCtx.fillStyle = '#1c1f24';
  dCtx.fillRect(144, 224, 94, 11);
  dCtx.fillStyle = '#d49a24';
  for (let hx = 136; hx < 248; hx += 14) {
    dCtx.beginPath();
    dCtx.moveTo(hx, 235);
    dCtx.lineTo(hx + 6, 235);
    dCtx.lineTo(hx + 12, 224);
    dCtx.lineTo(hx + 6, 224);
    dCtx.closePath();
    dCtx.fill();
  }
  dCtx.restore();

  // Heavy hex-head recessed armor bolts with dark shadow collars
  const rivets: Array<[number, number]> = [
    [19, 19],
    [111, 19],
    [19, 111],
    [111, 111],
    [145, 19],
    [237, 19],
    [145, 111],
    [237, 111],
    [19, 145],
    [111, 145],
    [19, 237],
    [111, 237],
    [145, 145],
    [237, 145],
    [145, 237],
    [237, 237],
  ];
  for (const [rx, ry] of rivets) {
    dCtx.fillStyle = 'rgba(14, 18, 22, 0.78)';
    dCtx.beginPath();
    dCtx.arc(rx, ry, 4.2, 0, Math.PI * 2);
    dCtx.fill();

    dCtx.fillStyle = 'rgba(232, 238, 242, 0.88)';
    dCtx.beginPath();
    dCtx.arc(rx - 0.5, ry - 0.5, 2.3, 0, Math.PI * 2);
    dCtx.fill();

    bCtx.fillStyle = '#ffffff';
    bCtx.beginPath();
    bCtx.arc(rx, ry, 3.1, 0, Math.PI * 2);
    bCtx.fill();
  }

  // Deterministic field-wear steel scratches across armor plates
  dCtx.strokeStyle = 'rgba(248, 250, 252, 0.34)';
  dCtx.lineWidth = 1;
  rCtx.strokeStyle = '#383838';
  rCtx.lineWidth = 1.4;
  for (let s = 0; s < 14; s++) {
    const sx = ((s * 67 + 23) % 210) + 18;
    const sy = ((s * 97 + 19) % 210) + 18;
    const dx = ((s * 29) % 24) - 12;
    const dy = ((s * 17) % 16) - 8;
    dCtx.beginPath();
    dCtx.moveTo(sx, sy);
    dCtx.lineTo(sx + dx, sy + dy);
    dCtx.stroke();
    rCtx.beginPath();
    rCtx.moveTo(sx, sy);
    rCtx.lineTo(sx + dx, sy + dy);
    rCtx.stroke();
  }

  // Subtle recessed power-bus seams (grayscale white so material.emissive tints per team/faction)
  eCtx.strokeStyle = '#d4d4d4';
  eCtx.lineWidth = 1.8;
  eCtx.lineCap = 'round';
  eCtx.beginPath();
  eCtx.moveTo(0, 128);
  eCtx.lineTo(96, 128);
  eCtx.lineTo(112, 112);
  eCtx.moveTo(128, 0);
  eCtx.lineTo(128, 96);
  eCtx.lineTo(144, 112);
  eCtx.moveTo(128, 256);
  eCtx.lineTo(128, 160);
  eCtx.lineTo(146, 142);
  eCtx.moveTo(256, 128);
  eCtx.lineTo(164, 128);
  eCtx.lineTo(148, 144);
  eCtx.stroke();

  // Status indicator LED nodes
  eCtx.fillStyle = '#ffffff';
  for (const [nx, ny] of [
    [112, 112],
    [144, 112],
    [146, 142],
    [64, 64],
    [192, 192],
  ]) {
    eCtx.beginPath();
    eCtx.arc(nx, ny, 2.8, 0, Math.PI * 2);
    eCtx.fill();
  }

  return {
    map: configureTex(diffC, true, 1.4),
    bumpMap: configureTex(bumpC, false, 1.4),
    roughnessMap: configureTex(roughC, false, 1.4),
    emissiveMap: configureTex(emisC, false, 1.4),
  };
}

function buildCyberTechBundle(): UnitTechTextureBundle | null {
  const size = 256;
  const diffC = makeCanvas(size);
  const bumpC = makeCanvas(size);
  const roughC = makeCanvas(size);
  const emisC = makeCanvas(size);
  if (!diffC || !bumpC || !roughC || !emisC) return null;

  const dCtx = diffC.getContext('2d')!;
  const bCtx = bumpC.getContext('2d')!;
  const rCtx = roughC.getContext('2d')!;
  const eCtx = emisC.getContext('2d')!;

  dCtx.fillStyle = '#bfc8d1';
  dCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#909090';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#626262';
  rCtx.fillRect(0, 0, size, size);
  eCtx.fillStyle = '#000000';
  eCtx.fillRect(0, 0, size, size);

  // Dense stealth-carbon micro hex lattice
  drawHexGrid(dCtx, size, 10, 'rgba(15, 22, 30, 0.34)', 1.2);
  drawHexGrid(bCtx, size, 10, '#2a2a2a', 1.5);
  drawHexGrid(rCtx, size, 10, '#d0d0d0', 1.4);

  // Diagonal stealth radar-absorbent facet seams with metallic edge scuffs
  dCtx.strokeStyle = 'rgba(12, 18, 26, 0.82)';
  dCtx.lineWidth = 3.0;
  bCtx.strokeStyle = '#141414';
  bCtx.lineWidth = 3.6;
  const drawDiags = (ctx: CanvasRenderingContext2D) => {
    ctx.beginPath();
    ctx.moveTo(0, 64);
    ctx.lineTo(64, 0);
    ctx.moveTo(0, 192);
    ctx.lineTo(192, 0);
    ctx.moveTo(64, 256);
    ctx.lineTo(256, 64);
    ctx.moveTo(192, 256);
    ctx.lineTo(256, 192);
    ctx.stroke();
  };
  drawDiags(dCtx);
  drawDiags(bCtx);

  // Armored tactical conduit bus traces
  eCtx.strokeStyle = '#e5e5e5';
  eCtx.lineWidth = 2.0;
  eCtx.beginPath();
  eCtx.moveTo(0, 32);
  eCtx.lineTo(52, 32);
  eCtx.lineTo(84, 64);
  eCtx.lineTo(172, 64);
  eCtx.lineTo(204, 32);
  eCtx.lineTo(256, 32);

  eCtx.moveTo(0, 160);
  eCtx.lineTo(68, 160);
  eCtx.lineTo(100, 192);
  eCtx.lineTo(156, 192);
  eCtx.lineTo(188, 160);
  eCtx.lineTo(256, 160);

  eCtx.moveTo(128, 0);
  eCtx.lineTo(128, 64);
  eCtx.moveTo(128, 192);
  eCtx.lineTo(128, 256);
  eCtx.stroke();

  // Circuit chip pads
  eCtx.fillStyle = '#ffffff';
  for (const [cx, cy] of [
    [84, 64],
    [172, 64],
    [100, 192],
    [156, 192],
    [128, 128],
  ]) {
    eCtx.fillRect(cx - 4, cy - 4, 8, 8);
    dCtx.fillStyle = 'rgba(218, 226, 236, 0.72)';
    dCtx.fillRect(cx - 5, cy - 5, 10, 10);
  }

  return {
    map: configureTex(diffC, true, 1.6),
    bumpMap: configureTex(bumpC, false, 1.6),
    roughnessMap: configureTex(roughC, false, 1.6),
    emissiveMap: configureTex(emisC, false, 1.6),
  };
}

function buildBioChitinBundle(): UnitTechTextureBundle | null {
  const size = 256;
  const diffC = makeCanvas(size);
  const bumpC = makeCanvas(size);
  const roughC = makeCanvas(size);
  const emisC = makeCanvas(size);
  if (!diffC || !bumpC || !roughC || !emisC) return null;

  const dCtx = diffC.getContext('2d')!;
  const bCtx = bumpC.getContext('2d')!;
  const rCtx = roughC.getContext('2d')!;
  const eCtx = emisC.getContext('2d')!;

  dCtx.fillStyle = '#bdd1b9';
  dCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#888888';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#949494';
  rCtx.fillRect(0, 0, size, size);
  eCtx.fillStyle = '#000000';
  eCtx.fillRect(0, 0, size, size);

  // Overlapping Tiberian bio-mineral chitin plates + cellular ridges
  drawHexGrid(dCtx, size, 16, 'rgba(14, 34, 20, 0.52)', 2.2);
  drawHexGrid(bCtx, size, 16, '#202020', 2.6);
  drawHexGrid(rCtx, size, 16, '#484848', 2.0);

  // Ribbed armored carapace segments
  for (let y = 16; y < size; y += 32) {
    dCtx.strokeStyle = 'rgba(18, 44, 24, 0.56)';
    dCtx.lineWidth = 3.2;
    dCtx.beginPath();
    dCtx.moveTo(0, y);
    dCtx.bezierCurveTo(64, y - 10, 192, y + 10, size, y);
    dCtx.stroke();

    bCtx.strokeStyle = '#e6e6e6';
    bCtx.lineWidth = 4.2;
    bCtx.beginPath();
    bCtx.moveTo(0, y);
    bCtx.bezierCurveTo(64, y - 10, 192, y + 10, size, y);
    bCtx.stroke();
  }

  // Bioluminescent Tiberian mineral nerve veins
  eCtx.strokeStyle = '#ffffff';
  eCtx.lineWidth = 2.2;
  for (let i = 0; i < 4; i++) {
    const x0 = 32 + i * 64;
    eCtx.beginPath();
    eCtx.moveTo(x0, 0);
    eCtx.bezierCurveTo(x0 + 18, 85, x0 - 18, 170, x0, size);
    eCtx.stroke();
  }

  return {
    map: configureTex(diffC, true, 1.4),
    bumpMap: configureTex(bumpC, false, 1.4),
    roughnessMap: configureTex(roughC, false, 1.4),
    emissiveMap: configureTex(emisC, false, 1.4),
  };
}

/**
 * Returns cached high-tech procedural PBR surface textures (albedo panel/hex weave,
 * bump grooves, roughness contrast, and micro-circuit emissive map) for RTS units.
 * Gracefully returns null in headless Node/Vitest environments without a DOM.
 */
export function getUnitTechTextures(
  kind: UnitTechSurfaceKind = 'armor',
): UnitTechTextureBundle | null {
  if (cachedBundles.has(kind)) {
    return cachedBundles.get(kind) ?? null;
  }
  const bundle =
    kind === 'cyber'
      ? buildCyberTechBundle()
      : kind === 'bio'
        ? buildBioChitinBundle()
        : buildArmorTechBundle();
  cachedBundles.set(kind, bundle);
  return bundle;
}
