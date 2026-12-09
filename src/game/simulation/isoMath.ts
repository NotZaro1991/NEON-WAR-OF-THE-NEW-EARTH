import { FacingDirection, TileCoord, WorldPoint } from './types';

/**
 * 2:1 Classic Isometric Projection Metrics (in pixels at 1.0x zoom).
 */
export const TILE_WIDTH = 96;
export const TILE_HEIGHT = 48;
export const HALF_TILE_WIDTH = TILE_WIDTH / 2;
export const HALF_TILE_HEIGHT = TILE_HEIGHT / 2;

/**
 * Converts continuous or integer grid coordinates (col, row) to world pixel coordinates.
 * Origin (0, 0) sits at the top apex of the diamond map; +col goes SE, +row goes SW.
 */
export function tileToWorld(col: number, row: number): WorldPoint {
  return {
    x: (col - row) * HALF_TILE_WIDTH,
    y: (col + row) * HALF_TILE_HEIGHT,
  };
}

/**
 * Converts world pixel coordinates back into continuous floating-point tile coordinates.
 */
export function worldToTileFloat(x: number, y: number): { col: number; row: number } {
  const col = (x / HALF_TILE_WIDTH + y / HALF_TILE_HEIGHT) / 2;
  const row = (y / HALF_TILE_HEIGHT - x / HALF_TILE_WIDTH) / 2;
  return { col, row };
}

/**
 * Converts world pixel coordinates into the nearest integer tile cell.
 */
export function worldToTile(x: number, y: number): TileCoord {
  const { col, row } = worldToTileFloat(x, y);
  return {
    col: Math.floor(col + 0.5),
    row: Math.floor(row + 0.5),
  };
}

/**
 * Computes screen-space isometric facing direction from a tile-space velocity delta.
 */
export function deltaToFacing(dCol: number, dRow: number, fallback: FacingDirection): FacingDirection {
  if (Math.abs(dCol) < 1e-4 && Math.abs(dRow) < 1e-4) {
    return fallback;
  }

  // Project delta into screen space to map cleanly to 8 compass headings
  const sx = (dCol - dRow) * HALF_TILE_WIDTH;
  const sy = (dCol + dRow) * HALF_TILE_HEIGHT;
  const angleRad = Math.atan2(sy, sx); // 0 = East, PI/2 = South, -PI/2 = North
  const angleDeg = ((angleRad * 180) / Math.PI + 360) % 360;

  // Map 0..360 degrees into 8 sectors centered on N(270), NE(315), E(0), SE(45), S(90), SW(135), W(180), NW(225)
  const shifted = (angleDeg + 90 + 22.5) % 360;
  const sector = Math.floor(shifted / 45) % 8;
  return sector as FacingDirection;
}

/**
 * Computes Euclidean distance in tile coordinates.
 */
export function tileDistance(aCol: number, aRow: number, bCol: number, bRow: number): number {
  const dc = bCol - aCol;
  const dr = bRow - aRow;
  return Math.hypot(dc, dr);
}

/**
 * Computes deterministic world bounds for a cols x rows isometric grid.
 */
export function getMapWorldBounds(cols: number, rows: number): {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  width: number;
  height: number;
} {
  const minX = -rows * HALF_TILE_WIDTH - TILE_WIDTH;
  const maxX = cols * HALF_TILE_WIDTH + TILE_WIDTH;
  const minY = -TILE_HEIGHT * 1.5;
  const maxY = (cols + rows) * HALF_TILE_HEIGHT + TILE_HEIGHT * 2;
  return {
    minX,
    maxX,
    minY,
    maxY,
    width: maxX - minX,
    height: maxY - minY,
  };
}
