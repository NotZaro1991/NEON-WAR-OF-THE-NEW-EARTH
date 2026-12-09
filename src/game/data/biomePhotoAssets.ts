import { BiomeId } from './biomes';
import snowMapImg from '../../assets/images/map_terrain_snow_1796460190622.jpg';
import earthMapImg from '../../assets/images/map_terrain_earth_1796460191726.jpg';
import sandMapImg from '../../assets/images/map_terrain_sand_1796460193552.jpg';
import neonCityMapImg from '../../assets/images/map_terrain_neon_city_1796460192962.jpg';
import industrialMapImg from '../../assets/images/map_terrain_industrial_1796460195297.jpg';
import toxicBasaltMapImg from '../../assets/images/map_terrain_toxic_basalt_1796460195471.jpg';

export type PhotoGradeVariant = 'direct' | 'cavern_magma' | 'lunar_regolith';

export interface BiomePhotoAsset {
  url: string;
  variant: PhotoGradeVariant;
  /** World tiles covered per 1x1 mirrored photographic repeat */
  repeatTiles: number;
  /** Sobel normal map depth derived from real photo luminance */
  bumpStrength: number;
  /** Subtle CSS filter for UI preview thumbnails (used for underground thermal magma & lunar variants) */
  previewCssFilter?: string;
}

export const BIOME_PHOTO_ASSETS: Record<BiomeId, BiomePhotoAsset> = {
  [BiomeId.LunarRegolith]: {
    url: earthMapImg,
    variant: 'lunar_regolith',
    repeatTiles: 14,
    bumpStrength: 4.5,
    previewCssFilter: 'saturate(0.16) brightness(1.06) contrast(1.24)',
  },
  [BiomeId.FrozenSector]: {
    url: snowMapImg,
    variant: 'direct',
    repeatTiles: 16,
    bumpStrength: 2.6,
  },
  [BiomeId.EarthBadlands]: {
    url: earthMapImg,
    variant: 'direct',
    repeatTiles: 15,
    bumpStrength: 3.4,
  },
  [BiomeId.DesertWasteland]: {
    url: sandMapImg,
    variant: 'direct',
    repeatTiles: 16,
    bumpStrength: 3.2,
  },
  [BiomeId.NeonCity]: {
    url: neonCityMapImg,
    variant: 'direct',
    repeatTiles: 12,
    bumpStrength: 2.4,
  },
  [BiomeId.IndustrialZone]: {
    url: industrialMapImg,
    variant: 'direct',
    repeatTiles: 12,
    bumpStrength: 2.8,
  },
  [BiomeId.ToxicZone]: {
    url: toxicBasaltMapImg,
    variant: 'direct',
    repeatTiles: 15,
    bumpStrength: 3.6,
  },
  [BiomeId.UndergroundBase]: {
    url: toxicBasaltMapImg,
    variant: 'cavern_magma',
    repeatTiles: 14,
    bumpStrength: 3.5,
    previewCssFilter: 'hue-rotate(190deg) saturate(1.25) brightness(0.85)',
  },
};

const imageCache = new Map<string, Promise<HTMLImageElement>>();

export function loadBiomePhotoImage(biomeId: BiomeId): Promise<HTMLImageElement> {
  const asset = BIOME_PHOTO_ASSETS[biomeId];
  const cached = imageCache.get(asset.url);
  if (cached) return cached;

  const promise = new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = asset.url;
  });

  imageCache.set(asset.url, promise);
  return promise;
}
