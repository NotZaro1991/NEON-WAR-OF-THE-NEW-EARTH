import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { createUnitModel } from '../game/three/ProceduralModels';
import { animateUltraUnitRig } from '../game/three/UltraUnitRigSystem';
import { UnitClassId } from '../game/data/unitTemplates';

interface AnimatedWarBackdropProps {
  accentHex: string;
}

interface Tracer3D {
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  start: THREE.Vector3;
  end: THREE.Vector3;
  progress: number;
  speed: number;
  arcHeight: number;
}

interface Shockwave3D {
  ring: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  flash: THREE.Mesh;
  flashMat: THREE.MeshBasicMaterial;
  age: number;
  maxAge: number;
}

interface OrbitalBeam3D {
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  age: number;
  maxAge: number;
}

interface PatrolCraft {
  root: THREE.Object3D;
  radiusX: number;
  radiusZ: number;
  baseY: number;
  speed: number;
  phase: number;
}

function isSoftwareWebGL(renderer: THREE.WebGLRenderer): boolean {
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
 * Live Three.js Animated 3D Battlefield Background for the AAA Main Menu.
 * Renders a war-torn neon metallic canyon with opposing procedural 3D armored units,
 * patrolling gunships, arcing artillery & laser tracers, orbital strike beams,
 * shockwave explosions, rising embers, and subtle mouse-parallax tactical camera drift.
 */
export const AnimatedWarBackdrop: React.FC<AnimatedWarBackdropProps> = ({ accentHex }) => {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const accentRef = useRef(accentHex);
  accentRef.current = accentHex;
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const softGl = isSoftwareWebGL(renderer);
    const width = Math.max(320, host.clientWidth || window.innerWidth);
    const height = Math.max(240, host.clientHeight || window.innerHeight);

    renderer.setPixelRatio(softGl ? 1 : Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(width, height, false);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    host.innerHTML = '';
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x050a14);
    scene.fog = new THREE.FogExp2(0x060d1b, 0.022);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.2, 160);
    camera.position.set(0, 10.5, 22.5);
    camera.lookAt(0, 1.8, -6);

    // Three-point dramatic cinematic battlefield lighting
    const hemi = new THREE.HemisphereLight(0x7cc4ff, 0x0b1220, 0.78);
    scene.add(hemi);

    const sunLight = new THREE.DirectionalLight(0xffcf99, 1.85);
    sunLight.position.set(18, 24, 14);
    scene.add(sunLight);

    const factionColor = new THREE.Color(accentRef.current || '#38bdf8');
    const accentLight = new THREE.PointLight(factionColor.getHex(), 18, 46, 1.4);
    accentLight.position.set(-10, 7, 4);
    scene.add(accentLight);

    const warGlowLight = new THREE.PointLight(0xff5a28, 16, 48, 1.5);
    warGlowLight.position.set(11, 5.5, -10);
    scene.add(warGlowLight);

    // 1. Displaced Metallic War Terrain & Tactical Neon Vein Grid
    const terrainGeo = new THREE.PlaneGeometry(88, 68, softGl ? 28 : 44, softGl ? 22 : 34);
    terrainGeo.rotateX(-Math.PI / 2);
    const posAttr = terrainGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < posAttr.count; i++) {
      const vx = posAttr.getX(i);
      const vz = posAttr.getZ(i);
      const ridge =
        Math.sin(vx * 0.14) * Math.cos(vz * 0.12) * 1.35 +
        Math.sin((vx + vz) * 0.08) * 0.9;
      const valleyDip = Math.max(0, 1 - Math.abs(vx) / 22);
      const y = ridge * (1 - valleyDip * 0.72) + (vz < -16 ? (-vz - 16) * 0.16 : 0);
      posAttr.setY(i, y - 0.5);
    }
    terrainGeo.computeVertexNormals();

    const terrainMat = new THREE.MeshStandardMaterial({
      color: 0x0d1828,
      metalness: 0.55,
      roughness: 0.72,
      flatShading: true,
    });
    const terrain = new THREE.Mesh(terrainGeo, terrainMat);
    terrain.position.z = -8;
    scene.add(terrain);

    const gridHelper = new THREE.GridHelper(84, 34, factionColor.getHex(), 0x162b45);
    gridHelper.position.set(0, -0.35, -8);
    const gridMats = Array.isArray(gridHelper.material)
      ? gridHelper.material
      : [gridHelper.material];
    gridMats.forEach((m) => {
      m.transparent = true;
      m.opacity = 0.24;
    });
    scene.add(gridHelper);

    // 2. Distant Armored Fortress Towers & Citadel Silhouettes
    const towerGeo = new THREE.BoxGeometry(1, 1, 1);
    const towerMat = new THREE.MeshStandardMaterial({
      color: 0x101c2d,
      metalness: 0.75,
      roughness: 0.42,
    });
    const beaconGeo = new THREE.SphereGeometry(0.18, 8, 8);
    const beaconMat = new THREE.MeshBasicMaterial({ color: factionColor.getHex() });
    const enemyBeaconMat = new THREE.MeshBasicMaterial({ color: 0xff4c3b });

    const citadelCoords: Array<[number, number, number, number, boolean]> = [
      [-22, 7.5, -24, 3.2, true],
      [-15, 5.2, -26, 2.4, true],
      [-26, 6.0, -16, 2.6, true],
      [18, 8.2, -25, 3.4, false],
      [25, 6.5, -19, 2.8, false],
      [12, 4.8, -28, 2.2, false],
    ];
    citadelCoords.forEach(([cx, ch, cz, cw, isFriendly]) => {
      const tower = new THREE.Mesh(towerGeo, towerMat);
      tower.scale.set(cw, ch, cw * 0.9);
      tower.position.set(cx, ch * 0.5 - 0.5, cz);
      scene.add(tower);

      const cap = new THREE.Mesh(beaconGeo, isFriendly ? beaconMat : enemyBeaconMat);
      cap.position.set(cx, ch - 0.2, cz);
      scene.add(cap);
    });

    // 3. Real Procedural 3D Combat Units on Both Battle Lines
    const friendlyGroup = new THREE.Group();
    const enemyGroup = new THREE.Group();
    scene.add(friendlyGroup);
    scene.add(enemyGroup);

    const friendlySlots: Array<{ cls: UnitClassId; pos: [number, number, number]; rot: number }> = [
      { cls: UnitClassId.AegisTank, pos: [-9.5, 0.1, 4.2], rot: 0.65 },
      { cls: UnitClassId.VanguardWalker, pos: [-13.2, 0.1, -1.5], rot: 0.85 },
      { cls: UnitClassId.PrismCrawler, pos: [-15.8, 0.2, 5.8], rot: 0.52 },
      { cls: UnitClassId.NovaBeamTank, pos: [-6.4, 0.1, 7.4], rot: 0.48 },
    ];
    const enemySlots: Array<{ cls: UnitClassId; pos: [number, number, number]; rot: number }> = [
      { cls: UnitClassId.IronSiegeTank, pos: [10.4, 0.1, -5.2], rot: -2.4 },
      { cls: UnitClassId.NovaIonMech, pos: [14.2, 0.1, -1.2], rot: -2.2 },
      { cls: UnitClassId.PhantomEmpTank, pos: [8.8, 0.1, -10.5], rot: -2.55 },
      { cls: UnitClassId.IronHowitzer, pos: [16.5, 0.2, -9.0], rot: -2.35 },
    ];

    const friendlyOrigins: THREE.Vector3[] = [];
    const enemyOrigins: THREE.Vector3[] = [];
    const animatedUnits: Array<{ mesh: THREE.Object3D; baseY: number; phase: number }> = [];

    const spawnUnit = (
      cls: UnitClassId,
      colorHex: number,
      pos: [number, number, number],
      rotY: number,
      parent: THREE.Group,
      origins: THREE.Vector3[],
    ) => {
      try {
        const model = createUnitModel(cls, colorHex);
        model.scale.setScalar(1.38);
        model.position.set(pos[0], pos[1], pos[2]);
        model.rotation.y = rotY;
        parent.add(model);
        origins.push(new THREE.Vector3(pos[0], pos[1] + 0.9, pos[2]));
        animatedUnits.push({ mesh: model, baseY: pos[1], phase: Math.random() * Math.PI * 2 });
      } catch {
        // Fallback if any unit class fails
      }
    };

    friendlySlots.forEach((s) =>
      spawnUnit(s.cls, factionColor.getHex(), s.pos, s.rot, friendlyGroup, friendlyOrigins),
    );
    enemySlots.forEach((s) =>
      spawnUnit(s.cls, 0xff4636, s.pos, s.rot, enemyGroup, enemyOrigins),
    );

    // 4. Patrolling 3D Gunships & Stealth Jets Overhead
    const patrolCrafts: PatrolCraft[] = [];
    const airClasses: Array<{ cls: UnitClassId; color: number; rx: number; rz: number; y: number; spd: number; ph: number }> = [
      { cls: UnitClassId.NovaInterceptor, color: factionColor.getHex(), rx: 14, rz: 9, y: 7.4, spd: 0.42, ph: 0.4 },
      { cls: UnitClassId.IronGunship, color: factionColor.getHex(), rx: 10, rz: 7, y: 5.5, spd: 0.34, ph: 2.3 },
      { cls: UnitClassId.PhantomWraithJet, color: 0xff5a36, rx: 16, rz: 10, y: 8.2, spd: -0.38, ph: 4.1 },
    ];
    airClasses.forEach((cfg) => {
      try {
        const craft = createUnitModel(cfg.cls, cfg.color);
        craft.scale.setScalar(1.25);
        scene.add(craft);
        patrolCrafts.push({
          root: craft,
          radiusX: cfg.rx,
          radiusZ: cfg.rz,
          baseY: cfg.y,
          speed: cfg.spd,
          phase: cfg.ph,
        });
      } catch {
        // Ignore
      }
    });

    // 5. Rising Battlefield Sparks & Embers (Points)
    const emberCount = softGl ? 110 : 220;
    const emberPositions = new Float32Array(emberCount * 3);
    const emberSpeeds = new Float32Array(emberCount);
    for (let i = 0; i < emberCount; i++) {
      emberPositions[i * 3] = (Math.random() - 0.5) * 52;
      emberPositions[i * 3 + 1] = Math.random() * 16;
      emberPositions[i * 3 + 2] = -24 + Math.random() * 38;
      emberSpeeds[i] = 0.8 + Math.random() * 1.9;
    }
    const emberGeo = new THREE.BufferGeometry();
    emberGeo.setAttribute('position', new THREE.BufferAttribute(emberPositions, 3));
    const emberMat = new THREE.PointsMaterial({
      color: 0xffa448,
      size: 0.19,
      transparent: true,
      opacity: 0.75,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const embers = new THREE.Points(emberGeo, emberMat);
    scene.add(embers);

    // 6. Dynamic 3D Tracers, Orbital Strikes & Shockwaves
    const tracerGeo = new THREE.CylinderGeometry(0.045, 0.07, 1.35, 6);
    tracerGeo.rotateX(Math.PI / 2);
    const shockRingGeo = new THREE.RingGeometry(0.35, 0.62, 24);
    shockRingGeo.rotateX(-Math.PI / 2);
    const flashSphereGeo = new THREE.SphereGeometry(0.55, 10, 10);
    const beamGeo = new THREE.CylinderGeometry(0.24, 0.42, 34, 12, 1, true);

    const tracers: Tracer3D[] = [];
    const shockwaves: Shockwave3D[] = [];
    const beams: OrbitalBeam3D[] = [];

    const spawnShockwave = (pos: THREE.Vector3, colorHex: number) => {
      const mat = new THREE.MeshBasicMaterial({
        color: colorHex,
        transparent: true,
        opacity: 0.85,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const ring = new THREE.Mesh(shockRingGeo, mat);
      ring.position.set(pos.x, Math.max(0.12, pos.y * 0.25), pos.z);
      scene.add(ring);

      const flashMat = new THREE.MeshBasicMaterial({
        color: 0xffe4b5,
        transparent: true,
        opacity: 0.9,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const flash = new THREE.Mesh(flashSphereGeo, flashMat);
      flash.position.set(pos.x, Math.max(0.45, pos.y * 0.4), pos.z);
      scene.add(flash);

      shockwaves.push({ ring, mat, flash, flashMat, age: 0, maxAge: 0.85 });
    };

    const spawnTracer = () => {
      if (friendlyOrigins.length === 0 || enemyOrigins.length === 0) return;
      const fromFriendly = Math.random() < 0.54;
      const srcPool = fromFriendly ? friendlyOrigins : enemyOrigins;
      const dstPool = fromFriendly ? enemyOrigins : friendlyOrigins;
      const src = srcPool[Math.floor(Math.random() * srcPool.length)].clone();
      const dst = dstPool[Math.floor(Math.random() * dstPool.length)].clone();
      dst.x += (Math.random() - 0.5) * 4.5;
      dst.z += (Math.random() - 0.5) * 4.5;

      const hex = fromFriendly ? new THREE.Color(accentRef.current || '#38bdf8').getHex() : 0xff6b35;
      const mat = new THREE.MeshBasicMaterial({
        color: hex,
        transparent: true,
        opacity: 0.95,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(tracerGeo, mat);
      mesh.position.copy(src);
      scene.add(mesh);

      tracers.push({
        mesh,
        mat,
        start: src,
        end: dst,
        progress: 0,
        speed: 0.85 + Math.random() * 0.8,
        arcHeight: 1.4 + Math.random() * 4.2,
      });
    };

    const spawnOrbitalBeam = () => {
      const hex = Math.random() < 0.68 ? new THREE.Color(accentRef.current || '#38bdf8').getHex() : 0xff6d3b;
      const bx = -12 + Math.random() * 24;
      const bz = -16 + Math.random() * 14;
      const mat = new THREE.MeshBasicMaterial({
        color: hex,
        transparent: true,
        opacity: 0.82,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(beamGeo, mat);
      mesh.position.set(bx, 16, bz);
      scene.add(mesh);
      beams.push({ mesh, mat, age: 0, maxAge: 0.95 });
      spawnShockwave(new THREE.Vector3(bx, 0.2, bz), hex);
    };

    // Pointer parallax state
    let pointerX = 0;
    let pointerY = 0;
    const handlePointerMove = (e: PointerEvent) => {
      pointerX = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      pointerY = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    const handleResize = () => {
      if (!host) return;
      const w = Math.max(320, host.clientWidth || window.innerWidth);
      const h = Math.max(240, host.clientHeight || window.innerHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    window.addEventListener('resize', handleResize);

    // Pre-allocated scratch vectors for zero-GC render loop
    const tmpPos = new THREE.Vector3();
    const tmpNext = new THREE.Vector3();
    const tmpColor = new THREE.Color();

    let disposed = false;
    let rafId = 0;
    let swTimerId = 0;
    let lastTime = performance.now();
    let lastRenderTime = 0;
    let elapsed = 0;
    let tracerTimer = 0.25;
    let beamTimer = 2.6;

    const scheduleNext = () => {
      if (disposed) return;
      if (softGl) {
        swTimerId = window.setTimeout(() => {
          if (!disposed) rafId = window.requestAnimationFrame(tick);
        }, 70);
      } else {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const tick = (now: number) => {
      if (disposed) return;
      if (document.hidden || now - lastRenderTime < 32) {
        scheduleNext();
        return;
      }
      lastRenderTime = now;
      const dt = Math.min(0.06, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      elapsed += dt;

      // Sync faction accent light smoothly
      tmpColor.set(accentRef.current || '#38bdf8');
      accentLight.color.lerp(tmpColor, Math.min(1, dt * 4));
      beaconMat.color.lerp(tmpColor, Math.min(1, dt * 4));

      // Smooth damped cinematic camera orbit + pointer parallax
      const targetCamX = Math.sin(elapsed * 0.14) * 3.4 + pointerX * 2.2;
      const targetCamY = 10.2 + Math.cos(elapsed * 0.18) * 0.65 - pointerY * 1.1;
      const targetCamZ = 22.0 + Math.sin(elapsed * 0.11) * 1.4;
      camera.position.x = THREE.MathUtils.damp(camera.position.x, targetCamX, 3.2, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, targetCamY, 3.2, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, targetCamZ, 3.2, dt);
      camera.lookAt(pointerX * 1.4, 1.7, -7.5);

      // Subtle idle turret sweep & hover bob on ground units
      for (let i = 0; i < animatedUnits.length; i++) {
        const u = animatedUnits[i];
        const turret = u.mesh.userData.turret as THREE.Object3D | undefined;
        if (turret) {
          turret.rotation.y = Math.sin(elapsed * 0.9 + u.phase) * 0.24;
        }
        const spin = u.mesh.userData.spinPart as THREE.Object3D | undefined;
        if (spin) {
          spin.rotation.y += dt * 3.5;
        }
        animateUltraUnitRig(u.mesh, {
          dt,
          timeSec: elapsed + u.phase,
          speed: 0.5,
          isMoving: false,
          isInCombat: true,
          recoil: Math.max(0, Math.sin(elapsed * 2.2 + u.phase) - 0.75),
          lodDetail: 'medium',
        });
      }

      // Patrolling overhead aircraft
      for (let i = 0; i < patrolCrafts.length; i++) {
        const craft = patrolCrafts[i];
        const ang = elapsed * craft.speed + craft.phase;
        const nextAng = ang + craft.speed * 0.05;
        const x = Math.cos(ang) * craft.radiusX;
        const z = Math.sin(ang) * craft.radiusZ - 5;
        const y = craft.baseY + Math.sin(elapsed * 1.8 + craft.phase) * 0.45;
        const nx = Math.cos(nextAng) * craft.radiusX;
        const nz = Math.sin(nextAng) * craft.radiusZ - 5;
        craft.root.position.set(x, y, z);
        craft.root.lookAt(nx, y, nz);
        animateUltraUnitRig(craft.root, {
          dt,
          timeSec: elapsed + craft.phase,
          speed: 3.4,
          isMoving: true,
          isInCombat: true,
          recoil: 0,
          lodDetail: 'medium',
        });
        const spin = craft.root.userData.spinPart as THREE.Object3D | undefined;
        if (spin) spin.rotation.y += dt * 14;
      }

      // Spawn & advance 3D tracers
      tracerTimer -= dt;
      if (tracerTimer <= 0) {
        tracerTimer = softGl ? 0.48 : 0.2 + Math.random() * 0.26;
        spawnTracer();
      }
      for (let i = tracers.length - 1; i >= 0; i--) {
        const tr = tracers[i];
        tr.progress += dt * tr.speed;
        if (tr.progress >= 1) {
          spawnShockwave(tr.end, tr.mat.color.getHex());
          scene.remove(tr.mesh);
          tr.mat.dispose();
          tracers.splice(i, 1);
          continue;
        }
        const p = tr.progress;
        const p2 = Math.min(1, p + 0.04);
        tmpPos.lerpVectors(tr.start, tr.end, p);
        tmpPos.y += Math.sin(p * Math.PI) * tr.arcHeight;
        tmpNext.lerpVectors(tr.start, tr.end, p2);
        tmpNext.y += Math.sin(p2 * Math.PI) * tr.arcHeight;
        tr.mesh.position.copy(tmpPos);
        tr.mesh.lookAt(tmpNext);
      }

      // Spawn & update orbital strike beams
      beamTimer -= dt;
      if (beamTimer <= 0) {
        beamTimer = softGl ? 5.2 : 3.2 + Math.random() * 2.8;
        spawnOrbitalBeam();
      }
      for (let i = beams.length - 1; i >= 0; i--) {
        const b = beams[i];
        b.age += dt;
        if (b.age >= b.maxAge) {
          scene.remove(b.mesh);
          b.mat.dispose();
          beams.splice(i, 1);
          continue;
        }
        const t = b.age / b.maxAge;
        b.mat.opacity = t < 0.2 ? (t / 0.2) * 0.85 : (1 - (t - 0.2) / 0.8) * 0.85;
        const sc = 0.65 + Math.sin(t * Math.PI) * 0.9;
        b.mesh.scale.set(sc, 1, sc);
      }

      // Update expanding shockwaves
      for (let i = shockwaves.length - 1; i >= 0; i--) {
        const sw = shockwaves[i];
        sw.age += dt;
        if (sw.age >= sw.maxAge) {
          scene.remove(sw.ring);
          scene.remove(sw.flash);
          sw.mat.dispose();
          sw.flashMat.dispose();
          shockwaves.splice(i, 1);
          continue;
        }
        const t = sw.age / sw.maxAge;
        const scale = 0.8 + t * 5.2;
        sw.ring.scale.set(scale, scale, scale);
        sw.mat.opacity = (1 - t) * 0.8;
        const fScale = Math.max(0.01, (1 - t * 2.1) * 1.6);
        sw.flash.scale.setScalar(fScale);
        sw.flashMat.opacity = Math.max(0, 1 - t * 2.4);
      }

      // Update rising embers
      const eArr = emberGeo.attributes.position.array as Float32Array;
      for (let i = 0; i < emberCount; i++) {
        eArr[i * 3] -= dt * 0.85;
        eArr[i * 3 + 1] += dt * emberSpeeds[i];
        if (eArr[i * 3 + 1] > 16 || eArr[i * 3] < -28) {
          eArr[i * 3] = (Math.random() - 0.35) * 52;
          eArr[i * 3 + 1] = 0.1;
          eArr[i * 3 + 2] = -24 + Math.random() * 38;
        }
      }
      emberGeo.attributes.position.needsUpdate = true;

      renderer.render(scene, camera);
      scheduleNext();
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(swTimerId);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('resize', handleResize);

      tracers.forEach((tr) => tr.mat.dispose());
      shockwaves.forEach((sw) => {
        sw.mat.dispose();
        sw.flashMat.dispose();
      });
      beams.forEach((b) => b.mat.dispose());

      tracerGeo.dispose();
      shockRingGeo.dispose();
      flashSphereGeo.dispose();
      beamGeo.dispose();
      towerGeo.dispose();
      towerMat.dispose();
      beaconGeo.dispose();
      beaconMat.dispose();
      enemyBeaconMat.dispose();
      terrainGeo.dispose();
      terrainMat.dispose();
      emberGeo.dispose();
      emberMat.dispose();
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
  }, []);

  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden"
      style={{
        background:
          'radial-gradient(circle at 60% 34%, #11233b 0%, #07101e 56%, #040810 100%)',
      }}
    >
      {!webglFailed && <div ref={hostRef} className="absolute inset-0 h-full w-full" />}

      {/* Subtle Tactical Vignette & Left Command Readability Scrim */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(96deg, rgba(4,9,17,0.92) 0%, rgba(5,11,21,0.58) 42%, rgba(4,9,17,0.72) 100%)',
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(4,9,17,0.72) 0%, rgba(4,9,17,0.08) 38%, rgba(4,9,17,0.9) 100%)',
        }}
      />
    </div>
  );
};
