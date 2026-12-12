import React from 'react';
import {
  MEDAL_RARITY_META,
  MilitaryMedalDefinition,
} from '../game/data/militaryHonors';

interface MilitaryMedalIcon2DProps {
  medal: MilitaryMedalDefinition;
  size?: number;
  locked?: boolean;
  className?: string;
}

function renderMedalBodyPath(shape: MilitaryMedalDefinition['design']['shape']): string {
  switch (shape) {
    case 'star_8':
      return 'M32 18 L36 27 L46 25 L41 34 L49 41 L39 44 L40 54 L32 48 L24 54 L25 44 L15 41 L23 34 L18 25 L28 27 Z';
    case 'shield_crest':
      return 'M17 21 L32 17 L47 21 L46 39 C45 47 38 53 32 56 C26 53 19 47 18 39 Z';
    case 'octagon_plate':
      return 'M24 19 L40 19 L49 28 L49 44 L40 53 L24 53 L15 44 L15 28 Z';
    case 'diamond_prism':
      return 'M32 16 L49 36 L32 56 L15 36 Z';
    case 'cross_iron':
      return 'M25 18 L39 18 L37 29 L48 27 L48 41 L37 39 L39 54 L25 54 L27 39 L16 41 L16 27 L27 29 Z';
    case 'hex_wing':
      return 'M32 17 L48 26 L48 46 L32 55 L16 46 L16 26 Z';
    case 'spear_crest':
      return 'M32 15 L44 26 L46 43 L32 57 L18 43 L20 26 Z';
    case 'laurel_disc':
    default:
      return 'M32 18 A18 18 0 1 1 31.99 18 Z';
  }
}

function renderEngravedInsignia(insignia: string, strokeHex: string, coreHex: string): React.ReactNode {
  if (insignia.includes('eagle') || insignia.includes('wings') || insignia.includes('chevron')) {
    return (
      <g>
        <path
          d="M23 35 L32 27 L41 35 M25 40 L32 33 L39 40"
          fill="none"
          stroke={strokeHex}
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="32" cy="36" r="2.2" fill={coreHex} />
      </g>
    );
  }
  if (insignia.includes('skull') || insignia.includes('ironclaw') || insignia.includes('gauntlet') || insignia.includes('hammer')) {
    return (
      <g>
        <path
          d="M25 31 L39 31 L37 42 L32 45 L27 42 Z"
          fill="none"
          stroke={strokeHex}
          strokeWidth="2"
        />
        <path d="M28 36 L36 36 M32 27 L32 44" stroke={coreHex} strokeWidth="1.6" />
      </g>
    );
  }
  if (insignia.includes('crown') || insignia.includes('crescent') || insignia.includes('dagger') || insignia.includes('shadow')) {
    return (
      <g>
        <path
          d="M23 40 L26 29 L32 34 L38 29 L41 40 Z"
          fill="none"
          stroke={strokeHex}
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <polygon points="32,26 35,32 32,36 29,32" fill={coreHex} />
      </g>
    );
  }
  if (insignia.includes('crystal') || insignia.includes('prism') || insignia.includes('quantum') || insignia.includes('matrix')) {
    return (
      <g>
        <polygon
          points="32,25 40,36 32,47 24,36"
          fill="none"
          stroke={strokeHex}
          strokeWidth="2"
        />
        <polygon points="32,30 36,36 32,42 28,36" fill={coreHex} />
      </g>
    );
  }
  return (
    <g>
      <circle cx="32" cy="36" r="7.5" fill="none" stroke={strokeHex} strokeWidth="1.9" />
      <polygon points="32,29 34.4,34 39.5,34.6 35.6,38 36.6,43 32,40.4 27.4,43 28.4,38 24.5,34.6 29.6,34" fill={coreHex} />
    </g>
  );
}

export const MilitaryMedalIcon2D: React.FC<MilitaryMedalIcon2DProps> = ({
  medal,
  size = 48,
  locked = false,
  className = '',
}) => {
  const gradId = `medal_grad_${medal.id}`;
  const rarityMeta = MEDAL_RARITY_META[medal.rarity];
  const { design } = medal;
  const bodyPath = renderMedalBodyPath(design.shape);

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className={className}
      style={{
        opacity: locked ? 0.36 : 1,
        filter: locked ? 'grayscale(0.92)' : undefined,
      }}
      aria-label={medal.nameTh}
    >
      <defs>
        <linearGradient id={gradId} x1="15%" y1="10%" x2="85%" y2="90%">
          <stop offset="0%" stopColor={design.secondaryMetalHex} />
          <stop offset="48%" stopColor={design.primaryMetalHex} />
          <stop offset="100%" stopColor="#1E242E" />
        </linearGradient>
      </defs>

      {/* Military Drape Ribbon */}
      <path d="M20 4 L44 4 L42 20 L32 23 L22 20 Z" fill={design.ribbonPrimaryHex} stroke="#0F172A" strokeWidth="1" />
      <rect x="29.5" y="4" width="5" height="17.5" fill={design.ribbonStripeHex} opacity="0.88" />
      <rect x="24" y="4" width="1.8" height="16.5" fill={rarityMeta.borderHex} opacity="0.7" />
      <rect x="38.2" y="4" width="1.8" height="16.5" fill={rarityMeta.borderHex} opacity="0.7" />

      {/* Metallic Top Clasp Bar */}
      <rect
        x="19"
        y="3"
        width="26"
        height="3.2"
        rx="1"
        fill={design.primaryMetalHex}
        stroke={design.secondaryMetalHex}
        strokeWidth="0.8"
      />
      <circle cx="32" cy="20" r="2.6" fill="none" stroke={design.secondaryMetalHex} strokeWidth="1.4" />

      {/* Sculpted Metallic Medallion Body */}
      <path
        d={bodyPath}
        fill={`url(#${gradId})`}
        stroke={rarityMeta.borderHex}
        strokeWidth="1.8"
        strokeLinejoin="round"
      />

      {/* Inner Engraved Bevel */}
      <circle
        cx="32"
        cy="36"
        r="11.5"
        fill="rgba(10, 15, 24, 0.42)"
        stroke={design.secondaryMetalHex}
        strokeWidth="1.1"
        opacity="0.88"
      />

      {/* Unique Faction Engraved Insignia & Subtle Emissive Jewel */}
      {renderEngravedInsignia(
        design.insignia,
        design.secondaryMetalHex,
        locked ? '#64748B' : design.emissiveHex,
      )}
    </svg>
  );
};
