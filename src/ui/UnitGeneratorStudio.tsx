import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Camera,
  Check,
  CheckCircle2,
  Copy,
  Crosshair,
  Download,
  Flame,
  Plus,
  RotateCw,
  Send,
  ShieldAlert,
  Sliders,
  Sparkles,
  FileCode2,
} from 'lucide-react';
import { SoundEngine } from '../game/audio/SoundEngine';
import { FACTION_LIST, FACTIONS, FactionId } from '../game/data/factions';
import {
  AI_PROMPT_LIBRARY,
  ANIMATION_STATE_LIST,
  buildUe5DataAssetJson,
  buildUe5Stage1CppBlueprint,
  CONCEPT_ART_10_VIEWS,
  DEFAULT_VFX_TOGGLES,
  FACTION_60_GENERATOR_DB,
  GENERATOR_CATEGORIES,
  GeneratorAnimState,
  GeneratorVfxToggles,
  GeneratorWeaponType,
  INITIAL_UNIT_GENERATOR_DB,
  LOD_BUDGET_STANDARD,
  UE5_CORE_BLUEPRINTS,
  UE5_PROJECT_STRUCTURE,
  UnitGeneratorCategory,
  UnitGeneratorRecord,
  validateUnitGeneratorRecord,
  WEAPON_TYPE_LABELS,
} from '../game/data/unitGeneratorDb';
import { ShowcaseCameraMode, UnitShowcase3D } from '../game/three/UnitShowcase3D';

interface UnitGeneratorStudioProps {
  sound: SoundEngine;
  onReturnToBattlefield: () => void;
  onDeployToBattlefield: (unit: UnitGeneratorRecord) => void;
}

type InspectorTab = 'stats' | 'material' | 'ue5';

const VFX_SYSTEM_LIST: Array<{ key: keyof GeneratorVfxToggles; labelTh: string }> = [
  { key: 'engine', labelTh: 'Engine FX' },
  { key: 'weapon', labelTh: 'Weapon FX' },
  { key: 'projectile', labelTh: 'Projectile FX' },
  { key: 'impact', labelTh: 'Impact FX' },
  { key: 'explosion', labelTh: 'Explosion FX' },
  { key: 'shield', labelTh: 'Shield FX' },
  { key: 'damage', labelTh: 'Damage FX' },
  { key: 'destruction', labelTh: 'Destruction FX' },
];

export const UnitGeneratorStudio: React.FC<UnitGeneratorStudioProps> = ({
  sound,
  onReturnToBattlefield,
  onDeployToBattlefield,
}) => {
  const [units, setUnits] = useState<UnitGeneratorRecord[]>(() =>
    [...FACTION_60_GENERATOR_DB, ...INITIAL_UNIT_GENERATOR_DB].map((u) => ({
      ...u,
      model: { ...u.model },
      stats: { ...u.stats },
      weapon: { ...u.weapon },
      animation: { ...u.animation },
      vfx: { ...u.vfx },
      camera: { ...u.camera },
      materialConfig: { ...u.materialConfig },
    })),
  );
  const [selectedId, setSelectedId] = useState<string>(FACTION_60_GENERATOR_DB[0].unit_id);
  const [factionFilter, setFactionFilter] = useState<'ALL' | FactionId>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | UnitGeneratorCategory>('ALL');
  const [cameraMode, setCameraMode] = useState<ShowcaseCameraMode>('showcase');
  const [autoRotate, setAutoRotate] = useState(true);
  const [animState, setAnimState] = useState<GeneratorAnimState>('Idle');
  const [vfxToggles, setVfxToggles] = useState<GeneratorVfxToggles>(DEFAULT_VFX_TOGGLES);
  const [inspectorTab, setInspectorTab] = useState<InspectorTab>('stats');
  const [firePhaseLabel, setFirePhaseLabel] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const viewportHostRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<UnitShowcase3D | null>(null);

  const activeUnit = useMemo(
    () => units.find((u) => u.unit_id === selectedId) ?? units[0],
    [units, selectedId],
  );

  const validation = useMemo(() => validateUnitGeneratorRecord(activeUnit), [activeUnit]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 2400);
  };

  // Mount Three.js Both-Camera 3D Viewport
  useEffect(() => {
    const host = viewportHostRef.current;
    if (!host) return;
    const engine = new UnitShowcase3D({
      container: host,
      unit: activeUnit,
      sound,
      onFirePhaseChange: (phase) => setFirePhaseLabel(phase),
    });
    engineRef.current = engine;
    return () => {
      engine.dispose();
      engineRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Reload 3D mesh whenever selected unit ID changes
  useEffect(() => {
    engineRef.current?.loadUnit(activeUnit);
    setAnimState('Idle');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeUnit.unit_id]);

  // Live-update PBR material parameters without rebuilding the mesh
  useEffect(() => {
    engineRef.current?.updateMaterialConfig(activeUnit.materialConfig);
  }, [activeUnit.materialConfig]);

  useEffect(() => {
    engineRef.current?.setCameraMode(cameraMode);
  }, [cameraMode]);

  useEffect(() => {
    engineRef.current?.setAutoRotate(autoRotate);
  }, [autoRotate]);

  useEffect(() => {
    engineRef.current?.setVfxToggles(vfxToggles);
  }, [vfxToggles]);

  const updateActiveUnit = (updater: (u: UnitGeneratorRecord) => UnitGeneratorRecord) => {
    setUnits((prev) => prev.map((u) => (u.unit_id === activeUnit.unit_id ? updater(u) : u)));
  };

  const handleSelectAnim = (state: GeneratorAnimState) => {
    setAnimState(state);
    engineRef.current?.setAnimState(state);
    sound.playSelect();
  };

  const handleTriggerFire = () => {
    engineRef.current?.triggerCinematicFire();
  };

  const handleCreateUnit = () => {
    const nextNum = units.length + 1;
    const nextId = `NW-${String(nextNum).padStart(3, '0')}`;
    const base = INITIAL_UNIT_GENERATOR_DB[0];
    const created: UnitGeneratorRecord = {
      ...base,
      unit_id: nextId,
      unit_name: `CUSTOM UNIT ${nextNum}`,
      name_th: `ยูนิตสร้างใหม่ ${nextId}`,
      role_th: 'ยูนิตอุตสาหกรรมไซไฟกำหนดเอง',
      model: {
        ...base.model,
        mesh: `SM_NW_Custom${nextNum}`,
        skeleton: `SK_NW_Custom${nextNum}`,
      },
      stats: { ...base.stats },
      weapon: { ...base.weapon },
      animation: { ...base.animation },
      vfx: { ...base.vfx },
      camera: { rts: true, showcase: true },
      materialConfig: { ...base.materialConfig },
      isCustom: true,
    };
    setUnits((prev) => [...prev, created]);
    setSelectedId(nextId);
    setCategoryFilter('ALL');
    sound.playSelect();
    showToast(`สร้างยูนิตใหม่ ${nextId} แล้ว`);
  };

  const handleDuplicateUnit = () => {
    const nextNum = units.length + 1;
    const nextId = `NW-${String(nextNum).padStart(3, '0')}`;
    const copy: UnitGeneratorRecord = {
      ...activeUnit,
      unit_id: nextId,
      unit_name: `${activeUnit.unit_name} MK-II`,
      name_th: `${activeUnit.name_th} (รุ่นปรับปรุง)`,
      model: { ...activeUnit.model },
      stats: { ...activeUnit.stats },
      weapon: { ...activeUnit.weapon },
      animation: { ...activeUnit.animation },
      vfx: { ...activeUnit.vfx },
      camera: { ...activeUnit.camera },
      materialConfig: { ...activeUnit.materialConfig },
      isCustom: true,
    };
    setUnits((prev) => [...prev, copy]);
    setSelectedId(nextId);
    sound.playSelect();
    showToast(`ทำสำเนาเป็น ${nextId} สำเร็จ`);
  };

  const handleCopyText = async (key: string, text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      showToast(`คัดลอก ${label} แล้ว`);
      window.setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 1800);
    } catch {
      showToast('ไม่สามารถคัดลอกลงคลิปบอร์ดได้');
    }
  };

  const handleDownloadJson = () => {
    const json = buildUe5DataAssetJson(activeUnit);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `DA_${activeUnit.unit_id}_${activeUnit.unit_name.replace(/\s+/g, '_')}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`บันทึก Data Asset ${activeUnit.unit_id}.json แล้ว`);
  };

  const filteredUnits = useMemo(
    () =>
      units.filter((u) => {
        if (factionFilter !== 'ALL' && u.faction !== factionFilter) return false;
        if (categoryFilter !== 'ALL' && u.unit_class !== categoryFilter) return false;
        return true;
      }),
    [units, factionFilter, categoryFilter],
  );

  return (
    <div className="flex h-[100dvh] w-screen flex-col overflow-hidden bg-[#060a14] text-slate-100 select-none">
      {/* Top Bar — Clean 3-Zone Contract */}
      <header className="flex h-12 shrink-0 items-center justify-between gap-2 overflow-x-auto border-b border-cyan-500/25 bg-slate-950 px-2.5 sm:h-14 sm:gap-6 sm:px-5">
        <div className="flex shrink-0 items-center gap-2 sm:gap-4">
          <button
            onClick={onReturnToBattlefield}
            className="flex cursor-pointer items-center gap-1.5 rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap text-slate-200 transition-colors hover:border-cyan-400 hover:text-cyan-200 sm:gap-2 sm:px-3.5 sm:py-2 sm:text-sm"
          >
            <ArrowLeft className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            กลับสู่สนามรบ RTS
          </button>
          <h1 className="hidden text-base font-bold tracking-wide whitespace-nowrap text-cyan-200 lg:block">
            NEON WARFARE · โรงงานสร้างยูนิต 3D
          </h1>
        </div>

        {/* Center Camera Mode Switcher (Both Camera Standard) */}
        <div className="flex shrink-0 items-center gap-1 rounded border border-slate-800 bg-slate-900/90 p-0.5 sm:p-1">
          <button
            onClick={() => setCameraMode('showcase')}
            className={`flex cursor-pointer items-center gap-1.5 rounded px-2.5 py-1 text-xs font-semibold whitespace-nowrap transition-colors sm:px-3.5 sm:py-1.5 sm:text-sm ${
              cameraMode === 'showcase'
                ? 'bg-cyan-500/25 text-cyan-200'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Camera className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            กล้อง 360°
          </button>
          <button
            onClick={() => setCameraMode('rts')}
            className={`flex cursor-pointer items-center gap-1.5 rounded px-2.5 py-1 text-xs font-semibold whitespace-nowrap transition-colors sm:px-3.5 sm:py-1.5 sm:text-sm ${
              cameraMode === 'rts'
                ? 'bg-amber-500/25 text-amber-200'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Crosshair className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            กล้อง RTS
          </button>
        </div>

        {/* Primary Action: Deploy Active Unit Directly to Live RTS Battlefield */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            onClick={() => onDeployToBattlefield(activeUnit)}
            className="flex cursor-pointer items-center gap-1.5 rounded border border-emerald-400/70 bg-emerald-600/30 px-2.5 py-1.5 text-xs font-bold whitespace-nowrap text-emerald-100 transition-colors hover:bg-emerald-500/45 sm:gap-2 sm:px-4 sm:py-2 sm:text-sm"
          >
            <Send className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            ส่งลงสนามรบ RTS
          </button>
        </div>
      </header>

      {/* Main 3-Column Studio Workspace */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        {/* LEFT PANEL: Unit Database (NW-001 .. NW-012 + Custom Units) */}
        <aside className="flex w-[204px] shrink-0 flex-col border-r border-slate-800/90 bg-slate-950/90 lg:w-[292px]">
          <div className="border-b border-slate-800/90 p-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-slate-100">ฐานข้อมูลยูนิต ({units.length})</span>
              <div className="flex items-center gap-1">
                <button
                  onClick={handleCreateUnit}
                  title="สร้างยูนิตใหม่ (Create Unit)"
                  className="flex cursor-pointer items-center gap-1 rounded border border-cyan-500/50 bg-cyan-950/50 px-2.5 py-1 text-xs font-semibold text-cyan-200 hover:bg-cyan-900/60"
                >
                  <Plus className="h-3.5 w-3.5" />
                  สร้าง
                </button>
                <button
                  onClick={handleDuplicateUnit}
                  title="ทำสำเนายูนิตที่เลือก (Duplicate Unit)"
                  className="flex cursor-pointer items-center gap-1 rounded border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs text-slate-200 hover:border-amber-400 hover:text-amber-200"
                >
                  <Copy className="h-3.5 w-3.5" />
                  สำเนา
                </button>
              </div>
            </div>

            {/* Faction Filter Row (4 Factions · 60 Units) */}
            <div className="mt-2 grid grid-cols-5 gap-1 text-xs">
              <button
                onClick={() => setFactionFilter('ALL')}
                className={`cursor-pointer rounded py-1.5 font-semibold transition-colors ${
                  factionFilter === 'ALL'
                    ? 'bg-cyan-500/25 text-cyan-200'
                    : 'bg-slate-900 text-slate-300 hover:text-white'
                }`}
              >
                ทุกฝ่าย
              </button>
              {FACTION_LIST.map((fac) => (
                <button
                  key={fac.id}
                  onClick={() => setFactionFilter(fac.id)}
                  style={
                    factionFilter === fac.id
                      ? { backgroundColor: `${fac.primaryHex}33`, color: fac.primaryHex }
                      : undefined
                  }
                  className={`cursor-pointer rounded py-1.5 font-bold transition-colors ${
                    factionFilter === fac.id
                      ? ''
                      : 'bg-slate-900 text-slate-300 hover:text-white'
                  }`}
                >
                  {fac.shortCode}
                </button>
              ))}
            </div>

            {/* Category Filter Tabs (Ground / Mech / Air / Naval / Super) */}
            <div className="mt-1.5 grid grid-cols-3 gap-1 text-xs">
              <button
                onClick={() => setCategoryFilter('ALL')}
                className={`cursor-pointer rounded py-1.5 font-semibold transition-colors ${
                  categoryFilter === 'ALL'
                    ? 'bg-cyan-500/25 text-cyan-200'
                    : 'bg-slate-900 text-slate-300 hover:text-white'
                }`}
              >
                ทั้งหมด ({filteredUnits.length})
              </button>
              {GENERATOR_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setCategoryFilter(cat.id)}
                  className={`cursor-pointer truncate rounded py-1.5 font-semibold transition-colors ${
                    categoryFilter === cat.id
                      ? 'bg-cyan-500/25 text-cyan-200'
                      : 'bg-slate-900 text-slate-300 hover:text-white'
                  }`}
                >
                  {cat.shortTh}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 space-y-1.5 overflow-y-auto p-2">
            {filteredUnits.map((u) => {
              const selected = u.unit_id === activeUnit.unit_id;
              return (
                <button
                  key={u.unit_id}
                  onClick={() => {
                    setSelectedId(u.unit_id);
                    sound.playSelect();
                  }}
                  className={`w-full cursor-pointer rounded border px-3 py-2 text-left transition-colors ${
                    selected
                      ? 'border-cyan-400/80 bg-cyan-950/45 text-white'
                      : 'border-transparent bg-slate-900/50 text-slate-200 hover:border-slate-700 hover:bg-slate-900'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-bold text-cyan-100">
                      {u.unit_id} · {u.unit_name}
                    </span>
                    <span className="shrink-0 font-mono text-xs font-bold text-amber-300 tabular-nums">
                      {u.stats.health} HP
                    </span>
                  </div>
                  <div className="mt-0.5 truncate text-xs text-slate-300">{u.name_th}</div>
                  <div className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-400">
                    <span>{FACTIONS[u.faction].shortCode}</span>
                    <span>·</span>
                    <span>LOD0 {u.polygonBudget}</span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Validation & Save Bar */}
          <div className="border-t border-slate-800/90 p-3 text-xs">
            <div className="flex items-center justify-between">
              <span
                className={`flex items-center gap-1.5 font-semibold ${
                  validation.valid ? 'text-emerald-300' : 'text-rose-300'
                }`}
              >
                {validation.valid ? (
                  <CheckCircle2 className="h-4 w-4" />
                ) : (
                  <ShieldAlert className="h-4 w-4" />
                )}
                {validation.valid ? 'ผ่านการตรวจสอบ UE5' : `พบข้อผิดพลาด ${validation.errors.length}`}
              </span>
              <button
                onClick={handleDownloadJson}
                className="flex cursor-pointer items-center gap-1 rounded border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs font-semibold text-cyan-200 hover:border-cyan-400"
              >
                <Download className="h-3.5 w-3.5" />
                บันทึก JSON
              </button>
            </div>
          </div>
        </aside>

        {/* CENTER PANEL: Live 3D WebGL Both-Camera Viewport */}
        <main className="relative flex min-w-0 flex-1 flex-col overflow-hidden bg-[#070c17]">
          <div ref={viewportHostRef} className="h-full w-full" />

          {/* Top-Left Minimal Unit Identity Readout (Unboxed Metadata per Constitution) */}
          <div className="pointer-events-none absolute top-4 left-4 z-10 max-w-md">
            <div className="text-xl font-bold tracking-wide text-white drop-shadow">
              {activeUnit.unit_id} · {activeUnit.unit_name}
            </div>
            <div className="mt-0.5 text-sm text-slate-200">
              {activeUnit.name_th} · {activeUnit.role_th}
            </div>
            <div className="mt-1 font-mono text-xs text-slate-300 tabular-nums">
              {activeUnit.model.mesh} · {activeUnit.model.material} · งบโพลีกอน {activeUnit.polygonBudget}
            </div>
          </div>

          {/* Top-Right Compact Viewport Controls */}
          <div className="pointer-events-auto absolute top-4 right-4 z-10 flex items-center gap-2">
            <button
              onClick={handleTriggerFire}
              className="flex cursor-pointer items-center gap-2 rounded border border-amber-400/70 bg-amber-600/30 px-3.5 py-2 text-sm font-bold whitespace-nowrap text-amber-100 transition-colors hover:bg-amber-500/45"
            >
              <Flame className="h-4 w-4" />
              ทดสอบยิง Cinematic VFX
            </button>
            <button
              onClick={() => setAutoRotate((v) => !v)}
              className={`flex cursor-pointer items-center gap-1.5 rounded border px-3 py-2 text-sm font-semibold whitespace-nowrap transition-colors ${
                autoRotate
                  ? 'border-cyan-400/70 bg-cyan-950/70 text-cyan-200'
                  : 'border-slate-700 bg-slate-900/80 text-slate-300 hover:text-white'
              }`}
            >
              <RotateCw className="h-4 w-4" />
              หมุน 360°
            </button>
          </div>

          {/* Live 7-Stage Fire Sequence Indicator */}
          {firePhaseLabel && (
            <div className="pointer-events-none absolute bottom-4 left-1/2 z-10 -translate-x-1/2 rounded border border-cyan-400/60 bg-slate-950/90 px-4 py-2 text-sm font-semibold text-cyan-200">
              ลำดับเอฟเฟกต์การยิง: {firePhaseLabel}
            </div>
          )}

          {/* Toast feedback */}
          {toastMsg && (
            <div className="pointer-events-none absolute top-16 left-1/2 z-20 -translate-x-1/2 rounded border border-emerald-400/60 bg-slate-950/95 px-4 py-2 text-sm font-semibold text-emerald-200">
              {toastMsg}
            </div>
          )}

          {/* Discreet Camera Controls Helper */}
          <div className="pointer-events-none absolute right-4 bottom-3 z-10 text-xs text-slate-300">
            {cameraMode === 'showcase'
              ? 'ลากซ้าย: หมุนดู 360° · ล้อเมาส์: ซูมเข้า-ออก'
              : 'โหมดกล้อง RTS Isometric · ใช้โมเดลและวัสดุชุดเดียวกัน'}
          </div>
        </main>

        {/* RIGHT PANEL: Unit Properties, PBR Material & UE5 Blueprint Inspector */}
        <aside className="flex w-[356px] shrink-0 flex-col border-l border-slate-800/90 bg-slate-950/90">
          {/* 3 Inspector Tabs */}
          <div className="grid grid-cols-3 border-b border-slate-800/90 text-sm font-semibold">
            {(
              [
                { id: 'stats', label: 'สถานะ/อาวุธ', icon: Sliders },
                { id: 'material', label: 'วัสดุ PBR', icon: Sparkles },
                { id: 'ue5', label: 'UE5 / Prompt', icon: FileCode2 },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = inspectorTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setInspectorTab(tab.id)}
                  className={`flex cursor-pointer items-center justify-center gap-1.5 border-b-2 py-3 whitespace-nowrap transition-colors ${
                    active
                      ? 'border-cyan-400 bg-cyan-500/15 text-cyan-200'
                      : 'border-transparent text-slate-300 hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto p-4 text-sm">
            {inspectorTab === 'stats' && (
              <>
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs text-slate-300">ชื่อยูนิต (Unit Name)</label>
                    <input
                      type="text"
                      value={activeUnit.unit_name}
                      onChange={(e) =>
                        updateActiveUnit((u) => ({ ...u, unit_name: e.target.value }))
                      }
                      className="mt-1 w-full rounded border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white outline-none focus:border-cyan-400"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-300">ชื่อแสดงผลภาษาไทย</label>
                    <input
                      type="text"
                      value={activeUnit.name_th}
                      onChange={(e) =>
                        updateActiveUnit((u) => ({ ...u, name_th: e.target.value }))
                      }
                      className="mt-1 w-full rounded border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white outline-none focus:border-cyan-400"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-xs text-slate-300">ฝ่ายกองกำลัง (Faction)</label>
                      <select
                        value={activeUnit.faction}
                        onChange={(e) =>
                          updateActiveUnit((u) => ({
                            ...u,
                            faction: e.target.value as FactionId,
                          }))
                        }
                        className="mt-1 w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-2 text-sm text-white outline-none focus:border-cyan-400"
                      >
                        {FACTION_LIST.map((f) => (
                          <option key={f.id} value={f.id}>
                            {f.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300">ระบบอาวุธหลัก</label>
                      <select
                        value={activeUnit.weapon.type}
                        onChange={(e) =>
                          updateActiveUnit((u) => ({
                            ...u,
                            weapon: { ...u.weapon, type: e.target.value as GeneratorWeaponType },
                          }))
                        }
                        className="mt-1 w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-2 text-sm text-white outline-none focus:border-cyan-400"
                      >
                        {(Object.keys(WEAPON_TYPE_LABELS) as GeneratorWeaponType[]).map((wt) => (
                          <option key={wt} value={wt}>
                            {WEAPON_TYPE_LABELS[wt]}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* Combat Stat Sliders */}
                <div className="space-y-3 border-t border-slate-800 pt-3">
                  <div className="text-sm font-bold text-slate-200">ค่าสถานะการรบ (Unit Stats)</div>
                  {(
                    [
                      { key: 'health', label: 'พลังชีวิต (Health)', min: 400, max: 8000, step: 50 },
                      { key: 'armor', label: 'ค่าเกราะ (Armor)', min: 20, max: 350, step: 5 },
                      { key: 'damage', label: 'พลังโจมตี (Damage)', min: 40, max: 1000, step: 10 },
                      { key: 'speed', label: 'ความเร็ว (Speed)', min: 100, max: 520, step: 10 },
                      { key: 'attack_range', label: 'ระยะยิง (Range)', min: 400, max: 1600, step: 50 },
                    ] as const
                  ).map((row) => (
                    <div key={row.key}>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-300">{row.label}</span>
                        <span className="font-mono text-sm font-bold text-cyan-200 tabular-nums">
                          {activeUnit.stats[row.key]}
                        </span>
                      </div>
                      <input
                        type="range"
                        min={row.min}
                        max={row.max}
                        step={row.step}
                        value={activeUnit.stats[row.key]}
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          updateActiveUnit((u) => ({
                            ...u,
                            stats: { ...u.stats, [row.key]: val },
                          }));
                        }}
                        className="mt-1 h-1.5 w-full cursor-pointer accent-cyan-400"
                      />
                    </div>
                  ))}
                </div>

                {/* Validation Messages */}
                {(validation.warnings.length > 0 || validation.errors.length > 0) && (
                  <div className="space-y-1 border-t border-slate-800 pt-3 text-xs">
                    {validation.errors.map((err, i) => (
                      <div key={`e-${i}`} className="text-rose-300">
                        • {err}
                      </div>
                    ))}
                    {validation.warnings.map((w, i) => (
                      <div key={`w-${i}`} className="text-amber-300">
                        • {w}
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}

            {inspectorTab === 'material' && (
              <div className="space-y-4">
                <div className="text-sm font-bold text-slate-200">
                  มาตรฐานวัสดุ Industrial Sci-Fi PBR
                </div>

                {/* Color Pickers for Gunmetal Steel, Energy Core, Warning Orange */}
                <div className="grid grid-cols-3 gap-2">
                  <label className="block cursor-pointer rounded border border-slate-800 bg-slate-900 p-2 text-center">
                    <span className="block text-xs text-slate-300">Gunmetal</span>
                    <input
                      type="color"
                      value={activeUnit.materialConfig.gunmetalHex}
                      onChange={(e) =>
                        updateActiveUnit((u) => ({
                          ...u,
                          materialConfig: { ...u.materialConfig, gunmetalHex: e.target.value },
                        }))
                      }
                      className="mt-1 h-7 w-full cursor-pointer rounded border-0 bg-transparent"
                    />
                  </label>
                  <label className="block cursor-pointer rounded border border-slate-800 bg-slate-900 p-2 text-center">
                    <span className="block text-xs text-slate-300">Energy Core</span>
                    <input
                      type="color"
                      value={activeUnit.materialConfig.energyCoreHex}
                      onChange={(e) =>
                        updateActiveUnit((u) => ({
                          ...u,
                          materialConfig: { ...u.materialConfig, energyCoreHex: e.target.value },
                        }))
                      }
                      className="mt-1 h-7 w-full cursor-pointer rounded border-0 bg-transparent"
                    />
                  </label>
                  <label className="block cursor-pointer rounded border border-slate-800 bg-slate-900 p-2 text-center">
                    <span className="block text-xs text-slate-300">Warning</span>
                    <input
                      type="color"
                      value={activeUnit.materialConfig.warningHex}
                      onChange={(e) =>
                        updateActiveUnit((u) => ({
                          ...u,
                          materialConfig: { ...u.materialConfig, warningHex: e.target.value },
                        }))
                      }
                      className="mt-1 h-7 w-full cursor-pointer rounded border-0 bg-transparent"
                    />
                  </label>
                </div>

                {/* PBR Sliders */}
                {(
                  [
                    { key: 'metalness', label: 'ความเงาโลหะ (Metallic)', min: 0.1, max: 1, step: 0.02 },
                    { key: 'roughness', label: 'ความหยาบผิว (Roughness)', min: 0.1, max: 0.9, step: 0.02 },
                    {
                      key: 'emissiveIntensity',
                      label: 'ความสว่างแกนพลังงาน (Emissive)',
                      min: 0.5,
                      max: 4.5,
                      step: 0.1,
                    },
                    {
                      key: 'battleDamage',
                      label: 'ร่องรอยสงคราม (Battle Damage)',
                      min: 0,
                      max: 1,
                      step: 0.05,
                    },
                  ] as const
                ).map((s) => (
                  <div key={s.key}>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-300">{s.label}</span>
                      <span className="font-mono text-sm font-bold text-cyan-200 tabular-nums">
                        {activeUnit.materialConfig[s.key].toFixed(2)}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={s.min}
                      max={s.max}
                      step={s.step}
                      value={activeUnit.materialConfig[s.key]}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        updateActiveUnit((u) => ({
                          ...u,
                          materialConfig: { ...u.materialConfig, [s.key]: val },
                        }));
                      }}
                      className="mt-1 h-1.5 w-full cursor-pointer accent-amber-400"
                    />
                  </div>
                ))}

                {/* Quick 4-Faction Material Presets */}
                <div className="border-t border-slate-800 pt-3">
                  <div className="mb-2 text-sm font-bold text-slate-200">ชุดโทนสีมาตรฐาน 4 ฝ่าย</div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {[
                      { name: '01 NEO CORPS', g: '#243247', c: '#22d3ee', w: '#38bdf8' },
                      { name: '02 IRON REIGN', g: '#232329', c: '#ef4444', w: '#f59e0b' },
                      { name: '03 VOID SYNDICATE', g: '#18142a', c: '#a855f7', w: '#c084fc' },
                      { name: '04 TITAN FEDERATION', g: '#1e2f2a', c: '#22c55e', w: '#facc15' },
                    ].map((preset) => (
                      <button
                        key={preset.name}
                        onClick={() =>
                          updateActiveUnit((u) => ({
                            ...u,
                            materialConfig: {
                              ...u.materialConfig,
                              gunmetalHex: preset.g,
                              energyCoreHex: preset.c,
                              warningHex: preset.w,
                            },
                          }))
                        }
                        className="cursor-pointer rounded border border-slate-700 bg-slate-900 px-2.5 py-2 text-xs font-semibold text-slate-200 hover:border-cyan-400"
                      >
                        {preset.name}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {inspectorTab === 'ue5' && (
              <div className="space-y-3">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-cyan-200">
                      UE5 Data Asset JSON ({activeUnit.unit_id})
                    </span>
                    <button
                      onClick={() =>
                        handleCopyText('json', buildUe5DataAssetJson(activeUnit), 'JSON Data Asset')
                      }
                      className="flex cursor-pointer items-center gap-1 rounded border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs text-slate-200 hover:border-cyan-400"
                    >
                      {copiedKey === 'json' ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                      คัดลอก
                    </button>
                  </div>
                  <pre className="mt-1.5 max-h-44 overflow-auto rounded border border-slate-800 bg-slate-950 p-2.5 font-mono text-xs leading-relaxed text-slate-300">
                    {buildUe5DataAssetJson(activeUnit)}
                  </pre>
                </div>

                <div className="border-t border-slate-800 pt-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-amber-200">
                      UE5 Stage 1 C++ Blueprint
                    </span>
                    <button
                      onClick={() =>
                        handleCopyText('cpp', buildUe5Stage1CppBlueprint(activeUnit), 'UE5 C++ Header')
                      }
                      className="flex cursor-pointer items-center gap-1 rounded border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs text-slate-200 hover:border-amber-400"
                    >
                      {copiedKey === 'cpp' ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                      คัดลอก C++
                    </button>
                  </div>
                  <pre className="mt-1.5 max-h-36 overflow-auto rounded border border-slate-800 bg-slate-950 p-2.5 font-mono text-xs leading-relaxed text-slate-300">
                    {buildUe5Stage1CppBlueprint(activeUnit)}
                  </pre>
                </div>

                {/* AI Prompt Library A-D + Negative */}
                <div className="border-t border-slate-800 pt-3">
                  <div className="mb-1.5 text-xs font-bold text-slate-200">
                    คลัง AI Prompt มาตรฐาน (Prompt A–D)
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(
                      [
                        { k: 'promptA', label: 'Prompt A · Concept', txt: AI_PROMPT_LIBRARY.promptA },
                        { k: 'promptB', label: 'Prompt B · 3D Mesh', txt: AI_PROMPT_LIBRARY.promptB },
                        { k: 'promptC', label: 'Prompt C · Animation', txt: AI_PROMPT_LIBRARY.promptC },
                        { k: 'promptD', label: 'Prompt D · VFX', txt: AI_PROMPT_LIBRARY.promptD },
                      ] as const
                    ).map((item) => (
                      <button
                        key={item.k}
                        onClick={() => handleCopyText(item.k, item.txt, item.label)}
                        className="flex cursor-pointer items-center justify-between rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-slate-200 hover:border-cyan-400"
                      >
                        <span className="truncate">{item.label}</span>
                        {copiedKey === item.k ? (
                          <Check className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                        ) : (
                          <Copy className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                        )}
                      </button>
                    ))}
                  </div>
                  <button
                    onClick={() =>
                      handleCopyText('neg', AI_PROMPT_LIBRARY.negativePrompt, 'Negative Prompt')
                    }
                    className="mt-1.5 flex w-full cursor-pointer items-center justify-between rounded border border-slate-800 bg-slate-900/70 px-3 py-2 text-xs text-slate-200 hover:border-rose-400"
                  >
                    <span>คัดลอก Negative Prompt มาตรฐาน</span>
                    <Copy className="h-3.5 w-3.5 text-slate-400" />
                  </button>
                </div>

                {/* LOD0-LOD3 Standard & Concept Art 10-View Sheet */}
                <div className="border-t border-slate-800 pt-3">
                  <div className="mb-1.5 text-xs font-bold text-cyan-200">
                    มาตรฐาน LOD0–LOD3 &amp; Concept Art 10 มุมมอง
                  </div>
                  <div className="space-y-1 text-xs text-slate-300">
                    {LOD_BUDGET_STANDARD.map((row) => (
                      <div key={row.unitClass} className="flex items-center justify-between border-b border-slate-900 pb-1">
                        <span className="text-slate-300">{row.unitClass}</span>
                        <span className="font-mono text-cyan-200">{row.lod0} → {row.lod3}</span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-2 grid grid-cols-2 gap-1 text-xs text-slate-300">
                    {CONCEPT_ART_10_VIEWS.map((v) => (
                      <div key={v} className="truncate rounded bg-slate-900/70 px-2 py-1">
                        {v}
                      </div>
                    ))}
                  </div>
                </div>

                {/* UE5 NEON_WARFARE_UE5 Project Structure & Core Blueprints */}
                <div className="border-t border-slate-800 pt-3">
                  <div className="mb-1.5 text-xs font-bold text-emerald-200">
                    โครงสร้างโปรเจกต์ NEON_WARFARE_UE5 &amp; Blueprints
                  </div>
                  <pre className="overflow-auto rounded border border-slate-800 bg-slate-950 p-2.5 font-mono text-xs leading-relaxed text-slate-300">
                    {UE5_PROJECT_STRUCTURE}
                  </pre>
                  <div className="mt-2 space-y-1.5 text-xs">
                    {UE5_CORE_BLUEPRINTS.map((bp) => (
                      <div key={bp.name} className="flex flex-col rounded bg-slate-900/60 px-2.5 py-1.5">
                        <span className="font-mono font-bold text-amber-200">{bp.name}</span>
                        <span className="text-xs text-slate-300">{bp.roleTh}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </aside>
      </div>

      {/* BOTTOM PANEL: 8-State Animation Timeline & 8-Layer Ultra Cinematic VFX Toggles */}
      <footer className="shrink-0 border-t border-slate-800/90 bg-slate-950 px-5 py-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* 8 Standard Animation States */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-xs font-bold text-slate-300">แอนิเมชัน:</span>
            {ANIMATION_STATE_LIST.map((st) => {
              const active = animState === st.id;
              return (
                <button
                  key={st.id}
                  onClick={() => handleSelectAnim(st.id)}
                  title={st.descTh}
                  className={`cursor-pointer rounded border px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                    active
                      ? 'border-cyan-400 bg-cyan-500/25 text-cyan-100'
                      : 'border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-600 hover:text-white'
                  }`}
                >
                  {st.labelTh}
                </button>
              );
            })}
          </div>

          {/* 8 Ultra Cinematic VFX System Switches */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-xs font-bold text-slate-300">ระบบ VFX:</span>
            {VFX_SYSTEM_LIST.map((vfx) => {
              const on = vfxToggles[vfx.key];
              return (
                <button
                  key={vfx.key}
                  onClick={() =>
                    setVfxToggles((prev) => ({ ...prev, [vfx.key]: !prev[vfx.key] }))
                  }
                  className={`cursor-pointer rounded border px-2.5 py-1 text-xs font-semibold whitespace-nowrap transition-colors ${
                    on
                      ? 'border-amber-400/60 bg-amber-500/15 text-amber-200'
                      : 'border-slate-800 bg-slate-900 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {vfx.labelTh}
                </button>
              );
            })}
          </div>
        </div>
      </footer>
    </div>
  );
};
