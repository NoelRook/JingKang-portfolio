"use client";

import { useGLTF } from "@react-three/drei";
import type { ThreeElements } from "@react-three/fiber";
import { useMemo, type ReactNode } from "react";
import { DoubleSide, Mesh, MeshStandardMaterial, type MeshBasicMaterial } from "three";
import { Box } from "./Box";

/* The watch is our own design. The others are third-party models, listed in ASSETS.md. Each faces +z. */

function Part({
  colour,
  glow,
  shine = 0.7,
  children,
  ...props
}: { colour: string; glow?: string; shine?: number; children: ReactNode } & Omit<ThreeElements["mesh"], "children">) {
  return (
    <mesh castShadow receiveShadow {...props}>
      {children}
      <meshStandardMaterial color={colour} roughness={shine} emissive={glow ?? "#000000"} />
    </mesh>
  );
}

/** A sports watch with an activity ring, propped up on its charging stand. */
export function Watch() {
  return (
    <>
      {/* Stand */}
      <Part position={[0, 0.006, 0]} colour="#f4efe6" shine={0.4}>
        <cylinderGeometry args={[0.048, 0.052, 0.012, 36]} />
      </Part>
      <Box position={[0, 0.048, -0.022]} rotation={[0.35, 0, 0]} size={[0.022, 0.09, 0.012]} colour="#f4efe6" />
      <mesh position={[0, 0.0125, 0.034]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.003, 12]} />
        <meshBasicMaterial color="#8df06a" toneMapped={false} />
      </mesh>
      {/* Leaning back, with its face towards the chair */}
      <group name="watch" position={[0, 0.088, 0]} rotation={[0.95, 0, 0]}>
        <Box position={[0, 0.003, 0.053]} rotation={[0.12, 0, 0]} size={[0.03, 0.006, 0.07]} colour="#e2683c" />
        <Box position={[0, 0.003, -0.053]} rotation={[-0.12, 0, 0]} size={[0.03, 0.006, 0.07]} colour="#e2683c" />
        <Part position={[0, 0.011, 0]} colour="#2f3138" shine={0.4}>
          <cylinderGeometry args={[0.03, 0.032, 0.016, 32]} />
        </Part>
        <Part position={[0.033, 0.011, 0]} rotation={[0, 0, Math.PI / 2]} colour="#9aa0a8">
          <cylinderGeometry args={[0.004, 0.004, 0.006, 12]} />
        </Part>
        <group name="dial" position={[0, 0.0196, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <mesh>
            <circleGeometry args={[0.026, 32]} />
            <meshBasicMaterial color="#10141a" />
          </mesh>
          <mesh position={[0, 0, 0.0004]}>
            <ringGeometry args={[0.018, 0.023, 32, 1, 0, Math.PI * 1.5]} />
            <meshBasicMaterial color="#8df06a" toneMapped={false} />
          </mesh>
        </group>
      </group>
    </>
  );
}
/** Moves the heel loop of the scanned shoe, whose toe points along +x, to the origin. */
const LOOP: [number, number, number] = [3.9, -17.2, 0];

/** One scanned shoe hanging by its heel loop, toe down. See ASSETS.md for its author. */
function ScannedShoe() {
  const { scene } = useGLTF("/models/climbing-shoe.glb", false);
  const shoe = useMemo(() => {
    const copy = scene.clone();
    copy.traverse((part) => {
      if (!(part instanceof Mesh)) return;
      // The scan ignores lighting, which would make it glow at night.
      const { map } = part.material as MeshBasicMaterial;
      part.geometry = part.geometry.clone();
      part.geometry.computeVertexNormals();
      part.material = new MeshStandardMaterial({
        map,
        roughness: 0.8,
        side: DoubleSide,
        // The scan is dark, so lift its colours a little.
        emissive: "#ffffff",
        emissiveMap: map,
        emissiveIntensity: 0.4,
      });
      part.castShadow = true;
      part.receiveShadow = true;
    });
    return copy;
  }, [scene]);

  return (
    // Turned so that the upper faces the room.
    <group rotation={[0, -1.05, 0]}>
      <group rotation={[0, 0, -1.4]} scale={0.0125}>
        <group position={LOOP}>
          <primitive object={shoe} />
        </group>
      </group>
    </group>
  );
}

/** A pair of climbing shoes hanging from a hook by their loops. The hook is the origin. */
export function ClimbingShoes() {
  return (
    <>
      <Part rotation={[Math.PI / 2, 0, 0]} colour="#8a8f96" shine={0.3}>
        <cylinderGeometry args={[0.008, 0.008, 0.07, 12]} />
      </Part>
      {[-1, 1].map((side) => (
        // Mirrored, to make a left and a right.
        <group key={side} scale={[side, 1, 1]} rotation={[0, 0, side * 0.1]}>
          <Box position={[0.03, -0.028, 0]} rotation={[0, 0, 0.82]} size={[0.005, 0.085, 0.005]} colour="#f4efe6" />
          <group position={[0.062, -0.055, 0]}>
            <ScannedShoe />
          </group>
        </group>
      ))}
    </>
  );
}

/** A ready-made model, copied so that it can be moved on its own, with shadows. */
function useModel(file: string) {
  const { scene } = useGLTF(file, false);
  return useMemo(() => {
    const copy = scene.clone();
    copy.traverse((part) => {
      part.castShadow = true;
      part.receiveShadow = true;
    });
    return copy;
  }, [scene]);
}

/** How far the helmet leans back so that it rests on both its chin and its back rim. */
const LEAN = 0.308;

/** A green helmet with an orange visor, resting on a shelf at height 0. */
export function VisorHelmet() {
  const helmet = useModel("/models/helmet.glb");
  return (
    <>
      {/* The file faces -x and is off centre. The offsets put its lowest points at 0 once it leans. */}
      <group rotation={[0, Math.PI / 2, 0]} scale={0.0025}>
        <group position={[-24.5, -8.8, 0]} rotation={[0, 0, -LEAN]}>
          <primitive object={helmet} />
        </group>
      </group>
      {/* Crosses the visor when found */}
      <mesh name="glint" position={[0, 0.133, 0.122]} rotation={[-LEAN, 0, -0.35]} visible={false}>
        <planeGeometry args={[0.016, 0.08]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.85} toneMapped={false} />
      </mesh>
    </>
  );
}

/** A hooded cat with a sword on its back. Its file has a "cat" part, which moves, on a "base". */
export function Cat() {
  const cat = useModel("/models/cat.glb");
  return (
    // The file faces +x, turned a little away.
    <group rotation={[0, -1.9, 0]} scale={0.062}>
      <primitive object={cat} />
    </group>
  );
}
