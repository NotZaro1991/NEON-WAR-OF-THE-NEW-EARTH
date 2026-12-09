import React, { useState } from 'react';
import { Zap } from 'lucide-react';

interface Ra2NeonPowerBarProps {
  energyProduced: number;
  energyConsumed: number;
  lowPower: boolean;
  powerReactorCount: number;
  /** Optional preview delta when hovering a building in the Build tab (+80 MW or -20 MW) */
  previewEnergyDelta?: number;
  /** Click shortcut to immediately place a Power Reactor */
  onQuickBuildPowerReactor?: () => void;
  /** Compact slim variant for mobile landscape screens */
  compact?: boolean;
}

const TOTAL_SEGMENTS = 36;
const COMPACT_SEGMENTS = 24;

/**
 * Classic Red Alert 2 vertical segmented Power Bar reimagined in NEON WARFARE cyber-neon style.
 * Docked seamlessly on the left edge of the right command sidebar:
 * - Lit neon LED cells stack bottom-to-top up to current Power Output (MW).
 * - Sliding laser drain needle + side chevrons mark live Power Consumption (MW).
 * - Dynamic neon palette: Emerald/Cyan (healthy surplus) -> Amber (tight margin) -> Crimson (Low Power).
 * - Hovering any building in BUILD previews projected power output / drain live on the column.
 */
export const Ra2NeonPowerBar: React.FC<Ra2NeonPowerBarProps> = ({
  energyProduced,
  energyConsumed,
  lowPower,
  powerReactorCount,
  previewEnergyDelta = 0,
  onQuickBuildPowerReactor,
  compact = false,
}) => {
  const [hovered, setHovered] = useState(false);
  const segCount = compact ? COMPACT_SEGMENTS : TOTAL_SEGMENTS;

  const netPower = energyProduced - energyConsumed;
  const projectedProduced =
    previewEnergyDelta > 0 ? energyProduced + previewEnergyDelta : energyProduced;
  const projectedConsumed =
    previewEnergyDelta < 0 ? energyConsumed + Math.abs(previewEnergyDelta) : energyConsumed;

  // Dynamic ceiling scales cleanly in 80 MW steps (1 Power Reactor = 80 MW) so the column grows dramatically
  const peakMw = Math.max(energyProduced, energyConsumed, projectedProduced, projectedConsumed);
  const scaleMax = Math.max(160, Math.ceil((peakMw + 55) / 80) * 80);

  const producedRatio = Math.max(0, Math.min(1, energyProduced / scaleMax));
  const consumedRatio = Math.max(0, Math.min(1, energyConsumed / scaleMax));
  const projectedProducedRatio = Math.max(0, Math.min(1, projectedProduced / scaleMax));
  const projectedConsumedRatio = Math.max(0, Math.min(1, projectedConsumed / scaleMax));

  const producedSegments = Math.round(producedRatio * segCount);
  const consumedSegments = Math.round(consumedRatio * segCount);
  const projectedProducedSegments = Math.round(projectedProducedRatio * segCount);

  const isCaution = !lowPower && (netPower < 25 || energyConsumed / Math.max(1, energyProduced) >= 0.8);
  const statusState: 'low' | 'caution' | 'healthy' = lowPower
    ? 'low'
    : isCaution
      ? 'caution'
      : 'healthy';

  const accentHex =
    statusState === 'low' ? '#FF2A55' : statusState === 'caution' ? '#FFC247' : '#39FF88';
  const secondaryHex =
    statusState === 'low' ? '#FF6B81' : statusState === 'caution' ? '#FF9F1C' : '#00F0FF';

  const drainPct = consumedRatio * 100;
  const projectedDrainPct = projectedConsumedRatio * 100;

  return (
    <div
      className={`relative z-20 flex shrink-0 select-none flex-col items-center border-l border-[#00F0FF]/45 bg-[#040B16] shadow-[-4px_0_18px_rgba(0,240,255,0.12)] ${
        compact ? 'w-[26px] px-0.5 py-1' : 'w-[36px] px-1 py-1.5'
      }`}
      onMouseEnter={() => !compact && setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* TOP CAP: RA2 Lightning Emblem + Quick Power Reactor Button */}
      <button
        type="button"
        onClick={onQuickBuildPowerReactor}
        title="คลิกเพื่อสร้างโรงไฟฟ้า (+80 MW)"
        className="group mb-1 flex w-full cursor-pointer flex-col items-center rounded-xs border py-1 transition-colors"
        style={{
          borderColor: `${accentHex}70`,
          backgroundColor: `${accentHex}18`,
          boxShadow: `0 0 10px ${accentHex}38`,
        }}
      >
        <Zap
          className="h-3.5 w-3.5 transition-transform group-hover:scale-110"
          style={{
            color: accentHex,
            filter: `drop-shadow(0 0 6px ${accentHex})`,
          }}
        />
        <span
          className="mt-0.5 font-display text-[9px] leading-none font-bold tracking-tighter tabular-nums"
          style={{ color: accentHex }}
        >
          {lowPower ? 'LOW' : 'PWR'}
        </span>
      </button>

      {/* VERTICAL SEGMENTED NEON POWER TUBE (CLASSIC RA2 COLUMN) */}
      <div
        onClick={onQuickBuildPowerReactor}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') onQuickBuildPowerReactor?.();
        }}
        aria-label={`หลอดพลังงานไฟฟ้า ผลิต ${energyProduced} เมกะวัตต์ ใช้ ${energyConsumed} เมกะวัตต์`}
        className="relative flex min-h-0 w-full flex-1 cursor-pointer flex-col-reverse justify-between overflow-hidden rounded-xs border border-[#35BFFF]/40 bg-[#02060E] px-1 py-1"
        style={{
          boxShadow: `inset 0 0 12px ${accentHex}24`,
        }}
      >
        {/* Subtle vertical neon core glow behind segments */}
        <div
          className="pointer-events-none absolute right-0 bottom-0 left-0 transition-all duration-300"
          style={{
            height: `${producedRatio * 100}%`,
            background: `linear-gradient(to top, ${secondaryHex}24, ${accentHex}34)`,
          }}
        />

        {/* Crisp RA2 Horizontal Neon LED Cells (bottom index 0 -> top) */}
        {Array.from({ length: segCount }, (_, idx) => {
          const segIndex = idx + 1;
          const isLit = segIndex <= producedSegments;
          const isDeficitCell = lowPower && segIndex > producedSegments && segIndex <= consumedSegments;
          const isPreviewGain =
            previewEnergyDelta > 0 &&
            segIndex > producedSegments &&
            segIndex <= projectedProducedSegments;
          const isMajorTick = segIndex % 6 === 0;

          let bg = 'rgba(30, 58, 95, 0.28)';
          let shadow = 'none';

          if (isLit) {
            if (statusState === 'low') {
              bg = segIndex <= Math.max(4, producedSegments * 0.5) ? '#D9143C' : '#FF2A55';
              shadow = '0 0 8px rgba(255, 42, 85, 0.9), inset 0 0 2px rgba(255, 220, 228, 0.8)';
            } else if (statusState === 'caution') {
              bg = segIndex <= consumedSegments ? '#FF9F1C' : '#FFE066';
              shadow = '0 0 7px rgba(255, 194, 71, 0.85), inset 0 0 2px rgba(255, 250, 220, 0.75)';
            } else if (segIndex <= consumedSegments) {
              // Active load portion: Electric Cyber Cyan Neon
              bg = '#00E5FF';
              shadow = '0 0 7px rgba(0, 229, 255, 0.85), inset 0 0 2px rgba(224, 252, 255, 0.8)';
            } else {
              // Healthy surplus reserve above drain needle: Iconic RA2 Neon Green
              bg = '#39FF88';
              shadow = '0 0 9px rgba(57, 255, 136, 0.95), inset 0 0 2px rgba(225, 255, 238, 0.85)';
            }
          } else if (isDeficitCell) {
            // Unmet power demand above produced output in crimson wireframe glow
            bg = 'rgba(255, 42, 85, 0.34)';
            shadow = 'inset 0 0 4px rgba(255, 42, 85, 0.9)';
          } else if (isPreviewGain) {
            // Ghost neon preview when hovering Power Reactor in BUILD tab
            bg = 'rgba(57, 255, 136, 0.45)';
            shadow = '0 0 6px rgba(57, 255, 136, 0.65)';
          }

          return (
            <div
              key={idx}
              className="relative z-10 w-full rounded-[1px] transition-all duration-200"
              style={{
                height: isMajorTick ? '3.5px' : '2.5px',
                backgroundColor: bg,
                boxShadow: shadow,
              }}
            />
          );
        })}

        {/* PREVIEW CONSUMPTION LINE when hovering a power-draining building */}
        {previewEnergyDelta < 0 && (
          <div
            className="pointer-events-none absolute right-0 left-0 z-20 border-t border-dashed border-[#FFC247] transition-[bottom] duration-200"
            style={{
              bottom: `calc(${Math.min(98, projectedDrainPct)}% - 1px)`,
              boxShadow: '0 0 6px rgba(255, 194, 71, 0.85)',
            }}
          />
        )}

        {/* ICONIC RA2 SLIDING POWER DRAIN NEEDLE (HORIZONTAL LASER BAR + SIDE POINTERS) */}
        <div
          className="pointer-events-none absolute right-0 left-0 z-30 flex items-center justify-between transition-[bottom] duration-300"
          style={{
            bottom: `calc(${Math.min(97, Math.max(1, drainPct))}% - 3px)`,
          }}
        >
          <span
            className="h-0 w-0 border-y-[3.5px] border-l-[5px] border-y-transparent"
            style={{
              borderLeftColor: lowPower ? '#FF2A55' : '#FFFFFF',
              filter: `drop-shadow(0 0 4px ${lowPower ? '#FF2A55' : '#00F0FF'})`,
            }}
          />
          <span
            className="h-[2px] flex-1"
            style={{
              backgroundColor: lowPower ? '#FF2A55' : '#FFFFFF',
              boxShadow: lowPower
                ? '0 0 8px #FF2A55, 0 0 3px #FFFFFF'
                : '0 0 8px #00F0FF, 0 0 3px #FFFFFF',
            }}
          />
          <span
            className="h-0 w-0 border-y-[3.5px] border-r-[5px] border-y-transparent"
            style={{
              borderRightColor: lowPower ? '#FF2A55' : '#FFFFFF',
              filter: `drop-shadow(0 0 4px ${lowPower ? '#FF2A55' : '#00F0FF'})`,
            }}
          />
        </div>
      </div>

      {/* BOTTOM NUMERIC READOUT (OUTPUT / DRAIN MW) */}
      <div className="mt-1 flex w-full flex-col items-center rounded-xs border border-[#35BFFF]/30 bg-[#071324] py-1 leading-tight">
        <span
          className="font-display text-[10px] font-bold tabular-nums"
          style={{
            color: accentHex,
            textShadow: `0 0 6px ${accentHex}88`,
          }}
        >
          {energyProduced}
        </span>
        <span className="h-px w-4 bg-[#35BFFF]/35" />
        <span className="font-display text-[9px] font-semibold text-[#9EC9E6] tabular-nums">
          {energyConsumed}
        </span>
      </div>

      {/* FLOATING RA2 TACTICAL POWER GRID TOOLTIP (OPENS TO THE LEFT, NEVER CLIPPED) */}
      {hovered && (
        <div
          className="pointer-events-none absolute top-1/2 right-[42px] z-50 w-[238px] -translate-y-1/2 rounded-xs border bg-[#061120]/96 p-2.5 shadow-[0_8px_28px_rgba(0,0,0,0.85)]"
          style={{
            borderColor: `${accentHex}88`,
            boxShadow: `0 0 20px ${accentHex}28, 0 8px 28px rgba(0,0,0,0.85)`,
          }}
        >
          <div className="flex items-center justify-between border-b border-[#35BFFF]/25 pb-1">
            <span
              className="flex items-center gap-1 font-display text-xs font-bold tracking-wider"
              style={{ color: accentHex }}
            >
              <Zap className="h-3.5 w-3.5" />
              POWER GRID · หลอดพลังงาน
            </span>
            <span className="font-display text-[10px] font-bold text-[#00F0FF]">
              ×{powerReactorCount} เตา
            </span>
          </div>

          <div className="mt-1.5 space-y-1 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-slate-300">กำลังผลิต (Output)</span>
              <span className="font-display font-bold text-[#39FF88] tabular-nums">
                {energyProduced} MW
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-300">กำลังใช้งาน (Drain)</span>
              <span className="font-display font-bold text-[#00F0FF] tabular-nums">
                {energyConsumed} MW
              </span>
            </div>
            <div className="flex items-center justify-between border-t border-[#35BFFF]/20 pt-1">
              <span className="text-slate-200">พลังงานคงเหลือ</span>
              <span
                className="font-display font-bold tabular-nums"
                style={{ color: accentHex }}
              >
                {netPower >= 0 ? `+${netPower}` : netPower} MW
              </span>
            </div>
          </div>

          <div
            className="mt-2 rounded-xs border px-2 py-1 text-center text-[11px] font-bold"
            style={{
              borderColor: `${accentHex}55`,
              backgroundColor: `${accentHex}18`,
              color: accentHex,
            }}
          >
            {statusState === 'low'
              ? 'พลังงานไม่พอ! ก่อสร้างช้าลง 50% · ป้อมปืนหยุดทำงาน'
              : statusState === 'caution'
                ? 'พลังงานใกล้เต็มพิกัด ควรสร้างโรงไฟฟ้าเพิ่ม'
                : 'ระบบไฟฟ้าเสถียร 100% · พลังงานสำรองพร้อมรบ'}
          </div>

          <div className="mt-1.5 text-center text-[10px] text-[#7DD3FC]">
            คลิกที่หลอดพลังงานเพื่อสร้างโรงไฟฟ้า (+80 MW) ทันที
          </div>
        </div>
      )}
    </div>
  );
};
