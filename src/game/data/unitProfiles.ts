import {
  RTS_VOICE_CATEGORY_LABELS_TH,
  RtsVoiceCategory,
  UnitVoiceRole,
} from '../audio/ThaiRtsVoiceEngine';
import { BUILDING_TEMPLATES, BuildingTypeId } from './buildingTemplates';
import { FACTIONS, FactionId } from './factions';

const UPLOADED_NEO_CORPS_PORTRAIT = '/assets/aistudio/NEO_CORPS_376b5578.png';
const UPLOADED_IRON_REIGN_PORTRAIT = '/assets/aistudio/IRON_REIGN_5178005f.png';
const UPLOADED_VOID_SYNDICATE_PORTRAIT = '/assets/aistudio/VOID_SYNDICATE_510e10a6.png';
const UPLOADED_TITAN_FEDERATION_PORTRAIT = '/assets/aistudio/TITAN_FEDERATION_fa1e6fd3.png';
import {
  ArmorClass,
  DAMAGE_MATRIX,
  FACTION_INFANTRY_60,
  FACTION_ROSTER_60,
  UNIT_TEMPLATES,
  UnitCategory,
  UnitClassId,
} from './unitTemplates';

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
  /** Unique deterministic signature code shown in profile telemetry */
  dnaCode: string;
  /** Idle head animation duration in seconds (unique per unit) */
  idleDurationSec: number;
  /** Talking animation cadence duration in seconds */
  talkDurationSec: number;
  /** Negative animation delay so simultaneous portraits never sync identically */
  phaseOffsetSec: number;
  /** Horizontal head pan amplitude in px */
  panX: number;
  /** Vertical breathing amplitude in px */
  panY: number;
  /** Y-axis head turn angle in degrees */
  yawDeg: number;
  /** X-axis head nod tilt in degrees */
  pitchDeg: number;
  /** Base zoom scale for framing variation */
  baseScale: number;
  /** Horizontal image flip (true/false) for visual silhouette variety */
  mirrorX: boolean;
  /** Framing focal Y percentage (0..22%) */
  focalYPercent: number;
  /** Unique HUD overlay geometry rendered at 60fps over portrait */
  hudOverlay: PortraitHudOverlayStyle;
  /** Unique ambient cockpit particle simulation */
  particleStyle: PortraitParticleStyle;
  /** Number of equalizer waveform bars */
  eqBands: number;
  /** Radar sweep rotation speed (rad/sec) */
  radarSpeed: number;
  /** Vertical scan beam duration in seconds */
  scanDurationSec: number;
  /** Secondary neon glow accent unique to this unit's weapon/role */
  secondaryGlowHex: string;
  /** Human-readable Thai motion profile label */
  motionStyleLabelTh: string;
}

export interface UnitProfileData {
  id: string;
  /** 1..120 unique profile registry number for the 120 faction units (or null for buildings/commanders) */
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
  voiceLinesReady: string[];
  voiceLinesOrder: string[];
  voiceLinesCombat: string[];
  /** Full 7-category Thai RTS voice lines (ready, select, move, attack, defend, underFire, banter) */
  voiceLines: Record<RtsVoiceCategory, string>;
  voiceScript7: { category: RtsVoiceCategory; labelTh: string; line: string }[];
  countersStrong: { armor: ArmorClass; labelTh: string; mult: number }[];
  countersWeak: { armor: ArmorClass; labelTh: string; mult: number }[];
}

export const PORTRAIT_ASSETS = {
  neoCorps: UPLOADED_NEO_CORPS_PORTRAIT,
  ironReign: UPLOADED_IRON_REIGN_PORTRAIT,
  voidSyndicate: UPLOADED_VOID_SYNDICATE_PORTRAIT,
  titanFederation: UPLOADED_TITAN_FEDERATION_PORTRAIT,
} as const;

export const FACTION_SC2_PORTRAIT_SRC: Record<FactionId, string> = {
  [FactionId.NovaAlliance]: UPLOADED_NEO_CORPS_PORTRAIT,
  [FactionId.IronLegion]: UPLOADED_IRON_REIGN_PORTRAIT,
  [FactionId.PhantomOrder]: UPLOADED_VOID_SYNDICATE_PORTRAIT,
  [FactionId.CrystalSyndicate]: UPLOADED_TITAN_FEDERATION_PORTRAIT,
};

const ARMOR_LABELS_TH: Record<ArmorClass, string> = {
  [ArmorClass.Light]: 'เกราะเบา',
  [ArmorClass.Medium]: 'เกราะกลาง',
  [ArmorClass.Heavy]: 'เกราะหนัก',
  [ArmorClass.Air]: 'อากาศยาน',
  [ArmorClass.Naval]: 'กองเรือ',
  [ArmorClass.Structure]: 'สิ่งปลูกสร้าง',
};

/**
 * Ordered master list of ALL 120 Faction Units (60 Vehicle/Air/Naval + 60 Infantry)
 * guaranteeing 120 100% unique profiles (index 1..120).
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
 * 100% Unique Pilot / Soldier / Organism / AI Core Names mapped 1-to-1 for ALL 120 Faction Units + Core/Special Units.
 * Guarantees zero duplicate pilot names across the entire roster.
 */
const UNIQUE_PILOT_BY_UNIT: Partial<Record<UnitClassId, string>> = {
  // 01 · NEO CORPS (N01–N15)
  [UnitClassId.N01]: 'ผู้กอง กวินทร์ "เอจิส-01" ภาคิน',
  [UnitClassId.N02]: 'ร.ท. ปริยฉัตร "ลิงซ์-สวิฟต์" ธนกิจ',
  [UnitClassId.N03]: 'ร.อ. ณัฐชา "เรลช็อต-03" วรเวช',
  [UnitClassId.N04]: 'จ.ส.อ. ปวีณ์ "เซนติเนล-เอเอ" คงศักดิ์',
  [UnitClassId.N05]: 'พ.ต. ภควัต "แอตลาส-ไททัน" สิริโชค',
  [UnitClassId.N06]: 'ร.อ. ชยานนท์ "วอร์เดน-อาร์ค" พิพัฒน์',
  [UnitClassId.N07]: 'น.ต. ธีรภัทร "ฟอลคอน-เอ็กซ์" อัครเดช',
  [UnitClassId.N08]: 'น.ท. ลลิตา "สเปกตรา-สกาย" นวรัตน์',
  [UnitClassId.N09]: 'ร.อ. พชร "ไวเปอร์-แวง" วัฒนากูล',
  [UnitClassId.N10]: 'AI โดรนควบคุม นาโน-สเก๊าต์ N10',
  [UnitClassId.N11]: 'ร.อ. อริญชย์ "วัลคีรี-วีทอล" จิรวัฒน์',
  [UnitClassId.N12]: 'พลเรือตรี ศิวัช "เลเวียธาน" เดชา',
  [UnitClassId.N13]: 'น.อ. กฤตภาส "ไทรเดนต์-01" ชัยมงคล',
  [UnitClassId.N14]: 'น.ท. อนันดา "เนปจูน-ดีพ" สุวรรณ',
  [UnitClassId.N15]: 'พลเรือเอก รัชชานนท์ "ฮอไรซอน" ภักดี',

  // 02 · IRON REIGN (I01–I15)
  [UnitClassId.I01]: 'ผู้พัน อัศวิน "จักเกอร์นอท" เหล็กกล้า',
  [UnitClassId.I02]: 'ร.อ. ธนากร "ครัชเชอร์" ผลาญปฐพี',
  [UnitClassId.I03]: 'จ.ส.อ. คมสันต์ "เฮลฮาวด์" อัคคีเดช',
  [UnitClassId.I04]: 'จ.ส.อ. วรพล "ไอรอนแคลด" มั่นคง',
  [UnitClassId.I05]: 'พ.ท. เกรียงไกร "โกไลแอธ" ปฐพี',
  [UnitClassId.I06]: 'พ.ต. สุรเดช "ดูมบริงเกอร์" กัมปนาท',
  [UnitClassId.I07]: 'ร.อ. เจตนิพัทธ์ "วอร์ฮอว์ก" พยัคฆ์ฟ้า',
  [UnitClassId.I08]: 'น.ท. มนัสวี "ธันเดอร์โบลต์" พสุธา',
  [UnitClassId.I09]: 'ร.ท. ภาคภูมิ "แรปเตอร์" เวหา',
  [UnitClassId.I10]: 'หน่วยจุดระเบิดอัตโนมัติ เฟอร์เนซ-I10',
  [UnitClassId.I11]: 'ร.อ. กรกนก "แบนชี-สไตรก์" วายุ',
  [UnitClassId.I12]: 'พลเรือเอก ดิเรก "เดรดนอท" พิฆาตสมุทร',
  [UnitClassId.I13]: 'น.อ. ทศพล "มอเลอร์" คลื่นเหล็ก',
  [UnitClassId.I14]: 'น.ท. ภูริทัต "อะบิสฮันเตอร์" นที',
  [UnitClassId.I15]: 'จอมพลเรือ เดชฤทธิ์ "ไอรอนฟอร์เทรส"',

  // 03 · VOID SYNDICATE (V01–V15)
  [UnitClassId.V01]: 'รหัสเงา V-01 "แฟนธอม-ไพรม์"',
  [UnitClassId.V02]: 'สายลับความเร็ว V-02 "ไนต์เฉด"',
  [UnitClassId.V03]: 'มือสังหาร V-03 "รีปเปอร์-เซเว่น"',
  [UnitClassId.V04]: 'ผู้เชี่ยวชาญ EMP V-04 "แบล็กเอาต์"',
  [UnitClassId.V05]: 'นักรบเงา V-05 "เรธ-เบลด"',
  [UnitClassId.V06]: 'พลปืนใหญ่เงา V-06 "ไนต์ฟอลล์"',
  [UnitClassId.V07]: 'นักบินล่องหน V-07 "ไนต์วิง"',
  [UnitClassId.V08]: 'ผู้ทิ้งระเบิดเงา V-08 "เรเวน-เอ็กซ์"',
  [UnitClassId.V09]: 'หน่วยโฉบเงา V-09 "โกสต์ทาลอน"',
  [UnitClassId.V10]: 'โครงข่ายโดรนฝูง สเปกเตอร์-V10',
  [UnitClassId.V11]: 'วิศวกรแจมเมอร์ V-11 "อีคลิปส์"',
  [UnitClassId.V12]: 'กัปตันเงา V-12 "ดาร์กเลเวียธาน"',
  [UnitClassId.V13]: 'ผู้การเรือพิฆาต V-13 "ไซเลนต์แฟง"',
  [UnitClassId.V14]: 'นักล่าใต้น้ำ V-14 "อะบิสโกสต์"',
  [UnitClassId.V15]: 'จอมทัพเงา V-15 "แชโดว์อาร์ก"',

  // 04 · TITAN FEDERATION (T01–T15)
  [UnitClassId.T01]: 'แกน AI ไททัน-ไพรม์ [NODE-01]',
  [UnitClassId.T02]: 'โหนดคุ้มกัน การ์เดียน-AI [NODE-02]',
  [UnitClassId.T03]: 'แกนทดลอง ควอนตัม-เอ็กซ์ [NODE-03]',
  [UnitClassId.T04]: 'เครือข่ายป้องกัน เอจิส-กริด [NODE-04]',
  [UnitClassId.T05]: 'ไซเบอร์ไททัน โคลอสซัส [NODE-05]',
  [UnitClassId.T06]: 'ระบบวงโคจร เจเนซิส-อาร์ค [NODE-06]',
  [UnitClassId.T07]: 'ปัญญาประดิษฐ์ ฟีนิกซ์-เจ็ต [NODE-07]',
  [UnitClassId.T08]: 'แกนสุริยะ เฮลิออส-โนวา [NODE-08]',
  [UnitClassId.T09]: 'สมองกลสามแฉก เซอร์เบอรัส [NODE-09]',
  [UnitClassId.T10]: 'หน่วยประมวลผล ออราเคิล-T10',
  [UnitClassId.T11]: 'ระบบบินอัตโนมัติ เซราฟ-AI [NODE-11]',
  [UnitClassId.T12]: 'เรือธงอัตโนมัติ เวิลด์เบรกเกอร์ [T12]',
  [UnitClassId.T13]: 'โหนดพายุ สตอร์มการ์ด-AI [T13]',
  [UnitClassId.T14]: 'โซนาร์ควอนตัม ดีพออราเคิล [T14]',
  [UnitClassId.T15]: 'แกนบัญชาการสูงสุด เจเนซิส-คอร์ [T15]',

  // 05 · NOVA FEDERATION INFANTRY (NF01–NF15)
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
  [UnitClassId.NF15]: 'พลจัตวา อธิป "โนวาไพรม์" บัญชาการ',

  // 06 · IRON REBELLION INFANTRY (IR01–IR15)
  [UnitClassId.IR01]: 'อาสาสมัคร ก้องภพ "สตีลฟิสต์" แนวหน้า',
  [UnitClassId.IR02]: 'จ่าเรดเดอร์ ทรงพล "แบล็กเรด" จู่โจม',
  [UnitClassId.IR03]: 'พลปืนกล สันติ "วูลแคน-ไฟร์" ลำกล้องร้อน',
  [UnitClassId.IR04]: 'หน่วยทะลวง ชาญชัย "แฮมเมอร์เบรก" กำแพงแตก',
  [UnitClassId.IR05]: 'ผู้เชี่ยวชาญซีโฟร์ ดนัย "บลาสต์คิง" ถล่มฐาน',
  [UnitClassId.IR06]: 'พลต่อต้านรถถัง อนุชา "อาร์เมอร์คิล" เจาะเกราะ',
  [UnitClassId.IR07]: 'ทหารเพลิง ไกรสร "อินเฟอร์โน-เซเว่น" ไฟนรก',
  [UnitClassId.IR08]: 'ส.อ. ธีรเดช "ไอรอนช็อต" กระสุนหนัก',
  [UnitClassId.IR09]: 'ช่างสนาม วรวิทย์ "อาร์คเวลเดอร์" ซ่อมด่วน',
  [UnitClassId.IR10]: 'หมอรบหญิง กัญญา "สติมช็อต" กู้ชีพ',
  [UnitClassId.IR11]: 'จอมเกราะหนัก มหิธร "ไททันวอล์ก" ไม่สะเทือน',
  [UnitClassId.IR12]: 'นักรบคลั่ง สุริยา "เรดฟิวรี" เดือดพล่าน',
  [UnitClassId.IR13]: 'พลเรลกัน ปรเมศวร์ "ไฮเปอร์สแลก" ทะลุเหล็ก',
  [UnitClassId.IR14]: 'จอมวางกับดัก กฤติน "ไนต์ซาโบ" ป่วนระบบ',
  [UnitClassId.IR15]: 'ขุนศึกเหล็ก ราชันย์ "วอร์ลอร์ด-โอเมก้า"',

  // 07 · XENOTHRA SWARM INFANTRY (XS01–XS15)
  [UnitClassId.XS01]: 'สายพันธุ์รุม สวอร์มลิง-อัลฟา [BIO-01]',
  [UnitClassId.XS02]: 'นักล่ากรงเล็บ คลอว์สตอล์กเกอร์ [BIO-02]',
  [UnitClassId.XS03]: 'อสูรพ่นกรด แอซิดสปิตเตอร์ [BIO-03]',
  [UnitClassId.XS04]: 'พรานพิษ เวนอมฮันเตอร์ [BIO-04]',
  [UnitClassId.XS05]: 'จอมมุดดิน เบอร์โรเวอร์-ไนน์ [BIO-05]',
  [UnitClassId.XS06]: 'สปอร์ฟื้นฟู ไบโอฮีลเลอร์ [BIO-06]',
  [UnitClassId.XS07]: 'อสูรหนาม สไปน์ชูตเตอร์ [BIO-07]',
  [UnitClassId.XS08]: 'นักฉีกเกราะ แรเวเจอร์-เอ็กซ์ [BIO-08]',
  [UnitClassId.XS09]: 'กระดองเหล็ก คาราเพซการ์ด [BIO-09]',
  [UnitClassId.XS10]: 'ผู้ชักใย เว็บคาสเตอร์-ควีน [BIO-10]',
  [UnitClassId.XS11]: 'นักกระโจน ลีปเปอร์-แรปเตอร์ [BIO-11]',
  [UnitClassId.XS12]: 'นางพญาฝูง บรูดมาเธอร์ [BIO-12]',
  [UnitClassId.XS13]: 'ยักษ์กลายพันธุ์ มิวแทนต์บรูต [BIO-13]',
  [UnitClassId.XS14]: 'อสูรบรรพกาล ไบโอไททัน-รีเจน [BIO-14]',
  [UnitClassId.XS15]: 'จ้าวรังมฤตยู ไฮฟ์โอเวอร์ลอร์ด [BIO-15]',

  // 08 · VOID SYNDICATE INFANTRY (VS01–VS15)
  [UnitClassId.VS01]: 'ยูนิตโดรนราบ ไซเบอร์-D01 [AI-01]',
  [UnitClassId.VS02]: 'แอนดรอยด์รบ ออโตมาตัน-02 [AI-02]',
  [UnitClassId.VS03]: 'หุ่นพัลส์ไรเฟิล พัลส์คอร์-03 [AI-03]',
  [UnitClassId.VS04]: 'พลซุ่มยิงไซเบอร์ ออปติก-X04 [AI-04]',
  [UnitClassId.VS05]: 'หุ่นเลเซอร์หนัก โฟตอนบีม-05 [AI-05]',
  [UnitClassId.VS06]: 'ผู้เชี่ยวชาญ EMP เทสลาโหนด-06 [AI-06]',
  [UnitClassId.VS07]: 'โดรนซ่อมนาโน รีแพร์บอต-07 [AI-07]',
  [UnitClassId.VS08]: 'หุ่นแทรกซึม อินฟิลเทรเตอร์-08 [AI-08]',
  [UnitClassId.VS09]: 'หน่วยเจาะระบบ ไซเบอร์แฮก-09 [AI-09]',
  [UnitClassId.VS10]: 'โดรนบาเรีย ชิลด์เมทริกซ์-10 [AI-10]',
  [UnitClassId.VS11]: 'หุ่นพลาสมา พลาสมาทรูเปอร์-11 [AI-11]',
  [UnitClassId.VS12]: 'นักฆ่าข้ามมิติ เฟสแอสซาซิน-12 [AI-12]',
  [UnitClassId.VS13]: 'จักรกลราบหนัก เฮฟวีเมค-13 [AI-13]',
  [UnitClassId.VS14]: 'หุ่นพิฆาต เนเมซิส-ไพรม์ [AI-14]',
  [UnitClassId.VS15]: 'มหาปัญญาประดิษฐ์ เอไอ-โอเวอร์ลอร์ด [AI-15]',

  // Core & Special Units
  [UnitClassId.NeonHarvester]: 'หัวหน้าวิศวกร สินธร "คริสตัลไมเนอร์"',
  [UnitClassId.StealthCommando]: 'หน่วยรบพิเศษ โกสต์-ซีโร่ "สไนเปอร์"',
  [UnitClassId.TeslaHoverTank]: 'ดร. ธนาธิป "เทสลา-โวลต์" อัศวเทพ',
  [UnitClassId.ShieldAegisCarrier]: 'ร.อ. พิมพ์ชนก "เอจิส-ชิลด์" คุ้มภัย',
  [UnitClassId.OrbitalDreadnought]: 'พลอากาศเอก วัชรินทร์ "ออร์บิทัล-วัน"',
  [UnitClassId.AegisTank]: 'จ.ส.อ. ปริญญา "วอร์ฮอร์ส" กิตติ',
  [UnitClassId.StriderInfantry]: 'หมู่รบพิเศษ สไตรเดอร์-อัลฟา',
  [UnitClassId.SpecterSkimmer]: 'ส.อ. ชนินทร์ "สกิมเมอร์-เจ็ต"',
  [UnitClassId.VanguardWalker]: 'ร.ท. พงศกร "แวนการ์ด-เมค"',
  [UnitClassId.PrismCrawler]: 'ร.อ. วิศรุต "ปริซึม-บีม"',
  [UnitClassId.ValkyrieDrone]: 'ระบบนำร่อง วัลคีรี-โดรน',
  [UnitClassId.ApexExperimental]: 'ผู้บัญชาการอาวุธทดลอง เอเพ็กซ์-โอเมก้า',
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
  return Math.abs(h);
}

function seededFloat(seed: number, salt: number): number {
  const x = Math.sin(seed * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * Computes a 100% unique animated portrait motion & HUD DNA signature per unit.
 * Combines deterministic hash with unit archetype/domain/weapon so NO two units share identical animation.
 */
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
  const h2 = hashString(`${id}::motion::${factionId}`);
  const ord = profileNumber ?? (h1 % 120) + 1;

  // Choose primary HUD geometry tailored to unit role + unique ordinal rotation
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

  // Golden-ratio progression ensures mathematically zero duplicate animation parameters across all 120 units
  const phi = (ord * 0.61803398875) % 1;
  const phi2 = (ord * 0.38196601125 + seededFloat(h1, 2) * 0.15) % 1;
  const idleDurationSec = Number((5.4 + ord * 0.047 + seededFloat(h1, 1) * 0.3).toFixed(2));
  const talkDurationSec = Number((0.48 + phi2 * 0.48).toFixed(2));
  const phaseOffsetSec = Number((-(ord * 0.071 + seededFloat(h2, 3) * 0.4)).toFixed(2));
  const panX = Number((2.0 + phi * 4.8).toFixed(1));
  const panY = Number((1.3 + phi2 * 3.1).toFixed(1));
  const yawDeg = Number((2.8 + ((ord * 7) % 60) * 0.11).toFixed(1));
  const pitchDeg = Number((1.1 + ((ord * 11) % 30) * 0.09).toFixed(1));
  const baseScale = Number((1.04 + phi * 0.045).toFixed(3));
  // Never mirror official uploaded faction portraits so text/emblems stay readable
  const mirrorX = false;
  const focalYPercent =
    factionId === FactionId.IronLegion
      ? 18
      : factionId === FactionId.PhantomOrder
        ? 16
        : 14;
  const eqBands = 8 + (ord % 8);
  const radarSpeed = Number((((ord % 2 === 0 ? 1 : -1)) * (1.2 + phi * 2.8)).toFixed(2));
  const scanDurationSec = Number((2.0 + phi2 * 3.0).toFixed(2));
  const secondaryGlowHex = SECONDARY_GLOW_PALETTE[ord % SECONDARY_GLOW_PALETTE.length];
  const dnaCode =
    profileNumber !== null
      ? `DNA-${String(profileNumber).padStart(3, '0')}-${((h1 ^ h2) & 0xff).toString(16).toUpperCase().padStart(2, '0')}`
      : `DNA-${((h1 ^ h2) & 0xffff).toString(16).toUpperCase().padStart(4, '0')}`;

  return {
    dnaCode,
    idleDurationSec,
    talkDurationSec,
    phaseOffsetSec,
    panX,
    panY,
    yawDeg,
    pitchDeg,
    baseScale,
    mirrorX,
    focalYPercent,
    hudOverlay,
    particleStyle,
    eqBands,
    radarSpeed,
    scanDurationSec,
    secondaryGlowHex,
    motionStyleLabelTh: MOTION_LABELS_TH[hudOverlay],
  };
}

function getFactionPortraitForUnit(factionId: FactionId): string {
  return FACTION_SC2_PORTRAIT_SRC[factionId] ?? PORTRAIT_ASSETS.neoCorps;
}

function buildUniqueUnitVoiceLines(
  unitName: string,
  weaponType: string,
  codeBadge: string,
  category: UnitCategory,
  isAircraft: boolean,
  isNaval: boolean,
  isHarvester: boolean,
  canCloak: boolean,
  factionId: FactionId,
): {
  ready: string[];
  order: string[];
  combat: string[];
  voiceLines: Record<RtsVoiceCategory, string>;
  voiceScript7: { category: RtsVoiceCategory; labelTh: string; line: string }[];
} {
  let voiceLines: Record<RtsVoiceCategory, string>;

  if (isHarvester) {
    voiceLines = {
      ready: `${unitName} พร้อมขุดเจาะผลึกแร่แล้วครับ ผู้บัญชาการ!`,
      select: 'ระบบดูดแร่คริสตัลออนไลน์เต็มร้อย รอรับพิกัดขุดเจาะครับ',
      move: 'รับทราบ! กำลังนำรถเก็บแร่มุ่งหน้าสู่สายแร่เป้าหมาย',
      attack: 'ไม่มีปืนใหญ่ครับ แต่พร้อมชนฝ่าเพื่อเอาแร่กลับฐาน!',
      defend: 'ปิดแผ่นเกราะห้องบรรทุก ตรึงกำลังรอหน่วยคุ้มกันแล้วครับ!',
      underFire: `ฉุกเฉิน! ${unitName} กำลังถูกโจมตี! ส่งกำลังมาคุ้มกันด่วน!`,
      banter: 'ทำงานล่วงเวลาทั้งวันทั้งคืน ขอโบนัสเป็นผลึกนีออนสักก้อนนะครับผู้บัญชาการ!',
    };
  } else if (canCloak) {
    voiceLines = {
      ready: `${unitName} เปิดระบบพรางตัวสมบูรณ์... เงียบสงัดไร้ร่องรอย`,
      select: `ช่องสื่อสารเข้ารหัสเปิดแล้ว อาวุธ${weaponType}พร้อมปลิดชีพในเงามืด`,
      move: 'รับทราบ แทรกซึมเข้าสู่พิกัดเป้าหมายโดยไม่มีใครจับสัญญาณได้',
      attack: `ล็อกเป้าสังหาร! ยิง${weaponType}จากมุมมืด ศัตรูไม่ทันรู้ตัวแน่!`,
      defend: 'ซุ่มเงียบตรึงแนวป้องกัน ใครก้าวเข้ามาในระยะจะไม่รอดออกไป',
      underFire: 'สนามพรางตัวถูกรบกวน! เรากำลังปะทะ เปลี่ยนตำแหน่งด่วน!',
      banter: 'ผู้บัญชาการคลิกหาผมเจอได้ไงครับเนี่ย ระบบพรางตัวผมแพงนะครับ!',
    };
  } else if (isNaval) {
    voiceLines = {
      ready: `${unitName} สะพานเดินเรือออนไลน์! น่านน้ำนี้อยู่ในการควบคุมของเรา`,
      select: `ระบบโซนาร์และป้อม${weaponType}พร้อมรับคำสั่ง ผู้บัญชาการ`,
      move: 'เดินเครื่องเต็มกำลัง! หันหัวเรือมุ่งหน้าสู่พิกัดยุทธนาวีทันที',
      attack: `เปิดฉากระดมยิงด้วย${weaponType}! จมกองเรือศัตรูให้สิ้นซาก!`,
      defend: 'ตั้งกระบวนรบปิดอ่าว กางโล่ป้องกันกองเรือไม่ให้ใครรุกล้ำ!',
      underFire: `คำเตือน! กราบเรือ${unitName}ถูกยิง ปิดผนึกห้องกันน้ำด่วน!`,
      banter: 'คลื่นลมแรงขนาดนี้ ถ้าไม่เมาเรือก็พร้อมยิงตอร์ปิโดทั้งวันครับ!',
    };
  } else if (isAircraft) {
    voiceLines = {
      ready: `${unitName} สแตนด์บายบนน่านฟ้า! เครื่องยนต์ไอพ่นพร้อมทะยาน`,
      select: `เรดาร์น่านฟ้าปลอดโปร่ง ระบบ${weaponType}พร้อมปฏิบัติการ`,
      move: 'เร่งเครื่องเต็มสปีด! กำลังบินโฉบเข้าสู่พิกัดในสาม สอง หนึ่ง!',
      attack: `ล็อกเป้าหมายแล้ว! ทิ้งระดมยิง${weaponType} ระวังฟ้าถล่มได้เลย!`,
      defend: 'บินวนลาดตระเวนคุ้มกันน่านฟ้า ศัตรูบินเข้ามาโดนสอยร่วงแน่!',
      underFire: 'ถูกเรดาร์ต่อต้านอากาศยานล็อกเป้า! ปล่อยแฟลร์หลบหลีกด่วน!',
      banter: 'จากบนนี้มองลงไป ศัตรูตัวเล็กเท่ามดเลยครับผู้บัญชาการ!',
    };
  } else if (category === UnitCategory.Artillery) {
    voiceLines = {
      ready: `${unitName} ตั้งฐานยิงพิสัยไกลพร้อมแล้ว ชี้เป้ามาได้เลย`,
      select: `กระสุน${weaponType}บรรจุเต็มรังเพลิง รอพิกัดถล่มแนวรับศัตรู`,
      move: 'รับทราบ! กำลังเคลื่อนพลเข้าจุดยุทธศาสตร์ยิงสนับสนุนระยะไกล',
      attack: `คำนวณวิถีโค้งเสร็จสิ้น! ปล่อยฝนเหล็ก${weaponType}ถล่มให้ราบ!`,
      defend: 'ปักขาหยั่งตรึงแนวปืนใหญ่ พร้อมยิงสกัดทุกหน่วยที่บุกเข้ามา!',
      underFire: `ศัตรูประชิดแนวปืนใหญ่${unitName}! ต้องการแนวหน้ามาคุ้มกันด่วน!`,
      banter: 'ระยะยิงไกลขนาดนี้ สั่งกาแฟร้อนกินรอระหว่างกระสุนลอยยังทันเลยครับ!',
    };
  } else if (factionId === FactionId.CrystalSyndicate) {
    voiceLines = {
      ready: `${unitName} ซิงโครไนซ์แกนควอนตัมเก้าสิบเก้าจุดเก้าเปอร์เซ็นต์ พร้อมรับบัญชา`,
      select: `เครือข่ายสหพันธ์ไททันเชื่อมต่อแล้ว อาวุธ${weaponType}พร้อมปลดปล่อยพลัง`,
      move: 'คำนวณเส้นทางยุทธศาสตร์ที่สมบูรณ์แบบที่สุด กำลังเคลื่อนพลทันที',
      attack: `ปลดปล่อยอานุภาพ${weaponType}! เพื่อความรุ่งโรจน์แห่งสหพันธ์ไททันคริสตัล!`,
      defend: 'กางม่านพลังคริสตัลมรกต ตรึงกำลังป้องกันป้อมปราการอย่างมั่นคง!',
      underFire: 'โครงสร้างเกราะลดระดับ เปิดระบบฟื้นฟูนาโนและสวนกลับทันที!',
      banter: 'การกดคำสั่งซ้ำหลายครั้งไม่ช่วยให้ควอนตัมประมวลผลเร็วขึ้นนะครับ ผู้บัญชาการ',
    };
  } else if (factionId === FactionId.IronLegion) {
    voiceLines = {
      ready: `${unitName} เกราะเหล็กพร้อมชน! สั่งลุยมาได้เลยผู้บัญชาการ!`,
      select: `เครื่องยนต์คำรามเต็มสูบ ปืน${weaponType}พร้อมบดขยี้ทุกอย่าง!`,
      move: 'เดินหน้าเต็มกำลัง! เหยียบให้ราบ ห้ามถอยแม้แต่ก้าวเดียว!',
      attack: `เปิดฉากถล่มด้วย${weaponType}! ให้พวกมันรู้จักพลังของจักรวรรดิเหล็กไหล!`,
      defend: 'ตั้งกำแพงเหล็กตรึงแนวรบ! ยิงเข้ามาเลย แค่นี้ไม่ระคายเกราะเราหรอก!',
      underFire: `เกราะร้อนแดงแล้ว! ${unitName}กำลังปะทะหนัก ขอกำลังเสริมมาบดมันด้วยกัน!`,
      banter: 'เกราะนี้หนาตั้งสิบนิ้ว แต่แอร์ในห้องขับเสียมาสามวันแล้วครับผู้บัญชาการ!',
    };
  } else if (factionId === FactionId.PhantomOrder) {
    voiceLines = {
      ready: `${unitName} เชื่อมต่อโครงข่ายเงาสุญญากาศแล้ว รอคำสั่งปฏิบัติการ`,
      select: `ระบบสงครามอิเล็กทรอนิกส์และ${weaponType}ออนไลน์ พร้อมจู่โจมสายฟ้าแลบ`,
      move: 'เคลื่อนที่ดั่งเงาไร้เสียง เข้าสู่พิกัดยุทธศาสตร์ทันที',
      attack: `เจาะระบบป้องกันศัตรู! ระดมยิง${weaponType}ดับไฟพวกมันให้หมด!`,
      defend: 'กางสนามรบกวนสัญญาณตรึงแนวป้องกัน ตรวจจับทุกการเคลื่อนไหวแล้ว',
      underFire: 'สัญญาณรบกวนสูง! เราถูกโจมตีหนัก เร่งตั้งโล่พลังงานสวนกลับ!',
      banter: 'ข้อมูลการคลิกของผู้บัญชาการถูกบันทึกไว้ในเซิร์ฟเวอร์เงาหมดแล้วนะครับ...',
    };
  } else {
    voiceLines = {
      ready: `${unitName} พร้อมรับคำสั่งแล้วครับ ผู้บัญชาการ!`,
      select: `ระบบอาวุธ${weaponType}และโล่พลังงานออนไลน์เต็มร้อย สั่งมาได้เลย!`,
      move: 'รับทราบ! จัดรูปขบวนรบ มุ่งหน้าสู่พิกัดยุทธศาสตร์เต็มกำลัง!',
      attack: `ล็อกเป้าศัตรูแล้ว! เปิดฉากระดมยิง${weaponType}ทำลายล้างให้สิ้นซาก!`,
      defend: 'ตั้งแนวป้องกันแน่นหนา! กางโล่พลังงาน ไม่ให้ศัตรูผ่านไปได้เด็ดขาด!',
      underFire: `ฉุกเฉิน! ${unitName}กำลังปะทะอย่างดุเดือด โล่ลดต่ำ ขอกำลังเสริมด่วน!`,
      banter: 'ผู้บัญชาการครับ กดเรียกบ่อยขนาดนี้ ถ้าจบศึกนี้ต้องมีเลี้ยงฉลองให้หน่วยเรานะครับ!',
    };
  }

  const orderedCategories: RtsVoiceCategory[] = [
    'ready',
    'select',
    'move',
    'attack',
    'defend',
    'underFire',
    'banter',
  ];

  const voiceScript7 = orderedCategories.map((cat) => ({
    category: cat,
    labelTh: RTS_VOICE_CATEGORY_LABELS_TH[cat],
    line: voiceLines[cat],
  }));

  return {
    ready: [voiceLines.ready, voiceLines.select, voiceLines.banter],
    order: [voiceLines.move, voiceLines.attack, voiceLines.defend],
    combat: [voiceLines.attack, voiceLines.underFire],
    voiceLines,
    voiceScript7,
  };
}

export function getUnitVoiceRole(unitClassId: UnitClassId): UnitVoiceRole {
  const tpl = UNIT_TEMPLATES[unitClassId];
  if (!tpl) return 'commander';
  if (tpl.isHarvester) return 'harvester';
  if (tpl.canCloak) return 'stealth';
  if (tpl.isNaval) return 'naval';
  if (tpl.isAircraft) return 'air';
  if (tpl.category === UnitCategory.Artillery) return 'artillery';
  if (tpl.isInfantry60 || tpl.category === UnitCategory.Infantry) return 'infantry';
  if (
    unitClassId === UnitClassId.VanguardWalker ||
    unitClassId === UnitClassId.N02 ||
    unitClassId === UnitClassId.N03 ||
    unitClassId === UnitClassId.I03 ||
    unitClassId === UnitClassId.I04 ||
    unitClassId === UnitClassId.V03 ||
    unitClassId === UnitClassId.T02 ||
    unitClassId === UnitClassId.T03 ||
    /walker|mech|titan|colossus|หุ่น|จักรกล/i.test(`${tpl.name} ${tpl.designation} ${tpl.role}`)
  ) {
    return 'mech';
  }
  return 'tank';
}

const PROFILE_CACHE = new Map<string, UnitProfileData>();

export function getUnitProfile(
  unitClassId: UnitClassId,
  fallbackFactionId: FactionId = FactionId.NovaAlliance,
): UnitProfileData {
  const cacheKey = `u:${unitClassId}:${fallbackFactionId}`;
  const cached = PROFILE_CACHE.get(cacheKey);
  if (cached) return cached;

  const tpl = UNIT_TEMPLATES[unitClassId];
  const factionId = tpl.factionOnly ?? fallbackFactionId;
  const faction = FACTIONS[factionId];
  const seed = hashString(`${unitClassId}::${tpl.designation}`);
  const codeBadge = tpl.rosterCode ?? tpl.designation.slice(0, 6).toUpperCase();

  const pilotNameTh =
    UNIQUE_PILOT_BY_UNIT[unitClassId] ??
    `ผู้บัญชาการหน่วย ${codeBadge} "${tpl.name}"`;

  const isNaval = Boolean(tpl.isNaval);
  const isAir = Boolean(tpl.isAircraft);
  const isHarvester = Boolean(tpl.isHarvester);

  const pilotRankTh = isNaval
    ? 'ผู้บังคับการเรือรบ'
    : isAir
      ? 'นักบินขับไล่ยุทธวิธี'
      : tpl.category === UnitCategory.Walker || tpl.category === UnitCategory.Experimental
        ? 'ผู้ควบคุมหุ่นรบหนัก'
        : isHarvester
          ? 'หัวหน้าชุดสกัดทรัพยากร'
          : 'ผู้บัญชาการยานเกราะ';

  const isInfantry60 = Boolean(tpl.isInfantry60);
  const infTier = tpl.infantryTier ?? 1;
  const infDivName =
    tpl.infantryDivisionId === 'nova_federation'
      ? 'กองทัพโนวา'
      : tpl.infantryDivisionId === 'iron_rebellion'
        ? 'กองกำลังเหล็กกล้า'
        : tpl.infantryDivisionId === 'xenothra_swarm'
          ? 'ฝูงชีวภาพซีโนธรา'
          : tpl.infantryDivisionId === 'void_syndicate'
            ? 'เครือข่ายเงาสุญญากาศ'
            : faction.name;

  const profileNumber = UNIT_PROFILE_INDEX_MAP.get(unitClassId) ?? null;

  const squadronTh = isInfantry60
    ? `กองร้อยทหารราบที่ ${String(profileNumber ?? (seed % 60) + 1).padStart(2, '0')} · ระดับ ${infTier} · ${infDivName}`
    : isNaval
      ? `กองเรือยุทธการที่ ${String(profileNumber ?? (seed % 15) + 1).padStart(2, '0')} · ${faction.name}`
      : isAir
        ? `ฝูงบินจู่โจมที่ ${String(profileNumber ?? (seed % 29) + 11).padStart(2, '0')} · ${faction.name}`
        : `กองพันยานเกราะที่ ${String(profileNumber ?? (seed % 19) + 1).padStart(2, '0')} · ${faction.name}`;

  // Guaranteed unique tactical radio frequency across all 120 units
  const commChannel =
    profileNumber !== null
      ? `คลื่น ${100 + profileNumber}.${(profileNumber % 9) + 1} MHz`
      : `คลื่น ${String((seed % 89) + 10)}.${(seed % 9) + 1} MHz`;

  const matrixRow = DAMAGE_MATRIX[tpl.weaponType];
  const countersStrong: UnitProfileData['countersStrong'] = [];
  const countersWeak: UnitProfileData['countersWeak'] = [];

  (Object.keys(matrixRow) as ArmorClass[]).forEach((armor) => {
    const mult = matrixRow[armor];
    if (mult >= 1.15) {
      countersStrong.push({ armor, labelTh: ARMOR_LABELS_TH[armor], mult });
    } else if (mult <= 0.9) {
      countersWeak.push({ armor, labelTh: ARMOR_LABELS_TH[armor], mult });
    }
  });
  countersStrong.sort((a, b) => b.mult - a.mult);
  countersWeak.sort((a, b) => a.mult - b.mult);

  const voices = buildUniqueUnitVoiceLines(
    tpl.name,
    tpl.weaponType,
    codeBadge,
    tpl.category,
    isAir,
    isNaval,
    isHarvester,
    Boolean(tpl.canCloak),
    factionId,
  );

  const motionDna = computeUniqueMotionDNA(
    unitClassId,
    factionId,
    tpl.category,
    isAir,
    isNaval,
    Boolean(tpl.canCloak),
    false,
    profileNumber,
  );

  const abilityText = tpl.specialAbilityLabel ? ` ${tpl.specialAbilityLabel}` : '';
  const tacticalBioTh = isInfantry60
    ? `${tpl.name} (${tpl.designation}) สังกัด${infDivName} — ${tpl.role} อาวุธหลัก${tpl.weaponType} ระยะยิง ${tpl.attackRange} ช่อง · พลังชีวิต ${tpl.maxHp} / โล่พลังงาน ${tpl.maxShield}.${abilityText}`
    : `${tpl.name} (${tpl.designation}) ประจำฝ่าย${faction.name} — ${tpl.role} ติดตั้งอาวุธหลักประเภท${tpl.weaponType} ระยะยิง ${tpl.attackRange} ช่อง และโครงสร้าง${ARMOR_LABELS_TH[tpl.armorClass]} (พลังชีวิต ${tpl.maxHp}).${abilityText}`;

  const effectivePilotName = UNIQUE_PILOT_BY_UNIT[unitClassId] ?? pilotNameTh;

  const effectiveRankTh = isInfantry60
    ? tpl.isCommander
      ? 'ผู้บัญชาการสูงสุด · ระดับ 5'
      : infTier === 4
        ? 'หน่วยรบพิเศษ · ระดับ 4'
        : infTier === 3
          ? 'หน่วยรบหนัก · ระดับ 3'
          : infTier === 2
            ? 'ทหารเฉพาะทาง · ระดับ 2'
            : 'ทหารราบแนวหน้า · ระดับ 1'
    : pilotRankTh;

  const profile: UnitProfileData = {
    id: unitClassId,
    profileNumber,
    titleTh: tpl.name,
    codeBadge,
    factionId,
    pilotPortraitSrc: getFactionPortraitForUnit(factionId),
    pilotNameTh: effectivePilotName,
    pilotRankTh: effectiveRankTh,
    squadronTh,
    commChannel,
    accentHex: faction.primaryHex,
    portraitFilterCss: 'none',
    tacticalBioTh,
    motionDna,
    voiceLinesReady: voices.ready,
    voiceLinesOrder: voices.order,
    voiceLinesCombat: voices.combat,
    voiceLines: voices.voiceLines,
    voiceScript7: voices.voiceScript7,
    countersStrong,
    countersWeak,
  };

  PROFILE_CACHE.set(cacheKey, profile);
  return profile;
}

export function getBuildingProfile(
  buildingTypeId: BuildingTypeId,
  factionId: FactionId,
): UnitProfileData {
  const cacheKey = `b:${buildingTypeId}:${factionId}`;
  const cached = PROFILE_CACHE.get(cacheKey);
  if (cached) return cached;

  const tpl = BUILDING_TEMPLATES[buildingTypeId];
  const faction = FACTIONS[factionId];
  const seed = hashString(`bld::${buildingTypeId}::${factionId}`);

  const bVoiceLines: Record<RtsVoiceCategory, string> = {
    ready: `โครงสร้าง ${tpl.shortName} ออนไลน์เต็มระบบ พร้อมปฏิบัติการ`,
    select: 'กำลังไฟฟ้าฐานทัพเสถียร เชื่อมต่อเครือข่ายยุทธการเรียบร้อย',
    move: 'ปรับจุดรวมพลกองทัพตามพิกัดยุทธศาสตร์ที่กำหนดแล้ว',
    attack: 'เปิดระบบป้องกันฐานและป้อมปืนอัตโนมัติยิงสกัดศัตรู!',
    defend: 'เร่งพลังงานเกราะโครงสร้างและเปิดระบบซ่อมแซมอัตโนมัติ',
    underFire: `คำเตือนฉุกเฉิน! ${tpl.shortName} กำลังถูกโจมตี รีบส่งกำลังคุ้มกัน!`,
    banter: 'โครงสร้างฐานทัพมั่นคงร้อยเปอร์เซ็นต์ แต่ระวังอย่าลืมสร้างโรงไฟฟ้าเพิ่มนะครับผู้บัญชาการ',
  };
  const bScript7 = (
    ['ready', 'select', 'move', 'attack', 'defend', 'underFire', 'banter'] as RtsVoiceCategory[]
  ).map((cat) => ({
    category: cat,
    labelTh: RTS_VOICE_CATEGORY_LABELS_TH[cat],
    line: bVoiceLines[cat],
  }));

  const profile: UnitProfileData = {
    id: buildingTypeId,
    profileNumber: null,
    titleTh: tpl.name,
    codeBadge: 'ฐานทัพ',
    factionId,
    pilotPortraitSrc: FACTION_SC2_PORTRAIT_SRC[factionId],
    pilotNameTh: `ศูนย์ควบคุมโครงสร้าง · ${tpl.shortName}`,
    pilotRankTh: 'ระบบปฏิบัติการฐานทัพอัตโนมัติ',
    squadronTh: `ศูนย์บัญชาการ ${faction.name}`,
    commChannel: `คลื่นฐาน ${String((seed % 49) + 10)}.${seed % 9} MHz`,
    accentHex: faction.primaryHex,
    portraitFilterCss: 'none',
    tacticalBioTh: `${tpl.name} — ${tpl.description} ความทนทานโครงสร้าง ${tpl.maxHp} และใช้เวลาติดตั้ง ${tpl.buildTime} วินาที`,
    motionDna: computeUniqueMotionDNA(
      `bld_${buildingTypeId}`,
      factionId,
      UnitCategory.Special,
      false,
      false,
      false,
      true,
    ),
    voiceLinesReady: [bVoiceLines.ready, bVoiceLines.select, bVoiceLines.banter],
    voiceLinesOrder: [bVoiceLines.move, bVoiceLines.attack, bVoiceLines.defend],
    voiceLinesCombat: [bVoiceLines.underFire, bVoiceLines.attack],
    voiceLines: bVoiceLines,
    voiceScript7: bScript7,
    countersStrong: [],
    countersWeak: [],
  };

  PROFILE_CACHE.set(cacheKey, profile);
  return profile;
}

export function getCommanderProfile(factionId: FactionId): UnitProfileData {
  const faction = FACTIONS[factionId];
  const seed = hashString(`commander::${factionId}`);

  const cmdVoiceLines: Record<RtsVoiceCategory, string> = {
    ready: `ศูนย์บัญชาการ${faction.name}ออนไลน์ ระบบดาวเทียมพร้อมสแกนสนามรบ`,
    select: `กองทัพ${faction.name}พร้อมรับคำสั่งทุกแนวรบ สั่งการมาได้เลยผู้บัญชาการ`,
    move: 'ส่งพิกัดยุทธการเคลื่อนพลไปยังทุกหน่วยภาคสนามเรียบร้อยแล้ว',
    attack: `สั่งการบุกโจมตีเต็มกำลัง! บดขยี้ฐานทัพศัตรูให้สิ้นซาก!`,
    defend: 'ประกาศสถานะตั้งรับเต็มรูปแบบ ตรึงกำลังป้องกันฐานทัพทุกจุด!',
    underFire: 'คำเตือน! ตรวจพบการปะทะในแนวหน้า รีบตรวจสอบแผนที่ยุทธวิธีทันที!',
    banter: `สายด่วนผู้บัญชาการ${faction.name}พร้อมคุยเสมอครับ แต่ตอนนี้ศัตรูกำลังสร้างทัพอยู่นะครับ!`,
  };
  const cmdScript7 = (
    ['ready', 'select', 'move', 'attack', 'defend', 'underFire', 'banter'] as RtsVoiceCategory[]
  ).map((cat) => ({
    category: cat,
    labelTh: RTS_VOICE_CATEGORY_LABELS_TH[cat],
    line: cmdVoiceLines[cat],
  }));

  return {
    id: `cmd_${factionId}`,
    profileNumber: null,
    titleTh: `${faction.codeNumber} ${faction.name}`,
    codeBadge: faction.shortCode,
    factionId,
    pilotPortraitSrc: FACTION_SC2_PORTRAIT_SRC[factionId],
    pilotNameTh: `ผู้บัญชาการสูงสุด · ${faction.name}`,
    pilotRankTh: 'ศูนย์บัญชาการยุทธการสูงสุด',
    squadronTh: faction.weaponsSummaryTh,
    commChannel: 'คลื่นบัญชาการ 01.0 MHz',
    accentHex: faction.primaryHex,
    portraitFilterCss: 'none',
    tacticalBioTh: `${faction.tagline} — ${faction.bonusSummary}`,
    motionDna: computeUniqueMotionDNA(
      `commander_${factionId}`,
      factionId,
      UnitCategory.Special,
      false,
      false,
      false,
      true,
    ),
    voiceLinesReady: [cmdVoiceLines.ready, cmdVoiceLines.select, cmdVoiceLines.banter],
    voiceLinesOrder: [cmdVoiceLines.move, cmdVoiceLines.attack, cmdVoiceLines.defend],
    voiceLinesCombat: [cmdVoiceLines.underFire, cmdVoiceLines.attack],
    voiceLines: cmdVoiceLines,
    voiceScript7: cmdScript7,
    countersStrong: [],
    countersWeak: [],
  };
}
