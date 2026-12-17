import React, { useMemo } from "react";
import * as THREE from "three";
import { useImageTexture } from "./useImageTexture";

type DepthEnvironmentProps = {
  src: string;
  position: [number, number, number];
  /** How strongly the mesh bows into depth. */
  bulge?: number;
  /** Local time for subtle breathing displacement. */
  frame: number;
  /** 0–1 visibility / morph weight from camera proximity. */
  visibility: number;
  /** Slight yaw/pitch for variety. */
  rotation?: [number, number, number];
  width?: number;
  height?: number;
};

/**
 * Image projected onto a subdivided plane with dome displacement —
 * reads as a depth-reconstructed environment plate.
 */
export const DepthEnvironment: React.FC<DepthEnvironmentProps> = ({
  src,
  position,
  bulge = 1.8,
  frame,
  visibility,
  rotation = [0, 0, 0],
  width = 22,
  height = 12.4,
}) => {
  const texture = useImageTexture(src);

  const geometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(width, height, 96, 54);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const nx = x / (width * 0.5);
      const ny = y / (height * 0.5);
      const dome = (1 - (nx * nx * 0.55 + ny * ny * 0.75)) * bulge;
      const ripple =
        Math.sin(nx * 4.2) * 0.08 + Math.cos(ny * 3.1) * 0.06;
      pos.setZ(i, Math.max(0, dome) + ripple);
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
    return geo;
  }, [width, height, bulge]);

  if (!texture || visibility < 0.01) {
    return null;
  }

  const breath = 1 + Math.sin(frame * 0.035) * 0.008;
  const emissiveBoost = 0.08 + visibility * 0.12;

  return (
    <group position={position} rotation={rotation} scale={[breath, breath, 1]}>
      {/* Soft depth plate behind for parallax layers */}
      <mesh position={[0, 0, -1.6]} scale={[1.08, 1.08, 1]}>
        <planeGeometry args={[width, height, 1, 1]} />
        <meshBasicMaterial
          map={texture}
          transparent
          opacity={visibility * 0.35}
          color="#ffd9a0"
          depthWrite={false}
        />
      </mesh>

      <mesh geometry={geometry}>
        <meshStandardMaterial
          map={texture}
          transparent
          opacity={Math.min(1, visibility * 1.15)}
          roughness={0.72}
          metalness={0.08}
          emissive={new THREE.Color("#ffb45a")}
          emissiveIntensity={emissiveBoost}
          side={THREE.DoubleSide}
          envMapIntensity={0.6}
        />
      </mesh>

      {/* Warm glass-like rim reflection strip */}
      <mesh position={[0, 0, 0.15]}>
        <planeGeometry args={[width * 0.98, height * 0.98]} />
        <meshPhysicalMaterial
          transparent
          opacity={0.06 * visibility}
          roughness={0.15}
          metalness={0.2}
          transmission={0.4}
          thickness={0.4}
          color="#ffe6b8"
          depthWrite={false}
        />
      </mesh>
    </group>
  );
};
