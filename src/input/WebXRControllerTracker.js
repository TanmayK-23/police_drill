import * as THREE from 'three';

/**
 * Tracks WebXR left/right VR controllers, trigger analog values, and haptics.
 */
export class WebXRControllerTracker {
  constructor(renderer, playerRig) {
    this.renderer = renderer;
    this.playerRig = playerRig;

    this.slots = [0, 1].map((index) => {
      const controller = renderer.xr.getController(index);
      const grip = renderer.xr.getControllerGrip(index);
      playerRig.add(controller);
      playerRig.add(grip);

      const slot = {
        index,
        controller,
        grip,
        handedness: index === 0 ? 'left' : 'right',
        inputSource: null,
        connected: false,
      };

      controller.addEventListener('connected', (event) => {
        slot.connected = true;
        slot.inputSource = event.data;
        if (event.data?.handedness === 'left' || event.data?.handedness === 'right') {
          slot.handedness = event.data.handedness;
        }
      });

      controller.addEventListener('disconnected', () => {
        slot.connected = false;
        slot.inputSource = null;
      });

      return slot;
    });

    this._tempWorld = new THREE.Vector3();
    this._tempQuat = new THREE.Quaternion();
  }

  getSlotBySide(side) {
    return (
      this.slots.find((s) => s.connected && s.handedness === side) ||
      this.slots[side === 'left' ? 0 : 1]
    );
  }

  readHandsInput() {
    const result = {};

    for (const side of ['left', 'right']) {
      const slot = this.getSlotBySide(side);
      const ctrl = slot.controller;

      ctrl.updateMatrixWorld(true);
      ctrl.getWorldPosition(this._tempWorld);
      ctrl.getWorldQuaternion(this._tempQuat);

      let triggerValue = 0;
      const gp = slot.inputSource?.gamepad;
      if (gp && gp.buttons && gp.buttons.length > 0) {
        const triggerBtn = gp.buttons[0];
        triggerValue = triggerBtn?.value ?? (triggerBtn?.pressed ? 1 : 0);
      }

      result[side] = {
        connected: slot.connected,
        worldPos: {
          x: this._tempWorld.x,
          y: this._tempWorld.y,
          z: this._tempWorld.z,
        },
        worldQuat: this._tempQuat.clone(),
        localPos: ctrl.position.clone(),
        localQuat: ctrl.quaternion.clone(),
        triggerValue,
      };
    }

    return result;
  }

  pulseHaptic(side, intensity = 0.6, durationMs = 45) {
    const slot = this.getSlotBySide(side);
    const actuators = slot?.inputSource?.gamepad?.hapticActuators;
    if (actuators && actuators.length > 0 && typeof actuators[0].pulse === 'function') {
      actuators[0].pulse(intensity, durationMs).catch(() => {});
    }
  }
}
