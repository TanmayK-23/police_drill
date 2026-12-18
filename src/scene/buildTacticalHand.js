import * as THREE from 'three';

/**
 * Builds an articulated 3D police tactical gloved hand model.
 * @param {'left' | 'right'} side
 */
export function buildTacticalHand(side) {
  const mirror = side === 'left' ? -1 : 1;
  const root = new THREE.Group();
  root.name = `tactical-hand-${side}`;

  const gloveMat = new THREE.MeshStandardMaterial({
    color: 0x1e242d,
    roughness: 0.62,
    metalness: 0.15,
  });

  const armorMat = new THREE.MeshStandardMaterial({
    color: 0x2d3748,
    roughness: 0.42,
    metalness: 0.45,
  });

  const ledMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 0.8,
    roughness: 0.2,
  });

  // Forearm tactical cuff
  const cuff = new THREE.Mesh(
    new THREE.BoxGeometry(0.072, 0.052, 0.11),
    armorMat
  );
  cuff.position.set(0, 0, 0.085);
  cuff.castShadow = true;
  root.add(cuff);

  // Wrist status LED strip (shows trigger / grab lock state)
  const wristLed = new THREE.Mesh(
    new THREE.BoxGeometry(0.05, 0.008, 0.022),
    ledMat
  );
  wristLed.position.set(0, 0.028, 0.075);
  root.add(wristLed);

  // Palm
  const palm = new THREE.Mesh(
    new THREE.BoxGeometry(0.074, 0.032, 0.082),
    gloveMat
  );
  palm.position.set(0, 0, -0.005);
  palm.castShadow = true;
  root.add(palm);

  // Knuckle guard plate
  const knuckle = new THREE.Mesh(
    new THREE.BoxGeometry(0.076, 0.016, 0.026),
    armorMat
  );
  knuckle.position.set(0, 0.014, -0.036);
  root.add(knuckle);

  // Thumb pivot
  const thumbPivot = new THREE.Group();
  thumbPivot.position.set(-mirror * 0.04, -0.002, -0.01);
  thumbPivot.rotation.z = mirror * 0.35;
  const thumbMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.02, 0.02, 0.048),
    gloveMat
  );
  thumbMesh.position.set(-mirror * 0.008, 0, -0.022);
  thumbPivot.add(thumbMesh);
  root.add(thumbPivot);

  // Index finger pivot (responds directly to controller trigger pull)
  const indexPivot = new THREE.Group();
  indexPivot.position.set(-mirror * 0.024, 0.002, -0.046);
  const indexProximal = new THREE.Mesh(
    new THREE.BoxGeometry(0.017, 0.017, 0.042),
    gloveMat
  );
  indexProximal.position.set(0, 0, -0.021);
  indexPivot.add(indexProximal);

  const indexDistalPivot = new THREE.Group();
  indexDistalPivot.position.set(0, 0, -0.042);
  const indexDistal = new THREE.Mesh(
    new THREE.BoxGeometry(0.015, 0.015, 0.034),
    gloveMat
  );
  indexDistal.position.set(0, 0, -0.017);
  indexDistalPivot.add(indexDistal);
  indexPivot.add(indexDistalPivot);
  root.add(indexPivot);

  // Middle, ring, pinky finger cluster
  const gripFingersPivot = new THREE.Group();
  gripFingersPivot.position.set(mirror * 0.012, 0.002, -0.046);
  for (let i = 0; i < 3; i++) {
    const fLen = 0.044 - i * 0.005;
    const finger = new THREE.Mesh(
      new THREE.BoxGeometry(0.015, 0.016, fLen),
      gloveMat
    );
    finger.position.set(mirror * (i - 1) * 0.018, 0, -fLen * 0.5);
    gripFingersPivot.add(finger);
  }
  const gripDistalPivot = new THREE.Group();
  gripDistalPivot.position.set(0, 0, -0.042);
  for (let i = 0; i < 3; i++) {
    const tip = new THREE.Mesh(
      new THREE.BoxGeometry(0.013, 0.014, 0.032),
      gloveMat
    );
    tip.position.set(mirror * (i - 1) * 0.018, 0, -0.016);
    gripDistalPivot.add(tip);
  }
  gripFingersPivot.add(gripDistalPivot);
  root.add(gripFingersPivot);

  // Subtle palm grab-point indicator bead
  const grabBeadMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.35,
  });
  const grabBead = new THREE.Mesh(
    new THREE.SphereGeometry(0.022, 12, 12),
    grabBeadMat
  );
  grabBead.position.set(0, -0.015, -0.025);
  root.add(grabBead);

  function updatePose(triggerValue = 0, mode = 'idle') {
    const t = Math.max(0, Math.min(1, triggerValue));
    // Curl fingers smoothly as trigger is pulled
    indexPivot.rotation.x = -0.15 - t * 0.95;
    indexDistalPivot.rotation.x = -0.15 - t * 0.85;
    gripFingersPivot.rotation.x = -0.2 - t * 1.05;
    gripDistalPivot.rotation.x = -0.2 - t * 0.9;
    thumbPivot.rotation.x = -0.1 - t * 0.55;

    if (mode === 'grabbed') {
      ledMat.color.setHex(0x22c55e);
      ledMat.emissive.setHex(0x16a34a);
      ledMat.emissiveIntensity = 1.4;
      grabBeadMat.color.setHex(0x22c55e);
      grabBeadMat.opacity = 0.65;
    } else if (mode === 'hovered') {
      ledMat.color.setHex(0x38bdf8);
      ledMat.emissive.setHex(0x0ea5e9);
      ledMat.emissiveIntensity = 1.2;
      grabBeadMat.color.setHex(0x38bdf8);
      grabBeadMat.opacity = 0.55;
    } else {
      ledMat.color.setHex(0x64748b);
      ledMat.emissive.setHex(0x334155);
      ledMat.emissiveIntensity = 0.4 + t * 0.5;
      grabBeadMat.color.setHex(0x38bdf8);
      grabBeadMat.opacity = 0.22;
    }
  }

  updatePose(0, 'idle');

  return {
    group: root,
    updatePose,
    palmOffset: new THREE.Vector3(0, -0.015, -0.025),
  };
}
