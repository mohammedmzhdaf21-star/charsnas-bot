import React, { useEffect } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";

export type CameraSample = {
  position: THREE.Vector3;
  lookAt: THREE.Vector3;
  fov: number;
};

type CameraRigProps = {
  sample: CameraSample;
};

/**
 * Applies Remotion-driven camera state each frame (no useFrame).
 */
export const CameraRig: React.FC<CameraRigProps> = ({ sample }) => {
  const { camera } = useThree();

  useEffect(() => {
    // Ensure perspective camera
    if (!(camera instanceof THREE.PerspectiveCamera)) {
      return;
    }
  }, [camera]);

  if (camera instanceof THREE.PerspectiveCamera) {
    camera.position.copy(sample.position);
    camera.lookAt(sample.lookAt);
    camera.fov = sample.fov;
    camera.near = 0.1;
    camera.far = 400;
    camera.updateProjectionMatrix();
  }

  return null;
};

/** Smoothstep for cinematic ease-in/out. */
export function smoothstep(t: number): number {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
}

/** Interpolate along keyframed waypoints with smoothstep segments. */
export function sampleCameraPath(
  frame: number,
  waypoints: { frame: number; position: [number, number, number]; lookAt: [number, number, number]; fov: number }[],
): CameraSample {
  if (frame <= waypoints[0].frame) {
    const w = waypoints[0];
    return {
      position: new THREE.Vector3(...w.position),
      lookAt: new THREE.Vector3(...w.lookAt),
      fov: w.fov,
    };
  }
  const last = waypoints[waypoints.length - 1];
  if (frame >= last.frame) {
    return {
      position: new THREE.Vector3(...last.position),
      lookAt: new THREE.Vector3(...last.lookAt),
      fov: last.fov,
    };
  }

  let i = 0;
  while (i < waypoints.length - 1 && frame > waypoints[i + 1].frame) {
    i++;
  }
  const a = waypoints[i];
  const b = waypoints[i + 1];
  const t = smoothstep((frame - a.frame) / Math.max(1, b.frame - a.frame));

  const position = new THREE.Vector3(...a.position).lerp(
    new THREE.Vector3(...b.position),
    t,
  );
  const lookAt = new THREE.Vector3(...a.lookAt).lerp(
    new THREE.Vector3(...b.lookAt),
    t,
  );
  const fov = a.fov + (b.fov - a.fov) * t;

  return { position, lookAt, fov };
}

/** Visibility of a plate at worldZ given camera Z — soft distance falloff for morphing. */
export function plateVisibility(cameraZ: number, plateZ: number, width = 26): number {
  const d = Math.abs(cameraZ - plateZ);
  // Visible when approaching / passing through
  const near = smoothstep(1 - d / width);
  // Prefer looking forward: boost when plate is ahead of camera
  const ahead = plateZ < cameraZ ? 1 : 0.65;
  return Math.min(1, near * ahead * 1.15);
}
