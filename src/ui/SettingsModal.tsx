import React, { useState } from 'react';
import {
  Camera,
  RotateCcw,
  Sliders,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import {
  DEFAULT_GAME_SETTINGS,
  GameSettings,
  GraphicsQualityPreset,
  QUALITY_PRESET_PATCHES,
} from '../game/data/gameSettings';

interface SettingsModalProps {
  settings: GameSettings;
  onChange: (next: GameSettings) => void;
  onClose: () => void;
}

type SettingsTab = 'graphics' | 'controls' | 'audio';

const PRESET_LIST: Array<{ id: GraphicsQualityPreset; labelTh: string; descTh: string }> = [
  { id: 'low', labelTh: 'ต่ำ (ลื่นไหล)', descTh: 'ปิด Post Process และเศษซากเพื่อเฟรมเรตสูงสุด' },
  { id: 'medium', labelTh: 'กลาง', descTh: 'เปิด Bloom + Decal + Chaos Physics มาตรฐาน' },
  { id: 'high', labelTh: 'สูง', descTh: 'เปิด Niagara Fluids ควันและเอฟเฟกต์ครบระบบ' },
  { id: 'cinematic', labelTh: 'ภาพยนตร์ (Ultra)', descTh: 'แสงนีออน Bloom และ VFX จัดเต็มระดับภาพยนตร์' },
];

const SPEED_OPTIONS = [0.5, 1, 1.5, 2];

export const SettingsModal: React.FC<SettingsModalProps> = ({
  settings,
  onChange,
  onClose,
}) => {
  const [tab, setTab] = useState<SettingsTab>('graphics');

  const patch = (partial: Partial<GameSettings>) => {
    onChange({ ...settings, ...partial });
  };

  const applyPreset = (preset: GraphicsQualityPreset) => {
    onChange({ ...settings, ...QUALITY_PRESET_PATCHES[preset] });
  };

  return (
    <div className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-slate-950/82 p-2 sm:p-4">
      <div className="flex max-h-[95dvh] w-full max-w-3xl flex-col overflow-hidden rounded-lg border border-cyan-400/50 bg-slate-900 shadow-[0_0_45px_rgba(34,211,238,0.2)]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-cyan-400/25 bg-slate-950 px-3.5 py-2.5 sm:px-6 sm:py-4">
          <div>
            <div className="text-[10px] font-semibold text-cyan-400 sm:text-xs">
              NEON TIBERIAN · ศูนย์ควบคุมระบบเกม
            </div>
            <h2 className="font-display text-base font-bold text-white sm:text-xl">
              ตั้งค่าเกม กราฟิก Niagara VFX และระบบควบคุม
            </h2>
          </div>
          <button
            onClick={onClose}
            className="cursor-pointer rounded border border-slate-700 bg-slate-900 p-2 text-slate-300 hover:border-cyan-400 hover:text-white"
            title="ปิดหน้าต่างตั้งค่า"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Category Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto border-b border-slate-800 bg-slate-950/70 px-3.5 py-2 sm:px-6 sm:py-2.5">
          <button
            onClick={() => setTab('graphics')}
            className={`flex shrink-0 cursor-pointer items-center gap-1.5 rounded px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors sm:gap-2 sm:px-3.5 sm:py-2 sm:text-sm ${
              tab === 'graphics'
                ? 'bg-cyan-500/25 text-cyan-100 ring-1 ring-cyan-400/60'
                : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            กราฟิก · Niagara · Post Process
          </button>
          <button
            onClick={() => setTab('controls')}
            className={`flex shrink-0 cursor-pointer items-center gap-1.5 rounded px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors sm:gap-2 sm:px-3.5 sm:py-2 sm:text-sm ${
              tab === 'controls'
                ? 'bg-cyan-500/25 text-cyan-100 ring-1 ring-cyan-400/60'
                : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
            }`}
          >
            <Camera className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            กล้องและแถบยูนิต
          </button>
          <button
            onClick={() => setTab('audio')}
            className={`flex shrink-0 cursor-pointer items-center gap-1.5 rounded px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors sm:gap-2 sm:px-3.5 sm:py-2 sm:text-sm ${
              tab === 'audio'
                ? 'bg-cyan-500/25 text-cyan-100 ring-1 ring-cyan-400/60'
                : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
            }`}
          >
            <Volume2 className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            เสียงและความเร็วเกม
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-4 overflow-y-auto p-3.5 text-sm sm:space-y-5 sm:p-6">
          {tab === 'graphics' && (
            <>
              <div>
                <div className="mb-2.5 font-bold text-cyan-300">ระดับคุณภาพภาพยนตร์ (Quality Preset)</div>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {PRESET_LIST.map((p) => {
                    const active = settings.qualityPreset === p.id;
                    return (
                      <button
                        key={p.id}
                        onClick={() => applyPreset(p.id)}
                        title={p.descTh}
                        className={`cursor-pointer rounded border p-3 text-left transition-colors ${
                          active
                            ? 'border-cyan-400 bg-cyan-500/20 text-white'
                            : 'border-slate-800 bg-slate-950/70 text-slate-200 hover:border-slate-600'
                        }`}
                      >
                        <div className="font-bold">{p.labelTh}</div>
                        <div className="mt-1 line-clamp-2 text-xs leading-snug text-slate-300">
                          {p.descTh}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Post Process & MPC Sliders */}
              <div className="grid gap-4 rounded border border-slate-800 bg-slate-950/70 p-4 sm:grid-cols-2">
                <div>
                  <div className="flex justify-between">
                    <span className="font-semibold text-slate-100">Post Process Bloom (แสงนีออน)</span>
                    <span className="font-mono font-bold text-cyan-300">
                      {Math.round(settings.bloomIntensity * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1.5}
                    step={0.05}
                    value={settings.bloomIntensity}
                    onChange={(e) => patch({ bloomIntensity: Number(e.target.value) })}
                    className="mt-2 w-full accent-cyan-400"
                  />
                </div>

                <div>
                  <div className="flex justify-between">
                    <span className="font-semibold text-slate-100">Post Process Exposure (แสงภาพยนตร์)</span>
                    <span className="font-mono font-bold text-cyan-300">{settings.exposure.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min={0.85}
                    max={1.55}
                    step={0.05}
                    value={settings.exposure}
                    onChange={(e) => patch({ exposure: Number(e.target.value) })}
                    className="mt-2 w-full accent-cyan-400"
                  />
                </div>

                <div>
                  <div className="flex justify-between">
                    <span className="font-semibold text-slate-100">MPC พลังงานรวม (Material Parameter)</span>
                    <span className="font-mono font-bold text-emerald-300">
                      {Math.round(settings.mpcEnergyIntensity * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0.5}
                    max={2.0}
                    step={0.05}
                    value={settings.mpcEnergyIntensity}
                    onChange={(e) => patch({ mpcEnergyIntensity: Number(e.target.value) })}
                    className="mt-2 w-full accent-emerald-400"
                  />
                </div>

                <div>
                  <div className="flex justify-between">
                    <span className="font-semibold text-slate-100">ความหนาแน่น Niagara Particles</span>
                    <span className="font-mono font-bold text-amber-300">
                      {Math.round(settings.particleDensity * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0.4}
                    max={1.5}
                    step={0.1}
                    value={settings.particleDensity}
                    onChange={(e) => patch({ particleDensity: Number(e.target.value) })}
                    className="mt-2 w-full accent-amber-400"
                  />
                </div>
              </div>

              {/* Individual VFX Pipeline Toggles */}
              <div className="grid gap-3 sm:grid-cols-2">
                {(
                  [
                    {
                      key: 'postProcessBloom',
                      title: 'Post Process Cinematic Bloom',
                      desc: 'เปิดแสงฟุ้งระดับภาพยนตร์สำหรับลำแสงและแกนพลังงาน',
                    },
                    {
                      key: 'decalsEnabled',
                      title: 'Decal รอยไหม้และรอยกระสุน',
                      desc: 'สร้างรอยไหม้และหลุมระเบิดค้างบนพื้นสมรภูมิหลังการปะทะ',
                    },
                    {
                      key: 'chaosPhysicsEnabled',
                      title: 'Chaos Physics เศษซากแตกหัก',
                      desc: 'ชิ้นส่วนโลหะกระเด็นและกระเด้งตามแรงโน้มถ่วงเมื่อยูนิตถูกทำลาย',
                    },
                    {
                      key: 'niagaraFluidsEnabled',
                      title: 'Niagara Fluids ควันและเปลวเพลิง',
                      desc: 'กลุ่มควันลอยตัวและลูกไฟจากยูนิตที่เสียหายหนักหรือระเบิด',
                    },
                  ] as const
                ).map((item) => {
                  const enabled = settings[item.key];
                  return (
                    <button
                      key={item.key}
                      onClick={() => patch({ [item.key]: !enabled })}
                      className={`flex cursor-pointer items-center justify-between gap-3 rounded border p-3.5 text-left transition-colors ${
                        enabled
                          ? 'border-emerald-400/55 bg-emerald-950/25'
                          : 'border-slate-800 bg-slate-950/60'
                      }`}
                    >
                      <div>
                        <div className="font-semibold text-white">{item.title}</div>
                        <div className="mt-1 text-xs leading-snug text-slate-300">{item.desc}</div>
                      </div>
                      <span
                        className={`shrink-0 rounded px-2.5 py-1 font-mono text-xs font-bold ${
                          enabled
                            ? 'bg-emerald-500/25 text-emerald-200'
                            : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        {enabled ? 'เปิด' : 'ปิด'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </>
          )}

          {tab === 'controls' && (
            <div className="space-y-4">
              <div className="grid gap-4 rounded border border-slate-800 bg-slate-950/70 p-4 sm:grid-cols-2">
                <div>
                  <div className="flex justify-between">
                    <span className="font-semibold text-slate-100">ความเร็วเลื่อนกล้อง</span>
                    <span className="font-mono font-bold text-cyan-300">
                      {Math.round(settings.cameraPanSpeed * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0.5}
                    max={2.0}
                    step={0.1}
                    value={settings.cameraPanSpeed}
                    onChange={(e) => patch({ cameraPanSpeed: Number(e.target.value) })}
                    className="mt-2 w-full accent-cyan-400"
                  />
                </div>

                <div>
                  <div className="flex justify-between">
                    <span className="font-semibold text-slate-100">ความไวซูม (Scroll Wheel)</span>
                    <span className="font-mono font-bold text-cyan-300">
                      {Math.round(settings.zoomSensitivity * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0.5}
                    max={2.0}
                    step={0.1}
                    value={settings.zoomSensitivity}
                    onChange={(e) => patch({ zoomSensitivity: Number(e.target.value) })}
                    className="mt-2 w-full accent-cyan-400"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <button
                  onClick={() => patch({ edgeScroll: !settings.edgeScroll })}
                  className={`flex cursor-pointer items-center justify-between gap-3 rounded border p-3.5 text-left ${
                    settings.edgeScroll
                      ? 'border-cyan-400/55 bg-cyan-950/25'
                      : 'border-slate-800 bg-slate-950/60'
                  }`}
                >
                  <div>
                    <div className="font-semibold text-white">เลื่อนกล้องด้วยขอบจอ (Edge Scroll)</div>
                    <div className="mt-1 text-xs leading-snug text-slate-300">
                      เลื่อนเมาส์ชิดขอบหน้าจอเพื่อแพนสมรภูมิอัตโนมัติ
                    </div>
                  </div>
                  <span className="rounded bg-slate-800 px-2.5 py-1 font-mono text-xs font-bold text-cyan-200">
                    {settings.edgeScroll ? 'เปิด' : 'ปิด'}
                  </span>
                </button>

                <button
                  onClick={() => patch({ alwaysShowHpBars: !settings.alwaysShowHpBars })}
                  className={`flex cursor-pointer items-center justify-between gap-3 rounded border p-3.5 text-left ${
                    settings.alwaysShowHpBars
                      ? 'border-cyan-400/55 bg-cyan-950/25'
                      : 'border-slate-800 bg-slate-950/60'
                  }`}
                >
                  <div>
                    <div className="font-semibold text-white">แสดงแถบพลังชีวิตทุกยูนิตเสมอ</div>
                    <div className="mt-1 text-xs leading-snug text-slate-300">
                      มองเห็น HP และโล่พลังงานของกองทัพได้ชัดเจนตลอดเวลา
                    </div>
                  </div>
                  <span className="rounded bg-slate-800 px-2.5 py-1 font-mono text-xs font-bold text-cyan-200">
                    {settings.alwaysShowHpBars ? 'เปิด' : 'ปิด'}
                  </span>
                </button>

                <button
                  onClick={() => patch({ showUnitSelectionBar: !settings.showUnitSelectionBar })}
                  className={`flex cursor-pointer items-center justify-between gap-3 rounded border p-3.5 text-left sm:col-span-2 ${
                    settings.showUnitSelectionBar
                      ? 'border-emerald-400/55 bg-emerald-950/25'
                      : 'border-slate-800 bg-slate-950/60'
                  }`}
                >
                  <div>
                    <div className="font-semibold text-white">แสดงแถบเลือกยูนิตชัดเจนด้านล่าง</div>
                    <div className="mt-1 text-xs leading-snug text-slate-300">
                      แสดงการ์ดยูนิตที่เลือกพร้อม HP โล่ ยศ และปุ่มเลือกกองกำลังด่วนแยกตามประเภท
                    </div>
                  </div>
                  <span className="rounded bg-slate-800 px-2.5 py-1 font-mono text-xs font-bold text-emerald-200">
                    {settings.showUnitSelectionBar ? 'เปิด' : 'ปิด'}
                  </span>
                </button>
              </div>
            </div>
          )}

          {tab === 'audio' && (
            <div className="space-y-4">
              {/* Separate Volume Mixers: Master / SFX / Music / Voice */}
              <div className="grid gap-4 rounded border border-slate-800 bg-slate-950/75 p-4 sm:grid-cols-2">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white">ระดับเสียงรวม (Master)</span>
                    <span className="font-mono font-bold text-cyan-300">
                      {settings.muted ? 'ปิดเสียง' : `${Math.round(settings.masterVolume * 100)}%`}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={settings.masterVolume}
                    onChange={(e) =>
                      patch({
                        masterVolume: Number(e.target.value),
                        muted: Number(e.target.value) === 0,
                      })
                    }
                    className="mt-2.5 w-full accent-cyan-400"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white">เสียงเอฟเฟกต์รบ (SFX)</span>
                    <span className="font-mono font-bold text-amber-300">
                      {Math.round(settings.sfxVolume * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={settings.sfxVolume}
                    onChange={(e) => patch({ sfxVolume: Number(e.target.value) })}
                    className="mt-2.5 w-full accent-amber-400"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white">เพลงประกอบสงคราม (Music)</span>
                    <span className="font-mono font-bold text-sky-300">
                      {Math.round(settings.musicVolume * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={settings.musicVolume}
                    onChange={(e) => patch({ musicVolume: Number(e.target.value) })}
                    className="mt-2.5 w-full accent-sky-400"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white">เสียงพากย์ยูนิตไทย (Voice)</span>
                    <span className="font-mono font-bold text-emerald-300">
                      {settings.voiceMuted ? 'ปิดเสียงพากย์' : `${Math.round(settings.voiceVolume * 100)}%`}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={settings.voiceVolume}
                    onChange={(e) =>
                      patch({
                        voiceVolume: Number(e.target.value),
                        voiceMuted: Number(e.target.value) === 0,
                      })
                    }
                    className="mt-2.5 w-full accent-emerald-400"
                  />
                </div>
              </div>

              {/* Quick Audio & Voice Toggles */}
              <div className="grid gap-3 sm:grid-cols-3">
                <button
                  type="button"
                  onClick={() => patch({ muted: !settings.muted })}
                  className={`flex cursor-pointer items-center justify-between gap-2 rounded border p-3.5 text-left transition-colors ${
                    settings.muted
                      ? 'border-rose-400/60 bg-rose-950/30'
                      : 'border-emerald-400/55 bg-emerald-950/25'
                  }`}
                >
                  <div>
                    <div className="font-bold text-white">เสียงทั้งหมดในเกม</div>
                    <div className="mt-0.5 text-xs text-slate-300">เปิดหรือปิดเสียงทั้งระบบ</div>
                  </div>
                  <span className="shrink-0 rounded bg-slate-800 px-2.5 py-1 font-mono text-xs font-bold text-white">
                    {settings.muted ? 'ปิด' : 'เปิด'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => patch({ voiceMuted: !settings.voiceMuted })}
                  className={`flex cursor-pointer items-center justify-between gap-2 rounded border p-3.5 text-left transition-colors ${
                    settings.voiceMuted
                      ? 'border-rose-400/60 bg-rose-950/30'
                      : 'border-emerald-400/55 bg-emerald-950/25'
                  }`}
                >
                  <div>
                    <div className="font-bold text-white">เสียงพากย์ยูนิต</div>
                    <div className="mt-0.5 text-xs text-slate-300">พากย์ไทย 4 ฝ่าย 15 เหตุการณ์</div>
                  </div>
                  <span className="shrink-0 rounded bg-slate-800 px-2.5 py-1 font-mono text-xs font-bold text-white">
                    {settings.voiceMuted ? 'ปิด' : 'เปิด'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => patch({ showSubtitles: !settings.showSubtitles })}
                  className={`flex cursor-pointer items-center justify-between gap-2 rounded border p-3.5 text-left transition-colors ${
                    settings.showSubtitles
                      ? 'border-cyan-400/55 bg-cyan-950/25'
                      : 'border-slate-800 bg-slate-950/60'
                  }`}
                >
                  <div>
                    <div className="font-bold text-white">คำบรรยายไทย</div>
                    <div className="mt-0.5 text-xs text-slate-300">แสดงข้อความพากย์ยูนิตบนจอ</div>
                  </div>
                  <span className="shrink-0 rounded bg-slate-800 px-2.5 py-1 font-mono text-xs font-bold text-cyan-200">
                    {settings.showSubtitles ? 'เปิด' : 'ปิด'}
                  </span>
                </button>
              </div>

              <div className="rounded border border-slate-800 bg-slate-950/75 p-4">
                <div className="mb-2.5 flex items-center gap-2 font-bold text-white">
                  <Sliders className="h-4 w-4 text-cyan-300" />
                  ความเร็วการจำลองสมรภูมิ (Simulation Speed)
                </div>
                <div className="grid grid-cols-4 gap-2.5">
                  {SPEED_OPTIONS.map((spd) => (
                    <button
                      key={spd}
                      onClick={() => patch({ gameSpeed: spd })}
                      className={`cursor-pointer rounded border py-2.5 font-mono text-sm font-bold ${
                        settings.gameSpeed === spd
                          ? 'border-cyan-400 bg-cyan-500/25 text-cyan-100'
                          : 'border-slate-700 bg-slate-900 text-slate-300 hover:text-white'
                      }`}
                    >
                      {spd}×
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-cyan-400/25 bg-slate-950 px-6 py-3.5">
          <button
            onClick={() => onChange({ ...DEFAULT_GAME_SETTINGS })}
            className="flex cursor-pointer items-center gap-2 rounded border border-slate-700 bg-slate-900 px-3.5 py-2 text-sm font-semibold text-slate-200 hover:border-amber-400 hover:text-amber-200"
          >
            <RotateCcw className="h-4 w-4" />
            คืนค่าเริ่มต้น
          </button>
          <button
            onClick={onClose}
            className="cursor-pointer rounded border border-cyan-400 bg-cyan-500/25 px-6 py-2 text-sm font-bold text-cyan-100 hover:bg-cyan-500/40"
          >
            บันทึกและปิด
          </button>
        </div>
      </div>
    </div>
  );
};
