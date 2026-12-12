import { FactionId } from './factions';
import { BuildingTypeId } from './buildingTemplates';

export type TacticalActionKind = 'nuclear' | 'special_ability' | 'map_control';

export type SpecialAbilityEffectId =
  | 'airstrike'
  | 'base_shield'
  | 'siege_barrage'
  | 'drop_reinforcements'
  | 'emp_shockwave'
  | 'phantom_strike'
  | 'energy_cannon'
  | 'sanctuary_forcefield'
  | 'radar_sweep'
  | 'quantum_deep_scan'
  | 'satellite_reveal'
  | 'ecm_jamming';

export interface NuclearWeaponSpec {
  factionId: FactionId;
  buildingTypeId: BuildingTypeId;
  id: string;
  nameTh: string;
  subtitleTh: string;
  descriptionTh: string;
  chargeSeconds: number;
  quantumCoreCost: number;
  nuclearCrystalCost: number;
  blastRadius: number;
  damage: number;
  buildingDamageMultiplier: number;
  empDurationSec: number;
  revealDurationSec: number;
  accentColorNum: number;
  accentHex: string;
}

export interface TacticalAbilitySpec {
  id: string;
  effectId: SpecialAbilityEffectId;
  kind: 'special_ability' | 'map_control';
  factionOnly?: FactionId;
  requiredBuilding: BuildingTypeId;
  nameTh: string;
  shortNameTh: string;
  descriptionTh: string;
  requiresTarget: boolean;
  radius: number;
  cooldownSeconds: number;
  durationSeconds: number;
  quantumCoreCost: number;
  nuclearCrystalCost: number;
  accentHex: string;
  accentColorNum: number;
  hotkey?: string;
}

export interface MapControlUpgradeSpec {
  level: 1 | 2 | 3;
  dataCoreCost: number;
  visionBonus: number;
  abilityRadiusBonus: number;
  cooldownReductionPct: number;
  labelTh: string;
}

export const MAP_CONTROL_UPGRADE_TIERS: readonly MapControlUpgradeSpec[] = [
  {
    level: 1,
    dataCoreCost: 0,
    visionBonus: 0,
    abilityRadiusBonus: 0,
    cooldownReductionPct: 0,
    labelTh: 'ระดับ 1 (มาตรฐาน)',
  },
  {
    level: 2,
    dataCoreCost: 180,
    visionBonus: 4,
    abilityRadiusBonus: 3.5,
    cooldownReductionPct: 0.08,
    labelTh: 'ระดับ 2 (ขยายสัญญาณ)',
  },
  {
    level: 3,
    dataCoreCost: 340,
    visionBonus: 8,
    abilityRadiusBonus: 7.0,
    cooldownReductionPct: 0.15,
    labelTh: 'ระดับ 3 (ควอนตัมสูงสุด)',
  },
];

/**
 * 4 Faction-Specific Nuclear Command Centers & Warhead Doctrines.
 * Consumes Quantum Core + Nuclear Crystal on launch after 100% charge.
 */
export const FACTION_NUCLEAR_WEAPONS: Record<FactionId, NuclearWeaponSpec> = {
  [FactionId.NovaAlliance]: {
    factionId: FactionId.NovaAlliance,
    buildingTypeId: BuildingTypeId.NovaNuclearCommand,
    id: 'nuke_nova_fusion',
    nameTh: 'หัวรบฟิวชันวงโคจร (Orbital Fusion Nuke)',
    subtitleTh: 'NEO CORPS · ศูนย์ควบคุมนิวเคลียร์วงโคจร',
    descriptionTh:
      'ยิงหัวรบเทอร์โมนิวเคลียร์ฟิวชันความแม่นยำสูงจากวงโคจร ทำลายล้างพื้นที่เป้าหมายพร้อมเปิดเผยหมอกสงครามรอบจุดตก 18 วินาที',
    chargeSeconds: 360,
    quantumCoreCost: 38,
    nuclearCrystalCost: 150,
    blastRadius: 6.4,
    damage: 980,
    buildingDamageMultiplier: 1.25,
    empDurationSec: 3,
    revealDurationSec: 18,
    accentColorNum: 0x22d3ee,
    accentHex: '#22d3ee',
  },
  [FactionId.IronLegion]: {
    factionId: FactionId.IronLegion,
    buildingTypeId: BuildingTypeId.IronNuclearSilo,
    id: 'nuke_iron_tsar',
    nameTh: 'ขีปนาวุธนิวเคลียร์ซาร์ (Tsar Thermobaric ICBM)',
    subtitleTh: 'IRON REIGN · ไซโลขีปนาวุธนิวเคลียร์หนัก',
    descriptionTh:
      'ปล่อยขีปนาวุธนิวเคลียร์แรงอัดมหาศาล รัศมีทำลายกว้างที่สุดและโบนัสทำลายสิ่งปลูกสร้าง +50% กวาดล้างป้อมปราการทั้งแถบ',
    chargeSeconds: 420,
    quantumCoreCost: 45,
    nuclearCrystalCost: 175,
    blastRadius: 7.4,
    damage: 1120,
    buildingDamageMultiplier: 1.5,
    empDurationSec: 0,
    revealDurationSec: 12,
    accentColorNum: 0xff5a1f,
    accentHex: '#ff5a1f',
  },
  [FactionId.PhantomOrder]: {
    factionId: FactionId.PhantomOrder,
    buildingTypeId: BuildingTypeId.VoidSingularityVault,
    id: 'nuke_void_singularity',
    nameTh: 'หัวรบนิวเคลียร์หลุมดำ (Void Singularity Nuke)',
    subtitleTh: 'VOID SYNDICATE · วิหารนิวเคลียร์สุญญากาศ',
    descriptionTh:
      'จุดระเบิดหัวรบปฏิสสารสุญญากาศ ฉีกทำลายเกราะศัตรูพร้อมปล่อยคลื่น EMP แรงสูงปิดการทำงานยูนิตและป้อมปืนทั้งหมด 12 วินาที',
    chargeSeconds: 360,
    quantumCoreCost: 35,
    nuclearCrystalCost: 140,
    blastRadius: 6.2,
    damage: 880,
    buildingDamageMultiplier: 1.15,
    empDurationSec: 12,
    revealDurationSec: 14,
    accentColorNum: 0xa855f7,
    accentHex: '#a855f7',
  },
  [FactionId.CrystalSyndicate]: {
    factionId: FactionId.CrystalSyndicate,
    buildingTypeId: BuildingTypeId.TitanSolarNukeSpire,
    id: 'nuke_titan_quantum',
    nameTh: 'หัวรบนิวเคลียร์ควอนตัมลูกโซ่ (Quantum Cascade Nuke)',
    subtitleTh: 'TITAN FEDERATION · หอคอยนิวเคลียร์ควอนตัม',
    descriptionTh:
      'ยิงหัวรบนิวเคลียร์ควอนตัมมรกต 3 ระลอก ทำลายล้างเป้าหมายอย่างรุนแรงและฟื้นฟูโล่พลังงานให้ยูนิตฝ่ายเราใกล้จุดระเบิด',
    chargeSeconds: 390,
    quantumCoreCost: 42,
    nuclearCrystalCost: 165,
    blastRadius: 6.8,
    damage: 1020,
    buildingDamageMultiplier: 1.35,
    empDurationSec: 4,
    revealDurationSec: 15,
    accentColorNum: 0x22c55e,
    accentHex: '#22c55e',
  },
};

/**
 * Faction-Exclusive Special Abilities (2 per Faction = 8 unique skills)
 * + Universal Map Control Active Abilities (4 skills from Map Control buildings).
 */
export const TACTICAL_ABILITIES: readonly TacticalAbilitySpec[] = [
  // === NEO CORPS Special Abilities ===
  {
    id: 'ability_nova_airstrike',
    effectId: 'airstrike',
    kind: 'special_ability',
    factionOnly: FactionId.NovaAlliance,
    requiredBuilding: BuildingTypeId.NovaTacticalOps,
    nameTh: 'ฝูงบินโจมตีทางอากาศความเร็วเหนือเสียง',
    shortNameTh: 'โจมตีทางอากาศ',
    descriptionTh: 'เรียกฝูงบินขับไล่ NEO CORPS โฉบยิงขีปนาวุธพลาสมาถล่มพื้นที่เป้าหมาย',
    requiresTarget: true,
    radius: 4.5,
    cooldownSeconds: 300,
    durationSeconds: 3.5,
    quantumCoreCost: 14,
    nuclearCrystalCost: 55,
    accentHex: '#22d3ee',
    accentColorNum: 0x22d3ee,
    hotkey: 'F1',
  },
  {
    id: 'ability_nova_base_shield',
    effectId: 'base_shield',
    kind: 'special_ability',
    factionOnly: FactionId.NovaAlliance,
    requiredBuilding: BuildingTypeId.NovaTacticalOps,
    nameTh: 'ม่านพลังป้องกันฐานเอจิส',
    shortNameTh: 'โล่ป้องกันฐาน',
    descriptionTh: 'สร้างโดมโล่พลังงานครอบคลุมพื้นที่เป้าหมาย ฟื้นฟูเกราะ/โล่และลดความเสียหาย 65% นาน 14 วินาที',
    requiresTarget: true,
    radius: 6.0,
    cooldownSeconds: 330,
    durationSeconds: 14,
    quantumCoreCost: 16,
    nuclearCrystalCost: 50,
    accentHex: '#38bdf8',
    accentColorNum: 0x38bdf8,
    hotkey: 'F2',
  },

  // === IRON REIGN Special Abilities ===
  {
    id: 'ability_iron_siege_barrage',
    effectId: 'siege_barrage',
    kind: 'special_ability',
    factionOnly: FactionId.IronLegion,
    requiredBuilding: BuildingTypeId.IronSiegeCommand,
    nameTh: 'ระดมยิงปืนใหญ่หนักถล่มพื้นที่',
    shortNameTh: 'ปืนใหญ่ถล่ม',
    descriptionTh: 'ระดมยิงกระสุนปืนใหญ่เทอร์โมบาริก 8 นัดลงสู่เป้าหมาย ทำลายแนวป้องกันและกลุ่มรถถัง',
    requiresTarget: true,
    radius: 5.2,
    cooldownSeconds: 300,
    durationSeconds: 4,
    quantumCoreCost: 14,
    nuclearCrystalCost: 60,
    accentHex: '#ef4444',
    accentColorNum: 0xef4444,
    hotkey: 'F1',
  },
  {
    id: 'ability_iron_reinforcements',
    effectId: 'drop_reinforcements',
    kind: 'special_ability',
    factionOnly: FactionId.IronLegion,
    requiredBuilding: BuildingTypeId.IronSiegeCommand,
    nameTh: 'ส่งกำลังเสริมเกราะเหล็กทางอากาศ',
    shortNameTh: 'เรียกกองกำลังเสริม',
    descriptionTh: 'ส่งแคปซูลลำเลียงรถถังหนักและทหารเกราะ IRON REIGN ลงกลางสมรภูมิทันที',
    requiresTarget: true,
    radius: 3.5,
    cooldownSeconds: 360,
    durationSeconds: 2.5,
    quantumCoreCost: 20,
    nuclearCrystalCost: 75,
    accentHex: '#f59e0b',
    accentColorNum: 0xf59e0b,
    hotkey: 'F2',
  },

  // === VOID SYNDICATE Special Abilities ===
  {
    id: 'ability_void_emp_wave',
    effectId: 'emp_shockwave',
    kind: 'special_ability',
    factionOnly: FactionId.PhantomOrder,
    requiredBuilding: BuildingTypeId.VoidShadowConduit,
    nameTh: 'คลื่น EMP สุญญากาศตัดระบบศัตรู',
    shortNameTh: 'ปล่อยคลื่น EMP',
    descriptionTh: 'ปล่อยคลื่นแม่เหล็กไฟฟ้าแรงสูงดับโล่พลังงานและหยุดการเคลื่อนที่/การยิงของศัตรู 10 วินาที',
    requiresTarget: true,
    radius: 6.2,
    cooldownSeconds: 315,
    durationSeconds: 10,
    quantumCoreCost: 15,
    nuclearCrystalCost: 55,
    accentHex: '#a855f7',
    accentColorNum: 0xa855f7,
    hotkey: 'F1',
  },
  {
    id: 'ability_void_phantom_strike',
    effectId: 'phantom_strike',
    kind: 'special_ability',
    factionOnly: FactionId.PhantomOrder,
    requiredBuilding: BuildingTypeId.VoidShadowConduit,
    nameTh: 'จู่โจมเงามืดและวาร์ปหน่วยลอบสังหาร',
    shortNameTh: 'จู่โจมเงามืด',
    descriptionTh: 'ระเบิดพลังมืดในพื้นที่เป้าหมายพร้อมวาร์ปหน่วยคอมมานโดเงาเข้าเสริมทัพทันที',
    requiresTarget: true,
    radius: 4.2,
    cooldownSeconds: 360,
    durationSeconds: 3,
    quantumCoreCost: 18,
    nuclearCrystalCost: 70,
    accentHex: '#c084fc',
    accentColorNum: 0xc084fc,
    hotkey: 'F2',
  },

  // === TITAN FEDERATION Special Abilities ===
  {
    id: 'ability_titan_energy_cannon',
    effectId: 'energy_cannon',
    kind: 'special_ability',
    factionOnly: FactionId.CrystalSyndicate,
    requiredBuilding: BuildingTypeId.TitanAegisSanctum,
    nameTh: 'ปืนใหญ่ลำแสงพลังงานควอนตัม',
    shortNameTh: 'ปืนใหญ่พลังงาน',
    descriptionTh: 'ยิงลำแสงควอนตัมมรกตเข้มข้นเจาะทะลุเกราะหนัก สร้างความเสียหายมหาศาลในรัศมีเป้าหมาย',
    requiresTarget: true,
    radius: 4.4,
    cooldownSeconds: 300,
    durationSeconds: 3,
    quantumCoreCost: 15,
    nuclearCrystalCost: 58,
    accentHex: '#22c55e',
    accentColorNum: 0x22c55e,
    hotkey: 'F1',
  },
  {
    id: 'ability_titan_sanctuary_field',
    effectId: 'sanctuary_forcefield',
    kind: 'special_ability',
    factionOnly: FactionId.CrystalSyndicate,
    requiredBuilding: BuildingTypeId.TitanAegisSanctum,
    nameTh: 'สนามพลังฟื้นฟูและป้องกันพื้นที่',
    shortNameTh: 'สนามพลังป้องกัน',
    descriptionTh: 'กางสนามพลังควอนตัมสีมรกตปกป้องพื้นที่ ลดความเสียหาย 60% และฟื้นฟู HP+Shield นาน 15 วินาที',
    requiresTarget: true,
    radius: 6.4,
    cooldownSeconds: 345,
    durationSeconds: 15,
    quantumCoreCost: 16,
    nuclearCrystalCost: 56,
    accentHex: '#4ade80',
    accentColorNum: 0x4ade80,
    hotkey: 'F2',
  },

  // === Map Control Active Abilities (Available from the 5 Map Control Structures) ===
  {
    id: 'map_radar_sweep',
    effectId: 'radar_sweep',
    kind: 'map_control',
    requiredBuilding: BuildingTypeId.RadarStation,
    nameTh: 'สแกนเรดาร์ตรวจจับข้าศึก',
    shortNameTh: 'สแกนเรดาร์',
    descriptionTh: 'เปิดเผยตำแหน่งกองทัพศัตรูทั้งหมดในรัศมีกว้าง 16 วินาที (อัปเกรดสถานีเพิ่มรัศมี)',
    requiresTarget: true,
    radius: 12,
    cooldownSeconds: 360,
    durationSeconds: 16,
    quantumCoreCost: 6,
    nuclearCrystalCost: 15,
    accentHex: '#38bdf8',
    accentColorNum: 0x38bdf8,
    hotkey: 'F3',
  },
  {
    id: 'map_quantum_scanner',
    effectId: 'quantum_deep_scan',
    kind: 'map_control',
    requiredBuilding: BuildingTypeId.QuantumScanner,
    nameTh: 'สแกนควอนตัมตรวจจับยูนิตล่องหน',
    shortNameTh: 'ตรวจจับล่องหน',
    descriptionTh: 'เผยตัวยูนิตล่องหนและสิ่งปลูกสร้างซ่อนเร้นทุกชนิดในพื้นที่เป้าหมาย 20 วินาที',
    requiresTarget: true,
    radius: 13,
    cooldownSeconds: 360,
    durationSeconds: 20,
    quantumCoreCost: 8,
    nuclearCrystalCost: 20,
    accentHex: '#c084fc',
    accentColorNum: 0xc084fc,
    hotkey: 'F4',
  },
  {
    id: 'map_satellite_uplink',
    effectId: 'satellite_reveal',
    kind: 'map_control',
    requiredBuilding: BuildingTypeId.SatelliteUplink,
    nameTh: 'เปิดภาพดาวเทียมพื้นที่กว้าง',
    shortNameTh: 'ดาวเทียมเปิดแมพ',
    descriptionTh: 'เปิดเผยพื้นที่ขนาดใหญ่บนแผนที่และลบล้างหมอกสงครามชั่วคราว 22 วินาที',
    requiresTarget: true,
    radius: 19,
    cooldownSeconds: 420,
    durationSeconds: 22,
    quantumCoreCost: 12,
    nuclearCrystalCost: 30,
    accentHex: '#facc15',
    accentColorNum: 0xfacc15,
    hotkey: 'F5',
  },
  {
    id: 'map_jamming_blackout',
    effectId: 'ecm_jamming',
    kind: 'map_control',
    requiredBuilding: BuildingTypeId.JammingStation,
    nameTh: 'รบกวนเรดาร์และสัญญาณศัตรู (ECM)',
    shortNameTh: 'รบกวนเรดาร์',
    descriptionTh: 'ปล่อยสัญญาณรบกวนพื้นที่เป้าหมาย ทำให้เรดาร์และอาวุธศัตรูทำงานช้าลง 14 วินาที',
    requiresTarget: true,
    radius: 10,
    cooldownSeconds: 390,
    durationSeconds: 14,
    quantumCoreCost: 9,
    nuclearCrystalCost: 25,
    accentHex: '#f97316',
    accentColorNum: 0xf97316,
    hotkey: 'F6',
  },
];

export const TACTICAL_ABILITY_MAP: Record<string, TacticalAbilitySpec> = Object.fromEntries(
  TACTICAL_ABILITIES.map((a) => [a.id, a]),
);

export const MAP_CONTROL_BUILDING_IDS: readonly BuildingTypeId[] = [
  BuildingTypeId.RadarStation,
  BuildingTypeId.QuantumScanner,
  BuildingTypeId.SatelliteUplink,
  BuildingTypeId.JammingStation,
  BuildingTypeId.ReconTower,
];

export const NUCLEAR_COMMAND_BUILDING_IDS: readonly BuildingTypeId[] = [
  BuildingTypeId.NovaNuclearCommand,
  BuildingTypeId.IronNuclearSilo,
  BuildingTypeId.VoidSingularityVault,
  BuildingTypeId.TitanSolarNukeSpire,
  BuildingTypeId.Superweapon,
];

export function isMapControlBuilding(typeId: BuildingTypeId): boolean {
  return MAP_CONTROL_BUILDING_IDS.includes(typeId);
}

export function isNuclearCommandBuilding(typeId: BuildingTypeId): boolean {
  return NUCLEAR_COMMAND_BUILDING_IDS.includes(typeId);
}
