import { isOnTopPlatform, STAIR_CONFIG, TOP_Y } from '../scene/stairConfig.js';

export const DRILL_STATE = {
  READY: 'READY',
  CLIMBING: 'CLIMBING',
  COMPLETED: 'COMPLETED',
};

export class DrillManager {
  constructor(grabPoints) {
    this.grabPoints = grabPoints;
    this.pointMap = new Map(grabPoints.map((p) => [p.id, p]));
    this.reset();
  }

  reset() {
    this.state = DRILL_STATE.READY;
    this.elapsedTime = 0;
    this.grabCount = 0;
    this.alternatingCount = 0;
    this.lastHandSide = null;
    this.slipCount = 0;
    this.visitedPoints = new Set();
    this.highestIndex = -1;
    this.highestElevation = 0;
    this.grade = null;
    this.lastEvents = [];
    this.activeLane = 'lane1';
  }

  /**
   * Updates drill state from ClimbSystem frame output and rig position.
   */
  update(dt, rigPosition, climbResult, breachButtonPressed = false) {
    const events = climbResult?.events ?? [];
    this.lastEvents = events;

    if (this.state === DRILL_STATE.COMPLETED) {
      return this.getSnapshot(rigPosition);
    }

    // Track highest elevation reached
    if (rigPosition.y > this.highestElevation) {
      this.highestElevation = rigPosition.y;
    }

    for (const ev of events) {
      if (ev.type === 'grab') {
        if (this.state === DRILL_STATE.READY) {
          this.state = DRILL_STATE.CLIMBING;
        }
        this.grabCount += 1;
        this.visitedPoints.add(ev.pointId);

        const pt = this.pointMap.get(ev.pointId);
        if (pt) {
          if (pt.index > this.highestIndex) {
            this.highestIndex = pt.index;
          }
          if (pt.rail === 'R') this.activeLane = 'lane2';
          if (pt.rail === 'L') this.activeLane = 'lane1';
        }

        if (this.lastHandSide && this.lastHandSide !== ev.side) {
          this.alternatingCount += 1;
        }
        this.lastHandSide = ev.side;
      } else if (ev.type === 'land') {
        if (this.state === DRILL_STATE.CLIMBING) {
          this.slipCount += 1;
        }
      }
    }

    if (this.state === DRILL_STATE.CLIMBING) {
      this.elapsedTime += dt;

      const reachedTop =
        breachButtonPressed ||
        (isOnTopPlatform(rigPosition.x, rigPosition.y, rigPosition.z) &&
          !climbResult.activeHand &&
          climbResult.isGrounded);

      if (reachedTop) {
        this.state = DRILL_STATE.COMPLETED;
        this.grade = this._computeGrade();
      }
    }

    return this.getSnapshot(rigPosition);
  }

  _computeGrade() {
    // Reward fast, alternating hand-over-hand ascent with zero hard drops
    const alternatingRatio =
      this.grabCount > 1 ? this.alternatingCount / (this.grabCount - 1) : 1;

    if (this.elapsedTime <= 16 && this.slipCount === 0 && alternatingRatio >= 0.7) {
      return 'S';
    }
    if (this.elapsedTime <= 22 && this.slipCount <= 1 && alternatingRatio >= 0.5) {
      return 'A';
    }
    if (this.elapsedTime <= 34 && this.slipCount <= 2) {
      return 'B';
    }
    return 'C';
  }

  getRecommendedNextPoints(activeHandSide) {
    const nextIdx = Math.min(this.highestIndex + 1, 10);
    const laneRails = this.activeLane === 'lane2' ? ['C', 'R'] : ['L', 'C'];
    const preferredRail =
      activeHandSide === 'left'
        ? laneRails[1]
        : activeHandSide === 'right'
          ? laneRails[0]
          : null;

    return this.grabPoints
      .filter(
        (p) =>
          p.index === nextIdx &&
          laneRails.includes(p.rail) &&
          (!preferredRail || p.rail === preferredRail)
      )
      .map((p) => p.id);
  }

  getSnapshot(rigPosition = { x: 0, y: 0, z: STAIR_CONFIG.spawnPosition.z }) {
    const progress = Math.max(0, Math.min(1, rigPosition.y / TOP_Y));
    return {
      state: this.state,
      elapsedTime: this.elapsedTime,
      elevation: rigPosition.y,
      targetElevation: TOP_Y,
      progress,
      grabCount: this.grabCount,
      alternatingCount: this.alternatingCount,
      slipCount: this.slipCount,
      visitedCount: this.visitedPoints.size,
      grade: this.grade,
    };
  }
}
