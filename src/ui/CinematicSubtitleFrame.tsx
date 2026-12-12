import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Radio } from 'lucide-react';
import { FactionId } from '../game/data/factions';
import { GameSettings } from '../game/data/gameSettings';
import { UnitClassId } from '../game/data/unitTemplates';
import { UnitPortrait25DStage } from './UnitPortrait25DStage';

export interface ActiveSubtitleTransmission {
  id: number;
  speaker: string;
  speakerEn?: string;
  line: string;
  lineEn?: string;
  factionId: FactionId;
  unitClassId?: UnitClassId;
  expiresAt: number;
}

interface CinematicSubtitleFrameProps {
  transmission: ActiveSubtitleTransmission | null;
  settings: GameSettings;
}

interface FactionFrameTheme {
  labelTh: string;
  labelEn: string;
  accentHex: string;
  borderHex: string;
  glowShadow: string;
  badgeBg: string;
  textAccent: string;
  barColor: string;
}

const FACTION_DIALOGUE_THEMES: Record<FactionId, FactionFrameTheme> = {
  [FactionId.NovaAlliance]: {
    labelTh: 'ช่องสัญญาณ NEO CORPS',
    labelEn: 'NEO CORPS COMMS',
    accentHex: '#38bdf8',
    borderHex: 'rgba(56, 189, 248, 0.72)',
    glowShadow: '0 0 26px rgba(14, 165, 233, 0.34), inset 0 0 18px rgba(56, 189, 248, 0.14)',
    badgeBg: 'rgba(14, 116, 144, 0.38)',
    textAccent: '#7dd3fc',
    barColor: '#38bdf8',
  },
  [FactionId.IronLegion]: {
    labelTh: 'ช่องสัญญาณ IRON REIGN',
    labelEn: 'IRON REIGN TACTICAL NET',
    accentHex: '#f87171',
    borderHex: 'rgba(248, 113, 113, 0.75)',
    glowShadow: '0 0 26px rgba(239, 68, 68, 0.34), inset 0 0 18px rgba(248, 113, 113, 0.14)',
    badgeBg: 'rgba(153, 27, 27, 0.42)',
    textAccent: '#fca5a5',
    barColor: '#ef4444',
  },
  [FactionId.PhantomOrder]: {
    labelTh: 'ช่องสัญญาณ VOID SYNDICATE',
    labelEn: 'VOID SYNDICATE SHADOW LINK',
    accentHex: '#c084fc',
    borderHex: 'rgba(192, 132, 252, 0.75)',
    glowShadow: '0 0 26px rgba(168, 85, 247, 0.34), inset 0 0 18px rgba(192, 132, 252, 0.14)',
    badgeBg: 'rgba(107, 33, 168, 0.42)',
    textAccent: '#e9d5ff',
    barColor: '#c084fc',
  },
  [FactionId.CrystalSyndicate]: {
    labelTh: 'ช่องสัญญาณ TITAN FEDERATION',
    labelEn: 'TITAN FEDERATION COMMAND',
    accentHex: '#34d399',
    borderHex: 'rgba(52, 211, 153, 0.75)',
    glowShadow: '0 0 26px rgba(16, 185, 129, 0.34), inset 0 0 18px rgba(52, 211, 153, 0.14)',
    badgeBg: 'rgba(6, 95, 70, 0.45)',
    textAccent: '#a7f3d0',
    barColor: '#34d399',
  },
};

const WAVE_BAR_SEEDS = [0.38, 0.82, 0.55, 0.96, 0.44, 0.76, 0.62, 0.9, 0.48, 0.7];

export const CinematicSubtitleFrame: React.FC<CinematicSubtitleFrameProps> = ({
  transmission,
  settings,
}) => {
  const [typedCount, setTypedCount] = useState(0);
  const [visible, setVisible] = useState(false);

  const isEn = settings.subtitleLanguage === 'en';
  const fullLine = transmission
    ? isEn && transmission.lineEn
      ? transmission.lineEn
      : transmission.line
    : '';

  // Smooth typewriter reveal synchronized to each new voice transmission
  useEffect(() => {
    if (!transmission) {
      setVisible(false);
      return;
    }
    setVisible(true);
    setTypedCount(0);
    const total = fullLine.length;
    if (total === 0) return;

    const stepMs = Math.max(14, Math.min(34, Math.floor(900 / Math.max(12, total))));
    let current = 0;
    const timer = window.setInterval(() => {
      current += 2;
      if (current >= total) {
        setTypedCount(total);
        window.clearInterval(timer);
      } else {
        setTypedCount(current);
      }
    }, stepMs);

    return () => window.clearInterval(timer);
  }, [transmission?.id, fullLine]);

  const isActive = Boolean(settings.showSubtitles && transmission);
  const theme = transmission
    ? FACTION_DIALOGUE_THEMES[transmission.factionId] ?? FACTION_DIALOGUE_THEMES[FactionId.NovaAlliance]
    : FACTION_DIALOGUE_THEMES[FactionId.NovaAlliance];
  const bgOpacity = Math.max(0.45, Math.min(0.95, settings.subtitleBgOpacity ?? 0.84));
  const fontSizeClass =
    settings.subtitleFontSize === 'sm'
      ? 'text-xs sm:text-sm'
      : settings.subtitleFontSize === 'lg'
        ? 'text-base sm:text-lg'
        : 'text-sm sm:text-base';
  const lineLeadingClass =
    settings.subtitleLineSpacing === 'relaxed' ? 'leading-relaxed' : 'leading-snug';
  const speakerLabel = transmission
    ? isEn && transmission.speakerEn
      ? transmission.speakerEn
      : transmission.speaker
    : '';

  return (
    <AnimatePresence>
      {isActive && transmission && (
        <motion.div
          key={transmission.id}
          initial={{ opacity: 0, y: 12, scale: 0.985 }}
          animate={{ opacity: visible ? 1 : 0, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 8, scale: 0.985 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="pointer-events-none fixed bottom-[118px] left-1/2 z-40 w-[min(92vw,560px)] -translate-x-1/2 lg:bottom-[260px] xl:w-[min(92vw,620px)]"
          role="status"
          aria-live="polite"
        >
          <div
            className="relative overflow-hidden rounded-sm px-4 py-2.5 sm:px-5 sm:py-3"
        style={{
          backgroundColor: `rgba(5, 11, 22, ${bgOpacity})`,
          border: `1px solid ${theme.borderHex}`,
          boxShadow: theme.glowShadow,
        }}
      >
        {/* Corner tactical brackets */}
        <span
          className="pointer-events-none absolute top-0 left-0 h-3 w-3 border-t-2 border-l-2"
          style={{ borderColor: theme.accentHex }}
        />
        <span
          className="pointer-events-none absolute top-0 right-0 h-3 w-3 border-t-2 border-r-2"
          style={{ borderColor: theme.accentHex }}
        />
        <span
          className="pointer-events-none absolute bottom-0 left-0 h-3 w-3 border-b-2 border-l-2"
          style={{ borderColor: theme.accentHex }}
        />
        <span
          className="pointer-events-none absolute right-0 bottom-0 h-3 w-3 border-r-2 border-b-2"
          style={{ borderColor: theme.accentHex }}
        />

        {/* Subtle horizontal holographic scan gradient */}
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-[1px] opacity-80"
          style={{
            background: `linear-gradient(90deg, transparent, ${theme.accentHex}, transparent)`,
          }}
        />

        <div className="flex items-center gap-3.5">
          {/* Unique 2.5D Unit Portrait Badge */}
          {transmission.unitClassId && (
            <div
              className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xs border sm:h-14 sm:w-14"
              style={{ borderColor: theme.borderHex }}
            >
              <UnitPortrait25DStage
                unitClassId={transmission.unitClassId}
                factionId={transmission.factionId}
                variant="badge"
                interactiveTilt={false}
                className="h-full w-full"
              />
            </div>
          )}

          {/* Speaker Header + Typewriter Subtitle Content */}
          <div className="min-w-0 flex-1">
            <div className="mb-1 flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                <Radio className="h-3.5 w-3.5 shrink-0" style={{ color: theme.accentHex }} />
                <span
                  className="truncate font-display text-xs font-extrabold tracking-wide uppercase sm:text-[13px]"
                  style={{ color: theme.textAccent }}
                >
                  {speakerLabel}
                </span>
                <span
                  className="hidden rounded-xs px-1.5 py-0.5 text-[10px] font-bold tracking-wider uppercase sm:inline-block"
                  style={{
                    backgroundColor: theme.badgeBg,
                    color: theme.textAccent,
                  }}
                >
                  {isEn ? theme.labelEn : theme.labelTh}
                </span>
              </div>

              {/* Animated Voice Waveform Visualizer */}
              <div className="flex h-4 shrink-0 items-end gap-[2px]" aria-hidden="true">
                {WAVE_BAR_SEEDS.map((seed, idx) => (
                  <span
                    key={idx}
                    className="w-[2.5px] rounded-xs transition-all duration-150"
                    style={{
                      height: `${Math.max(25, Math.round(seed * 100))}%`,
                      backgroundColor: theme.barColor,
                      opacity: typedCount < fullLine.length ? 0.92 : 0.45,
                      transform:
                        typedCount < fullLine.length
                          ? `scaleY(${0.45 + (((typedCount + idx * 3) % 7) / 7) * 0.75})`
                          : 'scaleY(0.35)',
                      transformOrigin: 'bottom',
                    }}
                  />
                ))}
              </div>
            </div>

            <p
              className={`font-semibold text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.85)] ${fontSizeClass} ${lineLeadingClass}`}
            >
              {fullLine.slice(0, typedCount)}
              {typedCount < fullLine.length && (
                <span
                  className="ml-0.5 inline-block h-3.5 w-1.5 align-middle"
                  style={{ backgroundColor: theme.accentHex }}
                />
              )}
            </p>
          </div>
        </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
