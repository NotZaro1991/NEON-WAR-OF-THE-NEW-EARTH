import React from 'react';
import { FactionTechMotif } from './factionUiThemes';

export type HudGraphicMotif = FactionTechMotif | 'hostile';

interface FactionCornerSvgProps {
  motif: HudGraphicMotif;
  accentHex: string;
  secondaryHex?: string;
  size?: 'sm' | 'md' | 'lg';
}

/**
 * Per-faction sci-fi military technological corner brackets & circuit filigree
 * rendered as lightweight crisp vector overlays on Battle HUD panels.
 */
export const FactionCornerSvg: React.FC<FactionCornerSvgProps> = ({
  motif,
  accentHex,
  secondaryHex = accentHex,
  size = 'md',
}) => {
  const px = size === 'lg' ? 30 : size === 'sm' ? 18 : 24;
  const primary = motif === 'hostile' ? '#fb7185' : accentHex;
  const secondary = motif === 'hostile' ? '#ef4444' : secondaryHex;

  const renderCornerGlyph = () => {
    switch (motif) {
      case 'circuit':
        // NEO CORPS: Quantum aerospace PCB traces + precision telemetry nodes
        return (
          <>
            <path
              d="M1 22 V6 L6 1 H22"
              fill="none"
              stroke={primary}
              strokeWidth="1.8"
              strokeLinecap="square"
            />
            <path
              d="M5 17 V9 L9 5 H17"
              fill="none"
              stroke={secondary}
              strokeWidth="1"
              opacity="0.72"
            />
            <circle cx="22" cy="1.8" r="1.6" fill={primary} />
            <circle cx="1.8" cy="22" r="1.6" fill={secondary} />
            <rect x="6" y="6" width="2.4" height="2.4" fill={primary} opacity="0.85" />
          </>
        );
      case 'industrial':
        // IRON REIGN: Heavy bolted forged steel gusset plates + molten vent notches
        return (
          <>
            <polygon
              points="0,0 16,0 12,4 4,4 4,12 0,16"
              fill={primary}
              fillOpacity="0.24"
              stroke={primary}
              strokeWidth="1.4"
            />
            <path
              d="M1 24 V1 H24"
              fill="none"
              stroke={secondary}
              strokeWidth="2.1"
            />
            <circle cx="3.2" cy="3.2" r="1.3" fill={secondary} />
            <path
              d="M17 2 L21 2 M2 17 L2 21"
              stroke={primary}
              strokeWidth="2"
            />
          </>
        );
      case 'hex':
        // VOID SYNDICATE: Ultraviolet stealth honeycomb shard + phase blade
        return (
          <>
            <path
              d="M1 22 L1 9 L9 1 L22 1"
              fill="none"
              stroke={primary}
              strokeWidth="1.8"
            />
            <polygon
              points="5,10 8.5,6.5 13,6.5 10.5,10.5 6.5,12.5"
              fill={secondary}
              fillOpacity="0.35"
              stroke={secondary}
              strokeWidth="0.9"
            />
            <path
              d="M15 3.5 L21 3.5 M3.5 15 L3.5 21"
              stroke={secondary}
              strokeWidth="1.2"
              strokeDasharray="2 2"
            />
          </>
        );
      case 'conduit':
        // TITAN FEDERATION: Imperial stepped solar gold conduit + emerald core jewel
        return (
          <>
            <path
              d="M1 23 V10 L5 10 L5 5 L10 5 L10 1 H23"
              fill="none"
              stroke={primary}
              strokeWidth="1.8"
            />
            <path
              d="M1 14 H7 V7 H14 V1"
              fill="none"
              stroke={secondary}
              strokeWidth="1"
              opacity="0.8"
            />
            <polygon
              points="4,4 7,1.5 10,4 7,6.5"
              fill={primary}
              opacity="0.9"
            />
          </>
        );
      case 'hostile':
        // HOSTILE LOCK: Tactical crimson targeting bracket with laser cross-ticks
        return (
          <>
            <path
              d="M1 22 V2 H22"
              fill="none"
              stroke={primary}
              strokeWidth="2.2"
            />
            <path
              d="M6 16 V6 H16"
              fill="none"
              stroke={secondary}
              strokeWidth="1.1"
              strokeDasharray="3 2"
            />
            <rect x="2" y="2" width="3" height="3" fill={primary} />
            <path d="M18 6 L22 2 M6 18 L2 22" stroke={primary} strokeWidth="1.2" />
          </>
        );
    }
  };

  return (
    <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
      {/* Top-Left */}
      <svg
        width={px}
        height={px}
        viewBox="0 0 26 26"
        className="absolute top-0 left-0"
        aria-hidden="true"
      >
        {renderCornerGlyph()}
      </svg>
      {/* Top-Right */}
      <svg
        width={px}
        height={px}
        viewBox="0 0 26 26"
        className="absolute top-0 right-0 -scale-x-100"
        aria-hidden="true"
      >
        {renderCornerGlyph()}
      </svg>
      {/* Bottom-Left */}
      <svg
        width={px}
        height={px}
        viewBox="0 0 26 26"
        className="absolute bottom-0 left-0 -scale-y-100"
        aria-hidden="true"
      >
        {renderCornerGlyph()}
      </svg>
      {/* Bottom-Right */}
      <svg
        width={px}
        height={px}
        viewBox="0 0 26 26"
        className="absolute right-0 bottom-0 -scale-x-100 -scale-y-100"
        aria-hidden="true"
      >
        {renderCornerGlyph()}
      </svg>
    </div>
  );
};

interface FactionTechStripSvgProps {
  motif: HudGraphicMotif;
  accentHex: string;
  secondaryHex?: string;
  className?: string;
}

/**
 * Horizontal technological signature rail displayed along HUD panel headers.
 */
export const FactionTechStripSvg: React.FC<FactionTechStripSvgProps> = ({
  motif,
  accentHex,
  secondaryHex = accentHex,
  className = '',
}) => {
  const primary = motif === 'hostile' ? '#fb7185' : accentHex;
  const secondary = motif === 'hostile' ? '#ef4444' : secondaryHex;

  return (
    <svg
      viewBox="0 0 240 6"
      preserveAspectRatio="none"
      className={`pointer-events-none block h-[5px] w-full ${className}`}
      aria-hidden="true"
    >
      {motif === 'circuit' && (
        <>
          <line x1="0" y1="3" x2="240" y2="3" stroke={primary} strokeWidth="1" opacity="0.4" />
          <path
            d="M0 3 H48 L54 1 H92 L98 5 H142 L148 1 H188 L194 3 H240"
            fill="none"
            stroke={primary}
            strokeWidth="1.4"
          />
          <circle cx="54" cy="1.2" r="1.4" fill={secondary} />
          <circle cx="148" cy="1.2" r="1.4" fill={secondary} />
        </>
      )}
      {motif === 'industrial' && (
        <>
          <line x1="0" y1="5" x2="240" y2="5" stroke={primary} strokeWidth="1.5" opacity="0.65" />
          {[10, 26, 42, 58, 74, 150, 166, 182, 198, 214].map((x) => (
            <polygon
              key={x}
              points={`${x},5 ${x + 6},1 ${x + 12},1 ${x + 6},5`}
              fill={x < 90 ? primary : secondary}
              opacity="0.85"
            />
          ))}
        </>
      )}
      {motif === 'hex' && (
        <>
          <line x1="0" y1="3" x2="240" y2="3" stroke={primary} strokeWidth="0.9" opacity="0.45" />
          {[22, 62, 102, 142, 182, 222].map((cx) => (
            <polygon
              key={cx}
              points={`${cx - 10},3 ${cx - 5},1 ${cx + 5},1 ${cx + 10},3 ${cx + 5},5 ${cx - 5},5`}
              fill={secondary}
              fillOpacity="0.35"
              stroke={primary}
              strokeWidth="1"
            />
          ))}
        </>
      )}
      {motif === 'conduit' && (
        <>
          <line x1="0" y1="1.5" x2="240" y2="1.5" stroke={primary} strokeWidth="1.4" opacity="0.75" />
          <line x1="20" y1="4.5" x2="220" y2="4.5" stroke={secondary} strokeWidth="1.2" opacity="0.7" />
          <rect x="92" y="0.5" width="56" height="5" fill={primary} opacity="0.7" />
          <rect x="108" y="1.5" width="24" height="3" fill={secondary} />
        </>
      )}
      {motif === 'hostile' && (
        <>
          <line x1="0" y1="3" x2="240" y2="3" stroke={secondary} strokeWidth="1.2" strokeDasharray="8 4" />
          <path
            d="M0 3 H88 L95 0.8 L102 5.2 L110 0.8 L118 5.2 L125 3 H240"
            fill="none"
            stroke={primary}
            strokeWidth="1.6"
          />
        </>
      )}
    </svg>
  );
};
