import * as THREE from 'three';
import { getSupportFloorY, STAIR_CONFIG } from '../scene/stairConfig.js';

/**
 * Provides full desktop 3D simulation of two VR controllers + triggers + locomotion
 * so the police stair climbing drill can be tested without a headset.
 */
export class DesktopVRSimulator {
  constructor(domElement, camera, grabPoints) {
    this.domElement = domElement;
    this.camera = camera;
    this.grabPoints = grabPoints;

    this.keys = new Set();
    this.yaw = 0;
    this.pitch = 0.14;
    this.eyeHeight = 1.62;

    this.activeMouseSide = 'right';
    this.pointerNdc = new THREE.Vector2(0, 0);
    this.isLeftMouseDown = false;
    this.isRightMouseDown = false;
    this.lastMouse = { x: 0, y: 0 };

    // Local hand offsets relative to playerRig
    this.localHands = {
      left: new THREE.Vector3(-0.34, 1.25, -0.58),
      right: new THREE.Vector3(0.34, 1.25, -0.58),
    };
    this.restHands = {
      left: new THREE.Vector3(-0.34, 1.25, -0.58),
      right: new THREE.Vector3(0.34, 1.25, -0.58),
    };
    this.triggers = { left: 0, right: 0 };

    // Auto-demo state (exercises real ClimbSystem pull physics!)
    this.autoDemo = {
      active: false,
      phase: 'reach',
      side: 'left',
      targetIndex: 0,
      timer: 0,
      stepIntoPlatformTimer: 0,
    };

    this._raycaster = new THREE.Raycaster();
    this._bindEvents();
  }

  _bindEvents() {
    this._onKeyDown = (e) => {
      this.keys.add(e.code);
      if (e.code === 'KeyQ') this.triggers.left = 1;
      if (e.code === 'KeyE') this.triggers.right = 1;
    };
    this._onKeyUp = (e) => {
      this.keys.delete(e.code);
      if (e.code === 'KeyQ') this.triggers.left = 0;
      if (e.code === 'KeyE') this.triggers.right = 0;
    };

    this._onPointerMove = (e) => {
      const rect = this.domElement.getBoundingClientRect();
      this.pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      const dx = e.clientX - this.lastMouse.x;
      const dy = e.clientY - this.lastMouse.y;
      this.lastMouse = { x: e.clientX, y: e.clientY };

      if (this.isRightMouseDown) {
        this.yaw -= dx * 0.0045;
        this.pitch = Math.max(-1.1, Math.min(1.1, this.pitch - dy * 0.0045));
      } else if (this.isLeftMouseDown && !this.autoDemo.active) {
        // Dragging mouse downward/backward pulls the active hand just like a VR arm pull!
        const hand = this.localHands[this.activeMouseSide];
        hand.y -= dy * 0.0032;
        hand.z += dy * 0.0018;
        hand.x += dx * 0.0022;
      }
    };

    this._onPointerDown = (e) => {
      this.lastMouse = { x: e.clientX, y: e.clientY };
      if (e.button === 2) {
        this.isRightMouseDown = true;
      } else if (e.button === 0 && !this.autoDemo.active) {
        this.isLeftMouseDown = true;
        this.activeMouseSide = this.pointerNdc.x < 0 ? 'left' : 'right';
        this.triggers[this.activeMouseSide] = 1;
      }
    };

    this._onPointerUp = (e) => {
      if (e.button === 2) {
        this.isRightMouseDown = false;
      } else if (e.button === 0) {
        this.isLeftMouseDown = false;
        this.triggers[this.activeMouseSide] = 0;
      }
    };

    this._onContextMenu = (e) => e.preventDefault();

    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
    this.domElement.addEventListener('pointermove', this._onPointerMove);
    this.domElement.addEventListener('pointerdown', this._onPointerDown);
    window.addEventListener('pointerup', this._onPointerUp);
    this.domElement.addEventListener('contextmenu', this._onContextMenu);
  }

  dispose() {
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('keyup', this._onKeyUp);
    this.domElement.removeEventListener('pointermove', this._onPointerMove);
    this.domElement.removeEventListener('pointerdown', this._onPointerDown);
    window.removeEventListener('pointerup', this._onPointerUp);
    this.domElement.removeEventListener('contextmenu', this._onContextMenu);
  }

  reset() {
    this.yaw = 0;
    this.pitch = 0.14;
    this.localHands.left.copy(this.restHands.left);
    this.localHands.right.copy(this.restHands.right);
    this.triggers.left = 0;
    this.triggers.right = 0;
    this.autoDemo.active = false;
    this.autoDemo.phase = 'reach';
    this.autoDemo.side = 'left';
    this.autoDemo.targetIndex = 0;
    this.autoDemo.timer = 0;
    this.autoDemo.stepIntoPlatformTimer = 0;
  }

  startAutoDemo() {
    this.reset();
    this.autoDemo.active = true;
    this.autoDemo.phase = 'walk_to_stair';
  }

  stopAutoDemo() {
    this.autoDemo.active = false;
    this.triggers.left = 0;
    this.triggers.right = 0;
  }

  /**
   * Updates camera pose, WASD walk, hand aiming/auto-demo, and returns ClimbSystem hand inputs.
   */
  update(dt, rigPosition, climbSystem) {
    // Update desktop camera orientation & eye height inside playerRig
    this.camera.position.set(0, this.eyeHeight, 0);
    this.camera.rotation.order = 'YXZ';
    this.camera.rotation.y = this.yaw;
    this.camera.rotation.x = this.pitch;

    if (this.autoDemo.active) {
      this._stepAutoDemo(dt, rigPosition, climbSystem);
    } else {
      this._stepManualControls(dt, rigPosition, climbSystem);
    }

    return {
      left: {
        localPos: this.localHands.left.clone(),
        worldPos: {
          x: rigPosition.x + this.localHands.left.x,
          y: rigPosition.y + this.localHands.left.y,
          z: rigPosition.z + this.localHands.left.z,
        },
        triggerValue: this.triggers.left,
      },
      right: {
        localPos: this.localHands.right.clone(),
        worldPos: {
          x: rigPosition.x + this.localHands.right.x,
          y: rigPosition.y + this.localHands.right.y,
          z: rigPosition.z + this.localHands.right.z,
        },
        triggerValue: this.triggers.right,
      },
    };
  }

  _stepManualControls(dt, rigPosition, climbSystem) {
    // Allow walking when not actively anchored on a grab point (or subtle step assist)
    if (!climbSystem.activeHand) {
      const moveSpeed = 2.1;
      const forward = new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
      const right = new THREE.Vector3(Math.cos(this.yaw), 0, -Math.sin(this.yaw));
      const move = new THREE.Vector3();

      if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) move.add(forward);
      if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) move.sub(forward);
      if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) move.add(right);
      if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) move.sub(right);

      if (move.lengthSq() > 0) {
        move.normalize().multiplyScalar(moveSpeed * dt);
        const candX = Math.max(-2.6, Math.min(2.6, rigPosition.x + move.x));
        const candZ = Math.max(-6.2, Math.min(3.5, rigPosition.z + move.z));
        const nextFloor = getSupportFloorY(candX, candZ, rigPosition.y);
        // Prevent walking straight up steep stairs without climbing if step jump > 0.35m
        if (nextFloor - rigPosition.y <= 0.35) {
          rigPosition.x = candX;
          rigPosition.z = candZ;
        }
      }
    }

    // Aim the unheld hand toward nearest grab point along pointer ray so desktop clicking works effortlessly
    if (!this.isLeftMouseDown) {
      this._raycaster.setFromCamera(this.pointerNdc, this.camera);
      const ray = this._raycaster.ray;
      const targetSide = this.pointerNdc.x < 0 ? 'left' : 'right';

      let bestPt = null;
      let bestDist = 0.55;
      for (const pt of this.grabPoints) {
        const ptVec = new THREE.Vector3(pt.position.x, pt.position.y, pt.position.z);
        const worldHandOrigin = new THREE.Vector3(
          rigPosition.x,
          rigPosition.y + this.eyeHeight,
          rigPosition.z
        );
        if (ptVec.distanceTo(worldHandOrigin) > 1.65) continue;

        const rayDist = ray.distanceToPoint(ptVec);
        if (rayDist < bestDist) {
          bestDist = rayDist;
          bestPt = ptVec;
        }
      }

      if (bestPt) {
        const desiredLocal = bestPt.sub(
          new THREE.Vector3(rigPosition.x, rigPosition.y, rigPosition.z)
        );
        this.localHands[targetSide].lerp(desiredLocal, Math.min(1, dt * 14));
      } else {
        this.localHands[targetSide].lerp(this.restHands[targetSide], Math.min(1, dt * 7));
      }

      const otherSide = targetSide === 'left' ? 'right' : 'left';
      if (!climbSystem.hands[otherSide].grabbedPointId) {
        this.localHands[otherSide].lerp(this.restHands[otherSide], Math.min(1, dt * 7));
      }
    }
  }

  _stepAutoDemo(dt, rigPosition, climbSystem) {
    const d = this.autoDemo;

    if (d.phase === 'walk_to_stair') {
      const targetZ = STAIR_CONFIG.zStart + 0.55;
      if (rigPosition.z > targetZ) {
        rigPosition.z = Math.max(targetZ, rigPosition.z - 1.6 * dt);
      } else {
        d.phase = 'reach';
        d.timer = 0;
      }
      return;
    }

    if (d.phase === 'step_onto_platform') {
      this.triggers.left = 0;
      this.triggers.right = 0;
      this.localHands.left.lerp(this.restHands.left, Math.min(1, dt * 6));
      this.localHands.right.lerp(this.restHands.right, Math.min(1, dt * 6));
      if (rigPosition.z > -0.85) {
        rigPosition.z -= 1.45 * dt;
      } else {
        d.active = false;
      }
      return;
    }

    const targetRail = d.side === 'left' ? 'L' : 'C';
    const targetPt = this.grabPoints.find(
      (p) => p.rail === targetRail && p.index === d.targetIndex
    );
    if (!targetPt) {
      d.phase = 'step_onto_platform';
      return;
    }

    const targetLocal = new THREE.Vector3(
      targetPt.position.x - rigPosition.x,
      targetPt.position.y - rigPosition.y,
      targetPt.position.z - rigPosition.z
    );

    if (d.phase === 'reach') {
      this.triggers[d.side] = 0;
      this.localHands[d.side].lerp(targetLocal, Math.min(1, dt * 11));
      if (this.localHands[d.side].distanceTo(targetLocal) < 0.06) {
        this.localHands[d.side].copy(targetLocal);
        this.triggers[d.side] = 1;
        const other = d.side === 'left' ? 'right' : 'left';
        this.triggers[other] = 0;
        d.phase = 'pull';
        d.timer = 0;
      }
    } else if (d.phase === 'pull') {
      d.timer += dt;
      if (targetPt.isTopPlatform) {
        // Pull upward and forward onto the top breach platform
        this.localHands[d.side].y -= 0.72 * dt;
        this.localHands[d.side].z += 1.55 * dt;
      } else {
        // Pull straight down along the vertical standing stair
        this.localHands[d.side].y -= 1.06 * dt;
      }

      const pullDuration = targetPt.isTopPlatform ? 0.52 : 0.42;
      if (d.timer >= pullDuration) {
        d.side = d.side === 'left' ? 'right' : 'left';
        d.targetIndex += 1;
        d.phase = d.targetIndex > 10 ? 'step_onto_platform' : 'reach';
        if (d.phase === 'step_onto_platform') {
          this.triggers.left = 0;
          this.triggers.right = 0;
        }
      }
    }

    // Keep idle hand relaxed at side
    const otherSide = d.side === 'left' ? 'right' : 'left';
    if (!climbSystem.hands[otherSide].grabbedPointId) {
      this.localHands[otherSide].lerp(this.restHands[otherSide], Math.min(1, dt * 8));
    }
  }
}
