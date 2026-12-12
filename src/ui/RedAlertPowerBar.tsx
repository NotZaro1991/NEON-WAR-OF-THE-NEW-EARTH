import React from 'react';
import { Zap } from 'lucide-react';
import { FACTIONS, FactionId } from '../game/data/factions';
import { PowerGridState } from '../game/simulation/PowerGridSubsystem';

export interface RedAlertPowerBarProps {
  factionId?: FactionId;
  energyProduced: number;
  energyConsumed: number;
  lowPower: boolean;
  powerGrid?: PowerGridState;
  onQuickBuildPower: () => void;
  isPlacingPower?: boolean;
}

export interface FactionPowerBarTheme {
  factionId: FactionId;
  shortBadgeTh: string;
  coreTitleTh: string;
  frameBg: string;
  frameBorder: string;
  frameGlow: string;
  chamberBg: string;
  chamberBorder: string;
  tickColor: string;
  beaconBorder: string;
  beaconBg: string;
  beaconText: string;
  beaconShadow: string;
  netTextHex: string;
  producedTextHex: string;
  statusBg: string;
  statusText: string;
  surgeGradient: string;
  buttonBorder: string;
  buttonBg: string;
  buttonText: string;
  buttonHoverBg: string;
  /** 3-band optimal power cell gradients (bottom, mid, top surplus) */
  cellLowGrad: string;
  cellLowGlow: string;
  cellMidGrad: string;
  cellMidGlow: string;
  cellHighGrad: string;
  cellHighGlow: string;
  /** Pattern overlay unique to faction industrial/tech aesthetic */
  patternOverlay: string;
}

export const FACTION_POWER_BAR_THEMES: Record<FactionId, FactionPowerBarTheme> = {
  [FactionId.NovaAlliance]: {
    factionId: FactionId.NovaAlliance,
    shortBadgeTh: 'นีโอ',
    coreTitleTh: 'โฮโลกริด',
    frameBg: 'linear-gradient(180deg, #0c223c 0%, #071426 52%, #040b16 100%)',
    frameBorder: '#22d3ee',
    frameGlow: 'rgba(34, 211, 238, 0.34)',
    chamberBg: '#040b16',
    chamberBorder: 'rgba(56, 189, 248, 0.72)',
    tickColor: 'rgba(125, 211, 252, 0.75)',
    beaconBorder: 'rgba(34, 211, 238, 0.9)',
    beaconBg: 'rgba(6, 182, 212, 0.24)',
    beaconText: '#67e8f9',
    beaconShadow: '0 0 14px rgba(34, 211, 238, 0.68)',
    netTextHex: '#67e8f9',
    producedTextHex: '#38bdf8',
    statusBg: 'rgba(6, 182, 212, 0.22)',
    statusText: '#a5f3fc',
    surgeGradient:
      'linear-gradient(0deg, transparent 0%, rgba(56, 189, 248, 0.48) 50%, transparent 100%)',
    buttonBorder: 'rgba(34, 211, 238, 0.78)',
    buttonBg: 'rgba(8, 47, 73, 0.9)',
    buttonText: '#cffafe',
    buttonHoverBg: 'rgba(14, 116, 144, 0.85)',
    cellLowGrad: 'linear-gradient(90deg, #0369a1 0%, #0ea5e9 55%, #7dd3fc 100%)',
    cellLowGlow: '0 0 6px rgba(14, 165, 233, 0.65)',
    cellMidGrad: 'linear-gradient(90deg, #0891b2 0%, #22d3ee 55%, #a5f3fc 100%)',
    cellMidGlow: '0 0 7px rgba(34, 211, 238, 0.75)',
    cellHighGrad: 'linear-gradient(90deg, #06b6d4 0%, #67e8f9 55%, #ffffff 100%)',
    cellHighGlow: '0 0 9px rgba(103, 232, 249, 0.88)',
    patternOverlay:
      'repeating-linear-gradient(0deg, rgba(34, 211, 238, 0.06) 0px, rgba(34, 211, 238, 0.06) 1px, transparent 1px, transparent 5px)',
  },
  [FactionId.IronLegion]: {
    factionId: FactionId.IronLegion,
    shortBadgeTh: 'เหล็ก',
    coreTitleTh: 'เตาหลอม',
    frameBg: 'linear-gradient(180deg, #2a1214 0%, #190b0c 52%, #0e0607 100%)',
    frameBorder: '#f59e0b',
    frameGlow: 'rgba(239, 68, 68, 0.4)',
    chamberBg: '#100607',
    chamberBorder: 'rgba(245, 158, 11, 0.78)',
    tickColor: 'rgba(251, 191, 36, 0.78)',
    beaconBorder: 'rgba(245, 158, 11, 0.92)',
    beaconBg: 'rgba(234, 88, 12, 0.28)',
    beaconText: '#fcd34d',
    beaconShadow: '0 0 14px rgba(249, 115, 22, 0.72)',
    netTextHex: '#fcd34d',
    producedTextHex: '#fb923c',
    statusBg: 'rgba(234, 88, 12, 0.28)',
    statusText: '#fde68a',
    surgeGradient:
      'linear-gradient(0deg, transparent 0%, rgba(251, 146, 60, 0.5) 50%, transparent 100%)',
    buttonBorder: 'rgba(245, 158, 11, 0.85)',
    buttonBg: 'rgba(67, 20, 7, 0.92)',
    buttonText: '#fef08a',
    buttonHoverBg: 'rgba(180, 83, 9, 0.88)',
    cellLowGrad: 'linear-gradient(90deg, #9a3412 0%, #ea580c 55%, #fdba74 100%)',
    cellLowGlow: '0 0 6px rgba(234, 88, 12, 0.68)',
    cellMidGrad: 'linear-gradient(90deg, #c2410c 0%, #f97316 55%, #fed7aa 100%)',
    cellMidGlow: '0 0 7px rgba(249, 115, 22, 0.78)',
    cellHighGrad: 'linear-gradient(90deg, #d97706 0%, #facc15 55%, #fef9c3 100%)',
    cellHighGlow: '0 0 9px rgba(250, 204, 21, 0.88)',
    patternOverlay:
      'repeating-linear-gradient(-45deg, rgba(245, 158, 11, 0.08) 0px, rgba(245, 158, 11, 0.08) 4px, transparent 4px, transparent 10px)',
  },
  [FactionId.PhantomOrder]: {
    factionId: FactionId.PhantomOrder,
    shortBadgeTh: 'เงา',
    coreTitleTh: 'มิติเงา',
    frameBg: 'linear-gradient(180deg, #220f3d 0%, #130824 52%, #090413 100%)',
    frameBorder: '#c084fc',
    frameGlow: 'rgba(168, 85, 247, 0.42)',
    chamberBg: '#090414',
    chamberBorder: 'rgba(192, 132, 252, 0.75)',
    tickColor: 'rgba(232, 121, 249, 0.78)',
    beaconBorder: 'rgba(232, 121, 249, 0.92)',
    beaconBg: 'rgba(168, 85, 247, 0.28)',
    beaconText: '#f0abfc',
    beaconShadow: '0 0 14px rgba(192, 132, 252, 0.74)',
    netTextHex: '#f0abfc',
    producedTextHex: '#d8b4fe',
    statusBg: 'rgba(168, 85, 247, 0.28)',
    statusText: '#f5d0fe',
    surgeGradient:
      'linear-gradient(0deg, transparent 0%, rgba(232, 121, 249, 0.5) 50%, transparent 100%)',
    buttonBorder: 'rgba(192, 132, 252, 0.82)',
    buttonBg: 'rgba(59, 7, 100, 0.9)',
    buttonText: '#fae8ff',
    buttonHoverBg: 'rgba(126, 34, 206, 0.85)',
    cellLowGrad: 'linear-gradient(90deg, #6b21a8 0%, #9333ea 55%, #d8b4fe 100%)',
    cellLowGlow: '0 0 6px rgba(147, 51, 234, 0.7)',
    cellMidGrad: 'linear-gradient(90deg, #7e22ce 0%, #c084fc 55%, #f5d0fe 100%)',
    cellMidGlow: '0 0 7px rgba(192, 132, 252, 0.8)',
    cellHighGrad: 'linear-gradient(90deg, #a21caf 0%, #e879f9 55%, #ffffff 100%)',
    cellHighGlow: '0 0 9px rgba(232, 121, 249, 0.9)',
    patternOverlay:
      'repeating-linear-gradient(60deg, rgba(192, 132, 252, 0.08) 0px, rgba(192, 132, 252, 0.08) 1px, transparent 1px, transparent 10px)',
  },
  [FactionId.CrystalSyndicate]: {
    factionId: FactionId.CrystalSyndicate,
    shortBadgeTh: 'ไททัน',
    coreTitleTh: 'สุริยะ',
    frameBg: 'linear-gradient(180deg, #102a1b 0%, #091a11 52%, #050f0a 100%)',
    frameBorder: '#facc15',
    frameGlow: 'rgba(34, 197, 94, 0.36)',
    chamberBg: '#040e08',
    chamberBorder: 'rgba(250, 204, 21, 0.74)',
    tickColor: 'rgba(253, 224, 71, 0.78)',
    beaconBorder: 'rgba(250, 204, 21, 0.92)',
    beaconBg: 'rgba(22, 163, 74, 0.28)',
    beaconText: '#86efac',
    beaconShadow: '0 0 14px rgba(34, 197, 94, 0.7)',
    netTextHex: '#86efac',
    producedTextHex: '#4ade80',
    statusBg: 'rgba(22, 163, 74, 0.26)',
    statusText: '#fef08a',
    surgeGradient:
      'linear-gradient(0deg, transparent 0%, rgba(74, 222, 128, 0.48) 50%, transparent 100%)',
    buttonBorder: 'rgba(250, 204, 21, 0.82)',
    buttonBg: 'rgba(6, 78, 59, 0.9)',
    buttonText: '#fef9c3',
    buttonHoverBg: 'rgba(21, 128, 61, 0.88)',
    cellLowGrad: 'linear-gradient(90deg, #15803d 0%, #22c55e 55%, #86efac 100%)',
    cellLowGlow: '0 0 6px rgba(34, 197, 94, 0.65)',
    cellMidGrad: 'linear-gradient(90deg, #16a34a 0%, #4ade80 55%, #bbf7d0 100%)',
    cellMidGlow: '0 0 7px rgba(74, 222, 128, 0.76)',
    cellHighGrad: 'linear-gradient(90deg, #22c55e 0%, #facc15 62%, #fef9c3 100%)',
    cellHighGlow: '0 0 9px rgba(250, 204, 21, 0.88)',
    patternOverlay:
      'repeating-linear-gradient(90deg, rgba(250, 204, 21, 0.07) 0px, rgba(250, 204, 21, 0.07) 1px, transparent 1px, transparent 8px)',
  },
};

export interface PowerBarMetrics {
  netPower: number;
  scaleMax: number;
  producedRatio: number;
  consumedRatio: number;
  activeSegments: number;
  consumedSegment: number;
  status: 'optimal' | 'tight' | 'low_power';
  statusLabelTh: string;
}

export const RA_POWER_SEGMENT_COUNT = 22;

/**
 * Pure helper computing Red Alert-style vertical power column telemetry.
 * Scales dynamically so both early-game bases (60–120 MW) and mega-bases (500+ MW)
 * keep clear readable spacing between produced output and power drain markers.
 */
export function computeRedAlertPowerMetrics(
  energyProduced: number,
  energyConsumed: number,
  lowPower: boolean,
): PowerBarMetrics {
  const produced = Math.max(0, Math.round(energyProduced));
  const consumed = Math.max(0, Math.round(energyConsumed));
  const netPower = produced - consumed;

  const peak = Math.max(produced, consumed, 80);
  const scaleMax = Math.max(100, Math.ceil((peak * 1.25) / 50) * 50);

  const producedRatio = Math.max(0, Math.min(1, produced / scaleMax));
  const consumedRatio = Math.max(0, Math.min(1, consumed / scaleMax));

  const activeSegments = Math.round(producedRatio * RA_POWER_SEGMENT_COUNT);
  const consumedSegment = Math.round(consumedRatio * RA_POWER_SEGMENT_COUNT);

  let status: PowerBarMetrics['status'] = 'optimal';
  let statusLabelTh = 'ไฟฟ้าปกติ';
  if (lowPower || produced < consumed) {
    status = 'low_power';
    statusLabelTh = 'ไฟตก!';
  } else if (produced > 0 && netPower / Math.max(1, produced) < 0.2) {
    status = 'tight';
    statusLabelTh = 'ใกล้เต็ม';
  }

  return {
    netPower,
    scaleMax,
    producedRatio,
    consumedRatio,
    activeSegments,
    consumedSegment,
    status,
    statusLabelTh,
  };
}

/**
 * Faction-Synchronized Red Alert–style Vertical Power Column HUD (Left Side).
 * Dynamically adopts the active faction's armor texture, neon color spectrum,
 * plasma surge shader, beacon trim, and reactor nomenclature while preserving
 * unmistakable low-power crimson warnings & red demand needle readability.
 */
export const RedAlertPowerBar: React.FC<RedAlertPowerBarProps> = ({
  factionId = FactionId.NovaAlliance,
  energyProduced,
  energyConsumed,
  lowPower,
  powerGrid,
  onQuickBuildPower,
  isPlacingPower = false,
}) => {
  const metrics = computeRedAlertPowerMetrics(energyProduced, energyConsumed, lowPower);
  const theme = FACTION_POWER_BAR_THEMES[factionId] ?? FACTION_POWER_BAR_THEMES[FactionId.NovaAlliance];
  const faction = FACTIONS[factionId] ?? FACTIONS[FactionId.NovaAlliance];
  const isLow = powerGrid ? powerGrid.isDeficit : metrics.status === 'low_power';
  const isOverdrive = Boolean(powerGrid?.isOverdrive);
  const isTight = !isLow && metrics.status === 'tight';
  const gridLevel = powerGrid?.level ?? (isLow ? 1 : 2);
  const boostText = powerGrid?.boostSummary ?? (isLow ? '-50%' : '100%');
  const storagePct = powerGrid
    ? Math.max(0, Math.min(100, Math.round((powerGrid.storage / Math.max(1, powerGrid.storageMax)) * 100)))
    : 100;

  // Segment indices from top (21) down to bottom (0)
  const segmentsTopDown = Array.from(
    { length: RA_POWER_SEGMENT_COUNT },
    (_, i) => RA_POWER_SEGMENT_COUNT - 1 - i,
  );

  const consumedBottomPct = Math.max(2, Math.min(96, metrics.consumedRatio * 100));

  return (
    <aside
      aria-label={`แถบพลังงานไฟฟ้า${faction.name}`}
      className={`nw-ra-power-column pointer-events-auto absolute top-[72px] bottom-[298px] left-2.5 z-25 flex w-[70px] flex-col items-center justify-between overflow-hidden rounded-xs px-1.5 py-2 select-none ${
        isLow ? 'nw-ra-power-alert' : ''
      }`}
      style={{
        backgroundImage: `${theme.patternOverlay}, ${theme.frameBg}`,
        borderColor: isLow ? '#ff1e32' : theme.frameBorder,
        boxShadow: isLow
          ? undefined
          : `inset 0 1px 0 rgba(255,255,255,0.28), inset 0 -1px 0 rgba(0,0,0,0.88), 0 10px 26px rgba(0,0,0,0.78), 0 0 20px ${theme.frameGlow}`,
      }}
      title={`ระบบไฟฟ้า${faction.name} (${theme.coreTitleTh}) — ผลิต ${Math.round(energyProduced)} MW · ใช้ ${Math.round(energyConsumed)} MW · คงเหลือ ${metrics.netPower >= 0 ? `+${metrics.netPower}` : metrics.netPower} MW`}
    >
      {/* Top Faction High-Voltage Beacon Header */}
      <div className="flex w-full flex-col items-center gap-0.5 border-b border-white/15 pb-1.5">
        <span
          className="w-full truncate rounded-[2px] border px-1 py-0.5 text-center font-display text-[9px] leading-none font-black tracking-wider"
          style={{
            borderColor: isLow ? '#ff5566' : theme.frameBorder,
            color: isLow ? '#fecdd3' : theme.netTextHex,
            backgroundColor: 'rgba(3, 8, 16, 0.72)',
          }}
        >
          {theme.shortBadgeTh}
        </span>

        <div
          className={`mt-0.5 flex h-7 w-7 items-center justify-center rounded-xs border transition-colors ${
            isLow ? 'nw-anim-alert border-red-400 bg-red-600/40 text-red-200' : ''
          }`}
          style={
            isLow
              ? { boxShadow: '0 0 14px rgba(255,30,50,0.85)' }
              : isTight
                ? {
                    borderColor: '#fbbf24',
                    backgroundColor: 'rgba(245, 158, 11, 0.28)',
                    color: '#fde68a',
                    boxShadow: '0 0 10px rgba(245,158,11,0.6)',
                  }
                : {
                    borderColor: theme.beaconBorder,
                    backgroundColor: theme.beaconBg,
                    color: theme.beaconText,
                    boxShadow: theme.beaconShadow,
                  }
          }
        >
          <Zap className="h-4 w-4 fill-current" />
        </div>

        <span className="font-display text-[10px] leading-none font-black tracking-wide text-slate-100">
          {theme.coreTitleTh}
        </span>
        <span
          className="font-display text-xs leading-tight font-black tabular-nums"
          style={{
            color: isLow ? '#fca5a5' : isTight ? '#fcd34d' : theme.netTextHex,
          }}
        >
          {metrics.netPower >= 0 ? `+${metrics.netPower}` : metrics.netPower}
        </span>
      </div>

      {/* Central Vertical Faction-Themed Segmented LED Meter + Demand Needle */}
      <div className="relative my-1.5 flex min-h-[120px] w-full flex-1 items-stretch justify-center gap-1 px-0.5">
        {/* Left Calibration Tick Rail */}
        <div className="flex w-2 flex-col justify-between py-0.5">
          {[0, 1, 2, 3, 4].map((tick) => (
            <span
              key={tick}
              className="block h-[2px] w-full"
              style={{ backgroundColor: isLow ? 'rgba(255, 100, 115, 0.75)' : theme.tickColor }}
            />
          ))}
        </div>

        {/* Armored Vertical LED Chamber */}
        <div
          className="relative flex flex-1 flex-col justify-between gap-[2px] overflow-hidden rounded-[2px] border p-[3px] shadow-[inset_0_0_12px_rgba(0,0,0,0.95)]"
          style={{
            backgroundColor: theme.chamberBg,
            borderColor: isLow ? 'rgba(255, 66, 90, 0.85)' : theme.chamberBorder,
          }}
        >
          {/* Faction Electric Plasma Surge Sweep when active */}
          {!isLow && metrics.activeSegments > 0 && (
            <div
              className="nw-ra-power-surge pointer-events-none absolute inset-x-0 bottom-0 h-16"
              style={{ background: theme.surgeGradient }}
            />
          )}

          {segmentsTopDown.map((segIndex) => {
            const isLit = segIndex < metrics.activeSegments;
            const ratio = (segIndex + 1) / RA_POWER_SEGMENT_COUNT;

            let bgStyle = 'rgba(30, 41, 59, 0.5)';
            let shadowStyle = 'none';

            if (isLit) {
              if (isLow) {
                bgStyle = 'linear-gradient(90deg, #b91c1c 0%, #ff2438 55%, #ff7a85 100%)';
                shadowStyle = '0 0 8px rgba(255, 36, 56, 0.85)';
              } else if (isTight) {
                if (segIndex < metrics.consumedSegment) {
                  bgStyle = 'linear-gradient(90deg, #d97706 0%, #fbbf24 55%, #fef08a 100%)';
                  shadowStyle = '0 0 7px rgba(251, 191, 36, 0.72)';
                } else {
                  bgStyle = 'linear-gradient(90deg, #eab308 0%, #fde047 65%, #fef9c3 100%)';
                  shadowStyle = '0 0 6px rgba(250, 204, 21, 0.65)';
                }
              } else {
                // Faction-authentic power spectrum: low -> mid -> bright upper surplus
                if (ratio > 0.72) {
                  bgStyle = theme.cellHighGrad;
                  shadowStyle = theme.cellHighGlow;
                } else if (ratio > 0.32) {
                  bgStyle = theme.cellMidGrad;
                  shadowStyle = theme.cellMidGlow;
                } else {
                  bgStyle = theme.cellLowGrad;
                  shadowStyle = theme.cellLowGlow;
                }
              }
            } else if (segIndex < metrics.consumedSegment) {
              // Unmet power demand above output: unmistakable flashing crimson deficit cells
              bgStyle = 'linear-gradient(90deg, #7f1d1d 0%, #ef4444 55%, #fca5a5 100%)';
              shadowStyle = '0 0 8px rgba(239, 68, 68, 0.9)';
            }

            return (
              <div
                key={segIndex}
                className="relative z-10 flex-1 rounded-[1px]"
                style={{
                  background: bgStyle,
                  boxShadow: shadowStyle,
                }}
              />
            );
          })}

          {/* Horizontal Red Consumption Threshold Line inside chamber */}
          <div
            className="pointer-events-none absolute inset-x-0 z-20 h-[2px] bg-[#ff2438] shadow-[0_0_8px_#ff2438]"
            style={{ bottom: `${consumedBottomPct}%` }}
          />
        </div>

        {/* Classic RA Red Triangular Demand Needle on the Right Edge */}
        <div className="relative w-2.5">
          <div
            className="pointer-events-none absolute left-0 z-30 -translate-y-1/2 transition-all duration-200"
            style={{ bottom: `${consumedBottomPct}%` }}
            title={`การใช้ไฟฟ้า: ${Math.round(energyConsumed)} MW`}
          >
            <svg width="10" height="12" viewBox="0 0 10 12" aria-hidden="true">
              <polygon
                points="0,6 9,1 9,11"
                fill="#ff1e32"
                stroke="#ffffff"
                strokeWidth="1"
              />
            </svg>
          </div>
        </div>
      </div>

      {/* Bottom Telemetry Readout: 5-Level Power Grid, Storage Reserve, Boost & Quick Build */}
      <div className="flex w-full flex-col items-center gap-1 border-t border-white/15 pt-1.5">
        {/* 5-Level Power Grid Step Indicator & Real-Time Boost Readout */}
        <div
          className="flex w-full items-center justify-between px-0.5 font-mono text-[9px] leading-none font-bold tabular-nums"
          title={
            powerGrid
              ? `Power Grid LV.${powerGrid.level}: ${powerGrid.labelTh} | ผลิตยูนิต x${powerGrid.productionMultiplier.toFixed(2)} | ก่อสร้าง x${powerGrid.constructionMultiplier.toFixed(2)} | ซ่อม x${powerGrid.repairMultiplier.toFixed(2)} | สำรอง ${powerGrid.storage}/${powerGrid.storageMax}`
              : undefined
          }
        >
          <span
            style={{
              color: isLow ? '#fca5a5' : isOverdrive ? '#fde047' : theme.producedTextHex,
            }}
          >
            LV.{gridLevel}
          </span>
          <span
            style={{
              color: isLow
                ? '#f87171'
                : gridLevel >= 5
                  ? '#fde047'
                  : gridLevel >= 3
                    ? '#38bdf8'
                    : '#cbd5e1',
            }}
          >
            {boostText}
          </span>
        </div>

        {/* 5-Pip Level Strip */}
        <div className="grid w-full grid-cols-5 gap-[2px] px-0.5">
          {([1, 2, 3, 4, 5] as const).map((lv) => {
            const active = lv <= gridLevel;
            const bg = !active
              ? 'rgba(30,41,59,0.7)'
              : isLow
                ? '#ef4444'
                : lv === 5
                  ? '#facc15'
                  : lv >= 3
                    ? '#38bdf8'
                    : theme.producedTextHex;
            return <span key={lv} className="h-[3px] rounded-[1px]" style={{ backgroundColor: bg }} />;
          })}
        </div>

        {/* Reserve Capacitor Storage Mini-Bar */}
        {powerGrid && (
          <div
            className="w-full px-0.5"
            title={`พลังงานสำรอง (Power Storage): ${powerGrid.storage}/${powerGrid.storageMax} (${storagePct}%)`}
          >
            <div className="h-[3px] w-full overflow-hidden rounded-[1px] bg-slate-900">
              <div
                className="h-full transition-all duration-200"
                style={{
                  width: `${storagePct}%`,
                  backgroundColor: isLow ? '#ef4444' : isOverdrive ? '#facc15' : '#38bdf8',
                }}
              />
            </div>
          </div>
        )}

        <div className="w-full text-center font-mono text-[11px] leading-tight tabular-nums">
          <div className="font-bold" style={{ color: isLow ? '#fca5a5' : theme.producedTextHex }}>
            {Math.round(energyProduced)}
          </div>
          <div className="text-[10px] text-rose-300">/{Math.round(energyConsumed)}MW</div>
        </div>
        <div
          className="w-full rounded-[2px] py-0.5 text-center font-display text-[9px] leading-none font-black"
          style={
            isLow
              ? { backgroundColor: '#dc2626', color: '#ffffff' }
              : isOverdrive
                ? { backgroundColor: 'rgba(250, 204, 21, 0.28)', color: '#fef08a' }
                : isTight
                  ? { backgroundColor: 'rgba(245, 158, 11, 0.26)', color: '#fde68a' }
                  : { backgroundColor: theme.statusBg, color: theme.statusText }
          }
        >
          {powerGrid ? (isOverdrive ? 'โอเวอร์ไดรฟ์' : isLow ? 'ไฟตก -50%' : `ระดับ ${gridLevel}`) : metrics.statusLabelTh}
        </div>
        <button
          type="button"
          onClick={onQuickBuildPower}
          title={`คลิกเพื่อสร้างโรงไฟฟ้า${faction.name}ทันที`}
          className={`flex w-full cursor-pointer items-center justify-center rounded-xs border py-1 font-display text-[11px] leading-none font-black transition-colors ${
            isPlacingPower
              ? 'nw-red-tab-active'
              : isLow
                ? 'nw-red-tab-active nw-anim-alert'
                : 'hover:brightness-125'
          }`}
          style={
            isPlacingPower || isLow
              ? undefined
              : {
                  borderColor: theme.buttonBorder,
                  backgroundColor: theme.buttonBg,
                  color: theme.buttonText,
                }
          }
        >
          +ไฟ
        </button>
      </div>
    </aside>
  );
};
