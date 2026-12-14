"use client";

import { useGLTF } from "@react-three/drei";
import { useMemo } from "react";
import { Mesh, type MeshStandardMaterial } from "three";
import { toCreasedNormals } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { LAMP } from "./layout";

/** The middle of the lamp's base in its own file, which is brought to the origin. */
const BASE: [number, number, number] = [0, 2.159, -0.86];

/** An arm lamp with its glowing bulb. See ASSETS.md for its author. */
export function DeskLamp() {
  const { scene } = useGLTF("/models/desk-lamp.glb", false);
  const lamp = useMemo(() => {
    const copy = scene.clone();
    copy.traverse((part) => {
      if (!(part instanceof Mesh)) return;
      // The file leaves out shading to stay small: smooth curves, crisp edges.
      part.geometry = toCreasedNormals(part.geometry, 0.6);
      const material = (part.material as MeshStandardMaterial).clone();
      material.flatShading = false;
      part.material = material;
      part.castShadow = true;
      part.receiveShadow = true;
    });
    return copy;
  }, [scene]);

  return (
    <group position={[LAMP.x, LAMP.y, LAMP.z]} rotation={[0, LAMP.turn, 0]} scale={LAMP.size}>
      <group position={BASE}>
        <primitive object={lamp} />
      </group>
    </group>
  );
}
