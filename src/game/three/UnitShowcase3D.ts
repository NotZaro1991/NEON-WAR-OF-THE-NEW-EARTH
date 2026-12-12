import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { SoundEngine } from '../audio/SoundEngine';
import {
  GeneratorAnimState,
  GeneratorMaterialConfig,
  GeneratorVfxToggles,
  UnitGeneratorRecord,
} from '../data/unitGeneratorDb';
import { WeaponType } from '../data/unitTemplates';
import {
  buildGeneratorUnitModel,
  createIndustrialArmorTextureSet,
  IndustrialArmorTextureSet,
  RiggedGeneratorUnit,
} from './UnitGeneratorModels';

export type ShowcaseCameraMode = 'showcase' | 'rts';

interface StudioVfxItem {
  mesh: THREE.Object3D;
  age: number;
  lifetime: number;
  vel: THREE.Vector3;
  kind: 'beam' | 'flash' | 'shockwave' | 'spark' | 'smoke' | 'debris';
  maxScale: number;
}

export interface UnitShowcase3DOptions {
  container: HTMLElement;
  unit: UnitGeneratorRecord;
  sound: SoundEngine;
  onFirePhaseChange?: (phaseLabel: string | null) => void;
}

/**
 * Interactive Three.js Both-Camera 3D Unit Generator Viewport.
 * Supports seamless switching between 360° Showcase Perspective Orbit Camera and RTS Isometric Orthographic Camera
 * on the EXACT same unit mesh, materials, 8 animation states, and 7-stage Ultra Cinematic VFX fire sequence.
 */
export class UnitShowcase3D {
  private readonly container: HTMLElement;
  private readonly sound: SoundEngine;
  private readonly onFirePhaseChange?: (phaseLabel: string | null) => void;

  private renderer!: THREE.WebGLRenderer;
  private scene!: THREE.Scene;
  private perspCamera!: THREE.PerspectiveCamera;
  private orthoCamera!: THREE.OrthographicCamera;
  private controls!: OrbitControls;
  private pmremGenerator!: THREE.PMREMGenerator;
  private envRT!: THREE.WebGLRenderTarget;
  private armorTextures!: IndustrialArmorTextureSet;
  private isSoftwareGl = false;

  private cameraMode: ShowcaseCameraMode = 'showcase';
  private autoRotate = true;
  private animState: GeneratorAnimState = 'Idle';
  private vfxToggles: GeneratorVfxToggles = {
    engine: true,
    weapon: true,
    projectile: true,
    impact: true,
    explosion: true,
    shield: true,
    damage: true,
    destruction: true,
  };

  private currentUnitRecord: UnitGeneratorRecord;
  private riggedUnit: RiggedGeneratorUnit | null = null;
  private unitHost = new THREE.Group();
  private fxGroup = new THREE.Group();
  private activeFx: StudioVfxItem[] = [];
  private turntableRing!: THREE.Mesh;

  // Cinematic 7-stage fire sequence timer
  private fireSeqTime = -1;
  private fireSeqFiredShot = false;
  private fireSeqImpacted = false;
  private barrelRecoil = 0;
  private damageSparkAccum = 0;
  private engineSmokeAccum = 0;
  private destroyedTriggered = false;
  private elapsed = 0;

  // Reusable vectors
  private readonly tmpVecA = new THREE.Vector3();
  private readonly tmpVecB = new THREE.Vector3();

  private rafId: number | null = null;
  private lastTimeMs = 0;
  private disposed = false;
  private resizeObserver: ResizeObserver | null = null;

  constructor(options: UnitShowcase3DOptions) {
    this.container = options.container;
    this.currentUnitRecord = options.unit;
    this.sound = options.sound;
    this.onFirePhaseChange = options.onFirePhaseChange;

    this.initScene();
    this.loadUnit(options.unit);

    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(this.container);

    this.lastTimeMs = performance.now();
    this.scheduleNextFrame();
  }

  private initScene(): void {
    const probeCanvas = document.createElement('canvas');
    const probeGl =
      probeCanvas.getContext('webgl2') ||
      probeCanvas.getContext('webgl') ||
      probeCanvas.getContext('experimental-webgl');
    if (probeGl && 'getParameter' in probeGl) {
      const gl = probeGl as WebGLRenderingContext;
      const dbg = gl.getExtension('WEBGL_debug_renderer_info');
      const rName = String(
        dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER),
      );
      this.isSoftwareGl = /swiftshader|llvmpipe|softpipe|mesa|software/i.test(rName);
    }

    const width = Math.max(1, this.container.clientWidth);
    const height = Math.max(1, this.container.clientHeight);

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
      alpha: false,
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.isSoftwareGl ? 1 : 2));
    this.renderer.setSize(width, height);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.addEventListener('webglcontextlost', this.handleContextLost, false);
    this.renderer.domElement.addEventListener('webglcontextrestored', this.handleContextRestored, false);
    this.container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x070c17);
    this.scene.fog = new THREE.FogExp2(0x070c17, 0.028);

    // Metallic IBL Environment tuned for chrome, titanium & clearcoat reflections
    this.pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    this.envRT = this.pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    this.scene.environment = this.envRT.texture;
    this.scene.environmentIntensity = 1.08;

    // Three-Point Industrial Studio Lighting Rig
    const hemi = new THREE.HemisphereLight(0x67e8f9, 0x0f172a, 0.7);
    this.scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff4e0, 1.9);
    keyLight.position.set(7, 11, 8);
    this.scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.35);
    rimLight.position.set(-8, 6, -7);
    this.scene.add(rimLight);

    const orangeAccent = new THREE.PointLight(0xff7a18, 1.1, 18, 1.5);
    orangeAccent.position.set(5, 3, -5);
    this.scene.add(orangeAccent);

    // 1. 360° Showcase Perspective Camera + OrbitControls
    const aspect = width / height;
    this.perspCamera = new THREE.PerspectiveCamera(40, aspect, 0.1, 160);
    this.perspCamera.position.set(5.4, 3.6, 5.8);

    this.controls = new OrbitControls(this.perspCamera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.07;
    this.controls.minDistance = 3.2;
    this.controls.maxDistance = 15;
    this.controls.maxPolarAngle = Math.PI * 0.48;
    this.controls.target.set(0, 1.0, 0);
    this.controls.update();

    // 2. RTS Isometric Orthographic Camera (Same scene, same unit, zero rebuild!)
    const halfH = 4.6;
    this.orthoCamera = new THREE.OrthographicCamera(
      -halfH * aspect,
      halfH * aspect,
      halfH,
      -halfH,
      0.1,
      160,
    );
    this.orthoCamera.position.set(14, 14, 14);
    this.orthoCamera.lookAt(0, 0.6, 0);

    // Industrial Hangar Turntable Platform
    this.buildHangarTurntable();

    this.armorTextures = createIndustrialArmorTextureSet(
      this.renderer.capabilities.getMaxAnisotropy(),
    );

    this.scene.add(this.unitHost);
    this.scene.add(this.fxGroup);
  }

  private buildHangarTurntable(): void {
    // Dark gunmetal hexagonal dais
    const dais = new THREE.Mesh(
      new THREE.CylinderGeometry(3.85, 4.15, 0.24, 32),
      new THREE.MeshStandardMaterial({
        color: 0x111827,
        metalness: 0.8,
        roughness: 0.42,
      }),
    );
    dais.position.y = -0.12;
    this.scene.add(dais);

    // Glowing calibration ring
    this.turntableRing = new THREE.Mesh(
      new THREE.RingGeometry(3.55, 3.74, 48),
      new THREE.MeshBasicMaterial({
        color: 0x00f0ff,
        transparent: true,
        opacity: 0.72,
        side: THREE.DoubleSide,
      }),
    );
    this.turntableRing.rotation.x = -Math.PI / 2;
    this.turntableRing.position.y = 0.015;
    this.scene.add(this.turntableRing);

    // Subtle warning orange inner tick ring
    const warnRing = new THREE.Mesh(
      new THREE.RingGeometry(2.55, 2.61, 48),
      new THREE.MeshBasicMaterial({
        color: 0xff7a18,
        transparent: true,
        opacity: 0.48,
        side: THREE.DoubleSide,
      }),
    );
    warnRing.rotation.x = -Math.PI / 2;
    warnRing.position.y = 0.012;
    this.scene.add(warnRing);

    // Hangar tactical floor grid
    const grid = new THREE.GridHelper(32, 32, 0x1e3a5f, 0x0f1c2e);
    grid.position.y = -0.24;
    this.scene.add(grid);
  }

  private clearUnitHost(): void {
    while (this.unitHost.children.length > 0) {
      const child = this.unitHost.children[0];
      this.unitHost.remove(child);
      child.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.geometry) mesh.geometry.dispose();
        if (mesh.material) {
          if (Array.isArray(mesh.material)) mesh.material.forEach((m) => m.dispose());
          else mesh.material.dispose();
        }
      });
    }
    this.riggedUnit = null;
  }

  loadUnit(unit: UnitGeneratorRecord): void {
    this.currentUnitRecord = unit;
    this.clearUnitHost();
    this.clearFx();
    this.fireSeqTime = -1;
    this.destroyedTriggered = false;
    this.onFirePhaseChange?.(null);

    this.riggedUnit = buildGeneratorUnitModel(unit, this.armorTextures);
    this.unitHost.add(this.riggedUnit.root);
    (this.turntableRing.material as THREE.MeshBasicMaterial).color.set(
      unit.materialConfig.energyCoreHex,
    );
  }

  updateMaterialConfig(cfg: GeneratorMaterialConfig): void {
    this.currentUnitRecord = { ...this.currentUnitRecord, materialConfig: cfg };
    this.riggedUnit?.updateMaterials(cfg);
    (this.turntableRing.material as THREE.MeshBasicMaterial).color.set(cfg.energyCoreHex);
  }

  setCameraMode(mode: ShowcaseCameraMode): void {
    this.cameraMode = mode;
    this.controls.enabled = mode === 'showcase';
  }

  setAutoRotate(enabled: boolean): void {
    this.autoRotate = enabled;
  }

  setAnimState(state: GeneratorAnimState): void {
    this.animState = state;
    this.destroyedTriggered = false;
    if (this.riggedUnit) {
      this.riggedUnit.chassis.visible = true;
      this.riggedUnit.chassis.rotation.set(0, 0, 0);
      this.riggedUnit.chassis.position.set(0, this.riggedUnit.isFlying ? this.riggedUnit.baseY : 0, 0);
    }
    if (state === 'Attack') {
      this.triggerCinematicFire();
    } else {
      this.fireSeqTime = -1;
      this.onFirePhaseChange?.(null);
    }
  }

  setVfxToggles(toggles: GeneratorVfxToggles): void {
    this.vfxToggles = toggles;
  }

  /**
   * Triggers the 7-stage Ultra Cinematic Fire Sequence (Section 6):
   * 1. Energy Charging -> 2. Barrel Glow -> 3. Muzzle Flash -> 4. Projectile -> 5. Impact -> 6. Shockwave -> 7. Aftermath Smoke
   */
  triggerCinematicFire(): void {
    this.fireSeqTime = 0;
    this.fireSeqFiredShot = false;
    this.fireSeqImpacted = false;
    this.onFirePhaseChange?.('1. Energy Charging · ชาร์จแกนพลังงาน');
  }

  private clearFx(): void {
    for (const fx of this.activeFx) {
      this.fxGroup.remove(fx.mesh);
      const m = fx.mesh as THREE.Mesh;
      if (m.geometry) m.geometry.dispose();
      if (m.material && !Array.isArray(m.material)) m.material.dispose();
    }
    this.activeFx = [];
  }

  private spawnVfxBeam(start: THREE.Vector3, end: THREE.Vector3, colorHex: string): void {
    const dir = this.tmpVecB.copy(end).sub(start);
    const len = Math.max(0.2, dir.length());
    const geo = new THREE.CylinderGeometry(0.09, 0.09, len, 8);
    geo.rotateX(Math.PI / 2);
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(colorHex),
      transparent: true,
      opacity: 0.96,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.copy(start).addScaledVector(dir, 0.5);
    mesh.lookAt(end);
    this.fxGroup.add(mesh);
    this.activeFx.push({
      mesh,
      age: 0,
      lifetime: 0.32,
      vel: new THREE.Vector3(),
      kind: 'beam',
      maxScale: 1,
    });
  }

  private spawnVfxFlash(pos: THREE.Vector3, colorHex: string, scale = 0.65): void {
    const mesh = new THREE.Mesh(
      new THREE.OctahedronGeometry(scale, 1),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(colorHex),
        transparent: true,
        opacity: 0.95,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    mesh.position.copy(pos);
    this.fxGroup.add(mesh);
    this.activeFx.push({
      mesh,
      age: 0,
      lifetime: 0.18,
      vel: new THREE.Vector3(),
      kind: 'flash',
      maxScale: scale * 2.2,
    });
  }

  private spawnVfxShockwave(pos: THREE.Vector3, colorHex: string, maxScale: number): void {
    const mesh = new THREE.Mesh(
      new THREE.RingGeometry(0.25, 0.52, 32),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(colorHex),
        transparent: true,
        opacity: 0.92,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(pos.x, 0.08, pos.z);
    this.fxGroup.add(mesh);
    this.activeFx.push({
      mesh,
      age: 0,
      lifetime: 0.55,
      vel: new THREE.Vector3(),
      kind: 'shockwave',
      maxScale,
    });
  }

  private spawnVfxSparks(pos: THREE.Vector3, count: number, colorHex: string): void {
    for (let i = 0; i < count; i++) {
      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.08, 0.08, 0.22),
        new THREE.MeshBasicMaterial({
          color: new THREE.Color(colorHex),
          transparent: true,
          opacity: 0.95,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      );
      mesh.position.copy(pos);
      const ang = Math.random() * Math.PI * 2;
      const spd = 2.2 + Math.random() * 4.5;
      this.fxGroup.add(mesh);
      this.activeFx.push({
        mesh,
        age: 0,
        lifetime: 0.45 + Math.random() * 0.35,
        vel: new THREE.Vector3(Math.cos(ang) * spd, 2.5 + Math.random() * 3.2, Math.sin(ang) * spd),
        kind: 'spark',
        maxScale: 1,
      });
    }
  }

  private spawnVfxSmoke(pos: THREE.Vector3, count: number, dark = false): void {
    for (let i = 0; i < count; i++) {
      const mesh = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.24, 0),
        new THREE.MeshBasicMaterial({
          color: dark ? 0x1e293b : 0x475569,
          transparent: true,
          opacity: 0.58,
          depthWrite: false,
        }),
      );
      mesh.position.set(
        pos.x + (Math.random() - 0.5) * 0.6,
        pos.y + Math.random() * 0.25,
        pos.z + (Math.random() - 0.5) * 0.6,
      );
      this.fxGroup.add(mesh);
      this.activeFx.push({
        mesh,
        age: 0,
        lifetime: 0.95 + Math.random() * 0.6,
        vel: new THREE.Vector3((Math.random() - 0.5) * 0.5, 1.3 + Math.random() * 0.8, (Math.random() - 0.5) * 0.5),
        kind: 'smoke',
        maxScale: 2.2,
      });
    }
  }

  private updateRigAnimation(dt: number): void {
    const rig = this.riggedUnit;
    if (!rig) return;
    const t = this.elapsed;
    const cfg = this.currentUnitRecord.materialConfig;

    // Auto turntable rotation in Showcase mode
    if (this.autoRotate && this.cameraMode === 'showcase' && this.animState !== 'Destroyed') {
      rig.root.rotation.y += dt * 0.35;
    }

    // Continuous rotor & radar spin
    const rotorSpeed = this.animState === 'Move' ? 14 : this.animState === 'Destroyed' ? 0 : 8.5;
    for (const r of rig.rotors) r.rotation.y += dt * rotorSpeed;
    if (rig.radar && this.animState !== 'Destroyed') rig.radar.rotation.y += dt * 1.9;

    // Warning beacon blink
    rig.warningMat.emissiveIntensity = 1.1 + Math.abs(Math.sin(t * 4.5)) * 1.8;

    // Base chassis vibration / hover
    const hoverAmp = rig.isFlying ? 0.14 : 0.012;
    const baseHoverY = rig.isFlying ? rig.baseY : 0;
    if (this.animState !== 'Destroyed') {
      rig.chassis.position.y = baseHoverY + Math.sin(t * (rig.isFlying ? 3.2 : 18)) * hoverAmp;
    }

    // State-specific kinematics
    if (this.animState === 'Move') {
      for (const w of rig.wheels) w.rotation.x += dt * 7.5;
      rig.legs.forEach((leg, i) => {
        leg.rotation.x = Math.sin(t * 6.5 + i * Math.PI) * 0.38;
      });
      rig.chassis.rotation.x = rig.isFlying ? 0.14 : Math.sin(t * 10) * 0.015;
    } else if (this.animState === 'Turn') {
      rig.turret.rotation.y = Math.sin(t * 1.8) * 1.05;
      rig.barrels.rotation.x = -0.14 + Math.sin(t * 2.4) * 0.14;
    } else if (this.animState === 'Reload') {
      rig.barrels.position.z = Math.sin(t * 5) * 0.12 - 0.1;
      rig.coreMat.emissiveIntensity = cfg.emissiveIntensity * (0.5 + 0.5 * Math.abs(Math.sin(t * 4)));
    } else if (this.animState === 'Damaged' || this.animState === 'Critical') {
      const severity = this.animState === 'Critical' ? 1.7 : 1.0;
      rig.chassis.rotation.z = Math.sin(t * 24) * 0.035 * severity;
      rig.chassis.rotation.x = Math.cos(t * 19) * 0.025 * severity;
      if (this.animState === 'Critical') {
        rig.warningMat.emissiveIntensity = 1.6 + Math.abs(Math.sin(t * 12)) * 2.0;
      }
      this.damageSparkAccum += dt;
      if (this.vfxToggles.damage && this.damageSparkAccum >= (this.animState === 'Critical' ? 0.18 : 0.35)) {
        this.damageSparkAccum = 0;
        this.spawnVfxSparks(new THREE.Vector3(0, baseHoverY + 1.1, 0), 5, '#fbbf24');
        this.spawnVfxSmoke(new THREE.Vector3(0, baseHoverY + 1.2, -0.3), 2, true);
      }
    } else if (this.animState === 'Deploy') {
      rig.chassis.position.y = Math.max(-0.08, baseHoverY - 0.12);
      rig.barrels.rotation.x = -0.38;
      rig.turret.rotation.y = Math.sin(t * 0.9) * 0.35;
    } else if (this.animState === 'Transform') {
      rig.chassis.position.y = baseHoverY + Math.sin(t * 2.4) * 0.25 + 0.18;
      rig.turret.rotation.y += dt * 1.4;
      rig.barrels.rotation.x = -0.25 + Math.sin(t * 3.2) * 0.22;
      rig.coreMat.emissiveIntensity = cfg.emissiveIntensity * (0.9 + 0.45 * Math.abs(Math.sin(t * 5)));
    } else if (this.animState === 'Destroyed') {
      if (!this.destroyedTriggered) {
        this.destroyedTriggered = true;
        if (this.vfxToggles.destruction || this.vfxToggles.explosion) {
          const origin = new THREE.Vector3(0, baseHoverY + 0.9, 0);
          this.spawnVfxFlash(origin, '#ff7a18', 1.35);
          this.spawnVfxShockwave(origin, '#f43f5e', 4.6);
          this.spawnVfxSparks(origin, 18, '#fb923c');
          this.spawnVfxSmoke(origin, 8, true);
          this.sound.playExplosion('large');
        }
      }
      rig.chassis.position.y = Math.max(-0.25, rig.chassis.position.y - dt * 1.8);
      rig.chassis.rotation.z = Math.min(0.45, rig.chassis.rotation.z + dt * 0.65);
      rig.chassis.rotation.x = Math.min(0.28, rig.chassis.rotation.x + dt * 0.4);
      this.damageSparkAccum += dt;
      if (this.vfxToggles.destruction && this.damageSparkAccum >= 0.45) {
        this.damageSparkAccum = 0;
        this.spawnVfxSmoke(new THREE.Vector3(0, 0.5, 0), 2, true);
      }
    } else {
      rig.chassis.rotation.x *= 0.9;
      rig.chassis.rotation.z *= 0.9;
      rig.legs.forEach((leg) => {
        leg.rotation.x *= 0.88;
      });
    }

    // Engine Exhaust FX during Idle / Move
    if (this.vfxToggles.engine && (this.animState === 'Idle' || this.animState === 'Move')) {
      this.engineSmokeAccum += dt;
      if (this.engineSmokeAccum >= 0.55) {
        this.engineSmokeAccum = 0;
        this.tmpVecA.set(0, baseHoverY + 0.8, -1.45).applyEuler(rig.root.rotation);
        this.spawnVfxSmoke(this.tmpVecA, 1, false);
      }
    }

    // Special State: Energy Shield Dome
    rig.shieldDome.visible = this.animState === 'Special' && this.vfxToggles.shield;
    if (rig.shieldDome.visible) {
      rig.shieldDome.rotation.y += dt * 0.9;
      const pulse = 1 + Math.sin(t * 5) * 0.03;
      rig.shieldDome.scale.set(pulse, pulse, pulse);
    }

    // Recoil spring return
    if (this.barrelRecoil > 0.001) {
      this.barrelRecoil = Math.max(0, this.barrelRecoil - dt * 1.8);
      rig.barrels.position.z -= this.barrelRecoil * 0.05;
    }

    // 7-Stage Ultra Cinematic Fire Sequence
    if (this.fireSeqTime >= 0) {
      this.fireSeqTime += dt;
      if (this.fireSeqTime < 0.45) {
        // Stage 1-2: Energy Charging & Barrel Glow
        const charge = this.fireSeqTime / 0.45;
        rig.coreMat.emissiveIntensity = cfg.emissiveIntensity * (1 + charge * 2.2);
        rig.barrelGlowMat.emissiveIntensity = 1.4 + charge * 5.0;
        if (this.fireSeqTime > 0.24) {
          this.onFirePhaseChange?.('2. Barrel Glow · สะสมพลังงานปากกระบอก');
        }
      } else if (!this.fireSeqFiredShot) {
        // Stage 3-4: Muzzle Flash + Projectile Beam + Recoil
        this.fireSeqFiredShot = true;
        this.barrelRecoil = 1.0;
        this.onFirePhaseChange?.('3–4. Muzzle Flash & Plasma Projectile · ยิงลำแสง');
        rig.barrels.updateWorldMatrix(true, false);
        const tips = rig.muzzleTips.length > 0 ? rig.muzzleTips : [new THREE.Vector3(0, 0.2, 2.0)];
        for (const tip of tips) {
          const worldTip = tip.clone().applyMatrix4(rig.barrels.matrixWorld);
          const forward = new THREE.Vector3(0, 0, 7.5)
            .applyQuaternion(rig.barrels.getWorldQuaternion(new THREE.Quaternion()));
          const targetPt = worldTip.clone().add(forward);
          targetPt.y = Math.max(0.15, targetPt.y * 0.35);

          if (this.vfxToggles.weapon) {
            this.spawnVfxFlash(worldTip, cfg.energyCoreHex, 0.55);
          }
          if (this.vfxToggles.projectile) {
            this.spawnVfxBeam(worldTip, targetPt, cfg.energyCoreHex);
          }
        }
        this.sound.playWeaponFire(WeaponType.Ion);
      } else if (this.fireSeqTime >= 0.65 && !this.fireSeqImpacted) {
        // Stage 5-7: Impact Explosion + Shockwave + Aftermath Smoke
        this.fireSeqImpacted = true;
        this.onFirePhaseChange?.('5–7. Impact, Shockwave & Aftermath · ระเบิดและคลื่นกระแทก');
        const forward = new THREE.Vector3(0, 0, 7.2).applyEuler(rig.root.rotation);
        const impactPos = new THREE.Vector3(forward.x, 0.35, forward.z);
        if (this.vfxToggles.impact) {
          this.spawnVfxSparks(impactPos, 14, '#ff7a18');
        }
        if (this.vfxToggles.explosion) {
          this.spawnVfxFlash(impactPos, cfg.energyCoreHex, 1.05);
          this.spawnVfxShockwave(impactPos, cfg.energyCoreHex, 3.6);
          this.spawnVfxSmoke(impactPos, 5, true);
          this.sound.playExplosion('medium');
        }
      } else if (this.fireSeqTime >= 1.55) {
        rig.coreMat.emissiveIntensity = cfg.emissiveIntensity;
        rig.barrelGlowMat.emissiveIntensity = Math.max(0.8, cfg.emissiveIntensity * 0.65);
        if (this.animState === 'Attack') {
          this.triggerCinematicFire(); // Loop cleanly in Attack state
        } else {
          this.fireSeqTime = -1;
          this.onFirePhaseChange?.(null);
        }
      }
    }
  }

  private updateVfx(dt: number): void {
    for (let i = this.activeFx.length - 1; i >= 0; i--) {
      const fx = this.activeFx[i];
      fx.age += dt;
      const p = fx.age / fx.lifetime;
      if (p >= 1) {
        this.fxGroup.remove(fx.mesh);
        const m = fx.mesh as THREE.Mesh;
        if (m.geometry) m.geometry.dispose();
        if (m.material && !Array.isArray(m.material)) m.material.dispose();
        this.activeFx.splice(i, 1);
        continue;
      }

      const mat = (fx.mesh as THREE.Mesh).material as THREE.MeshBasicMaterial;
      if (fx.kind === 'shockwave') {
        const s = 0.25 + p * fx.maxScale;
        fx.mesh.scale.set(s, s, s);
        mat.opacity = (1 - p) * 0.9;
      } else if (fx.kind === 'flash') {
        const s = 0.5 + p * fx.maxScale;
        fx.mesh.scale.set(s, s, s);
        mat.opacity = (1 - p) * 0.95;
      } else if (fx.kind === 'beam') {
        mat.opacity = (1 - p) * 0.95;
      } else if (fx.kind === 'spark') {
        fx.vel.y -= 9.5 * dt;
        fx.mesh.position.addScaledVector(fx.vel, dt);
        mat.opacity = 1 - p;
      } else if (fx.kind === 'smoke') {
        fx.mesh.position.addScaledVector(fx.vel, dt);
        const s = 1 + p * fx.maxScale;
        fx.mesh.scale.set(s, s, s);
        mat.opacity = (1 - p) * 0.55;
      }
    }
  }

  private readonly handleContextLost = (e: Event) => {
    e.preventDefault();
  };

  private readonly handleContextRestored = () => {
    this.handleResize();
  };

  private handleResize(): void {
    if (this.disposed) return;
    const width = Math.max(1, this.container.clientWidth);
    const height = Math.max(1, this.container.clientHeight);
    const aspect = width / height;

    this.perspCamera.aspect = aspect;
    this.perspCamera.updateProjectionMatrix();

    const halfH = 4.6;
    this.orthoCamera.left = -halfH * aspect;
    this.orthoCamera.right = halfH * aspect;
    this.orthoCamera.top = halfH;
    this.orthoCamera.bottom = -halfH;
    this.orthoCamera.updateProjectionMatrix();

    this.renderer.setSize(width, height);
  }

  private scheduleNextFrame(): void {
    if (this.disposed) return;
    this.rafId = requestAnimationFrame(this.tick);
  }

  private readonly tick = (nowMs: number) => {
    if (this.disposed) return;
    const dt = Math.min(0.06, Math.max(0.001, (nowMs - this.lastTimeMs) / 1000));
    this.lastTimeMs = nowMs;
    this.elapsed += dt;

    this.updateRigAnimation(dt);
    this.updateVfx(dt);

    if (this.cameraMode === 'showcase') {
      this.controls.update();
      this.renderer.render(this.scene, this.perspCamera);
    } else {
      this.renderer.render(this.scene, this.orthoCamera);
    }

    this.scheduleNextFrame();
  };

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    this.resizeObserver?.disconnect();
    this.controls.dispose();
    this.clearUnitHost();
    this.clearFx();
    this.armorTextures.dispose();
    this.envRT.dispose();
    this.pmremGenerator.dispose();

    const el = this.renderer.domElement;
    el.removeEventListener('webglcontextlost', this.handleContextLost);
    el.removeEventListener('webglcontextrestored', this.handleContextRestored);
    this.renderer.dispose();
    if (el.parentNode === this.container) this.container.removeChild(el);
  }
}
