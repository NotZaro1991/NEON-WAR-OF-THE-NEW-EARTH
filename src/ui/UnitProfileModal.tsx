import React, { useEffect, useMemo, useState } from 'react';
import {
  Camera,
  Crosshair,
  Factory,
  Layers,
  Play,
  Radio,
  Search,
  Shield,
  Sparkles,
  Swords,
  Users,
  Volume2,
  X,
} from 'lucide-react';
import {
  ALL_15_RTS_VOICE_EVENTS,
  FACTION_VOICE_IDENTITIES,
  roleToUnitArchetype,
  RTS_VOICE_EVENT_LABELS_TH,
  RtsVoiceCategory,
  RtsVoiceEvent,
  thaiRtsVoiceEngine,
  UNIT_ARCHETYPE_LABELS_TH,
} from '../game/audio/ThaiRtsVoiceEngine';
import { BUILDING_TEMPLATES } from '../game/data/buildingTemplates';
import { FACTION_LOADING_ASSETS } from '../game/data/factionLoadingAssets';
import { FACTION_LIST, FACTIONS, FactionId } from '../game/data/factions';
import {
  ALL_120_FACTION_UNITS,
  getCommanderProfile,
  getUnitProfile,
  getUnitVoiceRole,
} from '../game/data/unitProfiles';
import {
  ARMOR_CLASS_LABELS_TH,
  FACTION_INFANTRY_60,
  FACTION_ROSTER_60,
  UNIT_TEMPLATES,
  UnitClassId,
} from '../game/data/unitTemplates';
import {
  getActiveStudioVariant,
  getUnitVisualDNA,
  setUnitStudioPreset,
  STUDIO_PRESETS,
  StudioLightingPreset,
} from '../game/three/UnitPortraitStudio3D';
import { AnimatedUnitAction3D, UnitActionAnimMode } from './AnimatedUnitAction3D';
import { NeonIconCanvas } from './NeonIconCanvas';
import { StarCraftUnitPortrait } from './StarCraftUnitPortrait';

interface UnitProfileModalProps {
  initialUnitClassId?: UnitClassId;
  playerFactionId: FactionId;
  onClose: () => void;
  onQueueUnit?: (classId: UnitClassId) => boolean;
  onOpenUnitGenerator?: () => void;
  onPlayVoiceChime?: () => void;
}

type ModalMainTab = 'teams' | 'units';
type ProfileDomainFilter = 'all' | 'infantry' | 'ground' | 'air' | 'naval' | 'special';

const SPECIAL_UNITS: UnitClassId[] = [
  UnitClassId.NeonHarvester,
  UnitClassId.StealthCommando,
  UnitClassId.TeslaHoverTank,
  UnitClassId.ShieldAegisCarrier,
  UnitClassId.OrbitalDreadnought,
];

const TEAM_CARD_PREVIEW_EVENTS: RtsVoiceEvent[] = [
  'unit_selected',
  'move_command',
  'attack_command',
  'hold_position',
  'under_attack',
  'critical_health',
  'target_eliminated',
  'mission_complete',
];

function categoryToActionMode(cat: RtsVoiceCategory): UnitActionAnimMode {
  if (cat === 'attack') return 'attack';
  if (cat === 'defend') return 'defend';
  if (cat === 'underFire') return 'damaged';
  return 'idle';
}

function voiceEventToActionMode(ev: RtsVoiceEvent): UnitActionAnimMode {
  if (ev === 'attack_command' || ev === 'target_eliminated' || ev === 'ability_activated') {
    return 'attack';
  }
  if (ev === 'hold_position' || ev === 'defensive_stance' || ev === 'stop_command') {
    return 'defend';
  }
  if (
    ev === 'under_attack' ||
    ev === 'taking_damage' ||
    ev === 'critical_health' ||
    ev === 'unit_destroyed' ||
    ev === 'retreat'
  ) {
    return 'damaged';
  }
  return 'idle';
}

export const UnitProfileModal: React.FC<UnitProfileModalProps> = ({
  initialUnitClassId,
  playerFactionId,
  onClose,
  onQueueUnit,
  onOpenUnitGenerator,
  onPlayVoiceChime,
}) => {
  const defaultUnit = initialUnitClassId ?? FACTION_ROSTER_60[playerFactionId][0];
  const defaultFaction = UNIT_TEMPLATES[defaultUnit]?.factionOnly ?? playerFactionId;

  const [mainTab, setMainTab] = useState<ModalMainTab>(initialUnitClassId ? 'units' : 'teams');
  const [selectedFaction, setSelectedFaction] = useState<FactionId | 'all120'>(playerFactionId);
  const [domainFilter, setDomainFilter] = useState<ProfileDomainFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUnitId, setSelectedUnitId] = useState<UnitClassId>(defaultUnit);
  const [actionMode, setActionMode] = useState<UnitActionAnimMode>('idle');
  const [forcedQuote, setForcedQuote] = useState<string | null>(null);
  const [speechKey, setSpeechKey] = useState(0);
  const [studioPreset, setStudioPresetState] = useState<StudioLightingPreset>(
    () => getActiveStudioVariant(defaultUnit).preset,
  );
  const [regenCount, setRegenCount] = useState(0);
  const [produceFeedback, setProduceFeedback] = useState<string | null>(null);

  const [teamActiveVoice, setTeamActiveVoice] = useState<
    Partial<Record<FactionId, { quote: string; eventLabel: string; key: number }>>
  >({});

  useEffect(() => {
    setStudioPresetState(getActiveStudioVariant(selectedUnitId).preset);
    setForcedQuote(null);
    setActionMode('idle');
  }, [selectedUnitId]);

  const activeFactionId = selectedFaction === 'all120' ? defaultFaction : selectedFaction;
  const faction = FACTIONS[activeFactionId];
  const tpl = UNIT_TEMPLATES[selectedUnitId];
  const unitFactionId = tpl.factionOnly ?? activeFactionId;
  const unitFaction = FACTIONS[unitFactionId];
  const unitVoiceRole = getUnitVoiceRole(selectedUnitId);
  const unitArchetypeLabel = UNIT_ARCHETYPE_LABELS_TH[roleToUnitArchetype(unitVoiceRole)];
  const unitFactionVoiceIdentity = FACTION_VOICE_IDENTITIES[unitFactionId];

  const profile = useMemo(
    () => getUnitProfile(selectedUnitId, unitFactionId),
    [selectedUnitId, unitFactionId],
  );
  const visualDna = useMemo(
    () => getUnitVisualDNA(selectedUnitId, getActiveStudioVariant(selectedUnitId).seed),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [selectedUnitId, regenCount],
  );

  const rosterList = useMemo(() => {
    const base =
      domainFilter === 'special'
        ? SPECIAL_UNITS
        : selectedFaction === 'all120'
          ? ALL_120_FACTION_UNITS
          : domainFilter === 'infantry'
            ? FACTION_INFANTRY_60[selectedFaction]
            : [
                ...FACTION_INFANTRY_60[selectedFaction],
                ...FACTION_ROSTER_60[selectedFaction],
                ...SPECIAL_UNITS,
              ];

    const filteredByDomain = base.filter((id) => {
      const u = UNIT_TEMPLATES[id];
      if (domainFilter === 'infantry') return Boolean(u.isInfantry60);
      if (domainFilter === 'ground')
        return !u.isInfantry60 && !u.isAircraft && !u.isNaval && !SPECIAL_UNITS.includes(id);
      if (domainFilter === 'air') return Boolean(u.isAircraft) && !SPECIAL_UNITS.includes(id);
      if (domainFilter === 'naval') return Boolean(u.isNaval) && !SPECIAL_UNITS.includes(id);
      return true;
    });

    const q = searchQuery.trim().toLowerCase();
    if (!q) return filteredByDomain;
    return filteredByDomain.filter((id) => {
      const u = UNIT_TEMPLATES[id];
      return (
        u.name.toLowerCase().includes(q) ||
        u.designation.toLowerCase().includes(q) ||
        (u.rosterCode?.toLowerCase().includes(q) ?? false) ||
        u.role.toLowerCase().includes(q)
      );
    });
  }, [selectedFaction, domainFilter, searchQuery]);

  const handleAuditionTeamEvent = (fId: FactionId, event: RtsVoiceEvent) => {
    const cmdProfile = getCommanderProfile(fId);
    const identity = FACTION_VOICE_IDENTITIES[fId];
    const role = identity.voiceStyle === 'robot' ? 'mech' : 'commander';
    const previewLine = thaiRtsVoiceEngine.pickVoiceVariation(fId, event, role);
    thaiRtsVoiceEngine.triggerVoiceEvent({
      factionId: fId,
      event,
      unitRole: role,
      unitId: `cmd_${fId}`,
      speakerNameTh: cmdProfile.pilotNameTh,
      line: previewLine,
      force: true,
    });
    setTeamActiveVoice((prev) => ({
      ...prev,
      [fId]: {
        quote: previewLine,
        eventLabel: RTS_VOICE_EVENT_LABELS_TH[event],
        key: (prev[fId]?.key ?? 0) + 1,
      },
    }));
    onPlayVoiceChime?.();
  };

  const handleSwitchPreset = (preset: StudioLightingPreset) => {
    setStudioPresetState(preset);
    setUnitStudioPreset(selectedUnitId, unitFaction.primaryHex, preset);
    setRegenCount((c) => c + 1);
  };

  const handleSpeakUnitLine = (category: RtsVoiceCategory, line: string) => {
    setForcedQuote(line);
    setSpeechKey((k) => k + 1);
    setActionMode(categoryToActionMode(category));
    thaiRtsVoiceEngine.speakUnitBattleVoice({
      line,
      factionId: unitFactionId,
      category,
      unitRole: unitVoiceRole,
      unitId: selectedUnitId,
      speakerNameTh: profile.pilotNameTh,
      force: true,
    });
    onPlayVoiceChime?.();
  };

  const handleSpeakUnitEvent = (event: RtsVoiceEvent) => {
    const line = thaiRtsVoiceEngine.pickVoiceVariation(unitFactionId, event, unitVoiceRole);
    thaiRtsVoiceEngine.triggerVoiceEvent({
      factionId: unitFactionId,
      event,
      unitRole: unitVoiceRole,
      unitId: selectedUnitId,
      speakerNameTh: profile.pilotNameTh,
      line,
      force: true,
    });
    setForcedQuote(line);
    setSpeechKey((k) => k + 1);
    setActionMode(voiceEventToActionMode(event));
    onPlayVoiceChime?.();
  };

  const canProduceNow =
    Boolean(onQueueUnit) && (!tpl.factionOnly || tpl.factionOnly === playerFactionId);

  const handleProduceClick = () => {
    if (!onQueueUnit) return;
    const ok = onQueueUnit(selectedUnitId);
    setProduceFeedback(
      ok ? `เพิ่ม ${tpl.name} เข้าคิวผลิตแล้ว!` : 'เครดิตไม่พอหรือยังไม่ได้สร้างโรงงานที่ต้องการ',
    );
    if (ok) {
      handleSpeakUnitLine('ready', profile.voiceLines.ready);
    }
    window.setTimeout(() => setProduceFeedback(null), 2400);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#040a14]/92 p-1.5 sm:p-4">
      <div className="nw-module flex h-[min(96dvh,880px)] w-[min(98vw,1440px)] flex-col overflow-hidden rounded-xs shadow-2xl">
        {/* Top Command Header */}
        <header className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-[#35BFFF]/35 bg-[#0e1b2d] px-4 py-2.5 sm:px-5 sm:py-3">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xs border border-[#00F0FF]/50 bg-[#132438] text-[#00F0FF] sm:h-10 sm:w-10">
              <Camera className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="truncate font-display text-base font-extrabold tracking-wider text-white sm:text-lg">
                คลังโปรไฟล์ 4 ฝ่าย · ภาพเคลื่อนไหวยูนิต 3D &amp; เสียงพากย์ไทย RTS
              </div>
              <div className="hidden text-xs font-medium text-[#7DD3FC] lg:block">
                เอกลักษณ์เสียงพากย์เฉพาะ 4 ฝ่าย (เสียงคน / หุ่นยนต์ / สาวหวาน / สาวห้าว) ครบ 15 เหตุการณ์สนามรบ
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {/* Switch between 4-Faction Team Profiles & Live 3D Units */}
            <div className="flex rounded-xs border border-[#35BFFF]/35 bg-[#08121F] p-0.5">
              <button
                type="button"
                onClick={() => setMainTab('teams')}
                className={`flex cursor-pointer items-center gap-1.5 rounded-xs px-3 py-1.5 text-xs font-bold transition-colors sm:text-sm ${
                  mainTab === 'teams'
                    ? 'bg-[#00F0FF]/20 text-[#00F0FF]'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Users className="h-4 w-4" />
                โปรไฟล์ทีม 4 ฝ่าย
              </button>
              <button
                type="button"
                onClick={() => setMainTab('units')}
                className={`flex cursor-pointer items-center gap-1.5 rounded-xs px-3 py-1.5 text-xs font-bold transition-colors sm:text-sm ${
                  mainTab === 'units'
                    ? 'bg-[#00F0FF]/20 text-[#00F0FF]'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Play className="h-4 w-4" />
                คลังยูนิต 3D สด
              </button>
            </div>

            {onOpenUnitGenerator && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenUnitGenerator();
                }}
                className="nw-btn hidden cursor-pointer items-center gap-1.5 rounded-xs px-3 py-1.5 text-sm font-semibold text-slate-100 xl:flex"
              >
                <Layers className="h-4 w-4 text-[#FFC247]" />
                สตูดิโอ 3D 360°
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="nw-btn flex cursor-pointer items-center gap-1 rounded-xs px-3 py-1.5 text-sm font-bold text-slate-100 hover:border-[#FF425A] hover:text-[#FF425A]"
            >
              <X className="h-4 w-4" />
              ปิด
            </button>
          </div>
        </header>

        {/* ═══════════════════════════════════════════════════════════════════
            TAB 1: 4-FACTION OFFICIAL PORTRAITS & AUTHENTIC THAI VOICE PROFILES
           ═══════════════════════════════════════════════════════════════════ */}
        {mainTab === 'teams' ? (
          <div className="nw-scroll flex min-h-0 flex-1 flex-col gap-3.5 overflow-y-auto bg-[#07111e] p-4">
            {/* Banner Explaining 4-Faction Authentic Thai Voice Identity */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xs border border-[#35BFFF]/30 bg-[#0e1b2d] px-4 py-3">
              <div>
                <div className="text-base font-extrabold text-white">
                  โปรไฟล์ทางการทั้ง 4 ฝ่าย &amp; เอกลักษณ์เสียงพากย์ไทยในสมรภูมิ
                </div>
                <div className="mt-0.5 text-sm text-slate-200">
                  NEO CORPS เสียงคน · IRON REIGN เสียงหุ่นยนต์ · VOID SYNDICATE เสียงสาวหวาน · TITAN FEDERATION เสียงสาวห้าว
                </div>
              </div>
              <div className="font-display text-xs font-bold tracking-wider text-[#FFC247]">
                AUTHENTIC 4-FACTION THAI VOICE SYSTEM
              </div>
            </div>

            {/* 4 Faction Cards Grid — Enlarged Official Portraits */}
            <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 xl:grid-cols-4">
              {FACTION_LIST.map((fac) => {
                const heroAsset = FACTION_LOADING_ASSETS[fac.id];
                const voiceIdentity = FACTION_VOICE_IDENTITIES[fac.id];
                const voiceState = teamActiveVoice[fac.id];
                const firstUnitId = FACTION_ROSTER_60[fac.id][0];

                return (
                  <div
                    key={fac.id}
                    className="nw-module flex flex-col overflow-hidden rounded-xs border"
                    style={{ borderColor: `${fac.primaryHex}75` }}
                  >
                    {/* Card Header */}
                    <div className="flex items-center justify-between border-b border-[#35BFFF]/25 bg-[#0e1b2d] px-3.5 py-2.5">
                      <div className="flex min-w-0 items-center gap-2">
                        <span
                          className="h-4 w-1.5 shrink-0 rounded-xs"
                          style={{ backgroundColor: fac.primaryHex }}
                        />
                        <span className="truncate font-display text-sm font-black text-white">
                          {heroAsset.callsignEn}
                        </span>
                      </div>
                      <span className="shrink-0 rounded-xs border border-[#FFC247]/40 bg-[#FFC247]/12 px-2 py-0.5 text-xs font-extrabold text-[#FFC247]">
                        {voiceIdentity.styleLabelTh}
                      </span>
                    </div>

                    {/* Enlarged Official Uploaded Faction Portrait */}
                    <div
                      className="relative h-[305px] w-full overflow-hidden"
                      style={{ background: heroAsset.fallbackGradient }}
                    >
                      <img
                        src={heroAsset.portraitSrc}
                        alt={heroAsset.callsignEn}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                        style={{ objectPosition: heroAsset.imageObjectPosition }}
                      />
                      <div
                        className="pointer-events-none absolute inset-0"
                        style={{
                          background:
                            'linear-gradient(180deg, rgba(6,12,22,0.06) 0%, rgba(6,12,22,0.18) 58%, rgba(6,12,22,0.95) 100%)',
                        }}
                      />
                      {voiceState?.quote && (
                        <div className="absolute right-2.5 bottom-2.5 left-2.5 rounded-xs border border-white/20 bg-[#060f1c]/94 px-3 py-2 text-xs leading-relaxed text-white">
                          <div className="mb-0.5 text-[11px] font-bold text-[#FFC247]">
                            {voiceState.eventLabel}
                          </div>
                          &ldquo;{voiceState.quote}&rdquo;
                        </div>
                      )}
                    </div>

                    {/* Commander & Voice Identity Info */}
                    <div className="border-t border-[#35BFFF]/20 bg-[#091423] px-3.5 py-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-sm font-extrabold" style={{ color: fac.primaryHex }}>
                          {fac.name}
                        </span>
                        <span className="truncate text-xs font-semibold text-slate-200">
                          {voiceIdentity.gender === 'female'
                            ? heroAsset.commanderFemaleNameTh.replace(/\s*\(.*?\)/, '')
                            : heroAsset.commanderMaleNameTh.replace(/\s*\(.*?\)/, '')}
                        </span>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-slate-300">
                        {voiceIdentity.descriptionTh}
                      </p>
                    </div>

                    {/* Instant Thai RTS Command Voice Audition Buttons */}
                    <div className="flex flex-1 flex-col gap-2 border-t border-[#35BFFF]/20 bg-[#08121F] p-3">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-[#35BFFF]">
                        <Radio className="h-3.5 w-3.5" />
                        ทดลองฟังเสียงพากย์สนามรบ
                      </div>

                      <div className="grid grid-cols-2 gap-1.5">
                        {TEAM_CARD_PREVIEW_EVENTS.map((ev) => {
                          const isDanger =
                            ev === 'under_attack' || ev === 'critical_health';
                          const isAttack =
                            ev === 'attack_command' || ev === 'target_eliminated';
                          const isDefend =
                            ev === 'hold_position' || ev === 'mission_complete';
                          return (
                            <button
                              key={`${fac.id}-${ev}`}
                              type="button"
                              onClick={() => handleAuditionTeamEvent(fac.id, ev)}
                              className={`flex cursor-pointer items-center gap-1.5 rounded-xs border px-2 py-1.5 text-left text-xs font-bold transition-colors ${
                                isAttack
                                  ? 'border-[#FF7A2F]/45 bg-[#24130e] text-[#FFB07A] hover:border-[#FF7A2F]'
                                  : isDefend
                                    ? 'border-[#43E68B]/45 bg-[#0c2118] text-[#7DF5B2] hover:border-[#43E68B]'
                                    : isDanger
                                      ? 'border-[#FF425A]/45 bg-[#240d14] text-[#FF8C9A] hover:border-[#FF425A]'
                                      : 'border-[#35BFFF]/30 bg-[#0e1b2d] text-slate-100 hover:border-[#00F0FF]'
                              }`}
                            >
                              <Volume2 className="h-3.5 w-3.5 shrink-0" />
                              <span className="truncate">
                                {RTS_VOICE_EVENT_LABELS_TH[ev]}
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setSelectedFaction(fac.id);
                          setSelectedUnitId(firstUnitId);
                          setMainTab('units');
                        }}
                        className="mt-auto cursor-pointer rounded-xs border border-[#35BFFF]/45 bg-[#102035] py-2 text-xs font-extrabold text-[#00F0FF] hover:border-[#00F0FF] hover:bg-[#162d47]"
                      >
                        ดูยูนิตและภาพเคลื่อนไหว 3D ฝ่ายนี้ →
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          /* ═══════════════════════════════════════════════════════════════════
             TAB 2: LIVE 3D ANIMATED UNITS & 15-EVENT THAI VOICE SOUNDBOARD
             ═══════════════════════════════════════════════════════════════════ */
          <div className="grid min-h-0 flex-1 grid-cols-12">
            {/* LEFT COLUMN: 4-Faction Unit Roster Selector */}
            <aside className="col-span-4 flex min-h-0 flex-col border-r border-[#35BFFF]/25 bg-[#091423]">
              <div className="space-y-2 border-b border-[#35BFFF]/25 p-3">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedFaction('all120');
                    setDomainFilter('all');
                  }}
                  className={`flex w-full cursor-pointer items-center justify-between rounded-xs border px-3 py-2 text-sm font-bold transition-colors ${
                    selectedFaction === 'all120'
                      ? 'border-[#00F0FF] bg-[#00F0FF]/18 text-[#00F0FF]'
                      : 'border-[#35BFFF]/25 bg-[#08121F] text-slate-200 hover:text-white'
                  }`}
                >
                  <span>รวมทุกฝ่ายทั้งหมด</span>
                  <span className="text-xs opacity-85">พากย์ไทยครบทุกหน่วย</span>
                </button>

                <div className="grid grid-cols-2 gap-1.5">
                  {FACTION_LIST.map((fac) => {
                    const active = selectedFaction === fac.id;
                    return (
                      <button
                        key={fac.id}
                        type="button"
                        onClick={() => {
                          setSelectedFaction(fac.id);
                          const first = FACTION_ROSTER_60[fac.id][0];
                          if (first) setSelectedUnitId(first);
                        }}
                        className={`flex cursor-pointer items-center gap-2 rounded-xs border px-2.5 py-2 text-left text-xs font-bold transition-colors ${
                          active
                            ? 'border-[#00F0FF] bg-[#132438] text-white'
                            : 'border-[#35BFFF]/20 bg-[#08121F] text-slate-300 hover:text-white'
                        }`}
                      >
                        <span
                          className="h-3.5 w-1.5 shrink-0 rounded-xs"
                          style={{ backgroundColor: fac.primaryHex }}
                        />
                        <span className="truncate">{fac.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Domain Filter + Thai Search */}
              <div className="space-y-2 border-b border-[#35BFFF]/20 p-3">
                <div className="grid grid-cols-6 gap-1">
                  {(
                    [
                      { id: 'all', label: 'ทั้งหมด' },
                      { id: 'infantry', label: 'ทหารราบ' },
                      { id: 'ground', label: 'ยานเกราะ' },
                      { id: 'air', label: 'อากาศ' },
                      { id: 'naval', label: 'เรือรบ' },
                      { id: 'special', label: 'พิเศษ' },
                    ] as const
                  ).map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => setDomainFilter(d.id)}
                      className={`cursor-pointer rounded-xs border py-1.5 text-xs font-bold whitespace-nowrap ${
                        domainFilter === d.id
                          ? 'border-[#00F0FF] bg-[#00F0FF]/18 text-[#00F0FF]'
                          : 'border-[#35BFFF]/20 bg-[#08121F] text-slate-300 hover:text-white'
                      }`}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
                <div className="relative">
                  <Search className="pointer-events-none absolute top-2.5 left-2.5 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="ค้นหาชื่อยูนิตภาษาไทย (เช่น รถถัง, เรือ, สไนเปอร์)..."
                    className="w-full rounded-xs border border-[#35BFFF]/30 bg-[#08121F] py-2 pr-3 pl-9 text-sm text-white placeholder-slate-400 focus:border-[#00F0FF]"
                  />
                </div>
              </div>

              {/* Unit Thumbnail Grid */}
              <div className="nw-scroll grid flex-1 grid-cols-2 content-start gap-2 overflow-y-auto p-3">
                {rosterList.map((id) => {
                  const u = UNIT_TEMPLATES[id];
                  const uFac = u.factionOnly ? FACTIONS[u.factionOnly] : faction;
                  const uProf = getUnitProfile(id, uFac.id);
                  const active = selectedUnitId === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setSelectedUnitId(id)}
                      className={`flex cursor-pointer items-center gap-2.5 rounded-xs border p-2 text-left transition-colors ${
                        active
                          ? 'border-[#00F0FF] bg-[#162d47]'
                          : 'border-[#35BFFF]/25 bg-[#0c1829] hover:border-[#35BFFF]/60'
                      }`}
                    >
                      <NeonIconCanvas
                        iconKey={id}
                        primaryHex={uFac.primaryHex}
                        alt={u.name}
                        className="h-12 w-12 shrink-0 rounded-xs border border-[#35BFFF]/30 object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-xs font-extrabold text-white">{u.name}</div>
                        <div className="truncate text-xs text-slate-300">
                          {uProf.pilotNameTh}
                        </div>
                        <div className="mt-0.5 flex items-center gap-1.5 font-display text-xs font-bold tabular-nums">
                          <span className="text-[#FFC247]">₵{u.creditCost}</span>
                          <span className="text-[#FF6B7E]">HP {u.maxHp}</span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </aside>

            {/* CENTER COLUMN: Live Comm-Link Portrait + Live Animated 3D Unit Action Stage */}
            <section className="nw-scroll col-span-4 flex min-h-0 flex-col gap-3 overflow-y-auto border-r border-[#35BFFF]/25 bg-[#08121F] p-3.5">
              {/* Live Comm-Link Portrait */}
              <div className="nw-module flex flex-col overflow-hidden rounded-xs">
                <div className="flex items-center justify-between border-b border-[#35BFFF]/25 bg-[#0e1b2d] px-3.5 py-2">
                  <span className="text-sm font-bold tracking-wide text-[#00F0FF]">
                    จอสื่อสารนักบิน (COMM-LINK)
                  </span>
                  <span
                    className="font-display text-xs font-black"
                    style={{ color: unitFaction.primaryHex }}
                  >
                    {FACTION_LOADING_ASSETS[unitFactionId].callsignEn}
                  </span>
                </div>
                <div className="h-[235px] w-full">
                  <StarCraftUnitPortrait
                    profile={profile}
                    iconKey={selectedUnitId}
                    primaryHex={unitFaction.primaryHex}
                    hpRatio={actionMode === 'damaged' ? 0.25 : 1}
                    actionMode={actionMode}
                    speechTriggerKey={speechKey}
                    forcedQuote={forcedQuote}
                    size="large"
                    studioPreset={studioPreset}
                    onPortraitSpeak={(cat) => {
                      if (cat) setActionMode(categoryToActionMode(cat));
                      onPlayVoiceChime?.();
                    }}
                  />
                </div>
                <div className="flex items-center justify-between border-t border-[#35BFFF]/25 bg-[#0e1b2d] px-3.5 py-2 text-sm">
                  <span className="truncate font-extrabold text-white">{profile.pilotNameTh}</span>
                  <span className="shrink-0 text-xs font-bold text-[#FFC247]">
                    {unitFactionVoiceIdentity.styleLabelTh} · {unitArchetypeLabel}
                  </span>
                </div>
                <div className="flex items-center justify-between border-t border-[#35BFFF]/15 bg-[#091423] px-3.5 py-1.5 text-xs text-slate-200">
                  <span className="truncate text-[#00F0FF]">
                    {profile.motionDna.motionStyleLabelTh}
                  </span>
                  <span className="shrink-0 font-semibold text-[#43E68B]">
                    {visualDna.backdropLabelTh}
                  </span>
                </div>
              </div>

              {/* Live 60fps Animated 3D Unit Action Stage */}
              <div className="nw-module flex flex-col overflow-hidden rounded-xs">
                <div className="flex items-center justify-between border-b border-[#35BFFF]/25 bg-[#0e1b2d] px-3.5 py-2">
                  <span className="text-sm font-bold tracking-wide text-[#35BFFF]">
                    ภาพเคลื่อนไหวยูนิต 3D สด
                  </span>
                  <div className="flex items-center gap-1">
                    {(
                      [
                        { id: 'idle', label: 'ลาดตระเวน', cls: 'text-[#00F0FF] border-[#00F0FF]' },
                        { id: 'attack', label: 'โจมตี', cls: 'text-[#FF7A2F] border-[#FF7A2F]' },
                        { id: 'defend', label: 'ป้องกัน', cls: 'text-[#43E68B] border-[#43E68B]' },
                        { id: 'damaged', label: 'เสียหาย', cls: 'text-[#FF425A] border-[#FF425A]' },
                      ] as const
                    ).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => {
                          setActionMode(m.id);
                          const voiceCat: RtsVoiceCategory =
                            m.id === 'attack'
                              ? 'attack'
                              : m.id === 'defend'
                                ? 'defend'
                                : m.id === 'damaged'
                                  ? 'underFire'
                                  : 'move';
                          handleSpeakUnitLine(voiceCat, profile.voiceLines[voiceCat]);
                        }}
                        className={`cursor-pointer rounded-xs border px-2 py-0.5 text-xs font-bold ${
                          actionMode === m.id
                            ? `${m.cls} bg-[#132438]`
                            : 'border-[#35BFFF]/25 text-slate-300 hover:text-white'
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="relative h-[220px] w-full bg-[#050d18]">
                  <AnimatedUnitAction3D
                    unitClassId={selectedUnitId}
                    primaryHex={unitFaction.primaryHex}
                    actionMode={actionMode}
                    className="h-full w-full"
                  />
                  <div className="pointer-events-none absolute right-2 bottom-2 rounded-xs bg-[#060f1c]/90 px-2.5 py-1 text-xs font-bold text-[#00F0FF]">
                    {actionMode === 'attack'
                      ? 'กำลังยิงอาวุธหลัก!'
                      : actionMode === 'defend'
                        ? 'กางโดมโล่พลังงานป้องกัน'
                        : actionMode === 'damaged'
                          ? 'สัญญาณเตือนความเสียหาย!'
                          : 'โหมดลาดตระเวน 360°'}
                  </div>
                </div>
                <div className="grid grid-cols-4 gap-1 border-t border-[#35BFFF]/20 bg-[#0b1726] p-1.5">
                  {(Object.keys(STUDIO_PRESETS) as StudioLightingPreset[]).map((pKey) => {
                    const preset = STUDIO_PRESETS[pKey];
                    return (
                      <button
                        key={pKey}
                        type="button"
                        onClick={() => handleSwitchPreset(pKey)}
                        className={`cursor-pointer rounded-xs border py-1 text-xs font-bold ${
                          studioPreset === pKey
                            ? 'border-[#00F0FF] bg-[#00F0FF]/18 text-[#00F0FF]'
                            : 'border-[#35BFFF]/25 bg-[#08121F] text-slate-300 hover:text-white'
                        }`}
                      >
                        {preset.labelTh}
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* RIGHT COLUMN: Thai Unit Dossier, Stats, Counters & 15-Event Voice Soundboard */}
            <section className="nw-scroll col-span-4 flex min-h-0 flex-col gap-3 overflow-y-auto bg-[#0b1626] p-3.5">
              {/* Identity Card */}
              <div className="rounded-xs border border-[#35BFFF]/30 bg-[#102035] p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <span className="rounded-xs border border-[#00F0FF]/50 bg-[#08121F] px-2 py-0.5 font-display text-xs font-bold text-[#00F0FF]">
                      {profile.codeBadge}
                    </span>
                    <span className="rounded-xs border border-[#FFC247]/45 bg-[#08121F] px-2 py-0.5 text-xs font-bold text-[#FFC247]">
                      {unitArchetypeLabel}
                    </span>
                  </div>
                  <span className="text-xs font-extrabold" style={{ color: unitFaction.primaryHex }}>
                    {unitFaction.name}
                  </span>
                </div>
                <h2 className="mt-2 text-xl font-black text-white">{tpl.name}</h2>
                <div className="text-xs font-semibold text-[#7DD3FC]">
                  {profile.pilotRankTh} · {profile.squadronTh}
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-100">
                  {profile.tacticalBioTh}
                </p>
                {tpl.specialAbilityLabel && (
                  <div className="mt-2 flex items-center gap-1.5 rounded-xs border border-[#FFC247]/45 bg-[#FFC247]/12 px-2.5 py-1.5 text-xs font-bold text-[#FFC247]">
                    <Sparkles className="h-3.5 w-3.5 shrink-0" />
                    {tpl.specialAbilityLabel}
                  </div>
                )}
              </div>

              {/* 15 RTS Combat Situation Voice Audition Grid */}
              <div className="rounded-xs border border-[#00F0FF]/35 bg-[#08121F] p-3">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-sm font-bold text-[#00F0FF]">
                    <Radio className="h-4 w-4" />
                    เสียงพากย์ยูนิต 15 เหตุการณ์สนามรบ
                  </span>
                  <span className="text-xs font-bold text-[#FFC247]">
                    {unitFactionVoiceIdentity.styleLabelTh}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {ALL_15_RTS_VOICE_EVENTS.map((ev) => (
                    <button
                      key={`ev15-${ev}`}
                      type="button"
                      onClick={() => handleSpeakUnitEvent(ev)}
                      className="flex cursor-pointer items-center gap-1 rounded-xs border border-[#35BFFF]/25 bg-[#0e1b2d] px-2 py-1.5 text-left text-xs font-bold text-slate-100 transition-colors hover:border-[#00F0FF] hover:bg-[#142840]"
                    >
                      <Volume2 className="h-3 w-3 shrink-0 text-[#00F0FF]" />
                      <span className="truncate">{RTS_VOICE_EVENT_LABELS_TH[ev]}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* 7 Signature Unit Voice Lines */}
              <div className="rounded-xs border border-[#35BFFF]/25 bg-[#08121F] p-3">
                <div className="mb-2 text-xs font-bold text-[#7DD3FC]">
                  บทสนทนาประจำตัวหน่วย (7 ประโยค)
                </div>
                <div className="space-y-1.5">
                  {profile.voiceScript7.map((entry) => (
                    <button
                      key={`${selectedUnitId}-v7-${entry.category}`}
                      type="button"
                      onClick={() => handleSpeakUnitLine(entry.category, entry.line)}
                      className="flex w-full cursor-pointer items-start gap-2 rounded-xs border border-[#35BFFF]/20 bg-[#0e1b2d] px-2.5 py-2 text-left text-xs text-slate-100 transition-colors hover:border-[#00F0FF] hover:bg-[#142840]"
                    >
                      <span
                        className={`mt-0.5 shrink-0 rounded-xs px-1.5 py-0.5 text-[11px] font-bold ${
                          entry.category === 'attack'
                            ? 'bg-[#FF7A2F]/20 text-[#FF9B5C]'
                            : entry.category === 'defend'
                              ? 'bg-[#43E68B]/20 text-[#43E68B]'
                              : entry.category === 'underFire'
                                ? 'bg-[#FF425A]/20 text-[#FF6B7E]'
                                : entry.category === 'banter'
                                  ? 'bg-[#FFC247]/20 text-[#FFC247]'
                                  : 'bg-[#00F0FF]/15 text-[#00F0FF]'
                        }`}
                      >
                        {entry.labelTh}
                      </span>
                      <span className="flex-1 leading-relaxed">&ldquo;{entry.line}&rdquo;</span>
                      <Volume2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#00F0FF]" />
                    </button>
                  ))}
                </div>
              </div>

              {/* Combat Telemetry Bars */}
              <div className="rounded-xs border border-[#35BFFF]/25 bg-[#08121F] p-3">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-sm font-bold text-[#35BFFF]">ข้อมูลสมรรถนะการรบ</span>
                  <span className="text-xs text-slate-200">
                    ผลิตจาก: {BUILDING_TEMPLATES[tpl.producedBy].shortName}
                  </span>
                </div>
                <div className="space-y-2 text-xs">
                  {[
                    { label: 'พลังชีวิต', val: tpl.maxHp, max: 7500, color: '#FF425A' },
                    { label: 'โล่พลังงาน', val: tpl.maxShield, max: 1200, color: '#00F0FF' },
                    { label: 'พลังโจมตี', val: tpl.damage, max: 650, color: '#FFC247' },
                    { label: 'ระยะยิง', val: tpl.attackRange, max: 14, color: '#35BFFF' },
                    {
                      label: 'ความเร็วเคลื่อนที่',
                      val: Number(tpl.speed.toFixed(1)),
                      max: 14,
                      color: '#43E68B',
                    },
                  ].map((stat) => (
                    <div key={stat.label}>
                      <div className="mb-0.5 flex justify-between">
                        <span className="font-semibold text-slate-100">{stat.label}</span>
                        <span
                          className="font-display font-bold tabular-nums"
                          style={{ color: stat.color }}
                        >
                          {stat.val}
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-xs bg-[#132438]">
                        <div
                          className="h-full transition-all duration-300"
                          style={{
                            width: `${Math.min(100, Math.max(4, (stat.val / stat.max) * 100))}%`,
                            backgroundColor: stat.color,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-2.5 grid grid-cols-3 gap-2 border-t border-[#35BFFF]/20 pt-2.5 text-center">
                  <div>
                    <div className="text-xs text-slate-300">อาวุธหลัก</div>
                    <div className="text-xs font-bold text-[#00F0FF]">{tpl.weaponType}</div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-300">เกราะป้องกัน</div>
                    <div className="text-xs font-bold text-white">
                      {tpl.armor} ({ARMOR_CLASS_LABELS_TH[tpl.armorClass]})
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-300">ราคาผลิต</div>
                    <div className="font-display text-sm font-bold text-[#FFC247] tabular-nums">
                      ₵{tpl.creditCost}
                    </div>
                  </div>
                </div>
              </div>

              {/* Weapon vs Armor Tactical Counters */}
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-xs border border-[#43E68B]/35 bg-[#08121F] p-2.5">
                  <div className="mb-1.5 flex items-center gap-1 text-xs font-bold text-[#43E68B]">
                    <Swords className="h-3.5 w-3.5" />
                    ชนะทางเกราะ
                  </div>
                  <div className="space-y-1 text-xs">
                    {profile.countersStrong.length > 0 ? (
                      profile.countersStrong.slice(0, 3).map((c) => (
                        <div key={c.armor} className="flex justify-between">
                          <span className="text-slate-100">{c.labelTh}</span>
                          <span className="font-display font-bold text-[#43E68B] tabular-nums">
                            ×{c.mult.toFixed(2)}
                          </span>
                        </div>
                      ))
                    ) : (
                      <span className="text-slate-300">สมดุลทุกเป้าหมาย</span>
                    )}
                  </div>
                </div>

                <div className="rounded-xs border border-[#FF425A]/35 bg-[#08121F] p-2.5">
                  <div className="mb-1.5 flex items-center gap-1 text-xs font-bold text-[#FF425A]">
                    <Shield className="h-3.5 w-3.5" />
                    เสียเปรียบเกราะ
                  </div>
                  <div className="space-y-1 text-xs">
                    {profile.countersWeak.length > 0 ? (
                      profile.countersWeak.slice(0, 3).map((c) => (
                        <div key={c.armor} className="flex justify-between">
                          <span className="text-slate-100">{c.labelTh}</span>
                          <span className="font-display font-bold text-[#FF425A] tabular-nums">
                            ×{c.mult.toFixed(2)}
                          </span>
                        </div>
                      ))
                    ) : (
                      <span className="text-slate-300">ไม่มีจุดอ่อนเด่นชัด</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Direct Deploy / Produce Button */}
              {canProduceNow ? (
                <div className="mt-auto space-y-1">
                  <button
                    type="button"
                    onClick={handleProduceClick}
                    className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xs border border-[#43E68B] bg-[#43E68B]/18 py-2.5 text-sm font-bold text-[#43E68B] transition-colors hover:bg-[#43E68B]/28"
                  >
                    <Factory className="h-4 w-4" />
                    สั่งผลิต {tpl.name} ทันที (₵{tpl.creditCost})
                  </button>
                  {produceFeedback && (
                    <div className="text-center text-xs font-bold text-[#FFC247]">
                      {produceFeedback}
                    </div>
                  )}
                </div>
              ) : (
                <div className="mt-auto flex items-center gap-2 rounded-xs border border-[#35BFFF]/25 bg-[#08121F] px-3 py-2 text-xs text-slate-200">
                  <Crosshair className="h-4 w-4 shrink-0 text-[#35BFFF]" />
                  ยูนิตนี้สังกัดฝ่าย {unitFaction.name} — เปลี่ยนฝ่ายได้ที่หน้าหลักก่อนเริ่มศึก
                </div>
              )}
            </section>
          </div>
        )}
      </div>
    </div>
  );
};
