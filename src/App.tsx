import { useCallback, useEffect, useRef, useState } from 'react';
import { SoundEngine } from './game/audio/SoundEngine';
import {
  RtsVoiceCategory,
  RtsVoiceEvent,
  thaiRtsVoiceEngine,
} from './game/audio/ThaiRtsVoiceEngine';
import { BUILDING_TEMPLATES, BuildingTypeId } from './game/data/buildingTemplates';
import { FactionId } from './game/data/factions';
import { GameSettings, loadGameSettings, saveGameSettings } from './game/data/gameSettings';
import { FACTION_NUCLEAR_WEAPONS, TACTICAL_ABILITY_MAP } from './game/data/tacticalSystems';
import { TECH_UPGRADES, TechUpgradeId } from './game/data/techUpgrades';
import { UnitGeneratorRecord } from './game/data/unitGeneratorDb';
import { getCommanderProfile, getUnitProfile, getUnitVoiceRole } from './game/data/unitProfiles';
import { UNIT_TEMPLATES, UnitClassId } from './game/data/unitTemplates';
import { WeatherType } from './game/data/weather';
import { GameSimulation } from './game/simulation/GameSimulation';
import { generateRandomMapSeed } from './game/simulation/mapGenerator';
import {
  CameraViewport,
  FormationType,
  GameModeId,
  MatchConfig,
  MatchOutcome,
  PLAYER_TEAM,
  SimulationSnapshot,
  UnitStance,
} from './game/simulation/types';
import { NeonBattlefield3D } from './game/three/NeonBattlefield3D';
import { BattleAlertItem, DesktopRtsUi } from './ui/DesktopRtsUi';
import { FactionChronicleModal } from './ui/FactionChronicleModal';
import { LaunchOverlay } from './ui/LaunchOverlay';
import { MainMenuScreen } from './ui/MainMenuScreen';
import { MatchEndModal } from './ui/MatchEndModal';
import { MatchLoadingScreen } from './ui/MatchLoadingScreen';
import { MobileLandscapeRtsUi, RotateToLandscapeOverlay } from './ui/MobileLandscapeRtsUi';
import { MultiplayerLobbyModal } from './ui/MultiplayerLobbyModal';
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
  const [layoutMode, setLayoutMode] = useState<ViewportLayoutMode>(() => detectViewportLayoutMode());
  const [allowPortraitPlay, setAllowPortraitPlay] = useState(false);
  const [snapshot, setSnapshot] = useState<SimulationSnapshot>(() => simRef.current!.getSnapshot());
  const [viewport, setViewport] = useState<CameraViewport | null>(null);
  const [placementMode, setPlacementMode] = useState<BuildingTypeId | null>(null);
  const [superweaponMode, setSuperweaponMode] = useState(false);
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
  const [showSettings, setShowSettings] = useState(false);
  const [showUnitGenerator, setShowUnitGenerator] = useState(false);
  const [unitProfileModal, setUnitProfileModal] = useState<{
    open: boolean;
    unitClassId?: UnitClassId;
  }>({ open: false });
  const [battleAlerts, setBattleAlerts] = useState<BattleAlertItem[]>([]);
  const [minimapMarkers, setMinimapMarkers] = useState<MinimapMarker[]>([]);

  const settingsRef = useRef(settings);
  settingsRef.current = settings;
  const alertTimersRef = useRef<Map<string, number>>(new Map());

  const clearAllAlertTimers = useCallback(() => {
    for (const tid of alertTimersRef.current.values()) {
      window.clearTimeout(tid);
    }
    alertTimersRef.current.clear();
  }, []);

  useEffect(() => {
    return () => clearAllAlertTimers();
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

  const triggerUnitVoice = useCallback(
    (
      event: RtsVoiceEvent,
      force = false,
      explicitUnitId?: string,
      explicitClassId?: UnitClassId,
      categoryOverride?: RtsVoiceCategory,
    ) => {
      const sim = simRef.current;
      if (!sim) return;
      const snap = sim.getSnapshot();
      const playerFactionId = snap.teams[PLAYER_TEAM].factionId;
      const units = sim.getUnits();
      const targetUnit = explicitUnitId
        ? units.find((u) => u.id === explicitUnitId && u.team === PLAYER_TEAM)
        : units.find((u) => u.selected && u.team === PLAYER_TEAM);

      if (targetUnit) {
        const profile = getUnitProfile(targetUnit.classId, playerFactionId);
        thaiRtsVoiceEngine.triggerVoiceEvent({
          factionId: playerFactionId,
          event,
          unitRole: getUnitVoiceRole(targetUnit.classId),
          unitId: targetUnit.id,
          speakerNameTh: profile.pilotNameTh,
          categoryOverride,
          force,
        });
      } else if (explicitClassId) {
        const profile = getUnitProfile(explicitClassId, playerFactionId);
        thaiRtsVoiceEngine.triggerVoiceEvent({
          factionId: playerFactionId,
          event,
          unitRole: getUnitVoiceRole(explicitClassId),
          unitId: explicitUnitId,
          speakerNameTh: profile.pilotNameTh,
          categoryOverride,
          force,
        });
      } else {
        const cmd = getCommanderProfile(playerFactionId);
        thaiRtsVoiceEngine.triggerVoiceEvent({
          factionId: playerFactionId,
          event,
          unitRole: 'commander',
          speakerNameTh: cmd.pilotNameTh,
          categoryOverride,
          force,
        });
      }
    },
    [],
  );

  // Event-Dispatcher subscription to simulation events -> all 15 AAA Thai RTS Voice Events
  useEffect(() => {
    const sim = simRef.current;
    if (!sim) return;
    const unsub = sim.subscribe((ev) => {
      const playerFactionId = sim.getConfig().playerFactionId;
      if (ev.type === 'unit_trained' && ev.team === PLAYER_TEAM) {
        const u = sim.getUnits().find((x) => x.id === ev.unitId);
        pushAlert(
          'ยูนิตใหม่พร้อมรบ',
          UNIT_TEMPLATES[ev.classId].name,
          'success',
          u?.col,
          u?.row,
        );
        const profile = getUnitProfile(ev.classId, playerFactionId);
        thaiRtsVoiceEngine.triggerVoiceEvent({
          factionId: playerFactionId,
          event: 'unit_selected',
          unitRole: getUnitVoiceRole(ev.classId),
          unitId: ev.unitId,
          speakerNameTh: profile.pilotNameTh,
          categoryOverride: 'ready',
        });
      } else if (ev.type === 'move_ordered' && ev.valid && ev.unitIds.length > 0) {
        const voiceEv: RtsVoiceEvent = ev.kind === 'attack' ? 'attack_command' : 'move_command';
        triggerUnitVoice(voiceEv, true, ev.unitIds[0]);
      } else if (ev.type === 'selection_changed' && ev.selectedIds.length > 0) {
        const firstId = ev.selectedIds[0];
        const cat = thaiRtsVoiceEngine.nextSelectCategory(firstId);
        triggerUnitVoice('unit_selected', true, firstId, undefined, cat);
      } else if (ev.type === 'building_complete' && ev.team === PLAYER_TEAM) {
        const b = sim.getBuildings().find((x) => x.id === ev.buildingId);
        pushAlert(
          'ก่อสร้างเสร็จสมบูรณ์',
          BUILDING_TEMPLATES[ev.typeId].shortName,
          'info',
          b?.col,
          b?.row,
        );
        const cmd = getCommanderProfile(playerFactionId);
        thaiRtsVoiceEngine.triggerVoiceEvent({
          factionId: playerFactionId,
          event: 'unit_selected',
          unitRole: 'commander',
          speakerNameTh: cmd.pilotNameTh,
          categoryOverride: 'ready',
        });
      } else if (ev.type === 'tech_completed' && ev.team === PLAYER_TEAM) {
        pushAlert('วิจัยเทคโนโลยีสำเร็จ', TECH_UPGRADES[ev.upgradeId].name, 'success');
        const cmd = getCommanderProfile(playerFactionId);
        thaiRtsVoiceEngine.triggerVoiceEvent({
          factionId: playerFactionId,
          event: 'ability_activated',
          unitRole: 'commander',
          speakerNameTh: cmd.pilotNameTh,
        });
      } else if (ev.type === 'unit_promoted' && ev.team === PLAYER_TEAM) {
        pushAlert('เลื่อนยศทหารผ่านศึก!', `สังหารศัตรูครบ ${ev.kills} เป้าหมาย`, 'info', ev.col, ev.row);
        triggerUnitVoice('target_eliminated', false, ev.unitId);
      } else if (ev.type === 'unit_damaged' && ev.team === PLAYER_TEAM) {
        if (ev.hpRatio <= 0.3) {
          triggerUnitVoice('critical_health', false, ev.unitId, ev.classId);
        } else {
          triggerUnitVoice('taking_damage', false, ev.unitId, ev.classId);
        }
      } else if (ev.type === 'unit_destroyed') {
        if (ev.team === PLAYER_TEAM) {
          triggerUnitVoice('unit_destroyed', false, undefined, ev.classId);
        } else if (ev.killerTeam === PLAYER_TEAM) {
          triggerUnitVoice('target_eliminated', false, ev.killerUnitId, ev.killerClassId);
        }
      } else if (ev.type === 'weapon_fired' && ev.team !== PLAYER_TEAM) {
        const now = Date.now();
        pushMinimapMarker(ev.toCol, ev.toRow, 'clash');
        if (now - lastAttackAlertMsRef.current > 6500) {
          lastAttackAlertMsRef.current = now;
          pushAlert('ตรวจพบการปะทะ!', 'กองกำลังหรือฐานทัพกำลังถูกโจมตี', 'danger', ev.toCol, ev.toRow);
          triggerUnitVoice('under_attack', false);
        }
      } else if (ev.type === 'tactical_ability_cast' && ev.team === PLAYER_TEAM) {
        triggerUnitVoice('ability_activated', true);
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
        const cmd = getCommanderProfile(playerFactionId);
        thaiRtsVoiceEngine.triggerVoiceEvent({
          factionId: playerFactionId,
          event: ev.team === PLAYER_TEAM ? 'ability_activated' : 'under_attack',
          unitRole: 'commander',
          speakerNameTh: cmd.pilotNameTh,
          force: true,
        });
      } else if (ev.type === 'building_upgraded' && ev.team === PLAYER_TEAM) {
        pushAlert(
          'อัปเกรดสถานีควบคุมแผนที่',
          `${BUILDING_TEMPLATES[ev.typeId].shortName} → Lv.${ev.level}`,
          'success',
        );
      } else if (ev.type === 'match_ended') {
        const cmd = getCommanderProfile(playerFactionId);
        thaiRtsVoiceEngine.triggerVoiceEvent({
          factionId: playerFactionId,
          event: ev.outcome === MatchOutcome.Victory ? 'mission_complete' : 'unit_destroyed',
          unitRole: 'commander',
          speakerNameTh: cmd.pilotNameTh,
          force: true,
        });
      } else if (ev.type === 'simulation_reset') {
        clearAllAlertTimers();
        setBattleAlerts([]);
        setMinimapMarkers([]);
        thaiRtsVoiceEngine.resetClickStreak();
      }
    });
    return unsub;
  }, [clearAllAlertTimers, pushAlert, pushMinimapMarker, triggerUnitVoice]);

  // Keep SoundEngine, ThaiRtsVoiceEngine & 3D Renderer synchronized whenever GameSettings change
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
    thaiRtsVoiceEngine.setVolume(Math.min(1, safeMaster * safeVoice));
    thaiRtsVoiceEngine.setMuted(Boolean(settings.muted));
    thaiRtsVoiceEngine.setVoiceMuted(Boolean(settings.voiceMuted));
    engineRef.current?.applySettings(settings);
  }, [settings]);

  // Automatically start the 20-track shuffled war soundtrack & unlock Thai voice engine on first user gesture
  useEffect(() => {
    const unsubMusic = soundRef.current?.subscribeMusic((st) => {
      setCurrentMusicTitle(st.currentTrack.title);
    });
    const unlockAudio = () => {
      soundRef.current?.unlockAndStartMusic();
      thaiRtsVoiceEngine.unlock();
    };
    window.addEventListener('pointerdown', unlockAudio, { passive: true });
    window.addEventListener('keydown', unlockAudio, { passive: true });
    return () => {
      unsubMusic?.();
      window.removeEventListener('pointerdown', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
      soundRef.current?.dispose();
    };
  }, []);

  const isPortraitBlocked = layoutMode === 'mobile_portrait' && !allowPortraitPlay;
  const isMobileHud = layoutMode !== 'desktop';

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
      onAbilityTargetChanged: (abilityId) => setActiveAbilityTargetId(abilityId),
      onAttackMoveChanged: (active) => setAttackMoveMode(active),
      onRepairModeChanged: (active) => setRepairMode(active),
      onTacticalZoomChanged: (active) => setTacticalZoom(active),
      onTouchSelectBoxChanged: (active) => setTouchSelectBoxMode(active),
    });
    engineRef.current = engine;

    const syncInterval = window.setInterval(() => {
      if (!document.hidden) {
        setSnapshot(sim.getSnapshot());
      }
    }, 100);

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
      triggerUnitVoice('ability_cooldown', true);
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
  }, [superweaponMode, triggerUnitVoice]);

  const handleActivateAbility = useCallback(
    (abilityId: string | null) => {
      if (abilityId) {
        const sim = simRef.current;
        const st = sim?.getTacticalAbilityStatuses(PLAYER_TEAM).find((a) => a.abilityId === abilityId);
        if (st && (!st.unlocked || st.cooldownRemaining > 0.05 || !st.canAfford)) {
          soundRef.current?.playInvalid();
          triggerUnitVoice('ability_cooldown', true);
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
      }
      engineRef.current?.setAbilityTargetMode(abilityId);
    },
    [triggerUnitVoice],
  );

  const handleUpgradeMapControlBuilding = useCallback(
    (buildingId: string) => {
      const ok = simRef.current?.upgradeMapControlBuilding(buildingId, PLAYER_TEAM);
      if (ok) soundRef.current?.playReadyChime();
      else soundRef.current?.playInvalid();
      refreshNow();
    },
    [refreshNow],
  );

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
          triggerUnitVoice('attack_command', true);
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
        triggerUnitVoice('ability_cooldown', true);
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
    refreshNow,
    triggerUnitVoice,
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

  const handleStartMatch = useCallback(
    (config: MatchConfig) => {
      const sim = simRef.current;
      if (!sim) return;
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
      sim.startNewMatch(config);
      sim.setDayNightPhase('day');
      sim.setWeather(WeatherType.Clear, 999999);
      sim.setEnvironmentLocked(true);
      setLoadingConfig(config);
      setAppScreen('loading');
      thaiRtsVoiceEngine.unlock();
      refreshNow();
    },
    [refreshNow],
  );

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
    const activeFactionId = simRef.current?.getConfig().playerFactionId;
    if (activeFactionId) {
      const cmd = getCommanderProfile(activeFactionId);
      thaiRtsVoiceEngine.triggerVoiceEvent({
        factionId: activeFactionId,
        event: 'unit_selected',
        unitRole: 'commander',
        speakerNameTh: cmd.pilotNameTh,
        categoryOverride: 'ready',
        force: true,
      });
    }
    refreshNow();
  }, [refreshNow]);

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

  const handleNextRandomMusic = useCallback(() => {
    soundRef.current?.nextRandomMusicTrack();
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

  const handleRecallGroup = useCallback(
    (group: number) => {
      const ids = simRef.current?.recallControlGroup(group) ?? [];
      if (ids.length > 0) soundRef.current?.playSelect();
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
      if (stance === UnitStance.HoldFire || stance === UnitStance.Defensive) {
        triggerUnitVoice('defensive_stance', true);
      } else if (stance === UnitStance.Aggressive) {
        triggerUnitVoice('attack_command', true);
      }
      refreshNow();
    },
    [refreshNow, triggerUnitVoice],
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
      triggerUnitVoice('retreat', true);
    } else {
      soundRef.current?.playInvalid();
    }
    refreshNow();
  }, [refreshNow, triggerUnitVoice]);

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
    triggerUnitVoice('stop_command', true);
    refreshNow();
  }, [refreshNow, triggerUnitVoice]);

  const handleHoldPosition = useCallback(() => {
    simRef.current?.stopSelectedUnits();
    simRef.current?.setSelectedUnitsStance(UnitStance.HoldFire);
    soundRef.current?.playStop();
    triggerUnitVoice('hold_position', true);
    refreshNow();
  }, [refreshNow, triggerUnitVoice]);

  const handlePatrolUnits = useCallback(() => {
    const sim = simRef.current;
    if (!sim || !viewport) return;
    sim.setSelectedUnitsStance(UnitStance.Aggressive);
    sim.orderSelectedUnitsAttackMove({
      col: Math.round(viewport.centerCol),
      row: Math.round(viewport.centerRow),
    });
    soundRef.current?.playSelect();
    triggerUnitVoice('attack_command', true);
    refreshNow();
  }, [viewport, refreshNow, triggerUnitVoice]);

  const handleSelectSingleUnit = useCallback(
    (unitId: string) => {
      const sim = simRef.current;
      if (!sim) return;
      sim.selectUnits([unitId], false);
      const unit = sim.getUnits().find((u) => u.id === unitId);
      if (unit) {
        engineRef.current?.focusOnTile(unit.col, unit.row);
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

  const handlePortraitSpeak = useCallback(() => {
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
            setChronicleFactionId(fId);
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
          onOpenSettings={() => setShowSettings(true)}
          onToggleMute={handleToggleMute}
          onToggleMusicMute={handleToggleMusicMute}
        />

        {chronicleFactionId && (
          <FactionChronicleModal
            selectedFactionId={chronicleFactionId}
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
            onPlayVoiceChime={handlePortraitSpeak}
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
          />
        )}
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
    onPortraitSpeak: handlePortraitSpeak,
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
    onClearSelection: handleClearSelection,
    onSellBuilding: handleSellBuilding,
    onRepairBuilding: handleRepairBuilding,
    onConvertWallToGate: handleConvertWallToGate,
    onToggleWallGate: handleToggleWallGate,
    onRepairUnit: handleRepairUnit,
    onDismissAlert: handleDismissAlert,
    onReturnToMenu: handleReturnToMenu,
    onNextRandomMusic: handleNextRandomMusic,
    currentMusicTitle,
    activeAbilityTargetId,
    onActivateAbility: handleActivateAbility,
    onUpgradeMapControlBuilding: handleUpgradeMapControlBuilding,
    showSubtitles: settings.showSubtitles,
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
          onPlayVoiceChime={handlePortraitSpeak}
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
        />
      )}

      <MatchEndModal
        snapshot={snapshot}
        onReplay={handleReplay}
        onConfigureNew={() => setShowSetup(true)}
      />
    </>
  );
}
