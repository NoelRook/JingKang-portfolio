"use client";

import { Suspense, useMemo } from "react";
import { CanvasTexture, SRGBColorSpace } from "three";
import { Box } from "./Box";
import { COLOURS, ROOM } from "./dimensions";
import { DropIn } from "./DropIn";
import { Model } from "./Model";

const { width, depth, wall } = ROOM;

/** Draws wooden planks, so there is no picture to download. */
function drawPlanks() {
  const size = 512;
  const rows = 12;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const context = canvas.getContext("2d")!;
  const rowHeight = size / rows;

  for (let row = 0; row < rows; row++) {
    const offset = ((row * 5) % 7) * 24;
    for (let i = -1; i < 4; i++) {
      context.fillStyle = COLOURS.planks[(row * 3 + i + 4) % COLOURS.planks.length];
      context.fillRect(i * 170 + offset, row * rowHeight, 168, rowHeight - 2);
    }
  }

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

export function Floor() {
  const planks = useMemo(() => drawPlanks(), []);

  return (
    <>
      <Box
        position={[0, -wall / 2, 0]}
        size={[width + wall * 2, wall, depth + wall * 2]}
        colour={COLOURS.floor}
        castShadow={false}
      />
      <mesh position={[0, 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[width, depth]} />
        <meshStandardMaterial map={planks} color="#ffffff" roughness={0.75} />
      </mesh>
      <Suspense fallback={null}>
        <DropIn name="rug" delay={0.15}>
          <Model name="rug_oval_A" position={[-0.1, 0.002, 0.35]} scale={[0.6, 0.25, 0.62]} />
        </DropIn>
      </Suspense>
    </>
  );
}

/** A string of small bulbs hanging along the top of the window wall. */
export function FairyLights() {
  const bulbs = Array.from({ length: 19 }, (_, i) => {
    const along = i / 18;
    // Three shallow dips between hooks.
    const dip = Math.abs(Math.sin(along * Math.PI * 3)) * 0.13;
    return [(along - 0.5) * (width - 0.2), 2.44 - dip, -depth / 2 + 0.06] as const;
  });

  return bulbs.map(([x, y, z]) => (
    <mesh key={x} position={[x, y, z]}>
      <sphereGeometry args={[0.022, 12, 8]} />
      <meshBasicMaterial color="#ffd28a" toneMapped={false} />
    </mesh>
  ));
}

export function Door() {
  return (
    <group position={[-1.0, 1.05, depth / 2 - 0.02]}>
      <Box size={[0.85, 2.1, 0.04]} colour={COLOURS.door} />
      {[-0.47, 0.5].map((y) => (
        <Box key={y} position={[0, y, -0.022]} size={[0.6, 0.8, 0.012]} colour={COLOURS.planks[2]} />
      ))}
      <Box position={[0.35, 0, -0.04]} size={[0.1, 0.03, 0.04]} colour={COLOURS.frame} />
    </group>
  );
}
