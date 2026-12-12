import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { SoundEngine } from './game/audio/SoundEngine';
import type { LoadingPipelineHooks } from './game/loading/CinematicLoadingSystem';
import {
  thaiVoiceEngine,
  type VoiceCommandEvent,
  type VoiceSubtitlePayload,
} from './game/audio/ThaiVoiceActingEngine';
import {
  achievementManager,
  type AchievementsSnapshot,
  type AchievementToastPayload,
} from './game/data/achievements';
import { BUILDING_TEMPLATES, BuildingTypeId } from './game/data/buildingTemplates';
import {
  factionHallManager,
  type FactionHallSnapshot,
  type FactionHallUnlockNotification,
} from './game/data/factionHallData';
import { FactionId } from './game/data/factions';
import { GameSettings, loadGameSettings, saveGameSettings } from './game/data/gameSettings';
import {
  type MedalAwardNotification,
  militaryHonorsManager,
  type MilitaryHonorsSnapshot,
} from './game/data/militaryHonors';
import { FACTION_NUCLEAR_WEAPONS, TACTICAL_ABILITY_MAP } from './game/data/tacticalSystems';
import { SUPER_WEAPON_CONFIGS, TacticalSuperWeaponId } from './game/data/superWeaponData';
import { TECH_UPGRADES, TechUpgradeId } from './game/data/techUpgrades';
import { UnitGeneratorRecord } from './game/data/unitGeneratorDb';
import { getUnitAudioArchetype } from './game/data/unitProfiles';
import { UNIT_TEMPLATES, UnitClassId } from './game/data/unitTemplates';
import { WeatherType } from './game/data/weather';
import { GameSimulation, hasSavedMatchInStorage } from './game/simulation/GameSimulation';
import { generateRandomMapSeed } from './game/simulation/mapGenerator';
import {
  CameraViewport,
  FormationType,
  GameModeId,
  MatchConfig,
  MatchOutcome,
  PLAYER_TEAM,
  SimulationSnapshot,
  TileCoord,
  UnitStance,
} from './game/simulation/types';
import { NeonBattlefield3D } from './game/three/NeonBattlefield3D';
import { AchievementsModal } from './ui/AchievementsModal';
import { AchievementToastStack } from './ui/AchievementToastStack';
import { AiCommanderDashboardModal } from './ui/AiCommanderDashboardModal';
import {
  ActiveSubtitleTransmission,
  CinematicSubtitleFrame,
} from './ui/CinematicSubtitleFrame';
import { BattleAlertItem, DesktopRtsUi } from './ui/DesktopRtsUi';
import { FactionChronicleModal } from './ui/FactionChronicleModal';
import { FactionHallModal } from './ui/FactionHallModal';
import { LaunchOverlay } from './ui/LaunchOverlay';
import { MainMenuScreen } from './ui/MainMenuScreen';
import { MatchEndModal } from './ui/MatchEndModal';
import { MatchLoadingScreen } from './ui/MatchLoadingScreen';
import { MobileLandscapeRtsUi, RotateToLandscapeOverlay } from './ui/MobileLandscapeRtsUi';
import { MultiplayerLobbyModal } from './ui/MultiplayerLobbyModal';
import { NuclearConfirmationModal } from './ui/NuclearConfirmationModal';
import { SettingsModal } from './ui/SettingsModal';
import { MinimapMarker } from './ui/TacticalMinimap';
import { TechTreeModal } from './ui/TechTreeModal';
import { UnitGeneratorStudio } from './ui/UnitGeneratorStudio';
import { UnitProfileModal } from './ui/UnitProfileModal';

const MIN_DESKTOP_WIDTH = 1024;

type ViewportLayoutMode = 'desktop' | 'mobile_landscape' | 'mobile_portrait';

function detectViewportLayoutMode(): ViewportLayoutMode {
  if (typeof window === 'undefined') return 'desktop';
  const w = window.innerWidth;
  const h = window.innerHeight;
  const coarseOnly =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(pointer: coarse)').matches &&
    !window.matchMedia('(pointer: fine)').matches;

  if (w >= MIN_DESKTOP_WIDTH && !coarseOnly) {
    return 'desktop';
  }
  return w >= h ? 'mobile_landscape' : 'mobile_portrait';
}

export default function App() {
  const simRef = useRef<GameSimulation | null>(null);
  const soundRef = useRef<SoundEngine | null>(null);
  const engineRef = useRef<NeonBattlefield3D | null>(null);
  const viewportHostRef = useRef<HTMLDivElement | null>(null);
  const lastAttackAlertMsRef = useRef<number>(0);

  if (!simRef.current) {
    const sim = new GameSimulation();
    // Keep environment steady (clear daytime atmosphere, no continuous automatic weather/time cycling)
    sim.setDayNightPhase('day');
    sim.setWeather(WeatherType.Clear, 999999);
    sim.setEnvironmentLocked(true);
    simRef.current = sim;
  }
  if (!soundRef.current) {
    soundRef.current = new SoundEngine();
  }

  const [appScreen, setAppScreen] = useState<'menu' | 'loading' | 'battle'>('menu');
  const [menuFactionId, setMenuFactionId] = useState<FactionId>(
    () => simRef.current!.getConfig().playerFactionId,
  );
  const [menuTeamColorIndex, setMenuTeamColorIndex] = useState<number>(
    () => simRef.current!.getConfig().playerTeamColorIndex ?? 0,
  );
  const [loadingConfig, setLoadingConfig] = useState<MatchConfig | null>(null);
  const [currentMusicTitle, setCurrentMusicTitle] = useState<string>(
    () => soundRef.current!.getCurrentMusicTrack().title,
  );
  const [musicMuted, setMusicMuted] = useState<boolean>(() => soundRef.current!.isMusicMuted());
  const [chronicleFactionId, setChronicleFactionId] = useState<FactionId | null>(null);
  const [chronicleInitialTab, setChronicleInitialTab] = useState<'faction' | 'world'>('faction');
  const [layoutMode, setLayoutMode] = useState<ViewportLayoutMode>(() => detectViewportLayoutMode());
  const [allowPortraitPlay, setAllowPortraitPlay] = useState(false);
  const [snapshot, setSnapshot] = useState<SimulationSnapshot>(() => simRef.current!.getSnapshot());
  const [viewport, setViewport] = useState<CameraViewport | null>(null);
  const [placementMode, setPlacementMode] = useState<BuildingTypeId | null>(null);
  const [superweaponMode, setSuperweaponMode] = useState(false);
  const [radarTargetMode, setRadarTargetMode] = useState(false);
  const [pendingNuclearTarget, setPendingNuclearTarget] = useState<TileCoord | null>(null);
  const [activeAbilityTargetId, setActiveAbilityTargetId] = useState<string | null>(null);
  const [attackMoveMode, setAttackMoveMode] = useState(false);
  const [repairMode, setRepairMode] = useState(false);
  const [tacticalZoom, setTacticalZoom] = useState(false);
  const [touchSelectBoxMode, setTouchSelectBoxMode] = useState(false);
  const [settings, setSettings] = useState<GameSettings>(() => loadGameSettings());
  const [showSetup, setShowSetup] = useState(false);
  const [setupInitialMode, setSetupInitialMode] = useState<GameModeId>(GameModeId.Skirmish);
  const [showMultiplayerLobby, setShowMultiplayerLobby] = useState(false);
  const [showTechTree, setShowTechTree] = useState(false);
  const [showMedals, setShowMedals] = useState(false);
  const [showAiDashboard, setShowAiDashboard] = useState(false);
  const [showFactionHall, setShowFactionHall] = useState(false);
  const [aiDashRefreshSeq, setAiDashRefreshSeq] = useState(0);
  const [showSettings, setShowSettings] = useState(false);
  const [hasSavedMatch, setHasSavedMatch] = useState<boolean>(() => hasSavedMatchInStorage());
  const [showUnitGenerator, setShowUnitGenerator] = useState(false);
  const [unitProfileModal, setUnitProfileModal] = useState<{
    open: boolean;
    unitClassId?: UnitClassId;
  }>({ open: false });
  const [activeSubtitle, setActiveSubtitle] = useState<ActiveSubtitleTransmission | null>(null);
  const subtitleTimerRef = useRef<number | null>(null);
  const subtitleSeqRef = useRef(1);
  const [achievementsSnap, setAchievementsSnap] = useState<AchievementsSnapshot>(() =>
    achievementManager.getSnapshot(),
  );
  const [honorsSnap, setHonorsSnap] = useState<MilitaryHonorsSnapshot>(() =>
    militaryHonorsManager.getSnapshot(),
  );
  const [hallSnap, setHallSnap] = useState<FactionHallSnapshot>(() =>
    factionHallManager.getSnapshot(),
  );
  const [hallNotifications, setHallNotifications] = useState<FactionHallUnlockNotification[]>([]);
  const [achievementToasts, setAchievementToasts] = useState<AchievementToastPayload[]>([]);
  const [medalNotifications, setMedalNotifications] = useState<MedalAwardNotification[]>([]);
  const [battleAlerts, setBattleAlerts] = useState<BattleAlertItem[]>([]);
  const [minimapMarkers, setMinimapMarkers] = useState<MinimapMarker[]>([]);

  const settingsRef = useRef(settings);
  settingsRef.current = settings;
  const matchBuildingsDestroyedRef = useRef(0);
  const alertTimersRef = useRef<Map<string, number>>(new Map());
  const toastTimersRef = useRef<Map<string, number>>(new Map());

  const clearAllAlertTimers = useCallback(() => {
    for (const tid of alertTimersRef.current.values()) {
      window.clearTimeout(tid);
    }
    alertTimersRef.current.clear();
  }, []);

  const dismissAchievementToast = useCallback((toastId: string) => {
    const tid = toastTimersRef.current.get(toastId);
    if (tid !== undefined) {
      window.clearTimeout(tid);
      toastTimersRef.current.delete(toastId);
    }
    setAchievementToasts((prev) => prev.filter((t) => t.toastId !== toastId));
  }, []);

  const dismissMedalNotification = useCallback((notificationId: string) => {
    const tid = toastTimersRef.current.get(notificationId);
    if (tid !== undefined) {
      window.clearTimeout(tid);
      toastTimersRef.current.delete(notificationId);
    }
    setMedalNotifications((prev) => prev.filter((m) => m.notificationId !== notificationId));
  }, []);

  useEffect(() => {
    const unsubSnap = achievementManager.subscribe((next) => {
      setAchievementsSnap(next);
      factionHallManager.syncFromGameplayStats(next);
    });
    const unsubHonorsSnap = militaryHonorsManager.subscribeSnapshot((next) => setHonorsSnap(next));
    const unsubHallSnap = factionHallManager.subscribe((next) => setHallSnap(next));
    const unsubHallNotif = factionHallManager.subscribeNotifications((notif) => {
      setHallNotifications((prev) => [notif, ...prev].slice(0, 6));
    });
    factionHallManager.syncFromGameplayStats(achievementManager.getSnapshot());
    const unsubMedalAward = militaryHonorsManager.subscribeAwards((notif) => {
      soundRef.current?.playMedalUnlocked(
        notif.medal.rarity === 'platinum' ? 'platinum' : notif.medal.rarity,
      );
      thaiVoiceEngine.announceMilitaryHonor(
        notif.factionId,
        notif.medal.nameTh,
        notif.medal.nameEn,
        notif.unitNameTh,
        notif.unitClassId,
      );
      setMedalNotifications((prev) => [...prev, notif].slice(-4));
      const tid = window.setTimeout(() => {
        toastTimersRef.current.delete(notif.notificationId);
        setMedalNotifications((prev) =>
          prev.filter((m) => m.notificationId !== notif.notificationId),
        );
      }, 6200);
      toastTimersRef.current.set(notif.notificationId, tid);
    });
    const unsubUnlock = achievementManager.subscribeUnlocks((toast) => {
      soundRef.current?.playMedalUnlocked(toast.definition.tier);
      setAchievementToasts((prev) => [...prev, toast].slice(-4));
      const tid = window.setTimeout(() => {
        toastTimersRef.current.delete(toast.toastId);
        setAchievementToasts((prev) => prev.filter((t) => t.toastId !== toast.toastId));
      }, 5800);
      toastTimersRef.current.set(toast.toastId, tid);
    });
    return () => {
      unsubSnap();
      unsubHonorsSnap();
      unsubHallSnap();
      unsubHallNotif();
      unsubMedalAward();
      unsubUnlock();
      clearAllAlertTimers();
      for (const tid of toastTimersRef.current.values()) {
        window.clearTimeout(tid);
      }
      toastTimersRef.current.clear();
    };
  }, [clearAllAlertTimers]);

  const pushAlert = useCallback(
    (
      title: string,
      detail: string,
      severity: BattleAlertItem['severity'],
      col?: number,
      row?: number,
    ) => {
      const id = `al_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      const timeSec = simRef.current?.getElapsedSeconds() ?? 0;
      setBattleAlerts((prev) => [{ id, title, detail, severity, col, row, timeSec }, ...prev].slice(0, 2));
      const tid = window.setTimeout(() => {
        alertTimersRef.current.delete(id);
        setBattleAlerts((prev) => prev.filter((a) => a.id !== id));
      }, 3800);
      alertTimersRef.current.set(id, tid);
    },
    [],
  );

  const pushMinimapMarker = useCallback((col: number, row: number, kind: 'ping' | 'clash') => {
    const now = Date.now();
    const id = `mm_${now}_${Math.random().toString(36).slice(2, 6)}`;
    setMinimapMarkers((prev) =>
      [...prev.filter((m) => now - m.createdAtMs < 4500), { id, col, row, kind, createdAtMs: now }].slice(-12),
    );
  }, []);

  // Track desktop vs mobile landscape vs portrait orientation live
  useEffect(() => {
    const onResize = () => setLayoutMode(detectViewportLayoutMode());
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onResize);
    };
  }, []);

  const triggerSelectedUnitVoice = useCallback((event: VoiceCommandEvent) => {
    const sim = simRef.current;
    if (!sim) return;
    const playerFactionId = sim.getConfig().playerFactionId;
    const selectedUnit = sim.getUnits().find((u) => u.selected && u.team === PLAYER_TEAM);
    thaiVoiceEngine.triggerVoice({
      factionId: playerFactionId,
      event,
      unitClassId: selectedUnit?.classId,
      unitId: selectedUnit?.id,
    });
  }, []);

  // Simulation event subscription for tactical alerts, minimap pings, SFX, and 15-event Thai Voice Acting
  useEffect(() => {
    const sim = simRef.current;
    if (!sim) return;
    const unsub = sim.subscribe((ev) => {
      const cfg = sim.getConfig();
      const playerFactionId = cfg.playerFactionId;
      const fogGrid = sim.getFogGrid();
      let exploredCount = 0;
      for (let i = 0; i < fogGrid.length; i += 4) {
        if (fogGrid[i] > 0) exploredCount++;
      }
      const fogExploredPct =
        fogGrid.length > 0 ? Math.min(100, Math.round((exploredCount / (fogGrid.length / 4)) * 100)) : 0;

      let nearPlayerBase = false;
      if (ev.type === 'unit_destroyed' && ev.team !== PLAYER_TEAM && ev.killerTeam === PLAYER_TEAM) {
        const playerCore = sim.getBuildingsForTeam(PLAYER_TEAM)[0];
        if (playerCore) {
          const d = Math.hypot(ev.col - playerCore.col, ev.row - playerCore.row);
          nearPlayerBase = d <= 16;
        }
      }

      const hasAllies = Boolean(
        cfg.teamAlliances &&
          cfg.teamAlliances.length >= 2 &&
          cfg.teamAlliances.slice(1).some((g) => g === cfg.teamAlliances![0]),
      );

      achievementManager.processSimulationEvent(ev, {
        playerFactionId,
        teamCount: cfg.teamCount,
        hasAllies,
        isCampaign: cfg.gameMode === GameModeId.Campaign,
        difficulty: cfg.difficulty,
        fogExploredPct,
        nearPlayerBase,
      });
      if (ev.type === 'unit_trained' && ev.team === PLAYER_TEAM) {
        const u = sim.getUnits().find((x) => x.id === ev.unitId);
        pushAlert(
          'ยูนิตใหม่พร้อมรบ',
          UNIT_TEMPLATES[ev.classId].name,
          'success',
          u?.col,
          u?.row,
        );
        soundRef.current?.playUnitActionSfx(getUnitAudioArchetype(ev.classId), 'ready');
        thaiVoiceEngine.triggerVoice({
          factionId: playerFactionId,
          event: 'unit_selected',
          unitClassId: ev.classId,
          unitId: ev.unitId,
        });
      } else if (ev.type === 'move_ordered' && ev.valid && ev.unitIds.length > 0) {
        const leadUnit = sim.getUnits().find((x) => x.id === ev.unitIds[0]);
        if (leadUnit) {
          soundRef.current?.playUnitActionSfx(
            getUnitAudioArchetype(leadUnit.classId),
            ev.kind === 'attack' ? 'attack' : 'move',
          );
          thaiVoiceEngine.triggerVoice({
            factionId: playerFactionId,
            event: ev.kind === 'attack' ? 'attack_command' : 'move_command',
            unitClassId: leadUnit.classId,
            unitId: leadUnit.id,
          });
        }
      } else if (ev.type === 'selection_changed' && ev.selectedIds.length > 0) {
        const firstId = ev.selectedIds[0];
        const leadUnit = sim.getUnits().find((x) => x.id === firstId && x.team === PLAYER_TEAM);
        if (leadUnit) {
          soundRef.current?.playUnitActionSfx(getUnitAudioArchetype(leadUnit.classId), 'select');
          thaiVoiceEngine.triggerVoice({
            factionId: playerFactionId,
            event: 'unit_selected',
            unitClassId: leadUnit.classId,
            unitId: leadUnit.id,
          });
        }
      } else if (ev.type === 'unit_destroyed') {
        if (ev.team === PLAYER_TEAM) {
          thaiVoiceEngine.triggerVoice({
            factionId: playerFactionId,
            event: 'unit_destroyed',
            unitClassId: ev.classId,
            unitId: ev.unitId,
          });
        } else {
          const activePlayerUnit =
            sim.getUnits().find((u) => u.team === PLAYER_TEAM && u.selected) ??
            sim.getUnits().find((u) => u.team === PLAYER_TEAM);
          thaiVoiceEngine.triggerVoice({
            factionId: playerFactionId,
            event: 'target_eliminated',
            unitClassId: activePlayerUnit?.classId,
            unitId: activePlayerUnit?.id,
          });
        }
      } else if (ev.type === 'building_complete' && ev.team === PLAYER_TEAM) {
        const b = sim.getBuildings().find((x) => x.id === ev.buildingId);
        pushAlert(
          'ก่อสร้างเสร็จสมบูรณ์',
          BUILDING_TEMPLATES[ev.typeId].shortName,
          'info',
          b?.col,
          b?.row,
        );
        thaiVoiceEngine.triggerCommanderDialogue(playerFactionId, 'base_built');
      } else if (ev.type === 'building_destroyed') {
        if (ev.team === PLAYER_TEAM) {
          thaiVoiceEngine.triggerCommanderDialogue(playerFactionId, 'base_lost');
        } else if (ev.killerTeam === PLAYER_TEAM) {
          matchBuildingsDestroyedRef.current += 1;
          thaiVoiceEngine.triggerCommanderDialogue(playerFactionId, 'enemy_base_destroyed');
        }
      } else if (ev.type === 'tech_completed' && ev.team === PLAYER_TEAM) {
        const techName = TECH_UPGRADES[ev.upgradeId].name;
        pushAlert('วิจัยเทคโนโลยีสำเร็จ', techName, 'success');
        thaiVoiceEngine.speakThaiBriefing({
          text: `วิจัยเทคโนโลยี ${techName} เสร็จสมบูรณ์แล้วครับผู้บัญชาการ!`,
          factionId: playerFactionId,
          speaker: 'ศูนย์วิจัยเทคโนโลยี',
          cooldownKey: `tech_done:${ev.upgradeId}`,
          cooldownMs: 3000,
          useRadioFx: true,
        });
      } else if (ev.type === 'unit_promoted' && ev.team === PLAYER_TEAM) {
        pushAlert('เลื่อนยศทหารผ่านศึก!', `สังหารศัตรูครบ ${ev.kills} เป้าหมาย`, 'info', ev.col, ev.row);
        const promotedUnit = sim.getUnits().find((u) => u.id === ev.unitId);
        thaiVoiceEngine.triggerVoice({
          factionId: playerFactionId,
          event: 'target_eliminated',
          unitClassId: promotedUnit?.classId,
          unitId: promotedUnit?.id,
        });
      } else if (ev.type === 'weapon_fired' && ev.team !== PLAYER_TEAM) {
        const now = Date.now();
        pushMinimapMarker(ev.toCol, ev.toRow, 'clash');
        if (now - lastAttackAlertMsRef.current > 6500) {
          lastAttackAlertMsRef.current = now;
          pushAlert('ตรวจพบการปะทะ!', 'กองกำลังหรือฐานทัพกำลังถูกโจมตี', 'danger', ev.toCol, ev.toRow);
          const injuredUnit =
            sim
              .getUnits()
              .find((u) => u.team === PLAYER_TEAM && u.hp / Math.max(1, u.maxHp) < 0.3) ??
            sim.getUnits().find((u) => u.team === PLAYER_TEAM && u.selected) ??
            sim.getUnits().find((u) => u.team === PLAYER_TEAM);
          const isCritical = Boolean(
            injuredUnit && injuredUnit.hp / Math.max(1, injuredUnit.maxHp) < 0.3,
          );
          thaiVoiceEngine.triggerVoice({
            factionId: playerFactionId,
            event: isCritical ? 'critical_health' : 'under_attack',
            unitClassId: injuredUnit?.classId,
            unitId: injuredUnit?.id,
          });
        }
      } else if (ev.type === 'nuclear_detonation') {
        const nuke = FACTION_NUCLEAR_WEAPONS[ev.factionId];
        pushMinimapMarker(ev.col, ev.row, 'clash');
        pushAlert(
          ev.team === PLAYER_TEAM ? 'ยิงหัวรบนิวเคลียร์สำเร็จ!' : 'เตือนภัยนิวเคลียร์!',
          nuke.nameTh,
          ev.team === PLAYER_TEAM ? 'success' : 'danger',
          ev.col,
          ev.row,
        );
        thaiVoiceEngine.triggerCommanderDialogue(playerFactionId, 'nuclear_launch', true);
      } else if (ev.type === 'building_upgraded' && ev.team === PLAYER_TEAM) {
        const bShort = BUILDING_TEMPLATES[ev.typeId].shortName;
        pushAlert('อัปเกรดโครงสร้างสำเร็จ', `${bShort} → Lv.${ev.level}`, 'success');
        thaiVoiceEngine.speakThaiBriefing({
          text: `อัปเกรด ${bShort} เป็นระดับ ${ev.level} เสร็จสมบูรณ์แล้ว!`,
          factionId: playerFactionId,
          speaker: 'ศูนย์วิศวกรรมฐานทัพ',
          cooldownKey: `b_up:${ev.typeId}:${ev.level}`,
          cooldownMs: 3000,
          useRadioFx: true,
        });
      } else if (ev.type === 'match_ended') {
        const snapNow = sim.getSnapshot();
        const cfgNow = snapNow.config;
        factionHallManager.recordBattleEntry({
          playerFactionId: cfgNow.playerFactionId,
          outcome: ev.outcome,
          mode: cfgNow.gameMode ?? GameModeId.Skirmish,
          mapName: snapNow.sectorName || cfgNow.biomeId,
          difficulty: cfgNow.difficulty,
          teamCount: cfgNow.teamCount,
          durationSec: Math.max(1, Math.round(snapNow.elapsedSeconds)),
          kills: snapNow.stats.enemiesDestroyed,
          buildingsDestroyed: matchBuildingsDestroyedRef.current,
          crystalsHarvested: snapNow.stats.crystalsHarvested,
        });
        factionHallManager.syncFromGameplayStats(
          achievementManager.getSnapshot(),
          ev.outcome === MatchOutcome.Victory ? [cfgNow.playerFactionId] : [],
        );
        if (ev.outcome === MatchOutcome.Victory) {
          thaiVoiceEngine.triggerCommanderDialogue(playerFactionId, 'victory', true);
        } else if (ev.outcome === MatchOutcome.Defeat) {
          thaiVoiceEngine.triggerCommanderDialogue(playerFactionId, 'defeat', true);
        }
      } else if (ev.type === 'simulation_reset') {
        matchBuildingsDestroyedRef.current = 0;
        clearAllAlertTimers();
        setBattleAlerts([]);
        setMinimapMarkers([]);
        thaiVoiceEngine.triggerCommanderDialogue(ev.config.playerFactionId, 'game_start');
      }
    });
    return unsub;
  }, [clearAllAlertTimers, pushAlert, pushMinimapMarker]);

  // Keep SoundEngine, ThaiVoiceActingEngine & 3D Renderer synchronized whenever GameSettings change
  useEffect(() => {
    saveGameSettings(settings);
    const safeMaster = Number.isFinite(settings.masterVolume) ? settings.masterVolume : 0.85;
    const safeSfx = Number.isFinite(settings.sfxVolume) ? settings.sfxVolume : 0.85;
    const safeMusic = Number.isFinite(settings.musicVolume) ? settings.musicVolume : 0.72;
    const safeVoice = Number.isFinite(settings.voiceVolume) ? settings.voiceVolume : 0.92;
    soundRef.current?.setMasterVolume(safeMaster);
    soundRef.current?.setSfxVolume(safeSfx);
    soundRef.current?.setMusicVolume(safeMusic);
    soundRef.current?.setMuted(Boolean(settings.muted));
    thaiVoiceEngine.setMasterVolume(safeMaster);
    thaiVoiceEngine.setVoiceVolume(safeVoice);
    thaiVoiceEngine.setVoiceMuted(Boolean(settings.voiceMuted));
    thaiVoiceEngine.setGlobalMuted(Boolean(settings.muted));
    thaiVoiceEngine.setVoiceLanguage(settings.subtitleLanguage === 'en' ? 'en' : 'th');
    engineRef.current?.applySettings(settings);
  }, [settings]);

  // Automatically start the 20-track war soundtrack normally + gentle voice ducking & optional subtitles
  useEffect(() => {
    const unsubMusic = soundRef.current?.subscribeMusic((st) => {
      setCurrentMusicTitle(st.currentTrack.title);
    });
    const unsubSpeak = thaiVoiceEngine.subscribeSpeaking((speaking) => {
      soundRef.current?.setVoiceDucking(speaking);
    });
    const unsubSubtitle = thaiVoiceEngine.subscribeSubtitle((payload: VoiceSubtitlePayload) => {
      if (!settingsRef.current.showSubtitles) return;
      const selectedUnit = simRef.current?.getUnits().find((u) => u.selected && u.team === PLAYER_TEAM);
      const effectiveUnitClassId = payload.unitClassId ?? selectedUnit?.classId;
      const speakerTh =
        payload.speaker ??
        (effectiveUnitClassId ? UNIT_TEMPLATES[effectiveUnitClassId].name : 'ศูนย์สื่อสารยุทธวิธี');
      const speakerEn =
        payload.speakerEn ??
        (effectiveUnitClassId ? UNIT_TEMPLATES[effectiveUnitClassId].designation : 'TACTICAL COMMS');
      setActiveSubtitle({
        id: payload.id || subtitleSeqRef.current++,
        speaker: speakerTh,
        speakerEn,
        line: payload.line,
        lineEn: payload.lineEn,
        factionId: payload.factionId,
        unitClassId: effectiveUnitClassId,
        expiresAt: Date.now() + 3600,
      });
      if (subtitleTimerRef.current !== null) {
        window.clearTimeout(subtitleTimerRef.current);
      }
      subtitleTimerRef.current = window.setTimeout(() => {
        setActiveSubtitle(null);
      }, 3600);
    });
    const unlockAudio = () => {
      soundRef.current?.unlockAndStartMusic();
    };
    window.addEventListener('pointerdown', unlockAudio, { passive: true });
    window.addEventListener('keydown', unlockAudio, { passive: true });
    return () => {
      unsubMusic?.();
      unsubSpeak();
      unsubSubtitle();
      if (subtitleTimerRef.current !== null) {
        window.clearTimeout(subtitleTimerRef.current);
      }
      window.removeEventListener('pointerdown', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
      thaiVoiceEngine.stopCurrentSpeech();
      soundRef.current?.dispose();
    };
  }, []);

  const isPortraitBlocked = layoutMode === 'mobile_portrait' && !allowPortraitPlay;
  const isMobileHud = layoutMode !== 'desktop';
  const isModalOverlayOpen =
    unitProfileModal.open ||
    showTechTree ||
    showMedals ||
    showAiDashboard ||
    showSettings ||
    showSetup ||
    showMultiplayerLobby ||
    chronicleFactionId !== null;
  const isModalOverlayOpenRef = useRef(isModalOverlayOpen);
  isModalOverlayOpenRef.current = isModalOverlayOpen;

  useEffect(() => {
    engineRef.current?.setRenderPaused(isModalOverlayOpen);
  }, [isModalOverlayOpen]);

  // Mount Three.js 3D Battlefield inside dedicated host div only when actively in battle
  useEffect(() => {
    if (appScreen !== 'battle' || isPortraitBlocked || showUnitGenerator) return;
    const host = viewportHostRef.current;
    const sim = simRef.current;
    const sound = soundRef.current;
    if (!host || !sim || !sound) return;

    const engine = new NeonBattlefield3D({
      container: host,
      simulation: sim,
      sound,
      initialSettings: settingsRef.current,
      onViewportChange: (vp) => setViewport(vp),
      onPlacementFinished: () => setPlacementMode(null),
      onSuperweaponFired: () => setSuperweaponMode(false),
      onSuperweaponTargetPicked: (tile) => {
        setSuperweaponMode(false);
        setPendingNuclearTarget(tile);
        soundRef.current?.playUiModalOpen();
      },
      onRadarModeChanged: (active) => setRadarTargetMode(active),
      onAbilityTargetChanged: (abilityId) => setActiveAbilityTargetId(abilityId),
      onAttackMoveChanged: (active) => setAttackMoveMode(active),
      onRepairModeChanged: (active) => setRepairMode(active),
      onTacticalZoomChanged: (active) => setTacticalZoom(active),
      onTouchSelectBoxChanged: (active) => setTouchSelectBoxMode(active),
    });
    engine.setRenderPaused(isModalOverlayOpenRef.current);
    engineRef.current = engine;

    const syncInterval = window.setInterval(() => {
      if (!document.hidden && !isModalOverlayOpenRef.current) {
        setSnapshot(sim.getSnapshot());
      }
    }, 150);

    return () => {
      window.clearInterval(syncInterval);
      engine.dispose();
      engineRef.current = null;
    };
  }, [appScreen, isPortraitBlocked, isMobileHud, showUnitGenerator]);

  const refreshNow = useCallback(() => {
    if (simRef.current) setSnapshot(simRef.current.getSnapshot());
  }, []);

  const handleStartPlacement = useCallback((typeId: BuildingTypeId | null) => {
    setPlacementMode(typeId);
    if (typeId) {
      setSuperweaponMode(false);
      setActiveAbilityTargetId(null);
      setRepairMode(false);
      engineRef.current?.setAbilityTargetMode(null);
    }
    engineRef.current?.setPlacementMode(typeId);
  }, []);

  const handleRotatePlacement = useCallback(() => {
    engineRef.current?.rotatePlacement();
  }, []);

  const handleQueueUnit = useCallback(
    (classId: UnitClassId): boolean => {
      const ok = Boolean(simRef.current?.queueUnitProduction(classId, PLAYER_TEAM));
      if (ok) soundRef.current?.playSelect();
      else soundRef.current?.playInvalid();
      refreshNow();
      return ok;
    },
    [refreshNow],
  );

  const handleCancelProduction = useCallback(
    (jobId: string) => {
      const ok = simRef.current?.cancelProductionJob(jobId, PLAYER_TEAM);
      if (ok) soundRef.current?.playSelect();
      refreshNow();
    },
    [refreshNow],
  );

  const handleSetRallyToViewport = useCallback(() => {
    const sim = simRef.current;
    if (!sim || !viewport) return;
    sim.setRallyPoint(viewport.centerCol, viewport.centerRow, PLAYER_TEAM);
    soundRef.current?.playSelect();
    refreshNow();
  }, [viewport, refreshNow]);

  const handleStartResearch = useCallback(
    (upgradeId: TechUpgradeId): boolean => {
      const ok = Boolean(simRef.current?.startResearch(upgradeId, PLAYER_TEAM));
      if (ok) soundRef.current?.playSelect();
      else soundRef.current?.playInvalid();
      refreshNow();
      return ok;
    },
    [refreshNow],
  );

  const handleActivateSuperweapon = useCallback(() => {
    const sim = simRef.current;
    if (sim && !sim.getSnapshot().superweaponReady) {
      soundRef.current?.playInvalid();
      return;
    }
    const next = !superweaponMode;
    setSuperweaponMode(next);
    if (next) {
      setPlacementMode(null);
      setActiveAbilityTargetId(null);
      setRepairMode(false);
      engineRef.current?.setAbilityTargetMode(null);
    }
    engineRef.current?.setSuperweaponMode(next);
  }, [superweaponMode]);

  const handleActivateAbility = useCallback(
    (abilityId: string | null) => {
      if (abilityId) {
        const sim = simRef.current;
        const st = sim?.getTacticalAbilityStatuses(PLAYER_TEAM).find((a) => a.abilityId === abilityId);
        if (st && (!st.unlocked || st.cooldownRemaining > 0.05 || !st.canAfford)) {
          soundRef.current?.playInvalid();
          triggerSelectedUnitVoice('ability_cooldown');
          return;
        }
      }
      setActiveAbilityTargetId(abilityId);
      if (abilityId) {
        setPlacementMode(null);
        setSuperweaponMode(false);
        setRepairMode(false);
        setAttackMoveMode(false);
        soundRef.current?.playSelect();
        triggerSelectedUnitVoice('ability_activated');
      }
      engineRef.current?.setAbilityTargetMode(abilityId);
    },
    [triggerSelectedUnitVoice],
  );

  const pushTacticalSubtitle = useCallback(
    (speaker: string, speakerEn: string, line: string, lineEn?: string, unitClassId?: UnitClassId) => {
      const factionId = simRef.current?.getTeamInfo(PLAYER_TEAM).factionId ?? FactionId.NovaAlliance;
      // Always dub every tactical caption/subtitle with balanced Thai voice acting
      thaiVoiceEngine.speakThaiBriefing({
        text: line,
        factionId,
        speaker,
        cooldownKey: `tactical_sub:${speaker}:${line.slice(0, 28)}`,
        cooldownMs: 2500,
        useRadioFx: true,
      });
      if (!settingsRef.current.showSubtitles) return;
      setActiveSubtitle({
        id: subtitleSeqRef.current++,
        speaker,
        speakerEn,
        line,
        lineEn,
        factionId,
        unitClassId,
        expiresAt: Date.now() + 4200,
      });
      if (subtitleTimerRef.current !== null) {
        window.clearTimeout(subtitleTimerRef.current);
      }
      subtitleTimerRef.current = window.setTimeout(() => {
        setActiveSubtitle(null);
      }, 4200);
    },
    [],
  );

  const handleToggleSubtitles = useCallback(() => {
    setSettings((prev) => {
      const nextEnabled = !prev.showSubtitles;
      const next = { ...prev, showSubtitles: nextEnabled };
      if (nextEnabled) {
        const factionId = simRef.current?.getTeamInfo(PLAYER_TEAM).factionId ?? FactionId.NovaAlliance;
        const line = 'เปิดใช้งานระบบซับไตเติลสื่อสารและเรดาร์ยุทธวิธีเรียบร้อยแล้ว ผู้บัญชาการ';
        setActiveSubtitle({
          id: subtitleSeqRef.current++,
          speaker: 'ศูนย์บัญชาการยุทธวิธี',
          speakerEn: 'COMMAND HQ',
          line,
          lineEn: 'Tactical communication subtitle feed online, Commander.',
          factionId,
          expiresAt: Date.now() + 4200,
        });
        thaiVoiceEngine.speakThaiBriefing({
          text: line,
          factionId,
          speaker: 'ศูนย์บัญชาการยุทธวิธี',
          force: true,
          useRadioFx: true,
        });
        if (subtitleTimerRef.current !== null) {
          window.clearTimeout(subtitleTimerRef.current);
        }
        subtitleTimerRef.current = window.setTimeout(() => {
          setActiveSubtitle(null);
        }, 4200);
      } else {
        setActiveSubtitle(null);
      }
      return next;
    });
    soundRef.current?.playSelect();
  }, []);

  const handleUpgradeMapControlBuilding = useCallback(
    (buildingId: string) => {
      const ok = simRef.current?.upgradeMapControlBuilding(buildingId, PLAYER_TEAM);
      if (ok) soundRef.current?.playReadyChime();
      else soundRef.current?.playInvalid();
      refreshNow();
    },
    [refreshNow],
  );

  const handleUpgradeRefineryBuilding = useCallback(
    (buildingId: string) => {
      const ok = simRef.current?.upgradeRefineryBuilding(buildingId, PLAYER_TEAM);
      if (ok) {
        soundRef.current?.playReadyChime();
        pushTacticalSubtitle(
          'วิศวกรโรงกลั่นแร่',
          'REFINERY ENGINEER',
          'อัปเกรดโครงสร้างโรงกลั่นแร่สำเร็จ กำลังการผลิตและสายพานลำเลียงทำงานเต็มพิกัด!',
          'Mineral Refinery upgrade complete. Extraction throughput increased!',
        );
      } else {
        soundRef.current?.playInvalid();
      }
      refreshNow();
    },
    [refreshNow, pushTacticalSubtitle],
  );

  const handleUpgradePowerReactorBuilding = useCallback(
    (buildingId: string) => {
      const ok = simRef.current?.upgradePowerReactorBuilding(buildingId, PLAYER_TEAM);
      if (ok) {
        soundRef.current?.playReadyChime();
        pushTacticalSubtitle(
          'วิศวกรโครงข่ายพลังงาน',
          'POWER GRID ENGINEER',
          'อัปเกรดเตาปฏิกรณ์นิวเคลียร์สำเร็จ กำลังไฟฟ้าและระบบสำรองพลังงานเพิ่มขึ้นแล้ว!',
          'Nuclear Power Plant upgraded. Grid output and reserve storage increased!',
        );
      } else {
        soundRef.current?.playInvalid();
      }
      refreshNow();
    },
    [refreshNow, pushTacticalSubtitle],
  );

  const handleTriggerSuperWeapon = useCallback(
    (id: TacticalSuperWeaponId) => {
      const sim = simRef.current;
      if (!sim) return;
      const sw = sim.getTacticalSuperWeaponStatuses(PLAYER_TEAM)[id];
      if (!sw) return;

      if (id === 'nuclear') {
        if (superweaponMode) {
          setSuperweaponMode(false);
          engineRef.current?.setSuperweaponMode(false);
          return;
        }
        if (sw.state !== 'ready') {
          soundRef.current?.playInvalid();
          return;
        }
        setSuperweaponMode(true);
        setRadarTargetMode(false);
        setPlacementMode(null);
        setActiveAbilityTargetId(null);
        setRepairMode(false);
        engineRef.current?.setSuperweaponMode(true);
        soundRef.current?.playSelect();
        pushTacticalSubtitle(
          'ศูนย์ควบคุมนิวเคลียร์',
          'NUCLEAR SILO COMMAND',
          'ระบบเล็งเป้าขีปนาวุธนิวเคลียร์พร้อมแล้ว กรุณาคลิกเลือกพิกัดเป้าหมายบนสนามรบ',
          'Nuclear targeting active. Select strike coordinates on the battlefield.',
        );
        return;
      }

      if (id === 'nucleus') {
        if (sw.state !== 'ready') {
          soundRef.current?.playInvalid();
          return;
        }
        if (sim.activateNucleusOverload(PLAYER_TEAM)) {
          soundRef.current?.playReadyChime();
          pushTacticalSubtitle(
            'แกนพลังงานนิวเคลียส',
            'NUCLEUS CORE',
            `เปิดใช้งาน NUCLEUS OVERLOAD! เพิ่มพลังโจมตี +35% และชาร์จโล่พลังงานต่อเนื่อง ${SUPER_WEAPON_CONFIGS.nucleus.durationSeconds} วินาที`,
            'Nucleus Overload engaged! Allied firepower boosted by 35% and shields surging.',
          );
          refreshNow();
        } else {
          soundRef.current?.playInvalid();
        }
        return;
      }

      if (id === 'radar') {
        if (radarTargetMode) {
          setRadarTargetMode(false);
          engineRef.current?.setRadarTargetMode(false);
          return;
        }
        if (sw.state !== 'ready') {
          soundRef.current?.playInvalid();
          return;
        }
        setRadarTargetMode(true);
        setSuperweaponMode(false);
        setPlacementMode(null);
        setActiveAbilityTargetId(null);
        setRepairMode(false);
        engineRef.current?.setRadarTargetMode(true);
        soundRef.current?.playSelect();
        pushTacticalSubtitle(
          'ศูนย์เรดาร์ยุทธวิธี',
          'TACTICAL RADAR',
          'พร้อมส่งคลื่นสแกนเรดาร์ คลิกพิกัดบนสนามรบเพื่อเปิดหมอกสงครามและตรวจจับหน่วยพรางตัว',
          'Tactical Radar ready. Select target sector to clear Fog of War temporarily.',
        );
      }
    },
    [superweaponMode, radarTargetMode, refreshNow, pushTacticalSubtitle],
  );

  const handleConfirmNuclearLaunch = useCallback(() => {
    const sim = simRef.current;
    if (!sim || !pendingNuclearTarget) return;
    const target = pendingNuclearTarget;
    setPendingNuclearTarget(null);
    if (sim.fireSuperweapon(target, PLAYER_TEAM)) {
      soundRef.current?.playReadyChime();
      pushTacticalSubtitle(
        'ศูนย์ควบคุมนิวเคลียร์',
        'STRATEGIC COMMAND',
        `ยืนยันคำสั่ง! ปล่อยขีปนาวุธนิวเคลียร์สู่พิกัด (${Math.round(target.col)}, ${Math.round(target.row)}) แล้ว!`,
        `Launch confirmed! Nuclear warhead inbound to sector (${Math.round(target.col)}, ${Math.round(target.row)}).`,
      );
      refreshNow();
    } else {
      soundRef.current?.playInvalid();
    }
  }, [pendingNuclearTarget, refreshNow, pushTacticalSubtitle]);

  const handleToggleRepairMode = useCallback(() => {
    const next = !repairMode;
    setRepairMode(next);
    if (next) {
      setPlacementMode(null);
      setSuperweaponMode(false);
      setActiveAbilityTargetId(null);
      setAttackMoveMode(false);
      engineRef.current?.setAbilityTargetMode(null);
    }
    soundRef.current?.playSelect();
    engineRef.current?.setRepairMode(next);
  }, [repairMode]);

  // F1-F6 + T (Tech Tree) + U (Unit Inspector) + I (Nuclear Strike) + P (Patrol) PC RTS Hotkeys
  useEffect(() => {
    if (appScreen !== 'battle' || showSetup || showSettings || showUnitGenerator) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }
      if (e.code === 'KeyT' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        setShowTechTree((v) => {
          const next = !v;
          if (next) soundRef.current?.playUiModalOpen();
          else soundRef.current?.playUiModalClose();
          return next;
        });
        return;
      }
      if (showTechTree || unitProfileModal.open) return;
      if (e.code === 'KeyU' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        const firstSel = simRef.current?.getUnits().find((u) => u.selected && u.team === PLAYER_TEAM);
        setUnitProfileModal({ open: true, unitClassId: firstSel?.classId });
        soundRef.current?.playUiModalOpen();
        return;
      }
      if (e.code === 'KeyI' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        handleActivateSuperweapon();
        return;
      }
      if (e.code === 'KeyZ' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        handleTriggerSuperWeapon('nuclear');
        return;
      }
      if (e.code === 'KeyX' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        handleTriggerSuperWeapon('nucleus');
        return;
      }
      if (e.code === 'KeyC' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        handleTriggerSuperWeapon('radar');
        return;
      }
      if (e.code === 'KeyP' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const sim = simRef.current;
        if (sim && viewport && sim.getSelectedUnitIds().length > 0) {
          e.preventDefault();
          sim.setSelectedUnitsStance(UnitStance.Aggressive);
          sim.orderSelectedUnitsAttackMove({
            col: Math.round(viewport.centerCol),
            row: Math.round(viewport.centerRow),
          });
          soundRef.current?.playSelect();
          refreshNow();
        }
        return;
      }
      if (!/^F[1-6]$/.test(e.key)) return;
      const sim = simRef.current;
      if (!sim) return;
      const abilities = sim.getTacticalAbilityStatuses(PLAYER_TEAM);
      const matched = abilities.find((ab) => TACTICAL_ABILITY_MAP[ab.abilityId]?.hotkey === e.key);
      if (!matched) return;
      e.preventDefault();
      if (!matched.unlocked || matched.cooldownRemaining > 0.05 || !matched.canAfford) {
        soundRef.current?.playInvalid();
        return;
      }
      handleActivateAbility(activeAbilityTargetId === matched.abilityId ? null : matched.abilityId);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    appScreen,
    showSetup,
    showSettings,
    showUnitGenerator,
    showTechTree,
    unitProfileModal.open,
    viewport,
    activeAbilityTargetId,
    handleActivateAbility,
    handleActivateSuperweapon,
    handleTriggerSuperWeapon,
    refreshNow,
  ]);

  const handleNavigateTile = useCallback((col: number, row: number) => {
    engineRef.current?.focusOnTile(col, row);
  }, []);

  const handlePingTile = useCallback(
    (col: number, row: number) => {
      pushMinimapMarker(col, row, 'ping');
      pushAlert('สัญญาณ Ping พิกัด', `พิกัดแผนที่ (${Math.round(col)}, ${Math.round(row)})`, 'ping', col, row);
      soundRef.current?.playGroupChime();
    },
    [pushMinimapMarker, pushAlert],
  );

  const handleFocusBase = useCallback(() => {
    engineRef.current?.focusOnPlayerBase();
  }, []);

  const handleTogglePause = useCallback(() => {
    simRef.current?.togglePaused();
    refreshNow();
  }, [refreshNow]);

  const handleToggleMute = useCallback(() => {
    setSettings((prev) => ({ ...prev, muted: !prev.muted }));
  }, []);

  const handleStartMatch = useCallback((config: MatchConfig) => {
    if (!simRef.current) return;
    setPlacementMode(null);
    setSuperweaponMode(false);
    setActiveAbilityTargetId(null);
    setAttackMoveMode(false);
    setRepairMode(false);
    setShowSetup(false);
    setShowSettings(false);
    setUnitProfileModal({ open: false });
    setMenuFactionId(config.playerFactionId);
    if (config.playerTeamColorIndex !== undefined) {
      setMenuTeamColorIndex(config.playerTeamColorIndex);
    }
    setLoadingConfig(config);
    setAppScreen('loading');
  }, []);

  const handleQuickStartFromMenu = useCallback(
    (factionId: FactionId) => {
      const baseCfg = simRef.current?.getConfig() ?? snapshot.config;
      handleStartMatch({
        ...baseCfg,
        playerFactionId: factionId,
        playerTeamColorIndex: menuTeamColorIndex,
        seed: generateRandomMapSeed(),
      });
    },
    [handleStartMatch, menuTeamColorIndex, snapshot.config],
  );

  const handleLoadingComplete = useCallback(() => {
    setAppScreen('battle');
    setLoadingConfig(null);
    refreshNow();
  }, [refreshNow]);

  const handleCancelLoading = useCallback(() => {
    setLoadingConfig(null);
    setAppScreen('menu');
    soundRef.current?.playSelect();
  }, []);

  const loadingPipelineHooks = useMemo<LoadingPipelineHooks | undefined>(() => {
    if (!loadingConfig) return undefined;
    return {
      onLoadWorldAssets: () => {
        simRef.current?.startNewMatch(loadingConfig);
      },
      onLoadTerrainAndResources: () => {
        const sim = simRef.current;
        if (!sim) return;
        sim.setDayNightPhase('day');
        sim.setWeather(WeatherType.Clear, 999999);
        sim.setEnvironmentLocked(true);
      },
      onInitializeCombatAndUi: () => {
        refreshNow();
      },
      onValidateReadiness: () => {
        const sim = simRef.current;
        if (!sim) {
          return {
            valid: false,
            unitCount: 0,
            buildingCount: 0,
            teamCount: 0,
            reason: 'ไม่พบระบบจำลองการรบหลัก (Simulation unavailable)',
          };
        }
        const units = sim.getUnits();
        const buildings = sim.getBuildings();
        const playerBuildings = sim.getBuildingsForTeam(PLAYER_TEAM);
        const cfg = sim.getConfig();
        const valid = playerBuildings.length > 0 && buildings.length >= 2 && units.length > 0;
        return {
          valid,
          unitCount: units.length,
          buildingCount: buildings.length,
          teamCount: cfg.teamCount,
          reason: valid ? undefined : 'ฐานบัญชาการหรือยูนิตเริ่มต้นยังไม่พร้อมใช้งาน',
        };
      },
    };
  }, [loadingConfig, refreshNow]);

  const handleReturnToMenu = useCallback(() => {
    setPlacementMode(null);
    setSuperweaponMode(false);
    setActiveAbilityTargetId(null);
    setAttackMoveMode(false);
    setRepairMode(false);
    setShowSetup(false);
    setAppScreen('menu');
    soundRef.current?.playSelect();
  }, []);

  const handleToggleMusicMute = useCallback(() => {
    const next = soundRef.current?.toggleMusicMuted() ?? !musicMuted;
    setMusicMuted(next);
  }, [musicMuted]);

  const handleReplay = useCallback(() => {
    const sim = simRef.current;
    if (!sim) return;
    const cfg = sim.getConfig();
    handleStartMatch(cfg);
  }, [handleStartMatch]);

  const handleSaveMatch = useCallback((): boolean => {
    const sim = simRef.current;
    if (!sim) return false;
    const saved = sim.saveMatchToStorage();
    if (saved) {
      setHasSavedMatch(true);
      soundRef.current?.playSelect();
      refreshNow();
    } else {
      soundRef.current?.playInvalid();
    }
    return saved;
  }, [refreshNow]);

  const handleLoadMatch = useCallback((): boolean => {
    const sim = simRef.current;
    if (!sim) return false;
    const loaded = sim.loadMatchFromStorage();
    if (loaded) {
      setHasSavedMatch(hasSavedMatchInStorage());
      setPlacementMode(null);
      setSuperweaponMode(false);
      setRadarTargetMode(false);
      setPendingNuclearTarget(null);
      setActiveAbilityTargetId(null);
      setAttackMoveMode(false);
      setRepairMode(false);
      setAppScreen('battle');
      soundRef.current?.playSelect();
      refreshNow();
    } else {
      soundRef.current?.playInvalid();
    }
    return loaded;
  }, [refreshNow]);

  const handleRecallGroup = useCallback(
    (group: number) => {
      simRef.current?.recallControlGroup(group);
      refreshNow();
    },
    [refreshNow],
  );

  const handleAssignGroup = useCallback(
    (group: number) => {
      simRef.current?.assignControlGroup(group);
      soundRef.current?.playGroupChime();
      refreshNow();
    },
    [refreshNow],
  );

  const handleSetStance = useCallback(
    (stance: UnitStance) => {
      simRef.current?.setSelectedUnitsStance(stance);
      soundRef.current?.playSelect();
      triggerSelectedUnitVoice(
        stance === UnitStance.Defensive
          ? 'defensive_stance'
          : stance === UnitStance.HoldFire
            ? 'hold_position'
            : 'attack_command',
      );
      refreshNow();
    },
    [refreshNow, triggerSelectedUnitVoice],
  );

  const handleSetFormation = useCallback(
    (formation: FormationType) => {
      simRef.current?.setFormation(formation);
      soundRef.current?.playSelect();
      refreshNow();
    },
    [refreshNow],
  );

  const handleResupplyUnits = useCallback(() => {
    const ok = simRef.current?.orderSelectedUnitsResupply();
    if (ok) {
      soundRef.current?.playSelect();
      triggerSelectedUnitVoice('retreat');
    } else {
      soundRef.current?.playInvalid();
      triggerSelectedUnitVoice('ability_cooldown');
    }
    refreshNow();
  }, [refreshNow, triggerSelectedUnitVoice]);

  const handleToggleTacticalZoom = useCallback(() => {
    engineRef.current?.toggleTacticalZoom();
    soundRef.current?.playSelect();
  }, []);

  const handleToggleTouchSelectBox = useCallback(() => {
    const next = !touchSelectBoxMode;
    setTouchSelectBoxMode(next);
    if (next) {
      setPlacementMode(null);
      setSuperweaponMode(false);
      setRepairMode(false);
    }
    engineRef.current?.setTouchSelectBoxMode(next);
    soundRef.current?.playSelect();
  }, [touchSelectBoxMode]);

  const handleToggleAttackMove = useCallback(() => {
    const next = !attackMoveMode;
    setAttackMoveMode(next);
    engineRef.current?.setAttackMoveMode(next);
  }, [attackMoveMode]);

  const handleStopUnits = useCallback(() => {
    simRef.current?.stopSelectedUnits();
    soundRef.current?.playStop();
    triggerSelectedUnitVoice('stop_command');
    refreshNow();
  }, [refreshNow, triggerSelectedUnitVoice]);

  const handleHoldPosition = useCallback(() => {
    simRef.current?.stopSelectedUnits();
    simRef.current?.setSelectedUnitsStance(UnitStance.HoldFire);
    soundRef.current?.playStop();
    triggerSelectedUnitVoice('hold_position');
    refreshNow();
  }, [refreshNow, triggerSelectedUnitVoice]);

  const handlePatrolUnits = useCallback(() => {
    const sim = simRef.current;
    if (!sim || !viewport) return;
    sim.setSelectedUnitsStance(UnitStance.Aggressive);
    sim.orderSelectedUnitsAttackMove({
      col: Math.round(viewport.centerCol),
      row: Math.round(viewport.centerRow),
    });
    soundRef.current?.playSelect();
    refreshNow();
  }, [viewport, refreshNow]);

  const handleSelectSingleUnit = useCallback(
    (unitId: string) => {
      const sim = simRef.current;
      if (!sim) return;
      sim.selectUnits([unitId], false);
      const unit = sim.getUnits().find((u) => u.id === unitId);
      if (unit) {
        engineRef.current?.focusOnTile(unit.col, unit.row);
      }
      refreshNow();
    },
    [refreshNow],
  );

  const handleSelectUnitsByClass = useCallback(
    (classId: UnitClassId) => {
      const sim = simRef.current;
      if (!sim) return;
      const matches = sim
        .getUnits()
        .filter((u) => u.team === PLAYER_TEAM && u.classId === classId);
      if (matches.length === 0) return;
      sim.selectUnits(
        matches.map((u) => u.id),
        false,
      );
      engineRef.current?.focusOnTile(matches[0].col, matches[0].row);
      soundRef.current?.playSelect();
      refreshNow();
    },
    [refreshNow],
  );

  const handleSetGameSpeed = useCallback(
    (speed: number) => {
      const clamped = Math.max(0.5, Math.min(4, speed));
      setSettings((prev) => ({ ...prev, gameSpeed: clamped }));
      const sim = simRef.current;
      if (sim && sim.getSnapshot().paused) {
        sim.togglePaused();
      }
      soundRef.current?.playSelect();
      refreshNow();
    },
    [refreshNow],
  );

  const handleClearSelection = useCallback(() => {
    simRef.current?.clearSelection();
    refreshNow();
  }, [refreshNow]);

  const handleInspectEnemyUnit = useCallback(
    (unitId: string | null, focusCamera = false) => {
      const sim = simRef.current;
      if (!sim) return;
      sim.inspectEnemyUnit(unitId);
      if (unitId && focusCamera) {
        const u = sim.getUnits().find((item) => item.id === unitId);
        if (u) engineRef.current?.focusOnTile(u.col, u.row);
      }
      soundRef.current?.playSelect();
      refreshNow();
    },
    [refreshNow],
  );

  const handleInspectEnemyBuilding = useCallback(
    (buildingId: string | null, focusCamera = false) => {
      const sim = simRef.current;
      if (!sim) return;
      sim.inspectEnemyBuilding(buildingId);
      if (buildingId && focusCamera) {
        const b = sim.getBuildings().find((item) => item.id === buildingId);
        if (b) engineRef.current?.focusOnTile(b.col, b.row);
      }
      soundRef.current?.playSelect();
      refreshNow();
    },
    [refreshNow],
  );

  const handleSellBuilding = useCallback(
    (buildingId: string) => {
      simRef.current?.sellBuilding(buildingId);
      soundRef.current?.playBuildingPlaced();
      refreshNow();
    },
    [refreshNow],
  );

  const handleRepairBuilding = useCallback(
    (buildingId: string) => {
      const res = simRef.current?.toggleRepairBuilding(buildingId, PLAYER_TEAM);
      if (res && !res.ok) soundRef.current?.playInvalid();
      refreshNow();
    },
    [refreshNow],
  );

  const handleConvertWallToGate = useCallback(
    (buildingId: string) => {
      const res = simRef.current?.convertWallToGate(buildingId, PLAYER_TEAM);
      if (res && !res.ok) soundRef.current?.playInvalid();
      refreshNow();
    },
    [refreshNow],
  );

  const handleToggleWallGate = useCallback(
    (buildingId: string) => {
      const res = simRef.current?.toggleWallGate(buildingId, undefined, PLAYER_TEAM);
      if (res && !res.ok) soundRef.current?.playInvalid();
      refreshNow();
    },
    [refreshNow],
  );

  const handleRepairUnit = useCallback(
    (unitId: string) => {
      const res = simRef.current?.toggleRepairUnit(unitId, PLAYER_TEAM);
      if (res && !res.ok) soundRef.current?.playInvalid();
      refreshNow();
    },
    [refreshNow],
  );

  const handleDismissAlert = useCallback((id: string) => {
    const tid = alertTimersRef.current.get(id);
    if (tid !== undefined) {
      window.clearTimeout(tid);
      alertTimersRef.current.delete(id);
    }
    setBattleAlerts((prev) => prev.filter((a) => a.id !== id));
  }, []);

  const handleOpenUnitGenerator = useCallback(() => {
    setPlacementMode(null);
    setSuperweaponMode(false);
    setActiveAbilityTargetId(null);
    setAttackMoveMode(false);
    setRepairMode(false);
    setShowSetup(false);
    setShowSettings(false);
    setUnitProfileModal({ open: false });
    setShowUnitGenerator(true);
    soundRef.current?.playSelect();
  }, []);

  const handleOpenUnitProfile = useCallback((unitClassId?: UnitClassId) => {
    setShowSetup(false);
    setShowSettings(false);
    setUnitProfileModal({ open: true, unitClassId });
    soundRef.current?.playSelect();
  }, []);

  const handleDeployGeneratedUnit = useCallback(
    (unit: UnitGeneratorRecord) => {
      const deployed = simRef.current?.deployGeneratedUnit(unit, PLAYER_TEAM);
      if (deployed) soundRef.current?.playReadyChime();
      else soundRef.current?.playInvalid();
      setShowUnitGenerator(false);
      refreshNow();
    },
    [refreshNow],
  );

  if (showUnitGenerator) {
    return (
      <UnitGeneratorStudio
        sound={soundRef.current!}
        onReturnToBattlefield={() => setShowUnitGenerator(false)}
        onDeployToBattlefield={handleDeployGeneratedUnit}
      />
    );
  }

  if (appScreen === 'loading' && loadingConfig) {
    return (
      <MatchLoadingScreen
        config={loadingConfig}
        currentTrackTitle={currentMusicTitle}
        sound={soundRef.current}
        muted={settings.muted}
        masterVolume={settings.masterVolume}
        pipelineHooks={loadingPipelineHooks}
        onToggleMute={handleToggleMute}
        onCancel={handleCancelLoading}
        onComplete={handleLoadingComplete}
      />
    );
  }

  if (appScreen === 'menu') {
    return (
      <>
        <MainMenuScreen
          sound={soundRef.current!}
          muted={settings.muted}
          musicMuted={musicMuted}
          selectedFactionId={menuFactionId}
          selectedTeamColorIndex={menuTeamColorIndex}
          initialConfig={snapshot.config}
          onSelectFaction={setMenuFactionId}
          onSelectTeamColorIndex={setMenuTeamColorIndex}
          onOpenFactionChronicle={(fId) => {
            setMenuFactionId(fId);
            setChronicleInitialTab('faction');
            setChronicleFactionId(fId);
          }}
          onOpenWorldChronicle={() => {
            setChronicleInitialTab('world');
            setChronicleFactionId(menuFactionId);
          }}
          onQuickStartMatch={handleQuickStartFromMenu}
          onOpenCampaign={() => {
            setSetupInitialMode(GameModeId.Campaign);
            setShowSetup(true);
          }}
          onOpenSkirmish={() => {
            setSetupInitialMode(GameModeId.Skirmish);
            setShowSetup(true);
          }}
          onOpenMultiplayer={() => setShowMultiplayerLobby(true)}
          onOpenTechDatabase={() => setShowTechTree(true)}
          onOpenProfilesAndVoice={() => handleOpenUnitProfile()}
          onOpenUnitGenerator={handleOpenUnitGenerator}
          onOpenMedals={() => setShowMedals(true)}
          onOpenAiDashboard={() => {
            setAiDashRefreshSeq((n) => n + 1);
            setShowAiDashboard(true);
          }}
          onOpenFactionHall={(fId) => {
            setMenuFactionId(fId);
            setShowFactionHall(true);
          }}
          unlockedMedalCount={achievementsSnap.unlockedCount}
          totalMedalCount={achievementsSnap.totalCount}
          unlockedCollectionCount={hallSnap.unlockedCount}
          totalCollectionCount={hallSnap.totalCount}
          onOpenSettings={() => setShowSettings(true)}
          onToggleMute={handleToggleMute}
          onToggleMusicMute={handleToggleMusicMute}
        />

        {chronicleFactionId && (
          <FactionChronicleModal
            selectedFactionId={chronicleFactionId}
            initialTab={chronicleInitialTab}
            onSelectFaction={(fId) => {
              setMenuFactionId(fId);
              setChronicleFactionId(fId);
            }}
            onDeployToBattle={(fId) => {
              setChronicleFactionId(null);
              handleQuickStartFromMenu(fId);
            }}
            onClose={() => setChronicleFactionId(null)}
          />
        )}

        {showMultiplayerLobby && (
          <MultiplayerLobbyModal
            initialConfig={{
              ...snapshot.config,
              playerFactionId: menuFactionId,
              playerTeamColorIndex: menuTeamColorIndex,
            }}
            onStartMatch={(cfg) => {
              setShowMultiplayerLobby(false);
              handleStartMatch(cfg);
            }}
            onClose={() => {
              soundRef.current?.playUiModalClose();
              setShowMultiplayerLobby(false);
            }}
            onPlayClick={() => soundRef.current?.playUiTab()}
          />
        )}

        {showTechTree && (
          <TechTreeModal
            mode="database"
            factionId={menuFactionId}
            onClose={() => {
              soundRef.current?.playUiModalClose();
              setShowTechTree(false);
            }}
            onPlayClick={() => soundRef.current?.playUiTab()}
          />
        )}

        {unitProfileModal.open && (
          <UnitProfileModal
            initialUnitClassId={unitProfileModal.unitClassId}
            playerFactionId={menuFactionId}
            onClose={() => setUnitProfileModal({ open: false })}
            onOpenUnitGenerator={handleOpenUnitGenerator}
          />
        )}

        {showSetup && (
          <LaunchOverlay
            initialConfig={{
              ...snapshot.config,
              playerFactionId: menuFactionId,
              playerTeamColorIndex: menuTeamColorIndex,
            }}
            initialMode={setupInitialMode}
            canClose={true}
            onClose={() => setShowSetup(false)}
            onStartMatch={handleStartMatch}
          />
        )}

        {showSettings && (
          <SettingsModal
            settings={settings}
            onChange={setSettings}
            onClose={() => setShowSettings(false)}
            inMatch={false}
            hasSavedMatch={hasSavedMatch}
            onLoadMatch={handleLoadMatch}
          />
        )}

        <AchievementsModal
          open={showMedals}
          snapshot={achievementsSnap}
          honorsSnapshot={honorsSnap}
          onClose={() => {
            soundRef.current?.playUiModalClose();
            setShowMedals(false);
          }}
          onResetProgress={() => {
            achievementManager.resetProgress();
            militaryHonorsManager.resetAllHonors();
          }}
          onSelectUnitProfile={(classId) => handleOpenUnitProfile(classId)}
        />

        {showAiDashboard && simRef.current && (
          <AiCommanderDashboardModal
            key={`menu-ai-dash-${aiDashRefreshSeq}`}
            open={showAiDashboard}
            summary={simRef.current.getAiDashboardSummary()}
            inMatch={false}
            onClose={() => {
              soundRef.current?.playUiModalClose();
              setShowAiDashboard(false);
            }}
            onChangeDifficulty={(diff) => {
              simRef.current?.setAiDifficulty(diff);
              setAiDashRefreshSeq((n) => n + 1);
            }}
            onResetLearningMemory={() => {
              simRef.current?.resetAiLearningMemory();
              setAiDashRefreshSeq((n) => n + 1);
            }}
          />
        )}

        <FactionHallModal
          open={showFactionHall}
          initialFactionId={menuFactionId}
          achievementsSnapshot={achievementsSnap}
          honorsSnapshot={honorsSnap}
          hallSnapshot={hallSnap}
          recentNotifications={hallNotifications}
          onDismissNotification={(id) =>
            setHallNotifications((prev) => prev.filter((n) => n.id !== id))
          }
          onTogglePinImage={(fId, assetId) => factionHallManager.togglePinToHallWall(fId, assetId)}
          onMarkImageSeen={(assetId) => factionHallManager.markAssetSeen(assetId)}
          onSelectFaction={setMenuFactionId}
          onClose={() => {
            soundRef.current?.playUiModalClose();
            setShowFactionHall(false);
          }}
        />

        <AchievementToastStack
          toasts={achievementToasts}
          medalNotifications={medalNotifications}
          onDismiss={dismissAchievementToast}
          onDismissMedal={dismissMedalNotification}
          onOpenMedals={() => setShowMedals(true)}
        />
      </>
    );
  }

  if (isPortraitBlocked) {
    return <RotateToLandscapeOverlay onContinueAnyway={() => setAllowPortraitPlay(true)} />;
  }

  const sim = simRef.current!;
  const sharedHudProps = {
    snapshot,
    map: sim.getMap(),
    fogGrid: sim.getFogGrid(),
    viewport,
    muted: settings.muted,
    placementMode,
    superweaponMode,
    attackMoveMode,
    repairMode,
    tacticalZoom,
    battleAlerts,
    minimapMarkers,
    onStartPlacement: handleStartPlacement,
    onRotatePlacement: handleRotatePlacement,
    onQueueUnit: handleQueueUnit,
    onCancelProduction: handleCancelProduction,
    onSetRallyPoint: handleSetRallyToViewport,
    onStartResearch: handleStartResearch,
    onActivateSuperweapon: handleActivateSuperweapon,
    onToggleRepairMode: handleToggleRepairMode,
    onToggleTacticalZoom: handleToggleTacticalZoom,
    onNavigateTile: handleNavigateTile,
    onPingTile: handlePingTile,
    onFocusBase: handleFocusBase,
    onTogglePause: handleTogglePause,
    onToggleMute: handleToggleMute,
    onOpenSettings: () => setShowSettings(true),
    onOpenUnitGenerator: handleOpenUnitGenerator,
    onOpenUnitProfile: handleOpenUnitProfile,
    onOpenTechTree: () => {
      soundRef.current?.playUiModalOpen();
      setShowTechTree(true);
    },
    onOpenChronicle: () => {
      soundRef.current?.playUiModalOpen();
      setChronicleInitialTab('world');
      setChronicleFactionId(snapshot.teams[PLAYER_TEAM].factionId);
    },
    onOpenMedals: () => {
      soundRef.current?.playUiModalOpen();
      setShowMedals(true);
    },
    onOpenAiDashboard: () => {
      soundRef.current?.playUiModalOpen();
      setAiDashRefreshSeq((n) => n + 1);
      setShowAiDashboard(true);
    },
    unlockedMedalCount: achievementsSnap.unlockedCount,
    totalMedalCount: achievementsSnap.totalCount,
    onRecallGroup: handleRecallGroup,
    onAssignGroup: handleAssignGroup,
    onSetStance: handleSetStance,
    onSetFormation: handleSetFormation,
    onResupplyUnits: handleResupplyUnits,
    onToggleAttackMove: handleToggleAttackMove,
    onStopUnits: handleStopUnits,
    onHoldPosition: handleHoldPosition,
    onPatrolUnits: handlePatrolUnits,
    onSelectSingleUnit: handleSelectSingleUnit,
    onSelectUnitsByClass: handleSelectUnitsByClass,
    onInspectEnemyUnit: handleInspectEnemyUnit,
    onInspectEnemyBuilding: handleInspectEnemyBuilding,
    onClearSelection: handleClearSelection,
    gameSpeed: settings.gameSpeed,
    onSetGameSpeed: handleSetGameSpeed,
    commanderLevel: Math.max(
      1,
      1 + Math.floor(achievementsSnap.totalPoints / 100) + Math.floor(snapshot.stats.enemiesDestroyed / 4),
    ),
    commanderRankTitle: achievementsSnap.commanderRankTh,
    onSellBuilding: handleSellBuilding,
    onRepairBuilding: handleRepairBuilding,
    onConvertWallToGate: handleConvertWallToGate,
    onToggleWallGate: handleToggleWallGate,
    onRepairUnit: handleRepairUnit,
    onDismissAlert: handleDismissAlert,
    onReturnToMenu: handleReturnToMenu,
    currentMusicTitle,
    activeAbilityTargetId,
    onActivateAbility: handleActivateAbility,
    onUpgradeMapControlBuilding: handleUpgradeMapControlBuilding,
    onUpgradeRefineryBuilding: handleUpgradeRefineryBuilding,
    onUpgradePowerReactorBuilding: handleUpgradePowerReactorBuilding,
    radarTargetMode,
    onTriggerSuperWeapon: handleTriggerSuperWeapon,
    subtitlesEnabled: settings.showSubtitles,
    onToggleSubtitles: handleToggleSubtitles,
  };

  return (
    <>
      {isMobileHud ? (
        <MobileLandscapeRtsUi
          {...sharedHudProps}
          touchSelectBoxMode={touchSelectBoxMode}
          onToggleTouchSelectBox={handleToggleTouchSelectBox}
        >
          {/* Dedicated empty mount host for Three.js WebGLRenderer */}
          <div ref={viewportHostRef} className="h-full w-full" />
        </MobileLandscapeRtsUi>
      ) : (
        <DesktopRtsUi {...sharedHudProps}>
          {/* Dedicated empty mount host for Three.js WebGLRenderer */}
          <div ref={viewportHostRef} className="h-full w-full" />
        </DesktopRtsUi>
      )}

      {showTechTree && (
        <TechTreeModal
          mode="ingame"
          factionId={snapshot.teams[PLAYER_TEAM].factionId}
          snapshot={snapshot}
          onStartResearch={handleStartResearch}
          onClose={() => {
            soundRef.current?.playUiModalClose();
            setShowTechTree(false);
          }}
          onPlayClick={() => soundRef.current?.playUiTab()}
        />
      )}

      {unitProfileModal.open && (
        <UnitProfileModal
          initialUnitClassId={unitProfileModal.unitClassId}
          playerFactionId={snapshot.teams[PLAYER_TEAM].factionId}
          onClose={() => setUnitProfileModal({ open: false })}
          onQueueUnit={handleQueueUnit}
          onOpenUnitGenerator={handleOpenUnitGenerator}
        />
      )}

      {chronicleFactionId && (
        <FactionChronicleModal
          selectedFactionId={chronicleFactionId}
          initialTab={chronicleInitialTab}
          inBattleMode={true}
          onSelectFaction={(fId) => setChronicleFactionId(fId)}
          onDeployToBattle={() => setChronicleFactionId(null)}
          onClose={() => {
            soundRef.current?.playUiModalClose();
            setChronicleFactionId(null);
          }}
        />
      )}

      {showSetup && (
        <LaunchOverlay
          initialConfig={snapshot.config}
          initialMode={setupInitialMode}
          canClose={true}
          onClose={() => setShowSetup(false)}
          onStartMatch={handleStartMatch}
        />
      )}

      {showSettings && (
        <SettingsModal
          settings={settings}
          onChange={setSettings}
          onClose={() => setShowSettings(false)}
          inMatch={true}
          hasSavedMatch={hasSavedMatch}
          onSaveMatch={handleSaveMatch}
          onLoadMatch={handleLoadMatch}
        />
      )}

      <MatchEndModal
        snapshot={snapshot}
        onReplay={handleReplay}
        onConfigureNew={() => setShowSetup(true)}
      />

      <AchievementsModal
        open={showMedals}
        snapshot={achievementsSnap}
        honorsSnapshot={honorsSnap}
        onClose={() => {
          soundRef.current?.playUiModalClose();
          setShowMedals(false);
        }}
        onResetProgress={() => {
          achievementManager.resetProgress();
          militaryHonorsManager.resetAllHonors();
        }}
        onSelectUnitProfile={(classId) => handleOpenUnitProfile(classId)}
      />

      {showAiDashboard && (
        <AiCommanderDashboardModal
          key={`battle-ai-dash-${aiDashRefreshSeq}`}
          open={showAiDashboard}
          summary={sim.getAiDashboardSummary()}
          inMatch={true}
          onClose={() => {
            soundRef.current?.playUiModalClose();
            setShowAiDashboard(false);
          }}
          onChangeDifficulty={(diff) => {
            sim.setAiDifficulty(diff);
            setAiDashRefreshSeq((n) => n + 1);
          }}
          onResetLearningMemory={() => {
            sim.resetAiLearningMemory();
            setAiDashRefreshSeq((n) => n + 1);
          }}
        />
      )}

      <AchievementToastStack
        toasts={achievementToasts}
        medalNotifications={medalNotifications}
        onDismiss={dismissAchievementToast}
        onDismissMedal={dismissMedalNotification}
        onOpenMedals={() => setShowMedals(true)}
      />

      {pendingNuclearTarget && (
        <NuclearConfirmationModal
          target={pendingNuclearTarget}
          nuclearSpec={FACTION_NUCLEAR_WEAPONS[snapshot.teams[PLAYER_TEAM].factionId]}
          onConfirm={handleConfirmNuclearLaunch}
          onCancel={() => {
            soundRef.current?.playUiModalClose();
            setPendingNuclearTarget(null);
          }}
        />
      )}

      <CinematicSubtitleFrame transmission={activeSubtitle} settings={settings} />
    </>
  );
}
