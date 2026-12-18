import * as THREE from 'three';
import { Sky } from 'three/examples/jsm/objects/Sky.js';

function createGrasslandTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Sun-lit natural Indian grassland meadow
  ctx.fillStyle = '#537638';
  ctx.fillRect(0, 0, 512, 512);

  // Organic meadow patches
  for (let i = 0; i < 110; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const r = 16 + Math.random() * 44;
    ctx.fillStyle =
      i % 2 === 0 ? 'rgba(116, 152, 66, 0.14)' : 'rgba(54, 84, 34, 0.14)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Dense grass blades & occasional warm dry straw flecks
  for (let i = 0; i < 9000; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const roll = Math.random();
    if (roll > 0.9) {
      ctx.fillStyle = 'rgba(164, 156, 86, 0.22)';
    } else if (roll > 0.45) {
      ctx.fillStyle = 'rgba(128, 168, 76, 0.26)';
    } else {
      ctx.fillStyle = 'rgba(44, 72, 28, 0.24)';
    }
    ctx.fillRect(x, y, 2, 3 + (i % 2));
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(28, 28);
  return tex;
}

function createMoorumSoilTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Natural Indian earthy dirt / laterite ground
  ctx.fillStyle = '#926444';
  ctx.fillRect(0, 0, 512, 512);

  // Organic soil tone patches (no artificial stripes)
  for (let i = 0; i < 90; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const r = 18 + Math.random() * 44;
    ctx.fillStyle =
      i % 2 === 0 ? 'rgba(176, 128, 88, 0.08)' : 'rgba(92, 54, 30, 0.08)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Fine dirt grit, pebbles, and sparse dry grass tufts
  for (let i = 0; i < 8000; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const roll = Math.random();
    if (roll > 0.92) {
      ctx.fillStyle = 'rgba(96, 116, 60, 0.25)';
    } else if (roll > 0.48) {
      ctx.fillStyle = 'rgba(194, 146, 102, 0.22)';
    } else {
      ctx.fillStyle = 'rgba(78, 44, 24, 0.22)';
    }
    ctx.fillRect(x, y, 2 + (i % 2), 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(5, 5);
  return tex;
}

function createDirtCourtTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');

  // Compacted sandy-brown dirt training ground (replaces asphalt road)
  ctx.fillStyle = '#966847';
  ctx.fillRect(0, 0, 1024, 1024);

  // Natural worn dirt patches & dusty tracks
  for (let i = 0; i < 160; i++) {
    const x = Math.random() * 1024;
    const y = Math.random() * 1024;
    const r = 24 + Math.random() * 68;
    ctx.fillStyle =
      i % 2 === 0 ? 'rgba(184, 138, 98, 0.09)' : 'rgba(96, 58, 34, 0.09)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  for (let i = 0; i < 20000; i++) {
    const x = Math.random() * 1024;
    const y = Math.random() * 1024;
    ctx.fillStyle =
      Math.random() > 0.5 ? 'rgba(205, 162, 120, 0.16)' : 'rgba(76, 42, 22, 0.16)';
    ctx.fillRect(x, y, 2, 2);
  }

  // Indian-style white lime-chalk (chuna) boundary lines on dirt
  ctx.strokeStyle = 'rgba(255, 250, 240, 0.72)';
  ctx.lineWidth = 7;
  ctx.strokeRect(38, 38, 948, 948);

  // Chalk lane divider
  ctx.lineWidth = 5;
  ctx.setLineDash([24, 18]);
  ctx.beginPath();
  ctx.moveTo(512, 84);
  ctx.lineTo(512, 940);
  ctx.stroke();
  ctx.setLineDash([]);

  // Chalk lane stencils
  ctx.fillStyle = 'rgba(255, 250, 240, 0.76)';
  ctx.font = 'bold 34px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('LANE 01', 435, 760);
  ctx.fillText('LANE 02', 589, 760);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createTirangaTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 340;
  const ctx = canvas.getContext('2d');

  const stripeH = canvas.height / 3;
  // Saffron (#FF9933), White (#FFFFFF), India Green (#138808)
  ctx.fillStyle = '#FF9933';
  ctx.fillRect(0, 0, 512, stripeH);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, stripeH, 512, stripeH);
  ctx.fillStyle = '#138808';
  ctx.fillRect(0, stripeH * 2, 512, stripeH + 2);

  // 24-spoke Navy Blue Ashoka Chakra
  const cx = 256;
  const cy = 170;
  const r = 44;
  ctx.strokeStyle = '#000080';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#000080';
  ctx.beginPath();
  ctx.arc(cx, cy, 6, 0, Math.PI * 2);
  ctx.fill();

  ctx.lineWidth = 2;
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSignboardTexture(title, subtitle, bg = '#1e3a8a', border = '#f59e0b') {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 192;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 192);

  ctx.strokeStyle = border;
  ctx.lineWidth = 10;
  ctx.strokeRect(8, 8, 1008, 176);

  ctx.fillStyle = '#fef3c7';
  ctx.font = 'bold 44px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, 512, 84);

  ctx.fillStyle = '#facc15';
  ctx.font = 'bold 26px monospace';
  ctx.fillText(subtitle, 512, 140);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBarricadeTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 192;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#eab308';
  ctx.fillRect(0, 0, 512, 192);

  // Diagonal black hazard stripes on top and bottom bands
  ctx.fillStyle = '#18181b';
  for (let x = -40; x < 560; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + 24, 0);
    ctx.lineTo(x + 8, 36);
    ctx.lineTo(x - 16, 36);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(x, 156);
    ctx.lineTo(x + 24, 156);
    ctx.lineTo(x + 8, 192);
    ctx.lineTo(x - 16, 192);
    ctx.closePath();
    ctx.fill();
  }

  ctx.fillStyle = '#111827';
  ctx.font = 'bold 64px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('POLICE', 256, 118);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBrickWallTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  // Whitewashed lime plaster upper + terracotta/geru lower dado
  ctx.fillStyle = '#efe6d5';
  ctx.fillRect(0, 0, 512, 184);

  ctx.fillStyle = '#9f3e2b';
  ctx.fillRect(0, 184, 512, 72);

  // Subtle weathered plaster blotches
  for (let i = 0; i < 2500; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 256;
    ctx.fillStyle =
      Math.random() > 0.5 ? 'rgba(0,0,0,0.035)' : 'rgba(255,255,255,0.04)';
    ctx.fillRect(x, y, 3, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(6, 1);
  return tex;
}

function createRedBrickTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#9a3d2a';
  ctx.fillRect(0, 0, 256, 256);

  const rows = 8;
  const cols = 4;
  const rh = 256 / rows;
  const cw = 256 / cols;

  ctx.strokeStyle = '#d6cfc2';
  ctx.lineWidth = 3;

  for (let r = 0; r < rows; r++) {
    const y = r * rh;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();

    const offset = r % 2 === 0 ? 0 : cw * 0.5;
    for (let c = 0; c <= cols; c++) {
      const x = (c * cw + offset) % 256;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + rh);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  return tex;
}

function createCorrugatedTinTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#8b95a1';
  ctx.fillRect(0, 0, 256, 256);

  for (let x = 0; x < 256; x += 12) {
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.fillRect(x, 0, 5, 256);
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.fillRect(x + 5, 0, 3, 256);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 1);
  return tex;
}

function createContainerTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  // Classic khaki / olive-navy Indian academy equipment container
  ctx.fillStyle = '#47593f';
  ctx.fillRect(0, 0, 512, 256);

  for (let x = 0; x < 512; x += 16) {
    ctx.fillStyle = 'rgba(0,0,0,0.16)';
    ctx.fillRect(x, 0, 6, 256);
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fillRect(x + 6, 0, 4, 256);
  }

  // Indian police red & navy band
  ctx.fillStyle = '#1e3a8a';
  ctx.fillRect(0, 88, 512, 34);
  ctx.fillStyle = '#b91c1c';
  ctx.fillRect(0, 122, 512, 34);

  ctx.fillStyle = '#fefce8';
  ctx.font = 'bold 25px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('STATE POLICE ACADEMY // STORE 04', 256, 114);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildFlagpoleDais(parent) {
  const plaza = new THREE.Group();
  plaza.position.set(5.4, 0, -6.4);

  const whiteMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.72,
  });
  const terraMat = new THREE.MeshStandardMaterial({
    color: 0x9f3e2b,
    roughness: 0.8,
  });

  // Two-stepped ceremonial dais
  const step1 = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.22, 2.2), terraMat);
  step1.position.y = 0.11;
  step1.receiveShadow = true;
  plaza.add(step1);

  const step2 = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.22, 1.6), whiteMat);
  step2.position.y = 0.33;
  step2.receiveShadow = true;
  plaza.add(step2);

  // Main tall white flagpole for Tiranga centered on the dais
  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.045, 0.065, 6.6, 12),
    whiteMat
  );
  pole.position.set(0, 3.65, 0);
  pole.castShadow = true;
  plaza.add(pole);

  const finial = new THREE.Mesh(
    new THREE.SphereGeometry(0.09, 12, 10),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.8, roughness: 0.25 })
  );
  finial.position.set(0, 7.0, 0);
  plaza.add(finial);

  // Waving Tiranga flag pivot
  const tirangaPivot = new THREE.Group();
  tirangaPivot.position.set(0, 6.35, 0);

  const flagGeo = new THREE.PlaneGeometry(1.65, 1.1, 14, 4);
  flagGeo.translate(0.825, 0, 0);
  const flagMat = new THREE.MeshStandardMaterial({
    map: createTirangaTexture(),
    side: THREE.DoubleSide,
    roughness: 0.78,
  });
  const tirangaMesh = new THREE.Mesh(flagGeo, flagMat);
  tirangaMesh.castShadow = true;
  tirangaPivot.add(tirangaMesh);
  plaza.add(tirangaPivot);

  parent.add(plaza);

  const basePositions = Float32Array.from(flagGeo.attributes.position.array);

  return function updateFlags(timeSec) {
    const pos = flagGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const bx = basePositions[i * 3];
      const by = basePositions[i * 3 + 1];
      const factor = Math.min(1, bx / 1.65);
      const wave =
        Math.sin(bx * 4.2 - timeSec * 4.2) * 0.11 * factor +
        Math.cos(by * 3.0 - timeSec * 2.8) * 0.025 * factor;
      pos.setZ(i, wave);
    }
    pos.needsUpdate = true;
  };
}

function buildIndianCompoundWall(parent) {
  const wallMat = new THREE.MeshStandardMaterial({
    map: createBrickWallTexture(),
    roughness: 0.88,
    metalness: 0.02,
  });
  const copingMat = new THREE.MeshStandardMaterial({
    color: 0x9f3e2b,
    roughness: 0.85,
  });
  const whiteMat = new THREE.MeshStandardMaterial({
    color: 0xf1ece1,
    roughness: 0.85,
  });
  const ironMat = new THREE.MeshStandardMaterial({
    color: 0x374151,
    roughness: 0.5,
    metalness: 0.7,
  });

  // 23m x 23m compound wall with front entry gate opening
  const segments = [
    { x: 0, z: -11.5, w: 23, rotY: 0 },
    { x: -11.5, z: 0, w: 23, rotY: Math.PI / 2 },
    { x: 11.5, z: 0, w: 23, rotY: Math.PI / 2 },
    { x: -6.5, z: 11.5, w: 10, rotY: 0 },
    { x: 6.5, z: 11.5, w: 10, rotY: 0 },
  ];

  const pilasterCoords = [];
  segments.forEach(({ x, z, w, rotY }) => {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(w, 1.85, 0.28), wallMat);
    wall.position.set(x, 0.925, z);
    wall.rotation.y = rotY;
    wall.castShadow = true;
    wall.receiveShadow = true;
    parent.add(wall);

    const coping = new THREE.Mesh(
      new THREE.BoxGeometry(w + 0.1, 0.12, 0.36),
      copingMat
    );
    coping.position.set(x, 1.91, z);
    coping.rotation.y = rotY;
    parent.add(coping);

    const count = Math.round(w / 3.8);
    for (let i = 0; i <= count; i++) {
      const off = -w * 0.5 + i * (w / count);
      const px = rotY === 0 ? x + off : x;
      const pz = rotY === 0 ? z : z + off;
      pilasterCoords.push([px, pz]);
    }
  });

  const dummy = new THREE.Object3D();
  const pilasterInst = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.42, 2.08, 0.42),
    whiteMat,
    pilasterCoords.length
  );
  const yPostInst = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.024, 0.024, 0.55, 6),
    ironMat,
    pilasterCoords.length
  );
  pilasterInst.castShadow = true;
  pilasterCoords.forEach(([px, pz], idx) => {
    dummy.position.set(px, 1.04, pz);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    pilasterInst.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(px, 2.25, pz);
    dummy.rotation.set(0, 0, 0.22);
    dummy.updateMatrix();
    yPostInst.setMatrixAt(idx, dummy.matrix);
  });
  parent.add(pilasterInst);
  parent.add(yPostInst);

  // Entry Gate Brick Pillars
  [-1.65, 1.65].forEach((gx) => {
    const gatePillar = new THREE.Mesh(
      new THREE.BoxGeometry(0.62, 2.65, 0.62),
      whiteMat
    );
    gatePillar.position.set(gx, 1.325, 11.5);
    gatePillar.castShadow = true;
    parent.add(gatePillar);

    const cap = new THREE.Mesh(
      new THREE.BoxGeometry(0.76, 0.2, 0.76),
      copingMat
    );
    cap.position.set(gx, 2.75, 11.5);
    parent.add(cap);
  });
}

function buildIndianPoliceBarricades(parent) {
  const boardMat = new THREE.MeshStandardMaterial({
    map: createBarricadeTexture(),
    roughness: 0.5,
    metalness: 0.25,
  });
  const frameMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    roughness: 0.45,
    metalness: 0.55,
  });
  const wheelMat = new THREE.MeshStandardMaterial({
    color: 0x111827,
    roughness: 0.85,
  });

  const placements = [
    [-3.7, 3.6, 0.35],
    [3.7, 3.6, -0.35],
    [-3.8, -4.4, -0.2],
    [3.8, -4.4, 0.2],
  ];

  placements.forEach(([bx, bz, rotY]) => {
    const bar = new THREE.Group();
    bar.position.set(bx, 0, bz);
    bar.rotation.y = rotY;

    const panel = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.62, 0.05), boardMat);
    panel.position.y = 0.78;
    panel.castShadow = true;
    bar.add(panel);

    [-0.86, 0.86].forEach((lx) => {
      const leg = new THREE.Mesh(
        new THREE.CylinderGeometry(0.025, 0.025, 1.05, 8),
        frameMat
      );
      leg.position.set(lx, 0.58, 0);
      bar.add(leg);

      const foot = new THREE.Mesh(
        new THREE.BoxGeometry(0.06, 0.05, 0.55),
        frameMat
      );
      foot.position.set(lx, 0.1, 0);
      bar.add(foot);

      [-0.22, 0.22].forEach((wz) => {
        const wheel = new THREE.Mesh(
          new THREE.CylinderGeometry(0.06, 0.06, 0.04, 10),
          wheelMat
        );
        wheel.rotation.z = Math.PI / 2;
        wheel.position.set(lx, 0.06, wz);
        bar.add(wheel);
      });
    });

    parent.add(bar);
  });
}

function buildBriefingTinShed(parent) {
  const shed = new THREE.Group();
  shed.position.set(-7.1, 0, -7.8);
  shed.rotation.y = 0.22;

  const poleMat = new THREE.MeshStandardMaterial({
    color: 0x1e40af,
    roughness: 0.45,
    metalness: 0.65,
  });
  const tinMat = new THREE.MeshStandardMaterial({
    map: createCorrugatedTinTexture(),
    roughness: 0.5,
    metalness: 0.65,
  });
  const slabMat = new THREE.MeshStandardMaterial({
    color: 0x9ca3af,
    roughness: 0.9,
  });
  const benchWoodMat = new THREE.MeshStandardMaterial({
    color: 0x854d27,
    roughness: 0.85,
  });

  const slab = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.12, 3.0), slabMat);
  slab.position.y = 0.06;
  slab.receiveShadow = true;
  shed.add(slab);

  [
    [-1.95, -1.25, 2.55],
    [1.95, -1.25, 2.55],
    [-1.95, 1.25, 2.85],
    [1.95, 1.25, 2.85],
  ].forEach(([px, pz, h]) => {
    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.05, h, 8),
      poleMat
    );
    post.position.set(px, h * 0.5 + 0.1, pz);
    post.castShadow = true;
    shed.add(post);
  });

  const roof = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.07, 3.4), tinMat);
  roof.position.set(0, 2.82, 0);
  roof.rotation.x = 0.12;
  roof.castShadow = true;
  shed.add(roof);

  // Two wooden cadet benches inside the shed
  [-0.55, 0.65].forEach((bz) => {
    const plank = new THREE.Mesh(
      new THREE.BoxGeometry(3.2, 0.06, 0.42),
      benchWoodMat
    );
    plank.position.set(0, 0.5, bz);
    plank.castShadow = true;
    shed.add(plank);
  });

  // Shed label board
  const label = new THREE.Mesh(
    new THREE.PlaneGeometry(2.8, 0.5),
    new THREE.MeshBasicMaterial({
      map: createSignboardTexture('CADET BRIEFING SHED', 'HYDRATION & DEBRIEF POINT', '#7f1d1d', '#facc15'),
    })
  );
  label.position.set(0, 2.55, 1.62);
  shed.add(label);

  parent.add(shed);
}

function buildIndianTrees(parent) {
  // Sparse, well-spaced perimeter trees so the sky stays open
  const treeCoords = [
    [-19.5, -16.5],
    [-8.5, -19.0],
    [7.5, -18.5],
    [19.5, -15.5],
    [-18.5, 4.5],
    [18.5, 4.5],
    [-16.0, 17.5],
    [16.0, 17.5],
  ];

  const dummy = new THREE.Object3D();
  const barkMat = new THREE.MeshStandardMaterial({ color: 0x6b4c35, roughness: 0.92 });
  const limeWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf1ece1, roughness: 0.9 });
  const geruBandMat = new THREE.MeshStandardMaterial({ color: 0x9f3e2b, roughness: 0.88 });
  const neemLeafMat = new THREE.MeshStandardMaterial({ color: 0x3f6e33, roughness: 0.88 });

  const trunkInst = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.22, 0.3, 2.8, 8),
    barkMat,
    treeCoords.length
  );
  // Signature Indian cantonment/academy whitewashed lower trunk + terracotta geru ring
  const whiteBaseInst = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.28, 0.32, 0.95, 8),
    limeWhiteMat,
    treeCoords.length
  );
  const redBandInst = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.27, 0.285, 0.26, 8),
    geruBandMat,
    treeCoords.length
  );
  const canopyInst = new THREE.InstancedMesh(
    new THREE.DodecahedronGeometry(1.85, 1),
    neemLeafMat,
    treeCoords.length
  );

  trunkInst.castShadow = true;
  canopyInst.castShadow = true;

  treeCoords.forEach(([tx, tz], idx) => {
    const s = 0.9 + (idx % 3) * 0.14;

    dummy.position.set(tx, 1.4 * s, tz);
    dummy.scale.setScalar(s);
    dummy.rotation.set(0, idx * 0.6, 0);
    dummy.updateMatrix();
    trunkInst.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(tx, 0.48 * s, tz);
    dummy.scale.setScalar(s);
    dummy.updateMatrix();
    whiteBaseInst.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(tx, 1.05 * s, tz);
    dummy.scale.setScalar(s);
    dummy.updateMatrix();
    redBandInst.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(tx, 3.55 * s, tz);
    dummy.scale.set(s * 1.15, s * 0.95, s * 1.15);
    dummy.updateMatrix();
    canopyInst.setMatrixAt(idx, dummy.matrix);
  });

  parent.add(trunkInst, whiteBaseInst, redBandInst, canopyInst);

  // Two tall slender Ashoka trees at the rear corners
  const ashokaCoords = [
    [-13.5, -14.5],
    [13.5, -14.5],
  ];
  const ashokaInst = new THREE.InstancedMesh(
    new THREE.ConeGeometry(0.75, 5.8, 10),
    new THREE.MeshStandardMaterial({ color: 0x2f5e2c, roughness: 0.86 }),
    ashokaCoords.length
  );
  ashokaInst.castShadow = true;
  ashokaCoords.forEach(([ax, az], idx) => {
    dummy.position.set(ax, 3.9, az);
    dummy.scale.setScalar(1);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    ashokaInst.setMatrixAt(idx, dummy.matrix);
  });
  parent.add(ashokaInst);

  // Low grassland shrubs / meadow bushes outside the compound wall
  const shrubCoords = [
    [-14.5, -10.0],
    [-16.2, -2.5],
    [-15.0, 9.5],
    [14.8, -9.0],
    [16.0, 2.0],
    [14.5, 10.5],
    [-5.5, -14.2],
    [4.5, -14.8],
  ];
  const shrubInst = new THREE.InstancedMesh(
    new THREE.DodecahedronGeometry(0.62, 1),
    new THREE.MeshStandardMaterial({ color: 0x4c7c34, roughness: 0.92 }),
    shrubCoords.length
  );
  shrubInst.castShadow = true;
  shrubCoords.forEach(([sx, sz], idx) => {
    const scale = 0.75 + (idx % 3) * 0.25;
    dummy.position.set(sx, 0.35 * scale, sz);
    dummy.scale.set(scale * 1.25, scale * 0.78, scale * 1.15);
    dummy.rotation.set(0, idx * 0.9, 0);
    dummy.updateMatrix();
    shrubInst.setMatrixAt(idx, dummy.matrix);
  });
  parent.add(shrubInst);
}

/**
 * Builds an outdoor Indian Police Academy daylight parade & obstacle training ground:
 * warm golden sunlight, moorum laterite ground, yellow/black curbed drill pad,
 * waving Tiranga flagpole dais, whitewashed brick compound wall, Indian police barricades,
 * GI-tin briefing shed, red-brick vault walls, monkey-bar rig, tire agility run,
 * and limewashed neem/ashoka trees.
 */
export function buildOutdoorTrainingGround(scene, renderer) {
  const groundGroup = new THREE.Group();
  groundGroup.name = 'indian-police-training-ground';

  // 1. Warm Indian Daylight Sky & Environment Reflections
  const sky = new Sky();
  sky.scale.setScalar(450);
  const skyUniforms = sky.material.uniforms;
  skyUniforms.turbidity.value = 4.6;
  skyUniforms.rayleigh.value = 1.55;
  skyUniforms.mieCoefficient.value = 0.0055;
  skyUniforms.mieDirectionalG.value = 0.82;

  const sun = new THREE.Vector3();
  const phi = THREE.MathUtils.degToRad(90 - 41); // warm 41 deg elevation
  const theta = THREE.MathUtils.degToRad(138);
  sun.setFromSphericalCoords(1, phi, theta);
  skyUniforms.sunPosition.value.copy(sun);
  scene.add(sky);

  if (renderer) {
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envRT = pmremGenerator.fromScene(sky, 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.65;
    pmremGenerator.dispose();
  }

  scene.fog = new THREE.FogExp2(0xe6dfd3, 0.0068);

  // 2. Warm Sunlight & Grassland/Earth Bounce Lighting
  const hemiLight = new THREE.HemisphereLight(0xe0f2fe, 0x5d7a42, 0.95);
  groundGroup.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xfff1d6, 2.45);
  sunLight.position.copy(sun).multiplyScalar(24);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.near = 2;
  sunLight.shadow.camera.far = 52;
  sunLight.shadow.camera.left = -16;
  sunLight.shadow.camera.right = 16;
  sunLight.shadow.camera.top = 16;
  sunLight.shadow.camera.bottom = -16;
  sunLight.shadow.bias = -0.0004;
  groundGroup.add(sunLight);

  // 3. Outer Grasslands (outside the 23m x 23m boundary) + Inner Dirt Compound Yard
  const grasslandField = new THREE.Mesh(
    new THREE.PlaneGeometry(130, 130),
    new THREE.MeshStandardMaterial({
      map: createGrasslandTexture(),
      roughness: 0.95,
      metalness: 0.0,
    })
  );
  grasslandField.rotation.x = -Math.PI / 2;
  grasslandField.position.y = -0.022;
  grasslandField.receiveShadow = true;
  groundGroup.add(grasslandField);

  const innerDirtFloor = new THREE.Mesh(
    new THREE.BoxGeometry(23, 0.02, 23),
    new THREE.MeshStandardMaterial({
      map: createMoorumSoilTexture(),
      roughness: 0.96,
      metalness: 0.0,
    })
  );
  innerDirtFloor.position.set(0, -0.015, 0);
  innerDirtFloor.receiveShadow = true;
  groundGroup.add(innerDirtFloor);

  const dirtCourt = new THREE.Mesh(
    new THREE.BoxGeometry(19, 0.02, 19),
    new THREE.MeshStandardMaterial({
      map: createDirtCourtTexture(),
      roughness: 0.96,
      metalness: 0.0,
    })
  );
  dirtCourt.position.set(0, -0.008, 0);
  dirtCourt.receiveShadow = true;
  groundGroup.add(dirtCourt);

  // Red-earth obstacle pits on left and right sides
  const terraPadMat = new THREE.MeshStandardMaterial({
    color: 0xa44a32,
    roughness: 0.92,
    metalness: 0.02,
  });
  const sandPadMat = new THREE.MeshStandardMaterial({
    color: 0xc29b6c,
    roughness: 0.94,
    metalness: 0.01,
  });

  const leftObstaclePad = new THREE.Mesh(
    new THREE.BoxGeometry(4.2, 0.025, 7.6),
    terraPadMat
  );
  leftObstaclePad.position.set(-6.2, 0.012, 0.2);
  leftObstaclePad.receiveShadow = true;
  groundGroup.add(leftObstaclePad);

  const rightObstaclePad = new THREE.Mesh(
    new THREE.BoxGeometry(4.2, 0.025, 7.6),
    sandPadMat
  );
  rightObstaclePad.position.set(6.2, 0.012, 0.2);
  rightObstaclePad.receiveShadow = true;
  groundGroup.add(rightObstaclePad);

  // Shared materials
  const academyRedMat = new THREE.MeshStandardMaterial({
    color: 0xb91c1c,
    roughness: 0.38,
    metalness: 0.55,
  });
  const academyBlueMat = new THREE.MeshStandardMaterial({
    color: 0x1e3a8a,
    roughness: 0.38,
    metalness: 0.6,
  });
  const yellowBarMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    roughness: 0.35,
    metalness: 0.4,
  });
  const timberMat = new THREE.MeshStandardMaterial({
    color: 0x854d27,
    roughness: 0.85,
    metalness: 0.05,
  });
  const brickMat = new THREE.MeshStandardMaterial({
    map: createRedBrickTexture(),
    roughness: 0.88,
    metalness: 0.03,
  });

  // 4. Tiranga Flagpole Dais, Compound Wall, Barricades, Shed & Trees
  const updateFlags = buildFlagpoleDais(groundGroup);
  buildIndianCompoundWall(groundGroup);
  buildIndianPoliceBarricades(groundGroup);
  buildBriefingTinShed(groundGroup);
  buildIndianTrees(groundGroup);

  // 5. Right Obstacle Zone: Signal-Red & Yellow Monkey-Bar Frame
  const rigGroup = new THREE.Group();
  rigGroup.position.set(6.2, 0, 1.8);
  [
    [-0.95, -1.6],
    [0.95, -1.6],
    [-0.95, 1.6],
    [0.95, 1.6],
  ].forEach(([px, pz]) => {
    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.055, 2.55, 12),
      academyRedMat
    );
    post.position.set(px, 1.275, pz);
    post.castShadow = true;
    rigGroup.add(post);
  });
  [-0.95, 0.95].forEach((sx) => {
    const sideBeam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.045, 0.045, 3.3, 12),
      academyBlueMat
    );
    sideBeam.rotation.x = Math.PI / 2;
    sideBeam.position.set(sx, 2.52, 0);
    sideBeam.castShadow = true;
    rigGroup.add(sideBeam);
  });
  for (let bz = -1.35; bz <= 1.35; bz += 0.45) {
    const rung = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025, 0.025, 1.9, 10),
      yellowBarMat
    );
    rung.rotation.z = Math.PI / 2;
    rung.position.set(0, 2.52, bz);
    rung.castShadow = true;
    rigGroup.add(rung);
  }
  groundGroup.add(rigGroup);

  // 6. Right Rear: Tire Agility Run (InstancedMesh)
  const tireGeo = new THREE.TorusGeometry(0.32, 0.11, 10, 20);
  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x1f2937,
    roughness: 0.9,
    metalness: 0.05,
  });
  const tirePositions = [];
  for (let i = 0; i < 10; i++) {
    const tx = i % 2 === 0 ? 5.75 : 6.65;
    const tz = -0.7 - i * 0.45;
    tirePositions.push([tx, 0.11, tz]);
  }
  const tireInst = new THREE.InstancedMesh(tireGeo, tireMat, tirePositions.length);
  tireInst.castShadow = true;
  tireInst.receiveShadow = true;
  const dummy = new THREE.Object3D();
  tirePositions.forEach(([x, y, z], idx) => {
    dummy.position.set(x, y, z);
    dummy.rotation.set(Math.PI / 2, 0, 0);
    dummy.updateMatrix();
    tireInst.setMatrixAt(idx, dummy.matrix);
  });
  groundGroup.add(tireInst);

  // 7. Left Obstacle Zone: Red-Brick Vault Walls & Balance Beam
  [
    { z: -0.4, h: 0.95 },
    { z: -2.4, h: 1.35 },
  ].forEach(({ z, h }) => {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(2.6, h, 0.22), brickMat);
    wall.position.set(-6.2, h * 0.5, z);
    wall.castShadow = true;
    wall.receiveShadow = true;
    groundGroup.add(wall);

    const cap = new THREE.Mesh(
      new THREE.BoxGeometry(2.68, 0.08, 0.28),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.85 })
    );
    cap.position.set(-6.2, h + 0.02, z);
    groundGroup.add(cap);
  });

  // Balance beam + yellow/black agility posts
  const beam = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.14, 3.2), timberMat);
  beam.position.set(-5.6, 0.42, 2.2);
  beam.castShadow = true;
  groundGroup.add(beam);
  [1.0, 3.4].forEach((bz) => {
    const leg = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.38, 0.24),
      academyRedMat
    );
    leg.position.set(-5.6, 0.19, bz);
    groundGroup.add(leg);
  });

  for (let i = 0; i < 4; i++) {
    const h = 0.32 + (i % 2) * 0.14;
    const stepPost = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.19, h, 14),
      i % 2 === 0 ? yellowBarMat : academyBlueMat
    );
    stepPost.position.set(-6.8, h * 0.5, 1.1 + i * 0.72);
    stepPost.castShadow = true;
    groundGroup.add(stepPost);
  }

  // 8. State Police Storage Container & Checkpost Drums
  const container = new THREE.Mesh(
    new THREE.BoxGeometry(5.4, 2.55, 2.4),
    new THREE.MeshStandardMaterial({
      map: createContainerTexture(),
      roughness: 0.65,
      metalness: 0.35,
    })
  );
  container.position.set(7.2, 1.275, -9.2);
  container.rotation.y = -0.2;
  container.castShadow = true;
  container.receiveShadow = true;
  groundGroup.add(container);

  // Painted 200L Checkpost Steel Drums (Yellow with Black band)
  const drumGeo = new THREE.CylinderGeometry(0.29, 0.29, 0.88, 16);
  const drumCoords = [
    [-2.1, 4.1],
    [2.1, 4.1],
    [-8.6, 8.6],
    [8.6, 8.6],
  ];
  drumCoords.forEach(([dx, dz]) => {
    const drum = new THREE.Mesh(drumGeo, yellowBarMat);
    drum.position.set(dx, 0.44, dz);
    drum.castShadow = true;
    groundGroup.add(drum);

    const stripe = new THREE.Mesh(
      new THREE.CylinderGeometry(0.295, 0.295, 0.22, 16),
      new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.7 })
    );
    stripe.position.set(dx, 0.44, dz);
    groundGroup.add(stripe);
  });

  // 9. Orange Safety Cones (InstancedMesh)
  const coneGeo = new THREE.ConeGeometry(0.16, 0.48, 12);
  const coneMat = new THREE.MeshStandardMaterial({
    color: 0xf97316,
    roughness: 0.45,
    metalness: 0.05,
  });
  const coneCoords = [
    [-3.1, 2.8],
    [3.1, 2.8],
    [-3.1, -3.8],
    [3.1, -3.8],
    [-1.8, 2.8],
    [1.8, 2.8],
  ];
  const coneInst = new THREE.InstancedMesh(coneGeo, coneMat, coneCoords.length);
  coneInst.castShadow = true;
  coneCoords.forEach(([cx, cz], idx) => {
    dummy.position.set(cx, 0.24, cz);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    coneInst.setMatrixAt(idx, dummy.matrix);
  });
  groundGroup.add(coneInst);

  scene.add(groundGroup);

  return {
    group: groundGroup,
    update(timeSec) {
      updateFlags(timeSec);
    },
  };
}
