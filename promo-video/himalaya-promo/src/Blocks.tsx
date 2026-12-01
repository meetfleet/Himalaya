import React, { useMemo } from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { Easing, interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";
import { C, clamp } from "./theme";

// Dark matte blocks lit from the gaps by soft red lights, with a slow
// camera drift across the whole video.

const CELL = 1.25;

type Box = { x: number; z: number; w: number; d: number; h: number };
type Light = { x: number; z: number; color: string; power: number; phase: number };

const build = () => {
  const boxes: Box[] = [];
  const lights: Light[] = [];
  // brand-orange family (logo mark #ED652C)
  const glows = ["#ED652C", "#e2521c", "#f27b3a", "#d8461a"];
  for (let i = -6; i <= 6; i++) {
    for (let j = -9; j <= 9; j++) {
      const x = i * CELL;
      const z = j * CELL;
      if (random(`e${i}_${j}`) < 0.24) {
        // empty cell: floor shows through, and some get a red light
        if (random(`l${i}_${j}`) < 0.6) {
          lights.push({
            x,
            z,
            color: glows[Math.floor(random(`c${i}_${j}`) * glows.length)],
            power: 4 + random(`p${i}_${j}`) * 6,
            phase: random(`f${i}_${j}`) * Math.PI * 2,
          });
        }
        continue;
      }
      const h = 0.3 + random(`h${i}_${j}`) * 1.25;
      if (random(`s${i}_${j}`) < 0.2) {
        // two slabs with a seam, like the reference boxes
        boxes.push({ x: x - 0.285, z, w: 0.55, d: 1.12, h });
        boxes.push({ x: x + 0.285, z, w: 0.55, d: 1.12, h });
      } else {
        boxes.push({ x, z, w: 1.12, d: 1.12, h });
      }
    }
  }
  return { boxes, lights };
};

const CameraRig: React.FC = () => {
  const frame = useCurrentFrame();
  const { camera } = useThree();
  const t = interpolate(frame, [0, 900], [0, 1], { ...clamp, easing: Easing.inOut(Easing.sin) });
  const tx = interpolate(t, [0, 1], [-1.2, 1.4]);
  const tz = interpolate(t, [0, 1], [1.6, -1.8]);
  const lift = interpolate(frame, [0, 120, 780, 900], [1.5, 0, 0, -0.8], clamp);
  camera.position.set(tx + 8, 16 + lift, tz + 10);
  camera.lookAt(tx, 0, tz);
  return null;
};

const Scene: React.FC = () => {
  const frame = useCurrentFrame();
  const { boxes, lights } = useMemo(build, []);
  return (
    <>
      <color attach="background" args={[C.bg]} />
      <fog attach="fog" args={[C.bg, 20, 34]} />
      <CameraRig />
      <ambientLight intensity={0.45} />
      <directionalLight position={[5, 14, 4]} intensity={2.2} color="#ececf2" />
      <directionalLight position={[-6, 4, -5]} intensity={0.15} color="#f08a55" />
      {lights.map((l, i) => (
        <pointLight
          key={i}
          position={[l.x, 0.35, l.z]}
          color={l.color}
          intensity={l.power * (0.78 + 0.22 * Math.sin(frame * 0.035 + l.phase))}
          distance={3.4}
          decay={2}
        />
      ))}
      {boxes.map((b, i) => (
        <mesh key={i} position={[b.x, b.h / 2, b.z]}>
          <boxGeometry args={[b.w, b.h, b.d]} />
          <meshStandardMaterial color="#38383e" roughness={0.85} metalness={0.05} />
        </mesh>
      ))}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[60, 60]} />
        <meshStandardMaterial color="#26262b" roughness={0.95} metalness={0} />
      </mesh>
    </>
  );
};

export const Blocks: React.FC = () => {
  const { width, height } = useVideoConfig();
  return (
    <ThreeCanvas
      width={width}
      height={height}
      camera={{ fov: 24, near: 0.1, far: 80, position: [8, 16, 10] }}
      gl={{ antialias: true }}
    >
      <Scene />
    </ThreeCanvas>
  );
};
