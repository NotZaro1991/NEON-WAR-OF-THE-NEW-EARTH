import React, { useEffect } from 'react';
import { AlertTriangle, Crosshair, Radiation, X } from 'lucide-react';
import { NuclearWeaponSpec } from '../game/data/tacticalSystems';
import { TileCoord } from '../game/simulation/types';

interface NuclearConfirmationModalProps {
  target: TileCoord;
  nuclearSpec: NuclearWeaponSpec;
  onConfirm: () => void;
  onCancel: () => void;
}

export const NuclearConfirmationModal: React.FC<NuclearConfirmationModalProps> = ({
  target,
  nuclearSpec,
  onConfirm,
  onCancel,
}) => {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onCancel();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        onConfirm();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onConfirm, onCancel]);

  return (
    <div
      className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-slate-950/78 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="ยืนยันการยิงขีปนาวุธนิวเคลียร์"
    >
      <div className="relative w-full max-w-md overflow-hidden rounded-sm border-2 border-rose-500/80 bg-[#080d18] shadow-[0_0_50px_rgba(239,68,68,0.42)]">
        {/* Top Hazard Strip */}
        <div className="flex items-center justify-between border-b border-rose-500/40 bg-rose-950/55 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <Radiation className="h-5 w-5 text-amber-300" />
            <div>
              <div className="font-display text-[10px] font-black tracking-widest text-rose-300 uppercase">
                NUCLEAR LAUNCH AUTHORIZATION
              </div>
              <h2 className="font-display text-base font-black text-white">
                ยืนยันการยิง {nuclearSpec.nameTh}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="cursor-pointer rounded-xs border border-slate-700 bg-slate-900 p-1.5 text-slate-300 hover:border-rose-400 hover:text-white"
            aria-label="ยกเลิก"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Tactical Target Telemetry */}
        <div className="space-y-3 p-4 text-sm">
          <p className="text-xs leading-relaxed text-slate-300">{nuclearSpec.descriptionTh}</p>

          <div className="grid grid-cols-3 gap-2 rounded-xs border border-slate-800 bg-slate-950/85 p-3 text-center">
            <div>
              <div className="text-[10px] font-bold text-slate-400 uppercase">พิกัดเป้าหมาย</div>
              <div className="mt-0.5 flex items-center justify-center gap-1 font-mono text-sm font-black text-amber-300 tabular-nums">
                <Crosshair className="h-3.5 w-3.5" />
                {Math.round(target.col)}, {Math.round(target.row)}
              </div>
            </div>
            <div>
              <div className="text-[10px] font-bold text-slate-400 uppercase">รัศมีทำลายล้าง</div>
              <div className="mt-0.5 font-mono text-sm font-black text-rose-300 tabular-nums">
                {nuclearSpec.blastRadius} ช่อง
              </div>
            </div>
            <div>
              <div className="text-[10px] font-bold text-slate-400 uppercase">ความเสียหาย</div>
              <div className="mt-0.5 font-mono text-sm font-black text-white tabular-nums">
                {nuclearSpec.damage}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xs border border-amber-500/35 bg-amber-950/25 px-3 py-2 text-xs">
            <span className="flex items-center gap-1.5 font-bold text-amber-200">
              <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400" />
              ทรัพยากรที่ใช้ในการยิง
            </span>
            <span className="font-mono font-black text-white tabular-nums">
              {nuclearSpec.quantumCoreCost} QC · {nuclearSpec.nuclearCrystalCost} Crystal
            </span>
          </div>
        </div>

        {/* Action Footer */}
        <div className="flex items-center justify-end gap-2.5 border-t border-slate-800 bg-slate-950/90 px-4 py-3">
          <button
            type="button"
            onClick={onCancel}
            className="cursor-pointer rounded-xs border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-bold whitespace-nowrap text-slate-200 hover:border-slate-500 hover:text-white"
          >
            ยกเลิก [ESC]
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="flex cursor-pointer items-center gap-2 rounded-xs border border-rose-400 bg-gradient-to-r from-rose-700 to-amber-600 px-5 py-2 text-xs font-black whitespace-nowrap text-white shadow-[0_0_20px_rgba(239,68,68,0.5)] hover:brightness-110"
          >
            <Radiation className="h-4 w-4" />
            ยืนยันปล่อยขีปนาวุธ [ENTER]
          </button>
        </div>
      </div>
    </div>
  );
};
