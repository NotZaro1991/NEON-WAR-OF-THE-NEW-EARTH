import { FactionId } from '../game/data/factions';

export type FactionTechMotif = 'circuit' | 'industrial' | 'hex' | 'conduit';

export interface FactionHudTheme {
  factionId: FactionId;
  cssClass: string;
  labelTh: string;
  techSystemNameTh: string;
  techMotif: FactionTechMotif;
  accentHex: string;
  secondaryHex: string;
  surfaceBg: string;
  headerBg: string;
  borderHex: string;
  glowShadow: string;
  resourceStripBg: string;
  dockBg: string;
  badgeStyle: string;
  /** CSS gradient accent for top-bar & bevel edge highlights */
  railGradient: string;
  /** Faction crest geometric label */
  codeTag: string;
}

/**
 * 4 Distinct Per-Faction AAA High-Tech Battle HUD Visual Themes:
 *  - NEO CORPS: Aerospace Quantum Circuitry (Electric Cyan + Cobalt Steel + Holographic Traces)
 *  - IRON REIGN: Heavy Industrial Molten Armor (Crimson Steel + Forge Amber + Hazard Chevrons)
 *  - VOID SYNDICATE: Ultraviolet Eclipse Hex-Matrix (Obsidian Violet + Neon Magenta + Stealth Lattice)
 *  - TITAN FEDERATION: Imperial Solar Quantum Conduit (Emerald Jade + Royal Gold + Sacred Circuitry)
 */
export const FACTION_HUD_THEMES: Record<FactionId, FactionHudTheme> = {
  [FactionId.NovaAlliance]: {
    factionId: FactionId.NovaAlliance,
    cssClass: 'nw-faction-nova',
    labelTh: 'NEO CORPS · QUANTUM HOLO-GRID',
    techSystemNameTh: 'ระบบวงจรโฮโลแกรมควอนตัม',
    techMotif: 'circuit',
    accentHex: '#22d3ee',
    secondaryHex: '#38bdf8',
    surfaceBg: '#071526',
    headerBg: 'linear-gradient(90deg, #061326 0%, #0d2440 50%, #061326 100%)',
    borderHex: 'rgba(34, 211, 238, 0.62)',
    glowShadow: '0 0 22px rgba(34, 211, 238, 0.28)',
    resourceStripBg: '#0b1e36',
    dockBg: 'linear-gradient(180deg, rgba(10, 26, 46, 0.96) 0%, rgba(5, 13, 25, 0.98) 100%)',
    badgeStyle: 'border-cyan-400/65 bg-cyan-500/18 text-cyan-200',
    railGradient: 'linear-gradient(90deg, #22d3ee 0%, #38bdf8 55%, rgba(56, 189, 248, 0.1) 100%)',
    codeTag: 'NC-HOLO',
  },
  [FactionId.IronLegion]: {
    factionId: FactionId.IronLegion,
    cssClass: 'nw-faction-iron',
    labelTh: 'IRON REIGN · MOLTEN ARMOR-OS',
    techSystemNameTh: 'ระบบเกราะหลอมเหล็กอุตสาหกรรม',
    techMotif: 'industrial',
    accentHex: '#ef4444',
    secondaryHex: '#f59e0b',
    surfaceBg: '#1b0c0d',
    headerBg: 'linear-gradient(90deg, #1d0b0c 0%, #331312 50%, #1d0b0c 100%)',
    borderHex: 'rgba(239, 68, 68, 0.68)',
    glowShadow: '0 0 22px rgba(239, 68, 68, 0.3)',
    resourceStripBg: '#271012',
    dockBg: 'linear-gradient(180deg, rgba(38, 16, 17, 0.96) 0%, rgba(19, 8, 9, 0.98) 100%)',
    badgeStyle: 'border-red-500/70 bg-red-500/20 text-amber-200',
    railGradient: 'linear-gradient(90deg, #ef4444 0%, #f59e0b 55%, rgba(245, 158, 11, 0.1) 100%)',
    codeTag: 'IR-FORGE',
  },
  [FactionId.PhantomOrder]: {
    factionId: FactionId.PhantomOrder,
    cssClass: 'nw-faction-void',
    labelTh: 'VOID SYNDICATE · ECLIPSE HEX-NET',
    techSystemNameTh: 'โครงข่ายหกเหลี่ยมพรางตัวมิติ',
    techMotif: 'hex',
    accentHex: '#a855f7',
    secondaryHex: '#e879f9',
    surfaceBg: '#130922',
    headerBg: 'linear-gradient(90deg, #120721 0%, #261042 50%, #120721 100%)',
    borderHex: 'rgba(168, 85, 247, 0.68)',
    glowShadow: '0 0 24px rgba(168, 85, 247, 0.32)',
    resourceStripBg: '#1e0e35',
    dockBg: 'linear-gradient(180deg, rgba(28, 13, 49, 0.96) 0%, rgba(13, 6, 24, 0.98) 100%)',
    badgeStyle: 'border-purple-400/70 bg-purple-500/20 text-fuchsia-200',
    railGradient: 'linear-gradient(90deg, #a855f7 0%, #e879f9 55%, rgba(232, 121, 249, 0.1) 100%)',
    codeTag: 'VS-HEX',
  },
  [FactionId.CrystalSyndicate]: {
    factionId: FactionId.CrystalSyndicate,
    cssClass: 'nw-faction-titan',
    labelTh: 'TITAN FEDERATION · SOLAR CONDUIT',
    techSystemNameTh: 'ท่อพลังงานสุริยะจักรวรรดิ',
    techMotif: 'conduit',
    accentHex: '#facc15',
    secondaryHex: '#22c55e',
    surfaceBg: '#0a1a12',
    headerBg: 'linear-gradient(90deg, #091a11 0%, #143321 50%, #091a11 100%)',
    borderHex: 'rgba(250, 204, 21, 0.64)',
    glowShadow: '0 0 22px rgba(250, 204, 21, 0.28)',
    resourceStripBg: '#0f2619',
    dockBg: 'linear-gradient(180deg, rgba(14, 36, 23, 0.96) 0%, rgba(7, 19, 12, 0.98) 100%)',
    badgeStyle: 'border-amber-400/70 bg-emerald-500/20 text-amber-200',
    railGradient: 'linear-gradient(90deg, #facc15 0%, #22c55e 55%, rgba(34, 197, 94, 0.1) 100%)',
    codeTag: 'TF-SOLAR',
  },
};
