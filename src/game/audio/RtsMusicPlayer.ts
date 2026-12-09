/**
 * 20-Track Shuffled War Soundtrack Engine + Live War Track Generator (Web Audio API)
 *
 * Features:
 * - 20 brand-new war-themed military/orchestral/industrial battle scores (WAR_SOUNDTRACK_20)
 * - Continuous Fisher-Yates shuffled random rotation (วนไปแบบสุ่มเพลง) with zero immediate repeats
 * - Procedural War Track Generator ("เจนเพลงสงครามใหม่") that composes fresh high-impact
 *   war tracks on demand with war drums, timpani, heavy brass horns, and aggressive synth riffs
 * - Clean subscriber hooks so the Pre-Game Menu and Battle HUD can display & control the war score
 */

export type WarTrackStyle =
  | 'war_march'
  | 'heavy_artillery'
  | 'brass_assault'
  | 'armored_blitz'
  | 'stealth_ops'
  | 'epic_finale';

export type RtsTrackStyle = WarTrackStyle;

export interface RtsTrackDefinition {
  index: number;
  id: string;
  title: string;
  titleTh: string;
  subtitleEn: string;
  bpm: number;
  rootMidi: number;
  scaleIntervals: readonly number[];
  style: WarTrackStyle;
  barsPerTrack: number;
  chordRoots: readonly number[];
  bassPattern: readonly number[];
  leadPattern: readonly number[];
  arpPattern: readonly number[];
  kickSteps: readonly number[];
  snareSteps: readonly number[];
  hatSteps: readonly number[];
  timpaniSteps: readonly number[];
  isGenerated?: boolean;
}

export interface MusicPlayerState {
  currentTrack: RtsTrackDefinition;
  currentIndex: number;
  playlistCount: number;
  shufflePosition: number;
  isRunning: boolean;
  musicMuted: boolean;
}

type MusicListener = (state: MusicPlayerState) => void;

const SCALE_WAR_MINOR = [0, 2, 3, 5, 7, 8, 10, 12, 14, 15, 17, 19] as const;
const SCALE_PHRYGIAN_WAR = [0, 1, 3, 5, 7, 8, 10, 12, 13, 15, 17, 19] as const;
const SCALE_HARMONIC_DARK = [0, 2, 3, 5, 7, 8, 11, 12, 14, 15, 17, 19] as const;
const SCALE_DORIAN_HEROIC = [0, 2, 3, 5, 7, 9, 10, 12, 14, 15, 17, 19] as const;
const SCALE_LOCRIAN_SIEGE = [0, 1, 3, 5, 6, 8, 10, 12, 13, 15, 17, 18] as const;
const SCALE_HUNGARIAN_WAR = [0, 2, 3, 6, 7, 8, 11, 12, 14, 15, 18, 19] as const;

const WAR_SCALE_BANK = [
  SCALE_WAR_MINOR,
  SCALE_PHRYGIAN_WAR,
  SCALE_HARMONIC_DARK,
  SCALE_DORIAN_HEROIC,
  SCALE_LOCRIAN_SIEGE,
  SCALE_HUNGARIAN_WAR,
] as const;

const WAR_TRACK_BLUEPRINTS: ReadonlyArray<{
  titleTh: string;
  subtitleEn: string;
  bpm: number;
  rootMidi: number;
  scaleIdx: number;
  style: WarTrackStyle;
  bars: number;
  chords: readonly number[];
  seed: number;
}> = [
  { titleTh: 'ปฐมบทสงครามเหล็ก', subtitleEn: 'Iron Blitzkrieg Overture', bpm: 128, rootMidi: 38, scaleIdx: 0, style: 'war_march', bars: 20, chords: [0, 5, 3, 4], seed: 1007 },
  { titleTh: 'พายุรถถังแนวหน้า', subtitleEn: 'Armored Spearhead Assault', bpm: 134, rootMidi: 40, scaleIdx: 1, style: 'armored_blitz', bars: 20, chords: [0, 1, 4, 3], seed: 1031 },
  { titleTh: 'เสียงคำรามปืนใหญ่พิฆาต', subtitleEn: 'Thunder of Heavy Artillery', bpm: 118, rootMidi: 36, scaleIdx: 2, style: 'heavy_artillery', bars: 20, chords: [0, 5, 6, 4], seed: 1063 },
  { titleTh: 'แตรศึกกองทัพนีโอคอร์ปส', subtitleEn: 'Neo Corps Battle Fanfare', bpm: 124, rootMidi: 43, scaleIdx: 3, style: 'brass_assault', bars: 20, chords: [0, 3, 5, 4], seed: 1097 },
  { titleTh: 'ปฏิบัติการเงาสังหาร', subtitleEn: 'Void Syndicate Black Ops', bpm: 116, rootMidi: 41, scaleIdx: 4, style: 'stealth_ops', bars: 18, chords: [0, 3, 1, 4], seed: 1129 },
  { titleTh: 'จักรวรรดิเหล็กไหลกรีธาทัพ', subtitleEn: 'Iron Reign War Machine', bpm: 130, rootMidi: 38, scaleIdx: 1, style: 'heavy_artillery', bars: 20, chords: [0, 1, 5, 4], seed: 1153 },
  { titleTh: 'มหาศึกสหพันธ์ไททัน', subtitleEn: 'Titan Federation Crusade', bpm: 122, rootMidi: 42, scaleIdx: 0, style: 'epic_finale', bars: 22, chords: [0, 5, 3, 6], seed: 1187 },
  { titleTh: 'ฝ่าดงระเบิดสมรภูมิเดือด', subtitleEn: 'Firestorm Frontline Charge', bpm: 138, rootMidi: 40, scaleIdx: 2, style: 'armored_blitz', bars: 20, chords: [0, 6, 4, 5], seed: 1217 },
  { titleTh: 'กองพันขีปนาวุธพิโรธ', subtitleEn: 'Ballistic Barrage Protocol', bpm: 126, rootMidi: 37, scaleIdx: 5, style: 'war_march', bars: 20, chords: [0, 5, 4, 1], seed: 1249 },
  { titleTh: 'ป้อมปราการเหล็กไม่เคยพ่าย', subtitleEn: 'Citadel of Steel Defense', bpm: 120, rootMidi: 39, scaleIdx: 3, style: 'brass_assault', bars: 20, chords: [0, 4, 6, 5], seed: 1283 },
  { titleTh: 'ฝูงบินขับไล่ถล่มฟ้า', subtitleEn: 'Valkyrie Air Superiority', bpm: 136, rootMidi: 44, scaleIdx: 0, style: 'armored_blitz', bars: 20, chords: [0, 2, 5, 4], seed: 1307 },
  { titleTh: 'ซุ่มโจมตีกลางรัตติกาล', subtitleEn: 'Midnight EMP Ambush', bpm: 114, rootMidi: 42, scaleIdx: 4, style: 'stealth_ops', bars: 18, chords: [0, 4, 1, 3], seed: 1361 },
  { titleTh: 'กลองรบปลุกขวัญกองพล', subtitleEn: 'War Drums of the Legion', bpm: 124, rootMidi: 36, scaleIdx: 1, style: 'war_march', bars: 20, chords: [0, 1, 3, 5], seed: 1399 },
  { titleTh: 'ห่ากระสุนเลเซอร์พลาสมา', subtitleEn: 'Plasma Overdrive Skirmish', bpm: 140, rootMidi: 43, scaleIdx: 2, style: 'armored_blitz', bars: 20, chords: [0, 5, 3, 4], seed: 1433 },
  { titleTh: 'แนวต้านสุดท้ายแห่งปฐพี', subtitleEn: 'Last Stand at Red Crater', bpm: 119, rootMidi: 40, scaleIdx: 5, style: 'epic_finale', bars: 22, chords: [0, 3, 6, 5], seed: 1471 },
  { titleTh: 'บดขยี้ฐานทัพศัตรู', subtitleEn: 'Siege Breaker Rampage', bpm: 132, rootMidi: 38, scaleIdx: 1, style: 'heavy_artillery', bars: 20, chords: [0, 1, 4, 6], seed: 1511 },
  { titleTh: 'ทัพเรือประจัญบานสะท้านสมุทร', subtitleEn: 'Dreadnought Fleet Broadside', bpm: 121, rootMidi: 37, scaleIdx: 3, style: 'brass_assault', bars: 20, chords: [0, 6, 3, 4], seed: 1549 },
  { titleTh: 'สัญญาณเตือนภัยระดับสีแดง', subtitleEn: 'Red Alert Nuclear Launch', bpm: 135, rootMidi: 41, scaleIdx: 2, style: 'war_march', bars: 20, chords: [0, 5, 1, 4], seed: 1583 },
  { titleTh: 'หน่วยรบพิเศษทะลวงแนวข้าศึก', subtitleEn: 'Commando Strike Force', bpm: 127, rootMidi: 45, scaleIdx: 4, style: 'stealth_ops', bars: 18, chords: [0, 3, 5, 1], seed: 1619 },
  { titleTh: 'เกียรติยศแห่งชัยชนะสงคราม', subtitleEn: 'Supreme Victory Anthem', bpm: 129, rootMidi: 40, scaleIdx: 0, style: 'epic_finale', bars: 22, chords: [0, 6, 5, 4], seed: 1663 },
];

const GENERATED_TITLE_PREFIXES_TH = [
  'ปฏิบัติการพายุเหล็ก',
  'ศึกชี้ชะตาแนวหน้า',
  'แตรสงครามพิฆาต',
  'กองพันรถถังอหังการ',
  'อัสนีบาตถล่มปฐพี',
  'กรีธาทัพไร้พ่าย',
  'เปลวเพลิงแห่งสมรภูมิ',
  'คำสั่งบุกทะลวงสูงสุด',
];

const GENERATED_TITLE_SUFFIXES_EN = [
  'Vanguard Storm',
  'Omega Assault',
  'Iron Tempest',
  'Warhead Protocol',
  'Crimson Siege',
  'Titan Fury',
  'Shadow Blitz',
  'Orbital Thunder',
];

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildWarTrackDefinition(
  bp: {
    titleTh: string;
    subtitleEn: string;
    bpm: number;
    rootMidi: number;
    scaleIdx: number;
    style: WarTrackStyle;
    bars: number;
    chords: readonly number[];
    seed: number;
  },
  index: number,
  isGenerated = false,
): RtsTrackDefinition {
  const rng = mulberry32(bp.seed * 97 + index * 37);
  const scale = WAR_SCALE_BANK[bp.scaleIdx % WAR_SCALE_BANK.length] ?? SCALE_WAR_MINOR;

  // Driving militaristic 16-step war bassline (chugging 8th/16th ostinato)
  const bassPattern: number[] = [];
  for (let s = 0; s < 16; s++) {
    if (bp.style === 'armored_blitz' || bp.style === 'war_march') {
      const hit = s % 2 === 0 || s === 7 || s === 15;
      bassPattern.push(hit ? (s === 6 || s === 14 ? 4 : s === 12 ? 3 : 0) : -1);
    } else if (bp.style === 'heavy_artillery') {
      const hit = s === 0 || s === 2 || s === 3 || s === 6 || s === 8 || s === 10 || s === 12 || s === 14;
      bassPattern.push(hit ? (s === 3 || s === 14 ? 1 : s === 10 ? 4 : 0) : -1);
    } else if (bp.style === 'stealth_ops') {
      const hit = s === 0 || s === 3 || s === 6 || s === 8 || s === 11 || s === 14;
      bassPattern.push(hit ? (s % 4 === 0 ? 0 : rng() < 0.5 ? 2 : 4) : -1);
    } else {
      // brass_assault & epic_finale: heroic martial ostinato
      const hit = s % 2 === 0 || (s % 4 === 3 && rng() < 0.55);
      bassPattern.push(hit ? (s === 12 ? 3 : s === 14 ? 4 : 0) : -1);
    }
  }

  // War Horn / Brass Fanfare Lead Pattern
  const leadPattern: number[] = [];
  const heroDegrees =
    bp.style === 'brass_assault' || bp.style === 'epic_finale'
      ? [0, 2, 4, 5, 7, 8, 9]
      : [0, 1, 3, 4, 5, 7, 8];
  for (let s = 0; s < 16; s++) {
    const density =
      bp.style === 'epic_finale' || bp.style === 'brass_assault'
        ? 0.45
        : bp.style === 'armored_blitz'
          ? 0.5
          : 0.38;
    if (s === 0 || s === 8 || (s % 2 === 0 && rng() < density) || (s % 2 === 1 && rng() < density * 0.35)) {
      const deg = heroDegrees[Math.floor(rng() * heroDegrees.length)];
      leadPattern.push(deg);
    } else {
      leadPattern.push(-1);
    }
  }

  // Urgent String/Synth Ostinato Arpeggio
  const arpPattern: number[] = [];
  const arpDegrees = [0, 4, 7, 4, 2, 5, 7, 4];
  const arpOffset = index % arpDegrees.length;
  for (let s = 0; s < 16; s++) {
    if (bp.style === 'heavy_artillery' && s % 2 === 1) {
      arpPattern.push(-1);
    } else if (rng() < 0.78) {
      arpPattern.push(arpDegrees[(s + arpOffset) % arpDegrees.length]);
    } else {
      arpPattern.push(-1);
    }
  }

  // Martial War Percussion + Timpani Booms
  let kickSteps: number[];
  let snareSteps: number[];
  let hatSteps: number[];
  let timpaniSteps: number[];

  if (bp.style === 'war_march') {
    kickSteps = [0, 4, 8, 10, 12];
    snareSteps = [2, 4, 6, 10, 12, 14, 15]; // Military marching snare roll
    hatSteps = [0, 2, 4, 6, 8, 10, 12, 14];
    timpaniSteps = [0, 8, 12];
  } else if (bp.style === 'heavy_artillery') {
    kickSteps = [0, 3, 6, 8, 12, 14];
    snareSteps = [4, 12];
    hatSteps = [0, 2, 4, 6, 8, 10, 12, 14, 15];
    timpaniSteps = [0, 6, 12, 14];
  } else if (bp.style === 'armored_blitz') {
    kickSteps = [0, 2, 4, 8, 10, 12, 14];
    snareSteps = [4, 12, 15];
    hatSteps = [0, 1, 2, 4, 6, 8, 9, 10, 12, 14];
    timpaniSteps = [0, 8, 14];
  } else if (bp.style === 'stealth_ops') {
    kickSteps = [0, 6, 10];
    snareSteps = [4, 12, 14];
    hatSteps = [1, 3, 5, 7, 9, 11, 13, 15];
    timpaniSteps = [0, 10];
  } else {
    // brass_assault & epic_finale
    kickSteps = [0, 4, 6, 8, 12];
    snareSteps = [4, 12, 14, 15];
    hatSteps = [0, 2, 4, 6, 8, 10, 12, 14];
    timpaniSteps = [0, 4, 8, 12, 15];
  }

  const numLabel = String(index + 1).padStart(2, '0');
  return {
    index,
    id: isGenerated ? `war_gen_${numLabel}_${bp.seed}` : `war_track_${numLabel}`,
    title: `${numLabel} · ${bp.titleTh} (${bp.subtitleEn})`,
    titleTh: bp.titleTh,
    subtitleEn: bp.subtitleEn,
    bpm: bp.bpm,
    rootMidi: bp.rootMidi,
    scaleIntervals: scale,
    style: bp.style,
    barsPerTrack: bp.bars,
    chordRoots: bp.chords,
    bassPattern,
    leadPattern,
    arpPattern,
    kickSteps,
    snareSteps,
    hatSteps,
    timpaniSteps,
    isGenerated,
  };
}

export const WAR_SOUNDTRACK_20: readonly RtsTrackDefinition[] = WAR_TRACK_BLUEPRINTS.map((bp, idx) =>
  buildWarTrackDefinition(bp, idx, false),
);

function midiToHz(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

function createShuffledOrder(length: number, avoidFirstIndex?: number): number[] {
  const arr = Array.from({ length }, (_, i) => i);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  if (avoidFirstIndex !== undefined && arr.length > 1 && arr[0] === avoidFirstIndex) {
    const swapIdx = 1 + Math.floor(Math.random() * (arr.length - 1));
    const tmp = arr[0];
    arr[0] = arr[swapIdx];
    arr[swapIdx] = tmp;
  }
  return arr;
}

/**
 * 20-Track Shuffled War Soundtrack Player + Dynamic War Track Synthesizer.
 * Plays all 20 war tracks in continuous random Fisher-Yates order (วนไปแบบสุ่มเพลง)
 * and allows generating new custom war tracks live at any time.
 */
export class RtsMusicPlayer {
  private ctx: AudioContext | null = null;
  private musicBus: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private running = false;
  private schedulerId: number | null = null;

  private playlist: RtsTrackDefinition[] = [...WAR_SOUNDTRACK_20];
  private shuffleOrder: number[] = createShuffledOrder(WAR_SOUNDTRACK_20.length);
  private shufflePos = 0;
  private trackIndex = 0;
  private barIndex = 0;
  private stepInBar = 0;
  private nextStepTime = 0;
  private baseMusicGain = 0.28;
  private musicVolume = 0.72;
  private musicMuted = false;
  private generatedCounter = 0;
  private listeners = new Set<MusicListener>();

  constructor() {
    this.trackIndex = this.shuffleOrder[0] ?? 0;
  }

  subscribe(listener: MusicListener): () => void {
    this.listeners.add(listener);
    listener(this.getState());
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emitState(): void {
    const st = this.getState();
    this.listeners.forEach((fn) => fn(st));
  }

  getState(): MusicPlayerState {
    return {
      currentTrack: this.getCurrentTrack(),
      currentIndex: this.trackIndex,
      playlistCount: this.playlist.length,
      shufflePosition: this.shufflePos + 1,
      isRunning: this.running,
      musicMuted: this.musicMuted,
    };
  }

  isMusicMuted(): boolean {
    return this.musicMuted;
  }

  setMusicVolume(volume: number): void {
    this.musicVolume = Math.max(0, Math.min(1, volume));
    if (this.musicBus && this.ctx) {
      this.musicBus.gain.cancelScheduledValues(this.ctx.currentTime);
      this.musicBus.gain.setTargetAtTime(
        this.musicMuted ? 0.0001 : Math.max(0.0001, this.baseMusicGain * this.musicVolume),
        this.ctx.currentTime,
        0.05,
      );
    }
  }

  getMusicVolume(): number {
    return this.musicVolume;
  }

  setMusicMuted(muted: boolean): void {
    this.musicMuted = muted;
    if (this.musicBus && this.ctx) {
      this.musicBus.gain.cancelScheduledValues(this.ctx.currentTime);
      this.musicBus.gain.setTargetAtTime(
        muted ? 0.0001 : Math.max(0.0001, this.baseMusicGain * this.musicVolume),
        this.ctx.currentTime,
        0.06,
      );
    }
    this.emitState();
  }

  toggleMusicMuted(): boolean {
    this.setMusicMuted(!this.musicMuted);
    return this.musicMuted;
  }

  getTrackCount(): number {
    return this.playlist.length;
  }

  getPlaylist(): readonly RtsTrackDefinition[] {
    return this.playlist;
  }

  getCurrentTrackIndex(): number {
    return this.trackIndex;
  }

  getCurrentTrack(): RtsTrackDefinition {
    return this.playlist[this.trackIndex] ?? this.playlist[0];
  }

  getShuffleOrder(): readonly number[] {
    return this.shuffleOrder;
  }

  isRunning(): boolean {
    return this.running;
  }

  /**
   * Advances immediately to the next randomly shuffled war track (วนไปแบบสุ่มเพลง).
   */
  nextRandomTrack(): RtsTrackDefinition {
    const prevIdx = this.trackIndex;
    this.shufflePos++;
    if (this.shufflePos >= this.shuffleOrder.length) {
      this.shuffleOrder = createShuffledOrder(this.playlist.length, prevIdx);
      this.shufflePos = 0;
    }
    this.trackIndex = this.shuffleOrder[this.shufflePos] ?? 0;
    this.barIndex = 0;
    this.stepInBar = 0;
    this.emitState();
    return this.getCurrentTrack();
  }

  /**
   * Jumps directly to a specific track index while keeping future tracks shuffled.
   */
  selectTrack(index: number): RtsTrackDefinition {
    if (index < 0 || index >= this.playlist.length) {
      return this.getCurrentTrack();
    }
    this.trackIndex = index;
    const foundPos = this.shuffleOrder.indexOf(index);
    if (foundPos >= 0) {
      this.shufflePos = foundPos;
    }
    this.barIndex = 0;
    this.stepInBar = 0;
    this.emitState();
    return this.getCurrentTrack();
  }

  /**
   * Dynamically generates a brand-new unique War Soundtrack composition ("เจนเพลงสงครามใหม่"),
   * appends it to the shuffled rotation, and immediately switches playback to it.
   */
  generateNewWarTrack(preferredStyle?: WarTrackStyle): RtsTrackDefinition {
    this.generatedCounter++;
    const styles: WarTrackStyle[] = [
      'war_march',
      'heavy_artillery',
      'brass_assault',
      'armored_blitz',
      'stealth_ops',
      'epic_finale',
    ];
    const seed = Math.floor(Date.now() % 100000) + this.generatedCounter * 7919;
    const rng = mulberry32(seed);
    const style = preferredStyle ?? styles[Math.floor(rng() * styles.length)];
    const chordPool: ReadonlyArray<readonly number[]> = [
      [0, 5, 3, 4],
      [0, 1, 4, 3],
      [0, 6, 4, 5],
      [0, 3, 6, 5],
      [0, 5, 1, 4],
      [0, 4, 6, 5],
    ];
    const prefix = GENERATED_TITLE_PREFIXES_TH[Math.floor(rng() * GENERATED_TITLE_PREFIXES_TH.length)];
    const suffix = GENERATED_TITLE_SUFFIXES_EN[Math.floor(rng() * GENERATED_TITLE_SUFFIXES_EN.length)];
    const bpm = Math.round(116 + rng() * 26);
    const rootMidi = Math.round(36 + rng() * 9);
    const scaleIdx = Math.floor(rng() * WAR_SCALE_BANK.length);
    const chords = chordPool[Math.floor(rng() * chordPool.length)];

    const newIndex = this.playlist.length;
    const track = buildWarTrackDefinition(
      {
        titleTh: `${prefix} #${this.generatedCounter}`,
        subtitleEn: `AI War Gen · ${suffix}`,
        bpm,
        rootMidi,
        scaleIdx,
        style,
        bars: 20,
        chords,
        seed,
      },
      newIndex,
      true,
    );

    this.playlist.push(track);
    this.shuffleOrder = createShuffledOrder(this.playlist.length, newIndex);
    // Put the newly generated track at the current slot so it plays immediately
    const idxInShuffle = this.shuffleOrder.indexOf(newIndex);
    if (idxInShuffle >= 0) {
      this.shuffleOrder.splice(idxInShuffle, 1);
    }
    this.shuffleOrder.unshift(newIndex);
    this.shufflePos = 0;
    this.trackIndex = newIndex;
    this.barIndex = 0;
    this.stepInBar = 0;
    this.emitState();
    return track;
  }

  start(ctx: AudioContext, destination: AudioNode, sharedNoiseBuffer: AudioBuffer): void {
    this.ctx = ctx;
    this.noiseBuffer = sharedNoiseBuffer;

    if (!this.musicBus) {
      this.musicBus = ctx.createGain();
      this.musicBus.gain.setValueAtTime(0.0001, ctx.currentTime);
      this.musicBus.gain.linearRampToValueAtTime(
        this.musicMuted ? 0.0001 : Math.max(0.0001, this.baseMusicGain * this.musicVolume),
        ctx.currentTime + 0.8,
      );
      this.musicBus.connect(destination);
    }

    if (this.running) return;
    this.running = true;
    this.nextStepTime = ctx.currentTime + 0.08;
    this.emitState();

    this.schedulerId = window.setInterval(() => {
      this.scheduleAhead();
    }, 45);
  }

  stop(): void {
    this.running = false;
    if (this.schedulerId !== null) {
      window.clearInterval(this.schedulerId);
      this.schedulerId = null;
    }
    if (this.musicBus) {
      try {
        this.musicBus.disconnect();
      } catch {
        // Ignore already-disconnected bus
      }
      this.musicBus = null;
    }
    this.ctx = null;
    this.noiseBuffer = null;
    this.emitState();
  }

  private scheduleAhead(): void {
    if (!this.running || !this.ctx || !this.musicBus) return;
    if (this.ctx.state !== 'running') return;

    try {
      const lookaheadSec = 0.16;
      if (this.nextStepTime < this.ctx.currentTime - 0.3) {
        this.nextStepTime = this.ctx.currentTime + 0.05;
      }

      let safetySteps = 0;
      while (this.nextStepTime < this.ctx.currentTime + lookaheadSec && safetySteps < 16) {
        safetySteps++;
        const track = this.getCurrentTrack();
        const stepDuration = 60 / track.bpm / 4;
        this.scheduleStep(track, this.barIndex, this.stepInBar, this.nextStepTime, stepDuration);

        this.nextStepTime += stepDuration;
        this.stepInBar++;
        if (this.stepInBar >= 16) {
          this.stepInBar = 0;
          this.barIndex++;
          if (this.barIndex >= track.barsPerTrack) {
            // Seamlessly transition to next randomly shuffled war track
            this.nextRandomTrack();
          }
        }
      }
    } catch {
      // Never allow transient Web Audio scheduling hiccups to interrupt gameplay
    }
  }

  private getNoteHz(track: RtsTrackDefinition, degree: number, octaveShift: number): number {
    const len = track.scaleIntervals.length;
    const wrapped = ((degree % len) + len) % len;
    const oct = Math.floor(degree / len) + octaveShift;
    return midiToHz(track.rootMidi + track.scaleIntervals[wrapped] + oct * 12);
  }

  private scheduleStep(
    track: RtsTrackDefinition,
    bar: number,
    step: number,
    time: number,
    stepDur: number,
  ): void {
    const ctx = this.ctx;
    const bus = this.musicBus;
    if (!ctx || !bus) return;

    const isIntro = bar < 2;
    const isOutro = bar >= track.barsPerTrack - 2;
    const phraseGain = isIntro ? 0.68 + bar * 0.16 : isOutro ? 0.65 : 1.0;
    const chordRoot = track.chordRoots[bar % track.chordRoots.length];

    // 1. Epic War Brass / Dark Orchestral String Pad
    if (step === 0 && bar % 2 === 0) {
      this.triggerWarPad(ctx, bus, track, chordRoot, time, stepDur * 30, 0.105 * phraseGain);
    }

    // 2. Heavy Armored War Bass Ostinato
    const bassDeg = track.bassPattern[step];
    if (bassDeg >= 0) {
      const hz = this.getNoteHz(track, chordRoot + bassDeg, 0);
      this.triggerWarBass(ctx, bus, track.style, hz, time, stepDur * 1.4, 0.175 * phraseGain);
    }

    // 3. Urgent Battle Strings Ostinato
    if (!isIntro && !isOutro) {
      const arpDeg = track.arpPattern[step];
      if (arpDeg >= 0) {
        const arpHz = this.getNoteHz(track, chordRoot + arpDeg, 1);
        this.triggerWarStrings(ctx, bus, track.style, arpHz, time, stepDur * 0.9, 0.06 * phraseGain);
      }
    }

    // 4. Heroic War Horn / Brass Fanfare Lead
    if (bar >= 2 && bar < track.barsPerTrack - 1 && (bar % 4 !== 3 || step < 10)) {
      const leadDeg = track.leadPattern[step];
      if (leadDeg >= 0) {
        const oct = track.style === 'brass_assault' || track.style === 'epic_finale' ? 1 : 2;
        const variation = bar % 8 >= 4 && step >= 8 ? 2 : 0;
        const leadHz = this.getNoteHz(track, chordRoot + leadDeg + variation, oct);
        this.triggerWarHornLead(ctx, bus, track.style, leadHz, time, stepDur * 2.35, 0.09 * phraseGain);
      }
    }

    // 5. War Drums: Heavy Kick, Marching Snare, Timpani Booms, Hi-Hat
    if (!isOutro || step < 8) {
      if (track.kickSteps.includes(step)) {
        this.triggerWarKick(
          ctx,
          bus,
          time,
          (track.style === 'heavy_artillery' || track.style === 'war_march' ? 0.26 : 0.21) * phraseGain,
        );
      }
      if (track.timpaniSteps.includes(step)) {
        const timpHz = this.getNoteHz(track, chordRoot, 0) * 1.0;
        this.triggerTimpani(ctx, bus, timpHz, time, 0.16 * phraseGain);
      }
      if (!isIntro && track.snareSteps.includes(step)) {
        const accent = step === 4 || step === 12 ? 1.0 : 0.58;
        this.triggerMilitarySnare(
          ctx,
          bus,
          time,
          0.12 * accent * phraseGain,
          track.style === 'heavy_artillery' || track.style === 'armored_blitz',
        );
      }
      if (track.hatSteps.includes(step)) {
        this.triggerHat(ctx, bus, time, (step % 4 === 2 ? 0.045 : 0.028) * phraseGain);
      }
    }
  }

  private triggerWarPad(
    ctx: AudioContext,
    dest: AudioNode,
    track: RtsTrackDefinition,
    chordRoot: number,
    time: number,
    duration: number,
    volume: number,
  ): void {
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(track.style === 'stealth_ops' ? 780 : 1280, time);
    const padGain = ctx.createGain();
    padGain.gain.setValueAtTime(0.0001, time);
    padGain.gain.linearRampToValueAtTime(volume, time + Math.min(0.45, duration * 0.2));
    padGain.gain.setValueAtTime(volume * 0.88, time + duration * 0.72);
    padGain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    filter.connect(padGain);
    padGain.connect(dest);

    // Power-chord + minor 3rd dark orchestral swell
    const chord = [0, 2, 4, 7];
    for (let i = 0; i < chord.length; i++) {
      const osc = ctx.createOscillator();
      osc.type = i === 0 ? 'sawtooth' : i === 3 ? 'triangle' : 'sawtooth';
      osc.frequency.setValueAtTime(this.getNoteHz(track, chordRoot + chord[i], 1), time);
      osc.detune.setValueAtTime((i - 1.5) * 7, time);
      osc.connect(filter);
      osc.start(time);
      osc.stop(time + duration + 0.05);
    }
  }

  private triggerWarBass(
    ctx: AudioContext,
    dest: AudioNode,
    style: WarTrackStyle,
    hz: number,
    time: number,
    duration: number,
    volume: number,
  ): void {
    const osc = ctx.createOscillator();
    const sub = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(hz, time);
    sub.type = 'sine';
    sub.frequency.setValueAtTime(hz * 0.5, time);

    filter.type = 'lowpass';
    filter.Q.value = style === 'armored_blitz' || style === 'stealth_ops' ? 3.8 : 2.2;
    filter.frequency.setValueAtTime(style === 'heavy_artillery' ? 540 : 720, time);
    filter.frequency.exponentialRampToValueAtTime(135, time + duration);

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(volume, time + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    osc.connect(filter);
    sub.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    osc.start(time);
    sub.start(time);
    osc.stop(time + duration + 0.03);
    sub.stop(time + duration + 0.03);
  }

  private triggerWarStrings(
    ctx: AudioContext,
    dest: AudioNode,
    style: WarTrackStyle,
    hz: number,
    time: number,
    duration: number,
    volume: number,
  ): void {
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = style === 'stealth_ops' ? 'triangle' : 'sawtooth';
    osc.frequency.setValueAtTime(hz, time);

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(Math.min(3000, hz * 2.1), time);
    filter.Q.value = 1.8;

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(volume, time + 0.009);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    osc.start(time);
    osc.stop(time + duration + 0.02);
  }

  private triggerWarHornLead(
    ctx: AudioContext,
    dest: AudioNode,
    style: WarTrackStyle,
    hz: number,
    time: number,
    duration: number,
    volume: number,
  ): void {
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc1.type = 'sawtooth';
    osc2.type = style === 'armored_blitz' ? 'square' : 'sawtooth';
    osc1.frequency.setValueAtTime(hz, time);
    osc2.frequency.setValueAtTime(hz, time);
    osc2.detune.setValueAtTime(9, time);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(style === 'brass_assault' || style === 'epic_finale' ? 2150 : 1550, time);
    filter.frequency.exponentialRampToValueAtTime(480, time + duration);

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(volume, time + 0.028);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    osc1.start(time);
    osc2.start(time);
    osc1.stop(time + duration + 0.03);
    osc2.stop(time + duration + 0.03);
  }

  private triggerWarKick(ctx: AudioContext, dest: AudioNode, time: number, volume: number): void {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(142, time);
    osc.frequency.exponentialRampToValueAtTime(36, time + 0.14);

    gain.gain.setValueAtTime(volume, time);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.18);

    osc.connect(gain);
    gain.connect(dest);
    osc.start(time);
    osc.stop(time + 0.2);
  }

  private triggerTimpani(ctx: AudioContext, dest: AudioNode, hz: number, time: number, volume: number): void {
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    const clampedHz = Math.max(58, Math.min(130, hz));
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(clampedHz * 1.18, time);
    osc.frequency.exponentialRampToValueAtTime(clampedHz, time + 0.18);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(340, time);

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(volume, time + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.36);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    osc.start(time);
    osc.stop(time + 0.38);
  }

  private triggerMilitarySnare(
    ctx: AudioContext,
    dest: AudioNode,
    time: number,
    volume: number,
    metallic: boolean,
  ): void {
    if (this.noiseBuffer) {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(metallic ? 2350 : 1650, time);
      filter.Q.value = metallic ? 2.5 : 1.3;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(volume, time);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.13);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(dest);
      src.start(time);
      src.stop(time + 0.15);
    }

    const body = ctx.createOscillator();
    const bodyGain = ctx.createGain();
    body.type = 'triangle';
    body.frequency.setValueAtTime(metallic ? 280 : 195, time);
    body.frequency.exponentialRampToValueAtTime(92, time + 0.075);
    bodyGain.gain.setValueAtTime(volume * 0.58, time);
    bodyGain.gain.exponentialRampToValueAtTime(0.0001, time + 0.088);
    body.connect(bodyGain);
    bodyGain.connect(dest);
    body.start(time);
    body.stop(time + 0.095);
  }

  private triggerHat(ctx: AudioContext, dest: AudioNode, time: number, volume: number): void {
    if (!this.noiseBuffer) return;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(6800, time);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(volume, time);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.045);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    src.start(time);
    src.stop(time + 0.055);
  }
}
