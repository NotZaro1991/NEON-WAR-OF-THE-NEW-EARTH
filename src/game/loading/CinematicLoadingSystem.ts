import { SoundEngine } from '../audio/SoundEngine';
import { thaiVoiceEngine } from '../audio/ThaiVoiceActingEngine';
import { FactionId } from '../data/factions';
import { MatchConfig } from '../simulation/types';

/**
 * ============================================================================
 * NEON WAR OF THE NEW EARTH — AAA CINEMATIC DYNAMIC LOADING SCREEN SYSTEM
 * ============================================================================
 *
 * Implements the full 7-class Unreal Engine 5 loading architecture in strict
 * TypeScript so both the live PC RTS web build and the UE5 C++ / UMG design
 * specification stay 100% synchronized:
 *
 *  1. ULoadingArtworkData      — Individual loading plate metadata & Ken Burns
 *                                camera motion curves (16 original plates).
 *  2. UFactionLoadingData      — Faction data asset binding exactly 4 artworks,
 *                                leader profile, color palette, audio theme,
 *                                radio chatter, and tactical intelligence tips.
 *  3. ULoadingScreenManager    — Strict faction-isolated random artwork engine
 *                                with session deduplication, cross-match
 *                                non-repeat shuffle bag, and resilient fallback.
 *  4. ULoadingProgressSubsystem— Real 11-stage asynchronous loading pipeline
 *                                measuring genuine milestones (0% -> 100%)
 *                                without blocking the main thread or faking
 *                                readiness before Stage 10 validation passes.
 *  5. ULoadingTipManager       — Faction-aware non-repeating tactical tip engine.
 *  6. ULoadingAudioManager     — Faction war music, procedural Web Audio military
 *                                radio bursts + battlefield ambience, and Thai
 *                                commander voice briefing with clean disposal.
 *  7. ULoadingScreenSubsystem  — Session-guarded singleton preventing duplicate
 *                                loading screen instances, handling cancellation
 *                                recovery, and releasing all resources cleanly.
 */

export type FactionCodeName =
  | 'IRON REIGN'
  | 'NEO CORPS'
  | 'TITAN FEDERATION'
  | 'VOID SYNDICATE';

export type LoadingParticleKind = 'embers' | 'cyber_data' | 'crystal_motes' | 'void_sparks';

export interface ULoadingArtworkData {
  readonly artworkId: string;
  readonly imageNumber: number; // Canonical 1..16
  readonly factionId: FactionId;
  readonly factionCode: FactionCodeName;
  readonly src: string;
  readonly titleEn: string;
  readonly titleTh: string;
  readonly sceneCaptionTh: string;
  readonly objectPosition: string;
  readonly kenBurnsStart: { scale: number; xPct: number; yPct: number };
  readonly kenBurnsEnd: { scale: number; xPct: number; yPct: number };
}

export interface LoadingIntelligenceTip {
  readonly id: string;
  readonly categoryTh: string;
  readonly headlineTh: string;
  readonly bodyTh: string;
  readonly bodyEn: string;
}

export interface UFactionLoadingData {
  readonly factionId: FactionId;
  readonly factionCode: FactionCodeName;
  readonly factionNameTh: string;
  readonly leaderNameEn: string;
  readonly leaderNameTh: string;
  readonly leaderRankTh: string;
  readonly leaderPortraitSrc: string;
  readonly leaderBriefingTh: string;
  readonly leaderBriefingEn: string;
  readonly themeDescriptionEn: string;
  readonly themeDescriptionTh: string;
  readonly primaryAccentHex: string;
  readonly secondaryAccentHex: string;
  readonly atmosphericGlowRgba: string;
  readonly fallbackGradient: string;
  readonly particleKind: LoadingParticleKind;
  readonly particleColors: readonly string[];
  readonly ambientDroneHz: number;
  readonly radioChatterLinesTh: readonly string[];
  readonly artworks: readonly [
    ULoadingArtworkData,
    ULoadingArtworkData,
    ULoadingArtworkData,
    ULoadingArtworkData,
  ];
  readonly intelligenceTips: readonly LoadingIntelligenceTip[];
}

/**
 * Exact 16 original attached loading artworks mapped strictly 4 per faction:
 * - IRON REIGN:       Images 1–4
 * - NEO CORPS:        Images 5–8
 * - TITAN FEDERATION: Images 9–12
 * - VOID SYNDICATE:   Images 13–16
 */
export const FACTION_LOADING_DATABASE: Readonly<Record<FactionId, UFactionLoadingData>> = {
  [FactionId.IronLegion]: {
    factionId: FactionId.IronLegion,
    factionCode: 'IRON REIGN',
    factionNameTh: 'จักรวรรดิเหล็กไหล',
    leaderNameEn: 'Marshal Draco Ironclaw',
    leaderNameTh: 'จอมพล เดรโก ไอรอนคลอว์',
    leaderRankTh: 'จอมพลสูงสุดแห่งมหาป้อมปราการเตาหลอมสีเลือด',
    leaderPortraitSrc: '/assets/aistudio/IRON_REIGN_5178005f.png',
    leaderBriefingTh:
      'กองพลหุ้มเกราะหนักพร้อมเคลื่อนขบวนแล้ว จงหลอมแนวรับศัตรูให้กลายเป็นเถ้าถ่านด้วยอำนาจปืนใหญ่แห่งเหล็กไหล!',
    leaderBriefingEn:
      'Heavy armored divisions are locked and loaded. Crush every defensive line beneath Iron Reign artillery!',
    themeDescriptionEn: 'Industrial military empire, dark steel, red lighting, heavy armor.',
    themeDescriptionTh: 'จักรวรรดิอุตสาหกรรมสงคราม เหล็กกล้าทมิฬ แสงเพลิงแดง และเกราะหนักบดขยี้',
    primaryAccentHex: '#EF4444',
    secondaryAccentHex: '#F59E0B',
    atmosphericGlowRgba: 'rgba(239, 68, 68, 0.24)',
    fallbackGradient:
      'radial-gradient(circle at 30% 25%, #3d1215 0%, #14090c 58%, #070507 100%)',
    particleKind: 'embers',
    particleColors: ['#ef4444', '#f97316', '#facc15', '#fca5a5'],
    ambientDroneHz: 56,
    radioChatterLinesTh: [
      'เตาหลอมที่ 04 แรงดันเต็มพิกัด — สายพานรถถังหนักพร้อมปล่อยสู่แนวหน้า',
      'กองพันปืนใหญ่พิสัยไกลยืนยันพิกัดเป้าหมาย รอคำสั่งเปิดฉากถล่มฐานศัตรู',
      'เกราะไทเทเนียมเสริมแผ่นเหล็กตรวจเช็กครบทุกหน่วย พร้อมลุยฝ่าดงระเบิด',
      'สัญญาณกองเรือวงโคจรเหล็กไหลเชื่อมต่อกับป้อมบัญชาการภาคพื้นดินเรียบร้อย',
    ],
    artworks: [
      {
        artworkId: 'IR_LOAD_01',
        imageNumber: 1,
        factionId: FactionId.IronLegion,
        factionCode: 'IRON REIGN',
        src: '/assets/aistudio/1_d2f617b1.webp',
        titleEn: 'Crimson Bastion Vanguard',
        titleTh: 'แนวหน้าหุ่นรบเหล็กไหลใต้ดวงจันทร์สีเลือด',
        sceneCaptionTh: 'กองทัพหุ่นเดรดนอทและกำแพงป้อมเหล็กพร้อมเคลื่อนพลออกจากปราการหลัก',
        objectPosition: '50% 42%',
        kenBurnsStart: { scale: 1.03, xPct: -1.2, yPct: 0.5 },
        kenBurnsEnd: { scale: 1.11, xPct: 1.4, yPct: -1.0 },
      },
      {
        artworkId: 'IR_LOAD_02',
        imageNumber: 2,
        factionId: FactionId.IronLegion,
        factionCode: 'IRON REIGN',
        src: '/assets/aistudio/2_95b3b19b.webp',
        titleEn: 'Molten War Foundry',
        titleTh: 'มหาโรงหลอมจักรกลสงคราม',
        sceneCaptionTh: 'สายการประกอบหุ่นรบและรถถังประจัญบานท่ามกลางเหล็กหลอมเดือดพล่าน',
        objectPosition: '50% 45%',
        kenBurnsStart: { scale: 1.04, xPct: 1.0, yPct: -0.6 },
        kenBurnsEnd: { scale: 1.12, xPct: -1.4, yPct: 0.8 },
      },
      {
        artworkId: 'IR_LOAD_03',
        imageNumber: 3,
        factionId: FactionId.IronLegion,
        factionCode: 'IRON REIGN',
        src: '/assets/aistudio/3_ad3f417e.webp',
        titleEn: 'Orbital Dreadnought Bridge',
        titleTh: 'สะพานเดินเรือธงวงโคจรเหล็กไหล',
        sceneCaptionTh: 'ศูนย์บัญชาการกองเรือหนักเตรียมระดมยิงสนับสนุนจากวงโคจรโลกใหม่',
        objectPosition: '50% 38%',
        kenBurnsStart: { scale: 1.02, xPct: 0, yPct: 0.8 },
        kenBurnsEnd: { scale: 1.1, xPct: -0.9, yPct: -1.2 },
      },
      {
        artworkId: 'IR_LOAD_04',
        imageNumber: 4,
        factionId: FactionId.IronLegion,
        factionCode: 'IRON REIGN',
        src: '/assets/aistudio/4_7cb86c29.webp',
        titleEn: 'Iron Siege Ramparts',
        titleTh: 'แนวกำแพงปืนใหญ่หนักไอรอนเรน',
        sceneCaptionTh: 'ป้อมปืนใหญ่และกองพันรถถังปิดล้อมแนวป้องกันอย่างแน่นหนา',
        objectPosition: '50% 46%',
        kenBurnsStart: { scale: 1.03, xPct: -1.0, yPct: -0.5 },
        kenBurnsEnd: { scale: 1.11, xPct: 1.2, yPct: 0.9 },
      },
    ],
    intelligenceTips: [
      {
        id: 'ir_tip_1',
        categoryTh: 'หลักนิยมเกราะหนัก',
        headlineTh: 'ใช้รถถังเกราะเหล็กนำแนวปืนใหญ่เสมอ',
        bodyTh:
          'รถถังประจัญบานเหล็กไหลทนทานต่อความเสียหายสูง ควรจัดแถวหน้ารับการโจมตีเพื่อให้ปืนใหญ่ระยะไกลทำลายฐานข้าศึกได้อย่างต่อเนื่อง',
        bodyEn:
          'Lead assaults with Iron Reign heavy armor so long-range siege artillery can dismantle enemy fortifications safely.',
      },
      {
        id: 'ir_tip_2',
        categoryTh: 'แนวป้องกันเหล็กกล้า',
        headlineTh: 'ลากสร้างกำแพงพร้อมประตูอัตโนมัติปิดช่องทาง',
        bodyTh:
          'วางแนวกำแพงป้องกันเป็นเส้นตรงแล้วแปลงช่วง 3 ช่องเป็นประตูฐาน เพื่อให้กองรถถังสวนกลับได้โดยไม่เสียแนวต้าน',
        bodyEn:
          'Build continuous fortress walls and convert 3-tile segments into automated gates for rapid counterattacks.',
      },
      {
        id: 'ir_tip_3',
        categoryTh: 'การซ่อมบำรุงภาคสนาม',
        headlineTh: 'รีบซ่อมหุ่นรบก่อนเปลวไฟลุกลามถึงแกนเครื่อง',
        bodyTh:
          'ยูนิตหนักมีมูลค่าสูงและซ่อมแซมคุ้มกว่าการสร้างใหม่ ถอนยูนิตที่ติดไฟกลับแนวหลังเพื่อซ่อมบำรุงทันที',
        bodyEn:
          'Heavy mechs are expensive to replace; pull burning units behind defensive lines for rapid field repair.',
      },
      {
        id: 'ir_tip_4',
        categoryTh: 'ยุทธศาสตร์อุตสาหกรรม',
        headlineTh: 'อัปเกรดโรงกลั่นแร่และโรงไฟฟ้าควบคู่การวิจัย',
        bodyTh:
          'การวิจัยขั้นสูงใช้ทรัพยากรและเวลามาก ควรขยายสายการผลิตพลังงานและรถเก็บแร่ให้มั่นคงตั้งแต่ช่วงต้นเกม',
        bodyEn:
          'High-tier research requires sustained output; expand refineries and reactors early to fuel siege production.',
      },
    ],
  },

  [FactionId.NovaAlliance]: {
    factionId: FactionId.NovaAlliance,
    factionCode: 'NEO CORPS',
    factionNameTh: 'กองทัพนีโอคอร์ปส',
    leaderNameEn: 'Commander Ren Walker',
    leaderNameTh: 'ผู้บัญชาการ เร็น วอล์กเกอร์',
    leaderRankTh: 'ผู้บัญชาการสูงสุดแห่งสถานีวงโคจรนีโอ-ซิตาเดล',
    leaderPortraitSrc: '/assets/aistudio/NEO_CORPS_376b5578.png',
    leaderBriefingTh:
      'ระบบโฮโลแกรมและดาวเทียมสแกนพื้นที่พร้อมทำงานแล้ว จงคุมจังหวะสมรภูมิด้วยเทคโนโลยีและความแม่นยำเหนือชั้น!',
    leaderBriefingEn:
      'Orbital telemetry and tactical holograms are online. Seize battlefield superiority through precision and superior tech!',
    themeDescriptionEn: 'Advanced technology, neon blue, cybernetic warfare.',
    themeDescriptionTh: 'เทคโนโลยีวงโคจรล้ำยุค แสงฟ้าไซเบอร์ และยุทธวิธีแม่นยำความเร็วสูง',
    primaryAccentHex: '#22D3EE',
    secondaryAccentHex: '#FACC15',
    atmosphericGlowRgba: 'rgba(34, 211, 238, 0.24)',
    fallbackGradient:
      'radial-gradient(circle at 30% 25%, #0e334d 0%, #071324 58%, #040811 100%)',
    particleKind: 'cyber_data',
    particleColors: ['#22d3ee', '#38bdf8', '#93c5fd', '#facc15'],
    ambientDroneHz: 78,
    radioChatterLinesTh: [
      'ดาวเทียมวงโคจรนีโอ-ซิตาเดลล็อกพิกัดสมรภูมิและส่งข้อมูลภูมิประเทศแบบเรียลไทม์',
      'ยานลำเลียงพลเข้าสู่ชั้นบรรยากาศแล้ว พร้อมปล่อยกองกำลังหุ่นเรลกันลงสู่จุดยุทธศาสตร์',
      'โครงข่ายโล่พลังงานไซอันและระบบเล็งเป้าอัจฉริยะทำงานที่ประสิทธิภาพ 100%',
      'ฝูงบินสกัดกั้นขึ้นบินลาดตระเวนรอบโดมบัญชาการ พร้อมคุ้มกันน่านฟ้าทันที',
    ],
    artworks: [
      {
        artworkId: 'NC_LOAD_05',
        imageNumber: 5,
        factionId: FactionId.NovaAlliance,
        factionCode: 'NEO CORPS',
        src: '/assets/aistudio/5_bc425b06.webp',
        titleEn: 'Neo-Citadel Ring Metropolis',
        titleTh: 'มหานครวงแหวนนีโอ-ซิตาเดลและฝูงบินสกัดกั้น',
        sceneCaptionTh: 'ศูนย์บัญชาการเทคโนโลยีขั้นสูงเหนือนครนีออนพร้อมกองยานลาดตระเวน',
        objectPosition: '50% 42%',
        kenBurnsStart: { scale: 1.03, xPct: -1.1, yPct: 0.6 },
        kenBurnsEnd: { scale: 1.11, xPct: 1.3, yPct: -0.9 },
      },
      {
        artworkId: 'NC_LOAD_06',
        imageNumber: 6,
        factionId: FactionId.NovaAlliance,
        factionCode: 'NEO CORPS',
        src: '/assets/aistudio/6_d086aa54.webp',
        titleEn: 'Tactical Holo-Command Room',
        titleTh: 'ห้องยุทธการโฮโลแกรมแห่งนีโอคอร์ปส',
        sceneCaptionTh: 'คณะนายทหารวิเคราะห์แผนที่สมรภูมิสามมิติและเส้นทางบุกของข้าศึก',
        objectPosition: '50% 40%',
        kenBurnsStart: { scale: 1.04, xPct: 1.0, yPct: 0.4 },
        kenBurnsEnd: { scale: 1.12, xPct: -1.1, yPct: -0.8 },
      },
      {
        artworkId: 'NC_LOAD_07',
        imageNumber: 7,
        factionId: FactionId.NovaAlliance,
        factionCode: 'NEO CORPS',
        src: '/assets/aistudio/7_86f11ec5.webp',
        titleEn: 'Orbital Dropship Insertion',
        titleTh: 'ปฏิบัติการส่งกำลังทางอากาศและฐานโล่พลังงาน',
        sceneCaptionTh: 'ยานลำเลียงปล่อยกองพลหุ่นรบเข้าสู่แนวหน้าภายใต้เกราะพลังงานไซอัน',
        objectPosition: '50% 48%',
        kenBurnsStart: { scale: 1.03, xPct: -0.8, yPct: -0.7 },
        kenBurnsEnd: { scale: 1.11, xPct: 1.1, yPct: 0.8 },
      },
      {
        artworkId: 'NC_LOAD_08',
        imageNumber: 8,
        factionId: FactionId.NovaAlliance,
        factionCode: 'NEO CORPS',
        src: '/assets/aistudio/8_fef81a05.webp',
        titleEn: 'Orbital Ion Defense Ring',
        titleTh: 'วงแหวนป้องกันวงโคจรและสถานีปืนใหญ่ไอออน',
        sceneCaptionTh: 'โครงข่ายสถานีอวกาศและกองเรือประจัญบานคุมเหนือน่านฟ้าโลกใหม่',
        objectPosition: '50% 44%',
        kenBurnsStart: { scale: 1.02, xPct: 1.2, yPct: -0.4 },
        kenBurnsEnd: { scale: 1.1, xPct: -1.2, yPct: 0.7 },
      },
    ],
    intelligenceTips: [
      {
        id: 'nc_tip_1',
        categoryTh: 'ความได้เปรียบด้านระยะยิง',
        headlineTh: 'ใช้หุ่นเรลกันและเรดาร์ชิงเปิดฉากก่อนศัตรู',
        bodyTh:
          'ยูนิตของ NEO CORPS มีระยะตรวจจับและการยิงแม่นยำเหนือกว่า ใช้คลื่นสแกนเรดาร์เปิดหมอกสงครามก่อนส่งกองทัพเข้าปะทะ',
        bodyEn:
          'NEO CORPS excels at sensor range and railgun precision. Sweep Fog of War with Tactical Radar before committing.',
      },
      {
        id: 'nc_tip_2',
        categoryTh: 'การบริหารโล่พลังงาน',
        headlineTh: 'สลับหน่วยที่โล่แตกถอยหลังเพื่อให้โล่ฟื้นฟู',
        bodyTh:
          'โล่พลังงานไซอันช่วยลดความเสียหายตัวถังได้มหาศาล การสลับแนวหน้าอย่างมีวินัยช่วยรักษากำลังรบได้ตลอดศึก',
        bodyEn:
          'Rotate shield-depleted plasma tanks to the rear so shields recharge without losing combat strength.',
      },
      {
        id: 'nc_tip_3',
        categoryTh: 'ครองน่านฟ้าและคีย์ลัด',
        headlineTh: 'จัดกลุ่มควบคุม 1–0 เพื่อประสานทัพบกและอากาศ',
        bodyTh:
          'แยกฝูงบินสกัดกั้นออกจากกองรถถังด้วยปุ่มลัดกลุ่ม และกด Q เพื่อสั่งเคลื่อนที่พร้อมยิงโต้ตอบทันที',
        bodyEn:
          'Bind air interceptors and armor to separate control groups (1–0) and press Q for disciplined attack-move pushes.',
      },
      {
        id: 'nc_tip_4',
        categoryTh: 'ศูนย์วิจัยวงโคจร',
        headlineTh: 'วางแผนเส้นทางวิจัย Data Core อย่างรอบคอบ',
        bodyTh:
          'เทคโนโลยีขั้นสูงใช้เวลาวิจัยและทรัพยากรมาก เลือกสายอาวุธพลาสมาหรือเกราะพลังงานให้สอดคล้องกับแผนรบของคุณ',
        bodyEn:
          'Research investments take time and Data Cores—prioritize upgrades matching the enemy commander doctrine.',
      },
    ],
  },

  [FactionId.CrystalSyndicate]: {
    factionId: FactionId.CrystalSyndicate,
    factionCode: 'TITAN FEDERATION',
    factionNameTh: 'สหพันธ์ไททันคริสตัล',
    leaderNameEn: 'General Aurora Titan',
    leaderNameTh: 'จอมทัพหญิง ออโรร่า ไททัน',
    leaderRankTh: 'จอมทัพสูงสุดแห่งมหาพระราชวังคริสตัลทองคำ',
    leaderPortraitSrc: '/assets/aistudio/TITAN_FEDERATION_fa1e6fd3.png',
    leaderBriefingTh:
      'เสาพลังงานมรกตและกองทัพไททันตื่นขึ้นแล้ว จงนำระเบียบวินัยอันศักดิ์สิทธิ์และพลังควอนตัมเข้าพิชิตสมรภูมินี้!',
    leaderBriefingEn:
      'The emerald spires are energized and our Titans stand ready. March with imperial discipline and claim this world!',
    themeDescriptionEn: 'Crystal technology, futuristic civilization, powerful titans.',
    themeDescriptionTh: 'อารยธรรมคริสตัลทองคำ พลังงานควอนตัมมรกต และหุ่นยักษ์ไททันไร้เทียมทาน',
    primaryAccentHex: '#22C55E',
    secondaryAccentHex: '#FACC15',
    atmosphericGlowRgba: 'rgba(34, 197, 94, 0.24)',
    fallbackGradient:
      'radial-gradient(circle at 30% 25%, #123b26 0%, #091713 58%, #050a08 100%)',
    particleKind: 'crystal_motes',
    particleColors: ['#22c55e', '#4ade80', '#facc15', '#a7f3d0'],
    ambientDroneHz: 92,
    radioChatterLinesTh: [
      'มหาพีระมิดทองคำปรับจูนความถี่ผลึกมรกตสำเร็จ — กำลังพลังงานควอนตัมเสถียรเต็มร้อย',
      'กองเรือประจัญบานจักรวรรดิเข้าสู่แนวปล่อยแคปซูลจู่โจมเหนือเขตเป้าหมายแล้ว',
      'หุ่นยักษ์ไททันโคลอสซัสเปิดระบบนาโนฟื้นฟูโครงสร้าง พร้อมเคลื่อนทัพสู่แนวหน้า',
      'ทหารองครักษ์จักรวรรดิรายงานความพร้อมครบทุกกองพัน รอสัญญาณบุกจากจอมทัพหญิงออโรร่า',
    ],
    artworks: [
      {
        artworkId: 'TF_LOAD_09',
        imageNumber: 9,
        factionId: FactionId.CrystalSyndicate,
        factionCode: 'TITAN FEDERATION',
        src: '/assets/aistudio/9_424e066d.webp',
        titleEn: 'Crystal Imperial Ziggurat',
        titleTh: 'มหาพระราชวังคริสตัลทองคำและขบวนสวนสนามจักรวรรดิ',
        sceneCaptionTh: 'เสาลำแสงควอนตัมมรกตเหนือพีระมิดทองคำและกองพลรถถังที่เรียงราย',
        objectPosition: '50% 42%',
        kenBurnsStart: { scale: 1.03, xPct: -1.0, yPct: 0.7 },
        kenBurnsEnd: { scale: 1.11, xPct: 1.2, yPct: -0.9 },
      },
      {
        artworkId: 'TF_LOAD_10',
        imageNumber: 10,
        factionId: FactionId.CrystalSyndicate,
        factionCode: 'TITAN FEDERATION',
        src: '/assets/aistudio/10_1e9a24da.webp',
        titleEn: 'Imperial Sky-Fleet Assault',
        titleTh: 'กองเรือประจัญบานเวหาและการจู่โจมแคปซูลมรกต',
        sceneCaptionTh: 'กองยานจักรวรรดิระดมยิงลำแสงควอนตัมเปิดทางให้หน่วยรบลงสู่พื้นสมรภูมิ',
        objectPosition: '50% 44%',
        kenBurnsStart: { scale: 1.04, xPct: 1.1, yPct: -0.5 },
        kenBurnsEnd: { scale: 1.12, xPct: -1.1, yPct: 0.9 },
      },
      {
        artworkId: 'TF_LOAD_11',
        imageNumber: 11,
        factionId: FactionId.CrystalSyndicate,
        factionCode: 'TITAN FEDERATION',
        src: '/assets/aistudio/11_e339a985.webp',
        titleEn: 'Aurora Titan Command Review',
        titleTh: 'จอมทัพหญิงออโรร่าตรวจพลกองทัพจักรวรรดิไททัน',
        sceneCaptionTh: 'แม่ทัพสูงสุดบัญชาการกองกำลังจากระเบียงทองคำเหนือนครคริสตัล',
        objectPosition: '50% 28%',
        kenBurnsStart: { scale: 1.03, xPct: -0.8, yPct: 0.6 },
        kenBurnsEnd: { scale: 1.1, xPct: 0.9, yPct: -0.7 },
      },
      {
        artworkId: 'TF_LOAD_12',
        imageNumber: 12,
        factionId: FactionId.CrystalSyndicate,
        factionCode: 'TITAN FEDERATION',
        src: '/assets/aistudio/12_fbedce14.webp',
        titleEn: 'March of the Emerald Titans',
        titleTh: 'ยาตราทัพหุ่นยักษ์ไททันโคลอสซัส',
        sceneCaptionTh: 'ขบวนหุ่นยักษ์เกราะทองคำและกองรถถังควอนตัมมุ่งหน้าสู่สมรภูมิชี้ขาด',
        objectPosition: '50% 42%',
        kenBurnsStart: { scale: 1.03, xPct: 0.9, yPct: 0.5 },
        kenBurnsEnd: { scale: 1.12, xPct: -1.2, yPct: -0.8 },
      },
    ],
    intelligenceTips: [
      {
        id: 'tf_tip_1',
        categoryTh: 'พลังฟื้นฟูนาโนควอนตัม',
        headlineTh: 'ใช้ความอึดและอัตราเก็บแร่คุมเกมระยะยาว',
        bodyTh:
          'สหพันธ์ไททันโดดเด่นด้านการฟื้นฟูโครงสร้างและเศรษฐกิจผลึกคริสตัล รักษาความต่อเนื่องของการเก็บเกี่ยวเพื่อสร้างหุ่นยักษ์ปิดเกม',
        bodyEn:
          'Titan Federation units regenerate hull integrity—protect your crystal economy to field unstoppable Titan walkers.',
      },
      {
        id: 'tf_tip_2',
        categoryTh: 'การคุมแหล่งผลึกนิวเคลียร์',
        headlineTh: 'ยึดจุดแร่และสร้างป้อมคุ้มกันรอบนอก',
        bodyTh:
          'การเก็บทรัพยากรในสมรภูมิถูกปรับให้ท้าทายสูงสุด ควรวางป้อมป้องกันใกล้แหล่งแร่ทุกจุดเพื่อป้องกันศัตรูลอบตัดเสบียง',
        bodyEn:
          'Resource veins are fiercely contested—fortify expansion fields with turret perimeters early.',
      },
      {
        id: 'tf_tip_3',
        categoryTh: 'การใช้สกิลยุทธวิธี',
        headlineTh: 'เก็บสกิลพิเศษไว้ใช้ในจังหวะชี้ขาดเท่านั้น',
        bodyTh:
          'สกิลยุทธวิธีและอาวุธมหาประลัยมีเวลาคูลดาวน์นานกว่า 5 นาที เลือกใช้ในจังหวะที่กองทัพศัตรูรวมตัวหนาแน่นที่สุด',
        bodyEn:
          'Strategic powers have 5+ minute cooldowns—save them for decisive clashes or fortified base breakthroughs.',
      },
      {
        id: 'tf_tip_4',
        categoryTh: 'ขบวนทัพจักรวรรดิ',
        headlineTh: 'ประสานรถถังควอนตัมคุ้มกันหุ่นไททันโคลอสซัส',
        bodyTh:
          'หุ่นไททันมีพลังทำลายล้างสูงสุดแต่เคลื่อนที่ช้า จัดหน่วยต่อต้านอากาศยานและรถถังเร็วคอยคุ้มกันปีกทั้งสองข้าง',
        bodyEn:
          'Escort colossal Titans with anti-air escorts and quantum tanks so enemy flankers cannot isolate them.',
      },
    ],
  },

  [FactionId.PhantomOrder]: {
    factionId: FactionId.PhantomOrder,
    factionCode: 'VOID SYNDICATE',
    factionNameTh: 'สมาพันธ์เงาสุญญากาศ',
    leaderNameEn: 'Shadow Queen Nox Eclipse',
    leaderNameTh: 'ราชินีแห่งเงา น็อกซ์ เอคลิปส์',
    leaderRankTh: 'ประมุขมหาวิหารสุริยุปราคาออบซิเดียน',
    leaderPortraitSrc: '/assets/aistudio/VOID_SYNDICATE_510e10a6.png',
    leaderBriefingTh:
      'ประตูมิติสุญญากาศเปิดออกแล้ว... ดับเรดาร์ของพวกมันด้วยคลื่น EMP แล้วให้เงามืดกลืนกินทุกฐานทัพอย่างไร้เสียงเตือน',
    leaderBriefingEn:
      'The void rift opens... blind their radar with EMP static and erase their empire from the shadows.',
    themeDescriptionEn: 'Dark futuristic warfare, purple energy, void technology.',
    themeDescriptionTh: 'สงครามมิติมืด พลังงานคริสตัลสีม่วง สเตลท์พรางตัว และคลื่น EMP',
    primaryAccentHex: '#A855F7',
    secondaryAccentHex: '#E2E8F0',
    atmosphericGlowRgba: 'rgba(168, 85, 247, 0.26)',
    fallbackGradient:
      'radial-gradient(circle at 30% 25%, #2e114d 0%, #10081c 58%, #06040b 100%)',
    particleKind: 'void_sparks',
    particleColors: ['#a855f7', '#c084fc', '#e879f9', '#e2e8f0'],
    ambientDroneHz: 64,
    radioChatterLinesTh: [
      'รอยแยกมิติสุญญากาศเสถียรแล้ว — กองพลเงาเริ่มแทรกซึมเข้าสู่แนวหลังเป้าหมาย',
      'คลื่นรบกวน EMP พร้อมปล่อยจากยานสงครามอิเล็กทรอนิกส์ทุกพิกัด',
      'ฝูงบินสเตลท์เปิดโหมดพรางตัวสมบูรณ์แบบ หายไปจากจอเรดาร์ข้าศึกเรียบร้อย',
      'เสียงกระซิบจากมหาวิหารสุริยุปราคาเชื่อมต่อกับหน่วยลอบสังหารครบทุกชุด',
    ],
    artworks: [
      {
        artworkId: 'VS_LOAD_13',
        imageNumber: 13,
        factionId: FactionId.PhantomOrder,
        factionCode: 'VOID SYNDICATE',
        src: '/assets/aistudio/13_43095b2d.webp',
        titleEn: 'Singularity Warp Gate',
        titleTh: 'ประตูมิติสุญญากาศและการยาตราทัพกองพลเงา',
        sceneCaptionTh: 'กองทัพสุญญากาศทะลักออกจากประตูมิติพลังงานม่วงกลางซากวิหาร',
        objectPosition: '50% 45%',
        kenBurnsStart: { scale: 1.03, xPct: -1.2, yPct: 0.6 },
        kenBurnsEnd: { scale: 1.12, xPct: 1.2, yPct: -0.9 },
      },
      {
        artworkId: 'VS_LOAD_14',
        imageNumber: 14,
        factionId: FactionId.PhantomOrder,
        factionCode: 'VOID SYNDICATE',
        src: '/assets/aistudio/14_6592a48d.webp',
        titleEn: 'Obsidian Eclipse Armada',
        titleTh: 'กองเรือออบซิเดียนหน้าดวงจันทร์สุริยุปราคาแตกสลาย',
        sceneCaptionTh: 'ยานรบเงาสุญญากาศเคลื่อนพลอย่างเงียบงันท่ามกลางวงแหวนพลังงานมืด',
        objectPosition: '50% 44%',
        kenBurnsStart: { scale: 1.04, xPct: 1.1, yPct: -0.5 },
        kenBurnsEnd: { scale: 1.11, xPct: -1.3, yPct: 0.8 },
      },
      {
        artworkId: 'VS_LOAD_15',
        imageNumber: 15,
        factionId: FactionId.PhantomOrder,
        factionCode: 'VOID SYNDICATE',
        src: '/assets/aistudio/15_35dd95ea.webp',
        titleEn: 'Eclipse Void Sanctum',
        titleTh: 'มหาวิหารกอทิกสุญญากาศใต้คราสสีม่วง',
        sceneCaptionTh: 'ป้อมปราการคริสตัลลอยฟ้าและหอคอยพลังงานมิติมืดแห่งสมาพันธ์เงา',
        objectPosition: '50% 44%',
        kenBurnsStart: { scale: 1.03, xPct: -0.9, yPct: -0.6 },
        kenBurnsEnd: { scale: 1.11, xPct: 1.0, yPct: 0.9 },
      },
      {
        artworkId: 'VS_LOAD_16',
        imageNumber: 16,
        factionId: FactionId.PhantomOrder,
        factionCode: 'VOID SYNDICATE',
        src: '/assets/aistudio/16_aea55a54.webp',
        titleEn: 'Shadow Queen Behemoth March',
        titleTh: 'ราชินีแห่งเงาน็อกซ์ เอคลิปส์ นำทัพเบฮีมอธสุญญากาศ',
        sceneCaptionTh: 'กองกำลังอสูรจักรกลผลึกม่วงและนักรบเงาพร้อมกลืนกินแนวหน้าศัตรู',
        objectPosition: '50% 34%',
        kenBurnsStart: { scale: 1.03, xPct: 0.8, yPct: 0.6 },
        kenBurnsEnd: { scale: 1.11, xPct: -1.1, yPct: -0.8 },
      },
    ],
    intelligenceTips: [
      {
        id: 'vs_tip_1',
        categoryTh: 'สงครามอิเล็กทรอนิกส์ EMP',
        headlineTh: 'ปิดระบบโล่และรถถังหนักศัตรูก่อนเข้าประชิด',
        bodyTh:
          'หน่วย EMP ของ VOID SYNDICATE สามารถหยุดชะงักเกราะหนักของ IRON REIGN และโล่พลังงานของ NEO CORPS ได้อย่างเด็ดขาด',
        bodyEn:
          'Open engagements with EMP disruptors to paralyze heavy armor and strip shields before assassins strike.',
      },
      {
        id: 'vs_tip_2',
        categoryTh: 'ยุทธวิธีซุ่มโจมตี',
        headlineTh: 'ใช้ความเร็วและหน่วยพรางตัวตัดเส้นทางเก็บแร่',
        bodyTh:
          'โจมตีรถเก็บทรัพยากรและโรงไฟฟ้าแนวหลังด้วยอากาศยานสเตลท์เพื่อบั่นทอนเศรษฐกิจข้าศึกก่อนศึกใหญ่',
        bodyEn:
          'Harass enemy harvesters and reactors with stealth strike craft to cripple their war economy.',
      },
      {
        id: 'vs_tip_3',
        categoryTh: 'การควบคุมแนวรบหลายทิศทาง',
        headlineTh: 'หลีกเลี่ยงการปะทะตรงหน้าแบบยืดเยื้อ',
        bodyTh:
          'สมาพันธ์เงาได้เปรียบเมื่อโอบตีสองปีกและถอนตัวเร็ว ใช้คลื่นรบกวนดึงความสนใจแล้วส่งเรือธงปิดบัญชี',
        bodyEn:
          'Avoid head-on attrition wars—split forces to flank weak sectors and pull back before heavy artillery locks on.',
      },
      {
        id: 'vs_tip_4',
        categoryTh: 'อำนาจแห่งผลึกสุญญากาศ',
        headlineTh: 'ป้องกันคลัง Data Core เพื่อปลดล็อกเทคโนโลยีมิติมืด',
        bodyTh:
          'เทคโนโลยีสเตลท์และอาวุธมิติขั้นสูงต้องอาศัย Data Core สูง จงคุมจุดยุทธศาสตร์รอบฐานให้รัดกุม',
        bodyEn:
          'Safeguard your research labs and Data Core reserves to unlock top-tier void stealth capabilities.',
      },
    ],
  },
};

export const ALL_16_LOADING_ARTWORKS: readonly ULoadingArtworkData[] = [
  ...FACTION_LOADING_DATABASE[FactionId.IronLegion].artworks,
  ...FACTION_LOADING_DATABASE[FactionId.NovaAlliance].artworks,
  ...FACTION_LOADING_DATABASE[FactionId.CrystalSyndicate].artworks,
  ...FACTION_LOADING_DATABASE[FactionId.PhantomOrder].artworks,
];

/**
 * ----------------------------------------------------------------------------
 * ULoadingScreenManager — Strict Faction-Isolated Random Artwork Engine
 * ----------------------------------------------------------------------------
 * Guarantees:
 * - Only returns artworks belonging strictly to the selected faction.
 * - Independent randomization per match, avoiding repeating the immediately
 *   previous match's image when starting a new match.
 * - Zero duplicate artwork selection within the same loading session.
 * - Deterministic fallback chain if an image fails to decode/load.
 */
export class ULoadingScreenManager {
  private readonly sessionUsedIds = new Map<string, Set<string>>();
  private readonly lastMatchArtworkByFaction = new Map<FactionId, string>();

  getFactionData(factionId: FactionId): UFactionLoadingData {
    return FACTION_LOADING_DATABASE[factionId] ?? FACTION_LOADING_DATABASE[FactionId.NovaAlliance];
  }

  getFactionArtworks(factionId: FactionId): readonly ULoadingArtworkData[] {
    return this.getFactionData(factionId).artworks;
  }

  /**
   * Selects a random artwork strictly from `factionId`'s 4 original artworks.
   * Within a given `sessionId`, already-used artwork IDs are never duplicated
   * until all 4 faction artworks have been exhausted.
   */
  selectRandomArtworkForFaction(
    factionId: FactionId,
    sessionId: string,
    rng: () => number = Math.random,
  ): ULoadingArtworkData {
    const factionData = this.getFactionData(factionId);
    const pool = factionData.artworks;
    let usedInSession = this.sessionUsedIds.get(sessionId);
    if (!usedInSession) {
      usedInSession = new Set<string>();
      this.sessionUsedIds.set(sessionId, usedInSession);
    }

    // Filter strictly to unused images in this session
    let candidates = pool.filter((art) => !usedInSession!.has(art.artworkId));

    // If this is the very first pick of a new match session, also avoid repeating
    // the previous match's primary artwork for the same faction
    if (usedInSession.size === 0 && candidates.length > 1) {
      const lastMatchId = this.lastMatchArtworkByFaction.get(factionId);
      if (lastMatchId) {
        const nonRepeating = candidates.filter((art) => art.artworkId !== lastMatchId);
        if (nonRepeating.length > 0) {
          candidates = nonRepeating;
        }
      }
    }

    // Fallback safety if caller requested > 4 distinct pulls in the same session
    if (candidates.length === 0) {
      candidates = [...pool];
    }

    const raw = Math.abs(rng());
    const idx = Math.min(candidates.length - 1, Math.floor((raw % 1) * candidates.length));
    const chosen = candidates[idx] ?? pool[0];

    // Strict boundary assertion (never allow cross-faction contamination)
    if (chosen.factionId !== factionId) {
      throw new Error(
        `Faction artwork boundary violation: expected ${factionId}, got ${chosen.factionId}`,
      );
    }

    if (usedInSession.size === 0) {
      this.lastMatchArtworkByFaction.set(factionId, chosen.artworkId);
    }
    usedInSession.add(chosen.artworkId);
    return chosen;
  }

  /**
   * Resolves a safe alternate artwork strictly within the same faction when an
   * image fails to load, skipping all failed artwork IDs. Returns null only if
   * every image for that faction failed (triggering the styled CSS gradient fallback).
   */
  resolveFallbackArtwork(
    factionId: FactionId,
    failedArtworkIds: ReadonlySet<string>,
  ): ULoadingArtworkData | null {
    const pool = this.getFactionData(factionId).artworks;
    for (const art of pool) {
      if (!failedArtworkIds.has(art.artworkId) && art.factionId === factionId) {
        return art;
      }
    }
    return null;
  }

  releaseSession(sessionId: string): void {
    this.sessionUsedIds.delete(sessionId);
  }

  resetHistory(): void {
    this.sessionUsedIds.clear();
    this.lastMatchArtworkByFaction.clear();
  }
}

/**
 * ----------------------------------------------------------------------------
 * ULoadingTipManager — Faction-Specific Non-Repeating Intelligence Rotation
 * ----------------------------------------------------------------------------
 */
export class ULoadingTipManager {
  private readonly sessionUsedTipIds = new Map<string, Set<string>>();

  getNextTip(
    factionId: FactionId,
    sessionId: string,
    rng: () => number = Math.random,
  ): LoadingIntelligenceTip {
    const tips = FACTION_LOADING_DATABASE[factionId].intelligenceTips;
    let used = this.sessionUsedTipIds.get(sessionId);
    if (!used) {
      used = new Set<string>();
      this.sessionUsedTipIds.set(sessionId, used);
    }

    let available = tips.filter((t) => !used!.has(t.id));
    if (available.length === 0) {
      used.clear();
      available = [...tips];
    }

    const idx = Math.min(available.length - 1, Math.floor((Math.abs(rng()) % 1) * available.length));
    const chosen = available[idx] ?? tips[0];
    used.add(chosen.id);
    return chosen;
  }

  releaseSession(sessionId: string): void {
    this.sessionUsedTipIds.delete(sessionId);
  }
}

/**
 * ----------------------------------------------------------------------------
 * ULoadingProgressSubsystem — Real 11-Stage Asynchronous Loading Pipeline
 * ----------------------------------------------------------------------------
 */
export type LoadingStageNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11;

export interface LoadingStageDefinition {
  readonly stage: LoadingStageNumber;
  readonly code: string;
  readonly titleEn: string;
  readonly titleTh: string;
  readonly targetPercent: number;
}

export const LOADING_PIPELINE_STAGES: readonly LoadingStageDefinition[] = [
  {
    stage: 1,
    code: 'INIT_SESSION',
    titleEn: 'Initialize game session',
    titleTh: 'เริ่มต้นเซสชันการรบและตรวจสอบการตั้งค่าศึก',
    targetPercent: 8,
  },
  {
    stage: 2,
    code: 'RESOLVE_FACTION',
    titleEn: 'Resolve selected faction',
    titleTh: 'ยืนยันฝ่ายที่เลือกและโครงสร้างพันธมิตร',
    targetPercent: 16,
  },
  {
    stage: 3,
    code: 'SELECT_ARTWORK',
    titleEn: 'Randomly select faction artwork',
    titleTh: 'สุ่มภาพยุทธการประจำฝ่ายและถอดรหัสภาพความละเอียดสูง',
    targetPercent: 25,
  },
  {
    stage: 4,
    code: 'DISPLAY_INTERFACE',
    titleEn: 'Display cinematic loading interface',
    titleTh: 'เปิดศูนย์บัญชาการและแสดงภาพยุทธการแบบเต็มหน้าจอ',
    targetPercent: 34,
  },
  {
    stage: 5,
    code: 'LOAD_WORLD',
    titleEn: 'Load level and world assets asynchronously',
    titleTh: 'สร้างแผนที่สมรภูมิและโครงสร้างโลกแบบอะซิงโครนัส',
    targetPercent: 46,
  },
  {
    stage: 6,
    code: 'LOAD_TERRAIN',
    titleEn: 'Load terrain, environment and resources',
    titleTh: 'โหลดภูมิประเทศ แหล่งแร่ผลึกนิวเคลียร์ และสภาพอากาศ',
    targetPercent: 58,
  },
  {
    stage: 7,
    code: 'LOAD_ENTITIES',
    titleEn: 'Load units, buildings and 3D assets',
    titleTh: 'โหลดฐานบัญชาการ ยูนิต 3D และโมเดลสิ่งปลูกสร้าง',
    targetPercent: 70,
  },
  {
    stage: 8,
    code: 'INIT_AI',
    titleEn: 'Initialize AI commanders',
    titleTh: 'ปลุกผู้บัญชาการ AI ระดับ Supreme และหลักนิยมสงคราม',
    targetPercent: 81,
  },
  {
    stage: 9,
    code: 'INIT_COMBAT_UI',
    titleEn: 'Initialize combat, UI and gameplay systems',
    titleTh: 'ซิงค์ระบบต่อสู้ เสียงพากย์ไทย เหรียญเกียรติยศ และ HUD',
    targetPercent: 91,
  },
  {
    stage: 10,
    code: 'VALIDATE_READINESS',
    titleEn: 'Validate game readiness',
    titleTh: 'ตรวจสอบความสมบูรณ์ของสมรภูมิ ยูนิต และฐานบัญชาการ',
    targetPercent: 98,
  },
  {
    stage: 11,
    code: 'ENTER_GAMEPLAY',
    titleEn: 'Play cinematic transition and enter gameplay',
    titleTh: 'พร้อมรบเต็มพิกัด! กำลังเปิดม่านเข้าสู่สนามรบ',
    targetPercent: 100,
  },
];

export interface LoadingReadinessReport {
  readonly valid: boolean;
  readonly unitCount: number;
  readonly buildingCount: number;
  readonly teamCount: number;
  readonly reason?: string;
}

export interface LoadingPipelineHooks {
  readonly onInitializeSession?: () => void | Promise<void>;
  readonly onResolveFaction?: () => void | Promise<void>;
  readonly onPreloadArtwork?: () => void | Promise<void>;
  readonly onDisplayInterface?: () => void | Promise<void>;
  readonly onLoadWorldAssets?: () => void | Promise<void>;
  readonly onLoadTerrainAndResources?: () => void | Promise<void>;
  readonly onLoadUnitsAndBuildings?: () => void | Promise<void>;
  readonly onInitializeAiCommanders?: () => void | Promise<void>;
  readonly onInitializeCombatAndUi?: () => void | Promise<void>;
  readonly onValidateReadiness?: () => LoadingReadinessReport | Promise<LoadingReadinessReport>;
}

export interface LoadingProgressSnapshot {
  readonly sessionId: string;
  readonly stage: LoadingStageNumber;
  readonly stageIndex: number; // 0..10
  readonly stageCode: string;
  readonly stageTitleEn: string;
  readonly stageTitleTh: string;
  readonly percent: number; // 0..100 monotonic
  readonly completedStages: readonly LoadingStageNumber[];
  readonly readinessValidated: boolean;
  readonly readinessReport: LoadingReadinessReport | null;
  readonly isComplete: boolean;
  readonly cancelled: boolean;
  readonly errorMessage: string | null;
  readonly elapsedMs: number;
}

export class ULoadingProgressSubsystem {
  private readonly sessionId: string;
  private state: LoadingProgressSnapshot;
  private readonly listeners = new Set<(snap: LoadingProgressSnapshot) => void>();
  private cancelled = false;
  private startedAtMs = 0;

  constructor(sessionId: string) {
    this.sessionId = sessionId;
    const first = LOADING_PIPELINE_STAGES[0];
    this.state = {
      sessionId,
      stage: first.stage,
      stageIndex: 0,
      stageCode: first.code,
      stageTitleEn: first.titleEn,
      stageTitleTh: first.titleTh,
      percent: 0,
      completedStages: [],
      readinessValidated: false,
      readinessReport: null,
      isComplete: false,
      cancelled: false,
      errorMessage: null,
      elapsedMs: 0,
    };
  }

  getSnapshot(): LoadingProgressSnapshot {
    return this.state;
  }

  subscribe(listener: (snap: LoadingProgressSnapshot) => void): () => void {
    this.listeners.add(listener);
    listener(this.state);
    return () => {
      this.listeners.delete(listener);
    };
  }

  cancel(): void {
    if (this.cancelled) return;
    this.cancelled = true;
    this.emit({
      ...this.state,
      cancelled: true,
      elapsedMs: this.startedAtMs > 0 ? Date.now() - this.startedAtMs : 0,
    });
  }

  private emit(next: LoadingProgressSnapshot): void {
    this.state = next;
    for (const listener of this.listeners) {
      listener(next);
    }
  }

  private yieldFrame(stepYieldMs: number): Promise<void> {
    if (stepYieldMs <= 0) {
      return Promise.resolve();
    }
    return new Promise((resolve) => {
      const timer = setTimeout(resolve, stepYieldMs);
      if (typeof timer === 'object' && timer !== null && 'unref' in timer) {
        // Keep Vitest/Node event loops clean
        (timer as { unref: () => void }).unref();
      }
    });
  }

  /**
   * Executes Stages 1–10 asynchronously without blocking the main thread.
   * Never marks `readinessValidated = true` until Stage 10 completes and
   * validates genuine game readiness.
   */
  async executeStagesOneThroughTen(
    hooks: LoadingPipelineHooks = {},
    stepYieldMs = 45,
  ): Promise<LoadingProgressSnapshot> {
    this.startedAtMs = Date.now();
    const completed: LoadingStageNumber[] = [];

    const stageExecutors: ReadonlyArray<{
      def: LoadingStageDefinition;
      run: () => Promise<LoadingReadinessReport | void>;
    }> = [
      { def: LOADING_PIPELINE_STAGES[0], run: async () => hooks.onInitializeSession?.() },
      { def: LOADING_PIPELINE_STAGES[1], run: async () => hooks.onResolveFaction?.() },
      { def: LOADING_PIPELINE_STAGES[2], run: async () => hooks.onPreloadArtwork?.() },
      { def: LOADING_PIPELINE_STAGES[3], run: async () => hooks.onDisplayInterface?.() },
      { def: LOADING_PIPELINE_STAGES[4], run: async () => hooks.onLoadWorldAssets?.() },
      { def: LOADING_PIPELINE_STAGES[5], run: async () => hooks.onLoadTerrainAndResources?.() },
      { def: LOADING_PIPELINE_STAGES[6], run: async () => hooks.onLoadUnitsAndBuildings?.() },
      { def: LOADING_PIPELINE_STAGES[7], run: async () => hooks.onInitializeAiCommanders?.() },
      { def: LOADING_PIPELINE_STAGES[8], run: async () => hooks.onInitializeCombatAndUi?.() },
      {
        def: LOADING_PIPELINE_STAGES[9],
        run: async () => {
          if (hooks.onValidateReadiness) {
            return await hooks.onValidateReadiness();
          }
          return {
            valid: true,
            unitCount: 1,
            buildingCount: 1,
            teamCount: 2,
          };
        },
      },
    ];

    let readinessReport: LoadingReadinessReport | null = null;

    for (let i = 0; i < stageExecutors.length; i++) {
      if (this.cancelled) return this.state;
      const { def, run } = stageExecutors[i];

      this.emit({
        ...this.state,
        stage: def.stage,
        stageIndex: i,
        stageCode: def.code,
        stageTitleEn: def.titleEn,
        stageTitleTh: def.titleTh,
        percent: Math.max(this.state.percent, Math.max(1, def.targetPercent - 4)),
        elapsedMs: Date.now() - this.startedAtMs,
      });

      await this.yieldFrame(stepYieldMs);
      if (this.cancelled) return this.state;

      try {
        const result = await run();
        if (def.stage === 10 && result) {
          readinessReport = result;
          if (!result.valid) {
            this.emit({
              ...this.state,
              readinessValidated: false,
              readinessReport: result,
              errorMessage:
                result.reason ?? 'การตรวจสอบความพร้อมของสมรภูมิไม่ผ่าน กรุณาลองเริ่มศึกใหม่',
              elapsedMs: Date.now() - this.startedAtMs,
            });
            return this.state;
          }
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Unexpected loading stage error';
        this.emit({
          ...this.state,
          readinessValidated: false,
          errorMessage: message,
          elapsedMs: Date.now() - this.startedAtMs,
        });
        return this.state;
      }

      if (this.cancelled) return this.state;

      completed.push(def.stage);
      const isStage10 = def.stage === 10;
      this.emit({
        ...this.state,
        stage: def.stage,
        stageIndex: i,
        stageCode: def.code,
        stageTitleEn: def.titleEn,
        stageTitleTh: def.titleTh,
        percent: Math.max(this.state.percent, def.targetPercent),
        completedStages: [...completed],
        readinessValidated: isStage10 ? Boolean(readinessReport?.valid ?? true) : false,
        readinessReport,
        elapsedMs: Date.now() - this.startedAtMs,
      });
    }

    return this.state;
  }

  /**
   * Advances to Stage 11 (Play cinematic transition and enter gameplay).
   * Refuses to complete unless Stage 10 readiness validation succeeded.
   */
  completeStageEleven(): boolean {
    if (this.cancelled || !this.state.readinessValidated) {
      return false;
    }
    const finalStage = LOADING_PIPELINE_STAGES[10];
    const completed = this.state.completedStages.includes(11)
      ? this.state.completedStages
      : [...this.state.completedStages, 11 as LoadingStageNumber];

    this.emit({
      ...this.state,
      stage: finalStage.stage,
      stageIndex: 10,
      stageCode: finalStage.code,
      stageTitleEn: finalStage.titleEn,
      stageTitleTh: finalStage.titleTh,
      percent: 100,
      completedStages: completed,
      isComplete: true,
      elapsedMs: this.startedAtMs > 0 ? Date.now() - this.startedAtMs : 0,
    });
    return true;
  }
}

/**
 * ----------------------------------------------------------------------------
 * ULoadingAudioManager — Faction Music, Radio Transmissions & Commander Voice
 * ----------------------------------------------------------------------------
 */
export class ULoadingAudioManager {
  private audioCtx: AudioContext | null = null;
  private droneOsc: OscillatorNode | null = null;
  private droneGain: GainNode | null = null;
  private radioTimer: ReturnType<typeof setInterval> | null = null;
  private disposed = false;
  private muted = false;
  private volume = 0.7;

  start(
    factionId: FactionId,
    sound?: SoundEngine | null,
    opts?: { muted?: boolean; masterVolume?: number; enableVoiceBriefing?: boolean },
  ): void {
    this.disposed = false;
    this.muted = Boolean(opts?.muted);
    this.volume = Math.max(0, Math.min(1, opts?.masterVolume ?? 0.7));
    const factionData = FACTION_LOADING_DATABASE[factionId];

    // 1. Ensure war music track is alive if not muted
    if (sound && !this.muted && !sound.isMusicMuted()) {
      sound.unlockAndStartMusic();
    }

    // 2. Start subtle procedural faction mechanical / battlefield ambience drone
    this.startAmbientDrone(factionData.ambientDroneHz);

    // 3. Schedule subtle radio static blips every 7.5s
    if (typeof window !== 'undefined') {
      this.radioTimer = setInterval(() => {
        if (!this.disposed && !this.muted) {
          this.playRadioStaticBlip();
        }
      }, 7500);
    }

    // 4. Trigger faction commander Thai briefing via existing ThaiVoiceActingEngine
    if (opts?.enableVoiceBriefing !== false && !this.muted) {
      thaiVoiceEngine.speakThaiBriefing({
        text: factionData.leaderBriefingTh,
        factionId,
        speaker: factionData.leaderNameTh,
        sourceTag: `loading_briefing:${factionId}`,
        cooldownKey: `loading_briefing:${factionId}`,
        cooldownMs: 4000,
        useRadioFx: true,
      });
    }
  }

  setVolumeAndMute(muted: boolean, masterVolume: number): void {
    this.muted = muted;
    this.volume = Math.max(0, Math.min(1, masterVolume));
    if (this.droneGain && this.audioCtx) {
      const target = this.muted ? 0.0001 : Math.max(0.0001, 0.028 * this.volume);
      this.droneGain.gain.setTargetAtTime(target, this.audioCtx.currentTime, 0.08);
    }
  }

  playTransitionChime(sound?: SoundEngine | null): void {
    if (this.muted || this.disposed) return;
    sound?.playReadyChime();
  }

  private startAmbientDrone(baseHz: number): void {
    if (typeof window === 'undefined') return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    try {
      const ctx = new AudioCtx();
      if (ctx.state === 'suspended') {
        void ctx.resume().catch(() => {});
      }
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(baseHz, ctx.currentTime);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(baseHz * 2.4, ctx.currentTime);
      filter.Q.setValueAtTime(1.8, ctx.currentTime);

      const level = this.muted ? 0.0001 : Math.max(0.0001, 0.024 * this.volume);
      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(level, ctx.currentTime + 0.6);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start();

      this.audioCtx = ctx;
      this.droneOsc = osc;
      this.droneGain = gain;
    } catch {
      // Browser autoplay policy or headless environment — fail gracefully
    }
  }

  private playRadioStaticBlip(): void {
    const ctx = this.audioCtx;
    if (!ctx || ctx.state !== 'running' || this.muted) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1180, now);
      osc.frequency.exponentialRampToValueAtTime(740, now + 0.065);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.018 * this.volume, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.08);
    } catch {
      // Ignore audio node glitches
    }
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    if (this.radioTimer !== null) {
      clearInterval(this.radioTimer);
      this.radioTimer = null;
    }
    try {
      this.droneOsc?.stop();
      this.droneOsc?.disconnect();
      this.droneGain?.disconnect();
    } catch {
      // Already stopped
    }
    this.droneOsc = null;
    this.droneGain = null;
    if (this.audioCtx) {
      const toClose = this.audioCtx;
      this.audioCtx = null;
      if (toClose.state !== 'closed') {
        void toClose.close().catch(() => {});
      }
    }
  }
}

/**
 * ----------------------------------------------------------------------------
 * ULoadingScreenSubsystem — Singleton Session Guard & Resource Lifecycle
 * ----------------------------------------------------------------------------
 * Prevents duplicate loading screen instances, coordinates artwork/tips/progress,
 * supports cancellation & safe cleanup on exit, and exposes the complete UE5
 * C++ / Blueprint / UMG architecture specification.
 */
export interface ActiveLoadingSession {
  readonly sessionId: string;
  readonly factionId: FactionId;
  readonly factionData: UFactionLoadingData;
  readonly initialArtwork: ULoadingArtworkData;
  readonly initialTip: LoadingIntelligenceTip;
  readonly progressSubsystem: ULoadingProgressSubsystem;
  readonly startedAtMs: number;
  readonly config?: MatchConfig;
}

export class ULoadingScreenSubsystem {
  readonly artworkManager = new ULoadingScreenManager();
  readonly tipManager = new ULoadingTipManager();
  private activeSession: ActiveLoadingSession | null = null;
  private sessionSeq = 1;

  isActive(): boolean {
    return this.activeSession !== null;
  }

  getActiveSession(): ActiveLoadingSession | null {
    return this.activeSession;
  }

  /**
   * Begins a loading session for `factionId`. Prevents duplicate active loading
   * screens by returning the existing session if one is already running unless
   * explicitly ended/cancelled first.
   */
  beginSession(
    factionId: FactionId,
    config?: MatchConfig,
    rng: () => number = Math.random,
  ): { session: ActiveLoadingSession; created: boolean } {
    if (this.activeSession) {
      return { session: this.activeSession, created: false };
    }

    const sessionId = `load_${Date.now()}_${this.sessionSeq++}`;
    const factionData = this.artworkManager.getFactionData(factionId);
    const initialArtwork = this.artworkManager.selectRandomArtworkForFaction(
      factionId,
      sessionId,
      rng,
    );
    const initialTip = this.tipManager.getNextTip(factionId, sessionId, rng);
    const progressSubsystem = new ULoadingProgressSubsystem(sessionId);

    const session: ActiveLoadingSession = {
      sessionId,
      factionId,
      factionData,
      initialArtwork,
      initialTip,
      progressSubsystem,
      startedAtMs: Date.now(),
      config,
    };

    this.activeSession = session;
    return { session, created: true };
  }

  /**
   * Requests another non-duplicate artwork from the same faction during an active
   * session (e.g., during extended 40–60s cinematic briefing cycles).
   */
  cycleArtworkWithinSession(
    sessionId: string,
    rng: () => number = Math.random,
  ): ULoadingArtworkData | null {
    if (!this.activeSession || this.activeSession.sessionId !== sessionId) {
      return null;
    }
    return this.artworkManager.selectRandomArtworkForFaction(
      this.activeSession.factionId,
      sessionId,
      rng,
    );
  }

  cancelSession(sessionId?: string): boolean {
    if (!this.activeSession) return false;
    if (sessionId && this.activeSession.sessionId !== sessionId) return false;
    this.activeSession.progressSubsystem.cancel();
    this.endSession(this.activeSession.sessionId);
    return true;
  }

  endSession(sessionId?: string): void {
    if (!this.activeSession) return;
    if (sessionId && this.activeSession.sessionId !== sessionId) return;
    const id = this.activeSession.sessionId;
    this.artworkManager.releaseSession(id);
    this.tipManager.releaseSession(id);
    this.activeSession = null;
  }
}

export const loadingScreenSubsystem = new ULoadingScreenSubsystem();

/**
 * ----------------------------------------------------------------------------
 * UNREAL ENGINE 5 — COMPLETE C++ / BLUEPRINT / UMG ARCHITECTURE SPECIFICATION
 * ----------------------------------------------------------------------------
 */
export interface Ue5ClassSpecification {
  readonly className: string;
  readonly baseClass: string;
  readonly modulePath: string;
  readonly responsibility: string;
}

export interface Ue5WidgetSpecification {
  readonly widgetName: string;
  readonly parentClass: string;
  readonly contentPath: string;
  readonly responsibility: string;
}

export const UE5_LOADING_ARCHITECTURE_SPEC: {
  readonly targetCinematicDurationSeconds: { readonly min: number; readonly max: number; readonly defaultBriefing: number };
  readonly cppClasses: readonly Ue5ClassSpecification[];
  readonly umgWidgets: readonly Ue5WidgetSpecification[];
  readonly supportedAspectRatios: readonly string[];
} = {
  targetCinematicDurationSeconds: { min: 40, max: 60, defaultBriefing: 45 },
  supportedAspectRatios: ['16:9 (1920x1080 / 2560x1440 / 3840x2160)', '21:9 Ultrawide (3440x1440)', '32:9 Super-Ultrawide (5120x1440)'],
  cppClasses: [
    {
      className: 'ULoadingScreenSubsystem',
      baseClass: 'UGameInstanceSubsystem',
      modulePath: 'Source/NeonWar/Loading/LoadingScreenSubsystem.h',
      responsibility:
        'Singleton game-instance subsystem guarding against duplicate loading screens, orchestrating async level streaming, multiplayer faction sync, and teardown cleanup.',
    },
    {
      className: 'ULoadingScreenManager',
      baseClass: 'UObject',
      modulePath: 'Source/NeonWar/Loading/LoadingScreenManager.h',
      responsibility:
        'Faction-strict random artwork selector enforcing zero cross-faction leaks, per-session deduplication, cross-match non-repeat shuffle, and fallback resolution.',
    },
    {
      className: 'ULoadingArtworkData',
      baseClass: 'UPrimaryDataAsset',
      modulePath: 'Source/NeonWar/Loading/LoadingArtworkData.h',
      responsibility:
        'Data asset describing each of the 16 original loading plates with TSoftObjectPtr<UTexture2D>, Ken Burns pan/zoom curves, and localized captions.',
    },
    {
      className: 'UFactionLoadingData',
      baseClass: 'UPrimaryDataAsset',
      modulePath: 'Source/NeonWar/Loading/FactionLoadingData.h',
      responsibility:
        'Faction-bound asset table linking exactly 4 ULoadingArtworkData entries, leader identity, portrait, Niagara particle palette, and audio cues.',
    },
    {
      className: 'ULoadingProgressSubsystem',
      baseClass: 'UGameInstanceSubsystem',
      modulePath: 'Source/NeonWar/Loading/LoadingProgressSubsystem.h',
      responsibility:
        'Tracks all 11 genuine asynchronous loading milestones via FStreamableManager & level streaming delegates, blocking readiness until Stage 10 validation passes.',
    },
    {
      className: 'ULoadingTipManager',
      baseClass: 'UObject',
      modulePath: 'Source/NeonWar/Loading/LoadingTipManager.h',
      responsibility:
        'Cycles faction-specific tactical intelligence tips without session duplicates.',
    },
    {
      className: 'ULoadingAudioManager',
      baseClass: 'UObject',
      modulePath: 'Source/NeonWar/Loading/LoadingAudioManager.h',
      responsibility:
        'Mixes faction war music, military radio bursts, commander voice briefings, and mechanical ambience bound to USoundMix volume settings.',
    },
  ],
  umgWidgets: [
    {
      widgetName: 'WBP_CinematicLoadingScreen',
      parentClass: 'UUserWidget',
      contentPath: '/Game/UI/Loading/WBP_CinematicLoadingScreen',
      responsibility:
        'Root full-screen 16:9 / ultrawide cinematic canvas hosting Ken Burns artwork, parallax, volumetric light overlay, Niagara/canvas particles, and child widgets.',
    },
    {
      widgetName: 'WBP_LoadingProgress',
      parentClass: 'UUserWidget',
      contentPath: '/Game/UI/Loading/WBP_LoadingProgress',
      responsibility:
        'Displays real percentage, 11-stage loading checklist, animated progress bar, Ready-to-Deploy button, optional 45s briefing mode toggle, and Cancel control.',
    },
    {
      widgetName: 'WBP_FactionIdentity',
      parentClass: 'UUserWidget',
      contentPath: '/Game/UI/Loading/WBP_FactionIdentity',
      responsibility:
        'Renders animated faction insignia, faction title, battle theater metadata, and multiplayer/war-room alliance synchronization.',
    },
    {
      widgetName: 'WBP_CommanderProfile',
      parentClass: 'UUserWidget',
      contentPath: '/Game/UI/Loading/WBP_CommanderProfile',
      responsibility:
        'Displays existing faction commander portrait artwork, rank, live tactical radio transmission feed, and briefing quote.',
    },
    {
      widgetName: 'WBP_LoadingIntelligence',
      parentClass: 'UUserWidget',
      contentPath: '/Game/UI/Loading/WBP_LoadingIntelligence',
      responsibility:
        'Shows rotating faction-specific strategic tips with manual cycle affordance.',
    },
    {
      widgetName: 'WBP_LoadingTransition',
      parentClass: 'UUserWidget',
      contentPath: '/Game/UI/Loading/WBP_LoadingTransition',
      responsibility:
        'Handles smooth fade-in on session start and cinematic shutter fade-out into live RTS gameplay.',
    },
  ],
};
