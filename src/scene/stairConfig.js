export const STAIR_CONFIG = {
  stepCount: 16, // Vertically straight standing stair (>= 15 steps)
  stepHeight: 0.28, // 16 * 0.28 = 4.48m total climb
  treadDepth: 0.16,
  stairWidth: 1.92, // Wide enough for 2 people side-by-side (two ~0.96m climbing lanes)
  zStart: 0.5,
  platformDepth: 2.6,
  platformWidth: 3.0,
  railOffsetX: 0.96, // Outer left/right vertical rails; center divider rail sits at x = 0
  railGrabZOffset: 0.06,
  grabRadius: 0.25,
  spawnPosition: { x: -0.48, y: 0, z: 1.9 }, // Lane 1 (left lane of the 2-person stair)
};

export const TOP_Y = Number((STAIR_CONFIG.stepCount * STAIR_CONFIG.stepHeight).toFixed(2)); // 4.48m
export const Z_PLATFORM_START = STAIR_CONFIG.zStart - 0.08; // 0.42m
export const Z_PLATFORM_END = Z_PLATFORM_START - STAIR_CONFIG.platformDepth; // -2.18m

/**
 * Generates deterministic 3D grab points straight up the 3 vertical rails
 * (left outer, center divider, right outer) so either lane on the 2-person stair
 * has shoulder-width grab points, plus top breach platform pull-in bars.
 */
export function createGrabPointsData() {
  const points = [];
  const { zStart, railOffsetX, railGrabZOffset } = STAIR_CONFIG;

  const verticalCount = 10;
  const startGrabY = 0.95;
  const endGrabY = TOP_Y + 0.34;
  const stepY = (endGrabY - startGrabY) / (verticalCount - 1);

  const rails = [
    { prefix: 'L', laneSide: 'left', x: -railOffsetX },
    { prefix: 'C', laneSide: 'center', x: 0 },
    { prefix: 'R', laneSide: 'right', x: railOffsetX },
  ];

  for (let idx = 0; idx < verticalCount; idx++) {
    const y = Number((startGrabY + idx * stepY).toFixed(3));
    const z = zStart + railGrabZOffset;

    for (const rail of rails) {
      points.push({
        id: `${rail.prefix}-${idx + 1}`,
        side: rail.laneSide,
        rail: rail.prefix,
        index: idx,
        position: { x: rail.x, y, z },
        pitch: Math.PI / 2,
        isTopPlatform: false,
      });
    }
  }

  // Top landing pull-in bars on the breach platform
  const topGrabZ = Z_PLATFORM_START - 0.42;
  const topGrabY = TOP_Y + 0.92;

  for (const rail of rails) {
    points.push({
      id: `${rail.prefix}-TOP`,
      side: rail.laneSide,
      rail: rail.prefix,
      index: verticalCount,
      position: { x: rail.x, y: topGrabY, z: topGrabZ },
      pitch: 0,
      isTopPlatform: true,
    });
  }

  return points;
}

/**
 * Computes the supporting floor elevation (meters) beneath (x, z).
 */
export function getSupportFloorY(x, z, currentRigY = 0, belayOnStair = true) {
  const { stepCount, stepHeight, stairWidth, zStart, platformWidth } = STAIR_CONFIG;

  // On the top breach platform
  if (
    Math.abs(x) <= platformWidth * 0.5 + 0.05 &&
    z <= Z_PLATFORM_START + 0.02 &&
    z >= Z_PLATFORM_END - 0.05
  ) {
    if (currentRigY >= TOP_Y - 0.85) {
      return TOP_Y;
    }
    return 0;
  }

  // Standing in front of the 2-person vertical stair face
  if (
    belayOnStair &&
    Math.abs(x) <= stairWidth * 0.5 + 0.16 &&
    z > Z_PLATFORM_START &&
    z <= zStart + 0.72 &&
    currentRigY >= stepHeight - 0.05
  ) {
    const stepIndex = Math.min(
      stepCount,
      Math.max(1, Math.floor((currentRigY + 0.06) / stepHeight))
    );
    return Number((stepIndex * stepHeight).toFixed(3));
  }

  return 0;
}

/**
 * Checks whether the trainee is standing securely on the top breach platform.
 */
export function isOnTopPlatform(x, y, z) {
  return (
    Math.abs(x) <= STAIR_CONFIG.platformWidth * 0.5 &&
    z <= Z_PLATFORM_START - 0.18 &&
    z >= Z_PLATFORM_END &&
    y >= TOP_Y - 0.25
  );
}
