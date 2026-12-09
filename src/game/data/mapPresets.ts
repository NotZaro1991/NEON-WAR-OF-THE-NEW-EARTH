export enum MapSizeId {
  Small = 'small',
  Medium = 'medium',
  Large = 'large',
  Epic = 'epic',
}

export interface MapSizeConfig {
  id: MapSizeId;
  nameTh: string;
  sizeLabel: string;
  styleTh: string;
  cols: number;
  rows: number;
  recommendedMaxTeams: number;
  crystalFieldCount: number;
  obstacleClusters: number;
}

/**
 * Extensible map size registry supporting 128x128 up to 512x512 grids (2x expanded battlefield).
 */
export const MAP_SIZES: Record<MapSizeId, MapSizeConfig> = {
  [MapSizeId.Small]: {
    id: MapSizeId.Small,
    nameTh: 'เล็ก',
    sizeLabel: '128 × 128',
    styleTh: 'เล่นเร็ว (ขยาย 2×)',
    cols: 128,
    rows: 128,
    recommendedMaxTeams: 6,
    crystalFieldCount: 20,
    obstacleClusters: 28,
  },
  [MapSizeId.Medium]: {
    id: MapSizeId.Medium,
    nameTh: 'กลาง',
    sizeLabel: '256 × 256',
    styleTh: 'มาตรฐาน (ขยาย 2×)',
    cols: 256,
    rows: 256,
    recommendedMaxTeams: 10,
    crystalFieldCount: 40,
    obstacleClusters: 58,
  },
  [MapSizeId.Large]: {
    id: MapSizeId.Large,
    nameTh: 'ใหญ่',
    sizeLabel: '384 × 384',
    styleTh: 'สงครามขนาดใหญ่ (ขยาย 2×)',
    cols: 384,
    rows: 384,
    recommendedMaxTeams: 14,
    crystalFieldCount: 62,
    obstacleClusters: 96,
  },
  [MapSizeId.Epic]: {
    id: MapSizeId.Epic,
    nameTh: 'มหากาพย์',
    sizeLabel: '512 × 512',
    styleTh: 'สงครามหลายฐาน (ขยาย 2×)',
    cols: 512,
    rows: 512,
    recommendedMaxTeams: 16,
    crystalFieldCount: 88,
    obstacleClusters: 140,
  },
};

export const MAP_SIZE_LIST: MapSizeConfig[] = [
  MAP_SIZES[MapSizeId.Small],
  MAP_SIZES[MapSizeId.Medium],
  MAP_SIZES[MapSizeId.Large],
  MAP_SIZES[MapSizeId.Epic],
];

/**
 * 16 high-contrast cyberpunk neon team colors supporting up to 16 simultaneous teams.
 */
export const TEAM_PALETTE: ReadonlyArray<{
  hex: string;
  num: number;
  nameTh: string;
  colorNameTh: string;
}> = [
  { hex: '#22D3EE', num: 0x22d3ee, nameTh: 'ทีม 1 (ผู้เล่น)', colorNameTh: 'ฟ้าไซเบอร์' },
  { hex: '#F43F5E', num: 0xf43f5e, nameTh: 'ทีม 2 (แดงคริมสัน)', colorNameTh: 'แดงคริมสัน' },
  { hex: '#39FF88', num: 0x39ff88, nameTh: 'ทีม 3 (เขียวนีออน)', colorNameTh: 'เขียวนีออน' },
  { hex: '#A855F7', num: 0xa855f7, nameTh: 'ทีม 4 (ม่วงพลาสมา)', colorNameTh: 'ม่วงพลาสมา' },
  { hex: '#F59E0B', num: 0xf59e0b, nameTh: 'ทีม 5 (อำพันทอง)', colorNameTh: 'ทองอำพัน' },
  { hex: '#3B82F6', num: 0x3b82f6, nameTh: 'ทีม 6 (น้ำเงินโคบอลต์)', colorNameTh: 'น้ำเงินโคบอลต์' },
  { hex: '#EC4899', num: 0xec4899, nameTh: 'ทีม 7 (ชมพูไซเบอร์)', colorNameTh: 'ชมพูไซเบอร์' },
  { hex: '#14B8A6', num: 0x14b8a6, nameTh: 'ทีม 8 (เทอร์ควอยซ์)', colorNameTh: 'เทอร์ควอยซ์' },
  { hex: '#EF4444', num: 0xef4444, nameTh: 'ทีม 9 (เพลิงสการ์เล็ต)', colorNameTh: 'เพลิงสการ์เล็ต' },
  { hex: '#84CC16', num: 0x84cc16, nameTh: 'ทีม 10 (ไลม์ท็อกซิก)', colorNameTh: 'ไลม์ท็อกซิก' },
  { hex: '#6366F1', num: 0x6366f1, nameTh: 'ทีม 11 (ครามออร์บิทัล)', colorNameTh: 'ครามออร์บิทัล' },
  { hex: '#FB923C', num: 0xfb923c, nameTh: 'ทีม 12 (ส้มเทอร์มอล)', colorNameTh: 'ส้มเทอร์มอล' },
  { hex: '#06B6D4', num: 0x06b6d4, nameTh: 'ทีม 13 (ฟ้าอาร์กติก)', colorNameTh: 'ฟ้าอาร์กติก' },
  { hex: '#D946EF', num: 0xd946ef, nameTh: 'ทีม 14 (ฟิวเซีย)', colorNameTh: 'ฟิวเซีย' },
  { hex: '#EAB308', num: 0xeab308, nameTh: 'ทีม 15 (เหลืองโวลต์)', colorNameTh: 'เหลืองโวลต์' },
  { hex: '#F8FAFC', num: 0xf8fafc, nameTh: 'ทีม 16 (เงินไทเทเนียม)', colorNameTh: 'เงินไทเทเนียม' },
];

export const MAX_TEAMS = 16;
export const MIN_TEAMS = 2;
