import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Award, Medal, X } from 'lucide-react';
import {
  MEDAL_TIER_META,
  type AchievementToastPayload,
} from '../game/data/achievements';
import {
  FACTION_HONOR_SPECIALIZATIONS,
  MEDAL_RARITY_META,
  type MedalAwardNotification,
} from '../game/data/militaryHonors';
import { MedalEmblemSvg } from './MedalEmblemSvg';
import { MilitaryMedalIcon2D } from './MilitaryMedalIcon2D';

interface AchievementToastStackProps {
  toasts: AchievementToastPayload[];
  medalNotifications?: MedalAwardNotification[];
  onDismiss: (toastId: string) => void;
  onDismissMedal?: (notificationId: string) => void;
  onOpenMedals: () => void;
}

export const AchievementToastStack: React.FC<AchievementToastStackProps> = ({
  toasts,
  medalNotifications = [],
  onDismiss,
  onDismissMedal,
  onOpenMedals,
}) => {
  if (toasts.length === 0 && medalNotifications.length === 0) return null;

  return (
    <div
      className="pointer-events-none fixed top-16 left-1/2 z-[120] flex w-full max-w-md -translate-x-1/2 flex-col gap-2 px-3 sm:top-18"
      role="status"
      aria-live="polite"
    >
      <AnimatePresence>
        {medalNotifications.slice(0, 2).map((notif) => {
          const rarityMeta = MEDAL_RARITY_META[notif.medal.rarity];
          const facSpec = FACTION_HONOR_SPECIALIZATIONS[notif.factionId];
          return (
            <motion.div
              key={notif.notificationId}
              initial={{ opacity: 0, y: -16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.96 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-auto relative overflow-hidden rounded-sm border bg-[#08121F]/96 shadow-[0_14px_40px_rgba(0,0,0,0.82)]"
              style={{ borderColor: rarityMeta.borderHex }}
            >
              <div
                className="h-0.5 w-full"
                style={{ backgroundColor: rarityMeta.borderHex }}
              />
              <div className="flex items-center gap-3 px-3.5 py-2.5">
                <button
                  type="button"
                  onClick={() => {
                    onDismissMedal?.(notif.notificationId);
                    onOpenMedals();
                  }}
                  className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 text-left"
                >
                  <div
                    className="flex h-13 w-13 shrink-0 items-center justify-center rounded-sm border bg-slate-950"
                    style={{ borderColor: rarityMeta.borderHex }}
                  >
                    <MilitaryMedalIcon2D medal={notif.medal} size={46} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div
                      className="flex items-center gap-1.5 font-mono text-[10px] font-bold tracking-wider uppercase"
                      style={{ color: facSpec.accentHex }}
                    >
                      <Medal className="h-3.5 w-3.5 shrink-0" />
                      <span>
                        เกียรติยศทางการทหาร · {facSpec.factionNameEn} ({rarityMeta.labelTh})
                      </span>
                    </div>
                    <div className="mt-0.5 truncate font-display text-sm font-extrabold text-white">
                      {notif.medal.nameTh}
                    </div>
                    <div className="mt-0.5 line-clamp-1 text-xs text-slate-300">
                      {notif.unitNameTh} · โบนัส +{Math.round(notif.medal.bonusPct * 100)}%
                    </div>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => onDismissMedal?.(notif.notificationId)}
                  aria-label="ปิดการแจ้งเตือนเหรียญตรา"
                  className="shrink-0 cursor-pointer rounded-xs p-1 text-slate-400 hover:bg-white/10 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </motion.div>
          );
        })}

        {toasts.slice(0, 2).map((item) => {
          const { definition } = item;
          const tierMeta = MEDAL_TIER_META[definition.tier];

          return (
            <motion.div
              key={item.toastId}
              initial={{ opacity: 0, y: -14, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.97 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-auto relative overflow-hidden rounded-sm border bg-[#07111f]/95 shadow-[0_14px_40px_rgba(0,0,0,0.75)]"
              style={{
                borderColor: tierMeta.borderHex,
              }}
            >
              <div
                className="h-0.5 w-full"
                style={{ backgroundColor: tierMeta.accentHex }}
              />

              <div className="flex items-center gap-3 px-3.5 py-2.5">
                <button
                  type="button"
                  onClick={() => {
                    onDismiss(item.toastId);
                    onOpenMedals();
                  }}
                  className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 text-left"
                >
                  <div
                    className="flex h-13 w-13 shrink-0 items-center justify-center rounded-sm border"
                    style={{
                      borderColor: tierMeta.borderHex,
                      backgroundColor: tierMeta.bgTint,
                    }}
                  >
                    <MedalEmblemSvg
                      tier={definition.tier}
                      emblem={definition.emblem}
                      size={46}
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div
                      className="flex items-center gap-1.5 text-[11px] font-bold tracking-[0.14em] uppercase"
                      style={{ color: tierMeta.accentHex }}
                    >
                      <Award className="h-3.5 w-3.5 shrink-0" />
                      <span>ปลดล็อกเหรียญกล้าหาญ · {tierMeta.labelTh}</span>
                    </div>
                    <div className="mt-0.5 truncate font-display text-base font-bold text-white">
                      {definition.titleTh}
                    </div>
                    <div className="mt-0.5 line-clamp-1 text-xs text-slate-300">
                      {definition.descriptionTh}
                    </div>
                  </div>

                  <div className="shrink-0 text-right font-mono">
                    <div
                      className="text-xs font-bold tabular-nums"
                      style={{ color: tierMeta.accentHex }}
                    >
                      +{definition.points} PT
                    </div>
                    <div className="mt-0.5 text-[10px] text-slate-400">คลิกดูเหรียญ</div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => onDismiss(item.toastId)}
                  aria-label="ปิดการแจ้งเตือนเหรียญตรา"
                  className="shrink-0 cursor-pointer rounded-xs p-1 text-slate-400 hover:bg-white/10 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};
