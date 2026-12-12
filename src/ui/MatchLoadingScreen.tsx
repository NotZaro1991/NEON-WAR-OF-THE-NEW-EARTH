import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { SoundEngine } from '../game/audio/SoundEngine';
import { BIOMES } from '../game/data/biomes';
import { getCampaignMission } from '../game/data/campaignMissions';
import { TEAM_PALETTE } from '../game/data/mapPresets';
import {
  type ActiveLoadingSession,
  type LoadingIntelligenceTip,
  type LoadingPipelineHooks,
  type LoadingProgressSnapshot,
  type ULoadingArtworkData,
  ULoadingAudioManager,
  loadingScreenSubsystem,
  UE5_LOADING_ARCHITECTURE_SPEC,
} from '../game/loading/CinematicLoadingSystem';
import { GameModeId, MatchConfig } from '../game/simulation/types';
import {
  WBP_CommanderProfile,
  WBP_FactionIdentity,
  WBP_LoadingIntelligence,
  WBP_LoadingProgress,
  WBP_LoadingTransition,
} from './loading/CinematicLoadingWidgets';

export interface MatchLoadingScreenProps {
  config: MatchConfig;
  currentTrackTitle: string;
  sound?: SoundEngine | null;
  muted?: boolean;
  masterVolume?: number;
  pipelineHooks?: LoadingPipelineHooks;
  /** Target optional cinematic briefing duration (40–60s; defaults to 45s). Player can deploy immediately once Stage 10 validates readiness. */
  briefingDurationSeconds?: number;
  onToggleMute?: () => void;
  onCancel?: () => void;
  onComplete: () => void;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  color: string;
}

/**
 * ----------------------------------------------------------------------------
 * WBP_CinematicLoadingScreen (exported also as MatchLoadingScreen)
 * ----------------------------------------------------------------------------
 * Full-screen 16:9 / ultrawide cinematic dynamic loading screen:
 * - Strictly selects from the player's chosen faction's 4 original artworks
 * - Never crosses faction boundaries or duplicates within the same session
 * - Executes the genuine 11-stage asynchronous loading pipeline without
 *   blocking the main thread or faking readiness
 * - Provides Ken Burns camera drift, subtle cursor parallax, volumetric glow,
 *   lightweight faction canvas particles, faction radio/ambience/voice audio,
 *   missing-image fallback recovery, cancellation, and full resource cleanup
 */
export const WBP_CinematicLoadingScreen: React.FC<MatchLoadingScreenProps> = ({
  config,
  currentTrackTitle,
  sound = null,
  muted = false,
  masterVolume = 0.85,
  pipelineHooks,
  briefingDurationSeconds = UE5_LOADING_ARCHITECTURE_SPEC.targetCinematicDurationSeconds.defaultBriefing,
  onToggleMute,
  onCancel,
  onComplete,
}) => {
  const clampedBriefingSec = Math.max(40, Math.min(60, Math.round(briefingDurationSeconds)));

  // Singleton-guarded session creation (prevents duplicate loading screen instances)
  const sessionRef = useRef<ActiveLoadingSession | null>(null);
  if (!sessionRef.current) {
    // Ensure any stale session is ended before opening a fresh match session
    if (loadingScreenSubsystem.isActive()) {
      loadingScreenSubsystem.endSession();
    }
    sessionRef.current = loadingScreenSubsystem.beginSession(config.playerFactionId, config).session;
  }
  const session = sessionRef.current;
  const factionData = session.factionData;

  const [activeArtwork, setActiveArtwork] = useState<ULoadingArtworkData>(session.initialArtwork);
  const [artworkLoaded, setArtworkLoaded] = useState(false);
  const [useGradientFallback, setUseGradientFallback] = useState(false);
  const failedArtworkIdsRef = useRef<Set<string>>(new Set());

  const [activeTip, setActiveTip] = useState<LoadingIntelligenceTip>(session.initialTip);
  const [radioIdx, setRadioIdx] = useState(0);
  const [progress, setProgress] = useState<LoadingProgressSnapshot>(() =>
    session.progressSubsystem.getSnapshot(),
  );
  const [transitionPhase, setTransitionPhase] = useState<'entering' | 'active' | 'exiting'>('entering');
  const [briefingRemaining, setBriefingRemaining] = useState<number>(clampedBriefingSec);
  const [briefingPaused, setBriefingPaused] = useState(false);
  const [kenBurnsActive, setKenBurnsActive] = useState(false);
  const [parallaxOffset, setParallaxOffset] = useState({ x: 0, y: 0 });
  const [localMuted, setLocalMuted] = useState(muted);

  const effectiveMuted = onToggleMute ? muted : localMuted;

  const audioManagerRef = useRef<ULoadingAudioManager | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const exitingRef = useRef(false);
  const exitTimerRef = useRef<number | null>(null);

  const biome = BIOMES[config.biomeId];
  const mission = getCampaignMission(config.campaignMissionId);
  const rawColorIdx = config.playerTeamColorIndex ?? 0;
  const playerColor =
    TEAM_PALETTE[((rawColorIdx % TEAM_PALETTE.length) + TEAM_PALETTE.length) % TEAM_PALETTE.length];

  const modeLabelTh = useMemo(() => {
    if (mission) return `แคมเปญ ${mission.code}`;
    if (config.gameMode === GameModeId.Skirmish) return 'สมรภูมิอิสระ';
    return 'ห้องยุทธการ';
  }, [config.gameMode, mission]);

  const theaterTitleTh = mission ? mission.titleTh : `สมรภูมิ ${biome.nameTh}`;

  const allianceSummaryTh = useMemo(() => {
    const alliances = config.teamAlliances;
    if (!alliances || alliances.length < 2) return 'อิสระทุกฝ่าย';
    const playerGroup = alliances[0];
    const allyCount = alliances.slice(1, config.teamCount).filter((g) => g === playerGroup).length;
    if (allyCount > 0) {
      return `พันธมิตรกลุ่ม ${playerGroup} (ร่วมรบ +${allyCount})`;
    }
    return `กลุ่มพันธมิตร ${playerGroup}`;
  }, [config.teamAlliances, config.teamCount]);

  // Trigger smooth fade-in and Ken Burns drift after initial frame
  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      setTransitionPhase('active');
      setKenBurnsActive(true);
    });
    return () => window.cancelAnimationFrame(raf);
  }, []);

  // Re-trigger subtle Ken Burns motion when artwork cycles within session
  useEffect(() => {
    setKenBurnsActive(false);
    const id = window.setTimeout(() => setKenBurnsActive(true), 40);
    return () => window.clearTimeout(id);
  }, [activeArtwork.artworkId]);

  // Faction-specific loading audio manager with full disposal on unmount
  useEffect(() => {
    const manager = new ULoadingAudioManager();
    audioManagerRef.current = manager;
    manager.start(factionData.factionId, sound, {
      muted: effectiveMuted,
      masterVolume,
      enableVoiceBriefing: true,
    });
    return () => {
      manager.dispose();
      audioManagerRef.current = null;
    };
    // Start once per loading session mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [factionData.factionId, sound]);

  // Keep live audio volume/mute synchronized with user controls
  useEffect(() => {
    audioManagerRef.current?.setVolumeAndMute(effectiveMuted, masterVolume);
  }, [effectiveMuted, masterVolume]);

  // Execute the real 11-stage asynchronous loading pipeline (Stages 1..10)
  useEffect(() => {
    let alive = true;
    const unsub = session.progressSubsystem.subscribe((snap) => {
      if (alive) setProgress(snap);
    });

    const preloadActiveImage = (): Promise<void> =>
      new Promise((resolve) => {
        if (typeof Image === 'undefined') {
          resolve();
          return;
        }
        const img = new Image();
        img.referrerPolicy = 'no-referrer';
        const done = () => resolve();
        img.onload = done;
        img.onerror = done;
        img.src = session.initialArtwork.src;
        // Safety cap so slow network never stalls Stage 3 indefinitely
        window.setTimeout(done, 1800);
      });

    void session.progressSubsystem.executeStagesOneThroughTen(
      {
        ...pipelineHooks,
        onPreloadArtwork: async () => {
          await preloadActiveImage();
          await pipelineHooks?.onPreloadArtwork?.();
        },
      },
      75,
    );

    return () => {
      alive = false;
      unsub();
      if (exitTimerRef.current !== null) {
        window.clearTimeout(exitTimerRef.current);
        exitTimerRef.current = null;
      }
      loadingScreenSubsystem.endSession(session.sessionId);
    };
    // Run pipeline once for this session instance
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session]);

  // Rotate tactical intelligence tips & military radio chatter every 9 seconds
  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveTip(loadingScreenSubsystem.tipManager.getNextTip(factionData.factionId, session.sessionId));
      setRadioIdx((prev) => (prev + 1) % factionData.radioChatterLinesTh.length);
    }, 9000);
    return () => window.clearInterval(timer);
  }, [factionData.factionId, factionData.radioChatterLinesTh.length, session.sessionId]);

  // Rotate non-duplicate faction artwork every 15 seconds if player stays in briefing
  useEffect(() => {
    const timer = window.setInterval(() => {
      const next = loadingScreenSubsystem.cycleArtworkWithinSession(session.sessionId);
      if (next && !failedArtworkIdsRef.current.has(next.artworkId)) {
        setActiveArtwork(next);
        setUseGradientFallback(false);
      }
    }, 15000);
    return () => window.clearInterval(timer);
  }, [session.sessionId]);

  // Cinematic Stage 11 transition into live RTS gameplay
  const triggerEnterGameplay = useCallback(() => {
    if (exitingRef.current) return;
    if (!session.progressSubsystem.completeStageEleven()) return;
    exitingRef.current = true;
    audioManagerRef.current?.playTransitionChime(sound);
    setTransitionPhase('exiting');
    exitTimerRef.current = window.setTimeout(() => {
      audioManagerRef.current?.dispose();
      loadingScreenSubsystem.endSession(session.sessionId);
      onComplete();
    }, 460);
  }, [onComplete, session, sound]);

  // Optional 40–60s cinematic briefing countdown once Stage 10 readiness is validated
  useEffect(() => {
    if (!progress.readinessValidated || progress.errorMessage || briefingPaused || exitingRef.current) {
      return;
    }
    const timer = window.setInterval(() => {
      setBriefingRemaining((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          triggerEnterGameplay();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [briefingPaused, progress.errorMessage, progress.readinessValidated, triggerEnterGameplay]);

  // Lightweight atmospheric faction particle canvas with strict cleanup
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
    };
    resize();
    window.addEventListener('resize', resize);

    const colors = factionData.particleColors;
    const count = 42;
    const particles: Particle[] = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.45,
      vy:
        factionData.particleKind === 'embers' || factionData.particleKind === 'void_sparks'
          ? -(0.28 + Math.random() * 0.72)
          : (Math.random() - 0.5) * 0.4,
      size: 1.4 + Math.random() * 2.6,
      alpha: 0.2 + Math.random() * 0.55,
      color: colors[Math.floor(Math.random() * colors.length)],
    }));

    const renderFrame = () => {
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y < -10) {
          p.y = height + 10;
          p.x = Math.random() * width;
        } else if (p.y > height + 10) {
          p.y = -10;
        }
        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;

        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      rafId = window.requestAnimationFrame(renderFrame);
    };

    rafId = window.requestAnimationFrame(renderFrame);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [factionData.particleColors, factionData.particleKind]);

  // Subtle mouse parallax (compositor transform only)
  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const nx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * -14;
    const ny = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * -10;
    setParallaxOffset({ x: nx, y: ny });
  }, []);

  // Resilient missing-image fallback strictly within the same faction
  const handleArtworkError = useCallback(() => {
    failedArtworkIdsRef.current.add(activeArtwork.artworkId);
    const fallback = loadingScreenSubsystem.artworkManager.resolveFallbackArtwork(
      factionData.factionId,
      failedArtworkIdsRef.current,
    );
    if (fallback) {
      setActiveArtwork(fallback);
    } else {
      setUseGradientFallback(true);
    }
  }, [activeArtwork.artworkId, factionData.factionId]);

  const handleCycleArtwork = useCallback(() => {
    const next = loadingScreenSubsystem.cycleArtworkWithinSession(session.sessionId);
    if (next && !failedArtworkIdsRef.current.has(next.artworkId)) {
      setActiveArtwork(next);
      setUseGradientFallback(false);
    }
  }, [session.sessionId]);

  const handleNextTip = useCallback(() => {
    setActiveTip(loadingScreenSubsystem.tipManager.getNextTip(factionData.factionId, session.sessionId));
  }, [factionData.factionId, session.sessionId]);

  const handleToggleMuteClick = useCallback(() => {
    if (onToggleMute) {
      onToggleMute();
    } else {
      setLocalMuted((v) => !v);
    }
  }, [onToggleMute]);

  const handleCancelClick = useCallback(() => {
    if (exitingRef.current) return;
    exitingRef.current = true;
    audioManagerRef.current?.dispose();
    loadingScreenSubsystem.cancelSession(session.sessionId);
    if (onCancel) {
      onCancel();
    } else {
      onComplete();
    }
  }, [onCancel, onComplete, session.sessionId]);

  const kb = kenBurnsActive ? activeArtwork.kenBurnsEnd : activeArtwork.kenBurnsStart;

  return (
    <div
      onMouseMove={handleMouseMove}
      className="relative flex h-[100dvh] w-screen flex-col justify-between overflow-hidden bg-[#040811] text-slate-100 select-none"
      style={{ background: factionData.fallbackGradient }}
    >
      {/* Full-Bleed Faction Loading Artwork with Ken Burns & Parallax */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {!useGradientFallback && (
          <img
            key={activeArtwork.artworkId}
            src={activeArtwork.src}
            alt={`${factionData.factionCode} — ${activeArtwork.titleEn}`}
            referrerPolicy="no-referrer"
            onLoad={() => setArtworkLoaded(true)}
            onError={handleArtworkError}
            className="h-full w-full object-cover will-change-transform motion-reduce:transition-none"
            style={{
              objectPosition: activeArtwork.objectPosition,
              opacity: artworkLoaded ? 1 : 0.85,
              transform: `translate3d(${parallaxOffset.x}px, ${parallaxOffset.y}px, 0) scale(${kb.scale}) translate(${kb.xPct}%, ${kb.yPct}%)`,
              transition: 'transform 16s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.6s ease',
            }}
          />
        )}

        {/* Volumetric Lighting Overlay & Measured Scrim for >= 4.5:1 Text Contrast */}
        <div
          className="absolute inset-0"
          style={{
            background: `radial-gradient(circle at 75% 25%, ${factionData.atmosphericGlowRgba} 0%, transparent 55%)`,
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#040811]/82 via-[#040811]/22 to-[#040811]/95" />
      </div>

      {/* Lightweight Faction Atmospheric Particle Canvas */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 h-full w-full"
      />

      {/* Responsive Ultrawide & 16:9 Safe UI Container */}
      <div className="relative z-20 mx-auto flex h-full w-full max-w-[1600px] flex-col justify-between px-5 py-5 sm:px-8 sm:py-6 lg:px-12 lg:py-8">
        {/* WBP_FactionIdentity */}
        <WBP_FactionIdentity
          factionData={factionData}
          artwork={activeArtwork}
          theaterTitleTh={theaterTitleTh}
          modeLabelTh={modeLabelTh}
          teamCount={config.teamCount}
          allianceSummaryTh={allianceSummaryTh}
          playerColorHex={playerColor.hex}
          playerColorNameTh={playerColor.colorNameTh}
          currentTrackTitle={currentTrackTitle}
        />

        {/* Lower-Mid Focal Balance: Keep Center Artwork Unobstructed while Grounding Commander & Intel */}
        <div className="mt-auto space-y-4">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-stretch">
            <div className="lg:col-span-7">
              <WBP_CommanderProfile
                factionData={factionData}
                radioLineTh={factionData.radioChatterLinesTh[radioIdx] ?? factionData.radioChatterLinesTh[0]}
              />
            </div>
            <div className="lg:col-span-5">
              <WBP_LoadingIntelligence
                factionData={factionData}
                tip={activeTip}
                artworkCaptionTh={activeArtwork.sceneCaptionTh}
                onNextTip={handleNextTip}
              />
            </div>
          </div>

          {/* WBP_LoadingProgress */}
          <WBP_LoadingProgress
            factionData={factionData}
            progress={progress}
            briefingSecondsRemaining={briefingRemaining}
            briefingPaused={briefingPaused}
            muted={effectiveMuted}
            onDeployNow={triggerEnterGameplay}
            onToggleBriefingPause={() => setBriefingPaused((p) => !p)}
            onCycleArtwork={handleCycleArtwork}
            onToggleMute={handleToggleMuteClick}
            onCancel={handleCancelClick}
          />
        </div>
      </div>

      {/* WBP_LoadingTransition */}
      <WBP_LoadingTransition phase={transitionPhase} accentHex={factionData.primaryAccentHex} />
    </div>
  );
};

export const MatchLoadingScreen = WBP_CinematicLoadingScreen;
