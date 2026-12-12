import React, { useEffect, useState } from 'react';
import { FactionId } from '../../game/data/factions';
import {
  FactionPresentationTheme,
  VETERAN_LEVELS,
  VeteranLevelSpec,
} from '../../game/data/unitPresentationSystem';
import { AaaUnitAbilitySpec } from '../../game/data/unitProfiles';

/**
 * Reusable precision vector military insignia for each of the four factions.
 */
export const FactionEmblemSvg: React.FC<{
  factionId: FactionId;
  primaryHex: string;
  secondaryHex: string;
  className?: string;
}> = ({ factionId, primaryHex, secondaryHex, className = 'h-7 w-7' }) => {
  if (factionId === FactionId.NovaAlliance) {
    // Human Alliance: Winged hexagonal shield & precision chevron (Blue / Silver)
    return (
      <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
        <polygon
          points="20,3 35,11 35,28 20,37 5,28 5,11"
          stroke={primaryHex}
          strokeWidth="1.8"
          fill="rgba(56,189,248,0.10)"
        />
        <path d="M11 16L20 10L29 16V23L20 30L11 23V16Z" stroke={secondaryHex} strokeWidth="1.4" />
        <path d="M20 13L25 22H15L20 13Z" fill={primaryHex} />
        <line x1="20" y1="24" x2="20" y2="29" stroke={secondaryHex} strokeWidth="1.8" />
      </svg>
    );
  }
  if (factionId === FactionId.IronLegion) {
    // Neural Empire: Monolithic fortress core & neural tri-blade (Red / Black)
    return (
      <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
        <polygon
          points="8,6 32,6 36,20 32,34 8,34 4,20"
          stroke={primaryHex}
          strokeWidth="1.8"
          fill="rgba(239,68,68,0.12)"
        />
        <rect x="13" y="13" width="14" height="14" stroke={primaryHex} strokeWidth="1.6" />
        <polygon points="20,9 24,20 20,31 16,20" fill={primaryHex} />
        <line x1="9" y1="20" x2="31" y2="20" stroke={secondaryHex} strokeWidth="1.4" />
      </svg>
    );
  }
  if (factionId === FactionId.CrystalSyndicate) {
    // Xenothra: Faceted bio-emerald crystal spire (Green / Emerald)
    return (
      <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
        <polygon
          points="20,3 33,15 27,36 13,36 7,15"
          stroke={primaryHex}
          strokeWidth="1.8"
          fill="rgba(16,185,129,0.12)"
        />
        <polygon points="20,8 27,18 20,32 13,18" stroke={secondaryHex} strokeWidth="1.4" />
        <polygon points="20,12 24,19 20,26 16,19" fill={primaryHex} />
      </svg>
    );
  }
  // Quantum Dynasty: Sovereign orbital ring & diamond singularity (Gold / Purple)
  return (
    <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
      <circle cx="20" cy="20" r="15" stroke={primaryHex} strokeWidth="1.6" fill="rgba(168,85,247,0.12)" />
      <ellipse
        cx="20"
        cy="20"
        rx="14"
        ry="6"
        transform="rotate(-28 20 20)"
        stroke={secondaryHex}
        strokeWidth="1.4"
      />
      <polygon points="20,9 26,20 20,31 14,20" fill={primaryHex} />
      <circle cx="20" cy="20" r="2.5" fill="#0D0816" />
    </svg>
  );
};

/**
 * Reusable faction-styled dark metallic frame with precision tactical corner ticks.
 */
export const FactionSurfacePanel: React.FC<{
  theme: FactionPresentationTheme;
  className?: string;
  children: React.ReactNode;
}> = ({ theme, className = '', children }) => {
  return (
    <div
      className={`relative border ${className}`}
      style={{
        backgroundColor: theme.surfaceElevatedHex,
        borderColor: theme.borderHex,
        boxShadow: `inset 0 1px 0 rgba(255,255,255,0.06)`,
      }}
    >
      {/* Precision corner reticles */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 h-2.5 w-2.5 border-t-2 border-l-2"
        style={{ borderColor: theme.emissiveHex }}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-0 h-2.5 w-2.5 border-t-2 border-r-2"
        style={{ borderColor: theme.emissiveHex }}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 h-2.5 w-2.5 border-b-2 border-l-2"
        style={{ borderColor: theme.emissiveHex }}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-0 bottom-0 h-2.5 w-2.5 border-r-2 border-b-2"
        style={{ borderColor: theme.emissiveHex }}
      />
      {children}
    </div>
  );
};

/**
 * Metallic combat telemetry bar with smooth width interpolation, upgrade delta preview, and hover detail.
 */
export const MetallicTelemetryBar: React.FC<{
  label: string;
  baseValue: number;
  upgradedValue: number;
  maxValue: number;
  unitSuffix?: string;
  barColor: string;
  deltaColor?: string;
  tooltipDetail?: string;
}> = ({
  label,
  baseValue,
  upgradedValue,
  maxValue,
  unitSuffix = '',
  barColor,
  deltaColor = '#34D399',
  tooltipDetail,
}) => {
  const [hovered, setHovered] = useState(false);
  const delta = Number((upgradedValue - baseValue).toFixed(1));
  const basePct = Math.min(100, Math.max(3, (baseValue / maxValue) * 100));
  const upgradedPct = Math.min(100, Math.max(basePct, (upgradedValue / maxValue) * 100));

  return (
    <div
      className="group relative py-1"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="mb-1 flex items-baseline justify-between gap-2 text-xs">
        <span className="font-medium text-slate-200">{label}</span>
        <div className="flex items-baseline gap-1.5 font-mono tabular-nums">
          <span className="font-bold text-white">
            {upgradedValue.toLocaleString()}
            {unitSuffix}
          </span>
          {delta > 0 && (
            <span className="text-[11px] font-bold" style={{ color: deltaColor }}>
              (+{delta.toLocaleString()}
              {unitSuffix})
            </span>
          )}
        </div>
      </div>

      {/* Segmented metallic track */}
      <div className="relative h-2 w-full overflow-hidden bg-slate-950/90 ring-1 ring-white/10">
        {/* Upgraded projection layer */}
        {delta > 0 && (
          <div
            className="absolute inset-y-0 left-0 transition-[width] duration-300 ease-out"
            style={{
              width: `${upgradedPct}%`,
              backgroundColor: deltaColor,
              opacity: 0.78,
            }}
          />
        )}
        {/* Base stat bar */}
        <div
          className="absolute inset-y-0 left-0 transition-[width] duration-300 ease-out"
          style={{
            width: `${basePct}%`,
            background: `linear-gradient(90deg, ${barColor}B8 0%, ${barColor} 100%)`,
          }}
        />
        {/* Precision tick marks */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              'repeating-linear-gradient(90deg, transparent 0px, transparent 19%, rgba(5,10,18,0.55) 19%, rgba(5,10,18,0.55) 20%)',
          }}
        />
      </div>

      {hovered && tooltipDetail && (
        <div className="mt-1 text-[11px] text-slate-400">
          {tooltipDetail} · พื้นฐาน {baseValue.toLocaleString()}
          {unitSuffix}
          {delta > 0 ? ` → หลังอัปเกรด ${upgradedValue.toLocaleString()}${unitSuffix}` : ''}
        </div>
      )}
    </div>
  );
};

/**
 * Interactive Ability Slot with real-time clickable cooldown sweep indicator & mouse hover info.
 */
export const AbilityCooldownTile: React.FC<{
  ability: AaaUnitAbilitySpec;
  kind: 'active' | 'passive';
  theme: FactionPresentationTheme;
  onTriggerPreview?: (ability: AaaUnitAbilitySpec) => void;
}> = ({ ability, kind, theme, onTriggerPreview }) => {
  const totalCd = Math.max(4, Math.min(18, ability.cooldownSec ?? 8));
  const [remaining, setRemaining] = useState(0);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    if (remaining <= 0) return;
    const startedAt = performance.now();
    const startVal = remaining;
    let rafId = 0;

    const tick = (now: number) => {
      const next = Math.max(0, startVal - (now - startedAt) / 1000);
      setRemaining(next);
      if (next > 0) {
        rafId = window.requestAnimationFrame(tick);
      }
    };
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [remaining > 0]); // eslint-disable-line react-hooks/exhaustive-deps

  const isCoolingDown = remaining > 0.05;
  const pct = isCoolingDown ? remaining / totalCd : 0;
  const radius = 16;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - pct);

  const handleActivate = () => {
    if (kind !== 'active' || isCoolingDown) return;
    setRemaining(totalCd);
    onTriggerPreview?.(ability);
  };

  return (
    <button
      type="button"
      onClick={handleActivate}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`group flex w-full items-start gap-3 border p-3 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 ${
        kind === 'active' ? 'cursor-pointer' : 'cursor-default'
      }`}
      style={{
        backgroundColor: hovered ? 'rgba(255,255,255,0.04)' : 'rgba(5,10,18,0.58)',
        borderColor: hovered ? theme.emissiveHex : 'rgba(255,255,255,0.10)',
      }}
    >
      {/* Radial Cooldown Ring Gauge */}
      <div className="relative flex h-11 w-11 shrink-0 items-center justify-center bg-slate-950 ring-1 ring-white/15">
        <svg viewBox="0 0 40 40" className="h-10 w-10 -rotate-90" aria-hidden="true">
          <circle cx="20" cy="20" r={radius} stroke="rgba(255,255,255,0.12)" strokeWidth="2.5" fill="none" />
          <circle
            cx="20"
            cy="20"
            r={radius}
            stroke={kind === 'active' ? theme.emissiveHex : theme.secondaryHex}
            strokeWidth="2.5"
            fill="none"
            strokeDasharray={circumference}
            strokeDashoffset={isCoolingDown ? dashOffset : 0}
            opacity={isCoolingDown ? 1 : 0.45}
          />
        </svg>
        <span
          className="absolute font-mono text-[10px] font-bold tabular-nums"
          style={{ color: isCoolingDown ? '#FCD34D' : theme.emissiveHex }}
        >
          {isCoolingDown ? `${Math.ceil(remaining)}วิ` : kind === 'active' ? 'กดใช้' : 'ติดตัว'}
        </span>
      </div>

      {/* Ability Copy & Metadata */}
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <span className="text-sm font-bold text-white">{ability.nameTh}</span>
          <span className="font-mono text-[11px] text-slate-400 tabular-nums">
            {kind === 'active'
              ? isCoolingDown
                ? `กำลังคูลดาวน์ ${remaining.toFixed(1)} วินาที`
                : `คูลดาวน์ ${ability.cooldownSec ?? totalCd} วินาที`
              : ability.triggerTh ?? 'ทำงานตลอดเวลา'}
          </span>
        </div>
        <div className="mt-0.5 text-[11px] font-medium text-slate-400">{ability.nameEn}</div>
        <p className="mt-1 text-xs leading-relaxed text-slate-200">{ability.descriptionTh}</p>
        {kind === 'active' && (
          <div className="mt-1.5 text-[11px] font-medium" style={{ color: theme.emissiveHex }}>
            {isCoolingDown ? 'กำลังนับเวลาคูลดาวน์จำลอง' : 'คลิกเพื่อทดสอบคูลดาวน์สกิล'}
          </div>
        )}
      </div>
    </button>
  );
};

/**
 * Interactive Unit Level & Experience progression control (Lv.1 Standard -> Lv.4 Heroic).
 */
export const VeteranLevelPanel: React.FC<{
  level: 1 | 2 | 3 | 4;
  onSelectLevel: (lv: 1 | 2 | 3 | 4) => void;
  theme: FactionPresentationTheme;
}> = ({ level, onSelectLevel, theme }) => {
  const activeSpec: VeteranLevelSpec = VETERAN_LEVELS[level - 1] ?? VETERAN_LEVELS[0];
  const xpPct = Math.round((activeSpec.xpCurrent / activeSpec.xpNext) * 100);

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-xs font-semibold text-slate-200">
          <span>{activeSpec.rankTh}</span>
        </div>
        <div className="font-mono text-xs text-slate-300 tabular-nums">
          ค่าประสบการณ์ {activeSpec.xpCurrent.toLocaleString()} / {activeSpec.xpNext.toLocaleString()}
        </div>
      </div>

      {/* XP Bar */}
      <div className="h-1.5 w-full overflow-hidden bg-slate-950 ring-1 ring-white/10">
        <div
          className="h-full transition-[width] duration-300 ease-out"
          style={{
            width: `${xpPct}%`,
            background: `linear-gradient(90deg, ${theme.secondaryHex}, ${theme.emissiveHex})`,
          }}
        />
      </div>

      {/* Interactive Level Selector */}
      <div className="grid grid-cols-4 gap-1.5">
        {VETERAN_LEVELS.map((spec) => {
          const active = spec.level === level;
          return (
            <button
              key={spec.level}
              type="button"
              onClick={() => onSelectLevel(spec.level)}
              className="cursor-pointer whitespace-nowrap border px-2 py-1.5 font-mono text-xs font-bold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2"
              style={{
                backgroundColor: active ? `${theme.emissiveHex}24` : 'rgba(5,10,18,0.65)',
                borderColor: active ? theme.emissiveHex : 'rgba(255,255,255,0.12)',
                color: active ? '#FFFFFF' : '#94A3B8',
              }}
            >
              ระดับ {spec.level}
            </button>
          );
        })}
      </div>
    </div>
  );
};
