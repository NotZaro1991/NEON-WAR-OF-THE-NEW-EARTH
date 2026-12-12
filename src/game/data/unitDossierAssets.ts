import dossierCombatEngineerImg from '../../assets/images/dossier_combat_engineer_1797038753349.jpg';
import dossierHeavyAssaultImg from '../../assets/images/dossier_heavy_assault_1797038749985.jpg';
import dossierNeuralMechImg from '../../assets/images/dossier_neural_mech_1797038754855.jpg';
import dossierReconSniperImg from '../../assets/images/dossier_recon_sniper_1797038750039.jpg';
import dossierWarVehicleAirImg from '../../assets/images/dossier_war_vehicle_air_1797038754612.jpg';
import dossierXenothraBioImg from '../../assets/images/dossier_xenothra_bio_1797038754465.jpg';
import { FactionId } from './factions';
import {
  getPresentationCategoryMeta,
  resolvePresentationCategory,
} from './unitPresentationSystem';
import { UNIT_TEMPLATES, UnitCategory, UnitClassId } from './unitTemplates';

export type BlueprintSilhouetteId =
  | 'heavy_trooper'
  | 'recon_sniper'
  | 'combat_engineer'
  | 'siege_mech'
  | 'bio_warrior'
  | 'battle_tank'
  | 'artillery_rig'
  | 'stealth_aircraft'
  | 'tactical_drone'
  | 'naval_warship';

export interface UnitDossierVisualProfile {
  artworkSrc: string;
  artworkAlt: string;
  objectPosition: string;
  dossierCategoryTitleTh: string;
  tacticalRoleSummaryTh: string;
  accentPrimaryHex: string;
  accentSecondaryHex: string;
  frameTintHex: string;
  blueprintSilhouette: BlueprintSilhouetteId;
  blueprintCode: string;
  blueprintCalloutsTh: readonly [string, string, string];
  atmosphereLabelTh: string;
}

export const DOSSIER_ARTWORK_LIBRARY = {
  heavyAssault: dossierHeavyAssaultImg,
  reconSniper: dossierReconSniperImg,
  combatEngineer: dossierCombatEngineerImg,
  neuralMech: dossierNeuralMechImg,
  xenothraBio: dossierXenothraBioImg,
  warVehicleAir: dossierWarVehicleAirImg,
} as const;

/**
 * Deterministic visual resolver that maps every unit in the 125-unit roster
 * to its matching AAA Concept Art portrait, role-driven HUD trim, and
 * full-body technical blueprint wireframe silhouette.
 */
export function getUnitDossierVisual(
  unitClassId: UnitClassId,
  fallbackFactionId: FactionId = FactionId.NovaAlliance,
): UnitDossierVisualProfile {
  const tpl = UNIT_TEMPLATES[unitClassId];
  const factionId = tpl?.factionOnly ?? fallbackFactionId;
  const presCategory = resolvePresentationCategory(unitClassId);
  const categoryMeta = getPresentationCategoryMeta(unitClassId);

  const roleLower = `${tpl?.name ?? ''} ${tpl?.role ?? ''} ${tpl?.designation ?? ''}`.toLowerCase();
  const isSupportOrEngineer =
    unitClassId === UnitClassId.NeonHarvester ||
    unitClassId === UnitClassId.ShieldAegisCarrier ||
    /วิศวกร|ซ่อม|เก็บแร่|สนับสนุน|โล่|แพทย์|engineer|medic|repair|harvester|support/.test(roleLower);
  const isSniperOrRecon =
    Boolean(tpl?.canCloak) ||
    /สไนเปอร์|ซุ่มยิง|ลาดตระเวน|ลอบเร้น|พรางตัว|จู่โจมระยะไกล|sniper|recon|stealth|ghost|phantom|commando|scout/.test(
      roleLower,
    );
  const isHeavyAssault =
    presCategory === 'heavy_infantry' ||
    presCategory === 'elite_soldiers' ||
    /เกราะหนัก|ทะลวง|จู่โจม|breacher|heavy|assault|juggernaut|titan|vanguard/.test(roleLower);

  // 1. Select bespoke AAA Concept Art Portrait by Faction & Tactical Role
  let artworkSrc: string = DOSSIER_ARTWORK_LIBRARY.heavyAssault;
  let objectPosition = '42% 24%';
  let atmosphereLabelTh = 'หมอกควันสมรภูมิและประกายไฟยุทธวิธี';

  if (tpl?.isAircraft || tpl?.category === UnitCategory.Aircraft) {
    artworkSrc = DOSSIER_ARTWORK_LIBRARY.warVehicleAir;
    objectPosition = '74% 48%';
    atmosphereLabelTh = 'โรงเก็บอากาศยานล่องหนและหมอกควันแรงดัน';
  } else if (
    presCategory === 'tanks' ||
    presCategory === 'artillery' ||
    tpl?.isNaval ||
    tpl?.category === UnitCategory.Vehicle ||
    tpl?.category === UnitCategory.Artillery
  ) {
    if (isSupportOrEngineer) {
      artworkSrc = DOSSIER_ARTWORK_LIBRARY.combatEngineer;
      objectPosition = '48% 24%';
      atmosphereLabelTh = 'โรงซ่อมบำรุงยานเกราะและโดรนซ่อมแสงฟ้า';
    } else if (factionId === FactionId.IronLegion && presCategory === 'artillery') {
      artworkSrc = DOSSIER_ARTWORK_LIBRARY.neuralMech;
      objectPosition = '50% 22%';
      atmosphereLabelTh = 'ควันเตาหลอมอุตสาหกรรมและประกายเพลิงสีแดง';
    } else {
      artworkSrc = DOSSIER_ARTWORK_LIBRARY.warVehicleAir;
      objectPosition = '34% 44%';
      atmosphereLabelTh = 'ลานจอดยานเกราะหนักพร้อมประกายไฟสนามรบ';
    }
  } else if (isSupportOrEngineer) {
    artworkSrc = DOSSIER_ARTWORK_LIBRARY.combatEngineer;
    objectPosition = '48% 22%';
    atmosphereLabelTh = 'โรงเก็บหุ่นรบและประกายเชื่อมโลหะ';
  } else if (factionId === FactionId.CrystalSyndicate) {
    artworkSrc = DOSSIER_ARTWORK_LIBRARY.xenothraBio;
    objectPosition = '46% 20%';
    atmosphereLabelTh = 'หมอกพลังงานชีวภาพและละอองผลึกมรกต';
  } else if (factionId === FactionId.IronLegion) {
    artworkSrc = isSniperOrRecon
      ? DOSSIER_ARTWORK_LIBRARY.reconSniper
      : DOSSIER_ARTWORK_LIBRARY.neuralMech;
    objectPosition = '48% 20%';
    atmosphereLabelTh = 'สมรภูมิเพลิงจักรกลและแสงสแกนสีแดงชาด';
  } else if (factionId === FactionId.PhantomOrder) {
    artworkSrc =
      presCategory === 'mechs' || presCategory === 'commanders'
        ? DOSSIER_ARTWORK_LIBRARY.neuralMech
        : DOSSIER_ARTWORK_LIBRARY.reconSniper;
    objectPosition = '44% 18%';
    atmosphereLabelTh = 'หมอกมืดยุทธวิธีและลำแสงเลเซอร์ควอนตัม';
  } else {
    // Human Alliance (NovaAlliance) + Universal units
    if (isSniperOrRecon) {
      artworkSrc = DOSSIER_ARTWORK_LIBRARY.reconSniper;
      objectPosition = '44% 18%';
      atmosphereLabelTh = 'สมรภูมิหมอกเย็นและลำแสงส่องเป้าสีฟ้า';
    } else if (presCategory === 'mechs') {
      artworkSrc = DOSSIER_ARTWORK_LIBRARY.neuralMech;
      objectPosition = '50% 22%';
      atmosphereLabelTh = 'โรงปฏิบัติการหุ่นรบหนักและควันความร้อน';
    } else {
      artworkSrc = DOSSIER_ARTWORK_LIBRARY.heavyAssault;
      objectPosition = isHeavyAssault ? '40% 22%' : '44% 26%';
      atmosphereLabelTh = 'แนวหน้าอุตสาหกรรมพร้อมควันและสะเก็ดไฟ';
    }
  }

  // 2. Select Faction & Role-Coordinated Accent Palette (inspired by AAA Dossier spec)
  let accentPrimaryHex = '#F59E0B'; // Warm Tactical Amber for Heavy Assault / Breacher
  let accentSecondaryHex = '#38BDF8'; // Precision Steel Cyan
  let frameTintHex = '#101822';

  if (factionId === FactionId.NovaAlliance) {
    if (isSniperOrRecon) {
      accentPrimaryHex = '#38BDF8';
      accentSecondaryHex = '#93C5FD';
      frameTintHex = '#0A131E';
    } else if (isSupportOrEngineer) {
      accentPrimaryHex = '#F97316';
      accentSecondaryHex = '#38BDF8';
      frameTintHex = '#11161F';
    } else {
      accentPrimaryHex = '#F59E0B';
      accentSecondaryHex = '#38BDF8';
      frameTintHex = '#0E1520';
    }
  } else if (factionId === FactionId.IronLegion) {
    accentPrimaryHex = '#EF4444';
    accentSecondaryHex = '#F97316';
    frameTintHex = '#140E11';
  } else if (factionId === FactionId.CrystalSyndicate) {
    accentPrimaryHex = '#10B981';
    accentSecondaryHex = '#34D399';
    frameTintHex = '#0A1713';
  } else if (factionId === FactionId.PhantomOrder) {
    accentPrimaryHex = '#F59E0B';
    accentSecondaryHex = '#A855F7';
    frameTintHex = '#120E1E';
  }

  // 3. Select Full-Body Technical Blueprint Wireframe Silhouette
  let blueprintSilhouette: BlueprintSilhouetteId = 'heavy_trooper';
  let blueprintCalloutsTh: readonly [string, string, string] = [
    'เกราะไหล่คอมโพสิต',
    'เลนส์เล็งยุทธวิธี',
    'โครงพยุงแรงถีบกลับ',
  ];

  if (tpl?.isNaval || tpl?.category === UnitCategory.Naval) {
    blueprintSilhouette = 'naval_warship';
    blueprintCalloutsTh = ['ป้อมปืนหลักเรือรบ', 'เกราะกันกระแทกตัวเรือ', 'ระบบขับเคลื่อนน้ำลึก'];
  } else if (tpl?.isAircraft || tpl?.category === UnitCategory.Aircraft) {
    blueprintSilhouette = 'stealth_aircraft';
    blueprintCalloutsTh = ['ปีกลดสัญญาณเรดาร์', 'เครื่องยนต์ไอพ่นคู่', 'ช่องเก็บขีปนาวุธ'];
  } else if (presCategory === 'drones') {
    blueprintSilhouette = 'tactical_drone';
    blueprintCalloutsTh = ['เซนเซอร์สแกน 360°', 'ใบพัดพยุงตัวเงียบ', 'แกนประมวลผลอัตโนมัติ'];
  } else if (presCategory === 'artillery') {
    blueprintSilhouette = 'artillery_rig';
    blueprintCalloutsTh = ['ลำกล้องยิงวิถีโค้ง', 'ขาค้ำรับแรงสะท้อน', 'เรดาร์คำนวณพิกัด'];
  } else if (presCategory === 'tanks' || tpl?.category === UnitCategory.Vehicle) {
    blueprintSilhouette = 'battle_tank';
    blueprintCalloutsTh = ['ป้อมปืนรางแม่เหล็ก', 'เกราะปฏิกิริยาด้านหน้า', 'ตีนตะขาบหุ้มเกราะ'];
  } else if (presCategory === 'mechs' || presCategory === 'commanders') {
    blueprintSilhouette = 'siege_mech';
    blueprintCalloutsTh = ['ห้องบังคับการหุ้มเกราะ', 'แขนติดตั้งปืนกลหนัก', 'ข้อต่อไฮดรอลิกสองขา'];
  } else if (factionId === FactionId.CrystalSyndicate) {
    blueprintSilhouette = 'bio_warrior';
    blueprintCalloutsTh = ['ครีบผลึกขยายพลังงาน', 'เกราะชีวภาพฟื้นฟู', 'ปืนอนุภาคชีวภาพ'];
  } else if (isSupportOrEngineer) {
    blueprintSilhouette = 'combat_engineer';
    blueprintCalloutsTh = ['แขนกลเชื่อมซ่อมบำรุง', 'โดรนซ่อมอัตโนมัติ', 'เกราะปฏิบัติการหนัก'];
  } else if (isSniperOrRecon) {
    blueprintSilhouette = 'recon_sniper';
    blueprintCalloutsTh = ['กล้องเล็งมัลติสเปกตรัม', 'ปืนไรเฟิลเรลระยะไกล', 'ผ้าคลุมพรางสัญญาณ'];
  } else {
    blueprintSilhouette = 'heavy_trooper';
    blueprintCalloutsTh = ['เครื่องยิงจรวดบ่า', 'เกราะอกกันกระสุนหนัก', 'ระบบเสริมแรงขาเอ็กโซ'];
  }

  return {
    artworkSrc,
    artworkAlt: `ภาพแนวคิดยูนิต ${tpl?.name ?? unitClassId} (${categoryMeta.labelTh})`,
    objectPosition,
    dossierCategoryTitleTh: `แฟ้มข้อมูลยูนิต · ${categoryMeta.labelTh}`,
    tacticalRoleSummaryTh: `บทบาททางยุทธวิธี: ${tpl?.role ?? categoryMeta.labelTh}`,
    accentPrimaryHex,
    accentSecondaryHex,
    frameTintHex,
    blueprintSilhouette,
    blueprintCode: tpl?.rosterCode ?? unitClassId.slice(0, 6).toUpperCase(),
    blueprintCalloutsTh,
    atmosphereLabelTh,
  };
}
