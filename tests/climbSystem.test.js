import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createGrabPointsData,
  getSupportFloorY,
  STAIR_CONFIG,
  TOP_Y,
} from '../src/scene/stairConfig.js';
import { ClimbSystem } from '../src/climbing/ClimbSystem.js';
import { DrillManager, DRILL_STATE } from '../src/drill/DrillManager.js';

test('stairConfig defines a 2-person-wide vertically straight stair with at least 15 steps', () => {
  assert.ok(STAIR_CONFIG.stepCount >= 15);
  assert.equal(STAIR_CONFIG.stepCount, 16);
  assert.ok(STAIR_CONFIG.stairWidth >= 1.8);
  assert.equal(TOP_Y, 4.48);
});

test('createGrabPointsData generates 33 grab points across 3 vertical rails (2 climbing lanes)', () => {
  const points = createGrabPointsData();
  assert.equal(points.length, 33);
  const left = points.filter((p) => p.rail === 'L');
  const center = points.filter((p) => p.rail === 'C');
  const right = points.filter((p) => p.rail === 'R');
  assert.equal(left.length, 11);
  assert.equal(center.length, 11);
  assert.equal(right.length, 11);
  for (let i = 1; i < 10; i++) {
    assert.equal(left[i].position.z, left[0].position.z);
    assert.ok(left[i].position.y > left[i - 1].position.y);
  }
});

test('getSupportFloorY supports vertical stair treads with belay and prevents popping under platform', () => {
  assert.equal(getSupportFloorY(0, 1.8, 0, true), 0);

  // Mid-climb in front of vertical stair supports on nearest step below rigY
  const midStepY = getSupportFloorY(0, STAIR_CONFIG.zStart + 0.35, 1.5, true);
  assert.ok(Math.abs(midStepY - 5 * STAIR_CONFIG.stepHeight) < 1e-6);

  // Without belay, vertical stair does not auto-catch mid-air
  assert.equal(getSupportFloorY(0, STAIR_CONFIG.zStart + 0.35, 1.5, false), 0);

  // Standing underneath top platform stays at y = 0; atop platform returns TOP_Y
  assert.equal(getSupportFloorY(0, -1.0, 0, true), 0);
  assert.equal(getSupportFloorY(0, -1.0, TOP_Y, true), TOP_Y);
});

test('ClimbSystem locks onto 3D grab point on trigger pull and lifts rig straight up on downward pull', () => {
  const points = createGrabPointsData();
  const climb = new ClimbSystem(points);
  const firstLeft = points.find((p) => p.id === 'L-1');

  const rig = { x: 0, y: 0, z: 0.9 };

  const res1 = climb.update(
    0.016,
    {
      left: { worldPos: { ...firstLeft.position }, triggerValue: 0.9 },
      right: { worldPos: { x: 0.35, y: 1.2, z: 0.6 }, triggerValue: 0 },
    },
    rig
  );

  assert.equal(climb.activeHand, 'left');
  assert.equal(climb.hands.left.grabbedPointId, 'L-1');
  assert.ok(res1.events.some((e) => e.type === 'grab' && e.pointId === 'L-1'));

  const pulledWorldPos = {
    x: firstLeft.position.x,
    y: firstLeft.position.y - 0.42,
    z: firstLeft.position.z,
  };
  const res2 = climb.update(
    0.016,
    {
      left: { worldPos: pulledWorldPos, triggerValue: 0.9 },
      right: { worldPos: { x: 0.35, y: 1.2, z: 0.6 }, triggerValue: 0 },
    },
    res1.rigPosition
  );

  assert.ok(Math.abs(res2.rigPosition.y - 0.42) < 1e-6);
  assert.ok(Math.abs(res2.rigPosition.z - 0.9) < 1e-6);
});

test('ClimbSystem supports seamless two-hand handoff without snapping', () => {
  const points = createGrabPointsData();
  const climb = new ClimbSystem(points);
  const l1 = points.find((p) => p.id === 'L-1');
  const r2 = points.find((p) => p.id === 'R-2');

  const rig = { x: 0, y: 0.3, z: 0.9 };

  let res = climb.update(
    0.016,
    {
      left: { worldPos: { ...l1.position }, triggerValue: 0.85 },
      right: { worldPos: { x: 0.4, y: 1.2, z: 0.5 }, triggerValue: 0 },
    },
    rig
  );
  assert.equal(climb.activeHand, 'left');

  res = climb.update(
    0.016,
    {
      left: { worldPos: { ...l1.position }, triggerValue: 0.85 },
      right: { worldPos: { ...r2.position }, triggerValue: 0.85 },
    },
    res.rigPosition
  );
  assert.equal(climb.activeHand, 'right');

  res = climb.update(
    0.016,
    {
      left: { worldPos: { ...l1.position }, triggerValue: 0.85 },
      right: { worldPos: { ...r2.position }, triggerValue: 0.1 },
    },
    res.rigPosition
  );
  assert.equal(climb.activeHand, 'left');
  assert.ok(res.events.some((e) => e.type === 'handoff' && e.side === 'left'));
});

test('DrillManager tracks READY -> CLIMBING -> COMPLETED at 4.48m top platform', () => {
  const points = createGrabPointsData();
  const drill = new DrillManager(points);

  assert.equal(drill.state, DRILL_STATE.READY);

  drill.update(
    0.5,
    { x: 0, y: 0.5, z: 0.8 },
    {
      events: [{ type: 'grab', side: 'left', pointId: 'L-1' }],
      activeHand: 'left',
      isGrounded: false,
    }
  );
  assert.equal(drill.state, DRILL_STATE.CLIMBING);

  drill.update(
    1.5,
    { x: 0, y: 1.4, z: 0.8 },
    {
      events: [{ type: 'grab', side: 'right', pointId: 'R-2' }],
      activeHand: 'right',
      isGrounded: false,
    }
  );
  assert.equal(drill.alternatingCount, 1);

  const snap = drill.update(
    2.0,
    { x: 0, y: TOP_Y, z: -0.9 },
    {
      events: [{ type: 'release', side: 'right', pointId: 'R-TOP' }],
      activeHand: null,
      isGrounded: true,
    }
  );
  assert.equal(snap.state, DRILL_STATE.COMPLETED);
  assert.equal(snap.grade, 'S');
});
