import { describe, expect, it } from 'vitest';
import {
  HALF_TILE_HEIGHT,
  HALF_TILE_WIDTH,
  deltaToFacing,
  getMapWorldBounds,
  tileToWorld,
  worldToTile,
} from '../src/game/simulation/isoMath';
import { FacingDirection } from '../src/game/simulation/types';

describe('isoMath', () => {
  it('round-trips integer tile coordinates between tile and world space', () => {
    const samples = [
      { col: 0, row: 0 },
      { col: 15, row: 15 },
      { col: 7, row: 24 },
      { col: 31, row: 2 },
    ];

    for (const coord of samples) {
      const world = tileToWorld(coord.col, coord.row);
      const back = worldToTile(world.x, world.y);
      expect(back).toEqual(coord);
    }
  });

  it('projects +col to South-East and +row to South-West', () => {
    const origin = tileToWorld(0, 0);
    const eastCol = tileToWorld(1, 0);
    const southRow = tileToWorld(0, 1);

    expect(eastCol.x - origin.x).toBe(HALF_TILE_WIDTH);
    expect(eastCol.y - origin.y).toBe(HALF_TILE_HEIGHT);
    expect(southRow.x - origin.x).toBe(-HALF_TILE_WIDTH);
    expect(southRow.y - origin.y).toBe(HALF_TILE_HEIGHT);
  });

  it('maps isometric velocity deltas to compass headings', () => {
    expect(deltaToFacing(1, -1, FacingDirection.South)).toBe(FacingDirection.East);
    expect(deltaToFacing(-1, 1, FacingDirection.South)).toBe(FacingDirection.West);
    expect(deltaToFacing(-1, -1, FacingDirection.South)).toBe(FacingDirection.North);
    expect(deltaToFacing(1, 1, FacingDirection.North)).toBe(FacingDirection.South);
  });

  it('computes symmetric map world bounds', () => {
    const bounds = getMapWorldBounds(32, 32);
    expect(bounds.width).toBeGreaterThan(32 * HALF_TILE_WIDTH * 2);
    expect(bounds.height).toBeGreaterThan(32 * HALF_TILE_HEIGHT * 2);
  });
});
