import { BUILDING_TEMPLATES, BuildingTypeId } from './buildingTemplates';
import { FACTIONS, FactionId } from './factions';
import { TECH_UPGRADE_LIST, TechUpgradeId } from './techUpgrades';
import {
  ArmorClass,
  DAMAGE_MATRIX,
  FACTION_INFANTRY_60,
  FACTION_ROSTER_60,
  UNIT_TEMPLATES,
  UnitCategory,
  UnitClassId,
} from './unitTemplates';

const UPLOADED_TERRAN_PORTRAIT = '/assets/aistudio/NEO_CORPS_376b5578.png';
const UPLOADED_NEXUS_PORTRAIT = '/assets/aistudio/IRON_REIGN_5178005f.png';
const UPLOADED_XENOTH_PORTRAIT = '/assets/aistudio/VOID_SYNDICATE_510e10a6.png';
const UPLOADED_NOVA_PORTRAIT = '/assets/aistudio/TITAN_FEDERATION_fa1e6fd3.png';

export type UnitAudioArchetype = 'infantry' | 'vehicle' | 'mech' | 'aircraft' | 'naval';

export type PortraitHudOverlayStyle =
  | 'crosshair_lock'
  | 'hex_matrix'
  | 'sonar_rings'
  | 'stealth_trioptic'
  | 'quantum_orbit'
  | 'artillery_arc'
  | 'flight_horizon'
  | 'heavy_brackets';

export type PortraitParticleStyle =
  | 'plasma_motes'
  | 'furnace_sparks'
  | 'emp_arcs'
  | 'quantum_shards'
  | 'sonar_bubbles'
  | 'data_rain';

export interface PortraitMotionDNA {
  dnaCode: string;
  idleDurationSec: number;
  phaseOffsetSec: number;
  panX: number;
  panY: number;
  yawDeg: number;
  pitchDeg: number;
  baseScale: number;
  mirrorX: boolean;
  focalYPercent: number;
  hudOverlay: PortraitHudOverlayStyle;
  particleStyle: PortraitParticleStyle;
  radarSpeed: number;
  scanDurationSec: number;
  secondaryGlowHex: string;
  motionStyleLabelTh: string;
}

export interface AaaFactionIdentityProfile {
  factionId: FactionId;
  factionCode: 'FACTION_01' | 'FACTION_02' | 'FACTION_03' | 'FACTION_04';
  factionNumber: '01' | '02' | '03' | '04';
  factionNameEn: 'NEO CORPS' | 'IRON REIGN' | 'VOID SYNDICATE' | 'TITAN FEDERATION';
  factionNameTh: string;
  commanderNameTh: string;
  commanderNameEn: string;
  archetypeTh: string;
  doctrineTh: string;
  visualIdentityTh: string;
  materialPhilosophyTh: string;
  weaponPhilosophyTh: string;
  primaryHex: string;
  secondaryHex: string;
  accentHex: string;
  masterShaderPath: string;
}

export interface AaaUnitAbilitySpec {
  id: string;
  nameTh: string;
  nameEn: string;
  cooldownSec?: number;
  triggerTh?: string;
  descriptionTh: string;
}

export interface AaaUnitProfileSpec {
  unitIdentity: {
    id: string;
    profileNumber: number | null;
    codeBadge: string;
    nameTh: string;
    nameEn: string;
    designation: string;
    callsign: string;
    tier: 1 | 2 | 3 | 4;
  };
  factionIdentity: AaaFactionIdentityProfile;
  unitCategory: {
    category: UnitCategory;
    labelTh: string;
    labelEn: string;
  };
  unitClass: {
    classId: UnitClassId;
    roleTh: string;
    armorClass: ArmorClass;
    armorLabelTh: string;
    domain: 'Ground' | 'Air' | 'Naval' | 'Orbital';
    silhouetteClass: string;
  };
  model3D: {
    meshAssetPath: string;
    geometryPipeline: string;
    lodCount: number;
    naniteEnabled: boolean;
    triangleBudget: number;
    scaleMeters: string;
    hardpoints: number;
  };
  textures: {
    resolution: '2048x2048' | '4096x4096';
    albedoMap: string;
    normalMap: string;
    ormMap: string;
    emissiveMap: string;
    texelDensity: string;
  };
  pbrMaterials: {
    masterMaterial: string;
    primaryFinishTh: string;
    metallic: number;
    roughness: number;
    clearcoat: number;
    emissiveHex: string;
    emissiveStrength: number;
  };
  weaponConfiguration: {
    primaryWeaponName: string;
    weaponSystemType: string;
    damageClass: string;
    fireMode: string;
    muzzleCount: number;
    rangeMeters: number;
    reloadSec: number;
    splashRadius: number;
    projectileVfx: string;
  };
  animationBlueprint: {
    animBpAsset: string;
    locomotionRig: string;
    states: readonly string[];
    boneCount: number;
    ikEnabled: boolean;
  };
  combatStatistics: {
    maxHp: number;
    maxShield: number;
    armor: number;
    attackDamage: number;
    dps: number;
    attackRange: number;
    moveSpeed: number;
    visionRange: number;
    fireCooldown: number;
    popCost: number;
  };
  activeAbilities: AaaUnitAbilitySpec[];
  passiveAbilities: AaaUnitAbilitySpec[];
  visualEffects: {
    niagaraSystemPath: string;
    muzzleFlash: string;
    propulsionTrail: string;
    impactExplosion: string;
    shieldImpact: string;
    destructionFx: string;
  };
  soundEffects: {
    sfxBankId: string;
    archetype: UnitAudioArchetype;
    selectCue: string;
    moveLoopCue: string;
    weaponFireCue: string;
    impactCue: string;
    destroyCue: string;
  };
  portraitAndIcon: {
    artStyle: '2d_illustrated';
    portraitAssetId: string;
    uiIconKey: UnitClassId;
    accentHex: string;
  };
  upgradeConfiguration: {
    upgradeTrackTh: string;
    compatibleTechIds: TechUpgradeId[];
    maxVeterancyRank: number;
    veterancyScalingTh: string;
  };
  productionRequirements: {
    producerBuildingId: BuildingTypeId;
    producerNameTh: string;
    creditCost: number;
    buildTimeSec: number;
    techRequirementTh: string;
    powerImpact: number;
  };
  unitDescription: {
    summaryTh: string;
    battlefieldRoleTh: string;
    loreBriefTh: string;
  };
}

export interface UnitProfileData {
  id: string;
  profileNumber: number | null;
  titleTh: string;
  codeBadge: string;
  factionId: FactionId;
  pilotPortraitSrc: string;
  pilotNameTh: string;
  pilotRankTh: string;
  squadronTh: string;
  commChannel: string;
  accentHex: string;
  portraitFilterCss: string;
  tacticalBioTh: string;
  motionDna: PortraitMotionDNA;
  countersStrong: { armor: ArmorClass; labelTh: string; mult: number }[];
  countersWeak: { armor: ArmorClass; labelTh: string; mult: number }[];
  /** Complete standardized 18-section AAA UE5 Unit Profile specification (present on all units) */
  aaaSpec?: AaaUnitProfileSpec;
}

export const AAA_FACTION_PROFILES: Record<FactionId, AaaFactionIdentityProfile> = {
  [FactionId.NovaAlliance]: {
    factionId: FactionId.NovaAlliance,
    factionCode: 'FACTION_01',
    factionNumber: '01',
    factionNameEn: 'NEO CORPS',
    factionNameTh: 'กองทัพนีโอคอร์ปส',
    commanderNameTh: 'ผู้บัญชาการ เร็น วอล์กเกอร์',
    commanderNameEn: 'Commander Ren Walker',
    archetypeTh: 'กองทัพมนุษย์เกราะคอมโพสิตความแม่นยำสูงและยุทโธปกรณ์เครื่องจักรกล',
    doctrineTh: 'ทหารราบเกราะขั้นสูง รถถังหลัก ปืนใหญ่แม่นยำ และอากาศยาน VTOL',
    visualIdentityTh: 'ไทเทเนียมขัดด้าน เกราะเซรามิกหลายชั้น และเลนส์ยุทธวิธีสีฟ้าไซอัน',
    materialPhilosophyTh: 'Titanium Ceramic Composite · Matte Tactical Steel · Clearcoat Visor',
    weaponPhilosophyTh: 'Kinetic Railguns · Tactical Plasma Rifles · Guided Missiles',
    primaryHex: '#22d3ee',
    secondaryHex: '#e2e8f0',
    accentHex: '#38bdf8',
    masterShaderPath: '/Game/Materials/Factions/M_NeoCorps_PBR',
  },
  [FactionId.IronLegion]: {
    factionId: FactionId.IronLegion,
    factionCode: 'FACTION_02',
    factionNumber: '02',
    factionNameEn: 'IRON REIGN',
    factionNameTh: 'จักรวรรดิเหล็กไหล',
    commanderNameTh: 'จอมพล เดรโก ไอรอนคลอว์',
    commanderNameEn: 'Marshal Draco Ironclaw',
    archetypeTh: 'จักรวรรดิอุตสาหกรรมหนัก หุ่นรบจักรกล และเครื่องจักรสงครามเกราะหนา',
    doctrineTh: 'หุ่นยนต์รบหนัก รถถังถล่มป้อม และปืนใหญ่พลังงานความร้อน',
    visualIdentityTh: 'โครงเหล็กกล้าสีดำแกรไฟต์ แกนพลังงานสีแดงชาด และข้อต่อไฮดรอลิกความแม่นยำสูง',
    materialPhilosophyTh: 'Obsidian Gunmetal Alloy · Brushed Carbon Steel · Molten Core Emissive',
    weaponPhilosophyTh: 'Heavy Siege Cannons · Barrage Rockets · Thermal Autocannons',
    primaryHex: '#ef4444',
    secondaryHex: '#27272a',
    accentHex: '#f59e0b',
    masterShaderPath: '/Game/Materials/Factions/M_IronReign_PBR',
  },
  [FactionId.PhantomOrder]: {
    factionId: FactionId.PhantomOrder,
    factionCode: 'FACTION_03',
    factionNumber: '03',
    factionNameEn: 'VOID SYNDICATE',
    factionNameTh: 'สมาพันธ์เงาสุญญากาศ',
    commanderNameTh: 'ราชินีแห่งเงา น็อกซ์ เอคลิปส์',
    commanderNameEn: 'Queen of Shadows Nox Eclipse',
    archetypeTh: 'สมาพันธ์ยุทธวิธีล่องหน สงครามอิเล็กทรอนิกส์ EMP และหน่วยลอบสังหารความเร็วสูง',
    doctrineTh: 'นักรบล่องหน หน่วยซุ่มโจมตีความเร็วสูง ยานพรางตัว และคลื่นก่อกวน EMP',
    visualIdentityTh: 'เกราะออบซิเดียนสีดำเงา แถบเซนเซอร์สีม่วงไวโอเลต และโครงสร้างปีกพรางตัว',
    materialPhilosophyTh: 'Stealth Obsidian Composite · Dark Chrome · Restrained Violet Optics',
    weaponPhilosophyTh: 'EMP Disruption Pulses · Guided Stealth Missiles · Phase Blades',
    primaryHex: '#a855f7',
    secondaryHex: '#18102b',
    accentHex: '#e879f9',
    masterShaderPath: '/Game/Materials/Factions/M_VoidSyndicate_PBR',
  },
  [FactionId.CrystalSyndicate]: {
    factionId: FactionId.CrystalSyndicate,
    factionCode: 'FACTION_04',
    factionNumber: '04',
    factionNameEn: 'TITAN FEDERATION',
    factionNameTh: 'สหพันธ์ไททันคริสตัล',
    commanderNameTh: 'จอมทัพหญิง ออโรร่า ไททัน',
    commanderNameEn: 'Female Commander Aurora Titan',
    archetypeTh: 'สหพันธ์เทคโนโลยีผลึกคริสตัลควอนตัมและยุทโธปกรณ์พลังงานแสงขั้นสูงสุด',
    doctrineTh: 'เกราะคริสตัลฟื้นฟูตัวเอง ปืนใหญ่อนุภาคควอนตัม และกองเรือประจัญบานวงโคจร',
    visualIdentityTh: 'อัลลอยด์ทองคำขาวประดับผลึกมรกตควอนตัมพร้อมวงแหวนสนามพลัง',
    materialPhilosophyTh: 'Photonic Emerald Crystal · Polished Gold Alloy · Quantum Shield Array',
    weaponPhilosophyTh: 'Quantum Prism Beams · Singularity Cannons · Harmonic Shield Arrays',
    primaryHex: '#22c55e',
    secondaryHex: '#facc15',
    accentHex: '#34d399',
    masterShaderPath: '/Game/Materials/Factions/M_TitanFederation_PBR',
  },
};

export const AAA_FACTION_PROFILE_LIST: readonly AaaFactionIdentityProfile[] = [
  AAA_FACTION_PROFILES[FactionId.NovaAlliance],
  AAA_FACTION_PROFILES[FactionId.IronLegion],
  AAA_FACTION_PROFILES[FactionId.PhantomOrder],
  AAA_FACTION_PROFILES[FactionId.CrystalSyndicate],
];

export const PORTRAIT_ASSETS = {
  neoCorps: UPLOADED_TERRAN_PORTRAIT,
  ironReign: UPLOADED_NEXUS_PORTRAIT,
  voidSyndicate: UPLOADED_XENOTH_PORTRAIT,
  titanFederation: UPLOADED_NOVA_PORTRAIT,
} as const;

export const FACTION_SC2_PORTRAIT_SRC: Record<FactionId, string> = {
  [FactionId.NovaAlliance]: UPLOADED_TERRAN_PORTRAIT,
  [FactionId.IronLegion]: UPLOADED_NEXUS_PORTRAIT,
  [FactionId.PhantomOrder]: UPLOADED_XENOTH_PORTRAIT,
  [FactionId.CrystalSyndicate]: UPLOADED_NOVA_PORTRAIT,
};

const ARMOR_LABELS_TH: Record<ArmorClass, string> = {
  [ArmorClass.Light]: 'เกราะเบา',
  [ArmorClass.Medium]: 'เกราะกลาง',
  [ArmorClass.Heavy]: 'เกราะหนัก',
  [ArmorClass.Air]: 'อากาศยาน',
  [ArmorClass.Naval]: 'กองเรือ',
  [ArmorClass.Structure]: 'สิ่งปลูกสร้าง',
};

const CATEGORY_LABELS: Record<UnitCategory, { th: string; en: string }> = {
  [UnitCategory.Infantry]: { th: 'ทหารราบยุทธวิธี', en: 'Infantry' },
  [UnitCategory.Vehicle]: { th: 'ยานเกราะรบ', en: 'Armored Vehicle' },
  [UnitCategory.Walker]: { th: 'หุ่นรบจักรกล', en: 'Assault Mech' },
  [UnitCategory.Artillery]: { th: 'ปืนใหญ่สนับสนุน', en: 'Siege Artillery' },
  [UnitCategory.Aircraft]: { th: 'อากาศยานรบ', en: 'Aerospace Craft' },
  [UnitCategory.Drone]: { th: 'โดรนรบอัตโนมัติ', en: 'Autonomous Drone' },
  [UnitCategory.Naval]: { th: 'ยุทธนาวี', en: 'Naval Vessel' },
  [UnitCategory.Special]: { th: 'หน่วยปฏิบัติการพิเศษ', en: 'Special Ops' },
  [UnitCategory.Experimental]: { th: 'อาวุธทดลองระดับสูง', en: 'Experimental Apex' },
};

/**
 * Ordered master list of ALL 120 Faction Units (60 Vehicle/Air/Naval + 60 Infantry)
 * guaranteeing 120 100% unique standardized unit profiles (index 1..120).
 */
export const ALL_120_FACTION_UNITS: UnitClassId[] = [
  ...FACTION_ROSTER_60[FactionId.NovaAlliance],
  ...FACTION_ROSTER_60[FactionId.IronLegion],
  ...FACTION_ROSTER_60[FactionId.PhantomOrder],
  ...FACTION_ROSTER_60[FactionId.CrystalSyndicate],
  ...FACTION_INFANTRY_60[FactionId.NovaAlliance],
  ...FACTION_INFANTRY_60[FactionId.IronLegion],
  ...FACTION_INFANTRY_60[FactionId.CrystalSyndicate],
  ...FACTION_INFANTRY_60[FactionId.PhantomOrder],
];

const UNIT_PROFILE_INDEX_MAP = new Map<UnitClassId, number>(
  ALL_120_FACTION_UNITS.map((id, idx) => [id, idx + 1]),
);

/**
 * 100% Unique Commander / Operator / AI Node / Bio-Strain identifiers mapped 1-to-1 across all 120+ units.
 */
const UNIQUE_OPERATOR_BY_UNIT: Partial<Record<UnitClassId, string>> = {
  // FACTION 01 · TERRAN DOMINION (N01–N15)
  [UnitClassId.N01]: 'ผู้กอง กวินทร์ "เอจิส-01" ภาคิน',
  [UnitClassId.N02]: 'ร.ท. ปริยฉัตร "ลิงซ์-สวิฟต์" ธนกิจ',
  [UnitClassId.N03]: 'ร.อ. ณัฐชา "เรลช็อต-03" วรเวช',
  [UnitClassId.N04]: 'จ.ส.อ. ปวีณ์ "เซนติเนล-เอเอ" คงศักดิ์',
  [UnitClassId.N05]: 'พ.ต. ภควัต "แอตลาส-ไททัน" สิริโชค',
  [UnitClassId.N06]: 'ร.อ. ชยานนท์ "วอร์เดน-อาร์ค" พิพัฒน์',
  [UnitClassId.N07]: 'น.ต. ธีรภัทร "ฟอลคอน-เอ็กซ์" อัครเดช',
  [UnitClassId.N08]: 'น.ท. ลลิตา "สเปกตรา-สกาย" นวรัตน์',
  [UnitClassId.N09]: 'ร.อ. พชร "ไวเปอร์-แวง" วัฒนากูล',
  [UnitClassId.N10]: 'หน่วยนำร่องโดรน เทอร์แรน-N10',
  [UnitClassId.N11]: 'ร.อ. อริญชย์ "วัลคีรี-วีทอล" จิรวัฒน์',
  [UnitClassId.N12]: 'พลเรือตรี ศิวัช "เลเวียธาน" เดชา',
  [UnitClassId.N13]: 'น.อ. กฤตภาส "ไทรเดนต์-01" ชัยมงคล',
  [UnitClassId.N14]: 'น.ท. อนันดา "เนปจูน-ดีพ" สุวรรณ',
  [UnitClassId.N15]: 'พลเรือเอก รัชชานนท์ "ฮอไรซอน" ภักดี',

  // FACTION 02 · NEXUS MACHINE (I01–I15)
  [UnitClassId.I01]: 'แกนจักรกล NX-01 "จักเกอร์นอท"',
  [UnitClassId.I02]: 'หน่วยบดขยี้ NX-02 "ครัชเชอร์"',
  [UnitClassId.I03]: 'โหนดเพลิง NX-03 "เฮลฮาวด์"',
  [UnitClassId.I04]: 'ป้อมสกัด NX-04 "ไอรอนแคลด"',
  [UnitClassId.I05]: 'วอร์เฟรม NX-05 "โกไลแอธ"',
  [UnitClassId.I06]: 'ระบบยิงวิถีโค้ง NX-06 "ดูมบริงเกอร์"',
  [UnitClassId.I07]: 'โดรนขับไล่ NX-07 "วอร์ฮอว์ก"',
  [UnitClassId.I08]: 'ยานทิ้งระเบิด NX-08 "ธันเดอร์โบลต์"',
  [UnitClassId.I09]: 'จักรกลเวหา NX-09 "แรปเตอร์"',
  [UnitClassId.I10]: 'หน่วยทำลายตัวเอง NX-10 "เฟอร์เนซ"',
  [UnitClassId.I11]: 'หุ่นบินโจมตี NX-11 "แบนชี"',
  [UnitClassId.I12]: 'เรือจักรกล NX-12 "เดรดนอท"',
  [UnitClassId.I13]: 'เรือพิฆาต NX-13 "มอเลอร์"',
  [UnitClassId.I14]: 'เรือดำน้ำ AI NX-14 "อะบิสฮันเตอร์"',
  [UnitClassId.I15]: 'ป้อมลอยน้ำ NX-15 "ไอรอนฟอร์เทรส"',

  // FACTION 03 · XENOTH PRIME (V01–V15)
  [UnitClassId.V01]: 'สายพันธุ์ XN-01 "แฟนธอมไพรม์"',
  [UnitClassId.V02]: 'นักล่าเงา XN-02 "ไนต์เฉด"',
  [UnitClassId.V03]: 'อสูรสังหาร XN-03 "รีปเปอร์เซเว่น"',
  [UnitClassId.V04]: 'ผู้รบกวนชีวภาพ XN-04 "แบล็กเอาต์"',
  [UnitClassId.V05]: 'นักรบคมมีด XN-05 "เรธเบลด"',
  [UnitClassId.V06]: 'ปืนใหญ่ชีวภาพ XN-06 "ไนต์ฟอลล์"',
  [UnitClassId.V07]: 'ปีกเงา XN-07 "ไนต์วิง"',
  [UnitClassId.V08]: 'ผู้โปรยสปอร์ XN-08 "เรเวนเอ็กซ์"',
  [UnitClassId.V09]: 'เหยี่ยวเงา XN-09 "โกสต์ทาลอน"',
  [UnitClassId.V10]: 'ฝูงชีวภาพ XN-10 "สเปกเตอร์"',
  [UnitClassId.V11]: 'โหนดรบกวน XN-11 "อีคลิปส์"',
  [UnitClassId.V12]: 'อสูรสมุทร XN-12 "ดาร์กเลเวียธาน"',
  [UnitClassId.V13]: 'เขี้ยวเงียบ XN-13 "ไซเลนต์แฟง"',
  [UnitClassId.V14]: 'เงาใต้น้ำ XN-14 "อะบิสโกสต์"',
  [UnitClassId.V15]: 'มหาอาร์กชีวภาพ XN-15 "แชโดว์อาร์ก"',

  // FACTION 04 · NOVA ASCENDANCY (T01–T15)
  [UnitClassId.T01]: 'แกนควอนตัม NV-01 "ไททันไพรม์"',
  [UnitClassId.T02]: 'ผู้พิทักษ์ NV-02 "การ์เดียน"',
  [UnitClassId.T03]: 'รถถังผลึก NV-03 "ควอนตัมเอ็กซ์"',
  [UnitClassId.T04]: 'โครงข่ายโล่ NV-04 "เอจิสกริด"',
  [UnitClassId.T05]: 'มหาไททัน NV-05 "โคลอสซัส"',
  [UnitClassId.T06]: 'ปืนวงโคจร NV-06 "เจเนซิสอาร์ค"',
  [UnitClassId.T07]: 'วิหคแสง NV-07 "ฟีนิกซ์เจ็ต"',
  [UnitClassId.T08]: 'ยานสุริยะ NV-08 "เฮลิออสโนวา"',
  [UnitClassId.T09]: 'ไตรศูลเวหา NV-09 "เซอร์เบอรัส"',
  [UnitClassId.T10]: 'โหนดพยากรณ์ NV-10 "ออราเคิล"',
  [UnitClassId.T11]: 'เทวทูตแสง NV-11 "เซราฟ"',
  [UnitClassId.T12]: 'เรือธงผลึก NV-12 "เวิลด์เบรกเกอร์"',
  [UnitClassId.T13]: 'เรือพายุ NV-13 "สตอร์มการ์ด"',
  [UnitClassId.T14]: 'โซนาร์แสง NV-14 "ดีพออราเคิล"',
  [UnitClassId.T15]: 'เรือบรรทุกหลัก NV-15 "เจเนซิสคอร์"',

  // FACTION 01 INFANTRY · TERRAN DOMINION (NF01–NF15)
  [UnitClassId.NF01]: 'พลทหาร อัครวินท์ "ไรเฟิล-วัน" สุขเจริญ',
  [UnitClassId.NF02]: 'ส.ต. พีรณัฐ "สตอร์มเบรก" รัตนพล',
  [UnitClassId.NF03]: 'ส.อ. กิตติภพ "มินิกัน-ทรี" วงศ์สุวรรณ',
  [UnitClassId.NF04]: 'จ.ส.ต. ภัทรวดี "อีเกิลอาย" โชติช่วง',
  [UnitClassId.NF05]: 'ส.อ. นนทกร "สกายร็อกเก็ต" มณีรัตน์',
  [UnitClassId.NF06]: 'ร.ต.หญิง ณัฐนิชา "ไลฟ์บีม" แพทย์สนาม',
  [UnitClassId.NF07]: 'จ.ส.ท. ปณต "นาโนเรนช์" วิศวกรรบ',
  [UnitClassId.NF08]: 'ส.ท. ศิวกร "ช็อกเบลาสต์" แสนกล้า',
  [UnitClassId.NF09]: 'ส.อ. จิรายุ "แฟลชบอมบ์" เพชรนิล',
  [UnitClassId.NF10]: 'จ.ส.ต. ธนดล "สกายล็อก" กันอากาศ',
  [UnitClassId.NF11]: 'จ.ส.อ. บดินทร์ "เอจิสวอลล์" โล่แสง',
  [UnitClassId.NF12]: 'ร.ท. คณิน "มิดไนต์เรนเจอร์" พรางเงา',
  [UnitClassId.NF13]: 'ร.อ. ภูวนารถ "เอ็กโซสไตรเกอร์" จักรกล',
  [UnitClassId.NF14]: 'ร.อ. วีรภัทร "ซันพลาสมา" เปลวฟ้า',
  [UnitClassId.NF15]: 'พลจัตวา อธิป "เทอร์แรนไพรม์" บัญชาการ',

  // FACTION 02 INFANTRY · NEXUS MACHINE (IR01–IR15)
  [UnitClassId.IR01]: 'แอนดรอยด์แนวหน้า NX-I01 "สตีลฟิสต์"',
  [UnitClassId.IR02]: 'หุ่นจู่โจม NX-I02 "แบล็กเรด"',
  [UnitClassId.IR03]: 'หุ่นปืนกล NX-I03 "วูลแคนไฟร์"',
  [UnitClassId.IR04]: 'หุ่นทะลวง NX-I04 "แฮมเมอร์เบรก"',
  [UnitClassId.IR05]: 'โดรนทำลายล้าง NX-I05 "บลาสต์คิง"',
  [UnitClassId.IR06]: 'หุ่นเจาะเกราะ NX-I06 "อาร์เมอร์คิล"',
  [UnitClassId.IR07]: 'จักรกลเพลิง NX-I07 "อินเฟอร์โน"',
  [UnitClassId.IR08]: 'แอนดรอยด์หนัก NX-I08 "ไอรอนช็อต"',
  [UnitClassId.IR09]: 'หุ่นซ่อมสนาม NX-I09 "อาร์คเวลเดอร์"',
  [UnitClassId.IR10]: 'หน่วยฟื้นฟูนาโน NX-I10 "สติมคอร์"',
  [UnitClassId.IR11]: 'หุ่นเกราะหนัก NX-I11 "ไททันวอล์ก"',
  [UnitClassId.IR12]: 'จักรกลคลั่ง NX-I12 "เรดฟิวรี"',
  [UnitClassId.IR13]: 'หุ่นเรลกัน NX-I13 "ไฮเปอร์สแลก"',
  [UnitClassId.IR14]: 'หุ่นวางกับดัก NX-I14 "ไนต์ซาโบ"',
  [UnitClassId.IR15]: 'ขุนศึกจักรกล NX-I15 "วอร์ลอร์ดโอเมก้า"',

  // FACTION 04 INFANTRY · NOVA ASCENDANCY (XS01–XS15)
  [UnitClassId.XS01]: 'สายพันธุ์รุม XN-S01 "สวอร์มลิง"',
  [UnitClassId.XS02]: 'นักล่ากรงเล็บ XN-S02 "คลอว์สตอล์กเกอร์"',
  [UnitClassId.XS03]: 'อสูรพ่นกรด XN-S03 "แอซิดสปิตเตอร์"',
  [UnitClassId.XS04]: 'พรานพิษ XN-S04 "เวนอมฮันเตอร์"',
  [UnitClassId.XS05]: 'จอมมุดดิน XN-S05 "เบอร์โรเวอร์"',
  [UnitClassId.XS06]: 'สปอร์ฟื้นฟู XN-S06 "ไบโอฮีลเลอร์"',
  [UnitClassId.XS07]: 'อสูรหนาม XN-S07 "สไปน์ชูตเตอร์"',
  [UnitClassId.XS08]: 'นักฉีกเกราะ XN-S08 "แรเวเจอร์"',
  [UnitClassId.XS09]: 'กระดองเหล็ก XN-S09 "คาราเพซการ์ด"',
  [UnitClassId.XS10]: 'ผู้ชักใย XN-S10 "เว็บคาสเตอร์"',
  [UnitClassId.XS11]: 'นักกระโจน XN-S11 "ลีปเปอร์"',
  [UnitClassId.XS12]: 'นางพญาฝูง XN-S12 "บรูดมาเธอร์"',
  [UnitClassId.XS13]: 'ยักษ์กลายพันธุ์ XN-S13 "มิวแทนต์บรูต"',
  [UnitClassId.XS14]: 'อสูรบรรพกาล XN-S14 "ไบโอไททัน"',
  [UnitClassId.XS15]: 'จ้าวรังมฤตยู XN-S15 "ไฮฟ์โอเวอร์ลอร์ด"',

  // FACTION 03 INFANTRY · XENOTH PRIME (VS01–VS15)
  [UnitClassId.VS01]: 'นักรบชีวภาพ XN-V01 "ไซเบอร์สเก๊าต์"',
  [UnitClassId.VS02]: 'องครักษ์เงา XN-V02 "ออโตมาตัน"',
  [UnitClassId.VS03]: 'พลพัลส์สุญญากาศ XN-V03 "พัลส์คอร์"',
  [UnitClassId.VS04]: 'พลซุ่มยิงมิติ XN-V04 "ออปติกเอ็กซ์"',
  [UnitClassId.VS05]: 'ผู้ถือลำแสง XN-V05 "โฟตอนบีม"',
  [UnitClassId.VS06]: 'นักรบกวนคลื่น XN-V06 "เทสลาโหนด"',
  [UnitClassId.VS07]: 'หน่วยสมานเซลล์ XN-V07 "รีแพร์โหนด"',
  [UnitClassId.VS08]: 'ผู้แทรกซึม XN-V08 "อินฟิลเทรเตอร์"',
  [UnitClassId.VS09]: 'หน่วยเจาะระบบ XN-V09 "ไซเบอร์แฮก"',
  [UnitClassId.VS10]: 'ผู้กางบาเรีย XN-V10 "ชิลด์เมทริกซ์"',
  [UnitClassId.VS11]: 'พลพลาสมา XN-V11 "พลาสมาทรูเปอร์"',
  [UnitClassId.VS12]: 'นักฆ่าข้ามมิติ XN-V12 "เฟสแอสซาซิน"',
  [UnitClassId.VS13]: 'อสูรเกราะหนัก XN-V13 "เฮฟวีเมค"',
  [UnitClassId.VS14]: 'ผู้พิฆาต XN-V14 "เนเมซิสไพรม์"',
  [UnitClassId.VS15]: 'จอมบงการ XN-V15 "โอเวอร์ลอร์ด"',

  // Core & Special Units
  [UnitClassId.NeonHarvester]: 'หัวหน้าวิศวกร สินธร "คริสตัลไมเนอร์"',
  [UnitClassId.StealthCommando]: 'หน่วยรบพิเศษ โกสต์-ซีโร่ "สไนเปอร์"',
  [UnitClassId.TeslaHoverTank]: 'ดร. ธนาธิป "เทสลาโวลต์" อัศวเทพ',
  [UnitClassId.ShieldAegisCarrier]: 'ร.อ. พิมพ์ชนก "เอจิสชิลด์" คุ้มภัย',
  [UnitClassId.OrbitalDreadnought]: 'พลอากาศเอก วัชรินทร์ "ออร์บิทัลวัน"',
  [UnitClassId.AegisTank]: 'จ.ส.อ. ปริญญา "วอร์ฮอร์ส" กิตติ',
  [UnitClassId.StriderInfantry]: 'หมู่รบพิเศษ สไตรเดอร์-อัลฟา',
  [UnitClassId.SpecterSkimmer]: 'ส.อ. ชนินทร์ "สกิมเมอร์เจ็ต"',
  [UnitClassId.VanguardWalker]: 'ร.ท. พงศกร "แวนการ์ดเมค"',
  [UnitClassId.PrismCrawler]: 'ร.อ. วิศรุต "ปริซึมบีม"',
  [UnitClassId.ValkyrieDrone]: 'ระบบนำร่อง วัลคีรีโดรน',
  [UnitClassId.ApexExperimental]: 'ผู้บัญชาการอาวุธทดลอง เอเพ็กซ์โอเมก้า',
};

const ALL_HUD_STYLES: PortraitHudOverlayStyle[] = [
  'crosshair_lock',
  'hex_matrix',
  'sonar_rings',
  'stealth_trioptic',
  'quantum_orbit',
  'artillery_arc',
  'flight_horizon',
  'heavy_brackets',
];

const ALL_PARTICLE_STYLES: PortraitParticleStyle[] = [
  'plasma_motes',
  'furnace_sparks',
  'emp_arcs',
  'quantum_shards',
  'sonar_bubbles',
  'data_rain',
];

const MOTION_LABELS_TH: Record<PortraitHudOverlayStyle, string> = {
  crosshair_lock: 'สแกนล็อกเป้าหมายความแม่นยำสูง',
  hex_matrix: 'โครงข่ายเกราะพลังงานหกเหลี่ยม',
  sonar_rings: 'เรดาร์คลื่นโซนาร์ยุทธนาวี',
  stealth_trioptic: 'ระบบพรางตัวไตรออปติกลอบเร้น',
  quantum_orbit: 'วงโคจรอนุภาคควอนตัมอัตโนมัติ',
  artillery_arc: 'คำนวณวิถีโค้งปืนใหญ่พิสัยไกล',
  flight_horizon: 'เส้นขอบฟ้าอากาศยานยุทธวิธี',
  heavy_brackets: 'เกราะหนักป้อมปราการจู่โจม',
};

const SECONDARY_GLOW_PALETTE = [
  '#00F0FF',
  '#35BFFF',
  '#FF6B35',
  '#43E68B',
  '#C084FC',
  '#FFC247',
  '#38BDF8',
  '#FB7185',
  '#34D399',
  '#A78BFA',
  '#FBBF24',
  '#22D3EE',
];

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function seededFloat(seed: number, salt: number): number {
  const x = Math.sin(seed * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * Classifies a unit into its Sound Effects audio archetype (SFX only — zero voice acting).
 */
export function getUnitAudioArchetype(classId: UnitClassId): UnitAudioArchetype {
  const tpl = UNIT_TEMPLATES[classId];
  if (!tpl) return 'vehicle';
  if (tpl.isAircraft || tpl.category === UnitCategory.Aircraft || tpl.category === UnitCategory.Drone) {
    return 'aircraft';
  }
  if (tpl.isNaval || tpl.category === UnitCategory.Naval) return 'naval';
  if (tpl.category === UnitCategory.Walker || tpl.category === UnitCategory.Experimental) {
    return 'mech';
  }
  if (
    tpl.category === UnitCategory.Infantry ||
    tpl.isInfantry60 ||
    (tpl.category === UnitCategory.Special && tpl.armorClass === ArmorClass.Light)
  ) {
    return 'infantry';
  }
  return 'vehicle';
}

function computeUniqueMotionDNA(
  id: string,
  factionId: FactionId,
  category: UnitCategory,
  isAir: boolean,
  isNaval: boolean,
  canCloak: boolean,
  isBuilding: boolean,
  profileNumber: number | null = null,
): PortraitMotionDNA {
  const h1 = hashString(id);
  const h2 = hashString(`${id}::motion_v3::${factionId}`);
  const ord = profileNumber ?? (h1 % 120) + 1;

  let hudOverlay: PortraitHudOverlayStyle;
  if (isBuilding) {
    hudOverlay = h1 % 2 === 0 ? 'hex_matrix' : 'quantum_orbit';
  } else if (isNaval) {
    hudOverlay = ord % 3 === 0 ? 'sonar_rings' : ord % 3 === 1 ? 'crosshair_lock' : 'heavy_brackets';
  } else if (canCloak) {
    hudOverlay = ord % 2 === 0 ? 'stealth_trioptic' : 'hex_matrix';
  } else if (isAir) {
    hudOverlay = ord % 3 === 0 ? 'flight_horizon' : ord % 3 === 1 ? 'crosshair_lock' : 'stealth_trioptic';
  } else if (category === UnitCategory.Artillery) {
    hudOverlay = 'artillery_arc';
  } else {
    hudOverlay = ALL_HUD_STYLES[(ord + (h1 % 3)) % ALL_HUD_STYLES.length];
  }

  let particleStyle: PortraitParticleStyle;
  if (isNaval) particleStyle = 'sonar_bubbles';
  else if (factionId === FactionId.IronLegion) particleStyle = ord % 2 === 0 ? 'furnace_sparks' : 'plasma_motes';
  else if (factionId === FactionId.PhantomOrder) particleStyle = ord % 2 === 0 ? 'emp_arcs' : 'data_rain';
  else if (factionId === FactionId.CrystalSyndicate) particleStyle = ord % 2 === 0 ? 'quantum_shards' : 'data_rain';
  else particleStyle = ALL_PARTICLE_STYLES[ord % ALL_PARTICLE_STYLES.length];

  const phi = (ord * 0.61803398875) % 1;
  const phi2 = (ord * 0.38196601125 + seededFloat(h1, 2) * 0.15) % 1;
  const idleDurationSec = Number((5.4 + ord * 0.047 + seededFloat(h1, 1) * 0.3).toFixed(2));
  const phaseOffsetSec = Number((-(ord * 0.071 + seededFloat(h2, 3) * 0.4)).toFixed(2));
  const panX = Number((2.0 + phi * 4.8).toFixed(1));
  const panY = Number((1.3 + phi2 * 3.1).toFixed(1));
  const yawDeg = Number((2.8 + ((ord * 7) % 60) * 0.11).toFixed(1));
  const pitchDeg = Number((1.1 + ((ord * 11) % 30) * 0.09).toFixed(1));
  const baseScale = Number((1.04 + phi * 0.045).toFixed(3));
  const focalYPercent =
    factionId === FactionId.IronLegion ? 18 : factionId === FactionId.PhantomOrder ? 16 : 14;
  const radarSpeed = Number((((ord % 2 === 0 ? 1 : -1) * (1.2 + phi * 2.8))).toFixed(2));
  const scanDurationSec = Number((2.0 + phi2 * 3.0).toFixed(2));
  const secondaryGlowHex = SECONDARY_GLOW_PALETTE[ord % SECONDARY_GLOW_PALETTE.length];
  const dnaCode =
    profileNumber !== null
      ? `DNA-${String(profileNumber).padStart(3, '0')}-${((h1 ^ h2) & 0xff).toString(16).toUpperCase().padStart(2, '0')}`
      : `DNA-${((h1 ^ h2) & 0xffff).toString(16).toUpperCase().padStart(4, '0')}`;

  return {
    dnaCode,
    idleDurationSec,
    phaseOffsetSec,
    panX,
    panY,
    yawDeg,
    pitchDeg,
    baseScale,
    mirrorX: false,
    focalYPercent,
    hudOverlay,
    particleStyle,
    radarSpeed,
    scanDurationSec,
    secondaryGlowHex,
    motionStyleLabelTh: MOTION_LABELS_TH[hudOverlay],
  };
}

function resolveTier(creditCost: number, category: UnitCategory): 1 | 2 | 3 | 4 {
  if (category === UnitCategory.Experimental || creditCost >= 1200) return 4;
  if (creditCost >= 520) return 3;
  if (creditCost >= 220) return 2;
  return 1;
}

function buildActiveAbilities(
  classId: UnitClassId,
  factionId: FactionId,
): AaaUnitAbilitySpec[] {
  const tpl = UNIT_TEMPLATES[classId];
  const abilities: AaaUnitAbilitySpec[] = [];

  if (tpl.canCloak) {
    abilities.push({
      id: `${classId}_stealth_field`,
      nameTh: 'เปิดม่านพรางตัวเชิงแสง',
      nameEn: 'Active Phase Cloak',
      cooldownSec: 18,
      descriptionTh: 'ซ่อนตัวจากเรดาร์ศัตรูชั่วคราวและเพิ่มโบนัสโจมตีครั้งแรกจากเงามืด +35%',
    });
  }
  if (tpl.isHarvester) {
    abilities.push({
      id: `${classId}_overclock_drill`,
      nameTh: 'เร่งเครื่องขุดผลึกโอเวอร์ไดรฟ์',
      nameEn: 'Cryo-Drill Overdrive',
      cooldownSec: 25,
      descriptionTh: 'เพิ่มความเร็วการสกัดแร่ +40% เป็นเวลา 10 วินาทีพร้อมกางเกราะเสริมห้องบรรทุก',
    });
  }
  if ((tpl.repairAuraHpPerSec ?? 0) > 0 || (tpl.shieldAuraPerSec ?? 0) > 0) {
    const isShieldAura = (tpl.shieldAuraPerSec ?? 0) > 0;
    abilities.push({
      id: `${classId}_nano_pulse`,
      nameTh: isShieldAura ? 'ขยายโดมโล่พลังงานสนับสนุน' : 'ลำแสงซ่อมแซมนาโนฉุกเฉิน',
      nameEn: isShieldAura ? 'Aegis Shield Projection' : 'Nano-Repair Surge',
      cooldownSec: 20,
      descriptionTh: 'ฟื้นฟูโล่พลังงานและซ่อมแซมโครงสร้างให้หน่วยฝ่ายเดียวกันในรัศมีรอบตัวทันที',
    });
  }
  if (tpl.splashRadius > 0.6 || tpl.category === UnitCategory.Artillery) {
    abilities.push({
      id: `${classId}_barrage_salvo`,
      nameTh: 'ระดมยิงถล่มพิกัด',
      nameEn: 'Saturation Barrage',
      cooldownSec: 28,
      descriptionTh: 'ยิงชุดกระสุนแรงระเบิดสูงต่อเนื่องขยายรัศมีทำลายล้างใส่แนวรับและอาคารศัตรู',
    });
  }
  if (tpl.isAircraft) {
    abilities.push({
      id: `${classId}_afterburner`,
      nameTh: 'เร่งเครื่องไอพ่นหลบหลีก',
      nameEn: 'Tactical Afterburner',
      cooldownSec: 16,
      descriptionTh: 'เพิ่มความเร็วบิน +35% และปล่อยพลุเบี่ยงเบนมิสไซล์ต่อต้านอากาศยาน',
    });
  }
  if (abilities.length === 0) {
    const factionFallback: Record<FactionId, AaaUnitAbilitySpec> = {
      [FactionId.NovaAlliance]: {
        id: `${classId}_tactical_lock`,
        nameTh: 'ล็อกเป้าแม่นยำเทอร์แรน',
        nameEn: 'Precision Targeting Link',
        cooldownSec: 22,
        descriptionTh: 'เพิ่มความแม่นยำและอัตรายิงอาวุธหลัก +20% เป็นเวลา 8 วินาที',
      },
      [FactionId.IronLegion]: {
        id: `${classId}_overcharge_core`,
        nameTh: 'โอเวอร์โหลดแกนเตาปฏิกรณ์',
        nameEn: 'Nexus Core Overdrive',
        cooldownSec: 24,
        descriptionTh: 'เร่งพลังงานแกนจักรกลเพิ่มพลังโจมตี +25% และต้านทานแรงกระแทก',
      },
      [FactionId.PhantomOrder]: {
        id: `${classId}_bio_surge`,
        nameTh: 'กระตุ้นต่อมชีวภาพเซนอธ',
        nameEn: 'Xenoth Adrenal Surge',
        cooldownSec: 18,
        descriptionTh: 'เร่งความเร็วเคลื่อนที่และอัตรายิงอาวุธชีวภาพ +22% ชั่วคราว',
      },
      [FactionId.CrystalSyndicate]: {
        id: `${classId}_prism_aegis`,
        nameTh: 'ขยายม่านผลึกควอนตัม',
        nameEn: 'Harmonic Prism Barrier',
        cooldownSec: 26,
        descriptionTh: 'ฟื้นฟูโล่พลังงานทันที 35% และสะท้อนความเสียหายส่วนหนึ่งกลับใส่ผู้โจมตี',
      },
    };
    abilities.push(factionFallback[factionId]);
  }

  return abilities;
}

function buildPassiveAbilities(
  classId: UnitClassId,
  factionId: FactionId,
): AaaUnitAbilitySpec[] {
  const tpl = UNIT_TEMPLATES[classId];
  const passives: AaaUnitAbilitySpec[] = [];

  if (tpl.maxShield > 0) {
    passives.push({
      id: `${classId}_shield_regen`,
      nameTh: 'โครงข่ายโล่พลังงานฟื้นฟูอัตโนมัติ',
      nameEn: 'Regenerative Energy Shield',
      triggerTh: 'ทำงานเมื่อพ้นการปะทะ 4 วินาที',
      descriptionTh: `ฟื้นฟูเกราะพลังงานสูงสุด ${tpl.maxShield} หน่วยอย่างต่อเนื่องเมื่อไม่อยู่ภายใต้การยิง`,
    });
  }
  if ((tpl.empDuration ?? 0) > 0) {
    passives.push({
      id: `${classId}_emp_disruptor`,
      nameTh: 'คลื่นแม่เหล็กไฟฟ้าตัดระบบศัตรู',
      nameEn: 'EMP System Disruption',
      triggerTh: 'ทำงานเมื่อกระสุนกระทบเป้าหมาย',
      descriptionTh: `ทำให้ระบบขับเคลื่อนและอาวุธศัตรูชะงักนาน ${tpl.empDuration} วินาที`,
    });
  }
  if ((tpl.chainTargets ?? 0) > 1) {
    passives.push({
      id: `${classId}_arc_chain`,
      nameTh: 'กระแสพลังงานชิ่งหลายเป้าหมาย',
      nameEn: 'Multi-Target Arc Chain',
      triggerTh: 'ทำงานอัตโนมัติทุกการยิง',
      descriptionTh: `สายฟ้าพลังงานสามารถชิ่งต่อเนื่องได้สูงสุด ${tpl.chainTargets} เป้าหมายใกล้เคียง`,
    });
  }
  if ((tpl.bioRegenPerSec ?? 0) > 0) {
    passives.push({
      id: `${classId}_bio_regen`,
      nameTh: 'ฟื้นฟูเซลล์เนื้อเยื่ออัตโนมัติ',
      nameEn: 'Cellular Regeneration',
      triggerTh: 'ทำงานต่อเนื่องตลอดเวลา',
      descriptionTh: `ฟื้นฟูพลังชีวิตอย่างต่อเนื่อง +${tpl.bioRegenPerSec} HP/วินาที`,
    });
  }

  const factionPassive: Record<FactionId, AaaUnitAbilitySpec> = {
    [FactionId.NovaAlliance]: {
      id: `${classId}_terran_composite`,
      nameTh: 'เกราะไทเทเนียมคอมโพสิต',
      nameEn: 'Composite Ceramic Plating',
      triggerTh: 'ติดตัวถาวร',
      descriptionTh: 'ลดความเสียหายจากแรงระเบิดและสะเก็ดกระสุนพร้อมระบบช่วยเล็งอัตโนมัติ',
    },
    [FactionId.IronLegion]: {
      id: `${classId}_nexus_chassis`,
      nameTh: 'โครงสร้างจักรกลอัตโนมัติ',
      nameEn: 'Autonomous AI Frame',
      triggerTh: 'ติดตัวถาวร',
      descriptionTh: 'ต้านทานสถานะขวัญเสียและเพิ่มความทนทานของโครงสร้างเกราะหนัก',
    },
    [FactionId.PhantomOrder]: {
      id: `${classId}_xenoth_carapace`,
      nameTh: 'เกราะไคตินปรับสภาพชีวภาพ',
      nameEn: 'Adaptive Bio-Carapace',
      triggerTh: 'ติดตัวถาวร',
      descriptionTh: 'เคลื่อนที่รวดเร็วในภูมิประเทศขรุขระและฟื้นฟูเซลล์เนื้อเยื่ออย่างช้าๆ',
    },
    [FactionId.CrystalSyndicate]: {
      id: `${classId}_nova_resonance`,
      nameTh: 'การสั่นพ้องผลึกควอนตัม',
      nameEn: 'Quantum Crystal Resonance',
      triggerTh: 'ติดตัวถาวร',
      descriptionTh: 'ฟื้นฟูพลังชีวิตอัตโนมัติและเพิ่มประสิทธิภาพการเจาะโล่ศัตรู',
    },
  };
  passives.push(factionPassive[factionId]);
  return passives;
}

function buildAaaUnitSpec(
  classId: UnitClassId,
  factionId: FactionId,
  profileNumber: number | null,
): AaaUnitProfileSpec {
  const tpl = UNIT_TEMPLATES[classId];
  const factionProfile = AAA_FACTION_PROFILES[factionId];
  const producer = BUILDING_TEMPLATES[tpl.producedBy];
  const codeBadge = tpl.rosterCode ?? classId.slice(0, 5).toUpperCase();
  const tier = resolveTier(tpl.creditCost, tpl.category);
  const archetype = getUnitAudioArchetype(classId);
  const catMeta = CATEGORY_LABELS[tpl.category] ?? { th: 'หน่วยรบ', en: 'Combat Unit' };

  const domain: 'Ground' | 'Air' | 'Naval' | 'Orbital' = tpl.isAircraft
    ? tpl.category === UnitCategory.Experimental
      ? 'Orbital'
      : 'Air'
    : tpl.isNaval
      ? 'Naval'
      : 'Ground';

  const dps = Number((tpl.damage / Math.max(0.2, tpl.attackCooldown)).toFixed(1));
  const popCost =
    tpl.category === UnitCategory.Experimental
      ? 6
      : tpl.category === UnitCategory.Walker || tpl.isNaval
        ? 3
        : tpl.category === UnitCategory.Infantry || tpl.isInfantry60
          ? 1
          : 2;
  const isHeavyOrApex =
    tier >= 3 ||
    tpl.category === UnitCategory.Walker ||
    tpl.category === UnitCategory.Experimental ||
    Boolean(tpl.isNaval);

  const factionSlug = factionProfile.factionNameEn.replace(/\s+/g, '');
  const assetPrefix = `${factionSlug}_${codeBadge.replace(/[^A-Za-z0-9]/g, '')}`;

  const materialTuning: Record<
    FactionId,
    { metallic: number; roughness: number; clearcoat: number; finishTh: string }
  > = {
    [FactionId.NovaAlliance]: {
      metallic: 0.78,
      roughness: 0.34,
      clearcoat: 0.45,
      finishTh: 'ไทเทเนียมคอมโพสิตเคลือบด้านตัดขอบเซรามิก',
    },
    [FactionId.IronLegion]: {
      metallic: 0.92,
      roughness: 0.28,
      clearcoat: 0.2,
      finishTh: 'เหล็กกล้าแกรไฟต์ดำปัดเงาพร้อมร่องระบายความร้อน',
    },
    [FactionId.PhantomOrder]: {
      metallic: 0.35,
      roughness: 0.26,
      clearcoat: 0.85,
      finishTh: 'เปลือกไคตินชีวภาพเรืองแสงพร้อมชั้นเคลือบออร์แกนิก',
    },
    [FactionId.CrystalSyndicate]: {
      metallic: 0.84,
      roughness: 0.18,
      clearcoat: 0.95,
      finishTh: 'อัลลอยด์ทองคำขาวผสานผลึกมรกตควอนตัมโปร่งแสง',
    },
  };
  const mat = materialTuning[factionId];

  const compatibleTechIds = TECH_UPGRADE_LIST.filter((t) => {
    if (tpl.category === UnitCategory.Infantry || tpl.isInfantry60) {
      return t.category === 'weapons' || t.category === 'armor' || t.category === 'tactics';
    }
    if (tpl.isAircraft) {
      return t.category === 'weapons' || t.category === 'tactics' || t.category === 'production';
    }
    return t.tier <= tier + 1;
  })
    .slice(0, 4)
    .map((t) => t.id);

  const scaleMeters =
    tpl.category === UnitCategory.Infantry || tpl.isInfantry60
      ? '2.1m × 1.1m × 1.0m'
      : tpl.category === UnitCategory.Experimental
        ? '18.4m × 11.2m × 14.0m'
        : tpl.isNaval
          ? '26.0m × 8.5m × 9.2m'
          : tpl.isAircraft
            ? '11.5m × 9.4m × 3.8m'
            : tpl.category === UnitCategory.Walker
              ? '9.6m × 5.4m × 6.2m'
              : '7.4m × 4.2m × 3.1m';

  const weaponName = tpl.weaponType || 'ปืนใหญ่พลังงานยุทธวิธี';

  return {
    unitIdentity: {
      id: classId,
      profileNumber,
      codeBadge,
      nameTh: tpl.name,
      nameEn: tpl.designation ?? `${factionProfile.factionNameEn} ${codeBadge}`,
      designation: tpl.designation ?? `${codeBadge} · ${catMeta.en}`,
      callsign: UNIQUE_OPERATOR_BY_UNIT[classId] ?? `${tpl.name} · ${codeBadge}`,
      tier,
    },
    factionIdentity: factionProfile,
    unitCategory: {
      category: tpl.category,
      labelTh: catMeta.th,
      labelEn: catMeta.en,
    },
    unitClass: {
      classId,
      roleTh: tpl.role,
      armorClass: tpl.armorClass,
      armorLabelTh: ARMOR_LABELS_TH[tpl.armorClass],
      domain,
      silhouetteClass:
        tpl.category === UnitCategory.Infantry || tpl.isInfantry60
          ? 'Humanoid Exo-Trooper'
          : tpl.category === UnitCategory.Walker
            ? 'Bipedal Assault Mech'
            : tpl.isAircraft
              ? 'Swept-Wing Aerospace'
              : tpl.isNaval
                ? 'Armored Warship Hull'
                : 'Low-Profile Tracked/Hover Chassis',
    },
    model3D: {
      meshAssetPath: `/Game/Units/${factionSlug}/Meshes/SKM_${assetPrefix}`,
      geometryPipeline:
        tpl.category === UnitCategory.Infantry || tpl.isInfantry60
          ? 'Skeletal Mesh + Modular Armor Sockets'
          : 'Nanite Hybrid Hull + Articulated Turret Rig',
      lodCount: 4,
      naniteEnabled: tpl.category !== UnitCategory.Infantry && !tpl.isInfantry60,
      triangleBudget: isHeavyOrApex ? 68000 : tpl.category === UnitCategory.Infantry ? 24500 : 42000,
      scaleMeters,
      hardpoints: tier >= 3 ? 4 : tier === 2 ? 2 : 1,
    },
    textures: {
      resolution: isHeavyOrApex ? '4096x4096' : '2048x2048',
      albedoMap: `/Game/Textures/Units/${factionSlug}/T_${assetPrefix}_BaseColor`,
      normalMap: `/Game/Textures/Units/${factionSlug}/T_${assetPrefix}_Normal`,
      ormMap: `/Game/Textures/Units/${factionSlug}/T_${assetPrefix}_ORM`,
      emissiveMap: `/Game/Textures/Units/${factionSlug}/T_${assetPrefix}_Emissive`,
      texelDensity: isHeavyOrApex ? '10.24 px/cm' : '7.68 px/cm',
    },
    pbrMaterials: {
      masterMaterial: factionProfile.masterShaderPath,
      primaryFinishTh: mat.finishTh,
      metallic: mat.metallic,
      roughness: mat.roughness,
      clearcoat: mat.clearcoat,
      emissiveHex: factionProfile.primaryHex,
      emissiveStrength: tier >= 3 ? 6.5 : 4.2,
    },
    weaponConfiguration: {
      primaryWeaponName: weaponName,
      weaponSystemType: tpl.isAircraft
        ? 'Air-to-Surface / Air-to-Air Pod'
        : tpl.category === UnitCategory.Artillery
          ? 'Long-Range Ballistic / Plasma Siege'
          : tpl.canCloak
            ? 'Suppressed Precision Strike'
            : 'Direct-Fire Tactical Turret',
      damageClass: tpl.weaponType,
      fireMode:
        tpl.attackCooldown <= 0.65
          ? 'Rapid Burst'
          : tpl.splashRadius > 0.5
            ? 'Heavy Salvo'
            : 'Precision Single',
      muzzleCount: tier >= 3 ? 2 : 1,
      rangeMeters: Math.round(tpl.attackRange * 12),
      reloadSec: Number(tpl.attackCooldown.toFixed(2)),
      splashRadius: Number(tpl.splashRadius.toFixed(1)),
      projectileVfx: `NS_${factionSlug}_Proj_${codeBadge}`,
    },
    animationBlueprint: {
      animBpAsset: `ABP_${assetPrefix}`,
      locomotionRig:
        tpl.category === UnitCategory.Infantry || tpl.isInfantry60
          ? 'Full-Body Bipedal IK + Upper-Body AimOffset'
          : tpl.category === UnitCategory.Walker
            ? 'Hydraulic Bipedal Foot-IK + Recoil Suspension'
            : tpl.isAircraft
              ? 'VTOL Thruster Vectoring + Roll Bank Rig'
              : tpl.isNaval
                ? 'Buoyancy Pitch-Roll + Multi-Turret Azimuth'
                : 'Suspension Wheel/Tread Physics + Turret Recoil',
      states: ['Idle', 'Move', 'Deploy', 'Attack', 'Damaged', 'Destroy'],
      boneCount:
        tpl.category === UnitCategory.Infantry || tpl.isInfantry60
          ? 68
          : tpl.category === UnitCategory.Walker
            ? 54
            : 32,
      ikEnabled: true,
    },
    combatStatistics: {
      maxHp: tpl.maxHp,
      maxShield: tpl.maxShield,
      armor: tpl.armor,
      attackDamage: tpl.damage,
      dps,
      attackRange: tpl.attackRange,
      moveSpeed: Number(tpl.speed.toFixed(1)),
      visionRange: tpl.visionRange,
      fireCooldown: Number(tpl.attackCooldown.toFixed(2)),
      popCost,
    },
    activeAbilities: buildActiveAbilities(classId, factionId),
    passiveAbilities: buildPassiveAbilities(classId, factionId),
    visualEffects: {
      niagaraSystemPath: `/Game/VFX/Units/${factionSlug}/NS_${assetPrefix}`,
      muzzleFlash: `NS_Muzzle_${factionSlug}_${tier >= 3 ? 'Heavy' : 'Std'}`,
      propulsionTrail: tpl.isAircraft
        ? `NS_JetContrail_${factionSlug}`
        : tpl.isNaval
          ? 'NS_OceanWake_Foam'
          : tpl.category === UnitCategory.Infantry || tpl.isInfantry60
            ? 'NS_Footstep_Dust'
            : 'NS_TreadDust_HeatHaze',
      impactExplosion:
        tpl.splashRadius > 0.5 ? 'NS_Explosion_Large_Blast' : 'NS_Impact_Spark_Debris',
      shieldImpact: tpl.maxShield > 0 ? `NS_ShieldRipple_${factionSlug}` : 'NS_ArmorRicochet_Sparks',
      destructionFx: isHeavyOrApex ? 'NS_Catastrophic_ReactorBreach' : 'NS_Vehicle_Fireball_Smoke',
    },
    soundEffects: {
      sfxBankId: `SFX_${assetPrefix}`,
      archetype,
      selectCue: `SC_UI_Select_${archetype}`,
      moveLoopCue: `SC_Engine_${archetype}_Loop`,
      weaponFireCue: `SC_Weapon_${factionSlug}_${archetype}`,
      impactCue: tpl.splashRadius > 0.5 ? 'SC_Explosion_Heavy' : 'SC_Impact_Armor',
      destroyCue: isHeavyOrApex ? 'SC_Destroy_Massive' : 'SC_Destroy_Standard',
    },
    portraitAndIcon: {
      artStyle: '2d_illustrated',
      portraitAssetId: `TEX_2DPortrait_${assetPrefix}`,
      uiIconKey: classId,
      accentHex: factionProfile.primaryHex,
    },
    upgradeConfiguration: {
      upgradeTrackTh: `สายวิจัย ${factionProfile.factionNameEn} · Tier ${tier}`,
      compatibleTechIds,
      maxVeterancyRank: 3,
      veterancyScalingTh: 'ยศ 1–3: พลังโจมตี +12%/ขั้น · เกราะ +8%/ขั้น · ฟื้นฟูสนามรบ',
    },
    productionRequirements: {
      producerBuildingId: tpl.producedBy,
      producerNameTh: producer?.shortName ?? tpl.producedBy,
      creditCost: tpl.creditCost,
      buildTimeSec: tpl.buildTime,
      techRequirementTh:
        tier >= 4
          ? 'ต้องมีห้องวิจัยเทคโนโลยีขั้นสูง (Tier 4)'
          : tier === 3
            ? 'ต้องมีห้องวิจัยเทคโนโลยี (Tier 3)'
            : tier === 2
              ? `ผลิตที่ ${producer?.shortName ?? 'โรงงานผลิต'} (Tier 2)`
              : `ผลิตได้ทันทีที่ ${producer?.shortName ?? 'ค่ายผลิตพื้นฐาน'}`,
      powerImpact: tier >= 3 ? -6 : -2,
    },
    unitDescription: {
      summaryTh: `${tpl.name} (${codeBadge}) สังกัด ${factionProfile.factionNameEn} — ${tpl.role}`,
      battlefieldRoleTh: `ปฏิบัติการระดับ Tier ${tier} ในเขต${domain === 'Air' ? 'น่านฟ้า' : domain === 'Naval' ? 'ยุทธนาวี' : domain === 'Orbital' ? 'วงโคจร' : 'ภาคพื้นดิน'} ด้วยอาวุธ${weaponName}และ${mat.finishTh}`,
      loreBriefTh: `ออกแบบตามหลักนิยม ${factionProfile.doctrineTh} ของฝ่าย ${factionProfile.factionNameEn} เพื่อชิงความได้เปรียบเชิงยุทธวิธีในสมรภูมิ Neon War of the New Earth`,
    },
  };
}

const UNIT_PROFILE_CACHE = new Map<string, UnitProfileData>();

export function getUnitProfile(
  classId: UnitClassId,
  fallbackFactionId: FactionId = FactionId.NovaAlliance,
): UnitProfileData {
  const tpl = UNIT_TEMPLATES[classId];
  const factionId = tpl?.factionOnly ?? fallbackFactionId;
  const cacheKey = `aaa_v3::${classId}::${factionId}`;
  const cached = UNIT_PROFILE_CACHE.get(cacheKey);
  if (cached) return cached;

  const faction = FACTIONS[factionId];
  const factionProfile = AAA_FACTION_PROFILES[factionId];
  const profileNumber = UNIT_PROFILE_INDEX_MAP.get(classId) ?? null;
  const codeBadge = tpl.rosterCode ?? classId.slice(0, 5).toUpperCase();

  const matrix = DAMAGE_MATRIX[tpl.weaponType];
  const countersStrong: { armor: ArmorClass; labelTh: string; mult: number }[] = [];
  const countersWeak: { armor: ArmorClass; labelTh: string; mult: number }[] = [];
  if (matrix) {
    (Object.keys(matrix) as ArmorClass[]).forEach((armor) => {
      const mult = matrix[armor];
      if (mult >= 1.15) {
        countersStrong.push({ armor, labelTh: ARMOR_LABELS_TH[armor], mult });
      } else if (mult <= 0.78) {
        countersWeak.push({ armor, labelTh: ARMOR_LABELS_TH[armor], mult });
      }
    });
  }
  countersStrong.sort((a, b) => b.mult - a.mult);
  countersWeak.sort((a, b) => a.mult - b.mult);

  const motionDna = computeUniqueMotionDNA(
    classId,
    factionId,
    tpl.category,
    Boolean(tpl.isAircraft),
    Boolean(tpl.isNaval),
    Boolean(tpl.canCloak),
    false,
    profileNumber,
  );

  const aaaSpec = buildAaaUnitSpec(classId, factionId, profileNumber);
  const pilotNameTh =
    UNIQUE_OPERATOR_BY_UNIT[classId] ?? `${factionProfile.factionNameEn} · ${tpl.name}`;

  const profile: UnitProfileData = {
    id: classId,
    profileNumber,
    titleTh: tpl.name,
    codeBadge,
    factionId,
    pilotPortraitSrc: FACTION_SC2_PORTRAIT_SRC[factionId] ?? PORTRAIT_ASSETS.neoCorps,
    pilotNameTh,
    pilotRankTh: `Tier ${aaaSpec.unitIdentity.tier} · ${aaaSpec.unitCategory.labelTh}`,
    squadronTh: `${factionProfile.factionNameEn} · หน่วย ${codeBadge} (${aaaSpec.unitClass.armorLabelTh})`,
    commChannel: `${factionProfile.factionCode} · ${codeBadge}`,
    accentHex: faction.primaryHex,
    portraitFilterCss: 'none',
    tacticalBioTh: aaaSpec.unitDescription.summaryTh,
    motionDna,
    countersStrong,
    countersWeak,
    aaaSpec,
  };

  UNIT_PROFILE_CACHE.set(cacheKey, profile);
  return profile;
}

export function getAaaUnitProfile(
  classId: UnitClassId,
  fallbackFactionId: FactionId = FactionId.NovaAlliance,
): AaaUnitProfileSpec {
  return getUnitProfile(classId, fallbackFactionId).aaaSpec!;
}

export function getBuildingProfile(
  typeId: BuildingTypeId,
  factionId: FactionId,
): UnitProfileData {
  const b = BUILDING_TEMPLATES[typeId];
  const faction = FACTIONS[factionId];
  const factionProfile = AAA_FACTION_PROFILES[factionId];
  const motionDna = computeUniqueMotionDNA(
    `building_${typeId}`,
    factionId,
    UnitCategory.Special,
    false,
    false,
    false,
    true,
  );

  return {
    id: `building_${typeId}`,
    profileNumber: null,
    titleTh: b.name,
    codeBadge: b.shortName.slice(0, 4).toUpperCase() || 'BLD',
    factionId,
    pilotPortraitSrc: FACTION_SC2_PORTRAIT_SRC[factionId] ?? PORTRAIT_ASSETS.neoCorps,
    pilotNameTh: `วิศวกรฐานทัพ ${factionProfile.factionNameEn}`,
    pilotRankTh: 'โครงสร้างยุทธศาสตร์ฐานทัพ',
    squadronTh: `${factionProfile.factionNameEn} · ${b.shortName}`,
    commChannel: `${factionProfile.factionCode} · BASE`,
    accentHex: faction.primaryHex,
    portraitFilterCss: 'none',
    tacticalBioTh: b.description,
    motionDna,
    countersStrong: [],
    countersWeak: [],
  };
}

export function getCommanderProfile(factionId: FactionId): UnitProfileData {
  const faction = FACTIONS[factionId];
  const factionProfile = AAA_FACTION_PROFILES[factionId];
  const commanderMeta: Record<FactionId, { nameTh: string; rankTh: string }> = {
    [FactionId.NovaAlliance]: {
      nameTh: 'ผู้บัญชาการ เร็น วอล์กเกอร์',
      rankTh: 'ผู้บัญชาการสูงสุด · NEO CORPS (กองทัพนีโอคอร์ปส)',
    },
    [FactionId.IronLegion]: {
      nameTh: 'จอมพล เดรโก ไอรอนคลอว์',
      rankTh: 'จอมพลเหล็กไหล · IRON REIGN (จักรวรรดิเหล็กไหล)',
    },
    [FactionId.PhantomOrder]: {
      nameTh: 'ราชินีแห่งเงา น็อกซ์ เอคลิปส์',
      rankTh: 'ราชินีแห่งเงา · VOID SYNDICATE (สมาพันธ์เงาสุญญากาศ)',
    },
    [FactionId.CrystalSyndicate]: {
      nameTh: 'จอมทัพหญิง ออโรร่า ไททัน',
      rankTh: 'จอมทัพสูงสุด · TITAN FEDERATION (สหพันธ์ไททันคริสตัล)',
    },
  };
  const meta = commanderMeta[factionId];
  const motionDna = computeUniqueMotionDNA(
    `commander_${factionId}`,
    factionId,
    UnitCategory.Special,
    false,
    false,
    false,
    false,
  );

  return {
    id: `commander_${factionId}`,
    profileNumber: null,
    titleTh: factionProfile.factionNameEn,
    codeBadge: factionProfile.factionNumber,
    factionId,
    pilotPortraitSrc: FACTION_SC2_PORTRAIT_SRC[factionId] ?? PORTRAIT_ASSETS.neoCorps,
    pilotNameTh: meta.nameTh,
    pilotRankTh: meta.rankTh,
    squadronTh: `${factionProfile.factionNameEn} · COMMAND`,
    commChannel: `${factionProfile.factionCode} · HQ`,
    accentHex: faction.primaryHex,
    portraitFilterCss: 'none',
    tacticalBioTh: factionProfile.doctrineTh,
    motionDna,
    countersStrong: [],
    countersWeak: [],
  };
}
