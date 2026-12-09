import React from 'react';
import {
  BookOpen,
  MapPin,
  Play,
  Shield,
  Sparkles,
  Swords,
  Volume2,
  X,
} from 'lucide-react';
import {
  FACTION_VOICE_IDENTITIES,
  thaiRtsVoiceEngine,
} from '../game/audio/ThaiRtsVoiceEngine';
import {
  FACTION_LOADING_ASSETS,
  FACTION_LOADING_LIST,
} from '../game/data/factionLoadingAssets';
import { FACTIONS, FactionId } from '../game/data/factions';
import { getCommanderProfile } from '../game/data/unitProfiles';
import { ARMOR_CLASS_LABELS_TH, UNIT_TEMPLATES } from '../game/data/unitTemplates';
import { NeonIconCanvas } from './NeonIconCanvas';

interface FactionChronicleModalProps {
  selectedFactionId: FactionId;
  onSelectFaction: (factionId: FactionId) => void;
  onDeployToBattle: (factionId: FactionId) => void;
  onClose: () => void;
}

/**
 * Faction Chronicle, Lore Article, Official Uploaded Portrait & Signature Units Dossier.
 */
export const FactionChronicleModal: React.FC<FactionChronicleModalProps> = ({
  selectedFactionId,
  onSelectFaction,
  onDeployToBattle,
  onClose,
}) => {
  const hero = FACTION_LOADING_ASSETS[selectedFactionId];
  const faction = FACTIONS[selectedFactionId];
  const voiceIdentity = FACTION_VOICE_IDENTITIES[selectedFactionId];
  const cmdProfile = getCommanderProfile(selectedFactionId);

  const handleAuditionThaiVoice = () => {
    thaiRtsVoiceEngine.triggerVoiceEvent({
      factionId: selectedFactionId,
      event: 'attack_command',
      unitRole: voiceIdentity.voiceStyle === 'robot' ? 'mech' : 'commander',
      unitId: `cmd_${selectedFactionId}`,
      speakerNameTh: cmdProfile.pilotNameTh,
      force: true,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#040912]/92 p-2 sm:p-5">
      <div
        className="nw-module flex h-[min(94dvh,860px)] w-[min(97vw,1380px)] flex-col overflow-hidden rounded-xs border shadow-2xl"
        style={{ borderColor: `${hero.accentHex}75` }}
      >
        {/* Top Faction Switcher & Header */}
        <header className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-white/15 bg-[#0b1627] px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <BookOpen className="h-5 w-5" style={{ color: hero.accentHex }} />
            <div>
              <div className="font-display text-xs font-bold tracking-[0.2em] text-[#FFC247]">
                FACTION CHRONICLE · ประวัติฝ่ายและยูนิตเด่นประจำกองทัพ
              </div>
              <div className="text-base font-extrabold text-white sm:text-lg">
                {hero.callsignEn} — {hero.factionNameTh}
              </div>
            </div>
          </div>

          {/* 4-Faction Tabs */}
          <div className="flex flex-wrap items-center gap-1.5">
            {FACTION_LOADING_LIST.map((item) => {
              const active = item.factionId === selectedFactionId;
              return (
                <button
                  key={item.factionId}
                  type="button"
                  onClick={() => onSelectFaction(item.factionId)}
                  className={`cursor-pointer rounded-xs border px-3 py-1.5 font-display text-xs font-bold tracking-wider transition-colors ${
                    active
                      ? 'bg-white/12 text-white'
                      : 'border-white/15 bg-[#08121f] text-slate-300 hover:text-white'
                  }`}
                  style={{ borderColor: active ? item.accentHex : undefined }}
                >
                  {item.callsignEn}
                </button>
              );
            })}
            <button
              type="button"
              onClick={onClose}
              className="nw-btn ml-1 flex cursor-pointer items-center gap-1 rounded-xs px-3 py-1.5 text-sm font-bold text-slate-100 hover:border-[#FF425A] hover:text-[#FF425A]"
            >
              <X className="h-4 w-4" />
              ปิด
            </button>
          </div>
        </header>

        {/* Main 2-Column Editorial Layout: Left Full Official Portrait | Right History Article + Signature Units */}
        <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-12">
          {/* LEFT: Full Official Uploaded Team Artwork */}
          <div
            className="relative flex min-h-[290px] flex-col justify-end overflow-hidden border-b border-white/10 lg:col-span-5 lg:min-h-0 lg:border-r lg:border-b-0"
            style={{ background: hero.fallbackGradient }}
          >
            <img
              src={hero.portraitSrc}
              alt={`${hero.callsignEn} Official Team Artwork`}
              referrerPolicy="no-referrer"
              className="absolute inset-0 h-full w-full object-cover"
              style={{ objectPosition: hero.imageObjectPosition }}
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(180deg, rgba(6,12,22,0.10) 0%, rgba(6,12,22,0.18) 52%, rgba(5,10,18,0.96) 100%)',
              }}
            />

            <div className="relative z-10 p-5 sm:p-6">
              <div
                className="font-display text-sm font-black tracking-[0.24em]"
                style={{ color: hero.accentHex }}
              >
                {hero.callsignEn}
              </div>
              <h2 className="mt-1 text-2xl font-black text-white sm:text-3xl">
                {hero.factionNameTh}
              </h2>
              <div className="mt-1 text-sm font-bold text-slate-100">
                {voiceIdentity.gender === 'female'
                  ? hero.commanderFemaleNameTh
                  : hero.commanderMaleNameTh}
              </div>
              <div className="mt-1 flex items-center gap-1.5 text-sm text-slate-200">
                <MapPin className="h-4 w-4 shrink-0" style={{ color: hero.accentHex }} />
                <span>{hero.capitalWorldTh}</span>
              </div>
              <div
                className="mt-3 border-l-2 pl-3 text-sm italic leading-relaxed text-slate-100"
                style={{ borderLeftColor: hero.accentHex }}
              >
                &ldquo;{hero.battleMottoTh}&rdquo;
              </div>

              {/* Authentic Faction Voice Identity Showcase */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5 rounded-xs border border-white/18 bg-[#07111e]/94 p-3">
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-extrabold text-[#FFC247]">
                    เอกลักษณ์เสียงพากย์ฝ่าย: {voiceIdentity.styleLabelTh}
                  </div>
                  <div className="mt-0.5 text-xs leading-relaxed text-slate-200">
                    {voiceIdentity.descriptionTh}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleAuditionThaiVoice}
                  className="flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xs border border-[#FFC247]/70 bg-[#FFC247]/18 px-3 py-1.5 text-xs font-extrabold text-[#FFC247] hover:bg-[#FFC247]/30"
                >
                  <Volume2 className="h-4 w-4" />
                  ฟังเสียงพากย์ไทย
                </button>
              </div>
            </div>
          </div>

          {/* RIGHT: Thai Lore Article + Faction Bonuses + 4 Signature Units */}
          <div className="nw-scroll flex min-h-0 flex-col gap-5 overflow-y-auto bg-[#07111e] p-5 sm:p-6 lg:col-span-7">
            {/* Editorial History Article */}
            <article className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/12 pb-2.5">
                <h3 className="text-xl font-black text-white sm:text-2xl">
                  {hero.historyHeadlineTh}
                </h3>
                <span className="text-sm font-bold" style={{ color: hero.accentHex }}>
                  {faction.weaponsSummaryTh}
                </span>
              </div>

              <div className="space-y-3 text-sm leading-relaxed text-slate-100 sm:text-[15px]">
                {hero.historyArticleParagraphsTh.map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </div>

              {/* Doctrine & Faction Strengths Strip */}
              <div className="grid grid-cols-1 gap-2.5 pt-1 sm:grid-cols-2">
                <div className="rounded-xs border border-white/15 bg-[#0d1a2c] p-3.5">
                  <div className="flex items-center gap-1.5 text-sm font-bold text-[#FFC247]">
                    <Swords className="h-4 w-4" />
                    หลักนิยมการรบ
                  </div>
                  <div className="mt-1 text-sm leading-relaxed text-slate-100">
                    {faction.doctrineTh}
                  </div>
                </div>
                <div className="rounded-xs border border-white/15 bg-[#0d1a2c] p-3.5">
                  <div className="flex items-center gap-1.5 text-sm font-bold text-[#43E68B]">
                    <Shield className="h-4 w-4" />
                    จุดแข็งพิเศษของกองทัพ
                  </div>
                  <div className="mt-1 text-sm leading-relaxed text-slate-100">
                    {faction.bonusSummary}
                  </div>
                </div>
              </div>
            </article>

            {/* Signature / Iconic Units Showcase */}
            <section className="space-y-3">
              <div className="flex items-center justify-between border-b border-white/12 pb-2">
                <h4 className="flex items-center gap-2 text-base font-extrabold text-white">
                  <Sparkles className="h-4.5 w-4.5 text-[#FFC247]" />
                  ยูนิตเด่นประจำฝ่าย {hero.callsignEn}
                </h4>
                <span className="text-sm font-semibold text-slate-300">
                  สุดยอดอาวุธ: {faction.apexUnitName}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {hero.signatureUnits.map((sig) => {
                  const tpl = UNIT_TEMPLATES[sig.unitId];
                  if (!tpl) return null;
                  return (
                    <div
                      key={sig.unitId}
                      className="flex items-start gap-3 rounded-xs border border-white/15 bg-[#0c1829] p-3.5"
                    >
                      <NeonIconCanvas
                        iconKey={sig.unitId}
                        primaryHex={hero.accentHex}
                        alt={tpl.name}
                        className="h-16 w-16 shrink-0 rounded-xs border border-white/20 object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1.5">
                          <span className="truncate text-sm font-extrabold text-white">
                            {tpl.name}
                          </span>
                          <span
                            className="shrink-0 text-xs font-bold"
                            style={{ color: hero.accentHex }}
                          >
                            {sig.badgeTh}
                          </span>
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-slate-200">
                          {sig.highlightTh}
                        </p>
                        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-0.5 font-display text-xs font-bold tabular-nums">
                          <span className="text-[#FF6B7E]">HP {tpl.maxHp}</span>
                          <span className="text-[#FFC247]">ATK {tpl.damage}</span>
                          <span className="text-[#35BFFF]">
                            {ARMOR_CLASS_LABELS_TH[tpl.armorClass]}
                          </span>
                          <span className="text-[#43E68B]">₵{tpl.creditCost}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Footer Launch Bar */}
            <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-4">
              <div className="text-sm text-slate-200">
                ฝ่ายที่เลือก:{' '}
                <strong style={{ color: hero.accentHex }}>{hero.factionNameTh}</strong> · เสียงพากย์:{' '}
                <strong className="text-[#FFC247]">{voiceIdentity.styleLabelTh}</strong>
              </div>
              <button
                type="button"
                onClick={() => onDeployToBattle(selectedFactionId)}
                className="flex cursor-pointer items-center gap-2.5 rounded-xs border border-[#FFC247] bg-[#FFC247] px-6 py-2.5 text-sm font-black text-[#08111e] transition-transform hover:brightness-105 active:scale-[0.99]"
              >
                <Play className="h-4 w-4 fill-current" />
                นำทัพ {hero.callsignEn} ออกรบเข้าสู่สมรภูมิ →
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
