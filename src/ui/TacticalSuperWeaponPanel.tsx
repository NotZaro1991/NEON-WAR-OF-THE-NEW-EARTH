import React, { useState } from 'react';
import { AlertTriangle, Lock, Zap } from 'lucide-react';
import {
  SUPER_WEAPON_CONFIGS,
  SUPER_WEAPON_ORDER,
  TacticalSuperWeaponId,
} from '../game/data/superWeaponData';
import { TacticalSuperWeaponStatus } from '../game/simulation/types';

interface TacticalSuperWeaponPanelProps {
  statuses: Record<TacticalSuperWeaponId, TacticalSuperWeaponStatus>;
  superweaponMode: boolean;
  radarTargetMode: boolean;
  onTriggerSuperWeapon: (id: TacticalSuperWeaponId) => void;
  compact?: boolean;
  align?: 'left' | 'right';
  fullWidth?: boolean;
}

export const TacticalSuperWeaponPanel: React.FC<TacticalSuperWeaponPanelProps> = ({
  statuses,
  superweaponMode,
  radarTargetMode,
  onTriggerSuperWeapon,
  compact = false,
  align = 'right',
  fullWidth = false,
}) => {
  const [hoveredId, setHoveredId] = useState<TacticalSuperWeaponId | null>(null);
  const hoveredCfg = hoveredId ? SUPER_WEAPON_CONFIGS[hoveredId] : null;
  const hoveredStatus = hoveredId ? statuses[hoveredId] : null;

  return (
    <div
      className={`pointer-events-auto relative flex flex-col ${
        align === 'left' ? 'items-start' : 'items-end'
      } ${fullWidth ? 'w-full' : ''}`}
    >
      {/* Hover Tactical Tooltip (anchored neatly above the Super Weapon Control Bar) */}
      {hoveredCfg && hoveredStatus && (
        <div
          className={`pointer-events-none absolute bottom-full z-40 mb-2 w-[310px] rounded-xs border bg-[#060f1e]/96 p-3 text-left shadow-2xl ${
            align === 'left' ? 'left-0' : 'right-0'
          }`}
          style={{
            borderColor: hoveredCfg.accentHex,
            boxShadow: `0 8px 28px rgba(0,0,0,0.72), 0 0 18px ${hoveredCfg.glowRgba}`,
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span
                className="font-display text-xs font-black tracking-wider uppercase"
                style={{ color: hoveredCfg.accentHex }}
              >
                {hoveredCfg.code}
              </span>
              <span className="text-xs font-bold text-white">{hoveredCfg.nameTh}</span>
            </div>
            <span className="rounded-xs border border-slate-600 bg-slate-900 px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-200">
              [{hoveredCfg.hotkey}]
            </span>
          </div>

          <p className="mt-1.5 text-[11px] leading-snug text-slate-300">
            {hoveredCfg.descriptionTh}
          </p>

          <div className="mt-2 flex flex-wrap items-center gap-2 border-t border-slate-800 pt-2 text-[11px] font-bold tabular-nums">
            {hoveredStatus.creditCost > 0 && (
              <span className="text-amber-300">CR {hoveredStatus.creditCost}</span>
            )}
            {hoveredStatus.quantumCoreCost > 0 && (
              <span className="text-cyan-300">QC {hoveredStatus.quantumCoreCost}</span>
            )}
            <span className="text-slate-400">
              CD {Math.round(hoveredStatus.cooldownTotal)}s
            </span>
            {hoveredCfg.radiusTiles > 0 && (
              <span className="text-emerald-300">รัศมี {hoveredCfg.radiusTiles} ช่อง</span>
            )}
          </div>

          {hoveredStatus.reasonTh && hoveredStatus.state !== 'ready' && (
            <div className="mt-1.5 flex items-center gap-1.5 text-[11px] font-bold text-amber-300">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
              <span>{hoveredStatus.reasonTh}</span>
            </div>
          )}
        </div>
      )}

      {/* Metallic Sci-Fi Super Weapon Control Dock */}
      <div
        className={`nw-hud-bevel-frame relative flex items-center gap-2 rounded-xs ${
          compact
            ? 'px-2 py-1.5'
            : fullWidth
              ? 'w-full justify-between px-2.5 py-2'
              : 'w-[388px] justify-between px-2.5 py-2'
        }`}
      >
        {!compact && (
          <div className="flex flex-col justify-center pr-1">
            <span className="font-display text-[10px] font-black tracking-widest text-cyan-300 uppercase">
              SUPER WEAPONS
            </span>
            <span className="text-[11px] font-bold whitespace-nowrap text-slate-300">
              ศูนย์อาวุธพิเศษ
            </span>
          </div>
        )}

        <div className="flex items-center gap-2">
          {SUPER_WEAPON_ORDER.map((id) => {
            const cfg = SUPER_WEAPON_CONFIGS[id];
            const st = statuses[id];
            const isTargeting =
              (id === 'nuclear' && superweaponMode) || (id === 'radar' && radarTargetMode);
            const isActiveBuff = st.activeRemaining > 0.1;
            const isReady = st.state === 'ready';
            const isCooldown = st.state === 'cooldown';
            const isInsufficient = st.state === 'insufficient_energy';
            const isDisabled = st.state === 'disabled';

            const canClick = isReady || isTargeting;
            const cooldownRatio =
              st.cooldownTotal > 0 ? Math.min(1, st.cooldownRemaining / st.cooldownTotal) : 0;

            return (
              <button
                key={id}
                type="button"
                disabled={isCooldown}
                onClick={() => {
                  if (isCooldown) return;
                  onTriggerSuperWeapon(id);
                }}
                onMouseEnter={() => setHoveredId(id)}
                onMouseLeave={() => setHoveredId((cur) => (cur === id ? null : cur))}
                className={`group relative flex flex-col items-center justify-end overflow-hidden rounded-xs border-2 transition-all duration-150 ${
                  compact ? 'h-[58px] w-[62px]' : 'h-[76px] w-[82px]'
                } ${
                  canClick
                    ? 'cursor-pointer hover:-translate-y-0.5 active:translate-y-0'
                    : isCooldown
                      ? 'cursor-not-allowed opacity-90'
                      : 'cursor-pointer opacity-75'
                }`}
                style={{
                  borderColor: isTargeting
                    ? '#fde047'
                    : isActiveBuff
                      ? cfg.accentHex
                      : isReady
                        ? cfg.accentHex
                        : isInsufficient
                          ? 'rgba(245, 158, 11, 0.72)'
                          : 'rgba(71, 85, 105, 0.75)',
                  boxShadow: isTargeting
                    ? `0 0 18px rgba(253, 224, 71, 0.75), inset 0 0 12px rgba(253, 224, 71, 0.35)`
                    : isReady || isActiveBuff
                      ? `0 0 14px ${cfg.glowRgba}, inset 0 0 10px rgba(255,255,255,0.12)`
                      : 'inset 0 2px 6px rgba(0,0,0,0.75)',
                  backgroundColor: '#07101f',
                }}
              >
                {/* High-Res Bespoke Weapon Icon Artwork */}
                <img
                  src={cfg.iconUrl}
                  alt={cfg.nameTh}
                  className={`absolute inset-0 h-full w-full object-cover transition-transform duration-200 ${
                    isReady || isTargeting || isActiveBuff
                      ? 'brightness-105 group-hover:scale-105'
                      : 'grayscale-[68%] brightness-[0.48]'
                  }`}
                />

                {/* Metallic Bevel Rim Overlay */}
                <div
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(255,255,255,0.14) 0%, rgba(4,10,22,0.12) 48%, rgba(3,8,18,0.92) 100%)',
                  }}
                />

                {/* Cooldown Vertical Curtain Progress Overlay */}
                {isCooldown && (
                  <div
                    className="pointer-events-none absolute inset-x-0 bottom-0 bg-slate-950/78 transition-all duration-200"
                    style={{ height: `${Math.round(cooldownRatio * 100)}%` }}
                  />
                )}

                {/* Top-Left Hotkey Chip */}
                <span className="pointer-events-none absolute top-1 left-1 rounded-xs bg-slate-950/88 px-1 py-0.5 font-mono text-[9px] leading-none font-black text-slate-200">
                  {cfg.hotkey}
                </span>

                {/* Top-Right Status Icon / Charge Indicator */}
                {isDisabled ? (
                  <span className="pointer-events-none absolute top-1 right-1 rounded-xs bg-slate-950/88 p-0.5 text-slate-400">
                    <Lock className="h-2.5 w-2.5" />
                  </span>
                ) : isInsufficient ? (
                  <span className="pointer-events-none absolute top-1 right-1 rounded-xs bg-amber-950/90 p-0.5 text-amber-300">
                    <Zap className="h-2.5 w-2.5" />
                  </span>
                ) : isActiveBuff ? (
                  <span
                    className="pointer-events-none absolute top-1 right-1 rounded-xs px-1 py-0.5 font-mono text-[9px] leading-none font-black text-slate-950 tabular-nums"
                    style={{ backgroundColor: cfg.accentHex }}
                  >
                    {Math.ceil(st.activeRemaining)}s
                  </span>
                ) : null}

                {/* Center Cooldown / Charge Numeric Readout */}
                {isCooldown && (
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center pb-3">
                    <span className="rounded-xs bg-slate-950/85 px-1.5 py-0.5 font-mono text-xs font-black text-white tabular-nums">
                      {id === 'nuclear'
                        ? `${Math.round(st.chargePct * 100)}%`
                        : st.cooldownRemaining >= 60
                          ? `${Math.floor(Math.ceil(st.cooldownRemaining) / 60)}:${String(
                              Math.ceil(st.cooldownRemaining) % 60,
                            ).padStart(2, '0')}`
                          : `${Math.ceil(st.cooldownRemaining)}s`}
                    </span>
                  </div>
                )}

                {/* Bottom Metallic Code Label */}
                <div className="relative z-10 w-full px-1 pb-1 text-center">
                  <div
                    className="font-display text-[10px] leading-tight font-black tracking-wider uppercase drop-shadow-[0_1px_3px_rgba(0,0,0,0.95)]"
                    style={{
                      color: isTargeting
                        ? '#fde047'
                        : isReady || isActiveBuff
                          ? '#ffffff'
                          : isInsufficient
                            ? '#fcd34d'
                            : '#94a3b8',
                    }}
                  >
                    {cfg.code}
                  </div>
                  {!compact && (
                    <div className="truncate text-[9px] leading-tight font-bold text-slate-300">
                      {isTargeting
                        ? 'เลือกพิกัด'
                        : isActiveBuff
                          ? 'กำลังทำงาน'
                          : isReady
                            ? 'พร้อมยิง'
                            : isInsufficient
                              ? 'พลังงานไม่พอ'
                              : isDisabled
                                ? 'ล็อกอยู่'
                                : 'กำลังชาร์จ'}
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
