import React, { useMemo } from "react";
import * as THREE from "three";
import { useImageTexture } from "./useImageTexture";

type ClothFlagProps = {
  src: string;
  position: [number, number, number];
  frame: number;
  visibility: number;
};

/**
 * Subdivided flag cloth with sine-wave fabric physics (vertex displacement).
 */
export const ClothFlag: React.FC<ClothFlagProps> = ({
  src,
  position,
  frame,
  visibility,
}) => {
  const texture = useImageTexture(src);

  const geometry = useMemo(() => {
    return new THREE.PlaneGeometry(14, 9, 80, 50);
  }, []);

  // Rebuild displaced positions each frame from a base copy
  const displaced = useMemo(() => {
    return new THREE.PlaneGeometry(14, 9, 80, 50);
  }, []);

  if (!texture || visibility < 0.01) {
    return null;
  }

  const base = geometry.attributes.position;
  const pos = displaced.attributes.position;
  const t = frame * 0.09;

  for (let i = 0; i < pos.count; i++) {
    const x = base.getX(i);
    const y = base.getY(i);
    // Pin left edge (flagpole side), wave increases toward free edge
    const along = (x + 7) / 14; // 0 at pole → 1 at free edge
    const wave =
      Math.sin(x * 1.35 - t * 2.2) * 0.55 * along +
      Math.sin(y * 2.1 + t * 1.4) * 0.18 * along +
      Math.sin(x * 0.6 + y * 0.9 - t) * 0.22 * along;
    pos.setXYZ(i, x, y, wave);
  }
  pos.needsUpdate = true;
  displaced.computeVertexNormals();

  return (
    <group position={position} visible={visibility > 0.01}>
      {/* Flagpole */}
      <mesh position={[-7.15, -0.5, 0]}>
        <cylinderGeometry args={[0.08, 0.1, 12, 16]} />
        <meshStandardMaterial
          color="#c9d0d8"
          metalness={0.85}
          roughness={0.25}
        />
      </mesh>

      <mesh
        geometry={displaced}
        position={[0, 1.2, 0]}
        scale={[1, 1, 1]}
      >
        <meshPhysicalMaterial
          map={texture}
          side={THREE.DoubleSide}
          roughness={0.45}
          metalness={0.05}
          sheen={0.6}
          sheenColor={new THREE.Color("#ffe0a0")}
          transparent
          opacity={Math.min(1, visibility * 1.2)}
          emissive={new THREE.Color("#ffb060")}
          emissiveIntensity={0.15 * visibility}
        />
      </mesh>

      {/* Warm backlight bloom card */}
      <mesh position={[1, 1.2, -0.8]}>
        <planeGeometry args={[16, 11]} />
        <meshBasicMaterial
          color="#ffc878"
          transparent
          opacity={0.12 * visibility}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
};
