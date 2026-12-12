import nuclearIconUrl from '../../assets/images/icon_sw_nuclear_1797039658959.jpg';
import nucleusIconUrl from '../../assets/images/icon_sw_nucleus_1797039658263.jpg';
import radarIconUrl from '../../assets/images/icon_sw_radar_1797039659420.jpg';

export type TacticalSuperWeaponId = 'nuclear' | 'nucleus' | 'radar';

export type SuperWeaponButtonState =
  | 'ready'
  | 'cooldown'
  | 'insufficient_energy'
  | 'disabled';

export interface SuperWeaponConfig {
  id: TacticalSuperWeaponId;
  code: string;
  nameTh: string;
  nameEn: string;
  hotkey: string;
  iconUrl: string;
  accentHex: string;
  glowRgba: string;
  cooldownSeconds: number;
  creditCost: number;
  quantumCoreCost: number;
  energyRequirement: number;
  radiusTiles: number;
  durationSeconds: number;
  requiresTargeting: boolean;
  descriptionTh: string;
  descriptionEn: string;
}

export const SUPER_WEAPON_CONFIGS: Record<TacticalSuperWeaponId, SuperWeaponConfig> = {
  nuclear: {
    id: 'nuclear',
    code: 'NUCLEAR',
    nameTh: 'ยิงขีปนาวุธนิวเคลียร์',
    nameEn: 'Nuclear Strike',
    hotkey: 'Z',
    iconUrl: nuclearIconUrl,
    accentHex: '#ff3b30',
    glowRgba: 'rgba(255, 59, 48, 0.58)',
    cooldownSeconds: 420,
    creditCost: 0,
    quantumCoreCost: 90,
    energyRequirement: 0,
    radiusTiles: 10,
    durationSeconds: 18,
    requiresTargeting: true,
    descriptionTh:
      'เลือกพิกัดเป้าหมายพร้อมหน้าต่างยืนยัน เพื่อปล่อยขีปนาวุธนิวเคลียร์ทำลายล้างพื้นที่ขนาดใหญ่',
    descriptionEn:
      'Enter targeting mode with confirmation to launch a devastating ICBM nuclear warhead.',
  },
  nucleus: {
    id: 'nucleus',
    code: 'NUCLEUS',
    nameTh: 'นิวเคลียสโอเวอร์โหลด',
    nameEn: 'Nucleus Overload',
    hotkey: 'X',
    iconUrl: nucleusIconUrl,
    accentHex: '#22d3ee',
    glowRgba: 'rgba(34, 211, 238, 0.58)',
    cooldownSeconds: 330,
    creditCost: 520,
    quantumCoreCost: 30,
    energyRequirement: 10,
    radiusTiles: 24,
    durationSeconds: 16,
    requiresTargeting: false,
    descriptionTh:
      'ชาร์จพลังงานนิวเคลียสให้กองทัพฝ่ายเราทั้งหมด เพิ่มพลังโจมตี +35% และฟื้นฟูโล่พลังงานต่อเนื่อง 16 วินาที',
    descriptionEn:
      'Overcharge all allied units with +35% weapon output and rapid shield regeneration for 16s.',
  },
  radar: {
    id: 'radar',
    code: 'RADAR',
    nameTh: 'เรดาร์สแกนยุทธวิธี',
    nameEn: 'Tactical Radar Scan',
    hotkey: 'C',
    iconUrl: radarIconUrl,
    accentHex: '#34d399',
    glowRgba: 'rgba(52, 211, 153, 0.58)',
    cooldownSeconds: 300,
    creditCost: 320,
    quantumCoreCost: 10,
    energyRequirement: 5,
    radiusTiles: 18,
    durationSeconds: 14,
    requiresTargeting: true,
    descriptionTh:
      'ส่งคลื่นเรดาร์เปิดหมอกสงครามและตรวจจับศัตรูที่พรางตัวในพื้นที่เป้าหมายชั่วคราว 14 วินาที',
    descriptionEn:
      'Emit a tactical radar pulse that temporarily clears Fog of War and detects cloaked units for 14s.',
  },
};

export const SUPER_WEAPON_ORDER: TacticalSuperWeaponId[] = ['nuclear', 'nucleus', 'radar'];

export interface RefineryUpgradeTier {
  level: 1 | 2 | 3;
  nameTh: string;
  nameEn: string;
  creditCost: number;
  hpBonus: number;
  harvestYieldMultiplier: number;
  passiveYieldMultiplier: number;
  summaryTh: string;
}

export const REFINERY_UPGRADE_TIERS: readonly RefineryUpgradeTier[] = [
  {
    level: 1,
    nameTh: 'โรงกลั่นแร่มาตรฐาน (Basic)',
    nameEn: 'Basic Refinery',
    creditCost: 0,
    hpBonus: 0,
    harvestYieldMultiplier: 1.0,
    passiveYieldMultiplier: 1.0,
    summaryTh: 'ระบบกลั่นแร่พื้นฐาน 100% (เก็บแร่ยากและจำกัด)',
  },
  {
    level: 2,
    nameTh: 'โรงกลั่นแร่ขั้นสูง (Advanced)',
    nameEn: 'Advanced Refinery',
    creditCost: 1100,
    hpBonus: 350,
    harvestYieldMultiplier: 1.15,
    passiveYieldMultiplier: 1.2,
    summaryTh: 'เพิ่มรายได้เก็บแร่ +15% · เพิ่มไซโลและปล่องระบายความร้อนคู่ +350 HP',
  },
  {
    level: 3,
    nameTh: 'เมกะโรงกลั่นแร่ (Mega)',
    nameEn: 'Mega Refinery',
    creditCost: 2200,
    hpBonus: 650,
    harvestYieldMultiplier: 1.3,
    passiveYieldMultiplier: 1.4,
    summaryTh: 'เพิ่มรายได้เก็บแร่ +30% · ติดตั้งวงแหวนพลาสมาและแกนพลังงานระดับเมกะ +650 HP',
  },
];
