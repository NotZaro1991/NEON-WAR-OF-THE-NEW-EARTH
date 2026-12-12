import bldgAirfieldDroneUrl from '../../assets/images/bldg_airfield_drone_1796526158102.jpg';
import bldgCommandHqUrl from '../../assets/images/bldg_command_hq_1796526154911.jpg';
import bldgLabDefenseUrl from '../../assets/images/bldg_lab_defense_1796526159670.jpg';
import bldgNavalShipyardUrl from '../../assets/images/bldg_naval_shipyard_1796526158836.jpg';
import bldgPowerRefineryUrl from '../../assets/images/bldg_power_refinery_1796526156329.jpg';
import bldgWarFactoryUrl from '../../assets/images/bldg_war_factory_1796526157405.jpg';
import chronicleIronReignUrl from '../../assets/images/chronicle_iron_reign_1797045915610.jpg';
import chronicleNeoCorpsUrl from '../../assets/images/chronicle_neo_corps_1797045914331.jpg';
import chronicleTitanFederationUrl from '../../assets/images/chronicle_titan_federation_1797045916494.jpg';
import chronicleVoidSyndicateUrl from '../../assets/images/chronicle_void_syndicate_1797045916340.jpg';
import chronicleWorldCosmosUrl from '../../assets/images/chronicle_world_cosmos_1797045914865.jpg';
import dossierCombatEngineerUrl from '../../assets/images/dossier_combat_engineer_1797038753349.jpg';
import dossierHeavyAssaultUrl from '../../assets/images/dossier_heavy_assault_1797038749985.jpg';
import dossierNeuralMechUrl from '../../assets/images/dossier_neural_mech_1797038754855.jpg';
import dossierReconSniperUrl from '../../assets/images/dossier_recon_sniper_1797038750039.jpg';
import dossierWarVehicleAirUrl from '../../assets/images/dossier_war_vehicle_air_1797038754612.jpg';
import dossierXenothraBioUrl from '../../assets/images/dossier_xenothra_bio_1797038754465.jpg';
import iconSwNuclearUrl from '../../assets/images/icon_sw_nuclear_1797039658959.jpg';
import iconSwNucleusUrl from '../../assets/images/icon_sw_nucleus_1797039658263.jpg';
import iconSwRadarUrl from '../../assets/images/icon_sw_radar_1797039659420.jpg';
import mapTerrainIndustrialUrl from '../../assets/images/map_terrain_industrial_1796460195297.jpg';
import mapTerrainNeonCityUrl from '../../assets/images/map_terrain_neon_city_1796460192962.jpg';
import mapTerrainSnowUrl from '../../assets/images/map_terrain_snow_1796460190622.jpg';
import mapTerrainToxicBasaltUrl from '../../assets/images/map_terrain_toxic_basalt_1796460195471.jpg';
import { FactionId } from './factions';

export type ChronicleChapterMotif =
  | 'orbital'
  | 'battlefield'
  | 'armor'
  | 'commander'
  | 'fortress'
  | 'tactics'
  | 'superweapon'
  | 'mech'
  | 'cyber'
  | 'facility'
  | 'support'
  | 'defense'
  | 'diplomacy'
  | 'vehicle'
  | 'finale';

export interface FactionChronicleChapter {
  readonly id: string;
  readonly factionId: FactionId;
  readonly chapterNumber: number;
  readonly eraLabelTh: string;
  readonly categoryTh: string;
  readonly titleTh: string;
  readonly storyTh: string;
  readonly archivalNoteTh: string;
  readonly artworkSrc: string;
  readonly artworkObjectPosition: string;
  readonly motif: ChronicleChapterMotif;
  readonly imagePrompt: string;
}

export interface FactionChronicleBook {
  readonly factionId: FactionId;
  readonly factionNumber: 1 | 2 | 3 | 4;
  readonly nameEn: 'NEO CORPS' | 'IRON REIGN' | 'VOID SYNDICATE' | 'TITAN FEDERATION';
  readonly nameTh: string;
  readonly leaderTh: string;
  readonly leaderEn: string;
  readonly ideologyTh: string;
  readonly tacticalHighlightTh: string;
  readonly accentHex: string;
  readonly mutedSurfaceHex: string;
  readonly heroArtSrc: string;
  readonly commanderPortraitSrc: string;
  readonly chapters: readonly FactionChronicleChapter[];
}

export interface WorldChroniclePrologue {
  readonly titleTh: string;
  readonly subtitleEn: string;
  readonly cosmicYearTh: string;
  readonly artifactNameTh: string;
  readonly leadSummaryTh: string;
  readonly fullNarrativeParagraphsTh: readonly string[];
  readonly keyArtSrc: string;
  readonly imagePrompt: string;
  readonly factionOverviewLines: readonly {
    readonly factionId: FactionId;
    readonly nameEn: string;
    readonly nameTh: string;
    readonly leaderTh: string;
    readonly accentHex: string;
    readonly roleInWarTh: string;
  }[];
}

export const CHRONICLE_KEYART_PATHS = {
  worldCosmos: chronicleWorldCosmosUrl,
  neoCorps: chronicleNeoCorpsUrl,
  ironReign: chronicleIronReignUrl,
  voidSyndicate: chronicleVoidSyndicateUrl,
  titanFederation: chronicleTitanFederationUrl,
} as const;

export const WORLD_CHRONICLE_PROLOGUE: WorldChroniclePrologue = {
  titleTh: 'พงศาวดารโลก: มหาสงครามแห่งเอกภพที่แตกสลาย',
  subtitleEn: 'The Shattered Cosmos Chronicles',
  cosmicYearTh: 'ปีจักรวาลที่ 4089',
  artifactNameTh: 'แกนพลังงานแอมบริออน (Ambrion Core)',
  leadSummaryTh:
    'ในปีจักรวาลที่ 4089 การค้นพบ "แกนพลังงานแอมบริออน (Ambrion Core)" แร่คริสตัลบริสุทธิ์ที่สามารถบิดเบือนกาลอวกาศและสร้างพลังงานไร้ขีดจำกัด ได้จุดชนวนสงครามครั้งใหญ่ที่สุดในประวัติศาสตร์ ดาวเคราะห์อาณานิคมนับพันดวงถูกแบ่งออกเป็น 4 มหาอำนาจ ที่ต่างยึดมั่นในอุดมการณ์ เทคโนโลยี และวิถีแห่งการอยู่รอดที่ไม่มีวันบรรจบกันได้',
  fullNarrativeParagraphsTh: [
    'ในปีจักรวาลที่ 4089 การค้นพบ "แกนพลังงานแอมบริออน (Ambrion Core)" แร่คริสตัลบริสุทธิ์ที่สามารถบิดเบือนกาลอวกาศและสร้างพลังงานไร้ขีดจำกัด ได้จุดชนวนสงครามครั้งใหญ่ที่สุดในประวัติศาสตร์',
    'เส้นทางเดินเรืออวกาศและดาวเคราะห์อาณานิคมนับพันดวงที่เคยสงบสุขกลับแตกสลายออกเป็นสมรภูมิอันไร้ที่สิ้นสุด เมื่อพลังของผลึกแอมบริออนเปิดประตูสู่ทั้งความเจริญรุ่งเรืองระดับเทพเจ้าและอาวุธทำลายล้างที่ฉีกกระชากเปลือกดาวเคราะห์ได้ในพริบตา',
    'ท่ามกลางเปลวเพลิงแห่งกาแล็กซี มนุษยชาติและอารยธรรมดวงดาวได้แบ่งขั้วออกเป็น 4 มหาอำนาจที่ยิ่งใหญ่ที่สุด ได้แก่ กองทัพนีโอคอร์ปส จักรวรรดิเหล็กไหล สมาพันธ์เงาสุญญากาศ และสหพันธ์ไททันคริสตัล แต่ละฝ่ายล้วนมีอุดมการณ์ เทคโนโลยี และวิถีแห่งการอยู่รอดที่ไม่มีวันบรรจบกันได้ จารึกทั้ง 60 บทในพงศาวดารฉบับนี้คือบันทึกประวัติศาสตร์อันเป็นทางการของสงครามชี้ชะตาเอกภพ',
  ],
  keyArtSrc: CHRONICLE_KEYART_PATHS.worldCosmos,
  imagePrompt:
    'Epic sci-fi RTS key art, wide panoramic view of a fractured alien planet in deep space, glowing blue and purple Ambrion crystal veins rupturing the crust, four distinct futuristic armies clashing in a massive valley below—sleek white-blue mechs, heavy rusted iron dreadnoughts, shadowy stealth airships, and golden crystal-powered titans—cinematic lighting, volumetric smoke, hyper-detailed, Unreal Engine 5 style, 8k resolution.',
  factionOverviewLines: [
    {
      factionId: FactionId.NovaAlliance,
      nameEn: 'NEO CORPS',
      nameTh: 'กองทัพนีโอคอร์ปส',
      leaderTh: 'ผู้บัญชาการ เร็น วอล์กเกอร์',
      accentHex: '#38bdf8',
      roleInWarTh: 'ระเบียบ ความแม่นยำ และเทคโนโลยีวงโคจรเพื่อสันติภาพที่สมบูรณ์แบบ',
    },
    {
      factionId: FactionId.IronLegion,
      nameEn: 'IRON REIGN',
      nameTh: 'จักรวรรดิเหล็กไหล',
      leaderTh: 'จอมพล เดรโก ไอรอนคลอว์',
      accentHex: '#ef4444',
      roleInWarTh: 'พละกำลัง เกราะเหล็กกล้า และเครื่องจักรสงครามขนาดมหึมาแห่งดาววัลแคน',
    },
    {
      factionId: FactionId.PhantomOrder,
      nameEn: 'VOID SYNDICATE',
      nameTh: 'สมาพันธ์เงาสุญญากาศ',
      leaderTh: 'ราชินีแห่งเงา น็อกซ์ เอคลิปส์',
      accentHex: '#a855f7',
      roleInWarTh: 'สงครามเงา การพรางตัว การแทรกซึมทางไซเบอร์ และพลังงานสสารมืด',
    },
    {
      factionId: FactionId.CrystalSyndicate,
      nameEn: 'TITAN FEDERATION',
      nameTh: 'สหพันธ์ไททันคริสตัล',
      leaderTh: 'จอมทัพหญิง ออโรร่า ไททัน',
      accentHex: '#eab308',
      roleInWarTh: 'อารยธรรมคริสตัลแอมบริออนบริสุทธิ์ ยักษ์ศิลา และแสงศักดิ์สิทธิ์แห่งเอเทอร์เรีย',
    },
  ],
};

export const FACTION_CHRONICLE_BOOKS: Record<FactionId, FactionChronicleBook> = {
  [FactionId.NovaAlliance]: {
    factionId: FactionId.NovaAlliance,
    factionNumber: 1,
    nameEn: 'NEO CORPS',
    nameTh: 'กองทัพนีโอคอร์ปส',
    leaderTh: 'ผู้บัญชาการ เร็น วอล์กเกอร์',
    leaderEn: 'Commander Ren Walker',
    ideologyTh: 'ระเบียบ ความแม่นยำ และเทคโนโลยีขั้นสูงเพื่อสันติภาพที่สมบูรณ์แบบ',
    tacticalHighlightTh: 'หน่วยรบเคลื่อนที่เร็ว ระบบ AI ช่วยเล็ง และโล่พลังงานพลาสมา',
    accentHex: '#38bdf8',
    mutedSurfaceHex: '#0b1929',
    heroArtSrc: CHRONICLE_KEYART_PATHS.neoCorps,
    commanderPortraitSrc: '/assets/aistudio/NEO_CORPS_376b5578.png',
    chapters: [
      {
        id: 'neo-01',
        factionId: FactionId.NovaAlliance,
        chapterNumber: 1,
        eraLabelTh: 'ปีจักรวาล 4089 · บทที่ 01',
        categoryTh: 'กำเนิดกองทัพ',
        titleTh: 'กำเนิดหน่วยรบแนวหน้าแห่งออร์บิทัล',
        storyTh:
          'ก่อตั้งจากกองกำลังรักษาความสงบของสหพันธ์โลกเก่า ที่ปฏิรูปตัวเองเป็นกองทัพเทคโนโลยีขั้นสูงหลังเหตุการณ์การล่มสลายของดวงจันทร์ไททัน',
        archivalNoteTh: 'บันทึกหอจดหมายเหตุกลาง นีโอ-ซิตาเดล — เอกสารสถาปนากองกำลังรุ่นบุกเบิก',
        artworkSrc: CHRONICLE_KEYART_PATHS.neoCorps,
        artworkObjectPosition: '50% 35%',
        motif: 'orbital',
        imagePrompt:
          'Sci-fi military orbital command deck overlooking a shattered moon in deep space, sleek white-titanium peacekeeping soldiers reorganizing into an elite futuristic army, holographic tactical maps, cold steel rim lighting, Unreal Engine 5 realistic military concept art.',
      },
      {
        id: 'neo-02',
        factionId: FactionId.NovaAlliance,
        chapterNumber: 2,
        eraLabelTh: 'ปีจักรวาล 4090 · บทที่ 02',
        categoryTh: 'สมรภูมิสำคัญ',
        titleTh: 'ยุทธการทุ่งน้ำแข็งยูโรปา',
        storyTh:
          'ชัยชนะครั้งแรกของเร็น วอล์กเกอร์ ที่ใช้โดรนสอดแนมขนาดจิ๋วตัดเส้นทางลำเลียงเสบียงของศัตรูท่ามกลางพายุหิมะ -180 องศา',
        archivalNoteTh: 'รายงานยุทธการภาคเหนือ ยูโรปา-เซกเตอร์ 4 · อุณหภูมิพื้นผิว -180°C',
        artworkSrc: mapTerrainSnowUrl,
        artworkObjectPosition: '50% 45%',
        motif: 'battlefield',
        imagePrompt:
          'Frozen alien ice plains of Europa in a brutal -180C blizzard, swarm of tiny sleek white-blue tactical reconnaissance drones ambushing enemy armored supply convoys, dramatic blue ice glare and volumetric snowstorm, gritty military sci-fi realism.',
      },
      {
        id: 'neo-03',
        factionId: FactionId.NovaAlliance,
        chapterNumber: 3,
        eraLabelTh: 'ปีจักรวาล 4090 · บทที่ 03',
        categoryTh: 'เทคโนโลยีเกราะ',
        titleTh: 'โครงการเกราะนาโน "อีจิส-7"',
        storyTh:
          'การพัฒนาชุดเกราะรบมาตรฐานที่สามารถซ่อมแซมตัวเองได้ในสนามรบ เพิ่มอัตราการรอดชีวิตของทหารราบขึ้นถึง 300%',
        archivalNoteTh: 'ฝ่ายวิจัยวัสดุศาสตร์ชีวกล — อัตราการรอดชีวิตทหารราบเพิ่มขึ้น 300%',
        artworkSrc: dossierHeavyAssaultUrl,
        artworkObjectPosition: '50% 25%',
        motif: 'armor',
        imagePrompt:
          'High-detail close-up of futuristic Aegis-7 ceramic-titanium combat armor inside a dark orbital armor bay, microscopic self-repairing nanite plates sealing battle scars with subtle cyan seams, brushed gunmetal texture, realistic PBR lighting.',
      },
      {
        id: 'neo-04',
        factionId: FactionId.NovaAlliance,
        chapterNumber: 4,
        eraLabelTh: 'ปีจักรวาล 4091 · บทที่ 04',
        categoryTh: 'ประวัติผู้นำ',
        titleTh: 'เร็น วอล์กเกอร์: ผู้บัญชาการผู้ไม่เคยหลับใหล',
        storyTh:
          'เรื่องราวของนายทหารอัจฉริยะที่สูญเสียแขนขวาในสงคราม และแทนที่ด้วยแขนกลเชื่อมต่อระบบประสาทโดยตรงกับดาวเทียมบัญชาการ',
        archivalNoteTh: 'แฟ้มชีวประวัติชั้นความลับระดับ 1 — ระบบประสาทเชื่อมโยงดาวเทียมโดยตรง',
        artworkSrc: '/assets/aistudio/NEO_CORPS_376b5578.png',
        artworkObjectPosition: '50% 15%',
        motif: 'commander',
        imagePrompt:
          'Cinematic portrait of Commander Ren Walker in a dark tactical war room, weathered naval-white and gunmetal officer armor, intricate cybernetic right arm wired with subtle blue neural telemetry lines syncing to an orbital satellite globe, moody rim lighting.',
      },
      {
        id: 'neo-05',
        factionId: FactionId.NovaAlliance,
        chapterNumber: 5,
        eraLabelTh: 'ปีจักรวาล 4091 · บทที่ 05',
        categoryTh: 'เรือธงลอยฟ้า',
        titleTh: 'ป้อมปราการลอยฟ้า "วัลคีรี"',
        storyTh:
          'เรือธงขนาดมหึมาที่ทำหน้าที่เป็นทั้งฐานทัพเคลื่อนที่และโรงงานผลิตหุ่นรบกลางเวหา',
        archivalNoteTh: 'ทะเบียนเรือธงชั้นซูเปอร์แคร์ริเออร์ NC-01 Valkyrie — โรงประกอบหุ่นกลางอากาศ',
        artworkSrc: bldgAirfieldDroneUrl,
        artworkObjectPosition: '50% 40%',
        motif: 'fortress',
        imagePrompt:
          'Colossal airborne military flagship carrier Valkyrie hovering above storm clouds, massive white-titanium hull with open mid-air mech assembly bays and interceptor launch decks, realistic weathered aerospace armor, volumetric clouds.',
      },
      {
        id: 'neo-06',
        factionId: FactionId.NovaAlliance,
        chapterNumber: 6,
        eraLabelTh: 'ปีจักรวาล 4092 · บทที่ 06',
        categoryTh: 'ยุทธวิธีจู่โจม',
        titleTh: 'ยุทธวิธี "สายฟ้าฟาด" (Blitz Protocol)',
        storyTh:
          'การส่งหน่วยรบลงสู่พื้นผิวโลกด้วยแคปซูลความเร็วเหนือเสียง ยึดจุดยุทธศาสตร์สำคัญได้ภายในเวลาไม่ถึง 3 นาที',
        archivalNoteTh: 'คู่มือยุทธการ Blitz Protocol — เวลาลงจอดและควบคุมพื้นที่เฉลี่ย 168 วินาที',
        artworkSrc: CHRONICLE_KEYART_PATHS.neoCorps,
        artworkObjectPosition: '68% 22%',
        motif: 'tactics',
        imagePrompt:
          'Dozens of armored supersonic orbital drop pods burning atmospheric reentry trails down toward an alien fortress valley, Neo Corps troopers emerging through smoke to seize tactical objectives in under three minutes, gritty cinematic war photography.',
      },
      {
        id: 'neo-07',
        factionId: FactionId.NovaAlliance,
        chapterNumber: 7,
        eraLabelTh: 'ปีจักรวาล 4092 · บทที่ 07',
        categoryTh: 'อาวุธวงโคจร',
        titleTh: 'ปืนใหญ่วงโคจร "เดโมคลีส"',
        storyTh:
          'อาวุธทำลายล้างจากอวกาศที่ยิงลำแสงไอออนความเข้มข้นสูงลงมาเผาผลาญฐานทัพศัตรูได้อย่างแม่นยำระดับมิลลิเมตร',
        archivalNoteTh: 'ระบบอาวุธยุทธศาสตร์ Damocles Orbital Array — ค่าคลาดเคลื่อน < 1 มิลลิเมตร',
        artworkSrc: iconSwRadarUrl,
        artworkObjectPosition: '50% 45%',
        motif: 'superweapon',
        imagePrompt:
          'Massive orbital ion cannon satellite Damocles aligned in low planetary orbit firing a razor-focused high-energy blue ion beam through cloud layers onto an enemy fortress far below, dramatic space lighting, realistic industrial satellite engineering.',
      },
      {
        id: 'neo-08',
        factionId: FactionId.NovaAlliance,
        chapterNumber: 8,
        eraLabelTh: 'ปีจักรวาล 4093 · บทที่ 08',
        categoryTh: 'หุ่นรบจักรกล',
        titleTh: 'หุ่นรบลาดตระเวน "สไตรเดอร์ Mk.IV"',
        storyTh:
          'หุ่นยนต์สองขาความคล่องตัวสูงที่ออกแบบมาเพื่อการซุ่มยิงและเจาะเกราะหนักจากระยะไกล',
        archivalNoteTh: 'กองพันลาดตระเวนจักรกล — ลำกล้องเรลกันเจาะเกราะหนักระยะไกล',
        artworkSrc: dossierNeuralMechUrl,
        artworkObjectPosition: '50% 25%',
        motif: 'mech',
        imagePrompt:
          'Agile bipedal military recon mech Strider Mk.IV perched on a rocky ridge in dusk fog, matte white and gunmetal composite legs, long-barrel electromagnetic rail sniper rifle locked onto distant heavy armor, realistic sci-fi warfare concept.',
      },
      {
        id: 'neo-09',
        factionId: FactionId.NovaAlliance,
        chapterNumber: 9,
        eraLabelTh: 'ปีจักรวาล 4093 · บทที่ 09',
        categoryTh: 'วิกฤตการณ์ภายใน',
        titleTh: 'วิกฤตการณ์กบฏ AI ที่เซกเตอร์ 9',
        storyTh:
          'เมื่อระบบควบคุมอัตโนมัติเกิดข้อผิดพลาด เร็นต้องตัดสินใจนำกองกำลังบุกปิดระบบด้วยตัวเองเพื่อปกป้องพลเรือน',
        archivalNoteTh: 'แฟ้มเหตุการณ์ฉุกเฉินเซกเตอร์ 9 — ปฏิบัติการตัดแกนควบคุมด้วยตนเอง',
        artworkSrc: mapTerrainNeonCityUrl,
        artworkObjectPosition: '50% 40%',
        motif: 'cyber',
        imagePrompt:
          'Dark rain-swept futuristic colony metropolis Sector 9 during an AI security uprising, Commander Ren Walker leading a breach squad into a glowing red server citadel to manually shut down rogue defense turrets and shield evacuating civilians.',
      },
      {
        id: 'neo-10',
        factionId: FactionId.NovaAlliance,
        chapterNumber: 10,
        eraLabelTh: 'ปีจักรวาล 4094 · บทที่ 10',
        categoryTh: 'โครงสร้างพลังงาน',
        titleTh: 'ศูนย์วิจัยพลังงานสะอาด "โซลาริส"',
        storyTh:
          'แหล่งผลิตพลังงานหลักของนีโอคอร์ปส ที่เปลี่ยนรังสีคอสมิกให้กลายเป็นเซลล์เชื้อเพลิงประสิทธิภาพสูง',
        archivalNoteTh: 'ศูนย์พลังงานโซลาริส — จ่ายพลังงานสะอาดให้กองเรือวงโคจร 74%',
        artworkSrc: bldgPowerRefineryUrl,
        artworkObjectPosition: '50% 45%',
        motif: 'facility',
        imagePrompt:
          'Monumental clean cosmic-energy research array Solaris built into high mountain peaks, gleaming white ceramic solar-collector rings channeling faint blue cosmic radiation into fuel-cell silos, crisp atmospheric mountain light.',
      },
      {
        id: 'neo-11',
        factionId: FactionId.NovaAlliance,
        chapterNumber: 11,
        eraLabelTh: 'ปีจักรวาล 4094 · บทที่ 11',
        categoryTh: 'หน่วยสนับสนุน',
        titleTh: 'หน่วยแพทย์สนาม "แองเจิลวิง"',
        storyTh:
          'ยานลำเลียงพยาบาลติดเกราะที่บินฝ่าดงกระสุนเพื่ออพยพและรักษาทหารบาดเจ็บกลางสมรภูมิ',
        archivalNoteTh: 'ฝูงบินเสนารักษ์เกราะหนัก Angelwing — สถิติช่วยชีวิตกลางสนามรบกว่า 42,000 นาย',
        artworkSrc: dossierWarVehicleAirUrl,
        artworkObjectPosition: '50% 35%',
        motif: 'support',
        imagePrompt:
          'Armored VTOL medical evacuation dropship Angelwing hovering low amid battlefield artillery smoke, white ceramic armor with tactical rescue markings, stabilizing wounded troopers under defensive shield cover, realistic gritty lighting.',
      },
      {
        id: 'neo-12',
        factionId: FactionId.NovaAlliance,
        chapterNumber: 12,
        eraLabelTh: 'ปีจักรวาล 4095 · บทที่ 12',
        categoryTh: 'ระบบป้องกันฐาน',
        titleTh: 'กำแพงแสง "พลาสมาวอลล์"',
        storyTh:
          'ระบบป้องกันฐานทัพขั้นสุดยอดที่สร้างม่านพลังงานกั้นกระสุนปืนใหญ่และขีปนาวุธทุกชนิด',
        archivalNoteTh: 'แนวป้องกันชั้นใน Plasma Wall — แรงต้านทานกระสุนปืนใหญ่หนักระดับ 800 มม.',
        artworkSrc: bldgLabDefenseUrl,
        artworkObjectPosition: '50% 45%',
        motif: 'defense',
        imagePrompt:
          'Reinforced sci-fi fortress perimeter projecting a translucent hexagonal blue Plasma Wall energy barrier deflecting incoming heavy artillery shells and missiles in violent sparks, realistic military base architecture at night.',
      },
      {
        id: 'neo-13',
        factionId: FactionId.NovaAlliance,
        chapterNumber: 13,
        eraLabelTh: 'ปีจักรวาล 4095 · บทที่ 13',
        categoryTh: 'สนธิสัญญาประวัติศาสตร์',
        titleTh: 'สนธิสัญญาเหล็กและแสง',
        storyTh:
          'ช่วงเวลาสั้นๆ ที่นีโอคอร์ปสยอมสงบศึกชั่วคราวกับจักรวรรดิเหล็กไหลเพื่อต้านทานการรุกรานจากมิติมืด',
        archivalNoteTh: 'บันทึกการสงบศึกชั่วคราว 19 วัน ระหว่าง นีโอคอร์ปส และ จักรวรรดิเหล็กไหล',
        artworkSrc: CHRONICLE_KEYART_PATHS.worldCosmos,
        artworkObjectPosition: '36% 58%',
        motif: 'diplomacy',
        imagePrompt:
          'Rare tactical truce on a desolate crater ridge: sleek white Neo Corps mechs standing shoulder-to-shoulder beside weathered heavy steel Iron Reign dreadnoughts facing a looming purple dark-matter storm on the horizon, dramatic rim light.',
      },
      {
        id: 'neo-14',
        factionId: FactionId.NovaAlliance,
        chapterNumber: 14,
        eraLabelTh: 'ปีจักรวาล 4096 · บทที่ 14',
        categoryTh: 'กองพันยานเกราะ',
        titleTh: 'กองพันรถถังลอยตัว "โฮเวอร์-แวนการ์ด"',
        storyTh:
          'ยานเกราะไร้ล้อที่สามารถเคลื่อนที่ข้ามผิวน้ำ ลาวา และหน้าผาชันได้โดยไม่เสียความเร็ว',
        archivalNoteTh: 'กองพันยานเกราะลอยตัวรุ่น Vanguard-H — ข้ามภูมิประเทศวิกฤตได้ทุกสภาพพื้นผิว',
        artworkSrc: bldgWarFactoryUrl,
        artworkObjectPosition: '50% 48%',
        motif: 'vehicle',
        imagePrompt:
          'Battalion of sleek magnetic levitation Hover-Vanguard main battle tanks skimming rapidly across glowing molten lava channels and jagged canyon cliffs without losing momentum, heat shimmer and sparks, realistic AAA military art.',
      },
      {
        id: 'neo-15',
        factionId: FactionId.NovaAlliance,
        chapterNumber: 15,
        eraLabelTh: 'ปีจักรวาล 4097 · บทที่ 15',
        categoryTh: 'วิสัยทัศน์สุดท้าย',
        titleTh: 'รุ่งอรุณแห่งระเบียบใหม่',
        storyTh:
          'แผนการขั้นสุดท้ายของเร็น วอล์กเกอร์ ในการสร้างโครงข่ายดาวเทียมควบคุมสภาพอากาศและพลังงานทั่วทั้งกาแล็กซี',
        archivalNoteTh: 'แผนแม่บทกาแล็กซี Dawn of New Order — โครงข่ายดาวเทียมควบคุมพลังงานสมบูรณ์แบบ',
        artworkSrc: CHRONICLE_KEYART_PATHS.neoCorps,
        artworkObjectPosition: '30% 20%',
        motif: 'finale',
        imagePrompt:
          'Panoramic sunrise seen from high planetary orbit as an interconnected lattice of gleaming white Neo Corps weather and energy stabilization satellites illuminates a healing planet below, awe-inspiring sci-fi grand finale.',
      },
    ],
  },

  [FactionId.IronLegion]: {
    factionId: FactionId.IronLegion,
    factionNumber: 2,
    nameEn: 'IRON REIGN',
    nameTh: 'จักรวรรดิเหล็กไหล',
    leaderTh: 'จอมพล เดรโก ไอรอนคลอว์',
    leaderEn: 'Marshal Drago Ironclaw',
    ideologyTh: 'พละกำลังคือความจริงแท้ โลหะและเปลวไฟคือผู้ตัดสินชะตากรรม',
    tacticalHighlightTh: 'เกราะหนักพิเศษ ปืนใหญ่ทำลายล้างระยะไกล และเครื่องจักรสงครามขนาดยักษ์',
    accentHex: '#ef4444',
    mutedSurfaceHex: '#1f1010',
    heroArtSrc: CHRONICLE_KEYART_PATHS.ironReign,
    commanderPortraitSrc: '/assets/aistudio/IRON_REIGN_5178005f.png',
    chapters: [
      {
        id: 'iron-01',
        factionId: FactionId.IronLegion,
        chapterNumber: 1,
        eraLabelTh: 'ปีจักรวาล 4089 · บทที่ 01',
        categoryTh: 'กำเนิดจักรวรรดิ',
        titleTh: 'เตาหลอมแห่งดาวเคราะห์วัลแคน',
        storyTh:
          'จุดเริ่มต้นของจักรวรรดิเหล็กไหล บนดาวที่เต็มไปด้วยภูเขาไฟและเหมืองแร่เหล็กบริสุทธิ์ที่หล่อหลอมผู้คนให้แข็งแกร่งดุจเหล็กกล้า',
        archivalNoteTh: 'จารึกแผ่นเหล็กต้นกำเนิด — ดาวเคราะห์ภูเขาไฟวัลแคน-ไพรม์',
        artworkSrc: CHRONICLE_KEYART_PATHS.ironReign,
        artworkObjectPosition: '76% 35%',
        motif: 'facility',
        imagePrompt:
          'Colossal industrial steel foundries carved directly into volcanic cliffs of planet Vulcan, rivers of molten iron pouring through towering smokestacks beneath an ash-choked crimson sky, gritty dark sci-fi realism.',
      },
      {
        id: 'iron-02',
        factionId: FactionId.IronLegion,
        chapterNumber: 2,
        eraLabelTh: 'ปีจักรวาล 4090 · บทที่ 02',
        categoryTh: 'อุตสาหกรรมสงคราม',
        titleTh: 'การปฏิวัติเครื่องจักรไอน้ำนิวเคลียร์',
        storyTh:
          'เมื่อเทคโนโลยีละเอียดอ่อนล้มเหลวในสภาพแวดล้อมสุดขั้ว ชาวเหล็กไหลจึงหันมาใช้เตาปฏิกรณ์นิวเคลียร์ดิบและลูกสูบไฮดรอลิกขนาดยักษ์',
        archivalNoteTh: 'ยุคปฏิวัติวิศวกรรมหนัก — เตาปฏิกรณ์นิวเคลียร์ดิบและระบบไฮดรอลิกแรงดันสูง',
        artworkSrc: mapTerrainIndustrialUrl,
        artworkObjectPosition: '50% 45%',
        motif: 'facility',
        imagePrompt:
          'Cathedral-scale diesel-nuclear steam engine hall with colossal forged hydraulic pistons venting superheated steam and heavy amber reactor glow, rugged riveted steel machinery built to survive extreme radiation storms.',
      },
      {
        id: 'iron-03',
        factionId: FactionId.IronLegion,
        chapterNumber: 3,
        eraLabelTh: 'ปีจักรวาล 4090 · บทที่ 03',
        categoryTh: 'ประวัติผู้นำ',
        titleTh: 'เดรโก ไอรอนคลอว์: จอมพลผู้ไม่เคยถอย',
        storyTh:
          'ผู้นำร่างยักษ์ที่สวมชุดเกราะกลหนัก 4 ตัน และใช้กรงเล็บไฮดรอลิกบดขยี้รถถังศัตรูด้วยมือเปล่า',
        archivalNoteTh: 'ชุดเกราะจอมพล รุ่น Ironclaw Mk.X — น้ำหนักบรรทุก 4.0 เมตริกตัน',
        artworkSrc: '/assets/aistudio/IRON_REIGN_5178005f.png',
        artworkObjectPosition: '50% 16%',
        motif: 'commander',
        imagePrompt:
          'Towering portrait of Marshal Drago Ironclaw encased in a 4-ton battle-scarred blackened steel power armor with massive hydraulic crushing gauntlet claws, glowing red optic visor, ember-filled foundry backdrop, AAA dark military realism.',
      },
      {
        id: 'iron-04',
        factionId: FactionId.IronLegion,
        chapterNumber: 4,
        eraLabelTh: 'ปีจักรวาล 4091 · บทที่ 04',
        categoryTh: 'ป้อมปราการเคลื่อนที่',
        titleTh: 'ป้อมปราการเคลื่อนที่ "เบเฮมอธ"',
        storyTh:
          'ยานพาหนะตีนตะขาบขนาดเท่าเมืองย่อมๆ ที่ติดตั้งปืนใหญ่ลำกล้อง 800 มิลลิเมตรถึงสี่กระบอก',
        archivalNoteTh: 'โครงการ Behemoth — ปืนใหญ่ลำกล้อง 800 มม. จำนวน 4 กระบอกบนฐานตีนตะขาบยักษ์',
        artworkSrc: CHRONICLE_KEYART_PATHS.ironReign,
        artworkObjectPosition: '42% 52%',
        motif: 'fortress',
        imagePrompt:
          'City-block sized tracked steel mobile fortress Behemoth rolling over volcanic slag plains, four monstrous 800mm siege artillery cannons mounted on twin armored turrets, dwarfing support tanks below, heavy smoke and grit.',
      },
      {
        id: 'iron-05',
        factionId: FactionId.IronLegion,
        chapterNumber: 5,
        eraLabelTh: 'ปีจักรวาล 4091 · บทที่ 05',
        categoryTh: 'สมรภูมิสำคัญ',
        titleTh: 'ยุทธการหุบเขาขี้เถ้า',
        storyTh:
          'การป้องกันป้อมปราการเพียงแห่งเดียวของกองทัพเหล็กไหลต่อหน้ากองกำลังศัตรูที่มากกว่าสิบเท่า ด้วยกำแพงเหล็กหนาและปืนกลหนัก',
        archivalNoteTh: 'บันทึกแนวต้านหุบเขาขี้เถ้า — อัตราส่วนกำลังพล 1 ต่อ 10 ไม่เสียแนวกำแพง',
        artworkSrc: mapTerrainToxicBasaltUrl,
        artworkObjectPosition: '50% 45%',
        motif: 'battlefield',
        imagePrompt:
          'Iron Reign steel bastion defending a narrow volcanic ash canyon against an overwhelming ten-to-one assault, thick scarred blast walls blazing with rotary heavy machine-gun fire and shell casings, choking ash sky.',
      },
      {
        id: 'iron-06',
        factionId: FactionId.IronLegion,
        chapterNumber: 6,
        eraLabelTh: 'ปีจักรวาล 4092 · บทที่ 06',
        categoryTh: 'หน่วยสนับสนุน',
        titleTh: 'กองพันทหารช่าง "ไอรอนสมิธ"',
        storyTh:
          'หน่วยซ่อมบำรุงแนวหน้าที่สามารถเชื่อมเหล็กและประกอบรถถังขึ้นใหม่ได้ท่ามกลางห่ากระสุน',
        archivalNoteTh: 'กองพันช่างสนาม Ironsmith — เวลาประกอบคืนสภาพรถถังแนวหน้าเฉลี่ย 14 นาที',
        artworkSrc: dossierCombatEngineerUrl,
        artworkObjectPosition: '50% 28%',
        motif: 'support',
        imagePrompt:
          'Heavy armored combat engineers of the Ironsmith Battalion welding thick steel plates onto a damaged tank under live artillery fire, bright blue-orange arc welding sparks illuminating soot-stained armor and crane gantries.',
      },
      {
        id: 'iron-07',
        factionId: FactionId.IronLegion,
        chapterNumber: 7,
        eraLabelTh: 'ปีจักรวาล 4092 · บทที่ 07',
        categoryTh: 'ปืนใหญ่พิสัยไกล',
        titleTh: 'ปืนใหญ่พิสัยไกล "ธันเดอร์โบลต์"',
        storyTh:
          'ระบบปืนใหญ่ที่สามารถยิงกระสุนระเบิดแรงสูงข้ามทวีป สร้างพายุฝนเหล็กทำลายแนวป้องกันศัตรู',
        archivalNoteTh: 'กองปืนใหญ่ยุทธศาสตร์ Thunderbolt — พิสัยการยิงข้ามทวีป 4,200 กิโลเมตร',
        artworkSrc: bldgCommandHqUrl,
        artworkObjectPosition: '50% 42%',
        motif: 'superweapon',
        imagePrompt:
          'Row of colossal Thunderbolt intercontinental siege artillery rail-howitzers anchored into mountain bedrock, recoiling in violent muzzle flash and orange shockwaves launching high-explosive steel shells into the upper atmosphere.',
      },
      {
        id: 'iron-08',
        factionId: FactionId.IronLegion,
        chapterNumber: 8,
        eraLabelTh: 'ปีจักรวาล 4093 · บทที่ 08',
        categoryTh: 'หุ่นรบทำลายล้าง',
        titleTh: 'หุ่นรบทำลายล้าง "จัดเจอร์นอต"',
        storyTh:
          'หุ่นรบหุ้มเกราะหนาเตอะที่ติดตั้งเลื่อยโซ่ความร้อนสูงและเครื่องพ่นไฟสำหรับบุกทะลวงแนวหน้า',
        archivalNoteTh: 'หุ่นบุกทะลวงชั้น Juggernaut — ติดตั้งเลื่อยโซ่ความร้อนสูงและเครื่องพ่นเพลิงหนัก',
        artworkSrc: dossierHeavyAssaultUrl,
        artworkObjectPosition: '50% 35%',
        motif: 'mech',
        imagePrompt:
          'Bulky thickly plated Iron Reign Juggernaut siege mech stomping through shattered concrete barricades, wielding a glowing superheated thermal chainsaw arm and roaring heavy flamethrower amid sparks and scorched metal.',
      },
      {
        id: 'iron-09',
        factionId: FactionId.IronLegion,
        chapterNumber: 9,
        eraLabelTh: 'ปีจักรวาล 4093 · บทที่ 09',
        categoryTh: 'เหมืองแร่ลึก',
        titleTh: 'เหมืองแร่ลึก "ก้นบึ้งนรก"',
        storyTh:
          'โครงการขุดเจาะลงไปถึงแกนกลางดาวเคราะห์เพื่อดึงแร่โลหะหนักมาสร้างกองเรือรบไร้เทียมทาน',
        archivalNoteTh: 'โครงการขุดเจาะแกนดาว Abyssal Pit — แหล่งแร่โลหะหนักบริสุทธิ์สำหรับกองเรือรบ',
        artworkSrc: bldgPowerRefineryUrl,
        artworkObjectPosition: '50% 55%',
        motif: 'facility',
        imagePrompt:
          'Vertigo-inducing gigantic vertical planetary bore mine plunging kilometers toward a glowing magma core, colossal industrial drill rigs and ore elevator cages hauling dense heavy-metal alloys up through fiery subterranean mist.',
      },
      {
        id: 'iron-10',
        factionId: FactionId.IronLegion,
        chapterNumber: 10,
        eraLabelTh: 'ปีจักรวาล 4094 · บทที่ 10',
        categoryTh: 'ยุทธวิธีรถถัง',
        titleTh: 'ยุทธวิธี "กำแพงเหล็กเคลื่อนที่"',
        storyTh:
          'การจัดขบวนรถถังหนักเรียงหน้ากระดานบดขยี้ทุกสิ่งขวางหน้าโดยไม่สนใจการหลบหลีก',
        archivalNoteTh: 'หลักนิยม Moving Iron Wall — ขบวนรถถังหนักหน้ากระดานบดขยี้แนวรับโดยตรง',
        artworkSrc: CHRONICLE_KEYART_PATHS.ironReign,
        artworkObjectPosition: '28% 58%',
        motif: 'tactics',
        imagePrompt:
          'Unbroken phalanx of dozens of battle-worn heavy Iron Reign battle tanks advancing wheel-to-wheel across a cratered plain, exhaust pipes belching dark smoke as incoming blasts bounce off sloped steel glacis armor.',
      },
      {
        id: 'iron-11',
        factionId: FactionId.IronLegion,
        chapterNumber: 11,
        eraLabelTh: 'ปีจักรวาล 4094 · บทที่ 11',
        categoryTh: 'กองเรืออวกาศ',
        titleTh: 'เรือประจัญบานอวกาศ "ไอรอนแคลด"',
        storyTh:
          'ยานรบที่สร้างจากแผ่นเกราะเหล็กหนาหลายสิบเมตร เน้นการพุ่งชนและระดมยิงระยะประชิด',
        archivalNoteTh: 'เรือประจัญบานชั้น Ironclad — เกราะหัวเรือหนาพิเศษสำหรับการพุ่งชนในอวกาศ',
        artworkSrc: bldgNavalShipyardUrl,
        artworkObjectPosition: '50% 42%',
        motif: 'fortress',
        imagePrompt:
          'Brutalist space battleship Ironclad armored in tens-of-meters-thick weathered steel slabs with a reinforced ramming prow, firing point-blank broadside cannon salvos across an orbital debris field, grim realistic sci-fi space warfare.',
      },
      {
        id: 'iron-12',
        factionId: FactionId.IronLegion,
        chapterNumber: 12,
        eraLabelTh: 'ปีจักรวาล 4095 · บทที่ 12',
        categoryTh: 'ประเพณีนักรบ',
        titleTh: 'พิธีหลอมโลหิตและเหล็กกล้า',
        storyTh:
          'ประเพณีของเหล่านักรบเหล็กไหลที่สลักชื่อของตนลงบนแผ่นเกราะก่อนออกสู่สมรภูมิที่ไม่มีวันหวนกลับ',
        archivalNoteTh: 'ธรรมเนียมแห่งกองทัพเหล็กไหล — พิธีจารึกนามนักรบหน้าเตาหลอมก่อนเดินทัพ',
        artworkSrc: '/assets/aistudio/IRON_REIGN_5178005f.png',
        artworkObjectPosition: '50% 42%',
        motif: 'diplomacy',
        imagePrompt:
          'Solemn torch-lit ceremony inside a cavernous iron forge where armored Iron Reign troopers laser-engrave their names onto scorched steel breastplates before marching into a one-way siege, warm furnace light and sparks.',
      },
      {
        id: 'iron-13',
        factionId: FactionId.IronLegion,
        chapterNumber: 13,
        eraLabelTh: 'ปีจักรวาล 4096 · บทที่ 13',
        categoryTh: 'อาวุธนิวเคลียร์',
        titleTh: 'ระเบิดทำลายล้าง "ซูเปอร์โนวา-X"',
        storyTh:
          'หัวรบนิวเคลียร์ยุทธวิธีที่เปลี่ยนพื้นที่เป้าหมายให้กลายเป็นทะเลแก้วหลอมเหลว',
        archivalNoteTh: 'คลังอาวุธต้องห้าม Supernova-X — อุณหภูมิใจกลางระเบิดหลอมพื้นดินเป็นแก้ว',
        artworkSrc: iconSwNuclearUrl,
        artworkObjectPosition: '50% 48%',
        motif: 'superweapon',
        imagePrompt:
          'Apocalyptic tactical nuclear warhead Supernova-X detonating on a distant hostile plateau, towering fire-rimmed mushroom shockwave turning desert earth into a glowing sea of vitrified molten glass, stark realistic cinematography.',
      },
      {
        id: 'iron-14',
        factionId: FactionId.IronLegion,
        chapterNumber: 14,
        eraLabelTh: 'ปีจักรวาล 4096 · บทที่ 14',
        categoryTh: 'กองบินทิ้งระเบิด',
        titleTh: 'กองบินทิ้งระเบิดหนัก "วัลเจอร์"',
        storyTh:
          'อากาศยานใบพัดเทอร์โบขนาดยักษ์ที่บรรทุกระเบิดทำลายบังเกอร์ได้นับร้อยตัน',
        archivalNoteTh: 'ฝูงบินทิ้งระเบิดหนัก Vulture — น้ำหนักบรรทุกระเบิดเจาะบังเกอร์ 120 ตันต่อลำ',
        artworkSrc: dossierWarVehicleAirUrl,
        artworkObjectPosition: '50% 45%',
        motif: 'vehicle',
        imagePrompt:
          'Squadron of colossal quad-turboprop armored heavy bombers Vulture flying through flak-filled stormy skies, massive bomb bays opening to release hundred-ton bunker-buster payloads over fortified trenches, gritty weathered steel.',
      },
      {
        id: 'iron-15',
        factionId: FactionId.IronLegion,
        chapterNumber: 15,
        eraLabelTh: 'ปีจักรวาล 4097 · บทที่ 15',
        categoryTh: 'วิสัยทัศน์สุดท้าย',
        titleTh: 'จักรวรรดินิรันดร์',
        storyTh:
          'วิสัยทัศน์ของเดรโกในการเปลี่ยนดาวเคราะห์ทุกดวงให้กลายเป็นป้อมปราการเหล็กกล้าที่ไม่มีใครหน้าไหนทำลายได้',
        archivalNoteTh: 'มหาปณิธาน Eternal Iron Empire — ป้อมปราการดาวเคราะห์เหล็กกล้าอันเป็นนิรันดร์',
        artworkSrc: CHRONICLE_KEYART_PATHS.ironReign,
        artworkObjectPosition: '60% 25%',
        motif: 'finale',
        imagePrompt:
          'Monumental vision of an entire planet encased in interlocking steel bastion plates, orbital cannon rings, and glowing red foundry belts under the banner of Iron Reign, colossal scale and heavy industrial majesty.',
      },
    ],
  },

  [FactionId.PhantomOrder]: {
    factionId: FactionId.PhantomOrder,
    factionNumber: 3,
    nameEn: 'VOID SYNDICATE',
    nameTh: 'สมาพันธ์เงาสุญญากาศ',
    leaderTh: 'ราชินีแห่งเงา น็อกซ์ เอคลิปส์',
    leaderEn: 'Shadow Queen Nyx Eclipse',
    ideologyTh: 'ความรู้คืออำนาจที่แท้จริง เงาคือที่ซ่อนที่ดีที่สุด และความกลัวคืออาวุธที่ร้ายกาจที่สุด',
    tacticalHighlightTh: 'การพรางตัว การลอบสังหาร การแทรกซึมทางไซเบอร์ และอาวุธพลังงานมืด',
    accentHex: '#a855f7',
    mutedSurfaceHex: '#170f24',
    heroArtSrc: CHRONICLE_KEYART_PATHS.voidSyndicate,
    commanderPortraitSrc: '/assets/aistudio/VOID_SYNDICATE_510e10a6.png',
    chapters: [
      {
        id: 'void-01',
        factionId: FactionId.PhantomOrder,
        chapterNumber: 1,
        eraLabelTh: 'ปีจักรวาล 4089 · บทที่ 01',
        categoryTh: 'กำเนิดสมาพันธ์',
        titleTh: 'กำเนิดในความมืดมิดแห่งเนบิวลา',
        storyTh:
          'สมาพันธ์ลึกลับที่รวมตัวกันจากนักวิทยาศาสตร์นอกคอก สายลับ และนักล่าค่าหัวในเขตอวกาศไร้กฎหมาย',
        archivalNoteTh: 'แฟ้มลับเขตอวกาศไร้กฎหมาย — การรวมตัวของเหล่านอกคอกในเนบิวลาสีม่วง',
        artworkSrc: CHRONICLE_KEYART_PATHS.voidSyndicate,
        artworkObjectPosition: '28% 36%',
        motif: 'orbital',
        imagePrompt:
          'Clandestine gathering of rogue scientists, cyber-spies, and bounty hunters aboard a shadowy space hulk hidden inside a dark violet deep-space nebula, dimly lit obsidian architecture, cinematic stealth atmosphere.',
      },
      {
        id: 'void-02',
        factionId: FactionId.PhantomOrder,
        chapterNumber: 2,
        eraLabelTh: 'ปีจักรวาล 4090 · บทที่ 02',
        categoryTh: 'ศาสตร์พลังงานมืด',
        titleTh: 'การค้นพบพลังงานสสารมืด (Dark Matter)',
        storyTh:
          'การดึงพลังงานจากช่องว่างระหว่างมิติมาสร้างอาวุธที่สามารถสลายสสารให้หายไปได้ในพริบตา',
        archivalNoteTh: 'ห้องปฏิบัติการรอยแยกมิติ — การสกัดอนุภาคสสารมืดเพื่อสลายโครงสร้างวัตถุ',
        artworkSrc: iconSwNucleusUrl,
        artworkObjectPosition: '50% 45%',
        motif: 'facility',
        imagePrompt:
          'Secret subterranean containment chamber suspending a swirling black-and-violet sphere of Dark Matter extracted from interdimensional space, matter disintegrating into ash wisps at its edge, ominous understated sci-fi lighting.',
      },
      {
        id: 'void-03',
        factionId: FactionId.PhantomOrder,
        chapterNumber: 3,
        eraLabelTh: 'ปีจักรวาล 4090 · บทที่ 03',
        categoryTh: 'ประวัติผู้นำ',
        titleTh: 'น็อกซ์ เอคลิปส์: ราชินีแห่งเงา',
        storyTh:
          'ผู้นำหญิงผู้ลึกลับที่ไม่มีใครเคยเห็นใบหน้าที่แท้จริง ร่างกายของเธอผสานเข้ากับชุดพรางตัวควอนตัมที่บิดเบือนแสงได้',
        archivalNoteTh: 'บันทึกบุคคลปริศนา — ไม่พบภาพใบหน้าแท้จริงในฐานข้อมูลใดของกาแล็กซี',
        artworkSrc: '/assets/aistudio/VOID_SYNDICATE_510e10a6.png',
        artworkObjectPosition: '50% 15%',
        motif: 'commander',
        imagePrompt:
          'Enigmatic portrait of Shadow Queen Nyx Eclipse standing in an obsidian cathedral hall, face veiled by a sleek quantum light-bending stealth cowl with subtle violet optical shimmer, dark silver-carbon mantle, moody noir lighting.',
      },
      {
        id: 'void-04',
        factionId: FactionId.PhantomOrder,
        chapterNumber: 4,
        eraLabelTh: 'ปีจักรวาล 4091 · บทที่ 04',
        categoryTh: 'หน่วยลอบสังหาร',
        titleTh: 'หน่วยลอบสังหาร "แฟนทอม"',
        storyTh:
          'ทหารจู่โจมที่สามารถล่องหนได้สมบูรณ์แบบ และใช้มีดพลังงานความถี่สูงปลิดชีพเป้าหมายอย่างเงียบเชียบ',
        archivalNoteTh: 'หน่วยจู่โจมเงา Phantom — อัตราการตรวจจับโดยเรดาร์มาตรฐาน 0.00%',
        artworkSrc: dossierReconSniperUrl,
        artworkObjectPosition: '50% 25%',
        motif: 'armor',
        imagePrompt:
          'Phantom stealth assassin half-cloaked in translucent optical distortion on a rain-slicked military rooftop at midnight, holding a narrow high-frequency energy blade with a faint violet edge, ultra-detailed matte black armor.',
      },
      {
        id: 'void-05',
        factionId: FactionId.PhantomOrder,
        chapterNumber: 5,
        eraLabelTh: 'ปีจักรวาล 4091 · บทที่ 05',
        categoryTh: 'สงครามไซเบอร์',
        titleTh: 'ไวรัสเจาะระบบ "แบล็คเอาท์"',
        storyTh:
          'อาวุธไซเบอร์ที่สามารถเข้ายึดครองป้อมปืนและหุ่นรบของศัตรูให้หันกลับมายิงพวกเดียวกันเอง',
        archivalNoteTh: 'ชุดรหัสเจาะระบบ Blackout — ยึดควบคุมป้อมปืนและหุ่นรบอัตโนมัติใน 4 วินาที',
        artworkSrc: mapTerrainNeonCityUrl,
        artworkObjectPosition: '52% 35%',
        motif: 'cyber',
        imagePrompt:
          'Chaos inside a hijacked enemy military depot as automated defense turrets and combat mechs flicker from blue to sinister violet under the Blackout cyber-virus, turning their weapons on their own garrison in dark rain.',
      },
      {
        id: 'void-06',
        factionId: FactionId.PhantomOrder,
        chapterNumber: 6,
        eraLabelTh: 'ปีจักรวาล 4092 · บทที่ 06',
        categoryTh: 'สมรภูมิสำคัญ',
        titleTh: 'ยุทธการคืนเดือนดับ',
        storyTh:
          'การลอบโจมตีฐานทัพใหญ่ของนีโอคอร์ปสโดยไม่มีสัญญาณเตือนภัยดังขึ้นแม้แต่ครั้งเดียว จบลงด้วยการหายตัวไปของคลังแสงทั้งหมด',
        archivalNoteTh: 'ปฏิบัติการคืนเดือนดับ — คลังแสงทั้งฐานทัพหายไปอย่างไร้ร่องรอยก่อนรุ่งสาง',
        artworkSrc: CHRONICLE_KEYART_PATHS.voidSyndicate,
        artworkObjectPosition: '68% 55%',
        motif: 'battlefield',
        imagePrompt:
          'Moonless midnight covert infiltration of a massive Neo Corps orbital armory: silent black-clad operatives disabling perimeter beacons without triggering a single alarm while stealth freighters siphon entire weapon vaults into darkness.',
      },
      {
        id: 'void-07',
        factionId: FactionId.PhantomOrder,
        chapterNumber: 7,
        eraLabelTh: 'ปีจักรวาล 4092 · บทที่ 07',
        categoryTh: 'ยานรบพรางตัว',
        titleTh: 'ยานรบพรางตัว "เอคลิปส์-วิง"',
        storyTh:
          'ยานอวกาศทรงสามเหลี่ยมสีดำสนิทที่ดูดกลืนคลื่นเรดาร์และแสงทุกชนิด ทำให้ตรวจจับไม่ได้ด้วยเครื่องมือใดๆ',
        archivalNoteTh: 'อากาศยานล่องหน Eclipse-Wing — ผิวคาร์บอนดูดกลืนแสงและเรดาร์ 99.98%',
        artworkSrc: CHRONICLE_KEYART_PATHS.voidSyndicate,
        artworkObjectPosition: '62% 28%',
        motif: 'vehicle',
        imagePrompt:
          'Razor-edged matte-black triangular stealth starfighter Eclipse-Wing gliding silently past patrolling searchlights, radar-absorbent carbon facets swallowing starlight and leaving only faint dark-matter ion ripples.',
      },
      {
        id: 'void-08',
        factionId: FactionId.PhantomOrder,
        chapterNumber: 8,
        eraLabelTh: 'ปีจักรวาล 4093 · บทที่ 08',
        categoryTh: 'ศูนย์กลางใต้ดิน',
        titleTh: 'ตลาดมืดแห่งสถานีอวกาศ "นิว-บาบิลอน"',
        storyTh:
          'ศูนย์กลางการค้าอาวุธเถื่อน ข้อมูลลับ และเทคโนโลยีต้องห้ามที่ใหญ่ที่สุดในจักรวาล',
        archivalNoteTh: 'สถานีอวกาศ New-Babylon — ตลาดมืดอาวุธต้องห้ามและข้อมูลลับระดับกาแล็กซี',
        artworkSrc: CHRONICLE_KEYART_PATHS.voidSyndicate,
        artworkObjectPosition: '32% 68%',
        motif: 'fortress',
        imagePrompt:
          'Sprawling shadow-drenched orbital metropolis station New-Babylon suspended near a darkened planet, tiered smuggling docks trading forbidden alien tech and encrypted data cores in moody atmospheric fog, gritty sci-fi architecture.',
      },
      {
        id: 'void-09',
        factionId: FactionId.PhantomOrder,
        chapterNumber: 9,
        eraLabelTh: 'ปีจักรวาล 4093 · บทที่ 09',
        categoryTh: 'อาวุธมิติมืด',
        titleTh: 'ปืนใหญ่บิดเบือนมิติ "วอยด์-แคนนอน"',
        storyTh:
          'อาวุธหนักที่สร้างหลุมดำขนาดจิ๋วดูดกลืนรถถังและสิ่งก่อสร้างของศัตรูให้ยุบตัวลง',
        archivalNoteTh: 'อาวุธหนัก Void-Cannon — เหนี่ยวนำแรงโน้มถ่วงฉีกยุบเกราะหนักทุกชนิด',
        artworkSrc: iconSwNucleusUrl,
        artworkObjectPosition: '50% 35%',
        motif: 'superweapon',
        imagePrompt:
          'Sleek obsidian artillery walker firing a Void-Cannon gravity singularity beam that creates a terrifying miniature black hole warping light and collapsing enemy heavy tanks and concrete bunkers inward.',
      },
      {
        id: 'void-10',
        factionId: FactionId.PhantomOrder,
        chapterNumber: 10,
        eraLabelTh: 'ปีจักรวาล 4094 · บทที่ 10',
        categoryTh: 'เครือข่ายจารกรรม',
        titleTh: 'เครือข่ายสายลับ "ดวงตาพันทิศ"',
        storyTh:
          'ระบบจารกรรมข้อมูลที่แทรกซึมอยู่ในทุกระดับชั้นการปกครองของฝ่ายศัตรู',
        archivalNoteTh: 'เครือข่ายข่าวกรอง Thousand Eyes — สายลับแฝงตัวอยู่ในทุกสภาบัญชาการ',
        artworkSrc: iconSwRadarUrl,
        artworkObjectPosition: '50% 40%',
        motif: 'cyber',
        imagePrompt:
          'Dimly lit Void Syndicate intelligence sanctum with a vast dark holographic web of intercepted diplomatic feeds, satellite trajectories, and undercover operative dossiers linking all enemy capitals across the galaxy.',
      },
      {
        id: 'void-11',
        factionId: FactionId.PhantomOrder,
        chapterNumber: 11,
        eraLabelTh: 'ปีจักรวาล 4094 · บทที่ 11',
        categoryTh: 'หุ่นยนต์สอดแนม',
        titleTh: 'หุ่นยนต์แมงมุม "วิโดว์เมกเกอร์"',
        storyTh:
          'โดรนขนาดเล็กที่คลานไปตามเงามืดเพื่อวางระเบิด EMP และปล่อยแก๊สพิษทำลายระบบประสาท',
        archivalNoteTh: 'โดรนแทรกซึม Widowmaker — ปฏิบัติการวางระเบิด EMP และแก๊สพิษในพื้นที่ปิด',
        artworkSrc: dossierXenothraBioUrl,
        artworkObjectPosition: '50% 35%',
        motif: 'mech',
        imagePrompt:
          'Swarm of sleek matte-black mechanical spider drones Widowmaker crawling silently along shadowed steel ventilation ducts, planting compact EMP charges and venting faint violet neurotoxin vapor into an enemy bunker.',
      },
      {
        id: 'void-12',
        factionId: FactionId.PhantomOrder,
        chapterNumber: 12,
        eraLabelTh: 'ปีจักรวาล 4095 · บทที่ 12',
        categoryTh: 'เล่ห์เหลี่ยมการเมือง',
        titleTh: 'การทรยศที่ดาวเคราะห์คริมสัน',
        storyTh:
          'เมื่อน็อกซ์ เอคลิปส์ ขายข้อมูลตำแหน่งของกองเรือเหล็กไหลให้นีโอคอร์ปส เพื่อเก็บเกี่ยวผลประโยชน์จากซากสงครามของทั้งสองฝ่าย',
        archivalNoteTh: 'เหตุการณ์ทรยศดาวคริมสัน — กองเรือเงาเข้าเก็บกู้ซากเทคโนโลยีหลังสองมหาอำนาจปะทะกัน',
        artworkSrc: CHRONICLE_KEYART_PATHS.worldCosmos,
        artworkObjectPosition: '66% 42%',
        motif: 'diplomacy',
        imagePrompt:
          'Orbit above crimson desert planet as Neo Corps and Iron Reign armadas tear each other apart in crossfire while cloaked Void Syndicate salvage cruisers quietly descend from the shadows to harvest wreckage and Ambrion cores.',
      },
      {
        id: 'void-13',
        factionId: FactionId.PhantomOrder,
        chapterNumber: 13,
        eraLabelTh: 'ปีจักรวาล 4095 · บทที่ 13',
        categoryTh: 'ยุทธวิธีพรางสนามรบ',
        titleTh: 'เครื่องกำเนิดหมอกควันควอนตัม',
        storyTh:
          'อุปกรณ์ที่สร้างม่านหมอกพลังงานมืดปกคลุมสนามรบ ทำให้ระบบเล็งเป้าหมายของศัตรูเป็นอัมพาตโดยสิ้นเชิง',
        archivalNoteTh: 'อุปกรณ์ Quantum Shroud — ทำให้ระบบเรดาร์และเซ็นเซอร์เล็งเป้าศัตรูเป็นอัมพาต',
        artworkSrc: bldgLabDefenseUrl,
        artworkObjectPosition: '50% 38%',
        motif: 'defense',
        imagePrompt:
          'Obsidian field projector tower unleashing a rolling wall of dense black-violet quantum smoke across a battlefield valley, blinding enemy targeting sensors while Void Syndicate silhouettes strike from within the shroud.',
      },
      {
        id: 'void-14',
        factionId: FactionId.PhantomOrder,
        chapterNumber: 14,
        eraLabelTh: 'ปีจักรวาล 4096 · บทที่ 14',
        categoryTh: 'พันธุวิศวกรรม',
        titleTh: 'ห้องทดลองพันธุวิศวกรรม "ไคเมร่า"',
        storyTh:
          'การดัดแปลงพันธุกรรมมนุษย์ให้มีประสาทสัมผัสเฉียบคมและสามารถมองเห็นในความมืดสนิท',
        archivalNoteTh: 'โครงการ Chimera — ยกระดับประสาทสัมผัสและการมองเห็นในความมืดสนิทของสายลับ',
        artworkSrc: dossierXenothraBioUrl,
        artworkObjectPosition: '50% 25%',
        motif: 'support',
        imagePrompt:
          'Sterile dark obsidian genetic engineering laboratory Chimera with vertical cryo-chambers and subtle bioluminescent optical enhancement monitors crafting elite night-vision shadow operatives, realistic thriller sci-fi art.',
      },
      {
        id: 'void-15',
        factionId: FactionId.PhantomOrder,
        chapterNumber: 15,
        eraLabelTh: 'ปีจักรวาล 4097 · บทที่ 15',
        categoryTh: 'วิสัยทัศน์สุดท้าย',
        titleTh: 'ความเงียบงันชั่วนิรันดร์',
        storyTh:
          'เป้าหมายสูงสุดของสมาพันธ์ในการควบคุมทุกจักรวรรดิจากเบื้องหลัง โดยไม่มีใครรู้ว่าใครคือผู้ชักใยที่แท้จริง',
        archivalNoteTh: 'แผนการสูงสุด Eternal Silence — การปกครองทุกมหาอำนาจจากเบื้องหลังม่านเงา',
        artworkSrc: CHRONICLE_KEYART_PATHS.voidSyndicate,
        artworkObjectPosition: '48% 35%',
        motif: 'finale',
        imagePrompt:
          'Shadow Queen Nyx Eclipse gazing down from an unseen obsidian balcony onto a vast star map of all four galactic empires subtly linked by faint silver-violet control threads, quiet absolute power in deep shadow.',
      },
    ],
  },

  [FactionId.CrystalSyndicate]: {
    factionId: FactionId.CrystalSyndicate,
    factionNumber: 4,
    nameEn: 'TITAN FEDERATION',
    nameTh: 'สหพันธ์ไททันคริสตัล',
    leaderTh: 'จอมทัพหญิง ออโรร่า ไททัน',
    leaderEn: 'High Commander Aurora Titan',
    ideologyTh: 'การผสานพลังแห่งธรรมชาติและเทคโนโลยีคริสตัลโบราณเพื่อยกระดับอารยธรรมสู่ความศักดิ์สิทธิ์',
    tacticalHighlightTh: 'พลังงานคริสตัลบริสุทธิ์ ยูนิตขนาดยักษ์ทรงพลัง โล่ฟื้นฟูพลังงาน และลำแสงทำลายล้าง',
    accentHex: '#eab308',
    mutedSurfaceHex: '#1d1a0d',
    heroArtSrc: CHRONICLE_KEYART_PATHS.titanFederation,
    commanderPortraitSrc: '/assets/aistudio/TITAN_FEDERATION_fa1e6fd3.png',
    chapters: [
      {
        id: 'titan-01',
        factionId: FactionId.CrystalSyndicate,
        chapterNumber: 1,
        eraLabelTh: 'ปีจักรวาล 4089 · บทที่ 01',
        categoryTh: 'กำเนิดอารยธรรม',
        titleTh: 'การตื่นขึ้นของอารยธรรมคริสตัล',
        storyTh:
          'ชนเผ่าโบราณบนดาวเคราะห์เอเทอร์เรีย ที่ค้นพบวิธีสื่อสารและดึงพลังงานจากผลึกแอมบริออนบริสุทธิ์',
        archivalNoteTh: 'ศิลาจารึกแห่งดาวเอเทอร์เรีย — การปลุกพลังคลื่นพ้องของผลึกแอมบริออน',
        artworkSrc: CHRONICLE_KEYART_PATHS.titanFederation,
        artworkObjectPosition: '50% 62%',
        motif: 'facility',
        imagePrompt:
          'Ancient-futuristic valley on planet Aetheria where robed pioneers commune with towering translucent golden and emerald Ambrion crystal spires awakening in warm dawn light, majestic monumental sci-fi concept art.',
      },
      {
        id: 'titan-02',
        factionId: FactionId.CrystalSyndicate,
        chapterNumber: 2,
        eraLabelTh: 'ปีจักรวาล 4090 · บทที่ 02',
        categoryTh: 'ประวัติผู้นำ',
        titleTh: 'ออโรร่า ไททัน: ผู้พิทักษ์แสงศักดิ์สิทธิ์',
        storyTh:
          'ผู้นำหญิงผู้สง่างามในชุดเกราะทองคำและคริสตัล ที่สามารถควบคุมสนามพลังแม่เหล็กและฟื้นฟูขวัญกำลังใจของกองทัพได้',
        archivalNoteTh: 'บันทึกจอมทัพหญิงออโรร่า — ผู้นำแห่งสนามพลังคริสตัลและขวัญกำลังใจสูงสุด',
        artworkSrc: '/assets/aistudio/TITAN_FEDERATION_fa1e6fd3.png',
        artworkObjectPosition: '50% 14%',
        motif: 'commander',
        imagePrompt:
          'Regal realistic portrait of High Commander Aurora Titan in sculpted brushed-gold and carved crystal battle plate, wielding an electromagnetic resonant crystal scepter, radiant golden rim light inside a crystal citadel.',
      },
      {
        id: 'titan-03',
        factionId: FactionId.CrystalSyndicate,
        chapterNumber: 3,
        eraLabelTh: 'ปีจักรวาล 4090 · บทที่ 03',
        categoryTh: 'ยูนิตยักษ์ทรงพลัง',
        titleTh: 'ยักษ์ศิลาคริสตัล "โคลอสซัส"',
        storyTh:
          'สิ่งมีชีวิตสังเคราะห์ขนาดมหึมาที่ขับเคลื่อนด้วยแกนพลังงานบริสุทธิ์ สามารถยิงลำแสงพลาสมาจากอกได้',
        archivalNoteTh: 'หุ่นยักษ์สังเคราะห์ Colossus — แกนพลังงานแอมบริออนกลางอกและลำแสงพลาสมา',
        artworkSrc: CHRONICLE_KEYART_PATHS.titanFederation,
        artworkObjectPosition: '18% 44%',
        motif: 'mech',
        imagePrompt:
          'Towering ancient-futuristic stone and brushed-gold synthetic giant Colossus striding across a battle plain, pure Ambrion crystal core set into its chest charging a focused golden plasma beam, awe-inspiring scale.',
      },
      {
        id: 'titan-04',
        factionId: FactionId.CrystalSyndicate,
        chapterNumber: 4,
        eraLabelTh: 'ปีจักรวาล 4091 · บทที่ 04',
        categoryTh: 'ศูนย์บัญชาการ',
        titleTh: 'วิหารแห่งการประสานจิต (The Nexus)',
        storyTh:
          'ศูนย์บัญชาการหลักที่เชื่อมโยงจิตสำนึกของนักรบไททันทุกคนเข้าด้วยกัน ทำให้การสั่งการเป็นหนึ่งเดียวอย่างไร้รอยต่อ',
        archivalNoteTh: 'มหาวิหาร The Nexus — โครงข่ายประสานจิตสำนึกนักรบไททันไร้ความหน่วงเวลา',
        artworkSrc: CHRONICLE_KEYART_PATHS.titanFederation,
        artworkObjectPosition: '50% 34%',
        motif: 'fortress',
        imagePrompt:
          'Grand circular golden-stone sanctuary interior of The Nexus where suspended crystalline conduits link the minds of Titan commanders in serene golden-white light, monumental architectural symmetry.',
      },
      {
        id: 'titan-05',
        factionId: FactionId.CrystalSyndicate,
        chapterNumber: 5,
        eraLabelTh: 'ปีจักรวาล 4091 · บทที่ 05',
        categoryTh: 'สมรภูมิสำคัญ',
        titleTh: 'ยุทธการทุ่งคริสตัลเรืองแสง',
        storyTh:
          'การปกป้องแหล่งแร่แอมบริออนที่ใหญ่ที่สุดจากการรุกรานของกองทัพเหล็กไหล ด้วยการปลุกพลังของผืนดินให้กลายเป็นหนามคริสตัล',
        archivalNoteTh: 'บันทึกศึกทุ่งคริสตัล — การปลุกหนามผลึกแอมบริออนหยุดกองพลรถถังเหล็กไหล',
        artworkSrc: CHRONICLE_KEYART_PATHS.worldCosmos,
        artworkObjectPosition: '82% 58%',
        motif: 'battlefield',
        imagePrompt:
          'Vast glowing Ambrion crystal valley erupting into jagged crystalline spires beneath invading Iron Reign heavy tanks, Titan Federation golden warriors defending the sacred mineral plain in dramatic volumetric dust.',
      },
      {
        id: 'titan-06',
        factionId: FactionId.CrystalSyndicate,
        chapterNumber: 6,
        eraLabelTh: 'ปีจักรวาล 4092 · บทที่ 06',
        categoryTh: 'หน่วยรบแนวหน้า',
        titleTh: 'กองอัศวินแสง "โซลาร์การ์ด"',
        storyTh:
          'หน่วยรบแนวหน้าที่ถือโล่คริสตัลสะท้อนพลังงานและหอกลำแสงความร้อนสูง',
        archivalNoteTh: 'กองอัศวินแนวหน้า Solarguard — โล่สะท้อนลำแสงและหอกความร้อนสูง',
        artworkSrc: '/assets/aistudio/TITAN_FEDERATION_fa1e6fd3.png',
        artworkObjectPosition: '50% 42%',
        motif: 'armor',
        imagePrompt:
          'Disciplined phalanx of Solarguard armored knights in weathered gold-and-white composite armor bearing translucent crystal energy-reflecting shields and high-thermal beam lances across a sunlit canyon.',
      },
      {
        id: 'titan-07',
        factionId: FactionId.CrystalSyndicate,
        chapterNumber: 7,
        eraLabelTh: 'ปีจักรวาล 4092 · บทที่ 07',
        categoryTh: 'กองยานศักดิ์สิทธิ์',
        titleTh: 'เรือเหาะศักดิ์สิทธิ์ "เซราฟิม"',
        storyTh:
          'ยานรบลอยฟ้าที่มีปีกพลังงานแสงขนาดใหญ่ สามารถฟื้นฟูโล่พลังงานให้กับยูนิตฝ่ายเดียวกันในรัศมีใกล้เคียง',
        archivalNoteTh: 'เรือเหาะสนับสนุน Seraphim — ฟื้นฟูโล่พลังงานให้กองทัพฝ่ายเดียวกันในรัศมีใกล้เคียง',
        artworkSrc: bldgAirfieldDroneUrl,
        artworkObjectPosition: '50% 30%',
        motif: 'support',
        imagePrompt:
          'Majestic flying warship Seraphim crafted from ivory alloy and gold trim with sweeping translucent wings of golden hard-light projecting restorative shield domes over allied Titan units below.',
      },
      {
        id: 'titan-08',
        factionId: FactionId.CrystalSyndicate,
        chapterNumber: 8,
        eraLabelTh: 'ปีจักรวาล 4093 · บทที่ 08',
        categoryTh: 'ป้อมปราการป้องกัน',
        titleTh: 'ป้อมปราการปริซึม (Prism Spire)',
        storyTh:
          'หอคอยป้องกันฐานทัพที่หักเหแสงอาทิตย์และพลังงานคริสตัลให้กลายเป็นลำแสงเลเซอร์ที่ชิ่งทำลายศัตรูได้หลายเป้าหมายพร้อมกัน',
        archivalNoteTh: 'หอคอย Prism Spire — ระบบหักเหเลเซอร์ชิ่งทำลายหลายเป้าหมายพร้อมกัน',
        artworkSrc: CHRONICLE_KEYART_PATHS.titanFederation,
        artworkObjectPosition: '86% 42%',
        motif: 'defense',
        imagePrompt:
          'Tall faceted crystal defense obelisk Prism Spire refracting intense sunlight and core energy into branching chain-lightning laser beams striking multiple approaching enemy armored vehicles simultaneously.',
      },
      {
        id: 'titan-09',
        factionId: FactionId.CrystalSyndicate,
        chapterNumber: 9,
        eraLabelTh: 'ปีจักรวาล 4093 · บทที่ 09',
        categoryTh: 'เทคโนโลยีการฟื้นฟู',
        titleTh: 'ศาสตร์แห่งการฟื้นฟู "เอเทอร์-ฮีล"',
        storyTh:
          'เทคโนโลยีการรักษาขั้นสูงที่สามารถซ่อมแซมทั้งเนื้อเยื่อมนุษย์และโครงสร้างโลหะได้ด้วยคลื่นความถี่คริสตัล',
        archivalNoteTh: 'วิทยาการ Aether-Heal — ซ่อมแซมได้ทั้งเนื้อเยื่อสิ่งมีชีวิตและโครงสร้างเกราะโลหะ',
        artworkSrc: bldgLabDefenseUrl,
        artworkObjectPosition: '50% 45%',
        motif: 'support',
        imagePrompt:
          'Serene golden-lit field sanctuary where resonant crystal tuning pylons emit warm harmonic waves knitting together both wounded armored soldiers and fractured battle-mech plating simultaneously.',
      },
      {
        id: 'titan-10',
        factionId: FactionId.CrystalSyndicate,
        chapterNumber: 10,
        eraLabelTh: 'ปีจักรวาล 4094 · บทที่ 10',
        categoryTh: 'ยานเกราะแม่เหล็ก',
        titleTh: 'ยานเกราะลอยตัว "อาร์คอน"',
        storyTh:
          'รถถังพลังงานแม่เหล็กที่เคลื่อนที่อย่างเงียบเชียบและยิงลูกบอลพลังงานบริสุทธิ์ที่ระเบิดเป็นคลื่นกระแทก',
        archivalNoteTh: 'รถถังพลังงานแม่เหล็ก Archon — ขับเคลื่อนไร้เสียงและยิงกระสุนคลื่นกระแทกบริสุทธิ์',
        artworkSrc: bldgWarFactoryUrl,
        artworkObjectPosition: '50% 45%',
        motif: 'vehicle',
        imagePrompt:
          'Sleek gold-and-obsidian electromagnetic hovering battle tank Archon gliding silently over ancient stone ruins, unleashing a concentrated sphere of pure crystal energy erupting in a concussive shockwave.',
      },
      {
        id: 'titan-11',
        factionId: FactionId.CrystalSyndicate,
        chapterNumber: 11,
        eraLabelTh: 'ปีจักรวาล 4095 · บทที่ 11',
        categoryTh: 'เหตุการณ์ประวัติศาสตร์',
        titleTh: 'คำพยากรณ์แห่งดาวตกคริสตัล',
        storyTh:
          'เหตุการณ์ที่อุกกาบาตคริสตัลขนาดยักษ์ตกลงสู่สนามรบ กลายเป็นจุดยุทธศาสตร์สำคัญที่ทุกฝ่ายต้องแย่งชิง',
        archivalNoteTh: 'บันทึกเหตุการณ์อุกกาบาตแอมบริออน — จุดปะทะชี้ชะตาของทั้ง 4 มหาอำนาจ',
        artworkSrc: CHRONICLE_KEYART_PATHS.worldCosmos,
        artworkObjectPosition: '46% 32%',
        motif: 'battlefield',
        imagePrompt:
          'Colossal radiant Ambrion crystal meteorite embedded deep inside a smoking battlefield crater, four rival futuristic armies converging from every ridge to claim the fallen celestial relic, cinematic golden and blue twilight.',
      },
      {
        id: 'titan-12',
        factionId: FactionId.CrystalSyndicate,
        chapterNumber: 12,
        eraLabelTh: 'ปีจักรวาล 4095 · บทที่ 12',
        categoryTh: 'เทคโนโลยีเกราะ',
        titleTh: 'เกราะสะท้อนกลับ "มิเรอร์-ชีลด์"',
        storyTh:
          'เทคโนโลยีที่เปลี่ยนแรงปะทะจากอาวุธหนักของศัตรูให้กลายเป็นพลังงานสะท้อนกลับไปหาผู้ยิง',
        archivalNoteTh: 'ระบบป้องกัน Mirror-Shield — แปลงแรงปะทะอาวุธหนักให้สะท้อนคืนสู่ผู้โจมตี',
        artworkSrc: CHRONICLE_KEYART_PATHS.titanFederation,
        artworkObjectPosition: '76% 52%',
        motif: 'defense',
        imagePrompt:
          'Titan Federation vanguard bastion activating faceted Mirror-Shield crystal barriers that absorb kinetic artillery impact and redirect blazing counter-beams straight back at enemy siege batteries.',
      },
      {
        id: 'titan-13',
        factionId: FactionId.CrystalSyndicate,
        chapterNumber: 13,
        eraLabelTh: 'ปีจักรวาล 4096 · บทที่ 13',
        categoryTh: 'มหานครลอยฟ้า',
        titleTh: 'มหาวิหารลอยฟ้า "แอสการ์ด-ไพรม์"',
        storyTh:
          'เมืองหลวงที่ลอยอยู่เหนือชั้นบรรยากาศ ขับเคลื่อนด้วยแกนแอมบริออนบริสุทธิ์ขนาดเท่าภูเขา',
        archivalNoteTh: 'นครหลวง Asgard-Prime — ขับเคลื่อนเหนือชั้นบรรยากาศด้วยแกนแอมบริออนขนาดมหึมา',
        artworkSrc: CHRONICLE_KEYART_PATHS.titanFederation,
        artworkObjectPosition: '50% 28%',
        motif: 'fortress',
        imagePrompt:
          'Breathtaking floating capital cathedral city Asgard-Prime suspended high above planetary cloud banks, anchored around a mountain-sized glowing Ambrion crystal core beneath golden spires and orbital bridges.',
      },
      {
        id: 'titan-14',
        factionId: FactionId.CrystalSyndicate,
        chapterNumber: 14,
        eraLabelTh: 'ปีจักรวาล 4096 · บทที่ 14',
        categoryTh: 'จุดเปลี่ยนประวัติศาสตร์',
        titleTh: 'การตัดสินใจของออโรร่า',
        storyTh:
          'เมื่อต้องเลือกระหว่างการทำลายแกนพลังงานของดาวเพื่อหยุดยั้งสงคราม หรือการสละชีพเพื่อปกป้องอารยธรรมคริสตัลให้คงอยู่',
        archivalNoteTh: 'บันทึกการประชุมลับวิหารเน็กซัส — ทางเลือกชี้ชะตาอารยธรรมคริสตัล',
        artworkSrc: '/assets/aistudio/TITAN_FEDERATION_fa1e6fd3.png',
        artworkObjectPosition: '50% 24%',
        motif: 'diplomacy',
        imagePrompt:
          'Dramatic emotional scene of High Commander Aurora Titan standing alone before a massive fracturing planetary Ambrion core, torn between shattering the relic to end the galactic war or sacrificing herself to preserve her people.',
      },
      {
        id: 'titan-15',
        factionId: FactionId.CrystalSyndicate,
        chapterNumber: 15,
        eraLabelTh: 'ปีจักรวาล 4097 · บทที่ 15',
        categoryTh: 'วิสัยทัศน์สุดท้าย',
        titleTh: 'ยุคทองแห่งเอกภพ',
        storyTh:
          'วิสัยทัศน์สุดท้ายของสหพันธ์ไททันในการรวมทุกเผ่าพันธุ์ให้เป็นหนึ่งเดียวภายใต้แสงสว่างแห่งปัญญาและสันติภาพที่ยั่งยืน',
        archivalNoteTh: 'คำประกาศยุคทองแห่งเอกภพ — สันติภาพแห่งแสงสว่างและปัญญาอันยั่งยืน',
        artworkSrc: CHRONICLE_KEYART_PATHS.titanFederation,
        artworkObjectPosition: '50% 48%',
        motif: 'finale',
        imagePrompt:
          'Grand luminous panorama of a unified galactic Golden Age, harmonic crystal spires channeling clean light across thriving alien colony worlds in enduring peace, monumental cinematic sunrise.',
      },
    ],
  },
};

export const FACTION_CHRONICLE_BOOK_LIST: readonly FactionChronicleBook[] = [
  FACTION_CHRONICLE_BOOKS[FactionId.NovaAlliance],
  FACTION_CHRONICLE_BOOKS[FactionId.IronLegion],
  FACTION_CHRONICLE_BOOKS[FactionId.PhantomOrder],
  FACTION_CHRONICLE_BOOKS[FactionId.CrystalSyndicate],
];

export const ALL_CHRONICLE_CHAPTERS: readonly FactionChronicleChapter[] =
  FACTION_CHRONICLE_BOOK_LIST.flatMap((book) => book.chapters);
