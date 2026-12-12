import React from 'react';
import type { MedalEmblemKind, MedalTier } from '../game/data/achievements';

interface MedalEmblemSvgProps {
  tier: MedalTier;
  emblem: MedalEmblemKind;
  locked?: boolean;
  size?: number;
  className?: string;
}

const TIER_PALETTE: Record<
  MedalTier,
  {
    rimLight: string;
    rimDark: string;
    coreLight: string;
    coreDark: string;
    ribbonMain: string;
    ribbonEdge: string;
    glyph: string;
  }
> = {
  bronze: {
    rimLight: '#FDBA74',
    rimDark: '#9A3412',
    coreLight: '#7C2D12',
    coreDark: '#2A120A',
    ribbonMain: '#B91C1C',
    ribbonEdge: '#F59E0B',
    glyph: '#FED7AA',
  },
  silver: {
    rimLight: '#F1F5F9',
    rimDark: '#64748B',
    coreLight: '#334155',
    coreDark: '#0F172A',
    ribbonMain: '#1D4ED8',
    ribbonEdge: '#CBD5E1',
    glyph: '#F8FAFC',
  },
  gold: {
    rimLight: '#FEF08A',
    rimDark: '#B45309',
    coreLight: '#713F12',
    coreDark: '#1C1407',
    ribbonMain: '#991B1B',
    ribbonEdge: '#FACC15',
    glyph: '#FEF9C3',
  },
  platinum: {
    rimLight: '#A5F3FC',
    rimDark: '#0E7490',
    coreLight: '#164E63',
    coreDark: '#041926',
    ribbonMain: '#0F172A',
    ribbonEdge: '#22D3EE',
    glyph: '#ECFEFF',
  },
};

function renderGlyph(emblem: MedalEmblemKind, color: string): React.ReactNode {
  switch (emblem) {
    case 'first_blood':
    case 'ace_destroyer':
      // Crossed tactical blades / combat star
      return (
        <g stroke={color} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <path d="M23 41 L41 23 M41 41 L23 23" />
          <path d="M37 23 L41 23 L41 27" />
          <path d="M27 23 L23 23 L23 27" />
          <circle cx="32" cy="32" r="3" fill={color} />
        </g>
      );
    case 'kill_streak':
      // Triple lightning blitz chevron
      return (
        <path
          d="M35 20 L25 33 H32 L29 44 L39 31 H32 Z"
          fill={color}
        />
      );
    case 'tank_buster':
      // Armored shield pierced by kinetic dart
      return (
        <g stroke={color} strokeWidth="2" fill="none" strokeLinejoin="round">
          <path d="M22 25 H42 V33 C42 38 32 43 32 43 C32 43 22 38 22 33 Z" />
          <path d="M26 32 H38 M32 27 V38" />
        </g>
      );
    case 'sky_hunter':
      // Swept interceptor wings
      return (
        <path
          d="M32 20 L35 29 L44 34 L35 35 L33 43 L32 41 L31 43 L29 35 L20 34 L29 29 Z"
          fill={color}
        />
      );
    case 'naval_dominance':
      // Naval anchor & radar ring
      return (
        <g stroke={color} strokeWidth="2.1" strokeLinecap="round" fill="none">
          <circle cx="32" cy="24" r="2.5" />
          <path d="M32 27 V41 M26 30 H38 M23 36 C25 41 39 41 41 36" />
        </g>
      );
    case 'mech_slayer':
      // Heavy titan visor crest
      return (
        <g stroke={color} strokeWidth="2" fill="none" strokeLinejoin="round">
          <polygon points="32,20 42,26 40,38 32,44 24,38 22,26" />
          <path d="M25 30 H39 M28 35 H36" />
        </g>
      );
    case 'siege_breaker':
    case 'base_demolisher':
      // Shattered fortress tower
      return (
        <g stroke={color} strokeWidth="2" fill="none" strokeLinejoin="round">
          <path d="M24 41 V25 H28 V28 H31 V24 H35 V28 H38 V25 H40 V41 Z" />
          <path d="M21 41 H43" />
          <path d="M30 33 L34 30 L31 37" />
        </g>
      );
    case 'wall_breacher':
      // Breached bastion blocks
      return (
        <g stroke={color} strokeWidth="2" fill="none">
          <rect x="22" y="25" width="7" height="15" />
          <rect x="35" y="25" width="7" height="15" />
          <path d="M31 22 L33 32 L30 42" strokeWidth="2.2" />
        </g>
      );
    case 'master_architect':
      // Blueprint compass & hex
      return (
        <g stroke={color} strokeWidth="2" fill="none" strokeLinejoin="round">
          <polygon points="32,21 42,27 42,37 32,43 22,37 22,27" />
          <circle cx="32" cy="32" r="3.5" />
        </g>
      );
    case 'army_commander':
      // Triple command chevrons
      return (
        <g stroke={color} strokeWidth="2.3" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M23 28 L32 22 L41 28" />
          <path d="M23 34 L32 28 L41 34" />
          <path d="M23 40 L32 34 L41 40" />
        </g>
      );
    case 'crystal_tycoon':
      // Faceted energy crystal
      return (
        <g stroke={color} strokeWidth="2" fill="none" strokeLinejoin="round">
          <polygon points="32,20 40,29 36,43 28,43 24,29" />
          <path d="M32 20 V43 M24 29 H40" />
        </g>
      );
    case 'tech_pioneer':
      // Quantum orbital node
      return (
        <g stroke={color} strokeWidth="1.9" fill="none">
          <ellipse cx="32" cy="32" rx="11" ry="5" transform="rotate(35 32 32)" />
          <ellipse cx="32" cy="32" rx="11" ry="5" transform="rotate(-35 32 32)" />
          <circle cx="32" cy="32" r="3" fill={color} />
        </g>
      );
    case 'tactical_genius':
      // Target lock reticle
      return (
        <g stroke={color} strokeWidth="2" fill="none">
          <circle cx="32" cy="32" r="8" />
          <path d="M32 20 V25 M32 39 V44 M20 32 H25 M39 32 H44" />
          <circle cx="32" cy="32" r="2.2" fill={color} />
        </g>
      );
    case 'battle_hardened':
    case 'living_legend':
      // Military 5-point valor star
      return (
        <polygon
          points="32,20 35.3,28.2 44,28.8 37.3,34.5 39.4,43 32,38.3 24.6,43 26.7,34.5 20,28.8 28.7,28.2"
          fill={color}
        />
      );
    case 'nuclear_sovereign':
      // Atomic radiation trefoil
      return (
        <g fill={color}>
          <circle cx="32" cy="32" r="2.8" />
          <path d="M32 28 L27 21 A11 11 0 0 1 37 21 Z" />
          <path d="M28.5 34 L21 34 A11 11 0 0 0 26 42.5 Z" />
          <path d="M35.5 34 L43 34 A11 11 0 0 1 38 42.5 Z" />
        </g>
      );
    case 'first_victory':
    case 'grand_marshal':
    default:
      // Supreme laurel crown + star
      return (
        <g fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M22 36 C21 29 24 23 29 21" />
          <path d="M42 36 C43 29 40 23 35 21" />
          <path d="M24 39 C28 42 36 42 40 39" />
          <polygon
            points="32,22 34.4,28 40.8,28.5 35.9,32.7 37.4,39 32,35.6 26.6,39 28.1,32.7 23.2,28.5 29.6,28"
            fill={color}
            stroke="none"
          />
        </g>
      );
  }
}

export const MedalEmblemSvg: React.FC<MedalEmblemSvgProps> = ({
  tier,
  emblem,
  locked = false,
  size = 52,
  className = '',
}) => {
  const p = TIER_PALETTE[tier];
  const uid = `medal_${tier}_${emblem}_${locked ? 'l' : 'u'}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`${uid}_rim`} x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={locked ? '#64748B' : p.rimLight} />
          <stop offset="100%" stopColor={locked ? '#1E293B' : p.rimDark} />
        </linearGradient>
        <radialGradient id={`${uid}_core`} cx="32" cy="28" r="22" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={locked ? '#1E293B' : p.coreLight} />
          <stop offset="100%" stopColor={locked ? '#090E1A' : p.coreDark} />
        </radialGradient>
      </defs>

      {/* Top Military Ribbon */}
      <path
        d="M21 4 H43 L40 16 H24 Z"
        fill={locked ? '#1E293B' : p.ribbonMain}
        stroke={locked ? '#334155' : p.ribbonEdge}
        strokeWidth="1.5"
      />
      <path
        d="M27 4 V16 M37 4 V16"
        stroke={locked ? '#475569' : p.ribbonEdge}
        strokeWidth="1.6"
        opacity="0.85"
      />

      {/* Clasp Bar */}
      <rect
        x="23"
        y="14"
        width="18"
        height="4"
        rx="1"
        fill={`url(#${uid}_rim)`}
      />

      {/* Octagonal / Hexagonal Military Medallion Body */}
      <polygon
        points="32,14 48,21 53,35 45,51 32,58 19,51 11,35 16,21"
        fill={`url(#${uid}_core)`}
        stroke={`url(#${uid}_rim)`}
        strokeWidth="2.8"
      />
      <polygon
        points="32,18 45,24 49,35 42,48 32,54 22,48 15,35 19,24"
        fill="none"
        stroke={locked ? '#334155' : p.rimLight}
        strokeWidth="1"
        strokeOpacity="0.55"
      />

      {/* Central Emblem Glyph */}
      <g opacity={locked ? 0.35 : 1}>
        {renderGlyph(emblem, locked ? '#94A3B8' : p.glyph)}
      </g>
    </svg>
  );
};
