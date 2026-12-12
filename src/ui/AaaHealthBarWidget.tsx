import React, { useEffect, useRef, useState } from 'react';
import { FactionId } from '../game/data/factions';
import {
  FACTION_HEALTH_BAR_MATERIALS,
  HEALTH_BAR_AFFILIATION_COLORS,
  HealthBarAffiliation,
  resolveHealthBarColors,
} from '../game/three/AaaHealthBarSystem';

export interface AaaHealthBarWidgetProps {
  hp: number;
  maxHp: number;
  shield?: number;
  maxShield?: number;
  affiliation: HealthBarAffiliation;
  factionId?: FactionId;
  hpLabel?: string;
  shieldLabel?: string;
  showShieldBar?: boolean;
  showLabels?: boolean;
  size?: 'compact' | 'md' | 'lg';
  className?: string;
}

/**
 * Reusable AAA Futuristic Military HUD Health & Shield Bar Widget.
 * Features:
 *  - Exact affiliation colors: Player #00CFFF, Enemy #FF303F, Ally #39F58A, Neutral #FFD34E
 *  - Faction-customizable metallic chamfer frame with gradient, inner glow & subtle neon bloom
 *  - Smooth animated health/shield depletion catch-up trail + impact damage flash
 *  - Separate Energy Shield Bar above/below the Health Bar
 *  - Health state color transitions: Normal (>=55%), Damaged (25-55%), Critical (<25%)
 *  - Animated <25% Critical Warning hazard strobe & badge
 */
export const AaaHealthBarWidget: React.FC<AaaHealthBarWidgetProps> = ({
  hp,
  maxHp,
  shield = 0,
  maxShield = 0,
  affiliation,
  factionId = FactionId.NovaAlliance,
  hpLabel,
  shieldLabel = 'โล่พลังงาน',
  showShieldBar = true,
  showLabels = true,
  size = 'md',
  className = '',
}) => {
  const safeMaxHp = Math.max(1, maxHp);
  const hpRatio = Math.max(0, Math.min(1, hp / safeMaxHp));
  const hpPct = hpRatio * 100;

  const hasShield = showShieldBar && maxShield > 0;
  const shieldRatio = hasShield ? Math.max(0, Math.min(1, shield / Math.max(1, maxShield))) : 0;
  const shieldPct = shieldRatio * 100;

  const [trailHpPct, setTrailHpPct] = useState(hpPct);
  const [trailShieldPct, setTrailShieldPct] = useState(shieldPct);
  const [damageFlashKey, setDamageFlashKey] = useState(0);
  const prevHpRef = useRef(hpPct);
  const prevShieldRef = useRef(shieldPct);

  // Smooth trailing depletion & impact damage flash whenever HP/Shield drops
  useEffect(() => {
    const prevHp = prevHpRef.current;
    prevHpRef.current = hpPct;

    if (hpPct < prevHp - 0.5) {
      setDamageFlashKey((k) => k + 1);
      const timer = window.setTimeout(() => {
        setTrailHpPct(hpPct);
      }, 140);
      return () => window.clearTimeout(timer);
    } else {
      setTrailHpPct(hpPct);
    }
  }, [hpPct]);

  useEffect(() => {
    const prevSh = prevShieldRef.current;
    prevShieldRef.current = shieldPct;

    if (shieldPct < prevSh - 0.5) {
      const timer = window.setTimeout(() => {
        setTrailShieldPct(shieldPct);
      }, 120);
      return () => window.clearTimeout(timer);
    } else {
      setTrailShieldPct(shieldPct);
    }
  }, [shieldPct]);

  const affSpec = HEALTH_BAR_AFFILIATION_COLORS[affiliation];
  const facSpec =
    FACTION_HEALTH_BAR_MATERIALS[factionId] ??
    FACTION_HEALTH_BAR_MATERIALS[FactionId.NovaAlliance];
  const colorState = resolveHealthBarColors(affiliation, hpRatio);

  const hpBarHeight = size === 'lg' ? 'h-3.5' : size === 'compact' ? 'h-1.5' : 'h-2.5';
  const shieldBarHeight = size === 'lg' ? 'h-2.5' : size === 'compact' ? 'h-1' : 'h-2';

  const resolvedHpLabel =
    hpLabel ??
    (affiliation === 'enemy'
      ? 'พลังชีวิตศัตรู'
      : affiliation === 'ally'
        ? 'พลังชีวิตพันธมิตร'
        : affiliation === 'neutral'
          ? 'พลังชีวิตกลาง'
          : 'พลังชีวิต (HP)');

  return (
    <div className={`nw-hp-scale-responsive space-y-1 ${className}`}>
      {/* Separate Upper Energy Shield Bar */}
      {hasShield && (
        <div>
          {showLabels && size !== 'compact' && (
            <div className="mb-0.5 flex items-center justify-between text-xs">
              <span className="font-bold text-sky-100">{shieldLabel}</span>
              <span className="font-display text-sm font-black text-cyan-200 tabular-nums">
                {Math.ceil(shield)} / {maxShield}
              </span>
            </div>
          )}
          <div
            className={`nw-hp-metallic-shell ${shieldBarHeight} w-full overflow-hidden border p-[1px]`}
            style={{
              borderColor: `${facSpec.shieldHex}88`,
              boxShadow: `0 0 8px ${facSpec.shieldHex}35`,
            }}
          >
            <div className="relative h-full w-full overflow-hidden bg-[#041022]">
              {/* Smooth Shield Depletion Trail */}
              <div
                className="absolute inset-y-0 left-0 bg-cyan-100/80 transition-[width] duration-300 ease-out"
                style={{ width: `${Math.max(shieldPct, trailShieldPct)}%` }}
              />
              {/* Active Plasma Energy Shield Gradient */}
              <div
                className="relative h-full transition-[width] duration-150 ease-out"
                style={{
                  width: `${shieldPct}%`,
                  background: `linear-gradient(90deg, #1d78f2 0%, ${facSpec.shieldHex} 68%, #d6fbff 100%)`,
                  boxShadow: `inset 0 1px 0 rgba(255,255,255,0.55), 0 0 10px ${facSpec.shieldHex}aa`,
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Main AAA Futuristic Metallic Health Bar */}
      <div>
        {showLabels && size !== 'compact' && (
          <div className="mb-0.5 flex items-center justify-between gap-1.5 text-xs">
            <span className="flex items-center gap-1.5 font-bold text-white">
              <span
                className="inline-block h-2.5 w-2.5 rotate-45"
                style={{
                  backgroundColor: colorState.affiliationHex,
                  boxShadow: `0 0 6px ${colorState.affiliationHex}`,
                }}
              />
              {resolvedHpLabel}
              {colorState.isCritical && (
                <span className="rounded-xs border border-rose-400/90 bg-rose-600/45 px-1.5 py-[1px] font-display text-[10px] font-black tracking-wider text-white">
                  วิกฤต!
                </span>
              )}
            </span>
            <span
              className="font-display text-sm font-black tabular-nums"
              style={{
                color: colorState.isCritical ? '#FF6B78' : colorState.affiliationHex,
              }}
            >
              {Math.ceil(hp)} / {maxHp}
            </span>
          </div>
        )}

        <div
          key={damageFlashKey}
          className={`nw-hp-metallic-shell ${hpBarHeight} w-full overflow-hidden border p-[1px] ${
            colorState.isCritical ? 'nw-hp-critical-shell' : ''
          } ${damageFlashKey > 0 ? 'nw-hp-damage-flash' : ''}`}
          style={{
            borderColor: colorState.isCritical
              ? '#FF303F'
              : `${colorState.affiliationHex}bb`,
            boxShadow: `inset 0 1px 0 rgba(255,255,255,0.22), 0 0 11px ${colorState.glowHex}`,
            backgroundColor: facSpec.frameMetalHex,
          }}
        >
          <div
            className="relative h-full w-full overflow-hidden"
            style={{ backgroundColor: affSpec.trackHex }}
          >
            {/* Animated Critical Warning Hazard Stripes inside empty track (<25% HP) */}
            {colorState.isCritical && (
              <div className="nw-hp-critical-stripes pointer-events-none absolute inset-0" />
            )}

            {/* Smooth Animated Health Depletion Ghost Trail */}
            <div
              className="absolute inset-y-0 left-0 transition-[width] duration-300 ease-out"
              style={{
                width: `${Math.max(hpPct, trailHpPct)}%`,
                background: 'linear-gradient(180deg, #fff5dc 0%, #ff9f43 100%)',
              }}
            />

            {/* Primary Luminous Gradient HP Fill with Inner Glow & Laser Tip */}
            <div
              className="relative h-full transition-[width] duration-150 ease-out"
              style={{
                width: `${hpPct}%`,
                background: `linear-gradient(90deg, ${colorState.fillStartHex} 0%, ${colorState.fillEndHex} 100%)`,
                boxShadow: `inset 0 1px 1px rgba(255,255,255,0.62), inset 0 -1px 2px rgba(0,0,0,0.4), 0 0 12px ${colorState.glowHex}`,
              }}
            >
              {hpPct > 1 && hpPct < 99.5 && (
                <div className="pointer-events-none absolute inset-y-0 right-0 w-[3px] bg-white/90 shadow-[0_0_8px_#ffffff]" />
              )}
            </div>

            {/* Tactical Segment Dividers */}
            {size !== 'compact' && (
              <div className="nw-hp-segments pointer-events-none absolute inset-0" />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
