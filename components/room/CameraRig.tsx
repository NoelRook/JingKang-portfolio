"use client";

import { OrbitControls } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo, useRef, type ComponentRef } from "react";
import { MathUtils, Vector3 } from "three";
import { cameraDistance, cameraPosition, MIN_DISTANCE, TARGET, viewOf, type Screen } from "./layout";
import { useReducedMotion } from "./useReducedMotion";

const SECONDS = 0.9;
const CENTRE = new Vector3(...TARGET);

interface Move {
  fromPosition: Vector3;
  fromTarget: Vector3;
  toPosition: Vector3;
  toTarget: Vector3;
  progress: number;
}

/**
 * Orbit all the way round and zoom within limits. When given a screen the
 * camera travels to it, reports its arrival, and returns once the screen is cleared.
 */
export function CameraRig({
  screen,
  projectCount,
  onArrive,
}: {
  screen: Screen | null;
  projectCount: number;
  onArrive: () => void;
}) {
  const get = useThree((state) => state.get);
  const width = useThree((state) => state.size.width);
  const height = useThree((state) => state.size.height);
  const reducedMotion = useReducedMotion();

  const controls = useRef<ComponentRef<typeof OrbitControls>>(null);
  const lookingAt = useRef(CENTRE.clone());
  /** Where the visitor was before the camera travelled. */
  const home = useRef<Vector3 | null>(null);
  const move = useRef<Move | null>(null);
  const previousDistance = useRef<number | null>(null);
  const distance = cameraDistance(width, height);
  const view = useMemo(
    () => screen && viewOf(screen, width, height, projectCount),
    [screen, width, height, projectCount],
  );
  /** The screen the camera is at, so that resizing there does not travel again. */
  const at = useRef<Screen | null>(null);

  useLayoutEffect(() => {
    const { camera } = get();
    if (previousDistance.current === null) {
      camera.position.copy(cameraPosition(width, height));
      camera.lookAt(CENTRE);
    } else {
      // Resizing keeps the visitor's angle and how far they had zoomed in.
      const scale = distance / previousDistance.current;
      const position = home.current ?? camera.position;
      const length = MathUtils.clamp(position.distanceTo(CENTRE) * scale, MIN_DISTANCE, distance);
      position.sub(CENTRE).setLength(length).add(CENTRE);
    }
    previousDistance.current = distance;
  }, [get, width, height, distance]);

  useEffect(() => {
    const { camera } = get();
    if (view) home.current ??= camera.position.clone();
    if (!home.current) return;
    if (controls.current) controls.current.enabled = false;
    move.current = {
      fromPosition: camera.position.clone(),
      fromTarget: lookingAt.current.clone(),
      toPosition: view ? new Vector3(...view.position) : home.current,
      toTarget: view ? new Vector3(...view.target) : CENTRE,
      progress: screen !== null && at.current === screen ? 1 : 0,
    };
    at.current = null;
  }, [get, view, screen]);

  useFrame(({ camera }, delta) => {
    const current = move.current;
    if (!current) return;
    current.progress = reducedMotion ? 1 : Math.min(1, current.progress + Math.min(delta, 0.05) / SECONDS);
    const eased = MathUtils.smootherstep(current.progress, 0, 1);
    camera.position.lerpVectors(current.fromPosition, current.toPosition, eased);
    lookingAt.current.lerpVectors(current.fromTarget, current.toTarget, eased);
    camera.lookAt(lookingAt.current);

    if (current.progress < 1) return;
    move.current = null;
    if (screen) {
      at.current = screen;
      onArrive();
    } else {
      home.current = null;
      if (controls.current) controls.current.enabled = true;
    }
  });

  return (
    <OrbitControls
      ref={controls}
      makeDefault
      target={CENTRE}
      enablePan={false}
      minDistance={MIN_DISTANCE}
      maxDistance={distance}
      enableDamping={!reducedMotion}
      minPolarAngle={0.5}
      maxPolarAngle={1.25}
    />
  );
}
