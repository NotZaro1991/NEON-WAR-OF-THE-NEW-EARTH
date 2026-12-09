import { FACTIONS, FactionId } from './factions';
import { ROSTER_60_SPECS, Roster60UnitSpec } from './factionRoster60';
import { UnitClassId } from './unitTemplates';

export type UnitGeneratorCategory =
  | 'GROUND_COMBAT'
  | 'MECH_WALKER'
  | 'AIR_UNITS'
  | 'NAVAL_COMBAT'
  | 'SUPER_UNITS';

export type GeneratorWeaponType =
  | 'Plasma'
  | 'Railgun'
  | 'Laser'
  | 'Missile'
  | 'Autocannon'
  | 'EMP'
  | 'Quantum'
  | 'Torpedo'
  | 'Kinetic'
  | 'Artillery'
  | 'Ion';

export type GeneratorAnimState =
  | 'Idle'
  | 'Move'
  | 'Turn'
  | 'Attack'
  | 'Reload'
  | 'Special'
  | 'Damaged'
  | 'Critical'
  | 'Destroyed'
  | 'Deploy'
  | 'Transform';

export interface GeneratorMaterialConfig {
  gunmetalHex: string;
  energyCoreHex: string;
  warningHex: string;
  metalness: number;
  roughness: number;
  emissiveIntensity: number;
  battleDamage: number;
}

export interface GeneratorVfxToggles {
  engine: boolean;
  weapon: boolean;
  projectile: boolean;
  impact: boolean;
  explosion: boolean;
  shield: boolean;
  damage: boolean;
  destruction: boolean;
}

export const DEFAULT_VFX_TOGGLES: GeneratorVfxToggles = {
  engine: true,
  weapon: true,
  projectile: true,
  impact: true,
  explosion: true,
  shield: true,
  damage: true,
  destruction: true,
};

export interface UnitGeneratorRecord {
  unit_id: string;
  unit_name: string;
  name_th: string;
  unit_class: UnitGeneratorCategory;
  category: UnitGeneratorCategory;
  faction: FactionId;
  role_th: string;
  polygonBudget: string;
  lodSpec: string;
  model: {
    mesh: string;
    skeleton: string;
    material: string;
    blueprintClass: string;
    rtsClassId: UnitClassId;
    scale: number;
  };
  stats: {
    health: number;
    armor: number;
    speed: number;
    damage: number;
    attack_range: number;
    cost?: number;
  };
  weapon: {
    type: GeneratorWeaponType;
    fire_rate: number;
    projectile: string;
    weaponLabel?: string;
  };
  animation: {
    idle: string;
    move: string;
    attack: string;
    death: string;
  };
  vfx: {
    muzzle: string;
    impact: string;
    destruction: string;
  };
  camera: {
    rts: boolean;
    showcase: boolean;
  };
  materialConfig: GeneratorMaterialConfig;
  isCustom?: boolean;
}

export const GENERATOR_CATEGORIES: Array<{
  id: UnitGeneratorCategory;
  labelTh: string;
  shortTh: string;
}> = [
  { id: 'GROUND_COMBAT', labelTh: 'รถถัง / ภาคพื้น', shortTh: 'ภาคพื้น' },
  { id: 'MECH_WALKER', labelTh: 'หุ่นยนต์รบ', shortTh: 'หุ่นรบ' },
  { id: 'AIR_UNITS', labelTh: 'อากาศยาน / โดรน', shortTh: 'อากาศ' },
  { id: 'NAVAL_COMBAT', labelTh: 'กองเรือรบ', shortTh: 'เรือรบ' },
  { id: 'SUPER_UNITS', labelTh: 'ยูนิตเรือธง / พิเศษ', shortTh: 'เรือธง' },
];

export const ANIMATION_STATE_LIST: Array<{
  id: GeneratorAnimState;
  labelTh: string;
  descTh: string;
}> = [
  { id: 'Idle', labelTh: 'พร้อมรบ', descTh: 'เครื่องยนต์เดินเบา แกนพลังงานกระพริบ เรดาร์หมุน' },
  { id: 'Move', labelTh: 'เคลื่อนที่', descTh: 'เคลื่อนที่พร้อมแรงสั่นสะเทือนช่วงล่าง / ไอพ่น / คลื่นน้ำ' },
  { id: 'Turn', labelTh: 'หันป้อม', descTh: 'หันป้อมปืนหรือเอียงปีกเข้าหาเป้าหมาย' },
  { id: 'Attack', labelTh: 'โจมตี', descTh: 'ชาร์จพลังงาน ยิงลำแสง/กระสุน พร้อมลำกล้องถอยหลัง' },
  { id: 'Reload', labelTh: 'บรรจุกระสุน', descTh: 'ระบายความร้อนและชาร์จแกนพลังงานใหม่' },
  { id: 'Special', labelTh: 'ท่าพิเศษ', descTh: 'เปิดโหมดพรางตัว / โล่พลังงาน / คลื่น EMP' },
  { id: 'Damaged', labelTh: 'รับความเสียหาย', descTh: 'เกราะสั่นสะเทือนและเกิดประกายไฟเตือน' },
  { id: 'Critical', labelTh: 'วิกฤต <30%', descTh: 'HP ต่ำกว่า 30% ไฟเตือนส้มกระพริบและควันเสียหาย' },
  { id: 'Destroyed', labelTh: 'ทำลายล้าง', descTh: 'ระเบิดแกนพลังงานและแตกชิ้นส่วน Chaos Physics' },
  { id: 'Deploy', labelTh: 'กางฐานยิง', descTh: 'กางขาตั้งปืนใหญ่หรือโหมดตั้งรับระยะไกล' },
  { id: 'Transform', labelTh: 'แปลงโหมด', descTh: 'ปรับปีก VTOL / ดำน้ำ / เปลี่ยนโหมดอาวุธ' },
];

export const WEAPON_TYPE_LABELS: Record<GeneratorWeaponType, string> = {
  Plasma: 'พลาสมา (Plasma · +25% Heavy)',
  Railgun: 'เรลกัน (Railgun · +35% Heavy)',
  Laser: 'เลเซอร์ (Laser · +35% Air)',
  Missile: 'มิสไซล์ (Missile · +50% Air)',
  Autocannon: 'ออโต้แคนนอน (+30% Light)',
  EMP: 'คลื่นแม่เหล็ก (EMP Disrupt)',
  Quantum: 'อาวุธควอนตัม (+30% Heavy/Naval)',
  Torpedo: 'ตอร์ปิโด (+50% Naval)',
  Kinetic: 'จลนศาสตร์ (Kinetic)',
  Artillery: 'ปืนใหญ่ระยะไกล (Artillery)',
  Ion: 'ลำแสงไอออน (Ion)',
};

export const AI_PROMPT_LIBRARY = {
  promptA: `Isometric sci-fi military RTS unit concept art, futuristic combat vehicle, angular armored hull, glowing cyan/red/purple/green energy core depending on faction, tactical military design, clean hard-surface modeling, high detail mechanical joints, realistic metallic PBR textures, dark industrial sci-fi tone, Command & Conquer style, neutral studio lighting, orthographic game asset sheet, front view, side view, back view, top view, 3/4 RTS view, 4k.`,
  promptB: `Generate clean production-ready 3D game mesh for Unreal Engine 5 RTS unit. Hard surface industrial sci-fi military vehicle, separated Hull / Turret / Barrel / Propulsion hierarchy, clean quad-dominant topology, LOD0 15k-45k tris, non-overlapping UV layout, baked normal map, PBR metallic-roughness maps.`,
  promptC: `Military heavy industrial sci-fi unit 11-state animation rig: Idle, Move, Turn, Attack (charge-fire-recoil-recover), Reload, Special (stealth/EMP/drone wing), Damaged, Critical, Destroyed, Deploy, Transform. Heavy hydraulic suspension and mechanical recoil.`,
  promptD: `4 Faction Visual Palette & Silhouette Standard:
- 01 NEO CORPS: Cyan / White / Blue · Sleek futuristic armor, plasma & railgun tech
- 02 IRON REIGN: Red / Black / Steel · Bulky sloped heavy armor, twin cannons & rockets
- 03 VOID SYNDICATE: Purple / Black / Dark Chrome · Sharp angular stealth facets, EMP emitters
- 04 TITAN FEDERATION: Green / Gold / Titanium · AI quantum cores, floating energy rings & particle cannons`,
  negativePrompt: `cartoon, anime, toy, plastic look, low poly flat shading, messy geometry, blurry textures, over-saturated neon glare, fantasy magic, distorted proportions`,
};

export const LOD_BUDGET_STANDARD = [
  { unitClass: 'Infantry / Drone', lod0: '3,000–6,000', lod1: '2,000', lod2: '900', lod3: '300' },
  { unitClass: 'Tank / IFV / Artillery', lod0: '15,000–25,000', lod1: '9,000', lod2: '4,500', lod3: '1,600' },
  { unitClass: 'Heavy Mech / Walker', lod0: '20,000–35,000', lod1: '12,000', lod2: '6,000', lod3: '2,200' },
  { unitClass: 'Aircraft / Gunship / VTOL', lod0: '15,000–30,000', lod1: '10,000', lod2: '4,800', lod3: '1,800' },
  { unitClass: 'Naval Battleship / Carrier', lod0: '30,000–50,000', lod1: '18,000', lod2: '8,500', lod3: '3,000' },
];

export const CONCEPT_ART_10_VIEWS = [
  '01 Front View',
  '02 Back View',
  '03 Left Side',
  '04 Right Side',
  '05 Top View',
  '06 RTS 3/4 Isometric',
  '07 Hero Close-Up',
  '08 Turret / Weapon Detail',
  '09 Faction Color Variant',
  '10 Damaged / Critical State',
];

export const UE5_PROJECT_STRUCTURE = `NEON_WARFARE_UE5/
├── Content/Factions/
│   ├── NeoCorps/        (N01–N15 · Ground / Air / Naval)
│   ├── IronReign/       (I01–I15 · Ground / Air / Naval)
│   ├── VoidSyndicate/   (V01–V15 · Ground / Air / Naval)
│   └── TitanFederation/ (T01–T15 · Ground / Air / Naval)
├── Content/Buildings/   (Command, Factory, Mech, Airfield, Drone, Shipyard)
├── Content/VFX/         (Niagara Beam, Ribbon, EMP, Torpedo, Explosions)
├── Content/Maps/        (Desert, Snow, Urban, Ash, Naval Channels)
├── Content/UI/          (Tactical HUD, Minimap, 4-Resource Bar)
└── Content/Blueprints/  (BP_UnitBase .. BP_ResourceManager)`;

export const UE5_CORE_BLUEPRINTS = [
  { name: 'BP_UnitBase', roleTh: 'คลาสพื้นฐาน HP, Armor, Veterancy, EMP, Cloak' },
  { name: 'BP_VehicleUnit', roleTh: 'ยานเกราะล้อ/สายพาน + หมุนป้อมปืน' },
  { name: 'BP_AirUnit', roleTh: 'อากาศยาน/โดรน บินข้ามภูมิประเทศ' },
  { name: 'BP_NavalUnit', roleTh: 'เรือรบ/เรือดำน้ำ/เรือบรรทุกโดรน' },
  { name: 'BP_BuildingBase', roleTh: 'สิ่งปลูกสร้าง พลังงาน ซ่อมแซม และจุดรวมพล' },
  { name: 'BP_ProductionSystem', roleTh: 'คิวการผลิต คืนเงิน 75% และเร่งความเร็วหลายโรงงาน' },
  { name: 'BP_ResourceManager', roleTh: 'เศรษฐกิจ 4 ทรัพยากร: Credits, Energy, Alloy, Quantum' },
];

const FACTION_GUNMETAL: Record<FactionId, string> = {
  [FactionId.NovaAlliance]: '#243247',
  [FactionId.IronLegion]: '#232329',
  [FactionId.PhantomOrder]: '#18142a',
  [FactionId.CrystalSyndicate]: '#1e2f2a',
};

const FACTION_FOLDER: Record<FactionId, string> = {
  [FactionId.NovaAlliance]: 'NeoCorps',
  [FactionId.IronLegion]: 'IronReign',
  [FactionId.PhantomOrder]: 'VoidSyndicate',
  [FactionId.CrystalSyndicate]: 'TitanFederation',
};

function buildRecordFromSpec(spec: Roster60UnitSpec): UnitGeneratorRecord {
  const fac = FACTIONS[spec.factionId];
  const category: UnitGeneratorCategory =
    spec.archetype === 'carrier'
      ? 'SUPER_UNITS'
      : spec.domain === 'naval'
        ? 'NAVAL_COMBAT'
        : spec.domain === 'air'
          ? 'AIR_UNITS'
          : spec.archetype === 'mech'
            ? 'MECH_WALKER'
            : 'GROUND_COMBAT';

  const polygonBudget =
    spec.archetype === 'drone'
      ? '4,800 tris'
      : spec.domain === 'naval'
        ? spec.archetype === 'carrier' || spec.archetype === 'battleship'
          ? '46,000 tris'
          : '34,000 tris'
        : spec.archetype === 'mech'
          ? '29,500 tris'
          : spec.domain === 'air'
            ? '22,000 tris'
            : '21,000 tris';

  const blueprintClass =
    spec.domain === 'naval'
      ? 'BP_NavalUnit'
      : spec.domain === 'air'
        ? 'BP_AirUnit'
        : 'BP_VehicleUnit';

  const meshToken = spec.englishName.replace(/[^A-Za-z0-9]+/g, '');
  const folder = FACTION_FOLDER[spec.factionId];

  return {
    unit_id: spec.code,
    unit_name: spec.englishName,
    name_th: spec.thaiName,
    unit_class: category,
    category,
    faction: spec.factionId,
    role_th: `${spec.roleTypeTh} · ${spec.primaryWeaponLabel}`,
    polygonBudget,
    lodSpec: `LOD0 ${polygonBudget} · LOD1 45% · LOD2 20% · LOD3 8%`,
    model: {
      mesh: `/Factions/${folder}/SM_${spec.code}_${meshToken}`,
      skeleton: `SK_${spec.code}_${meshToken}`,
      material: `MI_${folder}_${spec.code}_PBR`,
      blueprintClass,
      rtsClassId: spec.code as UnitClassId,
      scale: spec.archetype === 'carrier' || spec.archetype === 'battleship' ? 1.12 : 1.0,
    },
    stats: {
      health: spec.hp,
      armor:
        spec.armorKey === 'Naval'
          ? 240
          : spec.armorKey === 'Heavy'
            ? 185
            : spec.armorKey === 'Medium'
              ? 120
              : 65,
      speed: spec.spd * 35,
      damage: spec.atk,
      attack_range: spec.rng * 100,
      cost: spec.cost,
    },
    weapon: {
      type: spec.weaponKey,
      fire_rate: spec.archetype === 'artillery' || spec.archetype === 'bomber' ? 0.45 : 1.15,
      projectile: `BP_Proj_${spec.weaponKey}_${spec.code}`,
      weaponLabel: spec.primaryWeaponLabel,
    },
    animation: {
      idle: `AM_${spec.code}_Idle`,
      move: `AM_${spec.code}_Move`,
      attack: `AM_${spec.code}_Attack`,
      death: `AM_${spec.code}_Destroy`,
    },
    vfx: {
      muzzle: `NS_Muzzle_${spec.weaponKey}`,
      impact: `NS_Impact_${spec.weaponKey}`,
      destruction: `NS_Destroy_${spec.domain.toUpperCase()}`,
    },
    camera: { rts: true, showcase: true },
    materialConfig: {
      gunmetalHex: FACTION_GUNMETAL[spec.factionId],
      energyCoreHex: fac.primaryHex,
      warningHex: fac.accentHex,
      metalness: spec.factionId === FactionId.PhantomOrder ? 0.88 : 0.8,
      roughness: spec.factionId === FactionId.IronLegion ? 0.42 : 0.32,
      emissiveIntensity: 1.5,
      battleDamage: spec.factionId === FactionId.IronLegion ? 0.48 : 0.28,
    },
  };
}

/** All 60 NEON WARFARE Faction Units (N01..N15, I01..I15, V01..V15, T01..T15) */
export const FACTION_60_GENERATOR_DB: UnitGeneratorRecord[] = ROSTER_60_SPECS.map(buildRecordFromSpec);

function makeNwRecord(
  partial: Omit<UnitGeneratorRecord, 'category' | 'animation' | 'camera'>,
): UnitGeneratorRecord {
  return {
    ...partial,
    category: partial.unit_class,
    animation: {
      idle: `AM_${partial.unit_id}_Idle`,
      move: `AM_${partial.unit_id}_Move`,
      attack: `AM_${partial.unit_id}_Attack`,
      death: `AM_${partial.unit_id}_Destroy`,
    },
    camera: { rts: true, showcase: true },
  };
}

/** Original 12 NW-001..NW-012 Industrial Blueprints (preserved for Studio & unit tests) */
export const INITIAL_UNIT_GENERATOR_DB: UnitGeneratorRecord[] = [
  makeNwRecord({
    unit_id: 'NW-001',
    unit_name: 'Vanguard Heavy Tank',
    name_th: 'รถถังหนักแวนการ์ด (NW-001)',
    unit_class: 'GROUND_COMBAT',
    faction: FactionId.NovaAlliance,
    role_th: 'รถถังหลักแนวหน้า เกราะคอมโพสิต ปืนใหญ่พลาสมาคู่',
    polygonBudget: '24,000 tris',
    lodSpec: 'LOD0 24,000 tris · LOD1 10,800 · LOD2 4,800 · LOD3 1,800',
    model: {
      mesh: 'SM_Tank_Vanguard',
      skeleton: 'SK_Tank_Vanguard',
      material: 'MI_Tank_Vanguard_01',
      blueprintClass: 'BP_VehicleUnit',
      rtsClassId: UnitClassId.AegisTank,
      scale: 1.0,
    },
    stats: { health: 1800, armor: 165, speed: 290, damage: 220, attack_range: 700, cost: 1200 },
    weapon: { type: 'Plasma', fire_rate: 1.2, projectile: 'BP_PlasmaShell' },
    vfx: { muzzle: 'NS_PlasmaMuzzle', impact: 'NS_PlasmaExplosion', destruction: 'NS_VehicleDestroy' },
    materialConfig: {
      gunmetalHex: '#252d3a',
      energyCoreHex: '#22d3ee',
      warningHex: '#38bdf8',
      metalness: 0.84,
      roughness: 0.34,
      emissiveIntensity: 1.5,
      battleDamage: 0.32,
    },
  }),
  makeNwRecord({
    unit_id: 'NW-002',
    unit_name: 'Striker Railgun Tank',
    name_th: 'รถถังเรลกันสไตรเกอร์ (NW-002)',
    unit_class: 'GROUND_COMBAT',
    faction: FactionId.NovaAlliance,
    role_th: 'รถถังพิฆาตเรลกันความเร็วเหนือเสียง',
    polygonBudget: '22,000 tris',
    lodSpec: 'LOD0 22,000 tris · LOD1 9,900 · LOD2 4,400 · LOD3 1,600',
    model: {
      mesh: 'SM_Tank_StrikerRail',
      skeleton: 'SK_Tank_StrikerRail',
      material: 'MI_Tank_Striker_01',
      blueprintClass: 'BP_VehicleUnit',
      rtsClassId: UnitClassId.N03,
      scale: 1.02,
    },
    stats: { health: 1400, armor: 150, speed: 260, damage: 350, attack_range: 900, cost: 1500 },
    weapon: { type: 'Railgun', fire_rate: 0.78, projectile: 'BP_RailgunSlug' },
    vfx: { muzzle: 'NS_RailgunArc', impact: 'NS_RailgunPierce', destruction: 'NS_VehicleDestroy' },
    materialConfig: {
      gunmetalHex: '#222b38',
      energyCoreHex: '#38bdf8',
      warningHex: '#22d3ee',
      metalness: 0.88,
      roughness: 0.3,
      emissiveIntensity: 1.6,
      battleDamage: 0.28,
    },
  }),
  makeNwRecord({
    unit_id: 'NW-003',
    unit_name: 'Ironclad Siege Tank',
    name_th: 'รถถังจู่โจมเกราะเหล็ก (NW-003)',
    unit_class: 'GROUND_COMBAT',
    faction: FactionId.IronLegion,
    role_th: 'รถถังปืนใหญ่หนักทำลายล้างแนวรับ',
    polygonBudget: '25,000 tris',
    lodSpec: 'LOD0 25,000 tris · LOD1 11,200 · LOD2 5,000 · LOD3 1,800',
    model: {
      mesh: 'SM_Tank_IroncladSiege',
      skeleton: 'SK_Tank_IroncladSiege',
      material: 'MI_Tank_Ironclad_01',
      blueprintClass: 'BP_VehicleUnit',
      rtsClassId: UnitClassId.I01,
      scale: 1.06,
    },
    stats: { health: 3000, armor: 210, speed: 210, damage: 350, attack_range: 700, cost: 1800 },
    weapon: { type: 'Artillery', fire_rate: 0.55, projectile: 'BP_SiegeShell' },
    vfx: { muzzle: 'NS_SiegeBlast', impact: 'NS_ThermalCrater', destruction: 'NS_HeavyDestroy' },
    materialConfig: {
      gunmetalHex: '#232329',
      energyCoreHex: '#ef4444',
      warningHex: '#f59e0b',
      metalness: 0.82,
      roughness: 0.42,
      emissiveIntensity: 1.5,
      battleDamage: 0.48,
    },
  }),
  makeNwRecord({
    unit_id: 'NW-004',
    unit_name: 'Recon Hover Bike',
    name_th: 'ยานลอยลาดตระเวนสเปกเตอร์ (NW-004)',
    unit_class: 'GROUND_COMBAT',
    faction: FactionId.PhantomOrder,
    role_th: 'ยานลาดตระเวนความเร็วสูง เปิดหมอกและตีโอบ',
    polygonBudget: '15,500 tris',
    lodSpec: 'LOD0 15,500 tris · LOD1 7,000 · LOD2 3,100 · LOD3 1,200',
    model: {
      mesh: 'SM_Recon_HoverBike',
      skeleton: 'SK_Recon_HoverBike',
      material: 'MI_Recon_Hover_01',
      blueprintClass: 'BP_VehicleUnit',
      rtsClassId: UnitClassId.V02,
      scale: 0.96,
    },
    stats: { health: 800, armor: 65, speed: 440, damage: 110, attack_range: 500, cost: 850 },
    weapon: { type: 'Laser', fire_rate: 2.2, projectile: 'BP_PulseLaser' },
    vfx: { muzzle: 'NS_PulseMuzzle', impact: 'NS_SparkHit', destruction: 'NS_LightDestroy' },
    materialConfig: {
      gunmetalHex: '#1b172c',
      energyCoreHex: '#a855f7',
      warningHex: '#c084fc',
      metalness: 0.86,
      roughness: 0.28,
      emissiveIntensity: 1.5,
      battleDamage: 0.2,
    },
  }),
  makeNwRecord({
    unit_id: 'NW-005',
    unit_name: 'Plasma Artillery',
    name_th: 'ปืนใหญ่อัตตาจรพลาสมา (NW-005)',
    unit_class: 'GROUND_COMBAT',
    faction: FactionId.CrystalSyndicate,
    role_th: 'ปืนใหญ่พลังงานระยะไกลยิงวิถีโค้ง',
    polygonBudget: '23,000 tris',
    lodSpec: 'LOD0 23,000 tris · LOD1 10,400 · LOD2 4,600 · LOD3 1,700',
    model: {
      mesh: 'SM_Arty_Plasma',
      skeleton: 'SK_Arty_Plasma',
      material: 'MI_Arty_Plasma_01',
      blueprintClass: 'BP_VehicleUnit',
      rtsClassId: UnitClassId.T06,
      scale: 1.04,
    },
    stats: { health: 1200, armor: 110, speed: 180, damage: 480, attack_range: 1400, cost: 2100 },
    weapon: { type: 'Quantum', fire_rate: 0.42, projectile: 'BP_OrbitalShell' },
    vfx: { muzzle: 'NS_QuantumMuzzle', impact: 'NS_QuantumExplosion', destruction: 'NS_VehicleDestroy' },
    materialConfig: {
      gunmetalHex: '#1e2f2a',
      energyCoreHex: '#22c55e',
      warningHex: '#facc15',
      metalness: 0.79,
      roughness: 0.36,
      emissiveIntensity: 1.5,
      battleDamage: 0.3,
    },
  }),
  makeNwRecord({
    unit_id: 'NW-006',
    unit_name: 'Titan Heavy Mech',
    name_th: 'หุ่นยนต์รบหนักไททัน (NW-006)',
    unit_class: 'MECH_WALKER',
    faction: FactionId.CrystalSyndicate,
    role_th: 'หุ่นยนต์สองขาหุ้มเกราะหนัก ลำแสงอนุภาคคู่',
    polygonBudget: '32,000 tris',
    lodSpec: 'LOD0 32,000 tris · LOD1 14,400 · LOD2 6,400 · LOD3 2,400',
    model: {
      mesh: 'SM_Mech_TitanHeavy',
      skeleton: 'SK_Mech_TitanHeavy',
      material: 'MI_Mech_Titan_01',
      blueprintClass: 'BP_VehicleUnit',
      rtsClassId: UnitClassId.T05,
      scale: 1.1,
    },
    stats: { health: 2800, armor: 200, speed: 240, damage: 350, attack_range: 700, cost: 2400 },
    weapon: { type: 'Quantum', fire_rate: 1.05, projectile: 'BP_TwinParticleBeam' },
    vfx: { muzzle: 'NS_TwinBeamMuzzle', impact: 'NS_BeamBurn', destruction: 'NS_MechCoreCollapse' },
    materialConfig: {
      gunmetalHex: '#1e2f2a',
      energyCoreHex: '#22c55e',
      warningHex: '#facc15',
      metalness: 0.85,
      roughness: 0.34,
      emissiveIntensity: 1.6,
      battleDamage: 0.35,
    },
  }),
  makeNwRecord({
    unit_id: 'NW-007',
    unit_name: 'Aegis Shield Walker',
    name_th: 'ยานสนามพลังเอจิส (NW-007)',
    unit_class: 'MECH_WALKER',
    faction: FactionId.NovaAlliance,
    role_th: 'ยานสนับสนุนกางโดมซ่อมแซมและฟื้นฟูโล่',
    polygonBudget: '28,000 tris',
    lodSpec: 'LOD0 28,000 tris · LOD1 12,600 · LOD2 5,600 · LOD3 2,000',
    model: {
      mesh: 'SM_Mech_AegisShield',
      skeleton: 'SK_Mech_AegisShield',
      material: 'MI_Mech_Aegis_01',
      blueprintClass: 'BP_VehicleUnit',
      rtsClassId: UnitClassId.ShieldAegisCarrier,
      scale: 1.05,
    },
    stats: { health: 1850, armor: 185, speed: 270, damage: 140, attack_range: 520, cost: 1200 },
    weapon: { type: 'Laser', fire_rate: 1.15, projectile: 'BP_DefenseLaser' },
    vfx: { muzzle: 'NS_ShieldPulse', impact: 'NS_LaserImpact', destruction: 'NS_ShieldCollapse' },
    materialConfig: {
      gunmetalHex: '#212d3d',
      energyCoreHex: '#22d3ee',
      warningHex: '#38bdf8',
      metalness: 0.82,
      roughness: 0.32,
      emissiveIntensity: 1.5,
      battleDamage: 0.22,
    },
  }),
  makeNwRecord({
    unit_id: 'NW-008',
    unit_name: 'Stalker Recon Mech',
    name_th: 'หุ่นล่องหนสตอล์กเกอร์ (NW-008)',
    unit_class: 'MECH_WALKER',
    faction: FactionId.PhantomOrder,
    role_th: 'หน่วยลอบสังหารพรางตัวความเร็วสูง',
    polygonBudget: '24,000 tris',
    lodSpec: 'LOD0 24,000 tris · LOD1 10,800 · LOD2 4,800 · LOD3 1,800',
    model: {
      mesh: 'SM_Mech_StalkerRecon',
      skeleton: 'SK_Mech_StalkerRecon',
      material: 'MI_Mech_Stalker_01',
      blueprintClass: 'BP_VehicleUnit',
      rtsClassId: UnitClassId.V05,
      scale: 1.0,
    },
    stats: { health: 1800, armor: 115, speed: 340, damage: 350, attack_range: 550, cost: 2200 },
    weapon: { type: 'Plasma', fire_rate: 1.05, projectile: 'BP_WraithPlasma' },
    vfx: { muzzle: 'NS_CloakBladeFlash', impact: 'NS_VoidImpact', destruction: 'NS_StealthDisintegrate' },
    materialConfig: {
      gunmetalHex: '#18142a',
      energyCoreHex: '#a855f7',
      warningHex: '#c084fc',
      metalness: 0.88,
      roughness: 0.26,
      emissiveIntensity: 1.5,
      battleDamage: 0.2,
    },
  }),
  makeNwRecord({
    unit_id: 'NW-009',
    unit_name: 'Valkyrie Strike VTOL',
    name_th: 'ยานจู่โจมวัลคีรี VTOL (NW-009)',
    unit_class: 'AIR_UNITS',
    faction: FactionId.NovaAlliance,
    role_th: 'อากาศยานจู่โจมขึ้นลงทางดิ่ง พลาสมาพ็อด',
    polygonBudget: '26,000 tris',
    lodSpec: 'LOD0 26,000 tris · LOD1 11,700 · LOD2 5,200 · LOD3 1,900',
    model: {
      mesh: 'SM_Air_ValkyrieVTOL',
      skeleton: 'SK_Air_ValkyrieVTOL',
      material: 'MI_Air_Valkyrie_01',
      blueprintClass: 'BP_AirUnit',
      rtsClassId: UnitClassId.N11,
      scale: 1.04,
    },
    stats: { health: 850, armor: 95, speed: 460, damage: 240, attack_range: 700, cost: 1600 },
    weapon: { type: 'Plasma', fire_rate: 1.25, projectile: 'BP_PlasmaPod' },
    vfx: { muzzle: 'NS_VtolPlasmaMuzzle', impact: 'NS_AirLaserHit', destruction: 'NS_AirCrashFireball' },
    materialConfig: {
      gunmetalHex: '#202b3b',
      energyCoreHex: '#22d3ee',
      warningHex: '#38bdf8',
      metalness: 0.86,
      roughness: 0.29,
      emissiveIntensity: 1.5,
      battleDamage: 0.25,
    },
  }),
  makeNwRecord({
    unit_id: 'NW-010',
    unit_name: 'Specter Stealth Gunship',
    name_th: 'เรือรบล่องหนสเปกเตอร์ (NW-010)',
    unit_class: 'AIR_UNITS',
    faction: FactionId.PhantomOrder,
    role_th: 'อากาศยานล่องหนสงครามอิเล็กทรอนิกส์',
    polygonBudget: '28,000 tris',
    lodSpec: 'LOD0 28,000 tris · LOD1 12,600 · LOD2 5,600 · LOD3 2,000',
    model: {
      mesh: 'SM_Air_SpecterGunship',
      skeleton: 'SK_Air_SpecterGunship',
      material: 'MI_Air_Specter_01',
      blueprintClass: 'BP_AirUnit',
      rtsClassId: UnitClassId.V08,
      scale: 1.08,
    },
    stats: { health: 900, armor: 110, speed: 420, damage: 500, attack_range: 700, cost: 2200 },
    weapon: { type: 'EMP', fire_rate: 0.72, projectile: 'BP_VoidBomb' },
    vfx: { muzzle: 'NS_EmpLaunch', impact: 'NS_EmpNova', destruction: 'NS_AirCrashFireball' },
    materialConfig: {
      gunmetalHex: '#18142a',
      energyCoreHex: '#a855f7',
      warningHex: '#c084fc',
      metalness: 0.9,
      roughness: 0.26,
      emissiveIntensity: 1.5,
      battleDamage: 0.24,
    },
  }),
  makeNwRecord({
    unit_id: 'NW-011',
    unit_name: 'Colossus Dreadnought',
    name_th: 'เรือประจัญบานยักษ์ โคลอสซัส (NW-011)',
    unit_class: 'NAVAL_COMBAT',
    faction: FactionId.IronLegion,
    role_th: 'เรือประจัญบานหนัก 4 ลำกล้อง 6000 HP',
    polygonBudget: '48,000 tris',
    lodSpec: 'LOD0 48,000 tris · LOD1 21,600 · LOD2 9,600 · LOD3 3,400',
    model: {
      mesh: 'SM_Naval_Dreadnought',
      skeleton: 'SK_Naval_Dreadnought',
      material: 'MI_Naval_Dreadnought_01',
      blueprintClass: 'BP_NavalUnit',
      rtsClassId: UnitClassId.I12,
      scale: 1.18,
    },
    stats: { health: 6000, armor: 295, speed: 150, damage: 550, attack_range: 900, cost: 4200 },
    weapon: { type: 'Railgun', fire_rate: 0.52, projectile: 'BP_QuadHeavyShell' },
    vfx: { muzzle: 'NS_QuadCannonFlash', impact: 'NS_NavalSalvo', destruction: 'NS_SuperReactorDetonation' },
    materialConfig: {
      gunmetalHex: '#232329',
      energyCoreHex: '#ef4444',
      warningHex: '#f59e0b',
      metalness: 0.87,
      roughness: 0.36,
      emissiveIntensity: 1.6,
      battleDamage: 0.42,
    },
  }),
  makeNwRecord({
    unit_id: 'NW-012',
    unit_name: 'Apocalypse Plasma Behemoth',
    name_th: 'เรือธงควอนตัม เจเนซิส (NW-012)',
    unit_class: 'SUPER_UNITS',
    faction: FactionId.CrystalSyndicate,
    role_th: 'เรือบรรทุกฝูงโดรน AI และอาวุธทดลองระดับสุดยอด',
    polygonBudget: '50,000 tris',
    lodSpec: 'LOD0 50,000 tris · LOD1 22,500 · LOD2 10,000 · LOD3 3,600',
    model: {
      mesh: 'SM_Super_GenesisCarrier',
      skeleton: 'SK_Super_GenesisCarrier',
      material: 'MI_Super_Genesis_01',
      blueprintClass: 'BP_NavalUnit',
      rtsClassId: UnitClassId.T15,
      scale: 1.2,
    },
    stats: { health: 6500, armor: 320, speed: 170, damage: 500, attack_range: 1100, cost: 5300 },
    weapon: { type: 'Quantum', fire_rate: 0.48, projectile: 'BP_QuantumCoreWave' },
    vfx: { muzzle: 'NS_BehemothCharge', impact: 'NS_QuantumNova', destruction: 'NS_SuperReactorDetonation' },
    materialConfig: {
      gunmetalHex: '#1e2f2a',
      energyCoreHex: '#22c55e',
      warningHex: '#facc15',
      metalness: 0.9,
      roughness: 0.3,
      emissiveIntensity: 1.6,
      battleDamage: 0.38,
    },
  }),
];

export function validateUnitGeneratorRecord(record: UnitGeneratorRecord): {
  valid: boolean;
  warnings: string[];
  errors: string[];
} {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (!record.unit_id.trim()) errors.push('ต้องระบุรหัส Unit ID (เช่น N01, I12, V05, T15)');
  if (!record.unit_name.trim()) errors.push('ต้องระบุชื่อยูนิต (Unit Name)');
  if (record.stats.health <= 0) errors.push('ค่าพลังชีวิต (Health) ต้องมากกว่า 0');
  if (record.stats.damage <= 0) errors.push('ค่าพลังโจมตี (Damage) ต้องมากกว่า 0');
  if (record.stats.speed <= 0) errors.push('ค่าความเร็ว (Speed) ต้องมากกว่า 0');

  if (record.materialConfig.emissiveIntensity > 3.2) {
    warnings.push('ความสว่างแกนพลังงานสูงมาก แนะนำให้อยู่ระหว่าง 1.2–2.2 เพื่อความสบายตา');
  }
  if (record.stats.attack_range > 1450) {
    warnings.push('ระยะยิงเกิน 14.5 ช่อง อาจส่งผลต่อสมดุลแผนที่ขนาดเล็ก');
  }

  return {
    valid: errors.length === 0,
    warnings,
    errors,
  };
}

export function buildUe5DataAssetJson(record: UnitGeneratorRecord): string {
  const exportPayload = {
    unit_id: record.unit_id,
    unit_name: record.unit_name,
    unit_class: record.unit_class,
    faction: FACTIONS[record.faction].name,
    lod_spec: record.lodSpec,
    model: {
      mesh: record.model.mesh,
      skeleton: record.model.skeleton,
      material: record.model.material,
      blueprint: record.model.blueprintClass,
    },
    stats: {
      health: record.stats.health,
      armor: record.stats.armor,
      speed: record.stats.speed,
      damage: record.stats.damage,
      attack_range: record.stats.attack_range,
      cost: record.stats.cost ?? 1200,
    },
    weapon: {
      type: record.weapon.type,
      fire_rate: record.weapon.fire_rate,
      projectile: record.weapon.projectile,
    },
    animation: record.animation,
    camera: record.camera,
    vfx: record.vfx,
    pbr_standard: {
      gunmetal_steel: record.materialConfig.gunmetalHex,
      energy_core: record.materialConfig.energyCoreHex,
      warning_accent: record.materialConfig.warningHex,
      metallic: Number(record.materialConfig.metalness.toFixed(2)),
      roughness: Number(record.materialConfig.roughness.toFixed(2)),
      battle_damage: Number(record.materialConfig.battleDamage.toFixed(2)),
    },
  };
  return JSON.stringify(exportPayload, null, 2);
}

export function buildUe5Stage1CppBlueprint(record: UnitGeneratorRecord): string {
  const safeClass = record.unit_name.replace(/[^A-Za-z0-9]/g, '') || 'NeonUnit';
  return `// NEON WARFARE UE5 · ${record.model.blueprintClass} (${record.unit_id})
UCLASS(BlueprintType)
class NEONWARFARE_API UDA_${safeClass} : public UPrimaryDataAsset {
    GENERATED_BODY()
public:
    UPROPERTY(EditDefaultsOnly) FString UnitID = TEXT("${record.unit_id}");
    UPROPERTY(EditDefaultsOnly) FString Faction = TEXT("${FACTIONS[record.faction].name}");
    UPROPERTY(EditDefaultsOnly) float MaxHealth = ${record.stats.health}.f;
    UPROPERTY(EditDefaultsOnly) float Armor = ${record.stats.armor}.f;
    UPROPERTY(EditDefaultsOnly) float MoveSpeed = ${record.stats.speed}.f;
    UPROPERTY(EditDefaultsOnly) float WeaponDamage = ${record.stats.damage}.f;
    UPROPERTY(EditDefaultsOnly) float AttackRange = ${record.stats.attack_range}.f;
    UPROPERTY(EditDefaultsOnly) FString WeaponType = TEXT("${record.weapon.type}");
    UPROPERTY(EditDefaultsOnly) FString MuzzleNiagara = TEXT("${record.vfx.muzzle}");
};`;
}
