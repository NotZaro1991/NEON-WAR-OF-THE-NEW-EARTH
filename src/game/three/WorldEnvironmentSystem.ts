import * as THREE from 'three';
import { TerrainSurfaceType } from '../data/biomes';
import { GameSettings, GraphicsQualityPreset } from '../data/gameSettings';

/**
 * Shared real-time world graphics uniforms updated once per frame in NeonBattlefield3D.
 * Drives PBR wet rain puddles, raindrop ripples, wind-reactive instanced foliage,
 * animated water caustics, and volumetric atmospheric scattering across the entire map.
 */
export const worldEnvUniforms = {
  uTime: { value: 0 },
  uWind: { value: new THREE.Vector2(0.8, 0.35) },
  uWetness: { value: 0 },
  uDaylight: { value: 1 },
  uStormIntensity: { value: 0 },
  uWindEnabled: { value: 1 },
  uWetEnabled: { value: 1 },
  uSunDir: { value: new THREE.Vector3(0.6, 0.72, 0.35).normalize() },
};

export interface WorldScalabilityProfile {
  preset: GraphicsQualityPreset;
  maxDpr: number;
  shadowMapSize: 512 | 1024 | 2048 | 4096;
  maxVehicleTracks: number;
  lodHeroDist: number;
  lodHighDist: number;
  lodMediumDist: number;
  envIntensityBoost: number;
  weatherParticleRatio: number;
}

/**
 * Resolves scalable RTS GPU/CPU optimization budgets for all 5 PC Graphics Quality Presets
 * (Low / Medium / High / Ultra / Cinematic) while keeping hundreds of units smooth.
 */
export function resolveWorldScalabilityProfile(
  settings: GameSettings,
  isSoftwareGl = false,
): WorldScalabilityProfile {
  const preset = settings.qualityPreset;
  if (preset === 'low') {
    return {
      preset,
      maxDpr: 1.0,
      shadowMapSize: 512,
      maxVehicleTracks: 0,
      lodHeroDist: 10,
      lodHighDist: 18,
      lodMediumDist: 30,
      envIntensityBoost: 0.78,
      weatherParticleRatio: 0.35,
    };
  }
  if (preset === 'medium') {
    return {
      preset,
      maxDpr: isSoftwareGl ? 1.0 : 1.25,
      shadowMapSize: 1024,
      maxVehicleTracks: 180,
      lodHeroDist: 14,
      lodHighDist: 24,
      lodMediumDist: 38,
      envIntensityBoost: 0.92,
      weatherParticleRatio: 0.65,
    };
  }
  if (preset === 'high') {
    return {
      preset,
      maxDpr: isSoftwareGl ? 1.0 : 1.5,
      shadowMapSize: 2048,
      maxVehicleTracks: 280,
      lodHeroDist: 16,
      lodHighDist: 28,
      lodMediumDist: 44,
      envIntensityBoost: 1.0,
      weatherParticleRatio: 0.85,
    };
  }
  if (preset === 'ultra') {
    return {
      preset,
      maxDpr: isSoftwareGl ? 1.0 : 1.85,
      shadowMapSize: 2048,
      maxVehicleTracks: 380,
      lodHeroDist: 20,
      lodHighDist: 34,
      lodMediumDist: 52,
      envIntensityBoost: 1.12,
      weatherParticleRatio: 1.0,
    };
  }
  // Cinematic preset
  return {
    preset: 'cinematic',
    maxDpr: isSoftwareGl ? 1.0 : 2.0,
    shadowMapSize: isSoftwareGl ? 1024 : 4096,
    maxVehicleTracks: 480,
    lodHeroDist: 24,
    lodHighDist: 40,
    lodMediumDist: 62,
    envIntensityBoost: 1.22,
    weatherParticleRatio: 1.0,
  };
}

/**
 * Enhances the main PBR terrain MeshStandardMaterial via `onBeforeCompile` (preserving full
 * Three.js shadows, RoomEnvironment IBL reflections, and 1024px satellite normal/roughness maps)
 * with:
 * 1. World-space geological macro/micro tonal blending (eliminates repetitive tiling on 512x512 maps)
 * 2. Dynamic rain-reactive wet surface darkening & glossy water puddles (`uWetness`)
 * 3. Animated raindrop surface ripples inside puddles during rainstorms
 */
export function enhanceTerrainMaterialWithWorldShader(
  material: THREE.MeshStandardMaterial,
): void {
  material.customProgramCacheKey = () => 'neon_world_pbr_terrain_v1';
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = worldEnvUniforms.uTime;
    shader.uniforms.uWetness = worldEnvUniforms.uWetness;
    shader.uniforms.uWetEnabled = worldEnvUniforms.uWetEnabled;

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 vWorldTerrainPos;`,
      )
      .replace(
        '#include <worldpos_vertex>',
        `#include <worldpos_vertex>
        vWorldTerrainPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`,
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform float uTime;
        uniform float uWetness;
        uniform float uWetEnabled;
        varying vec3 vWorldTerrainPos;

        float wtHash(vec2 p) {
          p = fract(p * vec2(127.1, 311.7));
          p += dot(p, p + 34.345);
          return fract(p.x * p.y);
        }
        float wtNoise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          vec2 u = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(wtHash(i), wtHash(i + vec2(1.0, 0.0)), u.x),
            mix(wtHash(i + vec2(0.0, 1.0)), wtHash(i + vec2(1.0, 1.0)), u.x),
            u.y
          );
        }`,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        // Multi-scale macro geological blending to break repetition across massive RTS battlefields
        float macroGeo = wtNoise(vWorldTerrainPos.xz * 0.055) * 0.65 + wtNoise(vWorldTerrainPos.xz * 0.19) * 0.35;
        diffuseColor.rgb *= (0.88 + macroGeo * 0.24);

        // Dynamic wet terrain darkening & rain puddle formation
        float effWet = uWetness * uWetEnabled;
        float puddleMask = 0.0;
        if (effWet > 0.01) {
          float puddleNoise = wtNoise(vWorldTerrainPos.xz * 0.28) * 0.65 + wtNoise(vWorldTerrainPos.xz * 0.72) * 0.35;
          puddleMask = smoothstep(0.68 - effWet * 0.34, 0.84 - effWet * 0.26, puddleNoise) * effWet;
          // Damp soil darkens physically due to reduced internal light scattering
          diffuseColor.rgb *= (1.0 - effWet * 0.22 - puddleMask * 0.18);
          // Subtle animated raindrop ring glints inside puddles
          vec2 ripCell = floor(vWorldTerrainPos.xz * 1.45);
          vec2 ripUv = fract(vWorldTerrainPos.xz * 1.45) - 0.5;
          float phase = fract(uTime * 1.45 + wtHash(ripCell) * 6.28);
          float dist = length(ripUv);
          float ring = smoothstep(0.055, 0.0, abs(dist - phase * 0.44)) * (1.0 - phase) * puddleMask;
          diffuseColor.rgb += vec3(0.24, 0.34, 0.42) * ring * 0.45;
        }`,
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
        {
          float effWetR = uWetness * uWetEnabled;
          if (effWetR > 0.01) {
            float pNoiseR = wtNoise(vWorldTerrainPos.xz * 0.28) * 0.65 + wtNoise(vWorldTerrainPos.xz * 0.72) * 0.35;
            float pMaskR = smoothstep(0.68 - effWetR * 0.34, 0.84 - effWetR * 0.26, pNoiseR) * effWetR;
            // Wet ground gets glossy; puddles become near-mirror reflective water
            roughnessFactor = mix(roughnessFactor, roughnessFactor * 0.55, effWetR * 0.75);
            roughnessFactor = mix(roughnessFactor, 0.07, pMaskR);
          }
        }`,
      );
  };
  material.needsUpdate = true;
}

/**
 * Creates a physically based animated water surface material for rivers, lakes, glacial streams,
 * and coastlines using `MeshPhysicalMaterial` + `onBeforeCompile` (100% compatible with InstancedMesh!).
 * Features flowing dual-layer ripples, sunlit caustic glints, shoreline foam shimmer, and clearcoat Fresnel reflection.
 */
export function createAnimatedWaterMaterial(
  surfaceType: TerrainSurfaceType,
): THREE.MeshPhysicalMaterial {
  const waterColor =
    surfaceType === 'snow'
      ? 0x7dd3fc
      : surfaceType === 'toxic'
        ? 0x22c55e
        : surfaceType === 'cavern'
          ? 0x7c3aed
          : surfaceType === 'sand'
            ? 0x0d9488
            : surfaceType === 'lunar'
              ? 0x2563eb
              : 0x0284c7;

  const waterEmissive =
    surfaceType === 'toxic'
      ? 0x16a34a
      : surfaceType === 'cavern'
        ? 0x6d28d9
        : surfaceType === 'lunar'
          ? 0x1d4ed8
          : 0x0369a1;

  const mat = new THREE.MeshPhysicalMaterial({
    color: waterColor,
    emissive: waterEmissive,
    emissiveIntensity: surfaceType === 'toxic' || surfaceType === 'cavern' ? 0.75 : 0.28,
    roughness: surfaceType === 'snow' ? 0.14 : 0.08,
    metalness: 0.32,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    envMapIntensity: 1.55,
    transparent: true,
    opacity: 0.84,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });

  mat.customProgramCacheKey = () => `neon_animated_water_${surfaceType}_v1`;
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = worldEnvUniforms.uTime;
    shader.uniforms.uWind = worldEnvUniforms.uWind;
    shader.uniforms.uDaylight = worldEnvUniforms.uDaylight;

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform float uTime;
        uniform vec2 uWind;
        varying vec3 vWaterWorldPos;`,
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vec4 wInst = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          wInst = instanceMatrix * wInst;
        #endif
        vec3 wPosCalc = (modelMatrix * wInst).xyz;
        float waveH = sin(wPosCalc.x * 2.2 + uTime * 2.4 + uWind.x) * 0.014
                    + cos(wPosCalc.z * 2.6 - uTime * 2.1 + uWind.y) * 0.012;
        transformed.y += waveH;
        vWaterWorldPos = wPosCalc;`,
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform float uTime;
        uniform vec2 uWind;
        uniform float uDaylight;
        varying vec3 vWaterWorldPos;`,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        vec2 flowUv = vWaterWorldPos.xz * 0.9 + uWind * uTime * 0.16;
        float w1 = sin(flowUv.x * 3.8 + sin(flowUv.y * 2.7 + uTime * 1.4));
        float w2 = cos(flowUv.y * 4.4 - cos(flowUv.x * 3.1 - uTime * 1.8));
        float caustic = smoothstep(0.45, 0.96, (w1 + w2) * 0.5 + 0.5);
        float foamStreak = smoothstep(0.76, 0.98, sin(flowUv.x * 2.1 + flowUv.y * 1.9 + uTime * 2.2) * 0.5 + 0.5);
        diffuseColor.rgb += vec3(0.32, 0.46, 0.55) * caustic * (0.28 + uDaylight * 0.32);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.84, 0.95, 1.0), foamStreak * 0.26);`,
      );
  };

  return mat;
}

/**
 * Enhances instanced tree canopies, alien vegetation, grass tufts, and shoreline reeds
 * with GPU-accelerated traveling wind gust waves (zero CPU matrix rebuilds!).
 */
export function enhanceFoliageMaterialWithWind(
  material: THREE.MeshStandardMaterial,
  swayAmplitude = 0.09,
): void {
  const keyTag = Math.round(swayAmplitude * 100);
  material.customProgramCacheKey = () => `neon_wind_foliage_${keyTag}_v1`;
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = worldEnvUniforms.uTime;
    shader.uniforms.uWind = worldEnvUniforms.uWind;
    shader.uniforms.uWindEnabled = worldEnvUniforms.uWindEnabled;
    shader.uniforms.uSwayAmp = { value: swayAmplitude };

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform float uTime;
        uniform vec2 uWind;
        uniform float uWindEnabled;
        uniform float uSwayAmp;`,
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        if (uWindEnabled > 0.5) {
          vec4 fInst = vec4(0.0, 0.0, 0.0, 1.0);
          #ifdef USE_INSTANCING
            fInst = instanceMatrix * fInst;
          #endif
          vec3 fWorld = (modelMatrix * fInst).xyz;
          float heightWeight = clamp(position.y + 0.25, 0.0, 1.4);
          float gust = sin(uTime * 2.3 + fWorld.x * 0.55 + fWorld.z * 0.42) * 0.65
                     + sin(uTime * 4.7 + fWorld.x * 1.15 - fWorld.z * 0.9) * 0.35;
          transformed.x += uWind.x * gust * uSwayAmp * heightWeight;
          transformed.z += uWind.y * gust * uSwayAmp * heightWeight;
        }`,
      );
  };
  material.needsUpdate = true;
}

/**
 * Creates a crisp procedural twin-tread / tire-track decal texture (headless-Node safe).
 */
function createVehicleTrackTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, 128, 128);

  // Twin armored tank treads / tire grooves with soft alpha fade at ends
  for (const laneX of [16, 80]) {
    const grad = ctx.createLinearGradient(0, 0, 0, 128);
    grad.addColorStop(0, 'rgba(20, 18, 16, 0)');
    grad.addColorStop(0.2, 'rgba(24, 22, 20, 0.68)');
    grad.addColorStop(0.8, 'rgba(24, 22, 20, 0.68)');
    grad.addColorStop(1, 'rgba(20, 18, 16, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(laneX, 4, 32, 120);

    // Individual cleat lug impressions
    ctx.fillStyle = 'rgba(8, 8, 8, 0.58)';
    for (let y = 10; y < 118; y += 14) {
      ctx.fillRect(laneX + 3, y, 26, 6);
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * GPU-instanced ring-buffer for realistic persistent vehicle tire & tank tread tracks on terrain.
 * Zero per-frame allocations and dynamically scales pool budget across Low..Cinematic presets.
 */
export class VehicleTrackSystem {
  readonly mesh: THREE.InstancedMesh;
  private readonly maxCapacity: number;
  private activeLimit: number;
  private cursor = 0;
  private readonly dummy = new THREE.Object3D();
  private readonly trackTex: THREE.CanvasTexture | null;
  private readonly material: THREE.MeshBasicMaterial;
  private readonly geometry: THREE.PlaneGeometry;

  constructor(maxCapacity = 480) {
    this.maxCapacity = maxCapacity;
    this.activeLimit = maxCapacity;
    this.geometry = new THREE.PlaneGeometry(0.68, 0.82);
    this.geometry.rotateX(-Math.PI / 2);
    this.trackTex = createVehicleTrackTexture();

    this.material = new THREE.MeshBasicMaterial({
      color: 0x26221e,
      map: this.trackTex ?? undefined,
      transparent: true,
      opacity: 0.44,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });

    this.mesh = new THREE.InstancedMesh(this.geometry, this.material, maxCapacity);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 3;
    this.clear();
  }

  setBiomeTint(surfaceType: TerrainSurfaceType): void {
    if (surfaceType === 'snow') {
      this.material.color.setHex(0x6d8aa3);
      this.material.opacity = 0.52;
    } else if (surfaceType === 'sand') {
      this.material.color.setHex(0x6b4b2a);
      this.material.opacity = 0.5;
    } else if (surfaceType === 'lunar') {
      this.material.color.setHex(0x3a3f47);
      this.material.opacity = 0.52;
    } else if (surfaceType === 'earth') {
      this.material.color.setHex(0x2a2118);
      this.material.opacity = 0.5;
    } else if (surfaceType === 'toxic') {
      this.material.color.setHex(0x162b1c);
      this.material.opacity = 0.46;
    } else {
      this.material.color.setHex(0x181c24);
      this.material.opacity = 0.36;
    }
  }

  setEnabledAndLimit(enabled: boolean, maxTracks: number): void {
    this.mesh.visible = enabled && maxTracks > 0;
    this.activeLimit = Math.max(0, Math.min(this.maxCapacity, maxTracks));
    if (this.cursor >= this.activeLimit && this.activeLimit > 0) {
      this.cursor = 0;
    }
  }

  stampTrack(x: number, z: number, yaw: number, widthScale = 1.0): void {
    if (!this.mesh.visible || this.activeLimit <= 0) return;
    const idx = this.cursor;
    this.cursor = (this.cursor + 1) % this.activeLimit;

    this.dummy.position.set(x, 0.024, z);
    this.dummy.rotation.set(0, yaw, 0);
    this.dummy.scale.set(widthScale, 1, Math.max(0.75, widthScale * 0.92));
    this.dummy.updateMatrix();
    this.mesh.setMatrixAt(idx, this.dummy.matrix);
    this.mesh.instanceMatrix.needsUpdate = true;
  }

  clear(): void {
    this.cursor = 0;
    this.dummy.position.set(0, -100, 0);
    this.dummy.scale.set(0.001, 0.001, 0.001);
    this.dummy.rotation.set(0, 0, 0);
    this.dummy.updateMatrix();
    for (let i = 0; i < this.maxCapacity; i++) {
      this.mesh.setMatrixAt(i, this.dummy.matrix);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
  }

  dispose(): void {
    this.geometry.dispose();
    this.material.dispose();
    this.trackTex?.dispose();
  }
}

/**
 * Subtle Volumetric Atmospheric Scattering & Sun-Shaft Haze layer hovering over the tactical view.
 * Dynamically shifts color, density, and warm/cool sun scatter with Day/Night cycle and Storms.
 */
export class VolumetricAtmosphereRig {
  readonly group = new THREE.Group();
  private readonly hazeMat: THREE.ShaderMaterial;
  private readonly hazeMesh: THREE.Mesh;
  private readonly hazeGeo: THREE.PlaneGeometry;

  constructor() {
    this.hazeGeo = new THREE.PlaneGeometry(110, 110);
    this.hazeGeo.rotateX(-Math.PI / 2);
    this.hazeMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: worldEnvUniforms.uTime,
        uWind: worldEnvUniforms.uWind,
        uColor: { value: new THREE.Color(0x6bb6e8) },
        uOpacity: { value: 0.14 },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        uniform vec2 uWind;
        uniform vec3 uColor;
        uniform float uOpacity;
        varying vec2 vUv;

        float hHash(vec2 p) {
          p = fract(p * vec2(234.34, 435.345));
          p += dot(p, p + 34.23);
          return fract(p.x * p.y);
        }
        float hNoise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          vec2 u = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(hHash(i), hHash(i + vec2(1.0, 0.0)), u.x),
            mix(hHash(i + vec2(0.0, 1.0)), hHash(i + vec2(1.0, 1.0)), u.x),
            u.y
          );
        }

        void main() {
          vec2 centered = (vUv - 0.5) * 2.0;
          float radial = smoothstep(1.05, 0.18, length(centered));
          vec2 drift = vUv * 4.2 + uWind * uTime * 0.025;
          float wisp1 = hNoise(drift);
          float wisp2 = hNoise(drift * 2.1 - uTime * 0.04);
          float clouds = smoothstep(0.32, 0.82, wisp1 * 0.65 + wisp2 * 0.35);
          // Diagonal volumetric sun-shaft modulation
          float shafts = 0.72 + 0.28 * sin((vUv.x + vUv.y * 0.65) * 14.0 + uTime * 0.25);
          float alpha = radial * clouds * shafts * uOpacity;
          gl_FragColor = vec4(uColor, alpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    this.hazeMesh = new THREE.Mesh(this.hazeGeo, this.hazeMat);
    this.hazeMesh.position.y = 6.2;
    this.hazeMesh.renderOrder = 14;
    this.group.add(this.hazeMesh);
  }

  update(
    camX: number,
    camZ: number,
    colorHex: string | number,
    daylightFactor: number,
    stormIntensity: number,
    enabled: boolean,
  ): void {
    this.group.visible = enabled;
    if (!enabled) return;
    this.group.position.set(camX, 0, camZ);
    this.hazeMat.uniforms.uColor.value.set(colorHex);
    this.hazeMat.uniforms.uOpacity.value = 0.05 + daylightFactor * 0.055 + stormIntensity * 0.095;
  }

  dispose(): void {
    this.hazeGeo.dispose();
    this.hazeMat.dispose();
  }
}
