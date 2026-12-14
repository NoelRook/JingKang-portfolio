"use client";

import { useFrame } from "@react-three/fiber";
import { Suspense, useRef } from "react";
import type { Group } from "three";
import type { EggId } from "@/lib/content";
import { DropIn } from "./DropIn";
import { EGGS } from "./eggs";
import { HitArea, isClick, useInteractionEnabled } from "./Interactive";
import { play } from "./sound";
import type { Side } from "./Wall";

function HiddenItem({ id, onFound }: { id: EggId; onFound: (id: EggId) => void }) {
  const { Model, position, turn = 0, size = 1, hit, seconds, animate } = EGGS[id];
  const model = useRef<Group>(null);
  /** How far through its animation it is, or null when at rest. */
  const progress = useRef<number | null>(null);
  const finished = useRef(0);
  const enabled = useInteractionEnabled();

  useFrame(({ gl }, delta) => {
    if (progress.current === null || !model.current) return;
    progress.current = Math.min(1, progress.current + Math.min(delta, 0.05) / seconds);
    animate(model.current, progress.current);
    if (progress.current < 1) return;
    progress.current = null;
    // Exposed for the browser tests.
    gl.domElement.setAttribute(`data-egg-${id}`, String(++finished.current));
  });

  return (
    // No name or highlight on hover: finding it is the point.
    <group
      position={position}
      rotation={[0, turn, 0]}
      scale={size}
      onClick={(event) => {
        if (!enabled || !isClick(event)) return;
        event.stopPropagation();
        progress.current = 0;
        play("found");
        onFound(id);
      }}
    >
      <DropIn name={`egg-${id}`} delay={1.1}>
        <group ref={model}>
          <Model />
        </group>
        <HitArea size={hit.size} position={hit.centre} />
      </DropIn>
    </group>
  );
}

/** The hidden items on one wall, or those standing free when no wall is given. */
export function HiddenItems({ wall, onFound }: { wall?: Side; onFound: (id: EggId) => void }) {
  return (Object.keys(EGGS) as EggId[])
    .filter((id) => EGGS[id].wall === wall)
    .map((id) => (
      <Suspense key={id} fallback={null}>
        <HiddenItem id={id} onFound={onFound} />
      </Suspense>
    ));
}
