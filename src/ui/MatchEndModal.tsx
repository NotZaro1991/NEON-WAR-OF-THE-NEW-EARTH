import React, { useEffect, useState } from 'react';
import { Award, RotateCcw, Settings2, Skull, Square, Volume2 } from 'lucide-react';
import { thaiVoiceEngine, VoicePlaybackStatus } from '../game/audio/ThaiVoiceActingEngine';
import { MatchOutcome, SimulationSnapshot } from '../game/simulation/types';

interface MatchEndModalProps {
  snapshot: SimulationSnapshot;
  onReplay: () => void;
  onConfigureNew: () => void;
}

function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const MatchEndModal: React.FC<MatchEndModalProps> = ({
  snapshot,
  onReplay,
  onConfigureNew,
}) => {
  const [voiceStatus, setVoiceStatus] = useState<VoicePlaybackStatus>({ state: 'idle' });

  useEffect(() => {
    const unsub = thaiVoiceEngine.subscribeVoiceStatus(setVoiceStatus);
    return unsub;
  }, []);

  if (snapshot.outcome === MatchOutcome.Ongoing) return null;

  const isVictory = snapshot.outcome === MatchOutcome.Victory;
  const isSpeakingSummary =
    voiceStatus.state !== 'idle' && voiceStatus.sourceTag === 'match_end_summary';

  const handleToggleSummaryVoice = () => {
    if (isSpeakingSummary) {
      thaiVoiceEngine.stopCurrentSpeech();
      return;
    }
    const mins = Math.floor(snapshot.elapsedSeconds / 60);
    const secs = Math.floor(snapshot.elapsedSeconds % 60);
    const text = isVictory
      ? `ชัยชนะเด็ดขาด! กองกำลังของคุณเข้าควบคุมพื้นที่ยุทธศาสตร์ได้สำเร็จ ใช้เวลาการรบ ${mins} นาที ${secs} วินาที ทำลายศัตรูได้ ${snapshot.stats.enemiesDestroyed} หน่วย ผลิตกองกำลังทั้งหมด ${snapshot.stats.unitsProduced} หน่วย และเก็บแร่คริสตัลได้ ${Math.round(snapshot.stats.crystalsHarvested)} หน่วย`
      : `ฐานบัญชาการถูกทำลาย ศูนย์บัญชาการหลักทั้งหมดพ่ายแพ้ต่อกองกำลังศัตรู ระยะเวลาการรบ ${mins} นาที ${secs} วินาที ทำลายศัตรูได้ ${snapshot.stats.enemiesDestroyed} หน่วย โปรดจัดทัพและกลับมาชิงชัยใหม่อีกครั้ง`;
    thaiVoiceEngine.speakThaiBriefing({
      text,
      factionId: 'narrator',
      speaker: 'ผู้บรรยายสรุปยุทธการ',
      sourceTag: 'match_end_summary',
      force: true,
      useRadioFx: false,
    });
  };

  return (
    <div className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-slate-950/82 p-2 sm:p-4">
      <div
        className={`max-h-[94dvh] w-full max-w-lg overflow-y-auto rounded-lg border-2 bg-slate-900 p-4 shadow-2xl sm:p-7 ${
          isVictory
            ? 'border-emerald-400/75 shadow-emerald-500/20'
            : 'border-rose-500/75 shadow-rose-500/20'
        }`}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <div
              className={`rounded-lg p-3.5 ${
                isVictory ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-400'
              }`}
            >
              {isVictory ? <Award className="h-9 w-9" /> : <Skull className="h-9 w-9" />}
            </div>
            <div>
              <h2
                className={`font-display text-3xl font-bold tracking-wide ${
                  isVictory ? 'text-emerald-300' : 'text-rose-400'
                }`}
              >
                {isVictory ? 'ชัยชนะเด็ดขาด!' : 'ฐานบัญชาการถูกทำลาย'}
              </h2>
              <p className="mt-1 text-sm text-slate-200">
                {isVictory
                  ? 'กองกำลังของคุณเข้าควบคุมพื้นที่ยุทธศาสตร์นีออนไทบีเรียนได้สำเร็จ'
                  : 'ศูนย์บัญชาการหลักทั้งหมดพ่ายแพ้ต่อกองกำลังศัตรู'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleToggleSummaryVoice}
            className="flex shrink-0 cursor-pointer items-center gap-1.5 rounded border border-sky-400/55 bg-sky-500/15 px-2.5 py-1.5 text-xs font-bold text-sky-200 hover:bg-sky-500/30 hover:text-white"
          >
            {isSpeakingSummary ? (
              <>
                <Square className="h-3 w-3 fill-current" />
                หยุด
              </>
            ) : (
              <>
                <Volume2 className="h-3.5 w-3.5" />
                ฟังสรุป
              </>
            )}
          </button>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 text-sm">
          <div className="rounded border border-slate-700/80 bg-slate-950/75 p-3">
            <div className="text-slate-300">ระยะเวลาการรบ</div>
            <div className="mt-1 font-mono text-xl font-bold text-cyan-300">
              {formatDuration(snapshot.elapsedSeconds)}
            </div>
          </div>
          <div className="rounded border border-slate-700/80 bg-slate-950/75 p-3">
            <div className="text-slate-300">ศัตรูที่ทำลายได้</div>
            <div className="mt-1 font-mono text-xl font-bold text-rose-300">
              {snapshot.stats.enemiesDestroyed}
            </div>
          </div>
          <div className="rounded border border-slate-700/80 bg-slate-950/75 p-3">
            <div className="text-slate-300">ยูนิตที่ผลิตทั้งหมด</div>
            <div className="mt-1 font-mono text-xl font-bold text-slate-100">
              {snapshot.stats.unitsProduced}
            </div>
          </div>
          <div className="rounded border border-slate-700/80 bg-slate-950/75 p-3">
            <div className="text-slate-300">คริสตัลที่ขุดได้</div>
            <div className="mt-1 font-mono text-xl font-bold text-emerald-300">
              {Math.round(snapshot.stats.crystalsHarvested)}
            </div>
          </div>
        </div>

        <div className="mt-6 flex gap-3">
          <button
            onClick={onReplay}
            className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded border border-emerald-400/60 bg-emerald-500/20 py-3 text-base font-bold text-emerald-200 hover:bg-emerald-500/35"
          >
            <RotateCcw className="h-4 w-4" />
            รบซ้ำแผนที่เดิม
          </button>
          <button
            onClick={onConfigureNew}
            className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded border border-cyan-400/60 bg-cyan-500/20 py-3 text-base font-bold text-cyan-200 hover:bg-cyan-500/35"
          >
            <Settings2 className="h-4 w-4" />
            สร้างแผนที่ใหม่
          </button>
        </div>
      </div>
    </div>
  );
};
