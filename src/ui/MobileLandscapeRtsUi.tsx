import React, { useEffect, useMemo, useState } from 'react';
import { thaiRtsVoiceEngine } from '../game/audio/ThaiRtsVoiceEngine';
import {
  Atom,
  Box,
  ChevronRight,
  Cpu,
  Crosshair,
  Database,
  DoorClosed,
  DoorOpen,
  Eye,
  Factory,
  FlaskConical,
  Gem,
  Home,
  Layers,
  LogOut,
  Map as MapIcon,
  OctagonX,
  Package,
  Pause,
  Play,
  RotateCw,
  Settings,
  Shield,
  Smartphone,
  Sparkles,
  Swords,
  Trash2,
  UserSquare2,
  Users,
  Volume2,
  VolumeX,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import {
  BUILDABLE_BUILDING_ORDER,
  BUILDING_TEMPLATES,
  BuildingCategory,
  BuildingTypeId,
} from '../game/data/buildingTemplates';
import { COVER_SPECS, FORMATION_LIST } from '../game/data/campaignMissions';
import { FACTIONS } from '../game/data/factions';
import {
  INFANTRY_DIVISIONS,
  INFANTRY_TIER_RULES,
  InfantryTier,
} from '../game/data/infantryRoster60';
import {
  TECH_CATEGORIES,
  TECH_UPGRADE_LIST,
  TechCategoryId,
} from '../game/data/techUpgrades';
import {
  FACTION_EXCLUSIVE_UNITS,
  FACTION_INFANTRY_60,
  UNIT_TEMPLATES,
  UnitClassId,
} from '../game/data/unitTemplates';
import {
  CoverLevel,
  PLAYER_TEAM,
} from '../game/simulation/types';
import { AnimatedBuildingVisual } from './AnimatedBuildingVisual';
import { DesktopRtsUiProps } from './DesktopRtsUi';
import { NeonIconCanvas } from './NeonIconCanvas';
import { Ra2NeonPowerBar } from './Ra2NeonPowerBar';
import { TacticalMinimap } from './TacticalMinimap';

export interface MobileLandscapeRtsUiProps extends DesktopRtsUiProps {
  touchSelectBoxMode: boolean;
  onToggleTouchSelectBox: () => void;
}

type MobileDrawerTab = 'build' | 'infantry' | 'units' | 'tech' | null;

function formatClock(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const mm = String(Math.floor(s / 60)).padStart(2, '0');
  const ss = String(s % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}

export const RotateToLandscapeOverlay: React.FC<{ onContinueAnyway: () => void }> = ({
  onContinueAnyway,
}) => (
  <div className="flex h-[100dvh] w-screen flex-col items-center justify-center bg-[#060C18] px-6 text-center text-slate-100">
    <div className="nw-module max-w-sm rounded-sm p-6 shadow-2xl">
      <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-sm border border-[#00F0FF]/55 bg-[#0C1D32] text-[#00F0FF] shadow-[0_0_24px_rgba(0,240,255,0.22)]">
        <Smartphone className="h-9 w-9 rotate-90" />
      </div>
      <div className="font-display text-xs font-bold tracking-widest text-[#35BFFF]">
        NEON WARFARE RTS · MOBILE
      </div>
      <h1 className="mt-1.5 font-display text-xl font-bold text-white">
        กรุณาหมุนมือถือเป็นแนวนอน
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-slate-300">
        เกมวางแผนการรบ NEON WARFARE ออกแบบ HUD และระบบสัมผัสสำหรับหน้าจอมือถือแนวนอน
        เพื่อให้มองเห็นสนามรบและควบคุมกองทัพได้ถนัดที่สุด
      </p>
      <div className="mt-4 space-y-1.5 rounded-xs border border-[#35BFFF]/25 bg-[#081322] p-2.5 text-left text-xs text-slate-300">
        <div>• แตะ 1 นิ้วที่ยูนิตเพื่อเลือก · แตะพื้นเพื่อสั่งเคลื่อนที่/โจมตี</div>
        <div>• ลาก 1 นิ้วเพื่อเลื่อนกล้อง · จีบ 2 นิ้วเพื่อซูมเข้า-ออก</div>
        <div>• กดปุ่ม ลากคุมทัพ เพื่อตีกรอบเลือกกองทัพหลายตัว</div>
      </div>
      <button
        type="button"
        onClick={onContinueAnyway}
        className="nw-btn mt-4 w-full cursor-pointer rounded-xs px-4 py-2.5 text-xs font-bold text-[#00F0FF]"
      >
        เล่นต่อทันที (โหมดหน้าจอมือถือ)
      </button>
    </div>
  </div>
);

export const MobileLandscapeRtsUi: React.FC<MobileLandscapeRtsUiProps> = ({
  snapshot,
  map,
  fogGrid,
  viewport,
  muted,
  placementMode,
  superweaponMode,
  attackMoveMode,
  repairMode,
  tacticalZoom,
  touchSelectBoxMode,
  battleAlerts,
  minimapMarkers,
  onStartPlacement,
  onRotatePlacement,
  onQueueUnit,
  onCancelProduction,
  onStartResearch,
  onActivateSuperweapon,
  onToggleRepairMode,
  onToggleTacticalZoom,
  onToggleTouchSelectBox,
  onNavigateTile,
  onPingTile,
  onFocusBase,
  onTogglePause,
  onToggleMute,
  onOpenSettings,
  onOpenUnitGenerator,
  onOpenUnitProfile,
  onOpenTechTree,
  onSetFormation,
  onResupplyUnits,
  onToggleAttackMove,
  onStopUnits,
  onClearSelection,
  onSellBuilding,
  onRepairBuilding,
  onConvertWallToGate,
  onToggleWallGate,
  onDismissAlert,
  onReturnToMenu,
  showSubtitles = true,
  children,
}) => {
  const [drawerTab, setDrawerTab] = useState<MobileDrawerTab>(null);
  const [showMinimap, setShowMinimap] = useState(true);
  const [buildingCategoryFilter, setBuildingCategoryFilter] = useState<'all' | BuildingCategory>('all');
  const [techCategoryFilter, setTechCategoryFilter] = useState<'all' | TechCategoryId>('all');
  const [infantryTierFilter, setInfantryTierFilter] = useState<'all' | InfantryTier>('all');
  const [errorFlashKey, setErrorFlashKey] = useState<string | null>(null);
  const [activeSubtitle, setActiveSubtitle] = useState<{
    speakerNameTh: string;
    line: string;
    accentHex: string;
    key: number;
  } | null>(null);

  useEffect(() => {
    let subtitleTimer: number | undefined;
    const unsub = thaiRtsVoiceEngine.subscribe((ev) => {
      setActiveSubtitle({
        speakerNameTh: ev.speakerNameTh ?? FACTIONS[ev.factionId]?.name ?? 'ผู้บัญชาการ',
        line: ev.line,
        accentHex: FACTIONS[ev.factionId]?.primaryHex ?? '#00F0FF',
        key: Date.now(),
      });
      if (subtitleTimer !== undefined) window.clearTimeout(subtitleTimer);
      subtitleTimer = window.setTimeout(() => {
        setActiveSubtitle(null);
      }, Math.max(2200, Math.min(4200, ev.durationMs + 400)));
    });
    return () => {
      if (subtitleTimer !== undefined) window.clearTimeout(subtitleTimer);
      unsub();
    };
  }, []);

  const playerTeam = snapshot.teams[PLAYER_TEAM];
  const playerFaction = FACTIONS[playerTeam.factionId];
  const econ = snapshot.economy;
  const netPower = econ.energyProduced - econ.energyConsumed;

  const playerBuildings = useMemo(
    () => snapshot.buildings.filter((b) => b.team === PLAYER_TEAM),
    [snapshot.buildings],
  );
  const completedBuildingSet = useMemo(
    () => new Set(playerBuildings.filter((b) => b.isComplete).map((b) => b.typeId)),
    [playerBuildings],
  );
  const powerReactorCount = useMemo(
    () =>
      playerBuildings.filter(
        (b) => b.typeId === BuildingTypeId.PowerReactor && b.isComplete,
      ).length,
    [playerBuildings],
  );

  const selectedUnits = useMemo(
    () => snapshot.units.filter((u) => u.selected && u.team === PLAYER_TEAM),
    [snapshot.units],
  );
  const selectedBuilding = useMemo(
    () =>
      snapshot.selectedBuildingId
        ? snapshot.buildings.find((b) => b.id === snapshot.selectedBuildingId) ?? null
        : null,
    [snapshot.buildings, snapshot.selectedBuildingId],
  );

  const unitRoster18 = useMemo(() => {
    const exclusive = FACTION_EXCLUSIVE_UNITS[playerTeam.factionId] ?? [];
    return [
      UnitClassId.NeonHarvester,
      UnitClassId.VanguardWalker,
      UnitClassId.AegisTank,
      ...exclusive,
    ].slice(0, 18);
  }, [playerTeam.factionId]);

  const infantryDivision = INFANTRY_DIVISIONS[playerTeam.factionId];
  const infantryRoster15 = useMemo(() => {
    const list = FACTION_INFANTRY_60[playerTeam.factionId] ?? [];
    if (infantryTierFilter === 'all') return list;
    return list.filter((id) => UNIT_TEMPLATES[id].infantryTier === infantryTierFilter);
  }, [playerTeam.factionId, infantryTierFilter]);

  const triggerErrorFlash = (key: string) => {
    setErrorFlashKey(key);
    window.setTimeout(() => setErrorFlashKey((cur) => (cur === key ? null : cur)), 340);
  };

  const toggleDrawer = (tab: Exclude<MobileDrawerTab, null>) => {
    setDrawerTab((cur) => (cur === tab ? null : tab));
  };

  const primaryUnit = selectedUnits[0] ?? null;
  const primaryUnitTpl = primaryUnit ? UNIT_TEMPLATES[primaryUnit.classId] : null;
  const latestAlert = battleAlerts[0] ?? null;

  const hasActiveTouchBanner =
    Boolean(placementMode) ||
    touchSelectBoxMode ||
    attackMoveMode ||
    repairMode ||
    superweaponMode;

  const cancelAllModes = () => {
    if (placementMode) onStartPlacement(null);
    if (touchSelectBoxMode) onToggleTouchSelectBox();
    if (attackMoveMode) onToggleAttackMove();
    if (repairMode) onToggleRepairMode();
    if (superweaponMode) onActivateSuperweapon();
  };

  return (
    <div className="nw-safe-landscape flex h-[100dvh] w-screen flex-col overflow-hidden bg-[#060C18] text-slate-100 select-none">
      {/* ── ULTRA-SLIM TOP RESOURCE & COMMAND BAR (h-8, <= 9% landscape height) ── */}
      <header className="nw-console z-30 flex h-[34px] shrink-0 items-center justify-between gap-2 border-b border-[#35BFFF]/35 px-2">
        {/* Left: Team Color Emblem + Unboxed high-contrast tabular resource strip */}
        <div className="flex min-w-0 items-center gap-2 overflow-x-auto text-xs whitespace-nowrap">
          <span
            className="h-2.5 w-2.5 shrink-0 rotate-45 border border-white/60"
            style={{
              backgroundColor: playerTeam.colorHex,
              boxShadow: `0 0 8px ${playerTeam.colorHex}`,
            }}
            title={`สีทีม: ${playerTeam.colorHex}`}
          />
          <span className="flex items-center gap-0.5 font-display text-sm font-bold text-[#FFC247] tabular-nums">
            ₵{Math.floor(econ.credits).toLocaleString()}
          </span>
          <span className="text-[#35BFFF]/40" aria-hidden="true">·</span>
          <span
            className="flex items-center gap-0.5 font-display text-xs font-bold text-[#38BDF8] tabular-nums"
            title="Data Core (วิจัยเทคโนโลยี)"
          >
            <Database className="h-3 w-3" />
            {Math.floor(econ.dataCores)}
          </span>
          <span className="text-[#35BFFF]/40" aria-hidden="true">·</span>
          <span
            className="flex items-center gap-0.5 font-display text-xs font-bold text-purple-300 tabular-nums"
            title="Quantum Core"
          >
            <Atom className="h-3 w-3" />
            {Math.floor(econ.quantumCores)}
          </span>
          <span className="text-[#35BFFF]/40" aria-hidden="true">·</span>
          <span className="flex items-center gap-0.5 font-display text-xs font-bold text-[#43E68B] tabular-nums">
            <Gem className="h-3 w-3" />
            {Math.floor(econ.crystals)}
          </span>
          <span className="text-[#35BFFF]/40" aria-hidden="true">·</span>
          <span
            className={`flex items-center gap-0.5 font-display text-sm font-bold tabular-nums ${
              econ.lowPower ? 'text-[#FF425A]' : 'text-[#39FF88]'
            }`}
          >
            <Zap className="h-3 w-3" />
            {netPower >= 0 ? `+${netPower}` : netPower}
          </span>
          <span className="text-[#35BFFF]/40" aria-hidden="true">·</span>
          <span className="flex items-center gap-0.5 font-display text-xs font-bold text-slate-200 tabular-nums">
            <Users className="h-3 w-3 text-[#43E68B]" />
            {econ.unitCount}/{econ.unitCap}
          </span>
          <span className="hidden text-[#35BFFF]/40 sm:inline" aria-hidden="true">·</span>
          <span className="hidden font-display text-xs font-semibold text-slate-300 tabular-nums sm:inline">
            {formatClock(snapshot.elapsedSeconds)}
          </span>
        </div>

        {/* Right: Compact quick system controls */}
        <div className="flex shrink-0 items-center gap-1">
          {onOpenTechTree && (
            <button
              type="button"
              onClick={onOpenTechTree}
              aria-label="ผังวิจัยเทคโนโลยี"
              className="nw-btn flex h-7 w-7 cursor-pointer items-center justify-center rounded-xs border-cyan-400/50 text-cyan-300"
            >
              <Cpu className="h-3.5 w-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={onFocusBase}
            aria-label="กลับฐานทัพ"
            className="nw-btn flex h-7 w-7 cursor-pointer items-center justify-center rounded-xs text-[#43E68B]"
          >
            <Home className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onToggleTacticalZoom}
            aria-label="ซูมยุทธวิธี"
            className={`nw-btn flex h-7 w-7 cursor-pointer items-center justify-center rounded-xs ${
              tacticalZoom ? 'border-[#00F0FF] bg-[#00F0FF]/20 text-[#00F0FF]' : 'text-slate-200'
            }`}
          >
            <Eye className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onTogglePause}
            aria-label={snapshot.paused ? 'เล่นต่อ' : 'พักเกม'}
            className={`nw-btn flex h-7 w-7 cursor-pointer items-center justify-center rounded-xs ${
              snapshot.paused ? 'border-[#FFC247] text-[#FFC247]' : 'text-slate-200'
            }`}
          >
            {snapshot.paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
          </button>
          <button
            type="button"
            onClick={onToggleMute}
            aria-label="เปิด/ปิดเสียง"
            className="nw-btn flex h-7 w-7 cursor-pointer items-center justify-center rounded-xs text-slate-200"
          >
            {muted ? <VolumeX className="h-3.5 w-3.5 text-[#FF425A]" /> : <Volume2 className="h-3.5 w-3.5" />}
          </button>
          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="ตั้งค่า"
            className="nw-btn flex h-7 w-7 cursor-pointer items-center justify-center rounded-xs text-slate-200"
          >
            <Settings className="h-3.5 w-3.5" />
          </button>
          {onReturnToMenu && (
            <button
              type="button"
              onClick={onReturnToMenu}
              aria-label="ออกหน้าหลัก"
              className="nw-chamfer-sm flex h-7 cursor-pointer items-center gap-1 border border-[#FF425A]/70 bg-[#2a0f18] px-2 text-[11px] font-bold whitespace-nowrap text-[#FF8A9A] hover:border-[#FF425A] hover:text-white"
            >
              <LogOut className="h-3.5 w-3.5" />
              หน้าหลัก
            </button>
          )}
        </div>
      </header>

      {/* ── MAIN LANDSCAPE WORKSPACE: FULL 3D BATTLEFIELD + RIGHT FLANK ──────── */}
      <div className="relative flex min-h-0 flex-1 overflow-hidden">
        {/* 3D BATTLEFIELD VIEWPORT */}
        <main className="relative min-w-0 flex-1 overflow-hidden bg-[#060A16]">
          {children}

          {/* TOP-LEFT: COLLAPSIBLE MINI RADAR */}
          <div className="absolute top-1.5 left-1.5 z-20 flex flex-col items-start gap-1">
            {showMinimap ? (
              <div className="nw-module rounded-xs p-1 shadow-xl">
                <div className="mb-0.5 flex items-center justify-between gap-2 px-0.5">
                  <span className="font-display text-[10px] font-bold tracking-wider text-[#35BFFF]">
                    RADAR
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowMinimap(false)}
                    className="cursor-pointer rounded-xs px-1 text-[10px] font-bold text-slate-300 hover:text-white"
                    aria-label="ซ่อนเรดาร์"
                  >
                    ซ่อน
                  </button>
                </div>
                <TacticalMinimap
                  map={map}
                  fogGrid={fogGrid}
                  fogVersion={snapshot.fogVersion}
                  units={snapshot.units}
                  buildings={snapshot.buildings}
                  teams={snapshot.teams}
                  viewport={viewport}
                  widthPx={116}
                  heightPx={82}
                  markers={minimapMarkers}
                  onNavigateTile={onNavigateTile}
                  onPingTile={onPingTile}
                />
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setShowMinimap(true)}
                className="nw-btn flex h-9 cursor-pointer items-center gap-1 rounded-xs px-2.5 text-xs font-bold text-[#00F0FF] shadow-lg"
              >
                <MapIcon className="h-3.5 w-3.5" />
                เรดาร์
              </button>
            )}
          </div>

          {/* TOP-CENTER: SINGLE-LINE AUTO-FADING BATTLE NOTIFICATION */}
          {(snapshot.statusBanner || latestAlert) && (
            <div className="pointer-events-none absolute top-1.5 left-1/2 z-20 max-w-[48%] -translate-x-1/2">
              {snapshot.statusBanner ? (
                <div className="truncate rounded-xs bg-[#060f1c]/88 px-3 py-1 text-xs font-bold text-[#00F0FF] shadow-lg">
                  {snapshot.statusBanner}
                </div>
              ) : latestAlert ? (
                <button
                  type="button"
                  onClick={() => {
                    if (latestAlert.col !== undefined && latestAlert.row !== undefined) {
                      onNavigateTile(latestAlert.col, latestAlert.row);
                    }
                    onDismissAlert(latestAlert.id);
                  }}
                  className={`pointer-events-auto flex max-w-full cursor-pointer items-center gap-1.5 truncate rounded-xs bg-[#060f1c]/90 px-3 py-1 text-xs font-bold shadow-lg ${
                    latestAlert.severity === 'danger'
                      ? 'text-[#FF425A]'
                      : latestAlert.severity === 'success'
                        ? 'text-[#43E68B]'
                        : 'text-[#00F0FF]'
                  }`}
                >
                  <span className="truncate">
                    {latestAlert.title}: {latestAlert.detail}
                  </span>
                </button>
              ) : null}
            </div>
          )}

          {/* COMPACT LIVE THAI VOICE SUBTITLE BANNER */}
          {showSubtitles && activeSubtitle && !hasActiveTouchBanner && (
            <div
              key={activeSubtitle.key}
              className="pointer-events-none absolute bottom-14 left-1/2 z-20 max-w-[min(86%,460px)] -translate-x-1/2 rounded-xs border border-white/15 bg-[#050c17]/94 px-3 py-1.5 shadow-xl"
              style={{ borderLeftWidth: 3, borderLeftColor: activeSubtitle.accentHex }}
            >
              <span className="mr-1.5 text-xs font-bold" style={{ color: activeSubtitle.accentHex }}>
                {activeSubtitle.speakerNameTh}:
              </span>
              <span className="text-xs font-semibold text-white">
                &ldquo;{activeSubtitle.line}&rdquo;
              </span>
            </div>
          )}

          {/* BOTTOM-CENTER: ACTIVE TOUCH MODE ACTION BAR (PLACEMENT / BOX / ATTACK / REPAIR) */}
          {hasActiveTouchBanner && (
            <div className="absolute bottom-14 left-1/2 z-30 flex -translate-x-1/2 items-center gap-1.5 rounded-xs border border-[#00F0FF]/65 bg-[#061224]/94 px-2.5 py-1.5 shadow-2xl">
              <span className="text-xs font-bold whitespace-nowrap text-[#00F0FF]">
                {placementMode
                  ? BUILDING_TEMPLATES[placementMode].isWall
                    ? 'แตะหรือลาก 1 นิ้วเป็นแนวเพื่อวางกำแพงยาว'
                    : `แตะพื้นที่เพื่อวาง ${BUILDING_TEMPLATES[placementMode].shortName}`
                  : touchSelectBoxMode
                    ? 'ลาก 1 นิ้วตีกรอบเลือกยูนิต'
                    : superweaponMode
                      ? 'แตะพื้นที่เป้าหมายยิงปืนใหญ่ไอออน'
                      : attackMoveMode
                        ? 'แตะเป้าหมายเพื่อเคลื่อนที่โจมตี'
                        : 'แตะสิ่งก่อสร้าง/รถถังเพื่อซ่อม'}
              </span>
              {placementMode && (
                <button
                  type="button"
                  onClick={onRotatePlacement}
                  className="nw-btn flex h-8 cursor-pointer items-center gap-1 rounded-xs px-2 text-xs font-bold text-[#FFC247]"
                >
                  <RotateCw className="h-3.5 w-3.5" />
                  หมุน
                </button>
              )}
              <button
                type="button"
                onClick={cancelAllModes}
                className="flex h-8 cursor-pointer items-center gap-1 rounded-xs border border-[#FF425A]/70 bg-[#FF425A]/18 px-2 text-xs font-bold text-[#FF425A]"
              >
                <X className="h-3.5 w-3.5" />
                ยกเลิก
              </button>
            </div>
          )}

          {/* BOTTOM-LEFT: SELECTED UNIT / BUILDING COMPACT TACTICAL STRIP + THUMB COMMAND BAR */}
          <div className="pointer-events-none absolute right-2 bottom-1.5 left-1.5 z-20 flex flex-col items-start gap-1">
            {/* Selected Units Compact HUD (Only shown when units are selected) */}
            {primaryUnit && primaryUnitTpl && (
              <div className="nw-module pointer-events-auto flex max-w-full items-center gap-2 rounded-xs px-2 py-1 shadow-xl">
                <NeonIconCanvas
                  iconKey={primaryUnit.classId}
                  primaryHex={playerFaction.primaryHex}
                  className="h-8 w-8 shrink-0 rounded-xs"
                />
                <div className="min-w-[84px]">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                    <span className="max-w-[110px] truncate">{primaryUnitTpl.name}</span>
                    {selectedUnits.length > 1 && (
                      <span className="font-display text-[#00F0FF] tabular-nums">
                        ×{selectedUnits.length}
                      </span>
                    )}
                  </div>
                  <div className="mt-0.5 h-1.5 w-full overflow-hidden rounded-xs bg-[#26060b]">
                    <div
                      className="h-full bg-[#FF1A2B]"
                      style={{
                        width: `${Math.max(4, Math.round((primaryUnit.hp / primaryUnit.maxHp) * 100))}%`,
                      }}
                    />
                  </div>
                  <div className="mt-0.5 flex items-center gap-1.5 font-display text-[10px] font-semibold text-slate-300 tabular-nums">
                    <span>
                      กระสุน {Math.round((primaryUnit.ammo / Math.max(1, primaryUnit.maxAmmo)) * 100)}%
                    </span>
                    {primaryUnit.cover !== CoverLevel.None && (
                      <span style={{ color: COVER_SPECS[primaryUnit.cover].badgeColor }}>
                        · {COVER_SPECS[primaryUnit.cover].shortLabelTh}
                      </span>
                    )}
                  </div>
                </div>

                {/* Compact 4-Formation Selector */}
                <div className="hidden items-center gap-0.5 sm:flex">
                  {FORMATION_LIST.map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => onSetFormation(f.id)}
                      className={`h-7 cursor-pointer rounded-xs border px-1.5 text-[10px] font-bold ${
                        snapshot.activeFormation === f.id
                          ? 'border-[#00F0FF] bg-[#00F0FF]/20 text-[#00F0FF]'
                          : 'border-[#35BFFF]/25 bg-[#08121F] text-slate-300'
                      }`}
                    >
                      {f.shortLabelTh}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => onOpenUnitProfile(primaryUnit.classId)}
                  aria-label="โปรไฟล์ยูนิต"
                  className="nw-btn flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-xs text-[#00F0FF]"
                >
                  <UserSquare2 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={onClearSelection}
                  aria-label="ยกเลิกการเลือก"
                  className="nw-btn flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-xs text-slate-300"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}

            {/* Selected Building Compact HUD */}
            {!primaryUnit && selectedBuilding && (() => {
              const bTpl = BUILDING_TEMPLATES[selectedBuilding.typeId];
              const isOwnWall =
                selectedBuilding.team === PLAYER_TEAM && Boolean(bTpl.isWall) && selectedBuilding.isComplete;
              return (
                <div className="nw-module pointer-events-auto flex items-center gap-1.5 rounded-xs px-2 py-1 shadow-xl">
                  <div className="min-w-[88px]">
                    <div className="text-xs font-bold whitespace-nowrap text-white">
                      {bTpl.isWall && selectedBuilding.isGate
                        ? selectedBuilding.gateLocked
                          ? 'ประตู 3 ช่อง · ล็อกปิด'
                          : selectedBuilding.gateOpen
                            ? 'ประตู 3 ช่อง · เปิดอัตโนมัติ'
                            : 'ประตู 3 ช่อง · อัตโนมัติ'
                        : bTpl.shortName}
                    </div>
                    <div className="mt-0.5 h-1.5 w-full overflow-hidden rounded-xs bg-[#26060b]">
                      <div
                        className="h-full bg-[#FF1A2B]"
                        style={{
                          width: `${Math.max(4, Math.round((selectedBuilding.hp / selectedBuilding.maxHp) * 100))}%`,
                        }}
                      />
                    </div>
                  </div>
                  {isOwnWall && !selectedBuilding.isGate && (
                    <button
                      type="button"
                      onClick={() => onConvertWallToGate(selectedBuilding.id)}
                      className="nw-btn flex h-8 cursor-pointer items-center gap-1 rounded-xs border-[#00F0FF]/70 px-2 text-xs font-bold whitespace-nowrap text-[#00F0FF]"
                    >
                      <DoorClosed className="h-3.5 w-3.5" />
                      ประตู 3 ช่อง
                    </button>
                  )}
                  {isOwnWall && selectedBuilding.isGate && (
                    <>
                      <button
                        type="button"
                        onClick={() => onToggleWallGate(selectedBuilding.id)}
                        className={`flex h-8 cursor-pointer items-center gap-1 rounded-xs border px-2 text-xs font-bold whitespace-nowrap ${
                          selectedBuilding.gateLocked
                            ? 'border-[#43E68B]/80 bg-[#43E68B]/18 text-[#43E68B]'
                            : 'border-[#FFC247]/80 bg-[#FFC247]/18 text-[#FFC247]'
                        }`}
                      >
                        {selectedBuilding.gateLocked ? (
                          <>
                            <DoorOpen className="h-3.5 w-3.5" />
                            อัตโนมัติ
                          </>
                        ) : (
                          <>
                            <DoorClosed className="h-3.5 w-3.5" />
                            ล็อกปิด
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => onConvertWallToGate(selectedBuilding.id)}
                        aria-label="กลับเป็นกำแพง"
                        className="nw-btn flex h-8 cursor-pointer items-center gap-1 rounded-xs px-2 text-xs font-bold whitespace-nowrap text-slate-200"
                      >
                        <Shield className="h-3.5 w-3.5" />
                        กำแพง
                      </button>
                    </>
                  )}
                  {selectedBuilding.hp < selectedBuilding.maxHp && (
                    <button
                      type="button"
                      onClick={() => onRepairBuilding(selectedBuilding.id)}
                      className="nw-btn flex h-8 cursor-pointer items-center gap-1 rounded-xs px-2 text-xs font-bold whitespace-nowrap text-[#43E68B]"
                    >
                      <Wrench className="h-3.5 w-3.5" />
                      ซ่อม
                    </button>
                  )}
                  {selectedBuilding.typeId !== BuildingTypeId.CommandCore && (
                    <button
                      type="button"
                      onClick={() => onSellBuilding(selectedBuilding.id)}
                      className="nw-btn flex h-8 cursor-pointer items-center gap-1 rounded-xs px-2 text-xs font-bold whitespace-nowrap text-[#FF425A]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      ขาย
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={onClearSelection}
                    aria-label="ปิด"
                    className="nw-btn flex h-8 w-8 cursor-pointer items-center justify-center rounded-xs text-slate-300"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              );
            })()}

            {/* LEFT THUMB QUICK ACTION BAR (44px Ergonomic Touch Targets) */}
            <div className="pointer-events-auto flex items-center gap-1">
              <button
                type="button"
                onClick={onToggleTouchSelectBox}
                className={`nw-btn flex h-10 cursor-pointer items-center gap-1 rounded-xs px-2.5 text-xs font-bold shadow-lg ${
                  touchSelectBoxMode
                    ? 'border-[#00F0FF] bg-[#00F0FF]/25 text-[#00F0FF]'
                    : 'text-slate-100'
                }`}
              >
                <Crosshair className="h-4 w-4" />
                ลากคุมทัพ
              </button>
              <button
                type="button"
                onClick={onToggleAttackMove}
                className={`nw-btn flex h-10 cursor-pointer items-center gap-1 rounded-xs px-2.5 text-xs font-bold shadow-lg ${
                  attackMoveMode
                    ? 'border-[#FF425A] bg-[#FF425A]/22 text-[#FF425A]'
                    : 'text-slate-200'
                }`}
              >
                <Swords className="h-4 w-4 text-[#FF425A]" />
                บุก
              </button>
              <button
                type="button"
                onClick={onStopUnits}
                aria-label="หยุดยูนิต"
                className="nw-btn flex h-10 w-10 cursor-pointer items-center justify-center rounded-xs text-slate-200 shadow-lg"
              >
                <OctagonX className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={onToggleRepairMode}
                aria-label="ซ่อมแซม"
                className={`nw-btn flex h-10 w-10 cursor-pointer items-center justify-center rounded-xs shadow-lg ${
                  repairMode
                    ? 'border-[#43E68B] bg-[#43E68B]/20 text-[#43E68B]'
                    : 'text-[#43E68B]'
                }`}
              >
                <Wrench className="h-4 w-4" />
              </button>
              {selectedUnits.length > 0 && (
                <button
                  type="button"
                  onClick={onResupplyUnits}
                  aria-label="ส่งเสบียง"
                  className="nw-btn flex h-10 cursor-pointer items-center gap-1 rounded-xs px-2.5 text-xs font-bold text-[#FFC247] shadow-lg"
                >
                  <Package className="h-4 w-4" />
                  เสบียง
                </button>
              )}
              {snapshot.superweaponReady && (
                <button
                  type="button"
                  onClick={onActivateSuperweapon}
                  className={`nw-btn flex h-10 cursor-pointer items-center gap-1 rounded-xs px-2.5 text-xs font-bold shadow-lg ${
                    superweaponMode
                      ? 'border-[#C084FC] bg-[#C084FC]/25 text-[#C084FC]'
                      : 'border-[#C084FC]/60 text-[#C084FC]'
                  }`}
                >
                  <Sparkles className="h-4 w-4" />
                  ไอออน
                </button>
              )}
            </div>
          </div>

          {/* SLIDE-OUT PRODUCTION DRAWER (DOCKED RIGHT BESIDE RA2 POWER BAR) */}
          {drawerTab && (
            <div className="nw-console absolute top-0 right-0 bottom-0 z-30 flex w-[238px] flex-col border-l border-[#35BFFF]/45 shadow-[-8px_0_24px_rgba(0,0,0,0.75)]">
              <div className="flex shrink-0 items-center justify-between border-b border-[#35BFFF]/25 bg-[#0b182a] px-2.5 py-1.5">
                <span className="font-display text-xs font-bold tracking-wider text-[#00F0FF]">
                  {drawerTab === 'build'
                    ? 'ก่อสร้างฐานทัพ (3D)'
                    : drawerTab === 'infantry'
                      ? `${infantryDivision.name}`
                      : drawerTab === 'units'
                        ? 'รถถัง · อากาศ · เรือ'
                        : 'ศูนย์วิจัยเทคโนโลยี'}
                </span>
                <button
                  type="button"
                  onClick={() => setDrawerTab(null)}
                  aria-label="ปิดแถบผลิต"
                  className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-xs border border-[#35BFFF]/30 bg-[#071220] text-slate-200"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              <div className="nw-scroll min-h-0 flex-1 overflow-y-auto p-1.5">
                {drawerTab === 'build' ? (
                  <div className="space-y-1.5">
                    <div className="grid grid-cols-5 gap-1">
                      {(
                        [
                          ['all', 'ทั้งหมด'],
                          ['core', 'ฐาน'],
                          ['production', 'ผลิต'],
                          ['defense', 'ป้องกัน'],
                          ['faction_research', 'วิจัย6'],
                        ] as const
                      ).map(([cat, label]) => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setBuildingCategoryFilter(cat)}
                          className={`h-7 cursor-pointer rounded-xs border text-[10px] font-bold ${
                            buildingCategoryFilter === cat
                              ? cat === 'faction_research'
                                ? 'border-purple-400 bg-purple-500/22 text-purple-200'
                                : 'border-[#00F0FF] bg-[#00F0FF]/20 text-[#00F0FF]'
                              : 'border-[#35BFFF]/25 bg-[#08121F] text-slate-300'
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      {BUILDABLE_BUILDING_ORDER.filter((bId) => {
                        const tpl = BUILDING_TEMPLATES[bId];
                        if (tpl.factionOnly && tpl.factionOnly !== playerTeam.factionId) return false;
                        if (
                          buildingCategoryFilter !== 'all' &&
                          tpl.category !== buildingCategoryFilter
                        ) {
                          return false;
                        }
                        return true;
                      }).map((bId) => {
                        const tpl = BUILDING_TEMPLATES[bId];
                        const hasReqs = tpl.requires.every((r) => completedBuildingSet.has(r));
                        const canAfford =
                          econ.credits >= tpl.creditCost && econ.crystals >= tpl.crystalCost;
                        const alreadyUnique =
                          Boolean(tpl.isUnique) && playerBuildings.some((b) => b.typeId === bId);
                        const disabled = !hasReqs || alreadyUnique;
                        const active = placementMode === bId;

                        return (
                          <button
                            key={bId}
                            type="button"
                            onClick={() => {
                              if (disabled || !canAfford) {
                                triggerErrorFlash(bId);
                                return;
                              }
                              onStartPlacement(active ? null : bId);
                              if (!active) setDrawerTab(null);
                            }}
                            className={`nw-btn flex flex-col overflow-hidden rounded-xs p-1 text-left ${
                              active
                                ? 'border-[#00F0FF] bg-[#00F0FF]/20'
                                : tpl.factionOnly
                                  ? disabled
                                    ? 'border-purple-400/30 opacity-45'
                                    : 'cursor-pointer border-purple-400/50'
                                  : disabled
                                    ? 'opacity-45'
                                    : 'cursor-pointer'
                            } ${errorFlashKey === bId ? 'nw-anim-error' : ''}`}
                          >
                            <div className="relative h-[48px] w-full overflow-hidden rounded-xs">
                              <AnimatedBuildingVisual
                                buildingId={bId}
                                variant="card"
                                className="h-full w-full"
                              />
                              <span
                                className={`pointer-events-none absolute top-0.5 right-0.5 rounded-xs bg-[#041422]/90 px-1 font-display text-[9px] font-bold tabular-nums ${
                                  tpl.powerDelta > 0 ? 'text-[#39FF88]' : 'text-[#7DD3FC]'
                                }`}
                              >
                                ⚡{tpl.powerDelta > 0 ? `+${tpl.powerDelta}` : tpl.powerDelta}
                              </span>
                            </div>
                            <div className="mt-0.5 flex items-center justify-between gap-1 px-0.5">
                              <span className="truncate text-[11px] font-bold text-white">
                                {tpl.shortName}
                              </span>
                              <span
                                className={`shrink-0 font-display text-[11px] font-bold tabular-nums ${
                                  canAfford ? 'text-[#FFC247]' : 'text-[#FF425A]'
                                }`}
                              >
                                ₵{tpl.creditCost}
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ) : drawerTab === 'infantry' ? (
                  <div className="space-y-1.5">
                    <div className="grid grid-cols-6 gap-1">
                      {(['all', 1, 2, 3, 4, 5] as const).map((t) => (
                        <button
                          key={String(t)}
                          type="button"
                          onClick={() => setInfantryTierFilter(t)}
                          className={`h-7 cursor-pointer rounded-xs border font-display text-[11px] font-bold ${
                            infantryTierFilter === t
                              ? 'border-[#00F0FF] bg-[#00F0FF]/20 text-[#00F0FF]'
                              : 'border-[#35BFFF]/25 bg-[#08121F] text-slate-300'
                          }`}
                        >
                          {t === 'all' ? 'ALL' : `T${t}`}
                        </button>
                      ))}
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      {infantryRoster15.map((clsId) => {
                        const tpl = UNIT_TEMPLATES[clsId];
                        const reqs = tpl.requiredBuildings ?? [tpl.producedBy];
                        const unlocked = reqs.every((r) => completedBuildingSet.has(r));
                        const canAfford =
                          econ.credits >= tpl.creditCost &&
                          econ.crystals >= tpl.crystalCost &&
                          econ.alloy >= (tpl.alloyCost ?? 0) &&
                          econ.bioMass >= (tpl.bioMassCost ?? 0) &&
                          econ.dataCores >= (tpl.dataCoreCost ?? 0);
                        const tierNum = tpl.infantryTier ?? 1;

                        return (
                          <button
                            key={clsId}
                            type="button"
                            onClick={() => {
                              const ok = onQueueUnit(clsId);
                              if (!ok) triggerErrorFlash(clsId);
                            }}
                            className={`nw-btn flex flex-col items-center rounded-xs p-1 text-center ${
                              !unlocked ? 'opacity-45' : 'cursor-pointer'
                            } ${errorFlashKey === clsId ? 'nw-anim-error' : ''}`}
                          >
                            <div className="relative w-full">
                              <NeonIconCanvas
                                iconKey={clsId}
                                primaryHex={infantryDivision.accentHex}
                                className="h-10 w-full rounded-xs object-cover"
                              />
                              <span className="absolute top-0.5 left-0.5 bg-[#060f1c]/88 px-1 font-display text-[9px] font-bold text-[#00F0FF]">
                                T{tierNum}
                              </span>
                            </div>
                            <span className="mt-0.5 w-full truncate text-[11px] font-bold text-white">
                              {tpl.name}
                            </span>
                            <span
                              className={`font-display text-[11px] font-bold tabular-nums ${
                                canAfford ? 'text-[#FFC247]' : 'text-[#FF425A]'
                              }`}
                            >
                              ₵{tpl.creditCost}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                    <div className="px-1 text-[10px] text-slate-400">
                      {INFANTRY_TIER_RULES[infantryTierFilter === 'all' ? 1 : infantryTierFilter].labelTh}
                    </div>
                  </div>
                ) : drawerTab === 'units' ? (
                  <div className="grid grid-cols-2 gap-1.5">
                    {unitRoster18.map((clsId) => {
                      const tpl = UNIT_TEMPLATES[clsId];
                      const hasFactory = completedBuildingSet.has(tpl.producedBy);
                      const hasLab =
                        !tpl.requiresResearchLab ||
                        completedBuildingSet.has(BuildingTypeId.ResearchLab);
                      const unlocked = hasFactory && hasLab;
                      const canAfford =
                        econ.credits >= tpl.creditCost && econ.crystals >= tpl.crystalCost;

                      return (
                        <button
                          key={clsId}
                          type="button"
                          onClick={() => {
                            const ok = onQueueUnit(clsId);
                            if (!ok) triggerErrorFlash(clsId);
                          }}
                          className={`nw-btn flex flex-col items-center rounded-xs p-1 text-center ${
                            !unlocked ? 'opacity-45' : 'cursor-pointer'
                          } ${errorFlashKey === clsId ? 'nw-anim-error' : ''}`}
                        >
                          <NeonIconCanvas
                            iconKey={clsId}
                            primaryHex={playerFaction.primaryHex}
                            className="h-10 w-full rounded-xs object-cover"
                          />
                          <span className="mt-0.5 w-full truncate text-[11px] font-bold text-white">
                            {tpl.name}
                          </span>
                          <span
                            className={`font-display text-[11px] font-bold tabular-nums ${
                              canAfford ? 'text-[#FFC247]' : 'text-[#FF425A]'
                            }`}
                          >
                            ₵{tpl.creditCost}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between px-0.5">
                      <span className="text-[11px] font-bold text-purple-300">วิจัย 25 แบบ</span>
                      <span className="font-display text-[11px] font-bold text-[#43E68B] tabular-nums">
                        {snapshot.completedTechs.length}/{TECH_UPGRADE_LIST.length}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-1">
                      <button
                        type="button"
                        onClick={() => setTechCategoryFilter('all')}
                        className={`h-6 cursor-pointer rounded-xs border text-[10px] font-bold ${
                          techCategoryFilter === 'all'
                            ? 'border-purple-400 bg-purple-500/22 text-purple-200'
                            : 'border-[#35BFFF]/25 bg-[#08121F] text-slate-300'
                        }`}
                      >
                        ทั้งหมด
                      </button>
                      {TECH_CATEGORIES.map((cat) => (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => setTechCategoryFilter(cat.id)}
                          className={`h-6 cursor-pointer rounded-xs border text-[10px] font-bold ${
                            techCategoryFilter === cat.id
                              ? 'border-[#00F0FF] bg-[#00F0FF]/20 text-[#00F0FF]'
                              : 'border-[#35BFFF]/25 bg-[#08121F] text-slate-300'
                          }`}
                        >
                          {cat.label}
                        </button>
                      ))}
                    </div>
                    {TECH_UPGRADE_LIST.filter(
                      (up) => techCategoryFilter === 'all' || up.category === techCategoryFilter,
                    ).map((up) => {
                      const upId = up.id;
                      const done = snapshot.completedTechs.includes(upId);
                      const activeJob =
                        snapshot.activeResearch?.upgradeId === upId
                          ? snapshot.activeResearch
                          : null;
                      const hasLab = completedBuildingSet.has(BuildingTypeId.ResearchLab);
                      const hasPrereq =
                        !up.requiresTech || snapshot.completedTechs.includes(up.requiresTech);
                      const canAfford =
                        econ.credits >= up.creditCost && econ.crystals >= up.crystalCost;

                      return (
                        <button
                          key={upId}
                          type="button"
                          disabled={done || Boolean(snapshot.activeResearch) || !hasLab || !hasPrereq}
                          onClick={() => {
                            const ok = onStartResearch(upId);
                            if (!ok) triggerErrorFlash(upId);
                          }}
                          className={`nw-btn flex w-full flex-col rounded-xs p-2 text-left ${
                            done
                              ? 'border-[#43E68B]/60 opacity-75'
                              : !hasLab || !hasPrereq
                                ? 'opacity-45'
                                : 'cursor-pointer'
                          } ${errorFlashKey === upId ? 'nw-anim-error' : ''}`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="truncate text-xs font-bold text-white">
                              T{up.tier} · {up.name}
                            </span>
                            <span
                              className={`shrink-0 font-display text-xs font-bold tabular-nums ${
                                done
                                  ? 'text-[#43E68B]'
                                  : canAfford
                                    ? 'text-[#FFC247]'
                                    : 'text-[#FF425A]'
                              }`}
                            >
                              {done ? 'เสร็จ' : `₵${up.creditCost}`}
                            </span>
                          </div>
                          <div className="mt-0.5 text-[10px] text-slate-300">{up.description}</div>
                          {activeJob && (
                            <div className="mt-1 h-1.5 w-full overflow-hidden rounded-xs bg-[#08121F]">
                              <div
                                className="h-full bg-[#00F0FF]"
                                style={{
                                  width: `${Math.round(
                                    ((activeJob.totalTime - activeJob.remainingTime) /
                                      Math.max(0.1, activeJob.totalTime)) *
                                      100,
                                  )}%`,
                                }}
                              />
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* LIVE PRODUCTION QUEUE STRIP AT BOTTOM OF DRAWER */}
              {snapshot.productionQueue.length > 0 && (
                <div className="flex shrink-0 items-center gap-1 overflow-x-auto border-t border-[#35BFFF]/25 bg-[#071222] px-1.5 py-1">
                  {snapshot.productionQueue.slice(0, 5).map((job, idx) => {
                    const tpl = UNIT_TEMPLATES[job.unitClassId];
                    const pct = Math.round(
                      ((job.totalTime - job.remainingTime) / Math.max(0.1, job.totalTime)) * 100,
                    );
                    return (
                      <button
                        key={job.id}
                        type="button"
                        onClick={() => onCancelProduction(job.id)}
                        title={`แตะเพื่อยกเลิก ${tpl.name}`}
                        className="relative flex h-9 min-w-[44px] shrink-0 cursor-pointer flex-col items-center justify-center rounded-xs border border-[#35BFFF]/45 bg-[#0E2036] px-1 text-[9px] font-bold text-white"
                      >
                        <span className="max-w-[42px] truncate">{tpl.name}</span>
                        <span className="font-display text-[9px] text-[#00F0FF] tabular-nums">
                          {idx === 0 ? `${pct}%` : 'รอ'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </main>

        {/* CLASSIC RA2 VERTICAL NEON POWER BAR (SLIM MOBILE VARIANT) */}
        <Ra2NeonPowerBar
          compact
          energyProduced={econ.energyProduced}
          energyConsumed={econ.energyConsumed}
          lowPower={econ.lowPower}
          powerReactorCount={powerReactorCount}
          onQuickBuildPowerReactor={() => {
            setDrawerTab(null);
            onStartPlacement(
              placementMode === BuildingTypeId.PowerReactor ? null : BuildingTypeId.PowerReactor,
            );
          }}
        />

        {/* RIGHT THUMB NAVIGATION RAIL (5 ERGONOMIC 44px+ TOUCH TABS) */}
        <aside className="nw-console z-20 flex w-[48px] shrink-0 flex-col justify-between gap-1 border-l border-[#35BFFF]/35 p-1">
          {[
            { id: 'build' as const, label: 'สร้าง', icon: Factory, activeColor: '#FFC247' },
            { id: 'infantry' as const, label: 'ทหาร', icon: Shield, activeColor: '#43E68B' },
            { id: 'units' as const, label: 'ทัพ', icon: Layers, activeColor: '#00F0FF' },
            { id: 'tech' as const, label: 'วิจัย', icon: FlaskConical, activeColor: '#C084FC' },
          ].map((tab) => {
            const Icon = tab.icon;
            const isOpen = drawerTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => toggleDrawer(tab.id)}
                className={`flex min-h-[44px] flex-1 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-xs border text-[10px] font-bold transition-colors ${
                  isOpen
                    ? 'bg-[#0F243C] text-white'
                    : 'border-[#35BFFF]/25 bg-[#081322] text-slate-300'
                }`}
                style={isOpen ? { borderColor: tab.activeColor, color: tab.activeColor } : undefined}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={onOpenUnitGenerator}
            className="flex min-h-[44px] flex-1 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-xs border border-[#35BFFF]/25 bg-[#081322] text-[10px] font-bold text-[#00F0FF]"
          >
            <Box className="h-4 w-4" />
            <span>3D</span>
          </button>
        </aside>
      </div>
    </div>
  );
};
