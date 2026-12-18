import * as THREE from 'three';
import {
  STAIR_CONFIG,
  TOP_Y,
  Z_PLATFORM_END,
  Z_PLATFORM_START,
} from './stairConfig.js';

function createTimberTexture(baseColor, grainColor, repeatX = 1, repeatY = 1) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, 256, 256);

  // Natural hardwood grain streaks
  for (let i = 0; i < 110; i++) {
    const x = Math.random() * 256;
    const w = 1 + Math.random() * 3.5;
    ctx.fillStyle = grainColor;
    ctx.globalAlpha = 0.12 + Math.random() * 0.18;
    ctx.fillRect(x, 0, w, 256);
  }
  ctx.globalAlpha = 1;

  // Plank seam lines
  ctx.strokeStyle = 'rgba(32, 16, 6, 0.32)';
  ctx.lineWidth = 2;
  for (let p = 64; p < 256; p += 64) {
    ctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, 256);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  return tex;
}

function addTimberBrace(parent, start, end, thickness, material) {
  const a = new THREE.Vector3(start[0], start[1], start[2]);
  const b = new THREE.Vector3(end[0], end[1], end[2]);
  const len = a.distanceTo(b);
  const brace = new THREE.Mesh(
    new THREE.BoxGeometry(thickness, len, thickness),
    material
  );
  brace.position.copy(a).add(b).multiplyScalar(0.5);
  brace.quaternion.setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    b.clone().sub(a).normalize()
  );
  brace.castShadow = true;
  brace.receiveShadow = true;
  parent.add(brace);
}

function createSignTexture(title, subtitle, accent = '#f59e0b') {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 160;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 512, 160);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, 496, 144);

  ctx.fillStyle = accent;
  ctx.font = 'bold 28px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(title, 256, 66);

  ctx.fillStyle = '#e2e8f0';
  ctx.font = 'bold 21px monospace';
  ctx.fillText(subtitle, 256, 114);

  return new THREE.CanvasTexture(canvas);
}

function createElevationRulerTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 160;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 160, 512);
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 156, 508);

  const labels = [
    { frac: 0.96, text: 'TOP 4.48m', color: '#4ade80' },
    { frac: 0.89, text: '4.0m', color: '#f8fafc' },
    { frac: 0.67, text: '3.0m', color: '#f8fafc' },
    { frac: 0.45, text: '2.0m', color: '#f8fafc' },
    { frac: 0.22, text: '1.0m', color: '#f8fafc' },
  ];

  ctx.font = 'bold 24px monospace';
  ctx.textAlign = 'center';
  labels.forEach(({ frac, text, color }) => {
    const y = Math.round((1 - frac) * 512);
    ctx.fillStyle = color;
    ctx.fillText(text, 80, Math.max(30, y));
    ctx.fillRect(10, Math.max(34, y + 6), 140, 3);
  });

  return new THREE.CanvasTexture(canvas);
}

function createScoreboardController() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext('2d');
  const texture = new THREE.CanvasTexture(canvas);

  let lastKey = '';

  function render(snapshot, activeHand) {
    const key = `${snapshot.state}|${snapshot.elapsedTime.toFixed(1)}|${snapshot.elevation.toFixed(2)}|${snapshot.grabCount}|${snapshot.slipCount}|${snapshot.grade}|${activeHand}`;
    if (key === lastKey) return;
    lastKey = key;

    ctx.fillStyle = '#0b1220';
    ctx.fillRect(0, 0, 512, 320);

    ctx.strokeStyle = snapshot.state === 'COMPLETED' ? '#22c55e' : '#38bdf8';
    ctx.lineWidth = 6;
    ctx.strokeRect(6, 6, 500, 308);

    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 20px monospace';
    ctx.textAlign = 'left';
    ctx.fillText('POLICE VERTICAL STAIR DRILL // 16 STEPS', 24, 42);

    const statusColor =
      snapshot.state === 'COMPLETED'
        ? '#4ade80'
        : snapshot.state === 'CLIMBING'
          ? '#fbbf24'
          : '#38bdf8';
    ctx.fillStyle = statusColor;
    ctx.font = 'bold 28px monospace';
    ctx.fillText(`STATUS: ${snapshot.state}`, 24, 84);

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 46px monospace';
    ctx.fillText(`${snapshot.elapsedTime.toFixed(1)}s`, 24, 146);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '22px monospace';
    ctx.fillText(
      `ELEV: ${snapshot.elevation.toFixed(2)}m / ${snapshot.targetElevation.toFixed(2)}m`,
      24,
      192
    );
    ctx.fillText(
      `GRABS: ${snapshot.grabCount}   ALT: ${snapshot.alternatingCount}   SLIPS: ${snapshot.slipCount}`,
      24,
      228
    );

    ctx.fillStyle = '#1e293b';
    ctx.fillRect(24, 250, 464, 22);
    ctx.fillStyle = snapshot.state === 'COMPLETED' ? '#22c55e' : '#38bdf8';
    ctx.fillRect(24, 250, Math.round(464 * snapshot.progress), 22);

    if (snapshot.grade) {
      ctx.fillStyle = '#4ade80';
      ctx.font = 'bold 34px monospace';
      ctx.textAlign = 'right';
      ctx.fillText(`GRADE: ${snapshot.grade}`, 484, 146);
    } else {
      ctx.fillStyle = '#64748b';
      ctx.font = '18px monospace';
      ctx.textAlign = 'left';
      ctx.fillText(
        `ACTIVE HAND: ${(activeHand || 'NONE').toUpperCase()}`,
        24,
        298
      );
    }

    texture.needsUpdate = true;
  }

  return { texture, render };
}

/**
 * Builds the 3D strong wooden vertical standing stair (16 vertical steps),
 * braced timber breach tower, climbing rails, and 3D grab points.
 */
export function buildTrainingFacility(scene, grabPointsData) {
  const facility = new THREE.Group();
  facility.name = 'police-training-facility';

  const ironHardwareMat = new THREE.MeshStandardMaterial({
    color: 0x27272a,
    roughness: 0.48,
    metalness: 0.78,
  });
  const heavyTimberMat = new THREE.MeshStandardMaterial({
    map: createTimberTexture('#784723', '#3b1f0b', 1, 3),
    roughness: 0.82,
    metalness: 0.04,
  });
  const treadTimberMat = new THREE.MeshStandardMaterial({
    map: createTimberTexture('#965c30', '#4f2c12', 2, 1),
    roughness: 0.78,
    metalness: 0.04,
  });
  const safetyYellowMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    roughness: 0.4,
    metalness: 0.2,
  });
  const railTimberMat = new THREE.MeshStandardMaterial({
    map: createTimberTexture('#86532a', '#47270e', 1, 4),
    roughness: 0.72,
    metalness: 0.04,
  });
  const gripWoodMat = new THREE.MeshStandardMaterial({
    map: createTimberTexture('#b0723b', '#633814', 1, 1),
    roughness: 0.68,
    metalness: 0.04,
  });
  const ropeCollarMat = new THREE.MeshStandardMaterial({
    color: 0xc29b68,
    roughness: 0.92,
    metalness: 0.02,
  });
  const matPadMaterial = new THREE.MeshStandardMaterial({
    color: 0x1e3a5f,
    roughness: 0.82,
    metalness: 0.05,
  });

  // 1. Dual staging zone boxes at ground (2-person-wide stair lanes)
  [-0.48, 0.48].forEach((sx, idx) => {
    const startBorder = new THREE.Mesh(
      new THREE.RingGeometry(0.42, 0.48, 4),
      new THREE.MeshBasicMaterial({
        color: idx === 0 ? 0x38bdf8 : 0x64748b,
        side: THREE.DoubleSide,
      })
    );
    startBorder.rotation.x = -Math.PI / 2;
    startBorder.rotation.z = Math.PI / 4;
    startBorder.position.set(sx, 0.01, STAIR_CONFIG.spawnPosition.z);
    facility.add(startBorder);
  });

  // Safety landing mat at the base of the 2-person vertical stair
  const baseMat = new THREE.Mesh(
    new THREE.BoxGeometry(3.0, 0.05, 1.3),
    matPadMaterial
  );
  baseMat.position.set(0, 0.025, STAIR_CONFIG.zStart + 0.68);
  baseMat.receiveShadow = true;
  facility.add(baseMat);

  // 2. Vertically Straight Standing Wooden Stair (16 thick timber steps stacked vertically)
  const {
    stepCount,
    stepHeight,
    treadDepth,
    stairWidth,
    zStart,
    platformDepth,
    platformWidth,
    railOffsetX,
    railGrabZOffset,
  } = STAIR_CONFIG;

  for (let i = 0; i < stepCount; i++) {
    const treadY = (i + 1) * stepHeight;

    // Thick solid timber plank tread
    const tread = new THREE.Mesh(
      new THREE.BoxGeometry(stairWidth, 0.068, treadDepth + 0.02),
      treadTimberMat
    );
    tread.position.set(0, treadY - 0.034, zStart);
    tread.castShadow = true;
    tread.receiveShadow = true;
    facility.add(tread);

    // Steel L-bracket cleats supporting each wooden step at outer stringers
    [-stairWidth * 0.5 + 0.03, stairWidth * 0.5 - 0.03].forEach((bx) => {
      const cleat = new THREE.Mesh(
        new THREE.BoxGeometry(0.06, 0.055, 0.11),
        ironHardwareMat
      );
      cleat.position.set(bx, treadY - 0.08, zStart);
      facility.add(cleat);
    });

    // High-vis yellow non-slip nosing strip on front edge of every standing step
    const nosing = new THREE.Mesh(
      new THREE.BoxGeometry(stairWidth + 0.01, 0.018, 0.028),
      safetyYellowMat
    );
    nosing.position.set(0, treadY - 0.008, zStart + treadDepth * 0.5 + 0.01);
    facility.add(nosing);
  }

  // Heavy vertical timber stringer beams (13cm x 18cm) + iron base shoes
  const stringerHeight = TOP_Y + 0.96;
  [-stairWidth * 0.5 - 0.065, stairWidth * 0.5 + 0.065].forEach((sx) => {
    const stringer = new THREE.Mesh(
      new THREE.BoxGeometry(0.13, stringerHeight, 0.18),
      heavyTimberMat
    );
    stringer.position.set(sx, stringerHeight * 0.5, zStart);
    stringer.castShadow = true;
    stringer.receiveShadow = true;
    facility.add(stringer);

    const baseShoe = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.14, 0.24),
      ironHardwareMat
    );
    baseShoe.position.set(sx, 0.07, zStart);
    facility.add(baseShoe);
  });

  // 3. Top Braced Wooden Breach Platform & Heavy Timber Columns
  const platformCenterZ = Z_PLATFORM_START - platformDepth * 0.5;
  const platformDeck = new THREE.Mesh(
    new THREE.BoxGeometry(platformWidth, 0.18, platformDepth),
    treadTimberMat
  );
  platformDeck.position.set(0, TOP_Y - 0.09, platformCenterZ);
  platformDeck.castShadow = true;
  platformDeck.receiveShadow = true;
  facility.add(platformDeck);

  // Heavy wooden perimeter rim joists under top deck
  [-platformWidth * 0.46, platformWidth * 0.46].forEach((jx) => {
    const joist = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.22, platformDepth),
      heavyTimberMat
    );
    joist.position.set(jx, TOP_Y - 0.24, platformCenterZ);
    joist.castShadow = true;
    facility.add(joist);
  });

  // Yellow safety edge stripe at top landing entry
  const platformTrim = new THREE.Mesh(
    new THREE.BoxGeometry(platformWidth + 0.02, 0.04, 0.08),
    safetyYellowMat
  );
  platformTrim.position.set(0, TOP_Y - 0.01, Z_PLATFORM_START - 0.04);
  facility.add(platformTrim);

  // 4 Heavy Timber Support Columns (18cm x 18cm) + iron footings under platform
  const leftColX = -platformWidth * 0.45;
  const rightColX = platformWidth * 0.45;
  const frontColZ = Z_PLATFORM_START - 0.16;
  const rearColZ = Z_PLATFORM_END + 0.16;

  const colPositions = [
    [leftColX, frontColZ],
    [rightColX, frontColZ],
    [leftColX, rearColZ],
    [rightColX, rearColZ],
  ];
  colPositions.forEach(([cx, cz]) => {
    const col = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, TOP_Y, 0.18),
      heavyTimberMat
    );
    col.position.set(cx, TOP_Y * 0.5, cz);
    col.castShadow = true;
    col.receiveShadow = true;
    facility.add(col);

    const shoe = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.14, 0.24),
      ironHardwareMat
    );
    shoe.position.set(cx, 0.07, cz);
    facility.add(shoe);
  });

  // Horizontal timber tie beams & diagonal X-bracing on left, right, and rear sides
  [leftColX, rightColX].forEach((sx) => {
    // Mid-height horizontal tie beam
    const midTie = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.12, frontColZ - rearColZ),
      heavyTimberMat
    );
    midTie.position.set(sx, TOP_Y * 0.5, platformCenterZ);
    midTie.castShadow = true;
    facility.add(midTie);

    // Lower & upper X-braces along each side
    addTimberBrace(facility, [sx, 0.2, frontColZ], [sx, TOP_Y * 0.5, rearColZ], 0.09, heavyTimberMat);
    addTimberBrace(facility, [sx, 0.2, rearColZ], [sx, TOP_Y * 0.5, frontColZ], 0.09, heavyTimberMat);
    addTimberBrace(facility, [sx, TOP_Y * 0.5, frontColZ], [sx, TOP_Y - 0.2, rearColZ], 0.09, heavyTimberMat);
    addTimberBrace(facility, [sx, TOP_Y * 0.5, rearColZ], [sx, TOP_Y - 0.2, frontColZ], 0.09, heavyTimberMat);
  });

  // Rear horizontal tie beam + X-brace
  const rearMidTie = new THREE.Mesh(
    new THREE.BoxGeometry(rightColX - leftColX, 0.12, 0.12),
    heavyTimberMat
  );
  rearMidTie.position.set(0, TOP_Y * 0.5, rearColZ);
  rearMidTie.castShadow = true;
  facility.add(rearMidTie);
  addTimberBrace(facility, [leftColX, 0.2, rearColZ], [rightColX, TOP_Y * 0.5, rearColZ], 0.09, heavyTimberMat);
  addTimberBrace(facility, [rightColX, 0.2, rearColZ], [leftColX, TOP_Y * 0.5, rearColZ], 0.09, heavyTimberMat);
  addTimberBrace(facility, [leftColX, TOP_Y * 0.5, rearColZ], [rightColX, TOP_Y - 0.2, rearColZ], 0.09, heavyTimberMat);
  addTimberBrace(facility, [rightColX, TOP_Y * 0.5, rearColZ], [leftColX, TOP_Y - 0.2, rearColZ], 0.09, heavyTimberMat);

  // Top Breach Beacon / Finish Zone Pad
  const finishPadMat = new THREE.MeshStandardMaterial({
    color: 0x16a34a,
    emissive: 0x15803d,
    emissiveIntensity: 0.7,
    roughness: 0.35,
  });
  const finishPad = new THREE.Mesh(
    new THREE.CylinderGeometry(0.55, 0.6, 0.04, 24),
    finishPadMat
  );
  finishPad.position.set(0, TOP_Y + 0.02, platformCenterZ - 0.25);
  facility.add(finishPad);

  // Heavy Wooden Breach Doorway Arch at rear of platform (wide enough for 2-person entry)
  const doorArchGroup = new THREE.Group();
  doorArchGroup.position.set(0, TOP_Y, Z_PLATFORM_END + 0.12);
  [-0.95, 0.95].forEach((dx) => {
    const post = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 2.2, 0.16),
      heavyTimberMat
    );
    post.position.set(dx, 1.1, 0);
    post.castShadow = true;
    doorArchGroup.add(post);
  });
  const lintel = new THREE.Mesh(
    new THREE.BoxGeometry(2.08, 0.18, 0.18),
    heavyTimberMat
  );
  lintel.position.set(0, 2.15, 0);
  lintel.castShadow = true;
  doorArchGroup.add(lintel);

  const breachSign = new THREE.Mesh(
    new THREE.PlaneGeometry(1.6, 0.44),
    new THREE.MeshBasicMaterial({
      map: createSignTexture('BREACH ZONE // TOP', 'STAND ON PAD TO COMPLETE', '#22c55e'),
    })
  );
  breachSign.position.set(0, 2.46, 0.09);
  doorArchGroup.add(breachSign);
  facility.add(doorArchGroup);

  // 4. Three Vertical Wooden Climbing Rails (Left, Center Divider, Right) + Top Pull-in Rails
  const verticalRailHeight = TOP_Y + 0.94;
  [-railOffsetX, 0, railOffsetX].forEach((rx) => {
    // Upright vertical hardwood climbing pole running straight up
    const verticalRail = new THREE.Mesh(
      new THREE.CylinderGeometry(0.028, 0.028, verticalRailHeight, 16),
      railTimberMat
    );
    verticalRail.position.set(rx, verticalRailHeight * 0.5, zStart + railGrabZOffset);
    verticalRail.castShadow = true;
    facility.add(verticalRail);

    // Horizontal top platform pull-in wooden rail (connects vertical rail onto top deck)
    const topRailLen = platformDepth - 0.15;
    const topRail = new THREE.Mesh(
      new THREE.CylinderGeometry(0.028, 0.028, topRailLen, 16),
      railTimberMat
    );
    topRail.rotation.x = Math.PI / 2;
    topRail.position.set(rx, TOP_Y + 0.92, Z_PLATFORM_START - topRailLen * 0.5 + 0.1);
    facility.add(topRail);

    // Bolted iron standoff brackets attaching vertical rail to wooden stair frame
    for (let y = 0.6; y <= TOP_Y + 0.6; y += 1.0) {
      const bracket = new THREE.Mesh(
        new THREE.BoxGeometry(0.045, 0.045, railGrabZOffset + 0.04),
        ironHardwareMat
      );
      bracket.position.set(rx, y, zStart + railGrabZOffset * 0.5);
      facility.add(bracket);
    }
  });

  // Heavy wooden side guardrails & posts along platform outer edge
  [-platformWidth * 0.47, platformWidth * 0.47].forEach((sideGuardX) => {
    const guardBeam = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.08, platformDepth - 0.1),
      heavyTimberMat
    );
    guardBeam.position.set(sideGuardX, TOP_Y + 1.0, platformCenterZ);
    guardBeam.castShadow = true;
    facility.add(guardBeam);

    [Z_PLATFORM_START - 0.16, platformCenterZ, Z_PLATFORM_END + 0.16].forEach((pz) => {
      const railPost = new THREE.Mesh(
        new THREE.BoxGeometry(0.09, 1.02, 0.09),
        heavyTimberMat
      );
      railPost.position.set(sideGuardX, TOP_Y + 0.51, pz);
      railPost.castShadow = true;
      facility.add(railPost);
    });
  });

  // 5. Interactive 3D Wooden Grip Trigger Points
  const grabPointVisuals = new Map();

  grabPointsData.forEach((pt) => {
    const group = new THREE.Group();
    group.position.set(pt.position.x, pt.position.y, pt.position.z);
    // Vertical sleeves stand upright (pitch = PI/2 -> rotation.x = 0); top bars lie horizontal along Z
    group.rotation.x = pt.isTopPlatform ? Math.PI / 2 : 0;

    // Carved hardwood grip dowel
    const sleeve = new THREE.Mesh(
      new THREE.CylinderGeometry(0.044, 0.044, 0.21, 16),
      gripWoodMat
    );
    sleeve.castShadow = true;
    group.add(sleeve);

    // Hemp rope grip wraps around the wooden dowel
    [-0.065, 0.065].forEach((wy) => {
      const wrap = new THREE.Mesh(
        new THREE.CylinderGeometry(0.047, 0.047, 0.026, 16),
        ropeCollarMat
      );
      wrap.position.y = wy;
      group.add(wrap);
    });

    // Brass / status indicator rings at each end of the wooden grip
    const ringMat = new THREE.MeshStandardMaterial({
      color: 0xd97706,
      emissive: 0x92400e,
      emissiveIntensity: 0.35,
      roughness: 0.35,
      metalness: 0.45,
    });
    [-0.098, 0.098].forEach((ry) => {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.045, 0.009, 10, 20),
        ringMat
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.y = ry;
      group.add(ring);
    });

    const auraMat = new THREE.MeshBasicMaterial({
      color: 0xfbbf24,
      transparent: true,
      opacity: 0.02,
      depthWrite: false,
    });
    const aura = new THREE.Mesh(
      new THREE.SphereGeometry(STAIR_CONFIG.grabRadius, 18, 14),
      auraMat
    );
    group.add(aura);

    facility.add(group);
    grabPointVisuals.set(pt.id, { group, sleeve, ringMat, aura, auraMat });
  });

  // 6. Diegetic 3D Scoreboard, Side Drill Sign & Elevation Ruler
  const scoreboard = createScoreboardController();
  const boardMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(1.75, 1.1),
    new THREE.MeshBasicMaterial({ map: scoreboard.texture })
  );
  boardMesh.position.set(-2.2, 1.75, 0.85);
  boardMesh.rotation.y = 0.48;
  facility.add(boardMesh);

  const boardPost = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.065, 1.75, 12),
    heavyTimberMat
  );
  boardPost.position.set(-2.2, 0.875, 0.85);
  facility.add(boardPost);

  // Elevation marker board alongside right rail
  const rulerMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(0.65, TOP_Y),
    new THREE.MeshBasicMaterial({ map: createElevationRulerTexture() })
  );
  rulerMesh.position.set(1.52, TOP_Y * 0.5, zStart);
  rulerMesh.rotation.y = -0.22;
  facility.add(rulerMesh);

  // Side tactical banner (kept clear of the 2-person vertical climb corridor)
  const sideSign = new THREE.Mesh(
    new THREE.PlaneGeometry(1.8, 0.54),
    new THREE.MeshBasicMaterial({
      map: createSignTexture('VERTICAL STAIR // 2-LANE 16 STEPS', 'PULL TRIGGER ON 3D GRAB POINTS TO ASCEND'),
    })
  );
  sideSign.position.set(2.35, 1.85, 0.85);
  sideSign.rotation.y = -0.48;
  facility.add(sideSign);

  const signPost = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.065, 1.85, 12),
    heavyTimberMat
  );
  signPost.position.set(2.35, 0.925, 0.85);
  facility.add(signPost);

  scene.add(facility);

  function updateGrabPointVisuals(climbSystem, recommendedIds, timeSec) {
    const pulse = 0.5 + 0.5 * Math.sin(timeSec * 5.0);
    const leftState = climbSystem.hands.left;
    const rightState = climbSystem.hands.right;

    for (const [id, vis] of grabPointVisuals.entries()) {
      const isGrabbed =
        leftState.grabbedPointId === id || rightState.grabbedPointId === id;
      const isHovered =
        leftState.hoveredPointId === id || rightState.hoveredPointId === id;
      const isRecommended = recommendedIds.includes(id);

      if (isGrabbed) {
        vis.ringMat.color.setHex(0x22c55e);
        vis.ringMat.emissive.setHex(0x16a34a);
        vis.ringMat.emissiveIntensity = 1.5;
        vis.auraMat.color.setHex(0x22c55e);
        vis.auraMat.opacity = 0.16;
        vis.aura.scale.setScalar(0.82);
      } else if (isHovered) {
        vis.ringMat.color.setHex(0x38bdf8);
        vis.ringMat.emissive.setHex(0x0284c7);
        vis.ringMat.emissiveIntensity = 1.4;
        vis.auraMat.color.setHex(0x38bdf8);
        vis.auraMat.opacity = 0.18 + pulse * 0.08;
        vis.aura.scale.setScalar(1.0);
      } else if (isRecommended) {
        vis.ringMat.color.setHex(0xfbbf24);
        vis.ringMat.emissive.setHex(0xd97706);
        vis.ringMat.emissiveIntensity = 0.85 + pulse * 0.55;
        vis.auraMat.color.setHex(0xfbbf24);
        vis.auraMat.opacity = 0.07 + pulse * 0.06;
        vis.aura.scale.setScalar(0.95 + pulse * 0.05);
      } else {
        vis.ringMat.color.setHex(0xb4833e);
        vis.ringMat.emissive.setHex(0x5c3a14);
        vis.ringMat.emissiveIntensity = 0.2;
        vis.auraMat.color.setHex(0xfbbf24);
        vis.auraMat.opacity = 0.015;
        vis.aura.scale.setScalar(0.9);
      }
    }
  }

  return {
    facility,
    updateGrabPointVisuals,
    updateScoreboard: scoreboard.render,
    finishPadMat,
  };
}
