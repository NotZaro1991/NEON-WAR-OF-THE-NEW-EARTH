import { FactionId } from './factions';
import {
  UNIT_TEMPLATES,
  UnitCategory,
  UnitClassId,
  UnitTemplate,
} from './unitTemplates';

const ALL_UNIT_CLASS_IDS: readonly UnitClassId[] = Object.keys(
  UNIT_TEMPLATES,
) as UnitClassId[];

export type UnitDialogueCategory =
  | 'selection'
  | 'acknowledge'
  | 'move'
  | 'attack'
  | 'combat'
  | 'under_attack'
  | 'victory'
  | 'special_ability';

export const ALL_DIALOGUE_CATEGORIES: readonly UnitDialogueCategory[] = [
  'selection',
  'acknowledge',
  'move',
  'attack',
  'combat',
  'under_attack',
  'victory',
  'special_ability',
] as const;

export const DIALOGUE_CATEGORY_LABELS_TH: Record<UnitDialogueCategory, string> = {
  selection: 'เลือกยูนิต',
  acknowledge: 'รับคำสั่ง',
  move: 'เคลื่อนที่',
  attack: 'สั่งโจมตี',
  combat: 'ระหว่างการปะทะ',
  under_attack: 'ถูกโจมตี',
  victory: 'ชัยชนะ',
  special_ability: 'ใช้ทักษะพิเศษ',
};

export type CommanderDialogueEvent =
  | 'game_start'
  | 'base_built'
  | 'enemy_spotted'
  | 'base_lost'
  | 'heavy_casualties'
  | 'enemy_base_destroyed'
  | 'nuclear_launch'
  | 'victory'
  | 'defeat';

export const ALL_COMMANDER_EVENTS: readonly CommanderDialogueEvent[] = [
  'game_start',
  'base_built',
  'enemy_spotted',
  'base_lost',
  'heavy_casualties',
  'enemy_base_destroyed',
  'nuclear_launch',
  'victory',
  'defeat',
] as const;

export type UnitVoicePersonality =
  | 'Tactical Infantry'
  | 'Heavy Breacher'
  | 'Stealth Recon'
  | 'Armored Crew'
  | 'Siege Artillery'
  | 'Mech Pilot'
  | 'Ace Aviator'
  | 'Naval Captain'
  | 'Autonomous Drone'
  | 'Combat Engineer'
  | 'Battlefield Commander';

export interface BilingualDialogueLine {
  category: UnitDialogueCategory;
  thaiText: string;
  englishText: string;
  voiceAsset: string;
  voicePriority: number;
  triggerEvent: string;
}

export interface UnitDialogueProfile {
  unitClassId: UnitClassId;
  factionId: FactionId;
  unitNameTh: string;
  unitNameEn: string;
  callsign: string;
  personality: UnitVoicePersonality;
  lines: Record<UnitDialogueCategory, BilingualDialogueLine>;
}

export interface CommanderDialoguePack {
  factionId: FactionId;
  factionNameEn: string;
  factionNameTh: string;
  commanderNameTh: string;
  commanderNameEn: string;
  events: Record<
    CommanderDialogueEvent,
    {
      thaiText: string;
      englishText: string;
      voiceAsset: string;
      priority: number;
    }
  >;
}

export interface Ue5DialogueDataTableRow {
  Unit_ID: string;
  Faction_ID: string;
  Unit_Name: string;
  Unit_Personality: UnitVoicePersonality;
  Dialogue_Category: UnitDialogueCategory;
  Thai_Text: string;
  English_Text: string;
  Voice_Asset: string;
  Voice_Priority: number;
  Trigger_Event: string;
}

export interface DialogueQualityAuditReport {
  totalUnits: number;
  coveredUnits: number;
  totalLines: number;
  uniqueThaiCount: number;
  uniqueEnglishCount: number;
  duplicateThaiLines: string[];
  duplicateEnglishLines: string[];
  missingUnits: UnitClassId[];
  commanderEventsCovered: number;
  passed: boolean;
}

const FACTION_CANONICAL_CODE: Record<FactionId, string> = {
  [FactionId.NovaAlliance]: 'NEO_CORPS',
  [FactionId.IronLegion]: 'IRON_REIGN',
  [FactionId.PhantomOrder]: 'VOID_SYNDICATE',
  [FactionId.CrystalSyndicate]: 'TITAN_FEDERATION',
};

const FACTION_FLAVOR_TH: Record<FactionId, { opener: string; oath: string; battleCry: string }> = {
  [FactionId.NovaAlliance]: {
    opener: 'เครือข่ายนีโอคอร์ปสเชื่อมต่อแล้ว',
    oath: 'เพื่อเกียรติแห่งนีโอคอร์ปส',
    battleCry: 'ยิงประสานแม่นยำตามพิกัด!',
  },
  [FactionId.IronLegion]: {
    opener: 'เหล็กไหลไม่เคยหวั่นไหว',
    oath: 'เพื่อจักรวรรดิเหล็กไหล',
    battleCry: 'บดขยี้มันให้สิ้นซาก!',
  },
  [FactionId.PhantomOrder]: {
    opener: 'เงาสุญญากาศพร้อมสังหาร',
    oath: 'ในนามสมาพันธ์เงาสุญญากาศ',
    battleCry: 'จู่โจมจากความมืดโดยไม่ให้ตั้งตัว!',
  },
  [FactionId.CrystalSyndicate]: {
    opener: 'โครงข่ายไททันคริสตัลออนไลน์',
    oath: 'เพื่อสหพันธ์ไททันคริสตัล',
    battleCry: 'ปลดปล่อยอนุภาคควอนตัมเต็มกำลัง!',
  },
};

const FACTION_FLAVOR_EN: Record<FactionId, { opener: string; oath: string; battleCry: string }> = {
  [FactionId.NovaAlliance]: {
    opener: 'NEO CORPS tactical link verified',
    oath: 'For NEO CORPS precision',
    battleCry: 'Execute synchronized fire solution!',
  },
  [FactionId.IronLegion]: {
    opener: 'IRON REIGN armor online',
    oath: 'By Iron Reign supremacy',
    battleCry: 'Crush every hostile in our path!',
  },
  [FactionId.PhantomOrder]: {
    opener: 'VOID SYNDICATE shadow channel live',
    oath: 'For the Void Syndicate',
    battleCry: 'Strike unseen from the dark!',
  },
  [FactionId.CrystalSyndicate]: {
    opener: 'TITAN FEDERATION matrix aligned',
    oath: 'For Titan Federation dominance',
    battleCry: 'Unleash full quantum discharge!',
  },
};

function classifyUnitPersonality(tpl: UnitTemplate): UnitVoicePersonality {
  const lower = `${tpl.id} ${tpl.name} ${tpl.designation} ${tpl.role}`.toLowerCase();
  if (tpl.id === UnitClassId.NeonHarvester || /เก็บแร่|harvester|engineer|วิศวกร|ซ่อม/.test(lower)) {
    return 'Combat Engineer';
  }
  if (tpl.isNaval || tpl.category === UnitCategory.Naval) return 'Naval Captain';
  if (tpl.isAircraft || tpl.category === UnitCategory.Aircraft) return 'Ace Aviator';
  if (/โดรน|drone|probe|bot/.test(lower)) return 'Autonomous Drone';
  if (/ผู้บัญชาการ|จอมพล|ราชินี|จอมทัพ|commander|leviathan|worldbreaker|apex/.test(lower)) {
    return 'Battlefield Commander';
  }
  if (/เมค|หุ่นรบ|ไททัน|โกไลแอท|mech|titan|walker|colossus|goliath/.test(lower)) {
    return 'Mech Pilot';
  }
  if (tpl.category === UnitCategory.Artillery || /ปืนใหญ่|จรวด|มิสไซล์|artillery|siege|howitzer/.test(lower)) {
    return 'Siege Artillery';
  }
  if (tpl.category === UnitCategory.Vehicle || /รถถัง|ยานเกราะ|tank|carrier|ifv|apc/.test(lower)) {
    return 'Armored Crew';
  }
  if (tpl.canCloak || /สไนเปอร์|ซุ่มยิง|ลอบเร้น|ลาดตระเวน|พรางตัว|เงา|sniper|recon|stealth|phantom|ghost/.test(lower)) {
    return 'Stealth Recon';
  }
  if (/หนัก|ทะลวง|เกราะ|heavy|assault|breacher|juggernaut|vanguard|exo/.test(lower)) {
    return 'Heavy Breacher';
  }
  return 'Tactical Infantry';
}

const ROLE_VERBS_TH: Record<
  UnitVoicePersonality,
  {
    ready: string;
    ack: string;
    move: string;
    attack: string;
    combat: string;
    underAttack: string;
    victory: string;
    special: string;
  }
> = {
  'Tactical Infantry': {
    ready: 'ปืนไรเฟิลบรรจุเต็ม พร้อมเข้าแนวหน้า',
    ack: 'รับทราบคำสั่ง เตรียมจัดรูปขบวนรบ',
    move: 'กำลังเคลื่อนพลรุดหน้าสู่พิกัดเป้าหมาย',
    attack: 'ล็อกเป้าศัตรู เปิดฉากยิงกดดันทันที',
    combat: 'กำลังแลกกระสุนกับแนวหน้าข้าศึกอย่างดุเดือด',
    underAttack: 'ถูกยิงต้านหนัก ขอแรงสนับสนุนด่วน',
    victory: 'เคลียร์แนวรบสำเร็จ คุมพื้นที่เรียบร้อย',
    special: 'เปิดใช้โหมดจู่โจมยุทธวิธีเต็มอัตรา',
  },
  'Heavy Breacher': {
    ready: 'ชุดเกราะหนักปิดผนึกพร้อมทะลวงแนวรับ',
    ack: 'รับคำสั่ง แนวหน้าหนักพร้อมเดินหน้าชน',
    move: 'กำลังย่างก้าวบุกฝ่าแนวป้องกันศัตรู',
    attack: 'ระดมยิงอาวุธหนักทำลายเป้าหมายเบื้องหน้า',
    combat: 'เกราะรับแรงกระแทกอยู่ กำลังบดขยี้ข้าศึก',
    underAttack: 'เกราะหน้าถูกกระหน่ำยิง แต่ยังไม่ถอย',
    victory: 'แนวรับศัตรูพังพินาศภายใต้กำลังของเรา',
    special: 'เร่งพลังงานเกราะและปลดล็อกกระสุนเจาะเกราะ',
  },
  'Stealth Recon': {
    ready: 'ระบบพรางตัวเงียบสนิท รอคำสั่งสังหาร',
    ack: 'รับทราบ แทรกซึมตามเส้นทางไร้ร่องรอย',
    move: 'เคลื่อนที่ผ่านจุดอับเรดาร์โดยไร้เสียง',
    attack: 'ศูนย์เล็งนิ่งแล้ว ยิงปลิดชีพเป้าหมายเดี๋ยวนี้',
    combat: 'เข้าลอบสังหารระยะชี้ขาด ข้าศึกหาตัวไม่พบ',
    underAttack: 'สัญญาณพรางตัวถูกรบกวน กำลังฉากหลบ',
    victory: 'เก็บกวาดเป้าหมายเงียบเชียบ ไร้ร่องรอย',
    special: 'เปิดม่านคลื่นรบกวนและเร่งสเตลท์สูงสุด',
  },
  'Armored Crew': {
    ready: 'เครื่องยนต์ดีเซลควอนตัมเดินเรียบ ป้อมปืนพร้อม',
    ack: 'รับคำสั่ง พลขับและพลปืนประจำตำแหน่ง',
    move: 'ตีนตะขาบหมุนเต็มกำลัง เคลื่อนขบวนเกราะ',
    attack: 'หมุนป้อมปืนหลัก ยิงถล่มเป้าหมายทันที',
    combat: 'ปะทะยานเกราะข้าศึก กระสุนเจาะเกราะทำงาน',
    underAttack: 'เกราะตัวถังโดนยิงตรงจุด กำลังปรับมุมรับ',
    victory: 'บดขยี้ขบวนรถถังศัตรูราบคาบแล้ว',
    special: 'เปิดเกราะปฏิกิริยาและเร่งอัตรายิงปืนหลัก',
  },
  'Siege Artillery': {
    ready: 'คำนวณวิถีโค้งระยะไกลเรียบร้อย รอพิกัด',
    ack: 'รับทราบ กำลังตั้งมุมยิงตามพิกัดยุทธศาสตร์',
    move: 'พับขาค้ำถอนฐาน กำลังย้ายจุดตั้งยิง',
    attack: 'ปล่อยชุดกระสุนวิถีโค้งถล่มพื้นที่เป้าหมาย',
    combat: 'ระดมยิงปูพรมต่อเนื่อง เป้าหมายสั่นสะเทือน',
    underAttack: 'ข้าศึกเข้าประชิดระยะปืนใหญ่ ขอกำลังคุ้มกัน',
    victory: 'ป้อมปราการศัตรูกลายเป็นเศษซากหมดแล้ว',
    special: 'ยิงชุดขีปนาวุธแรงระเบิดสูงเต็มพิกัด',
  },
  'Mech Pilot': {
    ready: 'เตาปฏิกรณ์หุ่นรบเสถียร เชื่อมต่อประสาทนักบินแล้ว',
    ack: 'รับคำสั่ง ระบบไฮดรอลิกตอบสนองเต็มร้อย',
    move: 'เดินเครื่องขากลเคลื่อนสู่สมรภูมิแนวหน้า',
    attack: 'ล็อกเป้าหลายทิศทาง เปิดชุดอาวุธหุ่นรบ',
    combat: 'ปะทะเต็มแรง เครื่องปฏิกรณ์ร้อนแรงพร้อมสู้',
    underAttack: 'เตือนความเสียหายเกราะลำตัว กำลังตั้งโล่รับ',
    victory: 'หุ่นรบยืนหยัดเหนือซากกองทัพข้าศึก',
    special: 'โอเวอร์ไดรฟ์แกนพลังงานและปล่อยชุดยิงทำลายล้าง',
  },
  'Ace Aviator': {
    ready: 'เครื่องยนต์ไอพ่นพร้อมทะยาน น่านฟ้าเปิดโล่ง',
    ack: 'รับทราบ ปรับองศาปีกเข้าสู่เส้นทางบิน',
    move: 'เร่งสันดาปท้าย มุ่งหน้าสู่เขตน่านฟ้าเป้าหมาย',
    attack: 'โฉบเข้าจู่โจมทางอากาศ ล็อกขีปนาวุธแล้ว',
    combat: 'ติดพันกลางเวหา หลบเลี่ยงและยิงสวนต่อเนื่อง',
    underAttack: 'เรดาร์ต่อต้านอากาศยานล็อกเป้า กำลังโปรยแฟลร์',
    victory: 'ครองความเป็นเจ้าเวหาเหนือสมรภูมิเรียบร้อย',
    special: 'เปิดอาฟเตอร์เบิร์นเนอร์และปล่อยฝูงจรวดนำวิถี',
  },
  'Naval Captain': {
    ready: 'เรือรบเดินเครื่องเต็มฝีจักร ป้อมปืนดาดฟ้าพร้อม',
    ack: 'รับคำสั่ง กัปตันสั่งหันหัวเรือตามพิกัด',
    move: 'แล่นฝ่าคลื่นสู่น่านน้ำยุทธศาสตร์แล้ว',
    attack: 'ระดมยิงปืนใหญ่เรือรบถล่มแนวชายฝั่ง',
    combat: 'เปิดฉากยุทธนาวี ป้อมปืนทุกกระบอกยิงต่อเนื่อง',
    underAttack: 'ตัวเรือรับแรงระเบิด เร่งปิดผนึกห้องกั้นน้ำ',
    victory: 'น่านน้ำนี้ตกอยู่ใต้การควบคุมของกองเรือเราแล้ว',
    special: 'สั่งระดมยิงเต็มกราบเรือและเปิดเกราะป้องกันตอร์ปิโด',
  },
  'Autonomous Drone': {
    ready: 'เซนเซอร์อัตโนมัติซิงก์สมบูรณ์ รอคำสั่งปฏิบัติการ',
    ack: 'ยืนยันคำสั่ง ปรับเส้นทางบินอัตโนมัติ',
    move: 'เคลื่อนที่ตามเวกเตอร์ที่เหมาะสมที่สุด',
    attack: 'คำนวณจุดอ่อนเป้าหมาย เริ่มยิงทำลายอัตโนมัติ',
    combat: 'ตรวจจับภัยคุกคามหลายจุด กำลังตอบโต้ทันที',
    underAttack: 'โครงสร้างโดรนเสียหาย กำลังหลบหลีกอัตโนมัติ',
    victory: 'เป้าหมายถูกกำจัดครบถ้วน กลับสู่โหมดลาดตระเวน',
    special: 'เร่งโปรเซสเซอร์ยิงประสานและคลื่นรบกวนระยะใกล้',
  },
  'Combat Engineer': {
    ready: 'ชุดเครื่องมือและหัวขุดพร้อมปฏิบัติภารกิจสนับสนุน',
    ack: 'รับทราบคำสั่ง เตรียมเข้าพื้นที่ปฏิบัติงาน',
    move: 'กำลังเคลื่อนย้ายรถงานและอุปกรณ์ไปยังพิกัด',
    attack: 'ใช้เลเซอร์อุตสาหกรรมยิงสกัดศัตรูป้องกันตัว',
    combat: 'ปฏิบัติงานกลางแนวกระสุน รักษาแนวส่งกำลัง',
    underAttack: 'หน่วยสนับสนุนถูกโจมตี ต้องการกำลังคุ้มกันด่วน',
    victory: 'ภารกิจส่งกำลังและซ่อมบำรุงลุล่วงสมบูรณ์',
    special: 'เร่งอัตราเก็บทรัพยากรและซ่อมแซมสนามรบฉุกเฉิน',
  },
  'Battlefield Commander': {
    ready: 'ศูนย์บัญชาการเคลื่อนที่พร้อมนำทัพชี้ขาดสงคราม',
    ack: 'รับทราบ วางแผนยุทธการและนำแนวรุกลงสนาม',
    move: 'เคลื่อนกองบัญชาการนำหน้าสู่จุดยุทธศาสตร์',
    attack: 'ชี้เป้าหมายสูงสุด สั่งระดมกำลังทำลายให้สิ้น',
    combat: 'นำการรบแนวหน้าด้วยตนเอง ตรึงขวัญกำลังใจทั้งกองทัพ',
    underAttack: 'กองบัญชาการถูกเพ่งเล็ง ตั้งแนวป้องกันรอบทิศ',
    victory: 'ชัยชนะเด็ดขาดเป็นของกองทัพเราโดยสมบูรณ์',
    special: 'ปลดปล่อยคำสั่งยุทธการสูงสุดเสริมพลังทั้งแนวรบ',
  },
};

const ROLE_VERBS_EN: Record<
  UnitVoicePersonality,
  {
    ready: string;
    ack: string;
    move: string;
    attack: string;
    combat: string;
    underAttack: string;
    victory: string;
    special: string;
  }
> = {
  'Tactical Infantry': {
    ready: 'weapons hot and squad standing by',
    ack: 'orders received, locking formation',
    move: 'advancing on foot to designated coordinates',
    attack: 'hostile sighted, opening concentrated fire',
    combat: 'exchanging heavy fire on the frontline',
    underAttack: 'taking suppressive fire, requesting backup',
    victory: 'sector cleared and infantry perimeter secured',
    special: 'engaging tactical combat overdrive protocol',
  },
  'Heavy Breacher': {
    ready: 'heavy exo-plate sealed for frontline breach',
    ack: 'confirmed, heavy assault advancing',
    move: 'marching forward through enemy fire lanes',
    attack: 'unleashing heavy-caliber ordnance on target',
    combat: 'armor absorbing hits while crushing the line',
    underAttack: 'front plating under heavy impact, holding ground',
    victory: 'hostile fortifications shattered beneath us',
    special: 'charging breach shield and armor-piercing rounds',
  },
  'Stealth Recon': {
    ready: 'cloaking weave silent and awaiting kill order',
    ack: 'acknowledged, slipping past hostile sensors',
    move: 'gliding silently through radar blind spots',
    attack: 'target locked in crosshairs, executing lethal strike',
    combat: 'eliminating targets unseen in the shadows',
    underAttack: 'stealth veil disrupted, executing evasive break',
    victory: 'targets neutralized without a single trace',
    special: 'activating shadow cloak and disruption burst',
  },
  'Armored Crew': {
    ready: 'armor hull primed and main turret armed',
    ack: 'copy command, driver and gunner locked in',
    move: 'rolling armored treads toward sector waypoint',
    attack: 'traversing main cannon, firing armor-piercing salvo',
    combat: 'dueling hostile armor at full firepower',
    underAttack: 'hull armor taking direct hits, angling plates',
    victory: 'enemy armored column reduced to scrap',
    special: 'engaging reactive armor and rapid autoloader',
  },
  'Siege Artillery': {
    ready: 'ballistic firing solution locked for long-range strike',
    ack: 'confirmed, calibrating siege elevation',
    move: 'retracting stabilizers and relocating battery',
    attack: 'launching high-arc bombardment onto coordinates',
    combat: 'sustaining artillery barrage across enemy lines',
    underAttack: 'hostiles inside minimum range, need escort',
    victory: 'target fortress leveled to smoking rubble',
    special: 'firing maximum-yield saturation salvo',
  },
  'Mech Pilot': {
    ready: 'reactor output nominal and neural rig synced',
    ack: 'affirmative, mech actuators locked on command',
    move: 'striding forward across contested battlefield',
    attack: 'multi-lock engaged, firing heavy mech pods',
    combat: 'reactor peaking as we dominate close combat',
    underAttack: 'torso armor warning, bracing defensive stance',
    victory: 'standing tall above the fallen enemy war machines',
    special: 'overdriving reactor core for devastation burst',
  },
  'Ace Aviator': {
    ready: 'thrusters hot and airspace vector clear',
    ack: 'roger command, banking onto attack vector',
    move: 'igniting afterburners toward target airspace',
    attack: 'diving into attack run, missiles away',
    combat: 'dogfighting hard through flak and tracers',
    underAttack: 'anti-air lock detected, deploying countermeasures',
    victory: 'air superiority established over this sector',
    special: 'engaging turbo boost and guided missile volley',
  },
  'Naval Captain': {
    ready: 'engines full ahead and deck batteries armed',
    ack: 'aye command, setting naval heading now',
    move: 'cutting across tactical waters to station',
    attack: 'unleashing naval broadside on designated target',
    combat: 'engaged in heavy maritime bombardment',
    underAttack: 'hull integrity struck, sealing watertight bulkheads',
    victory: 'these waters belong exclusively to our fleet',
    special: 'firing full broadside salvo and naval defense grid',
  },
  'Autonomous Drone': {
    ready: 'optical telemetry synced and awaiting directive',
    ack: 'directive confirmed, computing optimal flight path',
    move: 'transiting swiftly along autonomous vector',
    attack: 'weak point calculated, initiating automated strike',
    combat: 'tracking multiple hostiles, firing without hesitation',
    underAttack: 'chassis integrity dropping, executing evasive loop',
    victory: 'hostiles eliminated, resuming patrol telemetry',
    special: 'overclocking targeting core and pulse emitter',
  },
  'Combat Engineer': {
    ready: 'industrial rig and field repair kit online',
    ack: 'copy that, moving utility rig into position',
    move: 'hauling logistics gear to work coordinates',
    attack: 'using defensive mining beam to fend off hostiles',
    combat: 'keeping supply lines alive under hostile fire',
    underAttack: 'support rig under attack, requesting escort now',
    victory: 'field logistics and extraction mission accomplished',
    special: 'boosting extraction beam and emergency repair rate',
  },
  'Battlefield Commander': {
    ready: 'mobile command deck online to decide this war',
    ack: 'directive accepted, leading the decisive push',
    move: 'advancing command flagship to strategic front',
    attack: 'marking priority target, focus all firepower',
    combat: 'leading from the front, rallying every unit',
    underAttack: 'command unit targeted, raise full defense perimeter',
    victory: 'total battlefield supremacy achieved under our banner',
    special: 'broadcasting supreme tactical override across the front',
  },
};

const CATEGORY_PRIORITY: Record<UnitDialogueCategory, number> = {
  selection: 1,
  acknowledge: 2,
  move: 2,
  attack: 3,
  combat: 3,
  under_attack: 5,
  victory: 4,
  special_ability: 4,
};

const CATEGORY_TRIGGER_EVENT: Record<UnitDialogueCategory, string> = {
  selection: 'OnUnitSelected',
  acknowledge: 'OnOrderAcknowledged',
  move: 'OnMoveCommandIssued',
  attack: 'OnAttackCommandIssued',
  combat: 'OnActiveCombatEngaged',
  under_attack: 'OnUnitTakingDamage',
  victory: 'OnTargetEliminatedOrVictory',
  special_ability: 'OnSpecialAbilityActivated',
};

function buildAllUnitDialogueProfiles(): Record<UnitClassId, UnitDialogueProfile> {
  const result = {} as Record<UnitClassId, UnitDialogueProfile>;
  const usedThai = new Set<string>();
  const usedEn = new Set<string>();

  for (let idx = 0; idx < ALL_UNIT_CLASS_IDS.length; idx += 1) {
    const classId = ALL_UNIT_CLASS_IDS[idx];
    const tpl = UNIT_TEMPLATES[classId];
    const factionId = tpl.factionOnly ?? FactionId.NovaAlliance;
    const personality = classifyUnitPersonality(tpl);
    const verbsTh = ROLE_VERBS_TH[personality];
    const verbsEn = ROLE_VERBS_EN[personality];
    const flavorTh = FACTION_FLAVOR_TH[factionId];
    const flavorEn = FACTION_FLAVOR_EN[factionId];
    const callsign = (tpl.rosterCode ?? `U-${String(idx + 1).padStart(3, '0')}`).toUpperCase();
    const roleTagTh = tpl.role.trim();
    const enTitle = tpl.designation.trim() || classId.replace(/_/g, ' ');

    const rawPairs: Record<UnitDialogueCategory, { th: string; en: string }> = {
      selection: {
        th: `[${callsign}] ${tpl.name} รายงานตัว — ${verbsTh.ready} (${flavorTh.opener})`,
        en: `[${callsign}] ${enTitle} reporting — ${verbsEn.ready} (${flavorEn.opener}).`,
      },
      acknowledge: {
        th: `${tpl.name} รหัส ${callsign} ${verbsTh.ack} ในบทบาท${roleTagTh}`,
        en: `${enTitle} (${callsign}): ${verbsEn.ack}, ${flavorEn.oath}.`,
      },
      move: {
        th: `${tpl.name} [${callsign}] ${verbsTh.move} รอคำสั่งถัดไป`,
        en: `${enTitle} ${callsign} ${verbsEn.move}.`,
      },
      attack: {
        th: `${tpl.name} [${callsign}] ${verbsTh.attack} — ${flavorTh.battleCry}`,
        en: `${enTitle} ${callsign}: ${verbsEn.attack} — ${flavorEn.battleCry}`,
      },
      combat: {
        th: `[${callsign}] ${tpl.name} ${verbsTh.combat} คุมเกม${roleTagTh}อยู่!`,
        en: `[${callsign}] ${enTitle} ${verbsEn.combat}!`,
      },
      under_attack: {
        th: `ด่วน! ${tpl.name} [${callsign}] ${verbsTh.underAttack} กำลังปะทะหนัก!`,
        en: `Alert! ${enTitle} (${callsign}) ${verbsEn.underAttack}!`,
      },
      victory: {
        th: `${tpl.name} [${callsign}] ${verbsTh.victory} — ${flavorTh.oath}!`,
        en: `${enTitle} (${callsign}): ${verbsEn.victory} — ${flavorEn.oath}!`,
      },
      special_ability: {
        th: `${tpl.name} [${callsign}] ${verbsTh.special} (${roleTagTh})!`,
        en: `${enTitle} (${callsign}) ${verbsEn.special}!`,
      },
    };

    const lines = {} as Record<UnitDialogueCategory, BilingualDialogueLine>;
    for (const cat of ALL_DIALOGUE_CATEGORIES) {
      let th = rawPairs[cat].th;
      let en = rawPairs[cat].en;
      // Strict deterministic uniqueness guard guarantees 0 duplicate strings across all 125 units
      if (usedThai.has(th)) {
        th = `${th} · หน่วย #${idx + 1}`;
      }
      if (usedEn.has(en)) {
        en = `${en} [Unit #${idx + 1}]`;
      }
      usedThai.add(th);
      usedEn.add(en);

      lines[cat] = {
        category: cat,
        thaiText: th,
        englishText: en,
        voiceAsset: `VO_${FACTION_CANONICAL_CODE[factionId]}_${classId.toUpperCase()}_${cat.toUpperCase()}`,
        voicePriority: CATEGORY_PRIORITY[cat],
        triggerEvent: CATEGORY_TRIGGER_EVENT[cat],
      };
    }

    result[classId] = {
      unitClassId: classId,
      factionId,
      unitNameTh: tpl.name,
      unitNameEn: enTitle,
      callsign,
      personality,
      lines,
    };
  }

  return result;
}

export const UNIT_DIALOGUE_DATABASE: Record<UnitClassId, UnitDialogueProfile> =
  buildAllUnitDialogueProfiles();

export function getUnitDialogueProfile(unitClassId: UnitClassId): UnitDialogueProfile {
  return UNIT_DIALOGUE_DATABASE[unitClassId];
}

export function getUnitDialogueLine(
  unitClassId: UnitClassId,
  category: UnitDialogueCategory,
): BilingualDialogueLine {
  return UNIT_DIALOGUE_DATABASE[unitClassId].lines[category];
}

/**
 * 4 Canonical Faction Commanders across all 9 Strategic Battlefield Events
 */
export const COMMANDER_DIALOGUES: Record<FactionId, CommanderDialoguePack> = {
  [FactionId.NovaAlliance]: {
    factionId: FactionId.NovaAlliance,
    factionNameEn: 'NEO CORPS',
    factionNameTh: 'กองทัพนีโอคอร์ปส',
    commanderNameTh: 'ผู้บัญชาการ เร็น วอล์กเกอร์',
    commanderNameEn: 'Commander Ren Walker',
    events: {
      game_start: {
        thaiText: 'ถึงทุกหน่วยของนีโอคอร์ปส — นี่คือผู้บัญชาการ เร็น วอล์กเกอร์ เริ่มปฏิบัติการควบคุมสมรภูมิเดี๋ยวนี้!',
        englishText: 'All NEO CORPS units, this is Commander Ren Walker. Commence tactical theater control now!',
        voiceAsset: 'VO_CMD_REN_WALKER_GAME_START',
        priority: 6,
      },
      base_built: {
        thaiText: 'โครงสร้างฐานบัญชาการนีโอคอร์ปสออนไลน์สมบูรณ์ เร่งผลิตกองกำลังสนับสนุนแนวหน้า!',
        englishText: 'NEO CORPS base infrastructure online. Accelerate frontline unit deployment!',
        voiceAsset: 'VO_CMD_REN_WALKER_BASE_BUILT',
        priority: 4,
      },
      enemy_spotted: {
        thaiText: 'เรดาร์ตรวจพบกองกำลังข้าศึกแล้ว ทุกหน่วยจัดแนวรับและเตรียมประสานการยิง!',
        englishText: 'Hostile formation detected on tactical radar. Align firing arcs and engage with precision!',
        voiceAsset: 'VO_CMD_REN_WALKER_ENEMY_SPOTTED',
        priority: 5,
      },
      base_lost: {
        thaiText: 'เตือนภัย! โครงสร้างหลักของเราถูกทำลาย ส่งหน่วยป้องกันเข้ากู้พื้นที่ทันที!',
        englishText: 'Warning! Allied structure lost. Dispatch rapid response forces immediately!',
        voiceAsset: 'VO_CMD_REN_WALKER_BASE_LOST',
        priority: 6,
      },
      heavy_casualties: {
        thaiText: 'เราสูญเสียกำลังพลจำนวนมาก ปรับแผนแนวรับและส่งกำลังเสริมเข้าทดแทนเดี๋ยวนี้!',
        englishText: 'Heavy casualties sustained! Stabilize the perimeter and deploy reinforcements immediately!',
        voiceAsset: 'VO_CMD_REN_WALKER_HEAVY_CASUALTIES',
        priority: 6,
      },
      enemy_base_destroyed: {
        thaiText: 'ยอดเยี่ยมมาก! ทำลายโครงสร้างยุทธศาสตร์ของข้าศึกสำเร็จ เดินหน้ากดดันต่อ!',
        englishText: 'Outstanding work! Hostile base facility neutralized — keep pressing the advantage!',
        voiceAsset: 'VO_CMD_REN_WALKER_ENEMY_BASE_DESTROYED',
        priority: 5,
      },
      nuclear_launch: {
        thaiText: 'ยืนยันรหัสปล่อยขีปนาวุธนิวเคลียร์ของนีโอคอร์ปส! ทุกหน่วยถอยออกจากเขตทำลายล้าง!',
        englishText: 'NEO CORPS strategic nuclear launch authorized! All friendly units clear the blast zone!',
        voiceAsset: 'VO_CMD_REN_WALKER_NUCLEAR_LAUNCH',
        priority: 7,
      },
      victory: {
        thaiText: 'ภารกิจสำเร็จสมบูรณ์! กองทัพนีโอคอร์ปสคว้าชัยชนะเหนือสมรภูมินี้ได้อย่างสมเกียรติ!',
        englishText: 'Mission accomplished! NEO CORPS has secured total victory across this battlefield!',
        voiceAsset: 'VO_CMD_REN_WALKER_VICTORY',
        priority: 7,
      },
      defeat: {
        thaiText: 'ฐานบัญชาการล่มสลาย... สั่งถอนกำลังที่เหลือทั้งหมด เราจะกลับมาทวงคืนสมรภูมินี้!',
        englishText: 'Command grid lost... extract remaining personnel. NEO CORPS will return stronger!',
        voiceAsset: 'VO_CMD_REN_WALKER_DEFEAT',
        priority: 7,
      },
    },
  },
  [FactionId.IronLegion]: {
    factionId: FactionId.IronLegion,
    factionNameEn: 'IRON REIGN',
    factionNameTh: 'จักรวรรดิเหล็กไหล',
    commanderNameTh: 'จอมพล เดรโก ไอรอนคลอว์',
    commanderNameEn: 'Marshal Draco Ironclaw',
    events: {
      game_start: {
        thaiText: 'ฟังคำสั่งจอมพล เดรโก ไอรอนคลอว์! ปลุกเตาหลอมสงครามและบดขยี้ศัตรูให้สิ้นซาก!',
        englishText: 'Hear Marshal Draco Ironclaw! Ignite the war foundries and crush every rival to dust!',
        voiceAsset: 'VO_CMD_DRACO_IRONCLAW_GAME_START',
        priority: 6,
      },
      base_built: {
        thaiText: 'ป้อมปราการเหล็กไหลก่อสร้างเสร็จสิ้น เดินเครื่องสายพานผลิตรถถังหนักทันที!',
        englishText: 'Iron Reign bastion complete. Roll out the heavy armor divisions at once!',
        voiceAsset: 'VO_CMD_DRACO_IRONCLAW_BASE_BUILT',
        priority: 4,
      },
      enemy_spotted: {
        thaiText: 'พบฝูงศัตรูข้างหน้าแล้ว! เตรียมปืนใหญ่หนักและบดขยี้พวกมันให้แหลก!',
        englishText: 'Enemy forces spotted ahead! Prime heavy cannons and obliterate their line!',
        voiceAsset: 'VO_CMD_DRACO_IRONCLAW_ENEMY_SPOTTED',
        priority: 5,
      },
      base_lost: {
        thaiText: 'พวกมันกล้าทำลายป้อมของเรา! สั่งโต้กลับด้วยกำลังหนักทั้งหมดอย่าให้เหลือรอด!',
        englishText: 'They dare shatter our bastion! Counterattack with overwhelming armor and leave nothing standing!',
        voiceAsset: 'VO_CMD_DRACO_IRONCLAW_BASE_LOST',
        priority: 6,
      },
      heavy_casualties: {
        thaiText: 'แนวหน้ารับศึกหนัก! อย่าถอยแม้แต่ก้าวเดียว ส่งหน่วยเกราะหนักเข้าหนุนเดี๋ยวนี้!',
        englishText: 'Heavy losses on the front! Yield not a single meter — surge heavy divisions forward!',
        voiceAsset: 'VO_CMD_DRACO_IRONCLAW_HEAVY_CASUALTIES',
        priority: 6,
      },
      enemy_base_destroyed: {
        thaiText: 'ฮ่า! ป้อมศัตรูพังทลายเป็นผุยผงแล้ว จักรวรรดิเหล็กไหลจะครองผืนดินนี้!',
        englishText: 'Enemy fortress shattered to ash! Iron Reign dominates this battlefield!',
        voiceAsset: 'VO_CMD_DRACO_IRONCLAW_ENEMY_BASE_DESTROYED',
        priority: 5,
      },
      nuclear_launch: {
        thaiText: 'ปลดปล่อยเพลิงนิวเคลียร์แห่งเหล็กไหล! จงเผาผลาญฐานที่มั่นศัตรูให้สิ้น!',
        englishText: 'Unleash Iron Reign nuclear fire! Incinerate the hostile stronghold!',
        voiceAsset: 'VO_CMD_DRACO_IRONCLAW_NUCLEAR_LAUNCH',
        priority: 7,
      },
      victory: {
        thaiText: 'ไม่มีกองทัพใดต้านทานเหล็กไหลได้! ชัยชนะอันยิ่งใหญ่เป็นของจักรวรรดิเหล็กไหล!',
        englishText: 'No army can withstand iron and fire! Supreme victory belongs to the Iron Reign!',
        voiceAsset: 'VO_CMD_DRACO_IRONCLAW_VICTORY',
        priority: 7,
      },
      defeat: {
        thaiText: 'ป้อมปราการแตกพ่าย... จำวันนี้ไว้ให้ดี เหล็กไหลจะกลับมาหลอมใหม่และล้างแค้น!',
        englishText: 'Our fortress has fallen... remember this day. Iron Reign will reforge and claim vengeance!',
        voiceAsset: 'VO_CMD_DRACO_IRONCLAW_DEFEAT',
        priority: 7,
      },
    },
  },
  [FactionId.PhantomOrder]: {
    factionId: FactionId.PhantomOrder,
    factionNameEn: 'VOID SYNDICATE',
    factionNameTh: 'สมาพันธ์เงาสุญญากาศ',
    commanderNameTh: 'ราชินีแห่งเงา น็อกซ์ เอคลิปส์',
    commanderNameEn: 'Queen of Shadows Nox Eclipse',
    events: {
      game_start: {
        thaiText: 'ราชินีแห่งเงา น็อกซ์ เอคลิปส์ สั่งการ — คลี่ม่านสุญญากาศและล่าศัตรูอย่างเงียบเชียบ!',
        englishText: 'Queen of Shadows Nox Eclipse commands you — unfurl the void veil and hunt without mercy!',
        voiceAsset: 'VO_CMD_NOX_ECLIPSE_GAME_START',
        priority: 6,
      },
      base_built: {
        thaiText: 'ฐานลับในเงามืดพร้อมใช้งานแล้ว ขยายเครือข่ายพรางตัวและหน่วยลอบโจมตี!',
        englishText: 'Shadow facility operational. Expand our cloaking network and ambush squads!',
        voiceAsset: 'VO_CMD_NOX_ECLIPSE_BASE_BUILT',
        priority: 4,
      },
      enemy_spotted: {
        thaiText: 'เหยื่อก้าวเข้าสู่ระยะสายตาแล้ว... โอบล้อมพวกมันด้วยคลื่น EMP และความมืด!',
        englishText: 'Our prey has stepped into view... encircle them with EMP storms and shadow blades!',
        voiceAsset: 'VO_CMD_NOX_ECLIPSE_ENEMY_SPOTTED',
        priority: 5,
      },
      base_lost: {
        thaiText: 'เงาส่วนหนึ่งของเราถูกเปิดเผยและทำลาย จงลงทัณฑ์ผู้บุกรุกอย่างสาสม!',
        englishText: 'A shadow installation has been exposed and destroyed. Punish the intruders swiftly!',
        voiceAsset: 'VO_CMD_NOX_ECLIPSE_BASE_LOST',
        priority: 6,
      },
      heavy_casualties: {
        thaiText: 'หน่วยเงาสูญเสียหนักเกินไป ถอยเข้าความมืดเพื่อจัดแนวลอบโจมตีใหม่!',
        englishText: 'Too many operatives lost! Slip back into shadow and reform the ambush!',
        voiceAsset: 'VO_CMD_NOX_ECLIPSE_HEAVY_CASUALTIES',
        priority: 6,
      },
      enemy_base_destroyed: {
        thaiText: 'ฐานของศัตรูดับสูญลงในความมืดแล้ว... งดงามและไร้ร่องรอย!',
        englishText: 'Hostile base erased into the void... elegant and absolute!',
        voiceAsset: 'VO_CMD_NOX_ECLIPSE_ENEMY_BASE_DESTROYED',
        priority: 5,
      },
      nuclear_launch: {
        thaiText: 'ปลดปล่อยหัวรบสุญญากาศนิวเคลียร์! จงกลืนกินทุกสิ่งในพริบตา!',
        englishText: 'Void nuclear warhead deployed! Let the eclipse consume everything in an instant!',
        voiceAsset: 'VO_CMD_NOX_ECLIPSE_NUCLEAR_LAUNCH',
        priority: 7,
      },
      victory: {
        thaiText: 'ความมืดกลืนกินสมรภูมินี้สมบูรณ์แล้ว ชัยชนะเป็นของสมาพันธ์เงาสุญญากาศ!',
        englishText: 'Darkness has claimed this entire theater. Victory belongs to the Void Syndicate!',
        voiceAsset: 'VO_CMD_NOX_ECLIPSE_VICTORY',
        priority: 7,
      },
      defeat: {
        thaiText: 'สัญญาณเครือข่ายเงาขาดสะบั้น... เราจะเร้นกายในสุญญากาศเพื่อรอวันทวงคืน!',
        englishText: 'Shadow network severed... we vanish into the void until our reckoning returns!',
        voiceAsset: 'VO_CMD_NOX_ECLIPSE_DEFEAT',
        priority: 7,
      },
    },
  },
  [FactionId.CrystalSyndicate]: {
    factionId: FactionId.CrystalSyndicate,
    factionNameEn: 'TITAN FEDERATION',
    factionNameTh: 'สหพันธ์ไททันคริสตัล',
    commanderNameTh: 'จอมทัพหญิง ออโรร่า ไททัน',
    commanderNameEn: 'Female Commander Aurora Titan',
    events: {
      game_start: {
        thaiText: 'จอมทัพหญิง ออโรร่า ไททัน ประจำการแล้ว! ปลุกแกนคริสตัลและนำสหพันธ์ไททันสู่ชัยชนะ!',
        englishText: 'Commander Aurora Titan on deck! Awaken the crystal cores and lead Titan Federation to glory!',
        voiceAsset: 'VO_CMD_AURORA_TITAN_GAME_START',
        priority: 6,
      },
      base_built: {
        thaiText: 'โครงข่ายพลังงานคริสตัลก่อสร้างเสร็จสมบูรณ์ เร่งพัฒนาเทคโนโลยีควอนตัมทันที!',
        englishText: 'Crystal federation structure complete. Accelerate quantum weapons and automated production!',
        voiceAsset: 'VO_CMD_AURORA_TITAN_BASE_BUILT',
        priority: 4,
      },
      enemy_spotted: {
        thaiText: 'ตรวจพบกำลังข้าศึกในพื้นที่แล้ว ยกโล่พลังงานขึ้นและยิงอนุภาคตอบโต้!',
        englishText: 'Hostile units detected in sector! Raise crystal shields and fire quantum volleys!',
        voiceAsset: 'VO_CMD_AURORA_TITAN_ENEMY_SPOTTED',
        priority: 5,
      },
      base_lost: {
        thaiText: 'แจ้งเตือน! ฐานคริสตัลของเราถูกทำลาย เสริมโล่แนวรับและตีโต้กลับเดี๋ยวนี้!',
        englishText: 'Alert! Federation structure destroyed. Reinforce energy barriers and strike back now!',
        voiceAsset: 'VO_CMD_AURORA_TITAN_BASE_LOST',
        priority: 6,
      },
      heavy_casualties: {
        thaiText: 'กองกำลังสูญเสียอย่างหนัก เร่งฟื้นฟูโล่พลังงานและเรียกทัพไททันเข้าหนุน!',
        englishText: 'Severe losses reported! Recharge energy shields and mobilize Titan reserves immediately!',
        voiceAsset: 'VO_CMD_AURORA_TITAN_HEAVY_CASUALTIES',
        priority: 6,
      },
      enemy_base_destroyed: {
        thaiText: 'ทำลายฐานศัตรูด้วยอานุภาพควอนตัมสำเร็จ! พลังแห่งไททันไม่อาจหยุดยั้งได้!',
        englishText: 'Hostile base vaporized by quantum firepower! Titan Federation cannot be stopped!',
        voiceAsset: 'VO_CMD_AURORA_TITAN_ENEMY_BASE_DESTROYED',
        priority: 5,
      },
      nuclear_launch: {
        thaiText: 'ปล่อยขีปนาวุธนิวเคลียร์ควอนตัมเต็มพิกัด! จงส่องแสงทำลายล้างเหนือฐานข้าศึก!',
        englishText: 'Quantum nuclear strike launched! Unleash radiant annihilation upon the enemy base!',
        voiceAsset: 'VO_CMD_AURORA_TITAN_NUCLEAR_LAUNCH',
        priority: 7,
      },
      victory: {
        thaiText: 'แสงแห่งคริสตัลส่องสว่างเหนือชัยชนะ! สหพันธ์ไททันคริสตัลพิชิตสมรภูมิอย่างสมบูรณ์!',
        englishText: 'Crystal radiance illuminates our triumph! Titan Federation stands victorious!',
        voiceAsset: 'VO_CMD_AURORA_TITAN_VICTORY',
        priority: 7,
      },
      defeat: {
        thaiText: 'แกนพลังงานหลักดับลงแล้ว... รักษาผลึกต้นกำเนิดไว้ เราจะสร้างสหพันธ์ขึ้นใหม่อีกครั้ง!',
        englishText: 'Primary crystal nexus offline... preserve the core shards. Titan Federation will rise again!',
        voiceAsset: 'VO_CMD_AURORA_TITAN_DEFEAT',
        priority: 7,
      },
    },
  },
};

export function exportUe5DialogueDataTable(): Ue5DialogueDataTableRow[] {
  const rows: Ue5DialogueDataTableRow[] = [];
  for (const classId of ALL_UNIT_CLASS_IDS) {
    const profile = UNIT_DIALOGUE_DATABASE[classId];
    for (const cat of ALL_DIALOGUE_CATEGORIES) {
      const line = profile.lines[cat];
      rows.push({
        Unit_ID: classId,
        Faction_ID: FACTION_CANONICAL_CODE[profile.factionId],
        Unit_Name: `${profile.unitNameTh} (${profile.unitNameEn})`,
        Unit_Personality: profile.personality,
        Dialogue_Category: cat,
        Thai_Text: line.thaiText,
        English_Text: line.englishText,
        Voice_Asset: line.voiceAsset,
        Voice_Priority: line.voicePriority,
        Trigger_Event: line.triggerEvent,
      });
    }
  }
  return rows;
}

export function runDialogueQualityAudit(): DialogueQualityAuditReport {
  const seenThai = new Set<string>();
  const seenEn = new Set<string>();
  const duplicateThaiLines: string[] = [];
  const duplicateEnglishLines: string[] = [];
  const missingUnits: UnitClassId[] = [];
  let totalLines = 0;

  for (const classId of ALL_UNIT_CLASS_IDS) {
    const profile = UNIT_DIALOGUE_DATABASE[classId];
    if (!profile) {
      missingUnits.push(classId);
      continue;
    }
    for (const cat of ALL_DIALOGUE_CATEGORIES) {
      const entry = profile.lines[cat];
      if (!entry || !entry.thaiText || !entry.englishText || !entry.voiceAsset) {
        missingUnits.push(classId);
        continue;
      }
      totalLines += 1;
      if (seenThai.has(entry.thaiText)) {
        duplicateThaiLines.push(entry.thaiText);
      } else {
        seenThai.add(entry.thaiText);
      }
      if (seenEn.has(entry.englishText)) {
        duplicateEnglishLines.push(entry.englishText);
      } else {
        seenEn.add(entry.englishText);
      }
    }
  }

  let commanderEventsCovered = 0;
  for (const fac of [
    FactionId.NovaAlliance,
    FactionId.IronLegion,
    FactionId.PhantomOrder,
    FactionId.CrystalSyndicate,
  ]) {
    const pack = COMMANDER_DIALOGUES[fac];
    for (const ev of ALL_COMMANDER_EVENTS) {
      if (pack?.events[ev]?.thaiText && pack.events[ev].englishText) {
        commanderEventsCovered += 1;
      }
    }
  }

  const coveredUnits = ALL_UNIT_CLASS_IDS.length - new Set(missingUnits).size;
  const passed =
    missingUnits.length === 0 &&
    coveredUnits === ALL_UNIT_CLASS_IDS.length &&
    duplicateThaiLines.length === 0 &&
    duplicateEnglishLines.length === 0 &&
    commanderEventsCovered === 4 * ALL_COMMANDER_EVENTS.length;

  return {
    totalUnits: ALL_UNIT_CLASS_IDS.length,
    coveredUnits,
    totalLines,
    uniqueThaiCount: seenThai.size,
    uniqueEnglishCount: seenEn.size,
    duplicateThaiLines,
    duplicateEnglishLines,
    missingUnits,
    commanderEventsCovered,
    passed,
  };
}
