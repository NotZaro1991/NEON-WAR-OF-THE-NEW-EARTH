import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  Globe2,
  Play,
  Plus,
  Radio,
  Shield,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { BIOME_LIST, BiomeId } from '../game/data/biomes';
import { FACTION_LIST, FactionId, FACTIONS } from '../game/data/factions';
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

interface MultiplayerLobbyModalProps {
  initialConfig: MatchConfig;
  onStartMatch: (config: MatchConfig) => void;
  onClose: () => void;
  onPlayClick?: () => void;
}

interface LobbySlot {
  id: string;
  name: string;
  isHuman: boolean;
  factionId: FactionId;
  colorIndex: number;
  allianceGroup: AllianceGroupId;
  ready: boolean;
}

const ALLIANCE_GROUPS: readonly AllianceGroupId[] = [1, 2, 3, 4, 5];

const ALLIANCE_GROUP_META: Record<
  AllianceGroupId,
  { hex: string; label: string; bgClass: string; activeClass: string }
> = {
  1: {
    hex: '#38bdf8',
    label: 'ฝั่ง 1',
    bgClass: 'border-sky-400/40 text-sky-300',
    activeClass: 'border-sky-300 bg-sky-400/30 text-white shadow-[0_0_10px_rgba(56,189,248,0.45)]',
  },
  2: {
    hex: '#fb7185',
    label: 'ฝั่ง 2',
    bgClass: 'border-rose-400/40 text-rose-300',
    activeClass: 'border-rose-300 bg-rose-500/35 text-white shadow-[0_0_10px_rgba(251,113,133,0.45)]',
  },
  3: {
    hex: '#f59e0b',
    label: 'ฝั่ง 3',
    bgClass: 'border-amber-400/40 text-amber-300',
    activeClass: 'border-amber-300 bg-amber-500/35 text-white shadow-[0_0_10px_rgba(245,158,11,0.45)]',
  },
  4: {
    hex: '#c084fc',
    label: 'ฝั่ง 4',
    bgClass: 'border-violet-400/40 text-violet-300',
    activeClass: 'border-violet-300 bg-violet-500/35 text-white shadow-[0_0_10px_rgba(192,132,252,0.45)]',
  },
  5: {
    hex: '#34d399',
    label: 'ฝั่ง 5',
    bgClass: 'border-emerald-400/40 text-emerald-300',
    activeClass: 'border-emerald-300 bg-emerald-500/35 text-white shadow-[0_0_10px_rgba(52,211,153,0.45)]',
  },
};

function generateRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = 'NW-';
  for (let i = 0; i < 4; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

function buildInitialSlots(initialConfig: MatchConfig): LobbySlot[] {
  const initialTotal = Math.max(MIN_TEAMS, Math.min(MAX_TEAMS, initialConfig.teamCount || 4));
  const list: LobbySlot[] = [];
  for (let i = 0; i < initialTotal; i++) {
    const isHuman = i === 0;
    const presetAlliance = initialConfig.teamAlliances?.[i];
    const defaultAlliance: AllianceGroupId =
      presetAlliance && presetAlliance >= 1 && presetAlliance <= 5
        ? presetAlliance
        : (((i % 2) + 1) as AllianceGroupId);
    const factionId =
      initialConfig.teamFactions?.[i] ??
      (isHuman ? initialConfig.playerFactionId : FACTION_LIST[i % FACTION_LIST.length].id);
    const colorIndex =
      initialConfig.teamColorIndices?.[i] ??
      (isHuman ? (initialConfig.playerTeamColorIndex ?? 0) : i % TEAM_PALETTE.length);

    list.push({
      id: isHuman ? 'player-1' : `cmd-${i + 1}`,
      name: isHuman ? 'ผู้บัญชาการหลัก (คุณ)' : `กองบัญชาการยุทธการ #${i + 1} (AI)`,
      isHuman,
      factionId,
      colorIndex,
      allianceGroup: defaultAlliance,
      ready: true,
    });
  }
  return list;
}

export const MultiplayerLobbyModal: React.FC<MultiplayerLobbyModalProps> = ({
  initialConfig,
  onStartMatch,
  onClose,
  onPlayClick,
}) => {
  const [roomName, setRoomName] = useState('OPERATION NEON VANGUARD · SECTOR 09');
  const [roomCode] = useState<string>(() => generateRoomCode());
  const [copiedCode, setCopiedCode] = useState(false);
  const [mapSizeId, setMapSizeId] = useState<MapSizeId>(initialConfig.mapSizeId);
  const [biomeId, setBiomeId] = useState<BiomeId>(initialConfig.biomeId);
  const [difficulty, setDifficulty] = useState<AiDifficulty>(initialConfig.difficulty);
  const [seed, setSeed] = useState<number>(() => initialConfig.seed || generateRandomMapSeed());
  const [slots, setSlots] = useState<LobbySlot[]>(() => buildInitialSlots(initialConfig));

  const playerSlot = slots[0];
  const allReady = useMemo(() => slots.every((s) => s.ready), [slots]);

  const allianceCounts = useMemo(() => {
    const counts: Record<AllianceGroupId, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    for (const s of slots) {
      counts[s.allianceGroup]++;
    }
    return counts;
  }, [slots]);

  const activeSideCount = useMemo(
    () => ALLIANCE_GROUPS.filter((g) => allianceCounts[g] > 0).length,
    [allianceCounts],
  );

  const hasOpposingSides = activeSideCount >= 2;
  const canStartBattle = allReady && hasOpposingSides;

  const handleCopyCode = () => {
    try {
      void navigator.clipboard?.writeText(roomCode);
    } catch {
      // Clipboard may be restricted in iframe
    }
    setCopiedCode(true);
    onPlayClick?.();
    window.setTimeout(() => setCopiedCode(false), 1800);
  };

  const handleSetTeamTotal = (targetCount: number) => {
    const clamped = Math.max(MIN_TEAMS, Math.min(MAX_TEAMS, targetCount));
    setSlots((prev) => {
      if (clamped === prev.length) return prev;
      if (clamped < prev.length) return prev.slice(0, clamped);
      const next = [...prev];
      for (let i = prev.length; i < clamped; i++) {
        next.push({
          id: `cmd-${Date.now()}-${i}`,
          name: `กองบัญชาการยุทธการ #${i + 1} (AI)`,
          isHuman: false,
          factionId: FACTION_LIST[i % FACTION_LIST.length].id,
          colorIndex: i % TEAM_PALETTE.length,
          allianceGroup: (((i % 2) + 1) as AllianceGroupId),
          ready: true,
        });
      }
      return next;
    });
    onPlayClick?.();
  };

  const handleAddSlot = () => {
    if (slots.length >= MAX_TEAMS) return;
    handleSetTeamTotal(slots.length + 1);
  };

  const handleRemoveSlot = (id: string) => {
    if (slots.length <= MIN_TEAMS) return;
    setSlots((prev) => prev.filter((s) => s.id !== id));
    onPlayClick?.();
  };

  const updateSlot = (id: string, patch: Partial<LobbySlot>) => {
    setSlots((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
    onPlayClick?.();
  };

  const applyAlliancePreset = (sideCount: 2 | 3 | 4 | 5) => {
    setSlots((prev) =>
      prev.map((slot, idx) => {
        if (sideCount === 2) {
          const half = Math.ceil(prev.length / 2);
          return { ...slot, allianceGroup: (idx < half ? 1 : 2) as AllianceGroupId };
        }
        return { ...slot, allianceGroup: (((idx % sideCount) + 1) as AllianceGroupId) };
      }),
    );
    onPlayClick?.();
  };

  const handleLaunch = () => {
    if (!canStartBattle) return;
    const enemyFactions = new Set(slots.slice(1).map((s) => s.factionId));
    const aiFactionMode: 'random' | FactionId =
      enemyFactions.size === 1 ? [...enemyFactions][0] : 'random';
    onStartMatch({
      mapSizeId,
      biomeId,
      seed,
      teamCount: slots.length,
      playerFactionId: playerSlot.factionId,
      playerTeamColorIndex: playerSlot.colorIndex,
      teamAlliances: slots.map((s) => s.allianceGroup),
      teamFactions: slots.map((s) => s.factionId),
      teamColorIndices: slots.map((s) => s.colorIndex),
      aiFactionMode,
      difficulty,
      gameMode: GameModeId.Skirmish,
      campaignMissionId: undefined,
    });
  };

  return (
    <div
      className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-[#03070e]/92 p-2 sm:p-5"
      onClick={onClose}
    >
      <div
        className="nw-command-frame nw-chamfer nw-modal-enter flex max-h-[94dvh] w-full max-w-6xl flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sky-400/25 bg-[#060d18] px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center border border-sky-400/50 bg-[#0b192c] text-sky-300">
              <Radio className="h-5 w-5" />
            </div>
            <div>
              <div className="font-mono text-[11px] font-semibold tracking-[0.2em] text-sky-400 uppercase">
                TACTICAL WAR ROOM · UP TO 16 COMMANDERS · ALLIANCE GROUPS 1–5
              </div>
              <h2 className="font-display text-lg font-bold text-white sm:text-2xl">
                ห้องยุทธการมัลติเพลเยอร์ &amp; จัดพันธมิตร 16 ทีม (ฝั่ง 1–5)
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyCode}
              className="nw-btn flex cursor-pointer items-center gap-1.5 px-3 py-1.5 font-mono text-xs font-bold text-cyan-200 whitespace-nowrap"
            >
              {copiedCode ? <Check className="h-3.5 w-3.5 text-emerald-300" /> : <Copy className="h-3.5 w-3.5" />}
              <span>รหัสห้อง: {roomCode}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="nw-btn flex cursor-pointer items-center gap-1 px-3 py-1.5 font-mono text-xs font-bold text-slate-200 whitespace-nowrap"
            >
              <X className="h-4 w-4" />
              ปิด
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="nw-scroll grid min-h-0 flex-1 grid-cols-1 gap-4 overflow-y-auto p-4 sm:p-6 lg:grid-cols-[1.4fr_0.85fr]">
          {/* Left: Commander Roster (Up to 16 Teams + Alliance 1–5 Selector) */}
          <div className="flex min-h-0 flex-col space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-display text-sm font-bold tracking-wider text-sky-300 uppercase">
                <Users className="h-4 w-4" />
                รายชื่อกองกำลังในห้อง ({slots.length}/{MAX_TEAMS} ทีม)
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {[4, 8, 12, 16].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => handleSetTeamTotal(preset)}
                    className={`cursor-pointer border px-2 py-1 font-mono text-xs font-bold tabular-nums transition-colors ${
                      slots.length === preset
                        ? 'border-sky-400 bg-sky-500/25 text-white'
                        : 'border-slate-700 bg-[#0b1829] text-slate-300 hover:border-sky-400/60 hover:text-white'
                    }`}
                  >
                    {preset} ทีม
                  </button>
                ))}
                <button
                  type="button"
                  disabled={slots.length >= MAX_TEAMS}
                  onClick={handleAddSlot}
                  className="nw-btn flex cursor-pointer items-center gap-1 px-2.5 py-1 font-mono text-xs font-bold text-emerald-200 disabled:opacity-40"
                >
                  <Plus className="h-3.5 w-3.5" />
                  เพิ่มทีม
                </button>
              </div>
            </div>

            {/* Alliance Quick Presets & Live Side Balance Summary */}
            <div className="border border-sky-400/25 bg-[#07111e] p-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-semibold text-slate-200">
                  เลือกเลขฝั่งพันธมิตร <span className="font-mono font-bold text-cyan-300">1–5</span>{' '}
                  <span className="text-slate-400">(เลขเดียวกัน = พันธมิตรอยู่ฝั่งเดียวกัน)</span>
                </div>
                <div className="flex flex-wrap items-center gap-1">
                  <button
                    type="button"
                    onClick={() => applyAlliancePreset(2)}
                    className="cursor-pointer border border-slate-700 bg-[#0d1c30] px-2 py-0.5 font-mono text-[11px] font-bold text-sky-200 hover:border-sky-400"
                  >
                    แบ่ง 2 ฝั่ง (1 vs 2)
                  </button>
                  <button
                    type="button"
                    onClick={() => applyAlliancePreset(4)}
                    className="cursor-pointer border border-slate-700 bg-[#0d1c30] px-2 py-0.5 font-mono text-[11px] font-bold text-amber-200 hover:border-amber-400"
                  >
                    4 แนวร่วม (1–4)
                  </button>
                  <button
                    type="button"
                    onClick={() => applyAlliancePreset(5)}
                    className="cursor-pointer border border-slate-700 bg-[#0d1c30] px-2 py-0.5 font-mono text-[11px] font-bold text-emerald-200 hover:border-emerald-400"
                  >
                    5 แนวร่วม (1–5)
                  </button>
                </div>
              </div>

              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-white/10 pt-2 font-mono text-xs tabular-nums">
                {ALLIANCE_GROUPS.map((g) => {
                  const meta = ALLIANCE_GROUP_META[g];
                  const count = allianceCounts[g];
                  return (
                    <span
                      key={g}
                      className={`flex items-center gap-1.5 ${
                        count > 0 ? 'font-bold text-slate-100' : 'text-slate-500'
                      }`}
                    >
                      <span
                        className="inline-block h-2 w-2 rounded-full"
                        style={{ backgroundColor: count > 0 ? meta.hex : '#334155' }}
                      />
                      <span>
                        {meta.label}: {count} ทีม
                      </span>
                    </span>
                  );
                })}
              </div>
            </div>

            {/* Scrollable 16-Commander Roster */}
            <div className="nw-scroll max-h-[430px] space-y-1.5 overflow-y-auto pr-1">
              {slots.map((slot, idx) => {
                const f = FACTIONS[slot.factionId];
                const teamColor = TEAM_PALETTE[slot.colorIndex % TEAM_PALETTE.length];
                const allianceMeta = ALLIANCE_GROUP_META[slot.allianceGroup];
                const isAlliedWithPlayer = slot.allianceGroup === playerSlot.allianceGroup;

                return (
                  <div
                    key={slot.id}
                    className="flex flex-wrap items-center justify-between gap-2 border border-slate-700/80 bg-[#091423] px-3 py-2 transition-colors hover:border-sky-400/45"
                    style={{
                      borderColor: slot.isHuman
                        ? `${f.primaryHex}99`
                        : isAlliedWithPlayer
                          ? `${allianceMeta.hex}55`
                          : undefined,
                    }}
                  >
                    <div className="flex min-w-[180px] items-center gap-2.5">
                      <span
                        className="flex h-7 w-7 shrink-0 items-center justify-center border font-mono text-xs font-bold text-white tabular-nums"
                        style={{
                          backgroundColor: `${teamColor.hex}33`,
                          borderColor: teamColor.hex,
                        }}
                      >
                        {idx + 1}
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 truncate text-xs font-bold text-white">
                          <span className="truncate">{slot.name}</span>
                          {!slot.isHuman && isAlliedWithPlayer && (
                            <span className="shrink-0 font-mono text-[10px] font-bold text-emerald-300">
                              · พันธมิตร
                            </span>
                          )}
                        </div>
                        <div className="font-mono text-[10px] text-slate-400">
                          {slot.isHuman
                            ? 'HOST · ผู้เล่นควบคุม'
                            : `AI · ${difficulty.toUpperCase()} · สี${teamColor.colorNameTh}`}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {/* Alliance Group 1-5 Selector */}
                      <div
                        className="flex items-center gap-0.5 border border-slate-700/90 bg-[#06101d] p-0.5"
                        role="group"
                        aria-label={`เลือกฝั่งพันธมิตรทีม ${idx + 1}`}
                      >
                        <span className="px-1 font-mono text-[10px] font-bold text-slate-400">
                          ฝั่ง
                        </span>
                        {ALLIANCE_GROUPS.map((grp) => {
                          const active = slot.allianceGroup === grp;
                          const gMeta = ALLIANCE_GROUP_META[grp];
                          return (
                            <button
                              key={grp}
                              type="button"
                              onClick={() => updateSlot(slot.id, { allianceGroup: grp })}
                              title={`จัดให้อยู่ฝั่ง ${grp} (พันธมิตรเดียวกัน)`}
                              className={`h-6 w-6 cursor-pointer border font-mono text-xs font-bold tabular-nums transition-all ${
                                active
                                  ? gMeta.activeClass
                                  : 'border-transparent bg-transparent text-slate-400 hover:border-slate-600 hover:text-white'
                              }`}
                            >
                              {grp}
                            </button>
                          );
                        })}
                      </div>

                      <select
                        value={slot.factionId}
                        onChange={(e) =>
                          updateSlot(slot.id, { factionId: e.target.value as FactionId })
                        }
                        className="border border-slate-700 bg-[#0c1a2e] px-2 py-1 font-mono text-xs font-bold text-slate-100"
                      >
                        {FACTION_LIST.map((fac) => (
                          <option key={fac.id} value={fac.id}>
                            {fac.name}
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        onClick={() =>
                          updateSlot(slot.id, {
                            colorIndex: (slot.colorIndex + 1) % TEAM_PALETTE.length,
                          })
                        }
                        className="flex cursor-pointer items-center gap-1 border border-slate-700 bg-[#0c1a2e] px-2 py-1 font-mono text-[11px] text-slate-200 hover:border-sky-400"
                        title={`เปลี่ยนสีทีม (${teamColor.colorNameTh})`}
                      >
                        <span
                          className="inline-block h-3 w-3 rounded-full border border-white/50"
                          style={{ backgroundColor: teamColor.hex }}
                        />
                        สี
                      </button>

                      <button
                        type="button"
                        onClick={() => updateSlot(slot.id, { ready: !slot.ready })}
                        className={`cursor-pointer border px-2 py-1 font-mono text-[11px] font-bold ${
                          slot.ready
                            ? 'border-emerald-500/60 bg-emerald-950/50 text-emerald-300'
                            : 'border-amber-500/60 bg-amber-950/40 text-amber-300'
                        }`}
                      >
                        {slot.ready ? 'พร้อม' : 'รอ'}
                      </button>

                      {!slot.isHuman && slots.length > MIN_TEAMS && (
                        <button
                          type="button"
                          onClick={() => handleRemoveSlot(slot.id)}
                          className="cursor-pointer border border-rose-500/40 bg-rose-950/30 p-1 text-rose-300 hover:border-rose-400"
                          title="นำทีมนี้ออกจากห้อง"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Battlefield & Match Settings */}
          <div className="space-y-4 border border-slate-800 bg-[#07111e] p-4">
            <div className="flex items-center gap-2 font-display text-sm font-bold tracking-wider text-sky-300 uppercase">
              <Globe2 className="h-4 w-4" />
              การตั้งค่าสมรภูมิและยุทธวิธี
            </div>

            <div>
              <label className="mb-1 block font-mono text-[11px] text-slate-400">ชื่อห้องยุทธการ</label>
              <input
                type="text"
                value={roomName}
                onChange={(e) => setRoomName(e.target.value)}
                className="w-full border border-slate-700 bg-[#0b1829] px-3 py-2 font-mono text-xs text-white"
              />
            </div>

            <div>
              <label className="mb-1.5 block font-mono text-[11px] text-slate-400">
                ขนาดแผนที่ (แนะนำใหญ่/มหาสงครามสำหรับ 12–16 ทีม)
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                {MAP_SIZE_LIST.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      setMapSizeId(m.id);
                      onPlayClick?.();
                    }}
                    className={`cursor-pointer border px-2.5 py-2 text-left font-mono text-xs transition-colors ${
                      mapSizeId === m.id
                        ? 'border-sky-400 bg-sky-500/20 text-white'
                        : 'border-slate-700/80 bg-[#0b1829] text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    <div className="font-bold">{m.nameTh}</div>
                    <div className="text-[10px] text-slate-400">{m.sizeLabel}</div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1.5 block font-mono text-[11px] text-slate-400">ภูมิประเทศสมรภูมิ</label>
              <div className="grid grid-cols-2 gap-1.5">
                {BIOME_LIST.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => {
                      setBiomeId(b.id);
                      onPlayClick?.();
                    }}
                    className={`cursor-pointer border px-2.5 py-1.5 text-left text-xs font-bold transition-colors ${
                      biomeId === b.id
                        ? 'border-cyan-400 bg-cyan-500/20 text-white'
                        : 'border-slate-700/80 bg-[#0b1829] text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    {b.nameTh}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1.5 block font-mono text-[11px] text-slate-400">
                ระดับความฉลาด AI ผู้บัญชาการ
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: AiDifficulty.Recruit, label: '1. Recruit' },
                    { id: AiDifficulty.Soldier, label: '2. Soldier' },
                    { id: AiDifficulty.Veteran, label: '3. Veteran' },
                    { id: AiDifficulty.Commander, label: '4. Commander' },
                    { id: AiDifficulty.General, label: '5. General' },
                    { id: AiDifficulty.SupremeAI, label: '6. Supreme AI' },
                  ] as const
                ).map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => {
                      setDifficulty(d.id);
                      onPlayClick?.();
                    }}
                    className={`cursor-pointer border py-1.5 font-mono text-xs font-bold ${
                      difficulty === d.id
                        ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                        : 'border-slate-700/80 bg-[#0b1829] text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    {d.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between border border-slate-800 bg-[#091423] px-3 py-2 font-mono text-xs">
              <span className="text-slate-400 tabular-nums">รหัสแผนที่ (Seed): #{seed}</span>
              <button
                type="button"
                onClick={() => {
                  setSeed(generateRandomMapSeed());
                  onPlayClick?.();
                }}
                className="cursor-pointer font-bold text-sky-300 hover:text-sky-200"
              >
                สุ่มแผนที่ใหม่
              </button>
            </div>
          </div>
        </div>

        {/* Footer Launch Strip */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-sky-400/25 bg-[#060d18] px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2 font-mono text-xs text-slate-300">
            {!hasOpposingSides ? (
              <>
                <AlertTriangle className="h-4 w-4 text-amber-400" />
                <span className="text-amber-300">
                  กรุณาจัดอย่างน้อย 2 ฝั่งที่ต่างกัน (เช่น ฝั่ง 1 ปะทะ ฝั่ง 2) จึงจะเริ่มสงครามได้
                </span>
              </>
            ) : (
              <>
                <Shield className="h-4 w-4 text-sky-400" />
                <span>
                  {allReady
                    ? `พร้อมส่งกำลัง ${slots.length} ทีม (${activeSideCount} แนวร่วมปะทะกัน) — พันธมิตรเลขเดียวกันจะแชร์ทัศนวิสัยและไม่ยิงกัน`
                    : 'ยังมีกองกำลังที่ยังไม่กดยืนยันความพร้อม'}
                </span>
              </>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="nw-btn cursor-pointer px-4 py-2 font-mono text-xs font-bold text-slate-300"
            >
              ยกเลิก
            </button>
            <button
              type="button"
              disabled={!canStartBattle}
              onClick={handleLaunch}
              className="nw-chamfer-sm flex cursor-pointer items-center gap-2 bg-sky-400 px-6 py-2.5 font-display text-sm font-bold tracking-wider text-slate-950 uppercase transition-colors hover:bg-sky-300 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Play className="h-4 w-4 fill-current" />
              เริ่มการรบจากห้องนี้ ({slots.length} ทีม)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
