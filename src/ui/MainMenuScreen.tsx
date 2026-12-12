import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Brain,
  Cpu,
  Crosshair,
  EyeOff,
  Flag,
  Flame,
  Gem,
  Layers,
  LogOut,
  Music,
  Palette,
  Play,
  Power,
  Radio,
  Settings,
  Shield,
  Sparkles,
  Swords,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { MusicPlayerState } from '../game/audio/RtsMusicPlayer';
import { SoundEngine } from '../game/audio/SoundEngine';
import { thaiVoiceEngine } from '../game/audio/ThaiVoiceActingEngine';
import {
  FACTION_LOADING_ASSETS,
  FACTION_LOADING_LIST,
} from '../game/data/factionLoadingAssets';
import { FACTIONS, FactionId } from '../game/data/factions';
import { TEAM_PALETTE } from '../game/data/mapPresets';
import { UNIT_TEMPLATES } from '../game/data/unitTemplates';
import { MatchConfig } from '../game/simulation/types';
import { AnimatedWarBackdrop } from './AnimatedWarBackdrop';

interface MainMenuScreenProps {
  sound: SoundEngine;
  muted: boolean;
  musicMuted: boolean;
  selectedFactionId: FactionId;
  selectedTeamColorIndex: number;
  initialConfig: MatchConfig;
  onSelectFaction: (factionId: FactionId) => void;
  onSelectTeamColorIndex: (colorIndex: number) => void;
  onOpenFactionChronicle: (factionId: FactionId) => void;
  onOpenWorldChronicle: () => void;
  onQuickStartMatch: (factionId: FactionId) => void;
  onOpenCampaign: () => void;
  onOpenSkirmish: () => void;
  onOpenMultiplayer: () => void;
  onOpenTechDatabase: () => void;
  onOpenProfilesAndVoice: () => void;
  onOpenUnitGenerator: () => void;
  onOpenMedals: () => void;
  onOpenAiDashboard: () => void;
  onOpenFactionHall: (factionId: FactionId) => void;
  unlockedMedalCount: number;
  totalMedalCount: number;
  unlockedCollectionCount: number;
  totalCollectionCount: number;
  onOpenSettings: () => void;
  onToggleMute: () => void;
  onToggleMusicMute: () => void;
}

interface FactionVisualIdentity {
  frameClass: string;
  roleLabelTh: string;
  roleIcon: 'neo' | 'iron' | 'void' | 'titan';
  primaryGlow: string;
  borderInactive: string;
  cornerHex: string;
  stats: {
    firepower: number;
    mobility: number;
    tech: number;
    difficulty: number;
    difficultyLabelTh: string;
  };
}

const FACTION_VISUAL_IDENTITY: Record<FactionId, FactionVisualIdentity> = {
  [FactionId.NovaAlliance]: {
    frameClass: 'nw-card-neo',
    roleLabelTh: 'เลเซอร์ · แม่นยำสูง',
    roleIcon: 'neo',
    primaryGlow: 'rgba(56, 189, 248, 0.44)',
    borderInactive: 'rgba(56, 189, 248, 0.3)',
    cornerHex: '#38bdf8',
    stats: {
      firepower: 80,
      mobility: 86,
      tech: 92,
      difficulty: 45,
      difficultyLabelTh: 'ปานกลาง',
    },
  },
  [FactionId.IronLegion]: {
    frameClass: 'nw-card-iron',
    roleLabelTh: 'เกราะหนัก · พลาสมา',
    roleIcon: 'iron',
    primaryGlow: 'rgba(249, 115, 22, 0.46)',
    borderInactive: 'rgba(239, 68, 68, 0.34)',
    cornerHex: '#f97316',
    stats: {
      firepower: 96,
      mobility: 58,
      tech: 72,
      difficulty: 35,
      difficultyLabelTh: 'เข้าใจง่าย',
    },
  },
  [FactionId.PhantomOrder]: {
    frameClass: 'nw-card-void',
    roleLabelTh: 'ลอบเร้น · เงาสุญญากาศ',
    roleIcon: 'void',
    primaryGlow: 'rgba(192, 132, 252, 0.48)',
    borderInactive: 'rgba(168, 85, 247, 0.34)',
    cornerHex: '#e879f9',
    stats: {
      firepower: 84,
      mobility: 95,
      tech: 90,
      difficulty: 85,
      difficultyLabelTh: 'ยุทธวิธีสูง',
    },
  },
  [FactionId.CrystalSyndicate]: {
    frameClass: 'nw-card-titan',
    roleLabelTh: 'คริสตัล · ไททันชั้นสูง',
    roleIcon: 'titan',
    primaryGlow: 'rgba(250, 204, 21, 0.44)',
    borderInactive: 'rgba(250, 204, 21, 0.34)',
    cornerHex: '#facc15',
    stats: {
      firepower: 92,
      mobility: 74,
      tech: 96,
      difficulty: 62,
      difficultyLabelTh: 'ท้าทาย',
    },
  },
};

const SELECTABLE_TEAM_COLORS = TEAM_PALETTE.slice(0, 12);

const EQ_BAR_PHASES = [
  { delay: '0ms', mult: 1.0, minH: '35%' },
  { delay: '140ms', mult: 0.78, minH: '65%' },
  { delay: '280ms', mult: 1.15, minH: '90%' },
  { delay: '90ms', mult: 0.86, minH: '55%' },
  { delay: '210ms', mult: 1.08, minH: '80%' },
  { delay: '320ms', mult: 0.74, minH: '48%' },
  { delay: '170ms', mult: 0.94, minH: '72%' },
];

const AMBIENT_MOTES = [
  { left: '14%', top: '22%', size: 3, dur: '8.5s', delay: '0s' },
  { left: '34%', top: '76%', size: 2.5, dur: '11s', delay: '1.2s' },
  { left: '52%', top: '16%', size: 3.5, dur: '9.5s', delay: '0.6s' },
  { left: '68%', top: '82%', size: 2.5, dur: '10.2s', delay: '2.1s' },
  { left: '84%', top: '28%', size: 3, dur: '8.8s', delay: '1.6s' },
  { left: '91%', top: '64%', size: 2, dur: '12s', delay: '0.9s' },
];

function renderFactionRoleIcon(icon: FactionVisualIdentity['roleIcon'], color: string) {
  switch (icon) {
    case 'neo':
      return <Crosshair className="h-3.5 w-3.5 shrink-0" style={{ color }} />;
    case 'iron':
      return <Flame className="h-3.5 w-3.5 shrink-0" style={{ color }} />;
    case 'void':
      return <EyeOff className="h-3.5 w-3.5 shrink-0" style={{ color }} />;
    case 'titan':
      return <Gem className="h-3.5 w-3.5 shrink-0" style={{ color }} />;
  }
}

export const MainMenuScreen: React.FC<MainMenuScreenProps> = ({
  sound,
  muted,
  musicMuted,
  selectedFactionId,
  selectedTeamColorIndex,
  initialConfig,
  onSelectFaction,
  onSelectTeamColorIndex,
  onOpenFactionChronicle,
  onOpenWorldChronicle,
  onQuickStartMatch,
  onOpenCampaign,
  onOpenSkirmish,
  onOpenMultiplayer,
  onOpenTechDatabase,
  onOpenProfilesAndVoice,
  onOpenUnitGenerator,
  onOpenMedals,
  onOpenAiDashboard,
  onOpenFactionHall,
  unlockedMedalCount,
  totalMedalCount,
  unlockedCollectionCount,
  totalCollectionCount,
  onOpenSettings,
  onToggleMute,
  onToggleMusicMute,
}) => {
  const [musicState, setMusicState] = useState<MusicPlayerState>(() => ({
    currentTrack: sound.getCurrentMusicTrack(),
    currentIndex: 0,
    playlistCount: sound.getMusicTrackCount(),
    isRunning: false,
    musicMuted: sound.isMusicMuted(),
  }));
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const [standbyMode, setStandbyMode] = useState(false);

  useEffect(() => {
    return sound.subscribeMusic((st) => setMusicState(st));
  }, [sound]);

  const activeHero = FACTION_LOADING_ASSETS[selectedFactionId];
  const activeFaction = FACTIONS[selectedFactionId];
  const activeIdentity = FACTION_VISUAL_IDENTITY[selectedFactionId];
  const featuredSigUnit = UNIT_TEMPLATES[activeHero.signatureUnits[0].unitId];
  const activeTeamColor =
    TEAM_PALETTE[
      ((selectedTeamColorIndex % TEAM_PALETTE.length) + TEAM_PALETTE.length) %
        TEAM_PALETTE.length
    ];

  const handleSelectFactionCard = (fId: FactionId) => {
    sound.unlockAndStartMusic();
    sound.playSelect();
    onSelectFaction(fId);
  };

  const handlePickTeamColor = (idx: number) => {
    sound.unlockAndStartMusic();
    sound.playUiTab();
    onSelectTeamColorIndex(idx);
  };

  const handleGenerateWarTrack = () => {
    sound.generateNewWarMusicTrack();
    sound.playReadyChime();
  };

  const handleConfirmExit = () => {
    sound.playUiModalClose();
    sound.setMusicMuted(true);
    setShowExitConfirm(false);
    setStandbyMode(true);
  };

  const handleResumeCommand = () => {
    sound.setMusicMuted(false);
    sound.unlockAndStartMusic();
    sound.playReadyChime();
    setStandbyMode(false);
  };

  const effectiveMusicMuted = muted || musicMuted || musicState.musicMuted;
  const beatSeconds = Math.max(0.32, Math.min(1.2, 60 / Math.max(70, musicState.currentTrack.bpm || 128)));

  if (standbyMode) {
    return (
      <div className="relative flex h-[100dvh] w-screen flex-col items-center justify-center overflow-hidden bg-[#040810] text-slate-100 select-none">
        <div className="nw-command-frame nw-chamfer nw-modal-enter max-w-md p-8 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center border border-sky-400/50 bg-[#0b182a] text-sky-300">
            <Power className="h-7 w-7" />
          </div>
          <div className="mt-4 font-mono text-xs font-semibold tracking-[0.24em] text-sky-400 uppercase">
            COMMAND TERMINAL STANDBY
          </div>
          <h1
            className="nw-neon-title-wrap mt-1 font-display text-2xl font-bold tracking-[0.08em]"
            style={{ '--nw-neon-accent': activeTeamColor.hex } as React.CSSProperties}
          >
            <span className="nw-neon-title-main">NEON WAR</span>{' '}
            <span className="nw-neon-title-sub">OF THE NEW EARTH</span>
            <span className="nw-neon-rail block" aria-hidden="true" />
          </h1>
          <p className="mt-2 text-sm text-slate-300">
            ระบบบัญชาการเข้าสู่โหมดพักการรบและปิดเสียงเพลงแล้ว คุณสามารถกลับเข้าสู่ศูนย์บัญชาการได้ทุกเมื่อ
          </p>
          <button
            type="button"
            onClick={handleResumeCommand}
            className="nw-chamfer-sm mt-6 inline-flex cursor-pointer items-center gap-2 bg-sky-400 px-6 py-3 font-display text-sm font-bold tracking-wider text-slate-950 uppercase transition-colors hover:bg-sky-300"
          >
            <Play className="h-4 w-4 fill-current" />
            กลับเข้าสู่ศูนย์บัญชาการ
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex h-[100dvh] w-screen flex-col overflow-hidden bg-[#040811] text-slate-100 select-none">
      {/* Layer 1: Live Three.js Animated 3D Battlefield Background */}
      <AnimatedWarBackdrop accentHex={activeTeamColor.hex} />

      {/* Layer 2: Holographic Strategic Planetary Map, Tactical Coordinate Grid, Radar Rings & Ambient Motes */}
      <div className="pointer-events-none fixed inset-0 z-[2] overflow-hidden" aria-hidden="true">
        {/* Subtle depth vignette & strategic grid */}
        <div
          className="absolute inset-0 nw-holo-grid opacity-75"
          style={{
            maskImage: 'radial-gradient(ellipse 80% 75% at 62% 48%, rgba(0,0,0,0.85), transparent 100%)',
            WebkitMaskImage:
              'radial-gradient(ellipse 80% 75% at 62% 48%, rgba(0,0,0,0.85), transparent 100%)',
          }}
        />

        {/* Ambient radial depth halo aligned with selected faction color */}
        <div
          className="absolute -right-24 top-1/2 h-[640px] w-[640px] -translate-y-1/2 rounded-full opacity-22 transition-colors duration-500"
          style={{
            background: `radial-gradient(circle, ${activeHero.accentHex}55 0%, ${activeTeamColor.hex}18 42%, transparent 72%)`,
          }}
        />

        {/* Holographic Planetary Wireframe + Polar Radar Overlay */}
        <svg
          viewBox="0 0 1440 900"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 h-full w-full opacity-40"
        >
          <defs>
            <linearGradient id="nw-hud-line" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={activeTeamColor.hex} stopOpacity="0.45" />
              <stop offset="50%" stopColor={activeHero.accentHex} stopOpacity="0.22" />
              <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.06" />
            </linearGradient>
            <linearGradient id="nw-radar-wedge" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={activeTeamColor.hex} stopOpacity="0.24" />
              <stop offset="100%" stopColor={activeTeamColor.hex} stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Faint planetary wireframe sphere in upper-right tactical field */}
          <g transform="translate(1060 440)" stroke={activeTeamColor.hex} strokeOpacity="0.16" fill="none">
            <circle r="330" strokeWidth="1" strokeDasharray="4 6" />
            <circle r="245" strokeWidth="0.9" />
            <circle r="155" strokeWidth="0.8" strokeDasharray="2 5" />
            <ellipse rx="330" ry="118" strokeWidth="0.8" transform="rotate(-14)" />
            <ellipse rx="245" ry="74" strokeWidth="0.7" transform="rotate(-14)" />
            <ellipse rx="115" ry="330" strokeWidth="0.7" transform="rotate(-14)" />
            <line x1="-360" y1="0" x2="360" y2="0" strokeWidth="0.7" strokeOpacity="0.14" />
            <line x1="0" y1="-360" x2="0" y2="360" strokeWidth="0.7" strokeOpacity="0.14" />
            {/* Rotating subtle radar sweep */}
            <g className="nw-radar-sweep">
              <path d="M 0 0 L 245 0 A 245 245 0 0 1 196 146 Z" fill="url(#nw-radar-wedge)" stroke="none" />
              <line x1="0" y1="0" x2="245" y2="0" stroke={activeTeamColor.hex} strokeOpacity="0.45" strokeWidth="1.2" />
            </g>
          </g>

          {/* Subtle HUD Leader Lines connecting Left Console -> Commander Stage -> Footer */}
          <path
            d="M 358 188 L 404 188 L 424 168 L 1390 168"
            fill="none"
            stroke="url(#nw-hud-line)"
            strokeWidth="1"
          />
          <circle cx="358" cy="188" r="2.5" fill={activeTeamColor.hex} fillOpacity="0.7" />
          <path
            d="M 358 688 L 398 688 L 418 712 L 1390 712"
            fill="none"
            stroke="url(#nw-hud-line)"
            strokeWidth="1"
          />
          <circle cx="358" cy="688" r="2.5" fill={activeHero.accentHex} fillOpacity="0.7" />
        </svg>

        {/* Slow-drifting atmospheric light motes */}
        {AMBIENT_MOTES.map((m, idx) => (
          <span
            key={idx}
            className="nw-mote-drift absolute rounded-full"
            style={
              {
                left: m.left,
                top: m.top,
                width: `${m.size}px`,
                height: `${m.size}px`,
                backgroundColor: idx % 2 === 0 ? activeTeamColor.hex : activeHero.accentHex,
                boxShadow: `0 0 8px ${idx % 2 === 0 ? activeTeamColor.hex : activeHero.accentHex}`,
                '--mote-dur': m.dur,
                animationDelay: m.delay,
              } as React.CSSProperties
            }
          />
        ))}
      </div>

      {/* Layer 3: Main Command Console Interface */}
      <div className="relative z-10 mx-auto flex min-h-0 w-full max-w-[1680px] flex-1 flex-col justify-between px-4 py-3 sm:px-6 sm:py-3.5">
        {/* Top Command Header */}
        <header className="relative flex flex-wrap items-center justify-between gap-3 border-b border-sky-400/25 pb-2.5">
          <div className="flex items-center gap-3.5">
            <div
              className="nw-chamfer-sm hidden h-12 w-1.5 shrink-0 sm:block"
              style={{
                background: `linear-gradient(180deg, ${activeTeamColor.hex}, ${activeHero.accentHex})`,
                boxShadow: `0 0 14px ${activeTeamColor.hex}88`,
              }}
            />
            <div>
              <div className="flex flex-wrap items-center gap-2 font-mono text-xs font-bold tracking-[0.22em] text-sky-400 uppercase sm:text-[13px]">
                <span>STRATEGIC COMMAND CENTER</span>
                <span className="text-slate-500">·</span>
                <span style={{ color: activeTeamColor.hex }}>4-FACTION TOTAL WAR 2097</span>
              </div>
              <h1
                className="nw-neon-title-wrap mt-0.5 font-display text-2xl font-bold tracking-[0.09em] sm:text-4xl"
                style={{ '--nw-neon-accent': activeTeamColor.hex } as React.CSSProperties}
              >
                <span className="nw-neon-title-main">NEON WAR</span>{' '}
                <span className="nw-neon-title-sub">OF THE NEW EARTH</span>
                <span className="nw-neon-rail block" aria-hidden="true" />
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onMouseEnter={() => sound.playUiHover()}
              onClick={() => {
                sound.unlockAndStartMusic();
                sound.playUiModalOpen();
                onOpenWorldChronicle();
              }}
              className="nw-chamfer-sm flex cursor-pointer items-center gap-1.5 border border-sky-400/70 bg-sky-400/15 px-3 py-1.5 font-mono text-sm font-bold whitespace-nowrap shrink-0 text-sky-200 transition-colors hover:bg-sky-400/25"
            >
              <BookOpen className="h-4 w-4 text-sky-300" />
              พงศาวดารโลก 4089
            </button>

            <button
              type="button"
              onMouseEnter={() => sound.playUiHover()}
              onClick={onToggleMute}
              className={`nw-btn flex cursor-pointer items-center gap-1.5 px-3 py-1.5 font-mono text-sm font-bold whitespace-nowrap shrink-0 ${
                muted ? 'border-rose-500/75 text-rose-300' : 'text-slate-100'
              }`}
            >
              {muted ? (
                <VolumeX className="h-4 w-4 text-rose-400" />
              ) : (
                <Volume2 className="h-4 w-4 text-emerald-400" />
              )}
              {muted ? 'เปิดเสียงทั้งหมด' : 'ปิดเสียง'}
            </button>

            <button
              type="button"
              onMouseEnter={() => sound.playUiHover()}
              onClick={onToggleMusicMute}
              className={`nw-btn flex cursor-pointer items-center gap-1.5 px-3 py-1.5 font-mono text-sm font-bold whitespace-nowrap shrink-0 ${
                effectiveMusicMuted ? 'border-amber-500/70 text-amber-300' : 'text-cyan-300'
              }`}
            >
              <Music className="h-4 w-4" />
              {effectiveMusicMuted ? 'เปิดเพลง' : 'ปิดเพลง'}
            </button>

            <button
              type="button"
              onMouseEnter={() => sound.playUiHover()}
              onClick={handleGenerateWarTrack}
              className="nw-chamfer-sm flex cursor-pointer items-center gap-1.5 border border-amber-400/65 bg-amber-400/15 px-3 py-1.5 font-mono text-sm font-bold whitespace-nowrap shrink-0 text-amber-300 transition-colors hover:bg-amber-400/25"
            >
              <Sparkles className="h-4 w-4" />
              เจนเพลงสงครามใหม่
            </button>
          </div>
        </header>

        {/* Center Command Stage: Left Console + Right 4 Faction Showcase */}
        <div className="my-auto grid min-h-0 flex-1 grid-cols-1 gap-4 py-2.5 lg:grid-cols-12 lg:items-center">
          {/* Left Column: Primary Deploy CTA + Crisp Command Navigation + Faction Mini Stats & Color Swatch */}
          <nav
            aria-label="เมนูหลักศูนย์บัญชาการ"
            className="flex min-h-0 flex-col gap-2 lg:col-span-4 xl:col-span-3"
          >
            {/* Priority 1: Elevated Primary Deploy CTA with Pulse Edge & Separated DEPLOY Plate */}
            <button
              type="button"
              onMouseEnter={() => sound.playUiHover()}
              onClick={() => {
                sound.unlockAndStartMusic();
                sound.playReadyChime();
                onQuickStartMatch(selectedFactionId);
              }}
              className="nw-chamfer nw-deploy-pulse group relative flex cursor-pointer items-stretch overflow-hidden border-2 border-emerald-400/90 bg-gradient-to-r from-[#092b1f] via-[#0e4834] to-[#08261c] text-left text-white transition-transform duration-150 hover:scale-[1.012] active:scale-[0.99]"
            >
              {/* Subtle top specular rim */}
              <span
                className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-emerald-300/90 to-transparent"
                aria-hidden="true"
              />
              <div className="flex min-w-0 flex-1 items-center gap-3 px-3.5 py-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center border border-emerald-300/70 bg-emerald-400/20 text-emerald-200 shadow-[inset_0_0_12px_rgba(52,211,153,0.3)] transition-transform duration-200 group-hover:scale-105">
                  <Play className="h-5 w-5 fill-current" />
                </div>
                <div className="min-w-0">
                  <div className="truncate font-display text-[17px] leading-tight font-bold tracking-wide text-white">
                    เข้าสู่สมรภูมิ {activeHero.callsignEn}
                  </div>
                  <div className="mt-0.5 flex items-center gap-1.5 font-mono text-xs font-semibold text-emerald-100/90">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full border border-white/60"
                      style={{
                        backgroundColor: activeTeamColor.hex,
                        boxShadow: `0 0 6px ${activeTeamColor.hex}`,
                      }}
                    />
                    <span className="truncate">
                      {initialConfig.teamCount} ทีม · สี{activeTeamColor.colorNameTh}
                    </span>
                  </div>
                </div>
              </div>
              {/* Separated high-contrast DEPLOY action block */}
              <div className="flex shrink-0 flex-col items-center justify-center border-l border-emerald-300/40 bg-emerald-400/20 px-3.5 transition-colors group-hover:bg-emerald-400/35">
                <span className="font-display text-xs font-extrabold tracking-[0.18em] text-emerald-200">
                  DEPLOY
                </span>
                <ArrowRight className="mt-0.5 h-4 w-4 text-emerald-200 transition-transform duration-150 group-hover:translate-x-1" />
              </div>
            </button>

            {/* Command Navigation Stack with Uniform Crisp Icon Wells */}
            <div className="nw-command-frame nw-chamfer p-2.5">
              <div className="mb-1.5 flex items-center justify-between border-b border-sky-400/15 px-1 pb-1 font-mono text-[11px] font-bold tracking-[0.2em] text-sky-400 uppercase">
                <span>COMMAND NAVIGATION</span>
                <span className="text-slate-400 tabular-nums">9 MODULES</span>
              </div>

              <div className="grid grid-cols-1 gap-1">
                <MenuCommandButton
                  icon={<Shield className="h-3.5 w-3.5 text-amber-300" />}
                  title="Faction Hall · หอเกียรติยศและพิพิธภัณฑ์ 3D"
                  tag={`${unlockedCollectionCount}/${totalCollectionCount}`}
                  highlightHex={activeHero.accentHex}
                  onHover={() => sound.playUiHover()}
                  onClick={() => {
                    sound.unlockAndStartMusic();
                    sound.playUiModalOpen();
                    onOpenFactionHall(selectedFactionId);
                  }}
                />
                <MenuCommandButton
                  icon={<Flag className="h-3.5 w-3.5 text-amber-300" />}
                  title="Campaign · ภารกิจเนื้อเรื่อง"
                  tag="4 บท"
                  onHover={() => sound.playUiHover()}
                  onClick={() => {
                    sound.unlockAndStartMusic();
                    sound.playUiModalOpen();
                    onOpenCampaign();
                  }}
                />
                <MenuCommandButton
                  icon={<Crosshair className="h-3.5 w-3.5 text-cyan-300" />}
                  title="Skirmish · สมรภูมิอิสระ"
                  tag="16 ทีม"
                  onHover={() => sound.playUiHover()}
                  onClick={() => {
                    sound.unlockAndStartMusic();
                    sound.playUiModalOpen();
                    onOpenSkirmish();
                  }}
                />
                <MenuCommandButton
                  icon={<Radio className="h-3.5 w-3.5 text-sky-300" />}
                  title="Multiplayer · ห้องยุทธการ"
                  tag="ฝั่ง 1–5"
                  highlightHex="#38bdf8"
                  onHover={() => sound.playUiHover()}
                  onClick={() => {
                    sound.unlockAndStartMusic();
                    sound.playUiModalOpen();
                    onOpenMultiplayer();
                  }}
                />
                <MenuCommandButton
                  icon={<BookOpen className="h-3.5 w-3.5 text-amber-300" />}
                  title="Faction Selection · ประวัติ & ยูนิตเด่น"
                  tag={activeHero.callsignEn}
                  highlightHex={activeHero.accentHex}
                  onHover={() => sound.playUiHover()}
                  onClick={() => {
                    sound.unlockAndStartMusic();
                    sound.playUiModalOpen();
                    onOpenFactionChronicle(selectedFactionId);
                  }}
                />
                <MenuCommandButton
                  icon={<Swords className="h-3.5 w-3.5 text-emerald-300" />}
                  title="Army Management · คลังโปรไฟล์ยูนิต"
                  tag="120 ยูนิต"
                  onHover={() => sound.playUiHover()}
                  onClick={() => {
                    sound.unlockAndStartMusic();
                    sound.playUiModalOpen();
                    onOpenProfilesAndVoice();
                  }}
                />
                <MenuCommandButton
                  icon={<Cpu className="h-3.5 w-3.5 text-cyan-300" />}
                  title="Technology Database · ผังวิจัยเทคโนโลยี"
                  tag="29 สาย"
                  onHover={() => sound.playUiHover()}
                  onClick={() => {
                    sound.unlockAndStartMusic();
                    sound.playUiModalOpen();
                    onOpenTechDatabase();
                  }}
                />
                <MenuCommandButton
                  icon={<Trophy className="h-3.5 w-3.5 text-amber-300" />}
                  title="Honor & 50 Medals · ทำเนียบ 50 เหรียญตรา"
                  tag={`${unlockedMedalCount}/${totalMedalCount}`}
                  onHover={() => sound.playUiHover()}
                  onClick={() => {
                    sound.unlockAndStartMusic();
                    sound.playUiModalOpen();
                    onOpenMedals();
                  }}
                />
                <MenuCommandButton
                  icon={<Brain className="h-3.5 w-3.5 text-cyan-300" />}
                  title="Hybrid Supreme AI · ศูนย์บัญชาการ AI"
                  tag="6 ระดับ"
                  onHover={() => sound.playUiHover()}
                  onClick={() => {
                    sound.unlockAndStartMusic();
                    sound.playUiModalOpen();
                    onOpenAiDashboard();
                  }}
                />
                <div className="grid grid-cols-3 gap-1.5 pt-1">
                  <button
                    type="button"
                    onMouseEnter={() => sound.playUiHover()}
                    onClick={() => {
                      sound.unlockAndStartMusic();
                      sound.playUiModalOpen();
                      onOpenUnitGenerator();
                    }}
                    className="nw-btn flex cursor-pointer items-center justify-center gap-1.5 px-2 py-2 font-mono text-xs font-bold text-sky-200 whitespace-nowrap"
                  >
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center border border-sky-400/35 bg-sky-500/15">
                      <Layers className="h-3.5 w-3.5 text-sky-300" />
                    </span>
                    3D สตูดิโอ
                  </button>
                  <button
                    type="button"
                    onMouseEnter={() => sound.playUiHover()}
                    onClick={() => {
                      sound.unlockAndStartMusic();
                      sound.playUiModalOpen();
                      onOpenSettings();
                    }}
                    className="nw-btn flex cursor-pointer items-center justify-center gap-1.5 px-2 py-2 font-mono text-xs font-bold text-slate-100 whitespace-nowrap"
                  >
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center border border-cyan-400/35 bg-cyan-500/15">
                      <Settings className="h-3.5 w-3.5 text-cyan-300" />
                    </span>
                    Settings
                  </button>
                  <button
                    type="button"
                    onMouseEnter={() => sound.playUiHover()}
                    onClick={() => {
                      sound.playUiTab();
                      setShowExitConfirm(true);
                    }}
                    className="nw-btn flex cursor-pointer items-center justify-center gap-1.5 border-rose-500/40 px-2 py-2 font-mono text-xs font-bold text-rose-300 hover:border-rose-400 whitespace-nowrap"
                  >
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center border border-rose-400/35 bg-rose-500/15">
                      <LogOut className="h-3.5 w-3.5 text-rose-300" />
                    </span>
                    Exit
                  </button>
                </div>
              </div>
            </div>

            {/* Active Faction Summary + 4 Mini Stat Bars + Team Color Swatch Selector */}
            <div
              className="nw-command-frame nw-chamfer-sm p-3"
              style={{ borderColor: `${activeHero.accentHex}55` }}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    className="flex h-6 w-6 shrink-0 items-center justify-center border"
                    style={{
                      borderColor: `${activeHero.accentHex}70`,
                      backgroundColor: `${activeHero.accentHex}18`,
                    }}
                  >
                    <Shield className="h-3.5 w-3.5" style={{ color: activeHero.accentHex }} />
                  </span>
                  <span className="truncate font-display text-[15px] font-bold text-white">
                    {activeFaction.name}
                  </span>
                </div>
                <span
                  className="shrink-0 font-mono text-xs font-bold whitespace-nowrap"
                  style={{ color: activeHero.accentHex }}
                >
                  {activeHero.callsignEn}
                </span>
              </div>

              <div className="mt-1 flex items-center justify-between gap-2 text-xs text-slate-300">
                <span className="truncate">
                  ยูนิตเด่น: <strong className="text-white">{featuredSigUnit?.name ?? activeFaction.apexUnitName}</strong>
                </span>
                <span className="shrink-0 font-mono text-[11px] text-slate-400">
                  {activeIdentity.roleLabelTh}
                </span>
              </div>

              {/* Priority 1: 4 Tactical Mini Stat Bars */}
              <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1.5 border-y border-white/10 py-2">
                <FactionMiniStatBar
                  label="พลังโจมตี"
                  value={activeIdentity.stats.firepower}
                  colorHex={activeHero.accentHex}
                />
                <FactionMiniStatBar
                  label="ความเร็ว / คล่องตัว"
                  value={activeIdentity.stats.mobility}
                  colorHex="#38bdf8"
                />
                <FactionMiniStatBar
                  label="เทคโนโลยี"
                  value={activeIdentity.stats.tech}
                  colorHex="#34d399"
                />
                <FactionMiniStatBar
                  label="ความยากในการเล่น"
                  value={activeIdentity.stats.difficulty}
                  valueText={activeIdentity.stats.difficultyLabelTh}
                  colorHex="#f59e0b"
                />
              </div>

              <div className="mt-1.5 flex items-center justify-between gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    sound.playUiModalOpen();
                    onOpenFactionChronicle(selectedFactionId);
                  }}
                  className="cursor-pointer font-mono font-bold text-cyan-300 hover:underline"
                >
                  อ่านประวัติฝ่ายเต็ม →
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sound.playUiModalOpen();
                    onOpenWorldChronicle();
                  }}
                  className="cursor-pointer font-mono font-bold text-amber-300 hover:underline"
                >
                  พงศาวดารโลก 4089 →
                </button>
              </div>

              {/* Team Color Theme with Live Circular Color Swatch */}
              <div className="mt-2 border-t border-white/10 pt-2">
                <div className="mb-1.5 flex items-center justify-between font-mono text-xs">
                  <span className="flex items-center gap-1.5 font-bold text-sky-300">
                    <Palette className="h-3.5 w-3.5" />
                    สีทีมประจำกองทัพ
                  </span>
                  <span
                    className="flex items-center gap-1.5 font-bold"
                    style={{ color: activeTeamColor.hex }}
                  >
                    <span
                      className="inline-block h-3 w-3 rounded-full border border-white/80"
                      style={{
                        backgroundColor: activeTeamColor.hex,
                        boxShadow: `0 0 8px ${activeTeamColor.hex}`,
                      }}
                    />
                    {activeTeamColor.colorNameTh}
                  </span>
                </div>
                <div className="grid grid-cols-12 gap-1">
                  {SELECTABLE_TEAM_COLORS.map((swatch, idx) => {
                    const isPicked = selectedTeamColorIndex === idx;
                    return (
                      <button
                        key={swatch.hex}
                        type="button"
                        onClick={() => handlePickTeamColor(idx)}
                        title={`สีทีม: ${swatch.colorNameTh}`}
                        aria-label={`เลือกสีทีม ${swatch.colorNameTh}`}
                        className={`h-4 w-full cursor-pointer border transition-transform ${
                          isPicked
                            ? 'scale-110 border-white ring-1 ring-white/80'
                            : 'border-black/60 opacity-82 hover:scale-105 hover:opacity-100'
                        }`}
                        style={{
                          backgroundColor: swatch.hex,
                          boxShadow: isPicked ? `0 0 10px ${swatch.hex}` : undefined,
                        }}
                      />
                    );
                  })}
                </div>
              </div>
            </div>
          </nav>

          {/* Right Column: 4 Distinctly Framed Faction Commander Cards */}
          <div className="flex min-h-0 flex-col lg:col-span-8 xl:col-span-9">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <span className="text-base font-bold tracking-wide text-slate-100">
                เลือกกองกำลังของคุณ — คลิกที่การ์ดผู้บัญชาการเพื่อเข้าประจำการ
              </span>
              <span className="font-mono text-xs font-bold tracking-[0.2em] text-amber-300 uppercase sm:text-sm">
                FACTION SELECTION · 4 COMMANDERS
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {FACTION_LOADING_LIST.map((hero) => {
                const isSelected = hero.factionId === selectedFactionId;
                const identity = FACTION_VISUAL_IDENTITY[hero.factionId];
                const frameColor = isSelected ? hero.accentHex : identity.borderInactive;

                return (
                  <div
                    key={hero.factionId}
                    role="button"
                    tabIndex={0}
                    onMouseEnter={() => sound.playUiHover()}
                    onClick={() => handleSelectFactionCard(hero.factionId)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleSelectFactionCard(hero.factionId);
                      }
                    }}
                    className={`${identity.frameClass} group relative flex h-[340px] w-full cursor-pointer flex-col justify-end overflow-hidden text-left transition-all duration-200 sm:h-[430px] lg:h-[64vh] lg:min-h-[465px] lg:max-h-[650px] ${
                      isSelected
                        ? 'z-10 scale-[1.022] opacity-100'
                        : 'opacity-82 hover:scale-[1.008] hover:opacity-100'
                    }`}
                    style={{
                      background: hero.fallbackGradient,
                      border: `${isSelected ? 2.5 : 1.5}px solid ${frameColor}`,
                      boxShadow: isSelected
                        ? `0 0 36px ${identity.primaryGlow}, inset 0 0 24px ${identity.primaryGlow}`
                        : `0 10px 26px rgba(0, 0, 0, 0.55)`,
                    }}
                  >
                    <img
                      src={hero.portraitSrc}
                      alt={`${hero.callsignEn} - ${hero.factionNameTh}`}
                      referrerPolicy="no-referrer"
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      style={{ objectPosition: hero.imageObjectPosition }}
                    />

                    {/* Contrast Scrim */}
                    <div
                      className="absolute inset-0"
                      style={{
                        background:
                          'linear-gradient(180deg, rgba(5,10,18,0.16) 0%, rgba(5,10,18,0.18) 48%, rgba(5,10,18,0.96) 100%)',
                      }}
                    />

                    {/* Faction-Specific Decorative Architectural Frame Accents */}
                    <FactionCardFrameDecor
                      factionId={hero.factionId}
                      accentHex={hero.accentHex}
                      isSelected={isSelected}
                    />

                    {/* Top Active / Specialty Strip */}
                    {isSelected ? (
                      <div
                        className="absolute inset-x-0 top-0 z-10 flex items-center justify-between px-3 py-1.5 font-mono text-[11px] font-extrabold tracking-wider text-slate-950"
                        style={{
                          background: `linear-gradient(90deg, ${hero.accentHex}, ${activeTeamColor.hex})`,
                        }}
                      >
                        <span>ACTIVE COMMAND</span>
                        <span className="flex items-center gap-1">
                          <span
                            className="inline-block h-2.5 w-2.5 rounded-full border border-slate-950/60"
                            style={{ backgroundColor: activeTeamColor.hex }}
                          />
                          {activeTeamColor.colorNameTh}
                        </span>
                      </div>
                    ) : (
                      <div className="absolute top-2.5 right-2.5 z-10 flex items-center gap-1 border border-white/15 bg-[#050a14]/78 px-2 py-0.5 font-mono text-[10px] font-bold text-slate-200">
                        {renderFactionRoleIcon(identity.roleIcon, identity.cornerHex)}
                        <span>{identity.roleLabelTh}</span>
                      </div>
                    )}

                    {/* Bottom Commander Info & Actions */}
                    <div className="relative z-10 mt-auto p-3.5 sm:p-4">
                      <div className="flex items-center justify-between gap-2">
                        <div
                          className="font-display text-base font-bold tracking-[0.2em]"
                          style={{ color: hero.accentHex }}
                        >
                          {hero.callsignEn}
                        </div>
                        {isSelected && (
                          <div className="flex items-center gap-1 font-mono text-[11px] font-bold text-slate-200">
                            {renderFactionRoleIcon(identity.roleIcon, hero.accentHex)}
                            <span>{identity.roleLabelTh}</span>
                          </div>
                        )}
                      </div>
                      <div className="mt-0.5 font-display text-xl font-bold leading-tight text-white sm:text-2xl">
                        {hero.factionNameTh}
                      </div>
                      <div className="mt-1 truncate text-sm font-semibold text-slate-200">
                        {hero.commanderNameTh}
                      </div>

                      <div
                        className="mt-2.5 flex items-center justify-between gap-2 border-t border-white/15 pt-2"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            sound.unlockAndStartMusic();
                            thaiVoiceEngine.testVoice(hero.factionId, 'infantry', 'unit_selected');
                          }}
                          className="flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xs border border-sky-400/50 bg-[#0b192c]/90 px-2.5 py-1 text-xs font-bold text-sky-200 transition-colors hover:border-cyan-300 hover:bg-[#132944] hover:text-white"
                        >
                          <Volume2 className="h-3.5 w-3.5 shrink-0 text-cyan-300" />
                          ทดลองเสียงพูด
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onSelectFaction(hero.factionId);
                            onOpenFactionChronicle(hero.factionId);
                          }}
                          className="cursor-pointer font-mono text-sm font-bold text-amber-300 hover:underline whitespace-nowrap"
                        >
                          ประวัติ →
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Bottom War Soundtrack Deck with Live BPM Audio Visualizer + Team Color Swatch */}
        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-sky-400/20 pt-2">
          <div className="flex min-w-0 items-center gap-3">
            <div className="nw-chamfer-sm flex h-9 w-9 shrink-0 items-center justify-center border border-amber-400/45 bg-[#0e1a2b] text-amber-300">
              <Music className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 font-mono text-xs font-bold tracking-wider text-amber-300">
                <span>
                  {effectiveMusicMuted
                    ? 'เพลงสงครามถูกปิดเสียงชั่วคราว'
                    : `ซาวด์แทร็กสงคราม (${musicState.playlistCount} แทร็ก)`}
                </span>
                <span className="text-slate-400 tabular-nums">
                  · {musicState.currentTrack.bpm} BPM
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <div className="truncate text-sm font-bold text-white">
                  {musicState.currentTrack.title}
                </div>
                {/* Priority 2: BPM-Synchronized Live Audio Waveform Bars */}
                <div
                  className="flex h-4 items-end gap-[2.5px] shrink-0"
                  aria-label="แถบคลื่นเสียงดนตรีประกอบ"
                >
                  {EQ_BAR_PHASES.map((bar, i) => (
                    <span
                      key={i}
                      className={effectiveMusicMuted ? 'w-[3px] rounded-xs opacity-35' : 'nw-eq-bar w-[3px] rounded-xs'}
                      style={
                        {
                          height: effectiveMusicMuted ? '3px' : bar.minH,
                          backgroundColor: i % 2 === 0 ? activeTeamColor.hex : '#f59e0b',
                          '--eq-dur': `${(beatSeconds * bar.mult).toFixed(2)}s`,
                          animationDelay: bar.delay,
                        } as React.CSSProperties
                      }
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2.5 font-mono text-sm font-semibold text-slate-200">
            <span className="flex items-center gap-1.5">
              <span
                className="inline-block h-3.5 w-3.5 rounded-full border border-white/75"
                style={{
                  backgroundColor: activeTeamColor.hex,
                  boxShadow: `0 0 8px ${activeTeamColor.hex}`,
                }}
              />
              <span>สีทีมประจำกองทัพ:</span>
              <span className="font-bold" style={{ color: activeTeamColor.hex }}>
                {activeTeamColor.colorNameTh}
              </span>
            </span>
            <span className="text-slate-600">·</span>
            <span className="font-bold" style={{ color: activeHero.accentHex }}>
              {FACTIONS[selectedFactionId].name}
            </span>
          </div>
        </footer>
      </div>

      {/* In-App Exit Confirmation Dialog */}
      {showExitConfirm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#03070e]/90 p-4"
          onClick={() => setShowExitConfirm(false)}
        >
          <div
            className="nw-command-frame nw-chamfer nw-modal-enter w-full max-w-md p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="font-mono text-xs font-bold tracking-[0.2em] text-rose-400 uppercase">
              CONFIRM COMMAND STAND-DOWN
            </div>
            <h3 className="mt-1 font-display text-xl font-bold text-white">
              ออกจากศูนย์บัญชาการและเข้าสู่โหมดพักระบบ?
            </h3>
            <p className="mt-2 text-sm text-slate-300">
              เพลงประกอบสงครามจะถูกหยุดชั่วคราว และหน้าจอจะเปลี่ยนเข้าสู่โหมดสแตนด์บายของศูนย์บัญชาการ
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowExitConfirm(false)}
                className="nw-btn cursor-pointer px-4 py-2 font-mono text-xs font-bold text-slate-200"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                onClick={handleConfirmExit}
                className="nw-chamfer-sm cursor-pointer bg-rose-500 px-5 py-2 font-display text-xs font-bold tracking-wider text-white uppercase hover:bg-rose-400"
              >
                ยืนยันพักระบบ
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

interface FactionMiniStatBarProps {
  label: string;
  value: number;
  valueText?: string;
  colorHex: string;
}

const FactionMiniStatBar: React.FC<FactionMiniStatBarProps> = ({
  label,
  value,
  valueText,
  colorHex,
}) => (
  <div>
    <div className="flex items-center justify-between gap-1 font-mono text-[11px]">
      <span className="truncate text-slate-300">{label}</span>
      <span className="shrink-0 font-bold tabular-nums text-white">{valueText ?? value}</span>
    </div>
    <div className="mt-1 h-1.5 w-full overflow-hidden bg-slate-800/90">
      <div
        className="h-full transition-all duration-300"
        style={{
          width: `${Math.max(8, Math.min(100, value))}%`,
          background: `linear-gradient(90deg, ${colorHex}99, ${colorHex})`,
          boxShadow: `0 0 8px ${colorHex}80`,
        }}
      />
    </div>
  </div>
);

interface FactionCardFrameDecorProps {
  factionId: FactionId;
  accentHex: string;
  isSelected: boolean;
}

const FactionCardFrameDecor: React.FC<FactionCardFrameDecorProps> = ({
  factionId,
  accentHex,
  isSelected,
}) => {
  const opacity = isSelected ? 0.95 : 0.45;
  if (factionId === FactionId.NovaAlliance) {
    // NEO CORPS: Crisp geometric precision corner brackets & circuit ticks
    return (
      <div className="pointer-events-none absolute inset-0 z-[5]" style={{ opacity }} aria-hidden="true">
        <span
          className="absolute top-3 left-3 h-5 w-5 border-t-2 border-l-2"
          style={{ borderColor: accentHex }}
        />
        <span
          className="absolute right-3 bottom-3 h-5 w-5 border-r-2 border-b-2"
          style={{ borderColor: accentHex }}
        />
        <span
          className="absolute top-12 right-0 h-16 w-[2px]"
          style={{ background: `linear-gradient(180deg, transparent, ${accentHex}, transparent)` }}
        />
      </div>
    );
  }
  if (factionId === FactionId.IronLegion) {
    // IRON REIGN: Heavy armored industrial rivets & hazard edge trim
    return (
      <div className="pointer-events-none absolute inset-0 z-[5]" style={{ opacity }} aria-hidden="true">
        <span className="absolute top-3 left-3 h-2 w-2 border border-amber-300/80 bg-red-600/80" />
        <span className="absolute top-3 right-3 h-2 w-2 border border-amber-300/80 bg-red-600/80" />
        <span className="absolute bottom-3 left-3 h-2 w-2 border border-amber-300/80 bg-red-600/80" />
        <span className="absolute right-3 bottom-3 h-2 w-2 border border-amber-300/80 bg-red-600/80" />
        <div
          className="absolute inset-x-6 bottom-0 h-1"
          style={{
            background:
              'repeating-linear-gradient(-45deg, rgba(245,158,11,0.85) 0 6px, rgba(15,23,42,0.8) 6px 12px)',
          }}
        />
      </div>
    );
  }
  if (factionId === FactionId.PhantomOrder) {
    // VOID SYNDICATE: Sleek spectral violet-magenta contour aura & twin stealth rails
    return (
      <div className="pointer-events-none absolute inset-0 z-[5]" style={{ opacity }} aria-hidden="true">
        <div
          className="absolute inset-0"
          style={{
            boxShadow: isSelected
              ? 'inset 0 0 38px rgba(192,132,252,0.42)'
              : 'inset 0 0 18px rgba(168,85,247,0.22)',
          }}
        />
        <span
          className="absolute top-10 left-0 h-24 w-[2px]"
          style={{ background: 'linear-gradient(180deg, transparent, #e879f9, #7c3aed, transparent)' }}
        />
        <span
          className="absolute right-0 bottom-14 h-24 w-[2px]"
          style={{ background: 'linear-gradient(180deg, transparent, #a855f7, #e879f9, transparent)' }}
        />
      </div>
    );
  }
  // TITAN FEDERATION: Imperial gold & azure crystalline double-rail crest
  return (
    <div className="pointer-events-none absolute inset-0 z-[5]" style={{ opacity }} aria-hidden="true">
      <div
        className="absolute inset-2 border"
        style={{ borderColor: isSelected ? 'rgba(250, 204, 21, 0.55)' : 'rgba(250, 204, 21, 0.22)' }}
      />
      <span
        className="absolute top-2.5 left-1/2 h-2 w-2 -translate-x-1/2 rotate-45 border border-amber-200"
        style={{ backgroundColor: '#facc15' }}
      />
      <span
        className="absolute inset-x-8 bottom-0 h-[2px]"
        style={{ background: 'linear-gradient(90deg, transparent, #38bdf8, #facc15, #38bdf8, transparent)' }}
      />
    </div>
  );
};

interface MenuCommandButtonProps {
  icon: React.ReactNode;
  title: string;
  tag: string;
  highlightHex?: string;
  onHover: () => void;
  onClick: () => void;
}

const MenuCommandButton: React.FC<MenuCommandButtonProps> = ({
  icon,
  title,
  tag,
  highlightHex,
  onHover,
  onClick,
}) => (
  <button
    type="button"
    onMouseEnter={onHover}
    onClick={onClick}
    className="nw-btn group flex cursor-pointer items-center justify-between px-2.5 py-2 text-left transition-all"
    style={highlightHex ? { borderColor: `${highlightHex}66` } : undefined}
  >
    <span className="flex min-w-0 items-center gap-2.5">
      <span className="flex h-6 w-6 shrink-0 items-center justify-center border border-sky-400/25 bg-[#091525] transition-colors group-hover:border-sky-400/60">
        {icon}
      </span>
      <span className="truncate font-display text-[14px] font-bold text-slate-100 group-hover:text-white">
        {title}
      </span>
    </span>
    <span
      className="ml-2 shrink-0 font-mono text-xs font-bold tracking-wider uppercase tabular-nums"
      style={{ color: highlightHex ?? '#7dd3fc' }}
    >
      {tag}
    </span>
  </button>
);
