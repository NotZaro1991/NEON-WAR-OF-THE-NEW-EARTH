import React, { useEffect, useRef, useState } from 'react';
import { BIOME_PHOTO_ASSETS, loadBiomePhotoImage } from '../game/data/biomePhotoAssets';
import { BIOMES } from '../game/data/biomes';
import {
  BattlefieldMap,
  BuildingState,
  CameraViewport,
  FogVisibility,
  PLAYER_TEAM,
  TeamInfo,
  TileType,
  UnitState,
} from '../game/simulation/types';

export interface MinimapMarker {
  id: string;
  col: number;
  row: number;
  kind: 'ping' | 'clash';
  createdAtMs: number;
}

interface TacticalMinimapProps {
  map: BattlefieldMap;
  fogGrid: Uint8Array;
  fogVersion: number;
  units: UnitState[];
  buildings: BuildingState[];
  teams: TeamInfo[];
  viewport: CameraViewport | null;
  widthPx?: number;
  heightPx?: number;
  pingMode?: boolean;
  markers?: MinimapMarker[];
  onNavigateTile: (col: number, row: number) => void;
  onPingTile?: (col: number, row: number) => void;
}

function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.replace('#', ''), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export const TacticalMinimap: React.FC<TacticalMinimapProps> = React.memo(({
  map,
  fogGrid,
  fogVersion,
  units,
  buildings,
  teams,
  viewport,
  widthPx = 228,
  heightPx = 172,
  pingMode = false,
  markers = [],
  onNavigateTile,
  onPingTile,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const offscreenRef = useRef<HTMLCanvasElement | null>(null);
  const imgDataRef = useRef<ImageData | null>(null);
  const photoRef = useRef<HTMLImageElement | null>(null);
  const draggingRef = useRef(false);
  const [photoTick, setPhotoTick] = useState(0);
  const [terrainCacheTick, setTerrainCacheTick] = useState(0);

  // Load real satellite aerial photograph for the active biome
  useEffect(() => {
    let active = true;
    photoRef.current = null;
    loadBiomePhotoImage(map.biomeId)
      .then((img) => {
        if (!active) return;
        photoRef.current = img;
        setPhotoTick((t) => t + 1);
      })
      .catch(() => {
        // Fallback to solid biome colors cleanly
      });
    return () => {
      active = false;
    };
  }, [map.biomeId]);

  // Expensive Terrain + Fog-of-War rasterization runs ONLY when map, fogVersion, or satellite photo changes
  useEffect(() => {
    const { cols, rows } = map;
    if (!offscreenRef.current) {
      offscreenRef.current = document.createElement('canvas');
    }
    const off = offscreenRef.current;
    if (off.width !== cols || off.height !== rows) {
      off.width = cols;
      off.height = rows;
      imgDataRef.current = null;
    }
    const offCtx = off.getContext('2d');
    if (!offCtx) return;

    if (!imgDataRef.current || imgDataRef.current.width !== cols || imgDataRef.current.height !== rows) {
      imgDataRef.current = offCtx.createImageData(cols, rows);
    }
    const imgData = imgDataRef.current;
    const data = imgData.data;
    const biome = BIOMES[map.biomeId];
    const hasPhoto = Boolean(photoRef.current);

    const cGround = hexToRgb(biome.groundHex);
    const cAsh = hexToRgb(biome.ashHex);
    const cRoad = hexToRgb(biome.roadHex);
    const cPad = hexToRgb(biome.padHex);
    const cRidge = hexToRgb(biome.ridgeHex);
    const cChasm = hexToRgb(biome.chasmHex);
    const cCrystal = hexToRgb(biome.crystalHex);
    const cRiver: [number, number, number] =
      biome.surfaceType === 'toxic'
        ? [67, 230, 139]
        : biome.surfaceType === 'cavern'
          ? [255, 66, 90]
          : biome.surfaceType === 'snow'
            ? [53, 191, 255]
            : [18, 118, 178];

    const total = cols * rows;
    for (let i = 0; i < total; i++) {
      const fog = fogGrid[i] ?? FogVisibility.Unexplored;
      const p = i * 4;
      if (fog === FogVisibility.Unexplored) {
        data[p] = 8;
        data[p + 1] = 18;
        data[p + 2] = 31;
        data[p + 3] = 255;
        continue;
      }

      const tile = map.tiles[i];
      if (hasPhoto && (tile.type === TileType.Basalt || tile.type === TileType.Ash)) {
        if (fog === FogVisibility.Visible) {
          data[p] = 0;
          data[p + 1] = 0;
          data[p + 2] = 0;
          data[p + 3] = tile.type === TileType.Ash ? 32 : 0;
        } else {
          data[p] = 8;
          data[p + 1] = 18;
          data[p + 2] = 31;
          data[p + 3] = 148;
        }
        continue;
      }

      let rgb = cGround;
      let alpha = 255;
      if (tile.type === TileType.Ash) rgb = cAsh;
      else if (tile.type === TileType.Road) {
        rgb = cRoad;
        alpha = hasPhoto ? 180 : 255;
      } else if (tile.type === TileType.OutpostPad) {
        rgb = cPad;
        alpha = hasPhoto ? 200 : 255;
      } else if (tile.type === TileType.Ridge) {
        rgb = cRidge;
        alpha = hasPhoto ? 175 : 255;
      } else if (tile.type === TileType.Chasm) {
        rgb = cChasm;
        alpha = 235;
      } else if (tile.type === TileType.River) {
        rgb = cRiver;
        alpha = 220;
      } else if (tile.type === TileType.Lava) {
        rgb = [255, 86, 26];
        alpha = 240;
      } else if (tile.type === TileType.Crater) {
        rgb = [42, 36, 32];
        alpha = hasPhoto ? 135 : 220;
      } else if (tile.type === TileType.Crystal) {
        rgb = cCrystal;
        alpha = 225;
      }

      const shade = fog === FogVisibility.Visible ? 1.12 : 0.48;
      data[p] = Math.min(255, Math.round(rgb[0] * shade));
      data[p + 1] = Math.min(255, Math.round(rgb[1] * shade));
      data[p + 2] = Math.min(255, Math.round(rgb[2] * shade));
      data[p + 3] = alpha;
    }

    offCtx.putImageData(imgData, 0, 0);
    setTerrainCacheTick((t) => t + 1);
  }, [map, fogGrid, fogVersion, photoTick]);

  // Lightweight dynamic overlay pass (blits cached terrain/fog + draws buildings, units, markers, camera box)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { cols, rows } = map;
    const photoAsset = BIOME_PHOTO_ASSETS[map.biomeId];

    // 1. Satellite backdrop
    ctx.clearRect(0, 0, widthPx, heightPx);
    if (photoRef.current) {
      ctx.save();
      if (photoAsset.previewCssFilter) {
        ctx.filter = photoAsset.previewCssFilter;
      }
      ctx.imageSmoothingEnabled = true;
      const halfW = widthPx * 0.5;
      const halfH = heightPx * 0.5;
      ctx.drawImage(photoRef.current, 0, 0, halfW, halfH);
      ctx.drawImage(photoRef.current, halfW, 0, halfW, halfH);
      ctx.drawImage(photoRef.current, 0, halfH, halfW, halfH);
      ctx.drawImage(photoRef.current, halfW, halfH, halfW, halfH);
      ctx.restore();
    }

    // 2. Blit cached Terrain + Fog of War layer
    if (offscreenRef.current) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(offscreenRef.current, 0, 0, widthPx, heightPx);
    }

    const scaleX = widthPx / cols;
    const scaleY = heightPx / rows;

    // 3. Buildings (player + explored enemies)
    for (const b of buildings) {
      const idx = Math.floor(b.row) * cols + Math.floor(b.col);
      if (b.team !== PLAYER_TEAM && (fogGrid[idx] ?? 0) < FogVisibility.Explored) continue;
      const color = b.team === PLAYER_TEAM ? '#43E68B' : (teams[b.team]?.colorHex ?? '#FF425A');
      ctx.fillStyle = color;
      ctx.fillRect(
        b.col * scaleX - 1,
        b.row * scaleY - 1,
        Math.max(3.5, b.widthTiles * scaleX + 1.5),
        Math.max(3.5, b.heightTiles * scaleY + 1.5),
      );
    }

    // 4. Units (batched single-canvas pass for high performance at large armies)
    for (const u of units) {
      const c = Math.max(0, Math.min(cols - 1, Math.round(u.col)));
      const r = Math.max(0, Math.min(rows - 1, Math.round(u.row)));
      if (u.team !== PLAYER_TEAM && (fogGrid[r * cols + c] ?? 0) !== FogVisibility.Visible) {
        continue;
      }
      ctx.fillStyle = u.selected
        ? '#FFFFFF'
        : u.team === PLAYER_TEAM
          ? '#43E68B'
          : (teams[u.team]?.colorHex ?? '#FF425A');
      ctx.fillRect(u.col * scaleX - 1.5, u.row * scaleY - 1.5, 3, 3);
    }

    // 5. Clash & Ping Markers
    const now = Date.now();
    for (const m of markers) {
      const age = (now - m.createdAtMs) / 1000;
      if (age > 4.5) continue;
      const mx = m.col * scaleX;
      const my = m.row * scaleY;
      const progress = (age % 1.2) / 1.2;
      const radius = 3 + progress * 11;
      ctx.save();
      ctx.strokeStyle = m.kind === 'ping' ? '#00F0FF' : '#FF425A';
      ctx.lineWidth = 1.8;
      ctx.globalAlpha = Math.max(0.15, 1 - progress);
      ctx.beginPath();
      ctx.arc(mx, my, radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = m.kind === 'ping' ? '#FFC247' : '#FF425A';
      ctx.globalAlpha = 0.95;
      ctx.beginPath();
      ctx.arc(mx, my, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 6. Camera viewport trapezoid/box
    if (viewport) {
      const rx = (viewport.centerCol - viewport.halfWidthTiles) * scaleX;
      const ry = (viewport.centerRow - viewport.halfHeightTiles) * scaleY;
      const rw = viewport.halfWidthTiles * 2 * scaleX;
      const rh = viewport.halfHeightTiles * 2 * scaleY;
      ctx.strokeStyle = '#00F0FF';
      ctx.lineWidth = 1.6;
      ctx.strokeRect(rx, ry, Math.max(12, rw), Math.max(9, rh));
    }
  }, [map, fogGrid, units, buildings, teams, viewport, widthPx, heightPx, markers, photoTick, terrainCacheTick]);

  const coordsFromEvent = (e: React.PointerEvent<HTMLCanvasElement>): [number, number] => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const ny = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    return [nx * map.cols, ny * map.rows];
  };

  return (
    <div className="relative overflow-hidden rounded-xs border border-[#35BFFF]/45 bg-[#08121F]">
      <canvas
        ref={canvasRef}
        width={widthPx}
        height={heightPx}
        onPointerDown={(e) => {
          const [col, row] = coordsFromEvent(e);
          if ((pingMode || e.altKey) && onPingTile) {
            onPingTile(col, row);
            return;
          }
          draggingRef.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          onNavigateTile(col, row);
        }}
        onPointerMove={(e) => {
          if (draggingRef.current) {
            const [col, row] = coordsFromEvent(e);
            onNavigateTile(col, row);
          }
        }}
        onPointerUp={() => {
          draggingRef.current = false;
        }}
        style={{ width: widthPx, height: heightPx }}
        className={`block ${pingMode ? 'cursor-pointer' : 'cursor-crosshair'}`}
      />
      <div className="pointer-events-none absolute bottom-1 left-1.5 rounded-xs bg-[#08121F]/85 px-1.5 py-0.5 font-display text-[11px] font-semibold tracking-wider text-[#00F0FF]">
        RADAR {map.cols}×{map.rows}
      </div>
    </div>
  );
});
