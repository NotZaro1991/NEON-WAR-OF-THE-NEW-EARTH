import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Cpu,
  Crosshair,
  Flag,
  Layers,
  LogOut,
  Music,
  Palette,
  Play,
  Power,
  Radio,
  Settings,
  Shield,
  Shuffle,
  Sparkles,
  Swords,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { MusicPlayerState } from '../game/audio/RtsMusicPlayer';
import { SoundEngine } from '../game/audio/SoundEngine';
import {
  FACTION_VOICE_IDENTITIES,
  thaiRtsVoiceEngine,
} from '../game/audio/ThaiRtsVoiceEngine';
import {
  FACTION_LOADING_ASSETS,
  FACTION_LOADING_LIST,
} from '../game/data/factionLoadingAssets';
import { FACTIONS, FactionId } from '../game/data/factions';
import { TEAM_PALETTE } from '../game/data/mapPresets';
import { getCommanderProfile } from '../game/data/unitProfiles';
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
  onQuickStartMatch: (factionId: FactionId) => void;
  onOpenCampaign: () => void;
  onOpenSkirmish: () => void;
  onOpenMultiplayer: () => void;
  onOpenTechDatabase: () => void;
  onOpenProfilesAndVoice: () => void;
  onOpenUnitGenerator: () => void;
  onOpenSettings: () => void;
  onToggleMute: () => void;
  onToggleMusicMute: () => void;
}

const SELECTABLE_TEAM_COLORS = TEAM_PALETTE.slice(0, 12);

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
  onQuickStartMatch,
  onOpenCampaign,
  onOpenSkirmish,
  onOpenMultiplayer,
  onOpenTechDatabase,
  onOpenProfilesAndVoice,
  onOpenUnitGenerator,
  onOpenSettings,
  onToggleMute,
  onToggleMusicMute,
}) => {
  const [musicState, setMusicState] = useState<MusicPlayerState>(() => ({
    currentTrack: sound.getCurrentMusicTrack(),
    currentIndex: 0,
    playlistCount: sound.getMusicTrackCount(),
    shufflePosition: 1,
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
  const activeVoiceIdentity = FACTION_VOICE_IDENTITIES[selectedFactionId];
  const featuredSigUnit = UNIT_TEMPLATES[activeHero.signatureUnits[0].unitId];
  const activeTeamColor =
    TEAM_PALETTE[
      ((selectedTeamColorIndex % TEAM_PALETTE.length) + TEAM_PALETTE.length) %
        TEAM_PALETTE.length
    ];

  const auditionFactionVoice = (fId: FactionId) => {
    const cmd = getCommanderProfile(fId);
    const identity = FACTION_VOICE_IDENTITIES[fId];
    thaiRtsVoiceEngine.triggerVoiceEvent({
      factionId: fId,
      event: 'unit_selected',
      unitRole: identity.voiceStyle === 'robot' ? 'mech' : 'commander',
      unitId: `cmd_${fId}`,
      speakerNameTh: cmd.pilotNameTh,
      force: true,
    });
  };

  const handleSelectFactionCard = (fId: FactionId) => {
    sound.unlockAndStartMusic();
    sound.playSelect();
    onSelectFaction(fId);
    auditionFactionVoice(fId);
  };

  const handlePickTeamColor = (idx: number) => {
    sound.unlockAndStartMusic();
    sound.playUiTab();
    onSelectTeamColorIndex(idx);
  };

  const handleShuffleWarTrack = () => {
    sound.nextRandomMusicTrack();
    sound.playUiTab();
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

  const effectiveMusicMuted = musicMuted || musicState.musicMuted;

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
          <h1 className="mt-1 font-display text-2xl font-bold text-white">
            NEON WAR OF THE NEW EARTH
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
    <div className="relative flex h-[100dvh] w-screen flex-col overflow-hidden bg-[#050911] text-slate-100 select-none">
      {/* Live Three.js Animated 3D Battlefield Background */}
      <AnimatedWarBackdrop accentHex={activeTeamColor.hex} />

      {/* Main Content Container */}
      <div className="relative z-10 mx-auto flex min-h-0 w-full max-w-[1680px] flex-1 flex-col justify-between px-4 py-3 sm:px-6 sm:py-4">
        {/* AAA Military Command Top Header */}
        <header className="relative flex flex-wrap items-center justify-between gap-3 border-b border-sky-400/25 pb-2.5">
          <div className="flex items-center gap-3.5">
            <div
              className="nw-chamfer-sm hidden h-11 w-1.5 shrink-0 sm:block"
              style={{
                background: `linear-gradient(180deg, ${activeTeamColor.hex}, ${activeHero.accentHex})`,
                boxShadow: `0 0 14px ${activeTeamColor.hex}88`,
              }}
            />
            <div>
              <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] font-bold tracking-[0.22em] text-sky-400 uppercase">
                <span>STRATEGIC COMMAND CENTER</span>
                <span className="text-slate-500">·</span>
                <span style={{ color: activeTeamColor.hex }}>4-FACTION TOTAL WAR 2097</span>
              </div>
              <h1 className="mt-0.5 font-display text-xl font-bold tracking-[0.08em] text-white sm:text-3xl">
                NEON WAR{' '}
                <span className="text-sky-400">OF THE NEW EARTH</span>
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onMouseEnter={() => sound.playUiHover()}
              onClick={onToggleMute}
              className={`nw-btn flex cursor-pointer items-center gap-1.5 px-2.5 py-1.5 font-mono text-xs font-bold whitespace-nowrap shrink-0 ${
                muted ? 'border-rose-500/75 text-rose-300' : 'text-slate-100'
              }`}
            >
              {muted ? (
                <VolumeX className="h-3.5 w-3.5 text-rose-400" />
              ) : (
                <Volume2 className="h-3.5 w-3.5 text-emerald-400" />
              )}
              {muted ? 'เปิดเสียงทั้งหมด' : 'ปิดเสียง'}
            </button>

            <button
              type="button"
              onMouseEnter={() => sound.playUiHover()}
              onClick={onToggleMusicMute}
              className={`nw-btn flex cursor-pointer items-center gap-1.5 px-2.5 py-1.5 font-mono text-xs font-bold whitespace-nowrap shrink-0 ${
                effectiveMusicMuted ? 'border-amber-500/70 text-amber-300' : 'text-cyan-300'
              }`}
            >
              <Music className="h-3.5 w-3.5" />
              {effectiveMusicMuted ? 'เปิดเพลง' : 'ปิดเพลง'}
            </button>

            <button
              type="button"
              onMouseEnter={() => sound.playUiHover()}
              onClick={handleShuffleWarTrack}
              className="nw-btn flex cursor-pointer items-center gap-1.5 px-2.5 py-1.5 font-mono text-xs font-bold whitespace-nowrap shrink-0 text-cyan-300"
            >
              <Shuffle className="h-3.5 w-3.5" />
              สุ่มเพลง
            </button>

            <button
              type="button"
              onMouseEnter={() => sound.playUiHover()}
              onClick={handleGenerateWarTrack}
              className="nw-chamfer-sm flex cursor-pointer items-center gap-1.5 border border-amber-400/65 bg-amber-400/15 px-2.5 py-1.5 font-mono text-xs font-bold whitespace-nowrap shrink-0 text-amber-300 transition-colors hover:bg-amber-400/25"
            >
              <Sparkles className="h-3.5 w-3.5" />
              เจนเพลงสงครามใหม่
            </button>
          </div>
        </header>

        {/* Center Command Stage: Left AAA Navigation Deck + Right 4 Official Faction Hero Roster */}
        <div className="my-auto grid min-h-0 flex-1 grid-cols-1 gap-4 py-3 lg:grid-cols-12 lg:items-center">
          {/* Left Column: AAA Main Menu Navigation (All 8 Functional Items) + Quick Deploy */}
          <nav
            aria-label="เมนูหลักศูนย์บัญชาการ"
            className="flex min-h-0 flex-col gap-2 lg:col-span-4 xl:col-span-3"
          >
            {/* Primary Deploy CTA */}
            <button
              type="button"
              onMouseEnter={() => sound.playUiHover()}
              onClick={() => {
                sound.unlockAndStartMusic();
                sound.playReadyChime();
                onQuickStartMatch(selectedFactionId);
              }}
              className="nw-chamfer group flex cursor-pointer items-center justify-between border border-emerald-400/85 bg-gradient-to-r from-[#0a2b20] via-[#0e4230] to-[#082218] px-4 py-3 text-left text-white shadow-[0_0_24px_rgba(52,211,153,0.2)] transition-all hover:brightness-115 active:scale-[0.99]"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center border border-emerald-400/60 bg-emerald-400/18 text-emerald-300">
                  <Play className="h-5 w-5 fill-current" />
                </div>
                <div>
                  <div className="font-display text-base leading-tight font-bold tracking-wide text-emerald-200">
                    เข้าสู่สมรภูมิ {activeHero.callsignEn}
                  </div>
                  <div className="mt-0.5 flex items-center gap-1.5 font-mono text-[11px] font-semibold text-slate-200">
                    <span
                      className="h-2.5 w-2.5 shrink-0"
                      style={{ backgroundColor: activeTeamColor.hex }}
                    />
                    <span>
                      {initialConfig.teamCount} ฝ่าย · สี{activeTeamColor.colorNameTh}
                    </span>
                  </div>
                </div>
              </div>
              <span className="font-display text-xs font-bold tracking-[0.16em] text-emerald-300">
                DEPLOY →
              </span>
            </button>

            {/* AAA 8-Destination Command Navigation Stack */}
            <div className="nw-command-frame nw-chamfer p-2.5">
              <div className="mb-1.5 flex items-center justify-between px-1 font-mono text-[10px] font-bold tracking-[0.2em] text-sky-400 uppercase">
                <span>COMMAND NAVIGATION</span>
                <span className="text-slate-400">ONLINE</span>
              </div>

              <div className="grid grid-cols-1 gap-1.5">
                <MenuCommandButton
                  icon={<Flag className="h-4 w-4 text-amber-300" />}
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
                  icon={<Crosshair className="h-4 w-4 text-cyan-300" />}
                  title="Skirmish · สมรภูมิอิสระ"
                  tag="ปรับแต่ง"
                  onHover={() => sound.playUiHover()}
                  onClick={() => {
                    sound.unlockAndStartMusic();
                    sound.playUiModalOpen();
                    onOpenSkirmish();
                  }}
                />
                <MenuCommandButton
                  icon={<Radio className="h-4 w-4 text-sky-300" />}
                  title="Multiplayer · ห้องยุทธการ"
                  tag="LOBBY"
                  onHover={() => sound.playUiHover()}
                  onClick={() => {
                    sound.unlockAndStartMusic();
                    sound.playUiModalOpen();
                    onOpenMultiplayer();
                  }}
                />
                <MenuCommandButton
                  icon={<BookOpen className="h-4 w-4 text-amber-300" />}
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
                  icon={<Swords className="h-4 w-4 text-emerald-300" />}
                  title="Army Management · คลังกองทัพ & เสียงพากย์"
                  tag="120 ยูนิต"
                  onHover={() => sound.playUiHover()}
                  onClick={() => {
                    sound.unlockAndStartMusic();
                    sound.playUiModalOpen();
                    onOpenProfilesAndVoice();
                  }}
                />
                <MenuCommandButton
                  icon={<Cpu className="h-4 w-4 text-cyan-300" />}
                  title="Technology Database · ผังวิจัยเทคโนโลยี"
                  tag="25 สาย"
                  onHover={() => sound.playUiHover()}
                  onClick={() => {
                    sound.unlockAndStartMusic();
                    sound.playUiModalOpen();
                    onOpenTechDatabase();
                  }}
                />
                <div className="grid grid-cols-3 gap-1.5 pt-0.5">
                  <button
                    type="button"
                    onMouseEnter={() => sound.playUiHover()}
                    onClick={() => {
                      sound.unlockAndStartMusic();
                      sound.playUiModalOpen();
                      onOpenUnitGenerator();
                    }}
                    className="nw-btn flex cursor-pointer items-center justify-center gap-1.5 py-2 font-mono text-xs font-bold text-sky-200 whitespace-nowrap"
                  >
                    <Layers className="h-3.5 w-3.5 text-sky-400" />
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
                    className="nw-btn flex cursor-pointer items-center justify-center gap-1.5 py-2 font-mono text-xs font-bold text-slate-100 whitespace-nowrap"
                  >
                    <Settings className="h-3.5 w-3.5 text-cyan-400" />
                    Settings
                  </button>
                  <button
                    type="button"
                    onMouseEnter={() => sound.playUiHover()}
                    onClick={() => {
                      sound.playUiTab();
                      setShowExitConfirm(true);
                    }}
                    className="nw-btn flex cursor-pointer items-center justify-center gap-1.5 border-rose-500/40 py-2 font-mono text-xs font-bold text-rose-300 hover:border-rose-400 whitespace-nowrap"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Exit
                  </button>
                </div>
              </div>
            </div>

            {/* Active Faction Telemetry & Team Color Selector */}
            <div className="nw-command-frame nw-chamfer-sm p-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Shield className="h-4 w-4 shrink-0" style={{ color: activeHero.accentHex }} />
                  <span className="font-display text-sm font-bold text-white">
                    {activeFaction.name}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => auditionFactionVoice(selectedFactionId)}
                  className="flex cursor-pointer items-center gap-1 border border-amber-400/55 bg-amber-400/12 px-2 py-0.5 font-mono text-[11px] font-bold text-amber-300 hover:bg-amber-400/25 whitespace-nowrap"
                >
                  <Volume2 className="h-3 w-3" />
                  {activeVoiceIdentity.styleLabelTh}
                </button>
              </div>
              <div className="mt-1 truncate text-xs text-slate-300">
                ยูนิตเด่น: <strong className="text-white">{featuredSigUnit?.name ?? activeFaction.apexUnitName}</strong>
              </div>

              <div className="mt-2.5 border-t border-white/10 pt-2">
                <div className="mb-1.5 flex items-center justify-between font-mono text-[11px]">
                  <span className="flex items-center gap-1 font-bold text-sky-300">
                    <Palette className="h-3.5 w-3.5" />
                    สีทีมประจำกองทัพ
                  </span>
                  <span className="font-bold" style={{ color: activeTeamColor.hex }}>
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
                        className={`h-4.5 w-full cursor-pointer border transition-transform ${
                          isPicked
                            ? 'scale-110 border-white ring-1 ring-white/80'
                            : 'border-black/60 opacity-85 hover:scale-105 hover:opacity-100'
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

          {/* Right Column: Enlarged 4 Official Uploaded Faction Hero Portrait Showcase */}
          <div className="flex min-h-0 flex-col lg:col-span-8 xl:col-span-9">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-bold tracking-wide text-slate-100">
                เลือกกองกำลังของคุณ — คลิกที่ภาพเพื่อเลือกฝ่ายและฟังเสียงพากย์เอกลักษณ์
              </span>
              <span className="font-mono text-xs font-bold tracking-[0.2em] text-amber-300 uppercase">
                FACTION SELECTION · 4 COMMANDERS
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {FACTION_LOADING_LIST.map((hero) => {
                const isSelected = hero.factionId === selectedFactionId;
                const voiceId = FACTION_VOICE_IDENTITIES[hero.factionId];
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
                    className={`nw-chamfer group relative flex h-[330px] w-full cursor-pointer flex-col justify-end overflow-hidden border-2 text-left transition-all sm:h-[420px] lg:h-[64vh] lg:min-h-[460px] lg:max-h-[650px] ${
                      isSelected
                        ? 'scale-[1.015] shadow-[0_0_34px_rgba(56,189,248,0.28)]'
                        : 'border-white/18 opacity-88 hover:opacity-100'
                    }`}
                    style={{
                      background: hero.fallbackGradient,
                      borderColor: isSelected ? activeTeamColor.hex : undefined,
                    }}
                  >
                    <img
                      src={hero.portraitSrc}
                      alt={`${hero.callsignEn} - ${hero.factionNameTh}`}
                      referrerPolicy="no-referrer"
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      style={{ objectPosition: hero.imageObjectPosition }}
                    />
                    <div
                      className="absolute inset-0"
                      style={{
                        background:
                          'linear-gradient(180deg, rgba(5,10,18,0.08) 0%, rgba(5,10,18,0.16) 52%, rgba(5,10,18,0.96) 100%)',
                      }}
                    />

                    {isSelected && (
                      <div
                        className="absolute inset-x-0 top-0 z-10 flex items-center justify-between px-3 py-1.5 font-mono text-[11px] font-bold tracking-wider text-slate-950"
                        style={{
                          background: `linear-gradient(90deg, ${activeTeamColor.hex}, ${activeTeamColor.hex}d8)`,
                        }}
                      >
                        <span>ACTIVE COMMAND</span>
                        <span>{activeTeamColor.colorNameTh}</span>
                      </div>
                    )}

                    <div className="relative z-10 mt-auto p-3.5 sm:p-4">
                      <div
                        className="font-display text-sm font-bold tracking-[0.2em]"
                        style={{ color: hero.accentHex }}
                      >
                        {hero.callsignEn}
                      </div>
                      <div className="mt-0.5 font-display text-lg font-bold leading-tight text-white sm:text-xl">
                        {hero.factionNameTh}
                      </div>
                      <div className="mt-1 truncate text-xs font-semibold text-slate-200">
                        {voiceId.gender === 'female'
                          ? hero.commanderFemaleNameTh.replace(/\s*\(.*?\)/, '')
                          : hero.commanderMaleNameTh.replace(/\s*\(.*?\)/, '')}
                      </div>

                      <div
                        className="mt-2.5 flex items-center justify-between gap-2 border-t border-white/15 pt-2"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => auditionFactionVoice(hero.factionId)}
                          className="flex cursor-pointer items-center gap-1 border border-white/20 bg-[#08121f]/90 px-2 py-1 font-mono text-[11px] font-bold text-amber-200 transition-colors hover:border-amber-400 hover:text-white"
                        >
                          <Volume2 className="h-3 w-3 text-amber-300" />
                          <span>{voiceId.styleLabelTh}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onSelectFaction(hero.factionId);
                            onOpenFactionChronicle(hero.factionId);
                          }}
                          className="cursor-pointer font-mono text-xs font-bold text-amber-300 hover:underline"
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

        {/* Bottom War Soundtrack Status Deck */}
        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-sky-400/20 pt-2">
          <div className="flex min-w-0 items-center gap-3">
            <div className="nw-chamfer-sm flex h-8 w-8 shrink-0 items-center justify-center border border-amber-400/45 bg-[#0e1a2b] text-amber-300">
              <Music className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 font-mono text-[11px] font-bold tracking-wider text-amber-300">
                <span>
                  {effectiveMusicMuted
                    ? 'เพลงสงครามถูกปิดเสียงชั่วคราว'
                    : `ซาวด์แทร็กสงคราม (${musicState.playlistCount} เพลงสุ่มวน)`}
                </span>
                <span className="text-slate-400 tabular-nums">
                  · {musicState.currentTrack.bpm} BPM
                </span>
              </div>
              <div className="truncate text-xs font-bold text-white">
                {musicState.currentTrack.title}
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2.5 font-mono text-xs font-semibold text-slate-200">
            <span
              className="h-2.5 w-2.5 border border-white/50"
              style={{ backgroundColor: activeTeamColor.hex }}
            />
            <span>สีทีม: {activeTeamColor.colorNameTh}</span>
            <span className="text-slate-600">·</span>
            <span className="text-amber-300">{activeVoiceIdentity.styleLabelTh}</span>
          </div>
        </footer>
      </div>

      {/* In-App Exit Confirmation Dialog (Zero window.alert / window.confirm) */}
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
    className="nw-btn group flex cursor-pointer items-center justify-between px-3.5 py-2 text-left transition-all"
    style={highlightHex ? { borderColor: `${highlightHex}66` } : undefined}
  >
    <span className="flex min-w-0 items-center gap-2.5">
      <span className="shrink-0">{icon}</span>
      <span className="truncate font-display text-sm font-bold text-slate-100 group-hover:text-white">
        {title}
      </span>
    </span>
    <span
      className="ml-2 shrink-0 font-mono text-[10px] font-bold tracking-wider uppercase"
      style={{ color: highlightHex ?? '#7dd3fc' }}
    >
      {tag}
    </span>
  </button>
);
