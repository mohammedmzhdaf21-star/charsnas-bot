import React, { useMemo } from "react";
import * as THREE from "three";

type AtmosphereProps = {
  frame: number;
  cameraZ: number;
};

/**
 * Golden volumetric lights, god-ray cones, and drifting micro-particles.
 */
export const Atmosphere: React.FC<AtmosphereProps> = ({ frame, cameraZ }) => {
  const particles = useMemo(() => {
    const count = 800;
    const positions = new Float32Array(count * 3);
    const phases = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 40;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 22;
      positions[i * 3 + 2] = -Math.random() * 220;
      phases[i] = Math.random() * Math.PI * 2;
    }
    return { positions, phases, count };
  }, []);

  const livePositions = useMemo(
    () => new Float32Array(particles.positions.length),
    [particles.positions.length],
  );

  for (let i = 0; i < particles.count; i++) {
    const phase = particles.phases[i];
    const baseX = particles.positions[i * 3];
    const baseY = particles.positions[i * 3 + 1];
    const baseZ = particles.positions[i * 3 + 2];
    livePositions[i * 3] = baseX + Math.sin(frame * 0.02 + phase) * 0.35;
    livePositions[i * 3 + 1] = baseY + Math.cos(frame * 0.015 + phase) * 0.25;
    const rel = ((baseZ - cameraZ) % 220 + 220) % 220;
    livePositions[i * 3 + 2] = cameraZ - rel;
  }

  const rayIntensity = 0.55 + 0.2 * Math.sin(frame * 0.04);

  return (
    <group>
      <ambientLight intensity={0.38} color="#ffeccf" />
      <directionalLight
        position={[8, 12, 6]}
        intensity={1.35}
        color="#ffc878"
      />
      <directionalLight
        position={[-6, 4, -10]}
        intensity={0.45}
        color="#ff8f4a"
      />
      <pointLight
        position={[0, 3, cameraZ - 4]}
        intensity={1.8}
        distance={28}
        decay={2}
        color="#ffd089"
      />
      <pointLight
        position={[3, 8, cameraZ - 12]}
        intensity={1.4 * rayIntensity}
        distance={40}
        decay={2}
        color="#ffcc77"
      />

      {[0, 1, 2, 3, 4, 5, 6].map((i) => {
        const z = -i * 28 - 8;
        const opacity =
          Math.max(0, 1 - Math.abs(cameraZ - (z + 6)) / 35) * 0.18;
        if (opacity < 0.01) return null;
        return (
          <mesh
            key={i}
            position={[Math.sin(i * 1.7) * 2, 4.5, z]}
            rotation={[0.55, 0, Math.sin(i) * 0.2]}
          >
            <coneGeometry args={[3.2, 16, 24, 1, true]} />
            <meshBasicMaterial
              color="#ffd59a"
              transparent
              opacity={opacity}
              side={THREE.DoubleSide}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        );
      })}

      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
        const z = -i * 28 - 12;
        const opacity =
          Math.max(0, 1 - Math.abs(cameraZ - z) / 28) * 0.2;
        if (opacity < 0.01) return null;
        return (
          <mesh key={`mist-${i}`} position={[0, 0, z]}>
            <planeGeometry args={[30, 16]} />
            <meshBasicMaterial
              color="#ffc990"
              transparent
              opacity={opacity}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        );
      })}

      <points>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={particles.count}
            array={livePositions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.09}
          color="#ffe2a8"
          transparent
          opacity={0.65}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          sizeAttenuation
        />
      </points>
    </group>
  );
};
