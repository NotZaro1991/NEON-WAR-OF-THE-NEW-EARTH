import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import {
  AlertTriangle,
  ArrowUpCircle,
  Atom,
  Ban,
  BookOpen,
  Box,
  Brain,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Compass,
  Cpu,
  Crosshair,
  Database,
  DoorClosed,
  DoorOpen,
  FastForward,
  Eye,
  Fuel,
  Gem,
  Hammer,
  Home,
  Info,
  Layers,
  LogOut,
  Minus,
  Move,
  Package,
  Pause,
  Plane,
  Play,
  Plus,
  Radar,
  Radiation,
  Radio,
  RotateCw,
  Settings,
  Shield,
  Sparkles,
  Swords,
  Target,
  Trash2,
  Trophy,
  UserSquare2,
  Users,
  Volume2,
  VolumeX,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import { BUILDING_TEMPLATES, BuildingTypeId } from '../game/data/buildingTemplates';
import {
  COVER_SPECS,
  FORMATION_LIST,
  getCampaignMission,
} from '../game/data/campaignMissions';
import { FACTIONS } from '../game/data/factions';
import {
  FACTION_NUCLEAR_WEAPONS,
  MAP_CONTROL_UPGRADE_TIERS,
  TACTICAL_ABILITY_MAP,
  isMapControlBuilding,
} from '../game/data/tacticalSystems';
import { TECH_UPGRADES, TechUpgradeId } from '../game/data/techUpgrades';
import {
  getBuildingProfile,
  getCommanderProfile,
  getUnitProfile,
} from '../game/data/unitProfiles';
import { UNIT_TEMPLATES, UnitCategory, UnitClassId } from '../game/data/unitTemplates';
import { MILITARY_MEDAL_BY_ID, UNIT_HONOR_STATUSES } from '../game/data/militaryHonors';
import { getNextVeterancyKills, VETERANCY_TIERS } from '../game/data/veterancy';
import { MilitaryMedalIcon2D } from './MilitaryMedalIcon2D';
import {
  BattlefieldMap,
  CameraViewport,
  FormationType,
  PLAYER_TEAM,
  SimulationSnapshot,
  TileType,
  UnitStance,
} from '../game/simulation/types';
import { resolveHealthBarColors } from '../game/three/AaaHealthBarSystem';
import { AaaHealthBarWidget } from './AaaHealthBarWidget';
import { AnimatedBuildingVisual } from './AnimatedBuildingVisual';
import { AnimatedUnitAction3D, UnitActionAnimMode } from './AnimatedUnitAction3D';
import {
  BattleProductionDrawer,
  ProductionDrawerTab,
  ProductionTooltipPayload,
} from './BattleProductionDrawer';
import { FactionCornerSvg, FactionTechStripSvg } from './FactionHudGraphics';
import { FACTION_HUD_THEMES } from './factionUiThemes';
import { REFINERY_UPGRADE_TIERS, TacticalSuperWeaponId } from '../game/data/superWeaponData';
import { NeonIconCanvas } from './NeonIconCanvas';
import { RedAlertPowerBar } from './RedAlertPowerBar';
import {
  FACTION_REACTOR_IDENTITIES,
  POWER_REACTOR_UPGRADE_TIERS,
} from '../game/simulation/PowerGridSubsystem';
import { StarCraftUnitPortrait } from './StarCraftUnitPortrait';
import { MinimapMarker, TacticalMinimap } from './TacticalMinimap';
import { TacticalSuperWeaponPanel } from './TacticalSuperWeaponPanel';

export interface BattleAlertItem {
  id: string;
  title: string;
  detail: string;
  severity: 'danger' | 'info' | 'success' | 'ping';
  col?: number;
  row?: number;
  timeSec: number;
}

type MinimapSizeMode = 'sm' | 'md' | 'lg';

const MINIMAP_DIMS: Record<MinimapSizeMode, { w: number; h: number }> = {
  sm: { w: 264, h: 146 },
  md: { w: 320, h: 168 },
  lg: { w: 320, h: 212 },
};

const SIDEBAR_EASE = [0.16, 1, 0.3, 1] as const;

const UNIT_BAY_10_SLOTS = Array.from({ length: 10 }, (_, i) => i);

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
  onOpenChronicle?: () => void;
  onOpenMedals?: () => void;
  onOpenAiDashboard?: () => void;
  unlockedMedalCount?: number;
  totalMedalCount?: number;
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
  onSelectUnitsByClass?: (classId: UnitClassId) => void;
  onInspectEnemyUnit?: (unitId: string | null, focusCamera?: boolean) => void;
  onInspectEnemyBuilding?: (buildingId: string | null, focusCamera?: boolean) => void;
  onClearSelection: () => void;
  gameSpeed?: number;
  onSetGameSpeed?: (speed: number) => void;
  commanderLevel?: number;
  commanderRankTitle?: string;
  onSellBuilding: (buildingId: string) => void;
  onRepairBuilding: (buildingId: string) => void;
  onConvertWallToGate: (buildingId: string) => void;
  onToggleWallGate: (buildingId: string) => void;
  onRepairUnit: (unitId: string) => void;
  onDismissAlert: (id: string) => void;
  onReturnToMenu?: () => void;
  currentMusicTitle?: string;
  activeAbilityTargetId?: string | null;
  onActivateAbility?: (abilityId: string | null) => void;
  onUpgradeMapControlBuilding?: (buildingId: string) => void;
  onUpgradeRefineryBuilding?: (buildingId: string) => void;
  onUpgradePowerReactorBuilding?: (buildingId: string) => void;
  radarTargetMode?: boolean;
  onTriggerSuperWeapon?: (id: TacticalSuperWeaponId) => void;
  subtitlesEnabled?: boolean;
  onToggleSubtitles?: () => void;
  children: React.ReactNode;
}

function formatClockHMS(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const hh = String(Math.floor(s / 3600)).padStart(2, '0');
  const mm = String(Math.floor((s % 3600) / 60)).padStart(2, '0');
  const ss = String(s % 60).padStart(2, '0');
  return `${hh}:${mm}:${ss}`;
}

function formatCooldownCompact(sec: number): string {
  const s = Math.max(0, Math.ceil(sec));
  if (s >= 60) {
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  }
  return `${s}s`;
}

function formatCooldownLongTh(sec: number): string {
  const s = Math.max(0, Math.ceil(sec));
  if (s >= 60) {
    const mins = Math.floor(s / 60);
    const rem = s % 60;
    return rem > 0 ? `${mins} นาที ${rem} วินาที` : `${mins} นาที`;
  }
  return `${s} วินาที`;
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
  onOpenChronicle,
  onOpenMedals,
  onOpenAiDashboard,
  unlockedMedalCount,
  totalMedalCount,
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
  onSelectUnitsByClass,
  onInspectEnemyUnit,
  onInspectEnemyBuilding,
  onClearSelection,
  gameSpeed = 1,
  onSetGameSpeed,
  commanderLevel = 12,
  commanderRankTitle = 'ผู้บัญชาการกองทัพ',
  onSellBuilding,
  onRepairBuilding,
  onConvertWallToGate,
  onToggleWallGate,
  onRepairUnit,
  onDismissAlert,
  onReturnToMenu,
  currentMusicTitle,
  activeAbilityTargetId = null,
  onActivateAbility,
  onUpgradeMapControlBuilding,
  onUpgradeRefineryBuilding,
  onUpgradePowerReactorBuilding,
  radarTargetMode = false,
  onTriggerSuperWeapon,
  subtitlesEnabled = false,
  onToggleSubtitles,
  children,
}) => {
  const [minimapSize, setMinimapSize] = useState<MinimapSizeMode>('md');
  const [drawerOpen, setDrawerOpen] = useState(true);
  const [drawerTab, setDrawerTab] = useState<ProductionDrawerTab>('build');
  const [portrait3dInspect, setPortrait3dInspect] = useState(false);
  const [pingMode, setPingMode] = useState(false);
  const [objectivesOpen, setObjectivesOpen] = useState(true);
  const [hoveredTip, setHoveredTip] = useState<ProductionTooltipPayload | null>(null);
  const [errorFlashKey, setErrorFlashKey] = useState<string | null>(null);
  const prevEconRef = useRef({ credits: 0, dataCores: 0, quantumCores: 0, crystals: 0 });
  const [skillsDockExpanded, setSkillsDockExpanded] = useState(true);
  const [resourcePulse, setResourcePulse] = useState<{
    credits?: boolean;
    dataCores?: boolean;
    quantumCores?: boolean;
    crystals?: boolean;
  }>({});

  // Hotkey [B] toggles Build & Production Drawer cleanly
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'b' || e.key === 'B') {
        setDrawerOpen((open) => !open);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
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

  const playerBuildings = useMemo(
    () => snapshot.buildings.filter((b) => b.team === PLAYER_TEAM),
    [snapshot.buildings],
  );

  const playerUnits = useMemo(
    () => snapshot.units.filter((u) => u.team === PLAYER_TEAM),
    [snapshot.units],
  );

  const selectedUnits = useMemo(() => playerUnits.filter((u) => u.selected), [playerUnits]);

  const selectedBuilding = useMemo(
    () =>
      snapshot.selectedBuildingId
        ? snapshot.buildings.find((b) => b.id === snapshot.selectedBuildingId) ?? null
        : null,
    [snapshot.buildings, snapshot.selectedBuildingId],
  );

  // Inspected enemy unit or building (when player clicks a hostile target on 3D battlefield or cycles radar scan)
  const inspectedEnemyUnit = useMemo(
    () =>
      snapshot.inspectedEnemyUnitId
        ? snapshot.units.find(
            (u) => u.id === snapshot.inspectedEnemyUnitId && u.team !== PLAYER_TEAM && u.hp > 0,
          ) ?? null
        : null,
    [snapshot.units, snapshot.inspectedEnemyUnitId],
  );

  const inspectedEnemyBuilding = useMemo(
    () =>
      snapshot.inspectedEnemyBuildingId
        ? snapshot.buildings.find(
            (b) => b.id === snapshot.inspectedEnemyBuildingId && b.team !== PLAYER_TEAM && b.hp > 0,
          ) ?? null
        : null,
    [snapshot.buildings, snapshot.inspectedEnemyBuildingId],
  );

  const isInspectingHostile = Boolean(inspectedEnemyUnit || inspectedEnemyBuilding);

  const inspectedEnemyTeam = useMemo(() => {
    const teamIdx = inspectedEnemyUnit?.team ?? inspectedEnemyBuilding?.team;
    if (teamIdx === undefined) return null;
    return snapshot.teams[teamIdx] ?? null;
  }, [inspectedEnemyUnit, inspectedEnemyBuilding, snapshot.teams]);

  const inspectedEnemyFaction = inspectedEnemyTeam
    ? FACTIONS[inspectedEnemyTeam.factionId]
    : null;

  // Quick hostile targets list (visible enemy units first, then explored enemy buildings)
  const detectableEnemyTargets = useMemo(() => {
    const targets: Array<
      | { kind: 'unit'; id: string; label: string; team: number; col: number; row: number }
      | { kind: 'building'; id: string; label: string; team: number; col: number; row: number }
    > = [];
    for (const u of snapshot.units) {
      if (u.team === PLAYER_TEAM || u.hp <= 0) continue;
      if (UNIT_TEMPLATES[u.classId].canCloak) continue;
      const c = Math.max(0, Math.min(map.cols - 1, Math.round(u.col)));
      const r = Math.max(0, Math.min(map.rows - 1, Math.round(u.row)));
      if ((fogGrid[r * map.cols + c] ?? 0) >= 1) {
        targets.push({
          kind: 'unit',
          id: u.id,
          label: UNIT_TEMPLATES[u.classId].name,
          team: u.team,
          col: u.col,
          row: u.row,
        });
      }
    }
    for (const b of snapshot.buildings) {
      if (b.team === PLAYER_TEAM || b.hp <= 0) continue;
      const c = Math.max(0, Math.min(map.cols - 1, Math.round(b.col)));
      const r = Math.max(0, Math.min(map.rows - 1, Math.round(b.row)));
      if ((fogGrid[r * map.cols + c] ?? 0) >= 1) {
        targets.push({
          kind: 'building',
          id: b.id,
          label: BUILDING_TEMPLATES[b.typeId].shortName,
          team: b.team,
          col: b.col,
          row: b.row,
        });
      }
    }
    // Fallback: if fog hasn't revealed any yet, allow inspecting enemy command cores for tactical intel
    if (targets.length === 0) {
      for (const b of snapshot.buildings) {
        if (b.team !== PLAYER_TEAM && b.hp > 0 && b.typeId === BuildingTypeId.CommandCore) {
          targets.push({
            kind: 'building',
            id: b.id,
            label: BUILDING_TEMPLATES[b.typeId].shortName,
            team: b.team,
            col: b.col,
            row: b.row,
          });
        }
      }
    }
    return targets;
  }, [snapshot.units, snapshot.buildings, snapshot.fogVersion, fogGrid, map.cols, map.rows]);

  const handleCycleEnemyInspect = (focusCamera = false) => {
    if (detectableEnemyTargets.length === 0) return;
    const currentId = inspectedEnemyUnit?.id ?? inspectedEnemyBuilding?.id ?? null;
    const currentIdx = currentId
      ? detectableEnemyTargets.findIndex((t) => t.id === currentId)
      : -1;
    const next = detectableEnemyTargets[(currentIdx + 1) % detectableEnemyTargets.length];
    if (next.kind === 'unit') {
      onInspectEnemyUnit?.(next.id, focusCamera);
    } else {
      onInspectEnemyBuilding?.(next.id, focusCamera);
    }
  };

  const commandCore = useMemo(
    () => playerBuildings.find((b) => b.typeId === BuildingTypeId.CommandCore) ?? null,
    [playerBuildings],
  );

  const buildingUnderConstruction = useMemo(
    () => playerBuildings.find((b) => !b.isComplete) ?? null,
    [playerBuildings],
  );

  // Live per-minute income estimates from active buildings & harvesters
  const incomeRates = useMemo(() => {
    const refineries = playerBuildings.filter(
      (b) => b.isComplete && b.typeId === BuildingTypeId.CrystalRefinery,
    ).length;
    const harvesters = playerUnits.filter((u) => u.classId === UnitClassId.NeonHarvester).length;
    const labs = playerBuildings.filter(
      (b) => b.isComplete && b.typeId === BuildingTypeId.ResearchLab,
    ).length;
    const reactors = playerBuildings.filter(
      (b) => b.isComplete && b.typeId === BuildingTypeId.PowerReactor,
    ).length;
    const creditsPerMin = Math.round(140 + refineries * 150 + harvesters * 165);
    const mineralsPerMin = Math.round(60 + refineries * 95 + harvesters * 115);
    const quantumPerMin = Math.round(30 + reactors * 38 + labs * 55);
    return { creditsPerMin, mineralsPerMin, quantumPerMin };
  }, [playerBuildings, playerUnits]);

  // Army breakdown for Commander Status & 2x5 Unit Bay
  const armyGroups = useMemo(() => {
    const mapByClass = new Map<
      UnitClassId,
      { classId: UnitClassId; count: number; totalHp: number; totalMaxHp: number; unitIds: string[] }
    >();
    let infantryCount = 0;
    let vehicleCount = 0;
    let airCount = 0;
    for (const u of playerUnits) {
      const tpl = UNIT_TEMPLATES[u.classId];
      if (tpl.category === UnitCategory.Infantry) infantryCount++;
      else if (tpl.isAircraft || tpl.category === UnitCategory.Aircraft || tpl.category === UnitCategory.Drone)
        airCount++;
      else vehicleCount++;

      const cur = mapByClass.get(u.classId);
      if (cur) {
        cur.count++;
        cur.totalHp += u.hp;
        cur.totalMaxHp += u.maxHp;
        cur.unitIds.push(u.id);
      } else {
        mapByClass.set(u.classId, {
          classId: u.classId,
          count: 1,
          totalHp: u.hp,
          totalMaxHp: u.maxHp,
          unitIds: [u.id],
        });
      }
    }
    const groups = Array.from(mapByClass.values()).sort((a, b) => b.count - a.count);
    return { groups, infantryCount, vehicleCount, airCount };
  }, [playerUnits]);

  const selectedUnitGroups = useMemo(() => {
    if (selectedUnits.length <= 10) return null;
    const mapByClass = new Map<
      UnitClassId,
      { classId: UnitClassId; count: number; totalHp: number; totalMaxHp: number; firstId: string }
    >();
    for (const u of selectedUnits) {
      const cur = mapByClass.get(u.classId);
      if (cur) {
        cur.count++;
        cur.totalHp += u.hp;
        cur.totalMaxHp += u.maxHp;
      } else {
        mapByClass.set(u.classId, {
          classId: u.classId,
          count: 1,
          totalHp: u.hp,
          totalMaxHp: u.maxHp,
          firstId: u.id,
        });
      }
    }
    return Array.from(mapByClass.values()).sort((a, b) => b.count - a.count);
  }, [selectedUnits]);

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
      pct: Math.max(
        0,
        Math.min(100, Math.round((tile.crystalDensity / Math.max(1, tile.maxCrystalDensity)) * 100)),
      ),
    };
  }, [snapshot.hoveredTile, map]);

  // Animated pulse when player earns resources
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

  const aliveEnemyCount = useMemo(
    () => snapshot.teams.filter((t) => !t.isPlayer && t.alive).length,
    [snapshot.teams],
  );
  const totalEnemyCount = Math.max(1, snapshot.teams.length - 1);
  const defeatedEnemies = totalEnemyCount - aliveEnemyCount;
  const totalStockpile = Math.floor(econ.credits + econ.crystals + econ.quantumCores);
  const resourceGoalTarget = 20000;

  const activeStance = selectedUnits.length > 0 ? selectedUnits[0].stance : null;
  const activeJob = snapshot.productionQueue[0] ?? null;
  const mmDims = MINIMAP_DIMS[minimapSize];

  // Extract primary Faction Special Abilities (slots 6 & 7 in 2x4 Command Grid) + extra Map Control abilities
  const factionSpecialAbilities = useMemo(
    () =>
      snapshot.tacticalAbilities.filter((ab) => {
        const spec = TACTICAL_ABILITY_MAP[ab.abilityId];
        return spec && spec.kind !== 'map_control';
      }),
    [snapshot.tacticalAbilities],
  );
  const mapControlAbilities = useMemo(
    () =>
      snapshot.tacticalAbilities.filter((ab) => {
        const spec = TACTICAL_ABILITY_MAP[ab.abilityId];
        return spec && spec.kind === 'map_control' && ab.unlocked;
      }),
    [snapshot.tacticalAbilities],
  );

  // Determine Commander / Friendly / Inspected Hostile Target Portrait Telemetry (Bottom-Left)
  const portraitEntity =
    inspectedEnemyUnit && inspectedEnemyTeam && inspectedEnemyFaction
      ? {
          kind: 'enemy_unit' as const,
          isHostile: true,
          unitClassId: inspectedEnemyUnit.classId,
          iconKey: inspectedEnemyUnit.classId,
          primaryHex: inspectedEnemyTeam.colorHex,
          profile: getUnitProfile(inspectedEnemyUnit.classId, inspectedEnemyTeam.factionId),
          hpCur: Math.ceil(inspectedEnemyUnit.hp),
          hpMax: inspectedEnemyUnit.maxHp,
          shieldCur: Math.ceil(inspectedEnemyUnit.shield),
          shieldMax: Math.max(1, inspectedEnemyUnit.maxShield),
          hasShield: inspectedEnemyUnit.maxShield > 0,
          hpRatio: inspectedEnemyUnit.hp / Math.max(1, inspectedEnemyUnit.maxHp),
          title: UNIT_TEMPLATES[inspectedEnemyUnit.classId].name,
          subtitle: `${inspectedEnemyFaction.name} · ${VETERANCY_TIERS[inspectedEnemyUnit.rank].labelTh}`,
          status: inspectedEnemyUnit.empDebuffRemaining > 0
            ? `EMP ชะงัก (${Math.ceil(inspectedEnemyUnit.empDebuffRemaining)}s)`
            : UNIT_TEMPLATES[inspectedEnemyUnit.classId].canCloak
              ? 'หน่วยพรางตัว'
              : inspectedEnemyUnit.status,
          rank: inspectedEnemyUnit.rank,
          kills: inspectedEnemyUnit.kills,
          factionLabel: `${inspectedEnemyFaction.name} (ทีม ${inspectedEnemyTeam.teamIndex + 1})`,
          col: inspectedEnemyUnit.col,
          row: inspectedEnemyUnit.row,
        }
      : inspectedEnemyBuilding && inspectedEnemyTeam && inspectedEnemyFaction
        ? {
            kind: 'enemy_building' as const,
            isHostile: true,
            unitClassId: undefined,
            iconKey: inspectedEnemyBuilding.typeId,
            primaryHex: inspectedEnemyTeam.colorHex,
            profile: getBuildingProfile(
              inspectedEnemyBuilding.typeId,
              inspectedEnemyTeam.factionId,
            ),
            hpCur: Math.ceil(inspectedEnemyBuilding.hp),
            hpMax: inspectedEnemyBuilding.maxHp,
            shieldCur: Math.round(inspectedEnemyBuilding.buildProgress * 100),
            shieldMax: 100,
            hasShield: true,
            hpRatio: inspectedEnemyBuilding.hp / Math.max(1, inspectedEnemyBuilding.maxHp),
            title: BUILDING_TEMPLATES[inspectedEnemyBuilding.typeId].shortName,
            subtitle: `${inspectedEnemyFaction.name} · ${inspectedEnemyBuilding.isComplete ? 'ฐานปฏิบัติการศัตรู' : 'กำลังก่อสร้าง'}`,
            status: inspectedEnemyBuilding.isRepairing
              ? 'กำลังซ่อมแซม'
              : inspectedEnemyBuilding.isComplete
                ? 'ระบบป้องกันทำงาน'
                : `สร้าง ${Math.round(inspectedEnemyBuilding.buildProgress * 100)}%`,
            rank: 0,
            kills: 0,
            factionLabel: `${inspectedEnemyFaction.name} (ทีม ${inspectedEnemyTeam.teamIndex + 1})`,
            col: inspectedEnemyBuilding.col,
            row: inspectedEnemyBuilding.row,
          }
        : selectedUnits.length > 0
          ? {
              kind: 'unit' as const,
              isHostile: false,
              unitClassId: selectedUnits[0].classId,
              iconKey: selectedUnits[0].classId,
              primaryHex: faction.primaryHex,
              profile: getUnitProfile(selectedUnits[0].classId, playerTeam.factionId),
              hpCur: Math.ceil(selectedUnits[0].hp),
              hpMax: selectedUnits[0].maxHp,
              shieldCur: Math.ceil(selectedUnits[0].shield),
              shieldMax: Math.max(1, selectedUnits[0].maxShield),
              hasShield: selectedUnits[0].maxShield > 0,
              hpRatio: selectedUnits[0].hp / Math.max(1, selectedUnits[0].maxHp),
              title: UNIT_TEMPLATES[selectedUnits[0].classId].name,
              subtitle: `${VETERANCY_TIERS[selectedUnits[0].rank].labelTh} · ${selectedUnits[0].callsign}`,
              status: selectedUnits[0].status,
              rank: selectedUnits[0].rank,
              kills: selectedUnits[0].kills,
              factionLabel: faction.name,
              col: selectedUnits[0].col,
              row: selectedUnits[0].row,
            }
          : selectedBuilding
            ? {
                kind: 'building' as const,
                isHostile: false,
                unitClassId: undefined,
                iconKey: selectedBuilding.typeId,
                primaryHex: faction.primaryHex,
                profile: getBuildingProfile(selectedBuilding.typeId, playerTeam.factionId),
                hpCur: Math.ceil(selectedBuilding.hp),
                hpMax: selectedBuilding.maxHp,
                shieldCur: Math.round(selectedBuilding.buildProgress * 100),
                shieldMax: 100,
                hasShield: true,
                hpRatio: selectedBuilding.hp / Math.max(1, selectedBuilding.maxHp),
                title: BUILDING_TEMPLATES[selectedBuilding.typeId].shortName,
                subtitle: selectedBuilding.isComplete ? 'โครงสร้างออนไลน์' : 'กำลังก่อสร้าง',
                status: selectedBuilding.isRepairing ? 'กำลังซ่อมแซม' : 'พร้อมปฏิบัติการ',
                rank: 0,
                kills: 0,
                factionLabel: faction.name,
                col: selectedBuilding.col,
                row: selectedBuilding.row,
              }
            : {
                kind: 'commander' as const,
                isHostile: false,
                unitClassId: undefined,
                iconKey: BuildingTypeId.CommandCore,
                primaryHex: faction.primaryHex,
                profile: getCommanderProfile(playerTeam.factionId),
                hpCur: commandCore ? Math.ceil(commandCore.hp) : 750,
                hpMax: commandCore ? commandCore.maxHp : 750,
                shieldCur: Math.max(0, econ.energyProduced),
                shieldMax: Math.max(100, Math.max(econ.energyProduced, econ.energyConsumed)),
                hasShield: true,
                hpRatio: commandCore ? commandCore.hp / Math.max(1, commandCore.maxHp) : 1,
                title: 'COMMANDER',
                subtitle: `Lv. ${commanderLevel} · ${commanderRankTitle}`,
                status: factionTheme.techSystemNameTh,
                rank: 0,
                kills: snapshot.stats.enemiesDestroyed,
                factionLabel: faction.name,
                col: commandCore?.col ?? 0,
                row: commandCore?.row ?? 0,
              };

  // Active Holographic Production / Construction / Research Status (Bottom-Right card)
  const holoProductionStatus = useMemo(() => {
    if (activeJob) {
      const tpl = UNIT_TEMPLATES[activeJob.unitClassId];
      const pct = Math.max(
        0,
        Math.min(
          100,
          Math.round(((activeJob.totalTime - activeJob.remainingTime) / Math.max(0.1, activeJob.totalTime)) * 100),
        ),
      );
      return {
        kind: 'unit' as const,
        title: `โรงงานผลิตยูนิต · ${tpl.name}`,
        subtitle: `กำลังผลิต... (${Math.ceil(activeJob.remainingTime)}s)`,
        pct,
        buildingId: tpl.producedBy,
        cancelJobId: activeJob.id,
        queueCount: snapshot.productionQueue.length,
      };
    }
    if (buildingUnderConstruction) {
      const tpl = BUILDING_TEMPLATES[buildingUnderConstruction.typeId];
      const pct = Math.max(0, Math.min(100, Math.round(buildingUnderConstruction.buildProgress * 100)));
      return {
        kind: 'building' as const,
        title: tpl.shortName,
        subtitle: 'กำลังก่อสร้าง...',
        pct,
        buildingId: buildingUnderConstruction.typeId,
        cancelJobId: null,
        queueCount: 0,
      };
    }
    if (snapshot.activeResearch) {
      const tech = TECH_UPGRADES[snapshot.activeResearch.upgradeId];
      const pct = Math.max(
        0,
        Math.min(
          100,
          Math.round(
            ((snapshot.activeResearch.totalTime - snapshot.activeResearch.remainingTime) /
              Math.max(0.1, snapshot.activeResearch.totalTime)) *
              100,
          ),
        ),
      );
      return {
        kind: 'tech' as const,
        title: `วิจัย: ${tech.name}`,
        subtitle: `กำลังวิเคราะห์... (${Math.ceil(snapshot.activeResearch.remainingTime)}s)`,
        pct,
        buildingId: BuildingTypeId.ResearchLab,
        cancelJobId: null,
        queueCount: 0,
      };
    }
    return {
      kind: 'idle' as const,
      title: 'โรงงานผลิตยูนิตและฐานทัพ',
      subtitle: 'พร้อมรับคำสั่งก่อสร้าง [B]',
      pct: 100,
      buildingId: BuildingTypeId.WarFactory,
      cancelJobId: null,
      queueCount: 0,
    };
  }, [activeJob, buildingUnderConstruction, snapshot.activeResearch, snapshot.productionQueue.length]);

  const cycleFormation = () => {
    const idx = FORMATION_LIST.findIndex((f) => f.id === snapshot.activeFormation);
    const next = FORMATION_LIST[(idx + 1) % FORMATION_LIST.length];
    onSetFormation(next.id);
  };

  const openDrawerToTab = (tab: ProductionDrawerTab) => {
    if (drawerOpen && drawerTab === tab) {
      setDrawerOpen(false);
    } else {
      setDrawerTab(tab);
      setDrawerOpen(true);
    }
  };

  const activeModeBanner =
    placementMode ||
    superweaponMode ||
    radarTargetMode ||
    activeAbilityTargetId ||
    repairMode ||
    attackMoveMode ||
    pingMode;

  return (
    <MotionConfig reducedMotion="user">
    <div
      className={`relative h-screen w-screen overflow-hidden bg-[#040a14] text-[#E6F4FF] select-none ${factionTheme.cssClass}`}
    >
      {/* ═══════════════════════════════════════════════════════════════════════ */}
      {/* FULL-SCREEN 3D PHOTOREALISTIC BATTLEFIELD VIEWPORT (100% UNOBSTRUCTED)  */}
      {/* ═══════════════════════════════════════════════════════════════════════ */}
      <main className="absolute inset-0 z-0 h-full w-full overflow-hidden">{children}</main>

      {/* Subtle corner vignette so floating neon HUD chrome pops cleanly over bright terrain */}
      <div
        className="pointer-events-none absolute inset-0 z-10"
        style={{
          background:
            'radial-gradient(ellipse at 50% 48%, transparent 58%, rgba(2, 8, 18, 0.42) 100%)',
        }}
      />

      {/* ═══════════════════════════════════════════════════════════════════════ */}
      {/* 01 – TOP COMMAND BAR: BRAND · MINERALS / CREDITS / QUANTUM / POP · TIME */}
      {/* ═══════════════════════════════════════════════════════════════════════ */}
      <header className="pointer-events-none absolute inset-x-0 top-0 z-30 flex items-start justify-between gap-2 px-2 pt-1.5">
        {/* Top-Left Brand Crest: NEON WAR + Per-Faction High-Tech OS Signature */}
        <div
          className="nw-hud-brand-crest pointer-events-auto relative flex shrink-0 flex-col gap-0.5 overflow-hidden py-1.5 pr-7 pl-3"
          style={{ borderBottomColor: factionTheme.accentHex }}
        >
          <div className="flex items-center gap-2.5">
            <span
              className="h-3.5 w-3.5 shrink-0 rotate-45 border border-white/80"
              style={{
                backgroundColor: factionTheme.accentHex,
                boxShadow: `0 0 12px ${factionTheme.accentHex}`,
              }}
              title={`${faction.name} — ${factionTheme.techSystemNameTh}`}
            />
            <div className="leading-none">
              <div className="flex items-center gap-2">
                <div className="nw-neon-title-wrap">
                  <div className="nw-neon-title-main font-display text-lg font-black tracking-[0.14em] whitespace-nowrap">
                    NEON WAR
                  </div>
                </div>
                <span
                  className="rounded-xs border px-1.5 py-0.5 font-display text-[9px] font-black tracking-widest uppercase"
                  style={{
                    borderColor: factionTheme.accentHex,
                    color: factionTheme.accentHex,
                    backgroundColor: 'rgba(2, 8, 18, 0.72)',
                  }}
                >
                  {factionTheme.codeTag}
                </span>
              </div>
              <div
                className="font-display text-[10px] font-bold tracking-[0.18em] whitespace-nowrap"
                style={{ color: factionTheme.secondaryHex }}
              >
                {faction.name} · {factionTheme.techSystemNameTh}
              </div>
            </div>
          </div>
          <FactionTechStripSvg
            motif={factionTheme.techMotif}
            accentHex={factionTheme.accentHex}
            secondaryHex={factionTheme.secondaryHex}
            className="mt-0.5"
          />
        </div>

        {/* Top-Center Resource Hull: Minerals · Credits · Quantum Core · Data Core · Pop · Power */}
        <div
          className="nw-hud-resource-hull pointer-events-auto relative flex items-center gap-4 overflow-hidden px-7 py-1.5"
          style={{ borderBottomColor: factionTheme.accentHex }}
        >
          <div
            className="pointer-events-none absolute inset-x-6 top-0 h-[2px]"
            style={{ background: factionTheme.railGradient }}
          />
          {/* 1. Minerals (Nuclear Crystal) */}
          <div
            className={`flex items-center gap-2 whitespace-nowrap ${resourcePulse.crystals ? 'nw-resource-pulse' : ''}`}
            title="Minerals / Nuclear Crystal (แร่ผลึกพลังงานสำหรับอาวุธนิวเคลียร์และสกิลพิเศษ)"
          >
            <Gem className="h-6 w-6 shrink-0 text-sky-400 drop-shadow-[0_0_8px_rgba(56,189,248,0.85)]" />
            <div className="leading-tight">
              <div className="font-display text-xl font-black text-white tabular-nums">
                {Math.floor(econ.crystals).toLocaleString()}
              </div>
              <div className="font-mono text-xs font-bold text-emerald-300 tabular-nums">
                +{incomeRates.mineralsPerMin}/นาที
              </div>
            </div>
          </div>

          <div className="h-8 w-px bg-sky-300/25" />

          {/* 2. Credits */}
          <div
            className={`flex items-center gap-2 whitespace-nowrap ${resourcePulse.credits ? 'nw-resource-pulse' : ''}`}
            title="Credits (ทุนหลักสำหรับก่อสร้างสิ่งปลูกสร้างและผลิตกองทัพทุกประเภท)"
          >
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xs border border-amber-300/80 bg-amber-500/25 font-display text-base font-black text-amber-300 shadow-[0_0_10px_rgba(251,191,36,0.55)]">
              ₵
            </div>
            <div className="leading-tight">
              <div className="font-display text-xl font-black text-amber-200 tabular-nums">
                {Math.floor(econ.credits).toLocaleString()}
              </div>
              <div className="font-mono text-xs font-bold text-emerald-300 tabular-nums">
                +{incomeRates.creditsPerMin}/นาที
              </div>
            </div>
          </div>

          <div className="h-8 w-px bg-sky-300/25" />

          {/* 3. Quantum Core */}
          <div
            className={`flex items-center gap-2 whitespace-nowrap ${resourcePulse.quantumCores ? 'nw-resource-pulse' : ''}`}
            title="Quantum Core (แกนพลังงานควอนตัมสำหรับ Command Skills และอาวุธนิวเคลียร์)"
          >
            <Atom className="h-6 w-6 shrink-0 text-fuchsia-400 drop-shadow-[0_0_8px_rgba(232,121,249,0.85)]" />
            <div className="leading-tight">
              <div className="font-display text-xl font-black text-fuchsia-200 tabular-nums">
                {Math.floor(econ.quantumCores).toLocaleString()}
              </div>
              <div className="font-mono text-xs font-bold text-emerald-300 tabular-nums">
                +{incomeRates.quantumPerMin}/นาที
              </div>
            </div>
          </div>

          <div className="h-8 w-px bg-sky-300/25" />

          {/* 4. Data Core (Strict Tech Research Economy) */}
          <div
            className={`flex items-center gap-1.5 whitespace-nowrap ${resourcePulse.dataCores ? 'nw-resource-pulse' : ''}`}
            title="Data Core (ใช้สำหรับการวิจัยเทคโนโลยีและอัปเกรดสถานีควบคุมแผนที่เท่านั้น)"
          >
            <Database className="h-5 w-5 shrink-0 text-cyan-300" />
            <div className="leading-tight">
              <div className="font-display text-lg font-black text-cyan-200 tabular-nums">
                {Math.floor(econ.dataCores).toLocaleString()}
              </div>
              <div className="font-mono text-xs font-bold text-sky-300">Data Core</div>
            </div>
          </div>

          <div className="h-8 w-px bg-sky-300/25" />

          {/* 5. Population & Base Power */}
          <div className="flex items-center gap-3 whitespace-nowrap">
            <div className="flex items-center gap-1.5" title="ประชากรกองทัพ (Population)">
              <Users className="h-5 w-5 text-cyan-300" />
              <span
                className={`font-display text-xl font-black tabular-nums ${
                  econ.unitCount >= econ.unitCap ? 'text-amber-300' : 'text-white'
                }`}
              >
                {econ.unitCount} / {econ.unitCap}
              </span>
            </div>

            <button
              type="button"
              onClick={() => {
                setDrawerTab('build');
                setDrawerOpen(true);
                onStartPlacement(
                  placementMode === BuildingTypeId.PowerReactor
                    ? null
                    : BuildingTypeId.PowerReactor,
                );
              }}
              title={`พลังงานไฟฟ้า${faction.name}: ผลิต ${econ.energyProduced} MW / ใช้ ${econ.energyConsumed} MW (คลิกเพื่อสร้างโรงไฟฟ้า)`}
              className={`flex cursor-pointer items-center gap-1 rounded-xs border px-2.5 py-1 font-display text-sm font-black tabular-nums transition-colors ${
                econ.lowPower ? 'nw-red-tab-active nw-anim-alert' : 'hover:brightness-125'
              }`}
              style={
                econ.lowPower
                  ? undefined
                  : {
                      borderColor: factionTheme.accentHex,
                      backgroundColor: `${factionTheme.accentHex}22`,
                      color: factionTheme.accentHex,
                      boxShadow: `0 0 10px ${factionTheme.accentHex}33`,
                    }
              }
            >
              <Zap className="h-4 w-4" />
              {netPower >= 0 ? `+${netPower}` : netPower} MW
            </button>
          </div>
        </div>

        {/* Top-Right Clock, Simulation Speed Controls (||, >, >>, >>>) & Quick System Utilities */}
        <div className="pointer-events-auto flex shrink-0 flex-col items-end gap-1">
          <div className="nw-hud-top-bar flex items-center gap-1.5 rounded-xs px-2.5 py-1.5">
            <div className="flex items-center gap-1.5 pr-2">
              <Clock className="h-4 w-4 text-sky-300" />
              <span className="font-display text-lg font-extrabold tracking-wider text-white tabular-nums">
                {formatClockHMS(snapshot.elapsedSeconds)}
              </span>
            </div>

            <button
              type="button"
              onClick={onTogglePause}
              title={snapshot.paused ? 'เล่นต่อ (Space)' : 'หยุดชั่วคราว (Space)'}
              className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-xs border transition-colors ${
                snapshot.paused
                  ? 'border-amber-300 bg-amber-400/25 text-amber-200'
                  : 'border-sky-400/45 bg-[#0c2240] text-sky-100 hover:border-sky-300 hover:bg-sky-500/25'
              }`}
            >
              {snapshot.paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={() => onSetGameSpeed?.(1)}
              title="ความเร็วปกติ 1x"
              className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-xs border transition-colors ${
                !snapshot.paused && gameSpeed <= 1.1
                  ? 'border-cyan-300 bg-cyan-500/35 text-white shadow-[0_0_12px_rgba(34,211,238,0.45)]'
                  : 'border-sky-400/35 bg-[#0c2240] text-sky-200 hover:border-sky-300'
              }`}
            >
              <Play className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => onSetGameSpeed?.(2)}
              title="เร่งความเร็ว 2x"
              className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-xs border transition-colors ${
                !snapshot.paused && gameSpeed > 1.1 && gameSpeed <= 2.2
                  ? 'border-cyan-300 bg-cyan-500/35 text-white shadow-[0_0_12px_rgba(34,211,238,0.45)]'
                  : 'border-sky-400/35 bg-[#0c2240] text-sky-200 hover:border-sky-300'
              }`}
            >
              <FastForward className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => onSetGameSpeed?.(3)}
              title="เร่งความเร็วสูงสุด 3x"
              className={`flex h-8 px-1.5 cursor-pointer items-center justify-center rounded-xs border font-display text-xs font-black transition-colors ${
                !snapshot.paused && gameSpeed > 2.2
                  ? 'border-cyan-300 bg-cyan-500/35 text-white shadow-[0_0_12px_rgba(34,211,238,0.45)]'
                  : 'border-sky-400/35 bg-[#0c2240] text-sky-200 hover:border-sky-300'
              }`}
            >
              3×
            </button>

            <div className="mx-1 h-5 w-px bg-sky-300/25" />

            {/* Compact System Utility Icons */}
            {onOpenTechTree && (
              <button
                type="button"
                onClick={onOpenTechTree}
                title="ผังวิจัยเทคโนโลยี 29 สาย (Tier 1–4) [T]"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xs border border-sky-400/35 bg-[#0a1c33] text-cyan-300 hover:border-cyan-300 hover:text-white"
              >
                <Cpu className="h-4 w-4" />
              </button>
            )}
            {onOpenChronicle && (
              <button
                type="button"
                onClick={onOpenChronicle}
                title="พงศาวดารโลก: มหาสงครามแห่งเอกภพที่แตกสลาย (60 บท)"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xs border border-amber-400/40 bg-[#141720] text-amber-200 hover:border-amber-300 hover:text-white"
              >
                <BookOpen className="h-4 w-4" />
              </button>
            )}
            {onOpenMedals && (
              <button
                type="button"
                onClick={onOpenMedals}
                title={`ทำเนียบ 50 เหรียญตราเกียรติยศ (${unlockedMedalCount ?? 0}/${totalMedalCount ?? 50})`}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xs border border-amber-400/45 bg-[#1b1608] text-amber-300 hover:border-amber-300"
              >
                <Trophy className="h-4 w-4" />
              </button>
            )}
            {onOpenAiDashboard && (
              <button
                type="button"
                onClick={onOpenAiDashboard}
                title="Hybrid Supreme AI Commander · แผงบัญชาการ AI และระบบเรียนรู้ถาวร"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xs border border-cyan-400/50 bg-[#081b2d] text-cyan-300 hover:border-cyan-300 hover:text-white"
              >
                <Brain className="h-4 w-4" />
              </button>
            )}
            <button
              type="button"
              onClick={() => onOpenUnitProfile(selectedUnits[0]?.classId)}
              title="คลังโปรไฟล์ยูนิต [U]"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xs border border-sky-400/35 bg-[#0a1c33] text-sky-200 hover:border-cyan-300"
            >
              <UserSquare2 className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onOpenUnitGenerator}
              title="สตูดิโอสร้างยูนิต 3D"
              className="hidden h-8 w-8 cursor-pointer items-center justify-center rounded-xs border border-sky-400/35 bg-[#0a1c33] text-sky-200 hover:border-cyan-300 xl:flex"
            >
              <Layers className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onToggleMute}
              title={muted ? 'เปิดเสียง' : 'ปิดเสียง'}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xs border border-sky-400/35 bg-[#0a1c33] text-slate-200 hover:border-cyan-300"
            >
              {muted ? (
                <VolumeX className="h-4 w-4 text-rose-400" />
              ) : (
                <Volume2 className="h-4 w-4 text-emerald-300" />
              )}
            </button>
            {onToggleSubtitles && (
              <button
                type="button"
                onClick={onToggleSubtitles}
                title={subtitlesEnabled ? 'ปิดกรอบซับไตเติลสื่อสาร' : 'เปิดกรอบซับไตเติลสื่อสาร'}
                className={`flex h-8 cursor-pointer items-center justify-center rounded-xs border px-2 font-mono text-[11px] font-black transition-colors ${
                  subtitlesEnabled
                    ? 'border-cyan-300 bg-cyan-500/30 text-white shadow-[0_0_10px_rgba(34,211,238,0.4)]'
                    : 'border-sky-400/35 bg-[#0a1c33] text-slate-300 hover:border-cyan-300 hover:text-white'
                }`}
              >
                CC
              </button>
            )}
            <button
              type="button"
              onClick={onOpenSettings}
              title={currentMusicTitle ? `ตั้งค่า · เพลง: ${currentMusicTitle}` : 'ตั้งค่าเกม'}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xs border border-sky-400/35 bg-[#0a1c33] text-slate-200 hover:border-cyan-300"
            >
              <Settings className="h-4 w-4" />
            </button>
            {onReturnToMenu && (
              <button
                type="button"
                onClick={onReturnToMenu}
                title="ออกกลับเมนูหลัก"
                className="flex h-8 cursor-pointer items-center gap-1 rounded-xs border border-rose-500/65 bg-rose-950/80 px-2 text-xs font-bold whitespace-nowrap text-rose-200 hover:border-rose-400 hover:bg-rose-900/90 hover:text-white"
              >
                <LogOut className="h-3.5 w-3.5" />
                เมนู
              </button>
            )}
          </div>
        </div>
      </header>

      {/* ═══════════════════════════════════════════════════════════════════════ */}
      {/* 01B – LEFT EDGE: RED ALERT–STYLE VERTICAL POWER / ELECTRICITY BAR       */}
      {/* ═══════════════════════════════════════════════════════════════════════ */}
      <RedAlertPowerBar
        factionId={playerTeam.factionId}
        energyProduced={econ.energyProduced}
        energyConsumed={econ.energyConsumed}
        lowPower={econ.lowPower}
        powerGrid={econ.powerGrid}
        isPlacingPower={placementMode === BuildingTypeId.PowerReactor}
        onQuickBuildPower={() => {
          setDrawerTab('build');
          setDrawerOpen(true);
          onStartPlacement(
            placementMode === BuildingTypeId.PowerReactor ? null : BuildingTypeId.PowerReactor,
          );
        }}
      />

      {/* ═══════════════════════════════════════════════════════════════════════ */}
      {/* 02 – LEFT PANEL: ภารกิจหลัก และ ภารกิจรอง (PRIMARY & SECONDARY MISSIONS) */}
      {/* ═══════════════════════════════════════════════════════════════════════ */}
      <motion.aside
        initial={{ opacity: 0, x: -24 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.24, ease: SIDEBAR_EASE }}
        className="nw-hud-mission-panel pointer-events-auto absolute top-[72px] left-[86px] z-20 w-[306px] overflow-hidden rounded-xs"
      >
        <FactionCornerSvg
          motif={factionTheme.techMotif}
          accentHex={factionTheme.accentHex}
          secondaryHex={factionTheme.secondaryHex}
          size="sm"
        />
        <button
          type="button"
          onClick={() => setObjectivesOpen((v) => !v)}
          className="flex w-full cursor-pointer items-center justify-between border-b border-white/15 px-3.5 py-2 text-left transition-colors hover:bg-white/[0.04]"
        >
          <span
            className="font-display text-base font-extrabold tracking-wide"
            style={{ color: factionTheme.accentHex }}
          >
            ภารกิจหลัก
          </span>
          <motion.span
            animate={{ rotate: objectivesOpen ? 0 : 180 }}
            transition={{ duration: 0.18, ease: SIDEBAR_EASE }}
            className="inline-flex"
          >
            <ChevronUp className="h-4 w-4" style={{ color: factionTheme.secondaryHex }} />
          </motion.span>
        </button>

        <AnimatePresence initial={false}>
          {objectivesOpen && (
            <motion.div
              key="objectives-body"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: SIDEBAR_EASE }}
              className="space-y-3 px-3.5 py-3 text-sm"
            >
            {(() => {
              const mission = getCampaignMission(snapshot.config.campaignMissionId);
              if (!mission) return null;
              return (
                <div className="border-b border-amber-400/30 pb-2">
                  <div className="font-display text-xs font-extrabold tracking-wider text-amber-300">
                    CAMPAIGN · {mission.code}
                  </div>
                  <div className="text-sm font-extrabold text-white">{mission.titleTh}</div>
                </div>
              );
            })()}

            {/* Primary Objectives */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-sm font-bold text-white">
                  <span
                    className={`inline-block h-2.5 w-2.5 shrink-0 rotate-45 border ${
                      defeatedEnemies >= totalEnemyCount
                        ? 'border-emerald-300 bg-emerald-400'
                        : 'border-amber-300 bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.85)]'
                    }`}
                  />
                  ยึดฐานศัตรูให้ได้
                </span>
                <span className="font-display text-sm font-black text-amber-300 tabular-nums">
                  {defeatedEnemies}/{totalEnemyCount}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-sm font-semibold text-slate-100">
                  <span
                    className={`inline-block h-2.5 w-2.5 shrink-0 rotate-45 border ${
                      commandCore && commandCore.hp / Math.max(1, commandCore.maxHp) > 0.35
                        ? 'border-sky-300 bg-sky-400/35'
                        : 'border-rose-400 bg-rose-500'
                    }`}
                  />
                  ปกป้องฐานของเรา
                </span>
                <span className="font-display text-sm font-black text-emerald-300 tabular-nums">
                  {commandCore
                    ? `${Math.round((commandCore.hp / Math.max(1, commandCore.maxHp)) * 100)}%`
                    : '—'}
                </span>
              </div>
            </div>

            {/* Secondary Objectives */}
            <div className="border-t border-sky-400/20 pt-2.5">
              <div className="mb-2 font-display text-sm font-extrabold tracking-wide text-sky-300">
                ภารกิจรอง
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 text-sm text-slate-100">
                    <span
                      className={`inline-block h-2.5 w-2.5 shrink-0 rotate-45 border ${
                        totalStockpile >= resourceGoalTarget
                          ? 'border-emerald-300 bg-emerald-400'
                          : 'border-sky-300/75 bg-transparent'
                      }`}
                    />
                    สะสมทรัพยากรครบ 20,000
                  </span>
                  <span className="font-display text-sm font-black text-cyan-300 tabular-nums">
                    {Math.min(100, Math.round((totalStockpile / resourceGoalTarget) * 100))}%
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 text-sm text-slate-100">
                    <span
                      className={`inline-block h-2.5 w-2.5 shrink-0 rotate-45 border ${
                        snapshot.stats.unitsProduced >= 5
                          ? 'border-emerald-300 bg-emerald-400'
                          : 'border-sky-300/75 bg-transparent'
                      }`}
                    />
                    เสริมกำลังกองทัพ
                  </span>
                  <span className="font-display text-sm font-black text-emerald-300 tabular-nums">
                    {snapshot.stats.unitsProduced}/5
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 text-sm text-slate-100">
                    <span
                      className={`inline-block h-2.5 w-2.5 shrink-0 rotate-45 border ${
                        snapshot.completedTechs.length >= 3
                          ? 'border-emerald-300 bg-emerald-400'
                          : 'border-sky-300/75 bg-transparent'
                      }`}
                    />
                    วิจัยเทคโนโลยีขั้นสูง
                  </span>
                  <span className="font-display text-sm font-black text-purple-300 tabular-nums">
                    {snapshot.completedTechs.length}/3
                  </span>
                </div>
              </div>
            </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.aside>

      {/* ═══════════════════════════════════════════════════════════════════════ */}
      {/* TOP-CENTER STATUS BANNER & ACTIVE COMMAND MODE BAR                      */}
      {/* ═══════════════════════════════════════════════════════════════════════ */}
      <div className="pointer-events-none absolute top-[62px] left-1/2 z-20 flex max-w-[560px] -translate-x-1/2 flex-col items-center gap-1.5 text-center">
        {snapshot.statusBanner && (
          <div className="nw-anim-slide rounded-xs border border-cyan-400/50 bg-[#051122]/88 px-5 py-1 text-sm font-bold tracking-wide text-cyan-200 shadow-xl">
            {snapshot.statusBanner}
          </div>
        )}

        {activeModeBanner && (
          <div className="nw-hud-bevel-frame nw-anim-slide pointer-events-auto flex items-center gap-2 rounded-xs px-3.5 py-1.5 text-xs font-bold">
            <span className="text-amber-300">
              {placementMode
                ? BUILDING_TEMPLATES[placementMode].isWall
                  ? 'โหมดสร้างกำแพง: คลิกซ้ายลากเป็นแนว (กด Shift ค้างเพื่อวางต่อเนื่อง)'
                  : `โหมดก่อสร้าง: ${BUILDING_TEMPLATES[placementMode].shortName} — คลิกซ้ายบนสนามรบเพื่อวาง`
                : superweaponMode
                  ? `โหมดยิงนิวเคลียร์: ${nuclearSpec.nameTh} — คลิกเลือกพิกัดเป้าหมาย`
                  : radarTargetMode
                    ? 'โหมดสแกนเรดาร์ [C] — คลิกเลือกพิกัดบนสนามรบเพื่อเปิดหมอกสงครามชั่วคราว'
                    : activeAbilityTargetId && TACTICAL_ABILITY_MAP[activeAbilityTargetId]
                      ? `โหมดสกิล: ${TACTICAL_ABILITY_MAP[activeAbilityTargetId].nameTh} — คลิกเลือกพิกัดบนแผนที่`
                      : repairMode
                        ? 'โหมดซ่อมแซม — คลิกสิ่งปลูกสร้างหรือยานเกราะที่เสียหาย'
                        : pingMode
                          ? 'โหมด Ping เรดาร์ — คลิกบนแผนที่มุมขวาบน'
                          : 'โหมดบุกโจมตี [A] — คลิกเป้าหมายหรือจุดบุกบนสนามรบ'}
            </span>
            {placementMode && (
              <button
                type="button"
                onClick={onRotatePlacement}
                className="nw-btn flex cursor-pointer items-center gap-1 rounded-xs px-2 py-0.5 text-xs text-cyan-300"
              >
                <RotateCw className="h-3.5 w-3.5" />
                หมุน [R]
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                if (placementMode) onStartPlacement(null);
                if (superweaponMode) onActivateSuperweapon();
                if (radarTargetMode) onTriggerSuperWeapon?.('radar');
                if (activeAbilityTargetId) onActivateAbility?.(null);
                if (repairMode) onToggleRepairMode();
                if (attackMoveMode) onToggleAttackMove();
                if (pingMode) setPingMode(false);
              }}
              className="flex cursor-pointer items-center gap-1 rounded-xs border border-rose-500/75 bg-rose-500/20 px-2 py-0.5 text-xs text-rose-200 hover:bg-rose-500/35"
            >
              <X className="h-3.5 w-3.5" />
              ยกเลิก
            </button>
          </div>
        )}
      </div>

      {/* ═══════════════════════════════════════════════════════════════════════ */}
      {/* 03A – WAR ALERTS & CRYSTAL INTEL (DOCKED CLEANLY LEFT OF RA2 SIDEBAR)   */}
      {/* ═══════════════════════════════════════════════════════════════════════ */}
      <div className="pointer-events-none absolute top-[60px] right-[406px] z-20 flex w-[280px] flex-col gap-1.5">
        {battleAlerts.slice(0, 3).map((alert) => {
          const hasCoords = alert.col !== undefined && alert.row !== undefined;
          const isDanger = alert.severity === 'danger';
          const isSuccess = alert.severity === 'success';
          const rowStyle = isDanger
            ? 'border-rose-500/85 bg-gradient-to-r from-[#3a0d16]/95 to-[#1b0810]/90 text-rose-100'
            : isSuccess
              ? 'border-emerald-400/75 bg-gradient-to-r from-[#0a2b1d]/95 to-[#071814]/90 text-emerald-100'
              : 'border-sky-400/75 bg-gradient-to-r from-[#0b2340]/95 to-[#071426]/90 text-sky-100';
          return (
            <button
              key={alert.id}
              type="button"
              onClick={() => {
                if (hasCoords) onNavigateTile(alert.col!, alert.row!);
                onDismissAlert(alert.id);
              }}
              title={hasCoords ? 'คลิกเพื่อเลื่อนกล้องไปยังตำแหน่งเหตุการณ์' : 'คลิกเพื่อปิดแจ้งเตือน'}
              className={`nw-hud-alert-row nw-anim-slide pointer-events-auto flex w-full cursor-pointer items-center gap-2.5 border px-3 py-2 text-left transition-transform hover:-translate-x-0.5 ${rowStyle} ${
                isDanger ? 'nw-anim-alert' : ''
              }`}
            >
              {isDanger ? (
                <AlertTriangle className="h-5 w-5 shrink-0 text-rose-400" />
              ) : isSuccess ? (
                <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
              ) : (
                <Info className="h-5 w-5 shrink-0 text-sky-300" />
              )}
              <div className="min-w-0 flex-1 leading-snug">
                <div className="truncate text-sm font-extrabold">{alert.title}</div>
                {alert.detail && (
                  <div className="truncate text-xs opacity-90">{alert.detail}</div>
                )}
              </div>
            </button>
          );
        })}

        {/* Hovered 3D Crystal Deposit Intel (when hovering mineral fields) */}
        {hoveredCrystalInfo && (
          <div className="nw-hud-bevel-frame pointer-events-none rounded-xs p-2.5 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-1 font-bold text-emerald-300">
                <Gem className="h-3.5 w-3.5" />
                แหล่งแร่คริสตัล
              </span>
              <span className="font-display font-bold text-emerald-300 tabular-nums">
                {hoveredCrystalInfo.remaining.toLocaleString()}
              </span>
            </div>
            <div className="mt-1 h-1.5 w-full overflow-hidden rounded-xs bg-black/60">
              <div
                className="h-full bg-gradient-to-r from-emerald-500 to-cyan-300"
                style={{ width: `${hoveredCrystalInfo.pct}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* ═══════════════════════════════════════════════════════════════════════ */}
      {/* 03B – RED ALERT 2 RIGHT COMMAND SIDEBAR: MINIMAP + ATTACHED BUILD BAY   */}
      {/* ═══════════════════════════════════════════════════════════════════════ */}
      <motion.aside
        initial={{ opacity: 0, x: 24 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.24, ease: SIDEBAR_EASE }}
        className="pointer-events-none absolute top-[58px] right-2.5 bottom-[224px] z-30 flex w-[388px] flex-col gap-1.5"
      >
        {/* Top of RA2 Sidebar: Beveled Tactical Minimap + 4 Vertical Rail Controls */}
        <section className="nw-hud-bevel-frame pointer-events-auto relative flex w-full shrink-0 items-stretch justify-between gap-1.5 overflow-hidden rounded-xs p-1.5">
          <FactionCornerSvg
            motif={factionTheme.techMotif}
            accentHex={factionTheme.accentHex}
            secondaryHex={factionTheme.secondaryHex}
            size="sm"
          />
          <div className="min-w-0 flex-1 overflow-hidden rounded-xs">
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

          {/* 4-Button Vertical Right Rail (+, Center Base/Ping, -, Layers/Zoom) */}
          <div className="flex shrink-0 flex-col justify-between gap-1">
            <button
              type="button"
              onClick={() =>
                setMinimapSize((s) => (s === 'sm' ? 'md' : 'lg'))
              }
              title="ขยายแผนที่เรดาร์"
              className="nw-btn flex h-8 w-8 cursor-pointer items-center justify-center rounded-xs text-sky-200 hover:text-white"
            >
              <Plus className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onFocusBase}
              onContextMenu={(e) => {
                e.preventDefault();
                setPingMode((v) => !v);
              }}
              title="กลับศูนย์บัญชาการ [H] (คลิกขวาเพื่อเปิดโหมด Ping)"
              className={`nw-btn flex h-8 w-8 cursor-pointer items-center justify-center rounded-xs ${
                pingMode ? 'border-amber-400 text-amber-300' : 'text-cyan-300 hover:text-white'
              }`}
            >
              {pingMode ? <Radio className="h-4 w-4" /> : <Crosshair className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={() =>
                setMinimapSize((s) => (s === 'lg' ? 'md' : 'sm'))
              }
              title="ย่อแผนที่เรดาร์"
              className="nw-btn flex h-8 w-8 cursor-pointer items-center justify-center rounded-xs text-sky-200 hover:text-white"
            >
              <Minus className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onToggleTacticalZoom}
              title="สลับมุมมอง Tactical Zoom / แผนที่ยุทธวิธี [Tab]"
              className={`nw-btn flex h-8 w-8 cursor-pointer items-center justify-center rounded-xs ${
                tacticalZoom
                  ? 'border-amber-400 bg-amber-400/20 text-amber-300'
                  : 'text-sky-200 hover:text-white'
              }`}
            >
              <Layers className="h-4 w-4" />
            </button>
          </div>
        </section>

        {/* Directly Attached Below Minimap (RA2 Style): Holographic Build Status + Quick 5-Tab Bar */}
        <div className="nw-hud-holo-card pointer-events-auto relative flex w-full shrink-0 items-center gap-2.5 overflow-hidden px-3 py-2">
          <FactionCornerSvg
            motif={factionTheme.techMotif}
            accentHex={factionTheme.accentHex}
            secondaryHex={factionTheme.secondaryHex}
            size="sm"
          />
          <button
            type="button"
            onClick={() => openDrawerToTab(holoProductionStatus.kind === 'tech' ? 'tech' : 'build')}
            title="คลิกเพื่อเปิด/พับแผงก่อสร้างแบบ Red Alert 2 [B]"
            className="relative h-14 w-16 shrink-0 cursor-pointer overflow-hidden rounded-xs border bg-[#041428]"
            style={{
              borderColor: factionTheme.accentHex,
              boxShadow: `0 0 12px ${factionTheme.accentHex}44`,
            }}
          >
            <div className="h-full w-full opacity-90 [filter:hue-rotate(15deg)_saturate(1.5)_contrast(1.15)]">
              <AnimatedBuildingVisual
                buildingId={holoProductionStatus.buildingId}
                variant="card"
                className="h-full w-full"
              />
            </div>
            <div className="nw-portrait-scanlines pointer-events-none absolute inset-0" />
          </button>

          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-1.5">
              <span className="truncate font-display text-sm font-extrabold text-white">
                {holoProductionStatus.title}
              </span>
              {holoProductionStatus.cancelJobId ? (
                <button
                  type="button"
                  onClick={() => onCancelProduction(holoProductionStatus.cancelJobId!)}
                  title="ยกเลิกคิวผลิต"
                  className="shrink-0 cursor-pointer rounded-xs border border-rose-400/70 bg-rose-600/25 px-2 py-0.5 text-xs font-extrabold text-rose-100 hover:bg-rose-600/45"
                >
                  ยกเลิก
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setDrawerOpen((v) => !v)}
                  className={`shrink-0 cursor-pointer rounded-xs border px-2 py-0.5 text-xs font-extrabold transition-colors ${
                    drawerOpen
                      ? 'nw-red-tab-active'
                      : 'border-cyan-400/65 bg-cyan-500/20 text-cyan-100 hover:bg-cyan-500/35'
                  }`}
                >
                  {drawerOpen ? 'พับแผง' : 'ก่อสร้าง [B]'}
                </button>
              )}
            </div>

            <div className="mt-0.5 flex items-center justify-between text-xs font-semibold text-sky-100">
              <span className="truncate">{holoProductionStatus.subtitle}</span>
              <span className="font-display text-xs font-black text-cyan-300 tabular-nums">
                {holoProductionStatus.pct}%
              </span>
            </div>

            <div className="mt-1 h-2 w-full overflow-hidden rounded-xs border border-cyan-400/45 bg-[#030c18]">
              <div
                className="relative h-full bg-gradient-to-r from-sky-500 via-cyan-400 to-sky-200 transition-all duration-200"
                style={{ width: `${Math.max(4, holoProductionStatus.pct)}%` }}
              >
                <div className="nw-progress-sweep absolute inset-y-0 w-10 bg-white/45" />
              </div>
            </div>

            <AnimatePresence initial={false}>
              {!drawerOpen && (
                <motion.div
                  key="collapsed-quick-tabs"
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.16, ease: SIDEBAR_EASE }}
                  className="mt-1.5 grid grid-cols-5 gap-1 text-xs font-extrabold"
                >
                  {(
                    [
                      ['build', 'ฐาน'],
                      ['infantry', 'ทหาร'],
                      ['units', 'ยาน'],
                      ['tech', 'วิจัย'],
                      ['nuclear', 'นิวเคลียร์'],
                    ] as const
                  ).map(([tabId, label]) => (
                    <button
                      key={tabId}
                      type="button"
                      onClick={() => openDrawerToTab(tabId)}
                      className={`cursor-pointer rounded-xs border py-0.5 text-center whitespace-nowrap transition-colors ${
                        tabId === 'nuclear' && nuclearReadyToFire
                          ? 'nw-anim-alert border-red-400 bg-red-900/75 text-red-100 hover:bg-red-700'
                          : 'border-sky-400/30 bg-[#071528]/90 text-sky-100 hover:border-red-400/75 hover:text-white'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Attached Red Alert 2 Construction / Infantry / Vehicle / Tech / Nuclear Sidebar */}
        <AnimatePresence initial={false}>
          {drawerOpen && (
            <motion.div
              key="ra2-production-drawer-shell"
              initial={{ opacity: 0, x: 24, scale: 0.985 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 20, scale: 0.985 }}
              transition={{ duration: 0.2, ease: SIDEBAR_EASE }}
              className="flex min-h-0 w-full flex-1 flex-col"
            >
              <BattleProductionDrawer
                dockedRa2
                activeTab={drawerTab}
                onChangeTab={setDrawerTab}
                onClose={() => setDrawerOpen(false)}
                snapshot={snapshot}
                placementMode={placementMode}
                repairMode={repairMode}
                superweaponMode={superweaponMode}
                nuclearReadyToFire={nuclearReadyToFire}
                canAffordNuclear={canAffordNuclear}
                errorFlashKey={errorFlashKey}
                onTriggerError={triggerErrorFlash}
                onHoverTip={setHoveredTip}
                onStartPlacement={onStartPlacement}
                onQueueUnit={onQueueUnit}
                onStartResearch={onStartResearch}
                onToggleRepairMode={onToggleRepairMode}
                onActivateSuperweapon={onActivateSuperweapon}
                onSetRallyPoint={onSetRallyPoint}
                onOpenUnitProfile={onOpenUnitProfile}
                onOpenTechTree={onOpenTechTree}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.aside>

      {/* ═══════════════════════════════════════════════════════════════════════ */}
      {/* CONTEXT TOOLTIP BESIDE RA2 SIDEBAR                                      */}
      {/* ═══════════════════════════════════════════════════════════════════════ */}

      <AnimatePresence>
        {hoveredTip && (
          <motion.div
            key={hoveredTip.title}
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 8 }}
            transition={{ duration: 0.15, ease: SIDEBAR_EASE }}
            className="nw-hud-bevel-frame pointer-events-none absolute right-[406px] bottom-[232px] z-30 w-[348px] rounded-xs p-3.5"
          >
          <div className="flex items-center justify-between gap-2">
            <span className="font-display text-base font-extrabold text-cyan-200">{hoveredTip.title}</span>
            {hoveredTip.hotkey && (
              <span className="rounded-xs border border-red-400/75 bg-red-600/30 px-2 py-0.5 font-display text-xs font-black text-white">
                {hoveredTip.hotkey}
              </span>
            )}
          </div>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-100">{hoveredTip.description}</p>
          {(hoveredTip.creditCost !== undefined ||
            hoveredTip.dataCoreCost !== undefined ||
            hoveredTip.quantumCoreCost !== undefined ||
            hoveredTip.crystalCost !== undefined ||
            hoveredTip.energyDelta !== undefined) && (
            <div className="mt-2 flex flex-wrap items-center gap-3 border-t border-sky-400/25 pt-2 font-display text-sm font-black tabular-nums">
              {hoveredTip.creditCost !== undefined && hoveredTip.creditCost > 0 && (
                <span className="text-amber-300">₵ {hoveredTip.creditCost}</span>
              )}
              {hoveredTip.dataCoreCost !== undefined && hoveredTip.dataCoreCost > 0 && (
                <span className="text-sky-300">DC {hoveredTip.dataCoreCost}</span>
              )}
              {hoveredTip.quantumCoreCost !== undefined && hoveredTip.quantumCoreCost > 0 && (
                <span className="text-fuchsia-300">QC {hoveredTip.quantumCoreCost}</span>
              )}
              {hoveredTip.crystalCost !== undefined && hoveredTip.crystalCost > 0 && (
                <span className="text-emerald-300">◈ {hoveredTip.crystalCost}</span>
              )}
              {hoveredTip.energyDelta !== undefined && hoveredTip.energyDelta !== 0 && (
                <span className={hoveredTip.energyDelta > 0 ? 'text-emerald-300' : 'text-rose-400'}>
                  ⚡ {hoveredTip.energyDelta > 0 ? `+${hoveredTip.energyDelta}` : hoveredTip.energyDelta}
                </span>
              )}
            </div>
          )}
          {hoveredTip.requirement && (
            <div className="mt-1.5 text-xs font-bold text-rose-300">
              {hoveredTip.requirement}
            </div>
          )}
            </motion.div>
          )}
      </AnimatePresence>

      {/* ═══════════════════════════════════════════════════════════════════════ */}
      {/* 05 – BOTTOM COMMAND DOCK:                                               */}
      {/*   BOTTOM-LEFT: COMMANDER PROFILE & ARMY STATUS                          */}
      {/*   BOTTOM-CENTER: CONTROL GROUPS (1-5+) & UNIT SELECTION 2×5 BAY         */}
      {/*   BOTTOM-RIGHT: 2×4 UNIT COMMANDS & COMMAND SKILLS MATRIX               */}
      {/* ═══════════════════════════════════════════════════════════════════════ */}
      <footer className="pointer-events-none absolute inset-x-0 bottom-0 z-30 flex items-end justify-between gap-2.5 px-2.5 pb-2">
        {/* ── BOTTOM-LEFT COLUMN: COLLAPSIBLE SKILLS DOCK (ABOVE 'ดูศัตรู') + COMMANDER/HOSTILE PROFILE ── */}
        <div className="pointer-events-none flex w-[446px] shrink-0 flex-col items-stretch gap-1.5">
          {/* Collapsible Active Skills & Super Weapons Dock (positioned directly above the ดูศัตรู button) */}
          {(() => {
            const allLeftSkills = [...factionSpecialAbilities, ...mapControlAbilities];
            const readySuperWeaponCount = snapshot.tacticalSuperWeapons
              ? Object.values(snapshot.tacticalSuperWeapons).filter((st) => st.state === 'ready')
                  .length
              : 0;
            const readySkillCount =
              readySuperWeaponCount +
              allLeftSkills.filter(
                (ab) => ab.unlocked && ab.cooldownRemaining <= 0.05 && ab.canAfford,
              ).length;
            const hasTargetingActive = Boolean(
              superweaponMode || radarTargetMode || activeAbilityTargetId,
            );

            return (
              <div className="pointer-events-auto flex w-full flex-col gap-1.5">
                <AnimatePresence initial={false}>
                  {skillsDockExpanded && (
                    <motion.div
                      key="left-skills-panel"
                      initial={{ opacity: 0, y: 12, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.98 }}
                      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                      className="flex flex-col gap-1.5"
                    >
                      {/* Tactical Super Weapons (NUCLEAR · NUCLEUS · RADAR) */}
                      {onTriggerSuperWeapon && snapshot.tacticalSuperWeapons && (
                        <TacticalSuperWeaponPanel
                          statuses={snapshot.tacticalSuperWeapons}
                          superweaponMode={superweaponMode}
                          radarTargetMode={radarTargetMode}
                          onTriggerSuperWeapon={onTriggerSuperWeapon}
                          align="left"
                          fullWidth
                        />
                      )}

                      {/* Faction Command Skills (F1–F2) & Map Control Skills (F3–F6) */}
                      {allLeftSkills.length > 0 && (
                        <div className="nw-hud-bevel-frame grid grid-cols-2 gap-1.5 rounded-xs p-2">
                          {allLeftSkills.map((ab, idx) => {
                            const spec = TACTICAL_ABILITY_MAP[ab.abilityId];
                            if (!spec) return null;
                            const isTargeting = activeAbilityTargetId === ab.abilityId;
                            const ready =
                              ab.unlocked && ab.cooldownRemaining <= 0.05 && ab.canAfford;
                            const isMapControl = spec.kind === 'map_control';
                            return (
                              <button
                                key={ab.abilityId}
                                type="button"
                                onClick={() => {
                                  if (!onActivateAbility) return;
                                  if (!ready) {
                                    triggerErrorFlash(`left_skill_${idx}`);
                                    return;
                                  }
                                  onActivateAbility(isTargeting ? null : ab.abilityId);
                                }}
                                onMouseEnter={() =>
                                  setHoveredTip({
                                    title: isMapControl
                                      ? `${spec.nameTh} (Lv.${ab.upgradeLevel})`
                                      : spec.nameTh,
                                    hotkey: spec.hotkey,
                                    description: spec.descriptionTh,
                                    quantumCoreCost: spec.quantumCoreCost,
                                    crystalCost: spec.nuclearCrystalCost,
                                    requirement: !ab.unlocked
                                      ? `ต้องสร้าง: ${BUILDING_TEMPLATES[spec.requiredBuilding].shortName}`
                                      : ab.cooldownRemaining > 0.05
                                        ? `คูลดาวน์ ${formatCooldownLongTh(ab.cooldownRemaining)}`
                                        : !ab.canAfford
                                          ? `ต้องการ ${spec.quantumCoreCost} Quantum Core`
                                          : undefined,
                                  })
                                }
                                onMouseLeave={() => setHoveredTip(null)}
                                className={`flex cursor-pointer items-center justify-between gap-1.5 rounded-xs border px-2 py-1.5 text-left transition-all ${
                                  isTargeting
                                    ? 'nw-red-tab-active border-amber-300 text-white'
                                    : ready
                                      ? 'border-cyan-400/75 bg-[#091c34]/95 text-cyan-100 hover:border-cyan-200 hover:bg-[#102b4d]'
                                      : 'border-slate-700/80 bg-[#060f1d]/85 text-slate-400 opacity-80'
                                } ${errorFlashKey === `left_skill_${idx}` ? 'nw-anim-error' : ''}`}
                              >
                                <div className="flex min-w-0 items-center gap-1.5">
                                  <Sparkles
                                    className={`h-3.5 w-3.5 shrink-0 ${
                                      isTargeting
                                        ? 'text-amber-300'
                                        : ready
                                          ? 'text-cyan-300'
                                          : 'text-slate-500'
                                    }`}
                                  />
                                  <span className="truncate text-xs font-extrabold">
                                    {spec.shortNameTh}
                                  </span>
                                </div>
                                <div className="flex shrink-0 items-center gap-1 font-mono text-[10px] font-bold tabular-nums">
                                  {ab.cooldownRemaining > 0.05 ? (
                                    <span className="text-amber-300">
                                      {formatCooldownCompact(ab.cooldownRemaining)}
                                    </span>
                                  ) : !ab.unlocked ? (
                                    <span className="text-slate-500">ล็อก</span>
                                  ) : (
                                    <span className="rounded-xs bg-slate-950/80 px-1 py-0.5 text-cyan-200">
                                      {spec.hotkey}
                                    </span>
                                  )}
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Always-visible Toggle Strip directly above the 'ดูศัตรู' button */}
                <div className="nw-hud-bevel-frame flex items-center justify-between gap-2 rounded-xs px-2.5 py-1">
                  <div className="flex min-w-0 items-center gap-2">
                    <Sparkles
                      className={`h-3.5 w-3.5 shrink-0 ${
                        hasTargetingActive
                          ? 'animate-pulse text-amber-300'
                          : readySkillCount > 0
                            ? 'text-cyan-300'
                            : 'text-slate-400'
                      }`}
                    />
                    <span className="truncate font-display text-xs font-black tracking-wide text-slate-100">
                      แผงสกิลยุทธวิธี
                    </span>
                    {readySkillCount > 0 && (
                      <span className="rounded-xs border border-emerald-400/60 bg-emerald-500/20 px-1.5 py-0.5 font-mono text-[10px] font-black text-emerald-200 tabular-nums">
                        พร้อม {readySkillCount}
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => setSkillsDockExpanded((v) => !v)}
                    title={skillsDockExpanded ? 'ซ่อนแผงสกิลใช้งาน' : 'แสดงแผงสกิลใช้งาน'}
                    className={`flex shrink-0 cursor-pointer items-center gap-1 rounded-xs border px-2 py-0.5 font-display text-xs font-extrabold transition-colors ${
                      skillsDockExpanded
                        ? 'border-sky-400/60 bg-[#0b1f38] text-sky-100 hover:border-cyan-300 hover:text-white'
                        : 'border-amber-400/75 bg-amber-500/20 text-amber-200 hover:bg-amber-500/35 hover:text-white'
                    }`}
                  >
                    {skillsDockExpanded ? (
                      <>
                        <ChevronDown className="h-3.5 w-3.5" />
                        ซ่อนสกิล
                      </>
                    ) : (
                      <>
                        <ChevronUp className="h-3.5 w-3.5" />
                        แสดงสกิล
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })()}

          {/* ── BOTTOM-LEFT: EXTRA-LARGE READABLE COMMANDER / HOSTILE PROFILE & ARMY STATUS ── */}
          <section
            className={`${
              portraitEntity.isHostile ? 'nw-hud-hostile-frame' : 'nw-hud-bevel-frame'
            } pointer-events-auto relative flex h-[288px] w-full shrink-0 flex-col justify-between overflow-hidden rounded-xs p-3.5 transition-colors`}
          >
          <FactionCornerSvg
            motif={portraitEntity.isHostile ? 'hostile' : factionTheme.techMotif}
            accentHex={portraitEntity.isHostile ? '#fb7185' : factionTheme.accentHex}
            secondaryHex={portraitEntity.isHostile ? '#ef4444' : factionTheme.secondaryHex}
            size="lg"
          />

          {/* Top Technological Signature Strip & Mode Header (Friendly Commander vs Hostile Intel Lock) */}
          <div className="relative z-20 flex flex-col gap-1">
            <div className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                <span
                  className="h-3 w-3 shrink-0 rotate-45 border border-white/80"
                  style={{
                    backgroundColor: portraitEntity.isHostile
                      ? portraitEntity.primaryHex
                      : factionTheme.accentHex,
                    boxShadow: `0 0 8px ${
                      portraitEntity.isHostile ? '#ef4444' : factionTheme.accentHex
                    }`,
                  }}
                />
                <span
                  className={`truncate font-display text-xs font-black tracking-wider uppercase ${
                    portraitEntity.isHostile ? 'text-rose-300' : ''
                  }`}
                  style={portraitEntity.isHostile ? undefined : { color: factionTheme.accentHex }}
                >
                  {portraitEntity.isHostile
                    ? `เป้าหมายศัตรู · ${portraitEntity.factionLabel}`
                    : `${factionTheme.codeTag} · ${portraitEntity.factionLabel}`}
                </span>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                {detectableEnemyTargets.length > 0 && (
                  <button
                    type="button"
                    onClick={() => handleCycleEnemyInspect(false)}
                    title="คลิกเพื่อสแกนและดูโปรไฟล์/สถานะศัตรู (หรือคลิกตรงยูนิตศัตรูบนแผนที่)"
                    className={`flex cursor-pointer items-center gap-1 rounded-xs border px-2 py-0.5 font-display text-xs font-extrabold transition-colors ${
                      portraitEntity.isHostile
                        ? 'border-rose-400 bg-rose-500/30 text-white hover:bg-rose-500/45'
                        : 'border-rose-400/65 bg-rose-950/75 text-rose-100 hover:border-rose-300 hover:bg-rose-500/35 hover:text-white'
                    }`}
                  >
                    <Radar className="h-3.5 w-3.5" />
                    {portraitEntity.isHostile ? 'ศัตรูถัดไป' : `ดูศัตรู (${detectableEnemyTargets.length})`}
                  </button>
                )}
                {portraitEntity.isHostile && (
                  <button
                    type="button"
                    onClick={onClearSelection}
                    title="กลับไปแสดงโปรไฟล์ผู้บัญชาการฝั่งเรา"
                    className="flex cursor-pointer items-center gap-0.5 rounded-xs border border-sky-400/65 bg-[#081b33] px-2 py-0.5 font-display text-xs font-extrabold text-sky-100 hover:border-cyan-300 hover:text-white"
                  >
                    <X className="h-3.5 w-3.5" />
                    ฝ่ายเรา
                  </button>
                )}
              </div>
            </div>

            <FactionTechStripSvg
              motif={portraitEntity.isHostile ? 'hostile' : factionTheme.techMotif}
              accentHex={portraitEntity.isHostile ? '#fb7185' : factionTheme.accentHex}
              secondaryHex={portraitEntity.isHostile ? '#ef4444' : factionTheme.secondaryHex}
            />
          </div>

          {/* Middle Section: Extra-Large 144×142 Armored Portrait + High-Readability Identity & Health */}
          <div className="relative z-20 flex items-stretch gap-3">
            <div
              className="relative h-[142px] w-[144px] shrink-0 overflow-hidden rounded-xs border-2 bg-[#040c18]"
              style={{
                borderColor: portraitEntity.isHostile ? '#fb7185' : factionTheme.accentHex,
                boxShadow: portraitEntity.isHostile
                  ? 'inset 0 0 18px rgba(239, 68, 68, 0.35)'
                  : `inset 0 0 18px ${factionTheme.accentHex}38`,
              }}
            >
              {portrait3dInspect && portraitEntity.unitClassId ? (
                <AnimatedUnitAction3D
                  unitClassId={portraitEntity.unitClassId}
                  primaryHex={portraitEntity.primaryHex}
                  actionMode={portraitEntity.hpRatio < 0.45 ? 'damaged' : 'idle'}
                  className="h-full w-full"
                />
              ) : (
                <StarCraftUnitPortrait
                  profile={portraitEntity.profile}
                  iconKey={portraitEntity.iconKey}
                  primaryHex={portraitEntity.primaryHex}
                  hpRatio={portraitEntity.hpRatio}
                  actionMode={portraitEntity.hpRatio < 0.45 ? 'damaged' : 'idle'}
                  size="hud"
                />
              )}
              {portraitEntity.unitClassId && (
                <button
                  type="button"
                  onClick={() => setPortrait3dInspect((v) => !v)}
                  title="สลับภาพพอร์เทรต / โมเดล 3D"
                  className="absolute top-1 right-1 z-20 flex cursor-pointer items-center gap-0.5 rounded-xs border border-white/50 bg-[#051224]/92 px-1.5 py-0.5 font-display text-[11px] font-bold text-white hover:bg-white/20"
                >
                  <Box className="h-3 w-3" />
                  {portrait3dInspect ? '2D' : '3D'}
                </button>
              )}
              {portraitEntity.isHostile && (
                <div className="pointer-events-none absolute right-0 bottom-0 left-0 bg-gradient-to-t from-rose-950/95 via-rose-900/75 to-transparent px-1.5 py-0.5 text-center font-display text-[11px] font-black tracking-wider text-rose-200">
                  HOSTILE LOCK
                </div>
              )}
            </div>

            {/* Identity, Live Status Readout & Circular Compass / Focus Button */}
            <div className="flex min-w-0 flex-1 flex-col justify-between gap-1.5">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="truncate font-display text-xl leading-tight font-black tracking-wide text-white">
                    {portraitEntity.title}
                  </div>
                  <div
                    className={`mt-0.5 truncate text-base font-bold ${
                      portraitEntity.isHostile ? 'text-rose-200' : 'text-sky-200'
                    }`}
                  >
                    {portraitEntity.subtitle}
                  </div>
                  <div className="mt-1 truncate text-sm font-bold text-slate-100">
                    สถานะ:{' '}
                    <span
                      className={
                        portraitEntity.isHostile ? 'text-amber-300' : 'text-emerald-300'
                      }
                    >
                      {portraitEntity.status}
                    </span>
                  </div>
                </div>

                {portraitEntity.isHostile ? (
                  <button
                    type="button"
                    onClick={() => onNavigateTile(portraitEntity.col, portraitEntity.row)}
                    title="เลื่อนกล้องไปยังตำแหน่งศัตรูนี้"
                    className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border-2 border-rose-400 bg-rose-950/90 text-rose-200 shadow-[0_0_14px_rgba(239,68,68,0.5)] transition-transform hover:scale-105 hover:border-rose-200 hover:text-white"
                  >
                    <Target className="h-5 w-5" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={cycleFormation}
                    title={`เปลี่ยนรูปขบวนทัพ (ปัจจุบัน: ${
                      FORMATION_LIST.find((f) => f.id === snapshot.activeFormation)?.labelTh ??
                      'มาตรฐาน'
                    })`}
                    className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border-2 bg-[#081c36] transition-transform hover:scale-105 hover:text-white"
                    style={{
                      borderColor: factionTheme.accentHex,
                      color: factionTheme.accentHex,
                      boxShadow: `0 0 12px ${factionTheme.accentHex}55`,
                    }}
                  >
                    <Compass className="h-5 w-5" />
                  </button>
                )}
              </div>

              {/* AAA Futuristic Military Health & Shield Bar Widget */}
              <AaaHealthBarWidget
                hp={portraitEntity.hpCur}
                maxHp={portraitEntity.hpMax}
                shield={portraitEntity.shieldCur}
                maxShield={portraitEntity.hasShield ? portraitEntity.shieldMax : 0}
                affiliation={portraitEntity.isHostile ? 'enemy' : 'player'}
                factionId={
                  portraitEntity.isHostile && inspectedEnemyTeam
                    ? inspectedEnemyTeam.factionId
                    : playerTeam.factionId
                }
                hpLabel={portraitEntity.isHostile ? 'พลังชีวิตศัตรู' : 'พลังชีวิต (HP)'}
                shieldLabel={
                  portraitEntity.kind === 'commander'
                    ? 'กำลังไฟฟ้า (MW)'
                    : portraitEntity.kind === 'building' ||
                        portraitEntity.kind === 'enemy_building'
                      ? 'ความสมบูรณ์ (%)'
                      : 'โล่พลังงาน (SHIELD)'
                }
                showShieldBar={portraitEntity.hasShield}
                size="md"
              />
            </div>
          </div>

          {/* Bottom Row: Large High-Contrast Army Force Breakdown / Hostile Quick Stats + Action Buttons */}
          <div className="relative z-20 flex items-center justify-between gap-2 border-t border-white/15 pt-2">
            {portraitEntity.isHostile ? (
              <div className="flex min-w-0 flex-1 items-center justify-between gap-2">
                <div className="flex items-center gap-3 font-mono text-sm text-rose-100 tabular-nums">
                  {inspectedEnemyUnit ? (
                    <>
                      <span>
                        เกราะ{' '}
                        <strong className="text-white">
                          {UNIT_TEMPLATES[inspectedEnemyUnit.classId].armor +
                            VETERANCY_TIERS[inspectedEnemyUnit.rank].armorBonus}
                        </strong>
                      </span>
                      <span>
                        โจมตี{' '}
                        <strong className="text-amber-300">
                          {Math.round(
                            UNIT_TEMPLATES[inspectedEnemyUnit.classId].damage *
                              VETERANCY_TIERS[inspectedEnemyUnit.rank].damageMultiplier,
                          )}
                        </strong>
                      </span>
                      <span>
                        สังหาร <strong className="text-rose-300">{inspectedEnemyUnit.kills}</strong>
                      </span>
                    </>
                  ) : inspectedEnemyBuilding ? (
                    <>
                      <span>
                        เกราะ{' '}
                        <strong className="text-white">
                          {BUILDING_TEMPLATES[inspectedEnemyBuilding.typeId].armor}
                        </strong>
                      </span>
                      <span>
                        โจมตี{' '}
                        <strong className="text-amber-300">
                          {BUILDING_TEMPLATES[inspectedEnemyBuilding.typeId].damage}
                        </strong>
                      </span>
                    </>
                  ) : null}
                </div>
                {portraitEntity.unitClassId && (
                  <button
                    type="button"
                    onClick={() => onOpenUnitProfile(portraitEntity.unitClassId)}
                    className="flex shrink-0 cursor-pointer items-center gap-1 rounded-xs border border-rose-400/75 bg-rose-500/25 px-2.5 py-1.5 font-display text-xs font-extrabold text-rose-100 hover:bg-rose-500/40"
                  >
                    <Eye className="h-4 w-4" />
                    ข้อมูลเต็ม [U]
                  </button>
                )}
              </div>
            ) : (
              <>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onSetStance(UnitStance.Defensive)}
                    title="สถานะป้องกัน (Defensive)"
                    className={`nw-btn flex h-8 w-8 cursor-pointer items-center justify-center rounded-xs ${
                      activeStance === UnitStance.Defensive
                        ? 'nw-red-tab-active'
                        : 'text-sky-200'
                    }`}
                  >
                    <Shield className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onSetStance(UnitStance.Aggressive)}
                    title="สถานะบุกโจมตี (Aggressive)"
                    className={`nw-btn flex h-8 w-8 cursor-pointer items-center justify-center rounded-xs ${
                      activeStance === UnitStance.Aggressive
                        ? 'nw-red-tab-active'
                        : 'text-sky-200'
                    }`}
                  >
                    <Crosshair className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={cycleFormation}
                    title="เปลี่ยนรูปขบวนทัพ"
                    className="nw-btn flex h-8 w-8 cursor-pointer items-center justify-center rounded-xs text-sky-200"
                  >
                    <Move className="h-4 w-4" />
                  </button>
                </div>

                {/* Live Army Force Breakdown (Extra Readable) */}
                <div className="flex items-center gap-3 font-mono text-sm font-bold text-slate-100 tabular-nums">
                  <span title="ทหารราบทั้งหมด">
                    ราบ <strong className="text-base text-white">{armyGroups.infantryCount}</strong>
                  </span>
                  <span title="ยานเกราะและรถถังทั้งหมด">
                    ยาน{' '}
                    <strong className="text-base" style={{ color: factionTheme.secondaryHex }}>
                      {armyGroups.vehicleCount}
                    </strong>
                  </span>
                  <span title="อากาศยานและโดรนทั้งหมด">
                    บิน{' '}
                    <strong className="text-base" style={{ color: factionTheme.accentHex }}>
                      {armyGroups.airCount}
                    </strong>
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenUnitProfile(portraitEntity.unitClassId)}
                  className="nw-btn shrink-0 cursor-pointer rounded-xs px-2.5 py-1.5 font-display text-xs font-extrabold text-white"
                  style={{ borderColor: factionTheme.accentHex }}
                >
                  โปรไฟล์ [U]
                </button>
              </>
            )}
          </div>
          </section>
        </div>

        {/* ── BOTTOM-CENTER: CONTROL GROUPS (1-5+) & 2×5 UNIT SELECTION BAY ── */}
        <section className="pointer-events-auto flex min-w-0 flex-1 max-w-[680px] flex-col">
          {/* Trapezoidal Glowing Control Group Tabs with Vivid Red Active Selection Bar! */}
          <div className="flex items-end justify-between gap-2 px-1">
            <div className="flex items-end gap-1.5">
              {[1, 2, 3, 4, 5].map((g) => {
                const count = playerUnits.filter((u) => u.controlGroup === g).length;
                const isSelectedGroup =
                  count > 0 && selectedUnits.length > 0 && selectedUnits[0].controlGroup === g;
                return (
                  <button
                    key={g}
                    type="button"
                    onClick={(e) => (e.ctrlKey ? onAssignGroup(g) : onRecallGroup(g))}
                    title={`กลุ่มควบคุม ${g} — คลิกเพื่อเรียก · Ctrl+คลิก เพื่อบันทึก`}
                    className={`nw-hud-group-tab flex h-8 min-w-[52px] cursor-pointer items-center justify-center gap-1 border-t border-x px-3 font-display text-base font-black tabular-nums ${
                      isSelectedGroup
                        ? 'nw-red-tab-active'
                        : count > 0
                          ? 'border-red-400/75 bg-[#2a0c14] text-rose-100 hover:bg-[#44121f]'
                          : 'border-sky-400/35 bg-[#081629]/90 text-slate-200 hover:border-red-400/70 hover:text-white'
                    }`}
                  >
                    <span>{g}</span>
                    {count > 0 && <span className="text-xs font-bold text-amber-200">({count})</span>}
                  </button>
                );
              })}
              {[6, 7, 8, 9].map((g) => {
                const count = playerUnits.filter((u) => u.controlGroup === g).length;
                if (count === 0) return null;
                return (
                  <button
                    key={g}
                    type="button"
                    onClick={(e) => (e.ctrlKey ? onAssignGroup(g) : onRecallGroup(g))}
                    title={`กลุ่มควบคุม ${g}`}
                    className="nw-hud-group-tab flex h-7 min-w-[34px] cursor-pointer items-center justify-center border-t border-x border-red-400/70 bg-[#2a0c14] px-2 font-display text-sm font-extrabold text-rose-100"
                  >
                    {g}
                  </button>
                );
              })}
            </div>

            {/* Readable Formation & Stance Strip — Vivid Red Active Selection */}
            <div className="mb-1 hidden items-center gap-1.5 lg:flex">
              {FORMATION_LIST.map((fm) => (
                <button
                  key={fm.id}
                  type="button"
                  onClick={() => onSetFormation(fm.id)}
                  title={`${fm.labelTh} — ${fm.bonusTh}`}
                  className={`cursor-pointer rounded-xs border px-2 py-1 text-xs font-extrabold transition-colors ${
                    snapshot.activeFormation === fm.id
                      ? 'nw-red-tab-active'
                      : 'border-sky-400/30 bg-[#071426]/90 text-slate-200 hover:border-red-400/70 hover:text-white'
                  }`}
                >
                  {fm.shortLabelTh}
                </button>
              ))}
              {selectedUnits.length > 0 && (
                <button
                  type="button"
                  onClick={onClearSelection}
                  className="ml-1 cursor-pointer rounded-xs border border-red-400/65 bg-red-950/75 px-2.5 py-1 text-xs font-extrabold text-rose-100 hover:bg-red-700 hover:text-white"
                >
                  ยกเลิกเลือก
                </button>
              )}
            </div>
          </div>

          {/* Vivid Red Top Selection Indicator Bar over Unit Selection Bay */}
          <div className="nw-red-select-bar flex items-center justify-between px-3 py-0.5 text-xs font-black">
            <span>
              {isInspectingHostile
                ? 'กำลังตรวจสอบเป้าหมายศัตรู'
                : selectedUnits.length > 0
                  ? `แถบเลือกกองกำลัง (${selectedUnits.length} ยูนิต)`
                  : selectedBuilding
                    ? `อาคารที่เลือก: ${BUILDING_TEMPLATES[selectedBuilding.typeId].shortName}`
                    : `ภาพรวมกองกำลังทั้งหมด (${playerUnits.length} ยูนิต)`}
            </span>
            <span className="font-mono text-[11px] opacity-95">
              กด 1–5 เลือกกลุ่ม · Ctrl+1–5 บันทึกกลุ่ม
            </span>
          </div>

          {/* Main Enlarged 2×5 Unit Selection / Army Bay / Single Unit / Building / Inspected Enemy Intel */}
          <div
            className={`${
              isInspectingHostile ? 'nw-hud-hostile-frame' : 'nw-hud-bevel-frame'
            } relative flex h-[178px] flex-col justify-between overflow-hidden rounded-xs p-2.5`}
          >
            <FactionCornerSvg
              motif={isInspectingHostile ? 'hostile' : factionTheme.techMotif}
              accentHex={isInspectingHostile ? '#fb7185' : factionTheme.accentHex}
              secondaryHex={isInspectingHostile ? '#ef4444' : factionTheme.secondaryHex}
              size="sm"
            />
            {inspectedEnemyUnit && inspectedEnemyTeam && inspectedEnemyFaction ? (
              (() => {
                const u = inspectedEnemyUnit;
                const tpl = UNIT_TEMPLATES[u.classId];
                const hpPct = Math.max(0, Math.min(100, (u.hp / Math.max(1, u.maxHp)) * 100));
                const vet = VETERANCY_TIERS[u.rank];
                const coverSpec = COVER_SPECS[u.cover];
                const statusEffects: Array<{ label: string; tone: string }> = [];
                if (u.empDebuffRemaining > 0) {
                  statusEffects.push({
                    label: `EMP ชะงัก (${Math.ceil(u.empDebuffRemaining)}s)`,
                    tone: 'border-cyan-400/75 bg-cyan-500/20 text-cyan-200',
                  });
                }
                if (tpl.canCloak) {
                  statusEffects.push({
                    label: 'พรางตัวเรดาร์',
                    tone: 'border-purple-400/75 bg-purple-500/20 text-purple-200',
                  });
                }
                if (hpPct < 40) {
                  statusEffects.push({
                    label: 'เสียหายหนัก',
                    tone: 'border-rose-400/80 bg-rose-500/25 text-rose-200',
                  });
                }
                statusEffects.push({
                  label: `คำสั่ง: ${u.status}`,
                  tone: 'border-amber-400/60 bg-amber-500/15 text-amber-200',
                });

                return (
                  <div className="relative z-20 flex h-full flex-col justify-between gap-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2">
                        <span
                          className="h-3 w-3 shrink-0 rotate-45 border border-white/80"
                          style={{ backgroundColor: inspectedEnemyTeam.colorHex }}
                        />
                        <span className="truncate font-display text-base font-black text-white">
                          {tpl.rosterCode ? `${tpl.rosterCode} · ` : ''}
                          {tpl.name}
                        </span>
                        <span className="shrink-0 rounded-xs border border-rose-400/70 bg-rose-500/25 px-1.5 py-0.5 font-display text-[10px] font-bold text-rose-200">
                          ศัตรู · {inspectedEnemyFaction.name}
                        </span>
                        <span className="shrink-0 text-xs font-bold" style={{ color: vet.colorHex }}>
                          {vet.badgeGlyph} {vet.labelTh} ({u.kills})
                        </span>
                        <span
                          className="hidden shrink-0 text-xs font-bold xl:inline"
                          style={{ color: coverSpec.badgeColor }}
                        >
                          {coverSpec.shortLabelTh}
                        </span>
                      </div>

                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onNavigateTile(u.col, u.row)}
                          className="flex cursor-pointer items-center gap-1 rounded-xs border border-rose-400/70 bg-rose-500/20 px-2 py-0.5 text-xs font-bold text-rose-100 hover:bg-rose-500/35"
                        >
                          <Target className="h-3.5 w-3.5" />
                          โฟกัส
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenUnitProfile(u.classId)}
                          className="flex cursor-pointer items-center gap-1 rounded-xs border border-amber-400/60 bg-amber-500/15 px-2 py-0.5 text-xs font-bold text-amber-200 hover:bg-amber-500/30"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          โปรไฟล์
                        </button>
                      </div>
                    </div>

                    {/* Enemy AAA Health & Shield Bars + Live Combat Status Badges */}
                    <div className="grid grid-cols-12 items-center gap-2 text-[11px]">
                      <div className="col-span-7">
                        <AaaHealthBarWidget
                          hp={u.hp}
                          maxHp={u.maxHp}
                          shield={u.shield}
                          maxShield={u.maxShield}
                          affiliation="enemy"
                          factionId={inspectedEnemyTeam.factionId}
                          hpLabel="พลังชีวิตศัตรู (HP)"
                          shieldLabel="โล่พลังงาน"
                          showShieldBar={u.maxShield > 0}
                          size="md"
                        />
                      </div>
                      <div className="col-span-5 flex flex-wrap items-center justify-end gap-1">
                        {statusEffects.slice(0, 3).map((st) => (
                          <span
                            key={st.label}
                            className={`rounded-xs border px-1.5 py-0.5 text-[10px] font-bold ${st.tone}`}
                          >
                            {st.label}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* 5-Column Hostile Combat Telemetry */}
                    <div className="grid grid-cols-5 gap-2 rounded-xs border border-rose-400/30 bg-[#1a070c]/90 px-2.5 py-1 text-center">
                      <div>
                        <div className="text-[10px] text-rose-300/80">เกราะ</div>
                        <div className="font-display text-sm font-bold text-white tabular-nums">
                          {tpl.armor + vet.armorBonus}
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] text-rose-300/80">โจมตี</div>
                        <div className="font-display text-sm font-bold text-amber-300 tabular-nums">
                          {Math.round(tpl.damage * vet.damageMultiplier)}
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] text-rose-300/80">ระยะยิง</div>
                        <div className="font-display text-sm font-bold text-sky-300 tabular-nums">
                          {tpl.attackRange}
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] text-rose-300/80">ความเร็ว</div>
                        <div className="font-display text-sm font-bold text-emerald-300 tabular-nums">
                          {tpl.speed.toFixed(1)}
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] text-rose-300/80">อาวุธ</div>
                        <div className="truncate text-xs font-bold text-rose-200">
                          {tpl.weaponType}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })()
            ) : inspectedEnemyBuilding && inspectedEnemyTeam && inspectedEnemyFaction ? (
              (() => {
                const b = inspectedEnemyBuilding;
                const tpl = BUILDING_TEMPLATES[b.typeId];
                return (
                  <div className="relative z-20 flex h-full flex-col justify-between gap-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span
                            className="h-3 w-3 shrink-0 rotate-45 border border-white/80"
                            style={{ backgroundColor: inspectedEnemyTeam.colorHex }}
                          />
                          <span className="truncate font-display text-base font-black text-white">
                            {tpl.name}
                          </span>
                          <span className="shrink-0 rounded-xs border border-rose-400/70 bg-rose-500/25 px-1.5 py-0.5 font-display text-[10px] font-bold text-rose-200">
                            สิ่งปลูกสร้างศัตรู · {inspectedEnemyFaction.name}
                          </span>
                        </div>
                        <div className="mt-0.5 truncate text-xs text-rose-100/85">
                          {tpl.description}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onNavigateTile(b.col, b.row)}
                        className="flex shrink-0 cursor-pointer items-center gap-1 rounded-xs border border-rose-400/70 bg-rose-500/20 px-2.5 py-1 text-xs font-bold text-rose-100 hover:bg-rose-500/35"
                      >
                        <Target className="h-3.5 w-3.5" />
                        โฟกัสตำแหน่ง
                      </button>
                    </div>

                    <AaaHealthBarWidget
                      hp={b.hp}
                      maxHp={b.maxHp}
                      affiliation="enemy"
                      factionId={inspectedEnemyTeam.factionId}
                      hpLabel={
                        b.isComplete
                          ? b.isRepairing
                            ? 'กำลังซ่อมแซมโครงสร้างศัตรู'
                            : 'ความทนทานโครงสร้างศัตรู'
                          : `กำลังก่อสร้าง (${Math.round(b.buildProgress * 100)}%)`
                      }
                      showShieldBar={false}
                      size="lg"
                    />

                    <div className="grid grid-cols-4 gap-2 rounded-xs border border-rose-400/30 bg-[#1a070c]/90 px-2.5 py-1 text-center">
                      <div>
                        <div className="text-[10px] text-rose-300/80">เกราะ</div>
                        <div className="font-display text-sm font-bold text-white tabular-nums">
                          {tpl.armor}
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] text-rose-300/80">พลังยิง</div>
                        <div className="font-display text-sm font-bold text-amber-300 tabular-nums">
                          {tpl.damage}
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] text-rose-300/80">ระยะป้องกัน</div>
                        <div className="font-display text-sm font-bold text-sky-300 tabular-nums">
                          {tpl.attackRange}
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] text-rose-300/80">ขนาดฐาน</div>
                        <div className="font-display text-sm font-bold text-rose-200 tabular-nums">
                          {tpl.widthTiles}×{tpl.heightTiles}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })()
            ) : selectedUnits.length === 1 ? (
              (() => {
                const u = selectedUnits[0];
                const tpl = UNIT_TEMPLATES[u.classId];
                const vet = VETERANCY_TIERS[u.rank];
                const coverSpec = COVER_SPECS[u.cover];
                const ammoPct =
                  u.maxAmmo > 0 ? Math.max(0, Math.min(100, (u.ammo / u.maxAmmo) * 100)) : 100;
                const fuelPct = Math.max(0, Math.min(100, (u.fuel / Math.max(1, u.maxFuel)) * 100));
                const nextKills = getNextVeterancyKills(u.rank);

                return (
                  <div className="flex h-full flex-col justify-between gap-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2">
                        <span className="truncate font-display text-base font-bold text-white">
                          {tpl.rosterCode ? `${tpl.rosterCode} · ` : ''}
                          {tpl.name}
                        </span>
                        <span
                          className="shrink-0 text-xs font-bold"
                          style={{ color: coverSpec.badgeColor }}
                        >
                          {coverSpec.shortLabelTh}
                        </span>
                        <span className="shrink-0 text-xs font-bold" style={{ color: vet.colorHex }}>
                          {vet.badgeGlyph} {vet.labelTh} ({u.kills}
                          {nextKills !== null ? `/${nextKills}` : ''})
                        </span>
                        {u.honorStatuses && u.honorStatuses.length > 0 && (
                          <span
                            className="hidden shrink-0 border px-1.5 py-0.5 font-mono text-[10px] font-bold xl:inline-block"
                            style={{
                              borderColor: `${UNIT_HONOR_STATUSES[u.honorStatuses[u.honorStatuses.length - 1]].badgeHex}80`,
                              color: UNIT_HONOR_STATUSES[u.honorStatuses[u.honorStatuses.length - 1]].badgeHex,
                            }}
                          >
                            {UNIT_HONOR_STATUSES[u.honorStatuses[u.honorStatuses.length - 1]].nameTh}
                          </span>
                        )}
                        {u.honorMedals && u.honorMedals.length > 0 && (
                          <div className="flex shrink-0 items-center gap-0.5">
                            {u.honorMedals.slice(0, 4).map((mid) => {
                              const medal = MILITARY_MEDAL_BY_ID[mid];
                              if (!medal) return null;
                              return (
                                <span key={mid} title={`${medal.nameTh} (${medal.specialAbilityTh})`}>
                                  <MilitaryMedalIcon2D medal={medal} size={20} />
                                </span>
                              );
                            })}
                          </div>
                        )}
                      </div>

                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={onResupplyUnits}
                          className="nw-btn flex cursor-pointer items-center gap-1 rounded-xs px-2 py-0.5 text-xs font-semibold text-amber-200"
                        >
                          <Package className="h-3.5 w-3.5" />
                          เสบียง
                        </button>
                        {u.hp < u.maxHp && tpl.category !== UnitCategory.Infantry && (
                          <button
                            type="button"
                            onClick={() => onRepairUnit(u.id)}
                            className="nw-btn flex cursor-pointer items-center gap-1 rounded-xs px-2 py-0.5 text-xs font-semibold text-emerald-300"
                          >
                            <Wrench className="h-3.5 w-3.5" />
                            ซ่อม
                          </button>
                        )}
                      </div>
                    </div>

                    {/* AAA Health/Shield Widget + Tactical Ammo & Fuel Bars */}
                    <div className="grid grid-cols-12 items-end gap-2 text-[11px]">
                      <div className="col-span-7">
                        <AaaHealthBarWidget
                          hp={u.hp}
                          maxHp={u.maxHp}
                          shield={u.shield}
                          maxShield={u.maxShield}
                          affiliation="player"
                          factionId={playerTeam.factionId}
                          hpLabel="พลังชีวิต (HP)"
                          shieldLabel="โล่พลังงาน"
                          showShieldBar={u.maxShield > 0}
                          size="md"
                        />
                      </div>
                      <div className="col-span-5 grid grid-cols-2 gap-1.5">
                        <div>
                          <div className="mb-0.5 flex justify-between">
                            <span className="text-slate-300">กระสุน</span>
                            <span className="font-display font-bold text-amber-300 tabular-nums">
                              {u.maxAmmo > 0 ? `${Math.ceil(u.ammo)}/${u.maxAmmo}` : '—'}
                            </span>
                          </div>
                          <div className="h-2 overflow-hidden rounded-xs border border-amber-400/35 bg-black/70">
                            <div className="h-full bg-gradient-to-r from-amber-500 to-yellow-300" style={{ width: `${ammoPct}%` }} />
                          </div>
                        </div>
                        <div>
                          <div className="mb-0.5 flex justify-between">
                            <span className="flex items-center gap-0.5 text-slate-300">
                              <Fuel className="h-3 w-3 text-emerald-300" />
                              น้ำมัน
                            </span>
                            <span className="font-display font-bold text-emerald-300 tabular-nums">
                              {Math.round(fuelPct)}%
                            </span>
                          </div>
                          <div className="h-2 overflow-hidden rounded-xs border border-emerald-400/35 bg-black/70">
                            <div className="h-full bg-gradient-to-r from-emerald-500 to-teal-300" style={{ width: `${fuelPct}%` }} />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* 5-Column Combat Telemetry */}
                    <div className="grid grid-cols-5 gap-2 rounded-xs border border-sky-400/20 bg-[#05101f] px-2.5 py-1 text-center">
                      <div>
                        <div className="text-[10px] text-slate-400">เกราะ</div>
                        <div className="font-display text-sm font-bold text-white tabular-nums">
                          {tpl.armor + vet.armorBonus}
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] text-slate-400">โจมตี</div>
                        <div className="font-display text-sm font-bold text-amber-300 tabular-nums">
                          {Math.round(tpl.damage * vet.damageMultiplier)}
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] text-slate-400">ระยะยิง</div>
                        <div className="font-display text-sm font-bold text-sky-300 tabular-nums">
                          {tpl.attackRange}
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] text-slate-400">ความเร็ว</div>
                        <div className="font-display text-sm font-bold text-emerald-300 tabular-nums">
                          {tpl.speed.toFixed(1)}
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] text-slate-400">อาวุธ</div>
                        <div className="truncate text-xs font-bold text-cyan-300">
                          {tpl.weaponType}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })()
            ) : selectedBuilding ? (
              (() => {
                const tpl = BUILDING_TEMPLATES[selectedBuilding.typeId];
                const isMapCtrl = isMapControlBuilding(selectedBuilding.typeId);
                const isRefinery = selectedBuilding.typeId === BuildingTypeId.CrystalRefinery;
                const isPowerReactor = selectedBuilding.typeId === BuildingTypeId.PowerReactor;
                const curLvl = selectedBuilding.upgradeLevel ?? 1;
                const nextTier =
                  isMapCtrl && curLvl < 3
                    ? MAP_CONTROL_UPGRADE_TIERS[(curLvl + 1) as 2 | 3]
                    : null;
                const curRefTier = isRefinery ? REFINERY_UPGRADE_TIERS[curLvl - 1] : null;
                const nextRefTier =
                  isRefinery && selectedBuilding.isComplete && curLvl < 3
                    ? REFINERY_UPGRADE_TIERS[curLvl]
                    : null;
                const factionReactorSpec = isPowerReactor
                  ? FACTION_REACTOR_IDENTITIES[selectedBuilding.factionId]
                  : null;
                const curReactorTier = isPowerReactor
                  ? POWER_REACTOR_UPGRADE_TIERS[curLvl - 1]
                  : null;
                const nextReactorTier =
                  isPowerReactor && selectedBuilding.isComplete && curLvl < 3
                    ? POWER_REACTOR_UPGRADE_TIERS[curLvl]
                    : null;

                return (
                  <div className="flex h-full flex-col justify-between gap-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="truncate font-display text-base font-bold text-white">
                          {tpl.isWall && selectedBuilding.isGate
                            ? 'ประตูอัตโนมัติ 3 ช่อง (Auto Gate)'
                            : isRefinery && curRefTier
                              ? `${tpl.name} · Lv.${curLvl}`
                              : isPowerReactor && factionReactorSpec
                                ? `${factionReactorSpec.nameTh} · Tier ${curLvl}`
                                : tpl.name}
                        </div>
                        <div className="truncate text-xs text-slate-300">
                          {isRefinery && curRefTier
                            ? curRefTier.summaryTh
                            : isPowerReactor && curReactorTier && factionReactorSpec
                              ? `${curReactorTier.effectSummaryTh} · ${factionReactorSpec.passiveBonusTh}`
                              : tpl.description}
                        </div>
                      </div>
                      <div className="flex shrink-0 flex-wrap items-center gap-1">
                        {tpl.isWall && selectedBuilding.isComplete && !selectedBuilding.isGate && (
                          <button
                            type="button"
                            onClick={() => onConvertWallToGate(selectedBuilding.id)}
                            className="nw-btn flex cursor-pointer items-center gap-1 rounded-xs border-cyan-400/60 px-2 py-1 text-xs font-bold text-cyan-200"
                          >
                            <DoorOpen className="h-3.5 w-3.5" />
                            แปลงเป็นประตู
                          </button>
                        )}
                        {tpl.isWall && selectedBuilding.isGate && (
                          <button
                            type="button"
                            onClick={() => onToggleWallGate(selectedBuilding.id)}
                            className="nw-btn flex cursor-pointer items-center gap-1 rounded-xs border-amber-400/60 px-2 py-1 text-xs font-bold text-amber-200"
                          >
                            {selectedBuilding.gateLocked ? (
                              <DoorOpen className="h-3.5 w-3.5" />
                            ) : (
                              <DoorClosed className="h-3.5 w-3.5" />
                            )}
                            {selectedBuilding.gateLocked ? 'ปลดล็อกประตู' : 'ล็อกประตู'}
                          </button>
                        )}
                        {nextRefTier && onUpgradeRefineryBuilding && (
                          <button
                            type="button"
                            onClick={() => onUpgradeRefineryBuilding(selectedBuilding.id)}
                            title={nextRefTier.summaryTh}
                            className="nw-btn flex cursor-pointer items-center gap-1 rounded-xs border-emerald-400/70 bg-emerald-950/45 px-2.5 py-1 text-xs font-bold whitespace-nowrap text-emerald-200 hover:border-emerald-300 hover:text-white"
                          >
                            <ArrowUpCircle className="h-3.5 w-3.5" />
                            อัปเกรด Lv.{nextRefTier.level} ({nextRefTier.creditCost} CR)
                          </button>
                        )}
                        {nextReactorTier && onUpgradePowerReactorBuilding && (
                          <button
                            type="button"
                            onClick={() => onUpgradePowerReactorBuilding(selectedBuilding.id)}
                            title={nextReactorTier.effectSummaryTh}
                            className="nw-btn flex cursor-pointer items-center gap-1 rounded-xs border-amber-400/70 bg-amber-950/45 px-2.5 py-1 text-xs font-bold whitespace-nowrap text-amber-200 hover:border-amber-300 hover:text-white"
                          >
                            <ArrowUpCircle className="h-3.5 w-3.5" />
                            อัปเกรด Tier {nextReactorTier.level} ({nextReactorTier.creditCost} CR / {nextReactorTier.crystalCost} แร่)
                          </button>
                        )}
                        {nextTier && onUpgradeMapControlBuilding && (
                          <button
                            type="button"
                            onClick={() => onUpgradeMapControlBuilding(selectedBuilding.id)}
                            className="nw-btn flex cursor-pointer items-center gap-1 rounded-xs border-sky-400/60 px-2 py-1 text-xs font-bold text-sky-200"
                          >
                            <ArrowUpCircle className="h-3.5 w-3.5" />
                            อัปเกรด Lv.{curLvl + 1} ({nextTier.dataCoreCost} DC)
                          </button>
                        )}
                        {selectedBuilding.hp < selectedBuilding.maxHp && (
                          <button
                            type="button"
                            onClick={() => onRepairBuilding(selectedBuilding.id)}
                            className="nw-btn flex cursor-pointer items-center gap-1 rounded-xs px-2 py-1 text-xs font-bold text-emerald-300"
                          >
                            <Wrench className="h-3.5 w-3.5" />
                            ซ่อม
                          </button>
                        )}
                        {selectedBuilding.typeId !== BuildingTypeId.CommandCore && (
                          <button
                            type="button"
                            onClick={() => onSellBuilding(selectedBuilding.id)}
                            className="nw-btn flex cursor-pointer items-center gap-1 rounded-xs border-rose-500/50 px-2 py-1 text-xs font-bold text-rose-300"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            ขายคืน
                          </button>
                        )}
                      </div>
                    </div>

                    <AaaHealthBarWidget
                      hp={selectedBuilding.hp}
                      maxHp={selectedBuilding.maxHp}
                      affiliation="player"
                      factionId={playerTeam.factionId}
                      hpLabel={
                        selectedBuilding.isComplete
                          ? 'ความแข็งแกร่งโครงสร้าง'
                          : 'ความคืบหน้าการก่อสร้าง'
                      }
                      showShieldBar={false}
                      size="lg"
                    />
                  </div>
                );
              })()
            ) : (
              /* 2×5 TACTICAL UNIT SELECTION & ARMY ROSTER GRID (EXACT MOCKUP LAYOUT!) */
              <div className="grid h-full grid-cols-5 grid-rows-2 gap-1.5">
                {UNIT_BAY_10_SLOTS.map((slotIdx) => {
                  // Case A: Multi-unit selection (<= 10 individual units)
                  if (selectedUnits.length > 1 && !selectedUnitGroups) {
                    const u = selectedUnits[slotIdx];
                    if (!u) {
                      return (
                        <div
                          key={`empty-slot-${slotIdx}`}
                          className="rounded-xs border border-sky-400/15 bg-[#05101e]/60"
                        />
                      );
                    }
                    const hpRatio = Math.max(0, Math.min(1, u.hp / Math.max(1, u.maxHp)));
                    const hpPct = hpRatio * 100;
                    const hpColors = resolveHealthBarColors('player', hpRatio);
                    const shPct =
                      u.maxShield > 0
                        ? Math.max(0, Math.min(100, (u.shield / Math.max(1, u.maxShield)) * 100))
                        : 0;
                    return (
                      <button
                        key={u.id}
                        type="button"
                        onClick={() => onSelectSingleUnit(u.id)}
                        title={UNIT_TEMPLATES[u.classId].name}
                        className={`group relative flex cursor-pointer flex-col overflow-hidden rounded-xs border bg-[#07182e] p-0.5 hover:border-cyan-200 ${
                          hpColors.isCritical
                            ? 'nw-hp-critical-shell border-rose-500'
                            : 'border-cyan-400/65'
                        }`}
                      >
                        <NeonIconCanvas
                          iconKey={u.classId}
                          primaryHex={faction.primaryHex}
                          className="min-h-0 flex-1 w-full rounded-xs object-cover"
                        />
                        {u.maxShield > 0 && (
                          <div className="mt-0.5 h-1 w-full overflow-hidden rounded-[1px] bg-[#041326]">
                            <div
                              className="h-full"
                              style={{
                                width: `${shPct}%`,
                                background: 'linear-gradient(90deg, #38BDF8, #BAE6FD)',
                              }}
                            />
                          </div>
                        )}
                        <div className="mt-0.5 h-1.5 w-full overflow-hidden rounded-[1px] border border-white/15 bg-black/80">
                          <div
                            className="h-full transition-[width] duration-150"
                            style={{
                              width: `${hpPct}%`,
                              background: `linear-gradient(90deg, ${hpColors.fillStartHex}, ${hpColors.fillEndHex})`,
                              boxShadow: `0 0 6px ${hpColors.glowHex}`,
                            }}
                          />
                        </div>
                      </button>
                    );
                  }

                  // Case B: Large Multi-unit selection (>10 grouped by class) OR Active Army Overview (0 selected)
                  const groupList = selectedUnitGroups ?? armyGroups.groups;
                  const grp = groupList[slotIdx];
                  if (!grp) {
                    return (
                      <div
                        key={`empty-army-${slotIdx}`}
                        className="rounded-xs border border-sky-400/15 bg-[#05101e]/55"
                      />
                    );
                  }
                  const tpl = UNIT_TEMPLATES[grp.classId];
                  const avgHpRatio = Math.max(
                    0,
                    Math.min(1, grp.totalHp / Math.max(1, grp.totalMaxHp)),
                  );
                  const avgHpPct = avgHpRatio * 100;
                  const avgHpColors = resolveHealthBarColors('player', avgHpRatio);
                  const isHighlighted = selectedUnits.some((u) => u.classId === grp.classId);

                  return (
                    <button
                      key={grp.classId}
                      type="button"
                      onClick={() => {
                        if (onSelectUnitsByClass) {
                          onSelectUnitsByClass(grp.classId);
                        } else if ('firstId' in grp) {
                          onSelectSingleUnit(grp.firstId);
                        } else if ('unitIds' in grp && grp.unitIds[0]) {
                          onSelectSingleUnit(grp.unitIds[0]);
                        }
                      }}
                      title={`${tpl.name} (${grp.count} ยูนิต) — คลิกเพื่อเลือกกองกำลังทั้งหมดของประเภทนี้`}
                      className={`group relative flex cursor-pointer flex-col overflow-hidden rounded-xs border p-0.5 transition-colors ${
                        avgHpColors.isCritical
                          ? 'nw-hp-critical-shell border-rose-500 bg-[#230910]'
                          : isHighlighted
                            ? 'nw-red-card-active'
                            : 'border-sky-400/45 bg-[#07172b] hover:border-red-400'
                      }`}
                    >
                      <div className="relative min-h-0 flex-1 w-full overflow-hidden rounded-xs">
                        <NeonIconCanvas
                          iconKey={grp.classId}
                          primaryHex={faction.primaryHex}
                          className="h-full w-full object-cover"
                        />
                        <span className="absolute right-1 bottom-0.5 rounded-[2px] bg-black/70 px-1 font-display text-sm leading-tight font-black text-white tabular-nums">
                          {grp.count}
                        </span>
                      </div>
                      <div className="mt-0.5 h-1.5 w-full overflow-hidden rounded-[1px] border border-white/15 bg-black/80">
                        <div
                          className="h-full transition-[width] duration-150"
                          style={{
                            width: `${avgHpPct}%`,
                            background: `linear-gradient(90deg, ${avgHpColors.fillStartHex}, ${avgHpColors.fillEndHex})`,
                            boxShadow: `0 0 6px ${avgHpColors.glowHex}`,
                          }}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* ── BOTTOM-RIGHT: 2×4 COMMANDS & COMMAND SKILLS MATRIX ── */}
        <section className="pointer-events-auto flex shrink-0 flex-col items-end">
          {/* 2×4 Enlarged Metallic Command & Command Skills Card (High-Legibility + Vivid Red Active States) */}
          <div className="nw-hud-bevel-frame relative grid h-[212px] w-[388px] grid-cols-4 grid-rows-2 gap-2 overflow-hidden rounded-xs p-2.5">
            <FactionCornerSvg
              motif={factionTheme.techMotif}
              accentHex={factionTheme.accentHex}
              secondaryHex={factionTheme.secondaryHex}
              size="md"
            />
            <div className="pointer-events-none absolute inset-x-3 top-0 z-10">
              <FactionTechStripSvg
                motif={factionTheme.techMotif}
                accentHex={factionTheme.accentHex}
                secondaryHex={factionTheme.secondaryHex}
              />
            </div>
            {/* 1. MOVE / RALLY */}
            <button
              type="button"
              onClick={selectedUnits.length > 0 ? onPatrolUnits : onSetRallyPoint}
              onMouseEnter={() =>
                setHoveredTip({
                  title: selectedUnits.length > 0 ? 'เคลื่อนที่ / ลาดตระเวน' : 'ตั้งจุดรวมพล',
                  hotkey: 'M',
                  description:
                    selectedUnits.length > 0
                      ? 'สั่งกองกำลังที่เลือกเคลื่อนที่และลาดตระเวนไปยังกึ่งกลางหน้าจอ'
                      : 'ตั้งจุดรวมพลของโรงงานผลิตยูนิตที่ตำแหน่งกึ่งกลางหน้าจอปัจจุบัน',
                })
              }
              onMouseLeave={() => setHoveredTip(null)}
              className="nw-hud-cmd-tile flex cursor-pointer flex-col items-center justify-center gap-1 rounded-xs text-sky-200 hover:text-white"
            >
              <Move className="h-7 w-7 drop-shadow-[0_0_8px_rgba(56,189,248,0.65)]" />
              <span className="text-xs font-extrabold text-sky-100">เคลื่อนที่</span>
            </button>

            {/* 2. ATTACK-MOVE [A] */}
            <button
              type="button"
              onClick={onToggleAttackMove}
              onMouseEnter={() =>
                setHoveredTip({
                  title: 'บุกโจมตี (Attack-Move)',
                  hotkey: 'A',
                  description: 'คลิกพิกัดบนแผนที่เพื่อให้กองทัพเคลื่อนที่และโจมตีศัตรูทุกรายที่พบ',
                })
              }
              onMouseLeave={() => setHoveredTip(null)}
              className={`nw-hud-cmd-tile flex cursor-pointer flex-col items-center justify-center gap-1 rounded-xs ${
                attackMoveMode
                  ? 'nw-red-tab-active'
                  : 'text-sky-200 hover:text-white'
              }`}
            >
              <Crosshair className="h-7 w-7 drop-shadow-[0_0_8px_rgba(56,189,248,0.65)]" />
              <span className="text-xs font-extrabold">บุกโจมตี</span>
            </button>

            {/* 3. STOP [S] */}
            <button
              type="button"
              onClick={onStopUnits}
              onMouseEnter={() =>
                setHoveredTip({
                  title: 'หยุดปฏิบัติการ (Stop)',
                  hotkey: 'S',
                  description: 'หยุดการเคลื่อนที่และยกเลิกคำสั่งปัจจุบันของยูนิตที่เลือกทั้งหมด',
                })
              }
              onMouseLeave={() => setHoveredTip(null)}
              className="nw-hud-cmd-tile flex cursor-pointer flex-col items-center justify-center gap-1 rounded-xs text-sky-200 hover:text-white"
            >
              <Ban className="h-7 w-7 drop-shadow-[0_0_8px_rgba(56,189,248,0.65)]" />
              <span className="text-xs font-extrabold text-sky-100">หยุด</span>
            </button>

            {/* 4. HOLD POSITION [H] */}
            <button
              type="button"
              onClick={onHoldPosition}
              onMouseEnter={() =>
                setHoveredTip({
                  title: 'ตรึงกำลังป้องกัน (Hold Position)',
                  hotkey: 'H',
                  description: 'สั่งกองกำลังยืนหยัดป้องกันตำแหน่งปัจจุบันโดยไม่ไล่ตามศัตรู',
                })
              }
              onMouseLeave={() => setHoveredTip(null)}
              className="nw-hud-cmd-tile flex cursor-pointer flex-col items-center justify-center gap-1 rounded-xs text-sky-200 hover:text-white"
            >
              <Shield className="h-7 w-7 drop-shadow-[0_0_8px_rgba(56,189,248,0.65)]" />
              <span className="text-xs font-extrabold text-sky-100">ตรึงกำลัง</span>
            </button>

            {/* 5. BUILD & PRODUCTION MENU [B] */}
            <button
              type="button"
              onClick={() => openDrawerToTab('build')}
              onMouseEnter={() =>
                setHoveredTip({
                  title: 'ก่อสร้างอาคารและผลิตกองทัพ',
                  hotkey: 'B',
                  description: 'เปิดแผงก่อสร้างฐานทัพขนาดใหญ่ ผลิตทหารราบ 60 หน่วย ยานเกราะ/อากาศยาน วิจัย และนิวเคลียร์',
                })
              }
              onMouseLeave={() => setHoveredTip(null)}
              className={`nw-hud-cmd-tile flex cursor-pointer flex-col items-center justify-center gap-1 rounded-xs ${
                (drawerOpen && drawerTab !== 'nuclear') || placementMode
                  ? 'nw-red-tab-active'
                  : 'text-sky-200 hover:text-white'
              }`}
            >
              <Hammer className="h-7 w-7 drop-shadow-[0_0_8px_rgba(56,189,248,0.65)]" />
              <span className="text-xs font-extrabold">ก่อสร้าง</span>
            </button>

            {/* 6. COMMAND SKILL 1 [F1] */}
            {(() => {
              const ab = factionSpecialAbilities[0];
              const spec = ab ? TACTICAL_ABILITY_MAP[ab.abilityId] : null;
              const isTargeting = Boolean(ab && activeAbilityTargetId === ab.abilityId);
              const ready = Boolean(ab && ab.unlocked && ab.cooldownRemaining <= 0.05 && ab.canAfford);
              return (
                <button
                  type="button"
                  onClick={() => {
                    if (!ab || !onActivateAbility) {
                      openDrawerToTab('units');
                      return;
                    }
                    if (!ready) {
                      triggerErrorFlash('skill_1');
                      return;
                    }
                    onActivateAbility(isTargeting ? null : ab.abilityId);
                  }}
                  onMouseEnter={() =>
                    setHoveredTip(
                      spec && ab
                        ? {
                            title: spec.nameTh,
                            hotkey: spec.hotkey,
                            description: spec.descriptionTh,
                            quantumCoreCost: spec.quantumCoreCost,
                            crystalCost: spec.nuclearCrystalCost,
                            requirement: !ab.unlocked
                              ? `ต้องสร้าง: ${BUILDING_TEMPLATES[spec.requiredBuilding].shortName}`
                              : ab.cooldownRemaining > 0.05
                                ? `คูลดาวน์ ${formatCooldownLongTh(ab.cooldownRemaining)}`
                                : !ab.canAfford
                                  ? `ต้องการ ${spec.quantumCoreCost} Quantum Core`
                                  : undefined,
                          }
                        : {
                            title: 'กำลังเสริมยุทธวิธี',
                            description: 'เปิดแผงผลิตกองกำลังอากาศยานและยานเกราะ',
                          },
                    )
                  }
                  onMouseLeave={() => setHoveredTip(null)}
                  className={`nw-hud-cmd-tile relative flex cursor-pointer flex-col items-center justify-center gap-1 rounded-xs ${
                    isTargeting
                      ? 'nw-red-tab-active'
                      : ready
                        ? 'border-cyan-300 text-cyan-100'
                        : 'text-sky-200/75 opacity-80'
                  } ${errorFlashKey === 'skill_1' ? 'nw-anim-error' : ''}`}
                >
                  <Plane className="h-7 w-7 drop-shadow-[0_0_8px_rgba(56,189,248,0.65)]" />
                  <span className="max-w-full truncate px-1 text-xs font-extrabold tabular-nums">
                    {ab && ab.cooldownRemaining > 0.05
                      ? formatCooldownCompact(ab.cooldownRemaining)
                      : spec?.shortNameTh ?? 'สกิล 1'}
                  </span>
                </button>
              );
            })()}

            {/* 7. COMMAND SKILL 2 [F2] — FIERY TACTICAL STRIKE */}
            {(() => {
              const ab = factionSpecialAbilities[1];
              const spec = ab ? TACTICAL_ABILITY_MAP[ab.abilityId] : null;
              const isTargeting = Boolean(ab && activeAbilityTargetId === ab.abilityId);
              const ready = Boolean(ab && ab.unlocked && ab.cooldownRemaining <= 0.05 && ab.canAfford);
              return (
                <button
                  type="button"
                  onClick={() => {
                    if (!ab || !onActivateAbility) {
                      onToggleRepairMode();
                      return;
                    }
                    if (!ready) {
                      triggerErrorFlash('skill_2');
                      return;
                    }
                    onActivateAbility(isTargeting ? null : ab.abilityId);
                  }}
                  onMouseEnter={() =>
                    setHoveredTip(
                      spec && ab
                        ? {
                            title: spec.nameTh,
                            hotkey: spec.hotkey,
                            description: spec.descriptionTh,
                            quantumCoreCost: spec.quantumCoreCost,
                            crystalCost: spec.nuclearCrystalCost,
                            requirement: !ab.unlocked
                              ? `ต้องสร้าง: ${BUILDING_TEMPLATES[spec.requiredBuilding].shortName}`
                              : ab.cooldownRemaining > 0.05
                                ? `คูลดาวน์ ${formatCooldownLongTh(ab.cooldownRemaining)}`
                                : !ab.canAfford
                                  ? `ต้องการ ${spec.quantumCoreCost} Quantum Core`
                                  : undefined,
                          }
                        : {
                            title: 'ซ่อมแซมภาคสนาม',
                            hotkey: 'R',
                            description: 'ซ่อมแซมอาคารหรือยานเกราะที่เสียหาย',
                          },
                    )
                  }
                  onMouseLeave={() => setHoveredTip(null)}
                  className={`nw-hud-cmd-tile-fire relative flex cursor-pointer flex-col items-center justify-center gap-1 rounded-xs ${
                    isTargeting
                      ? 'nw-red-tab-active'
                      : ready
                        ? 'text-amber-100'
                        : 'opacity-75 text-orange-200/80'
                  } ${errorFlashKey === 'skill_2' ? 'nw-anim-error' : ''}`}
                >
                  <Swords className="h-7 w-7 text-amber-300 drop-shadow-[0_0_10px_rgba(251,146,60,0.85)]" />
                  <span className="max-w-full truncate px-1 text-xs font-extrabold text-amber-100 tabular-nums">
                    {ab && ab.cooldownRemaining > 0.05
                      ? formatCooldownCompact(ab.cooldownRemaining)
                      : spec?.shortNameTh ?? 'สกิล 2'}
                  </span>
                </button>
              );
            })()}

            {/* 8. NUCLEAR SUPERWEAPON TAB & LAUNCH [I] */}
            <button
              type="button"
              onClick={() => {
                if (nuclearReadyToFire) {
                  onActivateSuperweapon();
                  return;
                }
                openDrawerToTab('nuclear');
              }}
              onMouseEnter={() =>
                setHoveredTip({
                  title: `แท็บนิวเคลียร์ · ${nuclearSpec.nameTh}`,
                  hotkey: 'I',
                  description: `${nuclearSpec.descriptionTh} (ชาร์จ ${Math.round(snapshot.superweaponCharge * 100)}% — คลิกเพื่อเปิดแท็บควบคุมนิวเคลียร์หรือยิงทันทีเมื่อพร้อม)`,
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
              className={`nw-hud-cmd-tile-fire relative flex cursor-pointer flex-col items-center justify-center gap-1 rounded-xs ${
                superweaponMode || (drawerOpen && drawerTab === 'nuclear')
                  ? 'nw-red-tab-active ring-2 ring-amber-300'
                  : nuclearReadyToFire
                    ? 'nw-red-tab-active nw-anim-alert'
                    : 'opacity-85'
              } ${errorFlashKey === 'nuke_btn' ? 'nw-anim-error' : ''}`}
            >
              <Radiation className="h-7 w-7 text-yellow-200 drop-shadow-[0_0_12px_rgba(253,224,71,0.95)]" />
              <span className="font-display text-xs font-black text-white tabular-nums">
                นิวเคลียร์ {Math.round(snapshot.superweaponCharge * 100)}%
              </span>
            </button>
          </div>
        </section>
      </footer>
    </div>
    </MotionConfig>
  );
};
