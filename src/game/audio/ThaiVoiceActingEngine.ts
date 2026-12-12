import { FactionId } from '../data/factions';
import {
  ALL_DIALOGUE_CATEGORIES,
  COMMANDER_DIALOGUES,
  CommanderDialogueEvent,
  getUnitDialogueLine,
  getUnitDialogueProfile,
  UnitDialogueCategory,
  UnitVoicePersonality,
} from '../data/unitDialogueDatabase';
import { getUnitAudioArchetype } from '../data/unitProfiles';
import { UnitClassId } from '../data/unitTemplates';
import {
  fetchThaiTtsWav,
  getCachedThaiTtsCount,
  prefetchThaiTtsWav,
} from './ThaiTtsAudioCache';

export type FactionVoiceStyle = 'human' | 'robot' | 'sweet_female' | 'bold_female';
export type UnitVoiceArchetype = 'infantry' | 'vehicle' | 'mech' | 'aircraft';
export type VoiceAcousticMode = 'human' | 'radio' | 'ai_synth' | 'pilot_radio';
export type GeminiPrebuiltVoice = 'Puck' | 'Charon' | 'Kore' | 'Fenrir' | 'Zephyr';

export type VoiceCommandEvent =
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

export const ALL_15_VOICE_EVENTS: readonly VoiceCommandEvent[] = [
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
] as const;

export interface FactionVoiceProfile {
  factionId: FactionId;
  callsignEn: string;
  voiceStyle: FactionVoiceStyle;
  gender: 'male' | 'female';
  ttsVoiceName: GeminiPrebuiltVoice;
  basePitch: number;
  baseRate: number;
  pitchVariance: number;
  useRoboticFx: boolean;
  useCyberShimmer: boolean;
}

/**
 * 4 Distinct Canonical Faction Thai Voice Identities:
 * - NEO CORPS (NovaAlliance): ผู้บัญชาการ เร็น วอล์กเกอร์ — เสียงชายสุขุม มีวินัย ทหารมืออาชีพ (Charon / Puck)
 * - IRON REIGN (IronLegion): จอมพล เดรโก ไอรอนคลอว์ — เสียงทุ้มหนัก เกราะเหล็ก ดุดัน แข็งกร้าว (Fenrir + balanced mech FX)
 * - VOID SYNDICATE (PhantomOrder): ราชินีแห่งเงา น็อกซ์ เอคลิปส์ — เสียงหญิงนุ่มลึก ลึกลับ เฉียบคม (Zephyr + cyber shimmer)
 * - TITAN FEDERATION (CrystalSyndicate): จอมทัพหญิง ออโรร่า ไททัน — เสียงหญิงห้าว แกร่ง เด็ดขาด พลังสูง (Kore)
 */
export const FACTION_VOICE_PROFILES: Record<FactionId, FactionVoiceProfile> = {
  [FactionId.NovaAlliance]: {
    factionId: FactionId.NovaAlliance,
    callsignEn: 'NEO CORPS',
    voiceStyle: 'human',
    gender: 'male',
    ttsVoiceName: 'Charon',
    basePitch: 0.98,
    baseRate: 1.02,
    pitchVariance: 0.03,
    useRoboticFx: false,
    useCyberShimmer: false,
  },
  [FactionId.IronLegion]: {
    factionId: FactionId.IronLegion,
    callsignEn: 'IRON REIGN',
    voiceStyle: 'robot',
    gender: 'male',
    ttsVoiceName: 'Fenrir',
    basePitch: 0.88,
    baseRate: 0.97,
    pitchVariance: 0.02,
    useRoboticFx: true,
    useCyberShimmer: false,
  },
  [FactionId.PhantomOrder]: {
    factionId: FactionId.PhantomOrder,
    callsignEn: 'VOID SYNDICATE',
    voiceStyle: 'sweet_female',
    gender: 'female',
    ttsVoiceName: 'Zephyr',
    basePitch: 1.04,
    baseRate: 1.0,
    pitchVariance: 0.03,
    useRoboticFx: false,
    useCyberShimmer: true,
  },
  [FactionId.CrystalSyndicate]: {
    factionId: FactionId.CrystalSyndicate,
    callsignEn: 'TITAN FEDERATION',
    voiceStyle: 'bold_female',
    gender: 'female',
    ttsVoiceName: 'Kore',
    basePitch: 1.0,
    baseRate: 1.04,
    pitchVariance: 0.03,
    useRoboticFx: false,
    useCyberShimmer: false,
  },
};

// Studio loudness balance trim per prebuilt Gemini voice so all 4 factions & narrator sound equal in volume
const VOICE_BALANCE_TRIM: Record<GeminiPrebuiltVoice, number> = {
  Charon: 1.0,
  Puck: 0.98,
  Fenrir: 0.9,
  Kore: 0.94,
  Zephyr: 1.06,
};

export interface ThaiTtsPersonaResolution {
  voiceName: GeminiPrebuiltVoice;
  factionTag: string;
  personalityLabel: string;
  acousticMode: VoiceAcousticMode;
}

export function resolveThaiTtsVoicePersona(
  factionId: FactionId | 'narrator',
  archetype: UnitVoiceArchetype = 'infantry',
  personality?: UnitVoicePersonality | string,
  isCommander = false,
): ThaiTtsPersonaResolution {
  if (factionId === 'narrator') {
    return {
      voiceName: 'Charon',
      factionTag: 'narrator',
      personalityLabel: 'Chronicle Narrator',
      acousticMode: 'human',
    };
  }

  const profile = FACTION_VOICE_PROFILES[factionId];
  const acousticMode = resolveVoiceAcousticMode(factionId, archetype);
  let voiceName: GeminiPrebuiltVoice = profile.ttsVoiceName;

  if (
    factionId === FactionId.NovaAlliance &&
    !isCommander &&
    (archetype === 'aircraft' ||
      personality === 'Stealth Recon' ||
      personality === 'Ace Aviator' ||
      personality === 'Combat Engineer')
  ) {
    voiceName = 'Puck';
  }

  return {
    voiceName,
    factionTag: factionId,
    personalityLabel: personality ?? (isCommander ? 'Battlefield Commander' : 'Tactical Infantry'),
    acousticMode,
  };
}

export interface VoiceSubtitlePayload {
  id: number;
  factionId: FactionId;
  event: VoiceCommandEvent;
  archetype: UnitVoiceArchetype;
  acousticMode: VoiceAcousticMode;
  unitClassId?: UnitClassId;
  category?: UnitDialogueCategory;
  speaker?: string;
  speakerEn?: string;
  line: string;
  lineEn?: string;
  timestampMs: number;
}

export interface VoicePlaybackStatus {
  state: 'idle' | 'loading' | 'speaking';
  factionId?: FactionId | 'narrator';
  unitClassId?: UnitClassId;
  category?: UnitDialogueCategory;
  speaker?: string;
  line?: string;
  sourceTag?: string;
}

export interface TriggerVoiceOptions {
  factionId: FactionId;
  event: VoiceCommandEvent;
  unitClassId?: UnitClassId;
  archetype?: UnitVoiceArchetype;
  unitId?: string;
  force?: boolean;
}

interface QueuedVoiceItem {
  factionId: FactionId;
  ttsFactionOverride?: FactionId | 'narrator';
  event: VoiceCommandEvent;
  ttsEventTag?: string;
  archetype: UnitVoiceArchetype;
  acousticMode: VoiceAcousticMode;
  unitClassId?: UnitClassId;
  category?: UnitDialogueCategory;
  personality?: UnitVoicePersonality | string;
  isCommander?: boolean;
  unitId?: string;
  speaker?: string;
  speakerEn?: string;
  line: string;
  lineEn?: string;
  priority: number;
  skipAcousticCues?: boolean;
  forceThai?: boolean;
  sourceTag?: string;
}

const EVENT_PRIORITY: Record<VoiceCommandEvent, number> = {
  mission_complete: 100,
  unit_destroyed: 92,
  critical_health: 90,
  under_attack: 85,
  ability_activated: 75,
  attack_command: 70,
  retreat: 68,
  move_command: 62,
  hold_position: 60,
  defensive_stance: 60,
  stop_command: 58,
  ability_cooldown: 55,
  unit_selected: 50,
  target_eliminated: 48,
  taking_damage: 45,
};

const EVENT_COOLDOWN_MS: Record<VoiceCommandEvent, number> = {
  unit_selected: 1100,
  move_command: 1200,
  attack_command: 1100,
  stop_command: 1200,
  hold_position: 1200,
  defensive_stance: 1200,
  under_attack: 5200,
  taking_damage: 4200,
  critical_health: 5000,
  target_eliminated: 3400,
  unit_destroyed: 3600,
  retreat: 1500,
  ability_activated: 1400,
  ability_cooldown: 1800,
  mission_complete: 1000,
};

/**
 * Fallback 4 Factions × 15 RTS Voice Command Events (used only when no specific unitClassId is attached).
 * Every unit with a unitClassId reads directly from its own unique 8-category Thai script in unitDialogueDatabase.ts.
 */
export const FACTION_15_EVENT_LINES: Record<
  FactionId,
  Record<VoiceCommandEvent, readonly string[]>
> = {
  [FactionId.NovaAlliance]: {
    unit_selected: ['รับทราบครับ!', 'พร้อมรับคำสั่งครับผู้บัญชาการ!', 'หน่วยพร้อมปฏิบัติการครับ!'],
    move_command: ['กำลังไปครับ!', 'เคลื่อนพลสู่พิกัดทันทีครับ!', 'รับทราบ กำลังรุดหน้าครับ!'],
    attack_command: ['เข้าปะทะ!', 'ล็อกเป้าหมาย ยิงสนับสนุนได้!', 'บุกโจมตีเต็มกำลังครับ!'],
    stop_command: ['หยุดตำแหน่ง!', 'ระงับการเคลื่อนที่ครับ!', 'หยุดประจำที่เรียบร้อยครับ!'],
    hold_position: ['ตรึงแนวรับ!', 'ยึดพื้นที่นี้ไว้ห้ามถอยครับ!', 'ประจำแนวปะทะแน่นหนาครับ!'],
    defensive_stance: ['ตั้งแนวป้องกัน!', 'เปิดโหมดป้องกันแนวรบครับ!', 'เตรียมรับแรงปะทะครับ!'],
    under_attack: ['เราถูกโจมตี!', 'แนวหน้ากำลังถูกข้าศึกยิงถล่มครับ!', 'ขอกำลังเสริม เราถูกปะทะ!'],
    taking_damage: ['เกราะได้รับความเสียหายครับ!', 'ถูกยิงเข้าตัวถัง ยังสู้ต่อได้ครับ!', 'โล่พลังงานกำลังลดลงครับ!'],
    critical_health: ['ยานเสียหายหนัก!', 'โครงสร้างใกล้พังแล้ว ต้องการซ่อมด่วนครับ!', 'พลังชีวิตวิกฤตครับ!'],
    target_eliminated: ['เป้าหมายถูกทำลาย!', 'กำจัดข้าศึกเรียบร้อยครับ!', 'ศัตรูสิ้นสภาพการรบครับ!'],
    unit_destroyed: ['สูญเสียหน่วยรบแนวหน้าครับ!', 'ขาดการติดต่อกับหน่วยปฏิบัติการแล้วครับ!'],
    retreat: ['ถอนกำลังด่วน!', 'กำลังถอยร่นกลับแนวหลังครับ!', 'ถอนตัวออกจากเขตอันตรายครับ!'],
    ability_activated: ['เปิดใช้งานระบบยุทธวิธีแล้วครับ!', 'กำลังปล่อยขีดความสามารถพิเศษครับ!'],
    ability_cooldown: ['ไม่สามารถปฏิบัติการได้!', 'ระบบกำลังรีชาร์จพลังงานครับ!', 'ยังไม่พร้อมใช้งานครับ!'],
    mission_complete: ['ภารกิจเสร็จสมบูรณ์!', 'ยึดครองสมรภูมิเรียบร้อยครับผู้บัญชาการ!'],
  },

  [FactionId.IronLegion]: {
    unit_selected: ['ระบบจักรกลออนไลน์ ยืนยันคำสั่ง', 'แกนประมวลผลพร้อมทำลายล้าง', 'รับสัญญาณบัญชาการแล้ว'],
    move_command: ['กำลังเคลื่อนย้ายพิกัด', 'เดินเครื่องระบบขับเคลื่อนสู่เป้าหมาย', 'รุกคืบตามเส้นทางคำนวณ'],
    attack_command: ['เข้าปะทะ กำจัดให้สิ้นซาก!', 'ล็อกเป้าหมาย เปิดฉากทำลายล้าง!', 'ปลดปล่อยอำนาจการยิงสูงสุด!'],
    stop_command: ['หยุดตำแหน่ง ตัดกำลังขับเคลื่อน', 'ยุติการเคลื่อนที่ทันที'],
    hold_position: ['ตรึงกำลัง ยึดจุดยุทธศาสตร์ถาวร', 'ล็อกข้อต่อเหล็ก ปักหลักต้านทาน'],
    defensive_stance: ['ตั้งแนวป้องกัน เสริมเกราะเหล็กกล้า', 'เข้าสู่โหมดป้อมปราการต้านทาน'],
    under_attack: ['ตรวจพบการโจมตี เราถูกโจมตี!', 'สัญญาณเตือน ข้าศึกกำลังยิงใส่โครงสร้าง!'],
    taking_damage: ['เกราะเหล็กกล้าได้รับความเสียหาย', 'ตรวจพบแรงกระแทกที่ตัวถัง'],
    critical_health: ['คำเตือน ยานเสียหายหนัก!', 'แกนปฏิกรณ์เข้าสู่ภาวะวิกฤต!'],
    target_eliminated: ['เป้าหมายถูกทำลายสมบูรณ์', 'ยืนยันการกำจัดข้าศึก ร้อยเปอร์เซ็นต์'],
    unit_destroyed: ['หน่วยจักรกลสูญสิ้นการเชื่อมต่อ', 'เครื่องจักรสงครามถูกทำลายแล้ว'],
    retreat: ['ถอนกำลังด่วน เพื่อรักษาแกนพลังงาน', 'คำนวณเส้นทางถอนทัพฉุกเฉิน'],
    ability_activated: ['โอเวอร์คล็อกแกนพลังงาน เปิดใช้งานระบบหนัก!', 'ปลดล็อกโหมดทำลายล้างขั้นสุด!'],
    ability_cooldown: ['ไม่สามารถปฏิบัติการได้ ระบบกำลังคูลดาวน์', 'พลังงานไม่เพียงพอ ปฏิเสธคำสั่ง'],
    mission_complete: ['ภารกิจเสร็จสมบูรณ์ ข้าศึกถูกบดขยี้ทั้งหมด', 'จักรวรรดิเหล็กไหลครองชัยชนะเบ็ดเสร็จ'],
  },

  [FactionId.PhantomOrder]: {
    unit_selected: ['รับทราบค่ะ ผู้บัญชาการ', 'พร้อมปฏิบัติการในเงามืดแล้วค่ะ', 'ฟังคำสั่งอยู่ค่ะ'],
    move_command: ['กำลังไปค่ะ', 'เคลื่อนไหวสู่พิกัดอย่างเงียบเชียบค่ะ', 'มุ่งหน้าไปเดี๋ยวนี้ค่ะ'],
    attack_command: ['เข้าปะทะเลยนะคะ!', 'ล็อกเป้าหมายเรียบร้อย เริ่มโจมตีค่ะ!', 'ปล่อยคลื่นพลังงานจู่โจมค่ะ!'],
    stop_command: ['หยุดตำแหน่งเรียบร้อยค่ะ', 'หยุดนิ่งรอคำสั่งต่อไปค่ะ'],
    hold_position: ['ตรึงแนวรับไว้ตรงนี้นะคะ', 'ซุ่มเฝ้าระวังพื้นที่ให้แล้วค่ะ'],
    defensive_stance: ['ตั้งแนวป้องกันเรียบร้อยค่ะ', 'เปิดม่านพลังงานป้องกันตัวค่ะ'],
    under_attack: ['เราถูกโจมตีค่ะ!', 'ศัตรูตรวจพบตำแหน่งแล้ว กำลังถูกยิงค่ะ!'],
    taking_damage: ['เกราะพลังงานสั่นสะเทือนค่ะ', 'ได้รับความเสียหายเล็กน้อย ยังไหวค่ะ'],
    critical_health: ['ยานเสียหายหนักมากค่ะ!', 'โล่กำลังจะแตกแล้ว ช่วยสนับสนุนด่วนค่ะ!'],
    target_eliminated: ['เป้าหมายถูกทำลายแล้วค่ะ', 'จัดการศัตรูเรียบร้อยสวยงามค่ะ'],
    unit_destroyed: ['ขาดสัญญาณจากหน่วยรบในเงามืดแล้วค่ะ', 'สูญเสียหน่วยปฏิบัติการไปแล้วค่ะ'],
    retreat: ['ถอนกำลังด่วนค่ะ!', 'ขอถอยกลับไปตั้งหลักก่อนนะคะ'],
    ability_activated: ['เปิดใช้งานเทคโนโลยีพิเศษแล้วค่ะ!', 'เริ่มระบบพรางตัวและคลื่นควอนตัมค่ะ!'],
    ability_cooldown: ['ไม่สามารถปฏิบัติการได้ค่ะ', 'ระบบกำลังฟื้นฟูพลังงาน รอสักครู่นะคะ'],
    mission_complete: ['ภารกิจเสร็จสมบูรณ์แล้วค่ะ', 'ชัยชนะเป็นของเราทั้งหมดค่ะผู้บัญชาการ'],
  },

  [FactionId.CrystalSyndicate]: {
    unit_selected: ['พร้อมลุยแล้ว ว่ามาเลย!', 'รับทราบ! สั่งมาได้เลยผู้การ!', 'หน่วยพิเศษพร้อมออกศึก!'],
    move_command: ['จัดไป กำลังพุ่งไปเดี๋ยวนี้!', 'รับทราบ เคลื่อนพลเต็มสปีด!', 'กำลังไป อย่ารอช้า!'],
    attack_command: ['เข้าปะทะ ลุยให้แหลก!', 'เล็งเป้าชัดแล้ว ยิงถล่มเลย!', 'บุกทะลวงแนวหน้าไม่มียั้ง!'],
    stop_command: ['หยุดตำแหน่ง เบรกล้อแล้ว!', 'หยุดประจำจุดทันที!'],
    hold_position: ['ตรึงแนวไว้ ไม่มีใครผ่านไปได้แน่!', 'ปักหลักสู้ตรงนี้แหละ!'],
    defensive_stance: ['ตั้งแนวป้องกัน กางโล่เต็มพิกัด!', 'เข้าท่าตั้งรับ พร้อมสวนกลับ!'],
    under_attack: ['เฮ้ย เราถูกโจมตี!', 'ศัตรูเปิดฉากยิงแล้ว ยิงสวนกลับด่วน!'],
    taking_damage: ['โดนยิงเข้าเกราะ แต่แค่นี้จิ๊บจ๊อย!', 'เกราะเป็นรอยนิดหน่อย ลุยต่อได้!'],
    critical_health: ['ยานเสียหายหนักแล้ว!', 'เครื่องจะพังแล้ว ขอทีมซ่อมด่วนเลย!'],
    target_eliminated: ['เป้าหมายถูกทำลาย กระจุยเรียบ!', 'ร่วงไปอีกราย สะใจชะมัด!'],
    unit_destroyed: ['บ้าจริง เสียหน่วยรบไปแล้ว!', 'แนวหน้าหลุดไปหนึ่งหน่วย ล้างแค้นให้ที!'],
    retreat: ['ถอนกำลังด่วน ถอยไปตั้งหลักก่อน!', 'ดึงแนวกลับด่วนเลย!'],
    ability_activated: ['จัดเต็ม เปิดระบบพิเศษลุยเลย!', 'ชาร์จพลังสูงสุด ปล่อยสกิล!'],
    ability_cooldown: ['ไม่สามารถปฏิบัติการได้ ยังไม่พร้อม!', 'รอคูลดาวน์แป๊บเดียว เดี๋ยวจัดให้!'],
    mission_complete: ['ภารกิจเสร็จสมบูรณ์ ปิดจ๊อบอย่างเท่!', 'ชนะขาดลอย เยี่ยมมากทุกคน!'],
  },
};

export function resolveUnitVoiceArchetype(classId?: UnitClassId): UnitVoiceArchetype {
  if (!classId) return 'infantry';
  const audioArch = getUnitAudioArchetype(classId);
  if (audioArch === 'aircraft') return 'aircraft';
  if (audioArch === 'mech') return 'mech';
  if (audioArch === 'vehicle' || audioArch === 'naval') return 'vehicle';
  return 'infantry';
}

export function resolveVoiceAcousticMode(
  factionId: FactionId,
  archetype: UnitVoiceArchetype,
): VoiceAcousticMode {
  if (factionId === FactionId.IronLegion || archetype === 'mech') return 'ai_synth';
  if (archetype === 'aircraft') return 'pilot_radio';
  if (archetype === 'vehicle') return 'radio';
  return 'human';
}

export function mapVoiceEventToDialogueCategory(event: VoiceCommandEvent): UnitDialogueCategory {
  switch (event) {
    case 'unit_selected':
      return 'selection';
    case 'move_command':
      return 'move';
    case 'attack_command':
      return 'attack';
    case 'under_attack':
    case 'taking_damage':
    case 'critical_health':
    case 'unit_destroyed':
      return 'under_attack';
    case 'target_eliminated':
      return 'combat';
    case 'mission_complete':
      return 'victory';
    case 'ability_activated':
      return 'special_ability';
    case 'stop_command':
    case 'hold_position':
    case 'defensive_stance':
    case 'retreat':
    case 'ability_cooldown':
    default:
      return 'acknowledge';
  }
}

/**
 * Measures true active RMS loudness of a decoded AudioBuffer and computes a smooth
 * studio normalization gain so every unit, faction, and narrator voice sits at an
 * identical, comfortable, crystal-clear volume level (never too quiet, never clipping).
 */
export function computeVoiceRmsNormalizationGain(
  audioBuffer: AudioBuffer,
  voiceName: GeminiPrebuiltVoice = 'Charon',
): number {
  const data = audioBuffer.getChannelData(0);
  if (!data || data.length === 0) return 1.0;

  const stride = Math.max(1, Math.floor(data.length / 4000));
  let sumSq = 0;
  let activeCount = 0;
  for (let i = 0; i < data.length; i += stride) {
    const s = data[i];
    if (Math.abs(s) > 0.012) {
      sumSq += s * s;
      activeCount++;
    }
  }
  if (activeCount < 20) return VOICE_BALANCE_TRIM[voiceName] ?? 1.0;

  const rms = Math.sqrt(sumSq / activeCount);
  const targetRms = 0.155;
  const rawGain = targetRms / Math.max(0.03, rms);
  const voiceTrim = VOICE_BALANCE_TRIM[voiceName] ?? 1.0;
  return Math.max(0.65, Math.min(1.65, rawGain * voiceTrim));
}

function splitNarrationIntoChunks(text: string, maxChunkLen = 360): string[] {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (!cleaned) return [];
  if (cleaned.length <= maxChunkLen) return [cleaned];

  const paragraphs = text
    .split(/\n+/)
    .map((p) => p.replace(/\s+/g, ' ').trim())
    .filter(Boolean);

  const chunks: string[] = [];
  for (const para of paragraphs) {
    if (para.length <= maxChunkLen) {
      chunks.push(para);
      continue;
    }
    const sentences = para.split(/(?<=[.!?…。])\s+|\s+(?=[ก-ฮA-Z])/);
    let current = '';
    for (const part of sentences) {
      if (!part) continue;
      if (current.length + part.length + 1 <= maxChunkLen) {
        current = current ? `${current} ${part}` : part;
      } else {
        if (current) chunks.push(current);
        if (part.length <= maxChunkLen) {
          current = part;
        } else {
          for (let i = 0; i < part.length; i += maxChunkLen) {
            chunks.push(part.slice(i, i + maxChunkLen));
          }
          current = '';
        }
      }
    }
    if (current) chunks.push(current);
  }
  return chunks;
}

export class ThaiVoiceActingEngine {
  private voiceVolume = 0.88;
  private masterVolume = 0.85;
  private voiceMuted = false;
  private globalMuted = false;
  private voiceLanguage: 'th' | 'en' = 'th';

  // External clip registry + Decoded AudioBuffer LRU Cache
  private readonly clipRegistry = new Map<string, string>();
  private readonly bufferCache = new Map<string, AudioBuffer>();
  private readonly maxCacheSize = 96;
  private audioCtx: AudioContext | null = null;
  private voiceMasterBus: DynamicsCompressorNode | null = null;
  private voiceMasterGain: GainNode | null = null;
  private activeBufferSource: AudioBufferSourceNode | null = null;
  private activeHtmlAudio: HTMLAudioElement | null = null;
  private activeHtmlAudioUrl: string | null = null;
  private activeAbortController: AbortController | null = null;
  private playbackToken = 0;

  // Voice Queue & Anti-Overlap Tracking
  private readonly voiceQueue: QueuedVoiceItem[] = [];
  private readonly maxQueueSize = 16;
  private readonly lastEventMs = new Map<string, number>();
  private readonly lastLineKey = new Map<string, string>();
  private isSpeaking = false;
  private safetyTimer: ReturnType<typeof setTimeout> | null = null;
  private subtitleSeq = 0;
  private currentStatus: VoicePlaybackStatus = { state: 'idle' };

  private readonly speakingListeners = new Set<(speaking: boolean) => void>();
  private readonly subtitleListeners = new Set<(payload: VoiceSubtitlePayload) => void>();
  private readonly statusListeners = new Set<(status: VoicePlaybackStatus) => void>();

  /** Register optional external WAV / OGG audio clip for any cue key */
  registerVoiceClip(cueKey: string, url: string): void {
    this.clipRegistry.set(cueKey, url);
  }

  getRegisteredClipCount(): number {
    return this.clipRegistry.size;
  }

  getCachedBufferCount(): number {
    return this.bufferCache.size + getCachedThaiTtsCount();
  }

  setMasterVolume(vol: number): void {
    this.masterVolume = Math.max(0, Math.min(1, Number.isFinite(vol) ? vol : 0.85));
    this.syncMasterBusGain();
  }

  setVoiceVolume(vol: number): void {
    this.voiceVolume = Math.max(0, Math.min(1, Number.isFinite(vol) ? vol : 0.88));
    this.syncMasterBusGain();
  }

  getVoiceVolume(): number {
    return this.voiceVolume;
  }

  setVoiceMuted(muted: boolean): void {
    this.voiceMuted = muted;
    if (muted) this.stopCurrentSpeech();
    this.syncMasterBusGain();
  }

  isVoiceMuted(): boolean {
    return this.voiceMuted;
  }

  setGlobalMuted(muted: boolean): void {
    this.globalMuted = muted;
    if (muted) this.stopCurrentSpeech();
    this.syncMasterBusGain();
  }

  setVoiceLanguage(lang: 'th' | 'en'): void {
    this.voiceLanguage = lang;
  }

  getVoiceLanguage(): 'th' | 'en' {
    return this.voiceLanguage;
  }

  getVoiceStatus(): VoicePlaybackStatus {
    return this.currentStatus;
  }

  subscribeSpeaking(cb: (speaking: boolean) => void): () => void {
    this.speakingListeners.add(cb);
    return () => this.speakingListeners.delete(cb);
  }

  subscribeSubtitle(cb: (payload: VoiceSubtitlePayload) => void): () => void {
    this.subtitleListeners.add(cb);
    return () => this.subtitleListeners.delete(cb);
  }

  subscribeVoiceStatus(cb: (status: VoicePlaybackStatus) => void): () => void {
    this.statusListeners.add(cb);
    cb(this.currentStatus);
    return () => this.statusListeners.delete(cb);
  }

  private emitStatus(status: VoicePlaybackStatus): void {
    this.currentStatus = status;
    this.statusListeners.forEach((cb) => cb(status));
  }

  private setSpeakingState(speaking: boolean): void {
    if (this.isSpeaking === speaking) return;
    this.isSpeaking = speaking;
    this.speakingListeners.forEach((cb) => cb(speaking));
    if (!speaking && this.currentStatus.state !== 'idle') {
      this.emitStatus({ state: 'idle' });
    }
  }

  private syncMasterBusGain(): void {
    if (!this.voiceMasterGain || !this.audioCtx) return;
    const eff = this.globalMuted || this.voiceMuted ? 0 : this.masterVolume * this.voiceVolume;
    const now = this.audioCtx.currentTime;
    this.voiceMasterGain.gain.cancelScheduledValues(now);
    this.voiceMasterGain.gain.setTargetAtTime(Math.min(1.05, eff * 0.96), now, 0.02);
  }

  /** Picks a non-repeating fallback Thai line when no unitClassId is specified */
  pickVariation(
    factionId: FactionId,
    event: VoiceCommandEvent,
    archetype: UnitVoiceArchetype,
    unitKey?: string,
  ): string {
    const pool = [...FACTION_15_EVENT_LINES[factionId][event]];
    const memKey = `${factionId}:${event}:${unitKey ?? archetype}`;
    const lastLine = this.lastLineKey.get(memKey);
    const candidates = pool.length > 1 ? pool.filter((l) => l !== lastLine) : pool;
    const chosen = candidates[Math.floor(Math.random() * candidates.length)] ?? pool[0];
    this.lastLineKey.set(memKey, chosen);
    return chosen;
  }

  /**
   * Main RTS Voice Command Trigger:
   * Always prioritizes the unit's authentic Thai dialogue script from unitDialogueDatabase.ts
   * and dubs it via the server-side Thai TTS voice acting system.
   */
  triggerVoice(opts: TriggerVoiceOptions): boolean {
    const archetype = opts.archetype ?? resolveUnitVoiceArchetype(opts.unitClassId);
    const acousticMode = resolveVoiceAcousticMode(opts.factionId, archetype);
    const now = Date.now();
    const cooldownKey = `${opts.factionId}:${opts.event}`;
    const minCd = EVENT_COOLDOWN_MS[opts.event] ?? 1200;

    if (!opts.force) {
      const last = this.lastEventMs.get(cooldownKey) ?? 0;
      if (now - last < minCd) return false;
    }
    this.lastEventMs.set(cooldownKey, now);

    const mappedCategory = mapVoiceEventToDialogueCategory(opts.event);
    let line = this.pickVariation(
      opts.factionId,
      opts.event,
      archetype,
      opts.unitId ?? opts.unitClassId,
    );
    let lineEn: string | undefined;
    let speaker: string | undefined;
    let speakerEn: string | undefined;
    let personality: UnitVoicePersonality | undefined;
    let category: UnitDialogueCategory | undefined;

    if (opts.unitClassId) {
      const profile = getUnitDialogueProfile(opts.unitClassId);
      const uniqueEntry = getUnitDialogueLine(opts.unitClassId, mappedCategory);
      if (profile && uniqueEntry) {
        line = uniqueEntry.thaiText;
        lineEn = uniqueEntry.englishText;
        speaker = `${profile.unitNameTh} [${profile.callsign}]`;
        speakerEn = `${profile.unitNameEn} [${profile.callsign}]`;
        personality = profile.personality;
        category = mappedCategory;
      }
    }

    const priority = EVENT_PRIORITY[opts.event] ?? 50;

    const item: QueuedVoiceItem = {
      factionId: opts.factionId,
      event: opts.event,
      ttsEventTag: category ?? opts.event,
      archetype,
      acousticMode,
      unitClassId: opts.unitClassId,
      category,
      personality,
      unitId: opts.unitId,
      speaker,
      speakerEn,
      line,
      lineEn,
      priority,
    };

    if (opts.force) {
      this.stopCurrentSpeech();
      this.playItem(item);
      return true;
    }

    this.enqueueOrPlay(item);
    return true;
  }

  /** Instant clean audition helper for "ทดลองเสียงพูด" buttons */
  testVoice(
    factionId: FactionId,
    archetype: UnitVoiceArchetype = 'infantry',
    event: VoiceCommandEvent = 'unit_selected',
    unitClassId?: UnitClassId,
  ): boolean {
    if (!unitClassId) {
      return this.triggerCommanderDialogue(factionId, 'game_start', true);
    }
    return this.triggerVoice({
      factionId,
      event,
      archetype,
      unitClassId,
      force: true,
    });
  }

  /** Audition any of the 8 unique per-unit Thai dialogue categories directly from unitDialogueDatabase */
  triggerUnitDialogueCategory(
    factionId: FactionId,
    unitClassId: UnitClassId,
    category: UnitDialogueCategory,
    force = true,
  ): boolean {
    const profile = getUnitDialogueProfile(unitClassId);
    const entry = getUnitDialogueLine(unitClassId, category);
    if (!profile || !entry) return false;

    const archetype = resolveUnitVoiceArchetype(unitClassId);
    const acousticMode = resolveVoiceAcousticMode(factionId, archetype);
    const item: QueuedVoiceItem = {
      factionId,
      event:
        category === 'attack' || category === 'combat'
          ? 'attack_command'
          : category === 'under_attack'
            ? 'under_attack'
            : category === 'move'
              ? 'move_command'
              : category === 'special_ability'
                ? 'ability_activated'
                : category === 'victory'
                  ? 'mission_complete'
                  : 'unit_selected',
      ttsEventTag: category,
      archetype,
      acousticMode,
      unitClassId,
      category,
      personality: profile.personality,
      speaker: `${profile.unitNameTh} [${profile.callsign}]`,
      speakerEn: `${profile.unitNameEn} [${profile.callsign}]`,
      line: entry.thaiText,
      lineEn: entry.englishText,
      priority: entry.voicePriority * 18,
      forceThai: true,
      sourceTag: `unit:${unitClassId}:${category}`,
    };

    if (force) {
      this.stopCurrentSpeech();
      this.playItem(item);
      return true;
    }
    this.enqueueOrPlay(item);
    return true;
  }

  /** Sequentially plays all 8 Thai dialogue lines of a specific unit for full dossier audition */
  playAllUnitDialogues(factionId: FactionId, unitClassId: UnitClassId): boolean {
    const profile = getUnitDialogueProfile(unitClassId);
    if (!profile) return false;

    this.stopCurrentSpeech();

    const archetype = resolveUnitVoiceArchetype(unitClassId);
    const acousticMode = resolveVoiceAcousticMode(factionId, archetype);
    const items: QueuedVoiceItem[] = ALL_DIALOGUE_CATEGORIES.map((category, idx) => {
      const entry = profile.lines[category];
      return {
        factionId,
        event:
          category === 'attack' || category === 'combat'
            ? 'attack_command'
            : category === 'under_attack'
              ? 'under_attack'
              : category === 'move'
                ? 'move_command'
                : category === 'special_ability'
                  ? 'ability_activated'
                  : category === 'victory'
                    ? 'mission_complete'
                    : 'unit_selected',
        ttsEventTag: category,
        archetype,
        acousticMode,
        unitClassId,
        category,
        personality: profile.personality,
        speaker: `${profile.unitNameTh} [${profile.callsign}]`,
        speakerEn: `${profile.unitNameEn} [${profile.callsign}]`,
        line: entry.thaiText,
        lineEn: entry.englishText,
        priority: 100 - idx,
        forceThai: true,
        sourceTag: `unit_all:${unitClassId}`,
      };
    });

    const first = items.shift();
    if (!first) return false;
    this.voiceQueue.push(...items);
    this.playItem(first);
    return true;
  }

  /** Broadcasts one of the 4 Canonical Faction Commanders for major strategic battlefield events */
  triggerCommanderDialogue(
    factionId: FactionId,
    event: CommanderDialogueEvent,
    force = false,
  ): boolean {
    const pack = COMMANDER_DIALOGUES[factionId];
    const lineData = pack?.events[event];
    if (!pack || !lineData) return false;

    const now = Date.now();
    const cdKey = `cmd:${factionId}:${event}`;
    if (!force) {
      const last = this.lastEventMs.get(cdKey) ?? 0;
      if (now - last < 4500) return false;
    }
    this.lastEventMs.set(cdKey, now);

    const item: QueuedVoiceItem = {
      factionId,
      event: event === 'victory' || event === 'defeat' ? 'mission_complete' : 'ability_activated',
      ttsEventTag: event,
      archetype: 'infantry',
      acousticMode: factionId === FactionId.IronLegion ? 'ai_synth' : 'radio',
      personality: 'Battlefield Commander',
      isCommander: true,
      speaker: `${pack.commanderNameTh} · ${pack.factionNameEn}`,
      speakerEn: `${pack.commanderNameEn} · ${pack.factionNameEn}`,
      line: lineData.thaiText,
      lineEn: lineData.englishText,
      priority: 85 + lineData.priority * 3,
      sourceTag: `cmd:${factionId}:${event}`,
    };

    if (force) {
      this.stopCurrentSpeech();
      this.playItem(item);
      return true;
    }
    this.enqueueOrPlay(item);
    return true;
  }

  /** Announces Military Honor Medal awards in Thai over tactical comms */
  announceMilitaryHonor(
    factionId: FactionId,
    medalNameTh: string,
    medalNameEn: string,
    unitNameTh: string,
    unitClassId?: UnitClassId,
  ): boolean {
    const pack = COMMANDER_DIALOGUES[factionId];
    const item: QueuedVoiceItem = {
      factionId,
      event: 'mission_complete',
      ttsEventTag: 'victory',
      archetype: unitClassId ? resolveUnitVoiceArchetype(unitClassId) : 'infantry',
      acousticMode: 'radio',
      unitClassId,
      personality: 'Battlefield Commander',
      isCommander: true,
      speaker: `ประกาศเกียรติยศ · ${pack.commanderNameTh}`,
      speakerEn: `Military Honor · ${pack.commanderNameEn}`,
      line: `ขอเชิดชูเกียรติยศ! ${unitNameTh} ได้รับพระราชทานเหรียญตรา ${medalNameTh} จากผลงานยอดเยี่ยมในสมรภูมิ!`,
      lineEn: `Military honor awarded! ${unitNameTh} has earned the ${medalNameEn} for battlefield valor!`,
      priority: 108,
      forceThai: true,
      sourceTag: `honor:${medalNameTh}`,
    };
    this.enqueueOrPlay(item);
    return true;
  }

  /**
   * Speaks any tactical battlefield announcement, system briefing, unit lore,
   * technology explanation, or medal description in clear, balanced Thai voice acting.
   */
  speakThaiBriefing(opts: {
    text: string;
    factionId?: FactionId | 'narrator';
    speaker?: string;
    sourceTag?: string;
    force?: boolean;
    cooldownKey?: string;
    cooldownMs?: number;
    useRadioFx?: boolean;
  }): boolean {
    const clean = opts.text.replace(/\s+/g, ' ').trim();
    if (!clean) return false;

    if (!opts.force && opts.cooldownKey) {
      const now = Date.now();
      const last = this.lastEventMs.get(opts.cooldownKey) ?? 0;
      if (now - last < (opts.cooldownMs ?? 5500)) return false;
      this.lastEventMs.set(opts.cooldownKey, now);
    }

    const chunks = splitNarrationIntoChunks(clean, 360);
    if (chunks.length === 0) return false;

    const targetFaction: FactionId =
      opts.factionId && opts.factionId !== 'narrator'
        ? opts.factionId
        : FactionId.NovaAlliance;
    const isNarrator = !opts.factionId || opts.factionId === 'narrator';

    const items: QueuedVoiceItem[] = chunks.map((chunk, idx) => ({
      factionId: targetFaction,
      ttsFactionOverride: isNarrator ? 'narrator' : targetFaction,
      event: 'ability_activated',
      ttsEventTag: opts.useRadioFx ? 'ability_activated' : 'narration',
      archetype: 'infantry',
      acousticMode: opts.useRadioFx ? 'radio' : 'human',
      personality: isNarrator ? 'Chronicle Narrator' : 'Battlefield Commander',
      isCommander: !isNarrator,
      speaker: opts.speaker ?? 'ศูนย์บัญชาการยุทธวิธี',
      line: chunk,
      priority: 95 - idx,
      skipAcousticCues: !opts.useRadioFx,
      forceThai: true,
      sourceTag: opts.sourceTag,
    }));

    if (opts.force) {
      this.stopCurrentSpeech();
      const first = items.shift();
      if (!first) return false;
      this.voiceQueue.push(...items);
      this.playItem(first);
      return true;
    }

    const first = items[0];
    if (first) this.enqueueOrPlay(first);
    return true;
  }

  /**
   * Narrates long-form Thai chronicle text (World Chronicle & 60 Faction Chapters)
   * using the real Thai TTS narrator voice with background prefetching for gapless flow.
   */
  speakThaiNarration(opts: {
    text: string;
    factionId?: FactionId | 'narrator';
    speaker?: string;
    sourceTag?: string;
  }): boolean {
    return this.speakThaiBriefing({
      text: opts.text,
      factionId: opts.factionId ?? 'narrator',
      speaker: opts.speaker ?? 'ผู้บรรยายพงศาวดารโลก',
      sourceTag: opts.sourceTag ?? 'chronicle',
      force: true,
      useRadioFx: false,
    });
  }

  private enqueueOrPlay(item: QueuedVoiceItem): void {
    if (this.isSpeaking || this.currentStatus.state === 'loading') {
      if (this.voiceQueue.length >= this.maxQueueSize) {
        let minIdx = 0;
        for (let i = 1; i < this.voiceQueue.length; i++) {
          if (this.voiceQueue[i].priority < this.voiceQueue[minIdx].priority) {
            minIdx = i;
          }
        }
        if (item.priority > this.voiceQueue[minIdx].priority) {
          this.voiceQueue[minIdx] = item;
        }
      } else {
        this.voiceQueue.push(item);
      }
      this.voiceQueue.sort((a, b) => b.priority - a.priority);
      return;
    }
    this.playItem(item);
  }

  stopCurrentSpeech(): void {
    this.voiceQueue.length = 0;
    this.playbackToken++;
    if (this.activeAbortController) {
      this.activeAbortController.abort();
      this.activeAbortController = null;
    }
    if (this.safetyTimer !== null) {
      clearTimeout(this.safetyTimer);
      this.safetyTimer = null;
    }
    if (this.activeBufferSource) {
      try {
        this.activeBufferSource.onended = null;
        this.activeBufferSource.stop();
        this.activeBufferSource.disconnect();
      } catch {
        // Already stopped
      }
      this.activeBufferSource = null;
    }
    if (this.activeHtmlAudio) {
      try {
        this.activeHtmlAudio.onended = null;
        this.activeHtmlAudio.onerror = null;
        this.activeHtmlAudio.pause();
        this.activeHtmlAudio.src = '';
      } catch {
        // Ignore
      }
      this.activeHtmlAudio = null;
    }
    if (this.activeHtmlAudioUrl) {
      try {
        URL.revokeObjectURL(this.activeHtmlAudioUrl);
      } catch {
        // Ignore
      }
      this.activeHtmlAudioUrl = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore
      }
    }
    this.setSpeakingState(false);
    this.emitStatus({ state: 'idle' });
  }

  dispose(): void {
    this.stopCurrentSpeech();
    this.bufferCache.clear();
    if (this.audioCtx) {
      this.audioCtx.close().catch(() => {});
      this.audioCtx = null;
      this.voiceMasterBus = null;
      this.voiceMasterGain = null;
    }
  }

  private playItem(item: QueuedVoiceItem): void {
    const payload: VoiceSubtitlePayload = {
      id: ++this.subtitleSeq,
      factionId: item.factionId,
      event: item.event,
      archetype: item.archetype,
      acousticMode: item.acousticMode,
      unitClassId: item.unitClassId,
      category: item.category,
      speaker: item.speaker,
      speakerEn: item.speakerEn,
      line: item.line,
      lineEn: item.lineEn,
      timestampMs: Date.now(),
    };
    this.subtitleListeners.forEach((cb) => cb(payload));

    const effectiveVol =
      this.globalMuted || this.voiceMuted ? 0 : this.masterVolume * this.voiceVolume;

    // Headless test environment or muted: pulse speaking cleanly synchronously
    if (typeof window === 'undefined' || effectiveVol <= 0.01) {
      this.setSpeakingState(true);
      this.setSpeakingState(false);
      return;
    }

    // Pre-warm the next queued chunk silently in parallel for gapless multi-line narration
    this.prefetchNextQueuedItem();

    // Check external WAV / OGG clip registry first if explicitly registered
    const clipKey =
      (item.unitClassId && this.clipRegistry.has(`${item.unitClassId}:${item.event}`)
        ? `${item.unitClassId}:${item.event}`
        : undefined) ??
      (this.clipRegistry.has(`${item.factionId}:${item.event}`)
        ? `${item.factionId}:${item.event}`
        : undefined) ??
      (this.clipRegistry.has(`${item.archetype}:${item.event}`)
        ? `${item.archetype}:${item.event}`
        : undefined);

    if (clipKey) {
      const clipUrl = this.clipRegistry.get(clipKey)!;
      void this.playExternalAudioClip(clipKey, clipUrl, item, effectiveVol);
      return;
    }

    // Primary playback: Real Server-Side Thai Voice Dubbing (Gemini 3.8 Flash Lite TTS)
    void this.playRealThaiTts(item, effectiveVol);
  }

  private prefetchNextQueuedItem(): void {
    const next = this.voiceQueue[0];
    if (!next) return;
    const useEnglish = !next.forceThai && this.voiceLanguage === 'en' && Boolean(next.lineEn);
    const spokenText = useEnglish ? (next.lineEn ?? next.line) : next.line;
    const ttsFaction = next.ttsFactionOverride ?? next.factionId;
    const persona = resolveThaiTtsVoicePersona(
      ttsFaction,
      next.archetype,
      next.personality,
      next.isCommander,
    );
    prefetchThaiTtsWav({
      text: spokenText,
      factionId: ttsFaction,
      archetype: next.archetype,
      personality: persona.personalityLabel,
      event: next.ttsEventTag ?? next.event,
      voiceName: persona.voiceName,
      isCommander: next.isCommander,
      language: useEnglish ? 'en' : 'th',
    });
  }

  private ensureAudioContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.audioCtx) {
      this.audioCtx = new AudioCtx();
      // Studio Mastering Bus: DynamicsCompressor + Master Gain keeps all Thai voices evenly balanced & clip-free
      const comp = this.audioCtx.createDynamicsCompressor();
      comp.threshold.value = -15;
      comp.knee.value = 14;
      comp.ratio.value = 3.8;
      comp.attack.value = 0.005;
      comp.release.value = 0.14;

      const outGain = this.audioCtx.createGain();
      const eff = this.globalMuted || this.voiceMuted ? 0 : this.masterVolume * this.voiceVolume;
      outGain.gain.value = Math.min(1.05, eff * 0.96);

      comp.connect(outGain).connect(this.audioCtx.destination);
      this.voiceMasterBus = comp;
      this.voiceMasterGain = outGain;
    }
    if (this.audioCtx.state === 'suspended') {
      this.audioCtx.resume().catch(() => {});
    }
    this.syncMasterBusGain();
    return this.audioCtx;
  }

  private async playRealThaiTts(item: QueuedVoiceItem, volume: number): Promise<void> {
    const myToken = ++this.playbackToken;
    const controller = new AbortController();
    this.activeAbortController = controller;

    const useEnglish = !item.forceThai && this.voiceLanguage === 'en' && Boolean(item.lineEn);
    const spokenText = useEnglish ? (item.lineEn ?? item.line) : item.line;
    const ttsFaction = item.ttsFactionOverride ?? item.factionId;
    const persona = resolveThaiTtsVoicePersona(
      ttsFaction,
      item.archetype,
      item.personality,
      item.isCommander,
    );

    this.emitStatus({
      state: 'loading',
      factionId: ttsFaction,
      unitClassId: item.unitClassId,
      category: item.category,
      speaker: item.speaker,
      line: spokenText,
      sourceTag: item.sourceTag,
    });

    try {
      const wavArrayBuffer = await fetchThaiTtsWav(
        {
          text: spokenText,
          factionId: ttsFaction,
          archetype: item.archetype,
          personality: persona.personalityLabel,
          event: item.ttsEventTag ?? item.event,
          voiceName: persona.voiceName,
          isCommander: item.isCommander,
          language: useEnglish ? 'en' : 'th',
        },
        controller.signal,
      );

      if (myToken !== this.playbackToken) return;
      this.activeAbortController = null;

      await this.playDecodedWavBuffer(
        wavArrayBuffer,
        item,
        volume,
        myToken,
        spokenText,
        ttsFaction,
        persona.voiceName,
      );
    } catch (err) {
      if (myToken !== this.playbackToken) return;
      if (err instanceof DOMException && err.name === 'AbortError') return;
      this.activeAbortController = null;
      // Seamless Thai voice continuity fallback so zero lines ever fail silently during TTS rate limits
      const startedFallback = this.playThaiSpeechFallback(
        item,
        spokenText,
        useEnglish,
        ttsFaction,
        volume,
        myToken,
      );
      if (!startedFallback) {
        console.warn('[ThaiVoiceActingEngine] Thai TTS unavailable and no browser voice fallback:', err);
        this.finishCurrentAndDrain();
      }
    }
  }

  private sanitizeFallbackSpeechText(raw: string, useEnglish: boolean): string {
    let clean = raw
      .replace(/\[[^\]]{1,32}\]/g, ' ')
      .replace(/[*_`~#<>]/g, ' ')
      .replace(/[—–·|•]+/g, ', ')
      .replace(/\s*\/\s*/g, useEnglish ? ' / ' : ' และ ')
      .replace(/["""''()]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (!clean) clean = raw.trim();
    return clean;
  }

  private playThaiSpeechFallback(
    item: QueuedVoiceItem,
    spokenText: string,
    useEnglish: boolean,
    ttsFaction: FactionId | 'narrator',
    volume: number,
    myToken: number,
  ): boolean {
    if (
      typeof window === 'undefined' ||
      !('speechSynthesis' in window) ||
      typeof SpeechSynthesisUtterance === 'undefined'
    ) {
      return false;
    }

    const synth = window.speechSynthesis;
    const cleanText = this.sanitizeFallbackSpeechText(spokenText, useEnglish);
    if (!cleanText) return false;

    try {
      synth.cancel();
      const utterance = new SpeechSynthesisUtterance(cleanText);
      const targetLang = useEnglish ? 'en' : 'th';
      utterance.lang = useEnglish ? 'en-US' : 'th-TH';

      const voices = synth.getVoices();
      const matchingVoices = voices.filter((v) =>
        v.lang.toLowerCase().startsWith(targetLang),
      );
      const preferredVoice =
        matchingVoices.find((v) => /google|premwadee|niwat|kanya|narisa|natural|neural/i.test(v.name)) ??
        matchingVoices[0];
      if (preferredVoice) {
        utterance.voice = preferredVoice;
      }

      // Balanced faction vocal profile (clear, grounded, never cartoonish)
      if (ttsFaction === 'narrator') {
        utterance.rate = 0.96;
        utterance.pitch = 0.94;
      } else if (ttsFaction === FactionId.IronLegion) {
        utterance.rate = 0.94;
        utterance.pitch = 0.84;
      } else if (ttsFaction === FactionId.PhantomOrder) {
        utterance.rate = 1.02;
        utterance.pitch = 1.08;
      } else if (ttsFaction === FactionId.CrystalSyndicate) {
        utterance.rate = 1.0;
        utterance.pitch = 1.04;
      } else {
        utterance.rate = 1.01;
        utterance.pitch = 0.98;
      }
      utterance.volume = Math.max(0.05, Math.min(0.95, volume * 0.9));

      const estimatedMs = Math.max(3500, Math.min(24000, cleanText.length * 105 + 2200));
      let settled = false;
      const done = () => {
        if (settled) return;
        settled = true;
        if (this.safetyTimer !== null) {
          clearTimeout(this.safetyTimer);
          this.safetyTimer = null;
        }
        if (myToken !== this.playbackToken) return;
        this.finishCurrentAndDrain();
      };

      utterance.onstart = () => {
        if (myToken !== this.playbackToken) return;
        this.setSpeakingState(true);
        this.emitStatus({
          state: 'speaking',
          factionId: ttsFaction,
          unitClassId: item.unitClassId,
          category: item.category,
          speaker: item.speaker,
          line: spokenText,
          sourceTag: item.sourceTag,
        });
      };
      utterance.onend = done;
      utterance.onerror = done;

      this.setSpeakingState(true);
      this.emitStatus({
        state: 'speaking',
        factionId: ttsFaction,
        unitClassId: item.unitClassId,
        category: item.category,
        speaker: item.speaker,
        line: spokenText,
        sourceTag: item.sourceTag,
      });

      this.safetyTimer = setTimeout(() => {
        try {
          synth.cancel();
        } catch {
          // Ignore
        }
        done();
      }, estimatedMs);

      synth.speak(utterance);
      return true;
    } catch {
      return false;
    }
  }

  private async playDecodedWavBuffer(
    wavArrayBuffer: ArrayBuffer,
    item: QueuedVoiceItem,
    volume: number,
    myToken: number,
    spokenText: string,
    ttsFaction: FactionId | 'narrator',
    voiceName: GeminiPrebuiltVoice,
  ): Promise<void> {
    const ctx = this.ensureAudioContext();

    if (ctx && this.voiceMasterBus) {
      try {
        if (ctx.state === 'suspended') {
          await ctx.resume().catch(() => {});
        }
        const audioBuffer = await ctx.decodeAudioData(wavArrayBuffer.slice(0));
        if (myToken !== this.playbackToken) return;

        const source = ctx.createBufferSource();
        source.buffer = audioBuffer;

        // Per-clip RMS loudness normalization + per-voice studio trim
        const normGain = computeVoiceRmsNormalizationGain(audioBuffer, voiceName);
        const clipGain = ctx.createGain();
        clipGain.gain.value = normGain;

        const busTarget = this.voiceMasterBus;

        // Subtle, balanced military acoustic shaping that preserves 100% Thai clarity
        if (item.skipAcousticCues || item.acousticMode === 'human') {
          const hp = ctx.createBiquadFilter();
          hp.type = 'highpass';
          hp.frequency.value = 85;
          const presence = ctx.createBiquadFilter();
          presence.type = 'peaking';
          presence.frequency.value = 2700;
          presence.Q.value = 0.9;
          presence.gain.value = 1.6;
          source.connect(hp).connect(presence).connect(clipGain).connect(busTarget);
        } else if (item.acousticMode === 'radio' || item.acousticMode === 'pilot_radio') {
          const hp = ctx.createBiquadFilter();
          hp.type = 'highpass';
          hp.frequency.value = item.acousticMode === 'pilot_radio' ? 240 : 185;
          const lp = ctx.createBiquadFilter();
          lp.type = 'lowpass';
          lp.frequency.value = item.acousticMode === 'pilot_radio' ? 5200 : 4800;
          const presence = ctx.createBiquadFilter();
          presence.type = 'peaking';
          presence.frequency.value = item.acousticMode === 'pilot_radio' ? 2350 : 1950;
          presence.Q.value = 1.1;
          presence.gain.value = 2.0;
          source.connect(hp).connect(lp).connect(presence).connect(clipGain).connect(busTarget);
        } else if (item.acousticMode === 'ai_synth') {
          const hp = ctx.createBiquadFilter();
          hp.type = 'highpass';
          hp.frequency.value = 75;
          const low = ctx.createBiquadFilter();
          low.type = 'lowshelf';
          low.frequency.value = 185;
          low.gain.value = 2.5;
          const mid = ctx.createBiquadFilter();
          mid.type = 'peaking';
          mid.frequency.value = 2100;
          mid.Q.value = 1.0;
          mid.gain.value = 1.8;

          const delay = ctx.createDelay(0.04);
          delay.delayTime.value = 0.009;
          const wetGain = ctx.createGain();
          wetGain.gain.value = 0.09;

          source.playbackRate.value = 0.97;
          source.connect(hp).connect(low).connect(mid);
          mid.connect(clipGain);
          mid.connect(delay).connect(wetGain).connect(clipGain);
          clipGain.connect(busTarget);
        }

        this.activeBufferSource = source;
        this.setSpeakingState(true);
        this.emitStatus({
          state: 'speaking',
          factionId: ttsFaction,
          unitClassId: item.unitClassId,
          category: item.category,
          speaker: item.speaker,
          line: spokenText,
          sourceTag: item.sourceTag,
        });

        if (!item.skipAcousticCues) {
          this.playAcousticCue(item.acousticMode, item.factionId, volume, 'start');
        }

        const expectedMs = Math.max(
          2500,
          Math.ceil((audioBuffer.duration / source.playbackRate.value) * 1000) + 1200,
        );
        let finished = false;
        const complete = () => {
          if (finished || myToken !== this.playbackToken) return;
          finished = true;
          if (this.safetyTimer !== null) {
            clearTimeout(this.safetyTimer);
            this.safetyTimer = null;
          }
          if (this.activeBufferSource === source) {
            this.activeBufferSource = null;
          }
          if (!item.skipAcousticCues) {
            this.playAcousticCue(item.acousticMode, item.factionId, volume, 'end');
          }
          this.finishCurrentAndDrain();
        };

        this.safetyTimer = setTimeout(complete, expectedMs);
        source.onended = complete;
        source.start(0);
        return;
      } catch {
        // Fall through to HTMLAudioElement Blob playback if Web Audio decoding fails
      }
    }

    await this.playWavViaHtmlAudio(wavArrayBuffer, item, volume, myToken, spokenText, ttsFaction);
  }

  private async playWavViaHtmlAudio(
    wavArrayBuffer: ArrayBuffer,
    item: QueuedVoiceItem,
    volume: number,
    myToken: number,
    spokenText: string,
    ttsFaction: FactionId | 'narrator',
  ): Promise<void> {
    if (myToken !== this.playbackToken) return;
    const blob = new Blob([wavArrayBuffer], { type: 'audio/wav' });
    const url = URL.createObjectURL(blob);
    const audio = new Audio(url);
    audio.volume = Math.max(0.05, Math.min(0.95, volume * 0.92));
    this.activeHtmlAudio = audio;
    this.activeHtmlAudioUrl = url;

    this.setSpeakingState(true);
    this.emitStatus({
      state: 'speaking',
      factionId: ttsFaction,
      unitClassId: item.unitClassId,
      category: item.category,
      speaker: item.speaker,
      line: spokenText,
      sourceTag: item.sourceTag,
    });

    let settled = false;
    const complete = () => {
      if (settled || myToken !== this.playbackToken) return;
      settled = true;
      if (this.safetyTimer !== null) {
        clearTimeout(this.safetyTimer);
        this.safetyTimer = null;
      }
      if (this.activeHtmlAudio === audio) {
        this.activeHtmlAudio = null;
      }
      if (this.activeHtmlAudioUrl === url) {
        URL.revokeObjectURL(url);
        this.activeHtmlAudioUrl = null;
      }
      this.finishCurrentAndDrain();
    };

    audio.onended = complete;
    audio.onerror = complete;
    this.safetyTimer = setTimeout(complete, 25000);

    try {
      await audio.play();
    } catch {
      complete();
    }
  }

  /** Lazy-load & LRU cache explicitly registered WAV/OGG voice clip; auto-removes broken clips and falls back to live Thai TTS */
  private async playExternalAudioClip(
    clipKey: string,
    url: string,
    item: QueuedVoiceItem,
    volume: number,
  ): Promise<void> {
    const myToken = ++this.playbackToken;
    const ctx = this.ensureAudioContext();
    if (!ctx || !this.voiceMasterBus) {
      void this.playRealThaiTts(item, volume);
      return;
    }
    try {
      let buffer = this.bufferCache.get(url);
      if (!buffer) {
        const res = await fetch(url);
        if (!res.ok) throw new Error('clip_load_failed');
        const arr = await res.arrayBuffer();
        buffer = await ctx.decodeAudioData(arr);
        if (this.bufferCache.size >= this.maxCacheSize) {
          const oldest = this.bufferCache.keys().next().value;
          if (oldest) this.bufferCache.delete(oldest);
        }
        this.bufferCache.set(url, buffer);
      }

      if (myToken !== this.playbackToken) return;

      const source = ctx.createBufferSource();
      source.buffer = buffer;

      const gain = ctx.createGain();
      gain.gain.value = computeVoiceRmsNormalizationGain(buffer);
      source.connect(gain).connect(this.voiceMasterBus);

      this.activeBufferSource = source;
      this.setSpeakingState(true);
      this.playAcousticCue(item.acousticMode, item.factionId, volume, 'start');
      source.onended = () => {
        if (myToken !== this.playbackToken) return;
        if (this.activeBufferSource === source) {
          this.activeBufferSource = null;
        }
        this.playAcousticCue(item.acousticMode, item.factionId, volume, 'end');
        this.finishCurrentAndDrain();
      };
      source.start();
    } catch {
      // Remove unusable external clip so future triggers synthesize clean Thai TTS directly
      this.clipRegistry.delete(clipKey);
      this.bufferCache.delete(url);
      void this.playRealThaiTts(item, volume);
    }
  }

  private finishCurrentAndDrain(): void {
    const next = this.voiceQueue.shift();
    if (next) {
      // Keep speaking state smoothly active across multi-chunk narration without idle flicker
      this.playItem(next);
      return;
    }
    this.setSpeakingState(false);
    this.emitStatus({ state: 'idle' });
  }

  /**
   * Subtle, balanced Web Audio military comms foley around unit voice lines.
   */
  private playAcousticCue(
    mode: VoiceAcousticMode,
    factionId: FactionId,
    volume: number,
    phase: 'start' | 'end',
  ): void {
    const ctx = this.ensureAudioContext();
    if (!ctx || ctx.state !== 'running') return;

    const now = ctx.currentTime;
    const gainLevel = Math.min(0.085, volume * 0.075);
    const profile = FACTION_VOICE_PROFILES[factionId];

    if (mode === 'radio' || mode === 'pilot_radio') {
      const dur = phase === 'start' ? 0.05 : 0.038;
      const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * dur));
      const buf = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < sampleCount; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / sampleCount);
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buf;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = mode === 'pilot_radio' ? 2100 : 1350;
      filter.Q.value = 2.4;

      const g = ctx.createGain();
      g.gain.setValueAtTime(gainLevel * 0.7, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + dur);
      noise.connect(filter).connect(g).connect(ctx.destination);
      noise.start(now);

      if (mode === 'pilot_radio' && phase === 'start') {
        const osc = ctx.createOscillator();
        const og = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1480, now);
        osc.frequency.exponentialRampToValueAtTime(2200, now + 0.05);
        og.gain.setValueAtTime(gainLevel * 0.35, now);
        og.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
        osc.connect(og).connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.065);
      }
      return;
    }

    if (mode === 'ai_synth') {
      const osc = ctx.createOscillator();
      const mod = ctx.createOscillator();
      const modGain = ctx.createGain();
      const g = ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(phase === 'start' ? 128 : 96, now);
      osc.frequency.exponentialRampToValueAtTime(phase === 'start' ? 86 : 64, now + 0.075);

      mod.type = 'square';
      mod.frequency.value = 32;
      modGain.gain.value = 30;
      mod.connect(modGain).connect(osc.frequency);

      g.gain.setValueAtTime(gainLevel * 0.45, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.085);

      osc.connect(g).connect(ctx.destination);
      osc.start(now);
      mod.start(now);
      osc.stop(now + 0.09);
      mod.stop(now + 0.09);
      return;
    }

    if (phase === 'start' && profile.useCyberShimmer) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(980, now);
      osc.frequency.exponentialRampToValueAtTime(1320, now + 0.065);
      g.gain.setValueAtTime(gainLevel * 0.3, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
      osc.connect(g).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.08);
    }
  }
}

export const thaiVoiceEngine = new ThaiVoiceActingEngine();
