export enum FactionId {
  NovaAlliance = 'nova_alliance',
  IronLegion = 'iron_legion',
  PhantomOrder = 'phantom_order',
  CrystalSyndicate = 'crystal_syndicate',
}

export interface FactionBonuses {
  hpMultiplier: number;
  shieldMultiplier: number;
  damageMultiplier: number;
  speedMultiplier: number;
  fireRateMultiplier: number;
  armorBonus: number;
  harvestMultiplier: number;
  regenPerSecond: number;
  visionBonus: number;
  rangeBonus: number;
}

export interface FactionDefinition {
  id: FactionId;
  codeNumber: string;
  name: string;
  englishName: string;
  shortCode: string;
  tagline: string;
  doctrineTh: string;
  weaponsSummaryTh: string;
  paletteLabelTh: string;
  primaryHex: string;
  secondaryHex: string;
  accentHex: string;
  primaryColor: number;
  secondaryColor: number;
  accentColor: number;
  hullTint: number;
  bonusSummary: string;
  apexUnitName: string;
  bonuses: FactionBonuses;
}

export const FACTIONS: Record<FactionId, FactionDefinition> = {
  [FactionId.NovaAlliance]: {
    id: FactionId.NovaAlliance,
    codeNumber: '01',
    name: 'กองทัพนีโอคอร์ปส',
    englishName: 'กองทัพนีโอคอร์ปส · เทคโนโลยีและความแม่นยำ',
    shortCode: 'นีโอ',
    tagline: 'เทคโนโลยีสูง ยิงแม่นยำเหนือชั้น — พลาสมา เรลกัน และเลเซอร์',
    doctrineTh: 'รถถังอัจฉริยะ หุ่นยนต์รบ และโดรนพิฆาตความแม่นยำสูง',
    weaponsSummaryTh: 'ปืนพลาสมา · ปืนเรลกัน · ปืนเลเซอร์',
    paletteLabelTh: 'ฟ้าไซอัน / ขาวไทเทเนียม / น้ำเงิน',
    primaryHex: '#22d3ee',
    secondaryHex: '#e2e8f0',
    accentHex: '#38bdf8',
    primaryColor: 0x22d3ee,
    secondaryColor: 0xe2e8f0,
    accentColor: 0x38bdf8,
    hullTint: 0x223044,
    bonusSummary: 'โล่พลังงาน +25% · ยิงแม่นยำเร็วขึ้น +12% · ระยะมองเห็น +1.5',
    apexUnitName: 'เรือบรรทุกอากาศยาน ฮอไรซอน · เลเวียธาน',
    bonuses: {
      hpMultiplier: 1.02,
      shieldMultiplier: 1.25,
      damageMultiplier: 1.06,
      speedMultiplier: 1.04,
      fireRateMultiplier: 1.12,
      armorBonus: 2,
      harvestMultiplier: 1.05,
      regenPerSecond: 1.0,
      visionBonus: 1.5,
      rangeBonus: 0.4,
    },
  },
  [FactionId.IronLegion]: {
    id: FactionId.IronLegion,
    codeNumber: '02',
    name: 'จักรวรรดิเหล็กไหล',
    englishName: 'จักรวรรดิเหล็กไหล · เกราะหนักและอำนาจการยิง',
    shortCode: 'เหล็ก',
    tagline: 'เกราะหนาและพลังทำลายล้างสูงสุด — ปืนใหญ่หนัก จรวด และปืนกลหนัก',
    doctrineTh: 'รถถังหนัก ปืนใหญ่พิสัยไกล และหุ่นรบขนาดมหึมา',
    weaponsSummaryTh: 'ปืนใหญ่หนัก · ปืนกลหนัก · จรวดถล่มฐาน',
    paletteLabelTh: 'แดงชาด / ดำแกรไฟต์ / เหล็กกล้า',
    primaryHex: '#ef4444',
    secondaryHex: '#18181b',
    accentHex: '#94a3b8',
    primaryColor: 0xef4444,
    secondaryColor: 0x94a3b8,
    accentColor: 0xf59e0b,
    hullTint: 0x26262c,
    bonusSummary: 'พลังชีวิต +22% · พลังโจมตี +16% · เกราะเหล็ก +10',
    apexUnitName: 'ป้อมปราการเหล็ก · เดรดนอท',
    bonuses: {
      hpMultiplier: 1.22,
      shieldMultiplier: 0.9,
      damageMultiplier: 1.16,
      speedMultiplier: 0.96,
      fireRateMultiplier: 1.02,
      armorBonus: 10,
      harvestMultiplier: 1.0,
      regenPerSecond: 1.5,
      visionBonus: 0.5,
      rangeBonus: 0.15,
    },
  },
  [FactionId.PhantomOrder]: {
    id: FactionId.PhantomOrder,
    codeNumber: '03',
    name: 'สมาพันธ์เงาสุญญากาศ',
    englishName: 'สมาพันธ์เงาสุญญากาศ · ล่องหนและสงครามอิเล็กทรอนิกส์',
    shortCode: 'เงา',
    tagline: 'ล่องหน ก่อกวนระบบอิเล็กทรอนิกส์ และเคลื่อนที่รวดเร็วปานสายฟ้า',
    doctrineTh: 'ยานพรางตัว โดรนฝูง และหน่วยลอบโจมตีคลื่น EMP',
    weaponsSummaryTh: 'คลื่น EMP · มิสไซล์นำวิถี · ปืนคลื่นก่อกวน',
    paletteLabelTh: 'ม่วงนีออน / ดำออบซิเดียน / ดาร์กโครม',
    primaryHex: '#a855f7',
    secondaryHex: '#141024',
    accentHex: '#64748b',
    primaryColor: 0xa855f7,
    secondaryColor: 0x64748b,
    accentColor: 0xc084fc,
    hullTint: 0x1a162b,
    bonusSummary: 'ความเร็ว +20% · อัตรายิง +10% · พรางตัวและก่อกวน EMP',
    apexUnitName: 'เรือธงเงามืด แชโดว์อาร์ก · ดาร์กเลเวียธาน',
    bonuses: {
      hpMultiplier: 0.96,
      shieldMultiplier: 1.15,
      damageMultiplier: 1.08,
      speedMultiplier: 1.2,
      fireRateMultiplier: 1.1,
      armorBonus: 1,
      harvestMultiplier: 1.05,
      regenPerSecond: 1.2,
      visionBonus: 2.0,
      rangeBonus: 0.25,
    },
  },
  [FactionId.CrystalSyndicate]: {
    id: FactionId.CrystalSyndicate,
    codeNumber: '04',
    name: 'สหพันธ์ไททันคริสตัล',
    englishName: 'สหพันธ์ไททันคริสตัล · จักรกลอัตโนมัติและอาวุธควอนตัม',
    shortCode: 'ไททัน',
    tagline: 'ระบบปัญญาประดิษฐ์อัตโนมัติและอาวุธทดลองควอนตัม — เหนือขีดจำกัดสมรภูมิ',
    doctrineTh: 'ยานรบอัตโนมัติ หุ่นยนต์ไททัน และกองเรือควอนตัม',
    weaponsSummaryTh: 'ปืนใหญ่อนุภาค · อาวุธควอนตัม',
    paletteLabelTh: 'เขียวมรกต / ทองไทเทเนียม / เงิน',
    primaryHex: '#22c55e',
    secondaryHex: '#facc15',
    accentHex: '#cbd5e1',
    primaryColor: 0x22c55e,
    secondaryColor: 0xfacc15,
    accentColor: 0x4ade80,
    hullTint: 0x1e2e2a,
    bonusSummary: 'เก็บทรัพยากร +22% · ฟื้นเลือดอัตโนมัติ +3/วิ · ดาเมจควอนตัม +12%',
    apexUnitName: 'เรือบรรทุกอากาศยาน เจเนซิส · เวิลด์เบรกเกอร์',
    bonuses: {
      hpMultiplier: 1.08,
      shieldMultiplier: 1.18,
      damageMultiplier: 1.12,
      speedMultiplier: 1.04,
      fireRateMultiplier: 1.05,
      armorBonus: 4,
      harvestMultiplier: 1.22,
      regenPerSecond: 3.0,
      visionBonus: 1.2,
      rangeBonus: 0.3,
    },
  },
};

export const FACTION_LIST: FactionDefinition[] = [
  FACTIONS[FactionId.NovaAlliance],
  FACTIONS[FactionId.IronLegion],
  FACTIONS[FactionId.PhantomOrder],
  FACTIONS[FactionId.CrystalSyndicate],
];
