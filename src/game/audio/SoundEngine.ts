import { WeaponType } from '../data/unitTemplates';
import {
  MusicPlayerState,
  RtsMusicPlayer,
  RtsTrackDefinition,
  WarTrackStyle,
} from './RtsMusicPlayer';

/**
 * Synthesized realistic tactical combat audio + 20-track shuffled war RTS soundtrack
 * powered purely by the browser Web Audio API (zero external audio file dependencies).
 *
 * Audio Engineering Pipeline:
 * - Master DynamicsCompressor + gentle soft-clip saturation bus so dense tank/laser battles
 *   stay punchy and loud without harsh digital clipping.
 * - Multi-color noise buffers (white, pink, brown) for physically believable gunfire cracks,
 *   propellant blasts, crackling flames, plasma sizzle, and deep seismic explosions.
 * - Distinct multi-layered weapon SFX for all 11 weapon classes (Kinetic, Autocannon, Laser,
 *   Plasma, Railgun, Missile, Explosive/Artillery, Ion, Quantum, EMP, Torpedo).
 * - Realistic armor impact/ricochet/laser-sear hits, progressive burning fire crackle, and
 *   multi-stage destruction explosions with delayed secondary cook-off blasts & shrapnel.
 */
export class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private saturator: WaveShaperNode | null = null;
  private whiteNoiseBuffer: AudioBuffer | null = null;
  private pinkNoiseBuffer: AudioBuffer | null = null;
  private brownNoiseBuffer: AudioBuffer | null = null;
  private musicPlayer = new RtsMusicPlayer();
  private muted = false;
  private masterVolume = 0.85;
  private sfxVolume = 0.85;
  private lastShotSound = 0;
  private lastImpactSound = 0;
  private lastExplosionSound = 0;
  private lastFireCrackleSound = 0;
  private lastHarvestSound = 0;
  private lastDepositSound = 0;
  private lastHoverSound = 0;

  isMuted(): boolean {
    return this.muted;
  }

  private applyOutputGain(): void {
    if (this.masterGain) {
      this.masterGain.gain.value = this.muted ? 0 : this.masterVolume * this.sfxVolume;
    }
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    this.applyOutputGain();
  }

  getMasterVolume(): number {
    return this.masterVolume;
  }

  setMasterVolume(volume: number): void {
    this.masterVolume = Math.max(0, Math.min(1, volume));
    this.applyOutputGain();
  }

  setSfxVolume(volume: number): void {
    this.sfxVolume = Math.max(0, Math.min(1, volume));
    this.applyOutputGain();
  }

  setMusicVolume(volume: number): void {
    this.musicPlayer.setMusicVolume(volume);
  }

  toggleMuted(): boolean {
    this.muted = !this.muted;
    if (this.masterGain) {
      this.masterGain.gain.value = this.muted ? 0 : this.masterVolume;
    }
    if (!this.muted) {
      this.unlockAndStartMusic();
      this.playSelect();
    }
    return this.muted;
  }

  /**
   * Unlocks Web Audio on first user interaction and begins seamless 20-track shuffled war soundtrack.
   */
  unlockAndStartMusic(): void {
    const ctx = this.ensureContext(true);
    if (!ctx || !this.whiteNoiseBuffer) return;
    this.musicPlayer.start(ctx, this.getOutputNode(ctx), this.whiteNoiseBuffer);
  }

  getMusicTrackCount(): number {
    return this.musicPlayer.getTrackCount();
  }

  getCurrentMusicTrack(): RtsTrackDefinition {
    return this.musicPlayer.getCurrentTrack();
  }

  getMusicPlaylist(): readonly RtsTrackDefinition[] {
    return this.musicPlayer.getPlaylist();
  }

  isMusicMuted(): boolean {
    return this.musicPlayer.isMusicMuted();
  }

  setMusicMuted(muted: boolean): void {
    this.musicPlayer.setMusicMuted(muted);
  }

  toggleMusicMuted(): boolean {
    const next = this.musicPlayer.toggleMusicMuted();
    if (!next) {
      this.unlockAndStartMusic();
    }
    return next;
  }

  nextRandomMusicTrack(): RtsTrackDefinition {
    this.unlockAndStartMusic();
    if (this.musicPlayer.isMusicMuted()) {
      this.musicPlayer.setMusicMuted(false);
    }
    return this.musicPlayer.nextRandomTrack();
  }

  selectMusicTrack(index: number): RtsTrackDefinition {
    this.unlockAndStartMusic();
    if (this.musicPlayer.isMusicMuted()) {
      this.musicPlayer.setMusicMuted(false);
    }
    return this.musicPlayer.selectTrack(index);
  }

  generateNewWarMusicTrack(style?: WarTrackStyle): RtsTrackDefinition {
    this.unlockAndStartMusic();
    if (this.musicPlayer.isMusicMuted()) {
      this.musicPlayer.setMusicMuted(false);
    }
    return this.musicPlayer.generateNewWarTrack(style);
  }

  subscribeMusic(listener: (state: MusicPlayerState) => void): () => void {
    return this.musicPlayer.subscribe(listener);
  }

  dispose(): void {
    this.musicPlayer.stop();
    try {
      this.saturator?.disconnect();
      this.compressor?.disconnect();
      this.masterGain?.disconnect();
    } catch {
      // Ignore disconnect errors on shutdown
    }
    this.saturator = null;
    this.compressor = null;
    this.masterGain = null;
    this.whiteNoiseBuffer = null;
    this.pinkNoiseBuffer = null;
    this.brownNoiseBuffer = null;
    if (this.ctx) {
      const ctxToClose = this.ctx;
      this.ctx = null;
      if (ctxToClose.state !== 'closed') {
        void ctxToClose.close().catch(() => {});
      }
    }
  }

  private ensureContext(allowWhenMuted = false): AudioContext | null {
    if (
      (!allowWhenMuted && (this.muted || this.masterVolume <= 0.001)) ||
      typeof window === 'undefined'
    ) {
      return null;
    }
    try {
      if (this.ctx && this.ctx.state === 'closed') {
        this.ctx = null;
        this.masterGain = null;
        this.compressor = null;
        this.saturator = null;
        this.whiteNoiseBuffer = null;
        this.pinkNoiseBuffer = null;
        this.brownNoiseBuffer = null;
      }
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();

        // Master output chain: [SFX/Music] -> DynamicsCompressor -> MasterGain -> Destination
        this.compressor = this.ctx.createDynamicsCompressor();
        this.compressor.threshold.value = -14;
        this.compressor.knee.value = 18;
        this.compressor.ratio.value = 6;
        this.compressor.attack.value = 0.004;
        this.compressor.release.value = 0.16;

        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.muted ? 0 : this.masterVolume;

        this.compressor.connect(this.masterGain);
        this.masterGain.connect(this.ctx.destination);

        // Warm analog-style soft-clip saturator bus for heavy gunfire & explosions
        this.saturator = this.ctx.createWaveShaper();
        this.saturator.curve = this.createSoftClipCurve(2.8);
        this.saturator.oversample = '2x';
        this.saturator.connect(this.compressor);

        this.whiteNoiseBuffer = this.createWhiteNoiseBuffer(this.ctx);
        this.pinkNoiseBuffer = this.createPinkNoiseBuffer(this.ctx);
        this.brownNoiseBuffer = this.createBrownNoiseBuffer(this.ctx);
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume().catch(() => {});
      }
      if (this.whiteNoiseBuffer && !this.musicPlayer.isRunning()) {
        this.musicPlayer.start(this.ctx, this.getOutputNode(this.ctx), this.whiteNoiseBuffer);
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  private createSoftClipCurve(drive: number): Float32Array<ArrayBuffer> {
    const samples = 1024;
    const curve = new Float32Array(new ArrayBuffer(samples * 4));
    for (let i = 0; i < samples; i++) {
      const x = (i * 2) / samples - 1;
      curve[i] = Math.tanh(x * drive);
    }
    return curve;
  }

  private createWhiteNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * 2.0);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  private createPinkNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * 2.0);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0,
      b1 = 0,
      b2 = 0,
      b3 = 0,
      b4 = 0,
      b5 = 0,
      b6 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.969 * b2 + white * 0.153852;
      b3 = 0.8665 * b3 + white * 0.3104856;
      b4 = 0.55 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.016898;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.14;
      b6 = white * 0.115926;
    }
    return buffer;
  }

  private createBrownNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * 2.0);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.03 * white) / 1.03;
      data[i] = Math.max(-1, Math.min(1, lastOut * 3.8));
    }
    return buffer;
  }

  private getOutputNode(ctx: AudioContext): AudioNode {
    return this.compressor ?? this.masterGain ?? ctx.destination;
  }

  private getCombatBus(ctx: AudioContext): AudioNode {
    return this.saturator ?? this.compressor ?? this.masterGain ?? ctx.destination;
  }

  private playFilteredNoise(
    ctx: AudioContext,
    start: number,
    duration: number,
    filterType: BiquadFilterType,
    startFreq: number,
    endFreq: number,
    peakGain: number,
    q = 1.0,
    color: 'white' | 'pink' | 'brown' = 'white',
    useCombatBus = false,
  ): void {
    const buf =
      color === 'brown'
        ? this.brownNoiseBuffer ?? this.whiteNoiseBuffer
        : color === 'pink'
          ? this.pinkNoiseBuffer ?? this.whiteNoiseBuffer
          : this.whiteNoiseBuffer;
    if (!buf) return;

    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.Q.value = q;
    filter.frequency.setValueAtTime(Math.max(25, startFreq), start);
    filter.frequency.exponentialRampToValueAtTime(Math.max(25, endFreq), start + duration);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(peakGain, start + Math.min(0.009, duration * 0.14));
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(useCombatBus ? this.getCombatBus(ctx) : this.getOutputNode(ctx));
    const maxOffset = Math.max(0.05, buf.duration - duration - 0.08);
    src.start(start, Math.random() * maxOffset, duration + 0.03);
    src.stop(start + duration + 0.04);
  }

  private playPunchOsc(
    ctx: AudioContext,
    start: number,
    duration: number,
    type: OscillatorType,
    startFreq: number,
    endFreq: number,
    peakGain: number,
    useCombatBus = true,
  ): void {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(20, startFreq), start);
    osc.frequency.exponentialRampToValueAtTime(Math.max(18, endFreq), start + duration);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(peakGain, start + Math.min(0.006, duration * 0.12));
    gain.gain.exponentialRampToValueAtTime(0.0008, start + duration);
    osc.connect(gain);
    gain.connect(useCombatBus ? this.getCombatBus(ctx) : this.getOutputNode(ctx));
    osc.start(start);
    osc.stop(start + duration + 0.02);
  }

  playSelect(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(780, now + 0.055);
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    osc.connect(gain);
    gain.connect(this.getOutputNode(ctx));
    osc.start(now);
    osc.stop(now + 0.075);
  }

  playMoveOrder(queued = false): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = queued ? [440, 587.33, 880] : [420, 660];
    notes.forEach((freq, idx) => {
      const start = now + idx * 0.042;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.06, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.08);
      osc.connect(gain);
      gain.connect(this.getOutputNode(ctx));
      osc.start(start);
      osc.stop(start + 0.085);
    });
  }

  playAttackOrder(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [540, 410, 320];
    notes.forEach((freq, idx) => {
      const start = now + idx * 0.042;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.05, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.075);
      osc.connect(gain);
      gain.connect(this.getOutputNode(ctx));
      osc.start(start);
      osc.stop(start + 0.08);
    });
  }

  /**
   * Physically layered realistic firing acoustics for all 11 weapon classes:
   * guns, rotary autocannons, high-energy lasers, plasma, railguns, missiles, artillery, etc.
   */
  playWeaponFire(weaponType: WeaponType): void {
    const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (nowMs - this.lastShotSound < 42) return;
    this.lastShotSound = nowMs;

    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const out = this.getCombatBus(ctx);
    const jitter = 0.92 + Math.random() * 0.16;

    if (weaponType === WeaponType.Laser) {
      // Realistic high-energy tactical laser: capacitor snap + FM harmonic beam discharge + ozone sear
      this.playFilteredNoise(ctx, now, 0.032, 'highpass', 4200, 1800, 0.12, 1.4, 'white', true);

      const carrier = ctx.createOscillator();
      const mod = ctx.createOscillator();
      const modGain = ctx.createGain();
      const beamFilter = ctx.createBiquadFilter();
      const beamGain = ctx.createGain();

      carrier.type = 'sawtooth';
      carrier.frequency.setValueAtTime(2250 * jitter, now);
      carrier.frequency.exponentialRampToValueAtTime(340 * jitter, now + 0.16);

      mod.type = 'sine';
      mod.frequency.setValueAtTime(165 * jitter, now);
      mod.frequency.exponentialRampToValueAtTime(52, now + 0.16);
      modGain.gain.setValueAtTime(540, now);
      modGain.gain.exponentialRampToValueAtTime(40, now + 0.16);

      beamFilter.type = 'bandpass';
      beamFilter.Q.value = 2.4;
      beamFilter.frequency.setValueAtTime(3100 * jitter, now);
      beamFilter.frequency.exponentialRampToValueAtTime(580, now + 0.17);

      beamGain.gain.setValueAtTime(0.001, now);
      beamGain.gain.linearRampToValueAtTime(0.14, now + 0.007);
      beamGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

      mod.connect(modGain);
      modGain.connect(carrier.frequency);
      carrier.connect(beamFilter);
      beamFilter.connect(beamGain);
      beamGain.connect(out);

      carrier.start(now);
      mod.start(now);
      carrier.stop(now + 0.19);
      mod.stop(now + 0.19);

      // Secondary crisp harmonic shimmer + sizzling air ionization tail
      this.playPunchOsc(ctx, now, 0.12, 'triangle', 1480 * jitter, 290 * jitter, 0.075, true);
      this.playFilteredNoise(ctx, now + 0.015, 0.14, 'bandpass', 4800, 1600, 0.065, 3.0, 'white', false);
    } else if (weaponType === WeaponType.Plasma) {
      // Superheated magnetic plasma bolt: deep chamber thump + resonant sweep + electric plasma sizzle
      this.playPunchOsc(ctx, now, 0.19, 'sine', 240 * jitter, 46, 0.16, true);
      this.playPunchOsc(ctx, now, 0.15, 'sawtooth', 890 * jitter, 140 * jitter, 0.095, true);
      this.playFilteredNoise(ctx, now, 0.16, 'bandpass', 3200, 620, 0.11, 2.2, 'pink', true);
      this.playFilteredNoise(ctx, now + 0.03, 0.14, 'highpass', 3800, 1400, 0.055, 1.4, 'white', false);
    } else if (weaponType === WeaponType.Railgun) {
      // Hypersonic electromagnetic railgun: coil whine + supersonic whip crack + heavy seismic kick
      this.playPunchOsc(ctx, now, 0.24, 'triangle', 260 * jitter, 34, 0.22, true);
      this.playPunchOsc(ctx, now, 0.11, 'sawtooth', 2600 * jitter, 320, 0.09, true);
      // Supersonic muzzle shock crack
      this.playFilteredNoise(ctx, now, 0.055, 'highpass', 2200, 850, 0.2, 0.9, 'white', true);
      this.playFilteredNoise(ctx, now + 0.012, 0.22, 'lowpass', 1400, 180, 0.14, 1.1, 'brown', true);
    } else if (weaponType === WeaponType.Autocannon) {
      // Realistic rapid-fire 3-round rotary autocannon burst: sharp gunpowder crack + bolt thump + brass ping
      [0, 0.052, 0.104].forEach((offset, idx) => {
        const t = now + offset;
        const j = jitter * (0.96 + idx * 0.03);
        // Gunpowder transient snap
        this.playFilteredNoise(ctx, t, 0.048, 'bandpass', 2600 * j, 720, 0.15, 1.1, 'white', true);
        // Mechanical breech thump
        this.playPunchOsc(ctx, t, 0.055, 'triangle', 290 * j, 62, 0.13, true);
        // Crisp metallic bolt/shell casing ping
        this.playPunchOsc(ctx, t + 0.008, 0.032, 'square', 1850 * j, 1120 * j, 0.028, false);
      });
    } else if (weaponType === WeaponType.Explosive) {
      // Heavy tank cannon / siege artillery: massive low-end breech blast + shockwave crack + propellant echo
      this.playPunchOsc(ctx, now, 0.28, 'sine', 175 * jitter, 28, 0.24, true);
      this.playPunchOsc(ctx, now, 0.12, 'triangle', 320 * jitter, 58, 0.14, true);
      this.playFilteredNoise(ctx, now, 0.065, 'bandpass', 1900, 420, 0.19, 0.9, 'white', true);
      this.playFilteredNoise(ctx, now + 0.015, 0.34, 'lowpass', 920, 115, 0.18, 0.85, 'brown', true);
    } else if (weaponType === WeaponType.Missile) {
      // Rocket tube pop + roaring solid-fuel ignition whoosh + turbulent exhaust tail
      this.playPunchOsc(ctx, now, 0.07, 'sine', 210 * jitter, 78, 0.13, true);
      this.playFilteredNoise(ctx, now, 0.32, 'bandpass', 580, 3100, 0.14, 1.3, 'pink', true);
      this.playFilteredNoise(ctx, now + 0.03, 0.28, 'lowpass', 1100, 260, 0.11, 0.9, 'brown', true);
      this.playPunchOsc(ctx, now + 0.02, 0.22, 'sawtooth', 145 * jitter, 290 * jitter, 0.06, false);
    } else if (weaponType === WeaponType.EMP) {
      // High-voltage EMP capacitor arc + warbling electromagnetic pulse
      this.playFilteredNoise(ctx, now, 0.08, 'highpass', 3400, 1400, 0.11, 1.8, 'white', true);
      const osc = ctx.createOscillator();
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(980 * jitter, now);
      osc.frequency.exponentialRampToValueAtTime(115, now + 0.26);
      lfo.frequency.setValueAtTime(46, now);
      lfoGain.gain.value = 180;
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.27);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      lfo.start(now);
      osc.stop(now + 0.28);
      lfo.stop(now + 0.28);
    } else if (weaponType === WeaponType.Quantum) {
      // Shimmering quantum beam + deep gravity bass drop
      this.playPunchOsc(ctx, now, 0.26, 'triangle', 560 * jitter, 58, 0.15, true);
      this.playPunchOsc(ctx, now, 0.22, 'sine', 1920 * jitter, 620, 0.085, false);
      this.playFilteredNoise(ctx, now, 0.18, 'bandpass', 3600, 1100, 0.08, 3.2, 'pink', false);
    } else if (weaponType === WeaponType.Torpedo) {
      // Pneumatic hydro-launch blast + deep sonar resonance
      this.playFilteredNoise(ctx, now, 0.25, 'lowpass', 1050, 210, 0.15, 1.3, 'brown', true);
      this.playPunchOsc(ctx, now, 0.22, 'sine', 640 * jitter, 175, 0.095, false);
    } else if (weaponType === WeaponType.Ion) {
      // Heavy orbital/ion beam discharge: deep plasma rumble + crackling high-voltage arc
      this.playPunchOsc(ctx, now, 0.25, 'sawtooth', 820 * jitter, 92, 0.14, true);
      this.playPunchOsc(ctx, now, 0.22, 'sine', 220 * jitter, 42, 0.16, true);
      this.playFilteredNoise(ctx, now, 0.2, 'bandpass', 3400, 860, 0.11, 2.5, 'white', true);
    } else {
      // Kinetic firearm / tank main gun: crisp supersonic crack + chamber punch + echo tail
      this.playFilteredNoise(ctx, now, 0.052, 'highpass', 1800 * jitter, 580, 0.16, 1.0, 'white', true);
      this.playPunchOsc(ctx, now, 0.11, 'triangle', 260 * jitter, 52, 0.16, true);
      this.playFilteredNoise(ctx, now + 0.012, 0.14, 'lowpass', 1200, 240, 0.11, 0.9, 'pink', true);
    }
  }

  /**
   * Realistic target impact sound: metallic armor ricochet, laser burn sear, or armor penetration clang.
   */
  playImpactHit(weaponType: WeaponType): void {
    const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (nowMs - this.lastImpactSound < 68) return;
    this.lastImpactSound = nowMs;

    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const jitter = 0.9 + Math.random() * 0.22;

    if (
      weaponType === WeaponType.Laser ||
      weaponType === WeaponType.Ion ||
      weaponType === WeaponType.Plasma ||
      weaponType === WeaponType.Quantum
    ) {
      // Searing metal burn + electric plasma hiss
      this.playFilteredNoise(ctx, now, 0.11, 'bandpass', 3800 * jitter, 1100, 0.075, 2.4, 'white', false);
      this.playPunchOsc(ctx, now, 0.075, 'sawtooth', 720 * jitter, 180, 0.045, true);
    } else if (weaponType === WeaponType.Explosive || weaponType === WeaponType.Missile) {
      // Concussive shell impact thud + shrapnel ping
      this.playPunchOsc(ctx, now, 0.16, 'sine', 150 * jitter, 34, 0.14, true);
      this.playFilteredNoise(ctx, now, 0.18, 'lowpass', 1350, 190, 0.12, 0.9, 'brown', true);
    } else {
      // Metallic armor clang / ballistic ricochet
      this.playFilteredNoise(ctx, now, 0.06, 'bandpass', 2800 * jitter, 980, 0.08, 1.8, 'white', true);
      this.playPunchOsc(ctx, now, 0.07, 'triangle', 980 * jitter, 340 * jitter, 0.055, false);
    }
  }

  /**
   * Crackling burning fire sound for heavily damaged units & structures (intensity 0.1..1.0).
   */
  playFireCrackle(intensity: number): void {
    const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const minGap = intensity > 0.7 ? 240 : 420;
    if (nowMs - this.lastFireCrackleSound < minGap) return;
    this.lastFireCrackleSound = nowMs;

    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const level = Math.max(0.15, Math.min(1, intensity));

    // Low roaring flame rumble
    this.playFilteredNoise(
      ctx,
      now,
      0.22 + level * 0.18,
      'bandpass',
      380 + level * 220,
      190,
      0.035 + level * 0.055,
      1.2,
      'brown',
      false,
    );
    // Sharp burning ember pops / crackles
    const pops = level > 0.65 ? 3 : 2;
    for (let i = 0; i < pops; i++) {
      const t = now + i * (0.045 + Math.random() * 0.055);
      this.playFilteredNoise(
        ctx,
        t,
        0.022 + Math.random() * 0.018,
        'highpass',
        3400 + Math.random() * 2200,
        1800,
        0.025 + level * 0.045,
        2.0,
        'white',
        false,
      );
    }
  }

  /**
   * Cinematic multi-stage destruction & explosion audio:
   * 1. Instant supersonic blast transient snap
   * 2. Deep seismic sub-bass shockwave boom
   * 3. Rolling brown/pink noise fireball roar
   * 4. Delayed secondary ammunition cook-off / fuel detonation
   * 5. High-frequency tearing metal shrapnel & collapsing debris
   */
  playExplosion(size: 'small' | 'medium' | 'large' | 'building' | 'ion'): void {
    const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const minGap = size === 'ion' || size === 'building' ? 35 : 62;
    if (nowMs - this.lastExplosionSound < minGap) return;
    this.lastExplosionSound = nowMs;

    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const jitter = 0.92 + Math.random() * 0.16;

    const dur =
      size === 'ion'
        ? 1.25
        : size === 'building'
          ? 1.05
          : size === 'large'
            ? 0.78
            : size === 'medium'
              ? 0.52
              : 0.3;

    const power =
      size === 'ion'
        ? 1.0
        : size === 'building'
          ? 0.94
          : size === 'large'
            ? 0.78
            : size === 'medium'
              ? 0.58
              : 0.4;

    // 1. Instant white-hot blast snap transient
    this.playFilteredNoise(ctx, now, 0.055, 'highpass', 1600, 480, 0.16 * power, 0.9, 'white', true);

    // 2. Seismic sub-bass shockwave boom
    this.playPunchOsc(
      ctx,
      now,
      dur * 0.92,
      size === 'ion' ? 'sawtooth' : 'sine',
      (size === 'ion' ? 240 : size === 'building' ? 128 : 155) * jitter,
      20,
      0.26 * power,
      true,
    );

    // 3. Rolling low-end fireball roar (brown noise + pink mid-blast)
    this.playFilteredNoise(
      ctx,
      now,
      dur,
      'lowpass',
      (size === 'small' ? 1400 : 2100) * jitter,
      78,
      0.25 * power,
      0.75,
      'brown',
      true,
    );
    this.playFilteredNoise(
      ctx,
      now + 0.015,
      dur * 0.72,
      'bandpass',
      1150 * jitter,
      210,
      0.16 * power,
      0.9,
      'pink',
      true,
    );

    // 4. Metallic shrapnel & burning sparks scatter
    if (size !== 'small') {
      this.playFilteredNoise(ctx, now + 0.025, 0.22, 'highpass', 2600, 950, 0.11 * power, 1.3, 'white', false);
    }

    // 5. Secondary delayed fuel/ammo cook-off blast for large units, buildings, & orbital ion strikes
    if (size === 'large' || size === 'building' || size === 'ion') {
      const secDelay = size === 'building' ? 0.19 : 0.12;
      this.playPunchOsc(ctx, now + secDelay, 0.44, 'triangle', 112 * jitter, 24, 0.17 * power, true);
      this.playFilteredNoise(
        ctx,
        now + secDelay,
        0.52,
        'lowpass',
        1250,
        90,
        0.18 * power,
        0.95,
        'brown',
        true,
      );
    }

    if (size === 'building' || size === 'ion') {
      // Tertiary steel structural collapse & roaring fire rumble
      const thirdDelay = 0.38;
      this.playFilteredNoise(ctx, now + thirdDelay, 0.56, 'lowpass', 820, 75, 0.15 * power, 1.1, 'brown', true);
      this.playFilteredNoise(ctx, now + thirdDelay + 0.04, 0.28, 'bandpass', 2400, 650, 0.08 * power, 1.6, 'white', false);
    }
  }

  /**
   * Mineral extraction SFX: crystalline harmonic sparkle + laser mining drill hum.
   */
  playHarvestTick(): void {
    const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (nowMs - this.lastHarvestSound < 420) return;
    this.lastHarvestSound = nowMs;

    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const out = this.getOutputNode(ctx);

    const freqs = [1174.66, 1567.98];
    const baseFreq = freqs[Math.floor(Math.random() * freqs.length)] * (0.97 + Math.random() * 0.06);
    const crystal = ctx.createOscillator();
    const crystalGain = ctx.createGain();
    crystal.type = 'sine';
    crystal.frequency.setValueAtTime(baseFreq, now);
    crystal.frequency.exponentialRampToValueAtTime(baseFreq * 1.12, now + 0.14);
    crystalGain.gain.setValueAtTime(0.036, now);
    crystalGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.18);
    crystal.connect(crystalGain);
    crystalGain.connect(out);
    crystal.start(now);
    crystal.stop(now + 0.19);

    const drill = ctx.createOscillator();
    const drillGain = ctx.createGain();
    drill.type = 'triangle';
    drill.frequency.setValueAtTime(195, now);
    drill.frequency.linearRampToValueAtTime(235, now + 0.14);
    drillGain.gain.setValueAtTime(0.025, now);
    drillGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.16);
    drill.connect(drillGain);
    drillGain.connect(out);
    drill.start(now);
    drill.stop(now + 0.17);
  }

  /**
   * Refinery crystal unload & credit payout SFX.
   */
  playCrystalDeposit(): void {
    const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (nowMs - this.lastDepositSound < 550) return;
    this.lastDepositSound = nowMs;

    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const out = this.getOutputNode(ctx);

    [587.33, 739.99, 880, 1174.66].forEach((freq, idx) => {
      const start = now + idx * 0.048;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx === 3 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.052, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.16);
      osc.connect(gain);
      gain.connect(out);
      osc.start(start);
      osc.stop(start + 0.17);
    });
  }

  playBuildingPlaced(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(260, now);
    osc.frequency.exponentialRampToValueAtTime(380, now + 0.09);
    gain.gain.setValueAtTime(0.065, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    osc.connect(gain);
    gain.connect(this.getOutputNode(ctx));
    osc.start(now);
    osc.stop(now + 0.12);
  }

  playReadyChime(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, idx) => {
      const start = now + idx * 0.055;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.05, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.11);
      osc.connect(gain);
      gain.connect(this.getOutputNode(ctx));
      osc.start(start);
      osc.stop(start + 0.12);
    });
  }

  playInvalid(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(175, now);
    osc.frequency.linearRampToValueAtTime(125, now + 0.12);
    gain.gain.setValueAtTime(0.055, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    osc.connect(gain);
    gain.connect(this.getOutputNode(ctx));
    osc.start(now);
    osc.stop(now + 0.14);
  }

  playStop(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(210, now + 0.08);
    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(gain);
    gain.connect(this.getOutputNode(ctx));
    osc.start(now);
    osc.stop(now + 0.095);
  }

  playGroupChime(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(640, now);
    osc.frequency.setValueAtTime(920, now + 0.04);
    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    osc.connect(gain);
    gain.connect(this.getOutputNode(ctx));
    osc.start(now);
    osc.stop(now + 0.11);
  }

  playWeatherAlert(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [330, 440, 392].forEach((freq, idx) => {
      const start = now + idx * 0.09;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.04, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.16);
      osc.connect(gain);
      gain.connect(this.getOutputNode(ctx));
      osc.start(start);
      osc.stop(start + 0.17);
    });
  }

  playLightningThunder(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    this.playFilteredNoise(ctx, now, 0.25, 'highpass', 2200, 620, 0.14, 1.0, 'white', true);
    this.playPunchOsc(ctx, now, 0.32, 'sawtooth', 760, 42, 0.11, true);
    this.playFilteredNoise(ctx, now + 0.06, 0.82, 'lowpass', 480, 75, 0.16, 0.8, 'brown', true);
  }

  playPromotionFanfare(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
      const start = now + idx * 0.065;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx === 3 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.065, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + (idx === 3 ? 0.34 : 0.16));
      osc.connect(gain);
      gain.connect(this.getOutputNode(ctx));
      osc.start(start);
      osc.stop(start + (idx === 3 ? 0.36 : 0.18));
    });
  }

  playRepairStart(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [480, 740].forEach((freq, idx) => {
      const start = now + idx * 0.055;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, start);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.18, start + 0.06);
      gain.gain.setValueAtTime(0.05, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.08);
      osc.connect(gain);
      gain.connect(this.getOutputNode(ctx));
      osc.start(start);
      osc.stop(start + 0.09);
    });
  }

  playRepairComplete(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [587.33, 880].forEach((freq, idx) => {
      const start = now + idx * 0.07;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.055, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.22);
      osc.connect(gain);
      gain.connect(this.getOutputNode(ctx));
      osc.start(start);
      osc.stop(start + 0.24);
    });
  }

  /** Subtle futuristic holographic hover tick (throttled so sweeping over menus stays silky). */
  playUiHover(): void {
    const nowMs = performance.now();
    if (nowMs - this.lastHoverSound < 55) return;
    this.lastHoverSound = nowMs;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1180, now);
    osc.frequency.exponentialRampToValueAtTime(1520, now + 0.028);
    gain.gain.setValueAtTime(0.018, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.032);
    osc.connect(gain);
    gain.connect(this.getOutputNode(ctx));
    osc.start(now);
    osc.stop(now + 0.036);
  }

  /** Crisp metallic tab switch chirp for HUD categories and command decks. */
  playUiTab(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [680, 1020].forEach((freq, idx) => {
      const start = now + idx * 0.028;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.032, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.055);
      osc.connect(gain);
      gain.connect(this.getOutputNode(ctx));
      osc.start(start);
      osc.stop(start + 0.06);
    });
  }

  /** Smooth ascending sci-fi panel engage sound when opening Tech Tree / Lobby / Armory modals. */
  playUiModalOpen(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [420, 640, 960].forEach((freq, idx) => {
      const start = now + idx * 0.036;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.06, start + 0.09);
      gain.gain.setValueAtTime(0.034, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.11);
      osc.connect(gain);
      gain.connect(this.getOutputNode(ctx));
      osc.start(start);
      osc.stop(start + 0.12);
    });
  }

  /** Clean descending retract chime when dismissing modals. */
  playUiModalClose(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [760, 480].forEach((freq, idx) => {
      const start = now + idx * 0.032;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.028, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.075);
      osc.connect(gain);
      gain.connect(this.getOutputNode(ctx));
      osc.start(start);
      osc.stop(start + 0.08);
    });
  }

  /** Tactical HUD notification chime (distinct from warning alarm). */
  playAlertChime(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [880, 1318.5].forEach((freq, idx) => {
      const start = now + idx * 0.055;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.038, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.14);
      osc.connect(gain);
      gain.connect(this.getOutputNode(ctx));
      osc.start(start);
      osc.stop(start + 0.15);
    });
  }
}
