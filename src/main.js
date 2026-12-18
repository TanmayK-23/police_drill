import './style.css';
import * as THREE from 'three';
import { VRButton } from 'three/examples/jsm/webxr/VRButton.js';
import { createGrabPointsData, STAIR_CONFIG } from './scene/stairConfig.js';
import { buildTrainingFacility } from './scene/buildTrainingFacility.js';
import { buildOutdoorTrainingGround } from './scene/buildOutdoorTrainingGround.js';
import { buildTacticalHand } from './scene/buildTacticalHand.js';
import { ClimbSystem } from './climbing/ClimbSystem.js';
import { DrillManager, DRILL_STATE } from './drill/DrillManager.js';
import { WebXRControllerTracker } from './input/WebXRControllerTracker.js';
import { DesktopVRSimulator } from './input/DesktopVRSimulator.js';
import { SoundFX } from './audio/SoundFX.js';

const appContainer = document.getElementById('app');

// Scene & Renderer
const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(
  70,
  window.innerWidth / window.innerHeight,
  0.05,
  650
);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.92;
renderer.xr.enabled = true;
appContainer.appendChild(renderer.domElement);

// WebXR Enter VR Button
const vrButton = VRButton.createButton(renderer);
vrButton.id = 'vr-enter-btn';
document.body.appendChild(vrButton);

// Player Rig (holds VR camera + VR controllers)
const playerRig = new THREE.Group();
playerRig.position.set(
  STAIR_CONFIG.spawnPosition.x,
  STAIR_CONFIG.spawnPosition.y,
  STAIR_CONFIG.spawnPosition.z
);
playerRig.add(camera);
scene.add(playerRig);

// Build Outdoor Indian Police Academy Daylight Training Ground & 3D Stair Facility
const outdoorGround = buildOutdoorTrainingGround(scene, renderer);
const grabPoints = createGrabPointsData();
const pointMap = new Map(grabPoints.map((p) => [p.id, p]));
const facility = buildTrainingFacility(scene, grabPoints);

// Build 3D Articulated Tactical Hands (placed in world space for crisp rail locking)
const hands3D = {
  left: buildTacticalHand('left'),
  right: buildTacticalHand('right'),
};
scene.add(hands3D.left.group);
scene.add(hands3D.right.group);

// Systems
const climbSystem = new ClimbSystem(grabPoints);
const drillManager = new DrillManager(grabPoints);
const xrTracker = new WebXRControllerTracker(renderer, playerRig);
const desktopSim = new DesktopVRSimulator(renderer.domElement, camera, grabPoints);
const sfx = new SoundFX();

// UI Elements
const ui = {
  statusBadge: document.getElementById('drill-status'),
  progressFill: document.getElementById('drill-progress-fill'),
  grabs: document.getElementById('drill-grabs'),
  alternating: document.getElementById('drill-alt'),
  slips: document.getElementById('drill-slips'),
  gradeBanner: document.getElementById('drill-grade-banner'),
  gradeValue: document.getElementById('drill-grade-value'),
  leftMeter: document.getElementById('left-trigger-meter'),
  rightMeter: document.getElementById('right-trigger-meter'),
  leftState: document.getElementById('left-hand-state'),
  rightState: document.getElementById('right-hand-state'),
  btnReset: document.getElementById('btn-reset'),
  btnDemo: document.getElementById('btn-demo'),
  btnBelay: document.getElementById('btn-belay'),
  btnAudio: document.getElementById('btn-audio'),
};

function resetSimulation() {
  playerRig.position.set(
    STAIR_CONFIG.spawnPosition.x,
    STAIR_CONFIG.spawnPosition.y,
    STAIR_CONFIG.spawnPosition.z
  );
  playerRig.updateMatrixWorld(true);
  climbSystem.reset();
  drillManager.reset();
  desktopSim.reset();
  ui.gradeBanner.classList.add('hidden');
  ui.btnDemo.textContent = 'Auto Demo';
}

ui.btnReset.addEventListener('click', resetSimulation);
ui.btnDemo.addEventListener('click', () => {
  if (desktopSim.autoDemo.active) {
    desktopSim.stopAutoDemo();
    ui.btnDemo.textContent = 'Auto Demo';
  } else {
    resetSimulation();
    desktopSim.startAutoDemo();
    ui.btnDemo.textContent = 'Stop';
  }
});

ui.btnBelay.addEventListener('click', () => {
  climbSystem.belayAssist = !climbSystem.belayAssist;
  ui.btnBelay.textContent = `Belay: ${climbSystem.belayAssist ? 'ON' : 'OFF'}`;
  ui.btnBelay.classList.toggle('active', climbSystem.belayAssist);
});

ui.btnAudio.addEventListener('click', () => {
  sfx.enabled = !sfx.enabled;
  ui.btnAudio.textContent = `Audio: ${sfx.enabled ? 'ON' : 'OFF'}`;
});

// Reset VR pose cleanly on session start
renderer.xr.addEventListener('sessionstart', () => {
  desktopSim.stopAutoDemo();
  resetSimulation();
});

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

function handleEvents(events, snapshot) {
  for (const ev of events) {
    if (ev.type === 'hover_enter') {
      sfx.hoverTick();
      if (renderer.xr.isPresenting) xrTracker.pulseHaptic(ev.side, 0.25, 20);
    } else if (ev.type === 'grab') {
      sfx.grabLock();
      if (renderer.xr.isPresenting) xrTracker.pulseHaptic(ev.side, 0.85, 55);
    } else if (ev.type === 'release' || ev.type === 'stretch_release') {
      sfx.release();
      if (renderer.xr.isPresenting) xrTracker.pulseHaptic(ev.side, 0.3, 25);
    } else if (ev.type === 'land') {
      sfx.land();
    }
  }

  if (snapshot.state === DRILL_STATE.COMPLETED && !ui.gradeBanner.dataset.announced) {
    ui.gradeBanner.dataset.announced = '1';
    sfx.drillComplete();
    if (renderer.xr.isPresenting) {
      xrTracker.pulseHaptic('left', 0.9, 120);
      xrTracker.pulseHaptic('right', 0.9, 120);
    }
  } else if (snapshot.state !== DRILL_STATE.COMPLETED) {
    delete ui.gradeBanner.dataset.announced;
  }
}

function updateHandVisuals(handsInput) {
  for (const side of ['left', 'right']) {
    const handState = climbSystem.hands[side];
    const hand3d = hands3D[side];
    const input = handsInput[side];

    let mode = 'idle';
    if (handState.grabbedPointId) {
      mode = 'grabbed';
      const pt = pointMap.get(handState.grabbedPointId);
      if (pt) {
        hand3d.group.position.set(pt.position.x, pt.position.y, pt.position.z);
        if (pt.isTopPlatform) {
          hand3d.group.rotation.set(-0.35, 0, side === 'left' ? -0.35 : 0.35);
        } else {
          hand3d.group.rotation.set(-0.1, side === 'left' ? -0.35 : 0.35, side === 'left' ? -1.15 : 1.15);
        }
      }
    } else {
      if (handState.hoveredPointId) mode = 'hovered';
      hand3d.group.position.set(input.worldPos.x, input.worldPos.y, input.worldPos.z);
      if (input.worldQuat) {
        hand3d.group.quaternion.copy(input.worldQuat);
      } else {
        hand3d.group.rotation.set(-0.25, 0, side === 'left' ? -0.15 : 0.15);
      }
    }

    hand3d.updatePose(input.triggerValue, mode);
  }
}

function updateOverlayUI(snapshot) {
  ui.statusBadge.textContent = snapshot.state;
  ui.statusBadge.className = `badge state-${snapshot.state.toLowerCase()}`;
  ui.progressFill.style.width = `${Math.round(snapshot.progress * 100)}%`;
  ui.grabs.textContent = String(snapshot.grabCount);
  ui.alternating.textContent = String(snapshot.alternatingCount);
  ui.slips.textContent = String(snapshot.slipCount);

  const leftHand = climbSystem.hands.left;
  const rightHand = climbSystem.hands.right;

  ui.leftMeter.style.width = `${Math.round(leftHand.triggerValue * 100)}%`;
  ui.rightMeter.style.width = `${Math.round(rightHand.triggerValue * 100)}%`;

  ui.leftState.textContent = leftHand.grabbedPointId
    ? leftHand.grabbedPointId
    : leftHand.hoveredPointId
      ? `${leftHand.hoveredPointId}?`
      : 'FREE';

  ui.rightState.textContent = rightHand.grabbedPointId
    ? rightHand.grabbedPointId
    : rightHand.hoveredPointId
      ? `${rightHand.hoveredPointId}?`
      : 'FREE';

  if (snapshot.state === DRILL_STATE.COMPLETED) {
    ui.gradeValue.textContent = snapshot.grade || 'A';
    ui.gradeBanner.classList.remove('hidden');
    if (desktopSim.autoDemo.active) {
      ui.btnDemo.textContent = 'Auto Demo';
    }
  }
}

const clock = new THREE.Clock();

renderer.setAnimationLoop((timeMs) => {
  const dt = Math.min(clock.getDelta(), 0.05);
  const timeSec = timeMs * 0.001;
  const isVR = renderer.xr.isPresenting;

  playerRig.updateMatrixWorld(true);

  const rigPos = {
    x: playerRig.position.x,
    y: playerRig.position.y,
    z: playerRig.position.z,
  };

  const handsInput = isVR
    ? xrTracker.readHandsInput()
    : desktopSim.update(dt, rigPos, climbSystem);

  const climbResult = climbSystem.update(dt, handsInput, rigPos);
  playerRig.position.set(
    climbResult.rigPosition.x,
    climbResult.rigPosition.y,
    climbResult.rigPosition.z
  );
  playerRig.updateMatrixWorld(true);

  const snapshot = drillManager.update(dt, climbResult.rigPosition, climbResult);
  const recommendedIds = drillManager.getRecommendedNextPoints(climbResult.activeHand);

  handleEvents(climbResult.events, snapshot);
  updateHandVisuals(handsInput);
  outdoorGround.update(timeSec);
  facility.updateGrabPointVisuals(climbSystem, recommendedIds, timeSec);
  facility.updateScoreboard(snapshot, climbResult.activeHand);

  if (!isVR) {
    updateOverlayUI(snapshot);
  }

  renderer.render(scene, camera);
});
