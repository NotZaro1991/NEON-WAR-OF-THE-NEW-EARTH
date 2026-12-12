import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  Camera,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Code2,
  Eye,
  Globe2,
  Image as ImageIcon,
  Lock,
  Pin,
  RotateCw,
  Shield,
  Sun,
  Trophy,
  Unlock,
  User,
  X,
} from 'lucide-react';
import { globalAiLearningManager } from '../game/ai/NeonPersistentLearning';
import {
  ACHIEVEMENT_CATEGORIES,
  ACHIEVEMENT_DEFINITIONS,
  AchievementCategory,
  AchievementDefinition,
  AchievementsSnapshot,
  MedalTier,
} from '../game/data/achievements';
import {
  CANONICAL_FACTION_ORDER,
  COLLECTION_GALLERY_ITEMS,
  CollectionImageItem,
  CollectionRarity,
  CommanderAnimationState,
  deriveWarMapMarkers,
  evaluateCollectionItemProgress,
  FACTION_HALL_CONFIGS,
  FactionHallSnapshot,
  FactionHallTabId,
  FactionHallUnlockNotification,
  getFactionCollectionItems,
  MILITARY_TROPHY_CATALOG,
  TrophyCategoryId,
  UE5_FACTION_HALL_ARCHITECTURE,
} from '../game/data/factionHallData';
import { FactionId } from '../game/data/factions';
import {
  MilitaryHonorsSnapshot,
  MilitaryMedalDefinition,
} from '../game/data/militaryHonors';
import { MatchOutcome } from '../game/simulation/types';
import { FactionHall3DStage, HallCameraPreset } from './FactionHall3DStage';
import { Medal3DCanvas } from './Medal3DCanvas';

interface FactionHallModalProps {
  open: boolean;
  initialFactionId: FactionId;
  achievementsSnapshot: AchievementsSnapshot;
  honorsSnapshot: MilitaryHonorsSnapshot;
  hallSnapshot: FactionHallSnapshot;
  recentNotifications: FactionHallUnlockNotification[];
  onDismissNotification: (id: string) => void;
  onTogglePinImage: (factionId: FactionId, assetId: string) => void;
  onMarkImageSeen: (assetId: string) => void;
  onSelectFaction?: (factionId: FactionId) => void;
  onClose: () => void;
}

const HALL_TABS: Array<{ id: FactionHallTabId; labelEn: string; labelTh: string }> = [
  { id: 'overview', labelEn: 'FACTION OVERVIEW', labelTh: 'ภาพรวมศูนย์บัญชาการ' },
  { id: 'commander', labelEn: 'COMMANDER', labelTh: 'ผู้บัญชาการ 3 มิติ' },
  { id: 'collection', labelEn: 'IMAGE COLLECTION', labelTh: 'แกลเลอรีภาพสะสม' },
  { id: 'medals', labelEn: 'MEDALS', labelTh: '50 เหรียญตรา' },
  { id: 'war_map', labelEn: 'WAR MAP', labelTh: 'แผนที่ยุทธศาสตร์' },
  { id: 'trophies', labelEn: 'TROPHIES', labelTh: 'ถ้วยรางวัลและวัตถุพิเศษ' },
  { id: 'archive', labelEn: 'MILITARY ARCHIVE', labelTh: 'หอจดหมายเหตุสมรภูมิ' },
];

const RARITY_LABELS: Record<
  CollectionRarity,
  { labelTh: string; labelEn: string; textClass: string; borderHex: string }
> = {
  common: {
    labelTh: 'ระดับมาตรฐาน',
    labelEn: 'COMMON',
    textClass: 'text-slate-300',
    borderHex: 'rgba(148, 163, 184, 0.35)',
  },
  rare: {
    labelTh: 'ระดับหายาก',
    labelEn: 'RARE',
    textClass: 'text-sky-300',
    borderHex: 'rgba(56, 189, 248, 0.5)',
  },
  epic: {
    labelTh: 'ระดับมหากาพย์',
    labelEn: 'EPIC',
    textClass: 'text-purple-300',
    borderHex: 'rgba(192, 132, 252, 0.55)',
  },
  legendary: {
    labelTh: 'ระดับตำนาน',
    labelEn: 'LEGENDARY',
    textClass: 'text-amber-300',
    borderHex: 'rgba(250, 204, 21, 0.65)',
  },
};

const TIER_LABELS: Record<MedalTier, { labelTh: string; colorClass: string }> = {
  bronze: { labelTh: 'บรอนซ์', colorClass: 'text-amber-400' },
  silver: { labelTh: 'ซิลเวอร์', colorClass: 'text-slate-200' },
  gold: { labelTh: 'โกลด์', colorClass: 'text-yellow-300' },
  platinum: { labelTh: 'แพลทินัม', colorClass: 'text-purple-300' },
};

const TROPHY_CATEGORY_FILTERS: Array<{ id: TrophyCategoryId | 'all'; labelTh: string }> = [
  { id: 'all', labelTh: 'ทุกหมวดหมู่' },
  { id: 'major_battle', labelTh: 'ถ้วยสมรภูมิใหญ่' },
  { id: 'campaign_award', labelTh: 'รางวัลแคมเปญ' },
  { id: 'rare_collectible', labelTh: 'ของสะสมหายาก' },
  { id: 'commander_achievement', labelTh: 'เกียรติผู้บัญชาการ' },
  { id: 'special_artifact', labelTh: 'วัตถุโบราณพิเศษ' },
];

function buildMedal3DDefinition(def: AchievementDefinition): MilitaryMedalDefinition {
  const tierColors: Record<
    MedalTier,
    { primary: string; secondary: string; emissive: string; ribbon: string; stripe: string }
  > = {
    bronze: {
      primary: '#b87333',
      secondary: '#78350f',
      emissive: '#f59e0b',
      ribbon: '#7c2d12',
      stripe: '#fbbf24',
    },
    silver: {
      primary: '#cbd5e1',
      secondary: '#64748b',
      emissive: '#38bdf8',
      ribbon: '#1e3a8a',
      stripe: '#e2e8f0',
    },
    gold: {
      primary: '#eab308',
      secondary: '#a16207',
      emissive: '#fde047',
      ribbon: '#7f1d1d',
      stripe: '#facc15',
    },
    platinum: {
      primary: '#e2e8f0',
      secondary: '#7e22ce',
      emissive: '#c084fc',
      ribbon: '#3b0764',
      stripe: '#f0abfc',
    },
  };
  const pal = tierColors[def.tier];
  const shapes: MilitaryMedalDefinition['design']['shape'][] = [
    'star_8',
    'shield_crest',
    'diamond_prism',
    'cross_iron',
    'octagon_plate',
    'hex_wing',
    'spear_crest',
    'laurel_disc',
  ];
  const idx = parseInt(def.medalId.replace(/\D/g, ''), 10) || 1;
  return {
    id: def.medalId,
    code: def.medalId,
    factionId: def.factionId === 'ALL_FACTIONS' ? FactionId.NovaAlliance : def.factionId,
    nameTh: def.titleTh,
    nameEn: def.titleEn,
    descriptionTh: def.descriptionTh,
    descriptionEn: def.description,
    rarity: def.tier,
    bonusPct: 0.05,
    attribute: 'allAround',
    specialAbilityTh: def.architecturalDesign,
    unlockCondition: {
      metric: 'victories',
      threshold: def.target,
      labelTh: def.descriptionTh,
      labelEn: def.description,
    },
    design: {
      shape: shapes[idx % shapes.length],
      insignia: def.centralIcon,
      primaryMetalHex: pal.primary,
      secondaryMetalHex: pal.secondary,
      emissiveHex: pal.emissive,
      ribbonPrimaryHex: pal.ribbon,
      ribbonStripeHex: pal.stripe,
      metalness: 0.92,
      roughness: 0.2,
    },
  };
}

function formatDurationTh(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m} นาที ${String(s).padStart(2, '0')} วินาที`;
}

export const FactionHallModal: React.FC<FactionHallModalProps> = ({
  open,
  initialFactionId,
  achievementsSnapshot,
  honorsSnapshot,
  hallSnapshot,
  recentNotifications,
  onDismissNotification,
  onTogglePinImage,
  onMarkImageSeen,
  onSelectFaction,
  onClose,
}) => {
  const [activeFactionId, setActiveFactionId] = useState<FactionId>(initialFactionId);
  const [activeTab, setActiveTab] = useState<FactionHallTabId>('overview');

  // 3D Stage interactive controls
  const [animationState, setAnimationState] = useState<CommanderAnimationState>('idle');
  const [cameraPreset, setCameraPreset] = useState<HallCameraPreset>('hall_wide');
  const [dynamicLighting, setDynamicLighting] = useState(true);
  const [autoRotate, setAutoRotate] = useState(true);
  const [controlsCollapsed, setControlsCollapsed] = useState(false);

  // Gallery filters & Lightbox
  const [galleryScope, setGalleryScope] = useState<'faction' | 'all'>('faction');
  const [rarityFilter, setRarityFilter] = useState<CollectionRarity | 'all'>('all');
  const [lightboxAssetId, setLightboxAssetId] = useState<string | null>(null);

  // Medal Hall filters & selection
  const [medalCategory, setMedalCategory] = useState<AchievementCategory | 'all' | 'faction'>('all');
  const [selectedMedalId, setSelectedMedalId] = useState<string>(ACHIEVEMENT_DEFINITIONS[0].medalId);

  // Trophy filters & selection
  const [trophyCategory, setTrophyCategory] = useState<TrophyCategoryId | 'all'>('all');
  const [selectedTrophyId, setSelectedTrophyId] = useState<string>(MILITARY_TROPHY_CATALOG[0].trophyId);

  // Archive sub-view
  const [archiveSubView, setArchiveSubView] = useState<'battles' | 'heroes' | 'ue5_architecture'>(
    'battles',
  );

  useEffect(() => {
    if (open) {
      setActiveFactionId(initialFactionId);
    }
  }, [open, initialFactionId]);

  useEffect(() => {
    if (activeTab === 'commander') {
      setCameraPreset('commander_hero');
    } else if (activeTab === 'overview') {
      setCameraPreset('hall_wide');
    }
  }, [activeTab]);

  // Keyboard shortcuts for closing or lightbox browsing
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (lightboxAssetId) setLightboxAssetId(null);
        else onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, lightboxAssetId, onClose]);

  const activeConfig = FACTION_HALL_CONFIGS[activeFactionId];
  const unlockedAssetSet = useMemo(
    () => new Set(hallSnapshot.unlockedAssetIds),
    [hallSnapshot.unlockedAssetIds],
  );
  const wonFactions = useMemo(() => {
    const set = new Set<FactionId>();
    for (const rec of hallSnapshot.battleArchive) {
      if (rec.outcome === MatchOutcome.Victory) set.add(rec.playerFactionId);
    }
    return Array.from(set);
  }, [hallSnapshot.battleArchive]);

  const factionGalleryItems = useMemo(
    () => getFactionCollectionItems(activeFactionId),
    [activeFactionId],
  );

  const factionUnlockedCount = useMemo(
    () => factionGalleryItems.filter((item) => unlockedAssetSet.has(item.assetId)).length,
    [factionGalleryItems, unlockedAssetSet],
  );

  const filteredGalleryItems = useMemo(() => {
    const base = galleryScope === 'faction' ? factionGalleryItems : COLLECTION_GALLERY_ITEMS;
    if (rarityFilter === 'all') return base;
    return base.filter((item) => item.rarity === rarityFilter);
  }, [galleryScope, factionGalleryItems, rarityFilter]);

  const pinnedItems = useMemo(() => {
    const pinnedIds = hallSnapshot.pinnedGalleryByFaction[activeFactionId] ?? [];
    return pinnedIds
      .map((id) => COLLECTION_GALLERY_ITEMS.find((item) => item.assetId === id))
      .filter((item): item is CollectionImageItem => Boolean(item));
  }, [hallSnapshot.pinnedGalleryByFaction, activeFactionId]);

  const lightboxIndex = useMemo(
    () => filteredGalleryItems.findIndex((i) => i.assetId === lightboxAssetId),
    [filteredGalleryItems, lightboxAssetId],
  );
  const lightboxItem =
    lightboxIndex >= 0
      ? filteredGalleryItems[lightboxIndex]
      : COLLECTION_GALLERY_ITEMS.find((i) => i.assetId === lightboxAssetId) ?? null;

  // Medals integration
  const unlockedMedalSet = useMemo(
    () => new Set(Object.keys(achievementsSnapshot.unlocked)),
    [achievementsSnapshot.unlocked],
  );
  const filteredMedals = useMemo(() => {
    if (medalCategory === 'all') return ACHIEVEMENT_DEFINITIONS;
    if (medalCategory === 'faction') {
      return ACHIEVEMENT_DEFINITIONS.filter(
        (m) => m.factionId === activeFactionId || m.factionId === 'ALL_FACTIONS',
      );
    }
    return ACHIEVEMENT_DEFINITIONS.filter((m) => m.category === medalCategory);
  }, [medalCategory, activeFactionId]);

  const selectedMedal = useMemo(
    () =>
      ACHIEVEMENT_DEFINITIONS.find((m) => m.medalId === selectedMedalId) ??
      filteredMedals[0] ??
      ACHIEVEMENT_DEFINITIONS[0],
    [selectedMedalId, filteredMedals],
  );
  const selectedMedal3D = useMemo(() => buildMedal3DDefinition(selectedMedal), [selectedMedal]);
  const selectedMedalUnlocked = unlockedMedalSet.has(selectedMedal.id);

  // Trophies evaluation
  const evaluatedTrophies = useMemo(
    () =>
      MILITARY_TROPHY_CATALOG.map((trophy) => ({
        trophy,
        progress: trophy.evaluateProgress(
          achievementsSnapshot,
          honorsSnapshot,
          hallSnapshot.unlockedCount,
        ),
      })),
    [achievementsSnapshot, honorsSnapshot, hallSnapshot.unlockedCount],
  );

  const unlockedTrophyCount = useMemo(
    () => evaluatedTrophies.filter((e) => e.progress.unlocked).length,
    [evaluatedTrophies],
  );

  const filteredTrophies = useMemo(() => {
    if (trophyCategory === 'all') return evaluatedTrophies;
    return evaluatedTrophies.filter((e) => e.trophy.category === trophyCategory);
  }, [evaluatedTrophies, trophyCategory]);

  const selectedTrophyEntry = useMemo(
    () =>
      evaluatedTrophies.find((e) => e.trophy.trophyId === selectedTrophyId) ?? evaluatedTrophies[0],
    [evaluatedTrophies, selectedTrophyId],
  );

  // War Map & Real Battle Archive
  const warMapMarkers = useMemo(
    () => deriveWarMapMarkers(hallSnapshot.battleArchive),
    [hallSnapshot.battleArchive],
  );

  const aiRecentMatches = useMemo(
    () => globalAiLearningManager.getSummary().recentMatches,
    [open, hallSnapshot.battleArchive.length],
  );

  if (!open) return null;

  const handleSwitchFaction = (nextFaction: FactionId) => {
    setActiveFactionId(nextFaction);
    onSelectFaction?.(nextFaction);
  };

  const openLightbox = (item: CollectionImageItem) => {
    setLightboxAssetId(item.assetId);
    if (unlockedAssetSet.has(item.assetId)) {
      onMarkImageSeen(item.assetId);
    }
  };

  const stepLightbox = (delta: number) => {
    if (filteredGalleryItems.length === 0) return;
    const currentIdx = Math.max(0, lightboxIndex);
    const nextIdx =
      (currentIdx + delta + filteredGalleryItems.length) % filteredGalleryItems.length;
    openLightbox(filteredGalleryItems[nextIdx]);
  };

  const overallCollectionPct = Math.round(
    (hallSnapshot.unlockedCount / Math.max(1, hallSnapshot.totalCount)) * 100,
  );
  const overallMedalPct = Math.round(
    (achievementsSnapshot.unlockedCount / Math.max(1, achievementsSnapshot.totalCount)) * 100,
  );

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col overflow-hidden text-slate-100"
      style={{ backgroundColor: activeConfig.theme.surfaceBg }}
      role="dialog"
      aria-modal="true"
      aria-label={`Faction Hall ${activeConfig.nameEn}`}
    >
      {/* Top Bar: Clean 3-Zone Institutional Header */}
      <header
        className="flex shrink-0 items-center justify-between gap-6 border-b px-6 py-3"
        style={{
          backgroundColor: activeConfig.theme.panelBg,
          borderColor: activeConfig.theme.borderHex,
        }}
      >
        <div className="flex min-w-0 items-center gap-3">
          <span
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded border text-xs font-bold"
            style={{
              borderColor: activeConfig.theme.primaryHex,
              color: activeConfig.theme.accentHex,
              backgroundColor: `${activeConfig.theme.primaryHex}20`,
            }}
          >
            0{activeConfig.orderIndex}
          </span>
          <h1 className="truncate font-display text-base font-bold tracking-wider text-white whitespace-nowrap">
            {activeConfig.nameEn} · {activeConfig.architectureNameTh}
          </h1>
        </div>

        {/* Canonical 4-Faction Headquarters Switcher */}
        <nav
          className="flex items-center gap-1.5 overflow-x-auto"
          aria-label="Faction Headquarters Switcher"
        >
          {CANONICAL_FACTION_ORDER.map((fId) => {
            const cfg = FACTION_HALL_CONFIGS[fId];
            const isActive = fId === activeFactionId;
            return (
              <button
                key={fId}
                type="button"
                onClick={() => handleSwitchFaction(fId)}
                className="cursor-pointer rounded px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
                style={{
                  backgroundColor: isActive ? `${cfg.theme.primaryHex}2c` : 'rgba(15, 23, 42, 0.7)',
                  border: `1px solid ${isActive ? cfg.theme.primaryHex : 'rgba(148, 163, 184, 0.2)'}`,
                  color: isActive ? '#ffffff' : '#94a3b8',
                }}
              >
                {cfg.nameEn}
              </button>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-4">
          <div className="hidden items-center gap-2 text-xs text-slate-300 tabular-nums lg:flex">
            <span>สะสม {hallSnapshot.unlockedCount}/40</span>
            <span aria-hidden="true">·</span>
            <span>
              เหรียญตรา {achievementsSnapshot.unlockedCount}/{achievementsSnapshot.totalCount}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              ถ้วยรางวัล {unlockedTrophyCount}/{MILITARY_TROPHY_CATALOG.length}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex cursor-pointer items-center gap-1.5 rounded border border-slate-600/60 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-100 transition-colors hover:border-slate-400 hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            <X className="h-3.5 w-3.5" />
            ปิดห้องโถง
          </button>
        </div>
      </header>

      {/* Primary 7-Tab Navigation Bar */}
      <div
        className="flex shrink-0 items-center gap-1 overflow-x-auto border-b px-6 py-2"
        style={{
          backgroundColor: 'rgba(8, 12, 22, 0.96)',
          borderColor: 'rgba(148, 163, 184, 0.16)',
        }}
        role="tablist"
        aria-label="Faction Hall Sections"
      >
        {HALL_TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.id)}
              className="cursor-pointer rounded px-3.5 py-2 text-xs font-semibold tracking-wide transition-colors whitespace-nowrap shrink-0"
              style={{
                backgroundColor: isActive ? `${activeConfig.theme.primaryHex}24` : 'transparent',
                color: isActive ? '#ffffff' : '#94a3b8',
                borderBottom: isActive
                  ? `2px solid ${activeConfig.theme.primaryHex}`
                  : '2px solid transparent',
              }}
            >
              {tab.labelEn}
            </button>
          );
        })}
      </div>

      {/* Real-time Unlock Notification Banner */}
      {recentNotifications.length > 0 && (
        <div
          className="flex shrink-0 items-center justify-between gap-4 border-b px-6 py-2 text-xs"
          style={{
            backgroundColor: `${activeConfig.theme.primaryHex}22`,
            borderColor: activeConfig.theme.borderHex,
          }}
        >
          <div className="flex items-center gap-2 font-medium text-amber-200">
            <Unlock className="h-4 w-4 shrink-0" />
            <span>{recentNotifications[0].titleTh}</span>
            <span aria-hidden="true">·</span>
            <span className="text-slate-300">{recentNotifications[0].subtitleTh}</span>
          </div>
          <button
            type="button"
            onClick={() => onDismissNotification(recentNotifications[0].id)}
            className="cursor-pointer text-xs text-slate-300 hover:text-white"
          >
            รับทราบ
          </button>
        </div>
      )}

      {/* Main Content Area */}
      <main className="min-h-0 flex-1 overflow-y-auto p-5 lg:p-6">
        {/* ======================== TAB 1: FACTION OVERVIEW ======================== */}
        {activeTab === 'overview' && (
          <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Primary 3D Architectural Hall Viewport (8 Columns) */}
            <section className="flex flex-col overflow-hidden rounded-lg border border-slate-700/60 bg-slate-950 lg:col-span-8">
              <div className="flex items-center justify-between border-b border-slate-800 px-4 py-2.5">
                <div className="flex items-center gap-2 text-xs text-slate-300">
                  <span className="font-semibold text-white">{activeConfig.architectureNameEn}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeConfig.themeSummaryTh}</span>
                </div>
                <span className="text-xs text-slate-400">ลากเพื่อหมุน 360° · เลื่อนล้อเมาส์เพื่อซูม</span>
              </div>

              <div className="relative h-[430px] w-full lg:h-[520px]">
                <FactionHall3DStage
                  factionId={activeFactionId}
                  stageMode="hall_commander"
                  animationState={animationState}
                  cameraPreset={cameraPreset}
                  dynamicLighting={dynamicLighting}
                  autoRotate={autoRotate}
                />

                {/* Unified Collapsible Bottom Control Dock (Zero Viewport Occlusion) */}
                <div className="pointer-events-none absolute inset-x-0 bottom-3 flex flex-col items-center px-4">
                  <button
                    type="button"
                    onClick={() => setControlsCollapsed((v) => !v)}
                    className="pointer-events-auto mb-1 flex cursor-pointer items-center gap-1 rounded border border-slate-700/80 bg-slate-950/90 px-3 py-1 text-[11px] font-medium text-slate-300 hover:text-white"
                  >
                    {controlsCollapsed ? (
                      <>
                        <ChevronUp className="h-3 w-3" /> แสดงแถบควบคุม 3 มิติ
                      </>
                    ) : (
                      <>
                        <ChevronDown className="h-3 w-3" /> ซ่อนแถบควบคุม
                      </>
                    )}
                  </button>

                  {!controlsCollapsed && (
                    <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-2 rounded-lg border border-slate-700/80 bg-slate-950/92 px-3 py-2">
                      {(
                        [
                          ['hall_wide', 'มุมกว้างโถง'],
                          ['commander_hero', 'ผู้บัญชาการ'],
                          ['armor_detail', 'ซูมชุดเกราะ'],
                          ['pedestal_low', 'มุมเสยแท่นเกียรติยศ'],
                        ] as Array<[HallCameraPreset, string]>
                      ).map(([presetId, label]) => (
                        <button
                          key={presetId}
                          type="button"
                          onClick={() => setCameraPreset(presetId)}
                          className="cursor-pointer rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap"
                          style={{
                            backgroundColor:
                              cameraPreset === presetId
                                ? `${activeConfig.theme.primaryHex}33`
                                : 'rgba(30, 41, 59, 0.7)',
                            color: cameraPreset === presetId ? '#ffffff' : '#cbd5e1',
                          }}
                        >
                          {label}
                        </button>
                      ))}
                      <span className="h-4 w-px bg-slate-700" aria-hidden="true" />
                      <button
                        type="button"
                        onClick={() => setAutoRotate((v) => !v)}
                        className="flex cursor-pointer items-center gap-1 rounded bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-200 hover:bg-slate-700 whitespace-nowrap"
                      >
                        <RotateCw className="h-3 w-3" />
                        {autoRotate ? 'หมุนอัตโนมัติ: เปิด' : 'หมุนอัตโนมัติ: ปิด'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setDynamicLighting((v) => !v)}
                        className="flex cursor-pointer items-center gap-1 rounded bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-200 hover:bg-slate-700 whitespace-nowrap"
                      >
                        <Sun className="h-3 w-3" />
                        {dynamicLighting ? 'แสงไดนามิก: เปิด' : 'แสงไดนามิก: ปิด'}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </section>

            {/* Right Curatorial Dossier Column (4 Columns) */}
            <aside className="flex flex-col gap-5 lg:col-span-4">
              {/* Commander Portrait Preservation Card */}
              <div
                className="overflow-hidden rounded-lg border"
                style={{
                  backgroundColor: activeConfig.theme.panelBg,
                  borderColor: activeConfig.theme.borderHex,
                }}
              >
                <div className="flex items-stretch gap-4 p-4">
                  <div className="h-28 w-24 shrink-0 overflow-hidden rounded border border-white/15 bg-slate-900">
                    <img
                      src={activeConfig.commanderPortraitPath}
                      alt={activeConfig.commanderNameEn}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover object-top"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs text-slate-400">
                      {activeConfig.code} · {activeConfig.nameEn}
                    </div>
                    <h2 className="mt-1 text-lg font-bold text-white">
                      {activeConfig.commanderNameEn}
                    </h2>
                    <div className="text-xs font-medium" style={{ color: activeConfig.theme.accentHex }}>
                      {activeConfig.commanderNameTh}
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-slate-300">
                      “{activeConfig.commanderQuoteTh}”
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-between border-t border-white/10 px-4 py-2.5">
                  <span className="text-xs text-slate-400">{activeConfig.commanderTitleTh}</span>
                  <button
                    type="button"
                    onClick={() => setActiveTab('commander')}
                    className="cursor-pointer text-xs font-semibold hover:underline"
                    style={{ color: activeConfig.theme.accentHex }}
                  >
                    ตรวจโมเดล 3 มิติ
                  </button>
                </div>
              </div>

              {/* Museum Progress Summary */}
              <div
                className="rounded-lg border p-4"
                style={{
                  backgroundColor: activeConfig.theme.panelBg,
                  borderColor: 'rgba(148, 163, 184, 0.2)',
                }}
              >
                <h3 className="text-sm font-semibold text-white">ความคืบหน้าหอเกียรติยศ</h3>
                <div className="mt-3 space-y-3">
                  <div>
                    <div className="flex justify-between text-xs text-slate-300 tabular-nums">
                      <span>ภาพสะสมฝ่าย {activeConfig.nameEn}</span>
                      <span>{factionUnlockedCount} / 10 ภาพ</span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded bg-slate-800">
                      <div
                        className="h-full transition-all"
                        style={{
                          width: `${(factionUnlockedCount / 10) * 100}%`,
                          backgroundColor: activeConfig.theme.primaryHex,
                        }}
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-xs text-slate-300 tabular-nums">
                      <span>แกลเลอรีรวมทั้ง 4 ฝ่าย</span>
                      <span>
                        {hallSnapshot.unlockedCount} / 40 ({overallCollectionPct}%)
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded bg-slate-800">
                      <div
                        className="h-full transition-all"
                        style={{
                          width: `${overallCollectionPct}%`,
                          backgroundColor: activeConfig.theme.secondaryHex,
                        }}
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-xs text-slate-300 tabular-nums">
                      <span>ทำเนียบ 50 เหรียญตราเกียรติยศ</span>
                      <span>
                        {achievementsSnapshot.unlockedCount} / {achievementsSnapshot.totalCount} (
                        {overallMedalPct}%)
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded bg-slate-800">
                      <div
                        className="h-full bg-amber-400 transition-all"
                        style={{ width: `${overallMedalPct}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Hall Wall Featured Gallery Plates */}
              <div
                className="rounded-lg border p-4"
                style={{
                  backgroundColor: activeConfig.theme.panelBg,
                  borderColor: 'rgba(148, 163, 184, 0.2)',
                }}
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-white">ภาพที่จัดแสดงบนผนังโถง</h3>
                  <button
                    type="button"
                    onClick={() => setActiveTab('collection')}
                    className="cursor-pointer text-xs font-medium hover:underline"
                    style={{ color: activeConfig.theme.accentHex }}
                  >
                    เปิดแกลเลอรี 10 ภาพ
                  </button>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2.5">
                  {pinnedItems.map((item) => (
                    <button
                      key={item.assetId}
                      type="button"
                      onClick={() => openLightbox(item)}
                      className="group relative aspect-[3/4] cursor-pointer overflow-hidden rounded border border-white/15 bg-slate-900 text-left"
                    >
                      <img
                        src={item.imagePath}
                        alt={item.titleTh}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                      />
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent p-2">
                        <div className="truncate text-[11px] font-semibold text-white">
                          #{String(item.index).padStart(2, '0')} · {item.titleTh}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </aside>

            {/* Full-Width Architectural & Doctrinal Summary Strip */}
            <section
              className="rounded-lg border p-5 lg:col-span-12"
              style={{
                backgroundColor: activeConfig.theme.panelBg,
                borderColor: 'rgba(148, 163, 184, 0.2)',
              }}
            >
              <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                <div>
                  <h3 className="text-xs font-semibold tracking-wider text-slate-400">
                    สถาปัตยกรรมศูนย์บัญชาการ
                  </h3>
                  <p className="mt-1.5 text-sm font-semibold text-white">
                    {activeConfig.architectureNameTh}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-300">
                    {activeConfig.architectureDescriptionTh}
                  </p>
                </div>
                <div>
                  <h3 className="text-xs font-semibold tracking-wider text-slate-400">
                    ประวัติหอเกียรติยศ
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                    {activeConfig.hallLoreSummaryTh}
                  </p>
                </div>
                <div>
                  <h3 className="text-xs font-semibold tracking-wider text-slate-400">
                    หลักนิยมยุทธศาสตร์ประจำฝ่าย
                  </h3>
                  <ul className="mt-1.5 space-y-1 text-xs text-slate-300">
                    {activeConfig.doctrinalPillarsTh.map((pillar, i) => (
                      <li key={i}>
                        0{i + 1}. {pillar}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* ======================== TAB 2: COMMANDER (3D + PORTRAIT) ======================== */}
        {activeTab === 'commander' && (
          <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Interactive 3D Commander Inspection Stage */}
            <section className="flex flex-col overflow-hidden rounded-lg border border-slate-700/60 bg-slate-950 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 px-4 py-2.5">
                <div className="flex items-center gap-2 text-xs text-slate-300">
                  <User className="h-3.5 w-3.5" style={{ color: activeConfig.theme.accentHex }} />
                  <span className="font-semibold text-white">
                    3D Commander Inspection · {activeConfig.commanderNameEn}
                  </span>
                </div>
                <span className="text-xs text-slate-400">หมุน 360° ด้วยเมาส์ · ซูมด้วยล้อเมาส์</span>
              </div>

              <div className="relative h-[460px] w-full lg:h-[560px]">
                <FactionHall3DStage
                  factionId={activeFactionId}
                  stageMode="hall_commander"
                  animationState={animationState}
                  cameraPreset={cameraPreset}
                  dynamicLighting={dynamicLighting}
                  autoRotate={autoRotate}
                />

                {/* Bottom Interactive Animation & Camera Dock */}
                <div className="pointer-events-none absolute inset-x-0 bottom-3 flex flex-col items-center px-4">
                  <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-2 rounded-lg border border-slate-700/80 bg-slate-950/92 px-3 py-2">
                    <span className="text-[11px] font-medium text-slate-400">แอนิเมชัน:</span>
                    {(
                      [
                        ['idle', 'Idle · ยืนสงบ'],
                        ['breathing', 'Breathing · หายใจ'],
                        ['victory', 'Victory · ฉลองชัย'],
                        ['presentation', 'Presentation · นำเสนอทัพ'],
                      ] as Array<[CommanderAnimationState, string]>
                    ).map(([animId, label]) => (
                      <button
                        key={animId}
                        type="button"
                        onClick={() => setAnimationState(animId)}
                        className="cursor-pointer rounded px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap"
                        style={{
                          backgroundColor:
                            animationState === animId
                              ? activeConfig.theme.primaryHex
                              : 'rgba(30, 41, 59, 0.8)',
                          color: '#ffffff',
                        }}
                      >
                        {label}
                      </button>
                    ))}
                    <span className="h-4 w-px bg-slate-700" aria-hidden="true" />
                    <button
                      type="button"
                      onClick={() =>
                        setCameraPreset((p) =>
                          p === 'commander_hero'
                            ? 'armor_detail'
                            : p === 'armor_detail'
                              ? 'pedestal_low'
                              : p === 'pedestal_low'
                                ? 'hall_wide'
                                : 'commander_hero',
                        )
                      }
                      className="flex cursor-pointer items-center gap-1 rounded bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-200 hover:bg-slate-700 whitespace-nowrap"
                    >
                      <Camera className="h-3 w-3" /> เปลี่ยนมุมกล้อง
                    </button>
                    <button
                      type="button"
                      onClick={() => setAutoRotate((v) => !v)}
                      className="flex cursor-pointer items-center gap-1 rounded bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-200 hover:bg-slate-700 whitespace-nowrap"
                    >
                      <RotateCw className="h-3 w-3" /> {autoRotate ? 'หยุดหมุน' : 'หมุน 360°'}
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* Official Existing Portrait Artwork & Full Commander Biography */}
            <aside className="flex flex-col gap-5 lg:col-span-5">
              <div
                className="overflow-hidden rounded-lg border"
                style={{
                  backgroundColor: activeConfig.theme.panelBg,
                  borderColor: activeConfig.theme.borderHex,
                }}
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-950">
                  <img
                    src={activeConfig.commanderPortraitPath}
                    alt={`${activeConfig.commanderNameEn} Official Portrait`}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover object-top"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/45 to-transparent p-4">
                    <div className="text-xs text-slate-300">
                      ภาพต้นฉบับผู้บัญชาการ · {activeConfig.nameEn}
                    </div>
                    <h2 className="mt-0.5 text-2xl font-bold text-white">
                      {activeConfig.commanderNameEn}
                    </h2>
                    <div className="text-sm font-medium" style={{ color: activeConfig.theme.accentHex }}>
                      {activeConfig.commanderNameTh}
                    </div>
                  </div>
                </div>

                <div className="space-y-4 p-5">
                  <p className="text-sm leading-relaxed text-slate-200">
                    {activeConfig.commanderBioTh}
                  </p>
                  <div className="border-t border-white/10 pt-3">
                    <p className="text-sm italic text-slate-300">
                      “{activeConfig.commanderQuoteTh}”
                    </p>
                  </div>
                  <dl className="grid grid-cols-2 gap-3 border-t border-white/10 pt-4 text-xs">
                    <div>
                      <dt className="text-slate-400">ตำแหน่งบัญชาการ</dt>
                      <dd className="mt-0.5 font-semibold text-white">
                        {activeConfig.commanderTitleTh}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-400">ฐานที่มั่นหลัก</dt>
                      <dd className="mt-0.5 font-semibold text-white">
                        {activeConfig.homeSectorNameTh}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-400">ชุดภาพสะสมประจำฝ่าย</dt>
                      <dd className="mt-0.5 font-semibold text-white tabular-nums">
                        ภาพที่ #{activeConfig.collectionRange[0]}–#{activeConfig.collectionRange[1]}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-400">สถิติชัยชนะฝ่ายนี้</dt>
                      <dd className="mt-0.5 font-semibold text-white tabular-nums">
                        {
                          hallSnapshot.battleArchive.filter(
                            (b) =>
                              b.playerFactionId === activeFactionId &&
                              b.outcome === MatchOutcome.Victory,
                          ).length
                        }{' '}
                        ครั้ง
                      </dd>
                    </div>
                  </dl>
                </div>
              </div>
            </aside>
          </div>
        )}

        {/* ======================== TAB 3: IMAGE COLLECTION (40 ATTACHED ASSETS) ======================== */}
        {activeTab === 'collection' && (
          <div className="mx-auto max-w-[1440px] space-y-5">
            {/* Filter & Scope Toolbar */}
            <div
              className="flex flex-wrap items-center justify-between gap-4 rounded-lg border p-4"
              style={{
                backgroundColor: activeConfig.theme.panelBg,
                borderColor: activeConfig.theme.borderHex,
              }}
            >
              <div>
                <h2 className="text-lg font-bold text-white">
                  แกลเลอรีภาพสะสม{' '}
                  {galleryScope === 'faction'
                    ? `${activeConfig.nameEn} (ภาพที่ ${activeConfig.collectionRange[0]}–${activeConfig.collectionRange[1]})`
                    : 'ทั้ง 4 มหาอำนาจ (ภาพที่ 1–40)'}
                </h2>
                <div className="mt-1 flex items-center gap-2 text-xs text-slate-400 tabular-nums">
                  <span>
                    ปลดล็อกฝ่ายนี้ {factionUnlockedCount}/10
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    ปลดล็อกรวม {hallSnapshot.unlockedCount}/40 ภาพ ({overallCollectionPct}%)
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>บันทึกอัตโนมัติพร้อม FNV-1a Checksum</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="flex rounded bg-slate-900 p-1">
                  <button
                    type="button"
                    onClick={() => setGalleryScope('faction')}
                    className="cursor-pointer rounded px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap"
                    style={{
                      backgroundColor:
                        galleryScope === 'faction' ? activeConfig.theme.primaryHex : 'transparent',
                      color: galleryScope === 'faction' ? '#ffffff' : '#94a3b8',
                    }}
                  >
                    เฉพาะ {activeConfig.nameEn} (10)
                  </button>
                  <button
                    type="button"
                    onClick={() => setGalleryScope('all')}
                    className="cursor-pointer rounded px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap"
                    style={{
                      backgroundColor:
                        galleryScope === 'all' ? activeConfig.theme.primaryHex : 'transparent',
                      color: galleryScope === 'all' ? '#ffffff' : '#94a3b8',
                    }}
                  >
                    ทั้งหมด 4 ฝ่าย (40)
                  </button>
                </div>

                <div className="flex rounded bg-slate-900 p-1">
                  {(['all', 'common', 'rare', 'epic', 'legendary'] as const).map((rar) => (
                    <button
                      key={rar}
                      type="button"
                      onClick={() => setRarityFilter(rar)}
                      className="cursor-pointer rounded px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap"
                      style={{
                        backgroundColor:
                          rarityFilter === rar ? 'rgba(51, 65, 85, 0.9)' : 'transparent',
                        color: rarityFilter === rar ? '#ffffff' : '#94a3b8',
                      }}
                    >
                      {rar === 'all' ? 'ทุกระดับ' : RARITY_LABELS[rar].labelEn}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* 10-Image (or 40-Image) Museum Gallery Grid */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
              {filteredGalleryItems.map((item) => {
                const isUnlocked = unlockedAssetSet.has(item.assetId);
                const progress = evaluateCollectionItemProgress(
                  item,
                  achievementsSnapshot,
                  wonFactions,
                );
                const itemCfg = FACTION_HALL_CONFIGS[item.factionId];
                const rarityInfo = RARITY_LABELS[item.rarity];
                const isPinned = (hallSnapshot.pinnedGalleryByFaction[item.factionId] ?? []).includes(
                  item.assetId,
                );
                const pct = Math.min(100, Math.round((progress.current / Math.max(1, progress.target)) * 100));

                return (
                  <article
                    key={item.assetId}
                    className="flex flex-col overflow-hidden rounded-lg border transition-transform duration-150 hover:-translate-y-0.5"
                    style={{
                      backgroundColor: itemCfg.theme.panelBg,
                      borderColor: isUnlocked ? rarityInfo.borderHex : 'rgba(71, 85, 105, 0.45)',
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => openLightbox(item)}
                      className="group relative aspect-[3/4] w-full cursor-pointer overflow-hidden bg-slate-950 text-left"
                    >
                      <img
                        src={item.imagePath}
                        alt={item.titleTh}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className={`h-full w-full object-cover transition-transform duration-300 group-hover:scale-105 ${
                          isUnlocked ? '' : 'opacity-30 grayscale'
                        }`}
                      />
                      <div className="absolute inset-x-0 top-0 flex items-center justify-between bg-gradient-to-b from-black/80 to-transparent px-2.5 py-2 text-[11px] font-semibold">
                        <span className="tabular-nums text-white">
                          #{String(item.index).padStart(2, '0')}
                        </span>
                        <span className={rarityInfo.textClass}>{rarityInfo.labelEn}</span>
                      </div>

                      {!isUnlocked && (
                        <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/55 p-3 text-center">
                          <Lock className="mb-1.5 h-6 w-6 text-slate-300" />
                          <span className="text-xs font-semibold text-white">ยังไม่ปลดล็อก</span>
                          <span className="mt-1 text-[11px] text-slate-300 tabular-nums">
                            {progress.current.toLocaleString()} / {progress.target.toLocaleString()}
                          </span>
                        </div>
                      )}

                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/55 to-transparent p-2.5">
                        <div className="truncate text-xs font-semibold text-white">
                          {item.titleTh}
                        </div>
                        <div className="mt-0.5 truncate text-[11px] text-slate-300">
                          {itemCfg.nameEn} · {item.frameStyleTh}
                        </div>
                      </div>
                    </button>

                    <div className="flex flex-1 flex-col justify-between gap-2 p-3">
                      <p className="text-[11px] leading-relaxed text-slate-400">
                        {isUnlocked ? item.descriptionTh : item.unlockConditionTh}
                      </p>

                      {!isUnlocked ? (
                        <div className="space-y-1">
                          <div className="h-1.5 w-full overflow-hidden rounded bg-slate-800">
                            <div
                              className="h-full"
                              style={{
                                width: `${pct}%`,
                                backgroundColor: itemCfg.theme.primaryHex,
                              }}
                            />
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => openLightbox(item)}
                            className="flex cursor-pointer items-center gap-1 text-[11px] font-semibold text-slate-200 hover:text-white"
                          >
                            <Eye className="h-3 w-3" /> ขยายเต็มจอ
                          </button>
                          <button
                            type="button"
                            onClick={() => onTogglePinImage(item.factionId, item.assetId)}
                            className="flex cursor-pointer items-center gap-1 rounded px-2 py-1 text-[11px] font-semibold transition-colors"
                            style={{
                              backgroundColor: isPinned
                                ? `${itemCfg.theme.primaryHex}33`
                                : 'rgba(30, 41, 59, 0.8)',
                              color: isPinned ? '#ffffff' : '#cbd5e1',
                            }}
                          >
                            <Pin className="h-3 w-3" />
                            {isPinned ? 'แสดงบนโถง' : 'ปักหมุดโถง'}
                          </button>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}

        {/* ======================== TAB 4: 50-MEDAL ACHIEVEMENT HALL ======================== */}
        {activeTab === 'medals' && (
          <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Left: 3D Rotating Medal Pedestal & Live Details */}
            <section
              className="flex flex-col overflow-hidden rounded-lg border lg:col-span-4"
              style={{
                backgroundColor: activeConfig.theme.panelBg,
                borderColor: activeConfig.theme.borderHex,
              }}
            >
              <div className="border-b border-white/10 px-4 py-3">
                <div className="text-xs text-slate-400">
                  {selectedMedal.medalId} · {TIER_LABELS[selectedMedal.tier].labelTh}
                </div>
                <h2 className="mt-0.5 text-lg font-bold text-white">{selectedMedal.titleTh}</h2>
                <div className="text-xs text-slate-400">{selectedMedal.titleEn}</div>
              </div>

              <div className="h-[290px] w-full bg-slate-950/90">
                <Medal3DCanvas medal={selectedMedal3D} locked={!selectedMedalUnlocked} />
              </div>

              <div className="space-y-3 p-4 text-xs">
                <p className="leading-relaxed text-slate-200">{selectedMedal.descriptionTh}</p>
                <div className="space-y-1">
                  <div className="flex justify-between text-slate-300 tabular-nums">
                    <span>ความคืบหน้าจริง</span>
                    <span>
                      {Math.min(
                        selectedMedal.target,
                        achievementsSnapshot.stats[selectedMedal.statKey] ?? 0,
                      ).toLocaleString()}{' '}
                      / {selectedMedal.target.toLocaleString()} {selectedMedal.unitLabelTh ?? ''}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded bg-slate-800">
                    <div
                      className="h-full"
                      style={{
                        width: `${Math.min(
                          100,
                          Math.round(
                            ((achievementsSnapshot.stats[selectedMedal.statKey] ?? 0) /
                              Math.max(1, selectedMedal.target)) *
                              100,
                          ),
                        )}%`,
                        backgroundColor: selectedMedalUnlocked
                          ? '#facc15'
                          : activeConfig.theme.primaryHex,
                      }}
                    />
                  </div>
                </div>

                <dl className="grid grid-cols-1 gap-2 border-t border-white/10 pt-3">
                  <div>
                    <dt className="text-slate-400">สถาปัตยกรรมเหรียญ</dt>
                    <dd className="text-slate-200">{selectedMedal.architecturalDesign}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-400">ลวดลายด้านหน้า / ข้าง / หลัง</dt>
                    <dd className="text-slate-300">
                      {selectedMedal.frontModel.reliefDetailTh} ·{' '}
                      {selectedMedal.sideModel.reliefDetailTh} ·{' '}
                      {selectedMedal.backModel.engravingCode}
                    </dd>
                  </div>
                  <div className="flex justify-between border-t border-white/10 pt-2 tabular-nums">
                    <span className="text-slate-400">คะแนนเกียรติยศรวม</span>
                    <span className="font-bold text-amber-300">
                      {achievementsSnapshot.totalPoints.toLocaleString()} แต้ม
                    </span>
                  </div>
                </dl>
              </div>
            </section>

            {/* Right: 10-Category Filter & 50-Medal Grid */}
            <section className="space-y-4 lg:col-span-8">
              <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-950/90 p-2.5">
                <button
                  type="button"
                  onClick={() => setMedalCategory('all')}
                  className="cursor-pointer rounded px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap"
                  style={{
                    backgroundColor:
                      medalCategory === 'all' ? activeConfig.theme.primaryHex : 'transparent',
                    color: medalCategory === 'all' ? '#ffffff' : '#94a3b8',
                  }}
                >
                  ทั้งหมด (50)
                </button>
                <button
                  type="button"
                  onClick={() => setMedalCategory('faction')}
                  className="cursor-pointer rounded px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap"
                  style={{
                    backgroundColor:
                      medalCategory === 'faction' ? activeConfig.theme.primaryHex : 'transparent',
                    color: medalCategory === 'faction' ? '#ffffff' : '#94a3b8',
                  }}
                >
                  เฉพาะ {activeConfig.nameEn}
                </button>
                {ACHIEVEMENT_CATEGORIES.filter((cat) => cat.id !== 'all').map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setMedalCategory(cat.id)}
                    className="cursor-pointer rounded px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap"
                    style={{
                      backgroundColor:
                        medalCategory === cat.id ? activeConfig.theme.primaryHex : 'transparent',
                      color: medalCategory === cat.id ? '#ffffff' : '#94a3b8',
                    }}
                  >
                    {cat.labelTh}
                  </button>
                ))}
              </div>

              <div className="grid max-h-[540px] grid-cols-1 gap-2.5 overflow-y-auto pr-1 sm:grid-cols-2">
                {filteredMedals.map((medal) => {
                  const unlocked = unlockedMedalSet.has(medal.id);
                  const isSelected = medal.medalId === selectedMedal.medalId;
                  const val = Math.min(
                    medal.target,
                    achievementsSnapshot.stats[medal.statKey] ?? 0,
                  );
                  const pct = Math.min(100, Math.round((val / Math.max(1, medal.target)) * 100));
                  return (
                    <button
                      key={medal.medalId}
                      type="button"
                      onClick={() => setSelectedMedalId(medal.medalId)}
                      className="flex cursor-pointer flex-col gap-1.5 rounded-lg border p-3 text-left transition-colors"
                      style={{
                        backgroundColor: isSelected
                          ? `${activeConfig.theme.primaryHex}22`
                          : 'rgba(15, 23, 42, 0.82)',
                        borderColor: isSelected
                          ? activeConfig.theme.primaryHex
                          : unlocked
                            ? 'rgba(250, 204, 21, 0.35)'
                            : 'rgba(71, 85, 105, 0.35)',
                      }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-xs font-bold text-white">
                          {medal.medalId} · {medal.titleTh}
                        </span>
                        <span className={`shrink-0 text-[11px] font-semibold ${TIER_LABELS[medal.tier].colorClass}`}>
                          {unlocked ? 'ปลดล็อกแล้ว' : TIER_LABELS[medal.tier].labelTh}
                        </span>
                      </div>
                      <p className="line-clamp-1 text-[11px] text-slate-400">{medal.descriptionTh}</p>
                      <div className="mt-1 flex items-center gap-2">
                        <div className="h-1.5 flex-1 overflow-hidden rounded bg-slate-800">
                          <div
                            className="h-full"
                            style={{
                              width: `${pct}%`,
                              backgroundColor: unlocked ? '#facc15' : activeConfig.theme.primaryHex,
                            }}
                          />
                        </div>
                        <span className="text-[11px] text-slate-400 tabular-nums">
                          {val.toLocaleString()}/{medal.target.toLocaleString()}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {/* ======================== TAB 5: INTERACTIVE HOLOGRAPHIC WAR MAP ======================== */}
        {activeTab === 'war_map' && (
          <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-6 lg:grid-cols-12">
            <section className="flex flex-col overflow-hidden rounded-lg border border-slate-700/60 bg-slate-950 lg:col-span-8">
              <div className="flex items-center justify-between border-b border-slate-800 px-4 py-2.5 text-xs">
                <div className="flex items-center gap-2 font-semibold text-white">
                  <Globe2 className="h-4 w-4" style={{ color: activeConfig.theme.accentHex }} />
                  <span>Holographic Strategic War Map · ดาวเคราะห์โลกใหม่</span>
                </div>
                <span className="text-slate-400 tabular-nums">
                  หมุดสมรภูมิจริงที่บันทึก: {warMapMarkers.length} พิกัด
                </span>
              </div>
              <div className="relative h-[460px] w-full lg:h-[540px]">
                <FactionHall3DStage
                  factionId={activeFactionId}
                  stageMode="war_map"
                  animationState="idle"
                  cameraPreset="commander_hero"
                  dynamicLighting={dynamicLighting}
                  autoRotate={autoRotate}
                  warMapMarkers={warMapMarkers}
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center px-4">
                  <div className="pointer-events-auto flex items-center gap-4 rounded-lg border border-slate-700/80 bg-slate-950/92 px-4 py-2 text-xs text-slate-300">
                    <span>สีเขียว: ชัยชนะสมรภูมิ</span>
                    <span aria-hidden="true">·</span>
                    <span>สีทอง: พิชิต Campaign</span>
                    <span aria-hidden="true">·</span>
                    <span>สีแดง: สมรภูมิที่พ่ายแพ้</span>
                    <button
                      type="button"
                      onClick={() => setAutoRotate((v) => !v)}
                      className="cursor-pointer rounded bg-slate-800 px-2.5 py-1 text-white hover:bg-slate-700"
                    >
                      {autoRotate ? 'หยุดหมุนโลก' : 'หมุนโลก 3 มิติ'}
                    </button>
                  </div>
                </div>
              </div>
            </section>

            <aside className="flex flex-col gap-4 lg:col-span-4">
              {/* Real Player Strategic Telemetry Summary */}
              <div
                className="rounded-lg border p-4"
                style={{
                  backgroundColor: activeConfig.theme.panelBg,
                  borderColor: activeConfig.theme.borderHex,
                }}
              >
                <h3 className="text-sm font-bold text-white">สถิติการยึดครองและสำรวจจริง</h3>
                <div className="mt-3 grid grid-cols-2 gap-3 text-xs tabular-nums">
                  <div className="rounded bg-slate-950/75 p-3">
                    <div className="text-slate-400">ชัยชนะทั้งหมด</div>
                    <div className="mt-1 text-xl font-bold text-emerald-300">
                      {achievementsSnapshot.stats.victories}
                    </div>
                  </div>
                  <div className="rounded bg-slate-950/75 p-3">
                    <div className="text-slate-400">ฝ่ายที่เคยพิชิตชัย</div>
                    <div className="mt-1 text-xl font-bold text-amber-300">
                      {achievementsSnapshot.stats.factionsWonCount} / 4
                    </div>
                  </div>
                  <div className="rounded bg-slate-950/75 p-3">
                    <div className="text-slate-400">ภารกิจ Campaign</div>
                    <div className="mt-1 text-xl font-bold text-sky-300">
                      {achievementsSnapshot.stats.campaignVictories}
                    </div>
                  </div>
                  <div className="rounded bg-slate-950/75 p-3">
                    <div className="text-slate-400">สำรวจแผนที่สูงสุด</div>
                    <div className="mt-1 text-xl font-bold text-purple-300">
                      {achievementsSnapshot.stats.maxFogExploredPct}%
                    </div>
                  </div>
                </div>
              </div>

              {/* Recorded Battlefield Markers List (Real Data Only) */}
              <div
                className="flex min-h-0 flex-1 flex-col rounded-lg border p-4"
                style={{
                  backgroundColor: activeConfig.theme.panelBg,
                  borderColor: 'rgba(148, 163, 184, 0.2)',
                }}
              >
                <h3 className="text-sm font-bold text-white">พิกัดสมรภูมิที่บันทึกจริง</h3>
                {warMapMarkers.length === 0 ? (
                  <div className="mt-4 flex flex-1 flex-col items-center justify-center rounded border border-dashed border-slate-700 p-6 text-center">
                    <Globe2 className="mb-2 h-8 w-8 text-slate-500" />
                    <p className="text-xs font-semibold text-slate-200">
                      ยังไม่มีบันทึกสมรภูมิบนแผนที่โฮโลแกรม
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      เล่นโหมด Campaign หรือ Skirmish จนจบศึก ระบบจะปักหมุดพิกัดชัยชนะและพื้นที่รบจริงโดยอัตโนมัติ
                    </p>
                  </div>
                ) : (
                  <div className="mt-3 max-h-[340px] space-y-2 overflow-y-auto pr-1">
                    {warMapMarkers.map((marker) => (
                      <div
                        key={marker.id}
                        className="rounded border border-slate-800 bg-slate-950/80 p-3 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-white">{marker.labelTh}</span>
                          <span
                            className={
                              marker.outcome === 'campaign'
                                ? 'font-semibold text-amber-300'
                                : marker.outcome === 'victory'
                                  ? 'font-semibold text-emerald-300'
                                  : 'font-semibold text-rose-300'
                            }
                          >
                            {marker.outcome === 'defeat' ? 'พ่ายแพ้' : 'ชัยชนะ'}
                          </span>
                        </div>
                        <div className="mt-1 text-[11px] text-slate-400 tabular-nums">
                          {marker.detailTh} · พิกัด {marker.lat}°, {marker.lon}°
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </aside>
          </div>
        )}

        {/* ======================== TAB 6: 3D TROPHY & ARTIFACT GALLERY ======================== */}
        {activeTab === 'trophies' && (
          <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Left: Interactive 3D Trophy Showcase */}
            <section className="flex flex-col overflow-hidden rounded-lg border border-slate-700/60 bg-slate-950 lg:col-span-5">
              <div className="border-b border-slate-800 px-4 py-3">
                <div className="text-xs text-slate-400">
                  {selectedTrophyEntry.trophy.categoryLabelTh} ·{' '}
                  {TIER_LABELS[selectedTrophyEntry.trophy.tier].labelTh}
                </div>
                <h2 className="mt-0.5 text-lg font-bold text-white">
                  {selectedTrophyEntry.trophy.titleTh}
                </h2>
                <div className="text-xs text-slate-400">{selectedTrophyEntry.trophy.titleEn}</div>
              </div>

              <div className="h-[360px] w-full">
                <FactionHall3DStage
                  factionId={activeFactionId}
                  stageMode="trophies"
                  animationState="idle"
                  cameraPreset="commander_hero"
                  dynamicLighting={dynamicLighting}
                  autoRotate={autoRotate}
                  selectedTrophy={selectedTrophyEntry.trophy}
                  selectedTrophyUnlocked={selectedTrophyEntry.progress.unlocked}
                />
              </div>

              <div
                className="space-y-3 border-t border-slate-800 p-4 text-xs"
                style={{ backgroundColor: activeConfig.theme.panelBg }}
              >
                <p className="leading-relaxed text-slate-200">
                  {selectedTrophyEntry.trophy.descriptionTh}
                </p>
                <div className="flex items-center justify-between text-slate-300 tabular-nums">
                  <span>เงื่อนไข: {selectedTrophyEntry.trophy.unlockConditionTh}</span>
                  <span className="font-semibold">
                    {selectedTrophyEntry.progress.current.toLocaleString()} /{' '}
                    {selectedTrophyEntry.progress.target.toLocaleString()}
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded bg-slate-800">
                  <div
                    className="h-full"
                    style={{
                      width: `${Math.min(
                        100,
                        Math.round(
                          (selectedTrophyEntry.progress.current /
                            Math.max(1, selectedTrophyEntry.progress.target)) *
                            100,
                        ),
                      )}%`,
                      backgroundColor: selectedTrophyEntry.progress.unlocked
                        ? '#facc15'
                        : activeConfig.theme.primaryHex,
                    }}
                  />
                </div>
              </div>
            </section>

            {/* Right: Trophy Catalog */}
            <section className="space-y-4 lg:col-span-7">
              <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-950/90 p-2.5">
                {TROPHY_CATEGORY_FILTERS.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setTrophyCategory(cat.id)}
                    className="cursor-pointer rounded px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap"
                    style={{
                      backgroundColor:
                        trophyCategory === cat.id ? activeConfig.theme.primaryHex : 'transparent',
                      color: trophyCategory === cat.id ? '#ffffff' : '#94a3b8',
                    }}
                  >
                    {cat.labelTh}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {filteredTrophies.map(({ trophy, progress }) => {
                  const isSelected = trophy.trophyId === selectedTrophyEntry.trophy.trophyId;
                  const pct = Math.min(
                    100,
                    Math.round((progress.current / Math.max(1, progress.target)) * 100),
                  );
                  return (
                    <button
                      key={trophy.trophyId}
                      type="button"
                      onClick={() => setSelectedTrophyId(trophy.trophyId)}
                      className="flex cursor-pointer flex-col gap-2 rounded-lg border p-4 text-left transition-colors"
                      style={{
                        backgroundColor: isSelected
                          ? `${activeConfig.theme.primaryHex}24`
                          : 'rgba(15, 23, 42, 0.85)',
                        borderColor: isSelected
                          ? activeConfig.theme.primaryHex
                          : progress.unlocked
                            ? 'rgba(250, 204, 21, 0.35)'
                            : 'rgba(71, 85, 105, 0.35)',
                      }}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-[11px] text-slate-400">
                            {trophy.categoryLabelTh} · {TIER_LABELS[trophy.tier].labelTh}
                          </div>
                          <div className="mt-0.5 text-sm font-bold text-white">{trophy.titleTh}</div>
                        </div>
                        {progress.unlocked ? (
                          <Trophy className="h-4 w-4 shrink-0 text-amber-300" />
                        ) : (
                          <Lock className="h-4 w-4 shrink-0 text-slate-500" />
                        )}
                      </div>
                      <p className="text-xs text-slate-400">{trophy.unlockConditionTh}</p>
                      <div className="mt-1 flex items-center gap-2">
                        <div className="h-1.5 flex-1 overflow-hidden rounded bg-slate-800">
                          <div
                            className="h-full"
                            style={{
                              width: `${pct}%`,
                              backgroundColor: progress.unlocked
                                ? '#facc15'
                                : activeConfig.theme.primaryHex,
                            }}
                          />
                        </div>
                        <span className="text-[11px] text-slate-400 tabular-nums">{pct}%</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {/* ======================== TAB 7: HISTORICAL MILITARY ARCHIVE & UE5 ARCHITECTURE ======================== */}
        {activeTab === 'archive' && (
          <div className="mx-auto max-w-[1440px] space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-800 bg-slate-950/90 p-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setArchiveSubView('battles')}
                  className="flex cursor-pointer items-center gap-1.5 rounded px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap"
                  style={{
                    backgroundColor:
                      archiveSubView === 'battles' ? activeConfig.theme.primaryHex : 'transparent',
                    color: archiveSubView === 'battles' ? '#ffffff' : '#94a3b8',
                  }}
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  บันทึกประวัติสมรภูมิ ({hallSnapshot.battleArchive.length})
                </button>
                <button
                  type="button"
                  onClick={() => setArchiveSubView('heroes')}
                  className="flex cursor-pointer items-center gap-1.5 rounded px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap"
                  style={{
                    backgroundColor:
                      archiveSubView === 'heroes' ? activeConfig.theme.primaryHex : 'transparent',
                    color: archiveSubView === 'heroes' ? '#ffffff' : '#94a3b8',
                  }}
                >
                  <Award className="h-3.5 w-3.5" />
                  ทำเนียบวีรบุรุษและหน่วยรบเด่น ({honorsSnapshot.warHeroes.length})
                </button>
                <button
                  type="button"
                  onClick={() => setArchiveSubView('ue5_architecture')}
                  className="flex cursor-pointer items-center gap-1.5 rounded px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap"
                  style={{
                    backgroundColor:
                      archiveSubView === 'ue5_architecture'
                        ? activeConfig.theme.primaryHex
                        : 'transparent',
                    color: archiveSubView === 'ue5_architecture' ? '#ffffff' : '#94a3b8',
                  }}
                >
                  <Code2 className="h-3.5 w-3.5" />
                  สถาปัตยกรรม UE5 C++ / Blueprint (14 Classes)
                </button>
              </div>

              <div className="text-xs text-slate-400 tabular-nums">
                สถานะไฟล์บันทึก: {hallSnapshot.checksumValid ? 'ตรวจสอบ Checksum ผ่าน' : 'รีเซ็ตเพื่อความปลอดภัย'}
                {hallSnapshot.recoveredFromBackup ? ' · กู้คืนจากสำรองแล้ว' : ''}
              </div>
            </div>

            {archiveSubView === 'battles' && (
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                <div
                  className="rounded-lg border p-5 lg:col-span-8"
                  style={{
                    backgroundColor: activeConfig.theme.panelBg,
                    borderColor: 'rgba(148, 163, 184, 0.2)',
                  }}
                >
                  <h2 className="text-base font-bold text-white">บันทึกประวัติการรบจริง</h2>
                  {hallSnapshot.battleArchive.length === 0 ? (
                    <div className="mt-4 rounded border border-dashed border-slate-700 p-8 text-center">
                      <Shield className="mx-auto mb-2 h-8 w-8 text-slate-500" />
                      <p className="text-sm font-semibold text-slate-200">
                        ยังไม่มีบันทึกสมรภูมิในหอจดหมายเหตุ
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        เมื่อคุณรบจบในโหมด Campaign, Skirmish หรือ Multiplayer ห้องยุทธการ ระบบจะบันทึกผลลัพธ์ ฝ่ายที่ใช้ และสถิติสงครามจริงไว้ที่นี่ถาวร
                      </p>
                    </div>
                  ) : (
                    <div className="mt-4 overflow-x-auto">
                      <table className="w-full text-left text-xs tabular-nums">
                        <thead className="border-b border-slate-700 text-slate-400">
                          <tr>
                            <th className="py-2 pr-3">สมรภูมิ / แผนที่</th>
                            <th className="py-2 pr-3">ฝ่าย</th>
                            <th className="py-2 pr-3">ผลลัพธ์</th>
                            <th className="py-2 pr-3">ระยะเวลา</th>
                            <th className="py-2 pr-3">สังหาร</th>
                            <th className="py-2">ทำลายฐาน</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/80 text-slate-200">
                          {hallSnapshot.battleArchive.map((rec) => {
                            const fCfg = FACTION_HALL_CONFIGS[rec.playerFactionId];
                            const won = rec.outcome === MatchOutcome.Victory;
                            return (
                              <tr key={rec.matchId}>
                                <td className="py-2.5 pr-3 font-medium text-white">
                                  {rec.mapName} ({rec.teamCount} ทีม)
                                </td>
                                <td className="py-2.5 pr-3" style={{ color: fCfg.theme.accentHex }}>
                                  {fCfg.nameEn}
                                </td>
                                <td
                                  className={`py-2.5 pr-3 font-semibold ${
                                    won ? 'text-emerald-300' : 'text-rose-300'
                                  }`}
                                >
                                  {won ? 'ชัยชนะ' : 'พ่ายแพ้'}
                                </td>
                                <td className="py-2.5 pr-3 text-slate-300">
                                  {formatDurationTh(rec.durationSec)}
                                </td>
                                <td className="py-2.5 pr-3">{rec.kills.toLocaleString()}</td>
                                <td className="py-2.5">{rec.buildingsDestroyed.toLocaleString()}</td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                {/* Career Totals & AI Learning Log */}
                <div
                  className="space-y-4 rounded-lg border p-5 lg:col-span-4"
                  style={{
                    backgroundColor: activeConfig.theme.panelBg,
                    borderColor: 'rgba(148, 163, 184, 0.2)',
                  }}
                >
                  <h3 className="text-sm font-bold text-white">สรุปสถิติการรบตลอดอาชีพ</h3>
                  <dl className="space-y-2 text-xs tabular-nums">
                    <div className="flex justify-between border-b border-slate-800 pb-1.5">
                      <dt className="text-slate-400">สังหารศัตรูรวม</dt>
                      <dd className="font-semibold text-white">
                        {achievementsSnapshot.stats.totalKills.toLocaleString()}
                      </dd>
                    </div>
                    <div className="flex justify-between border-b border-slate-800 pb-1.5">
                      <dt className="text-slate-400">สิ่งปลูกสร้างที่ทำลาย</dt>
                      <dd className="font-semibold text-white">
                        {achievementsSnapshot.stats.buildingsDestroyed.toLocaleString()}
                      </dd>
                    </div>
                    <div className="flex justify-between border-b border-slate-800 pb-1.5">
                      <dt className="text-slate-400">คริสตัลที่เก็บเกี่ยวรวม</dt>
                      <dd className="font-semibold text-white">
                        {achievementsSnapshot.stats.crystalsHarvested.toLocaleString()}
                      </dd>
                    </div>
                    <div className="flex justify-between border-b border-slate-800 pb-1.5">
                      <dt className="text-slate-400">เทคโนโลยีที่วิจัยสำเร็จ</dt>
                      <dd className="font-semibold text-white">
                        {achievementsSnapshot.stats.techsCompleted.toLocaleString()}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-slate-400">บันทึกการเรียนรู้ของ Supreme AI</dt>
                      <dd className="font-semibold text-white">{aiRecentMatches.length} แมตช์</dd>
                    </div>
                  </dl>
                </div>
              </div>
            )}

            {archiveSubView === 'heroes' && (
              <div
                className="rounded-lg border p-5"
                style={{
                  backgroundColor: activeConfig.theme.panelBg,
                  borderColor: 'rgba(148, 163, 184, 0.2)',
                }}
              >
                <h2 className="text-base font-bold text-white">ทำเนียบวีรบุรุษหน่วยรบและเหรียญกล้าหาญ</h2>
                {honorsSnapshot.warHeroes.length === 0 ? (
                  <p className="mt-4 text-xs text-slate-400">
                    ยังไม่มีหน่วยรบที่สร้างวีรกรรมระดับ War Hero ในระบบ — นำทัพเข้าสู่สมรภูมิเพื่อปลุกปั้นหน่วยรบระดับตำนาน
                  </p>
                ) : (
                  <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
                    {honorsSnapshot.warHeroes.map((hero) => (
                      <div
                        key={hero.unitKey}
                        className="rounded border border-slate-700/70 bg-slate-950/80 p-3.5 text-xs"
                      >
                        <div className="font-bold text-amber-300">{hero.unitNameTh}</div>
                        <div className="mt-1 text-slate-300 tabular-nums">
                          สังหาร {hero.kills} · เหรียญกล้าหาญ {hero.earnedMedals.length} เหรียญ
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {archiveSubView === 'ue5_architecture' && (
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
                {UE5_FACTION_HALL_ARCHITECTURE.map((cls) => (
                  <div
                    key={cls.className}
                    className="rounded-lg border p-4"
                    style={{
                      backgroundColor: activeConfig.theme.panelBg,
                      borderColor: 'rgba(148, 163, 184, 0.22)',
                    }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-sm font-bold text-white">{cls.className}</span>
                      <span className="font-mono text-[11px] text-slate-400">: {cls.parentClass}</span>
                    </div>
                    <div className="mt-1 text-xs font-medium" style={{ color: activeConfig.theme.accentHex }}>
                      {cls.moduleRole}
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-slate-300">
                      {cls.responsibilityTh}
                    </p>
                    <div className="mt-3 border-t border-white/10 pt-2 font-mono text-[11px] text-slate-400">
                      {cls.keyProperties.join(' · ')}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Full-Screen Museum Lightbox Inspector for Collection Images */}
      {lightboxItem && (
        <div
          className="fixed inset-0 z-60 flex items-center justify-center bg-black/92 p-4 lg:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={lightboxItem.titleTh}
        >
          <div className="relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-lg border border-slate-700 bg-slate-950 lg:flex-row">
            <div className="relative flex flex-1 items-center justify-center bg-black p-4">
              <img
                src={lightboxItem.imagePath}
                alt={lightboxItem.titleTh}
                referrerPolicy="no-referrer"
                className={`max-h-[78vh] w-auto rounded object-contain ${
                  unlockedAssetSet.has(lightboxItem.assetId) ? '' : 'opacity-35 grayscale'
                }`}
              />
              <button
                type="button"
                onClick={() => stepLightbox(-1)}
                aria-label="ภาพก่อนหน้า"
                className="absolute left-3 top-1/2 -translate-y-1/2 cursor-pointer rounded-full border border-slate-600 bg-slate-900/90 p-2 text-white hover:bg-slate-800"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => stepLightbox(1)}
                aria-label="ภาพถัดไป"
                className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer rounded-full border border-slate-600 bg-slate-900/90 p-2 text-white hover:bg-slate-800"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>

            <div className="flex w-full shrink-0 flex-col justify-between border-t border-slate-800 p-6 lg:w-96 lg:border-l lg:border-t-0">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-400 tabular-nums">
                    ACC. {lightboxItem.assetId} · ภาพที่ #{String(lightboxItem.index).padStart(2, '0')}
                  </span>
                  <button
                    type="button"
                    onClick={() => setLightboxAssetId(null)}
                    aria-label="ปิดมุมมองขยาย"
                    className="cursor-pointer rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <h3 className="mt-3 text-xl font-bold text-white">{lightboxItem.titleTh}</h3>
                <div className="mt-0.5 text-xs text-slate-400">{lightboxItem.titleEn}</div>

                <div className="mt-3 flex items-center gap-2 text-xs">
                  <span className={RARITY_LABELS[lightboxItem.rarity].textClass}>
                    {RARITY_LABELS[lightboxItem.rarity].labelTh} (
                    {RARITY_LABELS[lightboxItem.rarity].labelEn})
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="text-slate-300">
                    {FACTION_HALL_CONFIGS[lightboxItem.factionId].nameEn}
                  </span>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-slate-200">
                  {lightboxItem.descriptionTh}
                </p>

                <dl className="mt-5 space-y-2.5 border-t border-slate-800 pt-4 text-xs">
                  <div>
                    <dt className="text-slate-400">กรอบจัดแสดงประจำฝ่าย</dt>
                    <dd className="mt-0.5 font-medium text-white">{lightboxItem.frameStyleTh}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-400">เงื่อนไขปลดล็อก</dt>
                    <dd className="mt-0.5 font-medium text-slate-200">
                      {lightboxItem.unlockConditionTh}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-400">สถานะการครอบครอง</dt>
                    <dd
                      className={`mt-0.5 font-semibold ${
                        unlockedAssetSet.has(lightboxItem.assetId)
                          ? 'text-emerald-300'
                          : 'text-amber-300'
                      }`}
                    >
                      {unlockedAssetSet.has(lightboxItem.assetId)
                        ? 'ปลดล็อกและเก็บรักษาในคลังแล้ว'
                        : 'ยังไม่ปลดล็อก (ต้องบรรลุเงื่อนไขจากสมรภูมิจริง)'}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="mt-6 flex items-center justify-between gap-2 border-t border-slate-800 pt-4">
                {unlockedAssetSet.has(lightboxItem.assetId) ? (
                  <button
                    type="button"
                    onClick={() => onTogglePinImage(lightboxItem.factionId, lightboxItem.assetId)}
                    className="flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded px-4 py-2 text-xs font-semibold text-white"
                    style={{
                      backgroundColor: FACTION_HALL_CONFIGS[lightboxItem.factionId].theme.primaryHex,
                    }}
                  >
                    <Pin className="h-3.5 w-3.5" />
                    {(hallSnapshot.pinnedGalleryByFaction[lightboxItem.factionId] ?? []).includes(
                      lightboxItem.assetId,
                    )
                      ? 'ถอดจากผนังโถงหลัก'
                      : 'ปักหมุดแสดงบนผนังโถง'}
                  </button>
                ) : (
                  <div className="flex flex-1 items-center justify-center gap-1.5 rounded bg-slate-900 px-4 py-2 text-xs text-slate-400">
                    <ImageIcon className="h-3.5 w-3.5" /> ปลดล็อกได้จากการเล่นจริง
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
