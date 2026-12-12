import React, { useState } from 'react';
import { Crosshair, Dices, Flag, Globe2, Layers, Palette, Play, Shield, Users, X } from 'lucide-react';
import { BIOME_PHOTO_ASSETS } from '../game/data/biomePhotoAssets';
import { BIOME_LIST, BiomeId } from '../game/data/biomes';
import { CAMPAIGN_MISSIONS } from '../game/data/campaignMissions';
import { FACTION_LOADING_ASSETS } from '../game/data/factionLoadingAssets';
import { FACTION_LIST, FactionId } from '../game/data/factions';
import {
  MAP_SIZE_LIST,
  MAX_TEAMS,
  MIN_TEAMS,
  MapSizeId,
  TEAM_PALETTE,
} from '../game/data/mapPresets';
import { generateRandomMapSeed } from '../game/simulation/mapGenerator';
import {
  AiDifficulty,
  AllianceGroupId,
  GameModeId,
  MatchConfig,
} from '../game/simulation/types';

interface LaunchOverlayProps {
  initialConfig: MatchConfig;
  initialMode?: GameModeId;
  canClose: boolean;
  onClose: () => void;
  onStartMatch: (config: MatchConfig) => void;
}

const ALLIANCE_NUMBERS: readonly AllianceGroupId[] = [1, 2, 3, 4, 5];
const ALLIANCE_HEX: Record<AllianceGroupId, string> = {
  1: '#38bdf8',
  2: '#fb7185',
  3: '#f59e0b',
  4: '#c084fc',
  5: '#34d399',
};

const DIFFICULTY_OPTIONS: ReadonlyArray<{ id: AiDifficulty; label: string; desc: string }> = [
  { id: AiDifficulty.Recruit, label: '1. พลทหารใหม่', desc: 'Recruit · ตัดสินใจช้า เน้นป้องกันพื้นฐาน เหมาะมือใหม่' },
  { id: AiDifficulty.Soldier, label: '2. ทหารแนวหน้า', desc: 'Soldier · บริหารเศรษฐกิจและแนวรบสมดุลมาตรฐาน' },
  { id: AiDifficulty.Veteran, label: '3. ทหารผ่านศึก', desc: 'Veteran · ลาดตระเวนแก้ทางยูนิตและถอยร่นรวมพล' },
  { id: AiDifficulty.Commander, label: '4. ผู้บัญชาการ', desc: 'Commander · วางแผน GOAP+HTN โอบล้อมและใช้นิวเคลียร์' },
  { id: AiDifficulty.General, label: '5. นายพลยุทธศาสตร์', desc: 'General · ปรับ 10 หลักนิยมสงครามประสานหลายแนวรบ' },
  { id: AiDifficulty.SupremeAI, label: '6. Supreme AI', desc: 'Hybrid Supreme AI · เรียนรู้ถาวร วิเคราะห์คู่ต่อสู้เต็มพิกัด' },
];

export const LaunchOverlay: React.FC<LaunchOverlayProps> = ({
  initialConfig,
  initialMode,
  canClose,
  onClose,
  onStartMatch,
}) => {
  const [gameMode, setGameMode] = useState<GameModeId>(
    initialMode ?? initialConfig.gameMode ?? GameModeId.Skirmish,
  );
  const [selectedMissionId, setSelectedMissionId] = useState<string>(
    initialConfig.campaignMissionId ?? CAMPAIGN_MISSIONS[0].id,
  );
  const [mapSizeId, setMapSizeId] = useState<MapSizeId>(initialConfig.mapSizeId);
  const [biomeId, setBiomeId] = useState<BiomeId>(initialConfig.biomeId);
  const [seed, setSeed] = useState<number>(initialConfig.seed);
  const [teamCount, setTeamCount] = useState<number>(initialConfig.teamCount);
  const [playerFactionId, setPlayerFactionId] = useState<FactionId>(initialConfig.playerFactionId);
  const [playerTeamColorIndex, setPlayerTeamColorIndex] = useState<number>(
    initialConfig.playerTeamColorIndex ?? 0,
  );
  const [aiFactionMode, setAiFactionMode] = useState<'random' | FactionId>(
    initialConfig.aiFactionMode,
  );
  const [difficulty, setDifficulty] = useState<AiDifficulty>(initialConfig.difficulty);
  const [useAlliances, setUseAlliances] = useState<boolean>(
    Boolean(initialConfig.teamAlliances && initialConfig.teamAlliances.length >= 2),
  );
  const [teamAlliances, setTeamAlliances] = useState<AllianceGroupId[]>(() => {
    const out: AllianceGroupId[] = [];
    for (let i = 0; i < MAX_TEAMS; i++) {
      const existing = initialConfig.teamAlliances?.[i];
      out.push(
        existing && existing >= 1 && existing <= 5
          ? existing
          : (((i % 2) + 1) as AllianceGroupId),
      );
    }
    return out;
  });

  const activeAlliances = teamAlliances.slice(0, teamCount);
  const uniqueAllianceSides = new Set(activeAlliances).size;

  const setTeamSide = (idx: number, side: AllianceGroupId) => {
    setUseAlliances(true);
    setTeamAlliances((prev) => prev.map((v, i) => (i === idx ? side : v)));
  };

  const applySkirmishAlliancePreset = (mode: 'ffa' | 2 | 4 | 5) => {
    if (mode === 'ffa') {
      setUseAlliances(false);
      return;
    }
    setUseAlliances(true);
    setTeamAlliances((prev) =>
      prev.map((_, idx) => {
        if (mode === 2) {
          return (idx < Math.ceil(teamCount / 2) ? 1 : 2) as AllianceGroupId;
        }
        return (((idx % mode) + 1) as AllianceGroupId);
      }),
    );
  };

  const rerollSeed = () => {
    setSeed(generateRandomMapSeed());
  };

  const handleLaunch = () => {
    if (gameMode === GameModeId.Campaign) {
      const mission =
        CAMPAIGN_MISSIONS.find((m) => m.id === selectedMissionId) ?? CAMPAIGN_MISSIONS[0];
      onStartMatch({ ...mission.config, playerTeamColorIndex });
      return;
    }
    const clampedCount = Math.max(MIN_TEAMS, Math.min(MAX_TEAMS, teamCount));
    onStartMatch({
      mapSizeId,
      biomeId,
      seed: Math.max(1, Math.floor(seed) || 2097),
      teamCount: clampedCount,
      playerFactionId,
      playerTeamColorIndex,
      teamAlliances:
        useAlliances && uniqueAllianceSides >= 2
          ? teamAlliances.slice(0, clampedCount)
          : undefined,
      aiFactionMode,
      difficulty,
      gameMode: GameModeId.Skirmish,
      campaignMissionId: undefined,
    });
  };

  return (
    <div className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-[#03070e]/92 p-2 sm:p-6">
      <div className="nw-command-frame nw-chamfer nw-modal-enter flex max-h-[96dvh] w-full max-w-6xl flex-col overflow-hidden">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-cyan-400/30 bg-[#060d18] px-3 py-2 sm:gap-3 sm:px-6 sm:py-4">
          <div>
            <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px] font-bold tracking-[0.2em] sm:text-xs">
              <span className="nw-neon-title-wrap">
                <span className="nw-neon-title-main">NEON WAR</span>{' '}
                <span className="nw-neon-title-sub">OF THE NEW EARTH</span>
              </span>
              <span className="text-slate-500">·</span>
              <span className="text-cyan-400">TACTICAL DEPLOYMENT COMMAND</span>
            </div>
            <h1 className="font-display text-base font-bold text-white sm:text-2xl">
              ศูนย์บัญชาการภารกิจ Campaign &amp; Skirmish
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex rounded border border-cyan-500/35 bg-slate-900 p-0.5 sm:p-1">
              <button
                onClick={() => setGameMode(GameModeId.Campaign)}
                className={`flex cursor-pointer items-center gap-1.5 rounded px-2.5 py-1 text-xs font-bold transition-colors sm:px-3.5 sm:py-1.5 sm:text-sm ${
                  gameMode === GameModeId.Campaign
                    ? 'bg-amber-500/25 text-amber-200 shadow-inner'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Flag className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                Campaign (4 ปฏิบัติการ)
              </button>
              <button
                onClick={() => setGameMode(GameModeId.Skirmish)}
                className={`flex cursor-pointer items-center gap-1.5 rounded px-2.5 py-1 text-xs font-bold transition-colors sm:px-3.5 sm:py-1.5 sm:text-sm ${
                  gameMode === GameModeId.Skirmish
                    ? 'bg-cyan-500/25 text-cyan-200 shadow-inner'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Crosshair className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                Skirmish (ปรับแต่งอิสระ)
              </button>
            </div>
            {canClose && (
              <button
                onClick={onClose}
                className="cursor-pointer rounded border border-slate-700 bg-slate-900 p-2 text-slate-300 hover:border-cyan-400 hover:text-white"
                title="กลับสู่สมรภูมิปัจจุบัน"
              >
                <X className="h-5 w-5" />
              </button>
            )}
          </div>
        </div>

        {/* Scrollable Config Body */}
        <div className="flex-1 space-y-6 overflow-y-auto p-6">
          {gameMode === GameModeId.Campaign ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm font-bold text-amber-300">
                  <Flag className="h-4 w-4" />
                  เลือกปฏิบัติการ Campaign (4 ฝ่าย · Hybrid RTS + Tactical)
                </div>
                <span className="text-xs text-slate-300">
                  รองรับระบบจัดรูปขบวน · กำบังภูมิประเทศ · ส่งกำลังบำรุงกระสุน/เชื้อเพลิง · Tactical Zoom [Tab]
                </span>
              </div>
              <div className="grid gap-3.5 md:grid-cols-2">
                {CAMPAIGN_MISSIONS.map((m) => {
                  const active = selectedMissionId === m.id;
                  const photo = BIOME_PHOTO_ASSETS[m.config.biomeId];
                  return (
                    <button
                      key={m.id}
                      onClick={() => setSelectedMissionId(m.id)}
                      className={`group flex cursor-pointer flex-col overflow-hidden rounded border text-left transition-all ${
                        active
                          ? 'border-amber-400 bg-slate-800/95 shadow-[0_0_22px_rgba(251,191,36,0.22)]'
                          : 'border-slate-800 bg-slate-950/80 hover:border-cyan-500/50'
                      }`}
                    >
                      <div className="relative h-28 w-full overflow-hidden">
                        <img
                          src={photo.url}
                          alt={m.titleTh}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/45 to-transparent" />
                        <div className="absolute top-2.5 left-3 rounded border border-amber-400/60 bg-slate-950/85 px-2 py-0.5 font-mono text-xs font-bold text-amber-300">
                          {m.code}
                        </div>
                        <div className="absolute top-2.5 right-3 rounded border border-cyan-400/50 bg-slate-950/85 px-2 py-0.5 font-mono text-xs font-semibold text-cyan-200">
                          {m.factionRoleLabel}
                        </div>
                        <div className="absolute right-3 bottom-2 left-3">
                          <div className="text-base font-bold text-white">{m.titleTh}</div>
                        </div>
                      </div>
                      <div className="flex flex-1 flex-col justify-between p-3.5">
                        <p className="text-xs leading-relaxed text-slate-300">{m.briefingTh}</p>
                        <ul className="mt-2.5 space-y-1 border-t border-slate-800 pt-2 text-xs text-emerald-300">
                          {m.objectivesTh.map((obj, idx) => (
                            <li key={idx} className="flex items-start gap-1.5">
                              <span className="font-mono text-cyan-400">▸</span>
                              <span>{obj}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <>
          {/* SECTION 1: Map Size + Random Seed + Team Count (2..16) */}
          <div className="grid gap-4 lg:grid-cols-12">
            {/* Map Sizes */}
            <div className="lg:col-span-7">
              <div className="mb-2.5 flex items-center gap-2 text-sm font-bold text-cyan-300">
                <Layers className="h-4 w-4" />
                1. ขนาดสนามรบขนาดใหญ่ (128×128 ถึง 512×512)
              </div>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {MAP_SIZE_LIST.map((sz) => {
                  const active = mapSizeId === sz.id;
                  return (
                    <button
                      key={sz.id}
                      onClick={() => setMapSizeId(sz.id)}
                      className={`cursor-pointer rounded border p-3 text-left transition-all ${
                        active
                          ? 'border-cyan-400 bg-cyan-500/20 shadow-[0_0_12px_rgba(34,211,238,0.22)]'
                          : 'border-slate-700 bg-slate-950/70 hover:border-cyan-500/50'
                      }`}
                    >
                      <div className="text-sm font-bold text-white">{sz.nameTh}</div>
                      <div className="mt-0.5 font-mono text-base font-bold text-cyan-300">
                        {sz.sizeLabel}
                      </div>
                      <div className="mt-0.5 text-xs text-slate-300">{sz.styleTh}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Team Count 2..16 + Random Seed */}
            <div className="space-y-3 rounded border border-slate-800 bg-slate-950/75 p-3.5 lg:col-span-5">
              <div>
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-1.5 font-bold text-emerald-300">
                    <Users className="h-4 w-4" />
                    จำนวนทีมในสมรภูมิ (สูงสุด 16 ทีม)
                  </span>
                  <span className="font-mono text-base font-bold text-white">{teamCount} ทีม</span>
                </div>
                <input
                  type="range"
                  min={MIN_TEAMS}
                  max={MAX_TEAMS}
                  value={teamCount}
                  onChange={(e) => setTeamCount(Number(e.target.value))}
                  className="mt-2 w-full accent-cyan-400"
                />
                <div className="mt-2 flex items-center justify-between gap-1.5">
                  {[2, 4, 8, 12, 16].map((n) => (
                    <button
                      key={n}
                      onClick={() => setTeamCount(n)}
                      className={`flex-1 cursor-pointer rounded border py-1 font-mono text-xs font-semibold ${
                        teamCount === n
                          ? 'border-emerald-400 bg-emerald-500/25 text-emerald-200'
                          : 'border-slate-700 bg-slate-900 text-slate-300 hover:text-white'
                      }`}
                    >
                      {n} ทีม
                    </button>
                  ))}
                </div>
                {/* Interactive Player Team Color Picker */}
                <div className="mt-3 border-t border-slate-800 pt-2.5">
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1.5 font-bold text-cyan-300">
                      <Palette className="h-3.5 w-3.5" />
                      เลือกสีทีมของคุณ
                    </span>
                    <span
                      className="flex items-center gap-1.5 font-bold"
                      style={{ color: TEAM_PALETTE[playerTeamColorIndex % TEAM_PALETTE.length].hex }}
                    >
                      <span
                        className="h-2.5 w-2.5 rounded-xs border border-white/50"
                        style={{
                          backgroundColor:
                            TEAM_PALETTE[playerTeamColorIndex % TEAM_PALETTE.length].hex,
                        }}
                      />
                      {TEAM_PALETTE[playerTeamColorIndex % TEAM_PALETTE.length].colorNameTh}
                    </span>
                  </div>
                  <div className="grid grid-cols-8 gap-1.5">
                    {TEAM_PALETTE.map((p, idx) => {
                      const picked = playerTeamColorIndex === idx;
                      return (
                        <button
                          key={p.hex}
                          type="button"
                          onClick={() => setPlayerTeamColorIndex(idx)}
                          title={`สีทีม: ${p.colorNameTh}`}
                          className={`h-5 w-full cursor-pointer rounded-xs border transition-transform ${
                            picked
                              ? 'scale-110 border-white ring-1 ring-white/80'
                              : 'border-black/50 opacity-80 hover:scale-105 hover:opacity-100'
                          }`}
                          style={{
                            backgroundColor: p.hex,
                            boxShadow: picked ? `0 0 10px ${p.hex}` : undefined,
                          }}
                        />
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="space-y-1.5 border-t border-slate-800 pt-3">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-medium text-slate-200">
                    รหัสสุ่มแผนที่ (Seed):
                    <input
                      type="number"
                      value={seed}
                      onChange={(e) => setSeed(Number(e.target.value) || 1)}
                      className="ml-2 w-24 rounded border border-slate-700 bg-slate-900 px-2.5 py-1 font-mono text-sm text-cyan-200"
                    />
                  </label>
                  <button
                    onClick={rerollSeed}
                    className="flex cursor-pointer items-center gap-1.5 rounded border border-cyan-500/50 bg-cyan-500/15 px-3 py-1.5 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/30"
                  >
                    <Dices className="h-4 w-4" />
                    สุ่มแผนที่ใหม่
                  </button>
                </div>
                <p className="text-[11px] text-slate-400">
                  สุ่มตำแหน่งเกิดทุกฝ่ายไม่ซ้ำจุดเดิม พร้อมระยะห่างสมดุลและปลอดภัยจากภูเขา/ลาวา
                </p>
              </div>
            </div>
          </div>

          {/* SECTION 1B: Alliance Side Grouping (1–5) for up to 16 Teams */}
          <div className="rounded border border-sky-400/25 bg-slate-950/75 p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-bold text-cyan-300">
                <Users className="h-4 w-4" />
                จัดฝั่งพันธมิตรด้วยเลข 1–5 ({teamCount} ทีม)
                <span className="text-xs font-normal text-slate-400">
                  {useAlliances
                    ? '· เลขเดียวกันอยู่ฝั่งเดียวกัน ไม่ยิงกันและแชร์ทัศนวิสัย'
                    : '· โหมดอิสระ (ทุกทีมเป็นศัตรูกันทั้งหมด)'}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => applySkirmishAlliancePreset('ffa')}
                  className={`cursor-pointer rounded border px-2.5 py-1 font-mono text-xs font-semibold ${
                    !useAlliances
                      ? 'border-cyan-400 bg-cyan-500/25 text-white'
                      : 'border-slate-700 bg-slate-900 text-slate-300 hover:text-white'
                  }`}
                >
                  อิสระ (FFA)
                </button>
                <button
                  type="button"
                  onClick={() => applySkirmishAlliancePreset(2)}
                  className={`cursor-pointer rounded border px-2.5 py-1 font-mono text-xs font-semibold ${
                    useAlliances && uniqueAllianceSides === 2
                      ? 'border-emerald-400 bg-emerald-500/25 text-white'
                      : 'border-slate-700 bg-slate-900 text-slate-300 hover:text-white'
                  }`}
                >
                  2 ฝั่ง (1 vs 2)
                </button>
                <button
                  type="button"
                  onClick={() => applySkirmishAlliancePreset(4)}
                  className="cursor-pointer rounded border border-slate-700 bg-slate-900 px-2.5 py-1 font-mono text-xs font-semibold text-amber-200 hover:border-amber-400"
                >
                  4 ฝั่ง (1–4)
                </button>
                <button
                  type="button"
                  onClick={() => applySkirmishAlliancePreset(5)}
                  className="cursor-pointer rounded border border-slate-700 bg-slate-900 px-2.5 py-1 font-mono text-xs font-semibold text-violet-200 hover:border-violet-400"
                >
                  5 ฝั่ง (1–5)
                </button>
              </div>
            </div>

            {useAlliances && (
              <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-4">
                {activeAlliances.map((side, idx) => {
                  const isPlayer = idx === 0;
                  const sideHex = ALLIANCE_HEX[side];
                  return (
                    <div
                      key={idx}
                      className="flex items-center justify-between gap-1.5 rounded border border-slate-800 bg-[#081322] px-2.5 py-1.5"
                      style={{ borderColor: `${sideHex}55` }}
                    >
                      <span className="truncate font-mono text-xs font-bold text-slate-100">
                        {isPlayer ? 'ทีม 1 (คุณ)' : `ทีม ${idx + 1} (AI)`}
                      </span>
                      <div className="flex items-center gap-0.5">
                        {ALLIANCE_NUMBERS.map((num) => {
                          const picked = side === num;
                          return (
                            <button
                              key={num}
                              type="button"
                              onClick={() => setTeamSide(idx, num)}
                              className={`h-5 w-5 cursor-pointer rounded-xs border font-mono text-[11px] font-bold tabular-nums transition-all ${
                                picked
                                  ? 'border-white text-slate-950'
                                  : 'border-slate-700 bg-slate-900 text-slate-400 hover:text-white'
                              }`}
                              style={picked ? { backgroundColor: ALLIANCE_HEX[num] } : undefined}
                            >
                              {num}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
            {useAlliances && uniqueAllianceSides < 2 && (
              <div className="mt-2 font-mono text-xs text-amber-300">
                หมายเหตุ: ทุกทีมอยู่ฝั่งเดียวกันหมด — หากเริ่มเกมระบบจะสลับกลับเป็นโหมดอิสระอัตโนมัติ (กรุณาเลือกอย่างน้อย 2 หมายเลขฝั่ง)
              </div>
            )}
          </div>

          {/* SECTION 2: 7 Photorealistic Biomes with Real Aerial Satellite Previews */}
          <div>
            <div className="mb-2.5 flex items-center gap-2 text-sm font-bold text-cyan-300">
              <Globe2 className="h-4 w-4" />
              2. ประเภทภูมิประเทศภาพถ่ายดาวเทียมสมจริง (ครบทั้ง 7 รูปแบบ)
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {BIOME_LIST.map((b) => {
                const active = biomeId === b.id;
                const photo = BIOME_PHOTO_ASSETS[b.id];
                return (
                  <button
                    key={b.id}
                    onClick={() => setBiomeId(b.id)}
                    className={`group cursor-pointer overflow-hidden rounded border text-left transition-all ${
                      active
                        ? 'border-cyan-400 bg-cyan-950/40 shadow-[0_0_16px_rgba(34,211,238,0.28)]'
                        : 'border-slate-800 bg-slate-950/85 hover:border-slate-500'
                    }`}
                  >
                    <div
                      className="relative h-26 w-full overflow-hidden"
                      style={{
                        background: `linear-gradient(135deg, ${b.groundHex}, ${b.ashHex})`,
                      }}
                    >
                      <img
                        src={photo.url}
                        alt={`แผนที่ภาพจริง ${b.nameTh}`}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        style={
                          photo.previewCssFilter ? { filter: photo.previewCssFilter } : undefined
                        }
                      />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/25 to-transparent" />
                      <div className="absolute right-2.5 bottom-2 left-2.5 flex items-end justify-between gap-2">
                        <span className="truncate text-sm font-bold text-white drop-shadow">
                          {b.nameTh}
                        </span>
                        <span className="shrink-0 font-mono text-xs font-bold text-cyan-200">
                          {active ? 'เลือกอยู่' : ''}
                        </span>
                      </div>
                    </div>
                    <div className="p-2.5">
                      <div className="text-xs font-semibold text-cyan-300/95">{b.subtitleTh}</div>
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-300">
                        {b.descriptionTh}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* SECTION 3: 4 Playable Global Factions (60-Unit Architecture) */}
          <div>
            <div className="mb-2.5 flex items-center justify-between gap-2 text-sm font-bold text-cyan-300">
              <span className="flex items-center gap-2">
                <Shield className="h-4 w-4" />
                3. เลือกกองทัพหลักของคุณ (4 ฝ่าย · ครบ 60 ยูนิต)
              </span>
              <span className="font-mono text-xs font-normal text-slate-300">
                15 ยูนิต/ฝ่าย (บก/หุ่น 6 · อากาศ/โดรน 5 · เรือรบ 4)
              </span>
            </div>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
              {FACTION_LIST.map((f) => {
                const active = playerFactionId === f.id;
                const hero = FACTION_LOADING_ASSETS[f.id];
                return (
                  <button
                    key={f.id}
                    onClick={() => setPlayerFactionId(f.id)}
                    className={`group flex cursor-pointer flex-col overflow-hidden rounded border text-left transition-all ${
                      active
                        ? 'bg-slate-800/95 shadow-lg'
                        : 'border-slate-800 bg-slate-950/75 hover:border-slate-600'
                    }`}
                    style={active ? { borderColor: f.primaryHex } : undefined}
                  >
                    <div
                      className="relative h-32 w-full overflow-hidden"
                      style={{ background: hero.fallbackGradient }}
                    >
                      <img
                        src={hero.portraitSrc}
                        alt={hero.callsignEn}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        style={{ objectPosition: hero.imageObjectPosition }}
                      />
                      <div
                        className="pointer-events-none absolute inset-0"
                        style={{
                          background:
                            'linear-gradient(180deg, rgba(6,12,22,0.08) 0%, rgba(6,12,22,0.28) 55%, rgba(9,15,28,0.96) 100%)',
                        }}
                      />
                      <div className="absolute right-2.5 bottom-2 left-2.5 flex items-end justify-between gap-1">
                        <span className="font-display text-sm font-black tracking-wider text-white">
                          {hero.callsignEn}
                        </span>
                        <span className="text-[11px] font-bold" style={{ color: f.primaryHex }}>
                          {active ? 'เลือกอยู่' : f.codeNumber}
                        </span>
                      </div>
                    </div>
                    <div className="flex flex-1 flex-col p-3">
                      <div className="text-sm font-bold" style={{ color: f.primaryHex }}>
                        {f.name}
                      </div>
                      <div className="mt-1 font-mono text-xs text-amber-300">
                        {f.weaponsSummaryTh}
                      </div>
                      <div className="mt-1 text-xs font-medium text-slate-100">
                        {f.doctrineTh}
                      </div>
                      <div className="mt-1.5 text-xs text-emerald-300">{f.bonusSummary}</div>
                      <div className="mt-auto flex items-center justify-between border-t border-slate-800 pt-2 text-xs">
                        <span className="truncate text-violet-300">เรือธง: {f.apexUnitName}</span>
                        <span className="shrink-0 font-mono font-bold text-cyan-300">15 ยูนิต</span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* SECTION 4: AI Faction Mode & Difficulty */}
          <div className="grid gap-3.5 sm:grid-cols-2">
            <div className="rounded border border-slate-800 bg-slate-950/75 p-3.5">
              <div className="mb-2 text-sm font-bold text-slate-100">กองกำลังของฝ่าย AI</div>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setAiFactionMode('random')}
                  className={`cursor-pointer rounded border px-3 py-1.5 text-xs font-semibold ${
                    aiFactionMode === 'random'
                      ? 'border-cyan-400 bg-cyan-500/20 text-cyan-100'
                      : 'border-slate-700 bg-slate-900 text-slate-300 hover:text-white'
                  }`}
                >
                  สุ่มทั้ง 4 ฝ่าย
                </button>
                {FACTION_LIST.map((f) => (
                  <button
                    key={f.id}
                    onClick={() => setAiFactionMode(f.id)}
                    className={`cursor-pointer rounded border px-3 py-1.5 text-xs font-semibold ${
                      aiFactionMode === f.id
                        ? 'border-cyan-400 bg-cyan-500/20 text-white'
                        : 'border-slate-700 bg-slate-900 text-slate-300 hover:text-white'
                    }`}
                  >
                    {f.shortCode}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded border border-slate-800 bg-slate-950/75 p-3.5">
              <div className="mb-2 text-sm font-bold text-slate-100">ระดับความยากของ AI</div>
              <div className="grid grid-cols-3 gap-2">
                {DIFFICULTY_OPTIONS.map((d) => (
                  <button
                    key={d.id}
                    onClick={() => setDifficulty(d.id)}
                    title={d.desc}
                    className={`cursor-pointer rounded border py-1.5 text-sm font-semibold ${
                      difficulty === d.id
                        ? 'border-rose-400 bg-rose-500/20 text-rose-100'
                        : 'border-slate-700 bg-slate-900 text-slate-300 hover:text-white'
                    }`}
                  >
                    {d.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
            </>
          )}
        </div>

        {/* Footer CTA */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-cyan-400/30 bg-slate-950 px-6 py-3.5">
          <div className="text-xs text-slate-300">
            Hybrid RTS + Tactical: <strong className="text-amber-300">จัดรูปขบวน 4 แบบ</strong> ·{' '}
            <strong className="text-emerald-300">กำบัง & ที่สูง</strong> ·{' '}
            <strong className="text-cyan-300">กระสุน/เชื้อเพลิง & Tactical Zoom [Tab]</strong>
          </div>
          <div className="flex items-center gap-2.5">
            {canClose && (
              <button
                onClick={onClose}
                className="cursor-pointer rounded border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm font-semibold text-slate-200 hover:border-slate-500"
              >
                กลับสู่เกมเดิม
              </button>
            )}
            <button
              onClick={handleLaunch}
              className="flex cursor-pointer items-center gap-2 rounded border border-emerald-400 bg-emerald-500/25 px-6 py-2.5 text-base font-bold text-emerald-100 shadow-[0_0_20px_rgba(57,255,136,0.3)] hover:bg-emerald-500/40"
            >
              <Play className="h-4 w-4 fill-current" />
              {gameMode === GameModeId.Campaign ? 'เริ่มปฏิบัติการ Campaign' : 'เริ่มสงคราม Skirmish'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
