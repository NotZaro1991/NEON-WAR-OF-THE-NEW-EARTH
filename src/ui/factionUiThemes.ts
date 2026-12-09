import { FactionId } from '../game/data/factions';

export interface FactionHudTheme {
  factionId: FactionId;
  cssClass: string;
  labelTh: string;
  accentHex: string;
  secondaryHex: string;
  surfaceBg: string;
  headerBg: string;
  borderHex: string;
  glowShadow: string;
  resourceStripBg: string;
  dockBg: string;
  badgeStyle: string;
}

/**
 * 4 Distinct Per-Faction RTS HUD Visual Identities (Matching Official Artwork & Architecture):
 *  - NEO CORPS: Sleek Aerospace Hologram Cyan + Royal Gold
 *  - IRON REIGN: Heavy Brutalist Crimson Steel + Molten Forge Amber
 *  - VOID SYNDICATE: Neo-Gothic Obsidian Eclipse + Ultraviolet Neon
 *  - TITAN FEDERATION: Imperial Sandstone-Gold Ziggurat + Emerald Quantum
 */
export const FACTION_HUD_THEMES: Record<FactionId, FactionHudTheme> = {
  [FactionId.NovaAlliance]: {
    factionId: FactionId.NovaAlliance,
    cssClass: 'nw-faction-nova',
    labelTh: 'NEO CORPS · HOLOGRAM HUD',
    accentHex: '#22d3ee',
    secondaryHex: '#facc15',
    surfaceBg: '#091525',
    headerBg: 'linear-gradient(90deg, #071222 0%, #0d2138 50%, #071222 100%)',
    borderHex: 'rgba(34, 211, 238, 0.48)',
    glowShadow: '0 0 18px rgba(34, 211, 238, 0.22)',
    resourceStripBg: '#0d1e33',
    dockBg: 'linear-gradient(180deg, rgba(9, 23, 40, 0.96) 0%, rgba(5, 13, 25, 0.98) 100%)',
    badgeStyle: 'border-cyan-400/60 bg-cyan-500/15 text-cyan-200',
  },
  [FactionId.IronLegion]: {
    factionId: FactionId.IronLegion,
    cssClass: 'nw-faction-iron',
    labelTh: 'IRON REIGN · INDUSTRIAL HUD',
    accentHex: '#ef4444',
    secondaryHex: '#f59e0b',
    surfaceBg: '#190d0e',
    headerBg: 'linear-gradient(90deg, #1a0b0c 0%, #2b1212 50%, #1a0b0c 100%)',
    borderHex: 'rgba(239, 68, 68, 0.52)',
    glowShadow: '0 0 18px rgba(239, 68, 68, 0.24)',
    resourceStripBg: '#241112',
    dockBg: 'linear-gradient(180deg, rgba(34, 15, 16, 0.96) 0%, rgba(19, 8, 9, 0.98) 100%)',
    badgeStyle: 'border-red-500/65 bg-red-500/18 text-amber-200',
  },
  [FactionId.PhantomOrder]: {
    factionId: FactionId.PhantomOrder,
    cssClass: 'nw-faction-void',
    labelTh: 'VOID SYNDICATE · ECLIPSE HUD',
    accentHex: '#a855f7',
    secondaryHex: '#e879f9',
    surfaceBg: '#120a1f',
    headerBg: 'linear-gradient(90deg, #10081c 0%, #211038 50%, #10081c 100%)',
    borderHex: 'rgba(168, 85, 247, 0.52)',
    glowShadow: '0 0 18px rgba(168, 85, 247, 0.26)',
    resourceStripBg: '#1a0e2e',
    dockBg: 'linear-gradient(180deg, rgba(24, 12, 42, 0.96) 0%, rgba(12, 6, 22, 0.98) 100%)',
    badgeStyle: 'border-purple-400/65 bg-purple-500/18 text-fuchsia-200',
  },
  [FactionId.CrystalSyndicate]: {
    factionId: FactionId.CrystalSyndicate,
    cssClass: 'nw-faction-titan',
    labelTh: 'TITAN FEDERATION · IMPERIAL HUD',
    accentHex: '#22c55e',
    secondaryHex: '#facc15',
    surfaceBg: '#0b1912',
    headerBg: 'linear-gradient(90deg, #091710 0%, #132c1d 50%, #091710 100%)',
    borderHex: 'rgba(250, 204, 21, 0.48)',
    glowShadow: '0 0 18px rgba(34, 197, 94, 0.24)',
    resourceStripBg: '#102418',
    dockBg: 'linear-gradient(180deg, rgba(14, 34, 22, 0.96) 0%, rgba(7, 19, 12, 0.98) 100%)',
    badgeStyle: 'border-emerald-400/65 bg-emerald-500/18 text-amber-200',
  },
};
