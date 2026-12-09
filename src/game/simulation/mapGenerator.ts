import { BIOMES, BiomeId } from '../data/biomes';
import { MAP_SIZES, MAX_TEAMS, MIN_TEAMS, MapSizeId } from '../data/mapPresets';
import {
  BattlefieldLandmark,
  BattlefieldMap,
  GridTile,
  NaturalMapProp,
  StructureType,
  TeamSpawnSite,
  TileType,
} from './types';

export interface ProceduralMapOptions {
  sizeId: MapSizeId;
  biomeId: BiomeId;
  seed: number;
  teamCount: number;
}

/**
 * Generates a fresh non-zero Random Map Seed (10000..999999) for every new match.
 * Re-using the same seed reproduces the exact terrain, crystal fields, and spawn positions.
 */
export function generateRandomMapSeed(): number {
  return Math.floor(10000 + Math.random() * 989999);
}

function createMulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash2D(x: number, y: number, seed: number): number {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 1442695041);
  n = (n ^ (n >>> 13)) >>> 0;
  n = Math.imul(n, 1274126177) >>> 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function smoothNoise2D(x: number, y: number, scale: number, seed: number): number {
  const sx = x / scale;
  const sy = y / scale;
  const x0 = Math.floor(sx);
  const y0 = Math.floor(sy);
  const fx = sx - x0;
  const fy = sy - y0;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);

  const a = hash2D(x0, y0, seed);
  const b = hash2D(x0 + 1, y0, seed);
  const c = hash2D(x0, y0 + 1, seed);
  const d = hash2D(x0 + 1, y0 + 1, seed);

  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function makeTile(col: number, row: number, type: TileType, variant: number): GridTile {
  switch (type) {
    case TileType.Road:
      return {
        col,
        row,
        type,
        elevation: 0,
        baseWalkable: true,
        walkable: true,
        movementCost: 0.85,
        crystalDensity: 0,
        maxCrystalDensity: 0,
        variant,
        occupiedByBuildingId: null,
      };
    case TileType.OutpostPad:
      return {
        col,
        row,
        type,
        elevation: 0,
        baseWalkable: true,
        walkable: true,
        movementCost: 0.9,
        crystalDensity: 0,
        maxCrystalDensity: 0,
        variant,
        occupiedByBuildingId: null,
      };
    case TileType.Crystal:
      return {
        col,
        row,
        type,
        elevation: 0,
        baseWalkable: true,
        walkable: true,
        movementCost: 1.12,
        crystalDensity: 1,
        maxCrystalDensity: 1,
        variant,
        occupiedByBuildingId: null,
      };
    case TileType.Ridge:
      return {
        col,
        row,
        type,
        elevation: 1,
        baseWalkable: false,
        walkable: false,
        movementCost: Infinity,
        crystalDensity: 0,
        maxCrystalDensity: 0,
        variant,
        occupiedByBuildingId: null,
      };
    case TileType.Chasm:
      return {
        col,
        row,
        type,
        elevation: -1,
        baseWalkable: false,
        walkable: false,
        movementCost: Infinity,
        crystalDensity: 0,
        maxCrystalDensity: 0,
        variant,
        occupiedByBuildingId: null,
      };
    case TileType.River:
      return {
        col,
        row,
        type,
        elevation: -0.6,
        baseWalkable: false,
        walkable: false,
        movementCost: Infinity,
        crystalDensity: 0,
        maxCrystalDensity: 0,
        variant,
        occupiedByBuildingId: null,
      };
    case TileType.Lava:
      return {
        col,
        row,
        type,
        elevation: -0.52,
        baseWalkable: false,
        walkable: false,
        movementCost: Infinity,
        crystalDensity: 0,
        maxCrystalDensity: 0,
        variant,
        occupiedByBuildingId: null,
      };
    case TileType.Crater:
      return {
        col,
        row,
        type,
        elevation: -0.25,
        baseWalkable: true,
        walkable: true,
        movementCost: 1.18,
        crystalDensity: 0,
        maxCrystalDensity: 0,
        variant,
        occupiedByBuildingId: null,
      };
    case TileType.Ash:
      return {
        col,
        row,
        type,
        elevation: 0,
        baseWalkable: true,
        walkable: true,
        movementCost: 1.06,
        crystalDensity: 0,
        maxCrystalDensity: 0,
        variant,
        occupiedByBuildingId: null,
      };
    case TileType.Basalt:
    default:
      return {
        col,
        row,
        type: TileType.Basalt,
        elevation: 0,
        baseWalkable: true,
        walkable: true,
        movementCost: 1,
        crystalDensity: 0,
        maxCrystalDensity: 0,
        variant,
        occupiedByBuildingId: null,
      };
  }
}

export function getTileAt(map: BattlefieldMap, col: number, row: number): GridTile | null {
  if (col < 0 || row < 0 || col >= map.cols || row >= map.rows) {
    return null;
  }
  return map.tiles[row * map.cols + col] ?? null;
}

export function isTileWalkable(map: BattlefieldMap, col: number, row: number): boolean {
  const tile = getTileAt(map, col, row);
  return tile !== null && tile.walkable;
}

function setTileType(
  tiles: GridTile[],
  cols: number,
  rows: number,
  col: number,
  row: number,
  type: TileType,
  crystalDensity = 0,
): void {
  if (col < 0 || row < 0 || col >= cols || row >= rows) {
    return;
  }
  const index = row * cols + col;
  const existing = tiles[index];
  const updated = makeTile(col, row, type, existing.variant);
  if (type === TileType.Crystal) {
    updated.crystalDensity = crystalDensity > 0 ? crystalDensity : 1;
    updated.maxCrystalDensity = updated.crystalDensity;
  }
  tiles[index] = updated;
}

function paintCircle(
  tiles: GridTile[],
  cols: number,
  rows: number,
  centerCol: number,
  centerRow: number,
  radius: number,
  type: TileType,
  protectedMask?: Uint8Array,
  crystalDensity = 1,
): void {
  const rCeil = Math.ceil(radius);
  const r2 = radius * radius;
  for (let dr = -rCeil; dr <= rCeil; dr++) {
    for (let dc = -rCeil; dc <= rCeil; dc++) {
      const c = Math.round(centerCol + dc);
      const r = Math.round(centerRow + dr);
      if (c <= 1 || r <= 1 || c >= cols - 2 || r >= rows - 2) {
        continue;
      }
      if (dc * dc + dr * dr <= r2) {
        if (protectedMask && protectedMask[r * cols + c] === 1) {
          continue;
        }
        setTileType(tiles, cols, rows, c, r, type, crystalDensity);
      }
    }
  }
}

function markProtectedCircle(
  mask: Uint8Array,
  cols: number,
  rows: number,
  centerCol: number,
  centerRow: number,
  radius: number,
): void {
  const rCeil = Math.ceil(radius);
  const r2 = radius * radius;
  for (let dr = -rCeil; dr <= rCeil; dr++) {
    for (let dc = -rCeil; dc <= rCeil; dc++) {
      const c = Math.round(centerCol + dc);
      const r = Math.round(centerRow + dr);
      if (c >= 0 && r >= 0 && c < cols && r < rows && dc * dc + dr * dr <= r2) {
        mask[r * cols + c] = 1;
      }
    }
  }
}

function paintRoadSegment(
  tiles: GridTile[],
  protectedMask: Uint8Array,
  cols: number,
  rows: number,
  c0: number,
  r0: number,
  c1: number,
  r1: number,
  halfWidth = 1,
): void {
  const steps = Math.max(Math.abs(c1 - c0), Math.abs(r1 - r0), 1);
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const c = Math.round(c0 + (c1 - c0) * t);
    const r = Math.round(r0 + (r1 - r0) * t);
    for (let dr = -halfWidth; dr <= halfWidth; dr++) {
      for (let dc = -halfWidth; dc <= halfWidth; dc++) {
        const tc = c + dc;
        const tr = r + dr;
        if (tc <= 1 || tr <= 1 || tc >= cols - 2 || tr >= rows - 2) {
          continue;
        }
        const idx = tr * cols + tc;
        protectedMask[idx] = 1;
        const current = tiles[idx];
        if (current.type !== TileType.OutpostPad && current.type !== TileType.Crystal) {
          setTileType(tiles, cols, rows, tc, tr, TileType.Road);
        }
      }
    }
  }
}

function generateTeamSpawns(
  cols: number,
  rows: number,
  teamCount: number,
  rng: () => number,
): TeamSpawnSite[] {
  const clampedCount = Math.max(MIN_TEAMS, Math.min(MAX_TEAMS, Math.floor(teamCount)));
  const cx = (cols - 1) * 0.5;
  const cy = (rows - 1) * 0.5;
  const margin = Math.max(8, Math.floor(Math.min(cols, rows) * 0.095));
  const maxR = Math.min(cx, cy) - margin;

  const outerCount = Math.min(clampedCount, 12);
  const innerCount = Math.max(0, clampedCount - 12);

  // Truly random rotational orientation per Map Seed so players never start in the same fixed corner
  const baseAngle = rng() * Math.PI * 2;
  const rawSlots: Array<{ col: number; row: number; crystalCol: number; crystalRow: number }> = [];

  for (let i = 0; i < outerCount; i++) {
    const angle = baseAngle + (i / outerCount) * Math.PI * 2;
    const jitter = (rng() - 0.5) * Math.min(0.24, (Math.PI * 0.55) / Math.max(2, outerCount));
    const radius = maxR * (0.82 + rng() * 0.14);
    const col = Math.max(
      margin,
      Math.min(cols - margin - 2, Math.round(cx + Math.cos(angle + jitter) * radius)),
    );
    const row = Math.max(
      margin,
      Math.min(rows - margin - 2, Math.round(cy + Math.sin(angle + jitter) * radius)),
    );

    // Randomize crystal field angle tangentially around each base at balanced harvesting distance
    const sideSign = rng() < 0.5 ? 1 : -1;
    const inwardAngle = Math.atan2(cy - row, cx - col) + sideSign * (0.58 + rng() * 0.42);
    const crystalDist = Math.max(5.5, Math.min(7.8, cols * 0.072));
    const crystalCol = Math.max(
      5,
      Math.min(cols - 6, Math.round(col + Math.cos(inwardAngle) * crystalDist)),
    );
    const crystalRow = Math.max(
      5,
      Math.min(rows - 6, Math.round(row + Math.sin(inwardAngle) * crystalDist)),
    );

    rawSlots.push({ col, row, crystalCol, crystalRow });
  }

  if (innerCount > 0) {
    const innerRadius = maxR * (0.42 + rng() * 0.06);
    const innerAngleBase = baseAngle + Math.PI / Math.max(2, innerCount);
    for (let j = 0; j < innerCount; j++) {
      const angle = innerAngleBase + (j / innerCount) * Math.PI * 2 + (rng() - 0.5) * 0.14;
      const col = Math.max(
        margin,
        Math.min(cols - margin - 2, Math.round(cx + Math.cos(angle) * innerRadius)),
      );
      const row = Math.max(
        margin,
        Math.min(rows - margin - 2, Math.round(cy + Math.sin(angle) * innerRadius)),
      );
      const outAngle = angle + (rng() < 0.5 ? 0.8 : -0.8);
      const crystalCol = Math.max(5, Math.min(cols - 6, Math.round(col + Math.cos(outAngle) * 5.5)));
      const crystalRow = Math.max(5, Math.min(rows - 6, Math.round(row + Math.sin(outAngle) * 5.5)));
      rawSlots.push({ col, row, crystalCol, crystalRow });
    }
  }

  // Fisher-Yates shuffle outer slots so Player 0 & AI teams get randomized balanced seats each seed
  for (let i = rawSlots.length - 1; i > 0; i--) {
    const k = Math.floor(rng() * (i + 1));
    const tmp = rawSlots[i];
    rawSlots[i] = rawSlots[k];
    rawSlots[k] = tmp;
  }

  return rawSlots.map((slot, teamIndex) => ({
    teamIndex,
    col: slot.col,
    row: slot.row,
    crystalCol: slot.crystalCol,
    crystalRow: slot.crystalRow,
  }));
}

/**
 * Generates a deterministic, playable cyberpunk RTS battlefield for any size (64..256),
 * biome (6 biomes), seed, and team count (2..16).
 */
export function createProceduralBattlefield(options: ProceduralMapOptions): BattlefieldMap {
  const sizeConfig = MAP_SIZES[options.sizeId] ?? MAP_SIZES[MapSizeId.Small];
  const biomeConfig = BIOMES[options.biomeId] ?? BIOMES[BiomeId.NeonCity];
  const cols = sizeConfig.cols;
  const rows = sizeConfig.rows;
  const seed = (Math.floor(options.seed) || 2097) >>> 0;
  const rng = createMulberry32(seed);
  const teamCount = Math.max(MIN_TEAMS, Math.min(MAX_TEAMS, Math.floor(options.teamCount)));

  const tiles: GridTile[] = new Array(cols * rows);
  const protectedMask = new Uint8Array(cols * rows);

  // 1. Base ground noise (Basalt / Ash) + outer perimeter ridge border
  const noiseScale = Math.max(7, cols * 0.09);
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const idx = row * cols + col;
      const variant = hash2D(col, row, seed + 17);
      const isBorder = col <= 1 || row <= 1 || col >= cols - 2 || row >= rows - 2;
      if (isBorder) {
        tiles[idx] = makeTile(col, row, TileType.Ridge, variant);
        continue;
      }
      const n = smoothNoise2D(col, row, noiseScale, seed + 91);
      tiles[idx] = makeTile(col, row, n > 0.56 ? TileType.Ash : TileType.Basalt, variant);
    }
  }

  // 2. Generate team spawns and carve base pads + starting crystal fields
  const spawns = generateTeamSpawns(cols, rows, teamCount, rng);
  const padRadius = cols >= 128 ? 5.6 : 4.5;
  const safeRadius = padRadius + 2.4;

  for (const spawn of spawns) {
    paintCircle(tiles, cols, rows, spawn.col + 0.5, spawn.row + 0.5, padRadius, TileType.OutpostPad);
    markProtectedCircle(protectedMask, cols, rows, spawn.col + 0.5, spawn.row + 0.5, safeRadius);
    // Guarantee walkable patch around starting crystals
    markProtectedCircle(protectedMask, cols, rows, spawn.crystalCol, spawn.crystalRow, 3.2);
  }

  // 3. Central tactical arena pad + high-yield crystal core
  const centerCol = Math.floor(cols * 0.5);
  const centerRow = Math.floor(rows * 0.5);
  const centerPadR = cols >= 192 ? 7 : cols >= 128 ? 5.5 : 4;
  paintCircle(tiles, cols, rows, centerCol, centerRow, centerPadR, TileType.OutpostPad);
  markProtectedCircle(protectedMask, cols, rows, centerCol, centerRow, centerPadR + 2.5);

  // 4. Connect bases with fortified neon highways (ring + spokes to center)
  const outerSpawns = spawns.slice(0, Math.min(spawns.length, 12));
  for (let i = 0; i < outerSpawns.length; i++) {
    const a = outerSpawns[i];
    const b = outerSpawns[(i + 1) % outerSpawns.length];
    paintRoadSegment(tiles, protectedMask, cols, rows, a.col + 1, a.row + 1, b.col + 1, b.row + 1, 1);
    if (i % Math.max(1, Math.floor(outerSpawns.length / 4)) === 0 || outerSpawns.length <= 4) {
      paintRoadSegment(tiles, protectedMask, cols, rows, a.col + 1, a.row + 1, centerCol, centerRow, 1);
    }
  }
  for (let i = 12; i < spawns.length; i++) {
    const s = spawns[i];
    paintRoadSegment(tiles, protectedMask, cols, rows, s.col + 1, s.row + 1, centerCol, centerRow, 1);
  }

  // 5. Biome-styled tactical obstacles (Ridges & Energy Chasms) outside protected areas
  const clusterCount = sizeConfig.obstacleClusters;
  for (let i = 0; i < clusterCount; i++) {
    const oc = 5 + Math.floor(rng() * (cols - 10));
    const or = 5 + Math.floor(rng() * (rows - 10));
    if (protectedMask[or * cols + oc] === 1) {
      continue;
    }
    const isChasm =
      options.biomeId === BiomeId.ToxicZone || options.biomeId === BiomeId.UndergroundBase
        ? rng() < 0.45
        : rng() < 0.28;
    const type = isChasm ? TileType.Chasm : TileType.Ridge;
    const clusterRadius = 1.4 + rng() * (cols >= 128 ? 3.2 : 2.1);
    paintCircle(tiles, cols, rows, oc, or, clusterRadius, type, protectedMask);

    // Add a secondary lobe for organic silhouette
    const lobeAngle = rng() * Math.PI * 2;
    const lobeC = oc + Math.cos(lobeAngle) * clusterRadius * 0.9;
    const lobeR = or + Math.sin(lobeAngle) * clusterRadius * 0.9;
    paintCircle(tiles, cols, rows, lobeC, lobeR, clusterRadius * 0.72, type, protectedMask);
  }

  // 5b. Carve natural meandering River (or Glacier Stream / Toxic Canal / Magma Channel) across the map,
  // preserving protected roads & base pads as automatic tactical bridges/fords!
  const riverVertical = rng() < 0.5;
  const riverLength = riverVertical ? rows : cols;
  const riverSpan = riverVertical ? cols : rows;
  const riverBasePos = riverSpan * (0.36 + rng() * 0.28);
  const riverAmp = riverSpan * (0.09 + rng() * 0.08);
  const riverFreq = (Math.PI * (1.4 + rng() * 1.1)) / Math.max(1, riverLength);
  const riverPhase = rng() * Math.PI * 2;
  const riverHalfWidth = cols >= 192 ? 2.1 : cols >= 128 ? 1.65 : 1.35;

  for (let step = 3; step < riverLength - 3; step++) {
    const center = Math.round(
      riverBasePos + Math.sin(step * riverFreq + riverPhase) * riverAmp,
    );
    const rCeil = Math.ceil(riverHalfWidth);
    for (let off = -rCeil; off <= rCeil; off++) {
      const c = riverVertical ? center + off : step;
      const r = riverVertical ? step : center + off;
      if (c <= 2 || r <= 2 || c >= cols - 3 || r >= rows - 3) continue;
      if (Math.abs(off) > riverHalfWidth) continue;
      const idx = r * cols + c;
      // Protected corridors (roads, spawns, central arena) stay walkable bridges/fords!
      if (protectedMask[idx] === 1) continue;
      setTileType(tiles, cols, rows, c, r, TileType.River);
    }
  }

  // 5b-2. Carve secondary scenic Oasis / Lagoon Ponds away from protected corridors
  const pondTarget = Math.max(2, Math.min(5, Math.floor((cols * rows) / 1400)));
  for (let p = 0; p < pondTarget; p++) {
    const pc = 7 + Math.floor(rng() * (cols - 14));
    const pr = 7 + Math.floor(rng() * (rows - 14));
    if (protectedMask[pr * cols + pc] === 1) continue;
    const pondR = 1.6 + rng() * 1.4;
    paintCircle(tiles, cols, rows, pc, pr, pondR, TileType.River, protectedMask);
    // Add soft secondary lobe for natural shoreline
    const pAngle = rng() * Math.PI * 2;
    paintCircle(
      tiles,
      cols,
      rows,
      pc + Math.cos(pAngle) * pondR * 0.72,
      pr + Math.sin(pAngle) * pondR * 0.72,
      pondR * 0.65,
      TileType.River,
      protectedMask,
    );
  }

  // 5b-3. Carve Molten Volcanic Lava River & Geothermal Magma Pools (orthogonal to the water river!)
  // Roads & base pads stay protected so bridges cross safely over glowing lava fissures.
  const lavaVertical = !riverVertical;
  const lavaLength = lavaVertical ? rows : cols;
  const lavaSpan = lavaVertical ? cols : rows;
  const lavaBasePos = lavaSpan * (0.28 + rng() * 0.44);
  const lavaAmp = lavaSpan * (0.08 + rng() * 0.08);
  const lavaFreq = (Math.PI * (1.6 + rng() * 1.1)) / Math.max(1, lavaLength);
  const lavaPhase = rng() * Math.PI * 2;
  const lavaHalfWidth = cols >= 192 ? 1.8 : cols >= 128 ? 1.45 : 1.15;

  for (let step = 4; step < lavaLength - 4; step++) {
    const center = Math.round(
      lavaBasePos + Math.sin(step * lavaFreq + lavaPhase) * lavaAmp,
    );
    const lCeil = Math.ceil(lavaHalfWidth);
    for (let off = -lCeil; off <= lCeil; off++) {
      const c = lavaVertical ? center + off : step;
      const r = lavaVertical ? step : center + off;
      if (c <= 2 || r <= 2 || c >= cols - 3 || r >= rows - 3) continue;
      if (Math.abs(off) > lavaHalfWidth) continue;
      const idx = r * cols + c;
      if (protectedMask[idx] === 1) continue;
      // Don't overwrite water river directly — keep a narrow obsidian crust gap
      if (tiles[idx]?.type === TileType.River) continue;
      setTileType(tiles, cols, rows, c, r, TileType.Lava);
    }
  }

  const lavaPoolTarget = Math.max(2, Math.min(6, Math.floor((cols * rows) / 1300)));
  for (let lp = 0; lp < lavaPoolTarget; lp++) {
    const lc = 7 + Math.floor(rng() * (cols - 14));
    const lr = 7 + Math.floor(rng() * (rows - 14));
    if (protectedMask[lr * cols + lc] === 1) continue;
    if (tiles[lr * cols + lc]?.type === TileType.River) continue;
    const poolR = 1.4 + rng() * 1.4;
    paintCircle(tiles, cols, rows, lc, lr, poolR, TileType.Lava, protectedMask);
  }

  // 5c. Scatter realistic Planetary Impact Craters & Lunar Regolith Depressions (walkable cover)
  const isLunarBiome = biomeConfig.surfaceType === 'lunar';
  const craterMultiplier = isLunarBiome ? 2.15 : 1.35;
  const craterTarget = Math.max(
    12,
    Math.min(115, Math.floor(((cols * rows) / 1350) * craterMultiplier)),
  );
  const naturalProps: NaturalMapProp[] = [];
  const craterCenters: Array<{ col: number; row: number }> = [];
  for (let i = 0; i < craterTarget; i++) {
    const cc = 5 + Math.floor(rng() * (cols - 10));
    const cr = 5 + Math.floor(rng() * (rows - 10));
    const idx = cr * cols + cc;
    if (protectedMask[idx] === 1) continue;
    const t = tiles[idx];
    if (!t || !t.walkable || t.type === TileType.OutpostPad || t.type === TileType.Road) continue;
    const radius = isLunarBiome ? 1.2 + rng() * 1.9 : 1.1 + rng() * 1.25;
    paintCircle(tiles, cols, rows, cc, cr, radius, TileType.Crater, protectedMask);
    craterCenters.push({ col: cc, row: cr });
    naturalProps.push({
      kind: 'crater_rim',
      col: cc + 0.5,
      row: cr + 0.5,
      scale: radius * 0.98,
      rotation: rng() * Math.PI * 2,
      variant: rng(),
    });
  }

  // 6. Place guaranteed Nuclear Crystal fields next to every team's base & verify ZERO hazards on spawn pads
  for (const spawn of spawns) {
    // Guarantee every base perimeter is 100% clear of Lava, Ridge, Chasm, or River
    paintCircle(tiles, cols, rows, spawn.col + 0.5, spawn.row + 0.5, padRadius, TileType.OutpostPad);
    paintCircle(tiles, cols, rows, spawn.crystalCol, spawn.crystalRow, 2.35, TileType.Crystal, undefined, 1.0);
    // Keep immediate spawn tiles clear of crystal tiles so Command Core always sits cleanly on OutpostPad
    for (let dr = -2; dr <= 3; dr++) {
      for (let dc = -2; dc <= 3; dc++) {
        const tc = spawn.col + dc;
        const tr = spawn.row + dr;
        const idx = tr * cols + tc;
        if (tc >= 2 && tr >= 2 && tc < cols - 2 && tr < rows - 2) {
          const tType = tiles[idx]?.type;
          if (
            tType === TileType.Crystal ||
            tType === TileType.Lava ||
            tType === TileType.Ridge ||
            tType === TileType.Chasm ||
            tType === TileType.River
          ) {
            setTileType(tiles, cols, rows, tc, tr, TileType.OutpostPad);
          }
        }
      }
    }
  }

  // 7. Place central high-yield crystal ring & neutral expansion fields
  const centralCrystalRing: Array<[number, number]> = [
    [centerCol - 2, centerRow],
    [centerCol + 2, centerRow],
    [centerCol, centerRow - 2],
    [centerCol, centerRow + 2],
  ];
  for (const [cc, cr] of centralCrystalRing) {
    paintCircle(tiles, cols, rows, cc, cr, 1.5, TileType.Crystal, undefined, 1.2);
  }

  const neutralFieldTarget = sizeConfig.crystalFieldCount;
  const neutralFieldCenters: Array<{ col: number; row: number }> = [];
  for (let i = 0; i < neutralFieldTarget; i++) {
    const fc = 6 + Math.floor(rng() * (cols - 12));
    const fr = 6 + Math.floor(rng() * (rows - 12));
    const centerTile = tiles[fr * cols + fc];
    if (!centerTile || !centerTile.walkable || centerTile.type === TileType.OutpostPad) {
      continue;
    }
    const radius = 1.6 + rng() * 1.4;
    paintCircle(tiles, cols, rows, fc, fr, radius, TileType.Crystal, undefined, 1.0);
    neutralFieldCenters.push({ col: fc, row: fr });
  }

  // 7b. Populate biome-tailored Natural Map Props: Mountains (tall hero peaks on ridges),
  // Boulders/Rocks, Trees, Grass/Flora, Tactical Bridges, Ruins, Comm Towers, Supply Crates,
  // Wreckage, Crystal Monoliths, Shoreline Reeds, and Roadside Street Lamps!
  const areaFactor = Math.min(3.8, Math.max(1.4, (cols * rows) / (128 * 128) * 1.75));
  const isNatural = biomeConfig.isOrganicTerrain;
  const treeTarget = Math.round(
    (biomeConfig.surfaceType === 'earth'
      ? 145
      : biomeConfig.surfaceType === 'snow'
        ? 125
        : biomeConfig.surfaceType === 'sand'
          ? 48
          : biomeConfig.surfaceType === 'toxic'
            ? 65
            : 28) * areaFactor,
  );
  const boulderTarget = Math.round((isNatural ? 115 : 68) * areaFactor);
  const grassTarget = Math.round(
    (biomeConfig.surfaceType === 'earth'
      ? 240
      : biomeConfig.surfaceType === 'snow'
        ? 110
        : biomeConfig.surfaceType === 'sand'
          ? 95
          : biomeConfig.surfaceType === 'toxic'
            ? 140
            : 55) * areaFactor,
  );

  // Pick dramatic mountain peaks along interior Ridge clusters + Comm Towers on ridge overlooks
  let commTowerCount = 0;
  const maxCommTowers = Math.round(10 * areaFactor);
  for (let r = 4; r < rows - 4; r += 3) {
    for (let c = 4; c < cols - 4; c += 3) {
      const tile = tiles[r * cols + c];
      if (tile && tile.type === TileType.Ridge) {
        const roll = rng();
        if (roll < 0.34) {
          naturalProps.push({
            kind: 'mountain',
            col: c + 0.5,
            row: r + 0.5,
            scale: 0.95 + rng() * 0.85,
            rotation: rng() * Math.PI * 2,
            variant: rng(),
          });
        } else if (roll < 0.42 && commTowerCount < maxCommTowers) {
          commTowerCount++;
          naturalProps.push({
            kind: 'comm_tower',
            col: c + 0.5,
            row: r + 0.5,
            scale: 0.88 + rng() * 0.32,
            rotation: rng() * Math.PI * 2,
            variant: rng(),
          });
        }
      }
    }
  }

  // Detect Road-River Tactical Bridge Crossings & Shoreline Reeds + Roadside Lamps
  let lampStride = 0;
  let reedCount = 0;
  const maxReeds = Math.round(115 * areaFactor);
  let lampCount = 0;
  const maxLamps = Math.round(46 * areaFactor);
  for (let r = 3; r < rows - 3; r++) {
    for (let c = 3; c < cols - 3; c++) {
      const idx = r * cols + c;
      const t = tiles[idx];
      if (!t) continue;

      if (t.type === TileType.Road) {
        const isFlow = (tt?: TileType) => tt === TileType.River || tt === TileType.Lava;
        const nRiver = isFlow(tiles[(r - 1) * cols + c]?.type);
        const sRiver = isFlow(tiles[(r + 1) * cols + c]?.type);
        const wRiver = isFlow(tiles[r * cols + (c - 1)]?.type);
        const eRiver = isFlow(tiles[r * cols + (c + 1)]?.type);
        if (nRiver || sRiver || wRiver || eRiver) {
          // Orient bridge side-rails parallel to the road crossing the river or lava channel
          const horizontalBridge = nRiver || sRiver;
          naturalProps.push({
            kind: 'bridge_span',
            col: c + 0.5,
            row: r + 0.5,
            scale: 1.0,
            rotation: horizontalBridge ? 0 : Math.PI * 0.5,
            variant: rng(),
          });
        }
      } else if ((t.type === TileType.Basalt || t.type === TileType.Ash) && protectedMask[idx] === 0) {
        // Shoreline reeds right along river & pond edges + Geothermal Lava Vents along lava channels
        const adjLava =
          tiles[(r - 1) * cols + c]?.type === TileType.Lava ||
          tiles[(r + 1) * cols + c]?.type === TileType.Lava ||
          tiles[r * cols + (c - 1)]?.type === TileType.Lava ||
          tiles[r * cols + (c + 1)]?.type === TileType.Lava;
        if (adjLava && rng() < 0.22) {
          naturalProps.push({
            kind: 'lava_vent',
            col: c + 0.25 + rng() * 0.5,
            row: r + 0.25 + rng() * 0.5,
            scale: 0.72 + rng() * 0.55,
            rotation: rng() * Math.PI * 2,
            variant: rng(),
          });
        }
        if (reedCount < maxReeds) {
          const adjRiver =
            tiles[(r - 1) * cols + c]?.type === TileType.River ||
            tiles[(r + 1) * cols + c]?.type === TileType.River ||
            tiles[r * cols + (c - 1)]?.type === TileType.River ||
            tiles[r * cols + (c + 1)]?.type === TileType.River;
          if (adjRiver && rng() < 0.36) {
            reedCount++;
            naturalProps.push({
              kind: 'water_reed',
              col: c + 0.2 + rng() * 0.6,
              row: r + 0.2 + rng() * 0.6,
              scale: 0.78 + rng() * 0.55,
              rotation: rng() * Math.PI * 2,
              variant: rng(),
            });
          }
        }
        // Tactical highway street lamps beside Road corridors
        if (lampCount < maxLamps) {
          const adjRoadN = tiles[(r - 1) * cols + c]?.type === TileType.Road;
          const adjRoadS = tiles[(r + 1) * cols + c]?.type === TileType.Road;
          const adjRoadW = tiles[r * cols + (c - 1)]?.type === TileType.Road;
          const adjRoadE = tiles[r * cols + (c + 1)]?.type === TileType.Road;
          if (adjRoadN || adjRoadS || adjRoadW || adjRoadE) {
            lampStride++;
            if (lampStride % 7 === 0) {
              lampCount++;
              const rot = adjRoadN
                ? 0
                : adjRoadS
                  ? Math.PI
                  : adjRoadE
                    ? Math.PI * 0.5
                    : -Math.PI * 0.5;
              naturalProps.push({
                kind: 'street_lamp',
                col: c + 0.5,
                row: r + 0.5,
                scale: 0.92 + rng() * 0.18,
                rotation: rot,
                variant: rng(),
              });
            }
          }
        }
      }
    }
  }

  // Scatter burned battlefield wreckage near impact craters
  for (const cr of craterCenters) {
    if (rng() < 0.75) {
      const ang = rng() * Math.PI * 2;
      const dist = 0.75 + rng() * 1.1;
      const wc = Math.max(4, Math.min(cols - 5, Math.round(cr.col + Math.cos(ang) * dist)));
      const wr = Math.max(4, Math.min(rows - 5, Math.round(cr.row + Math.sin(ang) * dist)));
      const wt = tiles[wr * cols + wc];
      if (wt && wt.walkable && protectedMask[wr * cols + wc] === 0) {
        naturalProps.push({
          kind: 'wreckage',
          col: wc + 0.5,
          row: wr + 0.5,
          scale: 0.8 + rng() * 0.4,
          rotation: rng() * Math.PI * 2,
          variant: rng(),
        });
      }
    }
  }

  // Place glowing crystal monolith spires flanking neutral expansion crystal fields
  for (const nf of neutralFieldCenters) {
    const ang = rng() * Math.PI * 2;
    const mc = Math.max(4, Math.min(cols - 5, Math.round(nf.col + Math.cos(ang) * 2.2)));
    const mr = Math.max(4, Math.min(rows - 5, Math.round(nf.row + Math.sin(ang) * 2.2)));
    const mt = tiles[mr * cols + mc];
    if (mt && (mt.type === TileType.Basalt || mt.type === TileType.Ash) && protectedMask[mr * cols + mc] === 0) {
      naturalProps.push({
        kind: 'crystal_monolith',
        col: mc + 0.5,
        row: mr + 0.5,
        scale: 0.85 + rng() * 0.45,
        rotation: rng() * Math.PI * 2,
        variant: rng(),
      });
    }
  }

  const tryPlaceOpenProp = (
    kind:
      | 'tree'
      | 'alien_tree'
      | 'boulder'
      | 'grass'
      | 'ruin_pillar'
      | 'ancient_arch'
      | 'ancient_pyramid'
      | 'alien_obelisk'
      | 'supply_crate'
      | 'wreckage'
      | 'comm_tower'
      | 'crystal_monolith',
    count: number,
    preferNearWater: boolean,
  ) => {
    let placed = 0;
    let attempts = 0;
    const maxAttempts = count * 5;
    while (placed < count && attempts < maxAttempts) {
      attempts++;
      const c = 3 + Math.floor(rng() * (cols - 6));
      const r = 3 + Math.floor(rng() * (rows - 6));
      const idx = r * cols + c;
      const t = tiles[idx];
      if (!t || (t.type !== TileType.Basalt && t.type !== TileType.Ash)) continue;
      if (protectedMask[idx] === 1 && kind !== 'grass') continue;

      if (preferNearWater && rng() < 0.45) {
        // Bonus lushness near riverbanks
        let nearRiver = false;
        for (let dr = -3; dr <= 3 && !nearRiver; dr += 2) {
          for (let dc = -3; dc <= 3 && !nearRiver; dc += 2) {
            const nt = tiles[(r + dr) * cols + (c + dc)];
            if (nt && nt.type === TileType.River) nearRiver = true;
          }
        }
        if (!nearRiver && rng() < 0.55) continue;
      }

      naturalProps.push({
        kind,
        col: c + 0.18 + rng() * 0.64,
        row: r + 0.18 + rng() * 0.64,
        scale:
          kind === 'tree'
            ? 0.72 + rng() * 0.58
            : kind === 'alien_tree'
              ? 0.8 + rng() * 0.65
              : kind === 'boulder'
                ? 0.55 + rng() * 0.65
                : kind === 'ancient_pyramid'
                  ? 0.95 + rng() * 0.55
                  : kind === 'ancient_arch'
                    ? 0.88 + rng() * 0.45
                    : kind === 'alien_obelisk'
                      ? 0.85 + rng() * 0.5
                      : kind === 'ruin_pillar'
                        ? 0.78 + rng() * 0.52
                        : kind === 'supply_crate'
                          ? 0.82 + rng() * 0.36
                          : kind === 'wreckage'
                            ? 0.75 + rng() * 0.42
                            : kind === 'comm_tower'
                              ? 0.85 + rng() * 0.3
                              : kind === 'crystal_monolith'
                                ? 0.8 + rng() * 0.45
                                : 0.65 + rng() * 0.65,
        rotation: rng() * Math.PI * 2,
        variant: rng(),
      });
      placed++;
    }
  };

  tryPlaceOpenProp('tree', treeTarget, biomeConfig.surfaceType === 'sand');
  // Bioluminescent Alien Trees across every battlefield (especially rich on Lunar & Toxic biomes)
  const alienTreeTarget = Math.round(
    (isLunarBiome ? 72 : biomeConfig.surfaceType === 'toxic' ? 62 : 34) * areaFactor,
  );
  tryPlaceOpenProp('alien_tree', alienTreeTarget, true);
  tryPlaceOpenProp('boulder', boulderTarget, false);
  tryPlaceOpenProp('grass', grassTarget, true);
  tryPlaceOpenProp('ruin_pillar', Math.round((isNatural ? 24 : 38) * areaFactor), false);
  // Ancient Alien Civilization Complexes: Stepped Ziggurat Pyramids, Monolith Arches, and Rune Obelisks
  tryPlaceOpenProp('ancient_pyramid', Math.round((isLunarBiome ? 11 : 7) * areaFactor), false);
  tryPlaceOpenProp('ancient_arch', Math.round((isLunarBiome ? 18 : 11) * areaFactor), false);
  tryPlaceOpenProp('alien_obelisk', Math.round((isLunarBiome ? 24 : 15) * areaFactor), false);
  tryPlaceOpenProp('supply_crate', Math.round(24 * areaFactor), false);
  tryPlaceOpenProp('wreckage', Math.round(14 * areaFactor), false);
  tryPlaceOpenProp('comm_tower', Math.round(6 * areaFactor), false);
  tryPlaceOpenProp('crystal_monolith', Math.round(10 * areaFactor), false);

  // 8. Decorative relay landmark at map center
  const landmarks: BattlefieldLandmark[] = [
    {
      id: 'landmark-center-relay',
      type: StructureType.RelaySpire,
      name: `หอคอยพลังงานกลาง · ${biomeConfig.nameTh}`,
      col: centerCol,
      row: centerRow,
      widthTiles: 1,
      heightTiles: 1,
      accent: 'blue',
    },
  ];

  const sectorName = `${biomeConfig.nameTh} · ${sizeConfig.sizeLabel} (#${seed % 10000})`;

  return {
    cols,
    rows,
    sizeId: options.sizeId,
    biomeId: options.biomeId,
    seed,
    tiles,
    landmarks,
    naturalProps,
    spawns,
    sectorName,
  };
}

/**
 * Default quick-start battlefield generator (kept compatible with existing tests).
 */
export function createStage1Battlefield(): BattlefieldMap {
  return createProceduralBattlefield({
    sizeId: MapSizeId.Small,
    biomeId: BiomeId.NeonCity,
    seed: 2097,
    teamCount: 4,
  });
}
