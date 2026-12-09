import { FactionId } from '../data/factions';

export type RtsVoiceCategory =
  | 'ready'
  | 'select'
  | 'move'
  | 'attack'
  | 'defend'
  | 'underFire'
  | 'banter';

/**
 * 15 Official AAA RTS Voice Command Events (Thai Voice Acting System)
 */
export type RtsVoiceEvent =
  | 'unit_selected'
  | 'move_command'
  | 'attack_command'
  | 'stop_command'
  | 'hold_position'
  | 'defensive_stance'
  | 'under_attack'
  | 'taking_damage'
  | 'critical_health'
  | 'target_eliminated'
  | 'unit_destroyed'
  | 'retreat'
  | 'ability_activated'
  | 'ability_cooldown'
  | 'mission_complete';

export type VoiceGender = 'male' | 'female';

/**
 * 4 Fixed Faction Vocal Identities:
 * - NEO CORPS: เสียงคน (มนุษย์ชายไทย สุขุม มีวินัย มืออาชีพ)
 * - IRON REIGN: เสียงหุ่นยนต์ (เสียงสังเคราะห์เครื่องจักร ดุดัน แข็งกร้าว)
 * - VOID SYNDICATE: เสียงสาวหวาน (หญิงไทย โทนหวานลึกลับ ผสมเอฟเฟกต์ไฮเทค)
 * - TITAN FEDERATION: เสียงสาวห้าว (หญิงไทย โทนห้าวเด็ดขาด สไตล์หน่วยรบพิเศษ)
 */
export type FactionVoiceStyle = 'human' | 'robot' | 'sweet_female' | 'bold_female';

export type UnitVoiceRole =
  | 'infantry'
  | 'mech'
  | 'tank'
  | 'air'
  | 'naval'
  | 'stealth'
  | 'artillery'
  | 'harvester'
  | 'commander';

/**
 * 4 Primary RTS Unit Acoustic Archetypes:
 * - infantry: Human voice (ทหารราบ — เสียงมนุษย์จริง ชัดเจน มีเสียงตะโกนขณะรบ)
 * - vehicle: Radio comms (รถถัง/ยานเกราะ/เรือรบ — ผ่านวิทยุสื่อสารแตกพร่า มั่นใจ)
 * - mech: AI synthesized (หุ่นยนต์รบ — เสียงสังเคราะห์โทนต่ำ เครื่องจักร + AI alert)
 * - aircraft: Pilot radio (เครื่องบินรบ — เสียงนักบินผ่านวิทยุ กระฉับกระเฉง + radar lock)
 */
export type UnitVoiceArchetype = 'infantry' | 'vehicle' | 'mech' | 'aircraft';

export type AcousticVoiceMode = 'human' | 'radio' | 'ai_synth' | 'pilot_radio';

export interface FactionVoiceIdentity {
  factionId: FactionId;
  gender: VoiceGender;
  voiceStyle: FactionVoiceStyle;
  styleLabelTh: string;
  descriptionTh: string;
  personaTitleTh: string;
  basePitch: number;
  baseRate: number;
  squelchStartHz: number;
  squelchEndHz: number;
  closeHz: number;
  useRobotMod: boolean;
  useCrystalShimmer: boolean;
}

export const FACTION_VOICE_IDENTITIES: Record<FactionId, FactionVoiceIdentity> = {
  [FactionId.NovaAlliance]: {
    factionId: FactionId.NovaAlliance,
    gender: 'male',
    voiceStyle: 'human',
    styleLabelTh: 'เสียงคน (ทหารไทยมาตรฐาน)',
    descriptionTh: 'เสียงชายไทย สุขุม มีวินัย และเป็นมืออาชีพ',
    personaTitleTh: 'ผู้บัญชาการ NEO CORPS',
    basePitch: 0.96,
    baseRate: 1.03,
    squelchStartHz: 1750,
    squelchEndHz: 2240,
    closeHz: 1280,
    useRobotMod: false,
    useCrystalShimmer: false,
  },
  [FactionId.IronLegion]: {
    factionId: FactionId.IronLegion,
    gender: 'male',
    voiceStyle: 'robot',
    styleLabelTh: 'เสียงหุ่นยนต์ (จักรกลดุดัน)',
    descriptionTh: 'เสียงหุ่นยนต์สังเคราะห์ โทนต่ำ แข็งกร้าว น่าเกรงขาม',
    personaTitleTh: 'หน่วยจักรกล IRON REIGN',
    basePitch: 0.62,
    baseRate: 0.92,
    squelchStartHz: 780,
    squelchEndHz: 460,
    closeHz: 520,
    useRobotMod: true,
    useCrystalShimmer: false,
  },
  [FactionId.PhantomOrder]: {
    factionId: FactionId.PhantomOrder,
    gender: 'female',
    voiceStyle: 'sweet_female',
    styleLabelTh: 'เสียงสาวหวาน (ไฮเทคลึกลับ)',
    descriptionTh: 'เสียงหญิงไทยโทนหวานนุ่ม ลึกลับ ผสมคลื่นสังเคราะห์ไฮเทค',
    personaTitleTh: 'ราชินีเงา VOID SYNDICATE',
    basePitch: 1.28,
    baseRate: 0.98,
    squelchStartHz: 2350,
    squelchEndHz: 1760,
    closeHz: 2040,
    useRobotMod: false,
    useCrystalShimmer: true,
  },
  [FactionId.CrystalSyndicate]: {
    factionId: FactionId.CrystalSyndicate,
    gender: 'female',
    voiceStyle: 'bold_female',
    styleLabelTh: 'เสียงสาวห้าว (หน่วยรบพิเศษ)',
    descriptionTh: 'เสียงหญิงไทยโทนห้าว คล่องแคล่ว เด็ดขาด สไตล์หน่วยรบพิเศษ',
    personaTitleTh: 'ผู้การหญิง TITAN FEDERATION',
    basePitch: 1.02,
    baseRate: 1.12,
    squelchStartHz: 1520,
    squelchEndHz: 2180,
    closeHz: 1180,
    useRobotMod: false,
    useCrystalShimmer: false,
  },
};

export const UNIT_ARCHETYPE_LABELS_TH: Record<UnitVoiceArchetype, string> = {
  infantry: 'ทหารราบ · เสียงมนุษย์',
  vehicle: 'ยานเกราะ · วิทยุสื่อสาร',
  mech: 'หุ่นยนต์รบ · AI สังเคราะห์',
  aircraft: 'อากาศยาน · วิทยุนักบิน',
};

export const RTS_VOICE_EVENT_LABELS_TH: Record<RtsVoiceEvent, string> = {
  unit_selected: 'เลือกยูนิต',
  move_command: 'เคลื่อนที่',
  attack_command: 'โจมตี',
  stop_command: 'หยุดตำแหน่ง',
  hold_position: 'ยึดพื้นที่',
  defensive_stance: 'ตั้งแนวป้องกัน',
  under_attack: 'ถูกโจมตี',
  taking_damage: 'รับความเสียหาย',
  critical_health: 'พลังชีวิตต่ำ',
  target_eliminated: 'กำจัดศัตรู',
  unit_destroyed: 'สูญเสียยูนิต',
  retreat: 'ถอนกำลัง',
  ability_activated: 'เปิดใช้สกิล',
  ability_cooldown: 'ยังไม่พร้อมใช้งาน',
  mission_complete: 'ภารกิจสำเร็จ',
};

export const RTS_VOICE_CATEGORY_LABELS_TH: Record<RtsVoiceCategory, string> = {
  ready: 'รายงานตัว',
  select: 'เลือกยูนิต',
  move: 'เคลื่อนที่',
  attack: 'โจมตี',
  defend: 'ป้องกัน',
  underFire: 'ถูกโจมตี',
  banter: 'บทสนทนา',
};

export const ALL_15_RTS_VOICE_EVENTS: readonly RtsVoiceEvent[] = [
  'unit_selected',
  'move_command',
  'attack_command',
  'stop_command',
  'hold_position',
  'defensive_stance',
  'under_attack',
  'taking_damage',
  'critical_health',
  'target_eliminated',
  'unit_destroyed',
  'retreat',
  'ability_activated',
  'ability_cooldown',
  'mission_complete',
];

const EVENT_PRIORITY: Record<RtsVoiceEvent, number> = {
  mission_complete: 100,
  critical_health: 85,
  unit_destroyed: 80,
  under_attack: 72,
  ability_activated: 68,
  attack_command: 62,
  retreat: 60,
  target_eliminated: 56,
  taking_damage: 52,
  ability_cooldown: 50,
  defensive_stance: 46,
  hold_position: 45,
  stop_command: 42,
  move_command: 38,
  unit_selected: 32,
};

const EVENT_COOLDOWN_MS: Record<RtsVoiceEvent, number> = {
  mission_complete: 1000,
  critical_health: 7500,
  unit_destroyed: 5500,
  under_attack: 6000,
  taking_damage: 6500,
  target_eliminated: 4200,
  ability_activated: 450,
  ability_cooldown: 1100,
  attack_command: 260,
  move_command: 260,
  stop_command: 260,
  hold_position: 260,
  defensive_stance: 260,
  retreat: 500,
  unit_selected: 240,
};

/**
 * 15-Event Faction-Distinct Thai Voice Script Bank (4 Factions × 15 Events × multiple variations)
 * - NEO CORPS: เสียงคน — สุขุม มีวินัย มืออาชีพ (ครับ)
 * - IRON REIGN: เสียงหุ่นยนต์ — จักรกลดุดัน แข็งกร้าว แจ้งสถานะเครื่องจักร
 * - VOID SYNDICATE: เสียงสาวหวาน — นุ่มนวล ลึกลับ ไฮเทค (ค่ะ/นะคะ)
 * - TITAN FEDERATION: เสียงสาวห้าว — คล่องแคล่ว เด็ดขาด หน่วยรบพิเศษ (ลุยเลย/รับทราบ!)
 */
export const FACTION_15_EVENT_VOICE_BANK: Record<
  FactionId,
  Record<RtsVoiceEvent, readonly string[]>
> = {
  [FactionId.NovaAlliance]: {
    unit_selected: [
      'รับทราบครับ! นีโอคอร์ปสพร้อมรับคำสั่ง',
      'รายงานตัวครับผู้บัญชาการ ชี้เป้าหมายได้เลย',
      'ระบบรบนีโอคอร์ปสออนไลน์ พร้อมปฏิบัติการครับ',
    ],
    move_command: [
      'กำลังไปครับ! เคลื่อนพลสู่พิกัดทันที',
      'รับทราบคำสั่ง กำลังเคลื่อนที่เข้าประจำจุดครับ',
      'เดินเครื่องเต็มกำลัง มุ่งหน้าสู่เป้าหมายครับ',
    ],
    attack_command: [
      'เข้าปะทะ! เปิดฉากยิงเป้าหมายเดี๋ยวนี้!',
      'ล็อกเป้าหมายแล้ว! ยิงสนับสนุนเต็มกำลังครับ!',
      'บุกโจมตีทันที! เพื่อเกียรติแห่งนีโอคอร์ปส!',
    ],
    stop_command: ['หยุดตำแหน่ง! รอรับคำสั่งต่อไปครับ', 'หยุดเคลื่อนที่ทั้งหมด ตรวจพื้นที่โดยรอบครับ'],
    hold_position: ['ตรึงพื้นที่! ห้ามถอยแม้แต่ก้าวเดียวครับ!', 'ยึดจุดยุทธศาสตร์ไว้แน่นหนาแล้วครับ'],
    defensive_stance: ['ตั้งแนวป้องกัน! กางโล่พลังงานรับมือข้าศึกครับ', 'เปลี่ยนเป็นรูปขบวนตั้งรับ เตรียมสกัดทุกทิศทางครับ'],
    under_attack: ['เราถูกโจมตี! ขอกำลังเสริมด่วนครับ!', 'ฉุกเฉิน! หน่วยแนวหน้ากำลังปะทะหนักครับ!'],
    taking_damage: ['เกราะกำลังได้รับความเสียหาย! ยังต้านไว้ได้ครับ!', 'โดนยิงเข้าจุดสำคัญ กำลังรักษาแนวรบครับ!'],
    critical_health: ['ยานเสียหายหนัก! ขอหน่วยซ่อมแซมด่วนครับ!', 'สัญญาณเตือนสีแดง! พลังชีวิตเหลือวิกฤตแล้วครับ!'],
    target_eliminated: ['เป้าหมายถูกทำลาย! พื้นที่ปลอดภัยแล้วครับ', 'กำจัดข้าศึกเรียบร้อย รอเป้าหมายถัดไปครับ'],
    unit_destroyed: ['สัญญาณหน่วยขาดหาย! เราสูญเสียกำลังพลครับ', 'หน่วยแนวหน้าถูกทำลายแล้วครับผู้บัญชาการ'],
    retreat: ['ถอนกำลังด่วน! ถอยกลับไปตั้งหลักที่แนวหลังครับ', 'รับทราบ! ถอนตัวออกจากพื้นที่ปะทะทันทีครับ'],
    ability_activated: ['เปิดใช้งานระบบยุทธวิธีพิเศษแล้วครับ!', 'ปลดปล่อยพลังระบบขั้นสูง เตรียมรับแรงกระแทก!'],
    ability_cooldown: ['ไม่สามารถปฏิบัติการได้ครับ! ระบบกำลังชาร์จพลังงาน', 'ยังไม่พร้อมใช้งานครับ กรุณารอสักครู่'],
    mission_complete: ['ภารกิจเสร็จสมบูรณ์! กองทัพนีโอคอร์ปสคว้าชัยชนะแล้วครับ!', 'ข้าศึกพ่ายแพ้ราบคาบ ยินดีด้วยครับผู้บัญชาการ!'],
  },
  [FactionId.IronLegion]: {
    unit_selected: [
      'ระบบจักรกลเหล็กไหลออนไลน์ รอคำสั่งทำลายล้าง',
      'รับทราบ สัญญาณประมวลผลพร้อมบดขยี้เป้าหมาย',
      'เตาปฏิกรณ์เต็มพิกัด ชี้พิกัดศัตรูมาได้เลย',
    ],
    move_command: [
      'คำนวณเส้นทางเสร็จสิ้น กำลังเคลื่อนทัพเหล็ก',
      'เดินเครื่องยนต์หนัก เหยียบขยี้ทุกสิ่งขวางหน้า',
      'ยืนยันพิกัด กำลังเคลื่อนที่เต็มแรงขับ',
    ],
    attack_command: [
      'เข้าปะทะ! เปิดระบบอาวุธหนักทำลายล้าง!',
      'ล็อกเป้าหมายยืนยัน ระดมยิงถล่มให้สิ้นซาก!',
      'เริ่มโปรโตคอลกวาดล้าง บดขยี้ศัตรูทันที!',
    ],
    stop_command: ['หยุดตำแหน่ง ระงับระบบขับเคลื่อน', 'ตัดกำลังเครื่องยนต์ ยืนประจำจุดเรียบร้อย'],
    hold_position: ['ตรึงตำแหน่งเหล็กไหล โหมดป้อมปราการทำงาน', 'ยึดพื้นที่ถาวร ไม่มีวันถอยแม้แต่หนึ่งเซนติเมตร'],
    defensive_stance: ['ตั้งแนวป้องกัน เปิดเกราะเหล็กเสริมแรงสูงสุด', 'เข้าสู่โหมดตั้งรับอัตโนมัติ สกัดทุกการบุกรุก'],
    under_attack: ['คำเตือน! หน่วยเหล็กไหลกำลังถูกโจมตี!', 'ตรวจพบกระสุนข้าศึก กำลังยิงตอบโต้ทันที!'],
    taking_damage: ['โครงสร้างเกราะได้รับความเสียหาย เตาหลอมยังทำงานปกติ', 'ตรวจพบแรงกระแทกหนัก เพิ่มพลังงานเกราะสำรอง'],
    critical_health: ['วิกฤต! ยานเสียหายหนัก โครงสร้างใกล้พังทลาย!', 'เตือนระดับสูงสุด! ระบบเกราะเหลือต่ำกว่ายี่สิบเปอร์เซ็นต์!'],
    target_eliminated: ['เป้าหมายถูกทำลาย ลบออกจากเรดาร์เรียบร้อย', 'ยืนยันการทำลายศัตรู เตรียมล็อกเป้ารายต่อไป'],
    unit_destroyed: ['สัญญาณจักรกลดับลง สูญเสียหน่วยรบหนึ่งยูนิต', 'เตือนภัย หน่วยเหล็กไหลถูกทำลายในสนามรบ'],
    retreat: ['ถอนกำลังด่วน เปิดโปรโตคอลถอยทัพเชิงยุทธวิธี', 'ถอยออกจากเขตอันตรายเพื่อซ่อมบำรุงโครงสร้าง'],
    ability_activated: ['เปิดใช้งานอาวุธพิเศษจักรวรรดิ พลังงานสูงสุด!', 'ปลดล็อกขีดจำกัดเตาปฏิกรณ์ ยิงทำลายล้าง!'],
    ability_cooldown: ['ไม่สามารถปฏิบัติการได้ ระบบกำลังระบายความร้อน', 'คำสั่งถูกปฏิเสธ อาวุธพิเศษยังไม่พร้อมใช้งาน'],
    mission_complete: ['ภารกิจเสร็จสมบูรณ์ จักรวรรดิเหล็กไหลครองสมรภูมิ!', 'กำจัดข้าศึกทั้งหมดแล้ว ชัยชนะเป็นของเหล็กไหล!'],
  },
  [FactionId.PhantomOrder]: {
    unit_selected: [
      'รับทราบค่ะ ราชินีเงาพร้อมรับบัญชาจากคุณนะคะ',
      'คลื่นสุญญากาศเชื่อมต่อแล้วค่ะ จะให้จัดการใครดีคะ',
      'พร้อมปฏิบัติการแล้วค่ะ สั่งมาได้เลยนะคะผู้บัญชาการ',
    ],
    move_command: [
      'กำลังไปค่ะ เคลื่อนที่เงียบเชียบดั่งเงามืดนะคะ',
      'รับทราบค่ะ กำลังล่องหนมุ่งหน้าสู่พิกัดเป้าหมาย',
      'เคลื่อนพลไร้ร่องรอย ไม่มีใครตรวจจับเราได้ค่ะ',
    ],
    attack_command: [
      'เข้าปะทะค่ะ! ให้ความมืดกลืนกินพวกมันให้หมดเลยนะคะ!',
      'ล็อกเป้าเรียบร้อยค่ะ เปิดฉากจู่โจมสายฟ้าแลบเลยค่ะ!',
      'ถึงเวลาดับสูญแล้วค่ะ โจมตีเป้าหมายเต็มกำลัง!',
    ],
    stop_command: ['หยุดตำแหน่งแล้วค่ะ เงียบสงัดรอคำสั่งนะคะ', 'หยุดเคลื่อนที่เรียบร้อย ซ่อนตัวในเงามืดค่ะ'],
    hold_position: ['ตรึงพื้นที่ไว้ให้แล้วค่ะ ไม่ให้ใครผ่านเข้ามาได้เลย', 'ยึดตำแหน่งแน่นหนาค่ะ ม่านพรางตัวทำงานสมบูรณ์'],
    defensive_stance: ['ตั้งแนวป้องกันค่ะ กางม่านเงาและคลื่นรบกวนแล้วนะคะ', 'เตรียมตั้งรับเรียบร้อยค่ะ ศัตรูเข้ามาเจอดีแน่ค่ะ'],
    under_attack: ['ว้าย! เราถูกโจมตีค่ะ! ขอกำลังสนับสนุนด่วนนะคะ!', 'ศัตรูเจอตำแหน่งเราแล้วค่ะ กำลังปะทะหนักเลยค่ะ!'],
    taking_damage: ['ม่านพลังงานกำลังสั่นคลอนค่ะ โดนยิงต่อเนื่องเลย', 'เกราะเงาเริ่มเสียหายแล้วนะคะ รีบช่วยด้วยค่ะ'],
    critical_health: ['ยานเสียหายหนักมากค่ะ! โครงสร้างจะรับไม่ไหวแล้วนะคะ!', 'พลังชีวิตวิกฤตแล้วค่ะ ขอถอนตัวหรือซ่อมด่วนเลยค่ะ!'],
    target_eliminated: ['เป้าหมายถูกทำลายแล้วค่ะ สวยงามไร้ที่ติเลยนะคะ', 'จัดการเรียบร้อยค่ะ เหลือเพียงความว่างเปล่า'],
    unit_destroyed: ['สูญเสียสัญญาณหน่วยเงาไปหนึ่งหน่วยแล้วค่ะ', 'น่าเสียดายจังค่ะ เราสูญเสียกำลังพลในแนวหน้า'],
    retreat: ['ถอนกำลังด่วนค่ะ หายตัวกลับสู่เงามืดทันทีนะคะ', 'รับทราบค่ะ กำลังถอยออกจากพื้นที่ปะทะเดี๋ยวนี้ค่ะ'],
    ability_activated: ['เปิดใช้งานพลังสุญญากาศแล้วค่ะ ชมความงามของการทำลายล้างนะคะ!', 'คลื่นควอนตัมมืดทำงานเต็มรูปแบบแล้วค่ะ!'],
    ability_cooldown: ['ไม่สามารถปฏิบัติการได้ค่ะ พลังงานยังชาร์จไม่เต็มนะคะ', 'ใจเย็นก่อนนะคะ ระบบพิเศษกำลังฟื้นตัวค่ะ'],
    mission_complete: ['ภารกิจเสร็จสมบูรณ์ค่ะ ชัยชนะอันงดงามเป็นของเราแล้วนะคะ!', 'ศัตรูพ่ายแพ้หมดแล้วค่ะ เก่งมากเลยนะคะผู้บัญชาการ!'],
  },
  [FactionId.CrystalSyndicate]: {
    unit_selected: [
      'รับทราบ! หน่วยรบพิเศษไททันพร้อมลุยทุกเมื่อ!',
      'มาเลยผู้บัญชาการ! ชี้เป้ามา เดี๋ยวจัดการให้เอง!',
      'พร้อมเต็มร้อย! สั่งมาได้เลย ไม่ต้องเสียเวลา!',
    ],
    move_command: [
      'กำลังไป! เร่งความเร็วเข้าพื้นที่ทันที!',
      'รับทราบ! จัดขบวนพุ่งตรงไปที่พิกัดเดี๋ยวนี้!',
      'ลุยเลย! กำลังเคลื่อนพลเข้าตีโอบแล้ว!',
    ],
    attack_command: [
      'เข้าปะทะ! ซัดพวกมันให้กระเจิงไปเลย!',
      'ล็อกเป้าแล้ว! ยิงถล่มไม่ยั้ง จัดเต็มทุกกระบอก!',
      'ถึงคิวเราแล้ว! บุกทะลวงแนวข้าศึกเดี๋ยวนี้!',
    ],
    stop_command: ['หยุดตำแหน่ง! เตรียมพร้อมเปลี่ยนแผนทันที!', 'เบรกเต็มที่! หยุดรอคำสั่งอยู่ตรงนี้แล้ว!'],
    hold_position: ['ตรึงพื้นที่! ข้ามศพพวกเราก่อนเถอะถ้าจะผ่าน!', 'ยึดจุดนี้ไว้แน่นแล้ว ไม่มีทางถอยแน่นอน!'],
    defensive_stance: ['ตั้งแนวป้องกัน! กางโล่ควอนตัมเตรียมรับแรงกระแทก!', 'เปลี่ยนเป็นตั้งรับ! ใครโผล่มาเจอสวนกลับทันที!'],
    under_attack: ['เราถูกโจมตี! กำลังยิงสวน ขอกำลังหนุนด่วน!', 'เฮ้ย! โดนศัตรูดักยิง! รีบส่งหน่วยเสริมมาช่วยหน่อย!'],
    taking_damage: ['โดนยิงเข้าเกราะเต็มๆ! แต่แค่นี้หยุดเราไม่ได้หรอก!', 'เกราะเริ่มร้าวแล้ว! กำลังเร่งระบบฟื้นฟู!'],
    critical_health: ['ยานเสียหายหนัก! เครื่องใกล้ดับแล้ว ขอซ่อมด่วน!', 'แย่แล้ว! พลังชีวิตเหลือขีดแดง ต้องรีบช่วยเดี๋ยวนี้!'],
    target_eliminated: ['เป้าหมายถูกทำลาย! รายต่อไปเชิญเข้ามาได้เลย!', 'เก็บเรียบ! ศัตรูร่วงไปอีกหนึ่งเป้าหมาย!'],
    unit_destroyed: ['บ้าจริง! เราเสียหน่วยรบไปหนึ่งหน่วยแล้ว!', 'สัญญาณหน่วยแนวหน้าขาดหาย! พวกมันต้องชดใช้!'],
    retreat: ['ถอนกำลังด่วน! ถอยไปตั้งหลักแล้วค่อยกลับมาเอาคืน!', 'รับทราบ! ถอนตัวออกจากวงล้อมทันที!'],
    ability_activated: ['เปิดใช้งานอาวุธพิเศษ! ระวังตัวไว้ให้ดีเถอะพวกศัตรู!', 'จัดหนักให้เลย! ระบบพิเศษไททันทำงานเต็มพิกัด!'],
    ability_cooldown: ['ไม่สามารถปฏิบัติการได้! อาวุธยังคูลดาวน์อยู่!', 'ยังยิงไม่ได้ตอนนี้! รอระบบชาร์จอีกแป๊บเดียว!'],
    mission_complete: ['ภารกิจเสร็จสมบูรณ์! สหพันธ์ไททันชนะขาดลอย!', 'จบเกม! กวาดล้างข้าศึกเรียบ สุดยอดมากผู้บัญชาการ!'],
  },
};

/**
 * Unit-Type Specific Thai Voice Variations (blended into battle selection so Infantry,
 * Vehicles, Mechs, and Aircraft each have unmistakable domain-specific military phrasing!)
 */
const ARCHETYPE_EVENT_LINES: Record<
  UnitVoiceArchetype,
  Partial<Record<RtsVoiceEvent, readonly string[]>>
> = {
  infantry: {
    unit_selected: ['ทหารราบพร้อมรบ! สั่งมาได้เลย!', 'หมวดทหารราบรายงานตัว! ปืนพร้อมกระสุนเต็ม!'],
    move_command: ['ออกวิ่งเข้าพื้นที่! ตามมาเลยพวกเรา!', 'เคลื่อนพลภาคพื้นดินสู่จุดหมาย!'],
    attack_command: ['ลุยเข้าไป! ยิงกดดันข้าศึกให้หมอบ!', 'เข้าปะทะระยะประชิด! สาดกระสุนเลย!'],
    defensive_stance: ['หาที่กำบัง! ตั้งแนวปืนกลป้องกันพื้นที่!', 'ตรึงแนวรบภาคพื้นดิน! ห้ามใครผ่าน!'],
    under_attack: ['หมวดทหารราบถูกยิงกด! ขอกำลังหนุนด่วน!', 'โดนซุ่มยิง! ทุกคนเข้าที่กำบังแล้วยิงสวน!'],
    critical_health: ['บาดเจ็บหนัก! ขอแพทย์สนามและกำลังเสริมด่วน!'],
  },
  vehicle: {
    unit_selected: ['พลประจำรถถังรายงานตัวผ่านวิทยุ! ป้อมปืนพร้อมยิง!', 'ยานเกราะเครื่องยนต์เต็มกำลัง รอรับพิกัด!'],
    move_command: ['เดินเกียร์หน้าเต็มสูบ! ขบวนรถถังกำลังเคลื่อนที่!', 'หมุนสายพานมุ่งหน้าสู่พิกัดเป้าหมาย!'],
    attack_command: ['หันป้อมปืนล็อกเป้า! บรรจุกระสุนเจาะเกราะ ยิง!', 'รถถังเปิดฉากยิงถล่มแนวหน้า!'],
    defensive_stance: ['จอดรถถังตั้งป้อมปราการเกราะ! พร้อมสกัดข้าศึก!', 'ตั้งแนวรถถังหันเกราะหน้ารับการปะทะ!'],
    critical_health: ['ยานเสียหายหนัก! เครื่องยนต์รถถังไฟไหม้แล้ว!', 'เกราะตัวถังทะลุ! ยานเกราะอยู่ในภาวะวิกฤต!'],
    target_eliminated: ['กระสุนเข้าเป้าเต็มๆ! ทำลายยานข้าศึกเรียบร้อย!'],
  },
  mech: {
    unit_selected: ['ระบบหุ่นยนต์รบออนไลน์ เซอร์โวและเตาปฏิกรณ์ปกติ', 'AI เมคคอมแบตเชื่อมต่อแล้ว รอรับคำสั่งยุทธการ'],
    move_command: ['เริ่มการก้าวเดินยุทธวิธี หุ่นยนต์รบกำลังเคลื่อนที่', 'ระบบขับเคลื่อนไฮดรอลิกทำงาน มุ่งหน้าสู่เป้าหมาย'],
    attack_command: ['ล็อกเป้าหมายด้วยเรดาร์ AI เปิดฉากยิงปืนใหญ่เมค!', 'โหมดทำลายล้างหุ่นยนต์รบทำงาน เข้าปะทะทันที!'],
    defensive_stance: ['เปิดระบบเกราะพลังงานเมค ตั้งแนวป้องกันอัตโนมัติ'],
    critical_health: ['คำเตือน AI! ยานเสียหายหนัก แกนพลังงานเมควิกฤต!', 'ระบบแจ้งเตือน! โครงสร้างหุ่นยนต์รบเหลือต่ำกว่าเกณฑ์!'],
    ability_cooldown: ['แจ้งเตือน AI! ไม่สามารถปฏิบัติการได้ ระบบกำลังคูลดาวน์'],
  },
  aircraft: {
    unit_selected: ['นักบินฝูงบินรบรายงานตัว! พร้อมทะยานขึ้นฟ้า!', 'เรดาร์ห้องนักบินเคลียร์ สั่งการโจมตีทางอากาศได้เลย!'],
    move_command: ['เร่งเครื่องไอพ่นเต็มกำลัง! บินสู่พิกัดเป้าหมาย!', 'ปรับองศาปีกเข้าสู่เส้นทางบินทันที!'],
    attack_command: ['ล็อกเป้าหมายทางอากาศแล้ว! ปล่อยมิสไซล์เข้าปะทะ!', 'ดิ่งลงโจมตีเป้าหมาย! ยิงถล่มจากฟากฟ้า!'],
    under_attack: ['ระวัง! โดนระบบต่อต้านอากาศยานล็อกเป้า! กำลังหลบหลีก!', 'ฝูงบินถูกยิงสกัด! ปล่อยแฟลร์หลบขีปนาวุธ!'],
    critical_health: ['เมย์เดย์! เครื่องบินเสียหายหนัก เครื่องยนต์ไอพ่นกำลังดับ!'],
    target_eliminated: ['มิสไซล์เข้าเป้าจังๆ! เป้าหมายถูกทำลายจากอากาศ!'],
  },
};

/**
 * Curated 7-category view (for backwards compatibility with unit profile & portrait systems)
 */
export const FACTION_UNIT_BATTLE_DUB_BANK: Record<
  FactionId,
  Record<RtsVoiceCategory, readonly string[]>
> = {
  [FactionId.NovaAlliance]: {
    ready: FACTION_15_EVENT_VOICE_BANK[FactionId.NovaAlliance].unit_selected,
    select: FACTION_15_EVENT_VOICE_BANK[FactionId.NovaAlliance].unit_selected,
    move: FACTION_15_EVENT_VOICE_BANK[FactionId.NovaAlliance].move_command,
    attack: FACTION_15_EVENT_VOICE_BANK[FactionId.NovaAlliance].attack_command,
    defend: FACTION_15_EVENT_VOICE_BANK[FactionId.NovaAlliance].defensive_stance,
    underFire: FACTION_15_EVENT_VOICE_BANK[FactionId.NovaAlliance].under_attack,
    banter: [
      'ระบบโฮโลแกรมแจ้งว่าวันนี้เราชนะแน่นอนครับผู้บัญชาการ!',
      'กดสั่งบ่อยขนาดนี้ ขออัปเกรดเกราะนาโนให้หน่วยเราด้วยนะครับ!',
    ],
  },
  [FactionId.IronLegion]: {
    ready: FACTION_15_EVENT_VOICE_BANK[FactionId.IronLegion].unit_selected,
    select: FACTION_15_EVENT_VOICE_BANK[FactionId.IronLegion].unit_selected,
    move: FACTION_15_EVENT_VOICE_BANK[FactionId.IronLegion].move_command,
    attack: FACTION_15_EVENT_VOICE_BANK[FactionId.IronLegion].attack_command,
    defend: FACTION_15_EVENT_VOICE_BANK[FactionId.IronLegion].defensive_stance,
    underFire: FACTION_15_EVENT_VOICE_BANK[FactionId.IronLegion].under_attack,
    banter: [
      'แจ้งเตือนระบบ การคลิกซ้ำเกินกำหนดไม่ช่วยเพิ่มกำลังเตาปฏิกรณ์',
      'โหมดอารมณ์ขันไม่ได้ติดตั้งไว้ กรุณาสั่งยิงศัตรูโดยตรง',
    ],
  },
  [FactionId.PhantomOrder]: {
    ready: FACTION_15_EVENT_VOICE_BANK[FactionId.PhantomOrder].unit_selected,
    select: FACTION_15_EVENT_VOICE_BANK[FactionId.PhantomOrder].unit_selected,
    move: FACTION_15_EVENT_VOICE_BANK[FactionId.PhantomOrder].move_command,
    attack: FACTION_15_EVENT_VOICE_BANK[FactionId.PhantomOrder].attack_command,
    defend: FACTION_15_EVENT_VOICE_BANK[FactionId.PhantomOrder].defensive_stance,
    underFire: FACTION_15_EVENT_VOICE_BANK[FactionId.PhantomOrder].under_attack,
    banter: [
      'เรียกหาบ่อยจังเลยนะคะผู้บัญชาการ หรือกลัวความมืดกันแน่คะ',
      'ข้อมูลทุกการคลิกของคุณถูกบันทึกไว้ในวิหารสุญญากาศหมดแล้วค่ะ',
    ],
  },
  [FactionId.CrystalSyndicate]: {
    ready: FACTION_15_EVENT_VOICE_BANK[FactionId.CrystalSyndicate].unit_selected,
    select: FACTION_15_EVENT_VOICE_BANK[FactionId.CrystalSyndicate].unit_selected,
    move: FACTION_15_EVENT_VOICE_BANK[FactionId.CrystalSyndicate].move_command,
    attack: FACTION_15_EVENT_VOICE_BANK[FactionId.CrystalSyndicate].attack_command,
    defend: FACTION_15_EVENT_VOICE_BANK[FactionId.CrystalSyndicate].defensive_stance,
    underFire: FACTION_15_EVENT_VOICE_BANK[FactionId.CrystalSyndicate].under_attack,
    banter: [
      'เลิกคลิกเล่นแล้วชี้เป้าศัตรูมาซะทีสิ ผู้บัญชาการ!',
      'มือคันอยากลุยจะแย่แล้ว รีบสั่งบุกเลยดีกว่า!',
    ],
  },
};

export interface RtsVoiceEventPayload {
  unitId?: string;
  factionId: FactionId;
  category: RtsVoiceCategory;
  event: RtsVoiceEvent;
  unitArchetype: UnitVoiceArchetype;
  unitArchetypeLabelTh: string;
  voiceStyleLabelTh: string;
  acousticMode: AcousticVoiceMode;
  line: string;
  speakerNameTh?: string;
  timestamp: number;
  durationMs: number;
}

type VoiceListener = (event: RtsVoiceEventPayload) => void;

interface QueuedVoiceRequest {
  factionId: FactionId;
  event: RtsVoiceEvent;
  category: RtsVoiceCategory;
  unitRole: UnitVoiceRole;
  unitId?: string;
  speakerNameTh?: string;
  line: string;
  priority: number;
  enqueuedAt: number;
  audioUrl?: string;
}

export function roleToUnitArchetype(role?: UnitVoiceRole): UnitVoiceArchetype {
  switch (role) {
    case 'infantry':
    case 'stealth':
      return 'infantry';
    case 'mech':
      return 'mech';
    case 'air':
      return 'aircraft';
    case 'tank':
    case 'naval':
    case 'artillery':
    case 'harvester':
      return 'vehicle';
    default:
      return 'infantry';
  }
}

export function resolveAcousticMode(
  factionId: FactionId,
  archetype: UnitVoiceArchetype,
): AcousticVoiceMode {
  // IRON REIGN is always robotic AI synth; Mechs are always AI synth across all factions
  if (factionId === FactionId.IronLegion || archetype === 'mech') {
    return 'ai_synth';
  }
  if (archetype === 'aircraft') return 'pilot_radio';
  if (archetype === 'vehicle') return 'radio';
  return 'human';
}

export function categoryToVoiceEvent(category: RtsVoiceCategory): RtsVoiceEvent {
  switch (category) {
    case 'ready':
    case 'select':
    case 'banter':
      return 'unit_selected';
    case 'move':
      return 'move_command';
    case 'attack':
      return 'attack_command';
    case 'defend':
      return 'defensive_stance';
    case 'underFire':
      return 'under_attack';
  }
}

export function voiceEventToCategory(event: RtsVoiceEvent): RtsVoiceCategory {
  switch (event) {
    case 'unit_selected':
    case 'mission_complete':
      return 'select';
    case 'move_command':
    case 'retreat':
      return 'move';
    case 'attack_command':
    case 'target_eliminated':
    case 'ability_activated':
      return 'attack';
    case 'stop_command':
    case 'hold_position':
    case 'defensive_stance':
      return 'defend';
    case 'under_attack':
    case 'taking_damage':
    case 'critical_health':
    case 'unit_destroyed':
    case 'ability_cooldown':
      return 'underFire';
  }
}

export function cleanThaiSpeechLine(raw: string, factionId: FactionId): string {
  const cleaned = raw
    .replace(/\[[^\]]+\]/g, '')
    .replace(/EMP/gi, 'อีเอ็มพี')
    .replace(/AA/g, 'ต่อต้านอากาศยาน')
    .replace(/AI/g, 'เอไอ')
    .replace(/\s+/g, ' ')
    .trim();

  // Keep faction-authentic polite particle harmony
  if (factionId === FactionId.PhantomOrder) {
    return cleaned.replace(/นะครับ/g, 'นะคะ').replace(/ครับ/g, 'ค่ะ').replace(/ผม/g, 'ดิฉัน');
  }
  if (factionId === FactionId.IronLegion) {
    return cleaned.replace(/นะครับ|นะคะ|ครับ|ค่ะ/g, '').replace(/\s+/g, ' ').trim();
  }
  return cleaned;
}

const MAX_AUDIO_BUFFER_CACHE = 96;
const MAX_VOICE_QUEUE_LENGTH = 3;

/**
 * AAA Thai RTS Voice Acting Engine (Zero external AI TTS API calls!)
 *
 * Features:
 * - 4 distinct per-faction vocal personas:
 *     NEO CORPS (เสียงคน), IRON REIGN (เสียงหุ่นยนต์),
 *     VOID SYNDICATE (เสียงสาวหวาน), TITAN FEDERATION (เสียงสาวห้าว)
 * - 4 unit-type acoustic profiles: Infantry (Human), Vehicle (Radio Comms),
 *     Mech (AI Synth), Aircraft (Pilot Radio)
 * - All 15 RTS Voice Command Events with non-repeating shuffle-bag variation
 * - Priority Voice Queue & anti-overlap cooldowns built for large RTS battles
 * - WAV / OGG AudioClip registry with lazy on-demand loading, LRU AudioBuffer cache,
 *     Web Audio DSP filters (radio bandpass/static, robot vocoder, crystal shimmer),
 *     and Audio Pool concurrency cap
 * - Separate Voice Volume, Voice Mute, and live Thai Subtitle event stream
 */
export class ThaiRtsVoiceEngine {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private muted = false;
  private voiceMuted = false;
  private volume = 0.88;
  private lastSpeakMs = 0;
  private lastEventMs = new Map<RtsVoiceEvent, number>();
  private isSpeaking = false;
  private playbackToken = 0;
  private activeUtterance: SpeechSynthesisUtterance | null = null;
  private speakingUnlockTimer: number | null = null;
  private speakDelayTimer: number | null = null;
  private startWatchdogTimer: number | null = null;

  private cachedThaiMaleVoice: SpeechSynthesisVoice | null = null;
  private cachedThaiFemaleVoice: SpeechSynthesisVoice | null = null;
  private cachedThaiFallbackVoice: SpeechSynthesisVoice | null = null;

  private listeners = new Set<VoiceListener>();
  private consecutiveClicks = new Map<string, number>();

  // Non-repeating shuffle bag history per (faction::archetype::event)
  private lastLineByBucket = new Map<string, string>();
  private variationCursor = new Map<string, number>();

  // Priority Voice Queue
  private voiceQueue: QueuedVoiceRequest[] = [];

  // Optional WAV / OGG clip URL registry + LRU AudioBuffer cache + active source pool
  private registeredClipUrls = new Map<string, string>();
  private audioBufferCache = new Map<string, AudioBuffer>();
  private activeBufferSources = new Set<AudioBufferSourceNode>();

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this.refreshVoices();
      window.speechSynthesis.addEventListener?.('voiceschanged', () => {
        this.refreshVoices();
      });
    }
  }

  /**
   * Scans available browser SpeechSynthesis voices, prioritizing reliable local Thai voices
   * before remote/network Thai voices to prevent silent hangs inside sandboxed iframes.
   */
  refreshVoices(): void {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      const voices = window.speechSynthesis.getVoices();
      if (!voices || voices.length === 0) return;

      const thVoices = voices.filter((v) => v.lang.toLowerCase().startsWith('th'));
      if (thVoices.length === 0) return;

      // Sort local voices first (Windows Microsoft Premwadee/Niwat, macOS Kanya/Narisa, Android local)
      // because remote Google voices sometimes stall or fail with network errors in embedded previews
      const sortedTh = [...thVoices].sort((a, b) => Number(b.localService) - Number(a.localService));

      this.cachedThaiFallbackVoice =
        sortedTh.find((v) => v.lang.toLowerCase() === 'th-th') ?? sortedTh[0] ?? null;
      this.cachedThaiFemaleVoice =
        sortedTh.find((v) =>
          /premwadee|kanya|female|woman|achara|narisa|google/i.test(v.name),
        ) ?? this.cachedThaiFallbackVoice;
      this.cachedThaiMaleVoice =
        sortedTh.find((v) => /niwat|pattara|male|man|somsak|narong/i.test(v.name)) ??
        sortedTh.find((v) => v !== this.cachedThaiFemaleVoice) ??
        this.cachedThaiFallbackVoice;
    } catch {
      // Ignore browser voice enumeration errors
    }
  }

  /**
   * Unlocks Web AudioContext & Web Speech synthesis inside the first user gesture (click/keydown).
   */
  unlock(): void {
    this.ensureAudioCtx();
    this.refreshVoices();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        if (window.speechSynthesis.paused) {
          window.speechSynthesis.resume();
        }
      } catch {
        // Ignore resume errors
      }
    }
  }

  subscribe(listener: VoiceListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  getFactionIdentity(factionId: FactionId): FactionVoiceIdentity {
    return FACTION_VOICE_IDENTITIES[factionId];
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.isEffectivelyMuted()) {
      this.stopAllAudio();
    }
  }

  setVoiceMuted(voiceMuted: boolean): void {
    this.voiceMuted = voiceMuted;
    if (this.isEffectivelyMuted()) {
      this.stopAllAudio();
    }
  }

  isVoiceMuted(): boolean {
    return this.voiceMuted;
  }

  setVolume(vol: number): void {
    this.volume = Math.max(0, Math.min(1, vol));
  }

  getVolume(): number {
    return this.volume;
  }

  private isEffectivelyMuted(): boolean {
    return this.muted || this.voiceMuted || this.volume <= 0.01;
  }

  private clearPendingTimers(): void {
    if (typeof window === 'undefined') return;
    if (this.speakingUnlockTimer !== null) {
      window.clearTimeout(this.speakingUnlockTimer);
      this.speakingUnlockTimer = null;
    }
    if (this.speakDelayTimer !== null) {
      window.clearTimeout(this.speakDelayTimer);
      this.speakDelayTimer = null;
    }
    if (this.startWatchdogTimer !== null) {
      window.clearTimeout(this.startWatchdogTimer);
      this.startWatchdogTimer = null;
    }
  }

  stopAllAudio(): void {
    this.playbackToken++;
    this.voiceQueue = [];
    this.isSpeaking = false;
    this.activeUtterance = null;
    this.clearPendingTimers();
    for (const src of this.activeBufferSources) {
      try {
        src.stop();
        src.disconnect();
      } catch {
        // Ignore already stopped buffer source
      }
    }
    this.activeBufferSources.clear();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore cancel errors
      }
    }
  }

  /**
   * Registers an optional external WAV or OGG audio asset for a specific
   * (factionId, event, unitArchetype) tuple so custom recorded voice packs work seamlessly.
   */
  registerVoiceClipUrl(
    factionId: FactionId,
    event: RtsVoiceEvent,
    url: string,
    archetype?: UnitVoiceArchetype,
  ): void {
    const key = archetype
      ? `${factionId}::${archetype}::${event}`
      : `${factionId}::any::${event}`;
    this.registeredClipUrls.set(key, url);
  }

  getCachedAudioCount(): number {
    return this.audioBufferCache.size;
  }

  getQueueLength(): number {
    return this.voiceQueue.length;
  }

  /**
   * Tracks repeated clicks on the same unit so the 4th+ click triggers veteran RTS banter.
   */
  nextSelectCategory(unitKey: string): RtsVoiceCategory {
    const count = (this.consecutiveClicks.get(unitKey) ?? 0) + 1;
    this.consecutiveClicks.set(unitKey, count);
    if (count >= 4 && count % 2 === 0) return 'banter';
    if (count === 1) return 'ready';
    return 'select';
  }

  resetClickStreak(unitKey?: string): void {
    if (unitKey) this.consecutiveClicks.delete(unitKey);
    else this.consecutiveClicks.clear();
  }

  /**
   * Selects a non-repeating Thai voice variation tailored to both the Faction and Unit Archetype.
   */
  pickVoiceVariation(
    factionId: FactionId,
    event: RtsVoiceEvent,
    unitRole: UnitVoiceRole = 'infantry',
    categoryOverride?: RtsVoiceCategory,
  ): string {
    if (categoryOverride === 'banter') {
      const banterList = FACTION_UNIT_BATTLE_DUB_BANK[factionId].banter;
      return this.pickWithoutImmediateRepeat(`banter::${factionId}`, banterList);
    }

    const archetype = roleToUnitArchetype(unitRole);
    const factionLines =
      FACTION_15_EVENT_VOICE_BANK[factionId]?.[event] ??
      FACTION_15_EVENT_VOICE_BANK[FactionId.NovaAlliance].unit_selected;
    const archetypeLines =
      unitRole !== 'commander' ? ARCHETYPE_EVENT_LINES[archetype]?.[event] : undefined;

    // Blend faction signature lines with unit-archetype-specific radio/mech/pilot lines
    const pool: string[] = [...factionLines];
    if (archetypeLines && archetypeLines.length > 0) {
      for (const l of archetypeLines) {
        pool.push(cleanThaiSpeechLine(l, factionId));
      }
    }

    const bucketKey = `${factionId}::${archetype}::${event}`;
    return this.pickWithoutImmediateRepeat(bucketKey, pool);
  }

  private pickWithoutImmediateRepeat(bucketKey: string, pool: readonly string[]): string {
    if (pool.length === 0) return 'รับทราบ!';
    if (pool.length === 1) return pool[0];

    const lastLine = this.lastLineByBucket.get(bucketKey);
    const cursor = this.variationCursor.get(bucketKey) ?? 0;

    // Rotate deterministically with pseudo-shuffled stride so consecutive lines never repeat
    let candidate = pool[cursor % pool.length];
    if (candidate === lastLine) {
      candidate = pool[(cursor + 1) % pool.length];
    }
    this.variationCursor.set(bucketKey, (cursor + 1) % pool.length);
    this.lastLineByBucket.set(bucketKey, candidate);
    return candidate;
  }

  /**
   * Triggers any of the 15 official RTS Voice Command Events with Priority Queue,
   * anti-spam cooldowns, non-repeating variation, and unit+faction acoustic DSP!
   */
  triggerVoiceEvent(options: {
    factionId: FactionId;
    event: RtsVoiceEvent;
    unitRole?: UnitVoiceRole;
    unitId?: string;
    speakerNameTh?: string;
    line?: string;
    force?: boolean;
    categoryOverride?: RtsVoiceCategory;
  }): boolean {
    const {
      factionId,
      event,
      unitRole = 'infantry',
      unitId,
      speakerNameTh,
      force = false,
      categoryOverride,
    } = options;

    const now = Date.now();
    const lastEv = this.lastEventMs.get(event) ?? 0;
    const eventGap = EVENT_COOLDOWN_MS[event] ?? 500;
    const globalGap = force ? 80 : 340;

    if (!force && (now - lastEv < eventGap || now - this.lastSpeakMs < globalGap)) {
      return false;
    }

    const rawLine =
      options.line && options.line.trim().length > 0
        ? options.line
        : this.pickVoiceVariation(factionId, event, unitRole, categoryOverride);
    const line = cleanThaiSpeechLine(rawLine, factionId);
    const category = categoryOverride ?? voiceEventToCategory(event);
    const archetype = roleToUnitArchetype(unitRole);
    const audioUrl =
      this.registeredClipUrls.get(`${factionId}::${archetype}::${event}`) ??
      this.registeredClipUrls.get(`${factionId}::any::${event}`);

    const req: QueuedVoiceRequest = {
      factionId,
      event,
      category,
      unitRole,
      unitId,
      speakerNameTh,
      line,
      priority: EVENT_PRIORITY[event] ?? 40,
      enqueuedAt: now,
      audioUrl,
    };

    this.lastEventMs.set(event, now);

    // Forced player commands or idle engine play immediately; passive battle callouts queue politely
    if (force || !this.isSpeaking || req.priority >= 95) {
      this.playRequestNow(req);
      return true;
    }

    // Otherwise insert into bounded priority voice queue (deduplicating same event)
    const existingIdx = this.voiceQueue.findIndex((q) => q.event === req.event);
    if (existingIdx >= 0) {
      this.voiceQueue[existingIdx] = req;
    } else {
      this.voiceQueue.push(req);
      this.voiceQueue.sort((a, b) => b.priority - a.priority || a.enqueuedAt - b.enqueuedAt);
      if (this.voiceQueue.length > MAX_VOICE_QUEUE_LENGTH) {
        this.voiceQueue.length = MAX_VOICE_QUEUE_LENGTH;
      }
    }
    return true;
  }

  /**
   * Backwards-compatible battle voice helper mapped cleanly onto the 15-event engine.
   */
  speakUnitBattleVoice(options: {
    line?: string;
    factionId: FactionId;
    category: RtsVoiceCategory;
    unitRole?: UnitVoiceRole;
    unitId?: string;
    speakerNameTh?: string;
    force?: boolean;
    preferCuratedFactionBank?: boolean;
  }): void {
    const event = categoryToVoiceEvent(options.category);
    this.triggerVoiceEvent({
      factionId: options.factionId,
      event,
      unitRole: options.unitRole ?? 'infantry',
      unitId: options.unitId,
      speakerNameTh: options.speakerNameTh,
      line: options.preferCuratedFactionBank ? undefined : options.line,
      force: options.force,
      categoryOverride: options.category,
    });
  }

  /**
   * Auditions a faction's signature Thai voice immediately (no AI API calls).
   */
  speakImmediate(options: {
    line?: string;
    factionId: FactionId;
    event?: RtsVoiceEvent;
    category?: RtsVoiceCategory;
    unitRole?: UnitVoiceRole;
    unitId?: string;
    speakerNameTh?: string;
  }): void {
    const event = options.event ?? categoryToVoiceEvent(options.category ?? 'ready');
    this.triggerVoiceEvent({
      factionId: options.factionId,
      event,
      unitRole: options.unitRole ?? 'commander',
      unitId: options.unitId,
      speakerNameTh: options.speakerNameTh,
      line: options.line,
      force: true,
      categoryOverride: options.category,
    });
  }

  private playRequestNow(req: QueuedVoiceRequest): void {
    const now = Date.now();
    const token = ++this.playbackToken;
    this.lastSpeakMs = now;
    this.isSpeaking = true;
    this.clearPendingTimers();

    const identity = FACTION_VOICE_IDENTITIES[req.factionId];
    const archetype = roleToUnitArchetype(req.unitRole);
    const acousticMode = resolveAcousticMode(req.factionId, archetype);
    const estimatedMs = Math.max(1500, Math.min(4400, req.line.length * 68 + 600));

    const payload: RtsVoiceEventPayload = {
      unitId: req.unitId,
      factionId: req.factionId,
      category: req.category,
      event: req.event,
      unitArchetype: archetype,
      unitArchetypeLabelTh: UNIT_ARCHETYPE_LABELS_TH[archetype],
      voiceStyleLabelTh: identity.styleLabelTh,
      acousticMode,
      line: req.line,
      speakerNameTh: req.speakerNameTh ?? identity.personaTitleTh,
      timestamp: now,
      durationMs: estimatedMs,
    };
    this.listeners.forEach((fn) => fn(payload));

    if (this.isEffectivelyMuted() || typeof window === 'undefined') {
      this.isSpeaking = false;
      return;
    }

    // Safety timer guarantees the voice queue always advances even if browser speech events stall
    this.speakingUnlockTimer = window.setTimeout(() => {
      if (token !== this.playbackToken) return;
      this.finishCurrentAndDrainQueue(token, identity, acousticMode, req.event, false);
    }, estimatedMs + 650);

    // 1. If a WAV / OGG audio file is registered for this clip, play it through our Web Audio DSP pool!
    if (req.audioUrl) {
      void this.playAudioUrlWithDsp(token, req.audioUrl, identity, acousticMode, req.event).catch(
        () => {
          if (token !== this.playbackToken) return;
          this.speakWithBrowserThaiVoice(token, req, identity, archetype, acousticMode, false);
        },
      );
      return;
    }

    // 2. Otherwise synthesize acoustic unit/faction signature + tuned Thai SpeechSynthesis
    this.speakWithBrowserThaiVoice(token, req, identity, archetype, acousticMode, false);
  }

  private finishCurrentAndDrainQueue(
    token: number,
    identity: FactionVoiceIdentity,
    acousticMode: AcousticVoiceMode,
    event: RtsVoiceEvent,
    playCloseSquelch: boolean,
  ): void {
    if (token !== this.playbackToken) return;
    this.clearPendingTimers();
    this.activeUtterance = null;
    if (playCloseSquelch && !this.isEffectivelyMuted()) {
      this.playAcousticSignature(identity, acousticMode, event, false);
    }
    this.isSpeaking = false;

    // Drain next valid item from priority queue (drop stale entries older than 2.4s)
    const now = Date.now();
    while (this.voiceQueue.length > 0) {
      const next = this.voiceQueue.shift()!;
      if (now - next.enqueuedAt <= 2400) {
        this.playRequestNow(next);
        return;
      }
    }
  }

  private speakWithBrowserThaiVoice(
    token: number,
    req: QueuedVoiceRequest,
    identity: FactionVoiceIdentity,
    archetype: UnitVoiceArchetype,
    acousticMode: AcousticVoiceMode,
    isFallbackRetry: boolean,
  ): void {
    if (token !== this.playbackToken) return;

    // Open acoustic signature (human comm click / radio crackle / robot AI synth / jet cockpit radar)
    if (!isFallbackRetry) {
      this.playAcousticSignature(identity, acousticMode, req.event, true);
    }

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        const synth = window.speechSynthesis;
        if (!this.cachedThaiFallbackVoice) {
          this.refreshVoices();
        }

        const utter = new SpeechSynthesisUtterance(req.line);
        utter.lang = 'th-TH';

        if (!isFallbackRetry) {
          const chosenVoice =
            identity.gender === 'female'
              ? this.cachedThaiFemaleVoice ?? this.cachedThaiFallbackVoice
              : this.cachedThaiMaleVoice ?? this.cachedThaiFallbackVoice;
          if (chosenVoice) {
            utter.voice = chosenVoice;
            utter.lang = chosenVoice.lang || 'th-TH';
          }
        }

        // Combine Faction identity pitch/rate + Unit Archetype vocal character + Event emotion
        let pitch = identity.basePitch;
        let rate = identity.baseRate;

        if (archetype === 'mech' && identity.voiceStyle !== 'robot') {
          pitch -= 0.22;
          rate -= 0.06;
        } else if (archetype === 'aircraft') {
          pitch += 0.05;
          rate += 0.08;
        } else if (archetype === 'vehicle') {
          pitch -= 0.05;
          rate += 0.02;
        } else if (archetype === 'infantry' && req.event === 'attack_command') {
          pitch += 0.05;
          rate += 0.09;
        }

        if (
          req.event === 'under_attack' ||
          req.event === 'critical_health' ||
          req.event === 'retreat'
        ) {
          pitch += 0.07;
          rate += 0.08;
        } else if (req.event === 'defensive_stance' || req.event === 'hold_position') {
          pitch -= 0.04;
          rate -= 0.03;
        }

        utter.pitch = Math.max(0.5, Math.min(1.6, pitch));
        utter.rate = Math.max(0.78, Math.min(1.35, rate));
        // Boost voice clarity clearly above battle SFX & soundtrack
        utter.volume = Math.min(1, Math.max(0.3, this.volume * 1.1));

        let started = false;

        utter.onstart = () => {
          if (token !== this.playbackToken) return;
          started = true;
          if (this.startWatchdogTimer !== null) {
            window.clearTimeout(this.startWatchdogTimer);
            this.startWatchdogTimer = null;
          }
          // Layer subtle continuous mechanical/radio harmonic bed under speech for unmistakable character
          if (acousticMode === 'ai_synth' || identity.useRobotMod) {
            this.playSubtleRobotHarmonicBed(identity);
          } else if (acousticMode === 'radio' || acousticMode === 'pilot_radio') {
            this.playSubtleRadioStaticBed(acousticMode === 'pilot_radio');
          }
        };

        utter.onend = () => {
          if (token !== this.playbackToken) return;
          this.finishCurrentAndDrainQueue(token, identity, acousticMode, req.event, true);
        };

        utter.onerror = (ev) => {
          if (token !== this.playbackToken) return;
          const errCode = (ev as SpeechSynthesisErrorEvent | undefined)?.error;
          // Ignore intentional cancellations triggered by a newer voice command
          if (errCode === 'canceled' || errCode === 'interrupted') return;
          // If a specific/remote voice failed, retry once using browser default th-TH without explicit voice object
          if (!isFallbackRetry && utter.voice) {
            this.speakWithBrowserThaiVoice(token, req, identity, archetype, acousticMode, true);
            return;
          }
          this.playSyntheticCommCadence(identity, acousticMode);
          this.finishCurrentAndDrainQueue(token, identity, acousticMode, req.event, false);
        };

        // Retain reference on instance so Chromium never garbage-collects the active utterance mid-speech
        this.activeUtterance = utter;

        const dispatchSpeak = () => {
          if (token !== this.playbackToken) return;
          try {
            if (synth.paused) {
              synth.resume();
            }
            synth.speak(utter);
            // Watchdog: if Chrome silently stalled a remote voice without firing onstart/onerror within 850ms,
            // retry cleanly with default th-TH voice (or audible comm cadence if OS has no Thai TTS engine)
            if (this.startWatchdogTimer !== null) {
              window.clearTimeout(this.startWatchdogTimer);
            }
            this.startWatchdogTimer = window.setTimeout(() => {
              if (token !== this.playbackToken || started) return;
              if (!isFallbackRetry && utter.voice) {
                try {
                  synth.cancel();
                } catch {
                  // ignore
                }
                this.speakWithBrowserThaiVoice(token, req, identity, archetype, acousticMode, true);
              } else if (!synth.speaking) {
                this.playSyntheticCommCadence(identity, acousticMode);
              }
            }, 850);
          } catch {
            this.playSyntheticCommCadence(identity, acousticMode);
          }
        };

        // Critical Chromium fix: ONLY call cancel() when something is actively speaking/pending,
        // and wait 40ms after cancel() so Chrome doesn't silently drop the next speak() call.
        // When idle, call speak() synchronously inside the user gesture so Chrome never blocks it!
        if (synth.speaking || synth.pending) {
          synth.cancel();
          this.speakDelayTimer = window.setTimeout(() => {
            this.speakDelayTimer = null;
            dispatchSpeak();
          }, 40);
        } else {
          dispatchSpeak();
        }
      } catch {
        this.playSyntheticCommCadence(identity, acousticMode);
      }
    } else {
      this.playSyntheticCommCadence(identity, acousticMode);
    }
  }

  /**
   * Loads & decodes external WAV/OGG clips lazily with LRU cache and routes through
   * unit-specific Web Audio DSP (radio bandpass, robotic ring-modulator, or clean human bus).
   */
  private async playAudioUrlWithDsp(
    token: number,
    url: string,
    identity: FactionVoiceIdentity,
    acousticMode: AcousticVoiceMode,
    event: RtsVoiceEvent,
  ): Promise<void> {
    const ctx = this.ensureAudioCtx();
    if (!ctx) throw new Error('AudioContext unavailable');

    let buffer = this.audioBufferCache.get(url);
    if (!buffer) {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const arrayBuf = await res.arrayBuffer();
      buffer = await ctx.decodeAudioData(arrayBuf);
      if (this.audioBufferCache.size >= MAX_AUDIO_BUFFER_CACHE) {
        const oldest = this.audioBufferCache.keys().next().value;
        if (oldest !== undefined) this.audioBufferCache.delete(oldest);
      }
      this.audioBufferCache.set(url, buffer);
    }

    if (token !== this.playbackToken) return;

    this.playAcousticSignature(identity, acousticMode, event, true);

    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const outGain = ctx.createGain();
    outGain.gain.value = Math.min(1, this.volume);
    outGain.connect(ctx.destination);

    if (acousticMode === 'radio' || acousticMode === 'pilot_radio') {
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = acousticMode === 'pilot_radio' ? 520 : 380;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = acousticMode === 'pilot_radio' ? 3200 : 2600;
      src.connect(hp);
      hp.connect(lp);
      lp.connect(outGain);
    } else if (acousticMode === 'ai_synth' || identity.useRobotMod) {
      // Robotic vocoder-style bandpass + ring modulation
      const ringGain = ctx.createGain();
      const modOsc = ctx.createOscillator();
      const modDepth = ctx.createGain();
      modOsc.type = 'sawtooth';
      modOsc.frequency.value = 52;
      modDepth.gain.value = 0.45;
      ringGain.gain.value = 0.7;
      modOsc.connect(modDepth);
      modDepth.connect(ringGain.gain);
      src.connect(ringGain);
      ringGain.connect(outGain);
      modOsc.start();
      src.onended = () => {
        try {
          modOsc.stop();
        } catch {
          // ignore
        }
      };
    } else {
      src.connect(outGain);
    }

    this.activeBufferSources.add(src);
    const prevEnded = src.onended;
    src.onended = (ev) => {
      if (prevEnded) prevEnded.call(src, ev);
      this.activeBufferSources.delete(src);
      this.finishCurrentAndDrainQueue(token, identity, acousticMode, event, true);
    };
    src.start();
  }

  private ensureAudioCtx(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    try {
      if (!this.ctx || this.ctx.state === 'closed') {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume().catch(() => {});
      }
      if (!this.noiseBuffer && this.ctx) {
        const len = Math.floor(this.ctx.sampleRate * 0.45);
        const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < len; i++) {
          data[i] = Math.random() * 2 - 1;
        }
        this.noiseBuffer = buf;
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  /**
   * Synthesizes distinct acoustic comm signatures for each Unit Archetype & Faction:
   * - Human (Infantry / NEO CORPS): subtle crisp headset click
   * - Radio (Vehicle): military VHF squelch burst + static crackle
   * - AI Synth (Mech / IRON REIGN): low metallic robotic servo/vocoder dual-tone chime
   * - Pilot Radio (Aircraft): high-altitude cockpit radar lock chirp + VHF burst
   * - VOID SYNDICATE shimmer: ethereal crystalline harmonic chime
   */
  private playAcousticSignature(
    identity: FactionVoiceIdentity,
    acousticMode: AcousticVoiceMode,
    event: RtsVoiceEvent,
    isOpen: boolean,
  ): void {
    const ctx = this.ensureAudioCtx();
    if (!ctx) return;

    const now = ctx.currentTime;
    const vol = this.volume;

    if (acousticMode === 'ai_synth' || identity.useRobotMod) {
      // Robotic metallic dual-oscillator servo chime
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();
      osc1.type = 'sawtooth';
      osc2.type = 'square';
      const baseF = isOpen ? 240 : 185;
      const endF = isOpen ? (event === 'critical_health' ? 520 : 340) : 130;
      osc1.frequency.setValueAtTime(baseF, now);
      osc1.frequency.exponentialRampToValueAtTime(endF, now + 0.085);
      osc2.frequency.setValueAtTime(baseF * 1.49, now);
      osc2.frequency.exponentialRampToValueAtTime(endF * 1.49, now + 0.085);

      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 780;
      bp.Q.value = 3.2;

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.055 * vol, now + 0.014);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.095);

      osc1.connect(bp);
      osc2.connect(bp);
      bp.connect(gain);
      gain.connect(ctx.destination);
      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 0.1);
      osc2.stop(now + 0.1);
      return;
    }

    if (acousticMode === 'radio' || acousticMode === 'pilot_radio') {
      // Radio static crackle burst + VHF beep
      if (this.noiseBuffer) {
        const noise = ctx.createBufferSource();
        noise.buffer = this.noiseBuffer;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = acousticMode === 'pilot_radio' ? 2450 : 1550;
        bp.Q.value = 2.4;
        const nGain = ctx.createGain();
        nGain.gain.setValueAtTime(0.001, now);
        nGain.gain.linearRampToValueAtTime(0.048 * vol, now + 0.01);
        nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
        noise.connect(bp);
        bp.connect(nGain);
        nGain.connect(ctx.destination);
        noise.start(now);
        noise.stop(now + 0.08);
      }

      // Pilot cockpit radar chirp (double fast pip on attack / target lock)
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      const f1 = acousticMode === 'pilot_radio' ? (isOpen ? 2680 : 1980) : (isOpen ? 1620 : 1140);
      osc.frequency.setValueAtTime(f1, now);
      if (acousticMode === 'pilot_radio' && isOpen && event === 'attack_command') {
        osc.frequency.setValueAtTime(3120, now + 0.045);
      }
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.042 * vol, now + 0.008);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.085);
      return;
    }

    // Human / Void Crystal Shimmer / Titan Special Ops tactical click
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = identity.useCrystalShimmer ? 'sine' : 'triangle';
    const startHz = isOpen ? identity.squelchStartHz : identity.closeHz;
    const endHz = isOpen ? identity.squelchEndHz : identity.closeHz * 0.76;
    osc.frequency.setValueAtTime(startHz, now);
    osc.frequency.exponentialRampToValueAtTime(endHz, now + 0.055);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime((identity.useCrystalShimmer ? 0.036 : 0.032) * vol, now + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.068);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.072);
  }

  private playSubtleRadioStaticBed(isPilot: boolean): void {
    const ctx = this.ensureAudioCtx();
    if (!ctx || !this.noiseBuffer) return;
    const now = ctx.currentTime + 0.05;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.loop = true;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = isPilot ? 2200 : 1400;
    bp.Q.value = 3.0;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.014 * this.volume, now + 0.05);
    g.gain.linearRampToValueAtTime(0.01 * this.volume, now + 0.75);
    g.gain.exponentialRampToValueAtTime(0.0005, now + 0.95);
    src.connect(bp);
    bp.connect(g);
    g.connect(ctx.destination);
    src.start(now);
    src.stop(now + 0.98);
  }

  private playSubtleRobotHarmonicBed(identity: FactionVoiceIdentity): void {
    const ctx = this.ensureAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime + 0.04;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(identity.factionId === FactionId.IronLegion ? 78 : 96, now);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 260;
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.022 * this.volume, now + 0.04);
    g.gain.exponentialRampToValueAtTime(0.0008, now + 0.65);
    osc.connect(lp);
    lp.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.68);
  }

  private playSyntheticCommCadence(
    identity: FactionVoiceIdentity,
    acousticMode: AcousticVoiceMode,
  ): void {
    const ctx = this.ensureAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    for (let i = 0; i < 3; i++) {
      const t = now + 0.09 + i * 0.08;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = acousticMode === 'ai_synth' ? 'sawtooth' : 'sine';
      osc.frequency.setValueAtTime(identity.closeHz * (0.86 + (i % 2) * 0.22), t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.036 * this.volume, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.062);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.068);
    }
  }
}

export const thaiRtsVoiceEngine = new ThaiRtsVoiceEngine();
