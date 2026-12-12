import React, { useState } from 'react';
import {
  Check,
  ChevronRight,
  Image as ImageIcon,
  Pause,
  Play,
  Radio,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { FactionId } from '../../game/data/factions';
import {
  LOADING_PIPELINE_STAGES,
  type LoadingIntelligenceTip,
  type LoadingProgressSnapshot,
  type UFactionLoadingData,
  type ULoadingArtworkData,
} from '../../game/loading/CinematicLoadingSystem';

/**
 * Animated vector insignia tailored to each of the 4 canonical factions.
 * Uses pure compositor-friendly transforms and respects reduced-motion.
 */
const AnimatedFactionInsignia: React.FC<{
  factionId: FactionId;
  primaryHex: string;
  secondaryHex: string;
}> = ({ factionId, primaryHex, secondaryHex }) => {
  return (
    <div className="relative flex h-14 w-14 shrink-0 items-center justify-center">
      <svg
        viewBox="0 0 64 64"
        className="h-14 w-14"
        role="img"
        aria-label={`${factionId} insignia`}
      >
        <defs>
          <linearGradient id={`insignia-grad-${factionId}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={primaryHex} />
            <stop offset="100%" stopColor={secondaryHex} />
          </linearGradient>
        </defs>
        {/* Outer rotating tactical ring */}
        <circle
          cx="32"
          cy="32"
          r="29"
          fill="rgba(5, 10, 18, 0.78)"
          stroke={primaryHex}
          strokeOpacity="0.45"
          strokeWidth="1.5"
          strokeDasharray="10 5"
          className="origin-center motion-safe:animate-[spin_28s_linear_infinite]"
        />
        <circle
          cx="32"
          cy="32"
          r="23"
          fill="none"
          stroke={secondaryHex}
          strokeOpacity="0.35"
          strokeWidth="1"
        />

        {factionId === FactionId.IronLegion && (
          <g fill={`url(#insignia-grad-${factionId})`}>
            <path d="M32 12 L48 20 V35 C48 44 41 50 32 54 C23 50 16 44 16 35 V20 Z" fillOpacity="0.22" stroke={primaryHex} strokeWidth="1.8" />
            <path d="M23 24 H41 L37 32 L41 40 H23 L27 32 Z" />
          </g>
        )}
        {factionId === FactionId.NovaAlliance && (
          <g stroke={`url(#insignia-grad-${factionId})`} fill="none" strokeWidth="2">
            <polygon points="32,12 49,22 49,42 32,52 15,42 15,22" fill={primaryHex} fillOpacity="0.16" />
            <circle cx="32" cy="32" r="8" fill={primaryHex} fillOpacity="0.32" />
            <line x1="32" y1="12" x2="32" y2="24" />
            <line x1="32" y1="40" x2="32" y2="52" />
          </g>
        )}
        {factionId === FactionId.CrystalSyndicate && (
          <g>
            <polygon
              points="32,10 47,32 32,54 17,32"
              fill={`url(#insignia-grad-${factionId})`}
              fillOpacity="0.24"
              stroke={secondaryHex}
              strokeWidth="1.8"
            />
            <polygon points="32,18 40,32 32,46 24,32" fill={primaryHex} />
          </g>
        )}
        {factionId === FactionId.PhantomOrder && (
          <g>
            <circle cx="32" cy="32" r="14" fill={primaryHex} fillOpacity="0.22" stroke={primaryHex} strokeWidth="2" />
            <circle cx="36" cy="29" r="10" fill="#060812" />
            <polygon points="32,12 35,20 32,24 29,20" fill={secondaryHex} />
          </g>
        )}
      </svg>
    </div>
  );
};

/**
 * ----------------------------------------------------------------------------
 * WBP_FactionIdentity — Faction Insignia, Theater & Alliance Sync Header
 * ----------------------------------------------------------------------------
 */
export interface FactionIdentityWidgetProps {
  factionData: UFactionLoadingData;
  artwork: ULoadingArtworkData;
  theaterTitleTh: string;
  modeLabelTh: string;
  teamCount: number;
  allianceSummaryTh: string;
  playerColorHex: string;
  playerColorNameTh: string;
  currentTrackTitle: string;
}

export const WBP_FactionIdentity: React.FC<FactionIdentityWidgetProps> = ({
  factionData,
  artwork,
  theaterTitleTh,
  modeLabelTh,
  teamCount,
  allianceSummaryTh,
  playerColorHex,
  playerColorNameTh,
  currentTrackTitle,
}) => {
  return (
    <header className="flex w-full flex-wrap items-center justify-between gap-4 border-b border-white/12 pb-4">
      <div className="flex min-w-0 items-center gap-4">
        <AnimatedFactionInsignia
          factionId={factionData.factionId}
          primaryHex={factionData.primaryAccentHex}
          secondaryHex={factionData.secondaryAccentHex}
        />
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-medium text-slate-300">
            <span className="font-semibold tracking-wider" style={{ color: factionData.primaryAccentHex }}>
              {factionData.factionCode}
            </span>
            <span aria-hidden="true" className="text-slate-500">·</span>
            <span>{modeLabelTh}</span>
            <span aria-hidden="true" className="text-slate-500">·</span>
            <span className="truncate text-slate-400">
              ภาพยุทธการ {artwork.imageNumber}/16 — {artwork.titleTh}
            </span>
          </div>
          <h1 className="mt-0.5 text-xl font-bold tracking-tight text-white [text-wrap:balance] sm:text-2xl lg:text-3xl">
            {factionData.factionNameTh} — {theaterTitleTh}
          </h1>
          <p className="mt-0.5 max-w-2xl text-xs text-slate-300 sm:text-sm">
            {factionData.themeDescriptionTh}
          </p>
        </div>
      </div>

      {/* Clean unboxed match & multiplayer synchronization metadata */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-200 sm:text-sm">
        <span className="whitespace-nowrap">ศึก {teamCount} ฝ่าย</span>
        <span aria-hidden="true" className="text-slate-500">·</span>
        <span className="whitespace-nowrap">{allianceSummaryTh}</span>
        <span aria-hidden="true" className="text-slate-500">·</span>
        <span className="whitespace-nowrap font-medium" style={{ color: playerColorHex }}>
          สีทีม {playerColorNameTh}
        </span>
        {currentTrackTitle && (
          <>
            <span aria-hidden="true" className="hidden text-slate-500 xl:inline">·</span>
            <span className="hidden max-w-[220px] truncate text-slate-300 xl:inline">
              {currentTrackTitle}
            </span>
          </>
        )}
      </div>
    </header>
  );
};

/**
 * ----------------------------------------------------------------------------
 * WBP_CommanderProfile — Existing Portrait + Rank + Live Radio Chatter
 * ----------------------------------------------------------------------------
 */
export interface CommanderProfileWidgetProps {
  factionData: UFactionLoadingData;
  radioLineTh: string;
}

export const WBP_CommanderProfile: React.FC<CommanderProfileWidgetProps> = ({
  factionData,
  radioLineTh,
}) => {
  const [portraitFailed, setPortraitFailed] = useState(false);

  return (
    <section
      aria-label="Commander Briefing"
      className="flex items-start gap-4 rounded-lg border border-white/12 bg-[#060c17]/82 p-4 backdrop-blur-md"
    >
      <div
        className="relative h-24 w-20 shrink-0 overflow-hidden rounded-md border border-white/15 sm:h-28 sm:w-24"
        style={{ background: factionData.fallbackGradient }}
      >
        {!portraitFailed ? (
          <img
            src={factionData.leaderPortraitSrc}
            alt={factionData.leaderNameEn}
            referrerPolicy="no-referrer"
            onError={() => setPortraitFailed(true)}
            className="h-full w-full object-cover object-top"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center px-2 text-center text-xs font-semibold text-slate-200">
            {factionData.leaderNameEn}
          </div>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline gap-x-2 text-xs text-slate-300">
          <span className="font-semibold" style={{ color: factionData.primaryAccentHex }}>
            {factionData.leaderNameEn}
          </span>
          <span aria-hidden="true" className="text-slate-500">·</span>
          <span className="truncate text-slate-400">{factionData.leaderRankTh}</span>
        </div>
        <h2 className="mt-0.5 text-base font-bold text-white sm:text-lg">
          {factionData.leaderNameTh}
        </h2>
        <p className="mt-1.5 text-xs leading-relaxed text-slate-200 sm:text-sm">
          “{factionData.leaderBriefingTh}”
        </p>
        <div className="mt-2.5 flex items-center gap-2 border-t border-white/10 pt-2 text-xs text-slate-300">
          <Radio className="h-3.5 w-3.5 shrink-0" style={{ color: factionData.secondaryAccentHex }} />
          <span className="truncate">{radioLineTh}</span>
        </div>
      </div>
    </section>
  );
};

/**
 * ----------------------------------------------------------------------------
 * WBP_LoadingIntelligence — Rotating Faction Intelligence Tips
 * ----------------------------------------------------------------------------
 */
export interface LoadingIntelligenceWidgetProps {
  factionData: UFactionLoadingData;
  tip: LoadingIntelligenceTip;
  artworkCaptionTh: string;
  onNextTip: () => void;
}

export const WBP_LoadingIntelligence: React.FC<LoadingIntelligenceWidgetProps> = ({
  factionData,
  tip,
  artworkCaptionTh,
  onNextTip,
}) => {
  return (
    <section
      aria-label="Faction Tactical Intelligence"
      className="flex flex-col justify-between rounded-lg border border-white/12 bg-[#060c17]/82 p-4 backdrop-blur-md"
    >
      <div>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs text-slate-300">
            <span className="font-semibold" style={{ color: factionData.secondaryAccentHex }}>
              ข้อมูลข่าวกรองยุทธวิธี
            </span>
            <span aria-hidden="true" className="text-slate-500">·</span>
            <span>{tip.categoryTh}</span>
          </div>
          <button
            type="button"
            onClick={onNextTip}
            className="inline-flex shrink-0 items-center gap-1 rounded-md border border-white/15 bg-white/5 px-2.5 py-1 text-xs font-medium text-slate-200 transition-colors hover:bg-white/12 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white whitespace-nowrap"
          >
            <span>เปลี่ยนเคล็ดลับ</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
        <h3 className="mt-1.5 text-sm font-bold text-white sm:text-base">{tip.headlineTh}</h3>
        <p className="mt-1 text-xs leading-relaxed text-slate-300 sm:text-sm">{tip.bodyTh}</p>
      </div>

      <p className="mt-3 border-t border-white/10 pt-2 text-xs text-slate-400">
        {artworkCaptionTh}
      </p>
    </section>
  );
};

/**
 * ----------------------------------------------------------------------------
 * WBP_LoadingProgress — 11-Stage Real Progress, Ready-to-Deploy & Audio Controls
 * ----------------------------------------------------------------------------
 */
export interface LoadingProgressWidgetProps {
  factionData: UFactionLoadingData;
  progress: LoadingProgressSnapshot;
  briefingSecondsRemaining: number;
  briefingPaused: boolean;
  muted: boolean;
  onDeployNow: () => void;
  onToggleBriefingPause: () => void;
  onCycleArtwork: () => void;
  onToggleMute: () => void;
  onCancel: () => void;
}

export const WBP_LoadingProgress: React.FC<LoadingProgressWidgetProps> = ({
  factionData,
  progress,
  briefingSecondsRemaining,
  briefingPaused,
  muted,
  onDeployNow,
  onToggleBriefingPause,
  onCycleArtwork,
  onToggleMute,
  onCancel,
}) => {
  const isReady = progress.readinessValidated && !progress.errorMessage;

  return (
    <footer className="w-full space-y-3 border-t border-white/12 pt-4">
      {/* Stage Status + Primary Action Row */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-300">
            <span className="font-semibold tabular-nums" style={{ color: factionData.primaryAccentHex }}>
              ขั้นตอน {progress.stage}/11
            </span>
            <span aria-hidden="true" className="text-slate-500">·</span>
            <span>{progress.stageTitleEn}</span>
            {progress.readinessReport && progress.readinessValidated && (
              <>
                <span aria-hidden="true" className="text-slate-500">·</span>
                <span className="tabular-nums text-emerald-300">
                  พร้อมรบ ({progress.readinessReport.buildingCount} ฐาน · {progress.readinessReport.unitCount} ยูนิต · {progress.readinessReport.teamCount} ฝ่าย)
                </span>
              </>
            )}
          </div>

          <div className="mt-1 text-sm font-semibold text-white sm:text-base">
            {progress.errorMessage ? (
              <span className="text-rose-400">{progress.errorMessage}</span>
            ) : isReady ? (
              <span>
                ระบบสมรภูมิพร้อมสมบูรณ์แล้ว — เข้าสู่สนามรบได้ทันที หรือรับชมบรรยายยุทธการ ({briefingSecondsRemaining} วินาที)
              </span>
            ) : (
              progress.stageTitleTh
            )}
          </div>
        </div>

        {/* Interactive Controls + Percentage */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onCycleArtwork}
            title="สลับภาพยุทธการอื่นของฝ่ายนี้"
            className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-md border border-white/15 bg-[#08101e]/85 px-3 text-xs font-medium text-slate-200 transition-colors hover:bg-white/12 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white whitespace-nowrap"
          >
            <ImageIcon className="h-4 w-4" />
            <span>สลับภาพฝ่าย</span>
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-md border border-white/15 bg-[#08101e]/85 px-3 text-xs font-medium text-slate-200 transition-colors hover:bg-white/12 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white whitespace-nowrap"
          >
            {muted ? <VolumeX className="h-4 w-4 text-rose-400" /> : <Volume2 className="h-4 w-4" />}
            <span>{muted ? 'เปิดเสียง' : 'ปิดเสียง'}</span>
          </button>

          {isReady && (
            <button
              type="button"
              onClick={onToggleBriefingPause}
              className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-md border border-white/15 bg-[#08101e]/85 px-3 text-xs font-medium text-slate-200 transition-colors hover:bg-white/12 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white whitespace-nowrap tabular-nums"
            >
              {briefingPaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
              <span>{briefingPaused ? 'นับถอยหลังต่อ' : `พักนับถอยหลัง (${briefingSecondsRemaining}s)`}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onCancel}
            className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-md border border-white/15 bg-[#08101e]/85 px-3 text-xs font-medium text-slate-300 transition-colors hover:border-rose-400/50 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white whitespace-nowrap"
          >
            <RotateCcw className="h-4 w-4" />
            <span>ยกเลิก</span>
          </button>

          {isReady && (
            <button
              type="button"
              onClick={onDeployNow}
              className="inline-flex h-10 shrink-0 items-center gap-2 rounded-md px-5 text-sm font-bold text-[#060b14] shadow-lg transition-transform duration-150 hover:brightness-110 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white whitespace-nowrap"
              style={{
                background: `linear-gradient(135deg, ${factionData.primaryAccentHex} 0%, ${factionData.secondaryAccentHex} 100%)`,
              }}
            >
              <span>เข้าสู่สมรภูมิทันที</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          )}

          <div
            className="min-w-[4.5rem] text-right text-3xl font-black tabular-nums sm:text-4xl"
            style={{ color: factionData.secondaryAccentHex }}
          >
            {progress.percent}%
          </div>
        </div>
      </div>

      {/* Main Progress Track */}
      <div
        role="progressbar"
        aria-valuenow={progress.percent}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Match loading progress"
        className="relative h-2.5 w-full overflow-hidden rounded-xs border border-white/15 bg-[#060d19]"
      >
        <div
          className="h-full transition-all duration-200 ease-out"
          style={{
            width: `${progress.percent}%`,
            background: `linear-gradient(90deg, ${factionData.primaryAccentHex} 0%, ${factionData.secondaryAccentHex} 100%)`,
          }}
        />
      </div>

      {/* 11-Stage Compact Milestone Rail */}
      <ol className="grid grid-cols-11 gap-1.5" aria-label="Loading pipeline stages">
        {LOADING_PIPELINE_STAGES.map((stageDef) => {
          const done = progress.completedStages.includes(stageDef.stage);
          const active = progress.stage === stageDef.stage && !done;
          return (
            <li
              key={stageDef.stage}
              title={`${stageDef.stage}. ${stageDef.titleTh}`}
              className="flex flex-col gap-1"
            >
              <div
                className="h-1.5 w-full rounded-xs transition-colors duration-200"
                style={{
                  backgroundColor: done
                    ? factionData.primaryAccentHex
                    : active
                      ? factionData.secondaryAccentHex
                      : 'rgba(255,255,255,0.14)',
                }}
              />
              <div className="hidden items-center justify-between text-[10px] text-slate-400 tabular-nums md:flex">
                <span>{String(stageDef.stage).padStart(2, '0')}</span>
                {done && <Check className="h-2.5 w-2.5" style={{ color: factionData.primaryAccentHex }} />}
              </div>
            </li>
          );
        })}
      </ol>
    </footer>
  );
};

/**
 * ----------------------------------------------------------------------------
 * WBP_LoadingTransition — Smooth Fade-In / Cinematic Fade-Out Curtain
 * ----------------------------------------------------------------------------
 */
export interface LoadingTransitionWidgetProps {
  phase: 'entering' | 'active' | 'exiting';
  accentHex: string;
}

export const WBP_LoadingTransition: React.FC<LoadingTransitionWidgetProps> = ({
  phase,
  accentHex,
}) => {
  const isOpaque = phase === 'entering' || phase === 'exiting';
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 transition-opacity duration-500 ease-out"
      style={{
        opacity: isOpaque ? 1 : 0,
        background: `radial-gradient(circle at 50% 50%, rgba(5,10,18,0.88) 0%, #03060c 78%)`,
        boxShadow: phase === 'exiting' ? `inset 0 0 120px ${accentHex}40` : undefined,
      }}
    />
  );
};
