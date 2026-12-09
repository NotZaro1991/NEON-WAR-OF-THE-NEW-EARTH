import * as THREE from 'three';

/**
 * Architectural & Military-Engineering 3D Procedural Geometry Kit
 * Supplies beveled sloped composite tank hulls, multi-faceted stealth MBT turrets,
 * rhomboidal caterpillar track pods, V-hull APC bodies, sculpted ballistic cuirasses,
 * curved ergonomic pauldrons, and detailed mechanical weapon/turret sub-assemblies
 * (APS radar panels, smoke dischargers, CITV panoramic optics, bore evacuators, hydraulic rams).
 */

/** Extruded lateral-profile sloped composite MBT armored hull (grounded at y = 0). */
export function createSlopedTankHullGeo(
  width: number,
  length: number,
  height: number,
): THREE.ExtrudeGeometry {
  const hl = length * 0.5;
  // Side profile in (z, y) coordinates — extruded along X
  const shape = new THREE.Shape();
  shape.moveTo(-hl * 0.92, 0.04); // rear lower hull
  shape.lineTo(hl * 0.78, 0.04); // belly plate
  shape.lineTo(hl * 1.02, height * 0.48); // sharp lower glacis beak
  shape.lineTo(hl * 0.52, height * 0.96); // sharp sloped upper glacis
  shape.lineTo(-hl * 0.58, height * 0.96); // flat turret deck
  shape.lineTo(-hl * 0.96, height * 0.82); // rear engine deck slope
  shape.lineTo(-hl * 1.0, height * 0.32); // rear exhaust fascia
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: width,
    bevelEnabled: true,
    bevelThickness: 0.022,
    bevelSize: 0.018,
    bevelSegments: 2,
  });
  // Map shape X -> world Z, extrusion depth -> world X centered
  geo.rotateY(-Math.PI / 2);
  geo.translate(width * 0.5, 0, 0);
  geo.computeVertexNormals();
  return geo;
}

/** Extruded rhomboidal armored caterpillar track pod profile (angled front idler & rear sprocket). */
export function createArmoredTrackPodGeo(
  width: number,
  length: number,
  height: number,
): THREE.ExtrudeGeometry {
  const hl = length * 0.5;
  const shape = new THREE.Shape();
  shape.moveTo(-hl * 0.84, 0);
  shape.lineTo(hl * 0.84, 0);
  shape.lineTo(hl * 1.02, height * 0.52);
  shape.lineTo(hl * 0.92, height);
  shape.lineTo(-hl * 0.92, height);
  shape.lineTo(-hl * 1.02, height * 0.52);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: width,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.01,
    bevelSegments: 1,
  });
  geo.rotateY(-Math.PI / 2);
  geo.translate(width * 0.5, 0, 0);
  geo.computeVertexNormals();
  return geo;
}

/** Extruded multi-faceted modern arrowhead/wedge stealth MBT turret (Leopard 2A8 / PL-01 / KF51). */
export function createStealthTurretGeo(
  width: number,
  length: number,
  height: number,
  variant: 'arrowhead' | 'stealth_hex' | 'siege_heavy' | 'quantum_oct' = 'arrowhead',
): THREE.ExtrudeGeometry {
  const hw = width * 0.5;
  const hl = length * 0.5;
  const shape = new THREE.Shape();

  if (variant === 'stealth_hex') {
    shape.moveTo(-hw * 0.65, -hl);
    shape.lineTo(hw * 0.65, -hl);
    shape.lineTo(hw * 1.04, -hl * 0.12);
    shape.lineTo(hw * 0.72, hl * 0.78);
    shape.lineTo(hw * 0.28, hl * 1.04);
    shape.lineTo(-hw * 0.28, hl * 1.04);
    shape.lineTo(-hw * 0.72, hl * 0.78);
    shape.lineTo(-hw * 1.04, -hl * 0.12);
  } else if (variant === 'siege_heavy') {
    shape.moveTo(-hw * 0.88, -hl * 1.02);
    shape.lineTo(hw * 0.88, -hl * 1.02);
    shape.lineTo(hw * 1.02, -hl * 0.2);
    shape.lineTo(hw * 0.94, hl * 0.62);
    shape.lineTo(hw * 0.52, hl * 0.96);
    shape.lineTo(-hw * 0.52, hl * 0.96);
    shape.lineTo(-hw * 0.94, hl * 0.62);
    shape.lineTo(-hw * 1.02, -hl * 0.2);
  } else if (variant === 'quantum_oct') {
    shape.moveTo(-hw * 0.58, -hl * 0.98);
    shape.lineTo(hw * 0.58, -hl * 0.98);
    shape.lineTo(hw * 0.98, -hl * 0.42);
    shape.lineTo(hw * 0.98, hl * 0.42);
    shape.lineTo(hw * 0.52, hl * 0.98);
    shape.lineTo(-hw * 0.52, hl * 0.98);
    shape.lineTo(-hw * 0.98, hl * 0.42);
    shape.lineTo(-hw * 0.98, -hl * 0.42);
  } else {
    // Modern Arrowhead Wedge Composite Turret (Leopard 2A8 / K2 / AbramsX)
    shape.moveTo(-hw * 0.78, -hl * 1.04); // rear bustle
    shape.lineTo(hw * 0.78, -hl * 1.04);
    shape.lineTo(hw * 1.02, -hl * 0.08); // wide armored cheek corner
    shape.lineTo(hw * 0.56, hl * 0.94); // sharp arrowhead composite cheek
    shape.lineTo(hw * 0.22, hl * 1.0); // mantlet aperture
    shape.lineTo(-hw * 0.22, hl * 1.0);
    shape.lineTo(-hw * 0.56, hl * 0.94);
    shape.lineTo(-hw * 1.02, -hl * 0.08);
  }
  shape.closePath();

  const b = Math.min(0.028, height * 0.16);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.04, height - b * 2),
    bevelEnabled: true,
    bevelThickness: b,
    bevelSize: b * 1.25,
    bevelSegments: 2,
  });
  geo.rotateX(Math.PI / 2);
  geo.translate(0, height * 0.5, 0);
  geo.computeVertexNormals();
  return geo;
}

/** Extruded mine-resistant V-hull APC / IFV body (Boxer / Patria / Stryker reference). */
export function createIfvHullGeo(width: number, length: number, height: number): THREE.ExtrudeGeometry {
  const hl = length * 0.5;
  const shape = new THREE.Shape();
  shape.moveTo(-hl * 0.96, 0.02);
  shape.lineTo(hl * 0.76, 0.02);
  shape.lineTo(hl * 1.04, height * 0.44); // sloped prow
  shape.lineTo(hl * 0.58, height * 0.98); // raked armored windshield deck
  shape.lineTo(-hl * 0.88, height * 0.98); // troop compartment roof
  shape.lineTo(-hl * 1.0, height * 0.62); // angled rear troop ramp
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: width,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.018,
    bevelSegments: 2,
  });
  geo.rotateY(-Math.PI / 2);
  geo.translate(width * 0.5, 0, 0);
  geo.computeVertexNormals();
  return geo;
}

/** Sculpted V-tapered tactical ballistic cuirass / exoskeleton torso (grounded at y = 0). */
export function createSculptedCuirassGeo(
  width: number,
  height: number,
  depth: number,
): THREE.ExtrudeGeometry {
  const hw = width * 0.5;
  const shape = new THREE.Shape();
  shape.moveTo(-hw * 0.64, 0); // tapered armored waist
  shape.lineTo(hw * 0.64, 0);
  shape.lineTo(hw * 1.02, height * 0.64); // broad armored pectoral flair
  shape.lineTo(hw * 0.84, height); // collarbone bevel
  shape.lineTo(-hw * 0.84, height);
  shape.lineTo(-hw * 1.02, height * 0.64);
  shape.closePath();

  const b = Math.min(0.018, depth * 0.16);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.02, depth - b * 2),
    bevelEnabled: true,
    bevelThickness: b,
    bevelSize: b,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -(depth * 0.5 - b));
  geo.computeVertexNormals();
  return geo;
}

/** Curved/faceted ergonomic layered shoulder pauldron geometry. */
export function createErgonomicPauldronGeo(size: number): THREE.ExtrudeGeometry {
  const rOut = size * 0.74;
  const rIn = size * 0.44;
  const shape = new THREE.Shape();
  const segs = 8;
  for (let i = 0; i <= segs; i++) {
    const a = -0.15 + (i / segs) * (Math.PI * 0.68);
    const x = Math.cos(a) * rOut;
    const y = Math.sin(a) * rOut;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  for (let i = segs; i >= 0; i--) {
    const a = -0.15 + (i / segs) * (Math.PI * 0.68);
    shape.lineTo(Math.cos(a) * rIn, Math.sin(a) * rIn);
  }
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: size * 0.96,
    bevelEnabled: true,
    bevelThickness: size * 0.08,
    bevelSize: size * 0.06,
    bevelSegments: 1,
  });
  geo.translate(-size * 0.24, -size * 0.34, -size * 0.48);
  geo.computeVertexNormals();
  return geo;
}

export interface EngineeredTankChassisOptions {
  group: THREE.Group;
  width: number;
  length: number;
  bulk: number;
  isIron: boolean;
  isVoid: boolean;
  isTitan?: boolean;
  hullMat: THREE.Material;
  plateMat: THREE.Material;
  darkMetal: THREE.Material;
  gunmetal: THREE.Material;
  glowPrimary: THREE.Material;
  glowProfile: THREE.Material;
}

/**
 * Builds a high-complexity modern tracked MBT undercarriage with:
 * - Angled rhomboidal caterpillar track pods + 6 articulated roadwheels + drive sprockets
 * - Modular composite side skirts + ERA reactive armor wedge tiles
 * - Extruded sloped composite glacis hull + recessed driver optic periscope + tow shackles
 * - Rear turbine louver deck + twin thermal vents + corner APS radar modules + whip antennas
 */
export function buildEngineeredTrackedChassis(opts: EngineeredTankChassisOptions): void {
  const {
    group,
    width,
    length,
    bulk,
    isIron,
    isVoid,
    isTitan = false,
    hullMat,
    plateMat,
    darkMetal,
    gunmetal,
    glowPrimary,
    glowProfile,
  } = opts;

  const halfX = width * 0.5 * bulk;
  const trackW = 0.2 * bulk;
  const trackH = 0.22;

  for (const sx of [-halfX, halfX]) {
    const outward = sx > 0 ? 1 : -1;

    // 1. Angled Rhomboidal Caterpillar Track Pod (ExtrudeGeometry)
    const trackPod = new THREE.Mesh(createArmoredTrackPodGeo(trackW, length, trackH), darkMetal);
    trackPod.position.set(sx, 0.005, 0);
    trackPod.castShadow = true;
    trackPod.receiveShadow = true;
    group.add(trackPod);

    // 2. Six Articulated Roadwheels + Hub Bolts along bottom run + Elevated Front Idler & Rear Drive Sprocket
    const wheelCount = 5;
    for (let wi = 0; wi < wheelCount; wi++) {
      const wz = -length * 0.34 + (wi / (wheelCount - 1)) * length * 0.68;
      const wheel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.072, 0.072, trackW * 1.06, 10),
        gunmetal,
      );
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(sx, 0.078, wz);
      group.add(wheel);

      const hub = new THREE.Mesh(
        new THREE.CylinderGeometry(0.032, 0.032, trackW * 1.14, 6),
        plateMat,
      );
      hub.rotation.z = Math.PI / 2;
      hub.position.set(sx, 0.078, wz);
      group.add(hub);
    }

    // Elevated Front Idler & Rear Toothed Drive Sprocket
    for (const sz of [-length * 0.44, length * 0.44]) {
      const sprocket = new THREE.Mesh(
        new THREE.CylinderGeometry(0.082, 0.082, trackW * 1.08, 8),
        plateMat,
      );
      sprocket.rotation.z = Math.PI / 2;
      sprocket.position.set(sx, 0.135, sz);
      group.add(sprocket);
    }

    // 3. Layered Composite Armored Side Skirt + Angled Front/Rear Mudguard Fenders
    const skirt = new THREE.Mesh(
      new THREE.BoxGeometry(trackW * 1.18, 0.11, length * 0.94),
      plateMat,
    );
    skirt.position.set(sx + outward * 0.015, 0.225, 0);
    skirt.castShadow = true;
    group.add(skirt);

    for (const fz of [-length * 0.47, length * 0.47]) {
      const fender = new THREE.Mesh(new THREE.BoxGeometry(trackW * 1.24, 0.045, 0.16), gunmetal);
      fender.position.set(sx, 0.215, fz);
      fender.rotation.x = fz > 0 ? 0.42 : -0.42;
      group.add(fender);
    }

    // 4. Modular Angled ERA (Explosive Reactive Armor) Wedge Blocks along flanks
    const eraCount = isIron ? 5 : 4;
    for (let ei = 0; ei < eraCount; ei++) {
      const ez = -length * 0.34 + (ei / (eraCount - 1)) * length * 0.68;
      const era = new THREE.Mesh(
        new THREE.BoxGeometry(isIron ? 0.06 : 0.042, 0.115, (length * 0.72) / eraCount),
        ei % 2 === 0 ? hullMat : plateMat,
      );
      era.position.set(sx + outward * (trackW * 0.62), 0.21, ez);
      era.rotation.z = outward * -0.18;
      group.add(era);
    }

    // 5. Recessed Glowing Engineering Diagnostic Rail along side skirt
    const trim = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.028, length * 0.84), glowPrimary);
    trim.position.set(sx + outward * (trackW * 0.66), 0.265, 0);
    group.add(trim);
  }

  // 6. Extruded Sloped Composite MBT Main Hull (K2 / Leopard 2A8 / PL-01 Beak Profile)
  const hullW = width * 0.82 * bulk;
  const mainHull = new THREE.Mesh(createSlopedTankHullGeo(hullW, length * 0.98, 0.27), hullMat);
  mainHull.position.set(0, 0.12, 0);
  mainHull.castShadow = true;
  mainHull.receiveShadow = true;
  group.add(mainHull);

  // Upper Composite Glacis Applique Armor Plate + Driver Periscope Hood
  const glacisApplique = new THREE.Mesh(
    new THREE.BoxGeometry(hullW * 0.84, 0.045, length * 0.3),
    plateMat,
  );
  glacisApplique.position.set(0, 0.34, length * 0.33);
  glacisApplique.rotation.x = 0.38;
  group.add(glacisApplique);

  // Recessed Driver Tri-Periscope Optical Hood
  const driverHood = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.055, 0.12), gunmetal);
  driverHood.position.set(0, 0.38, length * 0.25);
  group.add(driverHood);
  const driverGlass = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.028, 0.04), glowProfile);
  driverGlass.position.set(0, 0.385, length * 0.31);
  group.add(driverGlass);

  // Twin Armored LED Headlamps + Front Tow Shackles
  for (const hx of [-hullW * 0.36, hullW * 0.36]) {
    const lampGuard = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.055, 0.06), gunmetal);
    lampGuard.position.set(hx, 0.275, length * 0.47);
    group.add(lampGuard);
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.028, 0.025), glowProfile);
    lamp.position.set(hx, 0.275, length * 0.5);
    group.add(lamp);

    // Front armored recovery shackle lug
    const shackle = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.06, 0.07), gunmetal);
    shackle.position.set(hx * 0.72, 0.2, length * 0.51);
    group.add(shackle);
  }

  // 7. Rear Gas-Turbine Engine Louver Deck + Twin Armored Exhaust Stacks + Glowing Thermal Core
  const engineDeck = new THREE.Mesh(
    new THREE.BoxGeometry(hullW * 0.86, 0.065, length * 0.32),
    gunmetal,
  );
  engineDeck.position.set(0, 0.39, -length * 0.31);
  group.add(engineDeck);

  // Slatted radiator louvers on engine deck
  for (let li = 0; li < 4; li++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(hullW * 0.74, 0.018, 0.032), darkMetal);
    slat.position.set(0, 0.428, -length * 0.2 - li * 0.068);
    group.add(slat);
  }
  const thermalCore = new THREE.Mesh(
    new THREE.BoxGeometry(hullW * 0.56, 0.035, 0.06),
    glowPrimary,
  );
  thermalCore.position.set(0, 0.36, -length * 0.49);
  group.add(thermalCore);

  // Twin Rear Armored Exhaust Ports
  for (const ex of [-hullW * 0.34, hullW * 0.34]) {
    const exhaust = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.08, 0.14), darkMetal);
    exhaust.position.set(ex, 0.32, -length * 0.48);
    group.add(exhaust);
  }

  // 8. Faction-Distinctive Engineering Prow & Rear Hardware
  if (isIron) {
    // Heavy Hydraulic Armored Mine-Plow / Siege Dozer Blade with Twin Actuator Rams
    const dozer = new THREE.Mesh(new THREE.BoxGeometry(width * 1.08 * bulk, 0.17, 0.075), plateMat);
    dozer.position.set(0, 0.145, length * 0.56);
    dozer.rotation.x = -0.34;
    group.add(dozer);
    // Dozer serrated cutting teeth
    for (const tx of [-0.32, -0.16, 0, 0.16, 0.32]) {
      const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.07, 0.09), gunmetal);
      tooth.position.set(tx * bulk, 0.075, length * 0.58);
      group.add(tooth);
    }
    for (const rx of [-hullW * 0.3, hullW * 0.3]) {
      const ram = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.24, 6), gunmetal);
      ram.rotation.x = Math.PI / 2 - 0.22;
      ram.position.set(rx, 0.18, length * 0.48);
      group.add(ram);
    }
  } else if (isVoid) {
    // Angular PL-01 Radar-Absorbent Stealth Faceted Prow Beak
    const stealthProw = new THREE.Mesh(new THREE.ConeGeometry(hullW * 0.62, 0.34, 4), hullMat);
    stealthProw.rotation.x = Math.PI / 2;
    stealthProw.rotation.y = Math.PI / 4;
    stealthProw.scale.set(1, 1, 0.34);
    stealthProw.position.set(0, 0.24, length * 0.58);
    group.add(stealthProw);
  } else if (isTitan) {
    // Twin Rear Quantum Flux Stabilizer Fins
    for (const fx of [-hullW * 0.42, hullW * 0.42]) {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.16, 0.24), plateMat);
      fin.position.set(fx, 0.42, -length * 0.38);
      fin.rotation.z = fx > 0 ? -0.24 : 0.24;
      group.add(fin);
    }
  }
}

/**
 * Adds modern engineering turret sub-assemblies:
 * - Rear autoloader bustle + armored stowage basket + blow-out panels
 * - Dual 4-tube angled smoke grenade discharger banks
 * - Active Protection System (APS) flat radar panels
 * - 360° Commander Independent Thermal Viewer (CITV) panoramic optic mast
 * - Dual flexible whip comms antennas
 */
export function addEngineeredTurretHardware(
  turretGroup: THREE.Group,
  width: number,
  length: number,
  bulk: number,
  plateMat: THREE.Material,
  gunmetal: THREE.Material,
  darkMetal: THREE.Material,
  glowProfile: THREE.Material,
  glowPrimary: THREE.Material,
  glassMat?: THREE.Material,
): void {
  const hw = width * 0.5 * bulk;
  const hl = length * 0.5;

  // 1. Rear Autoloader Bustle + Stowage Cage Rail + Blow-out Panels
  const bustle = new THREE.Mesh(new THREE.BoxGeometry(width * 0.72 * bulk, 0.15, 0.24), gunmetal);
  bustle.position.set(0, 0.02, -hl - 0.06);
  turretGroup.add(bustle);

  const blowout = new THREE.Mesh(new THREE.BoxGeometry(width * 0.58 * bulk, 0.035, 0.18), plateMat);
  blowout.position.set(0, 0.11, -hl - 0.05);
  turretGroup.add(blowout);

  // Rear glowing capacitor status bar
  const rearStrip = new THREE.Mesh(new THREE.BoxGeometry(width * 0.5 * bulk, 0.03, 0.03), glowPrimary);
  rearStrip.position.set(0, 0.04, -hl - 0.185);
  turretGroup.add(rearStrip);

  // 2. Dual 4-Tube Angled Smoke Grenade Dischargers + Corner APS Radar Panels
  for (const sx of [-1, 1]) {
    const discharger = new THREE.Group();
    discharger.position.set(sx * (hw * 0.96), 0.04, hl * 0.34);
    discharger.rotation.y = sx * 0.45;
    discharger.rotation.x = -0.35;
    for (let ti = 0; ti < 3; ti++) {
      const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 0.11, 6), darkMetal);
      tube.rotation.x = Math.PI / 2;
      tube.position.set((ti - 1) * 0.032, (ti % 2) * 0.022, 0);
      discharger.add(tube);
    }
    turretGroup.add(discharger);

    // Angled APS (Active Protection System) flat radar tile on turret flank
    const aps = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.09, 0.14), gunmetal);
    aps.position.set(sx * (hw * 1.02), 0.02, -hl * 0.15);
    aps.rotation.z = sx * -0.18;
    turretGroup.add(aps);
    const apsLed = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.05, 0.09), glowProfile);
    apsLed.position.set(sx * (hw * 1.045), 0.02, -hl * 0.15);
    turretGroup.add(apsLed);
  }

  // 3. 360° Commander Independent Thermal Viewer (CITV) Panoramic Sight + Commander Hatch
  const hatch = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.125, 0.055, 10), plateMat);
  hatch.position.set(-hw * 0.34, 0.145, -hl * 0.16);
  turretGroup.add(hatch);

  const citvBase = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.068, 0.09, 10), gunmetal);
  citvBase.position.set(hw * 0.36, 0.165, hl * 0.06);
  turretGroup.add(citvBase);

  const citvHead = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.085, 0.1), plateMat);
  citvHead.position.set(hw * 0.36, 0.23, hl * 0.06);
  turretGroup.add(citvHead);

  const citvLens = new THREE.Mesh(
    new THREE.BoxGeometry(0.068, 0.044, 0.028),
    glassMat ?? glowProfile,
  );
  citvLens.position.set(hw * 0.36, 0.23, hl * 0.112);
  turretGroup.add(citvLens);

  // 4. Twin Tapered Whip Comms Antennas on Rear Bustle
  for (const ax of [-hw * 0.56, hw * 0.56]) {
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.011, 0.42, 5), darkMetal);
    mast.position.set(ax, 0.28, -hl - 0.1);
    mast.rotation.x = -0.14;
    turretGroup.add(mast);
  }
}

/**
 * Adds a realistic engineered main tank gun barrel with:
 * - Armored thermal barrel shroud
 * - Cylindrical bore evacuator (fume extractor) mid-barrel
 * - Perforated twin-baffle muzzle brake
 * - Twin hydraulic recoil recovery cylinders
 */
export function buildEngineeredMainGunBarrel(
  barrelGroup: THREE.Group,
  length: number,
  radius: number,
  offsetX: number,
  offsetY: number,
  startZ: number,
  gunmetal: THREE.Material,
  plateMat: THREE.Material,
  glowAccent: THREE.Material,
): void {
  // Armored recoil sleeve & hydraulic recovery cylinders at breech
  const sleeve = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 1.48, radius * 1.62, length * 0.28, 10),
    plateMat,
  );
  sleeve.rotation.x = Math.PI / 2;
  sleeve.position.set(offsetX, offsetY, startZ + length * 0.14);
  barrelGroup.add(sleeve);

  for (const ry of [-radius * 1.15, radius * 1.15]) {
    const hydro = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.36, radius * 0.36, length * 0.34, 6),
      gunmetal,
    );
    hydro.rotation.x = Math.PI / 2;
    hydro.position.set(offsetX, offsetY + ry, startZ + length * 0.18);
    barrelGroup.add(hydro);
  }

  // Main precision tapered cannon tube
  const tube = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.86, radius * 1.06, length, 10),
    gunmetal,
  );
  tube.rotation.x = Math.PI / 2;
  tube.position.set(offsetX, offsetY, startZ + length * 0.5);
  barrelGroup.add(tube);

  // Cylindrical Bore Evacuator (Fume Extractor) mid-barrel
  const evac = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 1.42, radius * 1.42, length * 0.22, 12),
    plateMat,
  );
  evac.rotation.x = Math.PI / 2;
  evac.position.set(offsetX, offsetY, startZ + length * 0.48);
  barrelGroup.add(evac);

  // Cooling / electromagnetic accelerator energy rail strip along upper barrel
  const rail = new THREE.Mesh(
    new THREE.BoxGeometry(radius * 0.55, radius * 0.48, length * 0.78),
    glowAccent,
  );
  rail.position.set(offsetX, offsetY + radius * 1.05, startZ + length * 0.5);
  barrelGroup.add(rail);

  // Twin-Baffle Perforated Muzzle Brake
  const muzzle = new THREE.Mesh(
    new THREE.BoxGeometry(radius * 2.5, radius * 2.1, length * 0.16),
    plateMat,
  );
  muzzle.position.set(offsetX, offsetY, startZ + length * 0.96);
  barrelGroup.add(muzzle);
}
