"use client";

import { useGLTF } from "@react-three/drei";
import type { ThreeElements } from "@react-three/fiber";
import { useMemo } from "react";

/** A model from the approved asset pack. See ASSETS.md. */
export function Model({ name, ...props }: { name: string } & ThreeElements["group"]) {
  const { scene } = useGLTF(`/models/kaykit/${name}.gltf`, false);
  const copy = useMemo(() => {
    const clone = scene.clone();
    clone.traverse((part) => {
      part.castShadow = true;
      part.receiveShadow = true;
    });
    return clone;
  }, [scene]);

  return (
    <group {...props}>
      <primitive object={copy} />
    </group>
  );
}
