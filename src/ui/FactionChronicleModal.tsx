import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  FileText,
  Globe2,
  Play,
  Search,
  Shield,
  Sparkles,
  Swords,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { FACTION_LOADING_ASSETS } from '../game/data/factionLoadingAssets';
import { FACTIONS, FactionId } from '../game/data/factions';
import { ARMOR_CLASS_LABELS_TH, UNIT_TEMPLATES } from '../game/data/unitTemplates';
import {
  ALL_CHRONICLE_CHAPTERS,
  FACTION_CHRONICLE_BOOKS,
  FACTION_CHRONICLE_BOOK_LIST,
  FactionChronicleChapter,
  WORLD_CHRONICLE_PROLOGUE,
} from '../game/data/worldChronicle';
import { thaiVoiceEngine } from '../game/audio/ThaiVoiceActingEngine';
import { NeonIconCanvas } from './NeonIconCanvas';

const READ_STORAGE_KEY = 'nw_world_chronicle_read_chapters_v1';
const ARCHIVE_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

interface FactionChronicleModalProps {
  selectedFactionId: FactionId;
  initialTab?: 'faction' | 'world';
  inBattleMode?: boolean;
  onSelectFaction: (factionId: FactionId) => void;
  onDeployToBattle: (factionId: FactionId) => void;
  onClose: () => void;
}

type ArchiveViewMode = 'world' | 'faction';
type FactionSubMode = 'chronicle' | 'roster';

function loadReadChapterIds(): string[] {
  try {
    const raw = window.localStorage.getItem(READ_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function saveReadChapterIds(ids: string[]): void {
  try {
    window.localStorage.setItem(READ_STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // Ignore storage quota errors in sandboxed iframes
  }
}

/**
 * AAA Editorial World Chronicle Archive Reader:
 * - World Prologue: Year 4089, Ambrion Core (The Shattered Cosmos Chronicles)
 * - 4 Canonical Faction Chronicle Books × 15 Chapters = 60 Illustrated Lore Chapters
 * - Global & per-faction search, read-progress tracker, Thai voice narration,
 *   resilient artwork plates with archival captions, and copyable Image Prompts.
 */
export const FactionChronicleModal: React.FC<FactionChronicleModalProps> = ({
  selectedFactionId,
  initialTab = 'world',
  inBattleMode = false,
  onSelectFaction,
  onDeployToBattle,
  onClose,
}) => {
  const [viewMode, setViewMode] = useState<ArchiveViewMode>(initialTab);
  const [factionSubMode, setFactionSubMode] = useState<FactionSubMode>('chronicle');
  const [chapterIndexByFaction, setChapterIndexByFaction] = useState<Record<FactionId, number>>({
    [FactionId.NovaAlliance]: 0,
    [FactionId.IronLegion]: 0,
    [FactionId.PhantomOrder]: 0,
    [FactionId.CrystalSyndicate]: 0,
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [worldSearchQuery, setWorldSearchQuery] = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [readIds, setReadIds] = useState<string[]>(() => loadReadChapterIds());

  const activeBook = FACTION_CHRONICLE_BOOKS[selectedFactionId];
  const activeHero = FACTION_LOADING_ASSETS[selectedFactionId];
  const activeFaction = FACTIONS[selectedFactionId];
  const activeChapterIndex = chapterIndexByFaction[selectedFactionId] ?? 0;
  const activeChapter: FactionChronicleChapter =
    activeBook.chapters[activeChapterIndex] ?? activeBook.chapters[0];

  const markChapterRead = useCallback((chapterId: string) => {
    setReadIds((prev) => {
      if (prev.includes(chapterId)) return prev;
      const next = [...prev, chapterId];
      saveReadChapterIds(next);
      return next;
    });
  }, []);

  useEffect(() => {
    if (viewMode === 'faction' && factionSubMode === 'chronicle' && activeChapter) {
      markChapterRead(activeChapter.id);
    }
  }, [viewMode, factionSubMode, activeChapter, markChapterRead]);

  const stopNarration = useCallback(() => {
    thaiVoiceEngine.stopCurrentSpeech();
    setIsSpeaking(false);
  }, []);

  useEffect(() => {
    const unsub = thaiVoiceEngine.subscribeVoiceStatus((status) => {
      setIsSpeaking(status.state === 'loading' || status.state === 'speaking');
    });
    return () => {
      unsub();
      thaiVoiceEngine.stopCurrentSpeech();
    };
  }, []);

  useEffect(() => {
    stopNarration();
  }, [viewMode, selectedFactionId, activeChapterIndex, stopNarration]);

  const handleSelectChapter = useCallback(
    (factionId: FactionId, index: number) => {
      const clamped = Math.max(0, Math.min(14, index));
      onSelectFaction(factionId);
      setChapterIndexByFaction((prev) => ({ ...prev, [factionId]: clamped }));
      setViewMode('faction');
      setFactionSubMode('chronicle');
    },
    [onSelectFaction],
  );

  // Keyboard navigation: Escape closes, Left/Right switches chapters when reading a faction chronicle
  useEffect(() => {
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') {
        onClose();
        return;
      }
      if (
        ev.target instanceof HTMLInputElement ||
        ev.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (viewMode === 'faction' && factionSubMode === 'chronicle') {
        if (ev.key === 'ArrowRight' && activeChapterIndex < activeBook.chapters.length - 1) {
          ev.preventDefault();
          handleSelectChapter(selectedFactionId, activeChapterIndex + 1);
        } else if (ev.key === 'ArrowLeft' && activeChapterIndex > 0) {
          ev.preventDefault();
          handleSelectChapter(selectedFactionId, activeChapterIndex - 1);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    viewMode,
    factionSubMode,
    activeChapterIndex,
    activeBook.chapters.length,
    selectedFactionId,
    handleSelectChapter,
    onClose,
  ]);

  const handleToggleNarration = (textToRead: string) => {
    if (isSpeaking) {
      stopNarration();
      return;
    }
    setIsSpeaking(true);
    thaiVoiceEngine.speakThaiNarration({
      text: textToRead,
      factionId: viewMode === 'world' ? 'narrator' : selectedFactionId,
      speaker: viewMode === 'world' ? 'ผู้บรรยายพงศาวดารโลก' : activeBook.leaderTh,
    });
  };

  const filteredChapters = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return activeBook.chapters;
    return activeBook.chapters.filter(
      (ch) =>
        ch.titleTh.toLowerCase().includes(q) ||
        ch.storyTh.toLowerCase().includes(q) ||
        ch.categoryTh.toLowerCase().includes(q) ||
        String(ch.chapterNumber).padStart(2, '0').includes(q),
    );
  }, [activeBook.chapters, searchQuery]);

  const globalSearchResults = useMemo(() => {
    const q = worldSearchQuery.trim().toLowerCase();
    if (!q) return [];
    return ALL_CHRONICLE_CHAPTERS.filter(
      (ch) =>
        ch.titleTh.toLowerCase().includes(q) ||
        ch.storyTh.toLowerCase().includes(q) ||
        ch.categoryTh.toLowerCase().includes(q) ||
        FACTION_CHRONICLE_BOOKS[ch.factionId].nameEn.toLowerCase().includes(q) ||
        FACTION_CHRONICLE_BOOKS[ch.factionId].nameTh.toLowerCase().includes(q),
    ).slice(0, 12);
  }, [worldSearchQuery]);

  const readCountTotal = readIds.length;
  const factionReadCount = activeBook.chapters.filter((ch) => readIds.includes(ch.id)).length;
  const accentHex = viewMode === 'world' ? '#eab308' : activeBook.accentHex;

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-[#04070d]/95 p-2 sm:p-4"
        role="dialog"
        aria-modal="true"
        aria-label={WORLD_CHRONICLE_PROLOGUE.titleTh}
      >
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, ease: ARCHIVE_EASE }}
          className="flex h-[min(96dvh,920px)] w-[min(98vw,1440px)] flex-col overflow-hidden rounded-sm border border-white/12 bg-[#070d16] text-slate-100 shadow-2xl"
        >
          {/* Single-Row Archival Top Bar */}
          <header className="flex shrink-0 flex-wrap items-center justify-between gap-4 border-b border-white/10 bg-[#0b1320] px-5 py-3.5 sm:px-7">
            <div className="flex min-w-0 items-center gap-3">
              <BookOpen className="h-5 w-5 shrink-0" style={{ color: accentHex }} />
              <div className="min-w-0">
                <div className="truncate font-display text-base font-bold tracking-wide text-white sm:text-lg">
                  พงศาวดารโลก: มหาสงครามแห่งเอกภพที่แตกสลาย
                </div>
                <div className="flex flex-wrap items-center gap-x-2 text-xs text-slate-400">
                  <span>The Shattered Cosmos Chronicles</span>
                  <span aria-hidden="true">·</span>
                  <span>{WORLD_CHRONICLE_PROLOGUE.cosmicYearTh}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums text-slate-300">
                    อ่านแล้ว {readCountTotal}/60 บท
                  </span>
                </div>
              </div>
            </div>

            {/* Clean Navigation Switcher: World Prologue + 4 Canonical Factions */}
            <nav
              aria-label="หมวดพงศาวดาร"
              className="flex flex-wrap items-center gap-1.5"
            >
              <button
                type="button"
                onClick={() => setViewMode('world')}
                className={`flex cursor-pointer items-center gap-1.5 rounded-sm border px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors sm:text-sm ${
                  viewMode === 'world'
                    ? 'border-amber-400/70 bg-amber-400/15 text-amber-200'
                    : 'border-white/10 bg-[#080f1a] text-slate-300 hover:border-white/25 hover:text-white'
                }`}
              >
                <Globe2 className="h-3.5 w-3.5 shrink-0" />
                ปฐมบทโลก 4089
              </button>

              {FACTION_CHRONICLE_BOOK_LIST.map((book) => {
                const isActive = viewMode === 'faction' && selectedFactionId === book.factionId;
                return (
                  <button
                    key={book.factionId}
                    type="button"
                    onClick={() => {
                      onSelectFaction(book.factionId);
                      setViewMode('faction');
                    }}
                    className={`cursor-pointer rounded-sm border px-3 py-1.5 font-display text-xs font-bold tracking-wider whitespace-nowrap shrink-0 transition-colors sm:text-sm ${
                      isActive
                        ? 'bg-white/12 text-white'
                        : 'border-white/10 bg-[#080f1a] text-slate-300 hover:border-white/25 hover:text-white'
                    }`}
                    style={{
                      borderColor: isActive ? book.accentHex : undefined,
                    }}
                  >
                    {book.nameEn}
                  </button>
                );
              })}

              <button
                type="button"
                onClick={onClose}
                className="ml-1 flex cursor-pointer items-center gap-1.5 rounded-sm border border-white/15 bg-[#0a1322] px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 text-slate-200 transition-colors hover:border-rose-400/70 hover:text-rose-200 sm:text-sm"
              >
                <X className="h-4 w-4 shrink-0" />
                ปิด
              </button>
            </nav>
          </header>

          {/* MAIN ARCHIVE CONTENT */}
          <AnimatePresence mode="wait">
            {viewMode === 'world' ? (
              <motion.div
                key="world-prologue-view"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18, ease: ARCHIVE_EASE }}
                className="nw-scroll min-h-0 flex-1 overflow-y-auto bg-[#070d16]"
              >
                {/* Monumental Panoramic Key Art Hero */}
                <section className="relative overflow-hidden border-b border-white/10">
                  <div
                    className="relative aspect-[21/9] min-h-[260px] max-h-[420px] w-full overflow-hidden"
                    style={{
                      background:
                        'radial-gradient(circle at 30% 35%, #1d2d44 0%, #09101b 55%, #05080f 100%)',
                    }}
                  >
                    {!failedImages['world-keyart'] && (
                      <img
                        src={WORLD_CHRONICLE_PROLOGUE.keyArtSrc}
                        alt={WORLD_CHRONICLE_PROLOGUE.titleTh}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, 'world-keyart': true }))
                        }
                        className="h-full w-full object-cover object-center"
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#070d16] via-[#070d16]/50 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-5 sm:p-8 lg:px-10">
                      <div className="mx-auto max-w-6xl">
                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium tracking-wider text-amber-300/90 sm:text-sm">
                          <span>{WORLD_CHRONICLE_PROLOGUE.cosmicYearTh}</span>
                          <span aria-hidden="true">·</span>
                          <span>{WORLD_CHRONICLE_PROLOGUE.artifactNameTh}</span>
                          <span aria-hidden="true">·</span>
                          <span>4 มหาอำนาจ · 60 บทพงศาวดาร</span>
                        </div>
                        <h1 className="mt-2 max-w-4xl text-balance font-display text-2xl font-bold tracking-tight text-white sm:text-4xl">
                          {WORLD_CHRONICLE_PROLOGUE.titleTh}
                        </h1>
                        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-200 sm:text-base">
                          {WORLD_CHRONICLE_PROLOGUE.leadSummaryTh}
                        </p>
                      </div>
                    </div>
                  </div>
                </section>

                {/* Editorial Body + Global Search + 4 Faction Archive Index */}
                <div className="mx-auto max-w-6xl space-y-10 px-5 py-7 sm:px-8 lg:px-10">
                  {/* Narrative Essay & Archival Controls */}
                  <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                    <article className="space-y-4 lg:col-span-8">
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
                        <h2 className="font-display text-lg font-bold text-white sm:text-xl">
                          บันทึกปฐมบทแห่งแกนพลังงานแอมบริออน
                        </h2>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              handleToggleNarration(
                                `${WORLD_CHRONICLE_PROLOGUE.titleTh}. ${WORLD_CHRONICLE_PROLOGUE.fullNarrativeParagraphsTh.join(' ')}`,
                              )
                            }
                            className="flex cursor-pointer items-center gap-1.5 rounded-sm border border-white/15 bg-[#0c1624] px-3 py-1.5 text-xs font-semibold whitespace-nowrap text-slate-200 transition-colors hover:border-amber-400/60 hover:text-amber-200"
                          >
                            {isSpeaking ? (
                              <>
                                <VolumeX className="h-3.5 w-3.5 text-rose-400" />
                                หยุดเสียงบรรยาย
                              </>
                            ) : (
                              <>
                                <Volume2 className="h-3.5 w-3.5 text-amber-300" />
                                ฟังเสียงบรรยาย
                              </>
                            )}
                          </button>
                        </div>
                      </div>

                      <div className="max-w-prose space-y-4 text-[15px] leading-[1.8] text-slate-200 sm:text-base">
                        {WORLD_CHRONICLE_PROLOGUE.fullNarrativeParagraphsTh.map((para, idx) => (
                          <p key={idx}>{para}</p>
                        ))}
                      </div>
                    </article>

                    {/* Right Margin: Archival Accession Summary + Search across all 60 chapters */}
                    <aside className="space-y-5 lg:col-span-4">
                      <div className="rounded-sm border border-white/10 bg-[#0b1320] p-5">
                        <h3 className="text-xs font-semibold tracking-wider text-slate-400">
                          สารบัญหอจดหมายเหตุ
                        </h3>
                        <dl className="mt-3 divide-y divide-white/8 text-sm">
                          <div className="flex items-center justify-between py-2">
                            <dt className="text-slate-400">ศักราชปฐมบท</dt>
                            <dd className="font-mono tabular-nums font-semibold text-white">
                              ปีจักรวาล 4089
                            </dd>
                          </div>
                          <div className="flex items-center justify-between py-2">
                            <dt className="text-slate-400">ชนวนมหาสงคราม</dt>
                            <dd className="font-semibold text-amber-200">Ambrion Core</dd>
                          </div>
                          <div className="flex items-center justify-between py-2">
                            <dt className="text-slate-400">มหาอำนาจทั้งหมด</dt>
                            <dd className="font-mono tabular-nums font-semibold text-white">
                              4 กองทัพ
                            </dd>
                          </div>
                          <div className="flex items-center justify-between py-2">
                            <dt className="text-slate-400">บันทึกทั้งหมด</dt>
                            <dd className="font-mono tabular-nums font-semibold text-white">
                              60 บท (ฝ่ายละ 15)
                            </dd>
                          </div>
                        </dl>
                      </div>

                      <div className="rounded-sm border border-white/10 bg-[#0b1320] p-5">
                        <label
                          htmlFor="chronicle-global-search"
                          className="block text-xs font-semibold tracking-wider text-slate-400"
                        >
                          ค้นหาทั้ง 60 บทพงศาวดาร
                        </label>
                        <div className="relative mt-2.5">
                          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                          <input
                            id="chronicle-global-search"
                            type="text"
                            value={worldSearchQuery}
                            onChange={(e) => setWorldSearchQuery(e.target.value)}
                            placeholder="พิมพ์ชื่อบท อาวุธ หรือผู้นำ เช่น วัลคีรี, เบเฮมอธ..."
                            className="w-full rounded-sm border border-white/15 bg-[#070d16] py-2 pr-3 pl-9 text-sm text-white placeholder:text-slate-500 focus:border-amber-400/70 focus:outline-none"
                          />
                        </div>

                        {worldSearchQuery.trim() !== '' && (
                          <div className="mt-3 max-h-56 divide-y divide-white/8 overflow-y-auto">
                            {globalSearchResults.length === 0 ? (
                              <p className="py-3 text-xs text-slate-400">
                                ไม่พบบทบันทึกที่ตรงกับคำค้นหา
                              </p>
                            ) : (
                              globalSearchResults.map((ch) => {
                                const book = FACTION_CHRONICLE_BOOKS[ch.factionId];
                                return (
                                  <button
                                    key={ch.id}
                                    type="button"
                                    onClick={() =>
                                      handleSelectChapter(ch.factionId, ch.chapterNumber - 1)
                                    }
                                    className="flex w-full cursor-pointer items-start justify-between gap-2 py-2.5 text-left transition-colors hover:text-amber-200"
                                  >
                                    <div className="min-w-0">
                                      <div className="truncate text-sm font-semibold text-white">
                                        {String(ch.chapterNumber).padStart(2, '0')}. {ch.titleTh}
                                      </div>
                                      <div className="text-xs text-slate-400">
                                        {book.nameEn} · {ch.categoryTh}
                                      </div>
                                    </div>
                                    <ChevronRight className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
                                  </button>
                                );
                              })
                            )}
                          </div>
                        )}
                      </div>
                    </aside>
                  </div>

                  {/* 4 Canonical Superpowers Chronicle Books Grid */}
                  <section className="space-y-4 border-t border-white/10 pt-8">
                    <div className="flex flex-wrap items-end justify-between gap-3">
                      <div>
                        <h2 className="font-display text-xl font-bold text-white sm:text-2xl">
                          พงศาวดารประจำ 4 มหาอำนาจ
                        </h2>
                        <p className="mt-1 text-sm text-slate-400">
                          เลือกมหาอำนาจเพื่อเปิดอ่านบันทึกประวัติศาสตร์ครบทั้ง 15 บทต่อฝ่าย
                        </p>
                      </div>
                      <span className="font-mono text-xs tabular-nums text-slate-400">
                        รวม 60 บทบันทึกฉบับสมบูรณ์
                      </span>
                    </div>

                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                      {FACTION_CHRONICLE_BOOK_LIST.map((book) => {
                        const bookReadCount = book.chapters.filter((ch) =>
                          readIds.includes(ch.id),
                        ).length;
                        return (
                          <article
                            key={book.factionId}
                            className="group flex flex-col overflow-hidden rounded-sm border border-white/10 bg-[#0b1320] transition-colors hover:border-white/25"
                          >
                            <div
                              className="relative aspect-[16/9] w-full overflow-hidden"
                              style={{ background: book.mutedSurfaceHex }}
                            >
                              {!failedImages[book.factionId] && (
                                <img
                                  src={book.heroArtSrc}
                                  alt={`${book.nameEn} — ${book.nameTh}`}
                                  referrerPolicy="no-referrer"
                                  onError={() =>
                                    setFailedImages((prev) => ({
                                      ...prev,
                                      [book.factionId]: true,
                                    }))
                                  }
                                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                                />
                              )}
                              <div className="absolute inset-0 bg-gradient-to-t from-[#0b1320] via-[#0b1320]/35 to-transparent" />
                              <div className="absolute inset-x-0 bottom-0 p-4">
                                <div className="flex items-center justify-between gap-2 text-xs font-medium text-slate-300">
                                  <span style={{ color: book.accentHex }}>
                                    0{book.factionNumber}. {book.nameEn}
                                  </span>
                                  <span className="font-mono tabular-nums">
                                    อ่านแล้ว {bookReadCount}/15 บท
                                  </span>
                                </div>
                                <h3 className="mt-0.5 font-display text-xl font-bold text-white">
                                  {book.nameTh}
                                </h3>
                              </div>
                            </div>

                            <div className="flex flex-1 flex-col justify-between gap-4 p-5">
                              <div className="space-y-2 text-sm">
                                <div className="text-slate-200">
                                  <span className="text-slate-400">ผู้นำ:</span>{' '}
                                  <strong className="font-semibold text-white">
                                    {book.leaderTh}
                                  </strong>{' '}
                                  <span className="text-xs text-slate-400">({book.leaderEn})</span>
                                </div>
                                <p className="leading-relaxed text-slate-300">
                                  <span className="text-slate-400">อุดมการณ์:</span>{' '}
                                  {book.ideologyTh}
                                </p>
                                <p className="leading-relaxed text-slate-300">
                                  <span className="text-slate-400">จุดเด่นทางยุทธวิธี:</span>{' '}
                                  {book.tacticalHighlightTh}
                                </p>
                              </div>

                              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3.5">
                                <span className="text-xs text-slate-400">
                                  บทที่ 01 – 15 · พร้อมภาพประกอบและเสียงบรรยาย
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleSelectChapter(book.factionId, 0)}
                                  className="flex cursor-pointer items-center gap-1.5 rounded-sm border px-3.5 py-1.5 text-xs font-bold whitespace-nowrap transition-colors hover:bg-white/10"
                                  style={{
                                    borderColor: `${book.accentHex}85`,
                                    color: book.accentHex,
                                  }}
                                >
                                  เปิดอ่าน 15 บท
                                  <ChevronRight className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  </section>
                </div>
              </motion.div>
            ) : (
              /* FACTION 15-CHAPTER CHRONICLE READER + SIGNATURE ROSTER SUB-TAB */
              <motion.div
                key={`faction-view-${selectedFactionId}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18, ease: ARCHIVE_EASE }}
                className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-12"
              >
                {/* LEFT ARCHIVAL DIRECTORY: Faction Dossier + 15-Chapter Index */}
                <aside className="flex min-h-0 flex-col border-b border-white/10 bg-[#09101b] lg:col-span-4 lg:border-r lg:border-b-0">
                  {/* Faction Dossier Summary */}
                  <div className="shrink-0 space-y-3 border-b border-white/10 p-5">
                    <div className="flex items-center gap-3.5">
                      <img
                        src={activeBook.commanderPortraitSrc}
                        alt={activeBook.leaderTh}
                        referrerPolicy="no-referrer"
                        className="h-14 w-14 shrink-0 rounded-sm border border-white/15 object-cover object-top"
                      />
                      <div className="min-w-0">
                        <div
                          className="font-display text-xs font-bold tracking-widest"
                          style={{ color: activeBook.accentHex }}
                        >
                          0{activeBook.factionNumber}. {activeBook.nameEn}
                        </div>
                        <h2 className="truncate font-display text-lg font-bold text-white">
                          {activeBook.nameTh}
                        </h2>
                        <div className="truncate text-xs text-slate-300">
                          {activeBook.leaderTh}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-1.5 text-xs leading-relaxed text-slate-300">
                      <p>
                        <span className="text-slate-400">อุดมการณ์:</span> {activeBook.ideologyTh}
                      </p>
                      <p>
                        <span className="text-slate-400">จุดเด่นทางยุทธวิธี:</span>{' '}
                        {activeBook.tacticalHighlightTh}
                      </p>
                    </div>

                    {/* Sub-mode Toggle: 15 Chapters vs Signature Units */}
                    <div className="grid grid-cols-2 gap-1.5 pt-1">
                      <button
                        type="button"
                        onClick={() => setFactionSubMode('chronicle')}
                        className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-sm border px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                          factionSubMode === 'chronicle'
                            ? 'border-white/25 bg-white/10 text-white'
                            : 'border-white/10 bg-[#070d16] text-slate-400 hover:text-white'
                        }`}
                      >
                        <FileText className="h-3.5 w-3.5 shrink-0" />
                        พงศาวดาร 15 บท
                      </button>
                      <button
                        type="button"
                        onClick={() => setFactionSubMode('roster')}
                        className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-sm border px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                          factionSubMode === 'roster'
                            ? 'border-white/25 bg-white/10 text-white'
                            : 'border-white/10 bg-[#070d16] text-slate-400 hover:text-white'
                        }`}
                      >
                        <Swords className="h-3.5 w-3.5 shrink-0" />
                        ยูนิตเด่น &amp; หลักนิยม
                      </button>
                    </div>
                  </div>

                  {/* Chapter Search + Progress Bar */}
                  <div className="shrink-0 space-y-2.5 border-b border-white/10 px-5 py-3">
                    <div className="relative">
                      <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder={`ค้นหาใน 15 บทของ ${activeBook.nameEn}...`}
                        className="w-full rounded-sm border border-white/12 bg-[#060c14] py-1.5 pr-3 pl-8 text-xs text-white placeholder:text-slate-500 focus:border-white/30 focus:outline-none"
                      />
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-slate-400">
                      <span>ความคืบหน้าการอ่าน</span>
                      <span className="font-mono tabular-nums text-slate-200">
                        {factionReadCount}/15 บท
                      </span>
                    </div>
                    <div className="h-1 w-full overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full transition-all duration-300"
                        style={{
                          width: `${Math.round((factionReadCount / 15) * 100)}%`,
                          backgroundColor: activeBook.accentHex,
                        }}
                      />
                    </div>
                  </div>

                  {/* 15-Chapter Scrollable List */}
                  <div className="nw-scroll min-h-0 flex-1 overflow-y-auto divide-y divide-white/6">
                    {filteredChapters.length === 0 ? (
                      <div className="p-5 text-center text-xs text-slate-400">
                        ไม่พบบทบันทึกที่ตรงกับคำค้นหา
                      </div>
                    ) : (
                      filteredChapters.map((chapter) => {
                        const idx = chapter.chapterNumber - 1;
                        const isSelected =
                          factionSubMode === 'chronicle' && idx === activeChapterIndex;
                        const isRead = readIds.includes(chapter.id);
                        return (
                          <button
                            key={chapter.id}
                            type="button"
                            onClick={() => handleSelectChapter(selectedFactionId, idx)}
                            className={`flex w-full cursor-pointer items-start gap-3 px-5 py-3 text-left transition-colors ${
                              isSelected
                                ? 'bg-white/10 text-white'
                                : 'text-slate-300 hover:bg-white/5 hover:text-white'
                            }`}
                          >
                            <span
                              className="mt-0.5 shrink-0 font-mono text-xs font-bold tabular-nums"
                              style={{
                                color: isSelected ? activeBook.accentHex : '#64748b',
                              }}
                            >
                              {String(chapter.chapterNumber).padStart(2, '0')}
                            </span>
                            <div className="min-w-0 flex-1">
                              <div className="line-clamp-1 text-sm font-semibold">
                                {chapter.titleTh}
                              </div>
                              <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-slate-400">
                                <span>{chapter.categoryTh}</span>
                                {isRead && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span className="text-emerald-400/90">อ่านแล้ว</span>
                                  </>
                                )}
                              </div>
                            </div>
                          </button>
                        );
                      })
                    )}
                  </div>
                </aside>

                {/* RIGHT MAIN READING CANVAS */}
                <main className="nw-scroll flex min-h-0 flex-col overflow-y-auto bg-[#070d16] lg:col-span-8">
                  {factionSubMode === 'chronicle' ? (
                    <AnimatePresence mode="wait">
                      <motion.article
                        key={activeChapter.id}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.16, ease: ARCHIVE_EASE }}
                        className="flex flex-1 flex-col"
                      >
                        {/* Framed 16:9 Chapter Artwork Plate */}
                        <div className="border-b border-white/10 bg-[#050a11] p-4 sm:p-6">
                          <div
                            className="relative aspect-[16/9] max-h-[380px] w-full overflow-hidden rounded-sm border border-white/10"
                            style={{ background: activeBook.mutedSurfaceHex }}
                          >
                            {!failedImages[activeChapter.id] ? (
                              <img
                                src={activeChapter.artworkSrc}
                                alt={activeChapter.titleTh}
                                referrerPolicy="no-referrer"
                                onError={() =>
                                  setFailedImages((prev) => ({
                                    ...prev,
                                    [activeChapter.id]: true,
                                  }))
                                }
                                className="h-full w-full object-cover"
                                style={{ objectPosition: activeChapter.artworkObjectPosition }}
                              />
                            ) : (
                              <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center">
                                <BookOpen
                                  className="h-10 w-10 opacity-60"
                                  style={{ color: activeBook.accentHex }}
                                />
                                <div className="mt-2 font-display text-lg font-bold text-white">
                                  {activeChapter.titleTh}
                                </div>
                              </div>
                            )}
                            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050a11]/85 via-transparent to-transparent" />
                            <div className="absolute right-4 bottom-3 left-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
                              <span>
                                ภาพประกอบบทที่{' '}
                                <span className="font-mono tabular-nums font-bold text-white">
                                  {String(activeChapter.chapterNumber).padStart(2, '0')}
                                </span>{' '}
                                · {activeBook.nameEn}
                              </span>
                              <span className="text-slate-300">{activeChapter.eraLabelTh}</span>
                            </div>
                          </div>
                          <p className="mt-2.5 text-xs text-slate-400">
                            {activeChapter.archivalNoteTh}
                          </p>
                        </div>

                        {/* Editorial Chapter Essay */}
                        <div className="flex flex-1 flex-col justify-between gap-6 p-5 sm:p-8">
                          <div className="space-y-5">
                            <div className="space-y-2 border-b border-white/10 pb-4">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-400">
                                  <span style={{ color: activeBook.accentHex }}>
                                    บทที่ {String(activeChapter.chapterNumber).padStart(2, '0')} จาก 15
                                  </span>
                                  <span aria-hidden="true">·</span>
                                  <span>{activeChapter.categoryTh}</span>
                                  <span aria-hidden="true">·</span>
                                  <span>{activeBook.leaderTh}</span>
                                </div>

                                <div className="flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleToggleNarration(
                                        `บทที่ ${activeChapter.chapterNumber}. ${activeChapter.titleTh}. ${activeChapter.storyTh}`,
                                      )
                                    }
                                    className="flex cursor-pointer items-center gap-1.5 rounded-sm border border-white/12 bg-[#0b1320] px-2.5 py-1 text-xs font-semibold whitespace-nowrap text-slate-200 transition-colors hover:border-white/30"
                                  >
                                    {isSpeaking ? (
                                      <>
                                        <VolumeX className="h-3.5 w-3.5 text-rose-400" />
                                        หยุดฟัง
                                      </>
                                    ) : (
                                      <>
                                        <Volume2
                                          className="h-3.5 w-3.5"
                                          style={{ color: activeBook.accentHex }}
                                        />
                                        ฟังเสียงบรรยาย
                                      </>
                                    )}
                                  </button>
                                </div>
                              </div>

                              <h3 className="text-balance font-display text-2xl font-bold text-white sm:text-3xl">
                                {activeChapter.chapterNumber}. {activeChapter.titleTh}
                              </h3>
                            </div>

                            <div className="max-w-prose space-y-4 text-base leading-[1.85] text-slate-100 sm:text-[17px]">
                              <p>{activeChapter.storyTh}</p>
                            </div>

                            {/* Contextual Faction Doctrine Reference */}
                            <div className="rounded-sm border border-white/10 bg-[#0b1320] px-4 py-3.5 text-sm text-slate-300">
                              <span className="font-semibold text-white">บันทึกยุทธศาสตร์:</span>{' '}
                              {activeBook.ideologyTh} — จุดเด่นหลักคือ{' '}
                              {activeBook.tacticalHighlightTh}
                            </div>
                          </div>

                          {/* Chapter Prev / Next Navigation + Deploy CTA */}
                          <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5">
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                disabled={activeChapterIndex === 0}
                                onClick={() =>
                                  handleSelectChapter(selectedFactionId, activeChapterIndex - 1)
                                }
                                className="flex cursor-pointer items-center gap-1.5 rounded-sm border border-white/15 bg-[#0b1320] px-3.5 py-2 text-xs font-semibold whitespace-nowrap text-slate-200 transition-colors hover:border-white/35 disabled:cursor-not-allowed disabled:opacity-40 sm:text-sm"
                              >
                                <ChevronLeft className="h-4 w-4" />
                                บทก่อนหน้า
                              </button>
                              <button
                                type="button"
                                disabled={activeChapterIndex >= activeBook.chapters.length - 1}
                                onClick={() =>
                                  handleSelectChapter(selectedFactionId, activeChapterIndex + 1)
                                }
                                className="flex cursor-pointer items-center gap-1.5 rounded-sm border border-white/15 bg-[#0b1320] px-3.5 py-2 text-xs font-semibold whitespace-nowrap text-slate-200 transition-colors hover:border-white/35 disabled:cursor-not-allowed disabled:opacity-40 sm:text-sm"
                              >
                                บทถัดไป
                                <ChevronRight className="h-4 w-4" />
                              </button>
                            </div>

                            {inBattleMode ? (
                              <button
                                type="button"
                                onClick={onClose}
                                className="flex cursor-pointer items-center gap-2 rounded-sm border border-white/25 bg-white/10 px-4 py-2 text-sm font-bold whitespace-nowrap text-white transition-colors hover:bg-white/15"
                              >
                                กลับสู่สมรภูมิ
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => onDeployToBattle(selectedFactionId)}
                                className="flex cursor-pointer items-center gap-2 rounded-sm border border-amber-400 bg-amber-400 px-5 py-2 text-sm font-bold whitespace-nowrap text-[#070d16] transition-colors hover:bg-amber-300"
                              >
                                <Play className="h-4 w-4 fill-current" />
                                นำทัพ {activeBook.nameEn} ออกรบ
                              </button>
                            )}
                          </footer>
                        </div>
                      </motion.article>
                    </AnimatePresence>
                  ) : (
                    /* SIGNATURE UNITS & DOCTRINE SUB-VIEW */
                    <div className="flex flex-1 flex-col justify-between gap-6 p-5 sm:p-8">
                      <div className="space-y-6">
                        <div className="border-b border-white/10 pb-4">
                          <div
                            className="text-xs font-semibold tracking-wider"
                            style={{ color: activeBook.accentHex }}
                          >
                            หลักนิยมและกำลังรบประจำฝ่าย · {activeBook.nameEn}
                          </div>
                          <h3 className="mt-1 font-display text-2xl font-bold text-white">
                            {activeHero.historyHeadlineTh}
                          </h3>
                          <p className="mt-2 text-sm leading-relaxed text-slate-300">
                            {activeFaction.doctrineTh} · {activeFaction.bonusSummary}
                          </p>
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                          <div className="rounded-sm border border-white/10 bg-[#0b1320] p-4">
                            <div className="flex items-center gap-2 text-sm font-bold text-amber-300">
                              <Shield className="h-4 w-4" />
                              เกร็ดลับผู้บัญชาการ
                            </div>
                            <p className="mt-2 text-sm leading-relaxed text-slate-200">
                              {activeHero.commanderSecretTh}
                            </p>
                          </div>
                          <div className="rounded-sm border border-white/10 bg-[#0b1320] p-4">
                            <div className="flex items-center gap-2 text-sm font-bold text-slate-100">
                              <Sparkles
                                className="h-4 w-4"
                                style={{ color: activeBook.accentHex }}
                              />
                              สุดยอดอาวุธประจำฝ่าย
                            </div>
                            <p className="mt-2 text-sm leading-relaxed text-slate-200">
                              {activeFaction.apexUnitName} — {activeFaction.weaponsSummaryTh}
                            </p>
                          </div>
                        </div>

                        <section className="space-y-3">
                          <h4 className="font-display text-base font-bold text-white">
                            ยูนิตเด่นประจำฝ่าย {activeBook.nameEn}
                          </h4>
                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            {activeHero.signatureUnits.map((sig) => {
                              const tpl = UNIT_TEMPLATES[sig.unitId];
                              if (!tpl) return null;
                              return (
                                <div
                                  key={sig.unitId}
                                  className="flex items-start gap-3 rounded-sm border border-white/10 bg-[#0b1320] p-3.5"
                                >
                                  <NeonIconCanvas
                                    iconKey={sig.unitId}
                                    primaryHex={activeBook.accentHex}
                                    alt={tpl.name}
                                    className="h-14 w-14 shrink-0 rounded-sm border border-white/15 object-cover"
                                  />
                                  <div className="min-w-0 flex-1">
                                    <div className="flex items-center justify-between gap-2">
                                      <span className="truncate text-sm font-bold text-white">
                                        {tpl.name}
                                      </span>
                                      <span
                                        className="shrink-0 text-xs font-semibold"
                                        style={{ color: activeBook.accentHex }}
                                      >
                                        {sig.badgeTh}
                                      </span>
                                    </div>
                                    <p className="mt-1 text-xs leading-relaxed text-slate-300">
                                      {sig.highlightTh}
                                    </p>
                                    <div className="mt-2 flex flex-wrap items-center gap-x-2.5 font-mono text-xs tabular-nums text-slate-300">
                                      <span>HP {tpl.maxHp}</span>
                                      <span aria-hidden="true">·</span>
                                      <span>ATK {tpl.damage}</span>
                                      <span aria-hidden="true">·</span>
                                      <span>{ARMOR_CLASS_LABELS_TH[tpl.armorClass]}</span>
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </section>
                      </div>

                      <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5">
                        <button
                          type="button"
                          onClick={() => setFactionSubMode('chronicle')}
                          className="flex cursor-pointer items-center gap-1.5 rounded-sm border border-white/15 bg-[#0b1320] px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-white/35 sm:text-sm"
                        >
                          <ChevronLeft className="h-4 w-4" />
                          กลับไปอ่านพงศาวดาร 15 บท
                        </button>
                        {!inBattleMode && (
                          <button
                            type="button"
                            onClick={() => onDeployToBattle(selectedFactionId)}
                            className="flex cursor-pointer items-center gap-2 rounded-sm border border-amber-400 bg-amber-400 px-5 py-2 text-sm font-bold whitespace-nowrap text-[#070d16] transition-colors hover:bg-amber-300"
                          >
                            <Play className="h-4 w-4 fill-current" />
                            นำทัพ {activeBook.nameEn} ออกรบ
                          </button>
                        )}
                      </footer>
                    </div>
                  )}
                </main>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </MotionConfig>
  );
};
