/** Smoothstep ease for cinematic acceleration. */
export function smoothstep(t: number): number {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export type Waypoint = {
  frame: number;
  /** Virtual camera Z (world units). */
  z: number;
  x: number;
  y: number;
  rotY: number;
  rotX: number;
  scale: number;
};

export function sampleJourney(
  frame: number,
  waypoints: Waypoint[],
): Omit<Waypoint, "frame"> {
  if (frame <= waypoints[0].frame) {
    const { frame: _f, ...rest } = waypoints[0];
    return rest;
  }
  const last = waypoints[waypoints.length - 1];
  if (frame >= last.frame) {
    const { frame: _f, ...rest } = last;
    return rest;
  }
  let i = 0;
  while (i < waypoints.length - 1 && frame > waypoints[i + 1].frame) i++;
  const a = waypoints[i];
  const b = waypoints[i + 1];
  const t = smoothstep((frame - a.frame) / Math.max(1, b.frame - a.frame));
  return {
    z: lerp(a.z, b.z, t),
    x: lerp(a.x, b.x, t),
    y: lerp(a.y, b.y, t),
    rotY: lerp(a.rotY, b.rotY, t),
    rotX: lerp(a.rotX, b.rotX, t),
    scale: lerp(a.scale, b.scale, t),
  };
}

/** Soft morph weight for a plate at worldZ given camera z. */
export function morphWeight(camZ: number, plateZ: number, falloff = 900): number {
  const d = Math.abs(camZ - plateZ);
  return Math.min(1, Math.max(0, 1 - d / falloff) ** 1.35);
}
