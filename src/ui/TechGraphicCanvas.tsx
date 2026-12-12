import React from 'react';
import {
  TECH_GRAPHIC_SPECS,
  TECH_UPGRADES,
  TechUpgradeId,
} from '../game/data/techUpgrades';

interface TechGraphicCanvasProps {
  techId: TechUpgradeId;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

/**
 * Renders a 100% unique, bespoke sci-fi technical schematic graphic for each
 * of the 29 technologies (Tier 1–4). Zero duplicate artwork across the entire tech tree.
 */
export const TechGraphicCanvas: React.FC<TechGraphicCanvasProps> = ({
  techId,
  className = '',
  size = 'md',
}) => {
  const spec = TECH_GRAPHIC_SPECS[techId];
  const tpl = TECH_UPGRADES[techId];
  const p = spec.primaryHex;
  const s = spec.secondaryHex;
  const bg = spec.bgHex;
  const uid = `tg_${techId}`;

  const renderMotif = () => {
    switch (techId) {
      // === WEAPONS (7) ===
      case TechUpgradeId.OverchargedCapacitors:
        return (
          <g>
            <rect x="24" y="22" width="16" height="44" rx="3" fill="#0d1829" stroke={p} strokeWidth="2.4" />
            <rect x="60" y="22" width="16" height="44" rx="3" fill="#0d1829" stroke={p} strokeWidth="2.4" />
            <line x1="28" y1="30" x2="36" y2="30" stroke={s} strokeWidth="2" />
            <line x1="28" y1="38" x2="36" y2="38" stroke={s} strokeWidth="2" />
            <line x1="28" y1="46" x2="36" y2="46" stroke={s} strokeWidth="2" />
            <line x1="64" y1="30" x2="72" y2="30" stroke={s} strokeWidth="2" />
            <line x1="64" y1="38" x2="72" y2="38" stroke={s} strokeWidth="2" />
            <line x1="64" y1="46" x2="72" y2="46" stroke={s} strokeWidth="2" />
            <path d="M40 34 L48 28 L45 42 L54 36 L50 52 L60 44" fill="none" stroke={s} strokeWidth="2.8" strokeLinejoin="round" />
            <path d="M40 50 L50 45 L52 54 L60 49" fill="none" stroke="#fff" strokeWidth="1.4" opacity="0.85" />
          </g>
        );

      case TechUpgradeId.RailgunAccelerators:
        return (
          <g>
            <rect x="14" y="34" width="66" height="6" fill="#0d1a2d" stroke={p} strokeWidth="2" />
            <rect x="14" y="48" width="66" height="6" fill="#0d1a2d" stroke={p} strokeWidth="2" />
            {[24, 38, 52, 66].map((x) => (
              <rect key={x} x={x} y="28" width="4" height="32" rx="1" fill={s} opacity="0.85" />
            ))}
            <polygon points="48,41 88,44 48,47" fill="#fff" />
            <line x1="20" y1="44" x2="90" y2="44" stroke={s} strokeWidth="2.2" strokeDasharray="4 2" />
          </g>
        );

      case TechUpgradeId.HighExplosiveOrdnance:
        return (
          <g>
            <circle cx="50" cy="46" r="24" fill="none" stroke={p} strokeWidth="1.8" strokeDasharray="5 3" />
            <circle cx="50" cy="46" r="15" fill={p} opacity="0.22" stroke={s} strokeWidth="2" />
            <polygon
              points="50,16 56,34 74,28 62,44 78,54 58,56 64,74 50,60 36,74 42,56 22,54 38,44 26,28 44,34"
              fill={s}
              stroke={p}
              strokeWidth="1.8"
            />
            <circle cx="50" cy="46" r="6" fill="#fff" />
          </g>
        );

      case TechUpgradeId.SmartTargetingMatrix:
        return (
          <g>
            <rect x="24" y="20" width="52" height="48" fill="none" stroke={p} strokeWidth="1.6" strokeDasharray="10 6" />
            <circle cx="50" cy="44" r="18" fill="none" stroke={s} strokeWidth="2.2" />
            <circle cx="50" cy="44" r="7" fill="none" stroke={p} strokeWidth="2" />
            <line x1="50" y1="16" x2="50" y2="72" stroke={s} strokeWidth="1.4" opacity="0.8" />
            <line x1="20" y1="44" x2="80" y2="44" stroke={s} strokeWidth="1.4" opacity="0.8" />
            <circle cx="35" cy="31" r="3" fill={p} />
            <circle cx="67" cy="56" r="3" fill={p} />
            <circle cx="50" cy="44" r="2.6" fill="#fff" />
          </g>
        );

      case TechUpgradeId.PlasmaSuperheating:
        return (
          <g>
            <circle cx="50" cy="44" r="26" fill={p} opacity="0.18" />
            <path d="M50 14 C65 26 74 36 68 54 C63 66 56 72 50 72 C44 72 37 66 32 54 C26 36 35 26 50 14 Z" fill={p} opacity="0.85" stroke={s} strokeWidth="2" />
            <path d="M50 26 C59 35 62 43 58 55 C55 62 52 65 50 65 C48 65 45 62 42 55 C38 43 41 35 50 26 Z" fill={s} />
            <circle cx="50" cy="49" r="7" fill="#fff" />
            <ellipse cx="50" cy="45" rx="30" ry="9" fill="none" stroke="#fff" strokeWidth="1.4" opacity="0.65" transform="rotate(-18 50 45)" />
          </g>
        );

      case TechUpgradeId.HyperVelocitySabot:
        return (
          <g>
            <path d="M84 44 L36 18 M84 44 L36 70" stroke={s} strokeWidth="2" opacity="0.7" />
            <path d="M72 44 L26 24 M72 44 L26 64" stroke={p} strokeWidth="1.6" strokeDasharray="4 3" />
            <polygon points="86,44 62,36 22,39 14,32 18,44 14,56 22,49 62,52" fill={p} stroke="#fff" strokeWidth="1.6" />
            <line x1="24" y1="44" x2="80" y2="44" stroke="#fff" strokeWidth="2.4" />
            <circle cx="84" cy="44" r="4" fill={s} />
          </g>
        );

      case TechUpgradeId.SingularityOverlordProtocol:
        return (
          <g>
            <ellipse cx="50" cy="44" rx="36" ry="13" fill="none" stroke={s} strokeWidth="2.6" transform="rotate(-24 50 44)" />
            <ellipse cx="50" cy="44" rx="32" ry="10" fill="none" stroke={p} strokeWidth="2" transform="rotate(24 50 44)" />
            <circle cx="50" cy="44" r="18" fill="none" stroke={p} strokeWidth="2.5" strokeDasharray="6 3" />
            <circle cx="50" cy="44" r="12" fill="#040208" stroke="#fff" strokeWidth="2.2" />
            <line x1="50" y1="10" x2="50" y2="30" stroke="#fff" strokeWidth="2.2" />
            <line x1="50" y1="58" x2="50" y2="78" stroke="#fff" strokeWidth="2.2" />
            <circle cx="50" cy="44" r="5" fill={s} opacity="0.9" />
          </g>
        );

      // === ARMOR (6) ===
      case TechUpgradeId.CompositeArmor:
        return (
          <g>
            {[
              [50, 26],
              [34, 36],
              [66, 36],
              [34, 54],
              [66, 54],
              [50, 64],
              [50, 45],
            ].map(([cx, cy], idx) => (
              <polygon
                key={idx}
                points={`${cx},${cy - 10} ${cx + 9},${cy - 5} ${cx + 9},${cy + 5} ${cx},${cy + 10} ${cx - 9},${cy + 5} ${cx - 9},${cy - 5}`}
                fill={idx === 6 ? p : '#0c1f35'}
                fillOpacity={idx === 6 ? 0.55 : 0.9}
                stroke={idx === 6 ? '#fff' : p}
                strokeWidth="1.8"
              />
            ))}
          </g>
        );

      case TechUpgradeId.ReactiveEraPlating:
        return (
          <g>
            <rect x="20" y="24" width="26" height="16" rx="2" fill="#0d2236" stroke={p} strokeWidth="2" transform="skewX(-12)" />
            <rect x="52" y="24" width="26" height="16" rx="2" fill="#0d2236" stroke={p} strokeWidth="2" transform="skewX(-12)" />
            <rect x="24" y="46" width="26" height="16" rx="2" fill="#0d2236" stroke={p} strokeWidth="2" transform="skewX(-12)" />
            <rect x="56" y="46" width="26" height="16" rx="2" fill="#0d2236" stroke={s} strokeWidth="2.2" transform="skewX(-12)" />
            <path d="M50 42 L68 20 M50 42 L76 34 M50 42 L64 58" stroke={s} strokeWidth="2.2" />
            <circle cx="50" cy="42" r="5" fill="#fff" />
          </g>
        );

      case TechUpgradeId.AegisShieldHarmonics:
        return (
          <g>
            <path d="M50 14 L76 24 V46 C76 62 64 72 50 77 C36 72 24 62 24 46 V24 Z" fill={p} fillOpacity="0.18" stroke={p} strokeWidth="2.6" />
            <path d="M50 23 L68 30 V46 C68 57 59 64 50 68 C41 64 32 57 32 46 V30 Z" fill="none" stroke={s} strokeWidth="2" />
            <path d="M28 44 Q39 36 50 44 T72 44" fill="none" stroke="#fff" strokeWidth="2.2" />
          </g>
        );

      case TechUpgradeId.NanobotHullRegen:
        return (
          <g>
            <rect x="44" y="22" width="12" height="44" rx="2" fill={p} opacity="0.85" />
            <rect x="28" y="38" width="44" height="12" rx="2" fill={p} opacity="0.85" />
            {[
              [24, 24],
              [76, 24],
              [20, 62],
              [78, 62],
              [50, 14],
              [50, 74],
            ].map(([cx, cy], i) => (
              <g key={i}>
                <circle cx={cx} cy={cy} r="4" fill={s} stroke="#fff" strokeWidth="1.2" />
                <line x1={cx} y1={cy} x2="50" y2="44" stroke={s} strokeWidth="1" opacity="0.55" />
              </g>
            ))}
          </g>
        );

      case TechUpgradeId.ReinforcedFortifications:
        return (
          <g>
            <polygon points="18,68 24,36 36,36 36,24 46,24 46,32 54,32 54,24 64,24 64,36 76,36 82,68" fill="#0d2038" stroke={p} strokeWidth="2.4" />
            <rect x="38" y="46" width="24" height="22" fill={p} opacity="0.28" stroke={s} strokeWidth="1.8" />
            <line x1="22" y1="54" x2="78" y2="54" stroke={s} strokeWidth="1.8" />
          </g>
        );

      case TechUpgradeId.CryoPhaseShielding:
        return (
          <g>
            <polygon points="50,12 74,28 74,60 50,76 26,60 26,28" fill={p} fillOpacity="0.16" stroke={p} strokeWidth="2.4" />
            <line x1="50" y1="16" x2="50" y2="72" stroke={s} strokeWidth="2.2" />
            <line x1="26" y1="30" x2="74" y2="58" stroke={s} strokeWidth="2.2" />
            <line x1="74" y1="30" x2="26" y2="58" stroke={s} strokeWidth="2.2" />
            <polygon points="50,32 61,44 50,56 39,44" fill="#fff" opacity="0.9" />
          </g>
        );

      // === ECONOMY (5) ===
      case TechUpgradeId.CrystalExtraction:
        return (
          <g>
            <polygon points="34,18 66,18 58,44 50,72 42,44" fill={p} fillOpacity="0.85" stroke="#fff" strokeWidth="1.8" />
            <line x1="38" y1="30" x2="62" y2="30" stroke="#0b1020" strokeWidth="2.4" />
            <line x1="41" y1="42" x2="59" y2="42" stroke="#0b1020" strokeWidth="2.4" />
            <line x1="44" y1="54" x2="56" y2="54" stroke="#0b1020" strokeWidth="2.4" />
            <polygon points="22,68 32,56 38,70" fill={s} />
            <polygon points="78,68 68,56 62,70" fill={s} />
          </g>
        );

      case TechUpgradeId.FusionGridOptimization:
        return (
          <g>
            <ellipse cx="50" cy="44" rx="30" ry="18" fill="none" stroke={p} strokeWidth="5" />
            <ellipse cx="50" cy="44" rx="18" ry="10" fill="none" stroke={s} strokeWidth="2.4" />
            <circle cx="50" cy="44" r="6" fill="#fff" />
            {[0, 60, 120, 180, 240, 300].map((deg) => (
              <line
                key={deg}
                x1="50"
                y1="26"
                x2="50"
                y2="34"
                stroke="#fff"
                strokeWidth="2"
                transform={`rotate(${deg} 50 44)`}
              />
            ))}
          </g>
        );

      case TechUpgradeId.AutomatedOreSmelting:
        return (
          <g>
            <path d="M26 26 H74 L66 64 H34 Z" fill="#1c1108" stroke={p} strokeWidth="2.4" />
            <path d="M34 40 Q50 32 66 40 L62 60 H38 Z" fill={s} opacity="0.85" />
            <path d="M42 14 Q46 20 42 26 M58 14 Q62 20 58 26" fill="none" stroke={p} strokeWidth="2.2" />
            <rect x="44" y="64" width="12" height="10" fill={s} />
          </g>
        );

      case TechUpgradeId.QuantumCoreRefining:
        return (
          <g>
            <polygon points="50,12 72,44 50,76 28,44" fill={p} fillOpacity="0.28" stroke={p} strokeWidth="2.4" />
            <polygon points="50,22 63,44 50,66 37,44" fill={s} fillOpacity="0.7" stroke="#fff" strokeWidth="1.6" />
            <line x1="28" y1="44" x2="72" y2="44" stroke="#fff" strokeWidth="1.5" />
            <circle cx="50" cy="44" r="5" fill="#fff" />
          </g>
        );

      case TechUpgradeId.DeepCrustGeothermal:
        return (
          <g>
            <path d="M16 68 Q50 50 84 68" fill={s} opacity="0.7" />
            <rect x="42" y="16" width="16" height="44" fill="#141010" stroke={p} strokeWidth="2.2" />
            <path d="M50 62 L50 20 M45 30 L50 20 L55 30" fill="none" stroke="#fff" strokeWidth="2.2" />
            <path d="M24 44 H42 M58 44 H76" stroke={p} strokeWidth="2.4" />
          </g>
        );

      // === PRODUCTION (5) ===
      case TechUpgradeId.TankAssemblyAutomation:
        return (
          <g>
            <path d="M18 22 H82" stroke={s} strokeWidth="3" />
            <path d="M36 22 L44 42 L56 38 L62 50" fill="none" stroke={p} strokeWidth="3.5" strokeLinejoin="round" />
            <rect x="28" y="54" width="44" height="14" rx="4" fill="#0d2219" stroke={p} strokeWidth="2.2" />
            <rect x="38" y="46" width="22" height="10" rx="2" fill={p} opacity="0.75" />
            <line x1="60" y1="50" x2="78" y2="48" stroke="#fff" strokeWidth="2.5" />
          </g>
        );

      case TechUpgradeId.RapidInfantryExosuits:
        return (
          <g>
            <circle cx="50" cy="24" r="8" fill="#0c2019" stroke={p} strokeWidth="2.2" />
            <path d="M34 36 H66 L60 56 H40 Z" fill={p} fillOpacity="0.32" stroke={p} strokeWidth="2.4" />
            <path d="M34 38 L22 52 M66 38 L78 52" stroke={s} strokeWidth="3" />
            <path d="M42 56 L36 74 M58 56 L64 74" stroke={p} strokeWidth="3" />
            <circle cx="50" cy="45" r="4" fill={s} />
          </g>
        );

      case TechUpgradeId.AeroDroneFabrication:
        return (
          <g>
            <polygon points="50,18 82,54 58,50 50,66 42,50 18,54" fill={p} fillOpacity="0.3" stroke={p} strokeWidth="2.4" />
            <line x1="20" y1="36" x2="80" y2="36" stroke={s} strokeWidth="1.6" strokeDasharray="4 3" />
            <line x1="20" y1="48" x2="80" y2="48" stroke={s} strokeWidth="1.6" strokeDasharray="4 3" />
            <circle cx="50" cy="40" r="4.5" fill="#fff" />
          </g>
        );

      case TechUpgradeId.ModularConstructionCranes:
        return (
          <g>
            <line x1="26" y1="72" x2="26" y2="20" stroke={p} strokeWidth="3.5" />
            <line x1="22" y1="22" x2="78" y2="22" stroke={p} strokeWidth="3.5" />
            <line x1="26" y1="36" x2="48" y2="22" stroke={s} strokeWidth="2" />
            <line x1="64" y1="22" x2="64" y2="46" stroke="#fff" strokeWidth="2" />
            <rect x="52" y="46" width="24" height="18" fill={s} fillOpacity="0.3" stroke={s} strokeWidth="2.2" />
          </g>
        );

      case TechUpgradeId.OverclockedTurboDrives:
        return (
          <g>
            <polygon points="28,28 60,22 60,66 28,60" fill="#0d2117" stroke={p} strokeWidth="2.4" />
            <ellipse cx="60" cy="44" rx="8" ry="22" fill={s} fillOpacity="0.55" stroke="#fff" strokeWidth="2" />
            <path d="M68 34 L86 38 M68 44 L90 44 M68 54 L86 50" stroke={s} strokeWidth="2.8" strokeLinecap="round" />
            <line x1="36" y1="36" x2="52" y2="36" stroke={p} strokeWidth="2" />
            <line x1="36" y1="44" x2="52" y2="44" stroke={p} strokeWidth="2" />
            <line x1="36" y1="52" x2="52" y2="52" stroke={p} strokeWidth="2" />
          </g>
        );

      // === TACTICS (6) ===
      case TechUpgradeId.LongRangeSatCom:
        return (
          <g>
            <path d="M24 52 A28 28 0 0 1 64 24" fill="none" stroke={p} strokeWidth="3.2" />
            <line x1="42" y1="36" x2="66" y2="18" stroke="#fff" strokeWidth="2.2" />
            <circle cx="68" cy="17" r="4" fill={s} />
            <path d="M62 28 A18 18 0 0 1 76 42" fill="none" stroke={s} strokeWidth="2" />
            <path d="M68 20 A28 28 0 0 1 84 44" fill="none" stroke={s} strokeWidth="1.6" opacity="0.7" />
            <path d="M36 52 L28 72 H52 L44 52" fill="#151029" stroke={p} strokeWidth="2" />
          </g>
        );

      case TechUpgradeId.ArtilleryBallisticsComputer:
        return (
          <g>
            <path d="M18 66 Q48 10 80 58" fill="none" stroke={s} strokeWidth="2.8" strokeDasharray="5 3" />
            <circle cx="80" cy="58" r="9" fill="none" stroke={p} strokeWidth="2.2" />
            <line x1="80" y1="45" x2="80" y2="71" stroke={p} strokeWidth="1.6" />
            <line x1="67" y1="58" x2="93" y2="58" stroke={p} strokeWidth="1.6" />
            <rect x="14" y="60" width="14" height="10" fill={p} />
            <circle cx="52" cy="30" r="3.5" fill="#fff" />
          </g>
        );

      case TechUpgradeId.NeuralResearchAccelerators:
        return (
          <g>
            <rect x="30" y="24" width="40" height="40" rx="5" fill="#101332" stroke={p} strokeWidth="2.4" />
            {[34, 44, 54].map((v) => (
              <g key={v}>
                <line x1="20" y1={v} x2="30" y2={v} stroke={s} strokeWidth="2" />
                <line x1="70" y1={v} x2="80" y2={v} stroke={s} strokeWidth="2" />
                <line x1={v + 6} y1="14" x2={v + 6} y2="24" stroke={s} strokeWidth="2" />
                <line x1={v + 6} y1="64" x2={v + 6} y2="74" stroke={s} strokeWidth="2" />
              </g>
            ))}
            <circle cx="42" cy="38" r="3" fill={s} />
            <circle cx="58" cy="38" r="3" fill={s} />
            <circle cx="50" cy="52" r="3.5" fill="#fff" />
            <path d="M42 38 L58 38 L50 52 Z" fill="none" stroke="#fff" strokeWidth="1.6" />
          </g>
        );

      case TechUpgradeId.IonCapacitorOverdrive:
        return (
          <g>
            <line x1="50" y1="10" x2="50" y2="76" stroke={s} strokeWidth="5" opacity="0.55" />
            <line x1="50" y1="10" x2="50" y2="76" stroke="#fff" strokeWidth="2" />
            <polygon points="36,74 44,44 56,44 64,74" fill="#180b29" stroke={p} strokeWidth="2.2" />
            <ellipse cx="50" cy="34" rx="22" ry="6" fill="none" stroke={p} strokeWidth="2.2" />
            <ellipse cx="50" cy="22" rx="14" ry="4" fill="none" stroke={s} strokeWidth="2" />
          </g>
        );

      case TechUpgradeId.EmpCountermeasureSuite:
        return (
          <g>
            <circle cx="50" cy="44" r="28" fill="none" stroke={p} strokeWidth="2" strokeDasharray="7 4" />
            <circle cx="50" cy="44" r="19" fill="none" stroke={s} strokeWidth="2.2" />
            <circle cx="50" cy="44" r="10" fill={p} fillOpacity="0.35" stroke="#fff" strokeWidth="2" />
            <path d="M46 36 L54 44 L48 44 L54 53" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinejoin="round" />
          </g>
        );

      case TechUpgradeId.OmegaAegisAscension:
        return (
          <g>
            <circle cx="50" cy="44" r="30" fill="none" stroke={s} strokeWidth="2.2" strokeDasharray="8 3" />
            <path d="M24 58 L30 28 L42 42 L50 18 L58 42 L70 28 L76 58 Z" fill={p} fillOpacity="0.82" stroke="#fff" strokeWidth="2" />
            <rect x="24" y="60" width="52" height="7" rx="2" fill={s} stroke="#fff" strokeWidth="1.4" />
            <circle cx="50" cy="44" r="5.5" fill="#fff" />
          </g>
        );
    }
  };

  const sizeClass =
    size === 'sm' ? 'h-12 w-14' : size === 'lg' ? 'h-36 w-full' : 'h-14 w-16';

  return (
    <div
      className={`relative shrink-0 overflow-hidden rounded-xs border ${sizeClass} ${className}`}
      style={{
        backgroundColor: bg,
        borderColor: `${p}88`,
        boxShadow: `inset 0 0 18px ${p}33`,
      }}
    >
      <svg
        viewBox="0 0 100 88"
        className="h-full w-full"
        aria-label={`${tpl.name} (${spec.labelEn})`}
      >
        <defs>
          <radialGradient id={`${uid}_glow`} cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor={p} stopOpacity="0.38" />
            <stop offset="100%" stopColor={bg} stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Tactical Blueprint Grid */}
        <rect x="0" y="0" width="100" height="88" fill={bg} />
        <rect x="0" y="0" width="100" height="88" fill={`url(#${uid}_glow)`} />
        <path
          d="M0 22 H100 M0 44 H100 M0 66 H100 M25 0 V88 M50 0 V88 M75 0 V88"
          stroke={p}
          strokeOpacity="0.16"
          strokeWidth="0.7"
        />

        {/* Corner Brackets */}
        <path
          d="M4 12 V4 H12 M88 4 H96 V12 M4 76 V84 H12 M88 84 H96 V76"
          fill="none"
          stroke={s}
          strokeWidth="1.5"
          opacity="0.75"
        />

        {/* Unique Per-Technology Schematic Artwork */}
        {renderMotif()}

        {/* Tier Badge Stamp */}
        {size === 'lg' && (
          <g>
            <rect x="6" y="70" width="46" height="13" rx="2" fill="#040a14" fillOpacity="0.86" stroke={p} strokeWidth="0.9" />
            <text
              x="29"
              y="79.5"
              textAnchor="middle"
              fill={s}
              fontSize="6.5"
              fontFamily="monospace"
              fontWeight="bold"
            >
              {spec.labelEn}
            </text>
          </g>
        )}
      </svg>
    </div>
  );
};
