import { BuildingTypeId } from './buildingTemplates';
import { FactionId } from './factions';
import { UNIT_TEMPLATES, UnitCategory } from './unitTemplates';
import {
  AiDifficulty,
  MatchOutcome,
  PLAYER_TEAM,
  VeterancyRank,
  type SimulationEvent,
} from '../simulation/types';

export type MedalTier = 'bronze' | 'silver' | 'gold' | 'platinum';

/**
 * 10 AAA Honor & Achievement Categories (5 medals each = 50 unique medals).
 */
export type AchievementCategory =
  | 'combat'
  | 'strategic_command'
  | 'economy'
  | 'technology'
  | 'nuclear'
  | 'defense'
  | 'exploration'
  | 'campaign'
  | 'multiplayer'
  | 'legendary';

export type MedalEmblemKind =
  | 'first_blood'
  | 'kill_streak'
  | 'ace_destroyer'
  | 'tank_buster'
  | 'sky_hunter'
  | 'naval_dominance'
  | 'mech_slayer'
  | 'siege_breaker'
  | 'base_demolisher'
  | 'wall_breacher'
  | 'master_architect'
  | 'army_commander'
  | 'crystal_tycoon'
  | 'tech_pioneer'
  | 'tactical_genius'
  | 'battle_hardened'
  | 'living_legend'
  | 'nuclear_sovereign'
  | 'first_victory'
  | 'grand_marshal';

export type MedalFactionAffinity = FactionId | 'ALL_FACTIONS';

export interface MedalModelSurfaceSpec {
  meshProfile: string;
  reliefDetailTh: string;
  finishSpec: string;
  engravingCode: string;
}

export interface AchievementDefinition {
  /** Stable AAA catalog ID: MEDAL_01 .. MEDAL_50 */
  medalId: string;
  /** Stable gameplay unlock key (preserves all 20 legacy save keys) */
  id: string;
  titleTh: string;
  titleEn: string;
  /** Canonical DisplayName alias */
  displayName: string;
  descriptionTh: string;
  /** Canonical Description alias */
  description: string;
  tier: MedalTier;
  /** Canonical MaterialTier alias */
  materialTier: MedalTier;
  category: AchievementCategory;
  factionId: MedalFactionAffinity;
  centralIcon: string;
  architecturalDesign: string;
  frontModel: MedalModelSurfaceSpec;
  sideModel: MedalModelSurfaceSpec;
  backModel: MedalModelSurfaceSpec;
  emblem: MedalEmblemKind;
  target: number;
  points: number;
  statKey: keyof CareerCombatStats;
  /** Optional unit label for progress bar display */
  unitLabelTh?: string;
}

export interface CareerCombatStats {
  totalKills: number;
  bestKillStreak: number;
  vehiclesDestroyed: number;
  aircraftDestroyed: number;
  navalDestroyed: number;
  mechsDestroyed: number;
  buildingsDestroyed: number;
  commandCoresDestroyed: number;
  wallsDestroyed: number;
  buildingsConstructed: number;
  unitsTrained: number;
  crystalsHarvested: number;
  techsCompleted: number;
  abilitiesCast: number;
  veteranPromotions: number;
  heroicPromotions: number;
  nukesLaunched: number;
  victories: number;
  factionsWonCount: number;
  // Extended AAA 10-Category Career Metrics (real simulation events only)
  defenseStructuresBuilt: number;
  baseDefenseKills: number;
  structuresRepaired: number;
  maxFogExploredPct: number;
  reconOperations: number;
  campaignVictories: number;
  multiTeamMatchesPlayed: number;
  alliedVictories: number;
  eightTeamVictories: number;
  grandWarRoomMatches: number;
  multiTeamVictories: number;
  supremeAiVictories: number;
  medalsUnlockedTotal: number;
}

export interface AchievementEventContext {
  playerFactionId?: FactionId;
  teamCount?: number;
  hasAllies?: boolean;
  isCampaign?: boolean;
  difficulty?: AiDifficulty;
  fogExploredPct?: number;
  nearPlayerBase?: boolean;
}

export interface AchievementUnlockRecord {
  id: string;
  unlockedAt: number;
}

export interface AchievementToastPayload {
  toastId: string;
  definition: AchievementDefinition;
  unlockedAt: number;
}

export interface AchievementsSnapshot {
  stats: CareerCombatStats;
  unlocked: Record<string, AchievementUnlockRecord>;
  factionsWon: FactionId[];
  unlockedCount: number;
  totalCount: number;
  totalPoints: number;
  maxPoints: number;
  commanderRankTh: string;
  commanderRankEn: string;
}

export const ACHIEVEMENT_CATEGORIES: ReadonlyArray<{
  id: 'all' | AchievementCategory;
  labelTh: string;
  labelEn: string;
  rangeLabel: string;
}> = [
  { id: 'all', labelTh: 'ทั้งหมด (50)', labelEn: 'All (50)', rangeLabel: '01–50' },
  { id: 'combat', labelTh: 'การรบ', labelEn: 'Combat', rangeLabel: '01–05' },
  { id: 'strategic_command', labelTh: 'บัญชาการยุทธศาสตร์', labelEn: 'Strategic Command', rangeLabel: '06–10' },
  { id: 'economy', labelTh: 'เศรษฐกิจ', labelEn: 'Economy', rangeLabel: '11–15' },
  { id: 'technology', labelTh: 'เทคโนโลยี', labelEn: 'Technology', rangeLabel: '16–20' },
  { id: 'nuclear', labelTh: 'นิวเคลียร์', labelEn: 'Nuclear', rangeLabel: '21–25' },
  { id: 'defense', labelTh: 'ป้องกันฐาน', labelEn: 'Defense', rangeLabel: '26–30' },
  { id: 'exploration', labelTh: 'สำรวจข่าวกรอง', labelEn: 'Exploration', rangeLabel: '31–35' },
  { id: 'campaign', labelTh: 'แคมเปญ', labelEn: 'Campaign', rangeLabel: '36–40' },
  { id: 'multiplayer', labelTh: 'ห้องยุทธการ', labelEn: 'Multiplayer', rangeLabel: '41–45' },
  { id: 'legendary', labelTh: 'ตำนานสงคราม', labelEn: 'Legendary', rangeLabel: '46–50' },
];

export const MEDAL_TIER_META: Record<
  MedalTier,
  {
    labelTh: string;
    labelEn: string;
    accentHex: string;
    borderHex: string;
    bgTint: string;
    alloySpec: string;
  }
> = {
  bronze: {
    labelTh: 'เหรียญทองแดง',
    labelEn: 'Bronze',
    accentHex: '#F59E6C',
    borderHex: 'rgba(245, 158, 108, 0.5)',
    bgTint: 'rgba(180, 92, 46, 0.16)',
    alloySpec: 'Brushed Combat Bronze · 42mm Forged Alloy',
  },
  silver: {
    labelTh: 'เหรียญเงิน',
    labelEn: 'Silver',
    accentHex: '#CBD5E1',
    borderHex: 'rgba(203, 213, 225, 0.5)',
    bgTint: 'rgba(148, 163, 184, 0.15)',
    alloySpec: 'Machined Titanium-Silver · 46mm High-Relief',
  },
  gold: {
    labelTh: 'เหรียญทอง',
    labelEn: 'Gold',
    accentHex: '#FACC15',
    borderHex: 'rgba(250, 204, 21, 0.55)',
    bgTint: 'rgba(234, 179, 8, 0.16)',
    alloySpec: '24K Sovereign Gold-Titanium · 50mm Crown Bevel',
  },
  platinum: {
    labelTh: 'เหรียญควอนตัมแพลทินัม',
    labelEn: 'Quantum Platinum',
    accentHex: '#22D3EE',
    borderHex: 'rgba(34, 211, 238, 0.65)',
    bgTint: 'rgba(6, 182, 212, 0.18)',
    alloySpec: 'Ambrion-Infused Quantum Platinum · 54mm Octagonal Halo',
  },
};

interface MedalSeedInput {
  num: number;
  id: string;
  titleTh: string;
  titleEn: string;
  descriptionTh: string;
  tier: MedalTier;
  category: AchievementCategory;
  factionId: MedalFactionAffinity;
  centralIcon: string;
  architecturalDesign: string;
  frontReliefTh: string;
  sideEdgeTh: string;
  backInscriptionTh: string;
  emblem: MedalEmblemKind;
  target: number;
  points: number;
  statKey: keyof CareerCombatStats;
  unitLabelTh?: string;
}

function buildMedal(seed: MedalSeedInput): AchievementDefinition {
  const code = `MEDAL_${String(seed.num).padStart(2, '0')}`;
  const tierSpec = MEDAL_TIER_META[seed.tier];
  const factionTag =
    seed.factionId === 'ALL_FACTIONS' ? 'JOINT-CMD' : seed.factionId.toUpperCase();
  return {
    medalId: code,
    id: seed.id,
    titleTh: seed.titleTh,
    titleEn: seed.titleEn,
    displayName: `${seed.titleTh} (${seed.titleEn})`,
    descriptionTh: seed.descriptionTh,
    description: seed.descriptionTh,
    tier: seed.tier,
    materialTier: seed.tier,
    category: seed.category,
    factionId: seed.factionId,
    centralIcon: seed.centralIcon,
    architecturalDesign: seed.architecturalDesign,
    frontModel: {
      meshProfile: `SM_${code}_Front`,
      reliefDetailTh: seed.frontReliefTh,
      finishSpec: `${tierSpec.alloySpec} · High-Relief Micro-Bevel`,
      engravingCode: `${code}-FRT-${factionTag}`,
    },
    sideModel: {
      meshProfile: `SM_${code}_Side`,
      reliefDetailTh: seed.sideEdgeTh,
      finishSpec: '4.6mm Milled Rim · Laser-Fluted Edge Chamfer',
      engravingCode: `${code}-RIM-${seed.tier.toUpperCase()}`,
    },
    backModel: {
      meshProfile: `SM_${code}_Back`,
      reliefDetailTh: seed.backInscriptionTh,
      finishSpec: 'Recessed Serial Plate · Dual Magnetic Dress Clasp',
      engravingCode: `NEON-4089-${code}`,
    },
    emblem: seed.emblem,
    target: seed.target,
    points: seed.points,
    statKey: seed.statKey,
    unitLabelTh: seed.unitLabelTh,
  };
}

/**
 * Complete AAA 50-Medal Database across 10 Categories (5 medals per category).
 * Preserves all 20 legacy achievement IDs for seamless save migration.
 */
const MEDAL_SEEDS: readonly MedalSeedInput[] = [
  // ==================== 01–05: COMBAT ====================
  {
    num: 1,
    id: 'first_blood',
    titleTh: 'หยดเลือดแรก',
    titleEn: 'First Blood',
    descriptionTh: 'ทำลายยูนิตข้าศึกเครื่องแรกในสมรภูมิ',
    tier: 'bronze',
    category: 'combat',
    factionId: FactionId.NovaAlliance,
    centralIcon: 'Crossed Tactical Blades & Target Core',
    architecturalDesign: 'เหรียญแปดเหลี่ยมตัดมุมสไตล์นีโอคอร์ปส ขอบกัดร่องเฉียงคู่ประดับเส้นไฟไซเบอร์',
    frontReliefTh: 'ดาบยุทธวิธีไขว้นูนสูงเหนือศูนย์เล็งเลเซอร์กลางเหรียญ',
    sideEdgeTh: 'ขอบหนา 4.2 มม. เซาะร่องกันลื่นแบบฟันเฟืองยุทธการ',
    backInscriptionTh: 'จารึกคำปฏิญาณแนวหน้า NEO CORPS พร้อมหมายเลขประจำเหรียญ',
    emblem: 'first_blood',
    target: 1,
    points: 25,
    statKey: 'totalKills',
    unitLabelTh: 'ยูนิต',
  },
  {
    num: 2,
    id: 'kill_streak_5',
    titleTh: 'สายฟ้าพิฆาต',
    titleEn: 'Blitzkrieg Surge',
    descriptionTh: 'สังหารยูนิตศัตรูต่อเนื่อง 5 ยูนิตภายใน 10 วินาที',
    tier: 'silver',
    category: 'combat',
    factionId: FactionId.PhantomOrder,
    centralIcon: 'Triple Lightning Chevron',
    architecturalDesign: 'เหรียญปีกสามเหลี่ยมลู่ลม ผิวไทเทเนียมรมดำตัดขอบเงินวาว',
    frontReliefTh: 'สายฟ้าสามแฉกพุ่งทะลุกรอบเรดาร์สามมิติ',
    sideEdgeTh: 'ขอบเฉียงแอโรไดนามิก 30 องศา สลักอักษร BLITZ-5',
    backInscriptionTh: 'ตราสมาพันธ์เงาสุญญากาศพร้อมบันทึกความเร็วสังหาร',
    emblem: 'kill_streak',
    target: 5,
    points: 60,
    statKey: 'bestKillStreak',
    unitLabelTh: 'คิล/10วิ',
  },
  {
    num: 3,
    id: 'tank_buster',
    titleTh: 'ผู้บดขยี้ยานเกราะ',
    titleEn: 'Armor Breaker',
    descriptionTh: 'ทำลายรถถังและยานเกราะหนักของข้าศึกสะสม 15 คัน',
    tier: 'silver',
    category: 'combat',
    factionId: FactionId.IronLegion,
    centralIcon: 'Pierced Heavy Armor Shield',
    architecturalDesign: 'เหรียญแผ่นเกราะเหล็กหล่อตอกหมุด 6 ตัว ขอบเหลี่ยมแบบหุ้มเกราะรถถัง',
    frontReliefTh: 'แผ่นโล่เกราะหนักที่ถูกกระสุนเจาะเกราะทะลุกลางโล่',
    sideEdgeTh: 'ขอบสันหนารูปสายพานรถถังเซาะร่องลึก',
    backInscriptionTh: 'ตราค้อนเหล็กจักรวรรดิเหล็กไหลและเกียรติบัตรหน่วยเจาะเกราะ',
    emblem: 'tank_buster',
    target: 15,
    points: 75,
    statKey: 'vehiclesDestroyed',
    unitLabelTh: 'คัน',
  },
  {
    num: 4,
    id: 'sky_hunter',
    titleTh: 'จ้าวเวหานีออน',
    titleEn: 'Neon Sky Hunter',
    descriptionTh: 'สอยเครื่องบินรบและโดรนข้าศึกสะสม 10 ลำ',
    tier: 'silver',
    category: 'combat',
    factionId: FactionId.NovaAlliance,
    centralIcon: 'Swept Interceptor Delta Wings',
    architecturalDesign: 'เหรียญรูปปีกอากาศยานซ้อนสองชั้น ชุบเงินด้านตัดขอบเรืองแสงฟ้า',
    frontReliefTh: 'ปีกเครื่องบินสกัดกั้นพุ่งขึ้นเหนือวงแหวนเรดาร์อากาศ',
    sideEdgeTh: 'ขอบเรียบขัดเงาแบบครีบปีกเครื่องบินความเร็วเหนือเสียง',
    backInscriptionTh: 'หมายเลขฝูงบินสกัดกั้นและพิกัดน่านฟ้าชั้นบรรยากาศ',
    emblem: 'sky_hunter',
    target: 10,
    points: 75,
    statKey: 'aircraftDestroyed',
    unitLabelTh: 'ลำ',
  },
  {
    num: 5,
    id: 'ace_destroyer',
    titleTh: 'มัจจุราชแนวหน้า',
    titleEn: 'Apex Destroyer',
    descriptionTh: 'ทำลายยูนิตข้าศึกสะสมครบ 50 ยูนิต',
    tier: 'gold',
    category: 'combat',
    factionId: 'ALL_FACTIONS',
    centralIcon: 'Crowned Crossed Combat Sabers',
    architecturalDesign: 'เหรียญดารา 8 แฉกทองคำ 24K ซ้อนวงแหวนช่อมะกอกเหล็กกล้า',
    frontReliefTh: 'ดาบศึกไขว้เหนือดาวห้าแฉกเกียรติยศพร้อมช่อมะกอกคู่',
    sideEdgeTh: 'ขอบเฟืองทองคำขัดเงากระจกสลัก APEX DESTROYER',
    backInscriptionTh: 'จารึกเกียรติประวัติผู้ทำลายล้างแนวหน้ากองทัพร่วม',
    emblem: 'ace_destroyer',
    target: 50,
    points: 120,
    statKey: 'totalKills',
    unitLabelTh: 'ยูนิต',
  },

  // ==================== 06–10: STRATEGIC COMMAND ====================
  {
    num: 6,
    id: 'army_commander',
    titleTh: 'ผู้บัญชาการกองทัพ',
    titleEn: 'Grand Mobilizer',
    descriptionTh: 'ผลิตและส่งกำลังพลยูนิตเข้าสู่สนามรบสะสม 40 ยูนิต',
    tier: 'silver',
    category: 'strategic_command',
    factionId: FactionId.NovaAlliance,
    centralIcon: 'Triple Command Chevron Crest',
    architecturalDesign: 'เหรียญทรงโล่บัญชาการประดับบั้งสามชั้นและแถบแพรสีน้ำเงินกรมท่า',
    frontReliefTh: 'บั้งผู้บัญชาการสามแถวเหนือลูกโลกยุทธศาสตร์',
    sideEdgeTh: 'ขอบเซาะลายเส้นขนานคู่แสดงลำดับชั้นบัญชาการ',
    backInscriptionTh: 'ตรากองบัญชาการกลางและเลขทะเบียนกองพลเคลื่อนที่เร็ว',
    emblem: 'army_commander',
    target: 40,
    points: 80,
    statKey: 'unitsTrained',
    unitLabelTh: 'ยูนิต',
  },
  {
    num: 7,
    id: 'tactical_genius',
    titleTh: 'อัจฉริยะยุทธวิธี',
    titleEn: 'Tactical Mastermind',
    descriptionTh: 'สั่งใช้งานสกิลยุทธวิธีพิเศษในสมรภูมิสะสม 8 ครั้ง',
    tier: 'silver',
    category: 'strategic_command',
    factionId: FactionId.PhantomOrder,
    centralIcon: 'Orbital Targeting Reticle & Command Star',
    architecturalDesign: 'เหรียญวงแหวนซ้อนสามชั้นแบบแผนที่โฮโลแกรม ขอบตัดเลเซอร์แม่นยำ',
    frontReliefTh: 'ศูนย์เล็งยุทธการวงแหวนคู่พร้อมจุดประสานงานดาวเทียม',
    sideEdgeTh: 'ขอบสลักองศาเข็มทิศ 360 องศารอบวง',
    backInscriptionTh: 'รหัสสั่งการยุทธวิธีและตราหน่วยปฏิบัติการข่าวกรอง',
    emblem: 'tactical_genius',
    target: 8,
    points: 80,
    statKey: 'abilitiesCast',
    unitLabelTh: 'ครั้ง',
  },
  {
    num: 8,
    id: 'siege_breaker',
    titleTh: 'ผู้ทลายป้อมปราการ',
    titleEn: 'Siege Breaker',
    descriptionTh: 'ทำลายสิ่งปลูกสร้างและป้อมปราการข้าศึกสะสม 12 แห่ง',
    tier: 'silver',
    category: 'strategic_command',
    factionId: FactionId.IronLegion,
    centralIcon: 'Fractured Bastion Tower & Ram',
    architecturalDesign: 'เหรียญทรงหกเหลี่ยมหนักแน่นสไตล์ปืนใหญ่ปิดล้อมเหล็กกล้า',
    frontReliefTh: 'หอคอยป้อมปราการแตกร้าวภายใต้แรงกระแทกของกระสุนปืนใหญ่',
    sideEdgeTh: 'ขอบหยักทรงป้อมปราการหล่อตันหนา 5 มม.',
    backInscriptionTh: 'เกียรติบัตรหน่วยทำลายปราการแห่งจักรวรรดิเหล็กไหล',
    emblem: 'siege_breaker',
    target: 12,
    points: 80,
    statKey: 'buildingsDestroyed',
    unitLabelTh: 'แห่ง',
  },
  {
    num: 9,
    id: 'base_demolisher',
    titleTh: 'ผู้พิชิตศูนย์บัญชาการ',
    titleEn: 'Core Annihilator',
    descriptionTh: 'ทำลายศูนย์บัญชาการ (Command Core) ของศัตรูสะสม 3 แห่ง',
    tier: 'gold',
    category: 'strategic_command',
    factionId: 'ALL_FACTIONS',
    centralIcon: 'Shattered Command Core Crown',
    architecturalDesign: 'เหรียญทรงมงกุฎยุทธศาสตร์ทองคำประดับคริสตัลสีแดงเพลิงกลางใจ',
    frontReliefTh: 'แกนศูนย์บัญชาการที่ถูกผ่ากลางด้วยลำแสงยุทธศาสตร์',
    sideEdgeTh: 'ขอบทองคำตัดเหลี่ยมเพชรสลัก CORE ANNIHILATOR',
    backInscriptionTh: 'บันทึกการโค่นล้มกองบัญชาการข้าศึกอย่างสมบูรณ์',
    emblem: 'base_demolisher',
    target: 3,
    points: 130,
    statKey: 'commandCoresDestroyed',
    unitLabelTh: 'ศูนย์',
  },
  {
    num: 10,
    id: 'wall_breacher',
    titleTh: 'ทะลวงกำแพงเหล็ก',
    titleEn: 'Wall Breacher',
    descriptionTh: 'เจาะทำลายแนวกำแพงป้องกันของข้าศึกสะสม 6 ช่วง',
    tier: 'bronze',
    category: 'strategic_command',
    factionId: FactionId.IronLegion,
    centralIcon: 'Breached Fortified Wall Wedge',
    architecturalDesign: 'เหรียญทรงสี่เหลี่ยมตัดมุมคล้ายแผ่นเกราะหน้าแนวรบ ชุบทองแดงรมดำ',
    frontReliefTh: 'แนวกำแพงเหล็กที่ถูกเจาะเปิดทางด้วยลิ่มเหล็กกล้า',
    sideEdgeTh: 'ขอบลายตารางเกราะเสริมแรง',
    backInscriptionTh: 'ตราหน่วยทหารช่างจู่โจมแนวหน้า',
    emblem: 'wall_breacher',
    target: 6,
    points: 45,
    statKey: 'wallsDestroyed',
    unitLabelTh: 'ช่วง',
  },

  // ==================== 11–15: ECONOMY ====================
  {
    num: 11,
    id: 'crystal_tycoon',
    titleTh: 'เจ้าสัวคริสตัลแอมบริออน',
    titleEn: 'Ambrion Tycoon',
    descriptionTh: 'เก็บเกี่ยวแร่คริสตัลเข้าสู่โรงสกัดสะสมครบ 5,000 หน่วย',
    tier: 'silver',
    category: 'economy',
    factionId: FactionId.CrystalSyndicate,
    centralIcon: 'Faceted Ambrion Crystal Prism',
    architecturalDesign: 'เหรียญหกเหลี่ยมเจียระไนแบบผลึกแร่แอมบริออน ล้อมกรอบเงินขัดเงา',
    frontReliefTh: 'ผลึกคริสตัลสามยอดนูนสูงเปล่งประกายพลังงานบริสุทธิ์',
    sideEdgeTh: 'ขอบเจียระไน 12 เหลี่ยมสะท้อนแสง',
    backInscriptionTh: 'ตรากระทรวงพลังงานและทรัพยากรสหพันธ์ไททันคริสตัล',
    emblem: 'crystal_tycoon',
    target: 5000,
    points: 90,
    statKey: 'crystalsHarvested',
    unitLabelTh: 'แร่',
  },
  {
    num: 12,
    id: 'master_architect',
    titleTh: 'วิศวกรฐานทัพเอก',
    titleEn: 'Master Architect',
    descriptionTh: 'ก่อสร้างฐานทัพและสิ่งปลูกสร้างทางการทหารครบ 10 แห่ง',
    tier: 'bronze',
    category: 'economy',
    factionId: FactionId.NovaAlliance,
    centralIcon: 'Hexagonal Base Blueprint & Crane',
    architecturalDesign: 'เหรียญกรอบสถาปัตยกรรมหกเหลี่ยมประดับเส้นกริดวิศวกรรมนูนต่ำ',
    frontReliefTh: 'แผนผังโครงสร้างฐานทัพและสัญลักษณ์วงเวียนวิศวกรสงคราม',
    sideEdgeTh: 'ขอบเซาะสเกลมาตรวัดมิลลิเมตรรอบวง',
    backInscriptionTh: 'เกียรติคุณกรมยุทธโยธาและสถาปัตยกรรมสนาม',
    emblem: 'master_architect',
    target: 10,
    points: 50,
    statKey: 'buildingsConstructed',
    unitLabelTh: 'แห่ง',
  },
  {
    num: 13,
    id: 'ambrion_baron',
    titleTh: 'มหาเศรษฐีพลังงานจักรวาล',
    titleEn: 'Ambrion Sovereign Baron',
    descriptionTh: 'ขุดและสกัดแร่คริสตัลแอมบริออนสะสมครบ 20,000 หน่วย',
    tier: 'gold',
    category: 'economy',
    factionId: FactionId.CrystalSyndicate,
    centralIcon: 'Crowned Twin Ambrion Monoliths',
    architecturalDesign: 'เหรียญทองคำล้อมวงแหวนคริสตัลควอนตัม แสดงความมั่งคั่งระดับจักรวรรดิ',
    frontReliefTh: 'แท่งผลึกแอมบริออนคู่ภายใต้รัศมีพลังงานทองคำ',
    sideEdgeTh: 'ขอบทองคำแกะสลักร่องพลังงานคริสตัลต่อเนื่อง',
    backInscriptionTh: 'บันทึกคลังสำรองแอมบริออนระดับยุทธศาสตร์สูงสุด',
    emblem: 'crystal_tycoon',
    target: 20000,
    points: 135,
    statKey: 'crystalsHarvested',
    unitLabelTh: 'แร่',
  },
  {
    num: 14,
    id: 'industrial_titan',
    titleTh: 'ยักษ์ใหญ่อุตสาหกรรมสงคราม',
    titleEn: 'Industrial War Titan',
    descriptionTh: 'ก่อสร้างสิ่งปลูกสร้างและโรงงานยุทโธปกรณ์สะสมครบ 30 แห่ง',
    tier: 'gold',
    category: 'economy',
    factionId: FactionId.IronLegion,
    centralIcon: 'Interlocking Heavy Foundry Gears',
    architecturalDesign: 'เหรียญเฟืองอุตสาหกรรมซ้อนสองชั้นหล่อทองคำผสมเหล็กกล้าดำ',
    frontReliefTh: 'ฟันเฟืองโรงหลอมสงครามคู่พร้อมทั่งตีเหล็กนูนสูง',
    sideEdgeTh: 'ขอบหยักทรงฟันเฟืองเครื่องจักรกลหนัก',
    backInscriptionTh: 'ตราโรงงานสรรพาวุธกลางจักรวรรดิเหล็กไหล',
    emblem: 'master_architect',
    target: 30,
    points: 110,
    statKey: 'buildingsConstructed',
    unitLabelTh: 'แห่ง',
  },
  {
    num: 15,
    id: 'logistics_overlord',
    titleTh: 'จอมพลส่งกำลังบำรุง',
    titleEn: 'Logistics Overlord',
    descriptionTh: 'ระดมสายการผลิตสร้างกำลังพลเข้าสู่กองทัพสะสม 120 ยูนิต',
    tier: 'platinum',
    category: 'economy',
    factionId: 'ALL_FACTIONS',
    centralIcon: 'Quantum Supply Network Matrix',
    architecturalDesign: 'เหรียญแพลทินัมควอนตัมทรงโล่วงแหวนเชื่อมต่อ 4 สายการผลิต',
    frontReliefTh: 'โครงข่ายส่งกำลังบำรุงสี่ทิศเชื่อมศูนย์กลางกองทัพ',
    sideEdgeTh: 'ขอบแพลทินัมขัดด้านสลักรหัส LOGISTICS-OMEGA',
    backInscriptionTh: 'เกียรติคุณสูงสุดด้านการขับเคลื่อนเศรษฐกิจสงคราม',
    emblem: 'army_commander',
    target: 120,
    points: 165,
    statKey: 'unitsTrained',
    unitLabelTh: 'ยูนิต',
  },

  // ==================== 16–20: TECHNOLOGY ====================
  {
    num: 16,
    id: 'tech_pioneer',
    titleTh: 'ผู้บุกเบิกเทคโนโลยี',
    titleEn: 'Tech Pioneer',
    descriptionTh: 'วิจัยเทคโนโลยีอัปเกรดทางทหารสำเร็จสะสม 4 รายการ',
    tier: 'bronze',
    category: 'technology',
    factionId: FactionId.NovaAlliance,
    centralIcon: 'Quantum Orbit Atom & Circuit Core',
    architecturalDesign: 'เหรียญวงกลมซ้อนวงจรชิปทองแดงขัดเงาและวงโคจรควอนตัม',
    frontReliefTh: 'วงโคจรอนุภาคควอนตัมเหนือแผงวงจรประมวลผล',
    sideEdgeTh: 'ขอบสลักลายเส้นไบนารีและจุดเชื่อมต่อชิป',
    backInscriptionTh: 'ตราสถาบันวิจัยอาวุธล้ำยุคแห่งนีโอคอร์ปส',
    emblem: 'tech_pioneer',
    target: 4,
    points: 60,
    statKey: 'techsCompleted',
    unitLabelTh: 'เทคโนโลยี',
  },
  {
    num: 17,
    id: 'quantum_savant',
    titleTh: 'ปราชญ์ควอนตัมสงคราม',
    titleEn: 'Quantum Savant',
    descriptionTh: 'วิจัยเทคโนโลยีขั้นสูงสำเร็จสะสม 8 รายการ',
    tier: 'silver',
    category: 'technology',
    factionId: FactionId.CrystalSyndicate,
    centralIcon: 'Tri-Core Neural Prism',
    architecturalDesign: 'เหรียญสามเหลี่ยมมุมมนไทเทเนียม-เงิน ฝังแกนเรืองแสงสีฟ้าคราม',
    frontReliefTh: 'ปริซึมประสาทเทียมสามแกนล้อมด้วยวงแหวนข้อมูล',
    sideEdgeTh: 'ขอบเรียวขัดเงาพร้อมร่องระบายความร้อนไมโคร',
    backInscriptionTh: 'หมายเลขสิทธิบัตรเทคโนโลยีสงครามยุค 4089',
    emblem: 'tech_pioneer',
    target: 8,
    points: 95,
    statKey: 'techsCompleted',
    unitLabelTh: 'เทคโนโลยี',
  },
  {
    num: 18,
    id: 'singularity_architect',
    titleTh: 'สถาปนิกแห่งซิงกูลาริตี้',
    titleEn: 'Singularity Architect',
    descriptionTh: 'วิจัยและปลดล็อกเทคโนโลยีการทหารครบ 16 รายการ',
    tier: 'platinum',
    category: 'technology',
    factionId: FactionId.CrystalSyndicate,
    centralIcon: 'Event Horizon Singularity Ring',
    architecturalDesign: 'เหรียญแพลทินัมควอนตัมขอบวงแหวนลอยตัว สลักลายโครงสร้างอะตอม',
    frontReliefTh: 'วงแหวนซิงกูลาริตี้บิดเบือนกาลอวกาศเหนือแกนแอมบริออน',
    sideEdgeTh: 'ขอบแพลทินัมคู่เจาะร่องโปร่งแสงเลเซอร์',
    backInscriptionTh: 'ตราสูงสุดสภาวิทยาศาสตร์สงครามสหพันธ์ไททัน',
    emblem: 'tech_pioneer',
    target: 16,
    points: 175,
    statKey: 'techsCompleted',
    unitLabelTh: 'เทคโนโลยี',
  },
  {
    num: 19,
    id: 'mech_slayer',
    titleTh: 'ผู้โค่นยักษ์จักรกล',
    titleEn: 'Titan Slayer',
    descriptionTh: 'ทำลายหุ่นรบยักษ์และยูนิตทดลองระดับสูงสุดสะสม 6 ตัว',
    tier: 'gold',
    category: 'technology',
    factionId: FactionId.IronLegion,
    centralIcon: 'Cloven Titan Mech Visor',
    architecturalDesign: 'เหรียญโล่ทองคำทรงเกราะหัวหุ่นรบ ประดับรอยฟันเลเซอร์เฉียง',
    frontReliefTh: 'เกราะหน้ากากหุ่นยักษ์ไททันที่ถูกผ่ากลางด้วยลำแสงพลาสมา',
    sideEdgeTh: 'ขอบตอกหมุดเกราะหนัก 8 จุดเคลือบทอง',
    backInscriptionTh: 'เกียรติประวัติหน่วยพิฆาตจักรกลทดลอง',
    emblem: 'mech_slayer',
    target: 6,
    points: 110,
    statKey: 'mechsDestroyed',
    unitLabelTh: 'ตัว',
  },
  {
    num: 20,
    id: 'naval_dominance',
    titleTh: 'จ้าวสมุทรเหล็กกล้า',
    titleEn: 'Naval Supremacy',
    descriptionTh: 'จมกองเรือรบและเรือประจัญบานของข้าศึกสะสม 6 ลำ',
    tier: 'gold',
    category: 'technology',
    factionId: FactionId.NovaAlliance,
    centralIcon: 'Stealth Battleship Anchor & Sonar',
    architecturalDesign: 'เหรียญสมอเรือรบไฮเทคทองคำซ้อนวงแหวนโซนาร์คลื่นเสียง',
    frontReliefTh: 'สมอเรือประจัญบานไซเบอร์เหนือคลื่นโซนาร์เรืองแสง',
    sideEdgeTh: 'ขอบลายเชือกโลหะถักแบบทหารเรืออนาคต',
    backInscriptionTh: 'ตรากองเรือยุทธการมหาสมุทรและเลขประจำหมู่เรือ',
    emblem: 'naval_dominance',
    target: 6,
    points: 95,
    statKey: 'navalDestroyed',
    unitLabelTh: 'ลำ',
  },

  // ==================== 21–25: NUCLEAR ====================
  {
    num: 21,
    id: 'nuclear_sovereign',
    titleTh: 'จักรพรรดินิวเคลียร์',
    titleEn: 'Nuclear Sovereign',
    descriptionTh: 'สั่งยิงอาวุธนิวเคลียร์ยุทธศาสตร์ลงสู่สนามรบครั้งแรก',
    tier: 'gold',
    category: 'nuclear',
    factionId: FactionId.IronLegion,
    centralIcon: 'Atomic Trefoil & Shockwave Halo',
    architecturalDesign: 'เหรียญทรงกลมขอบหนาเตือนภัยรังสี ทองคำรมดำตัดเส้นส้มกัมมันตรังสี',
    frontReliefTh: 'สัญลักษณ์นิวเคลียร์สามกลีบนูนสูงกลางคลื่นกระแทกวงแหวน',
    sideEdgeTh: 'ขอบลายแถบเตือนภัยนิวเคลียร์เฉียง 45 องศา',
    backInscriptionTh: 'รหัสอนุมัติยิงนิวเคลียร์ชั้นความลับสุดยอด DEFCON-1',
    emblem: 'nuclear_sovereign',
    target: 1,
    points: 130,
    statKey: 'nukesLaunched',
    unitLabelTh: 'ครั้ง',
  },
  {
    num: 22,
    id: 'fallout_architect',
    titleTh: 'สถาปนิกเพลิงกัมมันตรังสี',
    titleEn: 'Fallout Architect',
    descriptionTh: 'สั่งยิงอาวุธนิวเคลียร์ยุทธศาสตร์สะสมครบ 3 ครั้ง',
    tier: 'gold',
    category: 'nuclear',
    factionId: FactionId.IronLegion,
    centralIcon: 'Triple Mushroom Plume Crest',
    architecturalDesign: 'เหรียญแปดเหลี่ยมทองคำซ้อนเกราะกันรังสีตะกั่ว-ไทเทเนียม',
    frontReliefTh: 'กลุ่มเมฆรูปเห็ดนิวเคลียร์เหนือเส้นขอบฟ้าสมรภูมิ',
    sideEdgeTh: 'ขอบเซาะร่องกักเก็บรังสีคู่',
    backInscriptionTh: 'บันทึกการยิงขีปนาวุธยุทธศาสตร์ 3 ปฏิบัติการ',
    emblem: 'nuclear_sovereign',
    target: 3,
    points: 155,
    statKey: 'nukesLaunched',
    unitLabelTh: 'ครั้ง',
  },
  {
    num: 23,
    id: 'doomsday_marshal',
    titleTh: 'จอมพลวันสิ้นโลก',
    titleEn: 'Doomsday Marshal',
    descriptionTh: 'สั่งยิงอาวุธนิวเคลียร์ทำลายล้างสะสมครบ 6 ครั้ง',
    tier: 'platinum',
    category: 'nuclear',
    factionId: FactionId.IronLegion,
    centralIcon: 'Orbital Fission Warhead Crown',
    architecturalDesign: 'เหรียญแพลทินัมควอนตัมประดับวงแหวนเพลิงฟิชชันและมงกุฎขีปนาวุธ',
    frontReliefTh: 'หัวรบนิวเคลียร์วงโคจรพุ่งดิ่งผ่านวงแหวนพลาสมา',
    sideEdgeTh: 'ขอบแพลทินัมแกะสลัก DOOMSDAY PROTOCOL',
    backInscriptionTh: 'ตราจอมพลกองกำลังนิวเคลียร์ยุทธศาสตร์สูงสุด',
    emblem: 'nuclear_sovereign',
    target: 6,
    points: 190,
    statKey: 'nukesLaunched',
    unitLabelTh: 'ครั้ง',
  },
  {
    num: 24,
    id: 'atomic_annihilator',
    titleTh: 'เพลิงล้างปฐพี',
    titleEn: 'Scorched Earth Commander',
    descriptionTh: 'ทำลายสิ่งปลูกสร้างข้าศึกด้วยอำนาจการยิงหนักและนิวเคลียร์สะสม 30 แห่ง',
    tier: 'gold',
    category: 'nuclear',
    factionId: 'ALL_FACTIONS',
    centralIcon: 'Shattered Horizon Blast Ring',
    architecturalDesign: 'เหรียญแผ่นโลหะหลอมลายคลื่นระเบิดรัศมีรอบศูนย์กลาง',
    frontReliefTh: 'คลื่นระเบิดแผ่กระจายทำลายแนวฐานทัพข้าศึก',
    sideEdgeTh: 'ขอบหยักเปลวเพลิงหล่อทองคำด้าน',
    backInscriptionTh: 'เกียรติประวัติการทำลายล้างโครงสร้างพื้นฐานข้าศึก',
    emblem: 'base_demolisher',
    target: 30,
    points: 145,
    statKey: 'buildingsDestroyed',
    unitLabelTh: 'แห่ง',
  },
  {
    num: 25,
    id: 'apocalypse_doctrine',
    titleTh: 'หลักนิยมวันพิพากษา',
    titleEn: 'Apocalypse Doctrine',
    descriptionTh: 'สั่งยิงอาวุธนิวเคลียร์ยุทธศาสตร์สะสมครบ 12 ครั้ง',
    tier: 'platinum',
    category: 'nuclear',
    factionId: 'ALL_FACTIONS',
    centralIcon: 'Twin Quantum Fusion Cores',
    architecturalDesign: 'เหรียญแพลทินัม 12 แฉกรุ่นพิเศษสำหรับผู้ถือรหัสยิงนิวเคลียร์สูงสุด',
    frontReliefTh: 'แกนฟิวชันคู่ประสานรังสีนิวเคลียร์เหนือเอกภพที่แตกสลาย',
    sideEdgeTh: 'ขอบแพลทินัมฝังแถบควอนตัมเรืองแสงสีฟ้า-ทอง',
    backInscriptionTh: 'จารึกชื่อในทำเนียบผู้บัญชาการอาวุธล้างโลกถาวร',
    emblem: 'nuclear_sovereign',
    target: 12,
    points: 220,
    statKey: 'nukesLaunched',
    unitLabelTh: 'ครั้ง',
  },

  // ==================== 26–30: DEFENSE ====================
  {
    num: 26,
    id: 'iron_bastion',
    titleTh: 'ปราการเหล็กแนวตั้งรับ',
    titleEn: 'Iron Bastion',
    descriptionTh: 'สร้างแนวกำแพงและป้อมปืนป้องกันฐานทัพสะสม 6 แห่ง',
    tier: 'bronze',
    category: 'defense',
    factionId: FactionId.IronLegion,
    centralIcon: 'Armored Turret & Rampart Shield',
    architecturalDesign: 'เหรียญทรงโล่ห้าเหลี่ยมหนาพิเศษ ชุบทองแดงขัดด้านแบบเกราะป้อมปืน',
    frontReliefTh: 'ป้อมปืนใหญ่คู่ตั้งตระหง่านเหนือกำแพงเหล็กเสริมแรง',
    sideEdgeTh: 'ขอบหนาสันเหลี่ยม 4.8 มม. ตอกร่องกันกระสุน',
    backInscriptionTh: 'ตราหน่วยป้องกันฐานทัพและวิศวกรรมป้อมปราการ',
    emblem: 'wall_breacher',
    target: 6,
    points: 45,
    statKey: 'defenseStructuresBuilt',
    unitLabelTh: 'ป้อม',
  },
  {
    num: 27,
    id: 'fortress_warden',
    titleTh: 'ผู้พิทักษ์ป้อมปราการ',
    titleEn: 'Fortress Warden',
    descriptionTh: 'ก่อสร้างโครงข่ายป้องกันฐาน (กำแพง/ป้อมปืน/โล่) สะสม 18 แห่ง',
    tier: 'silver',
    category: 'defense',
    factionId: FactionId.CrystalSyndicate,
    centralIcon: 'Hexagonal Energy Barrier Dome',
    architecturalDesign: 'เหรียญรูปโดมโล่พลังงานหกเหลี่ยม ชุบเงิน-ไทเทเนียมตัดขอบเรืองแสง',
    frontReliefTh: 'โดมพลังงานป้องกันหกเหลี่ยมครอบคลุมศูนย์บัญชาการ',
    sideEdgeTh: 'ขอบเซาะลายรังผึ้งโล่พลังงานรอบวง',
    backInscriptionTh: 'เกียรติคุณผู้วางระบบป้องกันเชิงลึกไร้จุดอ่อน',
    emblem: 'tank_buster',
    target: 18,
    points: 85,
    statKey: 'defenseStructuresBuilt',
    unitLabelTh: 'ป้อม',
  },
  {
    num: 28,
    id: 'base_guardian',
    titleTh: 'องครักษ์ศูนย์บัญชาการ',
    titleEn: 'Citadel Guardian',
    descriptionTh: 'สกัดกั้นและสังหารข้าศึกที่บุกประชิดฐานทัพสะสม 15 ยูนิต',
    tier: 'silver',
    category: 'defense',
    factionId: FactionId.NovaAlliance,
    centralIcon: 'Vanguard Shield & Counter-Lance',
    architecturalDesign: 'เหรียญโล่ปีกคู่สีเงินวาว ประดับหอกแสงแนวตั้งกลางโล่',
    frontReliefTh: 'โล่พิทักษ์ฐานและลำแสงโต้กลับสกัดข้าศึก',
    sideEdgeTh: 'ขอบขัดเงาคู่สลัก CITADEL GUARDIAN',
    backInscriptionTh: 'คำสดุดีหน่วยป้องกันฐานทัพแนวสุดท้าย',
    emblem: 'battle_hardened',
    target: 15,
    points: 90,
    statKey: 'baseDefenseKills',
    unitLabelTh: 'ยูนิต',
  },
  {
    num: 29,
    id: 'unbreakable_line',
    titleTh: 'แนวต้านไร้พ่าย',
    titleEn: 'Unbreakable Line',
    descriptionTh: 'ทำลายกองกำลังข้าศึกที่บุกโจมตีแนวป้องกันฐานทัพสะสม 60 ยูนิต',
    tier: 'gold',
    category: 'defense',
    factionId: FactionId.IronLegion,
    centralIcon: 'Twin Crossed Bastion Halberds',
    architecturalDesign: 'เหรียญทรงเกราะทองคำ 24K ซ้อนแผ่นเหล็กกล้ากันกระสุน',
    frontReliefTh: 'แนวกำแพงเหล็กและง้าวคู่ขวางกั้นคลื่นข้าศึก',
    sideEdgeTh: 'ขอบทองคำหนาสลัก UNBREAKABLE LINE',
    backInscriptionTh: 'บันทึกการยืนหยัดป้องกันฐานทัพโดยไม่ยอมถอยแม้ก้าวเดียว',
    emblem: 'battle_hardened',
    target: 60,
    points: 135,
    statKey: 'baseDefenseKills',
    unitLabelTh: 'ยูนิต',
  },
  {
    num: 30,
    id: 'aegis_citadel',
    titleTh: 'ปราการเอจิสอมตะ',
    titleEn: 'Aegis Citadel',
    descriptionTh: 'ซ่อมบำรุงและฟื้นฟูสิ่งปลูกสร้างหรือพิชิตชัยชนะป้องกันฐานสะสม 5 ครั้ง',
    tier: 'platinum',
    category: 'defense',
    factionId: FactionId.CrystalSyndicate,
    centralIcon: 'Crystalline Aegis Bastion Crown',
    architecturalDesign: 'เหรียญแพลทินัมควอนตัมรูปปราการคริสตัลสามมิติ ขอบเรืองแสงฟ้าอมทอง',
    frontReliefTh: 'ป้อมปราการเอจิสเปล่งรัศมีโล่ป้องกันรอบทิศทาง',
    sideEdgeTh: 'ขอบแพลทินัมเจียระไนทรงคริสตัลป้องกัน',
    backInscriptionTh: 'เกียรติยศสูงสุดแห่งการป้องกันและวิศวกรรมสนามรบ',
    emblem: 'living_legend',
    target: 5,
    points: 165,
    statKey: 'structuresRepaired',
    unitLabelTh: 'ครั้ง',
  },

  // ==================== 31–35: EXPLORATION ====================
  {
    num: 31,
    id: 'horizon_scout',
    titleTh: 'หน่วยลาดตระเวนขอบฟ้า',
    titleEn: 'Horizon Scout',
    descriptionTh: 'เปิดหมอกสงครามสำรวจแผนที่สมรภูมิให้ได้ครบ 35% ในหนึ่งการรบ',
    tier: 'bronze',
    category: 'exploration',
    factionId: FactionId.PhantomOrder,
    centralIcon: 'Compass Rose & Recon Binoculars',
    architecturalDesign: 'เหรียญเข็มทิศลาดตระเวนทองแดงรมดำประดับเส้นพิกัดแผนที่',
    frontReliefTh: 'เข็มทิศดาราและแนวเส้นขอบฟ้าที่ถูกเปิดเผย',
    sideEdgeTh: 'ขอบสลักองศาแผนที่ N-E-S-W',
    backInscriptionTh: 'ตราหน่วยลาดตระเวนล่วงหน้าสมาพันธ์เงา',
    emblem: 'sky_hunter',
    target: 35,
    points: 45,
    statKey: 'maxFogExploredPct',
    unitLabelTh: '% แผนที่',
  },
  {
    num: 32,
    id: 'deep_recon_specialist',
    titleTh: 'ผู้เชี่ยวชาญข่าวกรองเชิงลึก',
    titleEn: 'Deep Recon Specialist',
    descriptionTh: 'เปิดหมอกสงครามสำรวจแผนที่สมรภูมิครบ 65% ในหนึ่งการรบ',
    tier: 'silver',
    category: 'exploration',
    factionId: FactionId.PhantomOrder,
    centralIcon: 'Stealth Drone & Telemetry Arc',
    architecturalDesign: 'เหรียญเงินรูปเรดาร์ตรวจจับระยะไกลพร้อมปีกโดรนสอดแนม',
    frontReliefTh: 'โดรนสอดแนมล่องหนบินเหนือแผนที่ภูมิประเทศสามมิติ',
    sideEdgeTh: 'ขอบเรียวเซาะลายคลื่นความถี่วิทยุ',
    backInscriptionTh: 'รหัสหน่วยข่าวกรองสนามรบระดับสูง',
    emblem: 'tactical_genius',
    target: 65,
    points: 85,
    statKey: 'maxFogExploredPct',
    unitLabelTh: '% แผนที่',
  },
  {
    num: 33,
    id: 'cartographer_prime',
    titleTh: 'มหาปราชญ์แผนที่สงคราม',
    titleEn: 'Cartographer Prime',
    descriptionTh: 'สำรวจเปิดเผยพื้นที่สมรภูมิครบ 90% ในหนึ่งการรบ',
    tier: 'gold',
    category: 'exploration',
    factionId: FactionId.NovaAlliance,
    centralIcon: 'Orbital Satellite Globe Grid',
    architecturalDesign: 'เหรียญลูกโลกพิกัดทองคำล้อมด้วยวงโคจรดาวเทียมสแกน',
    frontReliefTh: 'ลูกโลกสมรภูมิที่เปิดเผยครบทุกเซกเตอร์พร้อมเส้นละติจูด',
    sideEdgeTh: 'ขอบทองคำสลักพิกัดดาราศาสตร์ 4089',
    backInscriptionTh: 'เกียรติคุณกรมแผนที่และข่าวกรองอวกาศ',
    emblem: 'tactical_genius',
    target: 90,
    points: 125,
    statKey: 'maxFogExploredPct',
    unitLabelTh: '% แผนที่',
  },
  {
    num: 34,
    id: 'radar_network_master',
    titleTh: 'เจ้าแห่งโครงข่ายเรดาร์',
    titleEn: 'Radar Network Master',
    descriptionTh: 'สร้างสถานีเรดาร์/ศูนย์ข่าวกรอง หรือสั่งสแกนพื้นที่สะสม 5 ครั้ง',
    tier: 'silver',
    category: 'exploration',
    factionId: FactionId.NovaAlliance,
    centralIcon: 'Phased-Array Radar Dish',
    architecturalDesign: 'เหรียญจานเรดาร์ทรงพาราโบลาซ้อนวงคลื่นความถี่สีเงิน-ฟ้า',
    frontReliefTh: 'จานเรดาร์ตรวจจับความถี่สูงส่งคลื่นสแกนทั่วแผนที่',
    sideEdgeTh: 'ขอบลายเส้นเรดาร์สวีปต่อเนื่อง',
    backInscriptionTh: 'ตราหน่วยสงครามอิเล็กทรอนิกส์และเรดาร์ตรวจการณ์',
    emblem: 'tactical_genius',
    target: 5,
    points: 80,
    statKey: 'reconOperations',
    unitLabelTh: 'ปฏิบัติการ',
  },
  {
    num: 35,
    id: 'omniscient_eye',
    titleTh: 'เนตรสวรรค์ไร้จุดอับ',
    titleEn: 'Omniscient Eye',
    descriptionTh: 'ปฏิบัติการสแกนข่าวกรองและวางโครงข่ายเรดาร์สะสมครบ 15 ครั้ง',
    tier: 'platinum',
    category: 'exploration',
    factionId: FactionId.PhantomOrder,
    centralIcon: 'All-Seeing Quantum Telemetry Eye',
    architecturalDesign: 'เหรียญแพลทินัมควอนตัมทรงดวงตาเรดาร์ฝังเลนส์คริสตัลไซเบอร์',
    frontReliefTh: 'ดวงตาข่าวกรองควอนตัมทะลุหมอกสงครามและระบบล่องหน',
    sideEdgeTh: 'ขอบแพลทินัมเจาะร่องแสงออปติคอล 360 องศา',
    backInscriptionTh: 'เกียรติยศสูงสุดแห่งการครองข่าวกรองสมรภูมิ',
    emblem: 'living_legend',
    target: 15,
    points: 165,
    statKey: 'reconOperations',
    unitLabelTh: 'ปฏิบัติการ',
  },

  // ==================== 36–40: CAMPAIGN ====================
  {
    num: 36,
    id: 'first_victory',
    titleTh: 'ชัยชนะปฐมฤกษ์',
    titleEn: 'First Victory',
    descriptionTh: 'พิชิตชัยชนะในสมรภูมิเต็มรูปแบบครั้งแรก',
    tier: 'bronze',
    category: 'campaign',
    factionId: 'ALL_FACTIONS',
    centralIcon: 'Laurel Wreath & Victory Sword',
    architecturalDesign: 'เหรียญช่อมะกอกชัยชนะคลาสสิกชุบทองแดงขัดเงาพร้อมแถบแพรเกียรติยศ',
    frontReliefTh: 'ดาบแห่งชัยชนะตั้งตรงกลางช่อมะกอกคู่',
    sideEdgeTh: 'ขอบเรียบขัดมันสลัก FIRST VICTORY',
    backInscriptionTh: 'บันทึกชัยชนะครั้งแรกในมหาสงครามนีออน',
    emblem: 'first_victory',
    target: 1,
    points: 75,
    statKey: 'victories',
    unitLabelTh: 'ชัยชนะ',
  },
  {
    num: 37,
    id: 'campaign_vanguard',
    titleTh: 'กองหน้ายุทธการแคมเปญ',
    titleEn: 'Campaign Vanguard',
    descriptionTh: 'ปฏิบัติภารกิจโหมดแคมเปญ (Campaign Operation) สำเร็จครั้งแรก',
    tier: 'silver',
    category: 'campaign',
    factionId: FactionId.NovaAlliance,
    centralIcon: 'Spearhead Operation Star',
    architecturalDesign: 'เหรียญหัวหอกห้าแฉกชุบเงินตัดขอบสีน้ำเงินไซเบอร์',
    frontReliefTh: 'หัวหอกปฏิบัติการแคมเปญพุ่งทะยานเหนือดาวเกียรติยศ',
    sideEdgeTh: 'ขอบเซาะลายทางยุทธการ',
    backInscriptionTh: 'บันทึกความสำเร็จปฏิบัติการแคมเปญกองบัญชาการ',
    emblem: 'first_victory',
    target: 1,
    points: 95,
    statKey: 'campaignVictories',
    unitLabelTh: 'ภารกิจ',
  },
  {
    num: 38,
    id: 'sector_liberator',
    titleTh: 'ผู้ปลดปล่อยเซกเตอร์',
    titleEn: 'Sector Liberator',
    descriptionTh: 'พิชิตภารกิจแคมเปญปลดปล่อยเขตสมรภูมิสะสม 3 ภารกิจ',
    tier: 'gold',
    category: 'campaign',
    factionId: FactionId.CrystalSyndicate,
    centralIcon: 'Liberated Star Cluster Banner',
    architecturalDesign: 'เหรียญทองคำ 24K รูปธงชัยปลดปล่อยเซกเตอร์ประดับสามดวงดาว',
    frontReliefTh: 'ธงชัยโบกสะบัดเหนือกลุ่มดาวสามเซกเตอร์ที่ได้รับอิสรภาพ',
    sideEdgeTh: 'ขอบทองคำลายเกลียวเชือกเกียรติยศ',
    backInscriptionTh: 'เกียรติบัตรผู้ปลดปล่อยเขตยุทธศาสตร์แห่งเอกภพ',
    emblem: 'grand_marshal',
    target: 3,
    points: 145,
    statKey: 'campaignVictories',
    unitLabelTh: 'ภารกิจ',
  },
  {
    num: 39,
    id: 'battle_hardened',
    titleTh: 'ทหารผ่านศึกเดนตาย',
    titleEn: 'Battle Hardened',
    descriptionTh: 'นำพายูนิตเลื่อนขั้นยศทหารผ่านศึก (Veteran+) สะสม 5 ครั้ง',
    tier: 'silver',
    category: 'campaign',
    factionId: FactionId.IronLegion,
    centralIcon: 'Scarred Veteran Chevron & Star',
    architecturalDesign: 'เหรียญโลหะขัดรอยศึกแบบทหารผ่านศึก เคลือบเงินรมควัน',
    frontReliefTh: 'บั้งทหารผ่านศึกคู่และดาวกล้าหาญบนโล่เหล็ก',
    sideEdgeTh: 'ขอบสลักรอยขีดนับสมรภูมิ',
    backInscriptionTh: 'สดุดีกำลังพลผู้รอดชีวิตและเติบโตจากเปลวเพลิงสงคราม',
    emblem: 'battle_hardened',
    target: 5,
    points: 70,
    statKey: 'veteranPromotions',
    unitLabelTh: 'ครั้ง',
  },
  {
    num: 40,
    id: 'living_legend',
    titleTh: 'วีรบุรุษไร้เทียมทาน',
    titleEn: 'Living Legend',
    descriptionTh: 'ปลุกปั้นยูนิตจนขึ้นสู่ยศสูงสุดระดับวีรบุรุษ (Heroic)',
    tier: 'gold',
    category: 'campaign',
    factionId: 'ALL_FACTIONS',
    centralIcon: 'Radiant Heroic Phoenix Crest',
    architecturalDesign: 'เหรียญดาราทองคำเจ็ดแฉกประดับปีกนกฟีนิกซ์นูนสูง',
    frontReliefTh: 'นกฟีนิกซ์เหล็กสยายปีกเหนือยศวีรบุรุษระดับสูงสุด',
    sideEdgeTh: 'ขอบทองคำแกะสลัก LIVING LEGEND',
    backInscriptionTh: 'จารึกเกียรติประวัติผู้สร้างตำนานยูนิตวีรบุรุษ',
    emblem: 'living_legend',
    target: 1,
    points: 120,
    statKey: 'heroicPromotions',
    unitLabelTh: 'ยูนิต',
  },

  // ==================== 41–45: MULTIPLAYER / WAR ROOM ====================
  {
    num: 41,
    id: 'coalition_initiate',
    titleTh: 'แนวร่วมห้องยุทธการ',
    titleEn: 'War Room Initiate',
    descriptionTh: 'บัญชาการในสมรภูมิห้องยุทธการหลายกองทัพ (ตั้งแต่ 4 ทีมขึ้นไป)',
    tier: 'bronze',
    category: 'multiplayer',
    factionId: FactionId.NovaAlliance,
    centralIcon: 'Four-Nation Interlocked Rings',
    architecturalDesign: 'เหรียญวงแหวนสี่กองทัพคล้องประสาน ชุบทองแดงขัดเงา',
    frontReliefTh: 'วงแหวนพันธมิตรสี่วงล้อมโต๊ะยุทธการโฮโลแกรม',
    sideEdgeTh: 'ขอบสลักเลขฝั่งยุทธการ I-II-III-IV-V',
    backInscriptionTh: 'บันทึกการเข้าร่วมสมรภูมิห้องยุทธการหลายฝ่าย',
    emblem: 'army_commander',
    target: 1,
    points: 50,
    statKey: 'multiTeamMatchesPlayed',
    unitLabelTh: 'แมตช์',
  },
  {
    num: 42,
    id: 'alliance_pact_victor',
    titleTh: 'ผู้พิชิตแห่งพันธมิตร',
    titleEn: 'Alliance Pact Victor',
    descriptionTh: 'คว้าชัยชนะร่วมกับกองทัพพันธมิตร (ตั้งค่าฝั่ง 1–5 เดียวกัน)',
    tier: 'silver',
    category: 'multiplayer',
    factionId: FactionId.CrystalSyndicate,
    centralIcon: 'Twin Clasped Gauntlets & Banner',
    architecturalDesign: 'เหรียญโล่พันธมิตรสีเงินคู่ ประดับแถบสีทอง-ฟ้าไซเบอร์',
    frontReliefTh: 'ปลอกแขนเกราะสองกองทัพประสานมือใต้ธงพันธมิตร',
    sideEdgeTh: 'ขอบเซาะลายโซ่พันธมิตรรอบวง',
    backInscriptionTh: 'เกียรติบัตรชัยชนะร่วมรบแห่งสนธิสัญญาพันธมิตร',
    emblem: 'first_victory',
    target: 1,
    points: 95,
    statKey: 'alliedVictories',
    unitLabelTh: 'ชัยชนะ',
  },
  {
    num: 43,
    id: 'eight_front_survivor',
    titleTh: 'จอมทัพแปดทิศ',
    titleEn: 'Eight-Front Conqueror',
    descriptionTh: 'พิชิตชัยชนะในสมรภูมิมหาศึกขนาดใหญ่ตั้งแต่ 8 ทีมขึ้นไป',
    tier: 'gold',
    category: 'multiplayer',
    factionId: FactionId.IronLegion,
    centralIcon: 'Octagonal Eight-Point War Star',
    architecturalDesign: 'เหรียญดาวแปดทิศทองคำแท้ ซ้อนวงแหวนเข็มทิศมหาสงคราม',
    frontReliefTh: 'ดาวแปดแฉกพุ่งรัศมีรอบทิศเหนือแผนที่สมรภูมิใหญ่',
    sideEdgeTh: 'ขอบแปดเหลี่ยมคมกริบสลัก EIGHT-FRONT VICTOR',
    backInscriptionTh: 'บันทึกการเอาชนะมหาศึก 8 กองทัพอย่างเด็ดขาด',
    emblem: 'ace_destroyer',
    target: 1,
    points: 145,
    statKey: 'eightTeamVictories',
    unitLabelTh: 'ชัยชนะ',
  },
  {
    num: 44,
    id: 'sixteen_nation_conqueror',
    titleTh: 'มหาศึกสิบหกกองทัพ',
    titleEn: '16-Team Grand Warlord',
    descriptionTh: 'บัญชาการในห้องยุทธการขนาดสูงสุด (12–16 ทีมพร้อมกัน)',
    tier: 'gold',
    category: 'multiplayer',
    factionId: FactionId.PhantomOrder,
    centralIcon: 'Sixteen-Ray Imperial Sunburst',
    architecturalDesign: 'เหรียญรัศมีสิบหกแฉกทองคำสลับไทเทเนียมดำ สะท้อนขนาดมหึมาของสงคราม',
    frontReliefTh: 'รัศมี 16 กองทัพแผ่รอบศูนย์กลางเอกภพ',
    sideEdgeTh: 'ขอบฟันเฟืองละเอียด 16 ซี่รอบวง',
    backInscriptionTh: 'ตราห้องยุทธการระดับสูงสุด 16 กองทัพ',
    emblem: 'grand_marshal',
    target: 1,
    points: 135,
    statKey: 'grandWarRoomMatches',
    unitLabelTh: 'มหาศึก',
  },
  {
    num: 45,
    id: 'supreme_coalition_marshal',
    titleTh: 'จอมพลพันธมิตรเอกภพ',
    titleEn: 'Supreme Coalition Marshal',
    descriptionTh: 'คว้าชัยชนะในสมรภูมิหลายกองทัพ (4–16 ทีม) สะสมครบ 5 ครั้ง',
    tier: 'platinum',
    category: 'multiplayer',
    factionId: 'ALL_FACTIONS',
    centralIcon: 'Crowned Coalition Globe & Sabers',
    architecturalDesign: 'เหรียญแพลทินัมควอนตัมประดับมงกุฎพันธมิตรและดาบไขว้คู่',
    frontReliefTh: 'ลูกโลกพันธมิตรใต้มงกุฎแพลทินัมและช่อมะกอกควอนตัม',
    sideEdgeTh: 'ขอบแพลทินัมคู่สลัก SUPREME COALITION',
    backInscriptionTh: 'เกียรติคุณสูงสุดแห่งห้องยุทธการพหุภาคี',
    emblem: 'grand_marshal',
    target: 5,
    points: 195,
    statKey: 'multiTeamVictories',
    unitLabelTh: 'ชัยชนะ',
  },

  // ==================== 46–50: LEGENDARY ====================
  {
    num: 46,
    id: 'grand_marshal',
    titleTh: 'จอมพลสี่มหาอำนาจ',
    titleEn: 'Grand Marshal of Four Factions',
    descriptionTh: 'นำทัพคว้าชัยชนะครบทั้ง 4 มหาอำนาจต้นฉบับ (NEO CORPS, IRON REIGN, VOID SYNDICATE, TITAN FEDERATION)',
    tier: 'platinum',
    category: 'legendary',
    factionId: 'ALL_FACTIONS',
    centralIcon: 'Quad-Faction Sovereign Star',
    architecturalDesign: 'เหรียญแพลทินัมสี่กลีบผสานสัญลักษณ์ทั้ง 4 มหาอำนาจไว้รอบแกนแอมบริออน',
    frontReliefTh: 'ดาราสี่มหาอำนาจส่องประกายเหนือมงกุฎจอมพลสูงสุด',
    sideEdgeTh: 'ขอบแพลทินัมสลักชื่อ 4 มหาอำนาจต้นฉบับ',
    backInscriptionTh: 'ทำเนียบจอมพลผู้เชี่ยวชาญหลักนิยมครบทั้ง 4 กองทัพ',
    emblem: 'grand_marshal',
    target: 4,
    points: 250,
    statKey: 'factionsWonCount',
    unitLabelTh: 'ฝ่าย',
  },
  {
    num: 47,
    id: 'centurion_executioner',
    titleTh: 'ราชันย์สมรภูมิร้อยศพ',
    titleEn: 'Apex War Centurion',
    descriptionTh: 'ทำลายยูนิตข้าศึกสะสมตลอดอาชีพการรบครบ 250 ยูนิต',
    tier: 'gold',
    category: 'legendary',
    factionId: 'ALL_FACTIONS',
    centralIcon: 'Twin Laurel Skulls & Plasma Cross',
    architecturalDesign: 'เหรียญทองคำหนักพิเศษประดับกางเขนพลาสมาและช่อมะกอกนักรบ',
    frontReliefTh: 'กางเขนศึกทองคำเหนือโล่เกียรติยศระดับตำนาน',
    sideEdgeTh: 'ขอบทองคำหนาสลัก CENTURION-250',
    backInscriptionTh: 'บันทึกสถิติสังหารสะสม 250 ยูนิตในสงครามนีออน',
    emblem: 'ace_destroyer',
    target: 250,
    points: 175,
    statKey: 'totalKills',
    unitLabelTh: 'ยูนิต',
  },
  {
    num: 48,
    id: 'eternal_conqueror',
    titleTh: 'ผู้พิชิตนิรันดร์',
    titleEn: 'Eternal Conqueror',
    descriptionTh: 'คว้าชัยชนะในสมรภูมิสะสมตลอดอาชีพครบ 10 ครั้ง',
    tier: 'platinum',
    category: 'legendary',
    factionId: 'ALL_FACTIONS',
    centralIcon: 'Eternal Flame Crown & Scepter',
    architecturalDesign: 'เหรียญแพลทินัมควอนตัมประดับคทาบัญชาการและมงกุฎเปลวไฟนิรันดร์',
    frontReliefTh: 'คทาและมงกุฎผู้พิชิตกลางรัศมีดาวสิบดวง',
    sideEdgeTh: 'ขอบแพลทินัมเจียระไนสลัก ETERNAL CONQUEROR',
    backInscriptionTh: 'จารึกนามผู้พิชิต 10 สมรภูมิแห่งประวัติศาสตร์',
    emblem: 'first_victory',
    target: 10,
    points: 210,
    statKey: 'victories',
    unitLabelTh: 'ชัยชนะ',
  },
  {
    num: 49,
    id: 'supreme_ai_slayer',
    titleTh: 'ผู้สยบจอมพลเอไอสูงสุด',
    titleEn: 'Supreme AI Slayer',
    descriptionTh: 'เอาชนะกองทัพ AI ระดับสูง (Commander / General / Supreme AI)',
    tier: 'platinum',
    category: 'legendary',
    factionId: 'ALL_FACTIONS',
    centralIcon: 'Shattered Neural Crown',
    architecturalDesign: 'เหรียญแพลทินัมฝังลายวงจรประสาทเทียมที่ถูกผ่าด้วยดาบแสงผู้บัญชาการ',
    frontReliefTh: 'มงกุฎปัญญาประดิษฐ์ที่ถูกพิชิตโดยกลยุทธ์มนุษย์',
    sideEdgeTh: 'ขอบแพลทินัมสลัก HYBRID SUPREME DEFEATED',
    backInscriptionTh: 'เกียรติประวัติการเอาชนะระบบผู้บัญชาการ AI ขั้นสูงสุด',
    emblem: 'mech_slayer',
    target: 1,
    points: 230,
    statKey: 'supremeAiVictories',
    unitLabelTh: 'ชัยชนะ',
  },
  {
    num: 50,
    id: 'shattered_cosmos_sovereign',
    titleTh: 'มหาจักรพรรดิเอกภพที่แตกสลาย',
    titleEn: 'Sovereign of the Shattered Cosmos',
    descriptionTh: 'พิชิตเหรียญตราเกียรติยศทางการทหารสะสมครบ 35 เหรียญขึ้นไป',
    tier: 'platinum',
    category: 'legendary',
    factionId: 'ALL_FACTIONS',
    centralIcon: 'Ambrion Cosmos Sovereign Medallion',
    architecturalDesign: 'มหาเหรียญตราสูงสุดรุ่น 50 แพ็คแพลทินัมควอนตัมผสานทองคำ 24K และแกนแอมบริออน',
    frontReliefTh: 'ดวงดาวเอกภพที่แตกสลายล้อมด้วยวงแหวนเกียรติยศ 10 หมวด',
    sideEdgeTh: 'ขอบคู่แพลทินัม-ทองคำสลัก MEDAL 50 · SOVEREIGN OF NEW EARTH',
    backInscriptionTh: 'เหรียญเกียรติยศลำดับที่ 50 สูงสุดแห่ง NEON WAR OF THE NEW EARTH',
    emblem: 'grand_marshal',
    target: 35,
    points: 350,
    statKey: 'medalsUnlockedTotal',
    unitLabelTh: 'เหรียญ',
  },
];

export const ACHIEVEMENT_DEFINITIONS: readonly AchievementDefinition[] =
  MEDAL_SEEDS.map(buildMedal);

export const ACHIEVEMENT_BY_ID: Readonly<Record<string, AchievementDefinition>> =
  Object.fromEntries(ACHIEVEMENT_DEFINITIONS.map((m) => [m.id, m]));

const MAX_POINTS = ACHIEVEMENT_DEFINITIONS.reduce((acc, a) => acc + a.points, 0);

const STORAGE_KEY = 'neon_war_achievements_v1';

interface PersistedAchievementStore {
  stats: CareerCombatStats;
  unlocked: Record<string, AchievementUnlockRecord>;
  factionsWon: FactionId[];
}

export function createEmptyStats(): CareerCombatStats {
  return {
    totalKills: 0,
    bestKillStreak: 0,
    vehiclesDestroyed: 0,
    aircraftDestroyed: 0,
    navalDestroyed: 0,
    mechsDestroyed: 0,
    buildingsDestroyed: 0,
    commandCoresDestroyed: 0,
    wallsDestroyed: 0,
    buildingsConstructed: 0,
    unitsTrained: 0,
    crystalsHarvested: 0,
    techsCompleted: 0,
    abilitiesCast: 0,
    veteranPromotions: 0,
    heroicPromotions: 0,
    nukesLaunched: 0,
    victories: 0,
    factionsWonCount: 0,
    defenseStructuresBuilt: 0,
    baseDefenseKills: 0,
    structuresRepaired: 0,
    maxFogExploredPct: 0,
    reconOperations: 0,
    campaignVictories: 0,
    multiTeamMatchesPlayed: 0,
    alliedVictories: 0,
    eightTeamVictories: 0,
    grandWarRoomMatches: 0,
    multiTeamVictories: 0,
    supremeAiVictories: 0,
    medalsUnlockedTotal: 0,
  };
}

export function getCommanderRank(points: number): { th: string; en: string } {
  if (points >= 3200) return { th: 'มหาจักรพรรดิเอกภพ', en: 'Sovereign of the Cosmos' };
  if (points >= 2200) return { th: 'จอมพลเอกภพ', en: 'Supreme Field Marshal' };
  if (points >= 1400) return { th: 'พลเอกยุทธศาสตร์', en: 'Strategic General' };
  if (points >= 800) return { th: 'พลโทแนวหน้า', en: 'Vanguard Lieutenant General' };
  if (points >= 400) return { th: 'พันเอกผู้บัญชาการ', en: 'Strike Colonel' };
  if (points >= 160) return { th: 'พันตรีจู่โจม', en: 'Tactical Major' };
  if (points >= 50) return { th: 'ร้อยเอกแนวหน้า', en: 'Frontline Captain' };
  return { th: 'ร้อยตรีฝึกหัด', en: 'Field Lieutenant' };
}

const DEFENSE_BUILDING_TYPES = new Set<BuildingTypeId>([
  BuildingTypeId.FortifiedWall,
  BuildingTypeId.DefenseTower,
  BuildingTypeId.ArtilleryTurret,
  BuildingTypeId.IronBunkerNetwork,
  BuildingTypeId.NovaAegisGrid,
]);

const RECON_BUILDING_TYPES = new Set<BuildingTypeId>([
  BuildingTypeId.TacticalRadarDepot,
  BuildingTypeId.RadarStation,
  BuildingTypeId.QuantumScanner,
  BuildingTypeId.SatelliteUplink,
  BuildingTypeId.ReconTower,
]);

const HIGH_TIER_AI_DIFFICULTIES = new Set<AiDifficulty>([
  AiDifficulty.Commander,
  AiDifficulty.General,
  AiDifficulty.SupremeAI,
  AiDifficulty.Brutal,
]);

export class CombatAchievementManager {
  private stats: CareerCombatStats = createEmptyStats();
  private unlocked: Record<string, AchievementUnlockRecord> = {};
  private factionsWon: Set<FactionId> = new Set();
  private recentKillTimestampsMs: number[] = [];
  private listeners: Set<(snap: AchievementsSnapshot) => void> = new Set();
  private unlockListeners: Set<(toast: AchievementToastPayload) => void> = new Set();
  private toastSeq = 0;
  private persistEnabled: boolean;
  private matchMultiTeamCounted = false;

  constructor(persistEnabled = true) {
    this.persistEnabled = persistEnabled;
    if (persistEnabled) {
      this.loadFromStorage();
    }
  }

  private loadFromStorage(): void {
    if (typeof window === 'undefined' || !window.localStorage) return;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as PersistedAchievementStore;
      if (parsed && typeof parsed === 'object') {
        const base = createEmptyStats();
        if (parsed.stats && typeof parsed.stats === 'object') {
          for (const key of Object.keys(base) as Array<keyof CareerCombatStats>) {
            const val = parsed.stats[key];
            if (typeof val === 'number' && Number.isFinite(val) && val >= 0) {
              base[key] = val;
            }
          }
        }
        this.stats = base;
        if (parsed.unlocked && typeof parsed.unlocked === 'object') {
          this.unlocked = { ...parsed.unlocked };
        }
        if (Array.isArray(parsed.factionsWon)) {
          for (const fid of parsed.factionsWon) {
            if (Object.values(FactionId).includes(fid)) {
              this.factionsWon.add(fid);
            }
          }
          this.stats.factionsWonCount = Math.max(
            this.stats.factionsWonCount,
            this.factionsWon.size,
          );
        }
        this.stats.medalsUnlockedTotal = Object.keys(this.unlocked).length;
      }
    } catch {
      // Ignore malformed storage gracefully
    }
  }

  private saveToStorage(): void {
    if (!this.persistEnabled || typeof window === 'undefined' || !window.localStorage) return;
    try {
      const payload: PersistedAchievementStore = {
        stats: this.stats,
        unlocked: this.unlocked,
        factionsWon: Array.from(this.factionsWon),
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore quota errors
    }
  }

  getSnapshot(): AchievementsSnapshot {
    let totalPoints = 0;
    let unlockedCount = 0;
    for (const def of ACHIEVEMENT_DEFINITIONS) {
      if (this.unlocked[def.id]) {
        unlockedCount++;
        totalPoints += def.points;
      }
    }
    const rank = getCommanderRank(totalPoints);
    return {
      stats: { ...this.stats },
      unlocked: { ...this.unlocked },
      factionsWon: Array.from(this.factionsWon),
      unlockedCount,
      totalCount: ACHIEVEMENT_DEFINITIONS.length,
      totalPoints,
      maxPoints: MAX_POINTS,
      commanderRankTh: rank.th,
      commanderRankEn: rank.en,
    };
  }

  getProgress(def: AchievementDefinition): {
    current: number;
    target: number;
    pct: number;
    unlocked: boolean;
  } {
    const current = Math.max(0, Math.floor(this.stats[def.statKey] ?? 0));
    const unlocked = Boolean(this.unlocked[def.id]);
    const pct = unlocked
      ? 100
      : Math.min(100, Math.round((current / Math.max(1, def.target)) * 100));
    return { current, target: def.target, pct, unlocked };
  }

  subscribe(listener: (snap: AchievementsSnapshot) => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  subscribeUnlocks(listener: (toast: AchievementToastPayload) => void): () => void {
    this.unlockListeners.add(listener);
    return () => {
      this.unlockListeners.delete(listener);
    };
  }

  private emitChange(): void {
    const snap = this.getSnapshot();
    for (const listener of this.listeners) {
      listener(snap);
    }
  }

  private evaluateUnlocks(nowMs: number): AchievementToastPayload[] {
    const newlyUnlocked: AchievementToastPayload[] = [];
    // Run up to 2 passes so MEDAL_50 (medalsUnlockedTotal) unlocks immediately once threshold is reached
    for (let pass = 0; pass < 2; pass++) {
      this.stats.medalsUnlockedTotal = Object.keys(this.unlocked).length;
      let unlockedInPass = 0;
      for (const def of ACHIEVEMENT_DEFINITIONS) {
        if (this.unlocked[def.id]) continue;
        const val = this.stats[def.statKey] ?? 0;
        if (val >= def.target) {
          const record: AchievementUnlockRecord = { id: def.id, unlockedAt: nowMs };
          this.unlocked[def.id] = record;
          unlockedInPass++;
          const payload: AchievementToastPayload = {
            toastId: `medal_${++this.toastSeq}_${def.id}`,
            definition: def,
            unlockedAt: nowMs,
          };
          newlyUnlocked.push(payload);
        }
      }
      if (unlockedInPass === 0) break;
    }
    this.stats.medalsUnlockedTotal = Object.keys(this.unlocked).length;

    if (newlyUnlocked.length > 0) {
      for (const toast of newlyUnlocked) {
        for (const listener of this.unlockListeners) {
          listener(toast);
        }
      }
    }
    return newlyUnlocked;
  }

  /**
   * Real-time exploration & defensive repair tracker called from live simulation updates (zero mocks).
   */
  recordLiveTelemetry(
    metrics: { fogExploredPct?: number; structuresRepairedDelta?: number },
    nowMs = Date.now(),
  ): AchievementToastPayload[] {
    let dirty = false;
    if (
      typeof metrics.fogExploredPct === 'number' &&
      Number.isFinite(metrics.fogExploredPct) &&
      metrics.fogExploredPct > this.stats.maxFogExploredPct
    ) {
      this.stats.maxFogExploredPct = Math.min(100, Math.round(metrics.fogExploredPct));
      dirty = true;
    }
    if (
      typeof metrics.structuresRepairedDelta === 'number' &&
      metrics.structuresRepairedDelta > 0
    ) {
      this.stats.structuresRepaired += Math.floor(metrics.structuresRepairedDelta);
      dirty = true;
    }
    if (!dirty) return [];
    const unlockedNow = this.evaluateUnlocks(nowMs);
    this.saveToStorage();
    this.emitChange();
    return unlockedNow;
  }

  processSimulationEvent(
    ev: SimulationEvent,
    context?: AchievementEventContext,
    nowMs = Date.now(),
  ): AchievementToastPayload[] {
    let dirty = false;

    if (
      typeof context?.fogExploredPct === 'number' &&
      context.fogExploredPct > this.stats.maxFogExploredPct
    ) {
      this.stats.maxFogExploredPct = Math.min(100, Math.round(context.fogExploredPct));
      dirty = true;
    }

    if (ev.type === 'simulation_reset') {
      this.recentKillTimestampsMs = [];
      this.matchMultiTeamCounted = false;
      const teamCount = ev.config?.teamCount ?? context?.teamCount ?? 2;
      if (teamCount >= 4) {
        this.stats.multiTeamMatchesPlayed += 1;
        this.matchMultiTeamCounted = true;
        dirty = true;
      }
      if (teamCount >= 12) {
        this.stats.grandWarRoomMatches += 1;
        dirty = true;
      }
      if (!dirty) return [];
      const unlockedNow = this.evaluateUnlocks(nowMs);
      this.saveToStorage();
      this.emitChange();
      return unlockedNow;
    }

    if (ev.type === 'unit_destroyed' && ev.team !== PLAYER_TEAM && ev.killerTeam === PLAYER_TEAM) {
      this.stats.totalKills += 1;
      if (context?.nearPlayerBase) {
        this.stats.baseDefenseKills += 1;
      }
      this.recentKillTimestampsMs.push(nowMs);
      const cutoff = nowMs - 10_000;
      this.recentKillTimestampsMs = this.recentKillTimestampsMs.filter((t) => t >= cutoff);
      if (this.recentKillTimestampsMs.length > this.stats.bestKillStreak) {
        this.stats.bestKillStreak = this.recentKillTimestampsMs.length;
      }

      const tpl = UNIT_TEMPLATES[ev.classId];
      if (tpl) {
        if (tpl.category === UnitCategory.Aircraft || tpl.category === UnitCategory.Drone) {
          this.stats.aircraftDestroyed += 1;
        } else if (tpl.category === UnitCategory.Naval) {
          this.stats.navalDestroyed += 1;
        } else if (
          tpl.category === UnitCategory.Walker ||
          tpl.category === UnitCategory.Experimental
        ) {
          this.stats.mechsDestroyed += 1;
        } else if (tpl.category === UnitCategory.Vehicle || tpl.category === UnitCategory.Artillery) {
          this.stats.vehiclesDestroyed += 1;
        }
      }
      dirty = true;
    } else if (ev.type === 'building_destroyed' && ev.team !== PLAYER_TEAM) {
      if (ev.killerTeam === undefined || ev.killerTeam === PLAYER_TEAM) {
        this.stats.buildingsDestroyed += 1;
        if (ev.typeId === BuildingTypeId.CommandCore) {
          this.stats.commandCoresDestroyed += 1;
        }
        if (ev.typeId === BuildingTypeId.FortifiedWall) {
          this.stats.wallsDestroyed += 1;
        }
        dirty = true;
      }
    } else if (ev.type === 'building_complete' && ev.team === PLAYER_TEAM) {
      this.stats.buildingsConstructed += 1;
      if (DEFENSE_BUILDING_TYPES.has(ev.typeId)) {
        this.stats.defenseStructuresBuilt += 1;
      }
      if (RECON_BUILDING_TYPES.has(ev.typeId)) {
        this.stats.reconOperations += 1;
      }
      dirty = true;
    } else if (ev.type === 'unit_trained' && ev.team === PLAYER_TEAM) {
      this.stats.unitsTrained += 1;
      dirty = true;
    } else if (ev.type === 'crystal_deposited' && ev.team === PLAYER_TEAM) {
      this.stats.crystalsHarvested += Math.max(0, Math.round(ev.crystals));
      dirty = true;
    } else if (ev.type === 'tech_completed' && ev.team === PLAYER_TEAM) {
      this.stats.techsCompleted += 1;
      dirty = true;
    } else if (ev.type === 'tactical_ability_cast' && ev.team === PLAYER_TEAM) {
      this.stats.abilitiesCast += 1;
      if (
        ev.abilityId === 'tactical_radar' ||
        ev.abilityId === 'stealth_scan' ||
        ev.abilityId === 'orbital_satellite' ||
        ev.abilityId === 'recon_drone'
      ) {
        this.stats.reconOperations += 1;
      }
      dirty = true;
    } else if (ev.type === 'unit_promoted' && ev.team === PLAYER_TEAM) {
      this.stats.veteranPromotions += 1;
      if (ev.rank === VeterancyRank.Heroic) {
        this.stats.heroicPromotions += 1;
      }
      dirty = true;
    } else if (ev.type === 'nuclear_detonation' && ev.team === PLAYER_TEAM) {
      this.stats.nukesLaunched += 1;
      dirty = true;
    } else if (ev.type === 'match_ended' && ev.outcome === MatchOutcome.Victory) {
      this.stats.victories += 1;
      if (context?.playerFactionId) {
        this.factionsWon.add(context.playerFactionId);
        this.stats.factionsWonCount = this.factionsWon.size;
      }
      if (context?.isCampaign) {
        this.stats.campaignVictories += 1;
      }
      const teamCount = context?.teamCount ?? 2;
      if (teamCount >= 4) {
        this.stats.multiTeamVictories += 1;
        if (!this.matchMultiTeamCounted) {
          this.stats.multiTeamMatchesPlayed += 1;
          this.matchMultiTeamCounted = true;
        }
      }
      if (teamCount >= 8) {
        this.stats.eightTeamVictories += 1;
      }
      if (context?.hasAllies) {
        this.stats.alliedVictories += 1;
      }
      if (context?.difficulty && HIGH_TIER_AI_DIFFICULTIES.has(context.difficulty)) {
        this.stats.supremeAiVictories += 1;
      }
      dirty = true;
    }

    if (!dirty) return [];

    const unlockedNow = this.evaluateUnlocks(nowMs);
    this.saveToStorage();
    this.emitChange();
    return unlockedNow;
  }

  resetProgress(): void {
    this.stats = createEmptyStats();
    this.unlocked = {};
    this.factionsWon.clear();
    this.recentKillTimestampsMs = [];
    this.matchMultiTeamCounted = false;
    this.saveToStorage();
    this.emitChange();
  }
}

export const achievementManager = new CombatAchievementManager(true);
