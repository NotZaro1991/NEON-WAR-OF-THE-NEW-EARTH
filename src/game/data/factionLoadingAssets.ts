import mainMenuWarKeyartUrl from '../../assets/images/main_menu_war_keyart_1796705800423.jpg';
import { FactionId } from './factions';
import { UnitClassId } from './unitTemplates';

export interface FactionSignatureUnitRef {
  unitId: UnitClassId;
  badgeTh: string;
  highlightTh: string;
}

export interface WorldChronicleChapter {
  yearLabel: string;
  chapterCode: string;
  titleTh: string;
  subtitleTh: string;
  accentHex: string;
  paragraphsTh: readonly string[];
  highlightFactTh: string;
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
  defaultGender: 'male' | 'female';
  portraitSrc: string;
  imageObjectPosition: string;
  accentHex: string;
  secondaryHex: string;
  fallbackGradient: string;
  battleMottoTh: string;
  capitalWorldTh: string;
  historyHeadlineTh: string;
  historyArticleParagraphsTh: readonly string[];
  legendaryBattleTitleTh: string;
  legendaryBattleStoryTh: string;
  commanderSecretTh: string;
  rivalryTh: string;
  funFactTh: string;
  signatureUnits: readonly FactionSignatureUnitRef[];
}

export const MAIN_MENU_KEYART_SRC = mainMenuWarKeyartUrl;

/**
 * Full World Lore Timeline — "พงศาวดารมหาสงครามโลกใหม่ 2097"
 * Fun, dramatic sci-fi history explaining the origin of the 4 factions and 4 resources.
 */
export const WORLD_WAR_CHRONICLE: readonly WorldChronicleChapter[] = [
  {
    yearLabel: 'ค.ศ. 2081',
    chapterCode: 'บทที่ 01',
    titleTh: 'คืนแห่งความมืดมิดและการล่มสลายของโลกเก่า',
    subtitleTh: 'THE GREAT BLACKOUT OF OLD EARTH',
    accentHex: '#38bdf8',
    paragraphsTh: [
      'หลังทรัพยากรฟอสซิลและโครงข่ายพลังงานเดิมของโลกมนุษย์หมดสิ้นลงพร้อมพายุสุริยะครั้งมโหฬาร มหานครทั่วโลกตกอยู่ในความมืดมิดนานถึง 47 วัน เศรษฐกิจโลกเก่าล่มสลายและพรมแดนประเทศแบบเดิมหายไปจากแผนที่',
      'ท่ามกลางซากอารยธรรม นักสำรวจอวกาศได้ตรวจพบอุกกาบาตประหลาดพุ่งตกทั่ว 7 ทวีป ทิ้งร่องรอยของแร่เรืองแสงสีมรกตที่มีพลังงานมหาศาลกว่าแร่ยูเรเนียมถึงพันเท่า — มนุษยชาติขนานนามมันว่า “ผลึกนิวเคลียร์ (Nuclear Crystal)”',
    ],
    highlightFactTh: 'แร่ผลึกนิวเคลียร์เพียง 1 กรัม สามารถจ่ายไฟให้มหานครนีออนทั้งเมืองได้นานตลอดทั้งเดือน',
  },
  {
    yearLabel: 'ค.ศ. 2089',
    chapterCode: 'บทที่ 02',
    titleTh: 'การถือกำเนิด 4 มหาอำนาจและยุคทองแห่งนีออน',
    subtitleTh: 'RISE OF THE FOUR SUPERPOWERS',
    accentHex: '#f59e0b',
    paragraphsTh: [
      'แทนที่จะแบ่งปันพลังงานใหม่อย่างสันติ มนุษยชาติกลับแตกออกเป็น 4 มหาอำนาจตามอุดมการณ์สุดขั้ว กลุ่มนักวิทยาศาสตร์และกองทัพอวกาศขึ้นไปสร้างโดมวงโคจรกลายเป็น NEO CORPS ขณะที่ขุนศึกอุตสาหกรรมหนักยึดเหมืองใต้ดวงจันทร์สีเลือดตั้งจักรวรรดิ IRON REIGN',
      'ด้านลัทธินักฟิสิกส์มิติมืดและสายลับอิเล็กทรอนิกส์รวมตัวกันในมหาวิหารสุริยุปราคาในนาม VOID SYNDICATE ส่วนราชอาณาจักรโบราณที่ค้นพบวิธีหลอมควอนตัมเข้ากับพีระมิดทองคำได้สถาปนา TITAN FEDERATION ขึ้นมาท้าทายทั้งจักรวาล',
    ],
    highlightFactTh: 'ทุกฝ่ายต่างใช้ “Data Core” เป็นกุญแจลับในการถอดรหัสเทคโนโลยีต้องห้ามจากซากดาวตก',
  },
  {
    yearLabel: 'ค.ศ. 2094',
    chapterCode: 'บทที่ 03',
    titleTh: 'เหตุการณ์สุริยุปราคาวงโคจร — ชนวนสงครามโลกใหม่',
    subtitleTh: 'THE ORBITAL ECLIPSE INCIDENT',
    accentHex: '#a855f7',
    paragraphsTh: [
      'ระหว่างการประชุมสุดยอดสันติภาพเหนือวงโคจรโลก จู่ๆ สัญญาณเรดาร์ของทุกฝ่ายก็ดับวูบลงด้วยคลื่น EMP ปริศนา ก่อนที่ป้อมปืนใหญ่ของ IRON REIGN จะยิงถล่มกองเรือคุ้มกันของ NEO CORPS และเสาลำแสงมรกตของ TITAN FEDERATION จะพุ่งขึ้นฉีกท้องฟ้า',
      'จนถึงวันนี้ไม่มีใครรู้แน่ชัดว่า VOID SYNDICATE เป็นคนจุดชนวนลับหลัง หรือมีหน่วยจารกรรมแทรกซึมอยู่ในสภาวงโคจร แต่คืนนั้นได้ปิดฉากสันติภาพลงอย่างถาวร และเปิดม่านสงครามแย่งชิงโลกใหม่เต็มรูปแบบ',
    ],
    highlightFactTh: 'บันทึกเสียงกล่องดำจากคืนนั้นยังมีเสียงหัวเราะเบาๆ ของราชินีเงา น็อกซ์ เอคลิปส์ ติดอยู่ท้ายคลื่นวิทยุ',
  },
  {
    yearLabel: 'ค.ศ. 2097',
    chapterCode: 'บทที่ 04',
    titleTh: 'มหาสงครามโลกใหม่ 2097 — ผู้ชนะเพียงหนึ่งเดียว',
    subtitleTh: 'NEON WAR OF THE NEW EARTH',
    accentHex: '#22c55e',
    paragraphsTh: [
      'บัดนี้ทั่วทั้งโลกใหม่—ตั้งแต่ทุ่งลาวาภูเขาไฟ เมืองนีออนร้าง ทะเลทรายพายุทราย ไปจนถึงธารน้ำแข็งขั้วโลก—กลายเป็นสมรภูมิเดือดของรถถังพลาสมา หุ่นยักษ์ไททัน ฝูงบินสเตลท์ และอาวุธนิวเคลียร์ล้างผลาญ',
      'ชะตากรรมของโลกใหม่กำลังอยู่ในมือคุณ ผู้บัญชาการ! จงเลือกกองทัพที่ตรงกับสไตล์ของคุณ คุมทรัพยากรทั้ง 4 ประเภทให้เฉียบขาด วิจัยเทคโนโลยีเหนือชั้น และจารึกชื่อฝ่ายของคุณไว้บนหน้าประวัติศาสตร์แห่งปี 2097!',
    ],
    highlightFactTh: 'สงครามครั้งนี้มีมากถึง 120 ยูนิตและ 25 เทคโนโลยีวิจัยให้คุณพลิกเกมได้ทุกวินาที',
  },
];

export const FACTION_LOADING_ASSETS: Record<FactionId, FactionLoadingAsset> = {
  [FactionId.NovaAlliance]: {
    factionId: FactionId.NovaAlliance,
    callsignEn: 'NEO CORPS',
    factionNameTh: 'กองทัพนีโอคอร์ปส',
    commanderNameTh: 'ผู้บัญชาการ เร็น วอล์กเกอร์',
    commanderTitleTh: 'แม่ทัพสูงสุดแห่งหอคอยวงโคจรนีโอ-ซิตาเดล',
    commanderMaleNameTh: 'ผู้บัญชาการ เร็น วอล์กเกอร์',
    commanderFemaleNameTh: 'ผู้บัญชาการ เซร่า ลูมิเนียร์',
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
      'ภายใต้การนำของแม่ทัพหนุ่ม เร็น วอล์กเกอร์ ในชุดเกราะดำ-ทอง-ฟ้าไซอัน กองทัพนีโอคอร์ปสใช้ระบบโฮโลแกรมพยากรณ์สนามรบแบบเรียลไทม์ ควบคุมกองยานสกัดกั้น รถถังพลาสมา และหุ่นรบความแม่นยำสูงเพื่อชิงความได้เปรียบก่อนที่ศัตรูจะทันตั้งตัว',
      'จุดเด่นของฝ่ายนี้คือโล่พลังงานที่แข็งแกร่งกว่าทุกกองทัพ ระยะการสอดแนมที่กว้างไกล และอำนาจการยิงที่แม่นยำเด็ดขาด สามารถกวาดล้างเป้าหมายทั้งบนบก อากาศ และทะเลได้อย่างสมบูรณ์แบบ',
    ],
    legendaryBattleTitleTh: 'ยุทธการฟ้าถล่มแห่งโดมซีโร่ (Battle of Sky-Dome Zero)',
    legendaryBattleStoryTh:
      'เมื่อกองยาน IRON REIGN บุกปิดล้อมลิฟต์อวกาศ เร็น วอล์กเกอร์ สั่งดับไฟทั้งสถานีเพื่อลวงเรดาร์ศัตรู แล้วปล่อยหุ่นเรลกันลงจอดแนวดิ่งพร้อมลำแสงไอออนจากวงโคจร พลิกสถานการณ์ชนะภายในเวลาเพียง 11 นาที!',
    commanderSecretTh:
      'แม้จะดูนิ่งขรึมในห้องบัญชาการ แต่ผู้การเร็นชอบแอบปรับจูนระบบเล็งปืนของรถถังด้วยตัวเองทุกคืน และมักจะท้าเดิมพันหมากรุกโฮโลแกรมกับนักบินขับไล่ก่อนออกรบเสมอ',
    rivalryTh:
      'คู่ปรับตลอดกาลคือ IRON REIGN ที่ดูถูกว่า NEO CORPS เป็น “พวกคุณชายห้องแอร์บนฟ้า” และ VOID SYNDICATE ที่ชอบแฮ็กดาวเทียมสอดแนมของพวกเขา',
    funFactTh:
      'ชุดเกราะนาโนของทหารราบ NEO CORPS มีระบบกรองอากาศและชงเอสเปรสโซ่แคปซูลในหมวกเกราะสำหรับภารกิจเฝ้ายาม 72 ชั่วโมง!',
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
    commanderMaleNameTh: 'จอมพล เดรโก ไอรอนคลอว์',
    commanderFemaleNameTh: 'แม่ทัพหญิง วาลคีเรีย ไอรอนฮาร์ต',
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
      'นักรบและขุนศึกจักรกลแห่งเหล็กไหลสวมชุดเกราะไทเทเนียมทมิฬตัดขอบทองพร้อมดวงตาสแกนสีแดงเพลิง พวกเขาเชื่อมั่นในหลักนิยมเดียวคือ “เกราะต้องหนาที่สุด และกระสุนปืนใหญ่ต้องทำลายล้างรุนแรงที่สุด”',
      'เมื่อกองพลรถถังหนักและหุ่นยักษ์เดรดนอทเคลื่อนขบวนเข้าสู่สมรภูมิ เสียงเครื่องยนต์คำรามและห่าจรวดถล่มฐานสามารถบดขยี้กำแพงป้องกันของข้าศึกให้พังทลายลงในพริบตา',
    ],
    legendaryBattleTitleTh: 'ศึกสะพานลาวาแดง 72 ชั่วโมง (Siege of Red-Slag Bridge)',
    legendaryBattleStoryTh:
      'กองพันรถถังเหล็กไหลเพียง 12 คันของจอมพลเดรโกยืนหยัดต้านกองทัพผสมของศัตรูกว่าร้อยยูนิตบนสะพานเหนือแม่น้ำลาวา ก่อนยิงปืนใหญ่ถล่มพร้อมกันจนสะพานและกองทัพข้าศึกจมหายไปในเปลวเพลิง!',
    commanderSecretTh:
      'จอมพลเดรโกเชื่อมต่อจิตสำนึกเข้ากับโครงข่ายจักรกลจนได้เสียงหุ่นยนต์อันดุดัน เขาตั้งชื่อเล่นให้รถถังทุกคันในกองพลส่วนตัว และจะโกรธมากถ้าใครทำผ้าคลุมสีแดงของเขาเปื้อนน้ำมันเครื่อง',
    rivalryTh:
      'เกลียดชังกลยุทธ์ลอบกัดของ VOID SYNDICATE เข้าไส้ และมองว่า TITAN FEDERATION เป็นพวกอวดรวยที่ใช้แต่เกราะทองคำ',
    funFactTh:
      'โรงหลอมหลักของ IRON REIGN ใช้เสียงค้อนยักษ์และแรงสั่นสะเทือนเตาหลอมเป็นจังหวะเพลงปลุกใจทหารในโรงอาหารทุกเช้า!',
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
    commanderMaleNameTh: 'จอมเงา คาเอล ซิลเวอร์เบลด',
    commanderFemaleNameTh: 'ราชินีแห่งเงา น็อกซ์ เอคลิปส์',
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
      'ภายใต้บัญชาของราชินีแห่งเงา น็อกซ์ เอคลิปส์ เสียงหวานชวนหลงใหลแต่แฝงพิษสงอันเยือกเย็น ยานรบและหน่วยลอบสังหารของพวกเขาสามารถพรางตัวหายไปจากเรดาร์ ปล่อยคลื่น EMP ดับระบบไฟฟ้าและอาวุธศัตรูให้เป็นอัมพาตก่อนจู่โจมปลิดชีพ',
      'ความเร็วในการเคลื่อนพลที่เหนือกว่าทุกฝ่ายผสานกับการซุ่มโจมตีอย่างเฉียบขาด ทำให้ศัตรูที่ประมาทต้องพ่ายแพ้ก่อนจะได้เห็นแม้แต่เงาของกองทัพสุญญากาศ',
    ],
    legendaryBattleTitleTh: 'ปฏิบัติการรัตติกาลไร้เสียง (Operation Silent Eclipse)',
    legendaryBattleStoryTh:
      'กองกำลังเงาเพียง 8 ลำของน็อกซ์ลอบบินผ่านแนวป้องกันเรดาร์ 5 ชั้นของป้อมศัตรู ปล่อยคลื่น EMP ดับฐานทัพทั้งเมืองพร้อมกัน และยึดคลัง Data Core ไปได้โดยไม่เสียยูนิตแม้แต่ตัวเดียว!',
    commanderSecretTh:
      'น็อกซ์ชอบส่งข้อความวิทยุเสียงหวานทักทายแม่ทัพศัตรูก่อนที่ระเบิด EMP จะทำงาน 3 วินาที เพื่อฟังเสียงตื่นตระหนกของอีกฝ่ายผ่านช่องสื่อสารที่เธอแฮ็กไว้',
    rivalryTh:
      'สนุกกับการปั่นหัวระบบจักรกลของ IRON REIGN ที่แพ้ทาง EMP และกำลังตามล่าความลับผลึกมรกตของ TITAN FEDERATION',
    funFactTh:
      'ไม่มีใครเคยวัดความสูงที่แท้จริงของมหาวิหารออบซิเดียนได้ เพราะหอคอยส่วนบนลอยหายเข้าไปในรอยแยกมิติสีม่วง!',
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
    commanderMaleNameTh: 'นายพล ออไรออน ไททัน',
    commanderFemaleNameTh: 'จอมทัพหญิง ออโรร่า ไททัน',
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
      'นำทัพโดยจอมทัพหญิง ออโรร่า ไททัน สายลุยสุดห้าวในชุดเกราะสีดำ-ทอง-เขียวมรกตพร้อมกองทหารองครักษ์และกองเรือรบอวกาศเหนือวิหาร ทุกหน่วยรบของสหพันธ์ไททันติดตั้งระบบฟื้นฟูโครงสร้างนาโนอัตโนมัติและอาวุธอนุภาคควอนตัม',
      'ด้วยอัตราการเก็บเกี่ยวทรัพยากรที่รวดเร็วที่สุดและพลังการฟื้นฟูตัวเองอย่างต่อเนื่อง กองทัพไททันสามารถคุมเศรษฐกิจสงครามระยะยาวและส่งหุ่นยักษ์ควอนตัมเข้าปิดฉากสมรภูมิอย่างสง่างาม',
    ],
    legendaryBattleTitleTh: 'มหาศึกหุบเขามรกตทองคำ (The Emerald Colossus Charge)',
    legendaryBattleStoryTh:
      'เมื่อสองมหาอำนาจรุมล้อมวิหารพีระมิด จอมทัพหญิงออโรร่าไม่ยอมตั้งรับอยู่หลังกำแพง แต่ขับหุ่นไททันโคลอสซัสพุ่งนำหน้ากองรถถังควอนตัมฝ่าวงล้อมออกมาตีโต้จนศัตรูทั้งสองฝ่ายต้องถอยร่น!',
    commanderSecretTh:
      'จอมทัพหญิงออโรร่าไม่ชอบนั่งรอในห้องประชุม หากการเจรจานานเกิน 10 นาที เธอมักจะกระแทกโต๊ะแล้วชวนอีกฝ่ายไปตัดสินกันกลางสนามรบเลยทันที!',
    rivalryTh:
      'แข่งขันแย่งชิงแหล่งแร่ผลึกนิวเคลียร์กับทุกฝ่าย โดยเฉพาะ NEO CORPS ที่อ้างสิทธิ์เหนือเทคโนโลยีควอนตัม',
    funFactTh:
      'ลำแสงมรกตบนยอดมหาพีระมิดของไททันสามารถมองเห็นได้ชัดเจนแม้จากสถานีวงโคจรของ NEO CORPS และเป็นจุดอ้างอิงนำทางของนักบินทั่วโลก!',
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
  'ทุกฝ่ายมีเอกลักษณ์โปรไฟล์ยูนิต 3D, เกราะ PBR, อาวุธ และเอฟเฟกต์การรบเฉพาะตัวครบทั้ง 120 หน่วย',
  'ควบคุมกองทัพด้วยคีย์ลัด 1–0, กด Q เพื่อสั่งบุกโจมตีระหว่างเคลื่อนที่, กด T เปิดผังวิจัย และกด U ดูโปรไฟล์ยูนิต',
];
