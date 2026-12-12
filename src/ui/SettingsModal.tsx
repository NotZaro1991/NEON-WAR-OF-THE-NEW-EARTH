import React, { useState } from 'react';
import {
  Camera,
  FolderOpen,
  RotateCcw,
  Save,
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
  inMatch?: boolean;
  hasSavedMatch?: boolean;
  onSaveMatch?: () => boolean;
  onLoadMatch?: () => boolean;
}

type SettingsTab = 'graphics' | 'controls' | 'audio';

const PRESET_LIST: Array<{ id: GraphicsQualityPreset; labelTh: string; descTh: string }> = [
  { id: 'low', labelTh: 'ต่ำ (Low)', descTh: 'ปิดเงา Bloom และเศษซากเพื่อเฟรมเรตสูงสุด' },
  { id: 'medium', labelTh: 'กลาง (Med)', descTh: 'เงา 1K + Decal + รอยล้อรถถังและพืชตามลม' },
  { id: 'high', labelTh: 'สูง (High)', descTh: 'เงา 2K + พื้นเปียกฝน + Niagara Fluids ครบระบบ' },
  { id: 'ultra', labelTh: 'อัลตรา (Ultra)', descTh: 'เงา 2K คมชัด + แสงสะท้อน PBR และหมอกแสงเต็มรูปแบบ' },
  { id: 'cinematic', labelTh: 'ภาพยนตร์ (4K)', descTh: 'เงา 4K + แสงบรรยากาศ Volumetric และ VFX ระดับภาพยนตร์' },
];

const SPEED_OPTIONS = [0.5, 1, 1.5, 2];

export const SettingsModal: React.FC<SettingsModalProps> = ({
  settings,
  onChange,
  onClose,
  inMatch = false,
  hasSavedMatch = false,
  onSaveMatch,
  onLoadMatch,
}) => {
  const [tab, setTab] = useState<SettingsTab>('graphics');
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);

  const patch = (partial: Partial<GameSettings>) => {
    onChange({ ...settings, ...partial });
  };

  const applyPreset = (preset: GraphicsQualityPreset) => {
    onChange({ ...settings, ...QUALITY_PRESET_PATCHES[preset] });
  };

  const handleSaveClick = () => {
    if (!onSaveMatch) return;
    const ok = onSaveMatch();
    setSaveFeedback(ok ? 'บันทึกสถานะการรบเรียบร้อยแล้ว' : 'ไม่สามารถบันทึกเกมได้');
  };

  const handleLoadClick = () => {
    if (!onLoadMatch) return;
    const ok = onLoadMatch();
    if (ok) {
      setSaveFeedback('โหลดสถานะการรบสำเร็จ');
      onClose();
    } else {
      setSaveFeedback('ไม่พบไฟล์บันทึกเกมที่พร้อมใช้งาน');
    }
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

        {/* Match Save / Load Bar */}
        {(inMatch || hasSavedMatch) && (onSaveMatch || onLoadMatch) && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-slate-950/90 px-3.5 py-2 sm:px-6">
            <div className="text-xs font-semibold text-slate-300">
              ระบบบันทึกการรบ (Match Save / Load)
              {saveFeedback && (
                <span className="ml-2 text-emerald-300">· {saveFeedback}</span>
              )}
            </div>
            <div className="flex items-center gap-2">
              {inMatch && onSaveMatch && (
                <button
                  type="button"
                  onClick={handleSaveClick}
                  className="flex cursor-pointer items-center gap-1.5 rounded border border-emerald-400/60 bg-emerald-500/20 px-3 py-1.5 text-xs font-bold text-emerald-100 transition-colors hover:bg-emerald-500/35"
                >
                  <Save className="h-3.5 w-3.5" />
                  บันทึกเกม
                </button>
              )}
              {onLoadMatch && (
                <button
                  type="button"
                  onClick={handleLoadClick}
                  disabled={!hasSavedMatch}
                  className={`flex items-center gap-1.5 rounded border px-3 py-1.5 text-xs font-bold transition-colors ${
                    hasSavedMatch
                      ? 'cursor-pointer border-cyan-400/60 bg-cyan-500/20 text-cyan-100 hover:bg-cyan-500/35'
                      : 'cursor-not-allowed border-slate-800 bg-slate-900/60 text-slate-500'
                  }`}
                >
                  <FolderOpen className="h-3.5 w-3.5" />
                  โหลดเกมที่บันทึกไว้
                </button>
              )}
            </div>
          </div>
        )}

        {/* Body */}
        <div className="flex-1 space-y-4 overflow-y-auto p-3.5 text-sm sm:space-y-5 sm:p-6">
          {tab === 'graphics' && (
            <>
              <div>
                <div className="mb-2.5 font-bold text-cyan-300">ระดับคุณภาพกราฟิก (PC Quality Presets)</div>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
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

                <div>
                  <div className="flex justify-between">
                    <span className="font-semibold text-slate-100">ความสว่างแกนพลังงานยูนิต (Unit Emissive)</span>
                    <span className="font-mono font-bold text-cyan-300 tabular-nums">
                      {Math.round((settings.unitEmissiveScale ?? 0.85) * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0.15}
                    max={1.8}
                    step={0.05}
                    value={settings.unitEmissiveScale ?? 0.85}
                    onChange={(e) => patch({ unitEmissiveScale: Number(e.target.value) })}
                    className="mt-2 w-full accent-cyan-400"
                  />
                </div>

                <div>
                  <div className="flex justify-between">
                    <span className="font-semibold text-slate-100">แสงตัดขอบยูนิต (Rim Lighting)</span>
                    <span className="font-mono font-bold text-amber-300 tabular-nums">
                      {Math.round((settings.rimLightIntensity ?? 0.48) * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1.0}
                    step={0.05}
                    value={settings.rimLightIntensity ?? 0.48}
                    onChange={(e) => patch({ rimLightIntensity: Number(e.target.value) })}
                    className="mt-2 w-full accent-amber-400"
                  />
                </div>

                <div>
                  <div className="flex justify-between">
                    <span className="font-semibold text-slate-100">ความฟุ้งเอฟเฟกต์อาวุธ (VFX Glow)</span>
                    <span className="font-mono font-bold text-emerald-300 tabular-nums">
                      {Math.round((settings.vfxGlowScale ?? 0.65) * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0.25}
                    max={1.25}
                    step={0.05}
                    value={settings.vfxGlowScale ?? 0.65}
                    onChange={(e) => patch({ vfxGlowScale: Number(e.target.value) })}
                    className="mt-2 w-full accent-emerald-400"
                  />
                </div>

                <div>
                  <div className="flex justify-between">
                    <span className="font-semibold text-slate-100">
                      ความหนาแน่นหมอกสงคราม (Fog Density)
                    </span>
                    <span className="font-mono font-bold text-sky-300 tabular-nums">
                      {Math.round((settings.atmosphericFogDensity ?? 1.0) * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0.4}
                    max={1.6}
                    step={0.05}
                    value={settings.atmosphericFogDensity ?? 1.0}
                    onChange={(e) => patch({ atmosphericFogDensity: Number(e.target.value) })}
                    className="mt-2 w-full accent-sky-400"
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
                    {
                      key: 'shadowsEnabled',
                      title: 'เงาสมจริง Virtual Shadow Maps',
                      desc: 'แสดงเงาจากดวงอาทิตย์และอาคารบนพื้นสมรภูมิแบบไดนามิก',
                    },
                    {
                      key: 'wetSurfacesEnabled',
                      title: 'พื้นเปียกและแอ่งน้ำฝน PBR',
                      desc: 'สร้างแอ่งน้ำสะท้อนแสงและระลอกคลื่นฝนบนพื้นเมื่อเกิดพายุ',
                    },
                    {
                      key: 'windFoliageEnabled',
                      title: 'ป่าไม้และพืชพลิ้วตามแรงลม',
                      desc: 'ต้นไม้ ทุ่งหญ้า และพืชต่างดาวสั่นไหวตามทิศทางลมพายุจริง',
                    },
                    {
                      key: 'vehicleTracksEnabled',
                      title: 'รอยตีนตะขาบและล้อรถถัง',
                      desc: 'ประทับรอยล้อยานเกราะบนโคลน ทราย และหิมะขณะเคลื่อนพล',
                    },
                    {
                      key: 'volumetricAtmosphereEnabled',
                      title: 'หมอกแสงบรรยากาศ Volumetric',
                      desc: 'ลำแสงและชั้นบรรยากาศตามช่วงเวลากลางวัน-กลางคืนและสภาพอากาศ',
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
                    <div className="font-semibold text-white">แสดงแถบพลังชีวิต AAA ทุกยูนิตเสมอ</div>
                    <div className="mt-1 text-xs leading-snug text-slate-300">
                      {settings.alwaysShowHpBars
                        ? 'แสดงแถบพลังชีวิตและโล่พลังงานของทุกยูนิตและอาคารตลอดเวลา'
                        : 'โหมดสะอาด (ค่าเริ่มต้น): แสดงเฉพาะเมื่อเลือกยูนิต ชี้เมาส์ หรือระหว่างการปะทะเพื่อลดความรกของหน้าจอ'}
                    </div>
                  </div>
                  <span className="rounded bg-slate-800 px-2.5 py-1 font-mono text-xs font-bold text-cyan-200">
                    {settings.alwaysShowHpBars ? 'เปิด (เสมอ)' : 'อัจฉริยะ'}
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
              {/* Separate Volume Mixers: Master / SFX / Music / Environment Ambience */}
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
                    <span className="font-bold text-white">เสียงพากย์ยูนิต (Voice)</span>
                    <span className="font-mono font-bold text-emerald-300">
                      {settings.voiceMuted ? 'ปิดเสียง' : `${Math.round(settings.voiceVolume * 100)}%`}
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

                <div className="sm:col-span-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white">เสียงบรรยากาศและสภาพอากาศ (Environment Ambience)</span>
                    <span className="font-mono font-bold text-teal-300">
                      {Math.round(settings.ambientAudioVolume * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={settings.ambientAudioVolume}
                    onChange={(e) => patch({ ambientAudioVolume: Number(e.target.value) })}
                    className="mt-2.5 w-full accent-teal-400"
                  />
                </div>
              </div>

              {/* Quick Audio Toggles: Master / Voice / Subtitles */}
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
                  <div className="font-bold text-white">เสียงทั้งหมดในเกม</div>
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
                  <div className="font-bold text-white">เสียงพากย์ยูนิต</div>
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
                  <div className="font-bold text-white">กรอบซับไตเติลสื่อสาร</div>
                  <span className="shrink-0 rounded bg-slate-800 px-2.5 py-1 font-mono text-xs font-bold text-white">
                    {settings.showSubtitles ? 'เปิด' : 'ปิด'}
                  </span>
                </button>
              </div>

              {/* Cinematic Subtitle Appearance Controls */}
              <div className="grid gap-3 rounded border border-slate-800 bg-slate-950/75 p-4 sm:grid-cols-2">
                <div>
                  <div className="mb-2 text-xs font-bold text-cyan-300">ขนาดตัวอักษรซับไตเติล</div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        { id: 'sm', label: 'เล็ก' },
                        { id: 'md', label: 'กลาง' },
                        { id: 'lg', label: 'ใหญ่' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => patch({ subtitleFontSize: opt.id })}
                        className={`cursor-pointer rounded border py-1.5 text-xs font-bold ${
                          (settings.subtitleFontSize ?? 'md') === opt.id
                            ? 'border-cyan-400 bg-cyan-500/25 text-white'
                            : 'border-slate-700 bg-slate-900 text-slate-300'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="mb-2 text-xs font-bold text-cyan-300">ภาษาและระยะห่างบรรทัด</div>
                  <div className="grid grid-cols-3 gap-1.5">
                    <button
                      type="button"
                      onClick={() => patch({ subtitleLanguage: 'th' })}
                      className={`cursor-pointer rounded border py-1.5 text-xs font-bold ${
                        (settings.subtitleLanguage ?? 'th') === 'th'
                          ? 'border-cyan-400 bg-cyan-500/25 text-white'
                          : 'border-slate-700 bg-slate-900 text-slate-300'
                      }`}
                    >
                      ไทย
                    </button>
                    <button
                      type="button"
                      onClick={() => patch({ subtitleLanguage: 'en' })}
                      className={`cursor-pointer rounded border py-1.5 text-xs font-bold ${
                        settings.subtitleLanguage === 'en'
                          ? 'border-cyan-400 bg-cyan-500/25 text-white'
                          : 'border-slate-700 bg-slate-900 text-slate-300'
                      }`}
                    >
                      EN
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        patch({
                          subtitleLineSpacing:
                            (settings.subtitleLineSpacing ?? 'normal') === 'normal'
                              ? 'relaxed'
                              : 'normal',
                        })
                      }
                      className="cursor-pointer rounded border border-slate-700 bg-slate-900 py-1.5 text-xs font-bold text-slate-200 hover:border-cyan-400"
                    >
                      {(settings.subtitleLineSpacing ?? 'normal') === 'relaxed' ? 'ห่าง' : 'ปกติ'}
                    </button>
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-200">ความทึบพื้นหลังกรอบซับไตเติล</span>
                    <span className="font-mono font-bold text-cyan-300">
                      {Math.round((settings.subtitleBgOpacity ?? 0.84) * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0.45}
                    max={0.95}
                    step={0.05}
                    value={settings.subtitleBgOpacity ?? 0.84}
                    onChange={(e) => patch({ subtitleBgOpacity: Number(e.target.value) })}
                    className="mt-1.5 w-full accent-cyan-400"
                  />
                </div>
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
