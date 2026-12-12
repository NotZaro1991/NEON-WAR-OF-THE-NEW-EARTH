import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { MilitaryMedalDefinition } from '../game/data/militaryHonors';

interface Medal3DCanvasProps {
  medal: MilitaryMedalDefinition;
  locked?: boolean;
  className?: string;
}

function buildMedallionShape(shapeKind: MilitaryMedalDefinition['design']['shape']): THREE.Shape {
  const s = new THREE.Shape();
  if (shapeKind === 'star_8') {
    const pts = 16;
    for (let i = 0; i < pts; i += 1) {
      const a = (i / pts) * Math.PI * 2 - Math.PI / 2;
      const r = i % 2 === 0 ? 1.05 : 0.72;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (i === 0) s.moveTo(x, y);
      else s.lineTo(x, y);
    }
    s.closePath();
    return s;
  }
  if (shapeKind === 'shield_crest') {
    s.moveTo(0, 1.02);
    s.lineTo(0.86, 0.76);
    s.lineTo(0.8, -0.18);
    s.quadraticCurveTo(0.68, -0.76, 0, -1.08);
    s.quadraticCurveTo(-0.68, -0.76, -0.8, -0.18);
    s.lineTo(-0.86, 0.76);
    s.closePath();
    return s;
  }
  if (shapeKind === 'diamond_prism') {
    s.moveTo(0, 1.12);
    s.lineTo(0.84, 0);
    s.lineTo(0, -1.12);
    s.lineTo(-0.84, 0);
    s.closePath();
    return s;
  }
  if (shapeKind === 'cross_iron') {
    const w = 0.34;
    const arm = 0.98;
    const flare = 0.44;
    s.moveTo(-flare, arm);
    s.lineTo(flare, arm);
    s.lineTo(w, w);
    s.lineTo(arm, flare);
    s.lineTo(arm, -flare);
    s.lineTo(w, -w);
    s.lineTo(flare, -arm);
    s.lineTo(-flare, -arm);
    s.lineTo(-w, -w);
    s.lineTo(-arm, -flare);
    s.lineTo(-arm, flare);
    s.lineTo(-w, w);
    s.closePath();
    return s;
  }
  if (shapeKind === 'octagon_plate' || shapeKind === 'hex_wing' || shapeKind === 'spear_crest') {
    const sides = shapeKind === 'hex_wing' ? 6 : shapeKind === 'spear_crest' ? 5 : 8;
    for (let i = 0; i < sides; i += 1) {
      const a = (i / sides) * Math.PI * 2 + Math.PI / sides;
      const r = shapeKind === 'spear_crest' && i === 0 ? 1.12 : 0.96;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (i === 0) s.moveTo(x, y);
      else s.lineTo(x, y);
    }
    s.closePath();
    return s;
  }
  s.absarc(0, 0, 0.96, 0, Math.PI * 2, false);
  return s;
}

/**
 * Interactive 3D Metallic PBR Medal Viewer using Three.js.
 * Renders realistic brushed metallic alloy, engraved relief ring, woven ribbon bar,
 * and restrained emissive core jewel without excessive neon glare.
 */
export const Medal3DCanvas: React.FC<Medal3DCanvasProps> = ({
  medal,
  locked = false,
  className = '',
}) => {
  const hostRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const width = Math.max(180, host.clientWidth || 260);
    const height = Math.max(180, host.clientHeight || 260);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 40);
    camera.position.set(0, 0.15, 5.2);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    host.innerHTML = '';
    host.appendChild(renderer.domElement);

    // Realistic studio three-point metallic lighting (crisp reflections, zero bloom washout)
    const amb = new THREE.AmbientLight(0xdbeafe, 0.52);
    scene.add(amb);

    const keyLight = new THREE.DirectionalLight(0xfff7ed, 2.3);
    keyLight.position.set(4.5, 5.5, 6);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x93c5fd, 1.0);
    fillLight.position.set(-4.5, 2.2, 3.5);
    scene.add(fillLight);

    const rimLight = new THREE.PointLight(
      new THREE.Color(locked ? '#64748b' : medal.design.emissiveHex),
      1.35,
      14,
    );
    rimLight.position.set(0, -2.2, -3.0);
    scene.add(rimLight);

    const root = new THREE.Group();
    scene.add(root);

    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];

    const primaryMetalMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(locked ? '#475569' : medal.design.primaryMetalHex),
      metalness: locked ? 0.55 : medal.design.metalness,
      roughness: locked ? 0.65 : medal.design.roughness,
      clearcoat: locked ? 0.05 : 0.35,
      clearcoatRoughness: 0.25,
    });
    const secondaryMetalMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(locked ? '#64748b' : medal.design.secondaryMetalHex),
      metalness: 0.92,
      roughness: 0.24,
      clearcoat: 0.28,
    });
    const ribbonMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(locked ? '#1e293b' : medal.design.ribbonPrimaryHex),
      metalness: 0.12,
      roughness: 0.78,
    });
    const stripeMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(locked ? '#475569' : medal.design.ribbonStripeHex),
      metalness: 0.25,
      roughness: 0.62,
    });
    const jewelMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(locked ? '#334155' : medal.design.emissiveHex),
      emissive: new THREE.Color(locked ? '#0f172a' : medal.design.emissiveHex),
      emissiveIntensity: locked ? 0.08 : 0.42, // Restrained AAA metallic highlight
      metalness: 0.3,
      roughness: 0.16,
    });
    materials.push(primaryMetalMat, secondaryMetalMat, ribbonMat, stripeMat, jewelMat);

    // 1. Extruded Sculpted Medallion Body
    const bodyShape = buildMedallionShape(medal.design.shape);
    const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
      depth: 0.18,
      bevelEnabled: true,
      bevelThickness: 0.06,
      bevelSize: 0.05,
      bevelSegments: 3,
    });
    bodyGeo.center();
    geometries.push(bodyGeo);
    const bodyMesh = new THREE.Mesh(bodyGeo, primaryMetalMat);
    bodyMesh.position.y = -0.32;
    root.add(bodyMesh);

    // 2. Engraved Raised Rim Torus (front & back)
    const rimGeo = new THREE.TorusGeometry(0.6, 0.055, 16, 42);
    geometries.push(rimGeo);
    for (const zSign of [1, -1]) {
      const rimMesh = new THREE.Mesh(rimGeo, secondaryMetalMat);
      rimMesh.position.set(0, -0.32, zSign * 0.14);
      root.add(rimMesh);
    }

    // 3. Central Faceted Relief Core (front & back)
    const coreGeo = new THREE.OctahedronGeometry(0.28, 0);
    geometries.push(coreGeo);
    for (const zSign of [1, -1]) {
      const coreMesh = new THREE.Mesh(coreGeo, jewelMat);
      coreMesh.scale.set(1, 1, 0.42);
      coreMesh.position.set(0, -0.32, zSign * 0.17);
      root.add(coreMesh);
    }

    // 4. Suspension Ring + Metallic Clasp + Woven Ribbon
    const ringGeo = new THREE.TorusGeometry(0.16, 0.032, 12, 24);
    geometries.push(ringGeo);
    const ringMesh = new THREE.Mesh(ringGeo, secondaryMetalMat);
    ringMesh.position.set(0, 0.72, 0);
    root.add(ringMesh);

    const ribbonGeo = new THREE.BoxGeometry(0.92, 0.84, 0.07);
    geometries.push(ribbonGeo);
    const ribbonMesh = new THREE.Mesh(ribbonGeo, ribbonMat);
    ribbonMesh.position.set(0, 1.18, 0);
    root.add(ribbonMesh);

    const stripeGeo = new THREE.BoxGeometry(0.22, 0.85, 0.082);
    geometries.push(stripeGeo);
    const stripeMesh = new THREE.Mesh(stripeGeo, stripeMat);
    stripeMesh.position.set(0, 1.18, 0);
    root.add(stripeMesh);

    const claspGeo = new THREE.BoxGeometry(1.06, 0.14, 0.14);
    geometries.push(claspGeo);
    const claspMesh = new THREE.Mesh(claspGeo, primaryMetalMat);
    claspMesh.position.set(0, 1.62, 0);
    root.add(claspMesh);

    // Drag rotation interaction
    let dragging = false;
    let lastX = 0;
    let userYaw = 0;
    let userPitch = 0.08;

    const onDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      renderer.domElement.setPointerCapture(e.pointerId);
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      lastX = e.clientX;
      userYaw += dx * 0.012;
    };
    const onUp = () => {
      dragging = false;
    };

    renderer.domElement.style.cursor = 'grab';
    renderer.domElement.addEventListener('pointerdown', onDown);
    renderer.domElement.addEventListener('pointermove', onMove);
    renderer.domElement.addEventListener('pointerup', onUp);
    renderer.domElement.addEventListener('pointerleave', onUp);

    let rafId = 0;
    const start = performance.now();
    const animate = (now: number) => {
      const t = (now - start) / 1000;
      if (!dragging) {
        userYaw += 0.0085;
      }
      root.rotation.y = userYaw;
      root.rotation.x = userPitch + Math.sin(t * 1.4) * 0.07;
      root.position.y = Math.sin(t * 1.8) * 0.06;
      renderer.render(scene, camera);
      rafId = window.requestAnimationFrame(animate);
    };
    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      renderer.domElement.removeEventListener('pointerdown', onDown);
      renderer.domElement.removeEventListener('pointermove', onMove);
      renderer.domElement.removeEventListener('pointerup', onUp);
      renderer.domElement.removeEventListener('pointerleave', onUp);
      for (const g of geometries) g.dispose();
      for (const m of materials) m.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, [medal, locked]);

  return (
    <div
      ref={hostRef}
      className={`relative h-full w-full select-none ${className}`}
      aria-label={`โมเดลเหรียญตรา 3 มิติ ${medal.nameTh}`}
    />
  );
};
