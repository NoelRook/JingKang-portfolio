"use client";

import { useFrame } from "@react-three/fiber";
import { useRef, type ReactNode } from "react";
import { Vector3, type Group } from "three";
import { Box } from "./Box";
import { COLOURS, ROOM } from "./dimensions";
import type { Point } from "./layout";

const { width, depth, height, wall } = ROOM;

const SIDES = {
  window: { position: [0, height / 2, -depth / 2 - wall / 2], size: [width, height, wall], inward: [0, 0, 1] },
  door: { position: [0, height / 2, depth / 2 + wall / 2], size: [width, height, wall], inward: [0, 0, -1] },
  tv: { position: [-width / 2 - wall / 2, height / 2, 0], size: [wall, height, depth], inward: [1, 0, 0] },
  shelf: { position: [width / 2 + wall / 2, height / 2, 0], size: [wall, height, depth], inward: [-1, 0, 0] },
} as const;

export type Side = keyof typeof SIDES;

const toCamera = new Vector3();

/**
 * A wall that hides when the camera is behind it, together with anything tall
 * or mounted on it (passed as children) that would otherwise block the view.
 */
export function Wall({ side, children }: { side: Side; children?: ReactNode }) {
  const group = useRef<Group>(null);
  const { position, size, inward } = SIDES[side];
  const skirting: Point = [position[0] + inward[0] * 0.012, 0.05, position[2] + inward[2] * 0.012];

  useFrame(({ camera, gl }) => {
    if (!group.current) return;
    toCamera.copy(camera.position).sub({ x: position[0], y: position[1], z: position[2] });
    const visible = toCamera.x * inward[0] + toCamera.z * inward[2] > 0;
    group.current.visible = visible;
    // Exposed for the browser tests.
    gl.domElement.setAttribute(`data-wall-${side}`, visible ? "shown" : "hidden");
  });

  return (
    <group ref={group}>
      {/* Walls cast no shadow, or the sun could not reach into the room. */}
      <Box position={[...position]} size={[...size]} colour={COLOURS.wall} castShadow={false} />
      <Box position={skirting} size={[size[0], 0.1, size[2]]} colour={COLOURS.frame} castShadow={false} />
      {children}
    </group>
  );
}
