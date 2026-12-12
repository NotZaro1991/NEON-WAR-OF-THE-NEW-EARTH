import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { FactionPresentationTheme } from '../../game/data/unitPresentationSystem';
import { UNIT_TEMPLATES, UnitClassId } from '../../game/data/unitTemplates';
import { createUnitModel } from '../../game/three/ProceduralModels';
import { animateUltraUnitRig } from '../../game/three/UltraUnitRigSystem';
import { UnitActionAnimMode } from '../AnimatedUnitAction3D';

export type CameraAnglePreset = 'hero' | 'portrait' | 'tactical' | 'rear';

interface CameraPresetConfig {
  yaw: number;
  pitch: number;
  distance: number;
  targetY: number;
  label: string;
}

export const CAMERA_PRESETS: Record<CameraAnglePreset, CameraPresetConfig> = {
  hero: { yaw: 0.68, pitch: 0.34, distance: 3.35, targetY: 0.42, label: 'มุมฮีโร่ 3/4' },
  portrait: { yaw: 0.24, pitch: 0.16, distance: 2.28, targetY: 0.62, label: 'พอร์ตเทรต 3D' },
  tactical: { yaw: 0.78, pitch: 0.88, distance: 3.9, targetY: 0.3, label: 'มุมสูงยุทธวิธี' },
  rear: { yaw: Math.PI + 0.52, pitch: 0.3, distance: 3.4, targetY: 0.44, label: 'มุมด้านหลัง' },
};

interface UnitPresentationStage3DProps {
  unitClassId: UnitClassId;
  theme: FactionPresentationTheme;
  actionMode: UnitActionAnimMode;
  cameraPreset: CameraAnglePreset;
  autoRotate: boolean;
  /** Pauses WebGL rendering when inactive to guarantee zero idle GPU overhead */
  paused?: boolean;
  interactive?: boolean;
  className?: string;
}

const _sizeVec = new THREE.Vector3();
const _centerVec = new THREE.Vector3();
const _lookTarget = new THREE.Vector3();

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 6, 64, 64, 62);
    grad.addColorStop(0, 'rgba(0,0,0,0.72)');
    grad.addColorStop(0.55, 'rgba(0,0,0,0.34)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createHologramCompassTexture(accentHex: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 512, 512);
    ctx.translate(256, 256);

    ctx.strokeStyle = accentHex;
    ctx.globalAlpha = 0.65;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, 232, 0, Math.PI * 2);
    ctx.stroke();

    ctx.globalAlpha = 0.3;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, 184, 0, Math.PI * 2);
    ctx.stroke();

    // Precision degree ticks around the 360 turntable ring
    for (let deg = 0; deg < 360; deg += 5) {
      const rad = (deg * Math.PI) / 180;
      const major = deg % 30 === 0;
      const r0 = major ? 212 : 222;
      const r1 = 232;
      ctx.globalAlpha = major ? 0.85 : 0.35;
      ctx.lineWidth = major ? 2.4 : 1.1;
      ctx.beginPath();
      ctx.moveTo(Math.cos(rad) * r0, Math.sin(rad) * r0);
      ctx.lineTo(Math.cos(rad) * r1, Math.sin(rad) * r1);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Cinematic 360-degree Three.js Unit Character Presentation Stage.
 * Features RoomEnvironment PBR reflections, faction-calibrated 3-point lighting,
 * smooth exponential camera damping, pointer orbit/zoom, combat animation rig,
 * and automatic IntersectionObserver / visibility pause for zero idle GPU cost.
 */
export const UnitPresentationStage3D: React.FC<UnitPresentationStage3DProps> = ({
  unitClassId,
  theme,
  actionMode,
  cameraPreset,
  autoRotate,
  paused = false,
  interactive = true,
  className = 'h-full w-full',
}) => {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [contextLost, setContextLost] = useState(false);
  const [isVisible, setIsVisible] = useState(true);

  const actionModeRef = useRef<UnitActionAnimMode>(actionMode);
  actionModeRef.current = actionMode;

  const autoRotateRef = useRef<boolean>(autoRotate);
  autoRotateRef.current = autoRotate;

  const pausedRef = useRef<boolean>(paused || !isVisible);
  pausedRef.current = paused || !isVisible;

  const orbitRef = useRef({
    yaw: CAMERA_PRESETS[cameraPreset].yaw,
    pitch: CAMERA_PRESETS[cameraPreset].pitch,
    distance: CAMERA_PRESETS[cameraPreset].distance,
    targetY: CAMERA_PRESETS[cameraPreset].targetY,
    dragging: false,
    lastX: 0,
    lastY: 0,
  });

  // Smoothly retarget camera whenever preset changes
  useEffect(() => {
    const preset = CAMERA_PRESETS[cameraPreset];
    orbitRef.current.yaw = preset.yaw;
    orbitRef.current.pitch = preset.pitch;
    orbitRef.current.distance = preset.distance;
    orbitRef.current.targetY = preset.targetY;
  }, [cameraPreset]);

  // Pause rendering automatically when off-screen or tab hidden
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const onVisChange = () => {
      setIsVisible(document.visibilityState === 'visible');
    };
    document.addEventListener('visibilitychange', onVisChange);

    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (entry) setIsVisible(entry.isIntersecting && document.visibilityState === 'visible');
        },
        { threshold: 0.05 },
      );
      observer.observe(host);
    }

    return () => {
      document.removeEventListener('visibilitychange', onVisChange);
      observer?.disconnect();
    };
  }, []);

  // Build and run dedicated Three.js stage per inspected unit & faction theme
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    setContextLost(false);

    const width = Math.max(180, host.clientWidth || 360);
    const height = Math.max(160, host.clientHeight || 300);
    const isSoftwareGl = detectSoftwareWebGL();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setContextLost(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onContextRestored = () => {
      setContextLost(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    host.innerHTML = '';
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 1.15;

    const camera = new THREE.PerspectiveCamera(32, width / height, 0.1, 50);

    // 3-Point Faction-Calibrated Studio Lighting Rig
    const hemi = new THREE.HemisphereLight(0xcbe4ff, 0x090e18, 0.85);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(theme.keyLightHex, 2.35);
    keyLight.position.set(3.8, 5.8, 3.6);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.left = -2.4;
      keyLight.shadow.camera.right = 2.4;
      keyLight.shadow.camera.top = 2.4;
      keyLight.shadow.camera.bottom = -2.4;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(theme.rimLightHex, 4.2, 12);
    rimLight.position.set(-2.8, 2.2, -2.5);
    scene.add(rimLight);

    const fillAccentLight = new THREE.PointLight(theme.holoRingHex, 1.8, 9);
    fillAccentLight.position.set(2.4, 0.9, -1.9);
    scene.add(fillAccentLight);

    const actionLight = new THREE.PointLight(0xff6b2b, 0, 8);
    actionLight.position.set(0.15, 0.95, 1.75);
    scene.add(actionLight);

    // Dark Metallic Holographic Presentation Pedestal
    const pedestalGroup = new THREE.Group();
    const outerPlinth = new THREE.Mesh(
      new THREE.CylinderGeometry(1.36, 1.48, 0.1, 48),
      new THREE.MeshStandardMaterial({
        color: 0x0c111b,
        metalness: 0.84,
        roughness: 0.28,
      }),
    );
    outerPlinth.position.y = -0.06;
    outerPlinth.receiveShadow = !isSoftwareGl;
    pedestalGroup.add(outerPlinth);

    const innerDeck = new THREE.Mesh(
      new THREE.CylinderGeometry(1.06, 1.12, 0.04, 40),
      new THREE.MeshStandardMaterial({
        color: 0x141d2c,
        metalness: 0.72,
        roughness: 0.42,
      }),
    );
    innerDeck.position.y = -0.005;
    innerDeck.receiveShadow = !isSoftwareGl;
    pedestalGroup.add(innerDeck);

    // Contact shadow plane grounded on pedestal top
    const shadowTex = createContactShadowTexture();
    const contactShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(1.9, 1.9),
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.62,
      }),
    );
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.y = 0.018;
    pedestalGroup.add(contactShadow);

    // Rotating 360-degree Holographic Compass Ring
    const compassTex = createHologramCompassTexture(theme.emissiveHex);
    compassTex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    const compassPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(2.68, 2.68),
      new THREE.MeshBasicMaterial({
        map: compassTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.85,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      }),
    );
    compassPlane.rotation.x = -Math.PI / 2;
    compassPlane.position.y = 0.024;
    pedestalGroup.add(compassPlane);

    const outerHoloRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.36, 0.015, 8, 64),
      new THREE.MeshBasicMaterial({ color: theme.holoRingHex, transparent: true, opacity: 0.9 }),
    );
    outerHoloRing.rotation.x = Math.PI / 2;
    outerHoloRing.position.y = 0.01;
    pedestalGroup.add(outerHoloRing);
    scene.add(pedestalGroup);

    // Instantiate Composite Procedural 3D Unit Model
    const tpl = UNIT_TEMPLATES[unitClassId];
    const teamColorNum = parseInt(theme.emissiveHex.replace('#', ''), 16) || 0x38bdf8;
    const unitRoot = new THREE.Group();
    const model = createUnitModel(unitClassId, teamColorNum, undefined, tpl?.factionOnly ?? theme.factionId);
    model.traverse((obj) => {
      if (obj instanceof THREE.Mesh && !isSoftwareGl) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
    });

    const box = new THREE.Box3().setFromObject(model);
    box.getSize(_sizeVec);
    box.getCenter(_centerVec);
    const maxDim = Math.max(0.45, _sizeVec.x, _sizeVec.y, _sizeVec.z);
    const normScale = 1.62 / maxDim;
    model.scale.setScalar(normScale);
    model.position.set(
      -_centerVec.x * normScale,
      -box.min.y * normScale + (tpl?.isAircraft ? 0.34 : 0.025),
      -_centerVec.z * normScale,
    );
    unitRoot.add(model);
    scene.add(unitRoot);

    // Combat VFX Layers: Attack Muzzle/Beam & Defend Shield Dome
    const muzzleFlash = new THREE.Mesh(
      new THREE.SphereGeometry(0.17, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0 }),
    );
    muzzleFlash.position.set(0, 0.58, 0.96);
    unitRoot.add(muzzleFlash);

    const weaponBeam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.028, 0.052, 2.2, 10),
      new THREE.MeshBasicMaterial({ color: theme.holoRingHex, transparent: true, opacity: 0 }),
    );
    weaponBeam.rotation.x = Math.PI / 2;
    weaponBeam.position.set(0, 0.58, 1.9);
    unitRoot.add(weaponBeam);

    const shieldMat = new THREE.MeshBasicMaterial({
      color: theme.holoRingHex,
      wireframe: true,
      transparent: true,
      opacity: 0,
    });
    const shieldDome = new THREE.Mesh(new THREE.IcosahedronGeometry(1.12, 1), shieldMat);
    shieldDome.position.y = 0.52;
    scene.add(shieldDome);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const resizeObserver = new ResizeObserver(() => {
      if (!host) return;
      const w = Math.max(140, host.clientWidth);
      const h = Math.max(120, host.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    });
    resizeObserver.observe(host);

    let smoothYaw = orbitRef.current.yaw;
    let smoothPitch = orbitRef.current.pitch;
    let smoothDist = orbitRef.current.distance;
    let smoothTargetY = orbitRef.current.targetY;

    let disposed = false;
    let frameId = 0;
    let timerId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            timerId = window.setTimeout(poll, 6);
          } else {
            if (sync) gl.deleteSync(sync);
            timerId = window.setTimeout(cb, 80);
          }
        };
        timerId = window.setTimeout(poll, 6);
      } else {
        timerId = window.setTimeout(cb, 85);
      }
    }

    const tick = () => {
      if (disposed) return;

      // Zero GPU work when inactive, off-screen, or tab hidden
      if (pausedRef.current || document.hidden) {
        lastTime = performance.now();
        timerId = window.setTimeout(tick, 220);
        return;
      }

      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      elapsed += dt;

      const orb = orbitRef.current;
      const mode = actionModeRef.current;

      if (autoRotateRef.current && !orb.dragging) {
        orb.yaw += dt * (mode === 'attack' ? 0.12 : 0.42);
      }

      // Exponentially damped camera choreography
      smoothYaw = THREE.MathUtils.damp(smoothYaw, orb.yaw, 9, dt);
      smoothPitch = THREE.MathUtils.damp(smoothPitch, orb.pitch, 9, dt);
      smoothDist = THREE.MathUtils.damp(smoothDist, orb.distance, 9, dt);
      smoothTargetY = THREE.MathUtils.damp(smoothTargetY, orb.targetY, 9, dt);

      const cosP = Math.cos(smoothPitch);
      camera.position.set(
        Math.sin(smoothYaw) * cosP * smoothDist,
        smoothTargetY + Math.sin(smoothPitch) * smoothDist,
        Math.cos(smoothYaw) * cosP * smoothDist,
      );
      _lookTarget.set(0, smoothTargetY, 0);
      camera.lookAt(_lookTarget);

      // Subtle holographic turntable rotation
      compassPlane.rotation.z = elapsed * 0.28;
      outerHoloRing.rotation.z = -elapsed * 0.5;

      const hoverAmp = tpl?.isAircraft ? 0.08 : tpl?.isHover ? 0.045 : 0.012;
      const hoverY = Math.sin(elapsed * 2.5) * hoverAmp;

      const spinPart = model.userData.spinPart as THREE.Object3D | undefined;
      if (spinPart) {
        spinPart.rotation.y += dt * (mode === 'attack' ? 5.0 : 2.0);
      }
      const turret = model.userData.turret as THREE.Object3D | undefined;

      let activeRecoil = 0;
      if (mode === 'attack') {
        const cycle = (elapsed * 2.5) % 1;
        const firing = cycle < 0.24;
        activeRecoil = firing ? Math.sin((cycle / 0.24) * Math.PI) * 0.14 : 0;
        unitRoot.position.set(0, hoverY, -activeRecoil);
        if (turret) turret.rotation.y = Math.sin(elapsed * 3.0) * 0.14;
        (muzzleFlash.material as THREE.MeshBasicMaterial).opacity = firing ? 0.92 : 0;
        muzzleFlash.scale.setScalar(firing ? 0.9 + Math.sin(elapsed * 42) * 0.25 : 0.01);
        (weaponBeam.material as THREE.MeshBasicMaterial).opacity = firing ? 0.84 : 0;
        actionLight.color.setHex(0xff7a2f);
        actionLight.intensity = firing ? 5.2 : 0.6;
        shieldMat.opacity = Math.max(0, shieldMat.opacity - dt * 3);
      } else if (mode === 'defend') {
        unitRoot.position.set(0, hoverY * 0.5, 0);
        if (turret) turret.rotation.y = Math.sin(elapsed * 1.1) * 0.3;
        (muzzleFlash.material as THREE.MeshBasicMaterial).opacity = 0;
        (weaponBeam.material as THREE.MeshBasicMaterial).opacity = 0;
        shieldMat.opacity = 0.42 + 0.14 * Math.sin(elapsed * 4.8);
        shieldDome.rotation.y = elapsed * 0.5;
        actionLight.color.setHex(theme.holoRingHex);
        actionLight.intensity = 2.2 + Math.sin(elapsed * 4.2) * 0.7;
      } else if (mode === 'damaged') {
        unitRoot.position.set(Math.sin(elapsed * 36) * 0.024, hoverY * 0.4, Math.cos(elapsed * 28) * 0.018);
        (muzzleFlash.material as THREE.MeshBasicMaterial).opacity = 0;
        (weaponBeam.material as THREE.MeshBasicMaterial).opacity = 0;
        shieldMat.opacity = 0;
        actionLight.color.setHex(0xff253a);
        actionLight.intensity = 1.6 + Math.abs(Math.sin(elapsed * 8.0)) * 3.8;
      } else {
        unitRoot.position.set(0, hoverY, 0);
        if (turret) turret.rotation.y = Math.sin(elapsed * 1.2) * 0.24;
        (muzzleFlash.material as THREE.MeshBasicMaterial).opacity = 0;
        (weaponBeam.material as THREE.MeshBasicMaterial).opacity = 0;
        shieldMat.opacity = Math.max(0, shieldMat.opacity - dt * 3);
        actionLight.intensity = Math.max(0, actionLight.intensity - dt * 4);
      }

      animateUltraUnitRig(model, {
        dt,
        timeSec: elapsed,
        speed: mode === 'attack' ? 1.8 : 0.55,
        isMoving: Boolean(tpl?.isAircraft || tpl?.isHover) || mode === 'idle',
        isInCombat: mode === 'attack' || mode === 'defend',
        recoil: activeRecoil * 6,
        isSelected: true,
        lodDetail: 'hero',
      });

      renderer.render(scene, camera);
      if (isSoftwareGl) afterDraw(tick);
      else frameId = window.requestAnimationFrame(tick);
    };

    frameId = window.requestAnimationFrame(tick);

    return () => {
      disposed = true;
      resizeObserver.disconnect();
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(timerId);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      envTex.dispose();
      pmrem.dispose();
      shadowTex.dispose();
      compassTex.dispose();
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          if (obj.geometry && !obj.geometry.userData?.sharedResource) {
            obj.geometry.dispose();
          }
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => {
              if (!m.userData?.sharedResource) m.dispose();
            });
          } else if (obj.material && !obj.material.userData?.sharedResource) {
            obj.material.dispose();
          }
        }
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, [unitClassId, theme]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!interactive) return;
    orbitRef.current.dragging = true;
    orbitRef.current.lastX = e.clientX;
    orbitRef.current.lastY = e.clientY;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore capture errors
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!interactive || !orbitRef.current.dragging) return;
    const dx = e.clientX - orbitRef.current.lastX;
    const dy = e.clientY - orbitRef.current.lastY;
    orbitRef.current.lastX = e.clientX;
    orbitRef.current.lastY = e.clientY;
    orbitRef.current.yaw -= dx * 0.011;
    orbitRef.current.pitch = Math.max(0.06, Math.min(1.24, orbitRef.current.pitch + dy * 0.0085));
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!interactive) return;
    orbitRef.current.dragging = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore
    }
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (!interactive) return;
    e.stopPropagation();
    orbitRef.current.distance = Math.max(
      1.95,
      Math.min(5.1, orbitRef.current.distance + e.deltaY * 0.0024),
    );
  };

  return (
    <div
      className={`relative select-none overflow-hidden ${interactive ? 'cursor-grab active:cursor-grabbing' : ''} ${className}`}
      style={{
        background: `radial-gradient(ellipse at 50% 42%, ${theme.emissiveHex}1A 0%, ${theme.surfaceBgHex} 72%, #03060B 100%)`,
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onWheel={handleWheel}
      title={interactive ? 'ลากเพื่อหมุนดูโมเดล 3D รอบทิศทาง 360° · เลื่อนลูกกลิ้งเพื่อซูม' : undefined}
    >
      <div ref={hostRef} className="h-full w-full" />
      {contextLost && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#060b14] p-4 text-center text-xs text-slate-300">
          พักการแสดงผล 3D ชั่วคราว (WebGL ไม่พร้อมใช้งาน) สามารถสลับดูภาพพอร์ตเทรต 2D ได้
        </div>
      )}
    </div>
  );
};
