import React, { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Cpu,
  Crosshair,
  Factory,
  Flag,
  Flame,
  FlaskConical,
  Radiation,
  Shield,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import {
  BUILDABLE_BUILDING_ORDER,
  BUILDING_TEMPLATES,
  BuildingCategory,
  BuildingTypeId,
} from '../game/data/buildingTemplates';
import { FACTIONS } from '../game/data/factions';
import {
  INFANTRY_DIVISIONS,
  INFANTRY_TIER_RULES,
  InfantryTier,
} from '../game/data/infantryRoster60';
import {
  FACTION_NUCLEAR_WEAPONS,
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
  FACTION_INFANTRY_60,
  FACTION_ROSTER_60,
  UNIT_TEMPLATES,
  UnitCategory,
  UnitClassId,
} from '../game/data/unitTemplates';
import { PLAYER_TEAM, SimulationSnapshot } from '../game/simulation/types';
import { AnimatedBuildingVisual } from './AnimatedBuildingVisual';
import { NeonIconCanvas } from './NeonIconCanvas';
import { TechGraphicCanvas } from './TechGraphicCanvas';

export type ProductionDrawerTab = 'build' | 'infantry' | 'units' | 'tech' | 'nuclear';

const TAB_ORDER: readonly ProductionDrawerTab[] = ['build', 'infantry', 'units', 'tech', 'nuclear'];
const UI_EASE = [0.16, 1, 0.3, 1] as const;

export interface ProductionTooltipPayload {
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

const CORE_3_SPECIAL_UNITS: UnitClassId[] = [
  UnitClassId.NeonHarvester,
  UnitClassId.StealthCommando,
  UnitClassId.OrbitalDreadnought,
];

interface BattleProductionDrawerProps {
  activeTab: ProductionDrawerTab;
  onChangeTab: (tab: ProductionDrawerTab) => void;
  onClose: () => void;
  snapshot: SimulationSnapshot;
  placementMode: BuildingTypeId | null;
  repairMode: boolean;
  superweaponMode?: boolean;
  nuclearReadyToFire: boolean;
  canAffordNuclear: boolean;
  errorFlashKey: string | null;
  onTriggerError: (key: string) => void;
  onHoverTip: (tip: ProductionTooltipPayload | null) => void;
  onStartPlacement: (typeId: BuildingTypeId | null) => void;
  onQueueUnit: (classId: UnitClassId) => boolean;
  onStartResearch: (upgradeId: TechUpgradeId) => boolean;
  onToggleRepairMode: () => void;
  onActivateSuperweapon: () => void;
  onSetRallyPoint: () => void;
  onOpenUnitProfile: (unitClassId?: UnitClassId) => void;
  onOpenTechTree?: () => void;
  /** When true, docks flush beneath the top-right Minimap like Red Alert 2's command sidebar */
  dockedRa2?: boolean;
}

export const BattleProductionDrawer: React.FC<BattleProductionDrawerProps> = ({
  activeTab,
  onChangeTab,
  onClose,
  snapshot,
  placementMode,
  repairMode,
  superweaponMode = false,
  nuclearReadyToFire,
  canAffordNuclear,
  errorFlashKey,
  onTriggerError,
  onHoverTip,
  onStartPlacement,
  onQueueUnit,
  onStartResearch,
  onToggleRepairMode,
  onActivateSuperweapon,
  onSetRallyPoint,
  onOpenUnitProfile,
  onOpenTechTree,
  dockedRa2 = false,
}) => {
  const [buildingCategoryFilter, setBuildingCategoryFilter] = useState<'all' | BuildingCategory>(
    'all',
  );
  const [unitDomainFilter, setUnitDomainFilter] = useState<'all' | 'vehicle' | 'air' | 'naval'>(
    'all',
  );
  const [techCategoryFilter, setTechCategoryFilter] = useState<'all' | TechCategoryId>('all');
  const [infantryTierFilter, setInfantryTierFilter] = useState<'all' | InfantryTier>('all');

  const prevTabRef = useRef<ProductionDrawerTab>(activeTab);
  const tabDirection = useMemo(() => {
    const prevIdx = TAB_ORDER.indexOf(prevTabRef.current);
    const nextIdx = TAB_ORDER.indexOf(activeTab);
    prevTabRef.current = activeTab;
    return nextIdx >= prevIdx ? 1 : -1;
  }, [activeTab]);

  const playerTeam = snapshot.teams[PLAYER_TEAM];
  const faction = FACTIONS[playerTeam.factionId];
  const nuclearSpec = FACTION_NUCLEAR_WEAPONS[playerTeam.factionId];
  const nuclearBuildingTpl = BUILDING_TEMPLATES[nuclearSpec.buildingTypeId];
  const econ = snapshot.economy;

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

  const hasNuclearBuildingBuilt = completedBuildingSet.has(nuclearSpec.buildingTypeId);
  const nuclearBuildingUnderConstruction = playerBuildings.some(
    (b) => b.typeId === nuclearSpec.buildingTypeId && !b.isComplete,
  );
  const nuclearBuildingReqsMet = nuclearBuildingTpl.requires.every((r) =>
    completedBuildingSet.has(r),
  );

  const queuedCountByClass = useMemo(() => {
    const mapCount = new Map<UnitClassId, number>();
    for (const job of snapshot.productionQueue) {
      mapCount.set(job.unitClassId, (mapCount.get(job.unitClassId) ?? 0) + 1);
    }
    return mapCount;
  }, [snapshot.productionQueue]);

  const unitRoster18 = useMemo(
    () => [...FACTION_ROSTER_60[playerTeam.factionId], ...CORE_3_SPECIAL_UNITS].slice(0, 18),
    [playerTeam.factionId],
  );

  const filteredUnitRoster = useMemo(() => {
    if (unitDomainFilter === 'all') return unitRoster18;
    return unitRoster18.filter((id) => {
      const tpl = UNIT_TEMPLATES[id];
      const isAir =
        Boolean(tpl.isAircraft) ||
        tpl.category === UnitCategory.Aircraft ||
        tpl.category === UnitCategory.Drone;
      const isNaval = Boolean(tpl.isNaval) || tpl.category === UnitCategory.Naval;
      if (unitDomainFilter === 'air') return isAir;
      if (unitDomainFilter === 'naval') return isNaval;
      return !isAir && !isNaval;
    });
  }, [unitRoster18, unitDomainFilter]);

  const infantryDivision = INFANTRY_DIVISIONS[playerTeam.factionId];
  const infantryRoster15 = useMemo(() => {
    const all15 = FACTION_INFANTRY_60[playerTeam.factionId];
    if (infantryTierFilter === 'all') return all15;
    return all15.filter((id) => UNIT_TEMPLATES[id].infantryTier === infantryTierFilter);
  }, [playerTeam.factionId, infantryTierFilter]);

  const specialOpsBuildings = useMemo(
    () =>
      BUILDABLE_BUILDING_ORDER.filter((bId) => {
        const tpl = BUILDING_TEMPLATES[bId];
        if (tpl.factionOnly && tpl.factionOnly !== playerTeam.factionId) return false;
        return tpl.category === 'special_ops' || isNuclearCommandBuilding(bId);
      }),
    [playerTeam.factionId],
  );

  const nuclearChargePct = Math.round(snapshot.superweaponCharge * 100);

  return (
    <section
      className={`nw-hud-bevel-frame pointer-events-auto flex flex-col overflow-hidden rounded-xs ${
        dockedRa2
          ? 'min-h-0 w-full flex-1'
          : 'max-h-[524px] w-[492px] max-w-[calc(100vw-24px)]'
      }`}
    >
      {/* Vivid Red Selection Header Strip */}
      <div className="nw-red-select-bar flex shrink-0 items-center justify-between px-3 py-1.5">
        <div className="min-w-0 flex-1 overflow-hidden">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={activeTab}
              initial={{ opacity: 0, x: tabDirection * 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: tabDirection * -8 }}
              transition={{ duration: 0.16, ease: UI_EASE }}
              className="block truncate font-display text-sm font-black tracking-wide text-white"
            >
              {activeTab === 'build'
                ? 'ก่อสร้างฐานทัพ (RA2 Sidebar)'
                : activeTab === 'infantry'
                  ? 'ค่ายฝึกทหารราบ 60 หน่วย'
                  : activeTab === 'units'
                    ? 'ยานเกราะ · อากาศยาน · กองเรือ'
                    : activeTab === 'tech'
                      ? `ศูนย์วิจัยเทคโนโลยี ${TECH_UPGRADE_LIST.length} สาย`
                      : `ศูนย์นิวเคลียร์ · ${nuclearSpec.nameTh}`}
            </motion.span>
          </AnimatePresence>
        </div>
        <button
          type="button"
          onClick={onClose}
          title="พับแผงก่อสร้าง [B]"
          className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-xs border border-white/45 bg-black/35 text-white transition-colors hover:bg-black/60"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Primary 5-Tab Navigation Bar (With Vivid Red Active Selection + Dedicated Nuclear Tab!) */}
      <div className="shrink-0 border-b border-red-500/45 bg-[#071222]/95 px-2.5 py-2">
        <div className="grid grid-cols-5 gap-1.5">
          {(
            [
              { id: 'build', label: 'สร้างฐาน', icon: Factory },
              { id: 'infantry', label: 'ทหารราบ', icon: Users },
              { id: 'units', label: 'ยาน/บิน', icon: Shield },
              { id: 'tech', label: 'วิจัย', icon: FlaskConical },
              { id: 'nuclear', label: 'นิวเคลียร์', icon: Radiation },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            const isActive = activeTab === t.id;
            const isNukeTab = t.id === 'nuclear';
            return (
              <motion.button
                key={t.id}
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => onChangeTab(t.id)}
                className={`relative flex min-h-[38px] cursor-pointer items-center justify-center gap-1 overflow-hidden rounded-xs border px-1.5 py-1.5 text-xs font-extrabold whitespace-nowrap transition-colors duration-150 ${
                  isActive
                    ? 'nw-red-tab-active'
                    : isNukeTab && nuclearReadyToFire
                      ? 'nw-anim-alert border-red-400 bg-red-950/75 text-red-100 hover:bg-red-800/80'
                      : 'border-sky-400/30 bg-[#0b192d] text-slate-200 hover:border-red-400/75 hover:text-white'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="ra2-drawer-active-tab-bar"
                    transition={{ duration: 0.18, ease: UI_EASE }}
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-amber-300 shadow-[0_0_8px_rgba(252,211,77,0.9)]"
                  />
                )}
                <Icon className="h-4 w-4 shrink-0" />
                <span>{t.label}</span>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Scrollable Body with Smooth Directional Slide-In & Fade Tab Transitions */}
      <div className="nw-scroll min-h-0 flex-1 overflow-y-auto overflow-x-hidden p-3">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, x: tabDirection * 14 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: tabDirection * -10 }}
            transition={{ duration: 0.17, ease: UI_EASE }}
          >
        {activeTab === 'build' ? (
          <div className="space-y-3">
            {/* Building Category Filters — Vivid Red Active Highlight */}
            <div className="grid grid-cols-4 gap-1.5">
              {(
                [
                  ['all', 'ทั้งหมด'],
                  ['core', 'ฐานหลัก'],
                  ['production', 'โรงงาน'],
                  ['defense', 'ป้อม/กำแพง'],
                  ['map_control', 'คุมแผนที่'],
                  ['special_ops', 'นิวเคลียร์'],
                  ['faction_research', 'วิจัยพิเศษ'],
                ] as const
              ).map(([cat, label]) => {
                const isCatActive = buildingCategoryFilter === cat;
                return (
                  <motion.button
                    key={cat}
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    onClick={() => setBuildingCategoryFilter(cat)}
                    className={`relative cursor-pointer overflow-hidden rounded-xs border py-1.5 text-xs font-extrabold whitespace-nowrap transition-colors duration-150 ${
                      isCatActive
                        ? 'nw-red-tab-active'
                        : 'border-sky-400/25 bg-[#081527] text-slate-200 hover:border-red-400/70 hover:text-white'
                    }`}
                  >
                    {isCatActive && (
                      <motion.span
                        layoutId="ra2-build-cat-indicator"
                        transition={{ duration: 0.16, ease: UI_EASE }}
                        className="pointer-events-none absolute inset-x-1 bottom-0 h-[2px] bg-amber-200/90"
                      />
                    )}
                    {label}
                  </motion.button>
                );
              })}
            </div>

            {/* Enlarged High-Readability Building Construction Grid with Smooth Tab Fade/Slide */}
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={`build-cat-${buildingCategoryFilter}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.16, ease: UI_EASE }}
                className="grid grid-cols-2 gap-2.5"
              >
              {BUILDABLE_BUILDING_ORDER.filter((bId) => {
                const tpl = BUILDING_TEMPLATES[bId];
                if (tpl.factionOnly && tpl.factionOnly !== playerTeam.factionId) return false;
                if (buildingCategoryFilter !== 'all' && tpl.category !== buildingCategoryFilter) {
                  return false;
                }
                return true;
              }).map((bId, idx) => {
                const tpl = BUILDING_TEMPLATES[bId];
                const hasReqs = tpl.requires.every((r) => completedBuildingSet.has(r));
                const canAfford = econ.credits >= tpl.creditCost;
                const alreadyUnique =
                  Boolean(tpl.isUnique) && playerBuildings.some((b) => b.typeId === bId);
                const active = placementMode === bId;
                const disabled = !hasReqs || alreadyUnique;
                const isNukeBld = isNuclearCommandBuilding(bId);
                const isMapBld = isMapControlBuilding(bId);

                return (
                  <motion.button
                    key={bId}
                    type="button"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.16,
                      delay: Math.min(idx * 0.015, 0.12),
                      ease: UI_EASE,
                    }}
                    onClick={() => {
                      if (disabled || !canAfford) {
                        onTriggerError(bId);
                        return;
                      }
                      onStartPlacement(active ? null : bId);
                    }}
                    onMouseEnter={() =>
                      onHoverTip({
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
                    onMouseLeave={() => onHoverTip(null)}
                    className={`nw-btn flex flex-col overflow-hidden rounded-xs p-1.5 text-left ${
                      active
                        ? 'nw-red-card-active'
                        : isNukeBld
                          ? disabled
                            ? 'cursor-not-allowed border-rose-500/35 opacity-50'
                            : 'cursor-pointer border-rose-400/75 hover:border-red-400'
                          : isMapBld
                            ? disabled
                              ? 'cursor-not-allowed border-amber-400/35 opacity-50'
                              : 'cursor-pointer border-amber-400/65 hover:border-red-400'
                            : disabled
                              ? 'cursor-not-allowed opacity-50'
                              : 'cursor-pointer hover:border-red-400'
                    } ${errorFlashKey === bId ? 'nw-anim-error' : ''}`}
                  >
                    <div className="relative h-[78px] w-full overflow-hidden rounded-xs border border-white/10">
                      <AnimatedBuildingVisual
                        buildingId={bId}
                        variant="card"
                        className="h-full w-full"
                      />
                      <span
                        className={`pointer-events-none absolute top-1 right-1 rounded-xs bg-[#05101e]/92 px-1.5 py-0.5 font-display text-xs leading-none font-extrabold tabular-nums ${
                          tpl.powerDelta > 0
                            ? 'text-emerald-300'
                            : tpl.powerDelta === 0
                              ? 'text-slate-300'
                              : 'text-sky-300'
                        }`}
                      >
                        ⚡{tpl.powerDelta > 0 ? `+${tpl.powerDelta}` : tpl.powerDelta}
                      </span>
                      {active && (
                        <span className="pointer-events-none absolute bottom-1 left-1 rounded-xs bg-red-600 px-1.5 py-0.5 font-display text-[11px] leading-none font-black text-white shadow">
                          กำลังวาง
                        </span>
                      )}
                    </div>
                    <div className="mt-1.5 flex w-full items-center justify-between gap-1.5 px-0.5">
                      <span className="truncate text-sm font-extrabold text-white">
                        {tpl.shortName}
                      </span>
                      <span
                        className={`shrink-0 font-display text-sm font-black tabular-nums ${
                          canAfford ? 'text-amber-300' : 'text-rose-400'
                        }`}
                      >
                        ₵{tpl.creditCost}
                      </span>
                    </div>
                    <div className="mt-0.5 line-clamp-1 px-0.5 text-xs text-slate-300">
                      {!hasReqs
                        ? `ต้องสร้าง: ${tpl.requires.map((r) => BUILDING_TEMPLATES[r].shortName).join(', ')}`
                        : alreadyUnique
                          ? 'สร้างครบแล้ว (1/1)'
                          : tpl.description}
                    </div>
                  </motion.button>
                );
              })}
              </motion.div>
            </AnimatePresence>
          </div>
        ) : activeTab === 'infantry' ? (
          <div className="space-y-3">
            <div className="grid grid-cols-6 gap-1.5">
              {(['all', 1, 2, 3, 4, 5] as const).map((t) => (
                <motion.button
                  key={String(t)}
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={() => setInfantryTierFilter(t)}
                  className={`cursor-pointer rounded-xs border py-1.5 font-display text-xs font-extrabold transition-colors duration-150 ${
                    infantryTierFilter === t
                      ? 'nw-red-tab-active'
                      : 'border-sky-400/25 bg-[#081527] text-slate-200 hover:border-red-400/70 hover:text-white'
                  }`}
                >
                  {t === 'all' ? 'ทั้งหมด' : `T${t}`}
                </motion.button>
              ))}
            </div>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={`infantry-tier-${String(infantryTierFilter)}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.15, ease: UI_EASE }}
                className="grid grid-cols-3 gap-2"
              >
              {infantryRoster15.map((clsId) => {
                const tpl = UNIT_TEMPLATES[clsId];
                const hasFactory = completedBuildingSet.has(tpl.producedBy);
                const missingReqs = (tpl.requiredBuildings ?? []).filter(
                  (req: BuildingTypeId) => !completedBuildingSet.has(req),
                );
                const unlocked = hasFactory && missingReqs.length === 0;
                const canAfford = econ.credits >= tpl.creditCost;
                const tierNum = tpl.infantryTier ?? 1;
                const tierRule = INFANTRY_TIER_RULES[tierNum];
                const queuedCount = queuedCountByClass.get(clsId) ?? 0;

                return (
                  <button
                    key={clsId}
                    type="button"
                    onClick={() => {
                      const ok = onQueueUnit(clsId);
                      if (!ok) onTriggerError(clsId);
                    }}
                    onContextMenu={(e) => {
                      e.preventDefault();
                      onOpenUnitProfile(clsId);
                    }}
                    onMouseEnter={() =>
                      onHoverTip({
                        title: `${tpl.rosterCode} ${tpl.name} · Tier ${tierNum}`,
                        description: `${tpl.role} · HP ${tpl.maxHp} · โจมตี ${tpl.damage} · ระยะ ${tpl.attackRange} (คลิกขวาดูโปรไฟล์)`,
                        creditCost: tpl.creditCost,
                        requirement: !unlocked
                          ? `ปลดล็อก ${tierRule.labelTh}: ต้องสร้าง ${[
                              ...(!hasFactory ? [tpl.producedBy] : []),
                              ...missingReqs,
                            ]
                              .map((m) => BUILDING_TEMPLATES[m].shortName)
                              .join(' + ')}`
                          : undefined,
                      })
                    }
                    onMouseLeave={() => onHoverTip(null)}
                    className={`nw-btn relative flex flex-col items-center rounded-xs p-1.5 text-center ${
                      queuedCount > 0
                        ? 'nw-red-card-active cursor-pointer'
                        : !unlocked
                          ? 'cursor-not-allowed opacity-45'
                          : 'cursor-pointer hover:border-red-400'
                    } ${errorFlashKey === clsId ? 'nw-anim-error' : ''}`}
                  >
                    <div className="relative w-full">
                      <NeonIconCanvas
                        iconKey={clsId}
                        primaryHex={infantryDivision.accentHex}
                        className="h-14 w-full rounded-xs object-cover"
                      />
                      <span className="absolute top-1 left-1 rounded-[2px] bg-[#05101e]/92 px-1.5 py-0.5 font-display text-[11px] leading-none font-extrabold text-cyan-300">
                        T{tierNum}
                      </span>
                      {queuedCount > 0 && (
                        <span className="absolute top-1 right-1 rounded-[2px] bg-red-600 px-1.5 py-0.5 font-mono text-xs leading-none font-black text-white tabular-nums">
                          ×{queuedCount}
                        </span>
                      )}
                    </div>
                    <span className="mt-1 w-full truncate text-xs font-extrabold text-white">
                      {tpl.name}
                    </span>
                    <span
                      className={`font-display text-sm font-black tabular-nums ${
                        canAfford ? 'text-amber-300' : 'text-rose-400'
                      }`}
                    >
                      ₵{tpl.creditCost}
                    </span>
                  </button>
                );
              })}
              </motion.div>
            </AnimatePresence>
          </div>
        ) : activeTab === 'units' ? (
          <div className="space-y-3">
            <div className="grid grid-cols-4 gap-1.5">
              {(
                [
                  ['all', 'ทั้งหมด'],
                  ['vehicle', 'ยานเกราะ'],
                  ['air', 'อากาศยาน'],
                  ['naval', 'กองเรือ'],
                ] as const
              ).map(([dom, label]) => (
                <motion.button
                  key={dom}
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={() => setUnitDomainFilter(dom)}
                  className={`cursor-pointer rounded-xs border py-1.5 text-xs font-extrabold whitespace-nowrap transition-colors duration-150 ${
                    unitDomainFilter === dom
                      ? 'nw-red-tab-active'
                      : 'border-sky-400/25 bg-[#081527] text-slate-200 hover:border-red-400/70 hover:text-white'
                  }`}
                >
                  {label}
                </motion.button>
              ))}
            </div>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={`units-dom-${unitDomainFilter}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.15, ease: UI_EASE }}
                className="grid grid-cols-3 gap-2"
              >
              {filteredUnitRoster.map((clsId) => {
                const tpl = UNIT_TEMPLATES[clsId];
                const hasFactory = completedBuildingSet.has(tpl.producedBy);
                const hasLab =
                  !tpl.requiresResearchLab ||
                  completedBuildingSet.has(BuildingTypeId.ResearchLab);
                const unlocked = hasFactory && hasLab;
                const canAfford = econ.credits >= tpl.creditCost;
                const queuedCount = queuedCountByClass.get(clsId) ?? 0;

                return (
                  <button
                    key={clsId}
                    type="button"
                    onClick={() => {
                      const ok = onQueueUnit(clsId);
                      if (!ok) onTriggerError(clsId);
                    }}
                    onContextMenu={(e) => {
                      e.preventDefault();
                      onOpenUnitProfile(clsId);
                    }}
                    onMouseEnter={() =>
                      onHoverTip({
                        title: tpl.rosterCode ? `${tpl.rosterCode} ${tpl.name}` : tpl.name,
                        description: `${tpl.role} · HP ${tpl.maxHp} · โจมตี ${tpl.damage} · ระยะ ${tpl.attackRange} (คลิกขวาดูโปรไฟล์)`,
                        creditCost: tpl.creditCost,
                        requirement: !hasFactory
                          ? `ต้องสร้าง: ${BUILDING_TEMPLATES[tpl.producedBy].shortName}`
                          : !hasLab
                            ? 'ต้องสร้าง: ห้องวิจัย'
                            : undefined,
                      })
                    }
                    onMouseLeave={() => onHoverTip(null)}
                    className={`nw-btn relative flex flex-col items-center rounded-xs p-1.5 text-center ${
                      queuedCount > 0
                        ? 'nw-red-card-active cursor-pointer'
                        : !unlocked
                          ? 'cursor-not-allowed opacity-45'
                          : 'cursor-pointer hover:border-red-400'
                    } ${errorFlashKey === clsId ? 'nw-anim-error' : ''}`}
                  >
                    <div className="relative w-full">
                      <NeonIconCanvas
                        iconKey={clsId}
                        primaryHex={faction.primaryHex}
                        className="h-14 w-full rounded-xs object-cover"
                      />
                      {queuedCount > 0 && (
                        <span className="absolute top-1 right-1 rounded-[2px] bg-red-600 px-1.5 py-0.5 font-mono text-xs leading-none font-black text-white tabular-nums">
                          ×{queuedCount}
                        </span>
                      )}
                    </div>
                    <span className="mt-1 w-full truncate text-xs font-extrabold text-white">
                      {tpl.rosterCode ? `${tpl.rosterCode} ${tpl.name.split(' ')[0]}` : tpl.name}
                    </span>
                    <span
                      className={`font-display text-sm font-black tabular-nums ${
                        canAfford ? 'text-amber-300' : 'text-rose-400'
                      }`}
                    >
                      ₵{tpl.creditCost}
                    </span>
                  </button>
                );
              })}
              </motion.div>
            </AnimatePresence>
          </div>
        ) : activeTab === 'tech' ? (
          <div className="space-y-3">
            {onOpenTechTree && (
              <button
                type="button"
                onClick={onOpenTechTree}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xs border border-cyan-400/75 bg-cyan-500/20 py-2 font-display text-sm font-extrabold tracking-wide text-cyan-100 transition-colors hover:bg-cyan-500/35"
              >
                <Cpu className="h-4 w-4" />
                เปิดผังวิจัย {TECH_UPGRADE_LIST.length} เทคโนโลยี (T1–T4) [T]
              </button>
            )}
            <div className="grid grid-cols-6 gap-1">
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => setTechCategoryFilter('all')}
                className={`cursor-pointer rounded-xs border py-1.5 text-xs font-extrabold transition-colors duration-150 ${
                  techCategoryFilter === 'all'
                    ? 'nw-red-tab-active'
                    : 'border-sky-400/25 bg-[#081527] text-slate-200 hover:text-white'
                }`}
              >
                ทั้งหมด
              </motion.button>
              {TECH_CATEGORIES.map((cat) => (
                <motion.button
                  key={cat.id}
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={() => setTechCategoryFilter(cat.id)}
                  className={`cursor-pointer rounded-xs border py-1.5 text-xs font-extrabold transition-colors duration-150 ${
                    techCategoryFilter === cat.id
                      ? 'nw-red-tab-active'
                      : 'border-sky-400/25 bg-[#081527] text-slate-200 hover:text-white'
                  }`}
                >
                  {cat.label}
                </motion.button>
              ))}
            </div>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={`tech-cat-${techCategoryFilter}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.15, ease: UI_EASE }}
                className="space-y-2"
              >
              {TECH_UPGRADE_LIST.filter(
                (tech) => techCategoryFilter === 'all' || tech.category === techCategoryFilter,
              ).map((tech) => {
                const done = snapshot.completedTechs.includes(tech.id);
                const active = snapshot.activeResearch?.upgradeId === tech.id;
                const hasLab = completedBuildingSet.has(BuildingTypeId.ResearchLab);
                const hasPrereq =
                  !tech.requiresTech || snapshot.completedTechs.includes(tech.requiresTech);
                const dataCoreCost = getTechDataCoreCost(tech);
                const canAfford = econ.dataCores >= dataCoreCost;
                const locked = !hasLab || !hasPrereq;

                return (
                  <button
                    key={tech.id}
                    type="button"
                    onClick={() => {
                      const ok = onStartResearch(tech.id);
                      if (!ok) onTriggerError(tech.id);
                    }}
                    onMouseEnter={() =>
                      onHoverTip({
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
                    onMouseLeave={() => onHoverTip(null)}
                    className={`nw-btn flex w-full cursor-pointer items-center gap-2.5 rounded-xs px-2.5 py-2 text-left ${
                      done
                        ? 'border-emerald-400/65 bg-emerald-500/15 text-emerald-200'
                        : active
                          ? 'nw-red-card-active text-white'
                          : locked
                            ? 'text-slate-300 opacity-55'
                            : tech.tier === 4
                              ? 'border-fuchsia-400/65 bg-[#1b0b2b] text-slate-100 hover:border-amber-300'
                              : 'text-slate-100 hover:border-red-400'
                    } ${errorFlashKey === tech.id ? 'nw-anim-error' : ''}`}
                  >
                    <TechGraphicCanvas techId={tech.id} size="sm" />
                    <div className="min-w-0 flex-1">
                      <div className="flex w-full items-center justify-between gap-2">
                        <span className="truncate text-sm font-extrabold">
                          T{tech.tier} · {tech.name}
                        </span>
                        <span
                          className={`shrink-0 font-display text-xs font-black tabular-nums ${
                            done
                              ? 'text-emerald-300'
                              : active
                                ? 'text-red-200'
                                : canAfford
                                  ? 'text-sky-300'
                                  : 'text-rose-400'
                          }`}
                        >
                          {done ? 'เสร็จแล้ว' : active ? 'กำลังวิจัย...' : `${dataCoreCost} DC`}
                        </span>
                      </div>
                      <div className="mt-0.5 line-clamp-2 text-xs leading-snug text-slate-200">
                        {tech.description}
                      </div>
                    </div>
                  </button>
                );
              })}
              </motion.div>
            </AnimatePresence>
          </div>
        ) : (
          /* ══════════════════════════════════════════════════════════════════ */
          /* DEDICATED NUCLEAR SUPERWEAPON LAUNCH & SILO COMMAND TAB           */
          /* ══════════════════════════════════════════════════════════════════ */
          <div className="space-y-3">
            {/* Primary Nuclear Warhead Control Card */}
            <div className="rounded-xs border-2 border-red-500/80 bg-gradient-to-b from-[#2c0910] via-[#1a070c] to-[#0e0407] p-3.5 shadow-[inset_0_0_24px_rgba(255,30,50,0.22)]">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <Radiation className="h-5 w-5 shrink-0 text-red-400" />
                    <h3 className="truncate font-display text-base font-black text-white">
                      {nuclearSpec.nameTh}
                    </h3>
                  </div>
                  <p className="mt-1 text-sm leading-relaxed text-rose-100/90">
                    {nuclearSpec.descriptionTh}
                  </p>
                </div>
                <span
                  className={`shrink-0 rounded-xs border px-2 py-1 font-display text-xs font-black tabular-nums ${
                    nuclearReadyToFire
                      ? 'nw-red-tab-active'
                      : hasNuclearBuildingBuilt
                        ? 'border-amber-400/75 bg-amber-500/20 text-amber-200'
                        : 'border-slate-500/60 bg-slate-900/90 text-slate-300'
                  }`}
                >
                  {nuclearReadyToFire
                    ? 'พร้อมยิง 100%'
                    : hasNuclearBuildingBuilt
                      ? `ชาร์จ ${nuclearChargePct}%`
                      : nuclearBuildingUnderConstruction
                        ? 'กำลังสร้างฐาน'
                        : 'ยังไม่สร้างฐาน'}
                </span>
              </div>

              {/* Nuclear Charge Progress Bar */}
              <div className="mt-3">
                <div className="mb-1 flex items-center justify-between text-xs font-bold">
                  <span className="text-rose-200">ความพร้อมหัวรบนิวเคลียร์</span>
                  <span className="font-display text-sm font-black text-amber-300 tabular-nums">
                    {nuclearChargePct}%
                  </span>
                </div>
                <div className="h-3.5 w-full overflow-hidden rounded-xs border border-red-400/70 bg-black/80">
                  <div
                    className={`h-full transition-all duration-200 ${
                      nuclearReadyToFire
                        ? 'bg-gradient-to-r from-red-600 via-rose-500 to-amber-300'
                        : 'bg-gradient-to-r from-orange-700 via-orange-500 to-amber-400'
                    }`}
                    style={{ width: `${Math.max(4, nuclearChargePct)}%` }}
                  />
                </div>
              </div>

              {/* Resource Requirements & Blast Stats */}
              <div className="mt-3 grid grid-cols-3 gap-2 rounded-xs border border-red-500/35 bg-black/45 p-2 text-center">
                <div>
                  <div className="text-xs text-slate-300">Quantum Core</div>
                  <div
                    className={`font-display text-sm font-black tabular-nums ${
                      econ.quantumCores >= nuclearSpec.quantumCoreCost
                        ? 'text-fuchsia-300'
                        : 'text-rose-400'
                    }`}
                  >
                    {Math.floor(econ.quantumCores)} / {nuclearSpec.quantumCoreCost}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-300">Nuclear Crystal</div>
                  <div
                    className={`font-display text-sm font-black tabular-nums ${
                      econ.crystals >= nuclearSpec.nuclearCrystalCost
                        ? 'text-emerald-300'
                        : 'text-rose-400'
                    }`}
                  >
                    {Math.floor(econ.crystals)} / {nuclearSpec.nuclearCrystalCost}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-300">พลังทำลายล้าง</div>
                  <div className="font-display text-sm font-black text-amber-300 tabular-nums">
                    {nuclearSpec.damage.toLocaleString()} DMG
                  </div>
                </div>
              </div>

              {/* Primary Launch OR Build Silo Action Button */}
              <div className="mt-3">
                {!hasNuclearBuildingBuilt ? (
                  <button
                    type="button"
                    onClick={() => {
                      if (!nuclearBuildingReqsMet || econ.credits < nuclearBuildingTpl.creditCost) {
                        onTriggerError('nuclear_build_silo');
                        return;
                      }
                      onStartPlacement(
                        placementMode === nuclearSpec.buildingTypeId
                          ? null
                          : nuclearSpec.buildingTypeId,
                      );
                    }}
                    className={`flex w-full cursor-pointer items-center justify-center gap-2 rounded-xs border py-2.5 font-display text-sm font-black transition-colors ${
                      placementMode === nuclearSpec.buildingTypeId
                        ? 'nw-red-tab-active'
                        : nuclearBuildingReqsMet && econ.credits >= nuclearBuildingTpl.creditCost
                          ? 'nw-red-tab-active hover:brightness-110'
                          : 'border-rose-500/50 bg-rose-950/60 text-rose-200 opacity-80'
                    } ${errorFlashKey === 'nuclear_build_silo' ? 'nw-anim-error' : ''}`}
                  >
                    <Factory className="h-4 w-4" />
                    {nuclearBuildingUnderConstruction
                      ? `กำลังก่อสร้าง ${nuclearBuildingTpl.shortName}...`
                      : !nuclearBuildingReqsMet
                        ? `ต้องสร้างก่อน: ${nuclearBuildingTpl.requires.map((r) => BUILDING_TEMPLATES[r].shortName).join(' + ')}`
                        : `สร้าง ${nuclearBuildingTpl.shortName} (₵${nuclearBuildingTpl.creditCost})`}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      if (!nuclearReadyToFire) {
                        onTriggerError('nuclear_tab_launch');
                        return;
                      }
                      onActivateSuperweapon();
                    }}
                    className={`flex w-full cursor-pointer items-center justify-center gap-2 rounded-xs border py-3 font-display text-base font-black tracking-wide transition-colors ${
                      superweaponMode
                        ? 'nw-red-tab-active ring-2 ring-amber-300'
                        : nuclearReadyToFire
                          ? 'nw-red-tab-active nw-anim-alert hover:brightness-110'
                          : 'border-rose-500/45 bg-rose-950/65 text-rose-200/80'
                    } ${errorFlashKey === 'nuclear_tab_launch' ? 'nw-anim-error' : ''}`}
                  >
                    <Crosshair className="h-5 w-5" />
                    {superweaponMode
                      ? 'เลือกพิกัดบนแผนที่เพื่อยิงนิวเคลียร์! (คลิกซ้ำเพื่อยกเลิก)'
                      : nuclearReadyToFire
                        ? `ยิง ${nuclearSpec.nameTh} ทันที [I]`
                        : !snapshot.superweaponReady
                          ? `กำลังชาร์จหัวรบ (${nuclearChargePct}%)`
                          : !canAffordNuclear
                            ? `ทรัพยากรไม่พอ (ต้องการ ${nuclearSpec.quantumCoreCost} QC + ${nuclearSpec.nuclearCrystalCost} ◈)`
                            : 'รอความพร้อมยิง'}
                  </button>
                )}
              </div>
            </div>

            {/* Special Ops & Nuclear Command Buildings Quick Construction */}
            <div>
              <div className="mb-1.5 font-display text-xs font-extrabold tracking-wide text-rose-200">
                สิ่งปลูกสร้างปฏิบัติการพิเศษและนิวเคลียร์ของฝ่าย {faction.name}
              </div>
              <div className="grid grid-cols-2 gap-2">
                {specialOpsBuildings.map((bId) => {
                  const tpl = BUILDING_TEMPLATES[bId];
                  const hasReqs = tpl.requires.every((r) => completedBuildingSet.has(r));
                  const canAfford = econ.credits >= tpl.creditCost;
                  const alreadyUnique =
                    Boolean(tpl.isUnique) && playerBuildings.some((b) => b.typeId === bId);
                  const active = placementMode === bId;
                  const disabled = !hasReqs || alreadyUnique;

                  return (
                    <button
                      key={bId}
                      type="button"
                      onClick={() => {
                        if (disabled || !canAfford) {
                          onTriggerError(bId);
                          return;
                        }
                        onStartPlacement(active ? null : bId);
                      }}
                      className={`nw-btn flex flex-col overflow-hidden rounded-xs p-1.5 text-left ${
                        active
                          ? 'nw-red-card-active'
                          : disabled
                            ? 'cursor-not-allowed opacity-50'
                            : 'cursor-pointer border-rose-400/65 hover:border-red-400'
                      }`}
                    >
                      <div className="relative h-[64px] w-full overflow-hidden rounded-xs">
                        <AnimatedBuildingVisual
                          buildingId={bId}
                          variant="card"
                          className="h-full w-full"
                        />
                      </div>
                      <div className="mt-1 flex items-center justify-between gap-1 px-0.5">
                        <span className="truncate text-xs font-extrabold text-white">
                          {tpl.shortName}
                        </span>
                        <span
                          className={`shrink-0 font-display text-xs font-black tabular-nums ${
                            canAfford ? 'text-amber-300' : 'text-rose-400'
                          }`}
                        >
                          ₵{tpl.creditCost}
                        </span>
                      </div>
                      <div className="truncate px-0.5 text-[11px] text-slate-300">
                        {alreadyUnique
                          ? 'สร้างแล้ว'
                          : !hasReqs
                            ? `ต้องสร้าง: ${tpl.requires.map((r) => BUILDING_TEMPLATES[r].shortName).join(', ')}`
                            : tpl.description}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Quick Utility Footer inside Drawer: Repair · Rally Point · Nuclear Shortcut */}
      <div className="grid shrink-0 grid-cols-3 gap-2 border-t border-red-500/35 bg-[#071324] p-2">
        <button
          type="button"
          onClick={onToggleRepairMode}
          className={`nw-btn flex min-h-[38px] cursor-pointer items-center justify-center gap-1.5 rounded-xs py-1.5 text-sm font-extrabold whitespace-nowrap ${
            repairMode ? 'nw-red-tab-active' : 'text-emerald-300'
          }`}
        >
          <Wrench className="h-4 w-4" />
          ซ่อม [R]
        </button>
        <button
          type="button"
          onClick={onSetRallyPoint}
          className="nw-btn flex min-h-[38px] cursor-pointer items-center justify-center gap-1.5 rounded-xs py-1.5 text-sm font-extrabold whitespace-nowrap text-sky-200"
        >
          <Flag className="h-4 w-4" />
          จุดรวมพล
        </button>
        <button
          type="button"
          onClick={() => {
            if (activeTab !== 'nuclear') {
              onChangeTab('nuclear');
              return;
            }
            if (!nuclearReadyToFire) {
              onTriggerError('drawer_nuke');
              return;
            }
            onActivateSuperweapon();
          }}
          title={
            !snapshot.superweaponReady
              ? `เปิดแท็บนิวเคลียร์ · รอชาร์จ ${nuclearSpec.nameTh}`
              : !canAffordNuclear
                ? `ต้องการ ${nuclearSpec.quantumCoreCost}QC + ${nuclearSpec.nuclearCrystalCost}◈`
                : `ยิง ${nuclearSpec.nameTh}`
          }
          className={`nw-btn flex min-h-[38px] cursor-pointer items-center justify-center gap-1.5 rounded-xs py-1.5 text-sm font-black whitespace-nowrap ${
            nuclearReadyToFire || activeTab === 'nuclear'
              ? 'nw-red-tab-active'
              : 'border-rose-400/50 bg-rose-950/55 text-rose-200'
          } ${errorFlashKey === 'drawer_nuke' ? 'nw-anim-error' : ''}`}
        >
          <Flame className="h-4 w-4" />
          นิวเคลียร์ {nuclearChargePct}%
        </button>
      </div>
    </section>
  );
};
