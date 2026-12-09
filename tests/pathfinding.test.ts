import { describe, expect, it } from 'vitest';
import { BIOME_LIST, BiomeId } from '../src/game/data/biomes';
import { MAP_SIZE_LIST, MapSizeId } from '../src/game/data/mapPresets';
import { createProceduralBattlefield, createStage1Battlefield, getTileAt } from '../src/game/simulation/mapGenerator';
import { computeFormationTargets, findTilePath } from '../src/game/simulation/pathfinding';
import { TileType } from '../src/game/simulation/types';

describe('Procedural Map Generator & A* Pathfinding', () => {
  it('generates all 4 map sizes (128x128 to 512x512) and all 6 biomes cleanly', () => {
    for (const sz of MAP_SIZE_LIST) {
      const map = createProceduralBattlefield({
        sizeId: sz.id,
        biomeId: BiomeId.NeonCity,
        seed: 2097,
        teamCount: sz.id === MapSizeId.Epic ? 16 : 4,
      });
      expect(map.cols).toBe(sz.cols);
      expect(map.rows).toBe(sz.rows);
      expect(map.tiles.length).toBe(sz.cols * sz.rows);
      expect(map.spawns.length).toBe(sz.id === MapSizeId.Epic ? 16 : 4);
    }

    for (const biome of BIOME_LIST) {
      const map = createProceduralBattlefield({
        sizeId: MapSizeId.Small,
        biomeId: biome.id,
        seed: 4242,
        teamCount: 4,
      });
      expect(map.biomeId).toBe(biome.id);
      const crystalCount = map.tiles.filter((t) => t.type === TileType.Crystal).length;
      expect(crystalCount).toBeGreaterThan(20);
    }
  });

  it('finds a walkable path between two team spawns avoiding impassable tiles', () => {
    const map = createStage1Battlefield();
    const s0 = map.spawns[0];
    const s1 = map.spawns[1];
    const path = findTilePath(map, { col: s0.col, row: s0.row }, { col: s1.col, row: s1.row });

    expect(path.length).toBeGreaterThan(0);
    for (const step of path) {
      const tile = getTileAt(map, step.col, step.row);
      expect(tile?.walkable).toBe(true);
    }
  });

  it('computes non-overlapping formation targets around a destination', () => {
    const map = createStage1Battlefield();
    const spawn = map.spawns[0];
    const targets = computeFormationTargets(map, { col: spawn.col, row: spawn.row }, 5);

    expect(targets.length).toBe(5);
    const uniqueKeys = new Set(targets.map((t) => `${t.col},${t.row}`));
    expect(uniqueKeys.size).toBe(5);
  });
});
