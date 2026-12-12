import * as THREE from 'three';
import { BuildingTypeId } from '../data/buildingTemplates';
import { FactionId } from '../data/factions';
import { UNIT_TEMPLATES, UnitClassId } from '../data/unitTemplates';
import { buildArchitecturalBuildingModel } from './ArchitecturalBuildingModels';
import { buildInfantry60UnitModel } from './Infantry60Models';
import { buildRoster60UnitModel } from './Roster60Models';
import { getUnitTechTextures, UnitTechSurfaceKind } from './UnitTechTextures';
import {
  applyUltraFuturisticUnitRig,
  FACTION_ULTRA_STYLES,
  resolveUnitFactionId,
} from './UltraUnitRigSystem';
import {
  addEngineeredTurretHardware,
  buildEngineeredMainGunBarrel,
  buildEngineeredTrackedChassis,
  createErgonomicPauldronGeo,
  createSculptedCuirassGeo,
  createSlopedTankHullGeo,
  createStealthTurretGeo,
} from './MilitaryEngineeringKit';

export interface NeonBeamTextureSet {
  beamAlpha: THREE.CanvasTexture;
  neonHalo: THREE.CanvasTexture;
  deckDiffuse: THREE.CanvasTexture;
  deckRoughness: THREE.CanvasTexture;
}

/**
 * Shared real-time uniforms for the Cyberpunk Neon Pulse GLSL Shader
 * (calibrated to comfortable eye-friendly glow without harsh glare).
 */
export const neonShaderUniforms = {
  uTime: { value: 0 },
  uPulseSpeed: { value: 2.0 },
  uGlowBoost: { value: 0.22 },
};

/**
 * Creates crisp procedural PBR textures for the cyberpunk metallic grating deck
 * and volumetric light beams (inspired by classic Tiberian Sun + Neon Cyberpunk aesthetics).
 */
export function createProceduralTextureSet(maxAnisotropy: number): NeonBeamTextureSet {
  // 1. Metallic grating + neon circuit deck diffuse texture (512x512 seamless per tile)
  const diffCanvas = document.createElement('canvas');
  diffCanvas.width = 512;
  diffCanvas.height = 512;
  const ctx = diffCanvas.getContext('2d')!;

  ctx.fillStyle = '#d4dce8'; // Neutral bright base so biome tint multiplies cleanly
  ctx.fillRect(0, 0, 512, 512);

  // Outer beveled metallic frame
  ctx.strokeStyle = '#9aa8bd';
  ctx.lineWidth = 14;
  ctx.strokeRect(7, 7, 498, 498);

  // Inner recessed grating panel
  ctx.fillStyle = '#aeb9ca';
  ctx.fillRect(40, 40, 432, 432);

  // Metallic industrial grating slats
  ctx.fillStyle = '#7e8da3';
  for (let i = 52; i < 460; i += 24) {
    ctx.fillRect(i, 52, 8, 408);
    ctx.fillRect(52, i, 408, 6);
  }

  // Subtle corner bolts
  ctx.fillStyle = '#f1f5f9';
  const corners = [
    [26, 26],
    [486, 26],
    [26, 486],
    [486, 486],
  ];
  for (const [cx, cy] of corners) {
    ctx.beginPath();
    ctx.arc(cx, cy, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Fine circuit accent groove along outer edge
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  ctx.strokeRect(20, 20, 472, 472);

  const deckDiffuse = new THREE.CanvasTexture(diffCanvas);
  deckDiffuse.colorSpace = THREE.SRGBColorSpace;
  deckDiffuse.wrapS = THREE.RepeatWrapping;
  deckDiffuse.wrapT = THREE.RepeatWrapping;
  deckDiffuse.anisotropy = Math.min(8, maxAnisotropy);

  // 2. Roughness map matching the grating slats vs steel frame
  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = 256;
  roughCanvas.height = 256;
  const rctx = roughCanvas.getContext('2d')!;
  rctx.fillStyle = '#787878'; // Semi-glossy brushed steel frame
  rctx.fillRect(0, 0, 256, 256);
  rctx.fillStyle = '#c8c8c8'; // Rougher grating holes
  for (let i = 26; i < 230; i += 12) {
    rctx.fillRect(i, 26, 4, 204);
    rctx.fillRect(26, i, 204, 3);
  }
  const deckRoughness = new THREE.CanvasTexture(roughCanvas);
  deckRoughness.wrapS = THREE.RepeatWrapping;
  deckRoughness.wrapT = THREE.RepeatWrapping;
  deckRoughness.anisotropy = Math.min(4, maxAnisotropy);

  // 3. Soft vertical fade alpha texture for volumetric Command Core & Superweapon light beams
  const beamCanvas = document.createElement('canvas');
  beamCanvas.width = 64;
  beamCanvas.height = 256;
  const bctx = beamCanvas.getContext('2d')!;
  const grad = bctx.createLinearGradient(0, 256, 0, 0);
  grad.addColorStop(0.0, 'rgba(255,255,255,0.0)');
  grad.addColorStop(0.12, 'rgba(255,255,255,0.75)');
  grad.addColorStop(0.55, 'rgba(255,255,255,0.28)');
  grad.addColorStop(1.0, 'rgba(255,255,255,0.0)');
  bctx.fillStyle = grad;
  bctx.fillRect(0, 0, 64, 256);

  const beamAlpha = new THREE.CanvasTexture(beamCanvas);
  beamAlpha.wrapS = THREE.ClampToEdgeWrapping;
  beamAlpha.wrapT = THREE.ClampToEdgeWrapping;

  // 4. Soft Gaussian radial glow halo texture (mirrors GaussianBlur glow layer from PIL neon sprite)
  const haloCanvas = document.createElement('canvas');
  haloCanvas.width = 128;
  haloCanvas.height = 128;
  const hctx = haloCanvas.getContext('2d')!;
  const hGrad = hctx.createRadialGradient(64, 64, 4, 64, 64, 62);
  hGrad.addColorStop(0.0, 'rgba(255,255,255,0.85)');
  hGrad.addColorStop(0.35, 'rgba(255,255,255,0.38)');
  hGrad.addColorStop(0.7, 'rgba(255,255,255,0.1)');
  hGrad.addColorStop(1.0, 'rgba(255,255,255,0.0)');
  hctx.fillStyle = hGrad;
  hctx.fillRect(0, 0, 128, 128);
  const neonHalo = new THREE.CanvasTexture(haloCanvas);

  return { beamAlpha, neonHalo, deckDiffuse, deckRoughness };
}

function makeSteelMat(
  hex = 0x1b2230,
  roughness = 0.44,
  metalness = 0.78,
  techKind?: UnitTechSurfaceKind,
  circuitGlowHex?: number,
  circuitIntensity = 0.04,
  clearcoat = 0.22,
  iridescence = 0,
): THREE.MeshPhysicalMaterial {
  const tech = techKind ? getUnitTechTextures(techKind) : null;
  return new THREE.MeshPhysicalMaterial({
    color: hex,
    roughness,
    metalness,
    clearcoat,
    clearcoatRoughness: 0.34,
    iridescence,
    iridescenceIOR: 1.38,
    envMapIntensity: 1.14,
    ...(tech
      ? {
          map: tech.map,
          normalMap: tech.normalMap,
          normalScale: new THREE.Vector2(0.96, 0.96),
          roughnessMap: tech.roughnessMap,
          metalnessMap: tech.metalnessMap,
          ...(circuitGlowHex !== undefined
            ? {
                emissive: circuitGlowHex,
                emissiveMap: tech.emissiveMap,
                emissiveIntensity: Math.min(0.06, circuitIntensity * 0.2),
              }
            : {}),
        }
      : {}),
  });
}

function makeNeonMat(hex: number, intensity = 0.3): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color: hex,
    emissive: hex,
    emissiveIntensity: Math.min(0.45, intensity),
    roughness: 0.3,
    metalness: 0.2,
    toneMapped: true,
  });
}

/**
 * Custom GLSL Neon Pulse Glow Shader Material.
 * Realistic Sci-Fi Military restrained emissive strictly for energy cores, sensors & status lamps.
 */
export function makeNeonPulseShaderMat(hex: number, glowIntensity = 0.28): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: neonShaderUniforms.uTime,
      uPulseSpeed: neonShaderUniforms.uPulseSpeed,
      uGlowBoost: neonShaderUniforms.uGlowBoost,
      uNeonColor: { value: new THREE.Color(hex) },
      uGlowIntensity: { value: glowIntensity },
    },
    vertexShader: `
      varying vec3 vNormalView;
      varying vec3 vViewPos;
      void main() {
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vNormalView = normalize(normalMatrix * normal);
        vViewPos = -mvPos.xyz;
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uPulseSpeed;
      uniform float uGlowBoost;
      uniform vec3 uNeonColor;
      uniform float uGlowIntensity;
      varying vec3 vNormalView;
      varying vec3 vViewPos;
      void main() {
        float pulse = (sin(uTime * uPulseSpeed) * 0.12) + 0.88;
        vec3 n = normalize(vNormalView);
        vec3 v = normalize(vViewPos);
        float rim = pow(1.0 - abs(dot(n, v)), 1.7);
        float brightness = dot(uNeonColor, vec3(0.299, 0.587, 0.114));
        vec3 core = uNeonColor * (0.58 + rim * 0.22);
        vec3 glow = uNeonColor * max(0.22, brightness) * uGlowIntensity * pulse * uGlowBoost;
        gl_FragColor = vec4(core + glow * 0.18, 1.0);
      }
    `,
    toneMapped: true,
  });
}

/**
 * Builds composite multi-part realistic 3D architectural sci-fi buildings (grounded at y = 0)
 * using extruded chamfered slabs, vaulted arches, hyperbolic cooling towers, sawtooth skylights,
 * curtain-wall glass facades, and living battlefield animations.
 */
export function createBuildingModel(
  typeId: BuildingTypeId,
  teamColorNum: number,
  beamAlpha: THREE.CanvasTexture,
  factionId?: FactionId,
): THREE.Group {
  return buildArchitecturalBuildingModel(typeId, teamColorNum, beamAlpha, factionId);
}

/**
 * Builds a futuristic 3D Holographic Nano-Constructor Drone Rig around any structure under construction:
 * - Glowing holographic blueprint wireframe scaffolding cage
 * - Rising horizontal cyan laser fabrication scan ring
 * - 2 orbiting 3D futuristic stealth-tech Nano-Fabricator Drones projecting live assembly beams onto the rising building
 */
export function createFuturisticConstructionRig(
  widthTiles: number,
  heightTiles: number,
  teamColorNum: number,
): THREE.Group {
  const rig = new THREE.Group();
  const spanX = Math.max(1.1, widthTiles * 0.98);
  const spanZ = Math.max(1.1, heightTiles * 0.98);
  const cageH = 1.95;

  // 1. Holographic Blueprint Wireframe Cage
  const cageGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(spanX, cageH, spanZ));
  const cageMat = new THREE.LineBasicMaterial({
    color: 0x00f0ff,
    transparent: true,
    opacity: 0.78,
    toneMapped: false,
  });
  const cage = new THREE.LineSegments(cageGeo, cageMat);
  cage.position.y = cageH * 0.5 + 0.06;
  rig.add(cage);

  // 2. Rising Horizontal Laser Scan Ring
  const scanRingGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(spanX + 0.12, 0.05, spanZ + 0.12));
  const scanRingMat = new THREE.LineBasicMaterial({
    color: 0x38ff9c,
    transparent: true,
    opacity: 0.95,
    toneMapped: false,
  });
  const scanRing = new THREE.LineSegments(scanRingGeo, scanRingMat);
  scanRing.position.y = 0.25;
  rig.add(scanRing);

  // 3. Orbiting Futuristic 3D Nano-Constructor Drones (2 drones on opposite arcs)
  const orbitGroup = new THREE.Group();
  const droneBodyMat = makeSteelMat(0x1f2d42, 0.28, 0.84, 'cyber', teamColorNum, 0.38);
  const droneCyanMat = makeNeonMat(0x00f0ff, 1.35);
  const droneAmberMat = makeNeonMat(0xffc247, 1.25);
  const laserMat = new THREE.MeshBasicMaterial({
    color: 0x00f0ff,
    transparent: true,
    opacity: 0.72,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false,
  });

  const orbitR = Math.max(spanX, spanZ) * 0.68 + 0.28;
  const laserBeams: THREE.Mesh[] = [];
  for (let i = 0; i < 2; i++) {
    const angle = i * Math.PI;
    const drone = new THREE.Group();
    drone.position.set(Math.cos(angle) * orbitR, 1.55 + i * 0.28, Math.sin(angle) * orbitR);
    drone.lookAt(0, 0.85, 0);

    // Sleek faceted triangular sci-fi drone chassis
    const hull = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), droneBodyMat);
    hull.scale.set(1.35, 0.55, 1.55);
    drone.add(hull);

    // Hover propulsion halo ring
    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.022, 6, 16), droneCyanMat);
    halo.rotation.x = Math.PI / 2;
    halo.position.y = -0.04;
    drone.add(halo);

    // Dual articulated laser welder pincers
    for (const sx of [-0.12, 0.12]) {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.22), droneBodyMat);
      arm.position.set(sx, -0.05, 0.18);
      drone.add(arm);
    }

    // Welder emitter lens
    const emitter = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 8), droneAmberMat);
    emitter.position.set(0, -0.06, 0.26);
    drone.add(emitter);

    // Live volumetric laser assembly beam aimed toward building core
    const beamLen = orbitR * 0.92;
    const beamGeo = new THREE.CylinderGeometry(0.015, 0.055, beamLen, 8, 1, true);
    beamGeo.rotateX(Math.PI / 2);
    beamGeo.translate(0, 0, beamLen * 0.5);
    const beam = new THREE.Mesh(beamGeo, laserMat);
    beam.position.set(0, -0.06, 0.26);
    drone.add(beam);
    laserBeams.push(beam);

    orbitGroup.add(drone);
  }
  rig.add(orbitGroup);

  rig.userData.orbitGroup = orbitGroup;
  rig.userData.scanRing = scanRing;
  rig.userData.cageH = cageH;
  rig.userData.laserBeams = laserBeams;
  return rig;
}

/**
 * Builds realistic composite multi-part 3D Military & Cyberpunk RTS units
 * (tracks/wheels, reactive armor, gun mantlets, cockpit glass, contact shadows,
 * GLSL neon accents, plus 4 Special Units: StealthCommando, TeslaHoverTank,
 * ShieldAegisCarrier, and OrbitalDreadnought).
 */
export function createUnitModel(
  classId: UnitClassId,
  teamColorNum: number,
  neonHalo?: THREE.CanvasTexture,
  factionId?: FactionId,
): THREE.Group {
  const group = new THREE.Group();
  const baseTpl = UNIT_TEMPLATES[classId];
  const resolvedFaction = resolveUnitFactionId(baseTpl, factionId, teamColorNum);
  const ultraStyle = FACTION_ULTRA_STYLES[resolvedFaction];

  const isCyberUnit =
    classId === UnitClassId.StealthCommando ||
    classId === UnitClassId.TeslaHoverTank ||
    classId === UnitClassId.OrbitalDreadnought;
  const unitTechKind: UnitTechSurfaceKind = isCyberUnit
    ? 'obsidian_stealth'
    : ultraStyle.surfaceKind;
  const darkHull = makeSteelMat(
    ultraStyle.secondaryHex,
    ultraStyle.roughness + 0.06,
    Math.min(0.94, ultraStyle.metalness + 0.06),
    unitTechKind,
    teamColorNum,
    0.26,
    ultraStyle.clearcoat * 0.7,
    ultraStyle.iridescence * 0.65,
  );
  const armorPlate = makeSteelMat(
    ultraStyle.primaryHex,
    ultraStyle.roughness,
    ultraStyle.metalness,
    unitTechKind,
    teamColorNum,
    0.36,
    ultraStyle.clearcoat,
    ultraStyle.iridescence,
  );
  const gunmetal = makeSteelMat(
    ultraStyle.chromeTrimHex,
    0.16,
    0.94,
    unitTechKind,
    undefined,
    0,
    0.9,
    ultraStyle.iridescence * 0.3,
  );
  const treadRubber = makeSteelMat(0x11151f, 0.88, 0.08, undefined, undefined, 0, 0);
  const violetTurretMat = makeSteelMat(
    0x241748,
    0.22,
    0.82,
    'obsidian_stealth',
    0xa855f7,
    0.4,
    0.92,
    0.68,
  );
  const cockpitGlass = new THREE.MeshPhysicalMaterial({
    color: 0x072034,
    roughness: 0.05,
    metalness: 0.4,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    iridescence: 0.55,
    iridescenceIOR: 1.5,
    envMapIntensity: 1.6,
  });
  const copperCoil = makeSteelMat(0xc87d44, 0.24, 0.92, 'forged_steel', undefined, 0, 0.65);

  // Helper for high-detail articulated military exo-trooper figures (used across classic & faction infantry)
  const addEngineeredTrooper = (
    parent: THREE.Group,
    ox: number,
    oz: number,
    scale: number,
    suitMat: THREE.Material,
    plateMat: THREE.Material,
    helmMat: THREE.Material,
    visorGlow: THREE.Material,
    packMat: THREE.Material = darkHull,
  ): void => {
    const unit = new THREE.Group();
    unit.position.set(ox, 0, oz);
    unit.scale.setScalar(scale);

    // 2 Articulated exo-legs (thigh cuisse + hydraulic knee drum + shin greave + armored boot)
    for (const lx of [-0.044, 0.044]) {
      const thigh = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.095, 0.058), suitMat);
      thigh.position.set(lx, 0.145, 0.005);
      unit.add(thigh);
      const knee = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.058, 8), gunmetal);
      knee.rotation.z = Math.PI / 2;
      knee.position.set(lx, 0.098, 0.018);
      unit.add(knee);
      const shin = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.09, 0.055), plateMat);
      shin.position.set(lx, 0.055, 0);
      unit.add(shin);
      const boot = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.032, 0.085), treadRubber);
      boot.position.set(lx, 0.016, 0.014);
      unit.add(boot);
    }

    // Armored pelvis + sculpted V-tapered tactical ballistic cuirass
    const pelvis = new THREE.Mesh(new THREE.BoxGeometry(0.135, 0.045, 0.09), gunmetal);
    pelvis.position.set(0, 0.2, 0);
    unit.add(pelvis);

    const cuirass = new THREE.Mesh(createSculptedCuirassGeo(0.185, 0.165, 0.125), plateMat);
    cuirass.position.set(0, 0.22, 0);
    unit.add(cuirass);

    // Recessed chest core glow + gorget collar
    const chestCore = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.036, 0.024), visorGlow);
    chestCore.position.set(0, 0.31, 0.068);
    unit.add(chestCore);

    // Curved ergonomic shoulder pauldrons
    for (const sx of [-1, 1]) {
      const pauldron = new THREE.Mesh(createErgonomicPauldronGeo(0.082), plateMat);
      pauldron.position.set(sx * 0.105, 0.355, 0);
      if (sx < 0) pauldron.scale.x = -1;
      unit.add(pauldron);
    }

    // Dorsal power pack + whip comms antenna
    const pack = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.13, 0.068), packMat);
    pack.position.set(0, 0.31, -0.085);
    unit.add(pack);
    const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.007, 0.15, 5), gunmetal);
    ant.position.set(-0.04, 0.43, -0.095);
    unit.add(ant);

    // Sculpted ballistic helmet + clearcoat HUD visor
    const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 10), helmMat);
    helmet.scale.set(0.95, 1.0, 1.08);
    helmet.position.set(0, 0.44, 0.005);
    unit.add(helmet);
    const visorGlass = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.038, 0.044), cockpitGlass);
    visorGlass.position.set(0, 0.44, 0.056);
    unit.add(visorGlass);
    const visorLine = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.018, 0.02), visorGlow);
    visorLine.position.set(0, 0.44, 0.078);
    unit.add(visorLine);

    parent.add(unit);
  };

  const neonTeam = makeNeonPulseShaderMat(teamColorNum, 0.82);
  const neonMagenta = makeNeonPulseShaderMat(0xe879f9, 0.85);
  const neonGreen = makeNeonPulseShaderMat(0x34d399, 0.85);
  const neonViolet = makeNeonPulseShaderMat(0xa855f7, 0.88);
  const neonAmber = makeNeonPulseShaderMat(0xf59e0b, 0.82);
  const neonElectric = makeNeonPulseShaderMat(0x38bdf8, 0.9);
  const neonCrimson = makeNeonPulseShaderMat(0xf43f5e, 0.86);

  const tplMeta = UNIT_TEMPLATES[classId];
  const isAir = tplMeta.isAircraft;
  const isInfantry = tplMeta.producedBy === BuildingTypeId.Barracks;

  // Ground contact shadow disc (keeps every unit firmly grounded on bright snow, sand, and soil!)
  const shadowRadius =
    classId === UnitClassId.ApexExperimental || classId === UnitClassId.OrbitalDreadnought
      ? 0.72
      : isInfantry
        ? 0.38
        : 0.56;
  const contactShadow = new THREE.Mesh(
    new THREE.CircleGeometry(shadowRadius, 18),
    new THREE.MeshBasicMaterial({
      color: 0x020617,
      transparent: true,
      opacity: isAir ? 0.38 : 0.48,
      depthWrite: false,
    }),
  );
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.035;
  group.add(contactShadow);

  // Subtle low-glare under-glow halo beneath ground units
  if (neonHalo && !isAir) {
    const haloScale =
      classId === UnitClassId.ApexExperimental
        ? 1.6
        : isInfantry
          ? 0.8
          : 1.16;
    const halo = new THREE.Mesh(
      new THREE.PlaneGeometry(haloScale, haloScale),
      new THREE.MeshBasicMaterial({
        color: teamColorNum,
        map: neonHalo,
        transparent: true,
        opacity: 0.14,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    halo.rotation.x = -Math.PI / 2;
    halo.position.y = 0.046;
    group.add(halo);
  }

  switch (classId) {
    case UnitClassId.AegisTank: {
      // Next-Gen Engineered Heavy MBT: Rhomboidal Track Pods, ERA Skirts, Sloped Composite Hull, Faceted Arrowhead Turret & Twin Engineered Rail-Plasma Cannons
      buildEngineeredTrackedChassis({
        group,
        width: 0.8,
        length: 1.1,
        bulk: 1.0,
        isIron: false,
        isVoid: false,
        hullMat: darkHull,
        plateMat: armorPlate,
        darkMetal: treadRubber,
        gunmetal,
        glowPrimary: neonTeam,
        glowProfile: neonElectric,
      });

      // INDEPENDENT ARTICULATED TURRET GROUP
      const turretGroup = new THREE.Group();
      turretGroup.position.set(0, 0.43, -0.02);

      const turretRing = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.31, 0.06, 12), gunmetal);
      turretRing.position.y = -0.04;
      turretGroup.add(turretRing);

      const turretBody = new THREE.Mesh(
        createStealthTurretGeo(0.58, 0.72, 0.22, 'arrowhead'),
        violetTurretMat,
      );
      turretBody.position.set(0, -0.02, 0.02);
      turretGroup.add(turretBody);

      const magentaRim = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.035, 0.48), neonMagenta);
      magentaRim.position.set(0, 0.125, -0.04);
      turretGroup.add(magentaRim);

      addEngineeredTurretHardware(
        turretGroup,
        0.58,
        0.72,
        1.0,
        armorPlate,
        gunmetal,
        treadRubber,
        neonElectric,
        neonTeam,
        cockpitGlass,
      );

      // RECOILING BARREL ASSEMBLY
      const barrelGroup = new THREE.Group();
      barrelGroup.position.set(0, 0.02, 0.24);

      const mantlet = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.15, 0.18), gunmetal);
      barrelGroup.add(mantlet);

      for (const bx of [-0.1, 0.1]) {
        buildEngineeredMainGunBarrel(
          barrelGroup,
          0.78,
          0.036,
          bx,
          0,
          0.04,
          gunmetal,
          armorPlate,
          neonTeam,
        );
      }

      turretGroup.add(barrelGroup);
      group.add(turretGroup);
      group.userData.turret = turretGroup;
      group.userData.barrels = barrelGroup;
      group.userData.muzzleOffset = new THREE.Vector3(0, 0.48, 1.06);
      break;
    }

    case UnitClassId.VanguardWalker: {
      // Futuristic Bipedal Mech: Articulated Hydraulic Legs (Walking Gait) + Rotating Armored Torso + Dual Recoiling Autocannons
      const legs: THREE.Group[] = [];
      for (const sx of [-0.22, 0.22]) {
        const legPivot = new THREE.Group();
        legPivot.position.set(sx, 0.52, 0);

        const thigh = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.24, 0.18), armorPlate);
        thigh.rotation.x = 0.22;
        thigh.position.set(0, -0.09, 0.02);
        legPivot.add(thigh);

        const knee = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.17, 10), gunmetal);
        knee.rotation.z = Math.PI / 2;
        knee.position.set(0, -0.2, 0.06);
        legPivot.add(knee);

        const kneeGlow = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.04, 0.06), neonTeam);
        kneeGlow.position.set(0, -0.2, 0.13);
        legPivot.add(kneeGlow);

        const shin = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.28, 0.17), darkHull);
        shin.rotation.x = -0.18;
        shin.position.set(0, -0.34, 0);
        legPivot.add(shin);

        const foot = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.08, 0.34), treadRubber);
        foot.position.set(0, -0.48, 0.06);
        legPivot.add(foot);

        group.add(legPivot);
        legs.push(legPivot);
      }

      const pelvis = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.13, 0.36), gunmetal);
      pelvis.position.y = 0.54;
      group.add(pelvis);

      // Rotating upper mech torso acts as turret
      const turretGroup = new THREE.Group();
      turretGroup.position.set(0, 0.62, 0);

      const torso = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.36, 0.48), armorPlate);
      torso.position.y = 0.16;
      turretGroup.add(torso);

      const shoulderTrim = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.07, 0.38), darkHull);
      shoulderTrim.position.y = 0.36;
      turretGroup.add(shoulderTrim);

      const cockpit = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.15, 0.12), cockpitGlass);
      cockpit.position.set(0, 0.2, 0.24);
      turretGroup.add(cockpit);

      const visor = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.055, 0.06), neonTeam);
      visor.position.set(0, 0.21, 0.28);
      turretGroup.add(visor);

      const reactorPack = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.3, 0.2), darkHull);
      reactorPack.position.set(0, 0.16, -0.3);
      turretGroup.add(reactorPack);

      const reactorCore = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.22, 10), neonElectric);
      reactorCore.position.set(0, 0.18, -0.38);
      turretGroup.add(reactorCore);

      // Shoulder missile pod
      const podRack = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.24), gunmetal);
      podRack.position.set(-0.24, 0.44, -0.04);
      turretGroup.add(podRack);

      const barrelGroup = new THREE.Group();
      for (const sx of [-0.4, 0.4]) {
        const armPod = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.2, 0.36), gunmetal);
        armPod.position.set(sx, 0.16, 0.08);
        barrelGroup.add(armPod);

        const cannon = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.052, 0.56, 8), neonTeam);
        cannon.rotation.x = Math.PI / 2;
        cannon.position.set(sx, 0.16, 0.42);
        barrelGroup.add(cannon);
      }
      turretGroup.add(barrelGroup);
      group.add(turretGroup);

      group.userData.legs = legs;
      group.userData.turret = turretGroup;
      group.userData.barrels = barrelGroup;
      group.userData.muzzleOffset = new THREE.Vector3(0, 0.78, 0.72);
      break;
    }

    case UnitClassId.SpecterSkimmer: {
      // Sleek Futuristic Hover-Skimmer with Vector Thrusters & Independent Recon Turret
      const hoverGroup = new THREE.Group();
      const hull = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.96, 4), armorPlate);
      hull.rotation.x = Math.PI / 2;
      hull.rotation.z = Math.PI / 4;
      hull.position.y = 0.24;
      hoverGroup.add(hull);

      const canopy = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.12, 0.36), cockpitGlass);
      canopy.position.set(0, 0.35, 0.06);
      hoverGroup.add(canopy);

      const wingBar = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.06, 0.24), darkHull);
      wingBar.position.set(0, 0.22, -0.14);
      hoverGroup.add(wingBar);

      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.045, 0.08), neonTeam);
      stripe.position.set(0, 0.26, -0.14);
      hoverGroup.add(stripe);

      for (const sx of [-0.18, 0.18]) {
        const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.075, 0.16, 8), neonTeam);
        nozzle.rotation.x = Math.PI / 2;
        nozzle.position.set(sx, 0.2, -0.48);
        hoverGroup.add(nozzle);
      }

      const turretGroup = new THREE.Group();
      turretGroup.position.set(0, 0.38, -0.14);
      const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.1, 8), gunmetal);
      turretGroup.add(pod);
      const barrelGroup = new THREE.Group();
      const pulseGun = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.032, 0.42, 8), neonElectric);
      pulseGun.rotation.x = Math.PI / 2;
      pulseGun.position.set(0, 0.02, 0.2);
      barrelGroup.add(pulseGun);
      turretGroup.add(barrelGroup);
      hoverGroup.add(turretGroup);

      group.add(hoverGroup);
      group.userData.hoverBody = hoverGroup;
      group.userData.turret = turretGroup;
      group.userData.barrels = barrelGroup;
      group.userData.muzzleOffset = new THREE.Vector3(0, 0.4, 0.42);
      break;
    }

    case UnitClassId.NeonHarvester: {
      // AAA 6-Wheel Heavy Armored Mineral Harvester with REAL 3D Dynamic Cargo System:
      // - Suspension chassis group (squats visibly under heavy mineral load)
      // - Open-bed armored dump hopper with metallic ribbed floor & hydraulic dump pivot
      // - 14 sculpted 3D faceted crystal/mineral ore chunks (EMPTY = 0 visible, LOADED = progressive pile)
      // - Articulated front hydraulic mining scoop/drill arms for LOADING animation
      const wheels: THREE.Object3D[] = [];
      for (const sx of [-0.4, 0.4]) {
        for (const wz of [-0.36, 0.0, 0.36]) {
          const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.145, 0.135, 14), treadRubber);
          wheel.rotation.z = Math.PI / 2;
          wheel.position.set(sx, 0.145, wz);
          const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.064, 0.15, 8), gunmetal);
          wheel.add(hub);
          group.add(wheel);
          wheels.push(wheel);
        }
      }

      // Suspension chassis group: squats under cargo weight during transport
      const chassisGroup = new THREE.Group();
      chassisGroup.position.set(0, 0, 0);
      group.add(chassisGroup);

      const chassis = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.2, 1.08), darkHull);
      chassis.position.y = 0.22;
      chassisGroup.add(chassis);

      // Side armor mudguards & heavy industrial side bumper rails
      for (const sx of [-0.39, 0.39]) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.08, 0.96), gunmetal);
        rail.position.set(sx, 0.29, 0.0);
        chassisGroup.add(rail);
      }

      // Armored forward cockpit cab with visor & faction badge strip
      const cab = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.28, 0.35), armorPlate);
      cab.position.set(0, 0.44, 0.33);
      chassisGroup.add(cab);

      const cabRoof = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.05, 0.28), darkHull);
      cabRoof.position.set(0, 0.59, 0.31);
      chassisGroup.add(cabRoof);

      const windshield = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.11, 0.05), cockpitGlass);
      windshield.position.set(0, 0.47, 0.51);
      chassisGroup.add(windshield);

      const cabStatusBar = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.028, 0.04), neonTeam);
      cabStatusBar.position.set(0, 0.37, 0.515);
      chassisGroup.add(cabStatusBar);

      // Twin rear hydraulic dump cylinders connecting chassis to tilting bed
      const hydraulicCylinders: THREE.Object3D[] = [];
      for (const sx of [-0.22, 0.22]) {
        const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, 0.22, 8), gunmetal);
        cyl.position.set(sx, 0.32, 0.02);
        cyl.rotation.x = 0.28;
        chassisGroup.add(cyl);
        hydraulicCylinders.push(cyl);
      }

      // Articulated 3D Dump Hopper Bed pivoted at rear hinge (tilts backward to unload!)
      const hopperPivot = new THREE.Group();
      hopperPivot.position.set(0, 0.33, -0.5);
      chassisGroup.add(hopperPivot);

      // Ribbed metallic cargo bed floor (clearly visible in EMPTY state)
      const bedFloor = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.05, 0.62), darkHull);
      bedFloor.position.set(0, 0.025, 0.3);
      hopperPivot.add(bedFloor);

      for (let r = 0; r < 5; r++) {
        const rib = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.022, 0.035), gunmetal);
        rib.position.set(0, 0.058, 0.08 + r * 0.11);
        hopperPivot.add(rib);
      }

      // Open-top armored side walls, front bulkhead & hinged rear tailgate (EMPTY bed clearly readable)
      const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.22, 0.62), armorPlate);
      leftWall.position.set(-0.31, 0.14, 0.3);
      hopperPivot.add(leftWall);

      const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.22, 0.62), armorPlate);
      rightWall.position.set(0.31, 0.14, 0.3);
      hopperPivot.add(rightWall);

      const frontBulkhead = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.24, 0.06), gunmetal);
      frontBulkhead.position.set(0, 0.15, 0.59);
      hopperPivot.add(frontBulkhead);

      const tailgatePivot = new THREE.Group();
      tailgatePivot.position.set(0, 0.23, 0.0);
      const tailgate = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.16, 0.04), gunmetal);
      tailgate.position.set(0, -0.08, 0.01);
      tailgatePivot.add(tailgate);
      hopperPivot.add(tailgatePivot);

      // Subtle cargo fill indicator LED strip on side of hopper
      const cargoLedMat = new THREE.MeshStandardMaterial({
        color: 0x334155,
        emissive: 0x10b981,
        emissiveIntensity: 0.0,
        roughness: 0.35,
        metalness: 0.4,
      });
      for (const sx of [-0.345, 0.345]) {
        const led = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.03, 0.38), cargoLedMat);
        led.position.set(sx, 0.19, 0.3);
        hopperPivot.add(led);
      }

      // 3D Dynamic Mineral Ore Cargo Pile: 14 sculpted crystal/mineral chunks inside the open bed
      // All chunks start hidden (EMPTY STATE = 100% empty metal hopper floor!)
      const oreGroup = new THREE.Group();
      oreGroup.position.set(0, 0.06, 0.3);
      hopperPivot.add(oreGroup);

      const oreMineralMat = new THREE.MeshPhysicalMaterial({
        color: 0x26b87a,
        emissive: 0x0f9f63,
        emissiveIntensity: 0.22,
        roughness: 0.24,
        metalness: 0.38,
        clearcoat: 0.55,
        clearcoatRoughness: 0.22,
        flatShading: true,
      });
      const oreRockMat = new THREE.MeshStandardMaterial({
        color: 0x4b5c58,
        emissive: 0x0b5e3c,
        emissiveIntensity: 0.08,
        roughness: 0.72,
        metalness: 0.34,
        flatShading: true,
      });

      const oreGeoCrystal = new THREE.DodecahedronGeometry(0.095, 0);
      const oreGeoShard = new THREE.OctahedronGeometry(0.088, 0);

      // Deterministic natural stacked ore positions (strictly bounded inside [-0.21..0.21] x [-0.21..0.21])
      const oreLayout: Array<[number, number, number, number, number, number, boolean]> = [
        // Bottom bed layer (6 chunks)
        [-0.14, 0.055, -0.14, 1.05, 0.76, 0.95, false],
        [0.02, 0.055, -0.15, 0.96, 0.82, 1.02, true],
        [0.15, 0.055, -0.12, 1.0, 0.74, 0.92, false],
        [-0.15, 0.055, 0.08, 1.02, 0.78, 0.98, true],
        [0.0, 0.06, 0.06, 1.12, 0.85, 1.04, false],
        [0.15, 0.055, 0.1, 0.96, 0.8, 0.96, true],
        // Mid stacked layer (5 chunks)
        [-0.1, 0.135, -0.05, 0.92, 0.88, 0.94, true],
        [0.08, 0.135, -0.06, 0.98, 0.9, 0.92, true],
        [-0.08, 0.14, 0.12, 0.9, 0.84, 0.9, false],
        [0.1, 0.14, 0.11, 0.94, 0.86, 0.94, true],
        [0.0, 0.145, 0.01, 1.04, 0.92, 1.0, true],
        // Upper crown heap (3 crystal-rich chunks)
        [-0.05, 0.215, -0.02, 0.86, 0.95, 0.84, true],
        [0.06, 0.215, 0.04, 0.88, 0.92, 0.82, true],
        [0.0, 0.255, 0.01, 0.76, 1.04, 0.78, true],
      ];

      const oreChunks: THREE.Mesh[] = [];
      for (let i = 0; i < oreLayout.length; i++) {
        const [ox, oy, oz, sx, sy, sz, isCrystal] = oreLayout[i];
        const chunk = new THREE.Mesh(
          isCrystal ? oreGeoShard : oreGeoCrystal,
          isCrystal ? oreMineralMat : oreRockMat,
        );
        chunk.position.set(ox, oy, oz);
        chunk.scale.set(sx, sy, sz);
        chunk.rotation.set(0.35 * i, 0.72 * i, 0.28 * (i % 4));
        chunk.visible = false;
        chunk.userData.basePos = new THREE.Vector3(ox, oy, oz);
        chunk.userData.baseScale = new THREE.Vector3(sx, sy, sz);
        oreGroup.add(chunk);
        oreChunks.push(chunk);
      }

      // Articulated front hydraulic mining scoop / drill arms (animated during Harvesting/Loading)
      const scoopArms: THREE.Object3D[] = [];
      for (const sx of [-0.28, 0.28]) {
        const armPivot = new THREE.Group();
        armPivot.position.set(sx, 0.22, 0.52);

        const boom = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.11, 0.28), gunmetal);
        boom.position.set(0, -0.03, 0.12);
        armPivot.add(boom);

        const scoopHead = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.14), armorPlate);
        scoopHead.position.set(0, -0.06, 0.28);
        armPivot.add(scoopHead);

        const laserBit = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.038, 0.12, 8), neonGreen);
        laserBit.rotation.x = Math.PI / 2;
        laserBit.position.set(0, -0.06, 0.38);
        armPivot.add(laserBit);

        chassisGroup.add(armPivot);
        scoopArms.push(armPivot);
      }

      group.userData.wheels = wheels;
      group.userData.harvesterChassisGroup = chassisGroup;
      group.userData.harvesterHopperPivot = hopperPivot;
      group.userData.harvesterTailgatePivot = tailgatePivot;
      group.userData.harvesterOreGroup = oreGroup;
      group.userData.harvesterOreChunks = oreChunks;
      group.userData.harvesterScoopArms = scoopArms;
      group.userData.harvesterCargoLedMat = cargoLedMat;
      break;
    }

    case UnitClassId.StriderInfantry: {
      // 3-Trooper Engineered Cyber Exo-Squad with articulated exo-legs, sculpted cuirasses & rail rifles
      const offsets: Array<[number, number]> = [
        [0, 0.18],
        [-0.22, -0.14],
        [0.22, -0.14],
      ];
      for (const [ox, oz] of offsets) {
        addEngineeredTrooper(group, ox, oz, 0.96, treadRubber, armorPlate, darkHull, neonTeam);

        const rifle = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.048, 0.32), gunmetal);
        rifle.position.set(ox + 0.095, 0.29, oz + 0.13);
        group.add(rifle);
        const optic = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.024, 0.065), armorPlate);
        optic.position.set(ox + 0.095, 0.325, oz + 0.11);
        group.add(optic);
        const barrelGlow = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.022, 0.16), neonTeam);
        barrelGlow.position.set(ox + 0.095, 0.295, oz + 0.27);
        group.add(barrelGlow);
      }
      group.userData.muzzleOffset = new THREE.Vector3(0, 0.34, 0.5);
      break;
    }

    case UnitClassId.PrismCrawler: {
      // Engineered Tracked Prism Siege Artillery with hydraulic stabilizer spades & beveled prism turret
      buildEngineeredTrackedChassis({
        group,
        width: 0.8,
        length: 1.12,
        bulk: 1.0,
        isIron: false,
        isVoid: false,
        hullMat: darkHull,
        plateMat: armorPlate,
        darkMetal: treadRubber,
        gunmetal,
        glowPrimary: neonAmber,
        glowProfile: neonTeam,
      });

      for (const sx of [-0.3, 0.3]) {
        const spade = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.22, 0.14), gunmetal);
        spade.rotation.x = -0.45;
        spade.position.set(sx, 0.11, -0.62);
        group.add(spade);
        const piston = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.03, 0.26, 6), armorPlate);
        piston.rotation.x = Math.PI / 2 - 0.35;
        piston.position.set(sx, 0.2, -0.52);
        group.add(piston);
      }

      const turretGroup = new THREE.Group();
      turretGroup.position.set(0, 0.43, -0.08);

      const mount = new THREE.Mesh(
        createStealthTurretGeo(0.56, 0.64, 0.26, 'siege_heavy'),
        armorPlate,
      );
      turretGroup.add(mount);

      addEngineeredTurretHardware(
        turretGroup,
        0.56,
        0.64,
        1.0,
        armorPlate,
        gunmetal,
        treadRubber,
        neonAmber,
        neonTeam,
        cockpitGlass,
      );

      const barrelGroup = new THREE.Group();
      barrelGroup.position.set(0, 0.12, 0.12);
      barrelGroup.rotation.x = -0.48;

      const cradle = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, 0.28), gunmetal);
      cradle.position.set(0, 0.04, 0.2);
      barrelGroup.add(cradle);

      buildEngineeredMainGunBarrel(
        barrelGroup,
        1.08,
        0.068,
        0,
        0.04,
        0.16,
        gunmetal,
        armorPlate,
        neonAmber,
      );

      for (const cz of [0.46, 0.78, 1.04]) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.02, 8, 16), neonTeam);
        ring.position.set(0, 0.04, cz);
        barrelGroup.add(ring);
      }

      turretGroup.add(barrelGroup);
      group.add(turretGroup);
      group.userData.turret = turretGroup;
      group.userData.barrels = barrelGroup;
      group.userData.muzzleOffset = new THREE.Vector3(0, 0.96, 0.76);
      break;
    }

    case UnitClassId.ValkyrieDrone: {
      // Sleek Swept-Wing Stealth Attack Jet with twin plasma thrusters & under-wing missile pods
      const airGroup = new THREE.Group();
      airGroup.position.y = 1.68;

      const fuselage = new THREE.Mesh(new THREE.ConeGeometry(0.24, 1.12, 4), darkHull);
      fuselage.rotation.x = Math.PI / 2;
      fuselage.rotation.z = Math.PI / 4;
      airGroup.add(fuselage);

      const canopy = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.1, 0.38), cockpitGlass);
      canopy.position.set(0, 0.12, 0.14);
      airGroup.add(canopy);

      const wings = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.055, 0.38), armorPlate);
      wings.position.z = -0.1;
      airGroup.add(wings);

      for (const sx of [-0.46, 0.46]) {
        const missilePod = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.36, 8), gunmetal);
        missilePod.rotation.x = Math.PI / 2;
        missilePod.position.set(sx, -0.05, 0.02);
        airGroup.add(missilePod);
      }

      const tailFinL = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.24, 0.24), armorPlate);
      tailFinL.position.set(-0.24, 0.13, -0.36);
      tailFinL.rotation.z = 0.28;
      airGroup.add(tailFinL);

      const tailFinR = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.24, 0.24), armorPlate);
      tailFinR.position.set(0.24, 0.13, -0.36);
      tailFinR.rotation.z = -0.28;
      airGroup.add(tailFinR);

      const wingTips = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.06, 0.08), neonTeam);
      wingTips.position.z = -0.14;
      airGroup.add(wingTips);

      for (const sx of [-0.14, 0.14]) {
        const burner = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.068, 0.18, 8), neonElectric);
        burner.rotation.x = Math.PI / 2;
        burner.position.set(sx, 0, -0.54);
        airGroup.add(burner);
      }

      group.add(airGroup);
      group.userData.hoverBody = airGroup;
      group.userData.muzzleOffset = new THREE.Vector3(0, 1.65, 0.52);
      break;
    }

    case UnitClassId.ApexExperimental: {
      // Colossal Engineered Experimental Siege Juggernaut with Sloped Hull, Beveled Heavy Turret & Twin Heavy Rail-Plasma Cannons
      buildEngineeredTrackedChassis({
        group,
        width: 0.98,
        length: 1.32,
        bulk: 1.08,
        isIron: true,
        isVoid: false,
        hullMat: darkHull,
        plateMat: armorPlate,
        darkMetal: treadRubber,
        gunmetal,
        glowPrimary: neonTeam,
        glowProfile: neonViolet,
      });

      const turretGroup = new THREE.Group();
      turretGroup.position.set(0, 0.48, -0.02);

      const upper = new THREE.Mesh(
        createStealthTurretGeo(0.84, 0.88, 0.32, 'siege_heavy'),
        armorPlate,
      );
      upper.position.y = 0.04;
      turretGroup.add(upper);

      addEngineeredTurretHardware(
        turretGroup,
        0.84,
        0.88,
        1.05,
        armorPlate,
        gunmetal,
        treadRubber,
        neonViolet,
        neonTeam,
        cockpitGlass,
      );

      const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), neonViolet);
      core.position.y = 0.42;
      turretGroup.add(core);
      group.userData.spinPart = core;

      const barrelGroup = new THREE.Group();
      for (const sx of [-0.34, 0.34]) {
        const gunHouse = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 0.38), gunmetal);
        gunHouse.position.set(sx, 0.08, 0.26);
        barrelGroup.add(gunHouse);
        buildEngineeredMainGunBarrel(
          barrelGroup,
          1.02,
          0.068,
          sx,
          0.08,
          0.34,
          gunmetal,
          armorPlate,
          neonViolet,
        );
      }
      turretGroup.add(barrelGroup);
      group.add(turretGroup);

      group.userData.turret = turretGroup;
      group.userData.barrels = barrelGroup;
      group.userData.muzzleOffset = new THREE.Vector3(0, 0.64, 1.32);
      break;
    }

    // ── 4 SPECIAL UNITS ────────────────────────────────────────────────────

    case UnitClassId.StealthCommando: {
      const cloakArmor = makeSteelMat(0x1a2234, 0.38, 0.62, 'cyber');
      const cloakCape = makeSteelMat(0x111827, 0.78, 0.15);
      const cloakMaterials: THREE.Material[] = [cloakArmor, cloakCape, gunmetal];

      addEngineeredTrooper(group, 0, 0, 1.18, cloakArmor, cloakArmor, cloakArmor, neonElectric, cloakCape);

      const cape = new THREE.Mesh(new THREE.ConeGeometry(0.21, 0.44, 6), cloakCape);
      cape.position.set(0, 0.32, -0.1);
      cape.rotation.x = 0.22;
      group.add(cape);

      const barrelGroup = new THREE.Group();
      const rifleStock = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.072, 0.56), gunmetal);
      rifleStock.position.set(0.145, 0.36, 0.24);
      barrelGroup.add(rifleStock);
      const scope = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.02, 0.16, 8), cloakArmor);
      scope.rotation.x = Math.PI / 2;
      scope.position.set(0.145, 0.425, 0.22);
      barrelGroup.add(scope);
      const laserBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.022, 0.48, 8), neonMagenta);
      laserBarrel.rotation.x = Math.PI / 2;
      laserBarrel.position.set(0.145, 0.37, 0.64);
      barrelGroup.add(laserBarrel);
      const suppressor = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.14, 8), gunmetal);
      suppressor.rotation.x = Math.PI / 2;
      suppressor.position.set(0.145, 0.37, 0.84);
      barrelGroup.add(suppressor);
      group.add(barrelGroup);

      group.userData.barrels = barrelGroup;
      group.userData.cloakMaterials = cloakMaterials;
      group.userData.muzzleOffset = new THREE.Vector3(0.145, 0.38, 0.9);
      break;
    }

    case UnitClassId.TeslaHoverTank: {
      // Engineered High-Voltage Tesla Tank with Tracked Composite Hull, Faceted Coil Turret & Spinning Discharge Orb
      buildEngineeredTrackedChassis({
        group,
        width: 0.8,
        length: 1.08,
        bulk: 1.0,
        isIron: false,
        isVoid: false,
        hullMat: darkHull,
        plateMat: armorPlate,
        darkMetal: treadRubber,
        gunmetal,
        glowPrimary: neonElectric,
        glowProfile: neonElectric,
      });

      const turretGroup = new THREE.Group();
      turretGroup.position.set(0, 0.44, -0.02);

      const turretBase = new THREE.Mesh(
        createStealthTurretGeo(0.58, 0.62, 0.2, 'quantum_oct'),
        armorPlate,
      );
      turretGroup.add(turretBase);

      addEngineeredTurretHardware(
        turretGroup,
        0.58,
        0.62,
        1.0,
        armorPlate,
        gunmetal,
        treadRubber,
        neonElectric,
        neonTeam,
        cockpitGlass,
      );

      const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.115, 0.66, 10), gunmetal);
      spire.position.y = 0.42;
      turretGroup.add(spire);

      for (let si = 0; si < 3; si++) {
        const ang = (si * Math.PI * 2) / 3;
        const strut = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.52, 0.04), armorPlate);
        strut.position.set(Math.cos(ang) * 0.15, 0.34, Math.sin(ang) * 0.15);
        strut.rotation.z = Math.cos(ang) * 0.18;
        strut.rotation.x = -Math.sin(ang) * 0.18;
        turretGroup.add(strut);
      }

      for (const ry of [0.28, 0.42, 0.56]) {
        const coilRing = new THREE.Mesh(new THREE.TorusGeometry(0.165, 0.03, 8, 18), copperCoil);
        coilRing.rotation.x = Math.PI / 2;
        coilRing.position.y = ry;
        turretGroup.add(coilRing);
      }

      const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.17, 1), neonElectric);
      orb.position.y = 0.8;
      turretGroup.add(orb);
      group.userData.spinPart = orb;

      const barrelGroup = new THREE.Group();
      for (const bx of [-0.15, 0.15]) {
        buildEngineeredMainGunBarrel(
          barrelGroup,
          0.62,
          0.034,
          bx,
          0.06,
          0.22,
          gunmetal,
          armorPlate,
          neonElectric,
        );
      }
      turretGroup.add(barrelGroup);
      group.add(turretGroup);

      group.userData.turret = turretGroup;
      group.userData.barrels = barrelGroup;
      group.userData.muzzleOffset = new THREE.Vector3(0, 1.18, 0.12);
      break;
    }

    case UnitClassId.ShieldAegisCarrier: {
      const wheels: THREE.Object3D[] = [];
      for (const sx of [-0.38, 0.38]) {
        for (const wz of [-0.32, 0, 0.32]) {
          const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.13, 12), treadRubber);
          wheel.rotation.z = Math.PI / 2;
          wheel.position.set(sx, 0.14, wz);
          group.add(wheel);
          wheels.push(wheel);
        }
      }

      const body = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.34, 1.02), armorPlate);
      body.position.y = 0.31;
      group.add(body);

      const cabWindow = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.12, 0.08), cockpitGlass);
      cabWindow.position.set(0, 0.37, 0.51);
      group.add(cabWindow);

      const medStripe = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.06, 0.74), neonGreen);
      medStripe.position.set(0, 0.31, 0);
      group.add(medStripe);

      const dishGroup = new THREE.Group();
      dishGroup.position.set(0, 0.63, -0.08);
      const dishPedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 0.24, 8), gunmetal);
      dishGroup.add(dishPedestal);
      const emitterRing = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.04, 8, 20), neonElectric);
      emitterRing.rotation.x = Math.PI / 2;
      emitterRing.position.y = 0.14;
      dishGroup.add(emitterRing);
      const coreCrystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.15, 0), neonGreen);
      coreCrystal.position.y = 0.19;
      dishGroup.add(coreCrystal);
      group.add(dishGroup);
      group.userData.spinPart = dishGroup;
      group.userData.wheels = wheels;

      const auraRing = new THREE.Mesh(
        new THREE.RingGeometry(1.75, 1.9, 36),
        new THREE.MeshBasicMaterial({
          color: 0x34d399,
          transparent: true,
          opacity: 0.2,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      );
      auraRing.rotation.x = -Math.PI / 2;
      auraRing.position.y = 0.065;
      group.add(auraRing);
      group.userData.auraRing = auraRing;
      break;
    }

    case UnitClassId.OrbitalDreadnought: {
      // Colossal Heavy Flying Battleship with 4 Anti-Grav Nacelles & Articulated Dorsal Plasma Battery
      const airGroup = new THREE.Group();
      airGroup.position.y = 1.98;

      const mainHull = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.34, 1.56), darkHull);
      airGroup.add(mainHull);

      const prow = new THREE.Mesh(new THREE.ConeGeometry(0.48, 0.62, 4), armorPlate);
      prow.rotation.x = Math.PI / 2;
      prow.rotation.z = Math.PI / 4;
      prow.position.set(0, 0, 1.0);
      airGroup.add(prow);

      const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.3, 0.5), armorPlate);
      bridge.position.set(0, 0.3, -0.22);
      airGroup.add(bridge);

      const bridgeGlass = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.1, 0.08), neonElectric);
      bridgeGlass.position.set(0, 0.34, 0.04);
      airGroup.add(bridgeGlass);

      for (const sx of [-0.7, 0.7]) {
        for (const sz of [-0.38, 0.34]) {
          const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.08, 0.22), gunmetal);
          pylon.position.set(sx * 0.72, 0, sz);
          airGroup.add(pylon);

          const nacelle = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.21, 0.26, 10), armorPlate);
          nacelle.position.set(sx, -0.04, sz);
          airGroup.add(nacelle);

          const glowJet = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.1, 0.12, 10), neonTeam);
          glowJet.position.set(sx, -0.19, sz);
          airGroup.add(glowJet);
        }
      }

      // Dorsal rotating heavy plasma turret
      const turretGroup = new THREE.Group();
      turretGroup.position.set(0, 0.22, 0.28);
      const turretDeck = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.14, 10), gunmetal);
      turretGroup.add(turretDeck);

      const barrelGroup = new THREE.Group();
      for (const sx of [-0.14, 0.14]) {
        const cannon = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.064, 0.78, 8), neonAmber);
        cannon.rotation.x = Math.PI / 2;
        cannon.position.set(sx, 0.04, 0.38);
        barrelGroup.add(cannon);
      }
      turretGroup.add(barrelGroup);
      airGroup.add(turretGroup);

      const hullTrim = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.06, 1.44), neonMagenta);
      hullTrim.position.y = 0.06;
      airGroup.add(hullTrim);

      group.add(airGroup);
      group.userData.hoverBody = airGroup;
      group.userData.turret = turretGroup;
      group.userData.barrels = barrelGroup;
      group.userData.muzzleOffset = new THREE.Vector3(0, 2.22, 0.95);
      break;
    }

    // ── 20 FACTION-EXCLUSIVE UNITS (5 PER FACTION) ─────────────────────────

    // === NOVA ALLIANCE (สหพันธ์โนวา · 5 ยูนิตประจำฝั่ง) ===
    case UnitClassId.NovaRailSniper: {
      // 2-Operative Long-Range Engineered Rail Sniper Team with optical visor & fluted railguns
      for (const [ox, oz] of [[-0.15, 0.06], [0.16, -0.1]] as Array<[number, number]>) {
        addEngineeredTrooper(group, ox, oz, 0.98, treadRubber, armorPlate, darkHull, neonElectric);
        const railRifle = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.052, 0.58), gunmetal);
        railRifle.position.set(ox + 0.09, 0.3, oz + 0.24);
        group.add(railRifle);
        const scope = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.14, 8), armorPlate);
        scope.rotation.x = Math.PI / 2;
        scope.position.set(ox + 0.09, 0.345, oz + 0.18);
        group.add(scope);
        const railStrip = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.022, 0.46), neonElectric);
        railStrip.position.set(ox + 0.09, 0.315, oz + 0.34);
        group.add(railStrip);
      }
      group.userData.muzzleOffset = new THREE.Vector3(0, 0.32, 0.64);
      break;
    }

    case UnitClassId.NovaPulseBuggy: {
      // 4-Wheel High-Speed Pulse Assault Buggy with rotating twin pulse turret
      const wheels: THREE.Object3D[] = [];
      for (const sx of [-0.34, 0.34]) {
        for (const wz of [-0.3, 0.3]) {
          const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.11, 12), treadRubber);
          wheel.rotation.z = Math.PI / 2;
          wheel.position.set(sx, 0.13, wz);
          group.add(wheel);
          wheels.push(wheel);
        }
      }
      const chassis = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.18, 0.9), darkHull);
      chassis.position.y = 0.2;
      group.add(chassis);
      const hood = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.12, 0.42), armorPlate);
      hood.position.set(0, 0.32, 0.18);
      group.add(hood);
      const glass = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.11, 0.16), cockpitGlass);
      glass.position.set(0, 0.38, 0.12);
      group.add(glass);
      const trim = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.04, 0.74), neonElectric);
      trim.position.set(0, 0.24, 0);
      group.add(trim);

      const turretGroup = new THREE.Group();
      turretGroup.position.set(0, 0.42, -0.14);
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.17, 0.1, 8), gunmetal);
      turretGroup.add(base);
      const barrelGroup = new THREE.Group();
      for (const bx of [-0.06, 0.06]) {
        const gun = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.5, 8), neonElectric);
        gun.rotation.x = Math.PI / 2;
        gun.position.set(bx, 0.04, 0.24);
        barrelGroup.add(gun);
      }
      turretGroup.add(barrelGroup);
      group.add(turretGroup);
      group.userData.wheels = wheels;
      group.userData.turret = turretGroup;
      group.userData.barrels = barrelGroup;
      group.userData.muzzleOffset = new THREE.Vector3(0, 0.46, 0.48);
      break;
    }

    case UnitClassId.NovaIonMech: {
      // Sleek Nova Bipedal Ion Strider with shoulder shield pylons & dual ion emitters
      const legs: THREE.Group[] = [];
      for (const sx of [-0.21, 0.21]) {
        const legPivot = new THREE.Group();
        legPivot.position.set(sx, 0.56, 0);
        const upper = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.28, 0.15), armorPlate);
        upper.position.set(0, -0.12, 0);
        legPivot.add(upper);
        const lower = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.28, 0.14), darkHull);
        lower.position.set(0, -0.36, 0.02);
        legPivot.add(lower);
        const foot = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.07, 0.3), treadRubber);
        foot.position.set(0, -0.52, 0.06);
        legPivot.add(foot);
        group.add(legPivot);
        legs.push(legPivot);
      }
      const turretGroup = new THREE.Group();
      turretGroup.position.set(0, 0.64, 0);
      const chest = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.36, 0.44), armorPlate);
      chest.position.y = 0.16;
      turretGroup.add(chest);
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 0.28), darkHull);
      head.position.set(0, 0.4, 0.04);
      turretGroup.add(head);
      const visor = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.05, 0.05), neonElectric);
      visor.position.set(0, 0.4, 0.18);
      turretGroup.add(visor);
      const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.13, 0), neonElectric);
      core.position.set(0, 0.18, 0.23);
      turretGroup.add(core);
      group.userData.spinPart = core;

      const barrelGroup = new THREE.Group();
      for (const sx of [-0.38, 0.38]) {
        const pod = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.18, 0.38), gunmetal);
        pod.position.set(sx, 0.16, 0.08);
        barrelGroup.add(pod);
        const emitter = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.055, 0.64, 8), neonElectric);
        emitter.rotation.x = Math.PI / 2;
        emitter.position.set(sx, 0.16, 0.44);
        barrelGroup.add(emitter);
      }
      turretGroup.add(barrelGroup);
      group.add(turretGroup);
      group.userData.legs = legs;
      group.userData.turret = turretGroup;
      group.userData.barrels = barrelGroup;
      group.userData.muzzleOffset = new THREE.Vector3(0, 0.8, 0.78);
      break;
    }

    case UnitClassId.NovaBeamTank: {
      // Engineered Hovering Prism-Core Beam Tank with Sloped Anti-Grav Hull, Faceted Turret & Crystal Accelerator
      const hoverGroup = new THREE.Group();
      const baseHull = new THREE.Mesh(createSlopedTankHullGeo(0.84, 1.08, 0.25), darkHull);
      baseHull.position.y = 0.14;
      hoverGroup.add(baseHull);

      // Lateral anti-grav vector thruster pods + glowing induction skirt
      for (const sx of [-0.46, 0.46]) {
        const pod = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 0.88), armorPlate);
        pod.position.set(sx, 0.22, 0);
        hoverGroup.add(pod);
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.04, 0.82), neonElectric);
        rail.position.set(sx + (sx > 0 ? 0.065 : -0.065), 0.22, 0);
        hoverGroup.add(rail);
      }
      const hoverSkirt = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.04, 0.96), neonElectric);
      hoverSkirt.position.y = 0.11;
      hoverGroup.add(hoverSkirt);

      const turretGroup = new THREE.Group();
      turretGroup.position.set(0, 0.43, -0.02);
      const dome = new THREE.Mesh(
        createStealthTurretGeo(0.58, 0.66, 0.21, 'quantum_oct'),
        armorPlate,
      );
      turretGroup.add(dome);

      addEngineeredTurretHardware(
        turretGroup,
        0.58,
        0.66,
        1.0,
        armorPlate,
        gunmetal,
        treadRubber,
        neonElectric,
        neonTeam,
        cockpitGlass,
      );

      const barrelGroup = new THREE.Group();
      buildEngineeredMainGunBarrel(
        barrelGroup,
        0.84,
        0.048,
        0,
        0.03,
        0.22,
        gunmetal,
        armorPlate,
        neonElectric,
      );
      for (const rz of [0.46, 0.72]) {
        const focusRing = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.02, 8, 18), neonElectric);
        focusRing.position.set(0, 0.03, rz);
        barrelGroup.add(focusRing);
      }
      const crystalTip = new THREE.Mesh(new THREE.OctahedronGeometry(0.105, 0), neonElectric);
      crystalTip.position.set(0, 0.03, 1.06);
      barrelGroup.add(crystalTip);
      group.userData.spinPart = crystalTip;

      turretGroup.add(barrelGroup);
      hoverGroup.add(turretGroup);
      group.add(hoverGroup);
      group.userData.hoverBody = hoverGroup;
      group.userData.turret = turretGroup;
      group.userData.barrels = barrelGroup;
      group.userData.muzzleOffset = new THREE.Vector3(0, 0.52, 1.12);
      break;
    }

    case UnitClassId.NovaInterceptor: {
      // Supersonic Nova Delta-Wing Interceptor Jet
      const airGroup = new THREE.Group();
      airGroup.position.y = 1.72;
      const body = new THREE.Mesh(new THREE.ConeGeometry(0.22, 1.24, 4), armorPlate);
      body.rotation.x = Math.PI / 2;
      body.rotation.z = Math.PI / 4;
      airGroup.add(body);
      const canopy = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.09, 0.42), cockpitGlass);
      canopy.position.set(0, 0.11, 0.16);
      airGroup.add(canopy);
      const mainWing = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.045, 0.34), darkHull);
      mainWing.position.set(0, 0, -0.06);
      airGroup.add(mainWing);
      const wingNeon = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.05, 0.07), neonElectric);
      wingNeon.position.set(0, 0.02, -0.14);
      airGroup.add(wingNeon);
      for (const sx of [-0.14, 0.14]) {
        const thruster = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.068, 0.2, 8), neonElectric);
        thruster.rotation.x = Math.PI / 2;
        thruster.position.set(sx, 0, -0.58);
        airGroup.add(thruster);
      }
      group.add(airGroup);
      group.userData.hoverBody = airGroup;
      group.userData.muzzleOffset = new THREE.Vector3(0, 1.7, 0.62);
      break;
    }

    // === IRON LEGION (กองทัพเหล็ก · 5 ยูนิตประจำฝั่ง) ===
    case UnitClassId.IronHeavyTrooper: {
      // 2 Heavy Exo-Armor Juggernaut Troopers with layered pauldrons, ballistic shields & rotary cannons
      for (const [ox, oz] of [[-0.17, 0.06], [0.17, -0.08]] as Array<[number, number]>) {
        addEngineeredTrooper(group, ox, oz, 1.12, treadRubber, gunmetal, armorPlate, neonAmber);
        const cannon = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.04, 0.42, 8), gunmetal);
        cannon.rotation.x = Math.PI / 2;
        cannon.position.set(ox + 0.135, 0.34, oz + 0.19);
        group.add(cannon);
        const muzzle = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.055, 0.08), neonCrimson);
        muzzle.position.set(ox + 0.135, 0.34, oz + 0.41);
        group.add(muzzle);
        // Heavy left ballistic riot shield
        const shield = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.28, 0.18), armorPlate);
        shield.position.set(ox - 0.14, 0.29, oz + 0.1);
        shield.rotation.y = 0.25;
        group.add(shield);
      }
      group.userData.muzzleOffset = new THREE.Vector3(0, 0.36, 0.48);
      break;
    }

    case UnitClassId.IronRocketHalftrack: {
      // Armored Halftrack with front wheels, rear tracks & rotating 6-tube missile rack
      const wheels: THREE.Object3D[] = [];
      for (const sx of [-0.36, 0.36]) {
        const frontWheel = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.12, 10), treadRubber);
        frontWheel.rotation.z = Math.PI / 2;
        frontWheel.position.set(sx, 0.14, 0.34);
        group.add(frontWheel);
        wheels.push(frontWheel);
        const rearTrack = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.2, 0.56), treadRubber);
        rearTrack.position.set(sx, 0.1, -0.2);
        group.add(rearTrack);
      }
      const hull = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.24, 0.98), darkHull);
      hull.position.y = 0.24;
      group.add(hull);
      const cab = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.2, 0.34), armorPlate);
      cab.position.set(0, 0.4, 0.26);
      group.add(cab);
      const accent = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.045, 0.08), neonAmber);
      accent.position.set(0, 0.38, 0.44);
      group.add(accent);

      const turretGroup = new THREE.Group();
      turretGroup.position.set(0, 0.42, -0.2);
      const barrelGroup = new THREE.Group();
      const rack = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.26, 0.38), gunmetal);
      rack.rotation.x = -0.32;
      rack.position.set(0, 0.16, 0);
      barrelGroup.add(rack);
      const tips = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.18, 0.06), neonCrimson);
      tips.rotation.x = -0.32;
      tips.position.set(0, 0.22, 0.18);
      barrelGroup.add(tips);
      turretGroup.add(barrelGroup);
      group.add(turretGroup);
      group.userData.wheels = wheels;
      group.userData.turret = turretGroup;
      group.userData.barrels = barrelGroup;
      group.userData.muzzleOffset = new THREE.Vector3(0, 0.65, 0.18);
      break;
    }

    case UnitClassId.IronSiegeTank: {
      // Super-Heavy Engineered Siege Tank with Hydraulic Dozer Blade, Beveled Turret & Twin 155mm Cannons
      buildEngineeredTrackedChassis({
        group,
        width: 0.86,
        length: 1.2,
        bulk: 1.06,
        isIron: true,
        isVoid: false,
        hullMat: darkHull,
        plateMat: armorPlate,
        darkMetal: treadRubber,
        gunmetal,
        glowPrimary: neonAmber,
        glowProfile: neonCrimson,
      });

      const turretGroup = new THREE.Group();
      turretGroup.position.set(0, 0.44, -0.02);
      const turretBox = new THREE.Mesh(
        createStealthTurretGeo(0.68, 0.76, 0.26, 'siege_heavy'),
        armorPlate,
      );
      turretGroup.add(turretBox);
      const trim = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.04, 0.56), neonCrimson);
      trim.position.y = 0.145;
      turretGroup.add(trim);

      addEngineeredTurretHardware(
        turretGroup,
        0.68,
        0.76,
        1.04,
        armorPlate,
        gunmetal,
        treadRubber,
        neonAmber,
        neonCrimson,
        cockpitGlass,
      );

      const barrelGroup = new THREE.Group();
      barrelGroup.position.set(0, 0.04, 0.28);
      for (const bx of [-0.135, 0.135]) {
        buildEngineeredMainGunBarrel(
          barrelGroup,
          0.94,
          0.054,
          bx,
          0,
          0.04,
          gunmetal,
          armorPlate,
          neonAmber,
        );
      }
      turretGroup.add(barrelGroup);
      group.add(turretGroup);
      group.userData.turret = turretGroup;
      group.userData.barrels = barrelGroup;
      group.userData.muzzleOffset = new THREE.Vector3(0, 0.56, 1.22);
      break;
    }

    case UnitClassId.IronHowitzer: {
      // Massive Vulcan Tracked Siege Howitzer with Hydraulic Spades, Beveled SPG Turret & Engineered Siege Barrel
      buildEngineeredTrackedChassis({
        group,
        width: 0.84,
        length: 1.24,
        bulk: 1.05,
        isIron: true,
        isVoid: false,
        hullMat: darkHull,
        plateMat: armorPlate,
        darkMetal: treadRubber,
        gunmetal,
        glowPrimary: neonAmber,
        glowProfile: neonCrimson,
      });
      for (const sx of [-0.32, 0.32]) {
        const spade = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.24, 0.14), gunmetal);
        spade.rotation.x = -0.46;
        spade.position.set(sx, 0.12, -0.7);
        group.add(spade);
        const hydro = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.034, 0.28, 6), armorPlate);
        hydro.rotation.x = Math.PI / 2 - 0.35;
        hydro.position.set(sx, 0.22, -0.58);
        group.add(hydro);
      }
      const turretGroup = new THREE.Group();
      turretGroup.position.set(0, 0.44, -0.14);
      const casemate = new THREE.Mesh(
        createStealthTurretGeo(0.62, 0.68, 0.3, 'siege_heavy'),
        armorPlate,
      );
      turretGroup.add(casemate);
      addEngineeredTurretHardware(
        turretGroup,
        0.62,
        0.68,
        1.02,
        armorPlate,
        gunmetal,
        treadRubber,
        neonAmber,
        neonCrimson,
        cockpitGlass,
      );
      const barrelGroup = new THREE.Group();
      barrelGroup.position.set(0, 0.14, 0.12);
      barrelGroup.rotation.x = -0.52;
      buildEngineeredMainGunBarrel(
        barrelGroup,
        1.32,
        0.072,
        0,
        0.04,
        0.16,
        gunmetal,
        armorPlate,
        neonAmber,
      );
      turretGroup.add(barrelGroup);
      group.add(turretGroup);
      group.userData.turret = turretGroup;
      group.userData.barrels = barrelGroup;
      group.userData.muzzleOffset = new THREE.Vector3(0, 1.1, 0.94);
      break;
    }

    case UnitClassId.IronGunship: {
      // Heavy Armored Twin-Nacelle Attack Gunship Helicopter
      const airGroup = new THREE.Group();
      airGroup.position.y = 1.7;
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.3, 1.18), armorPlate);
      airGroup.add(body);
      const cockpit = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.18, 0.34), cockpitGlass);
      cockpit.position.set(0, -0.02, 0.52);
      airGroup.add(cockpit);
      const stubWings = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.08, 0.32), darkHull);
      stubWings.position.set(0, 0.02, 0.05);
      airGroup.add(stubWings);
      for (const sx of [-0.52, 0.52]) {
        const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.42, 8), gunmetal);
        pod.rotation.x = Math.PI / 2;
        pod.position.set(sx, -0.08, 0.12);
        airGroup.add(pod);
        const glow = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 0.06), neonAmber);
        glow.position.set(sx, -0.08, 0.34);
        airGroup.add(glow);
      }
      const rotorHub = new THREE.Group();
      rotorHub.position.set(0, 0.24, 0.02);
      const bladeA = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.025, 0.08), gunmetal);
      const bladeB = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.025, 1.5), gunmetal);
      rotorHub.add(bladeA, bladeB);
      airGroup.add(rotorHub);
      group.userData.spinPart = rotorHub;
      group.add(airGroup);
      group.userData.hoverBody = airGroup;
      group.userData.muzzleOffset = new THREE.Vector3(0, 1.62, 0.65);
      break;
    }

    // === CRYSTAL SYNDICATE (สมาคมคริสตัล · 5 ยูนิตประจำฝั่ง) ===
    case UnitClassId.CrystalChemTrooper: {
      // 2 Engineered Bio-Crystal Chem Troopers with armored hazard suits, twin emerald tanks & pressurized sprayers
      for (const [ox, oz] of [[-0.16, 0.08], [0.16, -0.08]] as Array<[number, number]>) {
        addEngineeredTrooper(group, ox, oz, 0.98, treadRubber, darkHull, armorPlate, neonGreen);
        for (const tx of [-0.042, 0.042]) {
          const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.2, 8), neonGreen);
          tank.position.set(ox + tx, 0.31, oz - 0.11);
          group.add(tank);
        }
        const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.038, 0.38, 8), gunmetal);
        nozzle.rotation.x = Math.PI / 2;
        nozzle.position.set(ox + 0.095, 0.29, oz + 0.18);
        group.add(nozzle);
        const nozzleTip = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.024, 0.08, 8), neonGreen);
        nozzleTip.rotation.x = Math.PI / 2;
        nozzleTip.position.set(ox + 0.095, 0.29, oz + 0.38);
        group.add(nozzleTip);
      }
      group.userData.muzzleOffset = new THREE.Vector3(0, 0.3, 0.46);
      break;
    }

    case UnitClassId.CrystalShardSkimmer: {
      // Sleek Emerald Tri-Fin Hover Skimmer with rotating shard projector
      const hoverGroup = new THREE.Group();
      const hull = new THREE.Mesh(new THREE.ConeGeometry(0.38, 1.0, 3), darkHull);
      hull.rotation.x = Math.PI / 2;
      hull.position.y = 0.24;
      hoverGroup.add(hull);
      const wing = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.06, 0.26), armorPlate);
      wing.position.set(0, 0.22, -0.1);
      hoverGroup.add(wing);
      const crystalCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), neonGreen);
      crystalCore.position.set(0, 0.36, -0.06);
      hoverGroup.add(crystalCore);
      group.userData.spinPart = crystalCore;

      const turretGroup = new THREE.Group();
      turretGroup.position.set(0, 0.34, 0.12);
      const barrelGroup = new THREE.Group();
      const projector = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.42, 5), neonGreen);
      projector.rotation.x = Math.PI / 2;
      projector.position.set(0, 0, 0.22);
      barrelGroup.add(projector);
      turretGroup.add(barrelGroup);
      hoverGroup.add(turretGroup);
      group.add(hoverGroup);
      group.userData.hoverBody = hoverGroup;
      group.userData.turret = turretGroup;
      group.userData.barrels = barrelGroup;
      group.userData.muzzleOffset = new THREE.Vector3(0, 0.36, 0.56);
      break;
    }

    case UnitClassId.CrystalBioWalker: {
      // Heavy Crystal Bio-Walker with emerald dorsal spires & bio-plasma arms
      const legs: THREE.Group[] = [];
      for (const sx of [-0.24, 0.24]) {
        const legPivot = new THREE.Group();
        legPivot.position.set(sx, 0.54, 0);
        const legMesh = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.5, 0.16), darkHull);
        legMesh.position.y = -0.25;
        legPivot.add(legMesh);
        const clawFoot = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.08, 0.34), gunmetal);
        clawFoot.position.set(0, -0.5, 0.06);
        legPivot.add(clawFoot);
        group.add(legPivot);
        legs.push(legPivot);
      }
      const turretGroup = new THREE.Group();
      turretGroup.position.set(0, 0.6, 0);
      const carapace = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.38, 0.52), armorPlate);
      carapace.position.y = 0.16;
      turretGroup.add(carapace);
      for (const cz of [-0.14, 0.08]) {
        const spire = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.34, 5), neonGreen);
        spire.position.set(0, 0.48, cz);
        turretGroup.add(spire);
      }
      const barrelGroup = new THREE.Group();
      for (const sx of [-0.42, 0.42]) {
        const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 0.62, 6), neonGreen);
        arm.rotation.x = Math.PI / 2;
        arm.position.set(sx, 0.14, 0.36);
        barrelGroup.add(arm);
      }
      turretGroup.add(barrelGroup);
      group.add(turretGroup);
      group.userData.legs = legs;
      group.userData.turret = turretGroup;
      group.userData.barrels = barrelGroup;
      group.userData.muzzleOffset = new THREE.Vector3(0, 0.74, 0.72);
      break;
    }

    case UnitClassId.CrystalObeliskTank: {
      // Engineered Heavy Tracked Crystal Obelisk Tank with Architectural Buttressed Prism Spire
      buildEngineeredTrackedChassis({
        group,
        width: 0.82,
        length: 1.14,
        bulk: 1.03,
        isIron: false,
        isVoid: false,
        isTitan: true,
        hullMat: darkHull,
        plateMat: armorPlate,
        darkMetal: treadRubber,
        gunmetal,
        glowPrimary: neonGreen,
        glowProfile: neonTeam,
      });

      const turretGroup = new THREE.Group();
      turretGroup.position.set(0, 0.43, -0.02);
      const base = new THREE.Mesh(
        createStealthTurretGeo(0.62, 0.66, 0.22, 'quantum_oct'),
        armorPlate,
      );
      turretGroup.add(base);

      addEngineeredTurretHardware(
        turretGroup,
        0.62,
        0.66,
        1.02,
        armorPlate,
        gunmetal,
        treadRubber,
        neonGreen,
        neonTeam,
        cockpitGlass,
      );

      // Architectural buttressed emerald obelisk spire
      for (let bi = 0; bi < 4; bi++) {
        const ang = (bi * Math.PI) / 2 + Math.PI / 4;
        const fin = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.52, 0.14), gunmetal);
        fin.position.set(Math.cos(ang) * 0.18, 0.36, Math.sin(ang) * 0.18);
        fin.rotation.y = -ang;
        turretGroup.add(fin);
      }
      const obelisk = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.9, 4), neonGreen);
      obelisk.position.y = 0.58;
      turretGroup.add(obelisk);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.028, 8, 20), neonTeam);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.52;
      turretGroup.add(ring);
      group.userData.spinPart = ring;
      group.add(turretGroup);
      group.userData.turret = turretGroup;
      group.userData.muzzleOffset = new THREE.Vector3(0, 1.22, 0.1);
      break;
    }

    case UnitClassId.CrystalSporeShip: {
      // Bio-Crystal Hover Cruiser with glowing emerald spore pods
      const airGroup = new THREE.Group();
      airGroup.position.y = 1.76;
      const coreHull = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.46, 0.24, 6), darkHull);
      airGroup.add(coreHull);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.065, 8, 20), armorPlate);
      ring.rotation.x = Math.PI / 2;
      airGroup.add(ring);
      const centralGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), neonGreen);
      centralGem.position.y = 0.16;
      airGroup.add(centralGem);
      group.userData.spinPart = centralGem;
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2;
        const pod = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 8), neonGreen);
        pod.position.set(Math.cos(a) * 0.48, -0.14, Math.sin(a) * 0.48);
        airGroup.add(pod);
      }
      group.add(airGroup);
      group.userData.hoverBody = airGroup;
      group.userData.muzzleOffset = new THREE.Vector3(0, 1.64, 0.42);
      break;
    }

    // === PHANTOM ORDER (ภาคีเงา · 5 ยูนิตประจำฝั่ง) ===
    case UnitClassId.PhantomAssassin: {
      // Cloaked Shadow Assassin Operative with sculpted stealth exo-suit & dual violet plasma blades
      const cloakBody = makeSteelMat(0x161229, 0.36, 0.66, 'cyber');
      const cloakMaterials: THREE.Material[] = [cloakBody, gunmetal];
      addEngineeredTrooper(group, 0, 0, 1.12, cloakBody, cloakBody, cloakBody, neonMagenta, cloakBody);
      const hood = new THREE.Mesh(new THREE.ConeGeometry(0.115, 0.2, 6), cloakBody);
      hood.position.set(0, 0.56, -0.01);
      group.add(hood);
      for (const sx of [-0.155, 0.155]) {
        const hilt = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.044, 0.12), gunmetal);
        hilt.position.set(sx, 0.32, 0.08);
        group.add(hilt);
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.048, 0.46), neonViolet);
        blade.position.set(sx, 0.32, 0.32);
        group.add(blade);
      }
      group.userData.cloakMaterials = cloakMaterials;
      group.userData.muzzleOffset = new THREE.Vector3(0, 0.34, 0.54);
      break;
    }

    case UnitClassId.PhantomShadowBike: {
      // Ultra-Fast Cloaked Phantom Recon Hoverbike
      const cloakBody = makeSteelMat(0x1c1438, 0.35, 0.66);
      const cloakMaterials: THREE.Material[] = [cloakBody, armorPlate];
      const hoverGroup = new THREE.Group();
      const frame = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.18, 0.94), cloakBody);
      frame.position.y = 0.22;
      hoverGroup.add(frame);
      const prow = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.46, 4), armorPlate);
      prow.rotation.x = Math.PI / 2;
      prow.rotation.z = Math.PI / 4;
      prow.position.set(0, 0.24, 0.56);
      hoverGroup.add(prow);
      const sideGlow = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.045, 0.78), neonViolet);
      sideGlow.position.y = 0.22;
      hoverGroup.add(sideGlow);
      const rider = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.24, 0.2), cloakBody);
      rider.position.set(0, 0.4, -0.06);
      hoverGroup.add(rider);
      const visor = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.04, 0.06), neonMagenta);
      visor.position.set(0, 0.48, 0.04);
      hoverGroup.add(visor);
      group.add(hoverGroup);
      group.userData.hoverBody = hoverGroup;
      group.userData.cloakMaterials = cloakMaterials;
      group.userData.muzzleOffset = new THREE.Vector3(0, 0.28, 0.76);
      break;
    }

    case UnitClassId.PhantomEmpTank: {
      // Engineered Low-Profile PL-01 Stealth Tank with Faceted Hex Turret & Rotating EMP Disruptor Ring
      buildEngineeredTrackedChassis({
        group,
        width: 0.78,
        length: 1.08,
        bulk: 0.98,
        isIron: false,
        isVoid: true,
        hullMat: violetTurretMat,
        plateMat: armorPlate,
        darkMetal: treadRubber,
        gunmetal,
        glowPrimary: neonViolet,
        glowProfile: neonMagenta,
      });

      const turretGroup = new THREE.Group();
      turretGroup.position.set(0, 0.43, -0.02);
      const dishBase = new THREE.Mesh(
        createStealthTurretGeo(0.58, 0.66, 0.2, 'stealth_hex'),
        darkHull,
      );
      turretGroup.add(dishBase);

      addEngineeredTurretHardware(
        turretGroup,
        0.58,
        0.66,
        0.98,
        armorPlate,
        gunmetal,
        treadRubber,
        neonMagenta,
        neonViolet,
        cockpitGlass,
      );

      const empRing = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.034, 8, 20), neonViolet);
      empRing.rotation.x = Math.PI / 2;
      empRing.position.y = 0.24;
      turretGroup.add(empRing);
      group.userData.spinPart = empRing;

      const barrelGroup = new THREE.Group();
      for (const bx of [-0.13, 0.13]) {
        buildEngineeredMainGunBarrel(
          barrelGroup,
          0.7,
          0.034,
          bx,
          0.04,
          0.22,
          gunmetal,
          armorPlate,
          neonMagenta,
        );
      }
      turretGroup.add(barrelGroup);
      group.add(turretGroup);
      group.userData.turret = turretGroup;
      group.userData.barrels = barrelGroup;
      group.userData.muzzleOffset = new THREE.Vector3(0, 0.5, 0.92);
      break;
    }

    case UnitClassId.PhantomMirageWalker: {
      // Tall Sleek Cloaked Mirage Strider Mech with Twin Laser Lances
      const cloakHull = makeSteelMat(0x211542, 0.34, 0.66);
      const cloakMaterials: THREE.Material[] = [cloakHull, darkHull];
      const legs: THREE.Group[] = [];
      for (const sx of [-0.2, 0.2]) {
        const legPivot = new THREE.Group();
        legPivot.position.set(sx, 0.62, 0);
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.58, 0.14), cloakHull);
        leg.position.y = -0.29;
        legPivot.add(leg);
        const foot = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.06, 0.28), treadRubber);
        foot.position.set(0, -0.58, 0.04);
        legPivot.add(foot);
        group.add(legPivot);
        legs.push(legPivot);
      }
      const turretGroup = new THREE.Group();
      turretGroup.position.set(0, 0.68, 0);
      const torso = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.56, 4), cloakHull);
      torso.rotation.y = Math.PI / 4;
      torso.position.y = 0.2;
      turretGroup.add(torso);
      const optic = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.06, 0.08), neonMagenta);
      optic.position.set(0, 0.28, 0.2);
      turretGroup.add(optic);
      const barrelGroup = new THREE.Group();
      for (const sx of [-0.36, 0.36]) {
        const lance = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.048, 0.78, 6), neonViolet);
        lance.rotation.x = Math.PI / 2;
        lance.position.set(sx, 0.16, 0.42);
        barrelGroup.add(lance);
      }
      turretGroup.add(barrelGroup);
      group.add(turretGroup);
      group.userData.legs = legs;
      group.userData.turret = turretGroup;
      group.userData.barrels = barrelGroup;
      group.userData.cloakMaterials = cloakMaterials;
      group.userData.muzzleOffset = new THREE.Vector3(0, 0.84, 0.82);
      break;
    }

    case UnitClassId.PhantomWraithJet: {
      // Cloaked Stealth Flying-Wing Phantom Bomber Jet
      const cloakWing = makeSteelMat(0x1b1236, 0.36, 0.68);
      const cloakMaterials: THREE.Material[] = [cloakWing, darkHull];
      const airGroup = new THREE.Group();
      airGroup.position.y = 1.78;
      const wing = new THREE.Mesh(new THREE.ConeGeometry(0.82, 1.12, 3), cloakWing);
      wing.rotation.x = Math.PI / 2;
      wing.scale.set(1.15, 1, 0.16);
      airGroup.add(wing);
      const canopy = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.1, 0.38), neonMagenta);
      canopy.position.set(0, 0.1, 0.16);
      airGroup.add(canopy);
      const trim = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.04, 0.08), neonViolet);
      trim.position.set(0, 0.02, -0.28);
      airGroup.add(trim);
      group.add(airGroup);
      group.userData.hoverBody = airGroup;
      group.userData.cloakMaterials = cloakMaterials;
      group.userData.muzzleOffset = new THREE.Vector3(0, 1.72, 0.56);
      break;
    }

    default: {
      if (tplMeta.infantryArchetype) {
        buildInfantry60UnitModel(
          group,
          tplMeta,
          tplMeta.infantryArchetype,
          teamColorNum,
          neonHalo,
        );
      } else if (tplMeta.archetype60) {
        buildRoster60UnitModel(group, tplMeta, tplMeta.archetype60, teamColorNum);
      }
      break;
    }
  }

  // Attach modular Ultra-Futuristic mechanical rig (reactor core, combat armor flaps,
  // chrome hydraulic stabilizers, faction silhouette architecture, and engine plasma thrusters)
  applyUltraFuturisticUnitRig(group, tplMeta, resolvedFaction, teamColorNum);

  return group;
}
