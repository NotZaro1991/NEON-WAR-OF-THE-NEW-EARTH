import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { UNIT_TEMPLATES, UnitClassId } from '../game/data/unitTemplates';
import { createUnitModel } from '../game/three/ProceduralModels';
import { animateUltraUnitRig } from '../game/three/UltraUnitRigSystem';

export type UnitActionAnimMode = 'idle' | 'attack' | 'defend' | 'damaged';

interface AnimatedUnitAction3DProps {
  unitClassId: UnitClassId;
  primaryHex: string;
  actionMode: UnitActionAnimMode;
  className?: string;
  /** Enables interactive 360° drag orbit and scroll zoom (defaults to true). */
  interactive?: boolean;
}

function detectSoftwareGl(renderer: THREE.WebGLRenderer): boolean {
  try {
    const gl = renderer.getContext();
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    const name = dbg
      ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) ?? '')
      : String(gl.getParameter(gl.RENDERER) ?? '');
    return /SwiftShader|llvmpipe|Software|Microsoft Basic Render/i.test(name);
  } catch {
    return false;
  }
}

/**
 * Interactive Three.js 3D Unit Inspection Stage for HUD & Army Management Studio.
 * Supports 360° pointer-drag orbit, mouse-wheel zoom, auto-turntable resume,
 * real muzzle/weapon recoil (attack), geodesic shield dome (defend), and damage strobe.
 */
export const AnimatedUnitAction3D: React.FC<AnimatedUnitAction3DProps> = ({
  unitClassId,
  primaryHex,
  actionMode,
  className = 'h-full w-full',
  interactive = true,
}) => {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const modeRef = useRef<UnitActionAnimMode>(actionMode);
  modeRef.current = actionMode;

  const orbitRef = useRef({
    yaw: 0.74,
    pitch: 0.44,
    distance: 3.45,
    dragging: false,
    userControlled: false,
    lastX: 0,
    lastY: 0,
  });
  const [isUserOrbiting, setIsUserOrbiting] = useState(false);

  const resetCamera = () => {
    orbitRef.current.yaw = 0.74;
    orbitRef.current.pitch = 0.44;
    orbitRef.current.distance = 3.45;
    orbitRef.current.userControlled = false;
    setIsUserOrbiting(false);
  };

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const width = Math.max(120, host.clientWidth || 240);
    const height = Math.max(110, host.clientHeight || 200);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    const softGl = detectSoftwareGl(renderer);
    renderer.setPixelRatio(softGl ? 1 : Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(width, height, false);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.22;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    host.innerHTML = '';
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 1.12;

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 40);
    const lookTarget = new THREE.Vector3(0, 0.36, 0);

    const teamColorNum = parseInt(primaryHex.replace('#', ''), 16) || 0x22d3ee;

    const hemi = new THREE.HemisphereLight(0xbbe0ff, 0x0b1628, 0.95);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff4e0, 2.25);
    keyLight.position.set(3.5, 5.2, 3.2);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(teamColorNum, 3.4, 10);
    rimLight.position.set(-2.4, 1.8, -2.0);
    scene.add(rimLight);

    const actionLight = new THREE.PointLight(0xff5a2a, 0, 8);
    actionLight.position.set(0.2, 0.9, 1.6);
    scene.add(actionLight);

    // Tactical holographic turntable deck
    const deckGroup = new THREE.Group();
    const deckBase = new THREE.Mesh(
      new THREE.CylinderGeometry(1.22, 1.32, 0.08, 32),
      new THREE.MeshStandardMaterial({
        color: 0x0b1829,
        metalness: 0.78,
        roughness: 0.35,
      }),
    );
    deckBase.position.y = -0.06;
    deckGroup.add(deckBase);

    const holoRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.18, 0.018, 8, 48),
      new THREE.MeshBasicMaterial({ color: teamColorNum, transparent: true, opacity: 0.88 }),
    );
    holoRing.rotation.x = Math.PI / 2;
    holoRing.position.y = -0.01;
    deckGroup.add(holoRing);

    const innerRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.82, 0.012, 8, 36),
      new THREE.MeshBasicMaterial({ color: 0x35bfff, transparent: true, opacity: 0.45 }),
    );
    innerRing.rotation.x = Math.PI / 2;
    innerRing.position.y = -0.005;
    deckGroup.add(innerRing);
    scene.add(deckGroup);

    // Instantiate procedural 3D unit model
    const tpl = UNIT_TEMPLATES[unitClassId];
    const unitRoot = new THREE.Group();
    const model = createUnitModel(unitClassId, teamColorNum, undefined, tpl?.factionOnly);
    const box = new THREE.Box3().setFromObject(model);
    const sizeVec = new THREE.Vector3();
    const centerVec = new THREE.Vector3();
    box.getSize(sizeVec);
    box.getCenter(centerVec);
    const maxDim = Math.max(0.4, sizeVec.x, sizeVec.y, sizeVec.z);
    const normScale = 1.48 / maxDim;
    model.scale.setScalar(normScale);
    model.position.set(
      -centerVec.x * normScale,
      -box.min.y * normScale + (tpl?.isAircraft ? 0.32 : 0.02),
      -centerVec.z * normScale,
    );
    unitRoot.add(model);
    scene.add(unitRoot);

    // Attack Mode: Muzzle flash orb + plasma beam bolt
    const muzzleFlash = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0 }),
    );
    muzzleFlash.position.set(0, 0.56, 0.92);
    unitRoot.add(muzzleFlash);

    const weaponBeam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.032, 0.055, 2.1, 8),
      new THREE.MeshBasicMaterial({ color: teamColorNum, transparent: true, opacity: 0 }),
    );
    weaponBeam.rotation.x = Math.PI / 2;
    weaponBeam.position.set(0, 0.56, 1.85);
    unitRoot.add(weaponBeam);

    // Defend Mode: Geodesic Hex Energy Shield Dome
    const shieldMat = new THREE.MeshBasicMaterial({
      color: 0x00f0ff,
      wireframe: true,
      transparent: true,
      opacity: 0,
    });
    const shieldDome = new THREE.Mesh(new THREE.IcosahedronGeometry(1.06, 1), shieldMat);
    shieldDome.position.y = 0.48;
    scene.add(shieldDome);

    const shieldShellMat = new THREE.MeshBasicMaterial({
      color: teamColorNum,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
    });
    const shieldShell = new THREE.Mesh(new THREE.SphereGeometry(1.03, 20, 14), shieldShellMat);
    shieldShell.position.y = 0.48;
    scene.add(shieldShell);

    const resizeObserver = new ResizeObserver(() => {
      if (!host) return;
      const w = Math.max(100, host.clientWidth);
      const h = Math.max(90, host.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    });
    resizeObserver.observe(host);

    let smoothYaw = orbitRef.current.yaw;
    let smoothPitch = orbitRef.current.pitch;
    let smoothDist = orbitRef.current.distance;

    let disposed = false;
    let rafId = 0;
    let swTimerId = 0;
    let lastTime = performance.now();
    let lastRenderTime = 0;
    let elapsed = 0;

    const scheduleNext = () => {
      if (disposed) return;
      if (softGl) {
        swTimerId = window.setTimeout(() => {
          if (!disposed) rafId = window.requestAnimationFrame(animate);
        }, 70);
      } else {
        rafId = window.requestAnimationFrame(animate);
      }
    };

    const animate = (now: number) => {
      if (disposed) return;
      if (document.hidden || (!orbitRef.current.dragging && now - lastRenderTime < 33)) {
        scheduleNext();
        return;
      }
      lastRenderTime = now;
      const dt = Math.min(0.06, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      elapsed += dt;

      const mode = modeRef.current;
      const orb = orbitRef.current;
      const hoverAmp = tpl?.isAircraft ? 0.085 : tpl?.isHover ? 0.05 : 0.015;
      const baseHoverY = Math.sin(elapsed * 2.8) * hoverAmp;

      // Damped spherical orbit camera
      smoothYaw = THREE.MathUtils.damp(smoothYaw, orb.yaw, 9, dt);
      smoothPitch = THREE.MathUtils.damp(smoothPitch, orb.pitch, 9, dt);
      smoothDist = THREE.MathUtils.damp(smoothDist, orb.distance, 9, dt);

      const cosP = Math.cos(smoothPitch);
      camera.position.set(
        Math.sin(smoothYaw) * cosP * smoothDist,
        0.36 + Math.sin(smoothPitch) * smoothDist,
        Math.cos(smoothYaw) * cosP * smoothDist,
      );
      camera.lookAt(lookTarget);

      holoRing.rotation.z = elapsed * 0.4;
      innerRing.rotation.z = -elapsed * 0.85;

      const spinPart = model.userData.spinPart as THREE.Object3D | undefined;
      if (spinPart) {
        spinPart.rotation.y += dt * (mode === 'attack' ? 5.2 : 2.1);
      }
      const turret = model.userData.turret as THREE.Object3D | undefined;

      if (mode === 'attack') {
        const cycle = (elapsed * 2.6) % 1;
        const firing = cycle < 0.24;
        const recoil = firing ? Math.sin((cycle / 0.24) * Math.PI) * 0.14 : 0;

        if (!orb.userControlled) {
          unitRoot.rotation.y = Math.sin(elapsed * 1.4) * 0.22;
        }
        unitRoot.position.set(0, baseHoverY, -recoil);
        if (turret) turret.rotation.y = Math.sin(elapsed * 3.1) * 0.12;

        (muzzleFlash.material as THREE.MeshBasicMaterial).opacity = firing ? 0.95 : 0;
        muzzleFlash.scale.setScalar(firing ? 0.85 + Math.random() * 0.55 : 0.01);
        (weaponBeam.material as THREE.MeshBasicMaterial).opacity = firing ? 0.88 : 0;
        weaponBeam.scale.set(firing ? 1.15 : 0.2, 1, firing ? 1.15 : 0.2);

        actionLight.color.setHex(0xff6b2b);
        actionLight.intensity = firing ? 5.5 : 0.8;
        shieldMat.opacity = Math.max(0, shieldMat.opacity - dt * 3);
        shieldShellMat.opacity = Math.max(0, shieldShellMat.opacity - dt * 3);
      } else if (mode === 'defend') {
        if (!orb.userControlled) unitRoot.rotation.y += dt * 0.45;
        unitRoot.position.set(0, baseHoverY * 0.5, 0);
        if (turret) turret.rotation.y = Math.sin(elapsed * 1.1) * 0.35;

        (muzzleFlash.material as THREE.MeshBasicMaterial).opacity = 0;
        (weaponBeam.material as THREE.MeshBasicMaterial).opacity = 0;

        const shieldPulse = 0.48 + 0.18 * Math.sin(elapsed * 5.2);
        shieldMat.opacity = shieldPulse;
        shieldShellMat.opacity = 0.14 + 0.06 * Math.sin(elapsed * 4.0);
        shieldDome.rotation.y = elapsed * 0.55;
        shieldDome.rotation.x = Math.sin(elapsed * 0.7) * 0.15;

        actionLight.color.setHex(0x00f0ff);
        actionLight.intensity = 2.4 + Math.sin(elapsed * 4.5) * 0.8;
      } else if (mode === 'damaged') {
        const shake = Math.sin(elapsed * 38) * 0.025;
        if (!orb.userControlled) unitRoot.rotation.y += dt * 0.35;
        unitRoot.position.set(shake, baseHoverY * 0.4, Math.cos(elapsed * 29) * 0.02);
        (muzzleFlash.material as THREE.MeshBasicMaterial).opacity = 0;
        (weaponBeam.material as THREE.MeshBasicMaterial).opacity = 0;
        shieldMat.opacity = 0;
        shieldShellMat.opacity = 0;

        actionLight.color.setHex(0xff1e32);
        actionLight.intensity = 1.5 + Math.abs(Math.sin(elapsed * 8.5)) * 4.2;
      } else {
        if (!orb.userControlled) unitRoot.rotation.y += dt * 0.68;
        unitRoot.position.set(0, baseHoverY, 0);
        if (turret) turret.rotation.y = Math.sin(elapsed * 1.3) * 0.28;
        (muzzleFlash.material as THREE.MeshBasicMaterial).opacity = 0;
        (weaponBeam.material as THREE.MeshBasicMaterial).opacity = 0;
        shieldMat.opacity = Math.max(0, shieldMat.opacity - dt * 3);
        shieldShellMat.opacity = Math.max(0, shieldShellMat.opacity - dt * 3);
        actionLight.intensity = Math.max(0, actionLight.intensity - dt * 4);
      }

      // Drive live Ultra-Futuristic mechanical rig (armor flaps, reactor core, charge coils & thrusters)
      const activeRecoil =
        mode === 'attack'
          ? Math.max(0, Math.sin((((elapsed * 2.6) % 1) / 0.24) * Math.PI) * ((elapsed * 2.6) % 1 < 0.24 ? 0.9 : 0))
          : 0;
      animateUltraUnitRig(model, {
        dt,
        timeSec: elapsed,
        speed: mode === 'attack' ? 1.8 : mode === 'idle' ? 0.6 : 0.25,
        isMoving: Boolean(tpl?.isAircraft || tpl?.isHover) || mode === 'idle',
        isInCombat: mode === 'attack' || mode === 'defend',
        recoil: activeRecoil,
        isSelected: true,
        lodDetail: 'hero',
      });

      renderer.render(scene, camera);
      scheduleNext();
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
      disposed = true;
      resizeObserver.disconnect();
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(swTimerId);
      envTex.dispose();
      pmrem.dispose();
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
  }, [unitClassId, primaryHex]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!interactive) return;
    orbitRef.current.dragging = true;
    orbitRef.current.userControlled = true;
    orbitRef.current.lastX = e.clientX;
    orbitRef.current.lastY = e.clientY;
    setIsUserOrbiting(true);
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
    orbitRef.current.yaw -= dx * 0.012;
    orbitRef.current.pitch = Math.max(0.08, Math.min(1.22, orbitRef.current.pitch + dy * 0.009));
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
    orbitRef.current.userControlled = true;
    setIsUserOrbiting(true);
    orbitRef.current.distance = Math.max(
      2.15,
      Math.min(5.2, orbitRef.current.distance + e.deltaY * 0.0025),
    );
  };

  return (
    <div
      className={`group relative select-none ${interactive ? 'cursor-grab active:cursor-grabbing' : ''} ${className}`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onWheel={handleWheel}
      title={interactive ? 'ลากเพื่อหมุนดูโมเดล 3D รอบทิศทาง · สกรอลล์เพื่อซูม' : undefined}
    >
      <div ref={hostRef} className="h-full w-full" />
      {interactive && isUserOrbiting && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            resetCamera();
          }}
          className="absolute right-1.5 bottom-1.5 z-10 border border-sky-400/50 bg-[#081220]/90 px-1.5 py-0.5 font-mono text-[9px] font-bold text-sky-200 transition-colors hover:border-sky-300 hover:text-white"
        >
          รีเซ็ตมุม 360°
        </button>
      )}
    </div>
  );
};
