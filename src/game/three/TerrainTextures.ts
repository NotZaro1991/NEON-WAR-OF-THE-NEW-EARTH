import * as THREE from 'three';
import { BiomeConfig, TerrainSurfaceType } from '../data/biomes';
import {
  BIOME_PHOTO_ASSETS,
  loadBiomePhotoImage,
  PhotoGradeVariant,
} from '../data/biomePhotoAssets';

export interface TerrainPbrTextureSet {
  diffuseMap: THREE.CanvasTexture;
  normalMap: THREE.DataTexture;
  roughnessMap: THREE.DataTexture;
  dispose: () => void;
}

/** Deterministic tileable hash in [0, 1) for instant frame-0 procedural PBR terrain fallback */
function tileHash(x: number, y: number, period: number, seed: number): number {
  const px = ((x % period) + period) % period;
  const py = ((y % period) + period) % period;
  let n = Math.imul(px, 374761393) + Math.imul(py, 668265263) + Math.imul(seed, 1442695041);
  n = (n ^ (n >>> 13)) >>> 0;
  n = Math.imul(n, 1274126177) >>> 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function tileValueNoise(u: number, v: number, freq: number, seed: number): number {
  const x = u * freq;
  const y = v * freq;
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const fx = x - x0;
  const fy = y - y0;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);

  const a = tileHash(x0, y0, freq, seed);
  const b = tileHash(x0 + 1, y0, freq, seed);
  const c = tileHash(x0, y0 + 1, freq, seed);
  const d = tileHash(x0 + 1, y0 + 1, freq, seed);

  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function tileFbm(u: number, v: number, baseFreq: number, octaves: number, seed: number): number {
  let sum = 0;
  let amp = 0.5;
  let norm = 0;
  let freq = baseFreq;
  for (let o = 0; o < octaves; o++) {
    sum += tileValueNoise(u, v, freq, seed + o * 31) * amp;
    norm += amp;
    amp *= 0.5;
    freq *= 2;
  }
  return sum / norm;
}

/**
 * Tileable multi-scale planetary impact crater relief (referencing NASA lunar highland/maria geography):
 * produces bowl depressions, raised ejecta rims, and radial ray brightening in [0, 1].
 */
function sampleLunarCraterField(
  u: number,
  v: number,
  gridCount: number,
  seed: number,
): { heightDelta: number; ejectaBrightness: number } {
  const gx = u * gridCount;
  const gy = v * gridCount;
  const ix = Math.floor(gx);
  const iy = Math.floor(gy);
  let heightDelta = 0;
  let ejectaBrightness = 0;

  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      const cx = ix + dx;
      const cy = iy + dy;
      const ox = tileHash(cx, cy, gridCount, seed + 13);
      const oy = tileHash(cx, cy, gridCount, seed + 47);
      const radius = 0.22 + tileHash(cx, cy, gridCount, seed + 89) * 0.38;
      const depth = 0.35 + tileHash(cx, cy, gridCount, seed + 131) * 0.45;
      const d = Math.hypot(gx - (cx + ox), gy - (cy + oy));
      const nr = d / radius;

      if (nr < 1.55) {
        if (nr < 0.78) {
          // Smooth concave impact bowl floor
          const bowl = (1 - (nr / 0.78) * (nr / 0.78)) * depth;
          heightDelta -= bowl * 0.52;
          ejectaBrightness -= bowl * 0.16;
        } else if (nr < 1.15) {
          // Sharp raised rocky impact crater rim
          const t = (nr - 0.78) / 0.37;
          const rim = Math.sin(t * Math.PI) * depth;
          heightDelta += rim * 0.38;
          ejectaBrightness += rim * 0.26;
        } else {
          // Subtle outward ejecta blanket apron
          const fade = Math.max(0, 1 - (nr - 1.15) / 0.4);
          heightDelta += fade * fade * depth * 0.08;
          ejectaBrightness += fade * depth * 0.12;
        }
      }
    }
  }

  return { heightDelta, ejectaBrightness };
}

/**
 * Tileable Voronoi-edge fissure cracks reminiscent of Tiberian Sun cracked wasteland mud,
 * weathered regolith faults, and irradiated crust seams (returns 0 on flat plate, 1 inside fissure).
 */
function sampleFissureCracks(u: number, v: number, cellCount: number, seed: number): number {
  const gx = u * cellCount;
  const gy = v * cellCount;
  const ix = Math.floor(gx);
  const iy = Math.floor(gy);
  let d1 = 99;
  let d2 = 99;

  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      const cx = ix + dx;
      const cy = iy + dy;
      const px = cx + 0.15 + tileHash(cx, cy, cellCount, seed + 17) * 0.7;
      const py = cy + 0.15 + tileHash(cx, cy, cellCount, seed + 59) * 0.7;
      const dist = Math.hypot(gx - px, gy - py);
      if (dist < d1) {
        d2 = d1;
        d1 = dist;
      } else if (dist < d2) {
        d2 = dist;
      }
    }
  }
  const edgeDist = d2 - d1;
  return edgeDist < 0.085 ? 1 - edgeDist / 0.085 : 0;
}

/**
 * Generates seamless procedural PBR Diffuse (sRGB), Tangent-Space Normal (Linear),
 * and Roughness (Linear) textures immediately at frame 0, then automatically upgrades
 * to real 1024x1024 photorealistic planetary / aerial imagery + Sobel Normal/Roughness maps
 * enriched with extraterrestrial lunar regolith craters & geological micro-relief.
 */
export function createTerrainPbrTextures(
  biome: BiomeConfig,
  maxAnisotropy: number,
): TerrainPbrTextureSet {
  const size = 256;
  const heightField = new Float32Array(size * size);

  const diffCanvas = document.createElement('canvas');
  diffCanvas.width = size;
  diffCanvas.height = size;
  const dctx = diffCanvas.getContext('2d')!;
  const imgData = dctx.createImageData(size, size);
  const pixels = imgData.data;

  const roughBytes = new Uint8Array(size * size * 4);
  const surface: TerrainSurfaceType = biome.surfaceType;

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const i = y * size + x;
      const pi = i * 4;

      if (surface === 'lunar') {
        // Authentic Lunar Regolith: basaltic maria basins + highland dust + 3-scale impact craters + fine grit
        const maria = tileFbm(u, v, 3, 4, 701);
        const strata = tileFbm(u, v, 10, 4, 733);
        const grit = tileFbm(u, v, 32, 2, 769);
        const macroCrater = sampleLunarCraterField(u, v, 3, 811);
        const midCrater = sampleLunarCraterField(u, v, 7, 853);
        const microCrater = sampleLunarCraterField(u, v, 16, 887);

        const h = Math.max(
          0,
          Math.min(
            1,
            0.52 +
              (maria - 0.5) * 0.28 +
              (strata - 0.5) * 0.22 +
              (grit - 0.5) * 0.12 +
              macroCrater.heightDelta * 0.62 +
              midCrater.heightDelta * 0.42 +
              microCrater.heightDelta * 0.24,
          ),
        );
        heightField[i] = h;

        const ejecta =
          macroCrater.ejectaBrightness * 0.55 +
          midCrater.ejectaBrightness * 0.35 +
          microCrater.ejectaBrightness * 0.18;
        // Cool silvery-basalt lunar regolith with subtle bluish-gray highlands & darker maria
        const baseLum = 92 + maria * 56 + strata * 26 + grit * 14 + ejecta * 64;
        pixels[pi] = Math.max(28, Math.min(242, Math.round(baseLum * 0.98)));
        pixels[pi + 1] = Math.max(30, Math.min(244, Math.round(baseLum * 1.0)));
        pixels[pi + 2] = Math.max(34, Math.min(250, Math.round(baseLum * 1.05)));
        pixels[pi + 3] = 255;

        // Dry dusty regolith is matte; exposed rocky crater rims have slightly sharper specular response
        const rv = Math.max(165, Math.min(248, Math.round(226 - ejecta * 48 - grit * 24)));
        roughBytes[pi] = rv;
        roughBytes[pi + 1] = rv;
        roughBytes[pi + 2] = rv;
        roughBytes[pi + 3] = 255;
      } else if (surface === 'snow') {
        const drift =
          Math.sin((u * 3 + v * 1.5 + tileFbm(u, v, 4, 3, 11) * 0.7) * Math.PI * 2) * 0.5 + 0.5;
        const fine = tileFbm(u, v, 16, 3, 29);
        const h = drift * 0.62 + fine * 0.38;
        heightField[i] = h;
        pixels[pi] = Math.min(255, Math.round(196 + h * 54));
        pixels[pi + 1] = Math.min(255, Math.round(215 + h * 38));
        pixels[pi + 2] = Math.min(255, Math.round(234 + h * 21));
        pixels[pi + 3] = 255;
        const rv = Math.round(130 + (1 - h) * 60);
        roughBytes[pi] = rv;
        roughBytes[pi + 1] = rv;
        roughBytes[pi + 2] = rv;
        roughBytes[pi + 3] = 255;
      } else if (surface === 'sand') {
        const warp = tileFbm(u, v, 4, 3, 41) * 0.45;
        const ripple = Math.sin((u * 8 + v * 3 + warp * 2.2) * Math.PI * 2) * 0.5 + 0.5;
        const dune = tileFbm(u, v, 6, 3, 53);
        const micro = sampleLunarCraterField(u, v, 8, 919);
        const h = Math.max(0, Math.min(1, ripple * 0.52 + dune * 0.4 + micro.heightDelta * 0.22));
        heightField[i] = h;
        pixels[pi] = Math.min(255, Math.round(176 + h * 64));
        pixels[pi + 1] = Math.min(255, Math.round(134 + h * 52));
        pixels[pi + 2] = Math.min(255, Math.round(82 + h * 40));
        pixels[pi + 3] = 255;
        const rv = Math.round(205 + (1 - h) * 42);
        roughBytes[pi] = rv;
        roughBytes[pi + 1] = rv;
        roughBytes[pi + 2] = rv;
        roughBytes[pi + 3] = 255;
      } else if (surface === 'earth') {
        const soil = tileFbm(u, v, 6, 4, 107);
        const detail = tileFbm(u, v, 24, 2, 131);
        const crater = sampleLunarCraterField(u, v, 6, 941);
        const crack = sampleFissureCracks(u, v, 7, 1021);
        const h = Math.max(
          0,
          Math.min(1, soil * 0.54 + detail * 0.32 + crater.heightDelta * 0.3 - crack * 0.34),
        );
        heightField[i] = h;
        const darken = 1 - crack * 0.42;
        pixels[pi] = Math.min(255, Math.round((74 + soil * 48 + detail * 15 + crater.ejectaBrightness * 22) * darken));
        pixels[pi + 1] = Math.min(255, Math.round((63 + soil * 40 + detail * 13 + crater.ejectaBrightness * 18) * darken));
        pixels[pi + 2] = Math.min(255, Math.round((46 + soil * 28 + detail * 11 + crater.ejectaBrightness * 15) * darken));
        pixels[pi + 3] = 255;
        const rv = Math.round(202 + (1 - detail) * 44);
        roughBytes[pi] = rv;
        roughBytes[pi + 1] = rv;
        roughBytes[pi + 2] = rv;
        roughBytes[pi + 3] = 255;
      } else if (surface === 'toxic') {
        const mud = tileFbm(u, v, 8, 4, 241);
        const crater = sampleLunarCraterField(u, v, 6, 977);
        const crack = sampleFissureCracks(u, v, 6, 1087);
        const h = Math.max(0, Math.min(1, mud + crater.heightDelta * 0.25 - crack * 0.32));
        heightField[i] = h;
        // Subtle radioactive emerald seepage inside deep tectonic fissures
        pixels[pi] = Math.round(30 + h * 28);
        pixels[pi + 1] = Math.min(255, Math.round(48 + h * 42 + crack * 52));
        pixels[pi + 2] = Math.round(34 + h * 24 + crack * 12);
        pixels[pi + 3] = 255;
        const rv = Math.round(145 + h * 70 - crack * 45);
        roughBytes[pi] = rv;
        roughBytes[pi + 1] = rv;
        roughBytes[pi + 2] = rv;
        roughBytes[pi + 3] = 255;
      } else {
        const wear = tileFbm(u, v, 8, 3, 307);
        const seam = sampleFissureCracks(u, v, 5, 1151);
        heightField[i] = Math.max(0, 0.55 + wear * 0.4 - seam * 0.28);
        const base = (38 + wear * 26) * (1 - seam * 0.35);
        pixels[pi] = Math.round(base * 0.98);
        pixels[pi + 1] = Math.round(base * 1.03);
        pixels[pi + 2] = Math.round(base * 1.1);
        pixels[pi + 3] = 255;
        const rv = Math.round(112 + wear * 68);
        roughBytes[pi] = rv;
        roughBytes[pi + 1] = rv;
        roughBytes[pi + 2] = rv;
        roughBytes[pi + 3] = 255;
      }
    }
  }

  dctx.putImageData(imgData, 0, 0);

  const normalBytes = buildSobelNormalBytes(heightField, size, surface === 'lunar' ? 5.2 : 4.1);

  const diffuseMap = new THREE.CanvasTexture(diffCanvas);
  diffuseMap.colorSpace = THREE.SRGBColorSpace;
  diffuseMap.wrapS = THREE.MirroredRepeatWrapping;
  diffuseMap.wrapT = THREE.MirroredRepeatWrapping;
  diffuseMap.anisotropy = Math.min(16, maxAnisotropy);

  const normalMap = new THREE.DataTexture(normalBytes, size, size, THREE.RGBAFormat);
  normalMap.wrapS = THREE.MirroredRepeatWrapping;
  normalMap.wrapT = THREE.MirroredRepeatWrapping;
  normalMap.anisotropy = Math.min(8, maxAnisotropy);
  normalMap.needsUpdate = true;

  const roughnessMap = new THREE.DataTexture(roughBytes, size, size, THREE.RGBAFormat);
  roughnessMap.wrapS = THREE.MirroredRepeatWrapping;
  roughnessMap.wrapT = THREE.MirroredRepeatWrapping;
  roughnessMap.anisotropy = Math.min(4, maxAnisotropy);
  roughnessMap.needsUpdate = true;

  let disposed = false;

  // Upgrade asynchronously (usually <20ms) to 1024x1024 photorealistic satellite imagery
  // blended with planetary lunar crater/regolith micro-relief & Sobel Normal/Roughness maps!
  const photoAsset = BIOME_PHOTO_ASSETS[biome.id];
  loadBiomePhotoImage(biome.id)
    .then((img) => {
      if (disposed) return;

      const photoSize = 1024;
      diffCanvas.width = photoSize;
      diffCanvas.height = photoSize;
      const pctx = diffCanvas.getContext('2d')!;
      pctx.drawImage(img, 0, 0, photoSize, photoSize);

      if (photoAsset.variant === 'cavern_magma') {
        gradePhotoToCavernMagma(pctx, photoSize);
      } else if (photoAsset.variant === 'lunar_regolith') {
        gradePhotoToLunarRegolith(pctx, photoSize);
      } else {
        applyTiberianAtmosphereGrade(pctx, photoSize, surface);
      }

      diffuseMap.needsUpdate = true;

      // Build crisp 256x256 photo + geological crater micro-relief Tangent-Space Normal & Roughness Maps
      const mapCanvas = document.createElement('canvas');
      mapCanvas.width = size;
      mapCanvas.height = size;
      const mctx = mapCanvas.getContext('2d')!;
      mctx.drawImage(diffCanvas, 0, 0, size, size);
      const sampled = mctx.getImageData(0, 0, size, size).data;

      const photoHeights = new Float32Array(size * size);
      const injectGeologicalCraters =
        surface === 'lunar' || surface === 'earth' || surface === 'sand' || surface === 'toxic';

      for (let y = 0; y < size; y++) {
        const v = y / size;
        for (let x = 0; x < size; x++) {
          const u = x / size;
          const i = y * size + x;
          const pi = i * 4;
          const r = sampled[pi] / 255;
          const g = sampled[pi + 1] / 255;
          const b = sampled[pi + 2] / 255;
          let lum = 0.299 * r + 0.587 * g + 0.114 * b;

          if (injectGeologicalCraters) {
            const cMacro = sampleLunarCraterField(u, v, 3, 811);
            const cMid = sampleLunarCraterField(u, v, 7, 853);
            const cMicro = sampleLunarCraterField(u, v, 15, 887);
            const fissure = sampleFissureCracks(u, v, 6, 1031);
            const craterWeight = surface === 'lunar' ? 0.58 : 0.26;
            lum = Math.max(
              0,
              Math.min(
                1,
                lum * (1 - craterWeight * 0.45) +
                  (cMacro.heightDelta * 0.6 + cMid.heightDelta * 0.4 + cMicro.heightDelta * 0.22) *
                    craterWeight -
                  fissure * (surface === 'earth' || surface === 'toxic' ? 0.24 : 0.14),
              ),
            );
          }

          photoHeights[i] = lum;

          let rough = 0.85;
          if (surface === 'lunar') {
            rough = 0.78 + (1 - lum) * 0.2;
          } else if (surface === 'snow') {
            rough = b > r + 0.08 ? 0.36 : 0.72 + (1 - lum) * 0.18;
          } else if (surface === 'urban') {
            rough = 0.32 + (1 - lum) * 0.42;
          } else if (surface === 'industrial') {
            rough = lum < 0.32 ? 0.44 : 0.78;
          } else if (surface === 'toxic' || surface === 'cavern') {
            const isGlowingFissure =
              photoAsset.variant === 'cavern_magma'
                ? r > g * 1.35 && r > 0.35
                : g > r * 1.35 && g > 0.35;
            rough = isGlowingFissure ? 0.28 : 0.82 - lum * 0.16;
          } else if (surface === 'sand') {
            rough = 0.86 + (1 - lum) * 0.12;
          } else {
            rough = 0.82 + (1 - lum) * 0.16;
          }

          const rByte = Math.max(24, Math.min(250, Math.round(rough * 255)));
          roughBytes[pi] = rByte;
          roughBytes[pi + 1] = rByte;
          roughBytes[pi + 2] = rByte;
          roughBytes[pi + 3] = 255;
        }
      }

      const photoNormals = buildSobelNormalBytes(photoHeights, size, photoAsset.bumpStrength);
      normalBytes.set(photoNormals);
      normalMap.needsUpdate = true;
      roughnessMap.needsUpdate = true;
    })
    .catch(() => {
      // Keep seamless procedural fallback silently if image fails
    });

  return {
    diffuseMap,
    normalMap,
    roughnessMap,
    dispose: () => {
      disposed = true;
      diffuseMap.dispose();
      normalMap.dispose();
      roughnessMap.dispose();
    },
  };
}

/**
 * Synthesizes photorealistic lunar / extraterrestrial regolith by grading fine natural geological
 * photography into silvery basalt dust & overlaying multi-scale impact craters, raised rims, and ray streaks.
 */
function gradePhotoToLunarRegolith(ctx: CanvasRenderingContext2D, size: number): void {
  const imgData = ctx.getImageData(0, 0, size, size);
  const d = imgData.data;

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const idx = (y * size + x) * 4;
      const lum = (0.299 * d[idx] + 0.587 * d[idx + 1] + 0.114 * d[idx + 2]) / 255;

      const cMacro = sampleLunarCraterField(u, v, 3, 811);
      const cMid = sampleLunarCraterField(u, v, 7, 853);
      const cMicro = sampleLunarCraterField(u, v, 15, 887);
      const maria = tileFbm(u, v, 3, 3, 701);

      const relief =
        cMacro.heightDelta * 0.55 + cMid.heightDelta * 0.35 + cMicro.heightDelta * 0.2;
      const ejecta =
        cMacro.ejectaBrightness * 0.55 + cMid.ejectaBrightness * 0.32 + cMicro.ejectaBrightness * 0.16;

      // Blend real fine rock grain with planetary lunar albedo & crater shadow/rim lighting
      const finalTone = Math.max(
        0.16,
        Math.min(0.95, 0.32 + lum * 0.38 + (maria - 0.5) * 0.18 + relief * 0.32 + ejecta * 0.28),
      );
      d[idx] = Math.round(finalTone * 224);
      d[idx + 1] = Math.round(finalTone * 228);
      d[idx + 2] = Math.round(finalTone * 240);
    }
  }
  ctx.putImageData(imgData, 0, 0);
}

/**
 * Converts real volcanic basalt + emerald fissure photography into subterranean crimson-violet
 * geothermal magma basalt for the Underground Base biome while keeping 100% real rock detail.
 */
function gradePhotoToCavernMagma(ctx: CanvasRenderingContext2D, size: number): void {
  const imgData = ctx.getImageData(0, 0, size, size);
  const d = imgData.data;
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i];
    const g = d[i + 1];
    const b = d[i + 2];
    const greenExcess = g - Math.max(r, b);
    if (greenExcess > 18 && g > 55) {
      const glow = Math.min(1, greenExcess / 110);
      d[i] = Math.min(255, Math.round(r * 0.4 + g * 1.05 + glow * 45));
      d[i + 1] = Math.min(255, Math.round(r * 0.35 + b * 0.25));
      d[i + 2] = Math.min(255, Math.round(b * 0.75 + g * 0.42));
    } else {
      d[i] = Math.max(0, Math.round(r * 0.78));
      d[i + 1] = Math.max(0, Math.round(g * 0.74));
      d[i + 2] = Math.min(255, Math.round(b * 0.92 + 8));
    }
  }
  ctx.putImageData(imgData, 0, 0);
}

/**
 * Applies moody Tiberian Sun post-apocalyptic color grading & subtle weathered fissure etching
 * to photorealistic terrain photography: lowers harsh saturation, deepens blast-crater shadows,
 * and adds subtle ochre-olive or cold-slate atmospheric grit so buildings & crystals pop.
 */
function applyTiberianAtmosphereGrade(
  ctx: CanvasRenderingContext2D,
  size: number,
  surface: TerrainSurfaceType,
): void {
  const imgData = ctx.getImageData(0, 0, size, size);
  const d = imgData.data;

  // Per-biome Tiberian Sun moody tint multipliers & desaturation
  const desat =
    surface === 'snow' ? 0.24 : surface === 'sand' ? 0.34 : surface === 'earth' ? 0.32 : 0.26;
  const tintR =
    surface === 'snow'
      ? 0.9
      : surface === 'sand'
        ? 0.94
        : surface === 'earth'
          ? 0.92
          : surface === 'toxic'
            ? 0.78
            : 0.86;
  const tintG =
    surface === 'snow'
      ? 0.94
      : surface === 'sand'
        ? 0.89
        : surface === 'earth'
          ? 0.9
          : surface === 'toxic'
            ? 0.96
            : 0.89;
  const tintB =
    surface === 'snow'
      ? 0.99
      : surface === 'sand'
        ? 0.78
        : surface === 'earth'
          ? 0.79
          : surface === 'toxic'
            ? 0.8
            : 0.93;

  for (let i = 0; i < d.length; i += 4) {
    const r = d[i];
    const g = d[i + 1];
    const b = d[i + 2];
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    // Slight S-curve contrast push for crisp raking relief readability
    const contrast = lum < 128 ? 0.93 : 1.04;
    const nr = (r * (1 - desat) + lum * desat) * tintR * contrast;
    const ng = (g * (1 - desat) + lum * desat) * tintG * contrast;
    const nb = (b * (1 - desat) + lum * desat) * tintB * contrast;
    d[i] = Math.max(0, Math.min(255, Math.round(nr)));
    d[i + 1] = Math.max(0, Math.min(255, Math.round(ng)));
    d[i + 2] = Math.max(0, Math.min(255, Math.round(nb)));
  }
  ctx.putImageData(imgData, 0, 0);
}

function buildSobelNormalBytes(
  heightField: Float32Array,
  size: number,
  bumpStrength: number,
): Uint8Array {
  const normalBytes = new Uint8Array(size * size * 4);
  const sampleH = (sx: number, sy: number) => {
    const cx = Math.max(0, Math.min(size - 1, sx));
    const cy = Math.max(0, Math.min(size - 1, sy));
    return heightField[cy * size + cx];
  };

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const tl = sampleH(x - 1, y - 1);
      const t = sampleH(x, y - 1);
      const tr = sampleH(x + 1, y - 1);
      const l = sampleH(x - 1, y);
      const r = sampleH(x + 1, y);
      const bl = sampleH(x - 1, y + 1);
      const b = sampleH(x, y + 1);
      const br = sampleH(x + 1, y + 1);

      const dx = (tr + 2 * r + br - (tl + 2 * l + bl)) * bumpStrength;
      const dy = (bl + 2 * b + br - (tl + 2 * t + tr)) * bumpStrength;
      const dz = 1.0;
      const invLen = 1 / Math.hypot(dx, dy, dz);

      const idx = (y * size + x) * 4;
      normalBytes[idx] = Math.round((-dx * invLen * 0.5 + 0.5) * 255);
      normalBytes[idx + 1] = Math.round((-dy * invLen * 0.5 + 0.5) * 255);
      normalBytes[idx + 2] = Math.round((dz * invLen * 0.5 + 0.5) * 255);
      normalBytes[idx + 3] = 255;
    }
  }
  return normalBytes;
}

export type { PhotoGradeVariant };
