import { getTileAt } from './mapGenerator';
import { BattlefieldMap, GridTile, TileCoord } from './types';

export function isTilePassableForTeam(
  tile: GridTile | null | undefined,
  team?: number,
): boolean {
  if (!tile) return false;
  if (tile.walkable) return true;
  if (team !== undefined && tile.baseWalkable && tile.autoGateTeam === team) {
    return true;
  }
  return false;
}

interface PathNode {
  col: number;
  row: number;
  g: number;
  f: number;
}

const DIRECTIONS: ReadonlyArray<{ dc: number; dr: number; cost: number }> = [
  { dc: 1, dr: 0, cost: 1 },
  { dc: -1, dr: 0, cost: 1 },
  { dc: 0, dr: 1, cost: 1 },
  { dc: 0, dr: -1, cost: 1 },
  { dc: 1, dr: 1, cost: Math.SQRT2 },
  { dc: -1, dr: 1, cost: Math.SQRT2 },
  { dc: 1, dr: -1, cost: Math.SQRT2 },
  { dc: -1, dr: -1, cost: Math.SQRT2 },
];

class MinHeap {
  private readonly items: PathNode[] = [];

  get size(): number {
    return this.items.length;
  }

  push(node: PathNode): void {
    this.items.push(node);
    this.bubbleUp(this.items.length - 1);
  }

  pop(): PathNode | undefined {
    if (this.items.length === 0) return undefined;
    const top = this.items[0];
    const last = this.items.pop()!;
    if (this.items.length > 0) {
      this.items[0] = last;
      this.sinkDown(0);
    }
    return top;
  }

  private bubbleUp(index: number): void {
    let i = index;
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (this.items[i].f >= this.items[parent].f) break;
      const tmp = this.items[i];
      this.items[i] = this.items[parent];
      this.items[parent] = tmp;
      i = parent;
    }
  }

  private sinkDown(index: number): void {
    let i = index;
    const n = this.items.length;
    while (true) {
      const left = (i << 1) + 1;
      const right = left + 1;
      let smallest = i;
      if (left < n && this.items[left].f < this.items[smallest].f) smallest = left;
      if (right < n && this.items[right].f < this.items[smallest].f) smallest = right;
      if (smallest === i) break;
      const tmp = this.items[i];
      this.items[i] = this.items[smallest];
      this.items[smallest] = tmp;
      i = smallest;
    }
  }
}

function octileHeuristic(aCol: number, aRow: number, bCol: number, bRow: number): number {
  const dx = Math.abs(aCol - bCol);
  const dy = Math.abs(aRow - bRow);
  return dx + dy + (Math.SQRT2 - 2) * Math.min(dx, dy);
}

/**
 * Finds the nearest walkable tile to a target coordinate within maxRadius.
 */
export function findNearestWalkableTile(
  map: BattlefieldMap,
  target: TileCoord,
  maxRadius = 10,
  team?: number,
): TileCoord | null {
  const startCol = Math.max(0, Math.min(map.cols - 1, Math.round(target.col)));
  const startRow = Math.max(0, Math.min(map.rows - 1, Math.round(target.row)));
  const initial = getTileAt(map, startCol, startRow);
  if (isTilePassableForTeam(initial, team)) {
    return { col: startCol, row: startRow };
  }

  let best: TileCoord | null = null;
  let bestDist = Infinity;

  for (let radius = 1; radius <= maxRadius; radius++) {
    for (let dr = -radius; dr <= radius; dr++) {
      for (let dc = -radius; dc <= radius; dc++) {
        if (Math.abs(dc) !== radius && Math.abs(dr) !== radius) {
          continue;
        }
        const c = startCol + dc;
        const r = startRow + dr;
        const tile = getTileAt(map, c, r);
        if (!isTilePassableForTeam(tile, team)) {
          continue;
        }
        const dist = dc * dc + dr * dr;
        if (dist < bestDist) {
          bestDist = dist;
          best = { col: c, row: r };
        }
      }
    }
    if (best) {
      return best;
    }
  }

  return null;
}

function hasWalkableLineOfSight(
  map: BattlefieldMap,
  a: TileCoord,
  b: TileCoord,
  team?: number,
): boolean {
  const dx = b.col - a.col;
  const dy = b.row - a.row;
  const dist = Math.hypot(dx, dy);
  const steps = Math.ceil(dist * 3.5);
  if (steps <= 1) return true;

  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const x = a.col + dx * t;
    const y = a.row + dy * t;
    const checks: Array<[number, number]> = [
      [Math.round(x), Math.round(y)],
      [Math.round(x + 0.28), Math.round(y)],
      [Math.round(x - 0.28), Math.round(y)],
      [Math.round(x), Math.round(y + 0.28)],
      [Math.round(x), Math.round(y - 0.28)],
    ];
    for (const [col, row] of checks) {
      const tile = getTileAt(map, col, row);
      if (!isTilePassableForTeam(tile, team)) {
        return false;
      }
    }
  }
  return true;
}

function smoothPath(map: BattlefieldMap, rawPath: TileCoord[], team?: number): TileCoord[] {
  if (rawPath.length <= 2) {
    return rawPath;
  }
  const result: TileCoord[] = [rawPath[0]];
  let anchor = 0;

  while (anchor < rawPath.length - 1) {
    let farthest = anchor + 1;
    for (let probe = rawPath.length - 1; probe > anchor + 1; probe--) {
      if (hasWalkableLineOfSight(map, rawPath[anchor], rawPath[probe], team)) {
        farthest = probe;
        break;
      }
    }
    result.push(rawPath[farthest]);
    anchor = farthest;
  }

  return result;
}

// Reusable zero-GC A* scratchpad buffers (eliminates multi-MB typed array allocations & .fill() per call)
let astarCapacity = 0;
let astarGScore = new Float32Array(0);
let astarCameFrom = new Int32Array(0);
let astarVisitedStamp = new Uint32Array(0);
let astarClosedStamp = new Uint32Array(0);
let astarCurrentStamp = 0;

function acquireAstarScratch(totalCells: number): number {
  if (astarCapacity < totalCells) {
    astarCapacity = totalCells;
    astarGScore = new Float32Array(totalCells);
    astarCameFrom = new Int32Array(totalCells);
    astarVisitedStamp = new Uint32Array(totalCells);
    astarClosedStamp = new Uint32Array(totalCells);
    astarCurrentStamp = 1;
    return astarCurrentStamp;
  }
  astarCurrentStamp++;
  if (astarCurrentStamp >= 0xfffffffe) {
    astarVisitedStamp.fill(0);
    astarClosedStamp.fill(0);
    astarCurrentStamp = 1;
  }
  return astarCurrentStamp;
}

/**
 * Fast binary-heap A* pathfinder with zero-GC generation-stamped buffers and node expansion budget
 * so 128x128–512x512 maps remain 60fps. Prevents corner cutting across impassable ridges/chasms/buildings.
 */
export function findTilePath(
  map: BattlefieldMap,
  startInput: TileCoord,
  goalInput: TileCoord,
  allowNearestFallback = true,
  maxExpansions = 7200,
  team?: number,
): TileCoord[] {
  const start: TileCoord = {
    col: Math.max(0, Math.min(map.cols - 1, Math.round(startInput.col))),
    row: Math.max(0, Math.min(map.rows - 1, Math.round(startInput.row))),
  };

  let goal: TileCoord | null = {
    col: Math.max(0, Math.min(map.cols - 1, Math.round(goalInput.col))),
    row: Math.max(0, Math.min(map.rows - 1, Math.round(goalInput.row))),
  };

  const startTile = getTileAt(map, start.col, start.row);
  if (!isTilePassableForTeam(startTile, team)) {
    const recovered = findNearestWalkableTile(map, start, 6, team);
    if (!recovered) return [];
    start.col = recovered.col;
    start.row = recovered.row;
  }

  const goalTile = getTileAt(map, goal.col, goal.row);
  if (!isTilePassableForTeam(goalTile, team)) {
    if (!allowNearestFallback) {
      return [];
    }
    goal = findNearestWalkableTile(map, goal, 12, team);
    if (!goal) {
      return [];
    }
  }

  if (start.col === goal.col && start.row === goal.row) {
    return [goal];
  }

  const totalCells = map.cols * map.rows;
  const startKey = start.row * map.cols + start.col;
  const goalKey = goal.row * map.cols + goal.col;

  const stamp = acquireAstarScratch(totalCells);
  const gScore = astarGScore;
  const cameFrom = astarCameFrom;
  const visitedStamp = astarVisitedStamp;
  const closedStamp = astarClosedStamp;

  const openHeap = new MinHeap();
  const initialH = octileHeuristic(start.col, start.row, goal.col, goal.row);
  visitedStamp[startKey] = stamp;
  gScore[startKey] = 0;
  cameFrom[startKey] = -1;
  openHeap.push({ col: start.col, row: start.row, g: 0, f: initialH });

  let bestKey = startKey;
  let bestH = initialH;
  let expansions = 0;

  while (openHeap.size > 0 && expansions < maxExpansions) {
    const current = openHeap.pop()!;
    const currentKey = current.row * map.cols + current.col;

    if (closedStamp[currentKey] === stamp) {
      continue;
    }
    closedStamp[currentKey] = stamp;
    expansions++;

    if (currentKey === goalKey) {
      bestKey = goalKey;
      break;
    }

    const hNow = octileHeuristic(current.col, current.row, goal.col, goal.row);
    if (hNow < bestH) {
      bestH = hNow;
      bestKey = currentKey;
    }

    for (const dir of DIRECTIONS) {
      const nc = current.col + dir.dc;
      const nr = current.row + dir.dr;
      if (nc < 0 || nr < 0 || nc >= map.cols || nr >= map.rows) {
        continue;
      }

      const neighborKey = nr * map.cols + nc;
      if (closedStamp[neighborKey] === stamp) {
        continue;
      }

      const neighborTile = map.tiles[neighborKey];
      if (!isTilePassableForTeam(neighborTile, team)) {
        continue;
      }

      // Prevent diagonal corner cutting
      if (dir.dc !== 0 && dir.dr !== 0) {
        const sideA = map.tiles[current.row * map.cols + nc];
        const sideB = map.tiles[nr * map.cols + current.col];
        if (!isTilePassableForTeam(sideA, team) || !isTilePassableForTeam(sideB, team)) {
          continue;
        }
      }

      const moveCost = Number.isFinite(neighborTile.movementCost) ? neighborTile.movementCost : 1;
      const tentativeG = current.g + dir.cost * moveCost;

      if (visitedStamp[neighborKey] !== stamp || tentativeG < gScore[neighborKey]) {
        visitedStamp[neighborKey] = stamp;
        gScore[neighborKey] = tentativeG;
        cameFrom[neighborKey] = currentKey;
        const f = tentativeG + octileHeuristic(nc, nr, goal.col, goal.row);
        openHeap.push({ col: nc, row: nr, g: tentativeG, f });
      }
    }
  }

  // If goal was unreachable and fallback isn't allowed, return empty path
  if (bestKey !== goalKey && !allowNearestFallback) {
    return [];
  }
  if (bestKey === startKey) {
    return [];
  }

  const rawPath: TileCoord[] = [];
  let cursor = bestKey;
  while (cursor !== -1 && cursor !== startKey) {
    rawPath.push({ col: cursor % map.cols, row: Math.floor(cursor / map.cols) });
    cursor = cameFrom[cursor];
  }
  rawPath.push(start);
  rawPath.reverse();

  const smoothed = smoothPath(map, rawPath, team);
  if (smoothed.length > 1) {
    smoothed.shift();
  }
  return smoothed;
}

/**
 * Generates tactical formation offsets (Line, Wedge, Box, Spread) oriented along
 * the squad's movement heading so multi-unit groups deploy cleanly without stacking.
 */
export function computeFormationTargets(
  map: BattlefieldMap,
  center: TileCoord,
  count: number,
  ignoreWalkability = false,
  formation: 'line' | 'wedge' | 'box' | 'spread' = 'box',
  headingRad = 0,
  team?: number,
): TileCoord[] {
  if (count <= 0) return [];
  const baseTarget = ignoreWalkability
    ? {
        col: Math.max(1, Math.min(map.cols - 2, Math.round(center.col))),
        row: Math.max(1, Math.min(map.rows - 2, Math.round(center.row))),
      }
    : findNearestWalkableTile(map, center, 10, team);
  if (!baseTarget) return [];
  if (count === 1) return [baseTarget];

  const fwdX = Math.cos(headingRad);
  const fwdY = Math.sin(headingRad);
  const rightX = -fwdY;
  const rightY = fwdX;

  // Generate ideal relative (lateral, depth) slots per tactical formation
  const idealLocal: Array<{ lat: number; dep: number }> = [];
  if (formation === 'line') {
    const perRow = Math.min(count, Math.max(4, Math.ceil(count * 0.6)));
    for (let i = 0; i < count; i++) {
      const rowIdx = Math.floor(i / perRow);
      const colInRow = i % perRow;
      const itemsInRow = Math.min(perRow, count - rowIdx * perRow);
      const lat = (colInRow - (itemsInRow - 1) * 0.5) * 1.65;
      const dep = -rowIdx * 1.65;
      idealLocal.push({ lat, dep });
    }
  } else if (formation === 'wedge') {
    idealLocal.push({ lat: 0, dep: 0 });
    for (let i = 1; i < count; i++) {
      const rank = Math.ceil(i / 2);
      const side = i % 2 === 1 ? -1 : 1;
      idealLocal.push({ lat: side * rank * 1.45, dep: -rank * 1.35 });
    }
  } else if (formation === 'spread') {
    const cols = Math.ceil(Math.sqrt(count));
    for (let i = 0; i < count; i++) {
      const r = Math.floor(i / cols);
      const c = i % cols;
      const lat = (c - (cols - 1) * 0.5) * 2.55;
      const dep = (r - (Math.ceil(count / cols) - 1) * 0.5) * 2.55;
      idealLocal.push({ lat, dep });
    }
  } else {
    // Box / Defensive Square
    const cols = Math.ceil(Math.sqrt(count));
    const rows = Math.ceil(count / cols);
    for (let i = 0; i < count; i++) {
      const r = Math.floor(i / cols);
      const c = i % cols;
      const lat = (c - (cols - 1) * 0.5) * 1.5;
      const dep = (r - (rows - 1) * 0.5) * 1.5;
      idealLocal.push({ lat, dep });
    }
  }

  const chosen: TileCoord[] = [];
  const used = new Set<string>();

  for (const slot of idealLocal) {
    const rawCol = Math.round(baseTarget.col + rightX * slot.lat + fwdX * slot.dep);
    const rawRow = Math.round(baseTarget.row + rightY * slot.lat + fwdY * slot.dep);
    const clampedCol = Math.max(1, Math.min(map.cols - 2, rawCol));
    const clampedRow = Math.max(1, Math.min(map.rows - 2, rawRow));
    const key = `${clampedCol},${clampedRow}`;

    const tile = getTileAt(map, clampedCol, clampedRow);
    if (!used.has(key) && tile && (ignoreWalkability || isTilePassableForTeam(tile, team))) {
      used.add(key);
      chosen.push({ col: clampedCol, row: clampedRow });
    }
  }

  // Fill any blocked slots cleanly using concentric spiral fallback
  const maxRadius = Math.max(4, Math.ceil(Math.sqrt(count)) + 3);
  for (let radius = 0; radius <= maxRadius && chosen.length < count; radius++) {
    for (let dr = -radius; dr <= radius && chosen.length < count; dr++) {
      for (let dc = -radius; dc <= radius && chosen.length < count; dc++) {
        if (radius > 0 && Math.abs(dc) !== radius && Math.abs(dr) !== radius) continue;
        const c = baseTarget.col + dc;
        const r = baseTarget.row + dr;
        const key = `${c},${r}`;
        if (used.has(key)) continue;
        if (c < 1 || r < 1 || c >= map.cols - 1 || r >= map.rows - 1) continue;
        const tile = getTileAt(map, c, r);
        if (!tile) continue;
        if (!ignoreWalkability && !isTilePassableForTeam(tile, team)) continue;
        used.add(key);
        chosen.push({ col: c, row: r });
      }
    }
  }

  while (chosen.length < count) {
    chosen.push(baseTarget);
  }

  return chosen;
}
