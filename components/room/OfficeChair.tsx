"use client";

import type { ThreeElements } from "@react-three/fiber";
import { Box } from "./Box";
import { COLOURS } from "./dimensions";

const SPOKES = Array.from({ length: 5 }, (_, i) => (i * Math.PI * 2) / 5);

function Post({ height, radius, colour, ...props }: { height: number; radius: number; colour: string } & ThreeElements["mesh"]) {
  return (
    <mesh castShadow {...props}>
      <cylinderGeometry args={[radius, radius, height, 16]} />
      <meshStandardMaterial color={colour} roughness={0.5} />
    </mesh>
  );
}

/** A grey mesh office chair with a headrest. It faces -z. */
export function OfficeChair(props: ThreeElements["group"]) {
  return (
    <group {...props}>
      {/* Five-spoke base on wheels */}
      {SPOKES.map((angle) => (
        <group key={angle} rotation={[0, angle, 0]}>
          <Box position={[0.15, 0.085, 0]} rotation={[0, 0, -0.12]} size={[0.3, 0.03, 0.045]} colour={COLOURS.chairFrame} />
          <mesh position={[0.28, 0.032, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.032, 0.032, 0.045, 16]} />
            <meshStandardMaterial color={COLOURS.dark} />
          </mesh>
        </group>
      ))}
      <Post position={[0, 0.2, 0]} height={0.22} radius={0.03} colour={COLOURS.dark} />
      <Post position={[0, 0.34, 0]} height={0.16} radius={0.018} colour={COLOURS.chairFrame} />
      <Box position={[0, 0.42, 0.02]} size={[0.22, 0.04, 0.26]} colour={COLOURS.dark} />

      {/* Seat */}
      <Box position={[0, 0.475, 0]} size={[0.5, 0.075, 0.48]} radius={0.035} colour={COLOURS.chair} />

      {/* Armrests */}
      {[-1, 1].map((side) => (
        <group key={side} position={[side * 0.29, 0, 0.04]}>
          <Box position={[-side * 0.06, 0.45, 0]} size={[0.16, 0.025, 0.05]} colour={COLOURS.dark} />
          <Box position={[0, 0.56, 0]} size={[0.03, 0.22, 0.05]} colour={COLOURS.chairFrame} />
          <Box position={[0, 0.685, -0.03]} size={[0.08, 0.03, 0.27]} radius={0.012} colour={COLOURS.dark} />
        </group>
      ))}

      {/* Back, leaning slightly away from the desk */}
      <group position={[0, 0.5, 0.25]} rotation={[0.14, 0, 0]}>
        <Box position={[0, 0.02, 0.03]} size={[0.07, 0.3, 0.03]} colour={COLOURS.chairFrame} />
        {[-0.22, 0.22].map((x) => (
          <Box key={x} position={[x, 0.33, 0]} size={[0.03, 0.5, 0.035]} colour={COLOURS.chairFrame} />
        ))}
        {[0.09, 0.57].map((y) => (
          <Box key={y} position={[0, y, 0]} size={[0.46, 0.03, 0.035]} colour={COLOURS.chairFrame} />
        ))}
        <Box position={[0, 0.33, 0]} size={[0.42, 0.46, 0.008]} colour={COLOURS.chairMesh} opacity={0.55} />
        {Array.from({ length: 11 }, (_, i) => (
          <Box key={i} position={[0, 0.13 + i * 0.04, 0]} size={[0.42, 0.006, 0.012]} colour={COLOURS.chair} />
        ))}
        {/* Lower back support */}
        <Box position={[0, 0.2, -0.025]} size={[0.32, 0.1, 0.03]} radius={0.012} colour={COLOURS.chair} />
        {/* Headrest */}
        <Box position={[0, 0.64, 0.015]} size={[0.04, 0.14, 0.02]} colour={COLOURS.dark} />
        <Box position={[0, 0.74, -0.01]} rotation={[-0.15, 0, 0]} size={[0.3, 0.13, 0.05]} radius={0.022} colour={COLOURS.chair} />
      </group>
    </group>
  );
}
