import React, { useMemo, useState } from 'react';
import {
  Award,
  BarChart3,
  CheckCircle2,
  Crown,
  Lock,
  Medal,
  RotateCcw,
  Shield,
  Square,
  Star,
  Swords,
  Trophy,
  Users,
  Volume2,
  X,
} from 'lucide-react';
import { thaiVoiceEngine, VoicePlaybackStatus } from '../game/audio/ThaiVoiceActingEngine';
import {
  ACHIEVEMENT_CATEGORIES,
  ACHIEVEMENT_DEFINITIONS,
  MEDAL_TIER_META,
  type AchievementCategory,
  type AchievementsSnapshot,
} from '../game/data/achievements';
import { FactionId } from '../game/data/factions';
import {
  computeCappedUnitHonorBonuses,
  FACTION_HONOR_SPECIALIZATIONS,
  MEDAL_RARITY_META,
  MILITARY_MEDAL_BY_ID,
  MILITARY_MEDALS_25,
  MilitaryHonorsSnapshot,
  MilitaryMedalDefinition,
  UNIT_HONOR_STATUS_LIST,
  UNIT_HONOR_STATUSES,
} from '../game/data/militaryHonors';
import { UnitClassId } from '../game/data/unitTemplates';
import { Medal3DCanvas } from './Medal3DCanvas';
import { MedalEmblemSvg } from './MedalEmblemSvg';
import { MilitaryMedalIcon2D } from './MilitaryMedalIcon2D';
import { UnitPortrait25DStage } from './UnitPortrait25DStage';

interface AchievementsModalProps {
  open: boolean;
  snapshot: AchievementsSnapshot;
  honorsSnapshot?: MilitaryHonorsSnapshot;
  onClose: () => void;
  onResetProgress: () => void;
  onSelectUnitProfile?: (unitClassId: UnitClassId) => void;
}

type HallOfHonorTab =
  | 'medals25'
  | 'unit_records'
  | 'war_heroes'
  | 'faction_honors'
  | 'battle_stats'
  | 'hall_of_fame';

const HALL_TABS: ReadonlyArray<{
  id: HallOfHonorTab;
  labelTh: string;
  icon: React.FC<{ className?: string }>;
}> = [
  { id: 'battle_stats', labelTh: 'ทำเนียบ 50 เหรียญ (10 หมวด)', icon: BarChart3 },
  { id: 'medals25', labelTh: 'เหรียญยูนิต 4 ฝ่าย (25)', icon: Medal },
  { id: 'unit_records', labelTh: 'บันทึกยูนิต', icon: Users },
  { id: 'war_heroes', labelTh: 'วีรบุรุษสงคราม', icon: Swords },
  { id: 'faction_honors', labelTh: 'เกียรติยศ 4 ฝ่าย', icon: Shield },
  { id: 'hall_of_fame', labelTh: 'หอเกียรติยศตำนาน', icon: Crown },
];

const CANONICAL_FACTION_ORDER: readonly FactionId[] = [
  FactionId.NovaAlliance,
  FactionId.IronLegion,
  FactionId.PhantomOrder,
  FactionId.CrystalSyndicate,
];

export const AchievementsModal: React.FC<AchievementsModalProps> = ({
  open,
  snapshot,
  honorsSnapshot,
  onClose,
  onResetProgress,
  onSelectUnitProfile,
}) => {
  const [activeTab, setActiveTab] = useState<HallOfHonorTab>('battle_stats');
  const [factionFilter, setFactionFilter] = useState<'all' | FactionId>('all');
  const [selectedMedalId, setSelectedMedalId] = useState<string>(MILITARY_MEDALS_25[0].id);
  const [selectedCareerMedalId, setSelectedCareerMedalId] = useState<string>(
    ACHIEVEMENT_DEFINITIONS[0].id,
  );
  const [modelAngle, setModelAngle] = useState<'front' | 'side' | 'back'>('front');
  const [activeCategory, setActiveCategory] = useState<'all' | AchievementCategory>('all');
  const [confirmReset, setConfirmReset] = useState(false);
  const [voiceStatus, setVoiceStatus] = useState<VoicePlaybackStatus>({ state: 'idle' });

  React.useEffect(() => {
    const unsub = thaiVoiceEngine.subscribeVoiceStatus(setVoiceStatus);
    return () => {
      unsub();
    };
  }, []);

  const unlockedMedalSet = useMemo(
    () => new Set(honorsSnapshot?.unlockedGlobalMedalIds ?? []),
    [honorsSnapshot?.unlockedGlobalMedalIds],
  );

  const filtered25Medals = useMemo(() => {
    if (factionFilter === 'all') return MILITARY_MEDALS_25;
    return MILITARY_MEDALS_25.filter((m) => m.factionId === factionFilter);
  }, [factionFilter]);

  const inspectedMedal: MilitaryMedalDefinition = useMemo(() => {
    return MILITARY_MEDAL_BY_ID[selectedMedalId] ?? MILITARY_MEDALS_25[0];
  }, [selectedMedalId]);

  const filteredCareerAchievements = useMemo(() => {
    const list =
      activeCategory === 'all'
        ? ACHIEVEMENT_DEFINITIONS
        : ACHIEVEMENT_DEFINITIONS.filter((m) => m.category === activeCategory);
    return [...list].sort((a, b) => {
      const aUnlocked = snapshot.unlocked[a.id] ? 1 : 0;
      const bUnlocked = snapshot.unlocked[b.id] ? 1 : 0;
      return bUnlocked - aUnlocked;
    });
  }, [activeCategory, snapshot.unlocked]);

  if (!open) return null;

  const unlocked25Count = honorsSnapshot?.unlockedCount ?? 0;
  const total25Count = MILITARY_MEDALS_25.length;
  const careerCompletionPct = Math.round(
    (snapshot.unlockedCount / Math.max(1, snapshot.totalCount)) * 100,
  );
  const unitRecords = honorsSnapshot?.unitRecords ?? [];
  const warHeroes = honorsSnapshot?.warHeroes ?? [];
  const legendaryUnits = honorsSnapshot?.legendaryUnits ?? [];

  return (
    <div
      className="fixed inset-0 z-[130] flex items-center justify-center bg-[#03070D]/88 p-2.5 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="หอเกียรติยศทางการทหารและทำเนียบเหรียญตรา"
    >
      <div className="flex h-[min(94dvh,900px)] w-full max-w-6xl flex-col overflow-hidden rounded-sm border border-slate-500/45 bg-[#070D16] shadow-[0_24px_80px_rgba(0,0,0,0.88)]">
        {/* TOP HEADER — Clean Brushed Metallic Command Bar */}
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-600/35 bg-[#0C1522] px-5 py-3.5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-sm border border-amber-400/55 bg-amber-500/12">
              <Trophy className="h-6 w-6 text-amber-300" />
            </div>
            <div>
              <h2 className="font-display text-lg font-extrabold tracking-wide text-white sm:text-xl">
                HALL OF HONOR · หอเกียรติยศและทำเนียบเหรียญตราทางการทหาร
              </h2>
              <p className="font-mono text-xs text-slate-300">
                เหรียญเกียรติยศ 50 เหรียญ ({snapshot.unlockedCount}/{snapshot.totalCount}) · เหรียญยูนิต 4 ฝ่าย ({unlocked25Count}/{total25Count}) · ยศ:{' '}
                <span className="font-bold text-amber-300">{snapshot.commanderRankTh}</span> (
                {snapshot.commanderRankEn})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {confirmReset ? (
              <div className="flex items-center gap-1.5 rounded-xs border border-rose-500/50 bg-rose-950/60 px-2.5 py-1 text-xs">
                <span className="text-rose-200">ยืนยันล้างสถิติ?</span>
                <button
                  type="button"
                  onClick={() => {
                    onResetProgress();
                    setConfirmReset(false);
                  }}
                  className="cursor-pointer rounded-xs bg-rose-600 px-2 py-0.5 font-bold text-white hover:bg-rose-500"
                >
                  ล้างข้อมูล
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="cursor-pointer rounded-xs border border-slate-500 px-2 py-0.5 text-slate-200 hover:bg-white/10"
                >
                  ยกเลิก
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="flex cursor-pointer items-center gap-1.5 rounded-xs border border-slate-600/70 bg-slate-900 px-2.5 py-1.5 font-mono text-xs text-slate-300 hover:border-slate-400 hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                รีเซ็ต
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="ปิดหอเกียรติยศ"
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xs border border-slate-600/70 bg-slate-900 text-slate-200 hover:border-slate-400 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </header>

        {/* PRIMARY HALL OF HONOR NAVIGATION TABS */}
        <nav className="flex flex-wrap items-center gap-1.5 border-b border-slate-700/55 bg-[#09111C] px-5 py-2.5">
          {HALL_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex cursor-pointer items-center gap-1.5 rounded-xs border px-3 py-1.5 text-xs font-bold whitespace-nowrap transition-colors ${
                  active
                    ? 'border-amber-400/80 bg-amber-500/15 text-amber-200'
                    : 'border-slate-700/75 bg-[#0D1726] text-slate-300 hover:border-slate-500 hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {tab.labelTh}
              </button>
            );
          })}
        </nav>

        {/* TAB 1: 25 MILITARY MEDALS COLLECTION + LIVE 3D PBR MEDAL VIEWER */}
        {activeTab === 'medals25' && (
          <div className="grid min-h-0 flex-1 grid-cols-12">
            {/* Left 8 cols: Faction Filter + 25 Medals Grid */}
            <div className="col-span-12 flex min-h-0 flex-col border-b border-slate-700/40 lg:col-span-8 lg:border-r lg:border-b-0">
              <div className="flex flex-wrap items-center gap-1.5 border-b border-slate-700/40 bg-[#08101A] px-4 py-2.5">
                <button
                  type="button"
                  onClick={() => setFactionFilter('all')}
                  className={`cursor-pointer border px-2.5 py-1 font-mono text-xs font-bold transition-colors ${
                    factionFilter === 'all'
                      ? 'border-amber-400 bg-amber-500/20 text-white'
                      : 'border-slate-700 bg-slate-900/80 text-slate-300 hover:text-white'
                  }`}
                >
                  ทุกฝ่าย ({unlocked25Count}/25)
                </button>
                {CANONICAL_FACTION_ORDER.map((fid) => {
                  const spec = FACTION_HONOR_SPECIALIZATIONS[fid];
                  const counts = honorsSnapshot?.factionUnlockCounts[fid] ?? {
                    unlocked: 0,
                    total: spec.medalCount,
                  };
                  const active = factionFilter === fid;
                  return (
                    <button
                      key={fid}
                      type="button"
                      onClick={() => setFactionFilter(fid)}
                      className="cursor-pointer border px-2.5 py-1 font-mono text-xs font-bold transition-colors"
                      style={{
                        borderColor: active ? spec.accentHex : 'rgba(51,65,85,0.8)',
                        backgroundColor: active ? `${spec.accentHex}22` : 'rgba(15,23,42,0.75)',
                        color: active ? '#FFFFFF' : '#CBD5E1',
                      }}
                    >
                      {spec.factionNameEn} ({counts.unlocked}/{counts.total})
                    </button>
                  );
                })}
              </div>

              <div className="grid min-h-0 flex-1 grid-cols-1 gap-2.5 overflow-y-auto p-4 sm:grid-cols-2">
                {filtered25Medals.map((medal) => {
                  const unlocked = unlockedMedalSet.has(medal.id);
                  const selected = inspectedMedal.id === medal.id;
                  const rarityMeta = MEDAL_RARITY_META[medal.rarity];
                  const facSpec = FACTION_HONOR_SPECIALIZATIONS[medal.factionId];

                  return (
                    <button
                      key={medal.id}
                      type="button"
                      onClick={() => setSelectedMedalId(medal.id)}
                      className="flex cursor-pointer items-start gap-3 border p-3 text-left transition-colors"
                      style={{
                        backgroundColor: selected
                          ? 'rgba(20, 32, 48, 0.96)'
                          : unlocked
                            ? 'rgba(13, 24, 38, 0.9)'
                            : 'rgba(9, 15, 25, 0.82)',
                        borderColor: selected
                          ? rarityMeta.borderHex
                          : unlocked
                            ? `${facSpec.accentHex}66`
                            : 'rgba(51, 65, 85, 0.55)',
                      }}
                    >
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center border border-slate-700/70 bg-slate-950/90">
                        <MilitaryMedalIcon2D medal={medal} size={48} locked={!unlocked} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className="font-mono text-[10px] font-bold uppercase"
                            style={{ color: facSpec.accentHex }}
                          >
                            {medal.code} · {facSpec.factionNameEn}
                          </span>
                          {unlocked ? (
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                          ) : (
                            <Lock className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                          )}
                        </div>
                        <div className="mt-0.5 truncate font-display text-sm font-bold text-white">
                          {medal.nameTh}
                        </div>
                        <div className="mt-0.5 flex items-center gap-2 font-mono text-[10px]">
                          <span style={{ color: rarityMeta.borderHex }}>{rarityMeta.labelTh}</span>
                          <span className="text-slate-500">·</span>
                          <span className="text-emerald-300">
                            +{Math.round(medal.bonusPct * 100)}%
                          </span>
                        </div>
                        <div className="mt-1 line-clamp-1 text-[11px] text-slate-400">
                          {medal.unlockCondition.labelTh}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right 4 cols: Interactive 3D Metallic PBR Medal Inspector */}
            <aside className="col-span-12 flex min-h-0 flex-col overflow-y-auto bg-[#09121E] p-4 lg:col-span-4">
              {(() => {
                const unlocked = unlockedMedalSet.has(inspectedMedal.id);
                const rarityMeta = MEDAL_RARITY_META[inspectedMedal.rarity];
                const facSpec = FACTION_HONOR_SPECIALIZATIONS[inspectedMedal.factionId];
                return (
                  <>
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono font-bold" style={{ color: facSpec.accentHex }}>
                        {inspectedMedal.code} · {facSpec.factionNameEn}
                      </span>
                      <span
                        className="border px-2 py-0.5 font-mono text-[10px] font-bold"
                        style={{
                          borderColor: rarityMeta.borderHex,
                          color: rarityMeta.borderHex,
                        }}
                      >
                        {rarityMeta.labelTh} (+{Math.round(inspectedMedal.bonusPct * 100)}%)
                      </span>
                    </div>

                    <div className="relative mt-2.5 h-56 w-full overflow-hidden border border-slate-700/70 bg-gradient-to-b from-[#0E1929] to-[#060B12]">
                      <Medal3DCanvas medal={inspectedMedal} locked={!unlocked} />
                      <div className="pointer-events-none absolute right-2 bottom-2 font-mono text-[10px] text-slate-400">
                        ลากเพื่อหมุนชมเหรียญ 3 มิติ
                      </div>
                    </div>

                    <div className="mt-3 flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-display text-lg font-extrabold text-white">
                          {inspectedMedal.nameTh}
                        </h3>
                        <div className="font-mono text-xs text-slate-400">{inspectedMedal.nameEn}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const tag = `medal:${inspectedMedal.id}`;
                          if (voiceStatus.state !== 'idle' && voiceStatus.sourceTag === tag) {
                            thaiVoiceEngine.stopCurrentSpeech();
                            return;
                          }
                          thaiVoiceEngine.speakThaiBriefing({
                            text: `เหรียญตราเกียรติยศ ${inspectedMedal.nameTh} แห่งกองทัพ ${facSpec.factionNameTh} ระดับ${rarityMeta.labelTh} ${inspectedMedal.descriptionTh} เงื่อนไขการได้รับคือ ${inspectedMedal.unlockCondition.labelTh}`,
                            factionId: inspectedMedal.factionId,
                            speaker: `ทำเนียบเหรียญตรา · ${facSpec.factionNameEn}`,
                            sourceTag: tag,
                            force: true,
                            useRadioFx: false,
                          });
                        }}
                        className="flex shrink-0 cursor-pointer items-center gap-1 border border-amber-400/60 bg-amber-500/15 px-2.5 py-1 text-xs font-bold text-amber-200 hover:bg-amber-500/30 hover:text-white"
                      >
                        {voiceStatus.state !== 'idle' &&
                        voiceStatus.sourceTag === `medal:${inspectedMedal.id}` ? (
                          <>
                            <Square className="h-3 w-3 fill-current" />
                            หยุดเสียง
                          </>
                        ) : (
                          <>
                            <Volume2 className="h-3.5 w-3.5" />
                            ฟังคำบรรยาย
                          </>
                        )}
                      </button>
                    </div>

                    <p className="mt-2 text-xs leading-relaxed text-slate-300">
                      {inspectedMedal.descriptionTh}
                    </p>

                    <div className="mt-3 space-y-2 border-t border-slate-700/50 pt-3 text-xs">
                      <div className="border border-slate-700/60 bg-slate-950/75 p-2.5">
                        <div className="font-mono text-[10px] text-slate-400">เงื่อนไขการได้รับ</div>
                        <div className="mt-0.5 font-semibold text-white">
                          {inspectedMedal.unlockCondition.labelTh}
                        </div>
                      </div>
                      <div className="border border-slate-700/60 bg-slate-950/75 p-2.5">
                        <div className="font-mono text-[10px] text-slate-400">
                          โบนัสสมรรถนะ &amp; ความสามารถพิเศษ (จำกัดสูงสุดรวม 10%)
                        </div>
                        <div className="mt-0.5 font-semibold text-emerald-300">
                          โบนัสระดับเหรียญ +{Math.round(inspectedMedal.bonusPct * 100)}% ·{' '}
                          {inspectedMedal.specialAbilityTh}
                        </div>
                      </div>
                      <div className="border border-slate-700/60 bg-slate-950/75 p-2.5">
                        <div className="font-mono text-[10px] text-slate-400">
                          ผู้บัญชาการผู้ประทานเกียรติยศ
                        </div>
                        <div className="mt-0.5 font-semibold text-amber-200">
                          {facSpec.commanderTh} ({facSpec.factionNameTh})
                        </div>
                      </div>
                    </div>
                  </>
                );
              })()}
            </aside>
          </div>
        )}

        {/* TAB 2: INDIVIDUAL UNIT COMBAT RECORDS */}
        {activeTab === 'unit_records' && (
          <div className="min-h-0 flex-1 overflow-y-auto p-5">
            {unitRecords.length === 0 ? (
              <div className="flex h-64 flex-col items-center justify-center border border-slate-700/50 bg-[#0A1320] text-center">
                <Users className="h-10 w-10 text-slate-500" />
                <div className="mt-2 font-display text-base font-bold text-white">
                  ยังไม่มีประวัติการรบรายยูนิต
                </div>
                <p className="mt-1 max-w-md text-xs text-slate-400">
                  นำกองทัพเข้าสู่สมรภูมิเพื่อสะสมยอดสังหาร การป้องกันฐาน และระยะเวลาอยู่รอด ยูนิตจะปลดล็อกเหรียญตราและสถานะเกียรติยศโดยอัตโนมัติ
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {unitRecords.map((rec) => {
                  const fac = FACTION_HONOR_SPECIALIZATIONS[rec.factionId];
                  const capped = computeCappedUnitHonorBonuses(rec);
                  return (
                    <div
                      key={rec.unitKey}
                      className="flex items-start gap-3 border border-slate-700/60 bg-[#0B1524] p-3.5"
                    >
                      <div className="h-16 w-16 shrink-0 overflow-hidden border border-slate-600/70 bg-slate-950">
                        <UnitPortrait25DStage
                          unitClassId={rec.unitClassId}
                          factionId={rec.factionId}
                          variant="thumb"
                          interactiveTilt={false}
                          className="h-full w-full"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate font-display text-sm font-bold text-white">
                            {rec.unitNameTh}
                          </span>
                          <span
                            className="font-mono text-[10px] font-bold"
                            style={{ color: fac.accentHex }}
                          >
                            {fac.factionNameEn}
                          </span>
                        </div>
                        <div className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 font-mono text-[11px] text-slate-300 tabular-nums">
                          <span>สังหาร: {rec.kills}</span>
                          <span>ทำลายอาคาร: {rec.structuresDestroyed}</span>
                          <span>ป้องกันฐาน: {rec.defensiveKills}</span>
                          <span>อยู่รอด: {Math.floor(rec.survivalTimeSec)}วิ</span>
                        </div>
                        <div className="mt-2 flex flex-wrap items-center gap-1">
                          {rec.honorStatuses.map((stId) => {
                            const st = UNIT_HONOR_STATUSES[stId];
                            return (
                              <span
                                key={stId}
                                className="border px-1.5 py-0.5 font-mono text-[10px] font-bold"
                                style={{ borderColor: `${st.badgeHex}77`, color: st.badgeHex }}
                              >
                                {st.nameTh}
                              </span>
                            );
                          })}
                          <span className="font-mono text-[10px] text-emerald-300">
                            โบนัสรวม +{Math.round(capped.totalEffectiveBonusPct * 100)}%
                          </span>
                        </div>
                        {rec.earnedMedals.length > 0 && (
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {rec.earnedMedals.map((em) => {
                              const m = MILITARY_MEDAL_BY_ID[em.medalId];
                              if (!m) return null;
                              return (
                                <span
                                  key={em.medalId}
                                  title={em.achievementSummaryTh}
                                  className="inline-flex items-center gap-1 border border-slate-700 bg-slate-950/90 px-1.5 py-0.5 text-[10px] text-slate-200"
                                >
                                  <MilitaryMedalIcon2D medal={m} size={18} />
                                  {m.nameTh}
                                </span>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: WAR HEROES */}
        {activeTab === 'war_heroes' && (
          <div className="min-h-0 flex-1 overflow-y-auto p-5">
            {warHeroes.length === 0 ? (
              <div className="flex h-64 flex-col items-center justify-center border border-slate-700/50 bg-[#0A1320] text-center">
                <Swords className="h-10 w-10 text-amber-400/70" />
                <div className="mt-2 font-display text-base font-bold text-white">
                  ยังไม่มีวีรบุรุษสงครามที่ได้รับเหรียญตรา
                </div>
                <p className="mt-1 max-w-md text-xs text-slate-400">
                  เมื่อยูนิตทำผลงานโดดเด่นในสนามรบและได้รับเหรียญตราแรก รายชื่อและภาพ 2.5D ของวีรบุรุษจะถูกจารึกไว้ที่นี่
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {warHeroes.map((hero) => {
                  const fac = FACTION_HONOR_SPECIALIZATIONS[hero.factionId];
                  return (
                    <div
                      key={hero.unitKey}
                      className="flex flex-col overflow-hidden border border-amber-400/35 bg-[#0A1422]"
                    >
                      <div className="relative h-40 w-full bg-slate-950">
                        <UnitPortrait25DStage
                          unitClassId={hero.unitClassId}
                          factionId={hero.factionId}
                          variant="stage"
                          interactiveTilt={false}
                          className="h-full w-full"
                        />
                        <div className="absolute right-2 bottom-2 left-2 flex items-end justify-between">
                          <div>
                            <div className="font-display text-base font-bold text-white">
                              {hero.unitNameTh}
                            </div>
                            <div className="font-mono text-[10px]" style={{ color: fac.accentHex }}>
                              {fac.factionNameEn} · สังหาร {hero.kills} · เหรียญตรา{' '}
                              {hero.earnedMedals.length}
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-1 flex-col gap-2 p-3">
                        <div className="flex flex-wrap gap-1.5">
                          {hero.earnedMedals.map((em) => {
                            const m = MILITARY_MEDAL_BY_ID[em.medalId];
                            if (!m) return null;
                            return <MilitaryMedalIcon2D key={em.medalId} medal={m} size={30} />;
                          })}
                        </div>
                        {onSelectUnitProfile && (
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onSelectUnitProfile(hero.unitClassId);
                            }}
                            className="mt-auto cursor-pointer border border-slate-600 bg-slate-900 py-1.5 text-xs font-bold text-slate-100 hover:border-amber-400 hover:text-amber-200"
                          >
                            เปิดแฟ้มข้อมูลยูนิต
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: FACTION HONORS & 6 UNIT HONOR STATUSES */}
        {activeTab === 'faction_honors' && (
          <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-5">
            <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
              {CANONICAL_FACTION_ORDER.map((fid) => {
                const spec = FACTION_HONOR_SPECIALIZATIONS[fid];
                const counts = honorsSnapshot?.factionUnlockCounts[fid] ?? {
                  unlocked: 0,
                  total: spec.medalCount,
                };
                const pct = Math.round((counts.unlocked / Math.max(1, counts.total)) * 100);
                return (
                  <div
                    key={fid}
                    className="border bg-[#0A1320] p-4"
                    style={{ borderColor: `${spec.accentHex}55` }}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-display text-base font-extrabold text-white">
                          {spec.factionNameEn}
                        </div>
                        <div className="text-xs font-semibold" style={{ color: spec.accentHex }}>
                          {spec.factionNameTh} · {spec.commanderTh}
                        </div>
                      </div>
                      <span className="font-mono text-sm font-bold text-white tabular-nums">
                        {counts.unlocked}/{counts.total} เหรียญ
                      </span>
                    </div>
                    <div className="mt-2.5 h-1.5 w-full bg-slate-800">
                      <div
                        className="h-full transition-all"
                        style={{ width: `${pct}%`, backgroundColor: spec.accentHex }}
                      />
                    </div>
                    <div className="mt-3 border border-slate-700/60 bg-slate-950/80 p-2.5 text-xs">
                      <div className="font-bold text-amber-200">
                        เอกลักษณ์เกียรติยศประจำฝ่าย: {spec.specialtyTitleTh}
                      </div>
                      <div className="mt-0.5 text-slate-300">{spec.specialtyEffectTh}</div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div>
              <h3 className="mb-2.5 font-display text-sm font-bold tracking-wider text-white uppercase">
                สถานะเกียรติยศยูนิตทั้ง 6 ระดับ (จำกัดโบนัสสมรรถนะรวมสูงสุดไม่เกิน 10%)
              </h3>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {UNIT_HONOR_STATUS_LIST.map((st) => (
                  <div
                    key={st.id}
                    className="border border-slate-700/60 bg-[#0B1523] p-3 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold" style={{ color: st.badgeHex }}>
                        {st.nameTh} ({st.nameEn})
                      </span>
                      <Star className="h-3.5 w-3.5" style={{ color: st.badgeHex }} />
                    </div>
                    <div className="mt-1 font-semibold text-emerald-300">{st.bonusLabelTh}</div>
                    <div className="mt-1 text-[11px] text-slate-400">{st.unlockRuleTh}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: AAA 50-MEDAL HONOR & ACHIEVEMENT SYSTEM (10 CATEGORIES) */}
        {activeTab === 'battle_stats' && (() => {
          const inspectedCareer =
            filteredCareerAchievements.find((m) => m.id === selectedCareerMedalId) ??
            ACHIEVEMENT_DEFINITIONS.find((m) => m.id === selectedCareerMedalId) ??
            ACHIEVEMENT_DEFINITIONS[0];
          const inspectedUnlocked = Boolean(snapshot.unlocked[inspectedCareer.id]);
          const inspectedVal = Math.min(
            inspectedCareer.target,
            Math.max(0, Math.floor(snapshot.stats[inspectedCareer.statKey] ?? 0)),
          );
          const inspectedPct = inspectedUnlocked
            ? 100
            : Math.min(100, Math.round((inspectedVal / Math.max(1, inspectedCareer.target)) * 100));
          const inspectedTier = MEDAL_TIER_META[inspectedCareer.materialTier];
          const activeSurface =
            modelAngle === 'front'
              ? inspectedCareer.frontModel
              : modelAngle === 'side'
                ? inspectedCareer.sideModel
                : inspectedCareer.backModel;
          const factionSpec =
            inspectedCareer.factionId !== 'ALL_FACTIONS'
              ? FACTION_HONOR_SPECIALIZATIONS[inspectedCareer.factionId]
              : null;

          return (
            <div className="flex min-h-0 flex-1 flex-col">
              <div className="grid grid-cols-2 gap-2.5 border-b border-slate-700/45 bg-[#08121F] px-5 py-2.5 sm:grid-cols-5">
                <div className="border border-slate-700/60 bg-[#0C1728] px-3 py-2">
                  <div className="text-[11px] text-slate-400">ทำเนียบ 50 เหรียญ</div>
                  <div className="font-display text-lg font-bold text-amber-300 tabular-nums">
                    {snapshot.unlockedCount}/{snapshot.totalCount} ({careerCompletionPct}%)
                  </div>
                </div>
                <div className="border border-slate-700/60 bg-[#0C1728] px-3 py-2">
                  <div className="text-[11px] text-slate-400">คะแนนเกียรติยศ</div>
                  <div className="font-display text-lg font-bold text-cyan-300 tabular-nums">
                    {snapshot.totalPoints.toLocaleString()} / {snapshot.maxPoints.toLocaleString()}
                  </div>
                </div>
                <div className="border border-slate-700/60 bg-[#0C1728] px-3 py-2">
                  <div className="text-[11px] text-slate-400">ยูนิตข้าศึกที่ทำลาย</div>
                  <div className="font-display text-lg font-bold text-white tabular-nums">
                    {snapshot.stats.totalKills.toLocaleString()}
                  </div>
                </div>
                <div className="border border-slate-700/60 bg-[#0C1728] px-3 py-2">
                  <div className="text-[11px] text-slate-400">สำรวจแผนที่สูงสุด</div>
                  <div className="font-display text-lg font-bold text-sky-300 tabular-nums">
                    {snapshot.stats.maxFogExploredPct}%
                  </div>
                </div>
                <div className="col-span-2 border border-slate-700/60 bg-[#0C1728] px-3 py-2 sm:col-span-1">
                  <div className="text-[11px] text-slate-400">ชัยชนะสมรภูมิ</div>
                  <div className="font-display text-lg font-bold text-emerald-300 tabular-nums">
                    {snapshot.stats.victories} ({snapshot.stats.factionsWonCount}/4 ฝ่าย)
                  </div>
                </div>
              </div>

              {/* 10-Category Filter Bar */}
              <div className="flex flex-wrap items-center gap-1.5 border-b border-slate-700/45 bg-[#07101C] px-5 py-2">
                {ACHIEVEMENT_CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setActiveCategory(cat.id)}
                    className={`cursor-pointer border px-2.5 py-1 font-mono text-[11px] font-bold transition-colors ${
                      activeCategory === cat.id
                        ? 'border-cyan-400 bg-cyan-500/20 text-white'
                        : 'border-slate-700/80 bg-slate-900 text-slate-300 hover:border-slate-500 hover:text-white'
                    }`}
                  >
                    <span className="mr-1 text-[10px] text-cyan-300/80">{cat.rangeLabel}</span>
                    {cat.labelTh}
                  </button>
                ))}
              </div>

              {/* Split View: 50-Medal Grid + Architectural 3-View Inspector */}
              <div className="grid min-h-0 flex-1 grid-cols-1 overflow-hidden lg:grid-cols-[1.35fr_0.95fr]">
                <div className="grid min-h-0 grid-cols-1 content-start gap-2.5 overflow-y-auto p-4 sm:grid-cols-2">
                  {filteredCareerAchievements.map((def) => {
                    const isUnlocked = Boolean(snapshot.unlocked[def.id]);
                    const isSelected = inspectedCareer.id === def.id;
                    const currentVal = Math.min(
                      def.target,
                      Math.max(0, Math.floor(snapshot.stats[def.statKey] ?? 0)),
                    );
                    const pct = isUnlocked
                      ? 100
                      : Math.min(100, Math.round((currentVal / Math.max(1, def.target)) * 100));
                    const tierMeta = MEDAL_TIER_META[def.tier];

                    return (
                      <button
                        key={def.id}
                        type="button"
                        onClick={() => setSelectedCareerMedalId(def.id)}
                        className={`flex cursor-pointer items-start gap-2.5 border p-2.5 text-left transition-all ${
                          isSelected
                            ? 'ring-1 ring-cyan-400/90'
                            : 'hover:border-slate-500/80'
                        }`}
                        style={{
                          backgroundColor: isSelected
                            ? '#102036'
                            : isUnlocked
                              ? '#0B1729'
                              : '#08101C',
                          borderColor: isSelected
                            ? '#22D3EE'
                            : isUnlocked
                              ? tierMeta.borderHex
                              : 'rgba(51,65,85,0.6)',
                        }}
                      >
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center border border-slate-700 bg-slate-950">
                          <MedalEmblemSvg
                            tier={def.tier}
                            emblem={def.emblem}
                            locked={!isUnlocked}
                            size={42}
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-1.5">
                            <span className="font-mono text-[10px] font-bold text-cyan-300/90">
                              {def.medalId}
                            </span>
                            <span
                              className="font-mono text-[10px] font-bold"
                              style={{ color: tierMeta.accentHex }}
                            >
                              {isUnlocked ? 'UNLOCKED' : `${currentVal}/${def.target}`} · +{def.points} PT
                            </span>
                          </div>
                          <div className="mt-0.5 truncate font-display text-xs font-bold text-white">
                            {def.titleTh}
                          </div>
                          <p className="mt-0.5 line-clamp-1 text-[11px] text-slate-400">
                            {def.descriptionTh}
                          </p>
                          <div className="mt-1.5 h-1.5 w-full bg-slate-800">
                            <div
                              className="h-full"
                              style={{
                                width: `${pct}%`,
                                backgroundColor: isUnlocked ? tierMeta.accentHex : '#38BDF8',
                              }}
                            />
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* AAA Architectural Front/Side/Back Medal Inspector */}
                <aside className="flex min-h-0 flex-col overflow-y-auto border-t border-slate-700/50 bg-[#08111E] p-4 lg:border-t-0 lg:border-l">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <div className="font-mono text-[11px] font-bold tracking-wider text-cyan-300">
                        {inspectedCareer.medalId} · {inspectedCareer.category.toUpperCase()}
                      </div>
                      <h3 className="font-display text-base font-extrabold text-white">
                        {inspectedCareer.titleTh}
                      </h3>
                      <div className="font-mono text-[11px] text-slate-400">
                        {inspectedCareer.titleEn}
                      </div>
                    </div>
                    <span
                      className="border px-2 py-0.5 font-mono text-[10px] font-bold uppercase"
                      style={{
                        borderColor: inspectedTier.borderHex,
                        backgroundColor: inspectedTier.bgTint,
                        color: inspectedTier.accentHex,
                      }}
                    >
                      {inspectedTier.labelEn}
                    </span>
                  </div>

                  {/* Interactive Front / Side / Back Model Switcher */}
                  <div className="mt-3 flex items-center gap-1.5">
                    {(['front', 'side', 'back'] as const).map((angle) => (
                      <button
                        key={angle}
                        type="button"
                        onClick={() => setModelAngle(angle)}
                        className={`flex-1 cursor-pointer border px-2 py-1 font-mono text-[11px] font-bold uppercase transition-colors ${
                          modelAngle === angle
                            ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                            : 'border-slate-700 bg-slate-900/90 text-slate-400 hover:text-white'
                        }`}
                      >
                        {angle === 'front'
                          ? 'Front Model'
                          : angle === 'side'
                            ? 'Side Profile'
                            : 'Back Engraving'}
                      </button>
                    ))}
                  </div>

                  {/* Medal Visual Stage */}
                  <div
                    className="mt-2.5 flex items-center gap-4 border p-3.5"
                    style={{
                      borderColor: inspectedTier.borderHex,
                      backgroundColor: '#050C17',
                    }}
                  >
                    <div
                      className="flex h-24 w-24 shrink-0 items-center justify-center border border-slate-700/80 bg-[#0A1526]"
                      style={{
                        transform:
                          modelAngle === 'side'
                            ? 'perspective(220px) rotateY(62deg)'
                            : modelAngle === 'back'
                              ? 'perspective(220px) rotateY(180deg)'
                              : 'none',
                        transition: 'transform 260ms ease',
                      }}
                    >
                      <MedalEmblemSvg
                        tier={inspectedCareer.tier}
                        emblem={inspectedCareer.emblem}
                        locked={!inspectedUnlocked}
                        size={76}
                      />
                    </div>
                    <div className="min-w-0 flex-1 space-y-1 text-xs">
                      <div className="flex items-center gap-1.5">
                        {inspectedUnlocked ? (
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                        ) : (
                          <Lock className="h-3.5 w-3.5 text-slate-400" />
                        )}
                        <span
                          className={`font-mono text-[11px] font-bold ${
                            inspectedUnlocked ? 'text-emerald-300' : 'text-slate-300'
                          }`}
                        >
                          {inspectedUnlocked
                            ? 'ปลดล็อกเกียรติยศแล้ว'
                            : `ความคืบหน้า ${inspectedVal.toLocaleString()} / ${inspectedCareer.target.toLocaleString()} ${inspectedCareer.unitLabelTh ?? ''}`}
                        </span>
                      </div>
                      <div className="h-1.5 w-full bg-slate-800">
                        <div
                          className="h-full"
                          style={{
                            width: `${inspectedPct}%`,
                            backgroundColor: inspectedUnlocked
                              ? inspectedTier.accentHex
                              : '#38BDF8',
                          }}
                        />
                      </div>
                      <div className="pt-1 font-mono text-[10px] text-slate-400">
                        Mesh: <span className="text-cyan-200">{activeSurface.meshProfile}</span>
                      </div>
                      <div className="font-mono text-[10px] text-slate-400">
                        Serial: <span className="text-amber-200">{activeSurface.engravingCode}</span>
                      </div>
                    </div>
                  </div>

                  {/* Structured AAA Metadata Specs */}
                  <div className="mt-3 space-y-2 text-xs">
                    <div className="border border-slate-700/60 bg-[#0B1626] p-2.5">
                      <div className="font-mono text-[10px] font-bold text-amber-300 uppercase">
                        เงื่อนไขการปลดล็อกจริงในสมรภูมิ
                      </div>
                      <div className="mt-0.5 text-slate-200">{inspectedCareer.descriptionTh}</div>
                    </div>

                    <div className="border border-slate-700/60 bg-[#0B1626] p-2.5">
                      <div className="font-mono text-[10px] font-bold text-cyan-300 uppercase">
                        {modelAngle === 'front'
                          ? 'FrontModel · รายละเอียดนูนสูงด้านหน้า'
                          : modelAngle === 'side'
                            ? 'SideModel · โครงสร้างสันขอบเหรียญ'
                            : 'BackModel · จารึกเกียรติประวัติและเข็มกลัดด้านหลัง'}
                      </div>
                      <div className="mt-0.5 text-slate-200">{activeSurface.reliefDetailTh}</div>
                      <div className="mt-1 font-mono text-[10px] text-slate-400">
                        Finish: {activeSurface.finishSpec}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div className="border border-slate-700/60 bg-[#0B1626] p-2">
                        <div className="font-mono text-[10px] text-slate-400">FactionID</div>
                        <div className="mt-0.5 font-bold text-white">
                          {factionSpec ? factionSpec.factionNameEn : 'ALL 4 FACTIONS'}
                        </div>
                      </div>
                      <div className="border border-slate-700/60 bg-[#0B1626] p-2">
                        <div className="font-mono text-[10px] text-slate-400">CentralIcon</div>
                        <div className="mt-0.5 truncate font-semibold text-cyan-200">
                          {inspectedCareer.centralIcon}
                        </div>
                      </div>
                    </div>

                    <div className="border border-slate-700/60 bg-[#0B1626] p-2.5">
                      <div className="font-mono text-[10px] font-bold text-slate-400 uppercase">
                        ArchitecturalDesign · งานออกแบบสถาปัตยกรรมเหรียญ
                      </div>
                      <div className="mt-0.5 text-slate-300">
                        {inspectedCareer.architecturalDesign}
                      </div>
                    </div>
                  </div>
                </aside>
              </div>
            </div>
          );
        })()}

        {/* TAB 6: HALL OF FAME / LEGENDARY UNITS */}
        {activeTab === 'hall_of_fame' && (
          <div className="min-h-0 flex-1 overflow-y-auto p-5">
            {legendaryUnits.length === 0 ? (
              <div className="flex h-64 flex-col items-center justify-center border border-amber-400/25 bg-[#0A1320] text-center">
                <Crown className="h-10 w-10 text-amber-400/80" />
                <div className="mt-2 font-display text-base font-bold text-white">
                  หอเกียรติยศตำนานยังว่างอยู่
                </div>
                <p className="mt-1 max-w-md text-xs text-slate-400">
                  ยูนิตที่พิชิตเหรียญตราอย่างน้อย 3 เหรียญและบรรลุสถานะ Legendary (ตำนานแห่งสงคราม) จะได้รับการจารึกชื่อไว้ในหอเกียรติยศถาวร
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {legendaryUnits.map((unit) => {
                  const fac = FACTION_HONOR_SPECIALIZATIONS[unit.factionId];
                  const bonus = computeCappedUnitHonorBonuses(unit);
                  return (
                    <div
                      key={unit.unitKey}
                      className="flex items-center gap-4 border border-amber-400/55 bg-[#0C1626] p-4"
                    >
                      <div className="h-24 w-24 shrink-0 overflow-hidden border border-amber-400/60 bg-slate-950">
                        <UnitPortrait25DStage
                          unitClassId={unit.unitClassId}
                          factionId={unit.factionId}
                          variant="thumb"
                          interactiveTilt={false}
                          className="h-full w-full"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-amber-300">
                          <Crown className="h-4 w-4" />
                          <span>LEGENDARY WAR HERO · {fac.factionNameEn}</span>
                        </div>
                        <div className="mt-0.5 truncate font-display text-lg font-extrabold text-white">
                          {unit.unitNameTh}
                        </div>
                        <div className="mt-1 font-mono text-xs text-slate-300">
                          สังหาร {unit.kills} · เหรียญตรา {unit.earnedMedals.length} เหรียญ · โบนัส{' '}
                          +{Math.round(bonus.totalEffectiveBonusPct * 100)}%
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* FOOTER */}
        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-700/45 bg-[#0A1320] px-5 py-2.5 text-xs text-slate-300">
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-amber-400" />
            <span>
              ทำเนียบเกียรติยศ 50 เหรียญตรา (10 หมวด) + เหรียญยูนิต 4 ฝ่ายต้นฉบับ · ปลดล็อกจากการรบจริงเท่านั้น
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex cursor-pointer items-center gap-1.5 border border-amber-400/60 bg-amber-500/15 px-4 py-1.5 font-mono text-xs font-bold text-amber-200 hover:bg-amber-500/25"
          >
            <Award className="h-3.5 w-3.5" />
            กลับสู่สมรภูมิ
          </button>
        </footer>
      </div>
    </div>
  );
};
