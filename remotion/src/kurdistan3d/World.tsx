import React, { useMemo } from "react";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import { DepthEnvironment } from "./DepthEnvironment";
import { ClothFlag } from "./ClothFlag";
import { Atmosphere } from "./Atmosphere";
import {
  CameraRig,
  plateVisibility,
  sampleCameraPath,
} from "./CameraRig";

const SCENE_Z = [0, -28, -56, -84, -112, -140, -168, -196] as const;

const SCENES = [
  { src: "kurdistan/01-store.jpg", z: SCENE_Z[0], bulge: 2.1 },
  { src: "kurdistan/02-slemani.png", z: SCENE_Z[1], bulge: 1.7 },
  { src: "kurdistan/03-erbil.jpg", z: SCENE_Z[2], bulge: 1.9 },
  { src: "kurdistan/04-duhok.jpg", z: SCENE_Z[3], bulge: 2.0 },
  { src: "kurdistan/05-halabja.webp", z: SCENE_Z[4], bulge: 1.6 },
  { src: "kurdistan/06-kirkuk.jpg", z: SCENE_Z[5], bulge: 1.8 },
  { src: "kurdistan/07-map.webp", z: SCENE_Z[6], bulge: 1.4 },
] as const;

/**
 * Continuous 3D journey: camera flies through depth-projected environments
 * that morph via proximity-based visibility + light tunnels — never hard cuts.
 */
export const World: React.FC = () => {
  const frame = useCurrentFrame();

  const waypoints = useMemo(() => {
    const wp: {
      frame: number;
      position: [number, number, number];
      lookAt: [number, number, number];
      fov: number;
    }[] = [
      {
        frame: 0,
        position: [0, 0.2, 14],
        lookAt: [0, 0.1, SCENE_Z[0]],
        fov: 48,
      },
      {
        frame: 110,
        position: [0.4, 0.5, SCENE_Z[0] - 10],
        lookAt: [0, 0.2, SCENE_Z[1]],
        fov: 50,
      },
      {
        frame: 180,
        position: [-1.2, 2.2, SCENE_Z[1] - 6],
        lookAt: [0.5, 0.3, SCENE_Z[1] - 18],
        fov: 52,
      },
      {
        frame: 250,
        position: [0.8, 1.4, SCENE_Z[2] + 8],
        lookAt: [0, 0.4, SCENE_Z[2] - 6],
        fov: 49,
      },
      {
        frame: 340,
        position: [-1.5, 2.6, SCENE_Z[3] + 6],
        lookAt: [0.3, 0.6, SCENE_Z[3] - 8],
        fov: 54,
      },
      {
        frame: 430,
        position: [0.2, 1.0, SCENE_Z[4] + 7],
        lookAt: [0, 0.2, SCENE_Z[4] - 5],
        fov: 47,
      },
      {
        frame: 520,
        position: [1.0, 1.3, SCENE_Z[5] + 7],
        lookAt: [-0.2, 0.3, SCENE_Z[5] - 6],
        fov: 50,
      },
      {
        frame: 600,
        position: [0, 4.5, SCENE_Z[6] + 12],
        lookAt: [0, 0, SCENE_Z[6] - 2],
        fov: 46,
      },
      {
        frame: 660,
        position: [0, 2.0, SCENE_Z[6] - 8],
        lookAt: [0, 1.0, SCENE_Z[7]],
        fov: 48,
      },
      {
        frame: 749,
        position: [-1.5, 1.6, SCENE_Z[7] + 11],
        lookAt: [0.5, 1.4, SCENE_Z[7]],
        fov: 42,
      },
    ];
    return wp;
  }, []);

  const cam = sampleCameraPath(frame, waypoints);
  const cameraZ = cam.position.z;

  return (
    <>
      <CameraRig sample={cam} />
      <Atmosphere frame={frame} cameraZ={cameraZ} />

      <fog attach="fog" args={["#1a1208", 12, 55]} />
      <color attach="background" args={["#140e08"]} />

      {SCENES.map((scene, index) => {
        const visibility = plateVisibility(cameraZ, scene.z, 30);
        const yaw = Math.sin(index * 1.3) * 0.04;
        return (
          <DepthEnvironment
            key={scene.src}
            src={scene.src}
            position={[Math.sin(index) * 0.3, 0, scene.z]}
            bulge={scene.bulge}
            frame={frame}
            visibility={visibility}
            rotation={[0, yaw, 0]}
          />
        );
      })}

      {/* Light portal tunnels between plates */}
      {SCENE_Z.slice(0, -1).map((z, i) => {
        const portalZ = z - 14;
        const v = plateVisibility(cameraZ, portalZ, 18);
        if (v < 0.02) return null;
        return (
          <mesh key={`portal-${i}`} position={[0, 0, portalZ]} rotation={[0, 0, frame * 0.01]}>
            <torusGeometry args={[4.2, 0.35, 16, 48]} />
            <meshBasicMaterial
              color="#ffc878"
              transparent
              opacity={v * 0.45}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
        );
      })}

      <ClothFlag
        src="kurdistan/08-flag.png"
        position={[0.8, 0.4, SCENE_Z[7]]}
        frame={frame}
        visibility={plateVisibility(cameraZ, SCENE_Z[7], 36)}
      />
    </>
  );
};
