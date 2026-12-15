"use client";

import { useFrame } from "@react-three/fiber";
import { useContext, useRef, type ReactNode } from "react";
import type { Group } from "three";
import { PlacedContext } from "./arrival";
import { useReducedMotion } from "./useReducedMotion";

const HEIGHT = 1.2;
const SECONDS = 0.5;

/** Lets an object fall into place as the room builds up. */
export function DropIn({ name, delay = 0, children }: { name: string; delay?: number; children: ReactNode }) {
  const group = useRef<Group>(null);
  const elapsed = useRef(0);
  const done = useRef(false);
  const reducedMotion = useReducedMotion();
  const onPlaced = useContext(PlacedContext);

  useFrame(({ gl }, delta) => {
    if (done.current || !group.current) return;
    // The first frame after a download can report a very long gap.
    elapsed.current += Math.min(delta, 0.05);
    const progress = reducedMotion ? 1 : Math.min(Math.max((elapsed.current - delay) / SECONDS, 0), 1);

    group.current.visible = progress > 0;
    group.current.position.y = (1 - progress) ** 3 * HEIGHT;

    if (progress === 1) {
      done.current = true;
      // Exposed for the browser tests.
      gl.domElement.setAttribute(`data-placed-${name}`, reducedMotion ? "instantly" : "dropped");
      onPlaced?.(name);
    }
  });

  return (
    <group ref={group} visible={false}>
      {children}
    </group>
  );
}
