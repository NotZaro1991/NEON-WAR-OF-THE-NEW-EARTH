import React, { useEffect, useMemo, useRef, useState } from 'react';
import { thaiRtsVoiceEngine } from '../game/audio/ThaiRtsVoiceEngine';
import {
  AlertTriangle,
  ArrowUpCircle,
  Atom,
  Box,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Compass,
  Cpu,
  Crosshair,
  Database,
  DoorClosed,
  DoorOpen,
  Eye,
  Factory,
  Flag,
  Flame,
  FlaskConical,
  Fuel,
  Gem,
  Hand,
  Home,
  Layers,
  LogOut,
  Maximize2,
  Move,
  OctagonX,
  Package,
  Pause,
  Play,
  Radar,
  Radio,
  RotateCw,
  Settings,
  Shield,
  Shuffle,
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
import {
  COVER_SPECS,
  FORMATION_LIST,
  getCampaignMission,
} from '../game/data/campaignMissions';
import { FACTIONS } from '../game/data/factions';
import {
  INFANTRY_DIVISIONS,
  INFANTRY_TIER_RULES,
  InfantryTier,
} from '../game/data/infantryRoster60';
import {
  FACTION_NUCLEAR_WEAPONS,
  MAP_CONTROL_UPGRADE_TIERS,
  TACTICAL_ABILITY_MAP,
  isMapControlBuilding,
  isNuclearCommandBuilding,
} from '../game/data/tacticalSystems';
import {
  TECH_CATEGORIES,
  TECH_UPGRADE_LIST,
  TECH_UPGRADES,
  TechCategoryId,
  TechUpgradeId,
  getTechDataCoreCost,
} from '../game/data/techUpgrades';
import {
  getBuildingProfile,
  getCommanderProfile,
  getUnitProfile,
} from '../game/data/unitProfiles';
import {
  FACTION_INFANTRY_60,
  FACTION_ROSTER_60,
  UNIT_TEMPLATES,
  UnitCategory,
  UnitClassId,
} from '../game/data/unitTemplates';
import { getNextVeterancyKills, VETERANCY_TIERS } from '../game/data/veterancy';
import {
  BattlefieldMap,
  CameraViewport,
  FormationType,
  PLAYER_TEAM,
  SimulationSnapshot,
  TileType,
  UnitStance,
} from '../game/simulation/types';
import { AnimatedBuildingVisual } from './AnimatedBuildingVisual';
import { AnimatedUnitAction3D, UnitActionAnimMode } from './AnimatedUnitAction3D';
import { FACTION_HUD_THEMES } from './factionUiThemes';
import { NeonIconCanvas } from './NeonIconCanvas';
import { Ra2NeonPowerBar } from './Ra2NeonPowerBar';
import { StarCraftUnitPortrait } from './StarCraftUnitPortrait';
import { MinimapMarker, TacticalMinimap } from './TacticalMinimap';

export interface BattleAlertItem {
  id: string;
  title: string;
  detail: string;
  severity: 'danger' | 'info' | 'success' | 'ping';
  col?: number;
  row?: number;
  timeSec: number;
}

interface CommandTooltipData {
  title: string;
  hotkey?: string;
  description: string;
  creditCost?: number;
  dataCoreCost?: number;
  quantumCoreCost?: number;
  crystalCost?: number;
  energyDelta?: number;
  requirement?: string;
}

type MinimapSizeMode = 'sm' | 'md' | 'lg';
type RightSidebarSubTab = 'build' | 'infantry' | 'units' | 'tech';

const MINIMAP_DIMS: Record<MinimapSizeMode, { w: number; h: number; label: string }> = {
  sm: { w: 224, h: 136, label: 'S' },
  md: { w: 272, h: 162, label: 'M' },
  lg: { w: 292, h: 190, label: 'L' },
};

const CORE_3_SPECIAL_UNITS: UnitClassId[] = [
  UnitClassId.NeonHarvester,
  UnitClassId.StealthCommando,
  UnitClassId.OrbitalDreadnought,
];

const UNIT_GRID_18_SLOTS = Array.from({ length: 18 }, (_, i) => i);

export interface DesktopRtsUiProps {
  snapshot: SimulationSnapshot;
  map: BattlefieldMap;
  fogGrid: Uint8Array;
  viewport: CameraViewport | null;
  muted: boolean;
  placementMode: BuildingTypeId | null;
  superweaponMode: boolean;
  attackMoveMode: boolean;
  repairMode: boolean;
  tacticalZoom: boolean;
  battleAlerts: BattleAlertItem[];
  minimapMarkers: MinimapMarker[];
  onStartPlacement: (typeId: BuildingTypeId | null) => void;
  onRotatePlacement: () => void;
  onQueueUnit: (classId: UnitClassId) => boolean;
  onCancelProduction: (jobId: string) => void;
  onSetRallyPoint: () => void;
  onStartResearch: (upgradeId: TechUpgradeId) => boolean;
  onActivateSuperweapon: () => void;
  onToggleRepairMode: () => void;
  onToggleTacticalZoom: () => void;
  onNavigateTile: (col: number, row: number) => void;
  onPingTile: (col: number, row: number) => void;
  onFocusBase: () => void;
  onTogglePause: () => void;
  onToggleMute: () => void;
  onOpenSettings: () => void;
  onOpenUnitGenerator: () => void;
  onOpenUnitProfile: (unitClassId?: UnitClassId) => void;
  onOpenTechTree?: () => void;
  onPortraitSpeak?: () => void;
  onRecallGroup: (group: number) => void;
  onAssignGroup: (group: number) => void;
  onSetStance: (stance: UnitStance) => void;
  onSetFormation: (formation: FormationType) => void;
  onResupplyUnits: () => void;
  onToggleAttackMove: () => void;
  onStopUnits: () => void;
  onHoldPosition: () => void;
  onPatrolUnits: () => void;
  onSelectSingleUnit: (unitId: string) => void;
  onClearSelection: () => void;
  onSellBuilding: (buildingId: string) => void;
  onRepairBuilding: (buildingId: string) => void;
  onConvertWallToGate: (buildingId: string) => void;
  onToggleWallGate: (buildingId: string) => void;
  onRepairUnit: (unitId: string) => void;
  onDismissAlert: (id: string) => void;
  onReturnToMenu?: () => void;
  onNextRandomMusic?: () => void;
  currentMusicTitle?: string;
  activeAbilityTargetId?: string | null;
  onActivateAbility?: (abilityId: string | null) => void;
  onUpgradeMapControlBuilding?: (buildingId: string) => void;
  showSubtitles?: boolean;
  children: React.ReactNode;
}

function formatClock(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const mm = String(Math.floor(s / 60)).padStart(2, '0');
  const ss = String(s % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}

export const DesktopRtsUi: React.FC<DesktopRtsUiProps> = ({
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
  battleAlerts,
  minimapMarkers,
  onStartPlacement,
  onRotatePlacement,
  onQueueUnit,
  onCancelProduction,
  onSetRallyPoint,
  onStartResearch,
  onActivateSuperweapon,
  onToggleRepairMode,
  onToggleTacticalZoom,
  onNavigateTile,
  onPingTile,
  onFocusBase,
  onTogglePause,
  onToggleMute,
  onOpenSettings,
  onOpenUnitGenerator,
  onOpenUnitProfile,
  onOpenTechTree,
  onPortraitSpeak,
  onRecallGroup,
  onAssignGroup,
  onSetStance,
  onSetFormation,
  onResupplyUnits,
  onToggleAttackMove,
  onStopUnits,
  onHoldPosition,
  onPatrolUnits,
  onSelectSingleUnit,
  onClearSelection,
  onSellBuilding,
  onRepairBuilding,
  onConvertWallToGate,
  onToggleWallGate,
  onRepairUnit,
  onDismissAlert,
  onReturnToMenu,
  onNextRandomMusic,
  currentMusicTitle,
  activeAbilityTargetId = null,
  onActivateAbility,
  onUpgradeMapControlBuilding,
  showSubtitles = true,
  children,
}) => {
  const [minimapSize, setMinimapSize] = useState<MinimapSizeMode>('md');
  const [rightSubTab, setRightSubTab] = useState<RightSidebarSubTab>('build');
  const [buildingCategoryFilter, setBuildingCategoryFilter] = useState<'all' | BuildingCategory>('all');
  const [unitDomainFilter, setUnitDomainFilter] = useState<'all' | 'vehicle' | 'air' | 'naval'>('all');
  const [techCategoryFilter, setTechCategoryFilter] = useState<'all' | TechCategoryId>('all');
  const [infantryTierFilter, setInfantryTierFilter] = useState<'all' | InfantryTier>('all');
  const [portrait3dInspect, setPortrait3dInspect] = useState(false);
  const [pingMode, setPingMode] = useState(false);
  const [objectivesOpen, setObjectivesOpen] = useState(true);
  const [hoveredTip, setHoveredTip] = useState<CommandTooltipData | null>(null);
  const [errorFlashKey, setErrorFlashKey] = useState<string | null>(null);
  const prevEconRef = useRef({ credits: 0, dataCores: 0, quantumCores: 0, crystals: 0 });
  const [resourcePulse, setResourcePulse] = useState<{
    credits?: boolean;
    dataCores?: boolean;
    quantumCores?: boolean;
    crystals?: boolean;
  }>({});
  const [hudVoiceState, setHudVoiceState] = useState<{
    quote: string | null;
    actionMode: UnitActionAnimMode;
    key: number;
  }>({ quote: null, actionMode: 'idle', key: 0 });
  const [activeSubtitle, setActiveSubtitle] = useState<{
    speakerNameTh: string;
    archetypeLabelTh: string;
    styleLabelTh: string;
    line: string;
    accentHex: string;
    key: number;
  } | null>(null);

  useEffect(() => {
    let resetTimer: number | undefined;
    let subtitleTimer: number | undefined;
    const unsub = thaiRtsVoiceEngine.subscribe((ev) => {
      const nextAction: UnitActionAnimMode =
        ev.category === 'attack'
          ? 'attack'
          : ev.category === 'defend'
            ? 'defend'
            : ev.category === 'underFire'
              ? 'damaged'
              : 'idle';
      setHudVoiceState((prev) => ({
        quote: ev.line,
        actionMode: nextAction,
        key: prev.key + 1,
      }));
      const facHex = FACTIONS[ev.factionId]?.primaryHex ?? '#00F0FF';
      setActiveSubtitle({
        speakerNameTh: ev.speakerNameTh ?? FACTIONS[ev.factionId]?.name ?? 'ผู้บัญชาการ',
        archetypeLabelTh: ev.unitArchetypeLabelTh,
        styleLabelTh: ev.voiceStyleLabelTh,
        line: ev.line,
        accentHex: facHex,
        key: Date.now(),
      });
      if (resetTimer !== undefined) window.clearTimeout(resetTimer);
      resetTimer = window.setTimeout(() => {
        setHudVoiceState((prev) => ({ ...prev, actionMode: 'idle' }));
      }, 3200);
      if (subtitleTimer !== undefined) window.clearTimeout(subtitleTimer);
      subtitleTimer = window.setTimeout(() => {
        setActiveSubtitle(null);
      }, Math.max(2400, Math.min(4800, ev.durationMs + 450)));
    });
    return () => {
      if (resetTimer !== undefined) window.clearTimeout(resetTimer);
      if (subtitleTimer !== undefined) window.clearTimeout(subtitleTimer);
      unsub();
    };
  }, []);

  const triggerErrorFlash = (key: string) => {
    setErrorFlashKey(key);
    window.setTimeout(() => {
      setErrorFlashKey((cur) => (cur === key ? null : cur));
    }, 360);
  };

  const playerTeam = snapshot.teams[PLAYER_TEAM];
  const faction = FACTIONS[playerTeam.factionId];
  const factionTheme = FACTION_HUD_THEMES[playerTeam.factionId];
  const nuclearSpec = FACTION_NUCLEAR_WEAPONS[playerTeam.factionId];
  const econ = snapshot.economy;
  const netPower = econ.energyProduced - econ.energyConsumed;
  const canAffordNuclear =
    econ.quantumCores >= nuclearSpec.quantumCoreCost &&
    econ.crystals >= nuclearSpec.nuclearCrystalCost;
  const nuclearReadyToFire = snapshot.superweaponReady && canAffordNuclear;

  const hoveredCrystalInfo = useMemo(() => {
    const ht = snapshot.hoveredTile;
    if (!ht) return null;
    if (ht.col < 0 || ht.row < 0 || ht.col >= map.cols || ht.row >= map.rows) return null;
    const tile = map.tiles[ht.row * map.cols + ht.col];
    if (!tile || tile.type !== TileType.Crystal || tile.maxCrystalDensity <= 0) return null;
    return {
      col: ht.col,
      row: ht.row,
      remaining: Math.max(0, Math.round(tile.crystalDensity)),
      max: Math.max(1, Math.round(tile.maxCrystalDensity)),
      pct: Math.max(0, Math.min(100, Math.round((tile.crystalDensity / Math.max(1, tile.maxCrystalDensity)) * 100))),
    };
  }, [snapshot.hoveredTile, map]);

  const playerBuildings = useMemo(
    () => snapshot.buildings.filter((b) => b.team === PLAYER_TEAM),
    [snapshot.buildings],
  );

  const completedBuildingSet = useMemo(() => {
    const set = new Set<BuildingTypeId>();
    for (const b of playerBuildings) {
      if (b.isComplete) set.add(b.typeId);
    }
    return set;
  }, [playerBuildings]);

  const powerReactorCount = useMemo(
    () =>
      playerBuildings.filter(
        (b) => b.typeId === BuildingTypeId.PowerReactor && b.isComplete,
      ).length,
    [playerBuildings],
  );
  const powerLoadPct = Math.min(
    100,
    Math.round((econ.energyConsumed / Math.max(1, econ.energyProduced)) * 100),
  );

  const selectedUnits = useMemo(
    () => snapshot.units.filter((u) => u.team === PLAYER_TEAM && u.selected),
    [snapshot.units],
  );

  const selectedBuilding = useMemo(
    () =>
      snapshot.selectedBuildingId
        ? snapshot.buildings.find((b) => b.id === snapshot.selectedBuildingId) ?? null
        : null,
    [snapshot.buildings, snapshot.selectedBuildingId],
  );

  // Animated feedback when player earns resources
  useEffect(() => {
    const prev = prevEconRef.current;
    const c = Math.floor(econ.credits);
    const d = Math.floor(econ.dataCores);
    const q = Math.floor(econ.quantumCores);
    const cr = Math.floor(econ.crystals);
    const nextPulse: {
      credits?: boolean;
      dataCores?: boolean;
      quantumCores?: boolean;
      crystals?: boolean;
    } = {};
    if (prev.credits > 0 && c > prev.credits + 10) nextPulse.credits = true;
    if (prev.dataCores > 0 && d > prev.dataCores) nextPulse.dataCores = true;
    if (prev.quantumCores > 0 && q > prev.quantumCores) nextPulse.quantumCores = true;
    if (prev.crystals > 0 && cr > prev.crystals) nextPulse.crystals = true;
    prevEconRef.current = { credits: c, dataCores: d, quantumCores: q, crystals: cr };
    if (Object.keys(nextPulse).length > 0) {
      setResourcePulse(nextPulse);
      const t = window.setTimeout(() => setResourcePulse({}), 280);
      return () => window.clearTimeout(t);
    }
  }, [econ.credits, econ.dataCores, econ.quantumCores, econ.crystals]);

  // Map queued unit counts by UnitClassId for live badges on production cards
  const queuedCountByClass = useMemo(() => {
    const mapCount = new Map<UnitClassId, number>();
    for (const job of snapshot.productionQueue) {
      mapCount.set(job.unitClassId, (mapCount.get(job.unitClassId) ?? 0) + 1);
    }
    return mapCount;
  }, [snapshot.productionQueue]);

  // Exact 18-slot (3×6) producible vehicle/air/naval bay: 15 faction units + 3 essential special/harvester units
  const unitRoster18 = useMemo(
    () => [...FACTION_ROSTER_60[playerTeam.factionId], ...CORE_3_SPECIAL_UNITS].slice(0, 18),
    [playerTeam.factionId],
  );

  const filteredUnitRoster = useMemo(() => {
    if (unitDomainFilter === 'all') return unitRoster18;
    return unitRoster18.filter((id) => {
      const tpl = UNIT_TEMPLATES[id];
      const isAir = Boolean(tpl.isAircraft) || tpl.category === UnitCategory.Aircraft || tpl.category === UnitCategory.Drone;
      const isNaval = Boolean(tpl.isNaval) || tpl.category === UnitCategory.Naval;
      if (unitDomainFilter === 'air') return isAir;
      if (unitDomainFilter === 'naval') return isNaval;
      return !isAir && !isNaval;
    });
  }, [unitRoster18, unitDomainFilter]);

  // 15 Infantry Division Units (Tier 1..Tier 5) for player's faction
  const infantryDivision = INFANTRY_DIVISIONS[playerTeam.factionId];
  const infantryRoster15 = useMemo(() => {
    const all15 = FACTION_INFANTRY_60[playerTeam.factionId];
    if (infantryTierFilter === 'all') return all15;
    return all15.filter((id) => UNIT_TEMPLATES[id].infantryTier === infantryTierFilter);
  }, [playerTeam.factionId, infantryTierFilter]);

  const aliveEnemyCount = useMemo(
    () => snapshot.teams.filter((t) => !t.isPlayer && t.alive).length,
    [snapshot.teams],
  );
  const totalEnemyCount = Math.max(1, snapshot.teams.length - 1);

  const activeStance = selectedUnits.length > 0 ? selectedUnits[0].stance : null;
  const activeJob = snapshot.productionQueue[0] ?? null;
  const mmDims = MINIMAP_DIMS[minimapSize];

  const cycleMinimapSize = () => {
    setMinimapSize((prev) => (prev === 'sm' ? 'md' : prev === 'md' ? 'lg' : 'sm'));
  };

  // Primary unit or building for the LIVE STARCRAFT COMM PORTRAIT frame (with 100% unique motion DNA)
  const portraitEntity =
    selectedUnits.length > 0
      ? {
          kind: 'unit' as const,
          unitClassId: selectedUnits[0].classId,
          iconKey: selectedUnits[0].classId,
          profile: getUnitProfile(selectedUnits[0].classId, playerTeam.factionId),
          hpRatio: selectedUnits[0].hp / Math.max(1, selectedUnits[0].maxHp),
          title: UNIT_TEMPLATES[selectedUnits[0].classId].name,
          subtitle: selectedUnits[0].callsign,
          status: selectedUnits[0].status,
          rank: selectedUnits[0].rank,
          kills: selectedUnits[0].kills,
        }
      : selectedBuilding
        ? {
            kind: 'building' as const,
            unitClassId: undefined,
            iconKey: selectedBuilding.typeId,
            profile: getBuildingProfile(selectedBuilding.typeId, playerTeam.factionId),
            hpRatio: selectedBuilding.hp / Math.max(1, selectedBuilding.maxHp),
            title: BUILDING_TEMPLATES[selectedBuilding.typeId].shortName,
            subtitle: selectedBuilding.isComplete ? 'โครงสร้างพร้อมใช้งาน' : 'กำลังก่อสร้าง',
            status: selectedBuilding.isRepairing ? 'กำลังซ่อมแซม' : 'ออนไลน์',
            rank: 0,
            kills: 0,
          }
        : {
            kind: 'commander' as const,
            unitClassId: undefined,
            iconKey: BuildingTypeId.CommandCore,
            profile: getCommanderProfile(playerTeam.factionId),
            hpRatio: 1,
            title: `${faction.codeNumber} ${faction.name}`,
            subtitle: faction.weaponsSummaryTh,
            status: 'ศูนย์บัญชาการออนไลน์',
            rank: 0,
            kills: snapshot.stats.enemiesDestroyed,
          };

  return (
    <div
      className={`flex h-screen w-screen flex-col overflow-hidden bg-[#08121F] text-[#E6F0FB] select-none ${factionTheme.cssClass}`}
    >
      {/* ═══════════════════════════════════════════════════════════════════════ */}
      {/* 01 – TOP RESOURCE BAR (4-RESOURCE STRICT ECONOMY + FACTION THEME)       */}
      {/* ═══════════════════════════════════════════════════════════════════════ */}
      <header
        className="relative flex h-11 shrink-0 items-center justify-between gap-2 border-b px-3 shadow-[0_6px_22px_rgba(0,0,0,0.68)]"
        style={{
          background: factionTheme.headerBg,
          borderBottomColor: factionTheme.borderHex,
        }}
      >
        {/* Top Team-Color Tactical Hairline Accent */}
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-[2px]"
          style={{
            background: `linear-gradient(90deg, ${playerTeam.colorHex} 0%, ${factionTheme.accentHex} 45%, transparent 100%)`,
          }}
        />

        {/* Left: Faction Identity + Player Team Color Emblem + Match Clock & Map Seed */}
        <div className="flex shrink-0 items-center gap-1.5">
          <div
            className="nw-chamfer-sm flex items-center gap-2 border px-2.5 py-0.5"
            style={{
              backgroundColor: factionTheme.resourceStripBg,
              borderColor: playerTeam.colorHex,
              boxShadow: `0 0 12px ${playerTeam.colorHex}33`,
            }}
            title={`สีทีมของคุณ: ${playerTeam.colorHex}`}
          >
            <span
              className="h-2.5 w-2.5 shrink-0 rotate-45 border border-white/60"
              style={{
                backgroundColor: playerTeam.colorHex,
                boxShadow: `0 0 8px ${playerTeam.colorHex}`,
              }}
            />
            <span className="font-display text-xs font-bold tracking-wider whitespace-nowrap text-white">
              {faction.codeNumber} {faction.name}
            </span>
          </div>
          <div className="flex items-center gap-1 rounded-xs border border-white/15 bg-black/40 px-2 py-0.5">
            <span className="text-[10px] font-medium text-slate-300">เวลา</span>
            <span
              className="font-display text-xs font-bold tabular-nums"
              style={{ color: playerTeam.colorHex }}
            >
              {formatClock(snapshot.elapsedSeconds)}
            </span>
          </div>
          <div
            className="hidden items-center gap-1 rounded-xs border border-white/15 bg-black/40 px-2 py-0.5 xl:flex"
            title="รหัสสุ่มแผนที่และตำแหน่งเกิด (Map Seed)"
          >
            <span className="font-mono text-[10px] text-slate-400">SEED</span>
            <span className="font-mono text-[11px] font-bold text-slate-200 tabular-nums">
              #{snapshot.config.seed}
            </span>
          </div>
        </div>

        {/* Center: Official 4-Resource Strip (Credits / Data Core / Quantum Core / Nuclear Crystal) + Power + Pop */}
        <div
          className="nw-chamfer-sm flex items-center gap-2 border px-3 py-0.5"
          style={{
            backgroundColor: factionTheme.resourceStripBg,
            borderColor: factionTheme.borderHex,
            boxShadow: factionTheme.glowShadow,
          }}
        >
          {/* 1. CREDITS — Construction & Unit Production ONLY */}
          <div
            className={`flex items-center gap-1 whitespace-nowrap ${resourcePulse.credits ? 'nw-resource-pulse' : ''}`}
            title="Credits (เงินทุนหลักของกองทัพ: ใช้ก่อสร้างสิ่งปลูกสร้างและผลิตยูนิตทุกประเภท)"
          >
            <span className="font-display text-sm font-bold text-[#FFC247]">₵</span>
            <span className="text-[11px] text-slate-200">เครดิต</span>
            <span className="font-display text-sm font-bold text-[#FFC247] tabular-nums">
              {Math.floor(econ.credits).toLocaleString()}
            </span>
          </div>

          <div className="h-4 w-px bg-white/15" />

          {/* 2. DATA CORE — Research & Map Control Upgrades ONLY */}
          <div
            className={`flex items-center gap-1 whitespace-nowrap ${resourcePulse.dataCores ? 'nw-resource-pulse' : ''}`}
            title="Data Core (ใช้สำหรับการวิจัยเทคโนโลยีและอัปเกรดสถานีควบคุมแผนที่เท่านั้น — ห้ามใช้สร้างยูนิตหรือสิ่งปลูกสร้าง)"
          >
            <Database className="h-3.5 w-3.5 text-[#38BDF8]" />
            <span className="text-[11px] text-slate-200">Data Core</span>
            <span className="font-display text-sm font-bold text-[#38BDF8] tabular-nums">
              {Math.floor(econ.dataCores).toLocaleString()}
            </span>
          </div>

          <div className="h-4 w-px bg-white/15" />

          {/* 3. QUANTUM CORE — Nuclear & Special Weapons Energy */}
          <div
            className={`flex items-center gap-1 whitespace-nowrap ${resourcePulse.quantumCores ? 'nw-resource-pulse' : ''}`}
            title="Quantum Core (พลังงานสำหรับยิงอาวุธนิวเคลียร์และใช้งานสกิลพิเศษระดับสูง)"
          >
            <Atom className="h-3.5 w-3.5 text-purple-400" />
            <span className="text-[11px] text-slate-200">Quantum</span>
            <span className="font-display text-sm font-bold text-purple-300 tabular-nums">
              {Math.floor(econ.quantumCores).toLocaleString()}
            </span>
          </div>

          <div className="h-4 w-px bg-white/15" />

          {/* 4. NUCLEAR CRYSTAL — Unlock & Launch Nuclear Weapons & Special Skills */}
          <div
            className={`flex items-center gap-1 whitespace-nowrap ${resourcePulse.crystals ? 'nw-resource-pulse' : ''}`}
            title="Nuclear Crystal (ผลึกแร่นิวเคลียร์: ใช้ปลดล็อกและยิงอาวุธนิวเคลียร์รวมถึงสกิลพิเศษ)"
          >
            <Gem className="h-3.5 w-3.5 text-[#43E68B]" />
            <span className="text-[11px] text-slate-200">ผลึกนิวเคลียร์</span>
            <span className="font-display text-sm font-bold text-[#43E68B] tabular-nums">
              {Math.floor(econ.crystals).toLocaleString()}
            </span>
          </div>

          <div className="h-4 w-px bg-white/15" />

          {/* Base Power Grid */}
          <div
            className="flex items-center gap-1 whitespace-nowrap"
            title={`พลังงานไฟฟ้าฐาน: ผลิต ${econ.energyProduced} MW / ใช้ ${econ.energyConsumed} MW (โรงไฟฟ้าออนไลน์ ${powerReactorCount} แห่ง)`}
          >
            <Zap
              className={`h-3.5 w-3.5 ${econ.lowPower ? 'text-[#FF425A]' : 'text-[#43E68B]'}`}
            />
            <div className="flex flex-col leading-none">
              <div className="flex items-center gap-1">
                <span
                  className={`font-display text-xs font-bold tabular-nums ${
                    econ.lowPower ? 'text-[#FF425A]' : 'text-[#43E68B]'
                  }`}
                >
                  {netPower >= 0 ? `+${netPower}` : netPower} MW
                </span>
                <span className="font-display text-[10px] font-semibold text-slate-300 tabular-nums">
                  ({econ.energyProduced}/{econ.energyConsumed})
                </span>
              </div>
              <div className="mt-0.5 h-1 w-full overflow-hidden rounded-xs bg-black/50">
                <div
                  className={`h-full transition-all duration-300 ${
                    econ.lowPower
                      ? 'bg-[#FF425A]'
                      : powerLoadPct > 80
                        ? 'bg-[#FFC247]'
                        : 'bg-gradient-to-r from-[#43E68B] to-[#00F0FF]'
                  }`}
                  style={{ width: `${Math.max(6, powerLoadPct)}%` }}
                />
              </div>
            </div>
          </div>

          <div className="h-4 w-px bg-white/15" />

          {/* Unit Population */}
          <div className="flex items-center gap-1 whitespace-nowrap" title="Population (กำลังพล)">
            <Users className="h-3.5 w-3.5 text-[#43E68B]" />
            <span
              className={`font-display text-sm font-bold tabular-nums ${
                econ.unitCount >= econ.unitCap ? 'text-[#FFC247]' : 'text-[#43E68B]'
              }`}
            >
              {econ.unitCount}/{econ.unitCap}
            </span>
          </div>
        </div>

        {/* Right: Sleek Futuristic Tactical Controls + Prominent Exit-to-Main-Menu */}
        <div className="flex shrink-0 items-center gap-1">
          <button
            onClick={onToggleTacticalZoom}
            className={`nw-btn flex cursor-pointer items-center gap-1 rounded-xs px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${
              tacticalZoom
                ? 'border-[#FFC247] bg-[#FFC247]/20 text-[#FFC247]'
                : 'text-slate-100'
            }`}
            title="สลับมุมมอง Tactical Zoom / Isometric (Tab)"
          >
            <Eye className="h-3.5 w-3.5" />
            {tacticalZoom ? 'มุมมองยุทธวิธี' : 'ซูมยุทธวิธี [Tab]'}
          </button>
          <button
            onClick={onFocusBase}
            className="nw-btn flex cursor-pointer items-center gap-1 rounded-xs px-2.5 py-1 text-xs font-medium whitespace-nowrap text-slate-100"
            title="กลับฐานหลัก (H)"
          >
            <Home className="h-3.5 w-3.5 text-[#38BDF8]" />
            ฐานหลัก
          </button>
          {onOpenTechTree && (
            <button
              onClick={onOpenTechTree}
              className={`nw-btn flex cursor-pointer items-center gap-1 rounded-xs px-2.5 py-1 text-xs font-bold whitespace-nowrap ${
                snapshot.activeResearch
                  ? 'border-cyan-400 bg-cyan-500/18 text-cyan-200'
                  : 'border-sky-400/50 text-sky-300'
              }`}
              title="เปิดผังวิจัยเทคโนโลยี 25 สาย (กด T)"
            >
              <Cpu className="h-3.5 w-3.5" />
              {snapshot.activeResearch
                ? `วิจัย ${Math.round(((snapshot.activeResearch.totalTime - snapshot.activeResearch.remainingTime) / Math.max(0.1, snapshot.activeResearch.totalTime)) * 100)}% [T]`
                : 'ผังวิจัย [T]'}
            </button>
          )}
          <button
            onClick={() => onOpenUnitProfile(selectedUnits[0]?.classId)}
            className="nw-btn flex cursor-pointer items-center gap-1 rounded-xs border-[#00F0FF]/50 px-2.5 py-1 text-xs font-semibold whitespace-nowrap text-[#00F0FF]"
            title="เปิดระบบโปรไฟล์ยูนิตและเสียงพากย์ไทย (กด U)"
          >
            <UserSquare2 className="h-3.5 w-3.5" />
            โปรไฟล์ [U]
          </button>
          <button
            onClick={onOpenUnitGenerator}
            className="nw-btn hidden cursor-pointer items-center gap-1 rounded-xs px-2.5 py-1 text-xs font-medium whitespace-nowrap text-slate-100 2xl:flex"
            title="สตูดิโอสร้างยูนิต 3D"
          >
            <Layers className="h-3.5 w-3.5 text-[#00F0FF]" />
            3D
          </button>
          {onNextRandomMusic && (
            <button
              onClick={onNextRandomMusic}
              className="nw-btn flex cursor-pointer items-center gap-1 rounded-xs px-2 py-1 text-xs font-medium whitespace-nowrap text-[#00F0FF]"
              title={
                currentMusicTitle
                  ? `กำลังเล่น: ${currentMusicTitle} (คลิกเพื่อสุ่มเพลงสงครามถัดไป)`
                  : 'สุ่มเปลี่ยนเพลงสงคราม'
              }
            >
              <Shuffle className="h-3.5 w-3.5" />
              สุ่มเพลง
            </button>
          )}
          <button
            onClick={onOpenSettings}
            className="nw-btn cursor-pointer rounded-xs p-1.5 text-slate-200"
            title="ตั้งค่าเกม"
          >
            <Settings className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={onTogglePause}
            className={`nw-btn cursor-pointer rounded-xs p-1.5 ${
              snapshot.paused ? 'border-[#FFC247] text-[#FFC247]' : 'text-slate-200'
            }`}
            title={snapshot.paused ? 'เล่นต่อ' : 'พักเกม'}
          >
            {snapshot.paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
          </button>
          <button
            onClick={onToggleMute}
            className="nw-btn cursor-pointer rounded-xs p-1.5 text-slate-200"
            title={muted ? 'เปิดเสียง' : 'ปิดเสียง'}
          >
            {muted ? (
              <VolumeX className="h-3.5 w-3.5 text-[#FF425A]" />
            ) : (
              <Volume2 className="h-3.5 w-3.5 text-[#43E68B]" />
            )}
          </button>
          {onReturnToMenu && (
            <button
              onClick={onReturnToMenu}
              className="nw-chamfer-sm ml-0.5 flex cursor-pointer items-center gap-1 border border-[#FF425A]/70 bg-[#2a0f18] px-2.5 py-1 text-xs font-bold whitespace-nowrap text-[#FF8A9A] transition-colors hover:border-[#FF425A] hover:bg-[#3f1422] hover:text-white"
              title="ออกจากการรบกลับไปหน้าหลัก"
            >
              <LogOut className="h-3.5 w-3.5" />
              ออกหน้าหลัก
            </button>
          )}
        </div>
      </header>

      {/* ═══════════════════════════════════════════════════════════════════════ */}
      {/* MIDDLE REGION: 3D BATTLEFIELD + RIGHT COMMAND SIDEBAR (TOP-RIGHT MAP + ALWAYS-VISIBLE BUILD) */}
      {/* ═══════════════════════════════════════════════════════════════════════ */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        {/* 02 – BATTLEFIELD VIEW */}
        <main className="relative min-h-0 min-w-0 flex-1 overflow-hidden">
          {children}

          {/* MISSION OBJECTIVE PANEL (Top-Left, Collapsible) */}
          <section className="nw-module nw-anim-slide absolute top-2.5 left-2.5 z-20 w-[264px] rounded-xs">
            <button
              onClick={() => setObjectivesOpen((v) => !v)}
              className="flex w-full cursor-pointer items-center justify-between border-b border-[#35BFFF]/25 bg-[#132438] px-3 py-1.5 text-left"
            >
              <span className="font-display text-xs font-bold tracking-wider text-[#35BFFF]">
                ภารกิจสมรภูมิ · OBJECTIVES
              </span>
              {objectivesOpen ? (
                <ChevronUp className="h-3.5 w-3.5 text-slate-300" />
              ) : (
                <ChevronDown className="h-4 w-4 text-slate-300" />
              )}
            </button>
            {objectivesOpen && (
              <div className="space-y-2 p-3 text-sm">
                {(() => {
                  const mission = getCampaignMission(snapshot.config.campaignMissionId);
                  if (!mission) return null;
                  return (
                    <div className="mb-1 rounded-xs border border-[#FFC247]/40 bg-[#FFC247]/10 px-2 py-1.5">
                      <div className="font-display text-[11px] font-bold tracking-wider text-[#FFC247]">
                        CAMPAIGN · {mission.code}
                      </div>
                      <div className="text-xs font-bold text-white">{mission.titleTh}</div>
                    </div>
                  );
                })()}
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 text-slate-100">
                    <Crosshair className="h-4 w-4 shrink-0 text-[#FF425A]" />
                    ทำลายฐานบัญชาการศัตรู
                  </span>
                  <span className="font-display text-sm font-bold text-[#FFC247] tabular-nums">
                    {totalEnemyCount - aliveEnemyCount}/{totalEnemyCount}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 text-slate-100">
                    <CheckCircle2
                      className={`h-4 w-4 shrink-0 ${
                        snapshot.stats.unitsProduced >= 5 ? 'text-[#43E68B]' : 'text-[#526174]'
                      }`}
                    />
                    ผลิตกองทัพเสริมกำลัง
                  </span>
                  <span className="font-display text-sm font-bold text-[#43E68B] tabular-nums">
                    {snapshot.stats.unitsProduced}/5
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 text-slate-100">
                    <CheckCircle2
                      className={`h-4 w-4 shrink-0 ${
                        snapshot.completedTechs.length > 0 ? 'text-[#43E68B]' : 'text-[#526174]'
                      }`}
                    />
                    วิจัยเทคโนโลยีขั้นสูง
                  </span>
                  <span className="font-display text-sm font-bold text-[#00F0FF] tabular-nums">
                    {snapshot.completedTechs.length}/3
                  </span>
                </div>
              </div>
            )}
          </section>

          {/* ON-SCREEN FLOATING NOTIFICATIONS (Top-Center, Auto-Fading — No Persistent Log Box) */}
          {(snapshot.statusBanner || battleAlerts.length > 0) && (
            <div className="pointer-events-none absolute top-3 left-1/2 z-20 flex max-w-[580px] -translate-x-1/2 flex-col items-center gap-1.5 px-3 text-center">
              {snapshot.statusBanner && (
                <div className="nw-anim-slide rounded-xs bg-[#060f1c]/82 px-5 py-1.5 text-base font-bold tracking-wide text-[#00F0FF] shadow-[0_4px_20px_rgba(0,0,0,0.65)] [text-shadow:0_1px_8px_rgba(0,240,255,0.45)]">
                  {snapshot.statusBanner}
                </div>
              )}
              {battleAlerts.slice(0, 2).map((alert) => {
                const isDanger = alert.severity === 'danger';
                const hasCoords = alert.col !== undefined && alert.row !== undefined;
                const accent =
                  alert.severity === 'danger'
                    ? '#FF425A'
                    : alert.severity === 'ping'
                      ? '#FFC247'
                      : alert.severity === 'success'
                        ? '#43E68B'
                        : '#35BFFF';
                return (
                  <button
                    key={alert.id}
                    type="button"
                    onClick={() => {
                      if (hasCoords) {
                        onNavigateTile(alert.col!, alert.row!);
                      }
                      onDismissAlert(alert.id);
                    }}
                    title={hasCoords ? 'คลิกเพื่อเลื่อนกล้องไปยังตำแหน่งเหตุการณ์' : undefined}
                    className={`nw-anim-slide pointer-events-auto flex items-center gap-2 rounded-xs bg-[#060f1c]/82 px-4 py-1.5 text-sm font-bold shadow-[0_4px_20px_rgba(0,0,0,0.65)] transition-opacity hover:bg-[#0d1d33]/92 ${
                      hasCoords ? 'cursor-pointer' : 'cursor-default'
                    } ${isDanger ? 'nw-anim-alert' : ''}`}
                  >
                    {isDanger && <AlertTriangle className="h-4 w-4 shrink-0 text-[#FF425A]" />}
                    <span style={{ color: accent }}>{alert.title}</span>
                    {alert.detail && (
                      <>
                        <span className="text-slate-500">·</span>
                        <span className="font-medium text-slate-100">{alert.detail}</span>
                      </>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {/* Hovered 3D Nuclear Crystal Field Deposit Readout */}
          {hoveredCrystalInfo && (
            <div className="pointer-events-none absolute top-3 right-3 z-20 w-[236px] rounded-xs border border-[#43E68B]/65 bg-[#06131c]/95 p-2.5 shadow-xl">
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 text-xs font-bold text-[#43E68B]">
                  <Gem className="h-3.5 w-3.5" />
                  แหล่งแร่ Nuclear Crystal
                </span>
                <span className="font-mono text-[10px] text-slate-400">
                  ({hoveredCrystalInfo.col}, {hoveredCrystalInfo.row})
                </span>
              </div>
              <div className="mt-1.5 flex items-baseline justify-between text-xs">
                <span className="text-slate-300">ปริมาณผลึกคงเหลือ</span>
                <span className="font-display text-sm font-bold text-[#43E68B] tabular-nums">
                  {hoveredCrystalInfo.remaining.toLocaleString()} / {hoveredCrystalInfo.max.toLocaleString()}
                </span>
              </div>
              <div className="mt-1 h-2 w-full overflow-hidden rounded-xs border border-[#43E68B]/35 bg-[#030b12]">
                <div
                  className="h-full bg-gradient-to-r from-[#22c55e] to-[#43E68B]"
                  style={{ width: `${hoveredCrystalInfo.pct}%` }}
                />
              </div>
            </div>
          )}

          {/* FACTION NUCLEAR WEAPON & SPECIAL ABILITY / MAP CONTROL COMMAND DOCK (Bottom-Left) */}
          <section
            className="absolute bottom-2.5 left-2.5 z-20 flex max-w-[calc(100%-340px)] flex-wrap items-center gap-1.5 rounded-xs border p-1.5 shadow-2xl"
            style={{
              background: factionTheme.dockBg,
              borderColor: factionTheme.borderHex,
              boxShadow: factionTheme.glowShadow,
            }}
          >
            {/* Faction-Unique Nuclear Weapon Button */}
            <button
              type="button"
              onClick={() => {
                if (!nuclearReadyToFire) {
                  triggerErrorFlash('nuke_dock');
                  return;
                }
                onActivateSuperweapon();
              }}
              onMouseEnter={() =>
                setHoveredTip({
                  title: nuclearSpec.nameTh,
                  hotkey: 'I',
                  description: `${nuclearSpec.descriptionTh} (ชาร์จ ${Math.round(snapshot.superweaponCharge * 100)}%)`,
                  quantumCoreCost: nuclearSpec.quantumCoreCost,
                  crystalCost: nuclearSpec.nuclearCrystalCost,
                  requirement: !snapshot.superweaponReady
                    ? `ต้องสร้าง ${BUILDING_TEMPLATES[nuclearSpec.buildingTypeId].shortName} และรอชาร์จครบ 100%`
                    : !canAffordNuclear
                      ? `ต้องการ Quantum Core ${nuclearSpec.quantumCoreCost} + Nuclear Crystal ${nuclearSpec.nuclearCrystalCost}`
                      : undefined,
                })
              }
              onMouseLeave={() => setHoveredTip(null)}
              className={`relative flex cursor-pointer items-center gap-1.5 rounded-xs border px-2.5 py-1.5 text-left transition-colors ${
                superweaponMode
                  ? 'border-[#FFC247] bg-[#FFC247]/25 text-white'
                  : nuclearReadyToFire
                    ? 'border-[#FF425A] bg-[#FF425A]/20 text-white hover:bg-[#FF425A]/30'
                    : 'border-white/15 bg-black/45 text-slate-300 opacity-75'
              } ${errorFlashKey === 'nuke_dock' ? 'nw-anim-error' : ''}`}
            >
              <Flame
                className="h-4 w-4 shrink-0"
                style={{ color: nuclearReadyToFire ? nuclearSpec.accentHex : '#94a3b8' }}
              />
              <div className="leading-tight">
                <div className="flex items-center gap-1 text-[11px] font-bold">
                  <span>นิวเคลียร์</span>
                  <span className="font-display text-[11px] tabular-nums" style={{ color: nuclearSpec.accentHex }}>
                    {Math.round(snapshot.superweaponCharge * 100)}%
                  </span>
                </div>
                <div className="font-mono text-[9px] text-slate-300 tabular-nums">
                  {nuclearSpec.quantumCoreCost}QC · {nuclearSpec.nuclearCrystalCost}◈
                </div>
              </div>
            </button>

            <div className="h-7 w-px bg-white/15" />

            {/* Faction Special Abilities (F1/F2) + Map Control Active Abilities (F3-F6) */}
            {snapshot.tacticalAbilities.map((ab) => {
              const spec = TACTICAL_ABILITY_MAP[ab.abilityId];
              if (!spec) return null;
              const isTargeting = activeAbilityTargetId === ab.abilityId;
              const ready = ab.unlocked && ab.cooldownRemaining <= 0.05 && ab.canAfford;
              const isMapCtrl = spec.kind === 'map_control';
              return (
                <button
                  key={ab.abilityId}
                  type="button"
                  onClick={() => {
                    if (!onActivateAbility) return;
                    if (!ab.unlocked || ab.cooldownRemaining > 0.05 || !ab.canAfford) {
                      triggerErrorFlash(ab.abilityId);
                      return;
                    }
                    onActivateAbility(isTargeting ? null : ab.abilityId);
                  }}
                  onMouseEnter={() =>
                    setHoveredTip({
                      title: `${spec.nameTh}${ab.upgradeLevel > 1 ? ` (Lv.${ab.upgradeLevel})` : ''}`,
                      hotkey: spec.hotkey,
                      description: spec.descriptionTh,
                      quantumCoreCost: spec.quantumCoreCost,
                      crystalCost: spec.nuclearCrystalCost,
                      requirement: !ab.unlocked
                        ? `ต้องสร้าง: ${BUILDING_TEMPLATES[spec.requiredBuilding].shortName}`
                        : ab.cooldownRemaining > 0.05
                          ? `คูลดาวน์คงเหลือ ${Math.ceil(ab.cooldownRemaining)} วินาที`
                          : !ab.canAfford
                            ? `ต้องการ ${spec.quantumCoreCost} Quantum Core` +
                              (spec.nuclearCrystalCost > 0 ? ` + ${spec.nuclearCrystalCost} Nuclear Crystal` : '')
                            : undefined,
                    })
                  }
                  onMouseLeave={() => setHoveredTip(null)}
                  className={`relative flex cursor-pointer items-center gap-1.5 rounded-xs border px-2 py-1.5 text-left transition-colors ${
                    isTargeting
                      ? 'border-[#FFC247] bg-[#FFC247]/25 text-white'
                      : ready
                        ? 'border-white/30 bg-black/50 text-white hover:border-white/60'
                        : 'border-white/10 bg-black/35 text-slate-400 opacity-60'
                  } ${errorFlashKey === ab.abilityId ? 'nw-anim-error' : ''}`}
                  style={ready && !isTargeting ? { borderColor: `${spec.accentHex}88` } : undefined}
                >
                  {isMapCtrl ? (
                    <Radar className="h-3.5 w-3.5 shrink-0" style={{ color: spec.accentHex }} />
                  ) : (
                    <Sparkles className="h-3.5 w-3.5 shrink-0" style={{ color: spec.accentHex }} />
                  )}
                  <div className="leading-tight">
                    <div className="flex items-center gap-1 text-[11px] font-bold whitespace-nowrap">
                      <span>{spec.shortNameTh}</span>
                      {spec.hotkey && (
                        <span className="rounded-xs bg-white/10 px-1 font-mono text-[9px] text-slate-200">
                          {spec.hotkey}
                        </span>
                      )}
                    </div>
                    <div className="font-mono text-[9px] tabular-nums">
                      {!ab.unlocked ? (
                        <span className="text-slate-400">
                          ล็อก · {BUILDING_TEMPLATES[spec.requiredBuilding].shortName.slice(0, 10)}
                        </span>
                      ) : ab.cooldownRemaining > 0.05 ? (
                        <span className="text-[#FFC247]">คูลดาวน์ {Math.ceil(ab.cooldownRemaining)}s</span>
                      ) : (
                        <span className="text-slate-300">
                          {spec.quantumCoreCost}QC{spec.nuclearCrystalCost > 0 ? ` · ${spec.nuclearCrystalCost}◈` : ''}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </section>

          {/* Live Thai Voice Acting Subtitle Banner (Zero backdrop-blur over WebGL) */}
          {showSubtitles && activeSubtitle && (
            <div
              key={activeSubtitle.key}
              className={`pointer-events-none absolute left-1/2 z-20 max-w-[min(92%,640px)] -translate-x-1/2 rounded-xs border bg-[#050c17]/94 px-4 py-2 shadow-[0_8px_28px_rgba(0,0,0,0.72)] ${
                placementMode ||
                superweaponMode ||
                activeAbilityTargetId ||
                repairMode ||
                attackMoveMode ||
                pingMode
                  ? 'bottom-[118px]'
                  : 'bottom-[68px]'
              }`}
              style={{ borderColor: `${activeSubtitle.accentHex}88` }}
            >
              <div className="flex items-center gap-2 text-xs font-bold">
                <span style={{ color: activeSubtitle.accentHex }}>
                  {activeSubtitle.speakerNameTh}
                </span>
                <span className="text-slate-500">·</span>
                <span className="text-slate-300">{activeSubtitle.archetypeLabelTh}</span>
              </div>
              <div className="mt-0.5 text-sm font-semibold leading-snug text-white sm:text-[15px]">
                &ldquo;{activeSubtitle.line}&rdquo;
              </div>
            </div>
          )}

          {/* Active Tactical Cursor Mode Banner */}
          {(placementMode || superweaponMode || activeAbilityTargetId || repairMode || attackMoveMode || pingMode) && (
            <div className="nw-anim-slide absolute bottom-16 left-1/2 z-20 flex -translate-x-1/2 items-center gap-3 rounded-xs border border-[#FFC247]/70 bg-[#08121F] px-5 py-2 text-sm font-semibold text-[#FFC247] shadow-xl">
              <span>
                {placementMode
                  ? BUILDING_TEMPLATES[placementMode].isWall
                    ? `โหมดสร้างกำแพง: คลิกซ้ายค้างแล้วลากยาวเป็นแนว (กด Shift ค้างเพื่อวางต่อเนื่อง)`
                    : `โหมดก่อสร้าง: ${BUILDING_TEMPLATES[placementMode].shortName} — คลิกซ้ายบนแผนที่เพื่อวาง`
                  : superweaponMode
                    ? `โหมดยิงนิวเคลียร์: ${nuclearSpec.nameTh} — คลิกซ้ายเลือกพิกัดเป้าหมาย`
                    : activeAbilityTargetId && TACTICAL_ABILITY_MAP[activeAbilityTargetId]
                      ? `โหมดสกิลยุทธวิธี: ${TACTICAL_ABILITY_MAP[activeAbilityTargetId].nameTh} — คลิกซ้ายบนแผนที่เพื่อใช้งาน`
                      : repairMode
                        ? 'โหมดซ่อมแซม — คลิกที่สิ่งปลูกสร้างหรือยานเกราะที่เสียหาย'
                        : pingMode
                          ? 'โหมด Ping เรดาร์ — คลิกตำแหน่งบนแผนที่ขวาบนเพื่อแจ้งพิกัด'
                          : 'โหมดโจมตี [A] — คลิกเป้าหมายหรือจุดบุกบนแผนที่'}
              </span>
              {placementMode && (
                <button
                  onClick={onRotatePlacement}
                  className="nw-btn flex cursor-pointer items-center gap-1 rounded-xs px-2.5 py-1 text-sm text-[#00F0FF]"
                >
                  <RotateCw className="h-4 w-4" />
                  หมุน [R]
                </button>
              )}
              <button
                onClick={() => {
                  if (placementMode) onStartPlacement(null);
                  if (superweaponMode) onActivateSuperweapon();
                  if (activeAbilityTargetId) onActivateAbility?.(null);
                  if (repairMode) onToggleRepairMode();
                  if (attackMoveMode) onToggleAttackMove();
                  if (pingMode) setPingMode(false);
                }}
                className="flex cursor-pointer items-center gap-1 rounded-xs border border-[#FF425A]/70 bg-[#FF425A]/15 px-2.5 py-1 text-sm text-[#FF425A] hover:bg-[#FF425A]/30"
              >
                <X className="h-4 w-4" />
                ยกเลิก
              </button>
            </div>
          )}

          {/* Floating Tooltip docked cleanly at Bottom-Right of Battlefield */}
          {hoveredTip && (
            <div className="nw-module nw-anim-slide pointer-events-none absolute right-2.5 bottom-2.5 z-30 w-[312px] rounded-xs p-2.5 shadow-2xl">
              <div className="flex items-center justify-between gap-2">
                <span className="font-display text-base font-bold text-[#00F0FF]">
                  {hoveredTip.title}
                </span>
                {hoveredTip.hotkey && (
                  <span className="rounded-xs border border-[#35BFFF]/45 bg-[#132438] px-2 py-0.5 font-display text-xs font-bold text-[#35BFFF]">
                    {hoveredTip.hotkey}
                  </span>
                )}
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-200">{hoveredTip.description}</p>
              {(hoveredTip.creditCost !== undefined ||
                hoveredTip.dataCoreCost !== undefined ||
                hoveredTip.quantumCoreCost !== undefined ||
                hoveredTip.crystalCost !== undefined ||
                hoveredTip.energyDelta !== undefined) && (
                <div className="mt-2 flex flex-wrap items-center gap-3 border-t border-[#35BFFF]/20 pt-2 font-display text-sm font-bold tabular-nums">
                  {hoveredTip.creditCost !== undefined && hoveredTip.creditCost > 0 && (
                    <span className="text-[#FFC247]">₵ {hoveredTip.creditCost}</span>
                  )}
                  {hoveredTip.dataCoreCost !== undefined && hoveredTip.dataCoreCost > 0 && (
                    <span className="text-[#38BDF8]">DC {hoveredTip.dataCoreCost}</span>
                  )}
                  {hoveredTip.quantumCoreCost !== undefined && hoveredTip.quantumCoreCost > 0 && (
                    <span className="text-purple-300">QC {hoveredTip.quantumCoreCost}</span>
                  )}
                  {hoveredTip.crystalCost !== undefined && hoveredTip.crystalCost > 0 && (
                    <span className="text-[#43E68B]">◈ {hoveredTip.crystalCost}</span>
                  )}
                  {hoveredTip.energyDelta !== undefined && hoveredTip.energyDelta !== 0 && (
                    <span
                      className={hoveredTip.energyDelta > 0 ? 'text-[#00F0FF]' : 'text-[#FF425A]'}
                    >
                      ⚡{' '}
                      {hoveredTip.energyDelta > 0
                        ? `+${hoveredTip.energyDelta}`
                        : hoveredTip.energyDelta}
                    </span>
                  )}
                </div>
              )}
              {hoveredTip.requirement && (
                <div className="mt-1.5 text-xs font-semibold text-[#FF425A]">
                  {hoveredTip.requirement}
                </div>
              )}
            </div>
          )}
        </main>

        {/* ═══════════════════════════════════════════════════════════════════════ */}
        {/* CLASSIC RED ALERT 2 VERTICAL NEON POWER BAR (DOCKED TO SIDEBAR EDGE)    */}
        {/* ═══════════════════════════════════════════════════════════════════════ */}
        <Ra2NeonPowerBar
          energyProduced={econ.energyProduced}
          energyConsumed={econ.energyConsumed}
          lowPower={econ.lowPower}
          powerReactorCount={powerReactorCount}
          previewEnergyDelta={hoveredTip?.energyDelta ?? 0}
          onQuickBuildPowerReactor={() => {
            setRightSubTab('build');
            onStartPlacement(
              placementMode === BuildingTypeId.PowerReactor ? null : BuildingTypeId.PowerReactor,
            );
          }}
        />

        {/* ═══════════════════════════════════════════════════════════════════════ */}
        {/* RIGHT TACTICAL SIDEBAR: TOP-RIGHT MINIMAP + BUILD & UNIT/TANK TABS     */}
        {/* ═══════════════════════════════════════════════════════════════════════ */}
        <aside className="nw-console z-20 flex w-[318px] shrink-0 flex-col gap-1.5 border-l border-[#35BFFF]/35 p-1.5">
          {/* TOP-RIGHT: 03 – MINIMAP */}
          <section className="nw-module flex shrink-0 flex-col rounded-xs p-1.5">
            <div className="mb-1 flex items-center justify-between gap-1">
              <span className="font-display text-xs font-bold tracking-wider text-[#35BFFF]">
                แผนที่ยุทธการ · RADAR
              </span>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setPingMode((v) => !v)}
                  className={`nw-btn flex cursor-pointer items-center gap-1 rounded-xs px-2 py-0.5 text-xs font-semibold ${
                    pingMode ? 'border-[#FFC247] text-[#FFC247]' : 'text-slate-200'
                  }`}
                  title="ส่งสัญญาณ Ping บนแผนที่ (หรือ Alt+คลิก)"
                >
                  <Radio className="h-3.5 w-3.5" />
                  Ping
                </button>
                <button
                  onClick={onSetRallyPoint}
                  className="nw-btn flex cursor-pointer items-center gap-1 rounded-xs px-2 py-0.5 text-xs font-semibold text-[#43E68B]"
                  title="ตั้งจุดรวมพลที่ตำแหน่งกล้องปัจจุบัน"
                >
                  <Flag className="h-3.5 w-3.5" />
                  รวมพล
                </button>
                <button
                  onClick={cycleMinimapSize}
                  className="nw-btn flex cursor-pointer items-center gap-0.5 rounded-xs px-2 py-0.5 font-display text-xs font-bold text-[#00F0FF]"
                  title="ปรับขนาดแผนที่ (S / M / L)"
                >
                  <Maximize2 className="h-3.5 w-3.5" />
                  {mmDims.label}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-center">
              <TacticalMinimap
                map={map}
                fogGrid={fogGrid}
                fogVersion={snapshot.fogVersion}
                units={snapshot.units}
                buildings={snapshot.buildings}
                teams={snapshot.teams}
                viewport={viewport}
                widthPx={mmDims.w}
                heightPx={mmDims.h}
                pingMode={pingMode}
                markers={minimapMarkers}
                onNavigateTile={onNavigateTile}
                onPingTile={(col, row) => {
                  onPingTile(col, row);
                  setPingMode(false);
                }}
              />
            </div>

            {/* Strategic Intel & Latest Tactical Alert Strip */}
            <div className="mt-1.5 flex items-center justify-between gap-2 border-t border-sky-400/20 pt-1 font-mono text-[10px]">
              <span className="text-slate-300 tabular-nums">
                ศัตรูเหลือ <strong className="text-rose-400">{aliveEnemyCount}/{totalEnemyCount}</strong>
              </span>
              <span className="text-slate-600">·</span>
              <span className="text-slate-300 tabular-nums">
                วิจัย <strong className="text-cyan-300">{snapshot.completedTechs.length}/25</strong>
              </span>
              <span className="text-slate-600">·</span>
              {battleAlerts[0] && battleAlerts[0].col !== undefined ? (
                <button
                  type="button"
                  onClick={() => onNavigateTile(battleAlerts[0].col!, battleAlerts[0].row!)}
                  className="truncate font-bold text-amber-300 hover:underline"
                  title="คลิกเพื่อเลื่อนกล้องไปยังแจ้งเตือนล่าสุด"
                >
                  แจ้งเตือน →
                </button>
              ) : (
                <span className="text-emerald-300">เรดาร์ปกติ</span>
              )}
            </div>
          </section>

          {/* BELOW MINIMAP: BUILD + INFANTRY (TIER 1-5) + TANK/ARMY (3×6) + TECH TABS */}
          <section className="nw-module flex min-h-0 flex-1 flex-col overflow-hidden rounded-xs">
            <div className="grid shrink-0 grid-cols-4 gap-1 border-b border-[#35BFFF]/25 bg-[#0e1b2d] p-1.5">
              <button
                onClick={() => setRightSubTab('build')}
                className={`flex cursor-pointer items-center justify-center gap-1 rounded-xs border py-1.5 text-xs font-bold whitespace-nowrap transition-colors ${
                  rightSubTab === 'build'
                    ? 'border-[#FFC247] bg-[#FFC247]/18 text-[#FFC247]'
                    : 'border-[#35BFFF]/25 bg-[#08121F] text-slate-300 hover:text-white'
                }`}
              >
                <Factory className="h-3.5 w-3.5 shrink-0" />
                BUILD
              </button>
              <button
                onClick={() => setRightSubTab('infantry')}
                className={`flex cursor-pointer items-center justify-center gap-1 rounded-xs border py-1.5 text-xs font-bold whitespace-nowrap transition-colors ${
                  rightSubTab === 'infantry'
                    ? 'border-[#00F0FF] bg-[#00F0FF]/18 text-[#00F0FF]'
                    : 'border-[#35BFFF]/25 bg-[#08121F] text-slate-300 hover:text-white'
                }`}
              >
                <Users className="h-3.5 w-3.5 shrink-0" />
                ทหารราบ
              </button>
              <button
                onClick={() => setRightSubTab('units')}
                className={`flex cursor-pointer items-center justify-center gap-1 rounded-xs border py-1.5 text-xs font-bold whitespace-nowrap transition-colors ${
                  rightSubTab === 'units'
                    ? 'border-[#43E68B] bg-[#43E68B]/18 text-[#43E68B]'
                    : 'border-[#35BFFF]/25 bg-[#08121F] text-slate-300 hover:text-white'
                }`}
              >
                <Shield className="h-3.5 w-3.5 shrink-0" />
                รถถัง/ยาน
              </button>
              <button
                onClick={() => setRightSubTab('tech')}
                className={`flex cursor-pointer items-center justify-center gap-1 rounded-xs border py-1.5 text-xs font-bold whitespace-nowrap transition-colors ${
                  rightSubTab === 'tech'
                    ? 'border-purple-400 bg-purple-500/18 text-purple-300'
                    : 'border-[#35BFFF]/25 bg-[#08121F] text-slate-300 hover:text-white'
                }`}
              >
                <FlaskConical className="h-3.5 w-3.5 shrink-0" />
                วิจัย
              </button>
            </div>

            <div className="nw-scroll flex-1 overflow-y-auto p-2">
              {rightSubTab === 'build' ? (
                /* 2-COLUMN LIVING 3D BUILDING GALLERY WITH FACTION & CATEGORY FILTERS */
                <div className="space-y-2">
                  <div className="grid grid-cols-4 gap-1">
                    {(
                      [
                        ['all', 'ทั้งหมด'],
                        ['core', 'ฐาน'],
                        ['production', 'ผลิต'],
                        ['defense', 'ป้องกัน'],
                        ['map_control', 'คุมแผนที่'],
                        ['special_ops', 'นิวเคลียร์/สกิล'],
                        ['faction_research', 'วิจัยพิเศษ'],
                      ] as const
                    ).map(([cat, label]) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setBuildingCategoryFilter(cat)}
                        className={`cursor-pointer rounded-xs border py-1 text-[10px] font-bold transition-colors ${
                          buildingCategoryFilter === cat
                            ? cat === 'special_ops'
                              ? 'border-[#FF425A] bg-[#FF425A]/22 text-[#FF8A9A]'
                              : cat === 'map_control'
                                ? 'border-[#FFC247] bg-[#FFC247]/22 text-[#FFC247]'
                                : cat === 'faction_research'
                                  ? 'border-purple-400 bg-purple-500/22 text-purple-200'
                                  : 'border-[#00F0FF] bg-[#00F0FF]/20 text-[#00F0FF]'
                            : 'border-[#35BFFF]/25 bg-[#08121F] text-slate-400 hover:text-white'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-2 gap-2">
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
                      // Strict 4-Resource Rule: ALL buildings use Credits ONLY
                      const canAfford = econ.credits >= tpl.creditCost;
                      const alreadyUnique =
                        Boolean(tpl.isUnique) && playerBuildings.some((b) => b.typeId === bId);
                      const active = placementMode === bId;
                      const disabled = !hasReqs || alreadyUnique;
                      const isNukeBld = isNuclearCommandBuilding(bId);
                      const isMapBld = isMapControlBuilding(bId);
                      const isSpecialBld = tpl.category === 'special_ops' && !isNukeBld;

                      return (
                        <button
                          key={bId}
                          onClick={() => {
                            if (disabled || !canAfford) {
                              triggerErrorFlash(bId);
                              return;
                            }
                            onStartPlacement(active ? null : bId);
                          }}
                          onMouseEnter={() =>
                            setHoveredTip({
                              title: tpl.name,
                              description: tpl.description,
                              creditCost: tpl.creditCost,
                              energyDelta: tpl.powerDelta,
                              requirement: !hasReqs
                                ? `ต้องสร้าง: ${tpl.requires.map((r) => BUILDING_TEMPLATES[r].shortName).join(', ')}`
                                : alreadyUnique
                                  ? 'สร้างได้สูงสุด 1 แห่งต่อฐาน'
                                  : undefined,
                            })
                          }
                          onMouseLeave={() => setHoveredTip(null)}
                          className={`nw-btn flex flex-col overflow-hidden rounded-xs p-1 text-left ${
                            active
                              ? 'border-[#00F0FF] bg-[#00F0FF]/20'
                              : isNukeBld
                                ? disabled
                                  ? 'cursor-not-allowed border-[#FF425A]/30 opacity-45'
                                  : 'cursor-pointer border-[#FF425A]/55'
                                : isMapBld
                                  ? disabled
                                    ? 'cursor-not-allowed border-[#FFC247]/30 opacity-45'
                                    : 'cursor-pointer border-[#FFC247]/50'
                                  : tpl.factionOnly
                                    ? disabled
                                      ? 'cursor-not-allowed border-purple-400/30 opacity-45'
                                      : 'cursor-pointer border-purple-400/50'
                                    : disabled
                                      ? 'cursor-not-allowed opacity-45'
                                      : 'cursor-pointer'
                          } ${errorFlashKey === bId ? 'nw-anim-error' : ''}`}
                        >
                          <div className="relative h-[62px] w-full overflow-hidden rounded-xs">
                            <AnimatedBuildingVisual
                              buildingId={bId}
                              variant="card"
                              className="h-full w-full"
                            />
                            <span
                              className={`pointer-events-none absolute top-0.5 right-0.5 flex items-center gap-0.5 rounded-xs border px-1 py-0.5 font-display text-[10px] leading-none font-bold tabular-nums shadow-sm ${
                                tpl.powerDelta > 0
                                  ? 'border-[#43E68B]/80 bg-[#041d14]/90 text-[#43E68B]'
                                  : tpl.powerDelta === 0
                                    ? 'border-slate-400/50 bg-[#071322]/85 text-slate-200'
                                    : 'border-[#35BFFF]/45 bg-[#071322]/85 text-[#7dd3fc]'
                              }`}
                            >
                              ⚡{tpl.powerDelta > 0 ? `+${tpl.powerDelta}` : tpl.powerDelta}
                            </span>
                            <span
                              className={`pointer-events-none absolute bottom-0.5 left-0.5 rounded-xs border px-1 py-0.5 font-display text-[9px] leading-none font-bold tracking-wider ${
                                isNukeBld
                                  ? 'border-[#FF425A]/70 bg-[#2b0810]/90 text-[#FF8A9A]'
                                  : isSpecialBld
                                    ? 'border-amber-400/70 bg-[#291806]/90 text-amber-200'
                                    : isMapBld
                                      ? 'border-[#FFC247]/65 bg-[#241b07]/90 text-[#FFC247]'
                                      : tpl.factionOnly
                                        ? 'border-purple-400/60 bg-[#1a0a2e]/90 text-purple-200'
                                        : 'border-[#00F0FF]/40 bg-[#05101e]/85 text-[#00F0FF]'
                              }`}
                            >
                              {isNukeBld
                                ? 'นิวเคลียร์'
                                : isSpecialBld
                                  ? 'สกิลพิเศษ'
                                  : isMapBld
                                    ? 'คุมแผนที่'
                                    : tpl.factionOnly
                                      ? 'วิจัยพิเศษ'
                                      : '3D'}
                            </span>
                          </div>
                          <div className="mt-0.5 flex w-full items-center justify-between gap-1 px-0.5">
                            <span className="truncate text-xs font-bold text-white">
                              {tpl.shortName}
                            </span>
                            <span
                              className={`shrink-0 font-display text-xs font-bold tabular-nums ${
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
              ) : rightSubTab === 'infantry' ? (
                /* 15-UNIT DIVISION INFANTRY PRODUCTION BAY (TIER 1–5 · STARCRAFT + C&C STYLE) */
                <div className="space-y-2">
                  <div className="flex items-center justify-between border-b border-[#35BFFF]/20 pb-1.5">
                    <div className="min-w-0">
                      <div
                        className="truncate font-display text-xs font-bold tracking-wider"
                        style={{ color: infantryDivision.accentHex }}
                      >
                        {infantryDivision.name}
                      </div>
                      <div className="truncate text-[11px] text-slate-300">
                        {infantryDivision.subtitleTh}
                      </div>
                    </div>
                  </div>

                  {/* Tier 1–5 Segmented Filter */}
                  <div className="grid grid-cols-6 gap-1">
                    {(['all', 1, 2, 3, 4, 5] as const).map((t) => (
                      <button
                        key={String(t)}
                        type="button"
                        onClick={() => setInfantryTierFilter(t)}
                        className={`cursor-pointer rounded-xs border py-1 font-display text-[11px] font-bold transition-colors ${
                          infantryTierFilter === t
                            ? 'border-[#00F0FF] bg-[#00F0FF]/20 text-[#00F0FF]'
                            : 'border-[#35BFFF]/25 bg-[#08121F] text-slate-400 hover:text-white'
                        }`}
                      >
                        {t === 'all' ? 'ทั้งหมด' : `T${t}`}
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-3 gap-1.5">
                    {infantryRoster15.map((clsId) => {
                      const tpl = UNIT_TEMPLATES[clsId];
                      const reqs = tpl.requiredBuildings ?? [tpl.producedBy];
                      const missingReqs = reqs.filter((r) => !completedBuildingSet.has(r));
                      const unlocked = missingReqs.length === 0;
                      // Strict 4-Resource Rule: ALL infantry units use Credits ONLY
                      const canAfford = econ.credits >= tpl.creditCost;
                      const tierNum = tpl.infantryTier ?? 1;
                      const tierRule = INFANTRY_TIER_RULES[tierNum];
                      const abilityShort = tpl.canCloak
                        ? 'Stealth'
                        : tpl.repairAuraHpPerSec
                          ? 'Heal'
                          : tpl.empDuration
                            ? 'EMP'
                            : tpl.isCommander
                              ? 'CMD'
                              : tpl.maxShield >= 120
                                ? 'Shield'
                                : `T${tierNum}`;

                      const queuedCount = queuedCountByClass.get(clsId) ?? 0;

                      return (
                        <button
                          key={clsId}
                          onClick={() => {
                            const ok = onQueueUnit(clsId);
                            if (!ok) triggerErrorFlash(clsId);
                          }}
                          onContextMenu={(e) => {
                            e.preventDefault();
                            onOpenUnitProfile(clsId);
                          }}
                          onMouseEnter={() =>
                            setHoveredTip({
                              title: `${tpl.rosterCode} ${tpl.name} · Tier ${tierNum}`,
                              description: `${tpl.role} · เวลาฝึก ${tpl.buildTime}s · HP ${tpl.maxHp} / โล่ ${tpl.maxShield} · โจมตี ${tpl.damage} · ระยะ ${tpl.attackRange} · ${tpl.specialAbilityLabel ?? ''} (คลิกขวาเปิดโปรไฟล์)`,
                              creditCost: tpl.creditCost,
                              requirement: !unlocked
                                ? `ปลดล็อก ${tierRule.labelTh}: ต้องสร้าง ${missingReqs.map((m) => BUILDING_TEMPLATES[m].shortName).join(' + ')}`
                                : undefined,
                            })
                          }
                          onMouseLeave={() => setHoveredTip(null)}
                          className={`nw-btn relative flex flex-col items-center rounded-xs p-1 text-center ${
                            !unlocked ? 'cursor-not-allowed opacity-45' : 'cursor-pointer'
                          } ${errorFlashKey === clsId ? 'nw-anim-error' : ''}`}
                        >
                          <div className="relative w-full">
                            <NeonIconCanvas
                              iconKey={clsId}
                              primaryHex={infantryDivision.accentHex}
                              className="h-10 w-full rounded-xs object-cover"
                            />
                            <span className="absolute top-0.5 left-0.5 bg-[#060f1c]/88 px-1 font-display text-[10px] font-bold text-[#00F0FF]">
                              T{tierNum}
                            </span>
                            {queuedCount > 0 ? (
                              <span className="absolute top-0.5 right-0.5 bg-amber-400 px-1 font-mono text-[10px] font-black text-slate-950 tabular-nums">
                                ×{queuedCount}
                              </span>
                            ) : (
                              <span className="absolute top-0.5 right-0.5 bg-[#060f1c]/85 px-1 font-mono text-[9px] text-slate-300 tabular-nums">
                                {tpl.buildTime}s
                              </span>
                            )}
                            <span className="absolute right-0.5 bottom-0.5 bg-[#060f1c]/88 px-1 font-display text-[9px] font-bold text-slate-200">
                              {abilityShort}
                            </span>
                          </div>
                          <span className="mt-0.5 w-full truncate text-[11px] font-bold text-white">
                            {tpl.name}
                          </span>
                          <span
                            className={`font-display text-xs font-bold tabular-nums ${
                              canAfford ? 'text-[#FFC247]' : 'text-[#FF425A]'
                            }`}
                          >
                            ₵{tpl.creditCost}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : rightSubTab === 'units' ? (
                /* CATEGORIZED VEHICLES · AIRCRAFT · NAVAL PRODUCTION BAY */
                <div className="space-y-2">
                  <div className="grid grid-cols-4 gap-1">
                    {(
                      [
                        ['all', 'ทั้งหมด'],
                        ['vehicle', 'ยานเกราะ'],
                        ['air', 'อากาศยาน'],
                        ['naval', 'กองเรือรบ'],
                      ] as const
                    ).map(([dom, label]) => (
                      <button
                        key={dom}
                        type="button"
                        onClick={() => setUnitDomainFilter(dom)}
                        className={`cursor-pointer rounded-xs border py-1 text-[10px] font-bold transition-colors ${
                          unitDomainFilter === dom
                            ? 'border-[#43E68B] bg-[#43E68B]/20 text-[#43E68B]'
                            : 'border-[#35BFFF]/25 bg-[#08121F] text-slate-400 hover:text-white'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {filteredUnitRoster.map((clsId) => {
                      const tpl = UNIT_TEMPLATES[clsId];
                      const hasFactory = completedBuildingSet.has(tpl.producedBy);
                      const hasLab =
                        !tpl.requiresResearchLab ||
                        completedBuildingSet.has(BuildingTypeId.ResearchLab);
                      const unlocked = hasFactory && hasLab;
                      // Strict 4-Resource Rule: ALL vehicles/aircraft/ships use Credits ONLY
                      const canAfford = econ.credits >= tpl.creditCost;
                      const queuedCount = queuedCountByClass.get(clsId) ?? 0;

                      return (
                        <button
                          key={clsId}
                          onClick={() => {
                            const ok = onQueueUnit(clsId);
                            if (!ok) triggerErrorFlash(clsId);
                          }}
                          onContextMenu={(e) => {
                            e.preventDefault();
                            onOpenUnitProfile(clsId);
                          }}
                          onMouseEnter={() =>
                            setHoveredTip({
                              title: tpl.rosterCode ? `${tpl.rosterCode} ${tpl.name}` : tpl.name,
                              description: `${tpl.role} · เวลาผลิต ${tpl.buildTime}s · HP ${tpl.maxHp} · โจมตี ${tpl.damage} · ระยะ ${tpl.attackRange} (คลิกขวาเปิดโปรไฟล์)`,
                              creditCost: tpl.creditCost,
                              requirement: !hasFactory
                                ? `ต้องสร้าง: ${BUILDING_TEMPLATES[tpl.producedBy].shortName}`
                                : !hasLab
                                  ? 'ต้องสร้าง: ห้องวิจัย'
                                  : undefined,
                            })
                          }
                          onMouseLeave={() => setHoveredTip(null)}
                          className={`nw-btn relative flex flex-col items-center rounded-xs p-1 text-center ${
                            !unlocked ? 'cursor-not-allowed opacity-45' : 'cursor-pointer'
                          } ${errorFlashKey === clsId ? 'nw-anim-error' : ''}`}
                        >
                          <div className="relative w-full">
                            <NeonIconCanvas
                              iconKey={clsId}
                              primaryHex={faction.primaryHex}
                              className="h-10 w-full rounded-xs object-cover"
                            />
                            {queuedCount > 0 ? (
                              <span className="absolute top-0.5 right-0.5 bg-amber-400 px-1 font-mono text-[10px] font-black text-slate-950 tabular-nums">
                                ×{queuedCount}
                              </span>
                            ) : (
                              <span className="absolute top-0.5 right-0.5 bg-[#060f1c]/85 px-1 font-mono text-[9px] text-slate-300 tabular-nums">
                                {tpl.buildTime}s
                              </span>
                            )}
                          </div>
                          <span className="mt-0.5 w-full truncate text-xs font-bold text-white">
                            {tpl.rosterCode ? `${tpl.rosterCode} ${tpl.name.split(' ')[0]}` : tpl.name}
                          </span>
                          <span
                            className={`font-display text-[13px] font-bold tabular-nums ${
                              canAfford ? 'text-[#FFC247]' : 'text-[#FF425A]'
                            }`}
                          >
                            ₵{tpl.creditCost}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {onOpenTechTree && (
                    <button
                      type="button"
                      onClick={onOpenTechTree}
                      className="nw-chamfer-sm flex w-full cursor-pointer items-center justify-center gap-2 border border-cyan-400/75 bg-cyan-500/18 py-2 font-display text-xs font-bold tracking-wider text-cyan-200 uppercase transition-colors hover:bg-cyan-500/30"
                    >
                      <Cpu className="h-4 w-4" />
                      เปิดผังเทคโนโลยีแบบเต็มจอ [T]
                    </button>
                  )}
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={onToggleRepairMode}
                      onMouseEnter={() =>
                        setHoveredTip({
                          title: 'REPAIR · ซ่อมแซมภาคสนาม',
                          hotkey: 'R',
                          description: 'คลิกซ่อมสิ่งปลูกสร้างหรือยานพาหนะฝ่ายเราที่เสียหายโดยใช้เครดิต',
                        })
                      }
                      onMouseLeave={() => setHoveredTip(null)}
                      className={`nw-btn flex cursor-pointer items-center justify-center gap-1.5 rounded-xs py-2.5 text-sm font-bold ${
                        repairMode
                          ? 'border-[#43E68B] bg-[#43E68B]/20 text-[#43E68B]'
                          : 'text-[#43E68B]'
                      }`}
                    >
                      <Wrench className="h-4 w-4" />
                      ซ่อมแซม [R]
                    </button>
                    <button
                      onClick={() => {
                        if (!nuclearReadyToFire) {
                          triggerErrorFlash('ion');
                          return;
                        }
                        onActivateSuperweapon();
                      }}
                      onMouseEnter={() =>
                        setHoveredTip({
                          title: nuclearSpec.nameTh,
                          description: `${nuclearSpec.descriptionTh} (ชาร์จ ${Math.round(snapshot.superweaponCharge * 100)}%)`,
                          quantumCoreCost: nuclearSpec.quantumCoreCost,
                          crystalCost: nuclearSpec.nuclearCrystalCost,
                          requirement: !snapshot.superweaponReady
                            ? `ต้องสร้าง ${BUILDING_TEMPLATES[nuclearSpec.buildingTypeId].shortName} และรอชาร์จครบ 100%`
                            : !canAffordNuclear
                              ? `ต้องการ ${nuclearSpec.quantumCoreCost} Quantum Core + ${nuclearSpec.nuclearCrystalCost} Nuclear Crystal`
                              : undefined,
                        })
                      }
                      onMouseLeave={() => setHoveredTip(null)}
                      className={`nw-btn flex cursor-pointer items-center justify-center gap-1.5 rounded-xs py-2.5 text-sm font-bold ${
                        nuclearReadyToFire
                          ? 'border-[#FF425A] bg-[#FF425A]/20 text-[#FF8A9A]'
                          : 'text-slate-300 opacity-60'
                      } ${errorFlashKey === 'ion' ? 'nw-anim-error' : ''}`}
                    >
                      <Flame className="h-4 w-4" />
                      นิวเคลียร์ {Math.round(snapshot.superweaponCharge * 100)}%
                    </button>
                  </div>

                  {/* 25-Tech Research Progress Header (DATA CORE ONLY) + Category Filter Bar */}
                  <div className="flex items-center justify-between border-b border-[#35BFFF]/20 pb-1.5">
                    <span className="font-display text-xs font-bold tracking-wider text-[#38BDF8]">
                      วิจัยเทคโนโลยี (ใช้ Data Core เท่านั้น)
                    </span>
                    <span className="font-display text-xs font-bold text-[#43E68B] tabular-nums">
                      {snapshot.completedTechs.length} / {TECH_UPGRADE_LIST.length}
                    </span>
                  </div>

                  {snapshot.activeResearch && (
                    <div className="rounded-xs border border-[#00F0FF]/45 bg-[#08192e] p-2">
                      <div className="flex items-center justify-between text-xs font-bold text-[#00F0FF]">
                        <span className="truncate">
                          กำลังวิจัย: {TECH_UPGRADES[snapshot.activeResearch.upgradeId].name}
                        </span>
                        <span className="font-display tabular-nums">
                          {Math.round(
                            ((snapshot.activeResearch.totalTime -
                              snapshot.activeResearch.remainingTime) /
                              Math.max(0.1, snapshot.activeResearch.totalTime)) *
                              100,
                          )}
                          %
                        </span>
                      </div>
                      <div className="mt-1 h-1.5 w-full overflow-hidden rounded-xs bg-[#040d18]">
                        <div
                          className="h-full bg-[#00F0FF] transition-all"
                          style={{
                            width: `${Math.round(
                              ((snapshot.activeResearch.totalTime -
                                snapshot.activeResearch.remainingTime) /
                                Math.max(0.1, snapshot.activeResearch.totalTime)) *
                                100,
                            )}%`,
                          }}
                        />
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-6 gap-1">
                    <button
                      type="button"
                      onClick={() => setTechCategoryFilter('all')}
                      className={`cursor-pointer rounded-xs border py-1 text-[10px] font-bold transition-colors ${
                        techCategoryFilter === 'all'
                          ? 'border-purple-400 bg-purple-500/22 text-purple-200'
                          : 'border-[#35BFFF]/25 bg-[#08121F] text-slate-400 hover:text-white'
                      }`}
                    >
                      ทั้งหมด
                    </button>
                    {TECH_CATEGORIES.map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setTechCategoryFilter(cat.id)}
                        className={`cursor-pointer rounded-xs border py-1 text-[10px] font-bold transition-colors ${
                          techCategoryFilter === cat.id
                            ? 'border-[#00F0FF] bg-[#00F0FF]/20 text-[#00F0FF]'
                            : 'border-[#35BFFF]/25 bg-[#08121F] text-slate-400 hover:text-white'
                        }`}
                      >
                        {cat.label}
                      </button>
                    ))}
                  </div>

                  <div className="space-y-1.5">
                    {TECH_UPGRADE_LIST.filter(
                      (tech) =>
                        techCategoryFilter === 'all' || tech.category === techCategoryFilter,
                    ).map((tech) => {
                      const done = snapshot.completedTechs.includes(tech.id);
                      const active = snapshot.activeResearch?.upgradeId === tech.id;
                      const hasLab = completedBuildingSet.has(BuildingTypeId.ResearchLab);
                      const hasPrereq =
                        !tech.requiresTech || snapshot.completedTechs.includes(tech.requiresTech);
                      const dataCoreCost = getTechDataCoreCost(tech);
                      // Strict 4-Resource Rule: Research uses Data Core ONLY
                      const canAfford = econ.dataCores >= dataCoreCost;
                      const locked = !hasLab || !hasPrereq;

                      return (
                        <button
                          key={tech.id}
                          onClick={() => {
                            const ok = onStartResearch(tech.id);
                            if (!ok) triggerErrorFlash(tech.id);
                          }}
                          onMouseEnter={() =>
                            setHoveredTip({
                              title: `[${tech.code} · T${tech.tier}] ${tech.name}`,
                              description: tech.description,
                              dataCoreCost,
                              requirement: !hasLab
                                ? 'ต้องสร้าง: ห้องวิจัยเทคโนโลยี'
                                : !hasPrereq && tech.requiresTech
                                  ? `ต้องวิจัยก่อน: ${TECH_UPGRADES[tech.requiresTech].name}`
                                  : undefined,
                            })
                          }
                          onMouseLeave={() => setHoveredTip(null)}
                          className={`nw-btn flex w-full cursor-pointer flex-col gap-0.5 rounded-xs px-2.5 py-2 text-left text-xs ${
                            done
                              ? 'border-[#43E68B]/60 bg-[#43E68B]/10 text-[#43E68B]'
                              : active
                                ? 'border-[#00F0FF] bg-[#00F0FF]/15 text-[#00F0FF]'
                                : locked
                                  ? 'text-slate-300 opacity-50'
                                  : 'text-slate-100'
                          } ${errorFlashKey === tech.id ? 'nw-anim-error' : ''}`}
                        >
                          <div className="flex w-full items-center justify-between gap-1.5">
                            <span className="flex min-w-0 items-center gap-1.5 font-bold">
                              <span className="shrink-0 rounded-xs bg-[#061224] px-1 py-0.5 font-display text-[9px] text-purple-300">
                                T{tech.tier}
                              </span>
                              <span className="truncate">{tech.name}</span>
                            </span>
                            <span
                              className={`shrink-0 font-display text-xs font-bold tabular-nums ${
                                done
                                  ? 'text-[#43E68B]'
                                  : active
                                    ? 'text-[#00F0FF]'
                                    : canAfford
                                      ? 'text-[#38BDF8]'
                                      : 'text-[#FF425A]'
                              }`}
                            >
                              {done ? 'เสร็จ' : active ? 'วิจัย...' : `${dataCoreCost} DC`}
                            </span>
                          </div>
                          <div className="line-clamp-1 text-[11px] text-slate-300">
                            {tech.description}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Always-Accessible Quick Repair & Nuclear Launch Footer inside Right BUILD Panel */}
            {rightSubTab === 'build' && (
              <div className="grid shrink-0 grid-cols-2 gap-1.5 border-t border-[#35BFFF]/25 bg-[#0a1524] p-2">
                <button
                  onClick={onToggleRepairMode}
                  className={`nw-btn flex cursor-pointer items-center justify-center gap-1.5 rounded-xs py-1.5 text-sm font-bold ${
                    repairMode
                      ? 'border-[#43E68B] bg-[#43E68B]/20 text-[#43E68B]'
                      : 'text-[#43E68B]'
                  }`}
                >
                  <Wrench className="h-4 w-4" />
                  ซ่อม [R]
                </button>
                <button
                  onClick={() => {
                    if (!nuclearReadyToFire) {
                      triggerErrorFlash('ion_quick');
                      return;
                    }
                    onActivateSuperweapon();
                  }}
                  className={`nw-btn flex cursor-pointer items-center justify-center gap-1.5 rounded-xs py-1.5 text-sm font-bold ${
                    nuclearReadyToFire
                      ? 'border-[#FF425A] bg-[#FF425A]/20 text-[#FF8A9A]'
                      : 'text-slate-300 opacity-60'
                  } ${errorFlashKey === 'ion_quick' ? 'nw-anim-error' : ''}`}
                >
                  <Flame className="h-4 w-4" />
                  นิวเคลียร์ {Math.round(snapshot.superweaponCharge * 100)}%
                </button>
              </div>
            )}
          </section>
        </aside>
      </div>

      {/* ═══════════════════════════════════════════════════════════════════════ */}
      {/* BOTTOM TACTICAL CONSOLE: UNIT STATUS (3×6) · COMM PORTRAIT · 3×3 COMMAND CARD */}
      {/* ═══════════════════════════════════════════════════════════════════════ */}
      <footer className="nw-console relative z-30 flex h-[228px] shrink-0 items-stretch gap-2 border-t px-2.5 py-1.5">
        {/* ── 04 – UNIT STATUS + CONTROL GROUPS 1–9 + 3×6 SELECTED UNIT GRID ── */}
        <section className="nw-module flex min-w-0 flex-1 flex-col rounded-xs">
          {/* Control Groups 1..9 & Stance Bar */}
          <div className="flex items-center justify-between border-b border-[#35BFFF]/25 bg-[#0e1b2d] px-2.5 py-1">
            <div className="flex items-center gap-1">
              <span className="mr-1 font-display text-[11px] font-bold tracking-wider text-slate-300">
                GROUPS
              </span>
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((g) => {
                const count = snapshot.units.filter(
                  (u) => u.team === PLAYER_TEAM && u.controlGroup === g,
                ).length;
                return (
                  <button
                    key={g}
                    onClick={(e) => (e.ctrlKey ? onAssignGroup(g) : onRecallGroup(g))}
                    title={`กลุ่ม ${g} — คลิกเพื่อเรียก · Ctrl+คลิก หรือ Ctrl+${g} เพื่อบันทึก`}
                    className={`flex h-6 min-w-[24px] cursor-pointer items-center justify-center gap-0.5 rounded-xs border px-1 font-display text-xs font-bold tabular-nums transition-colors ${
                      count > 0
                        ? 'border-[#35BFFF] bg-[#35BFFF]/20 text-[#00F0FF]'
                        : 'border-[#35BFFF]/20 bg-[#0a1524] text-[#6d8099] hover:border-[#35BFFF]/50 hover:text-slate-100'
                    }`}
                  >
                    <span>{g}</span>
                    {count > 0 && <span className="text-[10px] text-[#43E68B]">·{count}</span>}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-1.5">
              {/* Hybrid Tactical Formation Strip */}
              <div className="flex items-center gap-1 border-r border-[#35BFFF]/25 pr-1.5">
                <span className="font-display text-[10px] font-bold tracking-wider text-[#FFC247]">
                  รูปขบวน
                </span>
                {FORMATION_LIST.map((fm) => (
                  <button
                    key={fm.id}
                    onClick={() => onSetFormation(fm.id)}
                    title={`${fm.labelTh} — ${fm.bonusTh}`}
                    className={`cursor-pointer rounded-xs border px-1.5 py-0.5 text-[11px] font-bold transition-colors ${
                      snapshot.activeFormation === fm.id
                        ? 'border-[#FFC247] bg-[#FFC247]/20 text-[#FFC247]'
                        : 'border-[#35BFFF]/20 bg-[#0a1524] text-slate-300 hover:text-white'
                    }`}
                  >
                    {fm.shortLabelTh}
                  </button>
                ))}
              </div>
              {(
                [
                  { id: UnitStance.Aggressive, label: 'รุก' },
                  { id: UnitStance.Defensive, label: 'ป้องกัน' },
                  { id: UnitStance.HoldFire, label: 'หยุดยิง' },
                ] as const
              ).map((st) => (
                <button
                  key={st.id}
                  onClick={() => onSetStance(st.id)}
                  className={`cursor-pointer rounded-xs border px-2 py-0.5 text-xs font-bold transition-colors ${
                    activeStance === st.id
                      ? 'border-[#00F0FF] bg-[#00F0FF]/20 text-[#00F0FF]'
                      : 'border-[#35BFFF]/20 bg-[#0a1524] text-slate-300 hover:text-white'
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>
          </div>

          {/* Center Body: Single Unit OR 3×6 (18-slot) Selected Unit Bay OR Building Status */}
          <div className="flex min-h-0 flex-1 flex-col justify-between p-2">
            {selectedUnits.length === 1 ? (
              (() => {
                const u = selectedUnits[0];
                const tpl = UNIT_TEMPLATES[u.classId];
                const hpPct = Math.max(0, Math.min(100, (u.hp / Math.max(1, u.maxHp)) * 100));
                const shPct =
                  u.maxShield > 0
                    ? Math.max(0, Math.min(100, (u.shield / u.maxShield) * 100))
                    : 0;
                const vet = VETERANCY_TIERS[u.rank];
                const coverSpec = COVER_SPECS[u.cover];
                const ammoPct =
                  u.maxAmmo > 0 ? Math.max(0, Math.min(100, (u.ammo / u.maxAmmo) * 100)) : 100;
                const fuelPct = Math.max(0, Math.min(100, (u.fuel / Math.max(1, u.maxFuel)) * 100));

                return (
                  <div className="flex h-full flex-col justify-between gap-1">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-1.5">
                        {tpl.rosterCode && (
                          <span className="rounded-xs border border-[#35BFFF]/45 bg-[#132438] px-1.5 py-0.5 font-display text-xs font-bold text-[#00F0FF]">
                            {tpl.rosterCode}
                          </span>
                        )}
                        <span className="truncate text-sm font-bold text-white">{tpl.name}</span>
                        <span
                          className="shrink-0 rounded-xs border px-1.5 py-0.5 text-[11px] font-bold"
                          style={{
                            borderColor: `${coverSpec.badgeColor}88`,
                            backgroundColor: `${coverSpec.badgeColor}1a`,
                            color: coverSpec.badgeColor,
                          }}
                          title={coverSpec.labelTh}
                        >
                          {coverSpec.shortLabelTh}
                        </span>
                        {u.rank > 0 && (
                          <span className="shrink-0 rounded-xs border border-[#FFC247]/60 bg-[#FFC247]/15 px-1.5 py-0.5 text-[11px] font-bold text-[#FFC247]">
                            {vet.labelTh} · {u.kills}
                          </span>
                        )}
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5">
                        <button
                          onClick={onResupplyUnits}
                          className={`nw-btn flex cursor-pointer items-center gap-1 rounded-xs px-2 py-0.5 text-xs font-semibold ${
                            u.isResupplying || ammoPct < 35 || fuelPct < 35
                              ? 'border-[#FFC247] text-[#FFC247]'
                              : 'text-slate-100'
                          }`}
                          title="ถอนกำลังกลับฐานเพื่อเติมกระสุนและเชื้อเพลิง (Logistics)"
                        >
                          <Package className="h-3.5 w-3.5" />
                          ส่งเสบียง
                        </button>
                        <button
                          onClick={() => onOpenUnitProfile(u.classId)}
                          className="nw-btn flex cursor-pointer items-center gap-1 rounded-xs px-2 py-0.5 text-xs font-semibold text-[#00F0FF]"
                          title="เปิดดูโปรไฟล์และเจนภาพยูนิตนี้"
                        >
                          <UserSquare2 className="h-3.5 w-3.5" />
                          โปรไฟล์
                        </button>
                        {u.hp < u.maxHp && tpl.category !== UnitCategory.Infantry && (
                          <button
                            onClick={() => onRepairUnit(u.id)}
                            className={`nw-btn flex cursor-pointer items-center gap-1 rounded-xs px-2 py-0.5 text-xs font-semibold ${
                              u.isRepairing ? 'border-[#43E68B] text-[#43E68B]' : 'text-slate-100'
                            }`}
                          >
                            <Wrench className="h-3.5 w-3.5" />
                            {u.isRepairing ? 'กำลังซ่อม' : 'ซ่อม'}
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Smooth Transition Health, Shield, Ammo & Fuel Tactical Bars */}
                    <div className="grid grid-cols-4 gap-2">
                      <div>
                        <div className="mb-0.5 flex justify-between text-[11px]">
                          <span className="font-semibold text-slate-200">เลือด (HP)</span>
                          <span className="font-display font-bold text-[#FF1A2B] tabular-nums">
                            {Math.ceil(u.hp)}/{u.maxHp}
                          </span>
                        </div>
                        <div className="h-2.5 w-full overflow-hidden rounded-xs border border-[#FF1A2B]/65 bg-[#24060b]">
                          <div
                            className="h-full bg-gradient-to-r from-[#C9061D] via-[#FF1A2B] to-[#FF3D4E] shadow-[0_0_8px_rgba(255,26,43,0.7)] transition-all duration-200"
                            style={{ width: `${hpPct}%` }}
                          />
                        </div>
                      </div>

                      <div>
                        <div className="mb-0.5 flex justify-between text-[11px]">
                          <span className="text-slate-300">โล่พลังงาน</span>
                          <span className="font-display font-bold text-[#00F0FF] tabular-nums">
                            {u.maxShield > 0 ? `${Math.ceil(u.shield)}/${u.maxShield}` : '—'}
                          </span>
                        </div>
                        <div className="h-2.5 w-full overflow-hidden rounded-xs border border-[#00F0FF]/30 bg-[#08121F]">
                          <div
                            className="h-full bg-[#00F0FF] transition-all duration-200"
                            style={{ width: `${shPct}%` }}
                          />
                        </div>
                      </div>

                      <div>
                        <div className="mb-0.5 flex justify-between text-[11px]">
                          <span className="text-slate-300">กระสุน</span>
                          <span
                            className={`font-display font-bold tabular-nums ${
                              ammoPct <= 25 ? 'text-[#FF425A]' : 'text-[#FFC247]'
                            }`}
                          >
                            {u.maxAmmo > 0 ? `${Math.ceil(u.ammo)}/${u.maxAmmo}` : '—'}
                          </span>
                        </div>
                        <div className="h-2.5 w-full overflow-hidden rounded-xs border border-[#FFC247]/35 bg-[#08121F]">
                          <div
                            className={`h-full transition-all duration-200 ${
                              ammoPct <= 25 ? 'bg-[#FF425A]' : 'bg-[#FFC247]'
                            }`}
                            style={{ width: `${ammoPct}%` }}
                          />
                        </div>
                      </div>

                      <div>
                        <div className="mb-0.5 flex justify-between text-[11px]">
                          <span className="flex items-center gap-0.5 text-slate-300">
                            <Fuel className="h-2.5 w-2.5 text-[#43E68B]" />
                            เชื้อเพลิง
                          </span>
                          <span
                            className={`font-display font-bold tabular-nums ${
                              fuelPct <= 25 ? 'text-[#FF425A]' : 'text-[#43E68B]'
                            }`}
                          >
                            {Math.round(fuelPct)}%
                          </span>
                        </div>
                        <div className="h-2.5 w-full overflow-hidden rounded-xs border border-[#43E68B]/35 bg-[#08121F]">
                          <div
                            className={`h-full transition-all duration-200 ${
                              fuelPct <= 25 ? 'bg-[#FF425A]' : 'bg-[#43E68B]'
                            }`}
                            style={{ width: `${fuelPct}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Experience / Veterancy XP Bar + Live Status Effects & Special Ability Strip */}
                    {(() => {
                      const nextKills = getNextVeterancyKills(u.rank);
                      const curFloor = vet.minKills;
                      const xpPct =
                        nextKills === null
                          ? 100
                          : Math.max(
                              0,
                              Math.min(
                                100,
                                ((u.kills - curFloor) / Math.max(1, nextKills - curFloor)) * 100,
                              ),
                            );
                      const statusEffects: Array<{ label: string; color: string }> = [];
                      if ((u.empDebuffRemaining ?? 0) > 0.05) {
                        statusEffects.push({ label: 'ถูก EMP ชะงัก', color: '#f43f5e' });
                      }
                      if (tpl.canCloak) {
                        statusEffects.push({ label: 'พรางตัวล่องหน', color: '#c084fc' });
                      }
                      if (u.isRepairing) {
                        statusEffects.push({ label: 'กำลังซ่อมแซม', color: '#34d399' });
                      }
                      if (u.isResupplying) {
                        statusEffects.push({ label: 'กำลังเติมเสบียง', color: '#fbbf24' });
                      }
                      if (ammoPct <= 25 && u.maxAmmo > 0) {
                        statusEffects.push({ label: 'กระสุนใกล้หมด', color: '#f43f5e' });
                      }
                      if (fuelPct <= 25) {
                        statusEffects.push({ label: 'เชื้อเพลิงต่ำ', color: '#fb923c' });
                      }

                      return (
                        <div className="flex flex-wrap items-center justify-between gap-2 border border-sky-400/20 bg-[#07111e] px-2.5 py-1 font-mono text-[10px]">
                          <div className="flex items-center gap-2">
                            <span className="font-bold" style={{ color: vet.colorHex }}>
                              ยศ: {vet.badgeGlyph} {vet.labelTh}
                            </span>
                            <div className="h-1.5 w-20 overflow-hidden bg-slate-900">
                              <div
                                className="h-full transition-all duration-200"
                                style={{ width: `${xpPct}%`, backgroundColor: vet.colorHex }}
                              />
                            </div>
                            <span className="text-slate-300 tabular-nums">
                              {nextKills !== null ? `XP ${u.kills}/${nextKills}` : `MAX (${u.kills})`}
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            {tpl.specialAbilityLabel && (
                              <span className="font-bold text-cyan-300">
                                สกิล: {tpl.specialAbilityLabel}
                              </span>
                            )}
                            {statusEffects.map((ef) => (
                              <span
                                key={ef.label}
                                className="font-bold"
                                style={{ color: ef.color }}
                              >
                                · {ef.label}
                              </span>
                            ))}
                          </div>
                        </div>
                      );
                    })()}

                    {/* 5-Column Stat Readout */}
                    <div className="grid grid-cols-5 gap-2 rounded-xs border border-[#35BFFF]/20 bg-[#08121F] px-2.5 py-1 text-center">
                      <div>
                        <div className="text-[11px] text-slate-300">เกราะ</div>
                        <div className="font-display text-sm font-bold text-white tabular-nums">
                          {tpl.armor + vet.armorBonus}
                        </div>
                      </div>
                      <div>
                        <div className="text-[11px] text-slate-300">โจมตี</div>
                        <div className="font-display text-sm font-bold text-[#FFC247] tabular-nums">
                          {Math.round(tpl.damage * vet.damageMultiplier)}
                        </div>
                      </div>
                      <div>
                        <div className="text-[11px] text-slate-300">ระยะยิง</div>
                        <div className="font-display text-sm font-bold text-[#35BFFF] tabular-nums">
                          {tpl.attackRange}
                        </div>
                      </div>
                      <div>
                        <div className="text-[11px] text-slate-300">ความเร็ว</div>
                        <div className="font-display text-sm font-bold text-[#43E68B] tabular-nums">
                          {tpl.speed.toFixed(1)}
                        </div>
                      </div>
                      <div>
                        <div className="text-[11px] text-slate-300">อาวุธ</div>
                        <div className="truncate text-xs font-semibold text-[#00F0FF]">
                          {tpl.weaponType}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })()
            ) : selectedUnits.length > 1 ? (
              /* EXACT 3×6 (18-SLOT) MULTI-UNIT SELECTION DISPLAY */
              <div className="flex h-full flex-col justify-between gap-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-[#00F0FF]">
                    กองกำลังที่เลือก ({selectedUnits.length} ยูนิต · ช่องแสดงผล 3×6)
                  </span>
                  <button
                    onClick={onClearSelection}
                    className="cursor-pointer text-sm text-slate-300 hover:text-white"
                  >
                    ยกเลิกทั้งหมด
                  </button>
                </div>
                <div className="grid flex-1 grid-cols-6 grid-rows-3 gap-1">
                  {UNIT_GRID_18_SLOTS.map((slotIdx) => {
                    const u = selectedUnits[slotIdx];
                    if (!u) {
                      return (
                        <div
                          key={`empty-sel-${slotIdx}`}
                          className="rounded-xs border border-[#35BFFF]/12 bg-[#07101c]/65"
                        />
                      );
                    }
                    const hpPct = Math.max(0, Math.min(100, (u.hp / Math.max(1, u.maxHp)) * 100));
                    return (
                      <button
                        key={u.id}
                        onClick={() => onSelectSingleUnit(u.id)}
                        title={UNIT_TEMPLATES[u.classId].name}
                        className="flex cursor-pointer flex-col items-center justify-between rounded-xs border border-[#35BFFF]/35 bg-[#08121F] p-0.5 hover:border-[#00F0FF]"
                      >
                        <NeonIconCanvas
                          iconKey={u.classId}
                          primaryHex={faction.primaryHex}
                          className="h-9 w-full rounded-xs object-cover"
                        />
                        <div className="mt-0.5 h-2 w-full overflow-hidden rounded-[1px] border border-[#FF1A2B]/55 bg-[#24060b]">
                          <div
                            className="h-full bg-[#FF1A2B] shadow-[0_0_6px_rgba(255,26,43,0.7)] transition-all duration-200"
                            style={{ width: `${hpPct}%` }}
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : selectedBuilding ? (
              (() => {
                const tpl = BUILDING_TEMPLATES[selectedBuilding.typeId];
                const hpPct = Math.max(
                  0,
                  Math.min(100, (selectedBuilding.hp / Math.max(1, selectedBuilding.maxHp)) * 100),
                );
                return (
                  <div className="flex h-full flex-col justify-between">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-base font-bold text-white">
                            {tpl.isWall && selectedBuilding.isGate
                              ? 'ประตูอัตโนมัติ 3 ช่อง (Auto Gate)'
                              : tpl.name}
                          </span>
                          {tpl.isWall && selectedBuilding.isGate && (
                            <span
                              className={`inline-flex items-center gap-1 rounded-xs border px-2 py-0.5 text-xs font-bold whitespace-nowrap ${
                                selectedBuilding.gateLocked
                                  ? 'border-[#FF425A]/75 bg-[#FF425A]/18 text-[#FF6B7E]'
                                  : selectedBuilding.gateOpen
                                    ? 'border-[#43E68B]/75 bg-[#43E68B]/18 text-[#43E68B]'
                                    : 'border-[#00F0FF]/70 bg-[#00F0FF]/15 text-[#67e8f9]'
                              }`}
                            >
                              {selectedBuilding.gateLocked
                                ? 'ล็อกปิดถาวร · กั้นทุกฝ่าย'
                                : selectedBuilding.gateOpen
                                  ? 'อัตโนมัติ · กำลังเปิด'
                                  : 'อัตโนมัติ · รอฝ่ายเราเข้าใกล้'}
                            </span>
                          )}
                          {isMapControlBuilding(selectedBuilding.typeId) && (
                            <span className="inline-flex items-center gap-1 rounded-xs border border-[#38BDF8]/70 bg-[#38BDF8]/15 px-2 py-0.5 font-display text-xs font-bold text-[#38BDF8]">
                              Lv.{selectedBuilding.upgradeLevel ?? 1} / 3
                            </span>
                          )}
                          <span
                            className={`inline-flex items-center gap-1 rounded-xs border px-2 py-0.5 font-display text-xs font-bold tabular-nums ${
                              tpl.powerDelta > 0
                                ? 'border-[#43E68B]/70 bg-[#43E68B]/15 text-[#43E68B]'
                                : 'border-[#35BFFF]/45 bg-[#35BFFF]/12 text-[#7dd3fc]'
                            }`}
                          >
                            <Zap className="h-3 w-3" />
                            {tpl.powerDelta > 0
                              ? `กำลังผลิตไฟฟ้า +${tpl.powerDelta} MW`
                              : `ใช้ไฟฟ้า ${tpl.powerDelta} MW`}
                          </span>
                        </div>
                        <div className="mt-0.5 text-sm leading-snug text-slate-300">
                          {tpl.isWall && selectedBuilding.isGate
                            ? 'ประตูเกราะอัตโนมัติ 3 ช่อง — เปิด-ปิดอัตโนมัติเมื่อฝ่ายเราเข้าใกล้ และกั้นข้าศึก (กด G หรือดับเบิลคลิกเพื่อล็อกปิด/ปลดล็อก)'
                            : tpl.description}
                        </div>
                      </div>
                      {selectedBuilding.team === PLAYER_TEAM && (
                        <div className="flex shrink-0 flex-wrap items-center gap-2">
                          {isMapControlBuilding(selectedBuilding.typeId) &&
                            selectedBuilding.isComplete &&
                            (selectedBuilding.upgradeLevel ?? 1) < 3 &&
                            onUpgradeMapControlBuilding && (() => {
                              const nextLv = ((selectedBuilding.upgradeLevel ?? 1) + 1) as 2 | 3;
                              const nextTier = MAP_CONTROL_UPGRADE_TIERS[nextLv - 1];
                              const canAffordUp = econ.dataCores >= nextTier.dataCoreCost;
                              return (
                                <button
                                  onClick={() => onUpgradeMapControlBuilding(selectedBuilding.id)}
                                  className={`nw-btn flex cursor-pointer items-center gap-1.5 rounded-xs px-3 py-1.5 text-xs font-bold whitespace-nowrap ${
                                    canAffordUp
                                      ? 'border-[#38BDF8]/80 bg-[#38BDF8]/18 text-[#38BDF8]'
                                      : 'border-slate-600 text-slate-400 opacity-65'
                                  }`}
                                  title={`อัปเกรด ${nextTier.labelTh} (เพิ่มระยะมองเห็น +${nextTier.visionBonus} และลดคูลดาวน์)`}
                                >
                                  <ArrowUpCircle className="h-4 w-4" />
                                  อัปเกรด Lv.{nextLv} ({nextTier.dataCoreCost} DC)
                                </button>
                              );
                            })()}
                          {tpl.isWall && selectedBuilding.isComplete && !selectedBuilding.isGate && (
                            <button
                              onClick={() => onConvertWallToGate(selectedBuilding.id)}
                              className="nw-btn flex cursor-pointer items-center gap-1.5 rounded-xs border-[#00F0FF]/70 px-3 py-1.5 text-sm font-semibold whitespace-nowrap text-[#00F0FF]"
                            >
                              <DoorClosed className="h-4 w-4" />
                              ปรับเป็นประตู 3 ช่อง [G]
                            </button>
                          )}
                          {tpl.isWall && selectedBuilding.isComplete && selectedBuilding.isGate && (
                            <>
                              <button
                                onClick={() => onToggleWallGate(selectedBuilding.id)}
                                className={`flex cursor-pointer items-center gap-1.5 rounded-xs border px-3 py-1.5 text-sm font-bold whitespace-nowrap transition-colors ${
                                  selectedBuilding.gateLocked
                                    ? 'border-[#43E68B]/80 bg-[#43E68B]/18 text-[#43E68B] hover:bg-[#43E68B]/30'
                                    : 'border-[#FFC247]/80 bg-[#FFC247]/18 text-[#FFC247] hover:bg-[#FFC247]/30'
                                }`}
                              >
                                {selectedBuilding.gateLocked ? (
                                  <>
                                    <DoorOpen className="h-4 w-4" />
                                    เปิดโหมดอัตโนมัติ [G]
                                  </>
                                ) : (
                                  <>
                                    <DoorClosed className="h-4 w-4" />
                                    ล็อกปิดประตู [G]
                                  </>
                                )}
                              </button>
                              <button
                                onClick={() => onConvertWallToGate(selectedBuilding.id)}
                                className="nw-btn flex cursor-pointer items-center gap-1.5 rounded-xs px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap text-slate-200"
                              >
                                <Shield className="h-3.5 w-3.5" />
                                กลับเป็นกำแพง
                              </button>
                            </>
                          )}
                          {selectedBuilding.hp < selectedBuilding.maxHp && (
                            <button
                              onClick={() => onRepairBuilding(selectedBuilding.id)}
                              className={`nw-btn flex cursor-pointer items-center gap-1.5 rounded-xs px-3 py-1.5 text-sm font-semibold whitespace-nowrap ${
                                selectedBuilding.isRepairing
                                  ? 'border-[#43E68B] text-[#43E68B]'
                                  : 'text-slate-100'
                              }`}
                            >
                              <Wrench className="h-4 w-4" />
                              {selectedBuilding.isRepairing ? 'กำลังซ่อม' : 'ซ่อมแซม'}
                            </button>
                          )}
                          {selectedBuilding.typeId !== BuildingTypeId.CommandCore && (
                            <button
                              onClick={() => onSellBuilding(selectedBuilding.id)}
                              className="flex cursor-pointer items-center gap-1.5 rounded-xs border border-[#FF425A]/60 bg-[#FF425A]/15 px-3 py-1.5 text-sm font-semibold whitespace-nowrap text-[#FF425A] hover:bg-[#FF425A]/30"
                            >
                              <Trash2 className="h-4 w-4" />
                              ขาย 50%
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                    <div className="space-y-1.5">
                      {selectedBuilding.team === PLAYER_TEAM && (
                        <div className="flex items-center justify-between rounded-xs border border-[#35BFFF]/25 bg-[#08121F] px-2.5 py-1 text-xs">
                          <span className="flex items-center gap-1.5 font-semibold text-slate-200">
                            <Zap
                              className={`h-3.5 w-3.5 ${econ.lowPower ? 'text-[#FF425A]' : 'text-[#43E68B]'}`}
                            />
                            โครงข่ายไฟฟ้าฐาน (โรงไฟฟ้า {powerReactorCount} แห่ง)
                          </span>
                          <span
                            className={`font-display font-bold tabular-nums ${
                              econ.lowPower ? 'text-[#FF425A]' : 'text-[#43E68B]'
                            }`}
                          >
                            ผลิต {econ.energyProduced} MW / ใช้ {econ.energyConsumed} MW (สุทธิ{' '}
                            {netPower >= 0 ? `+${netPower}` : netPower} MW)
                          </span>
                        </div>
                      )}
                      <div>
                        <div className="mb-1 flex justify-between text-xs">
                          <span className="font-semibold text-slate-200">ความทนทานโครงสร้าง (HP)</span>
                          <span className="font-display text-sm font-bold text-[#FF1A2B] tabular-nums">
                            {Math.ceil(selectedBuilding.hp)} / {selectedBuilding.maxHp}
                          </span>
                        </div>
                        <div className="h-3.5 w-full overflow-hidden rounded-xs border border-[#FF1A2B]/65 bg-[#24060b]">
                          <div
                            className="h-full bg-gradient-to-r from-[#C9061D] via-[#FF1A2B] to-[#FF3D4E] shadow-[0_0_8px_rgba(255,26,43,0.7)] transition-all duration-200"
                            style={{ width: `${hpPct}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })()
            ) : (
              <div className="flex h-full flex-col justify-center gap-2">
                <div className="font-display text-base font-bold tracking-wide text-[#35BFFF]">
                  TACTICAL COMMAND READY · พร้อมสั่งการกองทัพ
                </div>
                <p className="text-sm leading-relaxed text-slate-200">
                  <span className="font-bold text-[#00F0FF]">แผนที่ขวาบน</span> นำทางและปักหมุด ·{' '}
                  <span className="font-bold text-[#FFC247]">แท็บ BUILD | ยูนิต/รถถัง (3×6)</span> ผลิตครบ 18 ยูนิต ·{' '}
                  <span className="font-bold text-[#43E68B]">แผงคำสั่ง 3×3 ขวาล่าง</span> สั่งการและเปิดโปรไฟล์ [U]
                </p>
              </div>
            )}

            {/* Live Production Queue Strip */}
            {activeJob && (
              <div className="mt-2 flex items-center gap-3 rounded-xs border border-[#35BFFF]/35 bg-[#08121F] px-3 py-1.5">
                <div className="min-w-[140px] flex-1">
                  <div className="flex items-center justify-between text-sm">
                    <span className="truncate font-semibold text-[#00F0FF]">
                      กำลังผลิต: {UNIT_TEMPLATES[activeJob.unitClassId].name}
                    </span>
                    <span className="font-display font-bold text-[#FFC247] tabular-nums">
                      {Math.ceil(activeJob.remainingTime)}s
                    </span>
                  </div>
                  <div className="relative mt-1 h-2 w-full overflow-hidden rounded-xs bg-[#132438]">
                    <div
                      className="relative h-full overflow-hidden bg-[#35BFFF] transition-all duration-150"
                      style={{
                        width: `${Math.min(
                          100,
                          Math.max(
                            0,
                            ((activeJob.totalTime - activeJob.remainingTime) /
                              Math.max(0.1, activeJob.totalTime)) *
                              100,
                          ),
                        )}%`,
                      }}
                    >
                      <div className="nw-progress-sweep absolute inset-y-0 w-1/3 bg-white/40" />
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1 overflow-x-auto">
                  {snapshot.productionQueue.slice(0, 5).map((job) => (
                    <button
                      key={job.id}
                      onClick={() => onCancelProduction(job.id)}
                      title="คลิกยกเลิกคิว (คืนเครดิต 75%)"
                      className="flex cursor-pointer items-center gap-1 rounded-xs border border-[#35BFFF]/35 bg-[#132438] px-2 py-0.5 font-display text-xs font-bold text-slate-100 hover:border-[#FF425A] hover:text-[#FF425A]"
                    >
                      {UNIT_TEMPLATES[job.unitClassId].rosterCode ??
                        UNIT_TEMPLATES[job.unitClassId].name.slice(0, 6)}
                      <X className="h-3.5 w-3.5" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* ── 05 – UNIQUE ANIMATED COMM PORTRAIT + INTERACTIVE 360° 3D UNIT INSPECTOR ── */}
        <section className="nw-module relative flex w-[206px] shrink-0 flex-col overflow-hidden rounded-xs">
          <div className="flex items-center justify-between gap-1 border-b border-[#35BFFF]/25 bg-[#0e1b2d] px-2 py-1">
            <span className="truncate font-display text-xs font-bold tracking-wider text-[#35BFFF]">
              {portrait3dInspect && portraitEntity.unitClassId ? '3D INSPECT' : 'COMM-LINK'}
            </span>
            <div className="flex items-center gap-1">
              {portraitEntity.unitClassId && (
                <button
                  type="button"
                  onClick={() => setPortrait3dInspect((v) => !v)}
                  className={`flex cursor-pointer items-center gap-0.5 rounded-xs border px-1.5 py-0.5 font-mono text-[10px] font-bold transition-colors ${
                    portrait3dInspect
                      ? 'border-amber-400 bg-amber-400/20 text-amber-200'
                      : 'border-sky-400/45 bg-[#132438] text-sky-300 hover:border-sky-300'
                  }`}
                  title="สลับดูโมเดล 3D หมุน 360° แบบโต้ตอบได้"
                >
                  <Box className="h-3 w-3" />
                  360°
                </button>
              )}
              <button
                type="button"
                onClick={() => onOpenUnitProfile(portraitEntity.unitClassId)}
                className="cursor-pointer rounded-xs border border-[#35BFFF]/45 bg-[#132438] px-1.5 py-0.5 text-[11px] font-bold text-[#00F0FF] hover:border-[#00F0FF]"
                title="เปิดโปรไฟล์ทีม 4 ฝ่าย ยูนิต 3D และเสียงพากย์ [U]"
              >
                โปรไฟล์
              </button>
            </div>
          </div>
          <div className="relative min-h-0 flex-1 bg-[#050b14]">
            {portrait3dInspect && portraitEntity.unitClassId ? (
              <AnimatedUnitAction3D
                unitClassId={portraitEntity.unitClassId}
                primaryHex={faction.primaryHex}
                actionMode={hudVoiceState.actionMode}
                interactive={true}
                className="h-full w-full"
              />
            ) : (
              <StarCraftUnitPortrait
                profile={portraitEntity.profile}
                iconKey={portraitEntity.iconKey}
                primaryHex={faction.primaryHex}
                hpRatio={portraitEntity.hpRatio}
                actionMode={hudVoiceState.actionMode}
                forcedQuote={hudVoiceState.quote}
                speechTriggerKey={hudVoiceState.key}
                size="hud"
                onPortraitSpeak={onPortraitSpeak}
              />
            )}
          </div>
          <div className="border-t border-[#35BFFF]/25 bg-[#0e1b2d] px-2 py-1 text-center">
            <div className="truncate text-xs font-bold text-white">{portraitEntity.title}</div>
            <div className="truncate text-[11px] text-[#00F0FF]">
              {portrait3dInspect && portraitEntity.unitClassId
                ? 'ลากเมาส์หมุน 360° · สกรอลล์ซูม'
                : portraitEntity.profile.pilotNameTh}
            </div>
          </div>
        </section>

        {/* ── 06 – CLASSIC 3×3 TACTICAL COMMAND CARD (Bottom-Right) ───────── */}
        <section className="nw-module flex w-[318px] shrink-0 flex-col rounded-xs">
          <div className="flex items-center justify-between border-b border-[#35BFFF]/25 bg-[#0e1b2d] px-2.5 py-1">
            <span className="font-display text-xs font-bold tracking-wider text-[#35BFFF]">
              COMMAND CARD · คำสั่งรบ
            </span>
            <span className="font-display text-[11px] text-slate-300">3×3 HOTKEYS</span>
          </div>

          <div className="grid flex-1 grid-cols-3 grid-rows-3 gap-1 p-1.5">
            {[
              {
                id: 'move',
                label: 'เคลื่อนที่',
                en: 'MOVE',
                key: 'M',
                icon: Move,
                color: '#35BFFF',
                active: false,
                desc: 'คลิกขวาบนแผนที่เพื่อเคลื่อนย้ายยูนิตที่เลือกไปยังตำแหน่งเป้าหมาย',
                action: () => {
                  if (selectedUnits.length === 0) triggerErrorFlash('move');
                },
              },
              {
                id: 'attack',
                label: 'บุกโจมตี',
                en: 'ATTACK MOVE',
                key: 'Q',
                icon: Swords,
                color: '#FF425A',
                active: attackMoveMode,
                desc: 'สั่งเคลื่อนที่พร้อมโจมตีศัตรูทุกตัวที่พบในระยะยิง (ปุ่มลัด Q)',
                action: () => onToggleAttackMove(),
              },
              {
                id: 'defend',
                label: 'อารักขา/ตั้งรับ',
                en: 'GUARD',
                key: 'G',
                icon: Shield,
                color: '#43E68B',
                active: activeStance === UnitStance.Defensive,
                desc: 'ตั้งรับอารักขาพื้นที่และยิงตอบโต้ศัตรูที่เข้ามาในระยะ',
                action: () => onSetStance(UnitStance.Defensive),
              },
              {
                id: 'patrol',
                label: 'ลาดตระเวน',
                en: 'PATROL',
                key: 'P',
                icon: Compass,
                color: '#00F0FF',
                active: false,
                desc: 'ลาดตระเวนตรวจการณ์ไปยังตำแหน่งกล้องปัจจุบัน (ปุ่มลัด P)',
                action: () => {
                  if (selectedUnits.length === 0) triggerErrorFlash('patrol');
                  else onPatrolUnits();
                },
              },
              {
                id: 'hold',
                label: 'ตรึงกำลัง',
                en: 'HOLD POSITION',
                key: 'H',
                icon: Hand,
                color: '#FFC247',
                active: activeStance === UnitStance.HoldFire,
                desc: 'ตรึงกำลังอยู่กับที่ ไม่ไล่ตามเป้าหมาย',
                action: () => onHoldPosition(),
              },
              {
                id: 'stop',
                label: 'หยุดคำสั่ง',
                en: 'STOP',
                key: 'X',
                icon: OctagonX,
                color: '#94A3B8',
                active: false,
                desc: 'ยกเลิกคำสั่งเคลื่อนที่และการโจมตีปัจจุบันทั้งหมด (ปุ่มลัด X)',
                action: () => onStopUnits(),
              },
              {
                id: 'repair',
                label: 'ซ่อมแซม',
                en: 'REPAIR',
                key: 'E',
                icon: Wrench,
                color: '#43E68B',
                active: repairMode,
                desc: 'คลิกซ่อมแซมสิ่งปลูกสร้างหรือยานเกราะที่เสียหายโดยใช้เครดิต (ปุ่มลัด E)',
                action: () => onToggleRepairMode(),
              },
              {
                id: 'profile',
                label: 'โปรไฟล์ยูนิต',
                en: 'PROFILE',
                key: 'U',
                icon: UserSquare2,
                color: '#00F0FF',
                active: false,
                desc: 'เปิดระบบโปรไฟล์ยูนิต ดูประวัติ เจนภาพ 3D ใหม่ทุกตัว และทดสอบบทพูด StarCraft',
                action: () => onOpenUnitProfile(selectedUnits[0]?.classId),
              },
              {
                id: 'ion',
                label: `นิวเคลียร์ ${Math.round(snapshot.superweaponCharge * 100)}%`,
                en: 'NUCLEAR STRIKE',
                key: 'I',
                icon: Flame,
                color: nuclearSpec.accentHex,
                active: superweaponMode,
                desc: `${nuclearSpec.nameTh} (${nuclearSpec.quantumCoreCost} QC + ${nuclearSpec.nuclearCrystalCost} Nuclear Crystal)`,
                action: () => {
                  if (!nuclearReadyToFire) {
                    triggerErrorFlash('ion');
                    return;
                  }
                  onActivateSuperweapon();
                },
              },
            ].map((cmd) => {
              const Icon = cmd.icon;
              return (
                <button
                  key={cmd.id}
                  onClick={cmd.action}
                  onMouseEnter={() =>
                    setHoveredTip({
                      title: `${cmd.en} · ${cmd.label}`,
                      hotkey: cmd.key,
                      description: cmd.desc,
                    })
                  }
                  onMouseLeave={() => setHoveredTip(null)}
                  className={`nw-btn relative flex cursor-pointer flex-col items-center justify-center rounded-xs px-1.5 py-1.5 text-center ${
                    cmd.active ? 'border-[#00F0FF] bg-[#00F0FF]/18' : ''
                  } ${errorFlashKey === cmd.id ? 'nw-anim-error' : ''}`}
                >
                  <span className="absolute top-1 right-1.5 font-display text-xs font-bold text-[#35BFFF]">
                    {cmd.key}
                  </span>
                  <Icon className="h-5 w-5" style={{ color: cmd.color }} />
                  <span className="mt-1 text-[13px] font-bold leading-tight text-white">
                    {cmd.label}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      </footer>
    </div>
  );
};
