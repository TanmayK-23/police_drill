import { getSupportFloorY, STAIR_CONFIG } from '../scene/stairConfig.js';

function cloneVec(v) {
  return { x: v.x, y: v.y, z: v.z };
}

function distSq(a, b) {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  const dz = a.z - b.z;
  return dx * dx + dy * dy + dz * dz;
}

function createHandState(side) {
  return {
    side,
    armed: true,
    hoveredPointId: null,
    grabbedPointId: null,
    grabAnchorWorld: null,
    triggerValue: 0,
  };
}

export class ClimbSystem {
  constructor(grabPoints, options = {}) {
    this.grabPoints = grabPoints;
    this.pointMap = new Map(grabPoints.map((p) => [p.id, p]));

    this.grabRadius = options.grabRadius ?? STAIR_CONFIG.grabRadius;
    this.triggerGrabThreshold = options.triggerGrabThreshold ?? 0.55;
    this.triggerReleaseThreshold = options.triggerReleaseThreshold ?? 0.35;
    this.maxStretchDistance = options.maxStretchDistance ?? 0.78;
    this.gravity = options.gravity ?? 9.8;
    this.belayAssist = options.belayAssist ?? true;

    this.hands = {
      left: createHandState('left'),
      right: createHandState('right'),
    };

    this.activeHand = null; // 'left' | 'right' | null
    this.velocityY = 0;
    this.isGrounded = true;
    this.lastGrabbedPointId = null;
  }

  reset() {
    this.hands.left = createHandState('left');
    this.hands.right = createHandState('right');
    this.activeHand = null;
    this.velocityY = 0;
    this.isGrounded = true;
    this.lastGrabbedPointId = null;
  }

  findNearestPoint(worldPos) {
    const maxSq = this.grabRadius * this.grabRadius;
    let best = null;
    let bestSq = maxSq;

    for (const pt of this.grabPoints) {
      const dSq = distSq(worldPos, pt.position);
      if (dSq <= bestSq) {
        bestSq = dSq;
        best = pt;
      }
    }
    return best;
  }

  /**
   * Advances climbing physics for one frame.
   * @param {number} dt Delta time in seconds
   * @param {{ left: { worldPos: {x,y,z}, triggerValue: number }, right: { worldPos: {x,y,z}, triggerValue: number } }} handsInput
   * @param {{ x: number, y: number, z: number }} rigPosition Mutated/returned rig position
   * @returns {{ events: Array<{ type: string, side: string, pointId?: string }>, rigPosition: {x,y,z}, activeHand: string|null, isGrounded: boolean }}
   */
  update(dt, handsInput, rigPosition) {
    const clampedDt = Math.min(Math.max(dt, 0), 0.05);
    const events = [];
    const nextRig = cloneVec(rigPosition);

    // 1. Update hover, trigger press/release, and stretch-break per hand
    for (const side of ['left', 'right']) {
      const state = this.hands[side];
      const input = handsInput[side];
      if (!input) continue;

      state.triggerValue = input.triggerValue;

      // Re-arm when trigger is released below release threshold
      if (input.triggerValue < this.triggerReleaseThreshold) {
        state.armed = true;
        if (state.grabbedPointId) {
          const releasedId = state.grabbedPointId;
          this._releaseHand(side);
          events.push({ type: 'release', side, pointId: releasedId });
        }
      }

      // If still grabbing a non-active hand and the rig moved too far away, detach naturally
      if (state.grabbedPointId && this.activeHand !== side) {
        const pt = this.pointMap.get(state.grabbedPointId);
        if (pt && Math.sqrt(distSq(input.worldPos, pt.position)) > this.maxStretchDistance) {
          const releasedId = state.grabbedPointId;
          this._releaseHand(side);
          events.push({ type: 'stretch_release', side, pointId: releasedId });
        }
      }

      // Hover detection when not holding a point
      if (!state.grabbedPointId) {
        const prevHover = state.hoveredPointId;
        const nearest = this.findNearestPoint(input.worldPos);
        state.hoveredPointId = nearest ? nearest.id : null;

        if (state.hoveredPointId && state.hoveredPointId !== prevHover) {
          events.push({ type: 'hover_enter', side, pointId: state.hoveredPointId });
        }

        // Trigger grab inside 3D grab point sphere
        if (state.armed && input.triggerValue >= this.triggerGrabThreshold && nearest) {
          state.armed = false;
          state.grabbedPointId = nearest.id;
          state.grabAnchorWorld = cloneVec(input.worldPos);
          this.activeHand = side;
          this.velocityY = 0;
          this.isGrounded = false;
          this.lastGrabbedPointId = nearest.id;
          events.push({ type: 'grab', side, pointId: nearest.id });
        }
      }
    }

    // 2. If active hand released while the other hand is still holding, hand off seamlessly
    if (this.activeHand && !this.hands[this.activeHand].grabbedPointId) {
      const otherSide = this.activeHand === 'left' ? 'right' : 'left';
      if (this.hands[otherSide].grabbedPointId && handsInput[otherSide]) {
        this.activeHand = otherSide;
        this.hands[otherSide].grabAnchorWorld = cloneVec(handsInput[otherSide].worldPos);
        events.push({
          type: 'handoff',
          side: otherSide,
          pointId: this.hands[otherSide].grabbedPointId,
        });
      } else {
        this.activeHand = null;
      }
    }

    // 3. Apply pull-based climbing locomotion or gravity
    if (this.activeHand) {
      const activeState = this.hands[this.activeHand];
      const activeInput = handsInput[this.activeHand];

      if (activeState.grabAnchorWorld && activeInput) {
        const pullDx = activeInput.worldPos.x - activeState.grabAnchorWorld.x;
        const pullDy = activeInput.worldPos.y - activeState.grabAnchorWorld.y;
        const pullDz = activeInput.worldPos.z - activeState.grabAnchorWorld.z;

        nextRig.x -= pullDx;
        nextRig.y -= pullDy;
        nextRig.z -= pullDz;

        // Keep officer within training bay bounds and above stair treads
        nextRig.x = Math.max(-2.6, Math.min(2.6, nextRig.x));
        nextRig.z = Math.max(-6.2, Math.min(3.5, nextRig.z));

        const floorY = getSupportFloorY(nextRig.x, nextRig.z, nextRig.y, this.belayAssist);
        if (nextRig.y < floorY) {
          nextRig.y = floorY;
        }
      }
      this.velocityY = 0;
      this.isGrounded = false;
    } else {
      // No hand holding: apply gravity onto stair treads or ground pad
      const floorY = getSupportFloorY(nextRig.x, nextRig.z, nextRig.y, this.belayAssist);

      if (nextRig.y > floorY + 0.002) {
        if (this.belayAssist && floorY > 0 && nextRig.y - floorY < 0.65) {
          // Tactical stair-catch belay: feet settle crisply onto the stair tread beneath
          this.velocityY = Math.max(this.velocityY - this.gravity * clampedDt, -2.4);
        } else {
          this.velocityY -= this.gravity * clampedDt;
        }
        nextRig.y += this.velocityY * clampedDt;

        if (nextRig.y <= floorY) {
          nextRig.y = floorY;
          if (this.velocityY < -1.8) {
            events.push({ type: 'land', side: 'both' });
          }
          this.velocityY = 0;
          this.isGrounded = true;
        }
      } else {
        nextRig.y = floorY;
        this.velocityY = 0;
        this.isGrounded = true;
      }
    }

    return {
      rigPosition: nextRig,
      events,
      activeHand: this.activeHand,
      isGrounded: this.isGrounded,
    };
  }

  _releaseHand(side) {
    this.hands[side].grabbedPointId = null;
    this.hands[side].grabAnchorWorld = null;
    if (this.activeHand === side) {
      const otherSide = side === 'left' ? 'right' : 'left';
      if (this.hands[otherSide].grabbedPointId) {
        // Hand off on next step or immediately mark pending; handled cleanly in update step 2
      } else {
        this.activeHand = null;
      }
    }
  }
}
