"use client";

import { Box } from "./Box";
import { COLOURS, ROOM } from "./dimensions";
import { DropIn } from "./DropIn";

const Z = ROOM.depth / 2;

/** The wardrobe and coat rack. Tall things against the door wall hide with it. */
export function DoorWallItems() {
  return (
    <>
      <DropIn name="wardrobe" delay={0.55}>
        <group position={[0.97, 0, Z - 0.27]}>
          <Box position={[0, 1.2, 0]} size={[1.26, 2.4, 0.54]} colour={COLOURS.wood} />
          {/* Door gaps and handles on the side that faces into the room. */}
          {[-0.21, 0.21].map((x) => (
            <Box key={x} position={[x, 1.2, -0.272]} size={[0.01, 2.34, 0.006]} colour={COLOURS.ink} />
          ))}
          <Box position={[0, 1.85, -0.272]} size={[1.22, 0.01, 0.006]} colour={COLOURS.ink} />
          {[-0.28, -0.14, 0.28].map((x) => (
            <Box key={x} position={[x, 1.1, -0.29]} size={[0.025, 0.18, 0.03]} colour={COLOURS.dark} />
          ))}
        </group>
      </DropIn>
      <DropIn name="coat-rack" delay={0.95}>
        <group position={[0.05, 0, Z - 0.1]}>
          <Box position={[0, 0.85, 0]} size={[0.06, 1.7, 0.06]} colour={COLOURS.door} />
          <Box position={[0, 0.02, 0]} size={[0.34, 0.04, 0.18]} colour={COLOURS.door} />
          <Box position={[0, 1.6, -0.02]} size={[0.36, 0.035, 0.05]} colour={COLOURS.door} />
          {/* A plain tote bag. */}
          <Box position={[-0.14, 1.12, -0.07]} size={[0.26, 0.34, 0.08]} colour={COLOURS.fabric} />
          <Box position={[-0.14, 1.43, -0.05]} size={[0.02, 0.3, 0.015]} colour={COLOURS.fabric} />
        </group>
      </DropIn>
    </>
  );
}
