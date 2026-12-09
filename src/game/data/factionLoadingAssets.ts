import { VoiceGender } from '../audio/ThaiRtsVoiceEngine';
import { FactionId } from './factions';
import { UnitClassId } from './unitTemplates';

export interface FactionSignatureUnitRef {
  unitId: UnitClassId;
  badgeTh: string;
  highlightTh: string;
}

export interface FactionLoadingAsset {
  factionId: FactionId;
  callsignEn: 'NEO CORPS' | 'IRON REIGN' | 'VOID SYNDICATE' | 'TITAN FEDERATION';
  factionNameTh: string;
  commanderNameTh: string;
  commanderTitleTh: string;
  commanderMaleNameTh: string;
  commanderFemaleNameTh: string;
  heroArchetypeTh: string;
  defaultGender: VoiceGender;
  portraitSrc: string;
  imageObjectPosition: string;
  accentHex: string;
  secondaryHex: string;
  fallbackGradient: string;
  battleMottoTh: string;
  capitalWorldTh: string;
  historyHeadlineTh: string;
  historyArticleParagraphsTh: readonly string[];
  signatureUnits: readonly FactionSignatureUnitRef[];
}

export const MAIN_MENU_KEYART_SRC = '/src/assets/images/main_menu_war_keyart_1796705800423.jpg';

export const FACTION_LOADING_ASSETS: Record<FactionId, FactionLoadingAsset> = {
  [FactionId.NovaAlliance]: {
    factionId: FactionId.NovaAlliance,
    callsignEn: 'NEO CORPS',
    factionNameTh: 'กองทัพนีโอคอร์ปส',
    commanderNameTh: 'ผู้บัญชาการ เร็น วอล์กเกอร์',
    commanderTitleTh: 'แม่ทัพสูงสุดแห่งหอคอยวงโคจรนีโอ-ซิตาเดล',
    commanderMaleNameTh: 'ผู้บัญชาการ เร็น วอล์กเกอร์ (เสียงพากย์ชาย)',
    commanderFemaleNameTh: 'ผู้บัญชาการ เซร่า ลูมิเนียร์ (เสียงพากย์หญิง)',
    heroArchetypeTh: 'ผู้บัญชาการชุดเกราะนาโนวงโคจร ดำ-ทอง-ฟ้าไซอัน',
    defaultGender: 'male',
    portraitSrc: '/assets/aistudio/NEO_CORPS_376b5578.png',
    imageObjectPosition: '50% 14%',
    accentHex: '#22d3ee',
    secondaryHex: '#facc15',
    fallbackGradient: 'linear-gradient(160deg, #0b2438 0%, #091322 65%, #163a52 100%)',
    battleMottoTh: 'เทคโนโลยีเหนือชั้น แม่นยำทุกพิกัด ครองน่านฟ้าและวงโคจร',
    capitalWorldTh: 'สถานีวงโคจร นีโอ-ซิตาเดล (Neo-Citadel Orbital Dome)',
    historyHeadlineTh: 'ตำนานกองทัพวงโคจรผู้พิทักษ์เทคโนโลยีแห่งอนาคต',
    historyArticleParagraphsTh: [
      'ก่อตั้งขึ้นบนสถานีวงโคจรทรงโดมแก้วขนาดมหึมาเหนือน่านฟ้าดาวเคราะห์สีคราม กองทัพ NEO CORPS คือสุดยอดพันธมิตรนักวิทยาศาสตร์และนายทหารชั้นหัวกะทิที่ผสานชุดเกราะนาโนโครงข่ายหกเหลี่ยมเข้ากับอาวุธเรลกันความเร็วเหนือเสียง',
      'ภายใต้การนำของแม่ทัพชุดเกราะดำ-ทอง-ฟ้าไซอัน กองทัพนีโอคอร์ปสใช้ระบบโฮโลแกรมพยากรณ์สนามรบแบบเรียลไทม์ ควบคุมกองยานสกัดกั้น รถถังพลาสมา และหุ่นรบความแม่นยำสูงเพื่อชิงความได้เปรียบก่อนที่ศัตรูจะทันตั้งตัว',
      'จุดเด่นของฝ่ายนี้คือโล่พลังงานที่แข็งแกร่งกว่าทุกกองทัพ ระยะการสอดแนมที่กว้างไกล และอำนาจการยิงที่แม่นยำเด็ดขาด สามารถกวาดล้างเป้าหมายทั้งบนบก อากาศ และทะเลได้อย่างสมบูรณ์แบบ',
    ],
    signatureUnits: [
      {
        unitId: UnitClassId.N03,
        badgeTh: 'รถถังหลัก',
        highlightTh: 'รถถังพลาสมาหลักประจำทัพ เคลื่อนที่คล่องตัวพร้อมเกราะโล่พลังงานไซอัน',
      },
      {
        unitId: UnitClassId.N06,
        badgeTh: 'หุ่นรบจักรกล',
        highlightTh: 'หุ่นรบเรลกันความแม่นยำสูง เจาะเกราะหนักได้จากระยะไกลสุดสายตา',
      },
      {
        unitId: UnitClassId.N11,
        badgeTh: 'ยานรบวงโคจร',
        highlightTh: 'ยานประจัญบานลอยฟ้าคุ้มกันกองทัพ ยิงลำแสงเลเซอร์ถล่มแนวรับศัตรู',
      },
      {
        unitId: UnitClassId.NF15,
        badgeTh: 'ยอดทหารราบ',
        highlightTh: 'ผู้บัญชาการรบภาคสนามโนวาไพรม์ สวมเกราะนาโนนำทัพทหารราบแนวหน้า',
      },
    ],
  },
  [FactionId.IronLegion]: {
    factionId: FactionId.IronLegion,
    callsignEn: 'IRON REIGN',
    factionNameTh: 'จักรวรรดิเหล็กไหล',
    commanderNameTh: 'จอมพล เดรโก ไอรอนคลอว์',
    commanderTitleTh: 'ขุนศึกเกราะเหล็กแห่งป้อมปราการเตาหลอมสีเลือด',
    commanderMaleNameTh: 'จอมพล เดรโก ไอรอนคลอว์ (เสียงพากย์ชาย)',
    commanderFemaleNameTh: 'แม่ทัพหญิง วาลคีเรีย ไอรอนฮาร์ต (เสียงพากย์หญิง)',
    heroArchetypeTh: 'ขุนศึกชุดเกราะหนัก ดำ-ทอง-แดงชาด ผ้าคลุมศึกสีเลือด',
    defaultGender: 'male',
    portraitSrc: '/assets/aistudio/IRON_REIGN_5178005f.png',
    imageObjectPosition: '48% 18%',
    accentHex: '#ef4444',
    secondaryHex: '#f59e0b',
    fallbackGradient: 'linear-gradient(160deg, #2d1012 0%, #110c0f 65%, #4a1919 100%)',
    battleMottoTh: 'หลอมเหล็กด้วยเปลวเพลิง บดขยี้ทุกแนวรับด้วยปืนใหญ่หนัก',
    capitalWorldTh: 'มหาป้อมปราการเตาหลอมเหล็ก ใต้ดวงจันทร์สีเลือด (Crimson Foundry Citadel)',
    historyHeadlineTh: 'จักรวรรดิอุตสาหกรรมสงครามผู้ไม่เคยก้มหัวให้ใคร',
    historyArticleParagraphsTh: [
      'ถือกำเนิดจากดาวเคราะห์เหมืองแร่และโรงหลอมเหล็กยักษ์ใต้เงาดวงจันทร์สีเลือด จักรวรรดิ IRON REIGN เปลี่ยนทั้งทวีปให้กลายเป็นกำแพงป้อมปืนคอนกรีตสูงเสียดฟ้าและเตาหลอมโลหะที่ลุกโชนตลอดยี่สิบสี่ชั่วโมง',
      'นักรบและขุนศึกแห่งจักรวรรดิเหล็กไหลสวมชุดเกราะไทเทเนียมทมิฬตัดขอบทองพร้อมดวงตาสแกนสีแดงเพลิง พวกเขาเชื่อมั่นในหลักนิยมเดียวคือ “เกราะต้องหนาที่สุด และกระสุนปืนใหญ่ต้องทำลายล้างรุนแรงที่สุด”',
      'เมื่อกองพลรถถังหนักและหุ่นยักษ์เดรดนอทเคลื่อนขบวนเข้าสู่สมรภูมิ เสียงเครื่องยนต์คำรามและห่าจรวดถล่มฐานสามารถบดขยี้กำแพงป้องกันของข้าศึกให้พังทลายลงในพริบตา',
    ],
    signatureUnits: [
      {
        unitId: UnitClassId.I02,
        badgeTh: 'รถถังประจัญบาน',
        highlightTh: 'รถถังเกราะเหล็กหนาพิเศษ ทนทานต่อกระสุนและยิงปืนใหญ่หนักบดขยี้แนวหน้า',
      },
      {
        unitId: UnitClassId.I05,
        badgeTh: 'หุ่นยักษ์จู่โจม',
        highlightTh: 'ขุนศึกจักรกลหุ้มเกราะหนัก ถือปืนใหญ่และจรวดทำลายล้างสูงประจำจักรวรรดิ',
      },
      {
        unitId: UnitClassId.I06,
        badgeTh: 'ปืนใหญ่ถล่มฐาน',
        highlightTh: 'ป้อมปืนใหญ่พิสัยไกลยิงกระสุนระเบิดแรงสูงทำลายสิ่งปลูกสร้างและแนวต้าน',
      },
      {
        unitId: UnitClassId.IR15,
        badgeTh: 'ขุนศึกแนวหน้า',
        highlightTh: 'วอร์ลอร์ด-โอเมก้า ทหารเกราะหนักระดับสูงสุดที่ลุยฝ่าดงระเบิดไม่เคยถอย',
      },
    ],
  },
  [FactionId.PhantomOrder]: {
    factionId: FactionId.PhantomOrder,
    callsignEn: 'VOID SYNDICATE',
    factionNameTh: 'สมาพันธ์เงาสุญญากาศ',
    commanderNameTh: 'ราชินีแห่งเงา น็อกซ์ เอคลิปส์',
    commanderTitleTh: 'ประมุขมหาวิหารสุริยุปราคาม่วงและผลึกสุญญากาศ',
    commanderMaleNameTh: 'จอมเงา คาเอล ซิลเวอร์เบลด (เสียงพากย์ชาย)',
    commanderFemaleNameTh: 'ราชินีแห่งเงา น็อกซ์ เอคลิปส์ (เสียงพากย์หญิง)',
    heroArchetypeTh: 'มหาปุโรหิตหญิงแห่งเงามืด ม่วงนีออน-เงิน-ออบซิเดียน',
    defaultGender: 'female',
    portraitSrc: '/assets/aistudio/VOID_SYNDICATE_510e10a6.png',
    imageObjectPosition: '50% 16%',
    accentHex: '#a855f7',
    secondaryHex: '#e2e8f0',
    fallbackGradient: 'linear-gradient(160deg, #24103a 0%, #0c0a18 65%, #3b185e 100%)',
    battleMottoTh: 'ไร้เสียงเตือน ไร้ร่องรอย ปิดระบบข้าศึกแล้วสังหารจากเงามืด',
    capitalWorldTh: 'มหาวิหารสุริยุปราคาออบซิเดียน (Eclipse Void Cathedral)',
    historyHeadlineTh: 'ลัทธิลับแห่งมิติสุญญากาศ ผู้บงการสงครามอิเล็กทรอนิกส์และเงา',
    historyArticleParagraphsTh: [
      'ท่ามกลางมหาวิหารกอทิกอวกาศใต้สุริยุปราคาม่วงอันลึกลับ สมาพันธ์ VOID SYNDICATE คือกองกำลังเงาที่ครอบครองศาสตร์ผลึกคริสตัลมิติและเทคโนโลยีสงครามอิเล็กทรอนิกส์ขั้นสูงสุด',
      'ภายใต้บัญชาของราชินีแห่งเงาผมสีเงินและเหล่าสาวกชุดคลุมดำ ยานรบและหน่วยลอบสังหารของพวกเขาสามารถพรางตัวหายไปจากเรดาร์ ปล่อยคลื่น EMP ดับระบบไฟฟ้าและอาวุธศัตรูให้เป็นอัมพาตก่อนจู่โจมปลิดชีพ',
      'ความเร็วในการเคลื่อนพลที่เหนือกว่าทุกฝ่ายผสานกับการซุ่มโจมตีอย่างเฉียบขาด ทำให้ศัตรูที่ประมาทต้องพ่ายแพ้ก่อนจะได้เห็นแม้แต่เงาของกองทัพสุญญากาศ',
    ],
    signatureUnits: [
      {
        unitId: UnitClassId.V04,
        badgeTh: 'สงคราม EMP',
        highlightTh: 'ยานปล่อยคลื่นแม่เหล็กไฟฟ้า EMP ตัดระบบโล่และทำให้รถถังศัตรูหยุดชะงัก',
      },
      {
        unitId: UnitClassId.V05,
        badgeTh: 'นักฆ่าล่องหน',
        highlightTh: 'หน่วยรบเงาความเร็วสูง ลอบทะลวงแนวหลังและสังหารเป้าหมายสำคัญในพริบตา',
      },
      {
        unitId: UnitClassId.V07,
        badgeTh: 'เครื่องบินล่องหน',
        highlightTh: 'อากาศยานสเตลท์พรางตัวจากเรดาร์ โฉบถล่มฐานศัตรูแล้วหายลับสู่ความมืด',
      },
      {
        unitId: UnitClassId.V15,
        badgeTh: 'เรือธงเงามืด',
        highlightTh: 'เรือธงแชโดว์อาร์ก ศูนย์กลางพลังงานสุญญากาศที่คุมทั้งสมรภูมิด้วยอำนาจมืด',
      },
    ],
  },
  [FactionId.CrystalSyndicate]: {
    factionId: FactionId.CrystalSyndicate,
    callsignEn: 'TITAN FEDERATION',
    factionNameTh: 'สหพันธ์ไททันคริสตัล',
    commanderNameTh: 'จอมทัพหญิง ออโรร่า ไททัน',
    commanderTitleTh: 'ผู้บัญชาการสูงสุดแห่งมหาพีระมิดลำแสงมรกต',
    commanderMaleNameTh: 'นายพล ออไรออน ไททัน (เสียงพากย์ชาย)',
    commanderFemaleNameTh: 'จอมทัพหญิง ออโรร่า ไททัน (เสียงพากย์หญิง)',
    heroArchetypeTh: 'จอมทัพหญิงเกราะจักรวรรดิ ดำ-ทอง-เขียวมรกต',
    defaultGender: 'female',
    portraitSrc: '/assets/aistudio/TITAN_FEDERATION_fa1e6fd3.png',
    imageObjectPosition: '50% 14%',
    accentHex: '#22c55e',
    secondaryHex: '#facc15',
    fallbackGradient: 'linear-gradient(160deg, #0d2a1d 0%, #0a1412 65%, #1c4429 100%)',
    battleMottoTh: 'ระเบียบวินัยอันศักดิ์สิทธิ์ พลังควอนตัมมรกตไร้ขีดจำกัด',
    capitalWorldTh: 'มหาวิหารพีระมิดทองคำแห่งไททัน (Golden Emerald Ziggurat)',
    historyHeadlineTh: 'มหาสหพันธ์จักรวรรดิทองคำผู้ครอบครองพลังงานควอนตัมมรกต',
    historyArticleParagraphsTh: [
      'ตั้งตระหง่านเหนือมหาพีระมิดขั้นบันไดทองคำที่ยิงเสาลำแสงพลังงานมรกตพุ่งทะยานสู่ห้วงอวกาศ สหพันธ์ TITAN FEDERATION คืออาณาจักรทหารที่เปี่ยมด้วยระเบียบวินัย ความมั่งคั่ง และเทคโนโลยีควอนตัมขั้นสูง',
      'นำทัพโดยจอมทัพหญิงในชุดเกราะสีดำ-ทอง-เขียวมรกตพร้อมกองทหารองครักษ์เรียงแถวเป็นระเบียบและกองเรือรบอวกาศเหนือวิหาร ทุกหน่วยรบของสหพันธ์ไททันติดตั้งระบบฟื้นฟูโครงสร้างนาโนอัตโนมัติและอาวุธอนุภาคควอนตัม',
      'ด้วยอัตราการเก็บเกี่ยวทรัพยากรที่รวดเร็วที่สุดและพลังการฟื้นฟูตัวเองอย่างต่อเนื่อง กองทัพไททันสามารถคุมเศรษฐกิจสงครามระยะยาวและส่งหุ่นยักษ์ควอนตัมเข้าปิดฉากสมรภูมิอย่างสง่างาม',
    ],
    signatureUnits: [
      {
        unitId: UnitClassId.T03,
        badgeTh: 'รถถังควอนตัม',
        highlightTh: 'รถถังอนุภาคควอนตัมมรกต ยิงลำแสงพลังงานสูงทะลุโล่และฟื้นตัวได้เอง',
      },
      {
        unitId: UnitClassId.T05,
        badgeTh: 'ไททันโคลอสซัส',
        highlightTh: 'หุ่นยักษ์ไซเบอร์ไททันขนาดมหึมา แข็งแกร่งดั่งป้อมปราการเคลื่อนที่',
      },
      {
        unitId: UnitClassId.T07,
        badgeTh: 'ยานรบฟีนิกซ์',
        highlightTh: 'เครื่องบินขับไล่พลังควอนตัม คุมเหนือน่านฟ้าด้วยความเร็วและลำแสงมรกต',
      },
      {
        unitId: UnitClassId.T15,
        badgeTh: 'เรือธงเจเนซิส',
        highlightTh: 'เรือบรรทุกอากาศยานเจเนซิส สุดยอดอาวุธแห่งสหพันธ์ไททันผู้พิชิตจักรวาล',
      },
    ],
  },
};

export const FACTION_LOADING_LIST: readonly FactionLoadingAsset[] = [
  FACTION_LOADING_ASSETS[FactionId.NovaAlliance],
  FACTION_LOADING_ASSETS[FactionId.IronLegion],
  FACTION_LOADING_ASSETS[FactionId.PhantomOrder],
  FACTION_LOADING_ASSETS[FactionId.CrystalSyndicate],
];

export const RTS_LOADING_TIPS_TH: readonly string[] = [
  'ลากวางกำแพงป้องกันเป็นแนวยาวได้ทันที และแปลงช่วงกำแพง 3 ช่องเป็นประตูเปิด-ปิดอัตโนมัติให้ยูนิตฝ่ายเราผ่านได้',
  'สร้างอาคารวิจัยเทคโนโลยีเพื่อปลดล็อกการอัปเกรด 25 แบบ เพิ่มพลังโจมตี เกราะ และความเร็วการผลิตรถถัง',
  'ยูนิตที่เสียหายหนักจะเกิดเปลวไฟลุกไหม้ตั้งแต่ระดับน้อยไปมาก ควรรีบซ่อมแซมก่อนเครื่องยนต์ระเบิด',
  'ก่อนเริ่มศึกสามารถเลือกเสียงพากย์ไทยของแต่ละฝ่ายได้ทั้งเสียงชายและเสียงหญิงให้เข้ากับสไตล์การบัญชาการของคุณ',
  'ควบคุมกองทัพด้วยคีย์ลัด 1–9, กด A เพื่อสั่งโจมตีระหว่างเคลื่อนที่ และใช้ปุ่มปิดเพลงหรือสุ่มเพลงสงครามได้ทุกเมื่อ',
];
