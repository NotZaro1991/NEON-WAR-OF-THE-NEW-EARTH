import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Cpu,
  Database,
  Flame,
  Lock,
  Radio,
  Shield,
  Sparkles,
  Square,
  Volume2,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import { thaiVoiceEngine, VoicePlaybackStatus } from '../game/audio/ThaiVoiceActingEngine';
import {
  getTechDataCoreCost,
  TECH_CATEGORIES,
  TECH_UPGRADE_LIST,
  TECH_UPGRADES,
  TechCategoryId,
  TechEffectPayload,
  TechUpgradeId,
  TechUpgradeTemplate,
} from '../game/data/techUpgrades';
import { BuildingTypeId } from '../game/data/buildingTemplates';
import { FactionId, FACTIONS } from '../game/data/factions';
import { PLAYER_TEAM, SimulationSnapshot } from '../game/simulation/types';
import { TechGraphicCanvas } from './TechGraphicCanvas';

interface TechTreeModalProps {
  mode: 'database' | 'ingame';
  factionId: FactionId;
  snapshot?: SimulationSnapshot | null;
  onStartResearch?: (techId: TechUpgradeId) => void;
  onClose: () => void;
  onPlayClick?: () => void;
}

const BRANCH_ICONS: Record<TechCategoryId, React.ReactNode> = {
  weapons: <Flame className="h-4 w-4" />,
  armor: <Shield className="h-4 w-4" />,
  economy: <Zap className="h-4 w-4" />,
  production: <Wrench className="h-4 w-4" />,
  tactics: <Radio className="h-4 w-4" />,
};

const BRANCH_SYNERGY_LABELS: Record<TechCategoryId, { buildings: string[]; units: string[] }> = {
  weapons: {
    buildings: ['ศูนย์วิจัยเทคโนโลยี', 'ป้อมปืนใหญ่พลาสมา', 'โรงงานรถถัง'],
    units: ['รถถังเรลกัน', 'ปืนใหญ่สนาม', 'ยานจู่โจมเลเซอร์'],
  },
  armor: {
    buildings: ['กำแพงนาโนไทเทเนียม', 'ป้อมป้องกันเอจิส', 'ศูนย์ซ่อมบำรุง'],
    units: ['หุ่นยนต์รบหนัก', 'รถถังเกราะประจัญบาน', 'ทหารเกราะเอ็กโซ'],
  },
  economy: {
    buildings: ['โรงไฟฟ้าฟิวชัน', 'โรงกลั่นคริสตัล', 'สถานีพลังงานความร้อนใต้พิภพ'],
    units: ['รถขุดทรัพยากร', 'โดรนขนส่งพลังงาน'],
  },
  production: {
    buildings: ['ค่ายทหารราบ', 'โรงงานยานเกราะ', 'สนามบินรบ', 'อู่ต่อเรือ'],
    units: ['กองพลทหารราบ T1–T5', 'ฝูงบินสกัดกั้น', 'กองเรือพิฆาต'],
  },
  tactics: {
    buildings: ['หอเรดาร์ดาวเทียม', 'ฐานยิงอาวุธนิวเคลียร์', 'ศูนย์บัญชาการยุทธวิธี'],
    units: ['หน่วยลาดตระเวนล่องหน', 'เครื่องบินสเตลธ์', 'หน่วยสงครามอิเล็กทรอนิกส์'],
  },
};

function formatEffectRows(effects: TechEffectPayload): Array<{ label: string; value: string }> {
  const rows: Array<{ label: string; value: string }> = [];
  if (effects.damagePct) rows.push({ label: 'พลังโจมตีอาวุธทั้งหมด', value: `+${Math.round(effects.damagePct * 100)}%` });
  if (effects.fireRatePct) rows.push({ label: 'อัตรายิง (Fire Rate)', value: `+${Math.round(effects.fireRatePct * 100)}%` });
  if (effects.rangeBonus) rows.push({ label: 'ระยะยิงยูนิต', value: `+${effects.rangeBonus.toFixed(1)} ช่อง` });
  if (effects.splashBonus) rows.push({ label: 'รัศมีระเบิด (Splash)', value: `+${effects.splashBonus.toFixed(2)} ช่อง` });
  if (effects.hpPct) rows.push({ label: 'พลังชีวิตสูงสุดยูนิต', value: `+${Math.round(effects.hpPct * 100)}%` });
  if (effects.armorBonus) rows.push({ label: 'ค่าเกราะยูนิต', value: `+${effects.armorBonus}` });
  if (effects.shieldPct) rows.push({ label: 'ความจุม่านพลัง (Shield)', value: `+${Math.round(effects.shieldPct * 100)}%` });
  if (effects.regenPerSec) rows.push({ label: 'ฟื้นฟูตัวถังอัตโนมัติ', value: `+${effects.regenPerSec} HP/วิ` });
  if (effects.buildingHpPct) rows.push({ label: 'พลังชีวิตสิ่งก่อสร้าง', value: `+${Math.round(effects.buildingHpPct * 100)}%` });
  if (effects.buildingArmorBonus) rows.push({ label: 'เกราะสิ่งก่อสร้าง', value: `+${effects.buildingArmorBonus}` });
  if (effects.harvestPct) rows.push({ label: 'ผลผลิตเก็บทรัพยากร', value: `+${Math.round(effects.harvestPct * 100)}%` });
  if (effects.powerOutputPct) rows.push({ label: 'กำลังผลิตพลังงานไฟฟ้า', value: `+${Math.round(effects.powerOutputPct * 100)}%` });
  if (effects.passiveCreditsPerSec) rows.push({ label: 'เครดิตอัตโนมัติ', value: `+${effects.passiveCreditsPerSec}/วิ` });
  if (effects.passiveCrystalsPerSec) rows.push({ label: 'คริสตัลอัตโนมัติ', value: `+${effects.passiveCrystalsPerSec}/วิ` });
  if (effects.tankProdSpeedPct) rows.push({ label: 'ความเร็วผลิตรถถัง/ยานเกราะ', value: `+${Math.round(effects.tankProdSpeedPct * 100)}%` });
  if (effects.infantryProdSpeedPct) rows.push({ label: 'ความเร็วฝึกทหารราบ', value: `+${Math.round(effects.infantryProdSpeedPct * 100)}%` });
  if (effects.airProdSpeedPct) rows.push({ label: 'ความเร็วผลิตอากาศยาน/เรือ', value: `+${Math.round(effects.airProdSpeedPct * 100)}%` });
  if (effects.buildSpeedPct) rows.push({ label: 'ความเร็วก่อสร้างฐาน', value: `+${Math.round(effects.buildSpeedPct * 100)}%` });
  if (effects.moveSpeedPct) rows.push({ label: 'ความเร็วเคลื่อนที่ยูนิต', value: `+${Math.round(effects.moveSpeedPct * 100)}%` });
  if (effects.visionBonus) rows.push({ label: 'ระยะมองเห็น (Vision)', value: `+${effects.visionBonus.toFixed(1)} ช่อง` });
  if (effects.turretDamagePct) rows.push({ label: 'พลังโจมตีป้อมปืน', value: `+${Math.round(effects.turretDamagePct * 100)}%` });
  if (effects.turretRangeBonus) rows.push({ label: 'ระยะยิงป้อมปืน', value: `+${effects.turretRangeBonus.toFixed(1)} ช่อง` });
  if (effects.researchSpeedPct) rows.push({ label: 'ความเร็วการวิจัย', value: `+${Math.round(effects.researchSpeedPct * 100)}%` });
  if (effects.superweaponChargePct) rows.push({ label: 'ความเร็วชาร์จอาวุธมหาประลัย', value: `+${Math.round(effects.superweaponChargePct * 100)}%` });
  return rows;
}

export const TechTreeModal: React.FC<TechTreeModalProps> = ({
  mode,
  factionId,
  snapshot,
  onStartResearch,
  onClose,
  onPlayClick,
}) => {
  const [activeCategory, setActiveCategory] = useState<'all' | TechCategoryId>('all');
  const [selectedTechId, setSelectedTechId] = useState<TechUpgradeId>(
    TechUpgradeId.OverchargedCapacitors,
  );
  const [voiceStatus, setVoiceStatus] = useState<VoicePlaybackStatus>({ state: 'idle' });

  useEffect(() => {
    const unsub = thaiVoiceEngine.subscribeVoiceStatus(setVoiceStatus);
    return unsub;
  }, []);

  const faction = FACTIONS[factionId];
  const unlockedSet = useMemo(
    () => new Set<TechUpgradeId>(snapshot?.completedTechs ?? []),
    [snapshot?.completedTechs],
  );
  const activeResearch = snapshot?.activeResearch ?? null;
  const activeResearchProgress = activeResearch
    ? Math.max(
        0,
        Math.min(
          1,
          (activeResearch.totalTime - activeResearch.remainingTime) /
            Math.max(0.1, activeResearch.totalTime),
        ),
      )
    : 0;
  const playerDataCores = Math.floor(snapshot?.economy.dataCores ?? 0);

  const hasResearchLab = useMemo(() => {
    if (!snapshot) return false;
    return snapshot.buildings.some(
      (b) =>
        b.team === PLAYER_TEAM &&
        b.isComplete &&
        (b.typeId === BuildingTypeId.ResearchLab ||
          b.typeId === BuildingTypeId.CommandCore),
    );
  }, [snapshot]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const visibleCategories = useMemo(
    () =>
      activeCategory === 'all'
        ? TECH_CATEGORIES
        : TECH_CATEGORIES.filter((c) => c.id === activeCategory),
    [activeCategory],
  );

  const selectedTech: TechUpgradeTemplate = TECH_UPGRADES[selectedTechId];
  const selectedCost = getTechDataCoreCost(selectedTech);
  const selectedUnlocked = unlockedSet.has(selectedTech.id);
  const selectedInProgress = activeResearch?.upgradeId === selectedTech.id;
  const selectedPrereqMet = !selectedTech.requiresTech || unlockedSet.has(selectedTech.requiresTech);
  const selectedCanResearch =
    mode === 'ingame' &&
    !selectedUnlocked &&
    !activeResearch &&
    selectedPrereqMet &&
    hasResearchLab &&
    playerDataCores >= selectedCost;

  const selectedEffects = useMemo(
    () => formatEffectRows(selectedTech.effects),
    [selectedTech],
  );

  const selectedCategoryMeta =
    TECH_CATEGORIES.find((c) => c.id === selectedTech.category) ?? TECH_CATEGORIES[0];

  const handleSelectTech = (id: TechUpgradeId) => {
    setSelectedTechId(id);
    onPlayClick?.();
  };

  return (
    <div
      className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-[#03070e]/92 p-2 sm:p-5"
      onClick={onClose}
    >
      <div
        className="nw-command-frame nw-chamfer nw-modal-enter flex h-[92dvh] w-full max-w-[1380px] flex-col overflow-hidden"
        style={{ borderColor: `${faction.primaryHex}77` }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Command Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sky-400/25 bg-[#060d18] px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div
              className="flex h-10 w-10 items-center justify-center border bg-[#0b182a]"
              style={{ borderColor: `${faction.primaryHex}88`, color: faction.primaryHex }}
            >
              <Cpu className="h-5 w-5" />
            </div>
            <div>
              <div className="font-mono text-[11px] font-semibold tracking-[0.2em] text-sky-400 uppercase">
                {mode === 'ingame' ? 'LIVE RESEARCH MATRIX · DATA CORE EXCLUSIVE' : 'STRATEGIC TECHNOLOGY DATABASE'}
              </div>
              <h2 className="font-display text-lg font-bold tracking-wide text-white sm:text-2xl">
                ผังวิจัยเทคโนโลยีสงคราม ({TECH_UPGRADE_LIST.length} โครงการ · Tier 1–4 · 5 สายยุทธศาสตร์)
              </h2>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {mode === 'ingame' && (
              <div className="flex items-center gap-4 border border-cyan-400/35 bg-[#091627] px-3.5 py-1.5 font-mono text-xs">
                <div className="flex items-center gap-1.5">
                  <Database className="h-4 w-4 text-cyan-300" />
                  <span className="text-slate-400">Data Core</span>
                  <span className="text-sm font-bold text-cyan-200 tabular-nums">
                    {playerDataCores.toLocaleString()}
                  </span>
                </div>
                <span className="text-slate-600">·</span>
                <div className="text-slate-300 tabular-nums">
                  วิจัยแล้ว{' '}
                  <span className="font-bold text-emerald-300">
                    {unlockedSet.size}/{TECH_UPGRADE_LIST.length}
                  </span>
                </div>
                <span className="text-slate-600">·</span>
                <div className={hasResearchLab ? 'font-bold text-emerald-300' : 'font-bold text-amber-300'}>
                  {hasResearchLab ? 'ศูนย์วิจัยพร้อมใช้งาน' : 'ต้องสร้างศูนย์วิจัยก่อน'}
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={onClose}
              className="nw-btn flex cursor-pointer items-center gap-1.5 px-3 py-1.5 font-mono text-xs font-bold text-slate-200 hover:text-white"
            >
              <X className="h-4 w-4" />
              ปิด [ESC]
            </button>
          </div>
        </div>

        {/* Branch Filter Strip + Active Research Banner */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/90 bg-[#081220] px-4 py-2 sm:px-6">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setActiveCategory('all');
                onPlayClick?.();
              }}
              className={`cursor-pointer border px-3 py-1 font-mono text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                activeCategory === 'all'
                  ? 'border-sky-400 bg-sky-500/20 text-white'
                  : 'border-slate-700/80 bg-[#0b1626] text-slate-300 hover:border-sky-500/50 hover:text-white'
              }`}
            >
              ทุกสายวิจัย ({TECH_UPGRADE_LIST.length})
            </button>
            {TECH_CATEGORIES.map((cat) => {
              const count = TECH_UPGRADE_LIST.filter((t) => t.category === cat.id).length;
              const done = TECH_UPGRADE_LIST.filter(
                (t) => t.category === cat.id && unlockedSet.has(t.id),
              ).length;
              const active = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setActiveCategory(cat.id);
                    onPlayClick?.();
                  }}
                  className={`flex cursor-pointer items-center gap-1.5 border px-3 py-1 font-mono text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'text-white'
                      : 'border-slate-700/80 bg-[#0b1626] text-slate-300 hover:text-white'
                  }`}
                  style={
                    active
                      ? { borderColor: cat.accentHex, backgroundColor: `${cat.accentHex}26` }
                      : undefined
                  }
                >
                  <span style={{ color: cat.accentHex }}>{BRANCH_ICONS[cat.id]}</span>
                  <span>{cat.label}</span>
                  <span className="text-[10px] text-slate-400 tabular-nums">
                    {mode === 'ingame' ? `${done}/${count}` : count}
                  </span>
                </button>
              );
            })}
          </div>

          {mode === 'ingame' && activeResearch && (
            <div className="flex items-center gap-3 border border-cyan-400/45 bg-cyan-950/50 px-3 py-1 font-mono text-xs">
              <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
              <span className="font-bold text-cyan-100">
                กำลังวิจัย: {TECH_UPGRADES[activeResearch.upgradeId].name}
              </span>
              <div className="h-2 w-28 overflow-hidden bg-slate-900">
                <div
                  className="h-full bg-cyan-400 transition-all"
                  style={{ width: `${Math.round(activeResearchProgress * 100)}%` }}
                />
              </div>
              <span className="font-bold text-cyan-200 tabular-nums">
                {Math.round(activeResearchProgress * 100)}%
              </span>
            </div>
          )}
        </div>

        {/* Main Content: Interactive Tier-Based Tech Tree + Right Detail Inspector */}
        <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[minmax(0,1fr)_360px]">
          {/* Left: Tiered Branch Matrix */}
          <div className="nw-scroll nw-holo-grid min-h-0 overflow-y-auto p-4 sm:p-5">
            <div className="space-y-5">
              {visibleCategories.map((cat) => {
                const branchTechs = TECH_UPGRADE_LIST.filter((t) => t.category === cat.id);
                const t1 = branchTechs.filter((t) => t.tier === 1);
                const t2 = branchTechs.filter((t) => t.tier === 2);
                const t3 = branchTechs.filter((t) => t.tier === 3);
                const t4 = branchTechs.filter((t) => t.tier === 4);

                return (
                  <section
                    key={cat.id}
                    className="border border-slate-800/90 bg-[#07101d]/92 p-3.5"
                    style={{ borderTopColor: cat.accentHex, borderTopWidth: 2 }}
                  >
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span style={{ color: cat.accentHex }}>{BRANCH_ICONS[cat.id]}</span>
                        <h3 className="font-display text-sm font-bold tracking-wider text-white uppercase">
                          สาย{cat.label}
                        </h3>
                        <span className="font-mono text-[11px] text-slate-400">
                          Tier 1 → Tier 2 → Tier 3{t4.length > 0 ? ' → Tier 4' : ''}
                        </span>
                      </div>
                      <div className="font-mono text-[11px] text-slate-400">
                        โครงสร้างหลัก: {BRANCH_SYNERGY_LABELS[cat.id].buildings.join(' · ')}
                      </div>
                    </div>

                    {/* 4-Tier Visual Progression Grid with Connector Arrows */}
                    <div className="grid grid-cols-1 items-stretch gap-2.5 md:grid-cols-[1fr_16px_1fr_16px_1fr_16px_1fr]">
                      {/* Tier 1 Column */}
                      <div className="space-y-2">
                        <div className="font-mono text-[10px] font-bold tracking-widest text-slate-400 uppercase">
                          TIER 1 · พื้นฐาน
                        </div>
                        {t1.map((tech) => (
                          <TechNodeCard
                            key={tech.id}
                            tech={tech}
                            accentHex={cat.accentHex}
                            mode={mode}
                            selected={selectedTechId === tech.id}
                            unlocked={unlockedSet.has(tech.id)}
                            inProgress={activeResearch?.upgradeId === tech.id}
                            progress={activeResearch?.upgradeId === tech.id ? activeResearchProgress : 0}
                            prereqMet={true}
                            affordable={playerDataCores >= getTechDataCoreCost(tech)}
                            onSelect={() => handleSelectTech(tech.id)}
                          />
                        ))}
                      </div>

                      {/* Connector 1 -> 2 */}
                      <div className="hidden items-center justify-center md:flex">
                        <svg width="16" height="84" viewBox="0 0 16 84" className="overflow-visible">
                          <path
                            d="M 0 24 L 8 24 L 8 60 L 16 60 M 8 24 L 16 24"
                            fill="none"
                            stroke={cat.accentHex}
                            strokeOpacity="0.45"
                            strokeWidth="1.6"
                          />
                        </svg>
                      </div>

                      {/* Tier 2 Column */}
                      <div className="space-y-2">
                        <div className="font-mono text-[10px] font-bold tracking-widest text-sky-300 uppercase">
                          TIER 2 · ขั้นสูง
                        </div>
                        {t2.map((tech) => {
                          const prereqMet = !tech.requiresTech || unlockedSet.has(tech.requiresTech);
                          return (
                            <TechNodeCard
                              key={tech.id}
                              tech={tech}
                              accentHex={cat.accentHex}
                              mode={mode}
                              selected={selectedTechId === tech.id}
                              unlocked={unlockedSet.has(tech.id)}
                              inProgress={activeResearch?.upgradeId === tech.id}
                              progress={activeResearch?.upgradeId === tech.id ? activeResearchProgress : 0}
                              prereqMet={prereqMet}
                              affordable={playerDataCores >= getTechDataCoreCost(tech)}
                              onSelect={() => handleSelectTech(tech.id)}
                            />
                          );
                        })}
                      </div>

                      {/* Connector 2 -> 3 */}
                      <div className="hidden items-center justify-center md:flex">
                        <svg width="16" height="84" viewBox="0 0 16 84" className="overflow-visible">
                          <path
                            d="M 0 42 L 16 42"
                            fill="none"
                            stroke={cat.accentHex}
                            strokeOpacity="0.55"
                            strokeWidth="1.8"
                          />
                          <polygon points="11,38 16,42 11,46" fill={cat.accentHex} fillOpacity="0.7" />
                        </svg>
                      </div>

                      {/* Tier 3 Column */}
                      <div className="space-y-2">
                        <div className="font-mono text-[10px] font-bold tracking-widest text-amber-300 uppercase">
                          TIER 3 · ยุทธศาสตร์ขั้นสูง
                        </div>
                        {t3.map((tech) => {
                          const prereqMet = !tech.requiresTech || unlockedSet.has(tech.requiresTech);
                          return (
                            <TechNodeCard
                              key={tech.id}
                              tech={tech}
                              accentHex={cat.accentHex}
                              mode={mode}
                              selected={selectedTechId === tech.id}
                              unlocked={unlockedSet.has(tech.id)}
                              inProgress={activeResearch?.upgradeId === tech.id}
                              progress={activeResearch?.upgradeId === tech.id ? activeResearchProgress : 0}
                              prereqMet={prereqMet}
                              affordable={playerDataCores >= getTechDataCoreCost(tech)}
                              onSelect={() => handleSelectTech(tech.id)}
                            />
                          );
                        })}
                      </div>

                      {/* Connector 3 -> 4 */}
                      <div className="hidden items-center justify-center md:flex">
                        {t4.length > 0 && (
                          <svg width="16" height="84" viewBox="0 0 16 84" className="overflow-visible">
                            <path
                              d="M 0 42 L 16 42"
                              fill="none"
                              stroke="#FACC15"
                              strokeOpacity="0.8"
                              strokeWidth="2"
                            />
                            <polygon points="11,38 16,42 11,46" fill="#FACC15" />
                          </svg>
                        )}
                      </div>

                      {/* Tier 4 Column */}
                      <div className="space-y-2">
                        <div className="font-mono text-[10px] font-bold tracking-widest text-fuchsia-300 uppercase">
                          TIER 4 · อภิมหาเทคโนโลยี
                        </div>
                        {t4.length > 0 ? (
                          t4.map((tech) => {
                            const prereqMet = !tech.requiresTech || unlockedSet.has(tech.requiresTech);
                            return (
                              <TechNodeCard
                                key={tech.id}
                                tech={tech}
                                accentHex="#FACC15"
                                mode={mode}
                                selected={selectedTechId === tech.id}
                                unlocked={unlockedSet.has(tech.id)}
                                inProgress={activeResearch?.upgradeId === tech.id}
                                progress={activeResearch?.upgradeId === tech.id ? activeResearchProgress : 0}
                                prereqMet={prereqMet}
                                affordable={playerDataCores >= getTechDataCoreCost(tech)}
                                onSelect={() => handleSelectTech(tech.id)}
                              />
                            );
                          })
                        ) : (
                          <div className="flex h-[74px] items-center justify-center border border-dashed border-slate-800/80 bg-[#050b14]/60 px-2 text-center font-mono text-[10px] text-slate-600">
                            สายวิจัยสูงสุดที่ Tier 3
                          </div>
                        )}
                      </div>
                    </div>
                  </section>
                );
              })}
            </div>
          </div>

          {/* Right: Selected Technology Inspector */}
          <aside className="flex min-h-0 flex-col border-t border-slate-800/90 bg-[#060d18] p-4 sm:p-5 lg:border-t-0 lg:border-l">
            <div className="nw-scroll min-h-0 flex-1 space-y-4 overflow-y-auto pr-1">
              <div>
                <TechGraphicCanvas techId={selectedTech.id} size="lg" className="mb-3" />
                <div className="flex items-center justify-between font-mono text-[11px] font-bold">
                  <span style={{ color: selectedCategoryMeta.accentHex }}>
                    {selectedTech.code} · TIER {selectedTech.tier} · สาย{selectedCategoryMeta.label}
                  </span>
                  {selectedUnlocked && (
                    <span className="flex items-center gap-1 text-emerald-300">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      ปลดล็อกแล้ว
                    </span>
                  )}
                </div>
                <div className="mt-1 flex items-start justify-between gap-2">
                  <h3 className="font-display text-xl font-bold text-white">
                    {selectedTech.name}
                  </h3>
                  <button
                    type="button"
                    onClick={() => {
                      const tag = `tech:${selectedTech.id}`;
                      if (voiceStatus.state !== 'idle' && voiceStatus.sourceTag === tag) {
                        thaiVoiceEngine.stopCurrentSpeech();
                        return;
                      }
                      thaiVoiceEngine.speakThaiBriefing({
                        text: `เทคโนโลยี ${selectedTech.name} ระดับที่ ${selectedTech.tier} สาย${selectedCategoryMeta.label} ${selectedTech.description} ใช้ต้นทุนวิจัย ${selectedCost} ดาต้าคอร์`,
                        factionId,
                        speaker: `ศูนย์วิจัยเทคโนโลยี · ${selectedTech.code}`,
                        sourceTag: tag,
                        force: true,
                        useRadioFx: false,
                      });
                    }}
                    className="flex shrink-0 cursor-pointer items-center gap-1 border border-cyan-400/55 bg-cyan-500/15 px-2.5 py-1 text-xs font-bold text-cyan-200 hover:bg-cyan-500/30 hover:text-white"
                  >
                    {voiceStatus.state !== 'idle' &&
                    voiceStatus.sourceTag === `tech:${selectedTech.id}` ? (
                      <>
                        <Square className="h-3 w-3 fill-current" />
                        หยุด
                      </>
                    ) : (
                      <>
                        <Volume2 className="h-3.5 w-3.5" />
                        ฟังคำบรรยาย
                      </>
                    )}
                  </button>
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                  {selectedTech.description}
                </p>
              </div>

              {/* Resource Cost & Research Time */}
              <div className="grid grid-cols-2 gap-2 border border-slate-800 bg-[#0a1524] p-3 font-mono text-xs">
                <div>
                  <div className="text-[10px] text-slate-400 uppercase">ต้นทุนวิจัย (เฉพาะ Data Core)</div>
                  <div className="mt-1 flex items-center gap-1.5 text-base font-bold text-cyan-300 tabular-nums">
                    <Database className="h-4 w-4" />
                    {selectedCost} DC
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-400 uppercase">ระยะเวลาวิจัย</div>
                  <div className="mt-1 text-base font-bold text-slate-100 tabular-nums">
                    {selectedTech.researchTime >= 60
                      ? `${Math.floor(selectedTech.researchTime / 60)} นาที${
                          selectedTech.researchTime % 60 > 0
                            ? ` ${selectedTech.researchTime % 60} วินาที`
                            : ''
                        }`
                      : `${selectedTech.researchTime} วินาที`}
                  </div>
                </div>
              </div>

              {/* Prerequisite Link */}
              <div className="border border-slate-800 bg-[#0a1524] p-3">
                <div className="font-mono text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                  เงื่อนไขปลดล็อกก่อนหน้า
                </div>
                {selectedTech.requiresTech ? (
                  <button
                    type="button"
                    onClick={() => handleSelectTech(selectedTech.requiresTech!)}
                    className="mt-1.5 flex w-full cursor-pointer items-center justify-between border border-slate-700/80 bg-[#0d1c30] px-2.5 py-2 text-left text-xs transition-colors hover:border-sky-400"
                  >
                    <span className="font-bold text-slate-100">
                      {TECH_UPGRADES[selectedTech.requiresTech].name}
                    </span>
                    <span
                      className={`font-mono text-[10px] font-bold ${
                        selectedPrereqMet ? 'text-emerald-300' : 'text-amber-300'
                      }`}
                    >
                      {mode === 'ingame' ? (selectedPrereqMet ? 'ผ่านแล้ว' : 'ยังไม่วิจัย') : 'ดูโหนดนี้ →'}
                    </span>
                  </button>
                ) : (
                  <div className="mt-1 text-xs text-emerald-300">
                    ไม่มีเงื่อนไขวิจัยก่อนหน้า (พร้อมวิจัยเมื่อสร้างศูนย์วิจัย)
                  </div>
                )}
              </div>

              {/* Stat Bonuses */}
              <div className="border border-slate-800 bg-[#0a1524] p-3">
                <div className="mb-2 font-mono text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                  ผลลัพธ์การอัปเกรดกองทัพ
                </div>
                <div className="space-y-1.5">
                  {selectedEffects.map((row) => (
                    <div
                      key={row.label}
                      className="flex items-center justify-between border-b border-slate-800/70 pb-1 text-xs last:border-b-0 last:pb-0"
                    >
                      <span className="text-slate-300">{row.label}</span>
                      <span className="font-mono font-bold text-emerald-300 tabular-nums">
                        {row.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Affected Units & Buildings */}
              <div className="border border-slate-800 bg-[#0a1524] p-3">
                <div className="font-mono text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                  ยูนิตและสิ่งก่อสร้างที่ได้รับผลเสริมพลัง
                </div>
                <div className="mt-2 space-y-1.5 text-xs text-slate-300">
                  <div>
                    <span className="font-bold text-sky-300">ยูนิตเด่น: </span>
                    {BRANCH_SYNERGY_LABELS[selectedTech.category].units.join(' · ')}
                  </div>
                  <div>
                    <span className="font-bold text-amber-300">สิ่งก่อสร้าง: </span>
                    {BRANCH_SYNERGY_LABELS[selectedTech.category].buildings.join(' · ')}
                  </div>
                </div>
              </div>
            </div>

            {/* Action Footer */}
            <div className="mt-4 border-t border-slate-800 pt-3">
              {mode === 'ingame' ? (
                selectedUnlocked ? (
                  <div className="flex items-center justify-center gap-2 border border-emerald-500/50 bg-emerald-950/40 py-2.5 font-mono text-xs font-bold text-emerald-300">
                    <CheckCircle2 className="h-4 w-4" />
                    วิจัยเสร็จสมบูรณ์แล้ว
                  </div>
                ) : selectedInProgress ? (
                  <div className="space-y-1.5 border border-cyan-400/50 bg-cyan-950/40 p-2.5 font-mono text-xs">
                    <div className="flex justify-between font-bold text-cyan-200">
                      <span>กำลังดำเนินการวิจัย...</span>
                      <span className="tabular-nums">
                        {Math.round(activeResearchProgress * 100)}%
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden bg-slate-950">
                      <div
                        className="h-full bg-cyan-400"
                        style={{ width: `${Math.round(activeResearchProgress * 100)}%` }}
                      />
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={!selectedCanResearch}
                    onClick={() => {
                      if (selectedCanResearch && onStartResearch) {
                        onStartResearch(selectedTech.id);
                      }
                    }}
                    className={`nw-chamfer-sm flex w-full cursor-pointer items-center justify-center gap-2 py-3 font-display text-sm font-bold tracking-wider uppercase transition-all ${
                      selectedCanResearch
                        ? 'bg-cyan-500 text-slate-950 hover:bg-cyan-400'
                        : 'cursor-not-allowed border border-slate-700 bg-slate-900 text-slate-500'
                    }`}
                  >
                    {selectedCanResearch ? (
                      <>
                        <Database className="h-4 w-4" />
                        เริ่มวิจัย ({selectedCost} Data Core)
                      </>
                    ) : !hasResearchLab ? (
                      <>
                        <Lock className="h-4 w-4" />
                        ต้องสร้างศูนย์วิจัยเทคโนโลยีในฐานก่อน
                      </>
                    ) : !selectedPrereqMet ? (
                      <>
                        <Lock className="h-4 w-4" />
                        ต้องวิจัยเทคโนโลยีขั้นก่อนหน้าให้เสร็จก่อน
                      </>
                    ) : activeResearch ? (
                      <>กำลังมีโครงการวิจัยอื่นดำเนินการอยู่</>
                    ) : (
                      <>
                        <Database className="h-4 w-4" />
                        Data Core ไม่พอ (ต้องการ {selectedCost} DC)
                      </>
                    )}
                  </button>
                )
              ) : (
                <div className="border border-sky-400/30 bg-[#091525] p-2.5 text-center font-mono text-xs text-sky-200">
                  โหมดฐานข้อมูลเทคโนโลยี · ใช้ Data Core วิจัยได้จริงระหว่างการรบ (กดปุ่ม T)
                </div>
              )}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};

interface TechNodeCardProps {
  tech: TechUpgradeTemplate;
  accentHex: string;
  mode: 'database' | 'ingame';
  selected: boolean;
  unlocked: boolean;
  inProgress: boolean;
  progress: number;
  prereqMet: boolean;
  affordable: boolean;
  onSelect: () => void;
}

const TechNodeCard: React.FC<TechNodeCardProps> = ({
  tech,
  accentHex,
  mode,
  selected,
  unlocked,
  inProgress,
  progress,
  prereqMet,
  affordable,
  onSelect,
}) => {
  const dcCost = getTechDataCoreCost(tech);
  const locked = mode === 'ingame' && !unlocked && !prereqMet;

  return (
    <button
      type="button"
      onClick={onSelect}
      className={`relative flex w-full cursor-pointer items-center gap-2.5 overflow-hidden border p-2 text-left transition-all ${
        selected
          ? 'bg-[#10243c] text-white'
          : unlocked
            ? 'border-emerald-500/45 bg-emerald-950/25 text-emerald-100 hover:bg-emerald-950/40'
            : locked
              ? 'border-slate-800 bg-[#080f1a] text-slate-400 hover:border-slate-600'
              : tech.tier === 4
                ? 'border-fuchsia-400/60 bg-[#1a0b28] text-slate-100 hover:border-amber-300'
                : 'border-slate-700/80 bg-[#0b1728] text-slate-100 hover:border-sky-400/60 hover:bg-[#0f2036]'
      }`}
      style={selected ? { borderColor: accentHex, boxShadow: `0 0 14px ${accentHex}44` } : undefined}
    >
      <TechGraphicCanvas techId={tech.id} size="sm" />

      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-1 font-mono text-[10px]">
          <span className="font-bold" style={{ color: unlocked ? '#34d399' : accentHex }}>
            {tech.code}
          </span>
          <span
            className={`flex items-center gap-0.5 font-bold tabular-nums ${
              unlocked
                ? 'text-emerald-300'
                : mode === 'ingame' && !affordable
                  ? 'text-rose-300'
                  : 'text-cyan-300'
            }`}
          >
            {unlocked ? (
              <>
                <CheckCircle2 className="h-3 w-3" /> สำเร็จ
              </>
            ) : locked ? (
              <>
                <Lock className="h-3 w-3 text-slate-500" /> {dcCost} DC
              </>
            ) : (
              <>{dcCost} DC</>
            )}
          </span>
        </div>

        <div className="mt-0.5 line-clamp-1 font-display text-xs font-bold leading-snug text-white">
          {tech.name}
        </div>

        <div className="line-clamp-1 text-[11px] text-slate-400">{tech.description}</div>

        {inProgress && (
          <div className="mt-1 h-1.5 w-full overflow-hidden bg-slate-950">
            <div
              className="h-full bg-cyan-400 transition-all"
              style={{ width: `${Math.round(progress * 100)}%` }}
            />
          </div>
        )}
      </div>
    </button>
  );
};
