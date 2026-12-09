import React from 'react';
import { BUILDING_TEMPLATES, BuildingTypeId } from '../game/data/buildingTemplates';
import { BUILDING_PHOTO_VISUALS } from '../game/data/buildingVisualAssets';
import { NeonIconCanvas } from './NeonIconCanvas';

interface AnimatedBuildingVisualProps {
  buildingId: BuildingTypeId;
  className?: string;
  variant?: 'card' | 'portrait';
  primaryHex?: string;
}

/**
 * Live futuristic 3D generated building preview rendered from our Three.js PBR studio models
 * enhanced with GPU-composited per-building living motion (plasma fusion pulses, refinery steam,
 * welding arcs, mech laser scans, runway chase lights, quantum domes, and ion beam surges).
 */
export const AnimatedBuildingVisual: React.FC<AnimatedBuildingVisualProps> = ({
  buildingId,
  className = 'h-20 w-full',
  variant = 'card',
  primaryHex,
}) => {
  const spec = BUILDING_PHOTO_VISUALS[buildingId];
  const tpl = BUILDING_TEMPLATES[buildingId];
  const accentHex = primaryHex ?? spec.accentHex;

  return (
    <div
      className={`relative overflow-hidden bg-[#060f1d] select-none ${className}`}
      style={{
        background: `radial-gradient(circle at 50% 45%, ${accentHex}2a, #060f1d 78%)`,
      }}
    >
      {/* Live Generated Futuristic 3D Model Studio Render with Smooth Kinetic Drift */}
      <div
        className="nw-bldg-drift h-full w-full"
        style={
          {
            animationDuration: `${spec.driftDurationSec}s`,
            '--bldg-scale': '1.08',
          } as React.CSSProperties
        }
      >
        <NeonIconCanvas
          iconKey={buildingId}
          primaryHex={accentHex}
          alt={tpl.name}
          studioPreset="hero"
          className="h-full w-full object-cover"
        />
      </div>

      {/* Futuristic 3D Holo-Grid Depth Glint */}
      <div
        className="pointer-events-none absolute inset-0 opacity-35"
        style={{
          backgroundImage: `linear-gradient(135deg, ${accentHex}24 0%, transparent 45%, rgba(0,240,255,0.16) 100%)`,
        }}
      />

      {/* Living Per-Building Motion VFX Layer (Compositor-only transform/opacity) */}
      {spec.motionEffect === 'plasma_towers' && (
        <>
          <div
            className="nw-bldg-pulse pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 38% 48%, rgba(67,230,139,0.42), transparent 36%), radial-gradient(circle at 72% 46%, rgba(67,230,139,0.45), transparent 38%)',
            }}
          />
          <div className="nw-bldg-steam pointer-events-none absolute top-0 left-[30%] h-10 w-10 rounded-full bg-emerald-200/20 blur-md" />
          <div
            className="nw-bldg-steam pointer-events-none absolute top-0 left-[62%] h-12 w-12 rounded-full bg-emerald-100/20 blur-md"
            style={{ animationDelay: '-1.8s' }}
          />
        </>
      )}

      {spec.motionEffect === 'refinery_steam' && (
        <>
          <div
            className="nw-bldg-steam pointer-events-none absolute bottom-3 left-[22%] h-10 w-12 rounded-full bg-amber-100/28 blur-md"
          />
          <div
            className="nw-bldg-steam pointer-events-none absolute bottom-2 left-[52%] h-11 w-14 rounded-full bg-emerald-200/22 blur-md"
            style={{ animationDelay: '-1.5s' }}
          />
          <div
            className="nw-bldg-pulse pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 52% 68%, rgba(255,194,71,0.32), transparent 46%)',
            }}
          />
        </>
      )}

      {spec.motionEffect === 'welding_bay' && (
        <>
          <div
            className="nw-bldg-weld pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 68% 58%, rgba(255,194,71,0.48), rgba(0,240,255,0.18) 28%, transparent 55%)',
            }}
          />
          <div
            className="nw-bldg-beacon pointer-events-none absolute top-[28%] left-[32%] h-2 w-2 rounded-full bg-[#FFC247]"
            style={{ boxShadow: '0 0 8px #FFC247' }}
          />
        </>
      )}

      {spec.motionEffect === 'mech_scan' && (
        <>
          <div
            className="nw-bldg-scan-v pointer-events-none absolute inset-x-0 top-0 h-5"
            style={{
              background:
                'linear-gradient(180deg, transparent, rgba(0,240,255,0.45), transparent)',
            }}
          />
          <div
            className="nw-bldg-weld pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 56% 72%, rgba(0,240,255,0.42), transparent 40%)',
            }}
          />
        </>
      )}

      {spec.motionEffect === 'runway_lights' && (
        <>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-start justify-end gap-1.5 pb-2 pl-3">
            {[0, 1, 2, 3].map((idx) => (
              <span
                key={idx}
                className="nw-bldg-chase block h-1 w-6 rounded-xs bg-[#FFC247]"
                style={{
                  animationDelay: `${idx * 0.28}s`,
                  boxShadow: '0 0 8px #FFC247',
                }}
              />
            ))}
          </div>
          <div
            className="nw-bldg-beacon pointer-events-none absolute top-[18%] right-[24%] h-2 w-2 rounded-full bg-[#FF425A]"
            style={{ boxShadow: '0 0 8px #FF425A' }}
          />
        </>
      )}

      {spec.motionEffect === 'drone_ring' && (
        <>
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <div className="nw-bldg-ring h-12 w-12 rounded-full border border-[#00F0FF]/80" />
          </div>
          <div
            className="nw-bldg-pulse pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 55% 62%, rgba(0,240,255,0.34), transparent 50%)',
            }}
          />
        </>
      )}

      {spec.motionEffect === 'harbor_water' && (
        <>
          <div
            className="nw-bldg-water pointer-events-none absolute inset-x-0 bottom-0 h-[44%]"
            style={{
              background:
                'linear-gradient(90deg, transparent 0%, rgba(0,240,255,0.28) 35%, rgba(53,191,255,0.38) 55%, transparent 100%)',
            }}
          />
          <div
            className="nw-bldg-beacon pointer-events-none absolute top-[20%] right-[14%] h-2 w-2 rounded-full bg-[#FF425A]"
            style={{ boxShadow: '0 0 8px #FF425A' }}
          />
        </>
      )}

      {spec.motionEffect === 'quantum_dome' && (
        <>
          <div
            className="nw-bldg-pulse pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 50% 48%, rgba(192,132,252,0.5), rgba(0,240,255,0.16) 40%, transparent 66%)',
            }}
          />
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <div className="nw-bldg-spin h-12 w-12 rounded-full border border-dashed border-purple-300/75" />
          </div>
        </>
      )}

      {spec.motionEffect === 'railgun_lock' && (
        <>
          <div
            className="nw-bldg-sweep pointer-events-none absolute inset-y-0 left-0 w-10"
            style={{
              background:
                'linear-gradient(90deg, transparent, rgba(255,66,90,0.38), transparent)',
            }}
          />
          <div
            className="nw-bldg-beacon pointer-events-none absolute top-[44%] right-[22%] h-2.5 w-2.5 rounded-full bg-[#FF425A]"
            style={{ boxShadow: '0 0 10px #FF425A' }}
          />
        </>
      )}

      {spec.motionEffect === 'ion_beam' && (
        <>
          <div
            className="nw-bldg-pulse pointer-events-none absolute inset-y-0 left-[44%] w-4 -translate-x-1/2"
            style={{
              background:
                'linear-gradient(90deg, transparent, rgba(192,132,252,0.75), rgba(255,255,255,0.85), rgba(0,240,255,0.75), transparent)',
            }}
          />
          <div
            className="nw-bldg-scan-v pointer-events-none absolute inset-x-0 top-0 h-6"
            style={{
              background:
                'linear-gradient(180deg, transparent, rgba(192,132,252,0.45), transparent)',
            }}
          />
        </>
      )}

      {(spec.motionEffect === 'beacon_sweep' || spec.motionEffect === 'bunker_radar') && (
        <>
          <div
            className="nw-bldg-sweep pointer-events-none absolute inset-y-0 left-0 w-12"
            style={{
              background: `linear-gradient(90deg, transparent, ${spec.accentHex}38, transparent)`,
            }}
          />
          <div
            className="nw-bldg-beacon pointer-events-none absolute top-[16%] left-[31%] h-2 w-2 rounded-full bg-[#FF425A]"
            style={{ boxShadow: '0 0 8px #FF425A' }}
          />
        </>
      )}

      {/* Subtle Bottom Scrim for High Legibility in Portrait Mode */}
      <div
        className={`pointer-events-none absolute inset-0 ${
          variant === 'portrait'
            ? 'bg-gradient-to-t from-[#060f1c]/75 via-transparent to-[#060f1c]/30'
            : 'bg-gradient-to-t from-[#060f1c]/55 via-transparent to-transparent'
        }`}
      />
    </div>
  );
};
