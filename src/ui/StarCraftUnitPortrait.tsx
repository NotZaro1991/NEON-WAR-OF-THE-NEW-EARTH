import React, { useEffect, useRef, useState } from 'react';
import { Radio, Scan, UserSquare2 } from 'lucide-react';
import { RtsVoiceCategory, thaiRtsVoiceEngine } from '../game/audio/ThaiRtsVoiceEngine';
import { BUILDING_TEMPLATES, BuildingTypeId } from '../game/data/buildingTemplates';
import { PortraitMotionDNA, UnitProfileData } from '../game/data/unitProfiles';
import { UnitClassId } from '../game/data/unitTemplates';
import { StudioLightingPreset } from '../game/three/UnitPortraitStudio3D';
import { AnimatedBuildingVisual } from './AnimatedBuildingVisual';
import { AnimatedUnitAction3D, UnitActionAnimMode } from './AnimatedUnitAction3D';
import { NeonIconCanvas, NeonIconKey } from './NeonIconCanvas';

export type PortraitCameraView = 'pilot' | 'unit3d';

interface StarCraftUnitPortraitProps {
  profile: UnitProfileData;
  iconKey: NeonIconKey;
  primaryHex: string;
  /** 0..1 health ratio; < 0.45 triggers StarCraft battle-damage static & red cockpit alarm */
  hpRatio?: number;
  /** Live tactical action state for StarCraft II comm monitor & 3D animation */
  actionMode?: UnitActionAnimMode;
  /** Incremented or changed whenever unit receives a new order or combat event to trigger talking burst */
  speechTriggerKey?: string | number;
  /** Optional explicit quote to speak immediately */
  forcedQuote?: string | null;
  /** Compact mode for bottom HUD vs large mode for Unit Profile Modal */
  size?: 'hud' | 'large';
  /** Allow switching between Pilot Comm-Link and 3D Unit Holo-Cam */
  defaultView?: PortraitCameraView;
  studioPreset?: StudioLightingPreset;
  studioSeed?: number;
  onPortraitSpeak?: (category?: RtsVoiceCategory, line?: string) => void;
}

interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
}

/**
 * Draws a distinct cockpit frame + cybernetic HUD visor + telemetry geometry tailored to each unit's
 * unique Motion DNA so NO two units share an identical portrait appearance.
 */
function drawUniqueCockpitAndVisor(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  elapsed: number,
  dna: PortraitMotionDNA,
  color: string,
  codeBadge: string,
  damaged: boolean,
) {
  const strokeCol = damaged ? 'rgba(255, 66, 90, 0.72)' : `${color}85`;
  const accentCol = damaged ? '#FF425A' : dna.secondaryGlowHex;

  ctx.save();

  // 1. Unique Cockpit Frame Architecture per HUD Overlay Archetype
  ctx.strokeStyle = `${accentCol}48`;
  ctx.lineWidth = 1.6;
  if (dna.hudOverlay === 'flight_horizon') {
    // Fighter jet canopy struts angled from top corners
    ctx.beginPath();
    ctx.moveTo(0, h * 0.24);
    ctx.lineTo(w * 0.22, 0);
    ctx.moveTo(w, h * 0.24);
    ctx.lineTo(w * 0.78, 0);
    ctx.stroke();
  } else if (dna.hudOverlay === 'sonar_rings') {
    // Naval bridge / submarine porthole arc
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.48, Math.min(w, h) * 0.44, 0, Math.PI * 2);
    ctx.stroke();
  } else if (dna.hudOverlay === 'heavy_brackets' || dna.hudOverlay === 'artillery_arc') {
    // Heavy armored tank hatch corner ribs
    ctx.fillStyle = 'rgba(6, 14, 26, 0.52)';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(w * 0.16, 0);
    ctx.lineTo(0, h * 0.16);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(w, 0);
    ctx.lineTo(w * 0.84, 0);
    ctx.lineTo(w, h * 0.16);
    ctx.closePath();
    ctx.fill();
  } else if (dna.hudOverlay === 'stealth_trioptic') {
    // Angular stealth prism framing
    ctx.beginPath();
    ctx.moveTo(10, h * 0.18);
    ctx.lineTo(w * 0.3, 8);
    ctx.lineTo(w * 0.7, 8);
    ctx.lineTo(w - 10, h * 0.18);
    ctx.stroke();
  }

  // 2. Unit-specific Animated Tactical HUD Visor Overlay
  switch (dna.hudOverlay) {
    case 'crosshair_lock': {
      const cx = w * 0.5 + Math.sin(elapsed * 0.9) * 8;
      const cy = h * 0.42 + Math.cos(elapsed * 0.7) * 5;
      const r = Math.min(w, h) * 0.16;
      ctx.strokeStyle = strokeCol;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(cx, cy, r, elapsed * 0.8, elapsed * 0.8 + Math.PI * 1.4);
      ctx.stroke();
      ctx.strokeStyle = accentCol;
      ctx.beginPath();
      ctx.moveTo(cx - r - 6, cy);
      ctx.lineTo(cx - r + 4, cy);
      ctx.moveTo(cx + r - 4, cy);
      ctx.lineTo(cx + r + 6, cy);
      ctx.stroke();
      break;
    }

    case 'hex_matrix': {
      const cx = w * 0.16;
      const cy = h * 0.52;
      const r = Math.min(w, h) * 0.11;
      ctx.strokeStyle = strokeCol;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const ang = (Math.PI / 3) * i + elapsed * 0.35;
        const px = cx + Math.cos(ang) * r;
        const py = cy + Math.sin(ang) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
      break;
    }

    case 'sonar_rings': {
      const cx = w * 0.5;
      const cy = h * 0.48;
      const pulse = (elapsed * 0.55) % 1;
      ctx.strokeStyle = `${accentCol}${Math.round((1 - pulse) * 155)
        .toString(16)
        .padStart(2, '0')}`;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.arc(cx, cy, 10 + pulse * Math.min(w, h) * 0.42, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }

    case 'stealth_trioptic': {
      const ox = w * 0.8;
      const oy = h * 0.54;
      ctx.strokeStyle = accentCol;
      ctx.lineWidth = 1.2;
      const pulse = 0.5 + 0.5 * Math.sin(elapsed * 4.2);
      [
        [ox, oy - 9],
        [ox - 8, oy + 6],
        [ox + 8, oy + 6],
      ].forEach(([px, py]) => {
        ctx.beginPath();
        ctx.arc(px, py, 2.5 + pulse * 1.4, 0, Math.PI * 2);
        ctx.stroke();
      });
      break;
    }

    case 'quantum_orbit': {
      const cx = w * 0.5;
      const cy = h * 0.44;
      ctx.strokeStyle = strokeCol;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.ellipse(cx, cy, w * 0.34, h * 0.12, elapsed * 0.5, 0, Math.PI * 2);
      ctx.stroke();
      const orbX = cx + Math.cos(elapsed * 2.1) * w * 0.34;
      const orbY = cy + Math.sin(elapsed * 2.1) * h * 0.12;
      ctx.fillStyle = accentCol;
      ctx.beginPath();
      ctx.arc(orbX, orbY, 2.5, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'artillery_arc': {
      ctx.strokeStyle = strokeCol;
      ctx.lineWidth = 1.2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(12, h * 0.72);
      ctx.quadraticCurveTo(w * 0.5, h * 0.12 + Math.sin(elapsed * 1.6) * 8, w - 12, h * 0.65);
      ctx.stroke();
      ctx.setLineDash([]);
      break;
    }

    case 'flight_horizon': {
      const tilt = Math.sin(elapsed * 1.4) * 0.16;
      const cy = h * 0.48;
      ctx.save();
      ctx.translate(w * 0.5, cy);
      ctx.rotate(tilt);
      ctx.strokeStyle = strokeCol;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-w * 0.36, 0);
      ctx.lineTo(-w * 0.14, 0);
      ctx.moveTo(w * 0.14, 0);
      ctx.lineTo(w * 0.36, 0);
      ctx.stroke();
      ctx.restore();
      break;
    }

    case 'heavy_brackets': {
      const inset = 14 + Math.sin(elapsed * 2.0) * 2;
      ctx.strokeStyle = strokeCol;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(inset, h * 0.35);
      ctx.lineTo(inset, h * 0.65);
      ctx.moveTo(w - inset, h * 0.35);
      ctx.lineTo(w - inset, h * 0.65);
      ctx.stroke();
      break;
    }
  }

  // 3. Stamped Unit Code Watermark on Left HUD Edge
  if (codeBadge) {
    ctx.font = '700 10px Rajdhani, sans-serif';
    ctx.fillStyle = `${accentCol}b8`;
    ctx.fillText(codeBadge, 8, h * 0.38);
  }

  ctx.restore();
}

/**
 * Authentic StarCraft II Live Animated Comm-Link Portrait Monitor with 100% Unique Visual & Motion DNA per Unit.
 * Combines unique cockpit framing, unique cybernetic visor HUD, unique live 3D unit inset hologram,
 * mathematically unique head kinematics, ambient cockpit particles, equalizer bands, and Thai radio quotes.
 */
export const StarCraftUnitPortrait: React.FC<StarCraftUnitPortraitProps> = ({
  profile,
  iconKey,
  primaryHex,
  hpRatio = 1,
  actionMode = 'idle',
  speechTriggerKey,
  forcedQuote,
  size = 'hud',
  defaultView = 'pilot',
  studioPreset,
  studioSeed,
  onPortraitSpeak,
}) => {
  const isBuildingKey = iconKey in BUILDING_TEMPLATES;
  const [viewMode, setViewMode] = useState<PortraitCameraView>(defaultView);
  const [isTalking, setIsTalking] = useState(false);
  const [activeQuote, setActiveQuote] = useState<string>('');
  const [voiceCategoryIdx, setVoiceCategoryIdx] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const talkingRef = useRef(false);
  const damagedRef = useRef(false);
  const actionModeRef = useRef<UnitActionAnimMode>(actionMode);
  const accentRef = useRef(primaryHex);
  const codeBadgeRef = useRef(profile.codeBadge);
  const viewModeRef = useRef<PortraitCameraView>(viewMode);
  const dnaRef = useRef<PortraitMotionDNA>(profile.motionDna);
  const talkTimeoutRef = useRef<number | null>(null);

  const isDamaged = hpRatio < 0.45 || actionMode === 'damaged';
  const effectiveActionMode: UnitActionAnimMode = isDamaged ? 'damaged' : actionMode;
  talkingRef.current = isTalking;
  damagedRef.current = isDamaged;
  actionModeRef.current = effectiveActionMode;
  accentRef.current = profile.accentHex || primaryHex;
  codeBadgeRef.current = profile.codeBadge;
  viewModeRef.current = viewMode;
  dnaRef.current = profile.motionDna;

  const resolvedPortraitSrc = profile.pilotPortraitSrc;

  const triggerTalkBurst = (quoteText: string, durationMs = 2700) => {
    setActiveQuote(quoteText);
    setIsTalking(true);
    if (talkTimeoutRef.current !== null) {
      window.clearTimeout(talkTimeoutRef.current);
    }
    talkTimeoutRef.current = window.setTimeout(() => {
      setIsTalking(false);
    }, durationMs);
  };

  useEffect(() => {
    const line = isDamaged ? profile.voiceLines.underFire : profile.voiceLines.ready;
    setVoiceCategoryIdx(0);
    triggerTalkBurst(line, 2300);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile.id]);

  useEffect(() => {
    if (forcedQuote) {
      triggerTalkBurst(forcedQuote, 3100);
    }
  }, [forcedQuote, speechTriggerKey]);

  useEffect(() => {
    return () => {
      if (talkTimeoutRef.current !== null) {
        window.clearTimeout(talkTimeoutRef.current);
      }
    };
  }, []);

  // 60fps Unique Motion DNA Head Kinematics + Unique Cockpit Visor + Particles + Equalizer
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = size === 'large' ? 320 : 200;
    const h = size === 'large' ? 300 : 168;
    canvas.width = w;
    canvas.height = h;

    const sparks: SparkParticle[] = [];
    let rafId = 0;
    let lastMs = performance.now();
    let elapsed = 0;

    const draw = (nowMs: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (nowMs - lastMs) / 1000));
      lastMs = nowMs;
      elapsed += dt;

      const dna = dnaRef.current;
      const accent = accentRef.current;
      const talking = talkingRef.current;
      const damaged = damagedRef.current;

      // 0. Drive real-time mathematically unique StarCraft head-turn / breathing / talking transform
      if (imgRef.current && viewModeRef.current === 'pilot') {
        const t = elapsed + Math.abs(dna.phaseOffsetSec);
        const idleFreq = (Math.PI * 2) / Math.max(2.5, dna.idleDurationSec);
        const talkFreq = (Math.PI * 2) / Math.max(0.35, dna.talkDurationSec);

        const lookYaw =
          Math.sin(t * idleFreq) * dna.yawDeg +
          Math.sin(t * idleFreq * 1.73) * (dna.yawDeg * 0.35);
        const talkNod = talking ? Math.sin(t * talkFreq) * (dna.pitchDeg * 1.45) : 0;
        const lookPitch = Math.cos(t * idleFreq * 0.85) * dna.pitchDeg + talkNod;
        const tx = Math.sin(t * idleFreq * 0.92) * dna.panX;
        const ty =
          Math.sin(t * idleFreq * 1.45) * dna.panY -
          (talking ? Math.abs(Math.sin(t * talkFreq)) * 2.2 : 0);
        const talkZoom = talking ? 0.032 + 0.014 * Math.abs(Math.sin(t * talkFreq)) : 0;
        const sc = dna.baseScale + talkZoom + Math.sin(t * idleFreq * 1.2) * 0.014;
        const sx = dna.mirrorX ? -sc : sc;

        imgRef.current.style.transform = `perspective(480px) translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${sx.toFixed(3)}, ${sc.toFixed(3)}) rotateY(${lookYaw.toFixed(2)}deg) rotateX(${lookPitch.toFixed(2)}deg)`;
      }

      ctx.clearRect(0, 0, w, h);

      // 1. Animated cockpit ambient light flare uniquely tinted by unit secondary glow
      const sweepX = w * (0.5 + Math.sin(elapsed * (0.65 + Math.abs(dna.radarSpeed) * 0.15)) * 0.44);
      const flare = ctx.createRadialGradient(sweepX, h * 0.24, 4, sweepX, h * 0.24, w * 0.56);
      flare.addColorStop(0, damaged ? 'rgba(255, 66, 90, 0.24)' : `${dna.secondaryGlowHex}28`);
      flare.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = flare;
      ctx.fillRect(0, 0, w, h);

      // 2. Unit-specific Cockpit Frame & Visor HUD Overlay
      drawUniqueCockpitAndVisor(ctx, w, h, elapsed, dna, accent, codeBadgeRef.current, damaged);

      // 2b. Live Combat Attack / Defend Shield Visual Mood Overlay
      if (!damaged && actionModeRef.current === 'attack') {
        const pulse = 0.08 + 0.16 * Math.abs(Math.sin(elapsed * 9.5));
        ctx.fillStyle = `rgba(255, 98, 36, ${pulse})`;
        ctx.fillRect(0, 0, w, h);
      } else if (!damaged && actionModeRef.current === 'defend') {
        const shieldPulse = 0.1 + 0.12 * Math.sin(elapsed * 4.5);
        ctx.strokeStyle = `rgba(0, 240, 255, ${0.45 + shieldPulse})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(w * 0.5, h * 0.48, Math.min(w, h) * 0.43, 0, Math.PI * 2);
        ctx.stroke();
      }

      // 3. Battle-damage strobe & CRT static OR unique ambient particles
      if (damaged) {
        const strobe = 0.08 + 0.14 * Math.abs(Math.sin(elapsed * 7.5));
        ctx.fillStyle = `rgba(255, 42, 74, ${strobe})`;
        ctx.fillRect(0, 0, w, h);

        if (Math.random() < 0.24) {
          const tearY = Math.random() * h;
          const tearH = 2 + Math.random() * 5;
          ctx.fillStyle = 'rgba(255, 255, 255, 0.24)';
          ctx.fillRect(0, tearY, w, tearH);
          ctx.fillStyle = 'rgba(255, 66, 90, 0.35)';
          ctx.fillRect(0, tearY + 1, w, 1.5);
        }

        if (Math.random() < 0.26 && sparks.length < 18) {
          sparks.push({
            x: Math.random() * w,
            y: Math.random() * h * 0.45,
            vx: (Math.random() - 0.5) * 70,
            vy: 35 + Math.random() * 65,
            life: 0,
            maxLife: 0.45 + Math.random() * 0.4,
            size: 1.4 + Math.random() * 1.8,
          });
        }
      } else if (Math.random() < 0.11 && sparks.length < 12) {
        const ps = dna.particleStyle;
        if (ps === 'furnace_sparks') {
          sparks.push({
            x: Math.random() * w,
            y: h * 0.92,
            vx: (Math.random() - 0.5) * 28,
            vy: -28 - Math.random() * 34,
            life: 0,
            maxLife: 0.9 + Math.random() * 0.7,
            size: 1.5 + Math.random() * 1.4,
          });
        } else if (ps === 'data_rain') {
          sparks.push({
            x: Math.random() * w,
            y: 4,
            vx: 0,
            vy: 38 + Math.random() * 44,
            life: 0,
            maxLife: 0.8 + Math.random() * 0.7,
            size: 1.3,
          });
        } else if (ps === 'emp_arcs') {
          sparks.push({
            x: Math.random() * w,
            y: Math.random() * h * 0.75,
            vx: (Math.random() - 0.5) * 65,
            vy: (Math.random() - 0.5) * 35,
            life: 0,
            maxLife: 0.35 + Math.random() * 0.3,
            size: 1.6,
          });
        } else {
          sparks.push({
            x: Math.random() * w,
            y: h * 0.88,
            vx: (Math.random() - 0.5) * 16,
            vy: -14 - Math.random() * 20,
            life: 0,
            maxLife: 1.3 + Math.random() * 1.1,
            size: ps === 'sonar_bubbles' ? 2.1 : 1.3 + Math.random() * 1.1,
          });
        }
      }

      for (let i = sparks.length - 1; i >= 0; i--) {
        const p = sparks[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          sparks.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        const alpha = 1 - p.life / p.maxLife;
        const pColor = damaged
          ? `rgba(255, 194, 71, ${alpha * 0.92})`
          : dna.particleStyle === 'furnace_sparks'
            ? `rgba(255, 148, 56, ${alpha * 0.85})`
            : `${dna.secondaryGlowHex}${Math.round(alpha * 175)
                .toString(16)
                .padStart(2, '0')}`;

        ctx.fillStyle = pColor;
        if (dna.particleStyle === 'data_rain' && !damaged) {
          ctx.fillRect(p.x, p.y, 1.5, 7);
        } else if (dna.particleStyle === 'sonar_bubbles' && !damaged) {
          ctx.strokeStyle = pColor;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 4. Mini rotating tactical radar arc in top-right corner
      const rx = w - (size === 'large' ? 26 : 18);
      const ry = size === 'large' ? 28 : 20;
      const rr = size === 'large' ? 14 : 9;
      ctx.save();
      ctx.strokeStyle = damaged ? 'rgba(255,66,90,0.55)' : `${accent}66`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(rx, ry, rr, 0, Math.PI * 2);
      ctx.stroke();
      const ang = elapsed * dna.radarSpeed;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx + Math.cos(ang) * rr, ry + Math.sin(ang) * rr);
      ctx.strokeStyle = damaged ? '#FF425A' : dna.secondaryGlowHex;
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.restore();

      // 5. StarCraft Voice Transmission Audio Waveform Equalizer
      const bars = size === 'large' ? Math.min(15, dna.eqBands + 2) : Math.min(12, dna.eqBands);
      const barW = size === 'large' ? 3.2 : 2.3;
      const barGap = size === 'large' ? 2.2 : 1.8;
      const totalEqW = bars * (barW + barGap);
      const eqStartX = w - totalEqW - 8;
      const eqBaseY = h - (size === 'large' ? 38 : 25);

      for (let i = 0; i < bars; i++) {
        const wave = talking
          ? 0.24 +
            0.76 *
              Math.abs(
                Math.sin(elapsed * (13 + (dna.eqBands % 5)) + i * 1.15) *
                  Math.cos(elapsed * 8.2 + i * 0.65),
              )
          : 0.1 + 0.15 * Math.abs(Math.sin(elapsed * 2.4 + i * 0.75 + dna.phaseOffsetSec));
        const maxBarH = size === 'large' ? 24 : 14;
        const bh = Math.max(2, wave * maxBarH);
        ctx.fillStyle = damaged ? '#FF425A' : talking ? dna.secondaryGlowHex : `${accent}88`;
        ctx.fillRect(eqStartX + i * (barW + barGap), eqBaseY - bh, barW, bh);
      }

      if (viewModeRef.current === 'unit3d') {
        const cx = w * 0.5;
        const cy = h * 0.48;
        const rad = Math.min(w, h) * 0.34;
        ctx.save();
        ctx.strokeStyle = `${dna.secondaryGlowHex}66`;
        ctx.lineWidth = 1;
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.arc(cx, cy, rad, elapsed * 0.45, elapsed * 0.45 + Math.PI * 1.65);
        ctx.stroke();
        ctx.restore();
      }

      if (talking && Math.random() < 0.08) {
        const gy = Math.random() * h;
        ctx.fillStyle = `${dna.secondaryGlowHex}28`;
        ctx.fillRect(0, gy, w, 1.5);
      }

      rafId = window.requestAnimationFrame(draw);
    };

    rafId = window.requestAnimationFrame(draw);
    return () => window.cancelAnimationFrame(rafId);
  }, [size]);

  const handleClickPortrait = () => {
    const script = profile.voiceScript7;
    const nextIdx = (voiceCategoryIdx + 1) % Math.max(1, script.length);
    setVoiceCategoryIdx(nextIdx);
    const entry = script[nextIdx] ?? {
      category: 'select' as RtsVoiceCategory,
      labelTh: 'ตอบรับคำสั่ง',
      line: profile.voiceLines.ready,
    };
    triggerTalkBurst(entry.line, 2900);
    thaiRtsVoiceEngine.speakUnitBattleVoice({
      line: entry.line,
      factionId: profile.factionId,
      category: entry.category,
      unitId: profile.id,
      speakerNameTh: profile.pilotNameTh,
      force: true,
    });
    onPortraitSpeak?.(entry.category, entry.line);
  };

  return (
    <div
      onClick={handleClickPortrait}
      title={`คลิกเพื่อสื่อสารและฟังเสียงพูดภาษาไทย · ${profile.pilotNameTh}`}
      className={`nw-portrait-scanlines group relative flex h-full w-full cursor-pointer flex-col overflow-hidden bg-[#060f1c] ${
        isDamaged ? 'nw-sc-damaged' : ''
      }`}
    >
      {/* Animated Character / 3D Unit Stage */}
      <div className="relative h-full w-full overflow-hidden">
        {isBuildingKey && profile.id.startsWith('building_') ? (
          viewMode === 'pilot' ? (
            <AnimatedBuildingVisual
              buildingId={iconKey as BuildingTypeId}
              variant="portrait"
              className="h-full w-full"
            />
          ) : (
            <img
              ref={imgRef}
              key={`${profile.id}-${resolvedPortraitSrc.slice(-16)}`}
              src={resolvedPortraitSrc}
              alt={profile.pilotNameTh}
              referrerPolicy="no-referrer"
              draggable={false}
              style={{
                objectPosition: `50% ${profile.motionDna.focalYPercent}%`,
                willChange: 'transform',
              }}
              className="h-full w-full object-cover select-none"
            />
          )
        ) : viewMode === 'pilot' ? (
          <img
            ref={imgRef}
            key={`${profile.id}-${resolvedPortraitSrc.slice(-16)}`}
            src={resolvedPortraitSrc}
            alt={profile.pilotNameTh}
            referrerPolicy="no-referrer"
            draggable={false}
            style={{
              objectPosition: `50% ${profile.motionDna.focalYPercent}%`,
              willChange: 'transform',
            }}
            className="h-full w-full object-cover select-none"
          />
        ) : isBuildingKey ? (
          <AnimatedBuildingVisual
            buildingId={iconKey as BuildingTypeId}
            variant="portrait"
            className="h-full w-full"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-[#071120]">
            <AnimatedUnitAction3D
              unitClassId={iconKey as UnitClassId}
              primaryHex={primaryHex}
              actionMode={effectiveActionMode}
              className="h-full w-full"
            />
          </div>
        )}

        {/* Unique Mini Live 3D Unit Picture-in-Picture Badge (visible in Pilot mode so every single unit is 100% distinct!) */}
        {viewMode === 'pilot' && !isBuildingKey && (
          <div
            className={`pointer-events-none absolute right-1.5 z-10 overflow-hidden rounded-xs border bg-[#060f1c]/90 shadow-md ${
              size === 'large' ? 'bottom-12 h-14 w-14' : 'bottom-8 h-11 w-11'
            }`}
            style={{ borderColor: `${profile.motionDna.secondaryGlowHex}99` }}
          >
            <NeonIconCanvas
              iconKey={iconKey}
              primaryHex={primaryHex}
              studioPreset={studioPreset}
              studioSeed={studioSeed}
              alt={profile.titleTh}
              className="h-full w-full object-cover"
            />
          </div>
        )}

        {/* Holographic Vertical Scan Beam with unique scan cadence */}
        <div
          className="nw-sc-scan-beam pointer-events-none absolute inset-x-0 top-0 h-8"
          style={{
            animationDuration: `${profile.motionDna.scanDurationSec}s`,
            background: isDamaged
              ? 'linear-gradient(180deg, transparent, rgba(255,66,90,0.22), transparent)'
              : `linear-gradient(180deg, transparent, ${profile.motionDna.secondaryGlowHex}2e, transparent)`,
          }}
        />

        {/* Real-time 60fps Canvas Cockpit HUD, Unique Visor Geometry, Particles, Radar & Waveform */}
        <canvas
          ref={canvasRef}
          className="pointer-events-none absolute inset-0 h-full w-full"
        />

        {/* Vignette Frame */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            boxShadow: isDamaged
              ? 'inset 0 0 22px rgba(255,66,90,0.55)'
              : 'inset 0 0 18px rgba(4,12,24,0.82)',
          }}
        />

        {/* Holographic Corner Brackets */}
        <div
          className="pointer-events-none absolute top-1.5 left-1.5 h-3 w-3 border-t-2 border-l-2"
          style={{ borderColor: `${profile.motionDna.secondaryGlowHex}cc` }}
        />
        <div
          className="pointer-events-none absolute top-1.5 right-1.5 h-3 w-3 border-t-2 border-r-2"
          style={{ borderColor: `${profile.motionDna.secondaryGlowHex}cc` }}
        />
        <div
          className="pointer-events-none absolute bottom-1.5 left-1.5 h-3 w-3 border-b-2 border-l-2"
          style={{ borderColor: `${profile.motionDna.secondaryGlowHex}cc` }}
        />
        <div
          className="pointer-events-none absolute right-1.5 bottom-1.5 h-3 w-3 border-r-2 border-b-2"
          style={{ borderColor: `${profile.motionDna.secondaryGlowHex}cc` }}
        />

        {/* Top-Left Live Transmission Status + Unique Motion DNA Badge */}
        <div className="pointer-events-none absolute top-1.5 left-2 flex items-center gap-1.5 rounded-xs bg-[#060f1c]/88 px-2 py-0.5 font-display text-xs font-bold tracking-wider">
          <span
            className={
              isDamaged
                ? 'text-[#FF425A]'
                : effectiveActionMode === 'attack'
                  ? 'text-[#FF7A2F]'
                  : effectiveActionMode === 'defend'
                    ? 'text-[#43E68B]'
                    : 'text-[#00F0FF]'
            }
          >
            {isDamaged
              ? 'ฉุกเฉิน'
              : effectiveActionMode === 'attack'
                ? 'โจมตี'
                : effectiveActionMode === 'defend'
                  ? 'ป้องกัน'
                  : isTalking
                    ? 'กำลังพูด'
                    : 'สด'}
          </span>
          <span className="text-[11px] text-slate-300">{profile.codeBadge}</span>
        </div>

        {/* Mode Toggle Button (นักบิน / 3D เคลื่อนไหว / อาคาร) */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setViewMode((prev) => (prev === 'pilot' ? 'unit3d' : 'pilot'));
          }}
          title={
            isBuildingKey && profile.id.startsWith('building_')
              ? viewMode === 'pilot'
                ? 'สลับเป็นกล้องสื่อสารเจ้าหน้าที่ฐาน'
                : 'สลับกลับเป็นภาพจริงสิ่งก่อสร้างเคลื่อนไหว'
              : viewMode === 'pilot'
                ? 'สลับเป็นภาพเคลื่อนไหวยูนิต 3D สด'
                : 'สลับเป็นจอสื่อสารนักบินสไตล์ StarCraft II'
          }
          className="absolute bottom-8 left-1.5 z-10 flex cursor-pointer items-center gap-1 rounded-xs border border-[#35BFFF]/45 bg-[#08121F]/92 px-2 py-0.5 font-display text-xs font-bold text-[#00F0FF] hover:border-[#00F0FF] hover:bg-[#132438]"
        >
          {isBuildingKey && profile.id.startsWith('building_') ? (
            viewMode === 'pilot' ? (
              <>
                <UserSquare2 className="h-3.5 w-3.5" />
                เจ้าหน้าที่
              </>
            ) : (
              <>
                <Scan className="h-3.5 w-3.5" />
                อาคาร
              </>
            )
          ) : viewMode === 'pilot' ? (
            <>
              <Scan className="h-3.5 w-3.5" />
              {isBuildingKey ? 'อาคาร' : '3D สด'}
            </>
          ) : (
            <>
              <UserSquare2 className="h-3.5 w-3.5" />
              นักบิน
            </>
          )}
        </button>

        {/* Bottom StarCraft Radio Subtitle Ticker */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center gap-1.5 border-t border-[#35BFFF]/25 bg-[#060f1c]/94 px-2 py-1">
          <Radio
            className={`h-3.5 w-3.5 shrink-0 ${
              isDamaged ? 'text-[#FF425A]' : isTalking ? 'text-[#00F0FF]' : 'text-slate-400'
            }`}
          />
          <span
            className={`truncate font-sans ${
              size === 'large' ? 'text-sm' : 'text-xs'
            } ${isDamaged ? 'text-[#FF9aa8]' : isTalking ? 'text-[#E6F0FB]' : 'text-slate-300'}`}
          >
            {activeQuote || profile.commChannel}
          </span>
        </div>
      </div>
    </div>
  );
};
