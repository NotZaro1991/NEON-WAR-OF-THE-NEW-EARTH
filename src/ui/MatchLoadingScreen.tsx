import React, { useEffect, useMemo, useState } from 'react';
import { Music, Shield, Swords } from 'lucide-react';
import { BIOMES } from '../game/data/biomes';
import { getCampaignMission } from '../game/data/campaignMissions';
import {
  FACTION_LOADING_ASSETS,
  FACTION_LOADING_LIST,
  MAIN_MENU_KEYART_SRC,
  RTS_LOADING_TIPS_TH,
} from '../game/data/factionLoadingAssets';
import { FACTIONS } from '../game/data/factions';
import { TEAM_PALETTE } from '../game/data/mapPresets';
import { MatchConfig } from '../game/simulation/types';

interface MatchLoadingScreenProps {
  config: MatchConfig;
  currentTrackTitle: string;
  onComplete: () => void;
}

const LOADING_PHASES_TH: ReadonlyArray<{ minPct: number; label: string }> = [
  { minPct: 1, label: 'กำลังสร้างภูมิประเทศ 3D แม่น้ำ ลาวา และอารยธรรมต่างดาว...' },
  { minPct: 24, label: 'กำลังติดตั้งฐานบัญชาการทั้ง 4 ฝ่าย และโครงข่ายพลังงาน...' },
  { minPct: 50, label: 'กำลังโหลดโมเดลรถถัง ทหาร เครื่องบิน และระบบวิจัย 25 แบบ...' },
  { minPct: 76, label: 'กำลังซิงค์ระบบเสียงปืน เลเซอร์ ระเบิด และเพลงสงคราม...' },
  { minPct: 93, label: 'พร้อมรบ! กำลังเปิดห้องบัญชาการสมรภูมิ...' },
];

function getPhaseLabel(pct: number): string {
  let label = LOADING_PHASES_TH[0].label;
  for (const phase of LOADING_PHASES_TH) {
    if (pct >= phase.minPct) {
      label = phase.label;
    }
  }
  return label;
}

export const MatchLoadingScreen: React.FC<MatchLoadingScreenProps> = ({
  config,
  currentTrackTitle,
  onComplete,
}) => {
  const [progress, setProgress] = useState(1);

  const playerAsset = FACTION_LOADING_ASSETS[config.playerFactionId];
  const biome = BIOMES[config.biomeId];
  const mission = getCampaignMission(config.campaignMissionId);
  const rawColorIdx = config.playerTeamColorIndex ?? 0;
  const playerColor =
    TEAM_PALETTE[((rawColorIdx % TEAM_PALETTE.length) + TEAM_PALETTE.length) % TEAM_PALETTE.length];

  const tipText = useMemo(() => {
    const idx = Math.floor(Math.random() * RTS_LOADING_TIPS_TH.length);
    return RTS_LOADING_TIPS_TH[idx];
  }, []);

  // Determine active opposing factions for this match
  const activeFactions = useMemo(() => {
    const others = FACTION_LOADING_LIST.filter((a) => a.factionId !== config.playerFactionId);
    const totalSlots = Math.max(2, Math.min(4, config.teamCount));
    return [playerAsset, ...others.slice(0, totalSlots - 1)];
  }, [config.playerFactionId, config.teamCount, playerAsset]);

  // Smooth RTS 1% -> 100% progress progression (~2.4 seconds total, realistic stepped bursts)
  useEffect(() => {
    let pct = 1;
    let finished = false;
    let finishTimeout: number | null = null;

    const timer = window.setInterval(() => {
      if (finished) return;
      const step = pct < 35 ? 3 + Math.random() * 4 : pct < 82 ? 2 + Math.random() * 4 : 3 + Math.random() * 3;
      pct = Math.min(100, pct + step);
      const rounded = Math.min(100, Math.max(1, Math.round(pct)));
      setProgress(rounded);
      if (rounded >= 100) {
        finished = true;
        window.clearInterval(timer);
        finishTimeout = window.setTimeout(() => {
          onComplete();
        }, 280);
      }
    }, 65);

    return () => {
      window.clearInterval(timer);
      if (finishTimeout !== null) window.clearTimeout(finishTimeout);
    };
  }, [onComplete]);

  return (
    <div className="relative flex h-[100dvh] w-screen flex-col justify-between overflow-hidden bg-[#050a12] px-4 py-4 text-slate-100 select-none sm:px-8 sm:py-6">
      {/* Subtle Atmospheric War Backdrop */}
      <div className="pointer-events-none absolute inset-0">
        <img
          src={MAIN_MENU_KEYART_SRC}
          alt="War Loading Backdrop"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover opacity-22"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 35%, rgba(12,24,42,0.72) 0%, rgba(5,10,18,0.96) 80%)',
          }}
        />
      </div>

      {/* Top Match Briefing Header */}
      <header className="relative z-10 mx-auto flex w-full max-w-[1380px] flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
        <div>
          <div className="font-display text-xs font-bold tracking-[0.26em] text-[#FFC247]">
            {mission ? `CAMPAIGN · ${mission.code}` : 'SKIRMISH TOTAL WAR · LOADING BATTLEFIELD'}
          </div>
          <h2 className="mt-0.5 text-xl font-black text-white sm:text-2xl">
            {mission ? mission.titleTh : `สมรภูมิ ${biome.nameTh}`}
          </h2>
        </div>
        <div className="flex items-center gap-4 text-xs text-slate-300">
          <span className="flex items-center gap-1.5 font-semibold">
            <Swords className="h-4 w-4 text-[#FF425A]" />
            ศึก {config.teamCount} ฝ่าย
          </span>
          <span className="flex items-center gap-1.5 font-semibold">
            <Shield className="h-4 w-4 text-[#00F0FF]" />
            {FACTIONS[config.playerFactionId].name}
          </span>
          <span className="flex items-center gap-1.5 font-semibold" style={{ color: playerColor.hex }}>
            <span
              className="h-2.5 w-2.5 rounded-xs border border-white/50"
              style={{ backgroundColor: playerColor.hex }}
            />
            สีทีม: {playerColor.colorNameTh}
          </span>
          <span className="hidden items-center gap-1.5 text-[#FFC247] md:flex">
            <Music className="h-3.5 w-3.5" />
            <span className="max-w-[260px] truncate">{currentTrackTitle}</span>
          </span>
        </div>
      </header>

      {/* Center 4-Faction Hero Showcase Grid (NEO CORPS, IRON REIGN, VOID SYNDICATE, TITAN FEDERATION) */}
      <main className="relative z-10 mx-auto my-auto flex w-full max-w-[1380px] flex-col gap-3 py-3">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {FACTION_LOADING_LIST.map((hero) => {
            const isPlayer = hero.factionId === config.playerFactionId;
            const inMatch = activeFactions.some((a) => a.factionId === hero.factionId);
            return (
              <div
                key={hero.factionId}
                className={`relative flex h-[250px] flex-col justify-end overflow-hidden rounded-xs border transition-opacity sm:h-[390px] ${
                  isPlayer
                    ? 'shadow-[0_0_30px_rgba(255,194,71,0.22)]'
                    : inMatch
                      ? 'border-white/20'
                      : 'border-white/10 opacity-55'
                }`}
                style={{
                  background: hero.fallbackGradient,
                  borderColor: isPlayer ? playerColor.hex : undefined,
                }}
              >
                <img
                  src={hero.portraitSrc}
                  alt={hero.callsignEn}
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 h-full w-full object-cover"
                  style={{ objectPosition: hero.imageObjectPosition }}
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(5,10,18,0.22) 0%, rgba(5,10,18,0.2) 45%, rgba(5,10,18,0.96) 100%)',
                  }}
                />

                {/* Top Corner Role Strip */}
                <div className="relative z-10 flex items-center justify-between px-3 pt-2.5">
                  <span
                    className="bg-[#060d18]/85 px-2 py-0.5 font-display text-[11px] font-black tracking-[0.18em]"
                    style={{ color: hero.accentHex }}
                  >
                    {hero.callsignEn}
                  </span>
                  <span
                    className={`px-2 py-0.5 text-[11px] font-bold ${
                      isPlayer
                        ? 'bg-[#FFC247] text-[#08111e]'
                        : inMatch
                          ? 'bg-[#FF425A]/85 text-white'
                          : 'bg-[#08121f]/80 text-slate-400'
                    }`}
                  >
                    {isPlayer ? 'ฝ่ายของคุณ' : inMatch ? 'ศัตรูในศึก' : 'กองกำลังสำรอง'}
                  </span>
                </div>

                {/* Bottom Commander Info */}
                <div className="relative z-10 mt-auto p-3.5">
                  <div className="text-base font-extrabold text-white">
                    {hero.factionNameTh}
                  </div>
                  <div className="text-xs font-semibold" style={{ color: hero.accentHex }}>
                    {hero.commanderNameTh}
                  </div>
                  <div className="mt-1 line-clamp-2 text-[11px] leading-snug text-slate-300">
                    {hero.battleMottoTh}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </main>

      {/* Bottom Classic RTS 1% - 100% Progress Bar & Tactical Tip */}
      <footer className="relative z-10 mx-auto w-full max-w-[1380px] space-y-2.5 border-t border-white/10 pt-3">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <div className="text-xs font-bold text-[#00F0FF] sm:text-sm">
              {getPhaseLabel(progress)}
            </div>
            <div className="mt-0.5 text-xs text-slate-300">
              <span className="font-bold text-[#FFC247]">เคล็ดลับยุทธวิธี:</span> {tipText}
            </div>
          </div>
          <div className="font-display text-3xl font-black text-[#FFC247] tabular-nums sm:text-4xl">
            {progress}%
          </div>
        </div>

        {/* Progress Bar Track */}
        <div className="relative h-3.5 w-full overflow-hidden rounded-xs border border-[#35BFFF]/45 bg-[#091423]">
          <div
            className="h-full transition-all duration-100 ease-out"
            style={{
              width: `${progress}%`,
              background:
                'linear-gradient(90deg, #00c4ff 0%, #35bfff 45%, #ffc247 100%)',
            }}
          />
        </div>
      </footer>
    </div>
  );
};
