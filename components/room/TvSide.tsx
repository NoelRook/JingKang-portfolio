"use client";

import { Suspense } from "react";
import { Box } from "./Box";
import { COLOURS, ROOM } from "./dimensions";
import { DropIn } from "./DropIn";
import { Interactive } from "./Interactive";
import { DISPLAYS, TV } from "./layout";
import { Model } from "./Model";

const X = -ROOM.width / 2;

/** What stands in the glass cabinet: model, shelf height, position along it, size. */
const DISPLAY = [
  ["book_set", 0.013, -0.6, 0.38],
  ["cactus_small_A", 0.013, -0.2, 0.42],
  ["book_set", 0.013, 0.6, 0.38],
  ["cactus_small_B", -0.34, -0.6, 0.42],
  ["book_set", -0.34, 0.2, 0.38],
] as const;

/** Position, size and colour of each block on the TV. */
const TV_PICTURE = [
  [0, 0, DISPLAYS.tv.width, DISPLAYS.tv.height, "#26303d"],
  [0, 0.22, 0.9, 0.06, "#1a222c"],
  [-0.27, 0.22, 0.28, 0.018, "#fffaf0"],
  [-0.33, 0.14, 0.16, 0.018, "#ffc578"],
  [-0.22, 0.09, 0.38, 0.012, "#c9c4ba"],
  [-0.25, 0.055, 0.32, 0.012, "#c9c4ba"],
  [-0.31, -0.02, 0.2, 0.018, "#ffc578"],
  [-0.16, -0.07, 0.5, 0.012, "#c9c4ba"],
  [-0.2, -0.105, 0.42, 0.012, "#c9c4ba"],
] as const;

/** The TV and the glass cabinet above it. Mounted on the wall, so they hide with it. */
export function TvWallItems({ onOpen }: { onOpen: () => void }) {
  return (
    <>
      <DropIn name="tv" delay={0.4}>
        <Interactive id="tv" name="Skills and experience" label={[TV.x + 0.1, TV.y, TV.z]} onOpen={onOpen}>
          <group position={[TV.x, TV.y, TV.z]}>
            {/* Light strip */}
            <mesh position={[-0.034, 0, 0]}>
              <boxGeometry args={[0.005, 0.62, 1.02]} />
              <meshBasicMaterial color="#ffc578" toneMapped={false} />
            </mesh>
            <Box size={[0.05, 0.56, 0.96]} colour={COLOURS.dark} />
            {/* A picture that matches what opens on it. */}
            <group position={[0.03, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
              {TV_PICTURE.map(([x, y, width, height, colour], i) => (
                <mesh key={i} position={[x, y, i === 0 ? 0 : 0.001]}>
                  <planeGeometry args={[width, height]} />
                  <meshBasicMaterial color={colour} toneMapped={false} />
                </mesh>
              ))}
            </group>
          </group>
        </Interactive>
      </DropIn>
      <DropIn name="glass-cabinet" delay={0.7}>
        <group position={[X + 0.16, 2.07, -0.15]}>
          <Box position={[0, 0.36, 0]} size={[0.32, 0.04, 1.64]} colour={COLOURS.wood} />
          <Box position={[0, -0.36, 0]} size={[0.32, 0.04, 1.64]} colour={COLOURS.wood} />
          <Box position={[0, 0, 0]} size={[0.3, 0.025, 1.6]} colour={COLOURS.wood} />
          {[-0.8, -0.4, 0, 0.4, 0.8].map((z) => (
            <Box key={z} position={[0, 0, z]} size={[0.32, 0.72, 0.035]} colour={COLOURS.wood} />
          ))}
          {/* Clicks pass through the glass. */}
          {[-0.6, -0.2, 0.2, 0.6].map((z) => (
            <Box key={z} position={[0.155, 0, z]} size={[0.008, 0.68, 0.36]} colour="#d8ecf0" opacity={0.22} raycast={() => null} />
          ))}
          <Suspense fallback={null}>
            {DISPLAY.map(([name, y, z, size]) => (
              <Model
                key={`${y}${z}`}
                name={name}
                // Books are centred on their middle, plants stand on their base.
                position={[0, y + (name === "book_set" ? 0.25 * size : 0), z]}
                rotation={[0, Math.PI / 2, 0]}
                scale={size}
              />
            ))}
          </Suspense>
        </group>
      </DropIn>
    </>
  );
}

/** The purifier on the floor along the TV wall. */
export function Purifier() {
  return (
    <DropIn name="purifier" delay={0.9}>
      <group position={[X + 0.2, 0, -0.95]}>
        <Box position={[0, 0.24, 0]} size={[0.26, 0.48, 0.3]} radius={0.03} colour={COLOURS.white} />
        <Box position={[0, 0.485, 0]} size={[0.18, 0.02, 0.22]} colour={COLOURS.dark} />
        {Array.from({ length: 6 }, (_, i) => (
          <Box key={i} position={[0.131, 0.1 + i * 0.035, 0]} size={[0.006, 0.012, 0.2]} colour={COLOURS.chairMesh} />
        ))}
      </group>
    </DropIn>
  );
}
