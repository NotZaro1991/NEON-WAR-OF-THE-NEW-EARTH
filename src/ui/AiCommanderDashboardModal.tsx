import React, { useMemo, useState } from 'react';
import {
  Activity,
  Brain,
  CheckCircle2,
  Cpu,
  Crosshair,
  Database,
  Eye,
  Flame,
  Layers,
  Radar,
  RotateCcw,
  Shield,
  Swords,
  Target,
  X,
} from 'lucide-react';
import {
  AI_STRATEGY_META,
  ALL_AI_STRATEGIES,
  AiDashboardSummary,
  UE5_HYBRID_SUPREME_AI_SPEC,
} from '../game/ai/NeonAiTypes';
import {
  AI_DIFFICULTY_PROFILES,
  CANONICAL_DIFFICULTY_ORDER,
  FACTION_AI_DOCTRINES,
} from '../game/ai/NeonFactionDoctrines';
import { FactionId } from '../game/data/factions';
import { AiDifficulty } from '../game/simulation/types';

interface AiCommanderDashboardModalProps {
  open: boolean;
  summary: AiDashboardSummary;
  inMatch: boolean;
  onClose: () => void;
  onChangeDifficulty?: (difficulty: AiDifficulty) => void;
  onResetLearningMemory: () => void;
}

type DashboardTab = 'live_command' | 'persistent_learning' | 'doctrines_matrix' | 'ue5_architecture';

const CANONICAL_FACTIONS: readonly FactionId[] = [
  FactionId.NovaAlliance,
  FactionId.IronLegion,
  FactionId.PhantomOrder,
  FactionId.CrystalSyndicate,
];

export const AiCommanderDashboardModal: React.FC<AiCommanderDashboardModalProps> = ({
  open,
  summary,
  inMatch,
  onClose,
  onChangeDifficulty,
  onResetLearningMemory,
}) => {
  const [activeTab, setActiveTab] = useState<DashboardTab>(
    inMatch ? 'live_command' : 'persistent_learning',
  );
  const [selectedTeamIndex, setSelectedTeamIndex] = useState<number>(
    summary.teams[0]?.teamIndex ?? 1,
  );
  const [confirmReset, setConfirmReset] = useState(false);

  const selectedTeam = useMemo(() => {
    return (
      summary.teams.find((t) => t.teamIndex === selectedTeamIndex) ??
      summary.teams[0] ??
      null
    );
  }, [summary.teams, selectedTeamIndex]);

  if (!open) return null;

  const { learning } = summary;
  const activeDiffProfile = AI_DIFFICULTY_PROFILES[summary.difficulty];

  return (
    <div
      className="fixed inset-0 z-[135] flex items-center justify-center bg-[#03070E]/90 p-2.5 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="ศูนย์บัญชาการ AI ผู้บัญชาการทหารขั้นสูง"
    >
      <div className="flex h-[min(94dvh,900px)] w-full max-w-6xl flex-col overflow-hidden rounded-sm border border-cyan-500/45 bg-[#060D17] shadow-[0_24px_80px_rgba(0,0,0,0.9)]">
        {/* TOP HEADER */}
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-cyan-500/30 bg-[#0A1525] px-5 py-3.5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center border border-cyan-400/60 bg-cyan-500/12">
              <Brain className="h-6 w-6 text-cyan-300" />
            </div>
            <div>
              <h2 className="font-display text-lg font-extrabold tracking-wide text-white sm:text-xl">
                HYBRID SUPREME AI COMMANDER · ศูนย์ยุทธการและระบบเรียนรู้ถาวร
              </h2>
              <p className="font-mono text-xs text-slate-300">
                ระดับปัจจุบัน:{' '}
                <span className="font-bold text-amber-300">{activeDiffProfile.labelTh}</span> ·
                กองทัพ AI ที่กำลังรบ: <span className="text-cyan-300">{summary.aiTeamCount}</span>{' '}
                · เวลาประมวลผลเฉลี่ย:{' '}
                <span className="text-emerald-300 tabular-nums">
                  {summary.avgDecisionCpuMs.toFixed(2)} ms
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden border border-emerald-400/45 bg-emerald-500/12 px-2.5 py-1 font-mono text-[11px] font-bold text-emerald-300 sm:inline-flex sm:items-center sm:gap-1">
              <CheckCircle2 className="h-3.5 w-3.5" />
              FAIR PLAY · FOG STRICT · NO CHEAT
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="ปิดหน้าต่าง AI Commander"
              className="flex h-9 w-9 cursor-pointer items-center justify-center border border-slate-600/70 bg-slate-900 text-slate-200 hover:border-cyan-400 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </header>

        {/* NAVIGATION TABS */}
        <nav className="flex flex-wrap items-center gap-1.5 border-b border-slate-700/50 bg-[#08111D] px-5 py-2.5">
          {(
            [
              { id: 'live_command', label: 'บัญชาการสด (Live AI Telemetry)', icon: Radar },
              { id: 'persistent_learning', label: 'ความจำและเรียนรู้ถาวร', icon: Database },
              { id: 'doctrines_matrix', label: '4 ฝ่าย & 10 หลักนิยมสงคราม', icon: Layers },
              { id: 'ue5_architecture', label: 'โครงสร้าง Hybrid AI / UE5 Spec', icon: Cpu },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex cursor-pointer items-center gap-1.5 border px-3 py-1.5 font-mono text-xs font-bold transition-colors ${
                  active
                    ? 'border-cyan-400 bg-cyan-500/20 text-white'
                    : 'border-slate-700/80 bg-[#0B1726] text-slate-300 hover:border-slate-500 hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {tab.label}
              </button>
            );
          })}
        </nav>

        {/* TAB 1: LIVE AI TELEMETRY */}
        {activeTab === 'live_command' && (
          <div className="flex min-h-0 flex-1 flex-col overflow-y-auto p-5">
            {onChangeDifficulty && (
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border border-slate-700/60 bg-[#0A1626] px-4 py-2.5">
                <span className="font-mono text-xs font-bold text-slate-300">
                  ปรับระดับ AI ผู้บัญชาการ (6 ระดับ Fair-Play):
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {CANONICAL_DIFFICULTY_ORDER.map((diffId) => {
                    const prof = AI_DIFFICULTY_PROFILES[diffId];
                    const active = summary.difficulty === diffId;
                    return (
                      <button
                        key={diffId}
                        type="button"
                        onClick={() => onChangeDifficulty(diffId)}
                        className={`cursor-pointer border px-2.5 py-1 font-mono text-[11px] font-bold transition-colors ${
                          active
                            ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                            : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500 hover:text-white'
                        }`}
                      >
                        {prof.tierIndex}. {prof.labelEn}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {summary.teams.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center border border-slate-700/60 bg-[#091321] p-8 text-center">
                <Radar className="h-10 w-10 text-cyan-400/75" />
                <div className="mt-3 font-display text-base font-bold text-white">
                  ยังไม่ได้เริ่มสมรภูมิ — เปิดดูข้อมูลการเรียนรู้ถาวรหรือหลักนิยมทั้ง 4 ฝ่ายได้ทันที
                </div>
                <p className="mt-1 max-w-lg text-xs text-slate-400">
                  เมื่อเข้าสู่สนามรบ (Skirmish / Campaign / 16-Team War Room) แผงนี้จะแสดงแผน GOAP+HTN,
                  สถานะ StateTree, การจัดหมู่รบ และข่าวกรอง Fog-of-War ของทุกกองทัพ AI แบบสด
                </p>
              </div>
            ) : (
              <>
                {/* AI Team Selector Bar */}
                <div className="mb-4 flex flex-wrap gap-1.5">
                  {summary.teams.map((t) => (
                    <button
                      key={t.teamIndex}
                      type="button"
                      onClick={() => setSelectedTeamIndex(t.teamIndex)}
                      className={`cursor-pointer border px-3 py-1.5 font-mono text-xs font-bold transition-colors ${
                        selectedTeam?.teamIndex === t.teamIndex
                          ? 'border-cyan-400 bg-cyan-500/20 text-white'
                          : 'border-slate-700 bg-[#0B1626] text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      {t.teamNameTh} · {t.factionNameEn}
                    </button>
                  ))}
                </div>

                {selectedTeam && (
                  <div className="space-y-4">
                    {/* Primary KPI Row */}
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                      <div className="border border-cyan-500/40 bg-[#0A1628] p-3">
                        <div className="font-mono text-[10px] text-slate-400 uppercase">
                          หลักนิยมสงคราม (Active Doctrine)
                        </div>
                        <div
                          className="mt-1 font-display text-sm font-extrabold"
                          style={{ color: AI_STRATEGY_META[selectedTeam.doctrine].colorHex }}
                        >
                          {selectedTeam.doctrineNameTh}
                        </div>
                        <div className="mt-0.5 font-mono text-[11px] text-slate-400">
                          StateTree: <span className="text-cyan-200">{selectedTeam.operationalState}</span>
                        </div>
                      </div>

                      <div className="border border-slate-700/70 bg-[#0A1628] p-3">
                        <div className="font-mono text-[10px] text-slate-400 uppercase">
                          ระดับภัยคุกคามฐาน (Threat Level)
                        </div>
                        <div className="mt-1 flex items-baseline gap-2">
                          <span
                            className={`font-display text-xl font-extrabold tabular-nums ${
                              selectedTeam.threatLevel >= 60
                                ? 'text-rose-400'
                                : selectedTeam.threatLevel >= 30
                                  ? 'text-amber-300'
                                  : 'text-emerald-300'
                            }`}
                          >
                            {selectedTeam.threatLevel}%
                          </span>
                          <span className="font-mono text-[11px] text-slate-400">
                            CPU {selectedTeam.lastDecisionMs.toFixed(2)}ms
                          </span>
                        </div>
                        <div className="mt-1.5 h-1.5 w-full bg-slate-800">
                          <div
                            className="h-full"
                            style={{
                              width: `${selectedTeam.threatLevel}%`,
                              backgroundColor:
                                selectedTeam.threatLevel >= 60
                                  ? '#FB7185'
                                  : selectedTeam.threatLevel >= 30
                                    ? '#FBBF24'
                                    : '#34D399',
                            }}
                          />
                        </div>
                      </div>

                      <div className="border border-slate-700/70 bg-[#0A1628] p-3">
                        <div className="font-mono text-[10px] text-slate-400 uppercase">
                          แสนยานุภาพ (Military Strength)
                        </div>
                        <div className="mt-1 font-display text-xl font-extrabold text-white tabular-nums">
                          {selectedTeam.militaryStrength}{' '}
                          <span className="text-xs font-normal text-slate-400">
                            vs {selectedTeam.enemyEstimatedStrength} (ที่เห็น)
                          </span>
                        </div>
                        <div className="mt-0.5 truncate text-[11px] text-cyan-200">
                          {selectedTeam.counterRecommendationTh}
                        </div>
                      </div>

                      <div className="border border-slate-700/70 bg-[#0A1628] p-3">
                        <div className="font-mono text-[10px] text-slate-400 uppercase">
                          เศรษฐกิจ & เทคโนโลยี
                        </div>
                        <div className="mt-1 font-mono text-xs font-bold text-amber-300 tabular-nums">
                          CR {selectedTeam.economyCredits.toLocaleString()} · แร่{' '}
                          {selectedTeam.economyCrystals.toLocaleString()}
                        </div>
                        <div className="mt-0.5 font-mono text-[11px] text-slate-300">
                          รถขุด {selectedTeam.harvesterCount} · โรงสกัด {selectedTeam.refineryCount} ·
                          วิจัย {selectedTeam.techCount} · นิวเคลียร์ {selectedTeam.nuclearChargePct}%
                        </div>
                      </div>
                    </div>

                    {/* GOAP Objectives + HTN Plan + Fog-of-War Intel */}
                    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                      <div className="border border-slate-700/60 bg-[#091423] p-3.5">
                        <div className="mb-2 flex items-center gap-1.5 font-mono text-xs font-bold text-cyan-300 uppercase">
                          <Target className="h-3.5 w-3.5" />
                          GOAP Objectives & HTN Plan
                        </div>
                        <div className="space-y-1.5 text-xs">
                          {selectedTeam.activeObjectives.length === 0 ? (
                            <div className="text-slate-400">กำลังคำนวณแผนยุทธศาสตร์รอบแรก...</div>
                          ) : (
                            selectedTeam.activeObjectives.map((g) => (
                              <div
                                key={g.id}
                                className="flex items-center justify-between gap-2 border border-slate-800 bg-[#0D1A2D] px-2.5 py-1.5"
                              >
                                <span className="text-slate-200">{g.titleTh}</span>
                                <span className="font-mono text-[10px] font-bold text-amber-300 tabular-nums">
                                  P{g.priority}
                                </span>
                              </div>
                            ))
                          )}
                        </div>
                        {selectedTeam.activeResearchName && (
                          <div className="mt-2.5 border border-sky-500/35 bg-sky-950/35 px-2.5 py-1.5 text-[11px] text-sky-200">
                            กำลังวิจัย: {selectedTeam.activeResearchName}
                          </div>
                        )}
                      </div>

                      <div className="border border-slate-700/60 bg-[#091423] p-3.5">
                        <div className="mb-2 flex items-center gap-1.5 font-mono text-xs font-bold text-amber-300 uppercase">
                          <Swords className="h-3.5 w-3.5" />
                          Squad Deployment ({selectedTeam.squads.length} หมู่รบ)
                        </div>
                        <div className="space-y-1.5 text-xs">
                          {selectedTeam.squads.length === 0 ? (
                            <div className="text-slate-400">กำลังสะสมกำลังพลรบเริ่มต้น...</div>
                          ) : (
                            selectedTeam.squads.map((sq) => (
                              <div
                                key={sq.squadId}
                                className="border border-slate-800 bg-[#0D1A2D] px-2.5 py-1.5"
                              >
                                <div className="flex items-center justify-between">
                                  <span className="font-mono text-[11px] font-bold text-white">
                                    {sq.squadId} ({sq.unitIds.length} ยูนิต)
                                  </span>
                                  <span className="font-mono text-[10px] text-emerald-300 tabular-nums">
                                    HP {Math.round(sq.avgHpRatio * 100)}%
                                  </span>
                                </div>
                                <div className="mt-0.5 text-[11px] text-slate-300">
                                  {sq.missionLabelTh}
                                  {sq.targetTile
                                    ? ` · (${sq.targetTile.col}, ${sq.targetTile.row})`
                                    : ''}
                                </div>
                              </div>
                            ))
                          )}
                        </div>
                      </div>

                      <div className="border border-slate-700/60 bg-[#091423] p-3.5">
                        <div className="mb-2 flex items-center gap-1.5 font-mono text-xs font-bold text-emerald-300 uppercase">
                          <Eye className="h-3.5 w-3.5" />
                          Fog-of-War Enemy Intelligence
                        </div>
                        <div className="space-y-2 text-xs">
                          <div className="flex justify-between border-b border-slate-800 pb-1">
                            <span className="text-slate-400">ยูนิตข้าศึกที่มองเห็นจริง</span>
                            <span className="font-mono font-bold text-white tabular-nums">
                              {selectedTeam.reconIntel.visibleEnemyUnits}
                            </span>
                          </div>
                          <div className="flex justify-between border-b border-slate-800 pb-1">
                            <span className="text-slate-400">อาคารข้าศึกที่ตรวจพบ</span>
                            <span className="font-mono font-bold text-white tabular-nums">
                              {selectedTeam.reconIntel.visibleEnemyBuildings}
                            </span>
                          </div>
                          <div className="flex justify-between border-b border-slate-800 pb-1">
                            <span className="text-slate-400">เป้าหมายในหน่วยความจำเรดาร์</span>
                            <span className="font-mono font-bold text-cyan-300 tabular-nums">
                              {selectedTeam.reconIntel.rememberedContacts}
                            </span>
                          </div>
                          <div className="flex justify-between border-b border-slate-800 pb-1">
                            <span className="text-slate-400">รูปแบบคู่ต่อสู้ที่วิเคราะห์ได้</span>
                            <span className="font-mono font-bold text-amber-300 uppercase">
                              {selectedTeam.reconIntel.observedArchetype}
                            </span>
                          </div>
                          <div className="flex justify-between border-b border-slate-800 pb-1">
                            <span className="text-slate-400">ความคืบหน้าการลาดตระเวนแผนที่</span>
                            <span className="font-mono font-bold text-sky-300 tabular-nums">
                              {selectedTeam.reconIntel.scoutedFrontierPct}%
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-400">พิกัดฐานศัตรูที่สำรวจพบ</span>
                            <span className="font-mono text-slate-200">
                              {selectedTeam.reconIntel.suspectedEnemyBase
                                ? `(${selectedTeam.reconIntel.suspectedEnemyBase.col}, ${selectedTeam.reconIntel.suspectedEnemyBase.row})`
                                : 'ยังไม่ถูกค้นพบ (ซ่อนในหมอก)'}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* TAB 2: PERSISTENT LEARNING MEMORY */}
        {activeTab === 'persistent_learning' && (
          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-5">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
              <div className="border border-cyan-500/35 bg-[#0A1626] p-3">
                <div className="text-[11px] text-slate-400">แมตช์ที่บันทึกเรียนรู้</div>
                <div className="font-display text-xl font-extrabold text-white tabular-nums">
                  {learning.totalMatches}
                </div>
              </div>
              <div className="border border-slate-700/70 bg-[#0A1626] p-3">
                <div className="text-[11px] text-slate-400">อัตราชนะ AI สะสม</div>
                <div className="font-display text-xl font-extrabold text-emerald-300 tabular-nums">
                  {learning.winRatePct}%
                </div>
              </div>
              <div className="border border-slate-700/70 bg-[#0A1626] p-3">
                <div className="text-[11px] text-slate-400">ความเชื่อมั่นโมเดล Bandit</div>
                <div className="font-display text-xl font-extrabold text-cyan-300 tabular-nums">
                  {learning.avgConfidencePct}%
                </div>
              </div>
              <div className="border border-slate-700/70 bg-[#0A1626] p-3">
                <div className="text-[11px] text-slate-400">ขนาดข้อมูลถาวร</div>
                <div className="font-display text-lg font-extrabold text-amber-300 tabular-nums">
                  {(learning.payloadBytes / 1024).toFixed(1)} /{' '}
                  {Math.round(learning.maxPayloadBytes / 1024)} KB
                </div>
              </div>
              <div className="col-span-2 border border-slate-700/70 bg-[#0A1626] p-3 sm:col-span-1">
                <div className="text-[11px] text-slate-400">สถานะความสมบูรณ์ไฟล์</div>
                <div className="mt-0.5 font-mono text-xs font-bold text-emerald-300">
                  v{learning.schemaVersion} · {learning.checksumValid ? 'CHECKSUM OK' : 'REPAIRED'}
                </div>
                <div className="font-mono text-[10px] text-slate-400">
                  Backup: {learning.backupHealthy ? 'ACTIVE' : 'READY'}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {/* Opponent Profile Card */}
              <div className="border border-slate-700/60 bg-[#091423] p-4">
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex items-center gap-1.5 font-mono text-xs font-bold text-amber-300 uppercase">
                    <Crosshair className="h-4 w-4" />
                    Persistent Opponent Profile
                  </div>
                  <span className="border border-amber-400/40 bg-amber-500/15 px-2 py-0.5 font-mono text-[11px] font-bold text-amber-200 uppercase">
                    {learning.opponentProfile.dominantArchetype}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2.5 text-xs">
                  <div className="border border-slate-800 bg-[#0D1A2C] p-2.5">
                    <div className="text-slate-400">แนวโน้มบุกเร็ว (Rush Rate)</div>
                    <div className="mt-1 font-mono text-base font-bold text-rose-300 tabular-nums">
                      {Math.round(learning.opponentProfile.observedRushRate * 100)}%
                    </div>
                  </div>
                  <div className="border border-slate-800 bg-[#0D1A2C] p-2.5">
                    <div className="text-slate-400">สัดส่วนยานเกราะหนัก</div>
                    <div className="mt-1 font-mono text-base font-bold text-amber-300 tabular-nums">
                      {Math.round(learning.opponentProfile.observedArmorRatio * 100)}%
                    </div>
                  </div>
                  <div className="border border-slate-800 bg-[#0D1A2C] p-2.5">
                    <div className="text-slate-400">สัดส่วนอากาศยาน/โดรน</div>
                    <div className="mt-1 font-mono text-base font-bold text-sky-300 tabular-nums">
                      {Math.round(learning.opponentProfile.observedAirRatio * 100)}%
                    </div>
                  </div>
                  <div className="border border-slate-800 bg-[#0D1A2C] p-2.5">
                    <div className="text-slate-400">สัดส่วนหุ่นรบยักษ์ & นิวเคลียร์</div>
                    <div className="mt-1 font-mono text-base font-bold text-purple-300 tabular-nums">
                      {Math.round(learning.opponentProfile.observedMechRatio * 100)}% /{' '}
                      {Math.round(learning.opponentProfile.observedNukeRate * 100)}%
                    </div>
                  </div>
                </div>
              </div>

              {/* Contextual Bandit Strategy Weights */}
              <div className="border border-slate-700/60 bg-[#091423] p-4">
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex items-center gap-1.5 font-mono text-xs font-bold text-cyan-300 uppercase">
                    <Activity className="h-4 w-4" />
                    Learned Contextual Bandit Strategy Weights
                  </div>
                  {confirmReset ? (
                    <div className="flex items-center gap-1.5 text-xs">
                      <button
                        type="button"
                        onClick={() => {
                          onResetLearningMemory();
                          setConfirmReset(false);
                        }}
                        className="cursor-pointer bg-rose-600 px-2 py-0.5 font-bold text-white"
                      >
                        ยืนยันล้างความจำ
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmReset(false)}
                        className="cursor-pointer border border-slate-600 px-2 py-0.5 text-slate-300"
                      >
                        ยกเลิก
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmReset(true)}
                      className="flex cursor-pointer items-center gap-1 border border-slate-600 bg-slate-900 px-2 py-1 font-mono text-[11px] text-slate-300 hover:border-rose-400 hover:text-rose-200"
                    >
                      <RotateCcw className="h-3 w-3" />
                      รีเซ็ตความจำ AI
                    </button>
                  )}
                </div>

                {learning.topStrategies.length === 0 ? (
                  <div className="border border-slate-800 bg-[#0C1728] p-4 text-xs text-slate-400">
                    ยังไม่มีบันทึกผลการรบ — เมื่อจบแต่ละสมรภูมิ AI จะบันทึกค่าน้ำหนัก EMA Reward,
                    Confidence Score และปรับกลยุทธ์อัตโนมัติในแมตช์ถัดไป
                  </div>
                ) : (
                  <div className="max-h-56 space-y-1.5 overflow-y-auto pr-1 text-xs">
                    {learning.topStrategies.map((st) => (
                      <div
                        key={st.key}
                        className="flex items-center justify-between border border-slate-800 bg-[#0D1A2C] px-2.5 py-1.5"
                      >
                        <div>
                          <div className="font-bold text-white">
                            {FACTION_AI_DOCTRINES[st.factionId]?.factionNameEn ?? st.factionId} ·{' '}
                            <span style={{ color: AI_STRATEGY_META[st.strategy].colorHex }}>
                              {st.strategy}
                            </span>
                          </div>
                          <div className="font-mono text-[10px] text-slate-400">
                            Trials {st.trials} · Win {st.winRatePct}% · Conf{' '}
                            {Math.round(st.confidence * 100)}%
                          </div>
                        </div>
                        <span
                          className={`font-mono text-xs font-bold tabular-nums ${
                            st.emaReward >= 0 ? 'text-emerald-300' : 'text-rose-300'
                          }`}
                        >
                          {st.emaReward >= 0 ? '+' : ''}
                          {st.emaReward.toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: 4 CANONICAL FACTION DOCTRINES & 10 STRATEGIES */}
        {activeTab === 'doctrines_matrix' && (
          <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-5">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {CANONICAL_FACTIONS.map((fid) => {
                const doc = FACTION_AI_DOCTRINES[fid];
                return (
                  <div key={fid} className="border border-cyan-500/35 bg-[#0A1525] p-4">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <div className="font-display text-base font-extrabold text-white">
                          {doc.factionNameEn} · {doc.factionNameTh}
                        </div>
                        <div className="text-xs font-semibold text-cyan-300">{doc.commanderTh}</div>
                      </div>
                      <span className="border border-amber-400/40 bg-amber-500/12 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-200">
                        {doc.archetypeLabelEn}
                      </span>
                    </div>
                    <p className="mt-2 text-xs text-slate-300">{doc.doctrineSummaryTh}</p>
                    <div className="mt-2.5 flex flex-wrap gap-2 font-mono text-[10px] text-slate-400">
                      <span>Flank Bias: {Math.round(doc.flankTendency * 100)}%</span>
                      <span>· Tech Priority: {Math.round(doc.techPriorityWeight * 100)}%</span>
                      <span>· Nuclear Readiness: x{doc.nuclearReadinessBias.toFixed(2)}</span>
                    </div>
                  </div>
                );
              })}
            </div>

            <div>
              <h3 className="mb-2.5 font-display text-sm font-bold text-white uppercase">
                10 หลักนิยมสงครามแบบพลวัต (Dynamic Strategic Warfare Doctrines)
              </h3>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5">
                {ALL_AI_STRATEGIES.map((s) => {
                  const meta = AI_STRATEGY_META[s];
                  return (
                    <div key={s} className="border border-slate-700/60 bg-[#0A1525] p-2.5 text-xs">
                      <div className="font-bold" style={{ color: meta.colorHex }}>
                        {meta.nameTh}
                      </div>
                      <p className="mt-1 text-[11px] text-slate-400">{meta.summaryTh}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: UE5 C++ / BLUEPRINT ARCHITECTURE SPEC */}
        {activeTab === 'ue5_architecture' && (
          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-5 text-xs">
            <div className="border border-cyan-500/35 bg-[#0A1626] p-4">
              <div className="font-display text-sm font-bold text-cyan-300">
                {UE5_HYBRID_SUPREME_AI_SPEC.project} — {UE5_HYBRID_SUPREME_AI_SPEC.architecture}
              </div>
              <p className="mt-1 text-slate-300">
                สถาปัตยกรรม Hybrid Supreme AI ในเอนจินปัจจุบันถูกออกแบบแบบ Modular 1:1
                ตรงกับโครงสร้าง UE5 C++ / Blueprint / StateTree / EQS / SaveGame ดังนี้:
              </p>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {UE5_HYBRID_SUPREME_AI_SPEC.coreCppClasses.map((cls) => (
                <div
                  key={cls.name}
                  className="border border-slate-700/60 bg-[#091423] p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-amber-300">{cls.name}</span>
                    <span className="font-mono text-[10px] text-cyan-300">: {cls.parent}</span>
                  </div>
                  <div className="mt-1 text-slate-300">{cls.role}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* FOOTER */}
        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-700/50 bg-[#09121F] px-5 py-2.5 text-xs text-slate-300">
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-cyan-400" />
            <span>
              Hybrid Supreme AI · 4 ฝ่ายต้นฉบับ · 10 หลักนิยม · 6 ระดับความยาก · ระบบเรียนรู้ถาวรแบบ Fair-Play
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex cursor-pointer items-center gap-1.5 border border-cyan-400/60 bg-cyan-500/15 px-4 py-1.5 font-mono text-xs font-bold text-cyan-200 hover:bg-cyan-500/25"
          >
            <Flame className="h-3.5 w-3.5" />
            กลับสู่บัญชาการ
          </button>
        </footer>
      </div>
    </div>
  );
};
