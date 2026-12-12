import React from 'react';
import { BlueprintSilhouetteId } from '../../game/data/unitDossierAssets';

interface UnitBlueprintHologramProps {
  silhouette: BlueprintSilhouetteId;
  code: string;
  calloutsTh: readonly [string, string, string];
  accentHex?: string;
  onInspect3D?: () => void;
  className?: string;
}

const renderSilhouettePaths = (silhouette: BlueprintSilhouetteId, stroke: string, fill: string) => {
  switch (silhouette) {
    case 'recon_sniper':
      return (
        <g stroke={stroke} fill={fill} strokeWidth="1.4" strokeLinejoin="round">
          {/* Helmet + multi-optic visor */}
          <path d="M92 26 C92 18 108 18 108 26 L109 36 L91 36 Z" />
          <rect x="94" y="25" width="12" height="4" fill="#38BDF8" fillOpacity="0.65" stroke="none" />
          {/* Cloak & sleek torso */}
          <path d="M84 40 L116 40 L122 86 L109 86 L107 62 L93 62 L91 86 L76 92 Z" />
          {/* Long rail sniper rifle slung diagonally */}
          <path d="M62 66 L142 46 L144 50 L64 71 Z" fillOpacity="0.45" />
          <rect x="96" y="47" width="16" height="4" />
          {/* Legs */}
          <path d="M91 86 L86 138 L94 140 L98 98 L102 98 L106 140 L114 138 L109 86 Z" />
          <path d="M84 138 L95 140 L94 148 L82 148 Z" />
          <path d="M105 140 L116 138 L118 148 L106 148 Z" />
        </g>
      );

    case 'combat_engineer':
      return (
        <g stroke={stroke} fill={fill} strokeWidth="1.4" strokeLinejoin="round">
          {/* Utility helmet + floodlight */}
          <rect x="91" y="21" width="18" height="16" rx="4" />
          <rect x="94" y="26" width="12" height="6" fill="#F59E0B" fillOpacity="0.6" stroke="none" />
          <rect x="74" y="24" width="11" height="10" rx="1" />
          {/* Overhead servo tool arm */}
          <path d="M114 38 L128 24 L138 34 L133 46" fill="none" strokeWidth="1.8" />
          {/* Floating repair drone */}
          <circle cx="144" cy="56" r="9" />
          <circle cx="144" cy="56" r="3" fill="#38BDF8" stroke="none" />
          {/* Heavy utility chest & legs */}
          <path d="M80 40 L120 40 L116 86 L84 86 Z" />
          <path d="M70 44 L80 42 L78 82 L68 80 Z" />
          <path d="M120 42 L130 44 L132 80 L122 82 Z" />
          <path d="M84 86 L80 144 L94 144 L97 100 L103 100 L106 144 L120 144 L116 86 Z" />
        </g>
      );

    case 'siege_mech':
      return (
        <g stroke={stroke} fill={fill} strokeWidth="1.5" strokeLinejoin="round">
          {/* Twin back exhaust stacks */}
          <rect x="82" y="14" width="6" height="18" />
          <rect x="112" y="14" width="6" height="18" />
          {/* Armored cockpit head */}
          <polygon points="90,26 110,26 114,40 86,40" />
          <line x1="92" y1="33" x2="108" y2="33" stroke="#EF4444" strokeWidth="2.5" />
          {/* Massive pauldrons & chest */}
          <polygon points="56,34 84,36 82,74 58,72" />
          <polygon points="144,34 116,36 118,74 142,72" />
          <polygon points="82,40 118,40 112,86 88,86" />
          {/* Twin rotary cannons */}
          <rect x="52" y="74" width="16" height="28" />
          <rect x="132" y="74" width="16" height="28" />
          {/* Heavy walker legs */}
          <polygon points="84,86 96,86 92,146 72,146" />
          <polygon points="104,86 116,86 128,146 108,146" />
        </g>
      );

    case 'bio_warrior':
      return (
        <g stroke={stroke} fill={fill} strokeWidth="1.4" strokeLinejoin="round">
          {/* Horned crystal helm */}
          <polygon points="100,14 110,28 106,38 94,38 90,28" />
          <polygon points="84,22 92,30 86,34" />
          <polygon points="116,22 108,30 114,34" />
          {/* Spiked crystal pauldrons */}
          <polygon points="62,32 84,42 78,60 66,52" />
          <polygon points="138,32 116,42 122,60 134,52" />
          {/* Organic carapace torso */}
          <polygon points="84,40 116,40 109,86 91,86" />
          <polygon points="100,48 106,62 100,74 94,62" fill="#10B981" fillOpacity="0.45" />
          {/* Digitigrade armored legs */}
          <path d="M90 86 L80 114 L88 146 L96 146 L98 102 L102 102 L104 146 L112 146 L120 114 L110 86 Z" />
        </g>
      );

    case 'battle_tank':
      return (
        <g stroke={stroke} fill={fill} strokeWidth="1.5" strokeLinejoin="round">
          {/* Twin railgun barrels */}
          <rect x="114" y="48" width="54" height="6" />
          <rect x="114" y="57" width="50" height="6" />
          {/* Turret */}
          <polygon points="68,44 114,44 122,68 62,68" />
          {/* Sloped main hull */}
          <polygon points="36,72 152,72 166,94 28,94" />
          {/* Track pods & roadwheels */}
          <rect x="34" y="94" width="128" height="22" rx="7" />
          {[50, 74, 98, 122, 146].map((cx) => (
            <circle key={cx} cx={cx} cy={105} r="6.5" />
          ))}
        </g>
      );

    case 'artillery_rig':
      return (
        <g stroke={stroke} fill={fill} strokeWidth="1.5" strokeLinejoin="round">
          {/* Elevated siege cannon */}
          <polygon points="94,70 156,24 162,32 100,78" />
          {/* Radar dish */}
          <path d="M62 42 Q74 30 84 44 L72 56 Z" />
          {/* Heavy chassis */}
          <polygon points="44,74 138,74 148,100 38,100" />
          {/* Stabilizer legs + treads */}
          <line x1="38" y1="100" x2="22" y2="122" strokeWidth="2.2" />
          <line x1="148" y1="100" x2="164" y2="122" strokeWidth="2.2" />
          <rect x="46" y="100" width="94" height="18" rx="6" />
        </g>
      );

    case 'stealth_aircraft':
      return (
        <g stroke={stroke} fill={fill} strokeWidth="1.5" strokeLinejoin="round">
          {/* Top-down stealth delta wing fighter */}
          <polygon points="100,18 112,56 170,96 156,112 114,96 108,128 124,142 100,134 76,142 92,128 86,96 44,112 30,96 88,56" />
          {/* Cockpit canopy */}
          <polygon points="100,36 106,58 100,70 94,58" fill="#38BDF8" fillOpacity="0.45" />
          {/* Engine nozzles */}
          <rect x="91" y="128" width="6" height="8" />
          <rect x="103" y="128" width="6" height="8" />
        </g>
      );

    case 'tactical_drone':
      return (
        <g stroke={stroke} fill={fill} strokeWidth="1.4" strokeLinejoin="round">
          {/* Quad rotor arms */}
          <line x1="56" y1="54" x2="144" y2="112" strokeWidth="2" />
          <line x1="144" y1="54" x2="56" y2="112" strokeWidth="2" />
          {/* Rotor rings */}
          <circle cx="52" cy="52" r="16" />
          <circle cx="148" cy="52" r="16" />
          <circle cx="52" cy="114" r="16" />
          <circle cx="148" cy="114" r="16" />
          {/* Core optical pod */}
          <polygon points="100,62 122,83 100,104 78,83" />
          <circle cx="100" cy="83" r="8" fill="#38BDF8" fillOpacity="0.55" />
        </g>
      );

    case 'naval_warship':
      return (
        <g stroke={stroke} fill={fill} strokeWidth="1.5" strokeLinejoin="round">
          {/* Bridge tower */}
          <polygon points="84,42 110,42 114,72 80,72" />
          <line x1="97" y1="22" x2="97" y2="42" />
          {/* Deck gun turrets */}
          <rect x="52" y="62" width="18" height="10" />
          <line x1="52" y1="66" x2="32" y2="62" />
          <rect x="124" y="62" width="18" height="10" />
          <line x1="142" y1="66" x2="162" y2="62" />
          {/* Warship hull */}
          <polygon points="18,74 182,74 166,104 34,104" />
          <line x1="26" y1="90" x2="174" y2="90" strokeDasharray="4 4" />
        </g>
      );

    case 'heavy_trooper':
    default:
      return (
        <g stroke={stroke} fill={fill} strokeWidth="1.4" strokeLinejoin="round">
          {/* Shoulder rocket pods */}
          <rect x="70" y="20" width="13" height="18" rx="2" />
          <rect x="117" y="20" width="13" height="18" rx="2" />
          {/* Armored helmet & glowing dual visor */}
          <path d="M90 25 C90 16 110 16 110 25 L112 38 L88 38 Z" />
          <rect x="93" y="25" width="6" height="4" fill="#F59E0B" fillOpacity="0.85" stroke="none" />
          <rect x="101" y="25" width="6" height="4" fill="#38BDF8" fillOpacity="0.85" stroke="none" />
          {/* Heavy curved pauldrons */}
          <path d="M62 44 C62 34 80 34 83 44 L80 68 L62 64 Z" />
          <path d="M138 44 C138 34 120 34 117 44 L120 68 L138 64 Z" />
          {/* Chestplate */}
          <polygon points="82,40 118,40 114,82 86,82" />
          <polygon points="88,48 112,48 108,68 92,68" fillOpacity="0.32" />
          {/* Armored gauntlets */}
          <polygon points="62,66 78,68 74,98 58,96" />
          <polygon points="138,66 122,68 126,98 142,96" />
          {/* Pelvis & heavy greaves */}
          <polygon points="84,82 116,82 112,96 88,96" />
          <polygon points="84,96 97,96 94,142 76,142" />
          <polygon points="103,96 116,96 124,142 106,142" />
          <rect x="74" y="142" width="22" height="8" rx="2" />
          <rect x="104" y="142" width="22" height="8" rx="2" />
        </g>
      );
  }
};

/**
 * Full-body cyan-slate blueprint schematic hologram box for the Unit Dossier.
 * Clicking switches smoothly into interactive 360° 3D turntable mode.
 */
export const UnitBlueprintHologram: React.FC<UnitBlueprintHologramProps> = ({
  silhouette,
  code,
  calloutsTh,
  accentHex = '#38BDF8',
  onInspect3D,
  className = '',
}) => {
  return (
    <button
      type="button"
      onClick={onInspect3D}
      title="คลิกเพื่อสลับเป็นโหมดโมเดล 3D หมุนดูรอบทิศทาง 360°"
      className={`group relative flex h-full w-full cursor-pointer flex-col overflow-hidden border border-[#5B8AA8]/45 bg-[#0A1724]/88 text-left transition-colors duration-150 hover:border-[#7DD3FC] focus-visible:outline-2 focus-visible:outline-offset-2 ${className}`}
      style={{
        backgroundImage:
          'linear-gradient(rgba(125,211,252,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(125,211,252,0.06) 1px, transparent 1px)',
        backgroundSize: '14px 14px',
      }}
    >
      {/* Chamfered inner blueprint corner accents */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 h-2.5 w-2.5 border-t-2 border-l-2 border-[#7DD3FC]/80"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-0 h-2.5 w-2.5 border-t-2 border-r-2 border-[#7DD3FC]/80"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 h-2.5 w-2.5 border-b-2 border-l-2 border-[#7DD3FC]/80"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-0 bottom-0 h-2.5 w-2.5 border-r-2 border-b-2 border-[#7DD3FC]/80"
      />

      {/* Top micro header */}
      <div className="flex items-center justify-between border-b border-[#7DD3FC]/15 bg-[#07121E]/75 px-2.5 py-1 text-[10px]">
        <span className="font-mono font-semibold text-[#93C5FD]">แบบแปลนโครงสร้าง</span>
        <span className="font-mono text-slate-400">{code}</span>
      </div>

      {/* Blueprint SVG canvas */}
      <div className="relative flex min-h-0 flex-1 items-center justify-center p-1.5">
        <svg viewBox="0 0 200 165" className="h-full max-h-[172px] w-full" aria-hidden="true">
          {/* Subtle technical axis lines */}
          <line x1="100" y1="8" x2="100" y2="156" stroke="#38BDF8" strokeOpacity="0.16" strokeDasharray="3 3" />
          <line x1="14" y1="83" x2="186" y2="83" stroke="#38BDF8" strokeOpacity="0.14" strokeDasharray="3 3" />

          {/* Callout leader lines */}
          <polyline points="20,42 54,42 74,52" fill="none" stroke="#7DD3FC" strokeOpacity="0.45" strokeWidth="0.9" />
          <circle cx="74" cy="52" r="2" fill="#7DD3FC" fillOpacity="0.7" />
          <polyline points="180,34 148,34 126,46" fill="none" stroke="#7DD3FC" strokeOpacity="0.45" strokeWidth="0.9" />
          <circle cx="126" cy="46" r="2" fill="#7DD3FC" fillOpacity="0.7" />
          <polyline points="180,124 148,124 128,112" fill="none" stroke="#7DD3FC" strokeOpacity="0.45" strokeWidth="0.9" />
          <circle cx="128" cy="112" r="2" fill="#7DD3FC" fillOpacity="0.7" />

          {/* 360-degree orbit arrows flanking silhouette */}
          <path
            d="M36 96 A66 26 0 0 0 56 118"
            fill="none"
            stroke="#7DD3FC"
            strokeOpacity="0.65"
            strokeWidth="1.2"
          />
          <polygon points="56,118 49,118 53,112" fill="#7DD3FC" fillOpacity="0.75" />
          <path
            d="M164 96 A66 26 0 0 1 144 118"
            fill="none"
            stroke="#7DD3FC"
            strokeOpacity="0.65"
            strokeWidth="1.2"
          />
          <polygon points="144,118 151,118 147,112" fill="#7DD3FC" fillOpacity="0.75" />

          {/* Wireframe silhouette */}
          {renderSilhouettePaths(silhouette, '#8DD3F8', 'rgba(56, 189, 248, 0.16)')}
        </svg>

        {/* Thai technical micro labels */}
        <div className="pointer-events-none absolute top-2 left-2 max-w-[78px] truncate text-[9px] text-sky-200/75">
          {calloutsTh[0]}
        </div>
        <div className="pointer-events-none absolute top-2 right-2 max-w-[78px] truncate text-right text-[9px] text-sky-200/75">
          {calloutsTh[1]}
        </div>
        <div className="pointer-events-none absolute right-2 bottom-2 max-w-[92px] truncate text-right text-[9px] text-sky-200/70">
          {calloutsTh[2]}
        </div>
      </div>

      {/* Interactive footer affordance */}
      <div
        className="flex items-center justify-between border-t border-[#7DD3FC]/15 bg-[#07121E]/85 px-2.5 py-1 text-[10px] font-semibold transition-colors group-hover:text-white"
        style={{ color: accentHex }}
      >
        <span>ดูโมเดล 3D รอบทิศทาง</span>
        <span className="font-mono">360°</span>
      </div>
    </button>
  );
};
