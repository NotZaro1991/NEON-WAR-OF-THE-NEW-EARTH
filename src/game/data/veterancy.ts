import { VeterancyRank } from '../simulation/types';

export interface VeterancyTierConfig {
  rank: VeterancyRank;
  minKills: number;
  damageMultiplier: number;
  armorBonus: number;
  maxHpMultiplier: number;
  regenPerSec: number;
  labelTh: string;
  badgeGlyph: string;
  colorHex: string;
  colorNum: number;
}

export const VETERANCY_TIERS: Record<VeterancyRank, VeterancyTierConfig> = {
  [VeterancyRank.Rookie]: {
    rank: VeterancyRank.Rookie,
    minKills: 0,
    damageMultiplier: 1.0,
    armorBonus: 0,
    maxHpMultiplier: 1.0,
    regenPerSec: 0,
    labelTh: 'กำลังพลปกติ',
    badgeGlyph: '',
    colorHex: '#94a3b8',
    colorNum: 0x94a3b8,
  },
  [VeterancyRank.Veteran]: {
    rank: VeterancyRank.Veteran,
    minKills: 2,
    damageMultiplier: 1.18,
    armorBonus: 6,
    maxHpMultiplier: 1.1,
    regenPerSec: 0,
    labelTh: 'ทหารผ่านศึก',
    badgeGlyph: '★',
    colorHex: '#38bdf8',
    colorNum: 0x38bdf8,
  },
  [VeterancyRank.Elite]: {
    rank: VeterancyRank.Elite,
    minKills: 4,
    damageMultiplier: 1.35,
    armorBonus: 12,
    maxHpMultiplier: 1.2,
    regenPerSec: 3,
    labelTh: 'ชั้นยอด',
    badgeGlyph: '★★',
    colorHex: '#fbbf24',
    colorNum: 0xfbbf24,
  },
  [VeterancyRank.Heroic]: {
    rank: VeterancyRank.Heroic,
    minKills: 7,
    damageMultiplier: 1.55,
    armorBonus: 18,
    maxHpMultiplier: 1.3,
    regenPerSec: 6,
    labelTh: 'วีรบุรุษสมรภูมิ',
    badgeGlyph: '★★★',
    colorHex: '#f43f5e',
    colorNum: 0xf43f5e,
  },
};

export function getVeterancyRankForKills(kills: number): VeterancyRank {
  if (kills >= VETERANCY_TIERS[VeterancyRank.Heroic].minKills) return VeterancyRank.Heroic;
  if (kills >= VETERANCY_TIERS[VeterancyRank.Elite].minKills) return VeterancyRank.Elite;
  if (kills >= VETERANCY_TIERS[VeterancyRank.Veteran].minKills) return VeterancyRank.Veteran;
  return VeterancyRank.Rookie;
}

export function getNextVeterancyKills(rank: VeterancyRank): number | null {
  if (rank === VeterancyRank.Rookie) return VETERANCY_TIERS[VeterancyRank.Veteran].minKills;
  if (rank === VeterancyRank.Veteran) return VETERANCY_TIERS[VeterancyRank.Elite].minKills;
  if (rank === VeterancyRank.Elite) return VETERANCY_TIERS[VeterancyRank.Heroic].minKills;
  return null;
}
