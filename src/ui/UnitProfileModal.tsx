import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  Award,
  Box,
  Cpu,
  Crosshair,
  Factory,
  Flame,
  Layers,
  Loader2,
  Pause,
  Play,
  Radar,
  RotateCcw,
  Search,
  Shield,
  SlidersHorizontal,
  Square,
  Swords,
  Volume2,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import {
  resolveUnitVoiceArchetype,
  thaiVoiceEngine,
  VoicePlaybackStatus,
} from '../game/audio/ThaiVoiceActingEngine';
import { FACTIONS, FactionId } from '../game/data/factions';
import {
  computeCappedUnitHonorBonuses,
  MILITARY_MEDAL_BY_ID,
  militaryHonorsManager,
  UNIT_HONOR_STATUSES,
} from '../game/data/militaryHonors';
import { TECH_UPGRADES, TechUpgradeId } from '../game/data/techUpgrades';
import {
  ALL_DIALOGUE_CATEGORIES,
  DIALOGUE_CATEGORY_LABELS_TH,
  getUnitDialogueProfile,
  UnitDialogueCategory,
} from '../game/data/unitDialogueDatabase';
import { getUnitDossierVisual } from '../game/data/unitDossierAssets';
import {
  computeUnitStatComparison,
  FACTION_PRESENTATION_LIST,
  FACTION_PRESENTATION_THEMES,
  getPresentationCategoryMeta,
  getRosterForFactionAndCategory,
  getUnitEquipmentLoadout,
  PRESENTATION_UNIT_CATEGORIES,
  PresentationUnitCategoryId,
} from '../game/data/unitPresentationSystem';
import {
  AaaUnitAbilitySpec,
  getAaaUnitProfile,
  getUnitProfile,
} from '../game/data/unitProfiles';
import {
  FACTION_ROSTER_60,
  UNIT_TEMPLATES,
  UnitClassId,
} from '../game/data/unitTemplates';
import { UnitActionAnimMode } from './AnimatedUnitAction3D';
import { MilitaryMedalIcon2D } from './MilitaryMedalIcon2D';
import {
  FactionEmblemSvg,
  FactionSurfacePanel,
  VeteranLevelPanel,
} from './presentation/FactionPresentationKit';
import { UnitBlueprintHologram } from './presentation/UnitBlueprintHologram';
import {
  CAMERA_PRESETS,
  CameraAnglePreset,
  UnitPresentationStage3D,
} from './presentation/UnitPresentationStage3D';
import { UnitPortrait25DStage } from './UnitPortrait25DStage';

interface UnitProfileModalProps {
  initialUnitClassId?: UnitClassId;
  playerFactionId: FactionId;
  onClose: () => void;
  onQueueUnit?: (classId: UnitClassId) => boolean;
  onOpenUnitGenerator?: () => void;
}

type ModalViewMode = 'dossier' | 'factions';
type StageDisplayMode = 'concept' | '3d';

const POSE_OPTIONS: ReadonlyArray<{ id: UnitActionAnimMode; label: string }> = [
  { id: 'idle', label: 'ลาดตระเวน' },
  { id: 'attack', label: 'โจมตี' },
  { id: 'defend', label: 'ป้องกัน' },
  { id: 'damaged', label: 'เสียหาย' },
];

/**
 * Clean 12-block segmented tactical LED stat bar matching the AAA RTS Unit Dossier style.
 */
const SegmentedDossierBar: React.FC<{
  label: string;
  baseValue: number;
  upgradedValue: number;
  maxValue: number;
  fillHex: string;
  suffix?: string;
}> = ({ label, baseValue, upgradedValue, maxValue, fillHex, suffix = '' }) => {
  const segments = 12;
  const baseCount = Math.max(1, Math.min(segments, Math.round((baseValue / maxValue) * segments)));
  const upgradedCount = Math.max(
    baseCount,
    Math.min(segments, Math.round((upgradedValue / maxValue) * segments)),
  );
  const delta = Number((upgradedValue - baseValue).toFixed(1));

  return (
    <div className="grid grid-cols-[94px_1fr_auto] items-center gap-2.5">
      <span className="truncate text-[11px] font-semibold tracking-wide text-slate-200">
        {label}
      </span>
      <div className="grid grid-cols-12 gap-[3px]">
        {Array.from({ length: segments }).map((_, idx) => {
          const isBaseLit = idx < baseCount;
          const isBonusLit = !isBaseLit && idx < upgradedCount;
          return (
            <span
              key={idx}
              className="h-2.5 border transition-colors duration-200"
              style={{
                backgroundColor: isBaseLit
                  ? fillHex
                  : isBonusLit
                    ? '#34D399'
                    : 'rgba(15, 23, 42, 0.78)',
                borderColor: isBaseLit
                  ? `${fillHex}CC`
                  : isBonusLit
                    ? '#6EE7B7'
                    : 'rgba(148, 163, 184, 0.2)',
                boxShadow: isBaseLit
                  ? `0 0 6px ${fillHex}55`
                  : isBonusLit
                    ? '0 0 6px rgba(52,211,153,0.65)'
                    : 'none',
              }}
            />
          );
        })}
      </div>
      <div className="w-[62px] text-right font-mono text-[11px] font-bold text-slate-100 tabular-nums">
        {upgradedValue}
        {suffix}
        {delta > 0 && <span className="ml-1 text-[10px] text-emerald-400">+{delta}</span>}
      </div>
    </div>
  );
};

interface DossierAbilitySlotItem {
  ability: AaaUnitAbilitySpec;
  kind: 'active' | 'passive';
  slotIndex: number;
}

const AbilitySlotGlyph: React.FC<{ index: number; color: string }> = ({ index, color }) => {
  const cls = 'h-6 w-6';
  if (index === 0) return <Zap className={cls} style={{ color }} />;
  if (index === 1) return <Shield className={cls} style={{ color }} />;
  if (index === 2) return <Flame className={cls} style={{ color }} />;
  return <Radar className={cls} style={{ color }} />;
};

/**
 * Interactive beveled square ability slot matching the 4-slot Unit Dossier ability deck.
 */
const DossierAbilitySquare: React.FC<{
  item: DossierAbilitySlotItem;
  activeHex: string;
  passiveHex: string;
  selected: boolean;
  onInspect: (item: DossierAbilitySlotItem) => void;
  onTrigger: (item: DossierAbilitySlotItem) => void;
}> = ({ item, activeHex, passiveHex, selected, onInspect, onTrigger }) => {
  const isActive = item.kind === 'active';
  const totalCd = Math.max(4, Math.min(18, item.ability.cooldownSec ?? 8));
  const [remaining, setRemaining] = useState(0);

  useEffect(() => {
    if (remaining <= 0) return;
    const startedAt = performance.now();
    const startVal = remaining;
    let rafId = 0;
    const tick = (now: number) => {
      const next = Math.max(0, startVal - (now - startedAt) / 1000);
      setRemaining(next);
      if (next > 0) rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [remaining > 0]); // eslint-disable-line react-hooks/exhaustive-deps

  const borderCol = isActive ? activeHex : passiveHex;
  const cooling = remaining > 0.05;
  const pct = cooling ? (remaining / totalCd) * 100 : 0;

  return (
    <button
      type="button"
      onMouseEnter={() => onInspect(item)}
      onFocus={() => onInspect(item)}
      onClick={() => {
        onInspect(item);
        if (isActive && !cooling) {
          setRemaining(totalCd);
          onTrigger(item);
        }
      }}
      className="group flex cursor-pointer flex-col items-center gap-1.5 text-center focus-visible:outline-2 focus-visible:outline-offset-2"
    >
      <div
        className="relative flex h-14 w-14 items-center justify-center overflow-hidden border-2 bg-[#0B141E]/95 transition-transform duration-150 group-hover:scale-105"
        style={{
          borderColor: selected ? '#FFFFFF' : borderCol,
          boxShadow: selected
            ? `0 0 14px ${borderCol}88, inset 0 0 14px ${borderCol}35`
            : `inset 0 0 12px ${borderCol}28`,
        }}
      >
        <AbilitySlotGlyph index={item.slotIndex} color={borderCol} />
        {cooling && (
          <div
            className="absolute inset-x-0 bottom-0 flex items-center justify-center bg-slate-950/85 font-mono text-xs font-bold text-amber-300 tabular-nums"
            style={{ height: `${Math.max(22, pct)}%` }}
          >
            {Math.ceil(remaining)}วิ
          </div>
        )}
      </div>
      <span className="line-clamp-2 w-full text-[11px] leading-tight font-semibold text-slate-100">
        {item.ability.nameTh}
      </span>
    </button>
  );
};

export const UnitProfileModal: React.FC<UnitProfileModalProps> = ({
  initialUnitClassId,
  playerFactionId,
  onClose,
  onQueueUnit,
  onOpenUnitGenerator,
}) => {
  const defaultUnit = initialUnitClassId ?? FACTION_ROSTER_60[playerFactionId][0];
  const defaultFaction = UNIT_TEMPLATES[defaultUnit]?.factionOnly ?? playerFactionId;

  const [viewMode, setViewMode] = useState<ModalViewMode>('dossier');
  const [selectedFaction, setSelectedFaction] = useState<FactionId | 'all'>(defaultFaction);
  const [categoryFilter, setCategoryFilter] = useState<PresentationUnitCategoryId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUnitId, setSelectedUnitId] = useState<UnitClassId>(defaultUnit);

  // Dossier Viewport State: defaults to the brand-new AAA Concept Art Dossier mode!
  const [stageMode, setStageMode] = useState<StageDisplayMode>('concept');
  const [actionMode, setActionMode] = useState<UnitActionAnimMode>('idle');
  const [cameraPreset, setCameraPreset] = useState<CameraAnglePreset>('hero');
  const [autoRotate, setAutoRotate] = useState(true);
  const [showUpgradeDrawer, setShowUpgradeDrawer] = useState(false);

  // Veteran Rank & Tech Upgrade live comparison state
  const [veteranLevel, setVeteranLevel] = useState<1 | 2 | 3 | 4>(1);
  const [previewTechIds, setPreviewTechIds] = useState<TechUpgradeId[]>([]);
  const [inspectedAbilityIdx, setInspectedAbilityIdx] = useState<number>(0);
  const [transitionActive, setTransitionActive] = useState(false);
  const [produceFeedback, setProduceFeedback] = useState<string | null>(null);
  const [voiceStatus, setVoiceStatus] = useState<VoicePlaybackStatus>({ state: 'idle' });

  useEffect(() => {
    const unsub = thaiVoiceEngine.subscribeVoiceStatus((st) => {
      setVoiceStatus(st);
      if (st.unitClassId === selectedUnitId && st.category) {
        setSelectedDialogueCat(st.category);
      }
    });
    return unsub;
  }, [selectedUnitId]);

  const tpl = UNIT_TEMPLATES[selectedUnitId];
  const unitFactionId =
    tpl.factionOnly ?? (selectedFaction === 'all' ? defaultFaction : selectedFaction);
  const theme = FACTION_PRESENTATION_THEMES[unitFactionId];

  const profile = useMemo(
    () => getUnitProfile(selectedUnitId, unitFactionId),
    [selectedUnitId, unitFactionId],
  );
  const aaaSpec = useMemo(
    () => getAaaUnitProfile(selectedUnitId, unitFactionId),
    [selectedUnitId, unitFactionId],
  );
  const dossierVisual = useMemo(
    () => getUnitDossierVisual(selectedUnitId, unitFactionId),
    [selectedUnitId, unitFactionId],
  );
  const categoryMeta = useMemo(
    () => getPresentationCategoryMeta(selectedUnitId),
    [selectedUnitId],
  );
  const equipmentLoadout = useMemo(
    () => getUnitEquipmentLoadout(selectedUnitId, unitFactionId),
    [selectedUnitId, unitFactionId],
  );
  const statComparison = useMemo(
    () => computeUnitStatComparison(selectedUnitId, unitFactionId, veteranLevel, previewTechIds),
    [selectedUnitId, unitFactionId, veteranLevel, previewTechIds],
  );
  const dialogueProfile = useMemo(
    () => getUnitDialogueProfile(selectedUnitId),
    [selectedUnitId],
  );
  const [selectedDialogueCat, setSelectedDialogueCat] =
    useState<UnitDialogueCategory>('selection');
  const unitHonorRecords = useMemo(() => {
    const snap = militaryHonorsManager.getSnapshot();
    return snap.unitRecords.filter((r) => r.unitClassId === selectedUnitId);
  }, [selectedUnitId]);
  const topHonorRecord = unitHonorRecords[0] ?? null;
  const topHonorBonuses = useMemo(
    () => (topHonorRecord ? computeCappedUnitHonorBonuses(topHonorRecord) : null),
    [topHonorRecord],
  );

  // Assemble exactly 4 tactical ability slots (Active + Passive) for the bottom-center dossier bar
  const fourAbilities = useMemo<DossierAbilitySlotItem[]>(() => {
    const items: DossierAbilitySlotItem[] = [];
    for (const ab of aaaSpec.activeAbilities) {
      if (items.length < 4) items.push({ ability: ab, kind: 'active', slotIndex: items.length });
    }
    for (const ab of aaaSpec.passiveAbilities) {
      if (items.length < 4) items.push({ ability: ab, kind: 'passive', slotIndex: items.length });
    }
    while (items.length < 4) {
      items.push({
        ability: {
          id: `tactical_core_${items.length}`,
          nameTh: items.length === 2 ? 'ระบบเสริมเกราะสนามรบ' : 'โครงข่ายประสานการยิง',
          nameEn: items.length === 2 ? 'Battlefield Armor Matrix' : 'Tactical Fire-Link',
          triggerTh: 'ทำงานอัตโนมัติ',
          descriptionTh:
            'เพิ่มเสถียรภาพการรบและเชื่อมต่อข้อมูลพิกัดเป้าหมายร่วมกับหน่วยใกล้เคียงในฝ่ายเดียวกัน',
        },
        kind: 'passive',
        slotIndex: items.length,
      });
    }
    return items;
  }, [aaaSpec]);

  const activeInspectedAbility = fourAbilities[inspectedAbilityIdx] ?? fourAbilities[0];

  useEffect(() => {
    setActionMode('idle');
    setPreviewTechIds([]);
    setInspectedAbilityIdx(0);
    setTransitionActive(true);
    const id = window.setTimeout(() => setTransitionActive(false), 160);
    return () => window.clearTimeout(id);
  }, [selectedUnitId]);

  const rosterList = useMemo(() => {
    const base = getRosterForFactionAndCategory(selectedFaction, categoryFilter);
    const q = searchQuery.trim().toLowerCase();
    if (!q) return base;
    return base.filter((id) => {
      const u = UNIT_TEMPLATES[id];
      const uFac = u.factionOnly ? FACTION_PRESENTATION_THEMES[u.factionOnly] : null;
      const cat = getPresentationCategoryMeta(id);
      return (
        u.name.toLowerCase().includes(q) ||
        u.designation.toLowerCase().includes(q) ||
        (u.rosterCode?.toLowerCase().includes(q) ?? false) ||
        u.role.toLowerCase().includes(q) ||
        cat.labelTh.toLowerCase().includes(q) ||
        cat.labelEn.toLowerCase().includes(q) ||
        (uFac?.nameTh.toLowerCase().includes(q) ?? false)
      );
    });
  }, [selectedFaction, categoryFilter, searchQuery]);

  const toggleTechPreview = (techId: TechUpgradeId) => {
    setPreviewTechIds((prev) =>
      prev.includes(techId) ? prev.filter((id) => id !== techId) : [...prev, techId],
    );
  };

  const handleTestUnitVoice = () => {
    const arch = resolveUnitVoiceArchetype(selectedUnitId);
    const ev =
      actionMode === 'attack'
        ? 'attack_command'
        : actionMode === 'defend'
          ? 'defensive_stance'
          : actionMode === 'damaged'
            ? 'critical_health'
            : 'unit_selected';
    thaiVoiceEngine.testVoice(unitFactionId, arch, ev, selectedUnitId);
  };

  const canProduceNow =
    Boolean(onQueueUnit) && (!tpl.factionOnly || tpl.factionOnly === playerFactionId);

  const handleProduceClick = () => {
    if (!onQueueUnit) return;
    const ok = onQueueUnit(selectedUnitId);
    setProduceFeedback(
      ok
        ? `เพิ่ม ${tpl.name} เข้าคิวผลิตเรียบร้อยแล้ว`
        : 'เครดิตไม่เพียงพอ หรือยังไม่ได้สร้างอาคารผลิตที่ต้องการ',
    );
    window.setTimeout(() => setProduceFeedback(null), 2400);
  };

  const targetDomainLabelTh =
    aaaSpec.unitClass.domain === 'Air'
      ? 'น่านฟ้าและภาคพื้นดิน'
      : aaaSpec.unitClass.domain === 'Naval'
        ? 'ยุทธนาวีและชายฝั่ง'
        : aaaSpec.unitClass.domain === 'Orbital'
          ? 'วงโคจรและพื้นที่กว้าง'
          : tpl.attackRange >= 6
            ? 'ภาคพื้นดินและอากาศ'
            : 'ภาคพื้นดิน';

  const secondarySystemName =
    equipmentLoadout[1]?.name ??
    (tpl.maxShield > 0 ? 'เครื่องกำเนิดโล่พลังงานยุทธวิธี' : 'ชุดเสริมแรงและขีปนาวุธสนับสนุน');
  const primaryPowerPct = Math.min(100, Math.max(18, Math.round((statComparison.upgraded.dps / 95) * 100)));
  const secondaryPowerPct = Math.min(
    100,
    Math.max(20, Math.round(((aaaSpec.combatStatistics.maxShield > 0 ? aaaSpec.combatStatistics.maxShield / 6 : aaaSpec.combatStatistics.armor * 7) / 90) * 100)),
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#03070D]/92 p-2 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="แฟ้มข้อมูลโปรไฟล์ยูนิต"
    >
      <div
        className="flex h-[min(96dvh,940px)] w-[min(98vw,1540px)] flex-col overflow-hidden border shadow-2xl transition-colors duration-200"
        style={{
          backgroundColor: '#070D14',
          borderColor: `${dossierVisual.accentPrimaryHex}4A`,
        }}
      >
        {/* TOP COMMAND BAR — Clean 3-Zone Contract */}
        <header className="flex shrink-0 items-center justify-between gap-6 border-b border-white/12 bg-[#0B121B] px-5 py-3">
          {/* Zone 1: Brand Title */}
          <div className="flex min-w-0 items-center gap-3">
            <FactionEmblemSvg
              factionId={unitFactionId}
              primaryHex={dossierVisual.accentPrimaryHex}
              secondaryHex={dossierVisual.accentSecondaryHex}
              className="h-8 w-8 shrink-0"
            />
            <span className="truncate font-display text-base font-bold tracking-wider whitespace-nowrap text-white sm:text-lg">
              NEON WAR · แฟ้มข้อมูลยูนิต
            </span>
          </div>

          {/* Zone 2: Clean Single-Line Navigation */}
          <nav className="flex items-center gap-1 border border-white/12 bg-[#060B11] p-1">
            {(
              [
                { id: 'dossier', label: 'แฟ้มข้อมูลยูนิต' },
                { id: 'factions', label: 'ทั้ง 4 ฝ่าย' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setViewMode(tab.id)}
                className="cursor-pointer px-4 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 sm:text-sm"
                style={{
                  backgroundColor:
                    viewMode === tab.id ? `${dossierVisual.accentPrimaryHex}24` : 'transparent',
                  color: viewMode === tab.id ? '#FFFFFF' : '#94A3B8',
                }}
              >
                {tab.label}
              </button>
            ))}
          </nav>

          {/* Zone 3: Primary Action */}
          <div className="flex shrink-0 items-center gap-2">
            {onOpenUnitGenerator && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenUnitGenerator();
                }}
                className="hidden cursor-pointer items-center gap-1.5 border border-white/15 bg-slate-900 px-3 py-2 text-xs font-semibold whitespace-nowrap text-slate-200 transition-colors hover:border-white/35 hover:text-white xl:flex"
              >
                <Cpu className="h-3.5 w-3.5" style={{ color: dossierVisual.accentPrimaryHex }} />
                โรงสร้างโมเดล 3D
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="flex cursor-pointer items-center gap-1.5 border border-white/20 bg-slate-900 px-3.5 py-2 text-xs font-bold whitespace-nowrap text-slate-100 transition-colors hover:border-rose-400 hover:text-rose-300"
            >
              <X className="h-4 w-4" />
              ปิด
            </button>
          </div>
        </header>

        {/* VIEW 1: WIDESCREEN AAA UNIT DOSSIER SCREEN */}
        {viewMode === 'dossier' && (
          <div className="grid min-h-0 flex-1 grid-cols-12">
            {/* LEFT ROSTER DIRECTORY */}
            <aside className="col-span-12 flex min-h-0 flex-col border-b border-white/10 bg-[#080F17] lg:col-span-3 lg:border-r lg:border-b-0">
              {/* 4 Factions Switcher */}
              <div className="space-y-2 border-b border-white/10 p-3">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span className="font-semibold text-slate-200">เลือกกองทัพตามฝ่าย</span>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedFaction('all');
                      setCategoryFilter('all');
                    }}
                    className="cursor-pointer font-mono text-xs whitespace-nowrap transition-colors hover:text-white"
                    style={{
                      color:
                        selectedFaction === 'all' ? dossierVisual.accentPrimaryHex : '#94A3B8',
                    }}
                  >
                    รวมทั้งหมด (125)
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-1.5">
                  {FACTION_PRESENTATION_LIST.map((fac) => {
                    const active = selectedFaction === fac.factionId;
                    return (
                      <button
                        key={fac.factionId}
                        type="button"
                        onClick={() => {
                          setSelectedFaction(fac.factionId);
                          const first = FACTION_ROSTER_60[fac.factionId][0];
                          if (first) setSelectedUnitId(first);
                        }}
                        className="flex cursor-pointer items-center gap-2 border px-2.5 py-2 text-left transition-colors duration-150"
                        style={{
                          backgroundColor: active ? `${fac.emissiveHex}1E` : 'rgba(6,11,18,0.8)',
                          borderColor: active ? fac.emissiveHex : 'rgba(255,255,255,0.10)',
                        }}
                      >
                        <FactionEmblemSvg
                          factionId={fac.factionId}
                          primaryHex={fac.emissiveHex}
                          secondaryHex={fac.secondaryHex}
                          className="h-5 w-5 shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="truncate text-xs font-bold text-white">{fac.nameTh}</div>
                          <div className="truncate text-[10px] text-slate-400">
                            {fac.paletteTitleTh}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Category Filter + Search */}
              <div className="space-y-2 border-b border-white/10 p-3">
                <div className="flex flex-wrap gap-1">
                  {PRESENTATION_UNIT_CATEGORIES.map((cat) => {
                    const active = categoryFilter === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setCategoryFilter(cat.id)}
                        className="cursor-pointer border px-2 py-1 text-[11px] font-semibold whitespace-nowrap transition-colors duration-150"
                        style={{
                          backgroundColor: active
                            ? `${dossierVisual.accentPrimaryHex}24`
                            : 'rgba(6,11,18,0.65)',
                          borderColor: active
                            ? dossierVisual.accentPrimaryHex
                            : 'rgba(255,255,255,0.10)',
                          color: active ? '#FFFFFF' : '#94A3B8',
                        }}
                      >
                        {cat.shortLabel}
                      </button>
                    );
                  })}
                </div>

                <div className="relative">
                  <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="ค้นหาชื่อยูนิต รหัส หรือบทบาท..."
                    className="w-full border border-white/12 bg-slate-950/90 py-1.5 pr-3 pl-8 text-xs text-white placeholder-slate-500 focus:border-amber-400 focus:outline-none"
                  />
                </div>
              </div>

              {/* Scrollable Unit List with New AAA Concept Art Thumbnails */}
              <div className="min-h-0 flex-1 space-y-1 overflow-y-auto p-2.5">
                {rosterList.length === 0 ? (
                  <div className="py-8 text-center text-xs text-slate-400">
                    ไม่พบยูนิตที่ตรงกับเงื่อนไขการค้นหา
                  </div>
                ) : (
                  rosterList.map((id) => {
                    const u = UNIT_TEMPLATES[id];
                    const uFac =
                      u.factionOnly ??
                      (selectedFaction === 'all' ? defaultFaction : selectedFaction);
                    const uVisual = getUnitDossierVisual(id, uFac);
                    const uCat = getPresentationCategoryMeta(id);
                    const isSelected = id === selectedUnitId;

                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setSelectedUnitId(id)}
                        className="flex w-full cursor-pointer items-center gap-2.5 border p-2 text-left transition-colors duration-150"
                        style={{
                          backgroundColor: isSelected
                            ? `${uVisual.accentPrimaryHex}1C`
                            : 'rgba(6,11,18,0.6)',
                          borderColor: isSelected
                            ? uVisual.accentPrimaryHex
                            : 'rgba(255,255,255,0.08)',
                        }}
                      >
                        <div className="h-10 w-12 shrink-0 overflow-hidden border border-white/15 bg-slate-950">
                          <UnitPortrait25DStage
                            unitClassId={id}
                            factionId={uFac}
                            variant="thumb"
                            interactiveTilt={false}
                            className="h-full w-full"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="truncate text-xs font-bold text-white">{u.name}</span>
                            <span
                              className="shrink-0 font-mono text-[10px] font-bold"
                              style={{ color: uVisual.accentPrimaryHex }}
                            >
                              {u.rosterCode ?? id.slice(0, 4).toUpperCase()}
                            </span>
                          </div>
                          <div className="mt-0.5 flex items-center justify-between gap-2 text-[11px] text-slate-400 tabular-nums">
                            <span className="truncate">{uCat.shortLabel}</span>
                            <span className="shrink-0 text-slate-300">HP {u.maxHp}</span>
                          </div>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </aside>

            {/* MAIN WIDESCREEN AAA UNIT DOSSIER STAGE */}
            <section className="relative col-span-12 flex min-h-0 flex-col overflow-hidden bg-[#060B11] p-2.5 sm:p-3.5 lg:col-span-9">
              {/* Outer Chamfered Metallic Tactical HUD Frame */}
              <div
                className={`relative flex min-h-0 flex-1 flex-col overflow-hidden border-2 bg-[#080F18] transition-opacity duration-150 ${
                  transitionActive ? 'opacity-80' : 'opacity-100'
                }`}
                style={{
                  borderColor: `${dossierVisual.accentPrimaryHex}58`,
                  boxShadow: `inset 0 0 42px rgba(0,0,0,0.75)`,
                }}
              >
                {/* Full-Bleed Background Stage: Unique Animated 2.5D Unit Stage OR Live 360° 3D Rig */}
                <div className="absolute inset-0">
                  {stageMode === 'concept' ? (
                    <>
                      <UnitPortrait25DStage
                        key={selectedUnitId}
                        unitClassId={selectedUnitId}
                        factionId={unitFactionId}
                        variant="stage"
                        actionMode={actionMode}
                        interactiveTilt
                        className="h-full w-full"
                      />
                      {/* Measured dark tactical scrims for WCAG AA contrast across HUD overlays */}
                      <div
                        className="pointer-events-none absolute inset-0"
                        style={{
                          background:
                            'linear-gradient(180deg, rgba(6,11,18,0.72) 0%, rgba(6,11,18,0.08) 26%, rgba(6,11,18,0.14) 56%, rgba(6,11,18,0.92) 84%, rgba(5,9,15,0.97) 100%)',
                        }}
                      />
                    </>
                  ) : (
                    <div className="h-full w-full bg-[#050A12]">
                      <UnitPresentationStage3D
                        unitClassId={selectedUnitId}
                        theme={theme}
                        actionMode={actionMode}
                        cameraPreset={cameraPreset}
                        autoRotate={autoRotate}
                        paused={viewMode !== 'dossier' || stageMode !== '3d'}
                        className="h-full w-full"
                      />
                    </div>
                  )}
                </div>

                {/* Precision Left & Right Vertical Tactical Ruler Scales */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-12 left-1.5 z-10 hidden w-2 opacity-40 sm:block"
                  style={{
                    backgroundImage:
                      'repeating-linear-gradient(180deg, rgba(148,163,184,0.85) 0px, rgba(148,163,184,0.85) 1px, transparent 1px, transparent 7px)',
                  }}
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-12 right-1.5 z-10 hidden w-2 opacity-40 sm:block"
                  style={{
                    backgroundImage:
                      'repeating-linear-gradient(180deg, rgba(148,163,184,0.85) 0px, rgba(148,163,184,0.85) 1px, transparent 1px, transparent 7px)',
                  }}
                />

                {/* Top Center Classification Ribbon */}
                <div className="relative z-20 flex justify-center">
                  <div
                    className="border-x border-b bg-[#0B1420]/95 px-6 py-1 font-display text-xs font-bold tracking-widest text-slate-200 sm:text-sm"
                    style={{ borderColor: `${dossierVisual.accentPrimaryHex}66` }}
                  >
                    {dossierVisual.dossierCategoryTitleTh}
                  </div>
                </div>

                {/* TOP IDENTITY LOCKUP + QUICK STAGE CONTROLS */}
                <div className="relative z-20 flex flex-wrap items-start justify-between gap-3 px-4 pt-3 sm:px-6">
                  {/* Top-Left Unit Crest & Angled Title Banner */}
                  <div className="flex min-w-0 items-start gap-3">
                    <div
                      className="flex h-14 w-14 shrink-0 items-center justify-center border bg-[#0A131E]/90 p-2 shadow-lg"
                      style={{ borderColor: `${dossierVisual.accentPrimaryHex}75` }}
                    >
                      <FactionEmblemSvg
                        factionId={unitFactionId}
                        primaryHex={dossierVisual.accentPrimaryHex}
                        secondaryHex={dossierVisual.accentSecondaryHex}
                        className="h-10 w-10"
                      />
                    </div>

                    <div className="min-w-0">
                      <div
                        className="border px-3.5 py-1.5 shadow-lg"
                        style={{
                          background: `linear-gradient(90deg, ${dossierVisual.accentPrimaryHex}34 0%, rgba(11,18,27,0.92) 78%)`,
                          borderColor: `${dossierVisual.accentPrimaryHex}88`,
                        }}
                      >
                        <h2 className="truncate font-display text-lg font-extrabold tracking-wide text-white sm:text-2xl">
                          {aaaSpec.unitIdentity.nameTh}{' '}
                          <span
                            className="font-mono text-sm font-bold sm:text-base"
                            style={{ color: dossierVisual.accentPrimaryHex }}
                          >
                            {aaaSpec.unitIdentity.codeBadge}
                          </span>
                        </h2>
                      </div>

                      <div className="mt-1 flex flex-wrap items-center gap-2 border border-white/10 bg-[#0A131E]/90 px-3 py-1 text-xs text-slate-200">
                        <span className="font-semibold text-white">
                          {dossierVisual.tacticalRoleSummaryTh}
                        </span>
                        <span aria-hidden="true" className="text-slate-500">
                          ·
                        </span>
                        <span style={{ color: dossierVisual.accentSecondaryHex }}>
                          {theme.nameEn} ({theme.nameTh})
                        </span>
                        <span aria-hidden="true" className="text-slate-500">
                          ·
                        </span>
                        <span className="text-slate-300">{theme.commanderNameTh}</span>
                        <span aria-hidden="true" className="text-slate-500">
                          ·
                        </span>
                        <span className="font-mono text-slate-300">
                          Tier {aaaSpec.unitIdentity.tier}
                        </span>
                      </div>

                      {topHonorRecord &&
                        (topHonorRecord.earnedMedals.length > 0 ||
                          topHonorRecord.honorStatuses.length > 0) && (
                          <div className="mt-1.5 flex flex-wrap items-center gap-1.5 border border-amber-400/30 bg-[#0A131E]/92 px-2.5 py-1 text-[11px]">
                            <Award className="h-3.5 w-3.5 text-amber-400" />
                            {topHonorRecord.earnedMedals.slice(0, 4).map((em) => {
                              const medal = MILITARY_MEDAL_BY_ID[em.medalId];
                              if (!medal) return null;
                              return (
                                <span
                                  key={em.medalId}
                                  title={`${medal.nameTh} — ${medal.specialAbilityTh}`}
                                  className="inline-flex items-center gap-1 border border-amber-400/35 bg-amber-950/35 px-1.5 py-0.5 text-amber-200"
                                >
                                  <MilitaryMedalIcon2D medal={medal} size={16} />
                                  <span className="max-w-[110px] truncate font-semibold">
                                    {medal.nameTh}
                                  </span>
                                </span>
                              );
                            })}
                            {topHonorRecord.honorStatuses.map((stId) => {
                              const st = UNIT_HONOR_STATUSES[stId];
                              return (
                                <span
                                  key={stId}
                                  className="border px-1.5 py-0.5 font-mono text-[10px] font-bold"
                                  style={{
                                    borderColor: `${st.badgeHex}77`,
                                    color: st.badgeHex,
                                    backgroundColor: `${st.badgeHex}18`,
                                  }}
                                >
                                  {st.nameTh}
                                </span>
                              );
                            })}
                            {topHonorBonuses && (
                              <span className="font-mono text-[10px] text-emerald-300">
                                โบนัสรวม +{Math.round(topHonorBonuses.totalEffectiveBonusPct * 100)}% (สูงสุด 10%)
                              </span>
                            )}
                          </div>
                        )}
                    </div>
                  </div>

                  {/* Top-Right Functional Controls */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handleTestUnitVoice}
                      className="flex cursor-pointer items-center gap-1.5 border px-3 py-2 text-xs font-bold whitespace-nowrap transition-colors"
                      style={{
                        backgroundColor: `${dossierVisual.accentPrimaryHex}22`,
                        borderColor: dossierVisual.accentPrimaryHex,
                        color: '#FFFFFF',
                      }}
                    >
                      <Volume2
                        className="h-3.5 w-3.5"
                        style={{ color: dossierVisual.accentPrimaryHex }}
                      />
                      ทดลองเสียงพูด
                    </button>

                    <div className="flex items-center border border-white/15 bg-[#08101A]/90 p-0.5">
                      <button
                        type="button"
                        onClick={() => setStageMode('concept')}
                        className="flex cursor-pointer items-center gap-1 px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors"
                        style={{
                          backgroundColor:
                            stageMode === 'concept'
                              ? `${dossierVisual.accentPrimaryHex}28`
                              : 'transparent',
                          color: stageMode === 'concept' ? '#FFFFFF' : '#94A3B8',
                        }}
                      >
                        <Layers className="h-3.5 w-3.5" />
                        ภาพ 2.5D เคลื่อนไหว
                      </button>
                      <button
                        type="button"
                        onClick={() => setStageMode('3d')}
                        className="flex cursor-pointer items-center gap-1 px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors"
                        style={{
                          backgroundColor:
                            stageMode === '3d'
                              ? `${dossierVisual.accentSecondaryHex}28`
                              : 'transparent',
                          color: stageMode === '3d' ? '#FFFFFF' : '#94A3B8',
                        }}
                      >
                        <Box className="h-3.5 w-3.5" />
                        โมเดล 3D
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowUpgradeDrawer((v) => !v)}
                      className="flex cursor-pointer items-center gap-1.5 border px-3 py-2 text-xs font-semibold whitespace-nowrap transition-colors"
                      style={{
                        backgroundColor: showUpgradeDrawer
                          ? `${dossierVisual.accentSecondaryHex}28`
                          : 'rgba(8,16,26,0.9)',
                        borderColor: showUpgradeDrawer
                          ? dossierVisual.accentSecondaryHex
                          : 'rgba(255,255,255,0.16)',
                        color: '#FFFFFF',
                      }}
                    >
                      <SlidersHorizontal className="h-3.5 w-3.5" />
                      จำลองยศและวิจัย
                    </button>
                  </div>
                </div>

                {/* MIDDLE OPEN HERO BREATHING AREA (+ optional 3D camera bar or Upgrade slide-over drawer) */}
                <div className="relative z-20 flex min-h-0 flex-1 items-start justify-between px-4 py-2 sm:px-6">
                  {/* Pose & Camera Control Dock — works on BOTH Animated 2.5D Stage and Live 3D Model */}
                  <div className="mt-auto mb-2 flex flex-wrap items-center gap-1.5 border border-white/15 bg-[#07101A]/90 px-2.5 py-1.5">
                    {POSE_OPTIONS.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setActionMode(p.id)}
                        className="cursor-pointer border px-2 py-1 text-[11px] font-semibold whitespace-nowrap transition-colors"
                        style={{
                          backgroundColor:
                            actionMode === p.id
                              ? `${dossierVisual.accentPrimaryHex}24`
                              : 'transparent',
                          borderColor:
                            actionMode === p.id
                              ? dossierVisual.accentPrimaryHex
                              : 'rgba(255,255,255,0.12)',
                          color: actionMode === p.id ? '#FFFFFF' : '#94A3B8',
                        }}
                      >
                        {p.label}
                      </button>
                    ))}
                    {stageMode === '3d' && (
                      <>
                        <span aria-hidden="true" className="mx-1 h-4 w-px bg-white/15" />
                        {(Object.keys(CAMERA_PRESETS) as CameraAnglePreset[]).map((presetKey) => {
                          const active = cameraPreset === presetKey;
                          return (
                            <button
                              key={presetKey}
                              type="button"
                              onClick={() => setCameraPreset(presetKey)}
                              className="cursor-pointer border px-2 py-1 text-[11px] font-semibold whitespace-nowrap transition-colors"
                              style={{
                                backgroundColor: active ? 'rgba(255,255,255,0.12)' : 'transparent',
                                borderColor: active
                                  ? dossierVisual.accentSecondaryHex
                                  : 'rgba(255,255,255,0.12)',
                                color: active ? '#FFFFFF' : '#94A3B8',
                              }}
                            >
                              {CAMERA_PRESETS[presetKey].label}
                            </button>
                          );
                        })}
                        <button
                          type="button"
                          onClick={() => setAutoRotate((v) => !v)}
                          className="flex cursor-pointer items-center gap-1 border border-white/15 bg-slate-900 px-2 py-1 text-[11px] text-slate-200 hover:text-white"
                        >
                          {autoRotate ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                          {autoRotate ? 'หยุดหมุน' : 'หมุน 360°'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setCameraPreset('hero')}
                          className="flex cursor-pointer items-center gap-1 border border-white/15 bg-slate-900 px-2 py-1 text-[11px] text-slate-200 hover:text-white"
                        >
                          <RotateCcw className="h-3 w-3" />
                          รีเซ็ต
                        </button>
                      </>
                    )}
                  </div>

                  {/* Optional Upgrade / Veteran Simulation Slide-Over Panel */}
                  {showUpgradeDrawer && (
                    <div className="max-h-full w-full max-w-sm overflow-y-auto border border-sky-400/40 bg-[#08121E]/96 p-3.5 shadow-2xl">
                      <div className="mb-2.5 flex items-center justify-between border-b border-white/10 pb-2">
                        <span className="text-xs font-bold text-white">
                          จำลองระดับยศและอัปเกรดวิจัย
                        </span>
                        <button
                          type="button"
                          onClick={() => setShowUpgradeDrawer(false)}
                          className="cursor-pointer text-slate-400 hover:text-white"
                          aria-label="ปิดหน้าต่างจำลองอัปเกรด"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>

                      <VeteranLevelPanel
                        level={veteranLevel}
                        onSelectLevel={setVeteranLevel}
                        theme={theme}
                      />

                      <div className="mt-3 space-y-1.5 border-t border-white/10 pt-2.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-slate-200">
                            เทคโนโลยีวิจัยที่เข้ากันได้
                          </span>
                          {previewTechIds.length > 0 && (
                            <button
                              type="button"
                              onClick={() => setPreviewTechIds([])}
                              className="cursor-pointer text-[11px] text-slate-400 hover:text-white"
                            >
                              ล้างทั้งหมด
                            </button>
                          )}
                        </div>
                        {aaaSpec.upgradeConfiguration.compatibleTechIds.map((techId) => {
                          const tech = TECH_UPGRADES[techId];
                          if (!tech) return null;
                          const checked = previewTechIds.includes(techId);
                          return (
                            <button
                              key={techId}
                              type="button"
                              onClick={() => toggleTechPreview(techId)}
                              className="flex w-full cursor-pointer items-center justify-between gap-2 border px-2.5 py-2 text-left text-xs transition-colors"
                              style={{
                                backgroundColor: checked
                                  ? `${dossierVisual.accentPrimaryHex}20`
                                  : 'rgba(5,10,18,0.75)',
                                borderColor: checked
                                  ? dossierVisual.accentPrimaryHex
                                  : 'rgba(255,255,255,0.10)',
                              }}
                            >
                              <div className="min-w-0">
                                <div className="truncate font-semibold text-white">{tech.name}</div>
                                <div className="truncate text-[10px] text-slate-400">
                                  {tech.description}
                                </div>
                              </div>
                              <span
                                className="shrink-0 font-mono text-[11px] font-bold"
                                style={{
                                  color: checked ? '#34D399' : '#94A3B8',
                                }}
                              >
                                {checked ? 'เปิดใช้' : 'ทดสอบ'}
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      {/* 8-Category Unique Thai Voice Dubbing Audition */}
                      {dialogueProfile && (
                        <div className="mt-3 space-y-1.5 border-t border-white/10 pt-2.5">
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span className="font-semibold text-white">
                              เสียงพากย์ไทยเฉพาะยูนิต 8 สถานการณ์
                            </span>
                            <div className="flex items-center gap-1">
                              {voiceStatus.state !== 'idle' ? (
                                <button
                                  type="button"
                                  onClick={() => thaiVoiceEngine.stopCurrentSpeech()}
                                  className="flex cursor-pointer items-center gap-1 border border-rose-500/60 bg-rose-950/70 px-1.5 py-0.5 text-[10px] font-bold text-rose-200 hover:bg-rose-900/80"
                                >
                                  <Square className="h-2.5 w-2.5 fill-current" />
                                  หยุด
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() =>
                                    thaiVoiceEngine.playAllUnitDialogues(
                                      unitFactionId,
                                      selectedUnitId,
                                    )
                                  }
                                  className="flex cursor-pointer items-center gap-1 border border-emerald-500/50 bg-emerald-950/60 px-1.5 py-0.5 text-[10px] font-bold text-emerald-200 hover:bg-emerald-900/70"
                                >
                                  <Play className="h-2.5 w-2.5 fill-current" />
                                  ฟังครบ 8 บท
                                </button>
                              )}
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-1">
                            {ALL_DIALOGUE_CATEGORIES.map((cat) => {
                              const active = selectedDialogueCat === cat;
                              const isThisPlaying =
                                voiceStatus.unitClassId === selectedUnitId &&
                                voiceStatus.category === cat &&
                                voiceStatus.state !== 'idle';
                              return (
                                <button
                                  key={cat}
                                  type="button"
                                  onClick={() => {
                                    setSelectedDialogueCat(cat);
                                    thaiVoiceEngine.triggerUnitDialogueCategory(
                                      unitFactionId,
                                      selectedUnitId,
                                      cat,
                                      true,
                                    );
                                  }}
                                  className="flex cursor-pointer items-center justify-between border px-2 py-1 text-[10px] font-semibold transition-colors"
                                  style={{
                                    borderColor: active
                                      ? dossierVisual.accentPrimaryHex
                                      : 'rgba(255,255,255,0.12)',
                                    backgroundColor: active
                                      ? `${dossierVisual.accentPrimaryHex}22`
                                      : 'rgba(6,12,20,0.8)',
                                    color: active ? '#FFFFFF' : '#CBD5E1',
                                  }}
                                >
                                  <span>{DIALOGUE_CATEGORY_LABELS_TH[cat]}</span>
                                  {isThisPlaying && voiceStatus.state === 'loading' ? (
                                    <Loader2 className="h-3 w-3 animate-spin text-amber-300" />
                                  ) : (
                                    <Volume2
                                      className={`h-3 w-3 ${isThisPlaying ? 'text-emerald-400' : 'opacity-80'}`}
                                    />
                                  )}
                                </button>
                              );
                            })}
                          </div>
                          <div className="border border-white/10 bg-slate-950/85 p-2 text-[11px] leading-snug">
                            <div className="text-slate-100">
                              {dialogueProfile.lines[selectedDialogueCat].thaiText}
                            </div>
                            <div className="mt-1 font-mono text-[10px] text-slate-400">
                              {dialogueProfile.lines[selectedDialogueCat].englishText}
                            </div>
                          </div>
                        </div>
                      )}

                      <div className="mt-3 border-t border-white/10 pt-2.5">
                        <div className="mb-1.5 flex items-center justify-between gap-2">
                          <span className="text-[11px] font-bold text-slate-200">
                            คำบรรยายบทบาททางยุทธวิธี
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              const tag = `unit_lore:${selectedUnitId}`;
                              if (voiceStatus.state !== 'idle' && voiceStatus.sourceTag === tag) {
                                thaiVoiceEngine.stopCurrentSpeech();
                                return;
                              }
                              thaiVoiceEngine.speakThaiBriefing({
                                text: `แฟ้มข้อมูลยูนิต ${tpl.name} ${aaaSpec.unitDescription.battlefieldRoleTh}`,
                                factionId: unitFactionId,
                                speaker: `แฟ้มข้อมูลยุทธวิธี · ${tpl.name}`,
                                sourceTag: tag,
                                force: true,
                                useRadioFx: false,
                              });
                            }}
                            className="flex shrink-0 cursor-pointer items-center gap-1 border border-sky-400/50 bg-sky-500/15 px-2 py-0.5 text-[10px] font-bold text-sky-200 hover:bg-sky-500/30 hover:text-white"
                          >
                            {voiceStatus.state !== 'idle' &&
                            voiceStatus.sourceTag === `unit_lore:${selectedUnitId}` ? (
                              <>
                                <Square className="h-2.5 w-2.5 fill-current" />
                                หยุดบรรยาย
                              </>
                            ) : (
                              <>
                                <Volume2 className="h-3 w-3" />
                                ฟังคำบรรยายยูนิต
                              </>
                            )}
                          </button>
                        </div>
                        <p className="text-[11px] leading-relaxed text-slate-300">
                          {aaaSpec.unitDescription.battlefieldRoleTh}
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {/* BOTTOM TACTICAL DOSSIER HUD DECK (Exact 3-Zone Reference Layout) */}
                <div className="relative z-20 grid grid-cols-12 items-end gap-3 px-4 pb-3.5 sm:px-6 sm:pb-4">
                  {/* LEFT ZONE (5 cols): Quick Spec Strip + Segmented Stat Bars + 2 Weapon Modules */}
                  <div
                    className="col-span-12 border bg-[#0A131E]/92 p-3 shadow-xl xl:col-span-5"
                    style={{ borderColor: `${dossierVisual.accentPrimaryHex}48` }}
                  >
                    {/* Quick Telemetry Strip */}
                    <div className="mb-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 border-b border-white/10 pb-2 font-mono text-xs font-bold text-slate-100 tabular-nums">
                      <span>
                        HP: <span className="text-emerald-400">{statComparison.upgraded.hp}</span>
                      </span>
                      <span aria-hidden="true" className="text-slate-600">
                        /
                      </span>
                      <span>
                        เกราะ:{' '}
                        <span className="text-amber-300">{statComparison.upgraded.armor}</span>
                      </span>
                      <span aria-hidden="true" className="text-slate-600">
                        /
                      </span>
                      <span>
                        เป้าหมาย:{' '}
                        <span className="font-sans font-semibold text-sky-300">
                          {targetDomainLabelTh}
                        </span>
                      </span>
                    </div>

                    {/* 4 Segmented Tactical Stat Bars */}
                    <div className="space-y-1.5">
                      <SegmentedDossierBar
                        label="พลังชีวิต"
                        baseValue={statComparison.base.hp}
                        upgradedValue={statComparison.upgraded.hp}
                        maxValue={Math.max(1200, statComparison.upgraded.hp)}
                        fillHex="#4ADE80"
                      />
                      <SegmentedDossierBar
                        label="เกราะป้องกัน"
                        baseValue={statComparison.base.armor}
                        upgradedValue={statComparison.upgraded.armor}
                        maxValue={Math.max(16, statComparison.upgraded.armor)}
                        fillHex="#F59E0B"
                      />
                      <SegmentedDossierBar
                        label="ความเร็ว"
                        baseValue={statComparison.base.speed}
                        upgradedValue={statComparison.upgraded.speed}
                        maxValue={8}
                        fillHex="#38BDF8"
                      />
                      <SegmentedDossierBar
                        label="ระยะการยิง"
                        baseValue={statComparison.base.range}
                        upgradedValue={statComparison.upgraded.range}
                        maxValue={16}
                        fillHex="#FB923C"
                      />
                    </div>

                    {/* 2 Horizontal Weapon Modules */}
                    <div className="mt-3 grid grid-cols-1 gap-2 border-t border-white/10 pt-2.5 sm:grid-cols-2">
                      <div className="flex items-center gap-2.5 border border-white/12 bg-[#070E17]/90 px-2.5 py-2">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center border border-white/15 bg-slate-950">
                          <Crosshair
                            className="h-4 w-4"
                            style={{ color: dossierVisual.accentPrimaryHex }}
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-[11px] font-bold text-white">
                            {aaaSpec.weaponConfiguration.primaryWeaponName}
                          </div>
                          <div className="mt-1 h-1.5 w-full overflow-hidden bg-slate-900">
                            <div
                              className="h-full"
                              style={{
                                width: `${primaryPowerPct}%`,
                                backgroundColor: dossierVisual.accentPrimaryHex,
                              }}
                            />
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2.5 border border-white/12 bg-[#070E17]/90 px-2.5 py-2">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center border border-white/15 bg-slate-950">
                          <Swords
                            className="h-4 w-4"
                            style={{ color: dossierVisual.accentSecondaryHex }}
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-[11px] font-bold text-white">
                            {secondarySystemName}
                          </div>
                          <div className="mt-1 h-1.5 w-full overflow-hidden bg-slate-900">
                            <div
                              className="h-full"
                              style={{
                                width: `${secondaryPowerPct}%`,
                                backgroundColor: dossierVisual.accentSecondaryHex,
                              }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* CENTER ZONE (4 cols): 4 Interactive Ability Icon Tiles + Live Ability Readout */}
                  <div className="col-span-12 flex flex-col justify-between border border-white/15 bg-[#0A131E]/92 p-3 shadow-xl xl:col-span-4">
                    <div className="mb-2 flex items-center justify-between text-[11px]">
                      <span className="font-semibold text-slate-200">
                        ความสามารถและทักษะประจำยูนิต
                      </span>
                      <span className="font-mono text-slate-400">คลิกเพื่อทดสอบ</span>
                    </div>

                    <div className="grid grid-cols-4 gap-2">
                      {fourAbilities.map((item) => (
                        <DossierAbilitySquare
                          key={item.ability.id}
                          item={item}
                          activeHex={dossierVisual.accentPrimaryHex}
                          passiveHex={dossierVisual.accentSecondaryHex}
                          selected={inspectedAbilityIdx === item.slotIndex}
                          onInspect={(it) => setInspectedAbilityIdx(it.slotIndex)}
                          onTrigger={(it) => {
                            const lower = it.ability.nameEn.toLowerCase();
                            if (lower.includes('shield') || lower.includes('aegis')) {
                              setActionMode('defend');
                            } else {
                              setActionMode('attack');
                            }
                          }}
                        />
                      ))}
                    </div>

                    {/* Concise Selected Ability Detail */}
                    {activeInspectedAbility && (
                      <div className="mt-2.5 border-t border-white/10 pt-2">
                        <div className="flex items-center justify-between gap-2 text-[11px]">
                          <span
                            className="truncate font-bold"
                            style={{
                              color:
                                activeInspectedAbility.kind === 'active'
                                  ? dossierVisual.accentPrimaryHex
                                  : dossierVisual.accentSecondaryHex,
                            }}
                          >
                            {activeInspectedAbility.ability.nameTh}
                          </span>
                          <span className="shrink-0 font-mono text-[10px] text-slate-400 tabular-nums">
                            {activeInspectedAbility.kind === 'active'
                              ? `คูลดาวน์ ${activeInspectedAbility.ability.cooldownSec ?? 8} วิ`
                              : 'ทักษะติดตัว'}
                          </span>
                        </div>
                        <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-slate-300">
                          {activeInspectedAbility.ability.descriptionTh}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* RIGHT ZONE (3 cols): Full-Body Technical Blueprint Hologram Box */}
                  <div className="col-span-12 h-[222px] shadow-xl xl:col-span-3">
                    <UnitBlueprintHologram
                      silhouette={dossierVisual.blueprintSilhouette}
                      code={dossierVisual.blueprintCode}
                      calloutsTh={dossierVisual.blueprintCalloutsTh}
                      accentHex={dossierVisual.accentSecondaryHex}
                      onInspect3D={() =>
                        setStageMode((m) => (m === 'concept' ? '3d' : 'concept'))
                      }
                    />
                  </div>
                </div>
              </div>

              {/* CLEAN PRODUCTION & LOGISTICS FOOTER STRIP */}
              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-3 border border-white/10 bg-[#0A121C] px-4 py-2 text-xs">
                <div className="flex flex-wrap items-center gap-3 text-slate-300 tabular-nums">
                  <span className="font-semibold text-white">
                    อาคารผลิต: {aaaSpec.productionRequirements.producerNameTh}
                  </span>
                  <span aria-hidden="true" className="text-slate-600">
                    ·
                  </span>
                  <span className="font-mono font-bold text-amber-300">
                    ₵{aaaSpec.productionRequirements.creditCost}
                  </span>
                  <span aria-hidden="true" className="text-slate-600">
                    ·
                  </span>
                  <span className="font-mono">
                    เวลาสร้าง {aaaSpec.productionRequirements.buildTimeSec} วิ
                  </span>
                  <span aria-hidden="true" className="text-slate-600">
                    ·
                  </span>
                  <span className="font-mono">
                    ประชากร {aaaSpec.combatStatistics.popCost} · พลังโจมตี/วิ{' '}
                    {statComparison.upgraded.dps}
                  </span>
                  {profile.countersStrong.length > 0 && (
                    <>
                      <span aria-hidden="true" className="text-slate-600">
                        ·
                      </span>
                      <span className="text-emerald-300">
                        ชนะทาง{' '}
                        {profile.countersStrong
                          .slice(0, 2)
                          .map((c) => c.labelTh)
                          .join(', ')}
                      </span>
                    </>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {produceFeedback && (
                    <span className="text-xs font-semibold text-emerald-300">
                      {produceFeedback}
                    </span>
                  )}
                  {onQueueUnit && (
                    <button
                      type="button"
                      disabled={!canProduceNow}
                      onClick={handleProduceClick}
                      className="flex cursor-pointer items-center gap-1.5 border px-4 py-1.5 text-xs font-bold whitespace-nowrap transition-colors disabled:cursor-not-allowed disabled:opacity-45"
                      style={{
                        backgroundColor: canProduceNow
                          ? `${dossierVisual.accentPrimaryHex}28`
                          : 'transparent',
                        borderColor: dossierVisual.accentPrimaryHex,
                        color: '#FFFFFF',
                      }}
                    >
                      <Factory className="h-3.5 w-3.5" />
                      {canProduceNow ? 'สั่งผลิตยูนิต' : 'ต่างฝ่าย'}
                    </button>
                  )}
                </div>
              </div>
            </section>
          </div>
        )}

        {/* VIEW 2: ALL FOUR FACTIONS OVERVIEW WITH NEW AAA CONCEPT ART */}
        {viewMode === 'factions' && (
          <div className="min-h-0 flex-1 overflow-y-auto p-5">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-4">
              <div>
                <h2 className="font-display text-2xl font-bold text-white">
                  อัตลักษณ์และกองกำลังทั้ง 4 ฝ่าย
                </h2>
                <p className="mt-1 text-sm text-slate-300">
                  เลือกดูแฟ้มข้อมูลยูนิตและภาพคอนเซปต์อาร์ตประจำฝ่าย พร้อมปุ่มทดลองเสียงพูดเฉพาะฝ่าย
                </p>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <Activity className="h-4 w-4 text-sky-400" />
                <span>4 ฝ่าย · 10 หมวดหมู่ · ครบ 125 ยูนิต</span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
              {FACTION_PRESENTATION_LIST.map((fac) => {
                const gFac = FACTIONS[fac.factionId];
                return (
                  <FactionSurfacePanel
                    key={fac.factionId}
                    theme={fac}
                    className="flex flex-col overflow-hidden"
                  >
                    <div className="flex items-center justify-between gap-2 border-b border-white/10 px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <FactionEmblemSvg
                          factionId={fac.factionId}
                          primaryHex={fac.emissiveHex}
                          secondaryHex={fac.secondaryHex}
                          className="h-8 w-8 shrink-0"
                        />
                        <div>
                          <div className="font-display text-base font-bold text-white">
                            {fac.nameEn}
                          </div>
                          <div className="text-xs" style={{ color: fac.emissiveHex }}>
                            {fac.nameTh}
                          </div>
                        </div>
                      </div>
                      <span className="font-mono text-xs text-slate-400">{fac.code}</span>
                    </div>

                    <div className="relative h-48 w-full overflow-hidden bg-slate-950">
                      <UnitPortrait25DStage
                        unitClassId={fac.commanderUnitId}
                        factionId={fac.factionId}
                        variant="stage"
                        interactiveTilt={false}
                        className="h-full w-full"
                      />
                      <div
                        className="pointer-events-none absolute inset-0"
                        style={{
                          background:
                            'linear-gradient(180deg, rgba(5,9,16,0.08) 0%, rgba(5,9,16,0.35) 55%, rgba(5,9,16,0.95) 100%)',
                        }}
                      />
                      <div className="absolute right-3 bottom-2.5 left-3">
                        <div className="text-sm font-bold text-white">{fac.commanderNameTh}</div>
                        <div className="text-[11px] text-slate-300">{fac.armorMaterialLabel}</div>
                      </div>
                    </div>

                    <div className="flex flex-1 flex-col gap-3 p-4 text-xs">
                      <div>
                        <div className="font-semibold text-white">ยุทธวิธีและจุดเด่นกองทัพ</div>
                        <p className="mt-1 leading-relaxed text-slate-300">{fac.combatDoctrine}</p>
                        <p className="mt-1 text-[11px] text-slate-400">{gFac.bonusSummary}</p>
                      </div>

                      <div>
                        <div className="mb-1.5 font-semibold text-slate-300">
                          เปิดแฟ้มยูนิตเด่น
                        </div>
                        <div className="grid grid-cols-2 gap-1.5">
                          {fac.sampleUnitIds.slice(0, 4).map((sampleId) => {
                            const sampleTpl = UNIT_TEMPLATES[sampleId];
                            const sampleCat = getPresentationCategoryMeta(sampleId);
                            return (
                              <button
                                key={sampleId}
                                type="button"
                                onClick={() => {
                                  setSelectedFaction(fac.factionId);
                                  setCategoryFilter('all');
                                  setSelectedUnitId(sampleId);
                                  setViewMode('dossier');
                                }}
                                className="cursor-pointer truncate border border-white/10 bg-slate-950/75 px-2 py-1.5 text-left transition-colors hover:border-white/35"
                              >
                                <div className="truncate font-semibold text-white">
                                  {sampleTpl.name}
                                </div>
                                <div className="truncate text-[10px] text-slate-400">
                                  {sampleCat.shortLabel}
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="mt-auto flex items-center gap-2 pt-2">
                        <button
                          type="button"
                          onClick={() =>
                            thaiVoiceEngine.triggerCommanderDialogue(
                              fac.factionId,
                              'game_start',
                              true,
                            )
                          }
                          className="flex shrink-0 cursor-pointer items-center gap-1.5 border px-3 py-2 text-xs font-bold whitespace-nowrap transition-colors"
                          style={{
                            backgroundColor: `${fac.emissiveHex}18`,
                            borderColor: fac.emissiveHex,
                            color: '#FFFFFF',
                          }}
                        >
                          <Volume2 className="h-3.5 w-3.5" style={{ color: fac.emissiveHex }} />
                          ทดลองเสียงพูด
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedFaction(fac.factionId);
                            setCategoryFilter('all');
                            setSelectedUnitId(fac.commanderUnitId);
                            setViewMode('dossier');
                          }}
                          className="flex flex-1 cursor-pointer items-center justify-center gap-1.5 border border-white/15 bg-slate-900 px-3 py-2 text-xs font-bold whitespace-nowrap text-slate-100 transition-colors hover:border-white/40 hover:text-white"
                        >
                          <Wrench className="h-3.5 w-3.5" />
                          เปิดแฟ้มยูนิต
                        </button>
                      </div>
                    </div>
                  </FactionSurfacePanel>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
