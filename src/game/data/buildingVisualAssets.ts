import bldgAirfieldDroneUrl from '../../assets/images/bldg_airfield_drone_1796526158102.jpg';
import bldgCommandHqUrl from '../../assets/images/bldg_command_hq_1796526154911.jpg';
import bldgLabDefenseUrl from '../../assets/images/bldg_lab_defense_1796526159670.jpg';
import bldgNavalShipyardUrl from '../../assets/images/bldg_naval_shipyard_1796526158836.jpg';
import bldgPowerRefineryUrl from '../../assets/images/bldg_power_refinery_1796526156329.jpg';
import bldgWarFactoryUrl from '../../assets/images/bldg_war_factory_1796526157405.jpg';
import { BuildingTypeId } from './buildingTemplates';

export type BuildingMotionEffect =
  | 'beacon_sweep'
  | 'plasma_towers'
  | 'refinery_steam'
  | 'bunker_radar'
  | 'welding_bay'
  | 'mech_scan'
  | 'runway_lights'
  | 'drone_ring'
  | 'harbor_water'
  | 'quantum_dome'
  | 'railgun_lock'
  | 'ion_beam';

export interface BuildingPhotoVisualSpec {
  id: BuildingTypeId;
  photoUrl: string;
  objectPosition: string;
  baseScale: number;
  filterCss: string;
  accentHex: string;
  secondaryHex: string;
  motionEffect: BuildingMotionEffect;
  driftDurationSec: number;
  statusTagTh: string;
}

function makeVisual(
  id: BuildingTypeId,
  photoUrl: string,
  accentHex: string,
  secondaryHex: string,
  motionEffect: BuildingMotionEffect,
  statusTagTh: string,
  objectPosition = '50% 50%',
  baseScale = 1.24,
  filterCss = 'contrast(1.08) saturate(1.14)',
  driftDurationSec = 9.5,
): BuildingPhotoVisualSpec {
  return {
    id,
    photoUrl,
    objectPosition,
    baseScale,
    filterCss,
    accentHex,
    secondaryHex,
    motionEffect,
    driftDurationSec,
    statusTagTh,
  };
}

/**
 * Photorealistic animated architectural assets for all 40 RTS structures.
 */
export const BUILDING_PHOTO_VISUALS: Record<BuildingTypeId, BuildingPhotoVisualSpec> = {
  // === 12 Original Universal Structures ===
  [BuildingTypeId.CommandCore]: makeVisual(
    BuildingTypeId.CommandCore, bldgCommandHqUrl, '#00F0FF', '#35BFFF', 'beacon_sweep', 'ฐานบัญชาการหลัก', '54% 52%', 1.08, 'contrast(1.06) saturate(1.08)', 11,
  ),
  [BuildingTypeId.PowerReactor]: makeVisual(
    BuildingTypeId.PowerReactor, bldgPowerRefineryUrl, '#43E68B', '#00F0FF', 'plasma_towers', 'เตาปฏิกรณ์ฟิวชัน', '62% 24%', 1.24, 'contrast(1.08) saturate(1.12)', 9.5,
  ),
  [BuildingTypeId.CrystalRefinery]: makeVisual(
    BuildingTypeId.CrystalRefinery, bldgPowerRefineryUrl, '#FFC247', '#43E68B', 'refinery_steam', 'เตาหลอมแร่อัลลอย', '36% 78%', 1.32, 'contrast(1.06) saturate(1.1) hue-rotate(-14deg)', 10.5,
  ),
  [BuildingTypeId.Barracks]: makeVisual(
    BuildingTypeId.Barracks, bldgCommandHqUrl, '#35BFFF', '#FFC247', 'bunker_radar', 'ค่ายทหารเกราะ', '30% 78%', 1.38, 'contrast(1.1) saturate(1.04) hue-rotate(12deg)', 12,
  ),
  [BuildingTypeId.WarFactory]: makeVisual(
    BuildingTypeId.WarFactory, bldgWarFactoryUrl, '#FFC247', '#35BFFF', 'welding_bay', 'สายการผลิตรถถัง', '28% 72%', 1.26, 'contrast(1.08) saturate(1.1)', 10,
  ),
  [BuildingTypeId.MechAssembly]: makeVisual(
    BuildingTypeId.MechAssembly, bldgWarFactoryUrl, '#00F0FF', '#FFC247', 'mech_scan', 'โครงเครนประกอบหุ่น', '62% 52%', 1.42, 'contrast(1.1) saturate(1.15) hue-rotate(-8deg)', 8.8,
  ),
  [BuildingTypeId.Airfield]: makeVisual(
    BuildingTypeId.Airfield, bldgAirfieldDroneUrl, '#35BFFF', '#FFC247', 'runway_lights', 'รันเวย์อากาศยาน', '38% 42%', 1.18, 'contrast(1.08) saturate(1.08)', 11.5,
  ),
  [BuildingTypeId.DroneHangar]: makeVisual(
    BuildingTypeId.DroneHangar, bldgAirfieldDroneUrl, '#00F0FF', '#A855F7', 'drone_ring', 'ฐานปล่อยโดรน', '76% 78%', 1.46, 'contrast(1.12) saturate(1.18) hue-rotate(8deg)', 9.2,
  ),
  [BuildingTypeId.NavalShipyard]: makeVisual(
    BuildingTypeId.NavalShipyard, bldgNavalShipyardUrl, '#00F0FF', '#35BFFF', 'harbor_water', 'อู่แห้งกองเรือ', '50% 52%', 1.1, 'contrast(1.06) saturate(1.12)', 10.2,
  ),
  [BuildingTypeId.ResearchLab]: makeVisual(
    BuildingTypeId.ResearchLab, bldgLabDefenseUrl, '#C084FC', '#00F0FF', 'quantum_dome', 'โดมวิจัยควอนตัม', '50% 28%', 1.38, 'contrast(1.1) saturate(1.18)', 8.5,
  ),
  [BuildingTypeId.DefenseTower]: makeVisual(
    BuildingTypeId.DefenseTower, bldgLabDefenseUrl, '#FF425A', '#FFC247', 'railgun_lock', 'ป้อมเรลกันอัตโนมัติ', '58% 68%', 1.44, 'contrast(1.12) saturate(1.15) hue-rotate(-12deg)', 9.0,
  ),
  [BuildingTypeId.Superweapon]: makeVisual(
    BuildingTypeId.Superweapon, bldgCommandHqUrl, '#C084FC', '#00F0FF', 'ion_beam', 'ลำแสงไอออนวงโคจร', '30% 24%', 1.46, 'contrast(1.14) saturate(1.25) hue-rotate(42deg)', 8.0,
  ),

  // === 4 New Universal Structures ===
  [BuildingTypeId.FortifiedWall]: makeVisual(
    BuildingTypeId.FortifiedWall, bldgCommandHqUrl, '#94A3B8', '#35BFFF', 'bunker_radar', 'กำแพงเกราะไทเทเนียม', '50% 72%', 1.34, 'contrast(1.14) saturate(0.92)', 12.0,
  ),
  [BuildingTypeId.ArtilleryTurret]: makeVisual(
    BuildingTypeId.ArtilleryTurret, bldgLabDefenseUrl, '#FF6B35', '#FFC247', 'railgun_lock', 'ป้อมปืนใหญ่พิสัยไกล', '44% 66%', 1.4, 'contrast(1.14) saturate(1.18) hue-rotate(-24deg)', 8.6,
  ),
  [BuildingTypeId.TankOverclockPlant]: makeVisual(
    BuildingTypeId.TankOverclockPlant, bldgWarFactoryUrl, '#43E68B', '#FFC247', 'welding_bay', 'โรงงานเร่งผลิตรถถัง', '56% 58%', 1.32, 'contrast(1.1) saturate(1.18) hue-rotate(16deg)', 8.4,
  ),
  [BuildingTypeId.TacticalRadarDepot]: makeVisual(
    BuildingTypeId.TacticalRadarDepot, bldgAirfieldDroneUrl, '#00F0FF', '#43E68B', 'beacon_sweep', 'เรดาร์และซ่อมบำรุง', '62% 32%', 1.34, 'contrast(1.08) saturate(1.14)', 9.4,
  ),

  // === NEO CORPS (6 Special Research Buildings) ===
  [BuildingTypeId.NovaPlasmaFoundry]: makeVisual(
    BuildingTypeId.NovaPlasmaFoundry, bldgLabDefenseUrl, '#00F0FF', '#38BDF8', 'plasma_towers', 'วิจัย NEO: พลาสมา', '42% 34%', 1.35, 'contrast(1.12) saturate(1.2) hue-rotate(8deg)', 8.5,
  ),
  [BuildingTypeId.NovaRailAccelerator]: makeVisual(
    BuildingTypeId.NovaRailAccelerator, bldgLabDefenseUrl, '#38BDF8', '#00F0FF', 'railgun_lock', 'วิจัย NEO: เรลกัน', '60% 42%', 1.36, 'contrast(1.12) saturate(1.18)', 8.8,
  ),
  [BuildingTypeId.NovaAegisGrid]: makeVisual(
    BuildingTypeId.NovaAegisGrid, bldgCommandHqUrl, '#00F0FF', '#60A5FA', 'quantum_dome', 'วิจัย NEO: เอจิสชิลด์', '48% 36%', 1.34, 'contrast(1.1) saturate(1.22)', 9.2,
  ),
  [BuildingTypeId.NovaNanoLab]: makeVisual(
    BuildingTypeId.NovaNanoLab, bldgLabDefenseUrl, '#34D399', '#00F0FF', 'drone_ring', 'วิจัย NEO: นาโนซ่อม', '34% 44%', 1.38, 'contrast(1.1) saturate(1.18) hue-rotate(-10deg)', 9.0,
  ),
  [BuildingTypeId.NovaOrbitalUplink]: makeVisual(
    BuildingTypeId.NovaOrbitalUplink, bldgCommandHqUrl, '#00F0FF', '#818CF8', 'beacon_sweep', 'วิจัย NEO: ดาวเทียม', '52% 22%', 1.4, 'contrast(1.14) saturate(1.2)', 8.4,
  ),
  [BuildingTypeId.NovaOverdriveCore]: makeVisual(
    BuildingTypeId.NovaOverdriveCore, bldgPowerRefineryUrl, '#38BDF8', '#43E68B', 'plasma_towers', 'วิจัย NEO: โอเวอร์ไดรฟ์', '50% 38%', 1.32, 'contrast(1.12) saturate(1.2)', 8.2,
  ),

  // === IRON REIGN (6 Special Research Buildings) ===
  [BuildingTypeId.IronSmelterForge]: makeVisual(
    BuildingTypeId.IronSmelterForge, bldgWarFactoryUrl, '#FF6B35', '#FBBF24', 'refinery_steam', 'วิจัย IRON: เกราะเหล็ก', '40% 60%', 1.36, 'contrast(1.14) saturate(1.2) hue-rotate(-18deg)', 9.2,
  ),
  [BuildingTypeId.IronSiegeMunitions]: makeVisual(
    BuildingTypeId.IronSiegeMunitions, bldgWarFactoryUrl, '#F97316', '#EF4444', 'welding_bay', 'วิจัย IRON: กระสุนหนัก', '64% 66%', 1.38, 'contrast(1.16) saturate(1.22) hue-rotate(-24deg)', 8.8,
  ),
  [BuildingTypeId.IronTurboAssembly]: makeVisual(
    BuildingTypeId.IronTurboAssembly, bldgWarFactoryUrl, '#FBBF24', '#FF6B35', 'mech_scan', 'วิจัย IRON: สายพานเทอร์โบ', '32% 48%', 1.34, 'contrast(1.12) saturate(1.18) hue-rotate(-12deg)', 8.4,
  ),
  [BuildingTypeId.IronBunkerNetwork]: makeVisual(
    BuildingTypeId.IronBunkerNetwork, bldgCommandHqUrl, '#FB923C', '#94A3B8', 'bunker_radar', 'วิจัย IRON: บังเกอร์', '50% 68%', 1.36, 'contrast(1.15) saturate(1.1) hue-rotate(-28deg)', 10.2,
  ),
  [BuildingTypeId.IronThermoGenerator]: makeVisual(
    BuildingTypeId.IronThermoGenerator, bldgPowerRefineryUrl, '#FF5722', '#FACC15', 'plasma_towers', 'วิจัย IRON: เตาความร้อน', '58% 36%', 1.35, 'contrast(1.14) saturate(1.25) hue-rotate(-32deg)', 8.2,
  ),
  [BuildingTypeId.IronArtilleryCommand]: makeVisual(
    BuildingTypeId.IronArtilleryCommand, bldgLabDefenseUrl, '#EF4444', '#FBBF24', 'railgun_lock', 'วิจัย IRON: คุมปืนใหญ่', '48% 58%', 1.4, 'contrast(1.16) saturate(1.22) hue-rotate(-26deg)', 8.6,
  ),

  // === VOID SYNDICATE (6 Special Research Buildings) ===
  [BuildingTypeId.VoidCloakMatrix]: makeVisual(
    BuildingTypeId.VoidCloakMatrix, bldgLabDefenseUrl, '#C084FC', '#38BDF8', 'quantum_dome', 'วิจัย VOID: พรางตัว', '46% 32%', 1.36, 'contrast(1.14) saturate(1.26) hue-rotate(36deg)', 8.6,
  ),
  [BuildingTypeId.VoidEmpRelay]: makeVisual(
    BuildingTypeId.VoidEmpRelay, bldgCommandHqUrl, '#A855F7', '#00F0FF', 'ion_beam', 'วิจัย VOID: คลื่น EMP', '42% 28%', 1.38, 'contrast(1.14) saturate(1.28) hue-rotate(48deg)', 8.2,
  ),
  [BuildingTypeId.VoidDarkReactor]: makeVisual(
    BuildingTypeId.VoidDarkReactor, bldgPowerRefineryUrl, '#D946EF', '#A855F7', 'plasma_towers', 'วิจัย VOID: พลังงานมืด', '56% 32%', 1.34, 'contrast(1.16) saturate(1.3) hue-rotate(62deg)', 8.0,
  ),
  [BuildingTypeId.VoidWarpFactory]: makeVisual(
    BuildingTypeId.VoidWarpFactory, bldgAirfieldDroneUrl, '#C084FC', '#F472B6', 'drone_ring', 'วิจัย VOID: วาร์ปมิติ', '62% 56%', 1.38, 'contrast(1.14) saturate(1.25) hue-rotate(42deg)', 8.4,
  ),
  [BuildingTypeId.VoidNeuralNexus]: makeVisual(
    BuildingTypeId.VoidNeuralNexus, bldgLabDefenseUrl, '#E879F9', '#00F0FF', 'beacon_sweep', 'วิจัย VOID: ไซเบอร์', '52% 40%', 1.36, 'contrast(1.14) saturate(1.26) hue-rotate(30deg)', 8.8,
  ),
  [BuildingTypeId.VoidPhaseSiphon]: makeVisual(
    BuildingTypeId.VoidPhaseSiphon, bldgPowerRefineryUrl, '#A855F7', '#34D399', 'refinery_steam', 'วิจัย VOID: ดูดซับควอนตัม', '38% 66%', 1.36, 'contrast(1.12) saturate(1.24) hue-rotate(44deg)', 9.0,
  ),

  // === TITAN FEDERATION (6 Special Research Buildings) ===
  [BuildingTypeId.TitanQuantumVault]: makeVisual(
    BuildingTypeId.TitanQuantumVault, bldgPowerRefineryUrl, '#34D399', '#FBBF24', 'quantum_dome', 'วิจัย TITAN: นิรภัยควอนตัม', '44% 58%', 1.36, 'contrast(1.1) saturate(1.22) hue-rotate(14deg)', 9.2,
  ),
  [BuildingTypeId.TitanAiMainframe]: makeVisual(
    BuildingTypeId.TitanAiMainframe, bldgCommandHqUrl, '#10B981', '#00F0FF', 'beacon_sweep', 'วิจัย TITAN: เมนเฟรม AI', '54% 38%', 1.36, 'contrast(1.12) saturate(1.2) hue-rotate(22deg)', 8.5,
  ),
  [BuildingTypeId.TitanCrystalConduit]: makeVisual(
    BuildingTypeId.TitanCrystalConduit, bldgLabDefenseUrl, '#43E68B', '#38BDF8', 'plasma_towers', 'วิจัย TITAN: ผลึกพลังงาน', '50% 28%', 1.38, 'contrast(1.12) saturate(1.26) hue-rotate(-24deg)', 8.4,
  ),
  [BuildingTypeId.TitanParticleForge]: makeVisual(
    BuildingTypeId.TitanParticleForge, bldgWarFactoryUrl, '#2DD4BF', '#FACC15', 'railgun_lock', 'วิจัย TITAN: ปืนอนุภาค', '48% 54%', 1.36, 'contrast(1.12) saturate(1.24) hue-rotate(34deg)', 8.6,
  ),
  [BuildingTypeId.TitanBioRegenSpire]: makeVisual(
    BuildingTypeId.TitanBioRegenSpire, bldgLabDefenseUrl, '#4ADE80', '#2DD4BF', 'ion_beam', 'วิจัย TITAN: ฟื้นฟูชีวภาพ', '40% 30%', 1.4, 'contrast(1.12) saturate(1.28) hue-rotate(-36deg)', 8.8,
  ),
  [BuildingTypeId.TitanTitanFoundry]: makeVisual(
    BuildingTypeId.TitanTitanFoundry, bldgNavalShipyardUrl, '#34D399', '#FBBF24', 'mech_scan', 'วิจัย TITAN: โรงประกอบไททัน', '52% 48%', 1.3, 'contrast(1.12) saturate(1.2) hue-rotate(18deg)', 9.0,
  ),

  // === 4 Faction-Unique Nuclear Command Centers ===
  [BuildingTypeId.NovaNuclearCommand]: makeVisual(
    BuildingTypeId.NovaNuclearCommand, bldgCommandHqUrl, '#22D3EE', '#FACC15', 'ion_beam', 'นิวเคลียร์ NEO', '34% 24%', 1.42, 'contrast(1.15) saturate(1.25)', 7.8,
  ),
  [BuildingTypeId.IronNuclearSilo]: makeVisual(
    BuildingTypeId.IronNuclearSilo, bldgLabDefenseUrl, '#EF4444', '#F59E0B', 'railgun_lock', 'ไซโลนิวเคลียร์ IRON', '50% 42%', 1.44, 'contrast(1.18) saturate(1.26) hue-rotate(-34deg)', 7.6,
  ),
  [BuildingTypeId.VoidSingularityVault]: makeVisual(
    BuildingTypeId.VoidSingularityVault, bldgCommandHqUrl, '#A855F7', '#E2E8F0', 'quantum_dome', 'นิวเคลียร์ VOID', '46% 28%', 1.42, 'contrast(1.16) saturate(1.3) hue-rotate(48deg)', 7.8,
  ),
  [BuildingTypeId.TitanSolarNukeSpire]: makeVisual(
    BuildingTypeId.TitanSolarNukeSpire, bldgLabDefenseUrl, '#22C55E', '#FACC15', 'ion_beam', 'นิวเคลียร์ TITAN', '50% 24%', 1.42, 'contrast(1.14) saturate(1.28) hue-rotate(-18deg)', 7.8,
  ),

  // === 4 Faction-Unique Special Ability Command Centers ===
  [BuildingTypeId.NovaTacticalOps]: makeVisual(
    BuildingTypeId.NovaTacticalOps, bldgAirfieldDroneUrl, '#22D3EE', '#38BDF8', 'beacon_sweep', 'ศูนย์ยุทธการ NEO', '50% 34%', 1.34, 'contrast(1.12) saturate(1.2)', 8.4,
  ),
  [BuildingTypeId.IronSiegeCommand]: makeVisual(
    BuildingTypeId.IronSiegeCommand, bldgWarFactoryUrl, '#EF4444', '#F59E0B', 'welding_bay', 'ศูนย์ปืนใหญ่ IRON', '54% 58%', 1.36, 'contrast(1.16) saturate(1.22) hue-rotate(-26deg)', 8.4,
  ),
  [BuildingTypeId.VoidShadowConduit]: makeVisual(
    BuildingTypeId.VoidShadowConduit, bldgLabDefenseUrl, '#A855F7', '#C084FC', 'drone_ring', 'หอคลื่นเงา VOID', '48% 36%', 1.36, 'contrast(1.14) saturate(1.28) hue-rotate(42deg)', 8.2,
  ),
  [BuildingTypeId.TitanAegisSanctum]: makeVisual(
    BuildingTypeId.TitanAegisSanctum, bldgCommandHqUrl, '#22C55E', '#FACC15', 'quantum_dome', 'วิหารควอนตัม TITAN', '50% 36%', 1.34, 'contrast(1.12) saturate(1.22) hue-rotate(18deg)', 8.4,
  ),

  // === 5 Map Control Buildings ===
  [BuildingTypeId.RadarStation]: makeVisual(
    BuildingTypeId.RadarStation, bldgAirfieldDroneUrl, '#38BDF8', '#00F0FF', 'beacon_sweep', 'สถานีเรดาร์', '64% 26%', 1.38, 'contrast(1.1) saturate(1.16)', 8.8,
  ),
  [BuildingTypeId.QuantumScanner]: makeVisual(
    BuildingTypeId.QuantumScanner, bldgLabDefenseUrl, '#C084FC', '#38BDF8', 'mech_scan', 'เครื่องสแกนควอนตัม', '50% 26%', 1.4, 'contrast(1.12) saturate(1.22) hue-rotate(24deg)', 8.4,
  ),
  [BuildingTypeId.SatelliteUplink]: makeVisual(
    BuildingTypeId.SatelliteUplink, bldgCommandHqUrl, '#FACC15', '#38BDF8', 'ion_beam', 'ดาวเทียมเปิดแมพ', '48% 20%', 1.42, 'contrast(1.12) saturate(1.2)', 8.2,
  ),
  [BuildingTypeId.JammingStation]: makeVisual(
    BuildingTypeId.JammingStation, bldgPowerRefineryUrl, '#F97316', '#EF4444', 'drone_ring', 'สถานีรบกวนเรดาร์', '54% 34%', 1.36, 'contrast(1.14) saturate(1.22) hue-rotate(-28deg)', 8.6,
  ),
  [BuildingTypeId.ReconTower]: makeVisual(
    BuildingTypeId.ReconTower, bldgLabDefenseUrl, '#43E68B', '#38BDF8', 'bunker_radar', 'หอคอยลาดตระเวน', '56% 52%', 1.44, 'contrast(1.1) saturate(1.14)', 9.2,
  ),
};
